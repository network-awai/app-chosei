// Validation rules for every Chosei action. Declared parameter types, required flags and allowed
// values are enforced from ontology.json by ontology-runtime.mts; these rules add the checks that
// need the current state (fail-closed, one code per reason). The scheduling rules themselves are
// the pure functions of chosei-rules.mts.
import {
  addSlot,
  answer,
  assertPiiFreeHandle,
  assertPiiFreeText,
  decide,
  MAX_DURATION_MINUTES,
  MAX_TITLE_LENGTH,
  removeSlot,
  validateRequest,
  type Availability,
  type CandidateSlot,
  type ChoseiDecision,
  type ChoseiRequest,
} from "./chosei-rules.mts";
import { CHANNEL_DIMENSIONS, computeConsentScope, type ConsentDimensions } from "./consent.mts";
import { activeSlots, effectiveStatus, nonAnswererRows } from "./functions.mts";
import { fail, ms, type DomainRule, type Row, type StoreView } from "./ontology-runtime.mts";
import { yoteiEventIdFor } from "./yotei-bridge.mts";

export const MIN_RECURRENCE_COUNT = 2;
export const MAX_RECURRENCE_COUNT = 52;
/** At most one reminder per request in this window, so participants are not nagged. */
export const REMINDER_COOLDOWN_MS = 24 * 60 * 60 * 1000;

/**
 * Reminder channels. In-app reminders reach participants already on the owned app (a notice
 * record, which agents may send); an external send is the same as an external invitation.
 */
export const REMINDER_CHANNEL_DIMENSIONS = {
  "in-app": { reversibility: "reversible", impactScope: "owned-org", externalTransmission: "owned-destinations", personalData: "pseudonymous" },
  "external-send": CHANNEL_DIMENSIONS["external-send"],
} as const satisfies Record<string, ConsentDimensions>;

const SHA256 = /^[0-9a-f]{64}$/;
const get = (v: StoreView, type: string, id: unknown, code: string): Row => v.get(type, String(id)) ?? fail(code);
const requestOf = (v: StoreView, id: unknown) => get(v, "ChoseiRequest", id, "CHOSEI_REQUEST_NOT_FOUND");
const asRequest = (v: StoreView, r: Row) => ({ ...r, status: effectiveStatus(v, r) }) as unknown as ChoseiRequest;
const openRequest = (v: StoreView, id: unknown) => {
  const r = requestOf(v, id);
  if (effectiveStatus(v, r) !== "open") fail("CHOSEI_REQUEST_NOT_OPEN");
  return r;
};
const beforeDeadline = (r: Row, now: Date) => {
  if (now.getTime() > ms(r.answerDeadlineAt)) fail("CHOSEI_ANSWERS_CLOSED");
};
const slotsOf = (v: StoreView, requestId: unknown) => v.list("CandidateSlot").filter((s) => s.requestId === requestId) as unknown as CandidateSlot[];
const answersOf = (v: StoreView, requestId: unknown) => v.list("Availability").filter((a) => a.requestId === requestId) as unknown as Availability[];

function assertDuration(n: unknown): void {
  if (!Number.isInteger(n) || Number(n) <= 0 || Number(n) > MAX_DURATION_MINUTES) fail("CHOSEI_INVALID_DURATION");
}

export const RULES: Record<string, DomainRule> = {
  // --- requests ---------------------------------------------------------------
  "create-chosei-request": (p, _v, { now }) => {
    validateRequest(p as unknown as ChoseiRequest);
    if (ms(p.answerDeadlineAt) <= now.getTime()) fail("CHOSEI_DEADLINE_IN_PAST");
    const recurrence = (p.recurrence ?? "none") as string;
    if (recurrence === "none") {
      if (p.recurrenceCount !== undefined) fail("CHOSEI_RECURRENCE_COUNT_WITHOUT_RECURRENCE");
    } else if (!Number.isInteger(p.recurrenceCount) || Number(p.recurrenceCount) < MIN_RECURRENCE_COUNT || Number(p.recurrenceCount) > MAX_RECURRENCE_COUNT) {
      fail("CHOSEI_RECURRENCE_COUNT_OUT_OF_RANGE");
    }
    return { recurrence, updatedAt: p.createdAt };
  },
  "update-chosei-request": (p, v, { target }) => {
    if (effectiveStatus(v, target!) !== "open") fail("CHOSEI_REQUEST_NOT_OPEN");
    if (p.title === undefined && p.durationMinutes === undefined) fail("CHOSEI_NOTHING_TO_UPDATE");
    if (p.title !== undefined) {
      if (!String(p.title).trim() || String(p.title).length > MAX_TITLE_LENGTH) fail("CHOSEI_INVALID_TITLE");
      assertPiiFreeText(String(p.title));
    }
    if (p.durationMinutes !== undefined) assertDuration(p.durationMinutes);
    if (ms(p.updatedAt) < ms(target!.updatedAt ?? target!.createdAt)) fail("CHOSEI_STALE_UPDATE");
  },
  "extend-answer-deadline": (p, v, { target, now }) => {
    if (effectiveStatus(v, target!) !== "open") fail("CHOSEI_REQUEST_NOT_OPEN");
    if (ms(p.answerDeadlineAt) <= ms(target!.answerDeadlineAt)) fail("CHOSEI_DEADLINE_NOT_LATER");
    if (ms(p.answerDeadlineAt) <= now.getTime()) fail("CHOSEI_DEADLINE_IN_PAST");
  },
  "cancel-chosei-request": (_p, _v, { target }) => {
    if (target!.status === "cancelled") fail("CHOSEI_REQUEST_ALREADY_CANCELLED");
  },
  "delete-chosei-request": (_p, v, { target }) => {
    if (target!.status !== "cancelled") fail("CHOSEI_CANCEL_BEFORE_DELETE");
    const id = target!.requestId;
    const deps: Array<[string, string]> = [
      ["CandidateSlot", "SLOTS"], ["Availability", "ANSWERS"], ["ChoseiDecision", "DECISION"],
      ["ChoseiInvitation", "INVITATIONS"], ["ChoseiParticipant", "PARTICIPANTS"], ["ChoseiReminder", "REMINDERS"],
    ];
    for (const [type, code] of deps) if (v.list(type).some((x) => x.requestId === id)) fail(`CHOSEI_REQUEST_HAS_${code}`);
  },

  // --- candidate slots --------------------------------------------------------
  "add-candidate-slot": (p, v) => {
    const r = requestOf(v, p.requestId);
    addSlot(asRequest(v, r), slotsOf(v, p.requestId), p as unknown as CandidateSlot);
  },
  "remove-candidate-slot": (_p, v, { target }) => {
    const r = requestOf(v, target!.requestId);
    removeSlot(asRequest(v, r), slotsOf(v, target!.requestId), String(target!.slotId));
  },
  "delete-candidate-slot": (_p, v, { target }) => {
    if (target!.status !== "removed") fail("CHOSEI_REMOVE_SLOT_BEFORE_DELETE");
    if (v.list("Availability").some((a) => a.slotId === target!.slotId)) fail("CHOSEI_SLOT_HAS_ANSWERS");
    if (v.list("ChoseiDecision").some((d) => d.slotId === target!.slotId)) fail("CHOSEI_SLOT_WAS_DECIDED");
  },

  // --- answers ----------------------------------------------------------------
  "answer-availability": (p, v, { now }) => {
    const r = requestOf(v, p.requestId);
    const participants = v.list("ChoseiParticipant").filter((x) => x.requestId === p.requestId && x.status === "invited");
    // With a participant list, only those participants answer; without one, anyone with the link does.
    if (participants.length && !participants.some((x) => x.participantHandle === p.participantHandle)) fail("CHOSEI_NOT_A_PARTICIPANT");
    if (v.list("Availability").some((a) => a.slotId === p.slotId && a.participantHandle === p.participantHandle)) fail("CHOSEI_ALREADY_ANSWERED");
    answer(asRequest(v, r), slotsOf(v, p.requestId), answersOf(v, p.requestId), p as unknown as Availability, now);
  },
  "change-availability": (p, v, { target, now }) => {
    const r = openRequest(v, target!.requestId);
    beforeDeadline(r, now);
    if (p.answer === target!.answer) fail("CHOSEI_ANSWER_UNCHANGED");
    if (ms(p.answeredAt) < ms(target!.answeredAt)) fail("CHOSEI_STALE_ANSWER");
  },
  "withdraw-availability": (_p, v, { target, now }) => {
    beforeDeadline(openRequest(v, target!.requestId), now);
  },

  // --- decisions --------------------------------------------------------------
  "decide-chosei-slot": (p, v) => {
    const r = requestOf(v, p.requestId);
    const decisions = v.list("ChoseiDecision") as unknown as ChoseiDecision[];
    decide(asRequest(v, r), slotsOf(v, p.requestId), decisions, p as unknown as ChoseiDecision, String(p.actorKind));
    // The Yotei event id is deterministic, so a retried decision never creates a second event.
    if (p.yoteiEventId !== yoteiEventIdFor(String(p.decisionId))) fail("CHOSEI_YOTEI_EVENT_ID_MISMATCH");
  },
  "delete-chosei-decision": (_p, v, { target }) => {
    if (requestOf(v, target!.requestId).status !== "cancelled") fail("CHOSEI_DECISION_IS_FINAL");
  },

  // --- invitations (KOTOBA-164) ------------------------------------------------
  "send-chosei-invitation": (p, v) => {
    openRequest(v, p.requestId);
    const tier = computeConsentScope((CHANNEL_DIMENSIONS as Record<string, ConsentDimensions>)[String(p.channel)]);
    if (p.consentScope !== tier) fail("CHOSEI_CONSENT_SCOPE_MISMATCH");
    if (!SHA256.test(String(p.destinationDigest))) fail("CHOSEI_DESTINATION_NOT_DIGEST");
    if (!SHA256.test(String(p.consentRecordDigest))) fail("CHOSEI_CONSENT_RECORD_MISSING");
    return { state: "active" };
  },
  "revoke-chosei-invitation": (_p, _v, { target }) => {
    if (target!.channel !== "share-link") fail("CHOSEI_SEND_CANNOT_BE_RECALLED");
    if (target!.state !== "active") fail("CHOSEI_INVITATION_REVOKED");
  },
  "delete-chosei-invitation": (_p, v, { target }) => {
    if (target!.state !== "revoked" && requestOf(v, target!.requestId).status !== "cancelled") fail("CHOSEI_INVITATION_STILL_ACTIVE");
  },

  // --- participants (renrakusaki Person) -----------------------------------------
  "add-chosei-participant": (p, v) => {
    openRequest(v, p.requestId);
    assertPiiFreeHandle(String(p.participantHandle));
    if (!String(p.personId).trim()) fail("CHOSEI_PERSON_REQUIRED");
    const others = v.list("ChoseiParticipant").filter((x) => x.requestId === p.requestId && x.status === "invited");
    if (others.some((x) => x.participantHandle === p.participantHandle || x.personId === p.personId)) fail("CHOSEI_ALREADY_PARTICIPANT");
    return { status: "invited" };
  },
  "remove-chosei-participant": (_p, v, { target }) => {
    if (target!.status !== "invited") fail("CHOSEI_PARTICIPANT_REMOVED");
    if (requestOf(v, target!.requestId).status === "cancelled") fail("CHOSEI_REQUEST_CANCELLED");
  },
  "delete-chosei-participant": (_p, v, { target }) => {
    if (target!.status !== "removed") fail("CHOSEI_REMOVE_PARTICIPANT_BEFORE_DELETE");
    if (v.list("Availability").some((a) => a.requestId === target!.requestId && a.participantHandle === target!.participantHandle)) fail("CHOSEI_PARTICIPANT_HAS_ANSWERS");
  },

  // --- reminders to non-answerers (KOTOBA-164) -----------------------------------
  "send-answer-reminder": (p, v, { now }) => {
    const r = openRequest(v, p.requestId);
    beforeDeadline(r, now);
    if (!activeSlots(v, p.requestId).length) fail("CHOSEI_NO_ACTIVE_SLOTS");
    const pending = nonAnswererRows(v, p.requestId).length;
    if (pending === 0) fail("CHOSEI_NOBODY_TO_REMIND");
    if (p.recipientCount !== pending) fail("CHOSEI_RECIPIENT_COUNT_MISMATCH");
    if (v.list("ChoseiReminder").some((x) => x.requestId === p.requestId && Math.abs(ms(p.sentAt) - ms(x.sentAt)) < REMINDER_COOLDOWN_MS)) fail("CHOSEI_REMINDED_RECENTLY");
    const tier = computeConsentScope((REMINDER_CHANNEL_DIMENSIONS as Record<string, ConsentDimensions>)[String(p.channel)]);
    if (tier !== "notice-record") {
      if (p.actorKind !== "human") fail("CHOSEI_EXTERNAL_REMINDER_HUMAN_ONLY");
      if (!SHA256.test(String(p.consentRecordDigest ?? ""))) fail("CHOSEI_CONSENT_RECORD_MISSING");
      if (p.consentExpiresAt === undefined || ms(p.consentExpiresAt) <= now.getTime()) fail("CHOSEI_CONSENT_EXPIRED");
      if (tier === "owner-only" && p.ownerConfirmed !== true) fail("CHOSEI_OWNER_CONFIRMATION_REQUIRED");
    }
    return { consentScope: tier };
  },
  "delete-answer-reminder": () => {},
};
