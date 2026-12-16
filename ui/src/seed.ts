// Synthetic sample data (no real people, places or contact data), applied through the same OSDK
// actions as the screens. Dates are relative to "now" so the sample is always open.
import { addCandidateSlot, addChoseiParticipant, answerAvailability, createChoseiRequest } from "@chosei/osdk";
import { MY_PERSON_ID } from "./runtime.js";

export type SeedStep = readonly [definition: unknown, params: Record<string, unknown>];
export const SAMPLE_REQUEST_ID = "chosei-sample-teirei";

export function sampleSteps(me: string, now = new Date()): SeedStep[] {
  const at = (d: number, h: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, h).toISOString();
  const t = now.toISOString();
  const steps: SeedStep[] = [];
  const request = (requestId: string, title: string, durationMinutes: number, deadlineDays: number, extra: Record<string, unknown> = {}) =>
    steps.push([createChoseiRequest, { requestId, title, organizerHandle: me, durationMinutes, status: "open", answerDeadlineAt: at(deadlineDays, 18), createdAt: t, actorKind: "human", recurrence: "none", ...extra }]);
  const person = (requestId: string, participantId: string, participantHandle: string, personId: string) =>
    steps.push([addChoseiParticipant, { participantId, requestId, participantHandle, personId, invitedAt: t, actorKind: "human" }]);
  const slot = (requestId: string, slotId: string, startsAt: string, durationMinutes: number) => steps.push([addCandidateSlot, { slotId, requestId, startsAt, durationMinutes, status: "active", actorKind: "human" }]);
  const ans = (requestId: string, slotId: string, participantHandle: string, answer: string) =>
    steps.push([answerAvailability, { availabilityId: `ans-${slotId}-${participantHandle}`, requestId, slotId, participantHandle, answer, answeredAt: t, actorKind: "human" }]);

  const r1 = SAMPLE_REQUEST_ID;
  request(r1, "月例の打ち合わせ", 60, 5, { recurrence: "monthly", recurrenceCount: 6 });
  person(r1, "part-sample-me", me, MY_PERSON_ID);
  person(r1, "part-sample-aoi", "p-sample-aoi", "person-sample-aoi");
  person(r1, "part-sample-kaede", "p-sample-kaede", "person-sample-kaede");
  slot(r1, "slot-sample-a", at(7, 10), 60);
  slot(r1, "slot-sample-b", at(8, 14), 60);
  slot(r1, "slot-sample-c", at(9, 10), 60);
  ans(r1, "slot-sample-a", "p-sample-aoi", "yes");
  ans(r1, "slot-sample-b", "p-sample-aoi", "maybe");
  ans(r1, "slot-sample-c", "p-sample-aoi", "no");
  ans(r1, "slot-sample-a", "p-sample-kaede", "yes");
  ans(r1, "slot-sample-b", "p-sample-kaede", "no");

  const r2 = "chosei-sample-kangei";
  request(r2, "歓迎会", 120, 3);
  person(r2, "part-sample-me2", me, MY_PERSON_ID);
  slot(r2, "slot-sample-d", at(10, 19), 120);
  slot(r2, "slot-sample-e", at(11, 19), 120);
  ans(r2, "slot-sample-d", me, "yes");
  ans(r2, "slot-sample-e", me, "maybe");
  return steps;
}
