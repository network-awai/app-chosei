// Scheduling rules for Chosei. Pure and fail-closed; the allowed values come from the
// generated oac-contract.mts so the rules cannot drift from ontology/chosei.oac.kotoba.
import { ACTIONS, OBJECT_TYPES } from "./oac-contract.mts";
import { RuleError } from "./ontology-runtime.mts";

export type Answer = "yes" | "maybe" | "no";
export type RequestStatus = "open" | "decided" | "cancelled";

export interface ChoseiRequest { requestId: string; title: string; organizerHandle: string; durationMinutes: number; status: RequestStatus; answerDeadlineAt: string; createdAt: string }
export interface CandidateSlot { slotId: string; requestId: string; startsAt: string; durationMinutes: number; status: "active" | "removed" }
export interface Availability { availabilityId: string; requestId: string; slotId: string; participantHandle: string; answer: Answer; answeredAt: string }
export interface ChoseiDecision { decisionId: string; requestId: string; slotId: string; yoteiEventId: string; decidedAt: string }

/** A RuleError, so the ontology runtime turns it into a fail-closed action result. */
export class ChoseiRuleError extends RuleError {}
const fail = (code: string): never => { throw new ChoseiRuleError(code); };

export const MAX_TITLE_LENGTH = 160;
export const MAX_SLOTS = 50;
export const MAX_DURATION_MINUTES = 24 * 60;

/** Opaque handle: lowercase letters, digits and "-", 4..40 chars. Rejects anything that looks like an address. */
export const HANDLE = /^[a-z0-9][a-z0-9-]{2,38}[a-z0-9]$/;
export function assertPiiFreeHandle(handle: string): void {
  if (!HANDLE.test(handle)) fail("CHOSEI_HANDLE_NOT_OPAQUE");
  if (/\d{7,}/.test(handle)) fail("CHOSEI_HANDLE_LOOKS_LIKE_PHONE");
}
const EMAIL_OR_PHONE = /[^\s@]+@[^\s@]+\.[^\s@]+|\+?\d[\d\s().-]{8,}\d/;
export function assertPiiFreeText(text: string): void {
  if (EMAIL_OR_PHONE.test(text)) fail("CHOSEI_TEXT_CONTAINS_CONTACT_DATA");
}

const allowed = (objectType: keyof typeof OBJECT_TYPES, prop: string): readonly string[] =>
  ((OBJECT_TYPES[objectType].properties as Record<string, { allowedValues: readonly string[] | null }>)[prop].allowedValues ?? []);
export const ANSWER_SCORE: Record<Answer, number> = { yes: 2, maybe: 1, no: 0 };

const ms = (iso: string) => {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) fail("CHOSEI_INVALID_TIME");
  return t;
};

export function validateRequest(r: ChoseiRequest): void {
  if (!r.title.trim() || r.title.length > MAX_TITLE_LENGTH) fail("CHOSEI_INVALID_TITLE");
  assertPiiFreeText(r.title);
  assertPiiFreeHandle(r.organizerHandle);
  if (!Number.isInteger(r.durationMinutes) || r.durationMinutes <= 0 || r.durationMinutes > MAX_DURATION_MINUTES) fail("CHOSEI_INVALID_DURATION");
  if (!allowed("ChoseiRequest", "status").includes(r.status)) fail("CHOSEI_INVALID_STATUS");
  if (ms(r.answerDeadlineAt) <= ms(r.createdAt)) fail("CHOSEI_DEADLINE_BEFORE_CREATION");
}

/** add-candidate-slot: only while open, no duplicate start among active slots, bounded count. */
export function addSlot(request: ChoseiRequest, slots: readonly CandidateSlot[], slot: CandidateSlot): CandidateSlot[] {
  if (request.status !== "open") fail("CHOSEI_REQUEST_NOT_OPEN");
  if (slot.requestId !== request.requestId) fail("CHOSEI_SLOT_WRONG_REQUEST");
  if (slot.status !== "active") fail("CHOSEI_SLOT_NOT_ACTIVE");
  if (!Number.isInteger(slot.durationMinutes) || slot.durationMinutes <= 0 || slot.durationMinutes > MAX_DURATION_MINUTES) fail("CHOSEI_INVALID_DURATION");
  ms(slot.startsAt);
  const active = slots.filter((s) => s.status === "active");
  if (slots.some((s) => s.slotId === slot.slotId)) fail("CHOSEI_DUPLICATE_SLOT_ID");
  if (active.some((s) => ms(s.startsAt) === ms(slot.startsAt))) fail("CHOSEI_DUPLICATE_SLOT_TIME");
  if (active.length >= MAX_SLOTS) fail("CHOSEI_TOO_MANY_SLOTS");
  return [...slots, slot];
}

/** remove-candidate-slot: marks the slot removed; its answers stop counting. */
export function removeSlot(request: ChoseiRequest, slots: readonly CandidateSlot[], slotId: string): CandidateSlot[] {
  if (request.status !== "open") fail("CHOSEI_REQUEST_NOT_OPEN");
  if (!slots.some((s) => s.slotId === slotId && s.status === "active")) fail("CHOSEI_SLOT_NOT_FOUND");
  return slots.map((s) => (s.slotId === slotId ? { ...s, status: "removed" as const } : s));
}

/** answer-availability: one current answer per participant and slot (a newer answer replaces the older). */
export function answer(request: ChoseiRequest, slots: readonly CandidateSlot[], answers: readonly Availability[], a: Availability, now: Date): Availability[] {
  if (request.status !== "open") fail("CHOSEI_REQUEST_NOT_OPEN");
  if (now.getTime() > ms(request.answerDeadlineAt)) fail("CHOSEI_ANSWERS_CLOSED");
  if (a.requestId !== request.requestId) fail("CHOSEI_ANSWER_WRONG_REQUEST");
  if (!slots.some((s) => s.slotId === a.slotId && s.status === "active" && s.requestId === request.requestId)) fail("CHOSEI_SLOT_NOT_FOUND");
  if (!allowed("Availability", "answer").includes(a.answer)) fail("CHOSEI_INVALID_ANSWER");
  assertPiiFreeHandle(a.participantHandle);
  return [...answers.filter((x) => !(x.slotId === a.slotId && x.participantHandle === a.participantHandle)), a];
}

export interface SlotTally { slotId: string; startsAt: string; yes: number; maybe: number; no: number; score: number }

/** Tally active slots; ranked by score, then fewer "no", then earlier start, then slot id. */
export function tally(slots: readonly CandidateSlot[], answers: readonly Availability[]): SlotTally[] {
  return slots
    .filter((s) => s.status === "active")
    .map((s) => {
      const mine = answers.filter((a) => a.slotId === s.slotId);
      const count = (x: Answer) => mine.filter((a) => a.answer === x).length;
      const t = { slotId: s.slotId, startsAt: s.startsAt, yes: count("yes"), maybe: count("maybe"), no: count("no"), score: 0 };
      t.score = mine.reduce((acc, a) => acc + ANSWER_SCORE[a.answer], 0);
      return t;
    })
    .sort((a, b) => b.score - a.score || a.no - b.no || ms(a.startsAt) - ms(b.startsAt) || a.slotId.localeCompare(b.slotId));
}

/** decide-chosei-slot: a person confirms one active slot of an open request. */
export function decide(request: ChoseiRequest, slots: readonly CandidateSlot[], decisions: readonly ChoseiDecision[], d: ChoseiDecision, actorKind: string): ChoseiRequest {
  if (!(ACTIONS["decide-chosei-slot"].allowedValues.actorKind as readonly string[]).includes(actorKind)) fail("CHOSEI_DECISION_HUMAN_ONLY");
  if (request.status !== "open") fail("CHOSEI_REQUEST_NOT_OPEN");
  if (decisions.some((x) => x.requestId === request.requestId)) fail("CHOSEI_ALREADY_DECIDED");
  if (!slots.some((s) => s.slotId === d.slotId && s.status === "active" && s.requestId === request.requestId)) fail("CHOSEI_SLOT_NOT_FOUND");
  if (!d.yoteiEventId) fail("CHOSEI_DECISION_WITHOUT_YOTEI_EVENT");
  return { ...request, status: "decided" };
}

/** cancel-chosei-request: a person cancels an open or decided request (the meeting is called off). */
export function cancel(request: ChoseiRequest, actorKind: string): ChoseiRequest {
  if (!(ACTIONS["cancel-chosei-request"].allowedValues.actorKind as readonly string[]).includes(actorKind)) fail("CHOSEI_CANCEL_HUMAN_ONLY");
  if (request.status === "cancelled") fail("CHOSEI_REQUEST_ALREADY_CANCELLED");
  return { ...request, status: "cancelled" };
}
