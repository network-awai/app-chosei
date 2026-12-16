// Query types (Functions) for Chosei: the questions the scheduling UI asks of the store.
// The tally and ranking are the pure rules of chosei-rules.mts.
import { tally, type Availability, type CandidateSlot } from "./chosei-rules.mts";
import { defineQuery, ms, type QueryType, type Row, type StoreView } from "./ontology-runtime.mts";

const listOf = <T,>(of: T) => ({ type: "list", of }) as const;
const TALLY = {
  type: "struct",
  fields: {
    slot: { type: "object", objectType: "CandidateSlot" },
    yes: { type: "integer" },
    maybe: { type: "integer" },
    no: { type: "integer" },
    score: { type: "integer" },
    everyoneCan: { type: "boolean" },
  },
} as const;

/** open / decided / cancelled. A decision record makes a request decided. */
export function effectiveStatus(v: StoreView, request: Row): string {
  if (request.status === "cancelled") return "cancelled";
  return v.list("ChoseiDecision").some((d) => d.requestId === request.requestId) ? "decided" : String(request.status);
}

export const activeSlots = (v: StoreView, requestId: unknown) => v.list("CandidateSlot").filter((s) => s.requestId === requestId && s.status === "active");
export const invitedParticipants = (v: StoreView, requestId: unknown) =>
  v.list("ChoseiParticipant").filter((p) => p.requestId === requestId && p.status === "invited");
const answersOf = (v: StoreView, requestId: unknown) => v.list("Availability").filter((a) => a.requestId === requestId);

/** Invited participants who have not answered every active slot, with how many answers are missing. */
export function nonAnswererRows(v: StoreView, requestId: unknown): Array<{ participant: Row; missing: number }> {
  const slots = activeSlots(v, requestId);
  const answers = answersOf(v, requestId);
  return invitedParticipants(v, requestId)
    .map((participant) => ({
      participant,
      missing: slots.filter((s) => !answers.some((a) => a.slotId === s.slotId && a.participantHandle === participant.participantHandle)).length,
    }))
    .filter((x) => x.missing > 0)
    .sort((a, b) => String(a.participant.participantHandle).localeCompare(String(b.participant.participantHandle)));
}

function tallyRows(v: StoreView, requestId: string) {
  const slots = activeSlots(v, requestId);
  const answers = answersOf(v, requestId);
  const expected = invitedParticipants(v, requestId).map((p) => p.participantHandle);
  return tally(slots as unknown as CandidateSlot[], answers as unknown as Availability[]).map((t) => {
    const slot = slots.find((s) => s.slotId === t.slotId)!;
    const ok = new Set(answers.filter((a) => a.slotId === t.slotId && a.answer !== "no").map((a) => a.participantHandle));
    return { slot, yes: t.yes, maybe: t.maybe, no: t.no, score: t.score, everyoneCan: expected.length > 0 && expected.every((h) => ok.has(h)) };
  });
}

export const bestSlot = defineQuery({
  apiName: "bestSlot",
  displayName: "Best slot",
  description: "The best active slot of a request (most yes/maybe, then fewest no, then earliest), or null when there is none.",
  parameters: { requestId: { dataType: { type: "string" }, required: true } },
  output: TALLY,
  run(v, p: { requestId: string }) {
    return tallyRows(v, p.requestId)[0] ?? null;
  },
});

export const slotTally = defineQuery({
  apiName: "slotTally",
  displayName: "Slot tally",
  description: "Every active slot of a request with its yes / maybe / no counts, best first.",
  parameters: { requestId: { dataType: { type: "string" }, required: true } },
  output: listOf(TALLY),
  run(v, p: { requestId: string }) {
    return tallyRows(v, p.requestId);
  },
});

export const nonAnswerers = defineQuery({
  apiName: "nonAnswerers",
  displayName: "Who has not answered",
  description: "Invited participants (renrakusaki Person behind an opaque handle) who have not answered every active slot.",
  parameters: { requestId: { dataType: { type: "string" }, required: true } },
  output: listOf({ type: "struct", fields: { participant: { type: "object", objectType: "ChoseiParticipant" }, missing: { type: "integer" } } }),
  run(v, p: { requestId: string }) {
    return nonAnswererRows(v, p.requestId);
  },
});

export const requestsAwaitingAnswer = defineQuery({
  apiName: "requestsAwaitingAnswer",
  displayName: "Requests waiting for my answer",
  description: "Open requests whose deadline has not passed and where this participant still has slots to answer, earliest deadline first.",
  parameters: {
    participantHandle: { dataType: { type: "string" }, required: true },
    now: { dataType: { type: "timestamp" }, required: true },
  },
  output: listOf({ type: "object", objectType: "ChoseiRequest" }),
  run(v, p: { participantHandle: string; now: string }) {
    const now = ms(p.now);
    return v
      .list("ChoseiRequest")
      .filter((r) => effectiveStatus(v, r) === "open" && ms(r.answerDeadlineAt) >= now)
      .filter((r) => nonAnswererRows(v, r.requestId).some((x) => x.participant.participantHandle === p.participantHandle))
      .sort((a, b) => ms(a.answerDeadlineAt) - ms(b.answerDeadlineAt) || String(a.requestId).localeCompare(String(b.requestId)));
  },
});

export const QUERY_TYPES: Record<string, QueryType<any, any>> = {
  bestSlot,
  slotTally,
  nonAnswerers,
  requestsAwaitingAnswer,
};
