// Every Chosei Function (query type) has a test; the last check fails when one is missing.
import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { QUERY_TYPES } from "./functions.mts";
import type { Params } from "./ontology-runtime.mts";
import { createDomainOsdkRuntime } from "./runtime.mts";

const NOW = new Date("2026-12-16T09:00:00.000Z");
const covered = new Set<string>();

function seeded() {
  const rt = createDomainOsdkRuntime();
  const run = (a: string, p: Params) => {
    const r = rt.execute(a, p, NOW);
    assert.equal(r.ok, true, `${a}: ${r.ok ? "" : r.code}`);
  };
  const request = (requestId: string, answerDeadlineAt: string) =>
    run("create-chosei-request", { requestId, title: requestId, organizerHandle: "org-7f3a", durationMinutes: 30, status: "open", answerDeadlineAt, createdAt: "2026-12-16T08:00:00.000Z", actorKind: "human" });
  const slot = (requestId: string, slotId: string, startsAt: string) => run("add-candidate-slot", { slotId, requestId, startsAt, durationMinutes: 30, status: "active", actorKind: "human" });
  const part = (requestId: string, participantId: string, participantHandle: string) =>
    run("add-chosei-participant", { participantId, requestId, participantHandle, personId: `person-${participantHandle}`, invitedAt: "2026-12-16T08:00:00.000Z", actorKind: "human" });
  const ans = (requestId: string, slotId: string, h: string, answer: string) =>
    run("answer-availability", { availabilityId: `${slotId}-${h}`, requestId, slotId, participantHandle: h, answer, answeredAt: "2026-12-16T08:30:00.000Z", actorKind: "human" });

  request("r1", "2026-12-20T00:00:00.000Z");
  slot("r1", "s-early", "2026-12-22T01:00:00.000Z");
  slot("r1", "s-mid", "2026-12-23T01:00:00.000Z");
  slot("r1", "s-late", "2026-12-24T01:00:00.000Z");
  for (const [i, h] of ["pa-1111", "pb-2222", "pc-3333"].entries()) part("r1", `p${i}`, h);
  // s-mid: yes, yes, maybe = 5; s-late: yes, yes = 4 with one missing; s-early: no, yes = 2.
  ans("r1", "s-mid", "pa-1111", "yes");
  ans("r1", "s-mid", "pb-2222", "yes");
  ans("r1", "s-mid", "pc-3333", "maybe");
  ans("r1", "s-late", "pa-1111", "yes");
  ans("r1", "s-late", "pb-2222", "yes");
  ans("r1", "s-early", "pa-1111", "no");
  ans("r1", "s-early", "pb-2222", "yes");
  request("r2", "2026-12-18T00:00:00.000Z");
  slot("r2", "t1", "2026-12-19T01:00:00.000Z");
  part("r2", "q0", "pc-3333");
  request("r3", "2026-12-30T00:00:00.000Z");
  slot("r3", "u1", "2027-01-05T01:00:00.000Z");
  part("r3", "w0", "pc-3333");
  return { rt, run };
}
const q = (rt: ReturnType<typeof seeded>["rt"], name: string, p: Params) => {
  covered.add(name);
  return rt.query(name, p);
};
type Tally = { slot: { slotId: string }; yes: number; maybe: number; no: number; score: number; everyoneCan: boolean };

describe("Chosei Functions", () => {
  it("bestSlot: highest score, then fewest no, then earliest; says whether everyone can come", () => {
    const { rt, run } = seeded();
    const best = q(rt, "bestSlot", { requestId: "r1" }) as Tally;
    assert.deepEqual([best.slot.slotId, best.yes, best.maybe, best.no, best.score, best.everyoneCan], ["s-mid", 2, 1, 0, 5, true]);
    run("change-availability", { objectToModifyParameter: "s-mid-pc-3333", answer: "no", answeredAt: "2026-12-16T08:45:00.000Z", actorKind: "human" });
    run("answer-availability", { availabilityId: "s-late-pc-3333", requestId: "r1", slotId: "s-late", participantHandle: "pc-3333", answer: "maybe", answeredAt: "2026-12-16T08:45:00.000Z", actorKind: "human" });
    assert.equal((q(rt, "bestSlot", { requestId: "r1" }) as Tally).slot.slotId, "s-late");
    assert.equal(q(rt, "bestSlot", { requestId: "nope" }), null);
  });
  it("slotTally: every active slot ranked; removed slots drop out", () => {
    const { rt, run } = seeded();
    const ids = () => (q(rt, "slotTally", { requestId: "r1" }) as Tally[]).map((t) => [t.slot.slotId, t.score, t.everyoneCan]);
    assert.deepEqual(ids(), [["s-mid", 5, true], ["s-late", 4, false], ["s-early", 2, false]]);
    run("remove-candidate-slot", { objectToModifyParameter: "s-mid", status: "removed", actorKind: "human" });
    assert.deepEqual(ids(), [["s-late", 4, false], ["s-early", 2, false]]);
  });
  it("nonAnswerers: invited participants missing an answer for some active slot", () => {
    const { rt, run } = seeded();
    const rows = () => (q(rt, "nonAnswerers", { requestId: "r1" }) as Array<{ participant: { participantHandle: string; personId: string }; missing: number }>)
      .map((x) => [x.participant.participantHandle, x.participant.personId, x.missing]);
    assert.deepEqual(rows(), [["pc-3333", "person-pc-3333", 2]]);
    run("remove-chosei-participant", { objectToModifyParameter: "p2", status: "removed", actorKind: "human" });
    assert.deepEqual(rows(), []);
    run("add-candidate-slot", { slotId: "s-new", requestId: "r1", startsAt: "2026-12-25T01:00:00.000Z", durationMinutes: 30, status: "active", actorKind: "human" });
    assert.deepEqual(rows(), [["pa-1111", "person-pa-1111", 1], ["pb-2222", "person-pb-2222", 1]]);
  });
  it("requestsAwaitingAnswer: open, before the deadline, earliest deadline first", () => {
    const { rt, run } = seeded();
    const ids = (now: string, h = "pc-3333") => (q(rt, "requestsAwaitingAnswer", { participantHandle: h, now }) as Array<{ requestId: string }>).map((r) => r.requestId);
    assert.deepEqual(ids("2026-12-16T09:00:00.000Z"), ["r2", "r1", "r3"]);
    assert.deepEqual(ids("2026-12-19T00:00:00.000Z"), ["r1", "r3"]);
    assert.deepEqual(ids("2026-12-16T09:00:00.000Z", "pa-1111"), []);
    run("decide-chosei-slot", { decisionId: "d1", requestId: "r1", slotId: "s-mid", yoteiEventId: "chosei-d1", decidedAt: "2026-12-16T09:00:00.000Z", actorKind: "human" });
    assert.deepEqual(ids("2026-12-16T09:00:00.000Z"), ["r2", "r3"]);
  });
});

after(() => {
  assert.deepEqual([...covered].sort(), Object.keys(QUERY_TYPES).sort(), "every Function has a test");
});
