// Every Chosei action through the ontology runtime: one accepted case and at least one rejected
// case. The last check fails when an action declared in ontology.json has no accepted case here.
// Fixtures are synthetic and PII-free (opaque handles, digests only).
import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import type { Params } from "./ontology-runtime.mts";
import { createDomainOsdkRuntime, readIr } from "./runtime.mts";
import { yoteiEventIdFor, yoteiRecurrenceParams, YOTEI_SET_RECURRENCE_PARAMETERS } from "./yotei-bridge.mts";

const NOW = new Date("2026-12-16T09:00:00.000Z");
const T0 = "2026-12-16T08:00:00.000Z";
const T1 = "2026-12-16T08:30:00.000Z";
const DEADLINE = "2026-12-20T00:00:00.000Z";
const D1 = "c".repeat(64);
const D2 = "d".repeat(64);

const covered = new Set<string>();
type Rt = ReturnType<typeof createDomainOsdkRuntime>;
function ok(rt: Rt, action: string, params: Params, now = NOW) {
  const r = rt.execute(action, params, now);
  assert.equal(r.ok, true, `${action}: ${r.ok ? "" : r.code}`);
  covered.add(action);
  return r;
}
function rejects(rt: Rt, action: string, params: Params, code: string, now = NOW) {
  assert.deepEqual(rt.execute(action, params, now), { ok: false, code }, action);
}
const req = (requestId: string, extra: Params = {}) => ({
  requestId, title: "Weekly sync", organizerHandle: "org-7f3a", durationMinutes: 30, status: "open",
  answerDeadlineAt: DEADLINE, createdAt: T0, actorKind: "human", ...extra,
});
const slot = (slotId: string, startsAt: string, extra: Params = {}) => ({ slotId, requestId: "r1", startsAt, durationMinutes: 30, status: "active", actorKind: "human", ...extra });
const ans = (slotId: string, participantHandle: string, answer: string, extra: Params = {}) => ({
  availabilityId: `${slotId}-${participantHandle}`, requestId: "r1", slotId, participantHandle, answer, answeredAt: T1, actorKind: "human", ...extra,
});
const part = (participantId: string, participantHandle: string, personId: string) => ({
  participantId, requestId: "r1", participantHandle, personId, invitedAt: T0, actorKind: "agent",
});

/** An open request with two slots and two expected participants. */
function world(): Rt {
  const rt = createDomainOsdkRuntime();
  ok(rt, "create-chosei-request", req("r1"));
  ok(rt, "add-candidate-slot", slot("s1", "2026-12-22T01:00:00.000Z"));
  ok(rt, "add-candidate-slot", slot("s2", "2026-12-23T01:00:00.000Z"));
  ok(rt, "add-chosei-participant", part("p1", "pa-1111", "person-a1"));
  ok(rt, "add-chosei-participant", part("p2", "pb-2222", "person-b2"));
  return rt;
}

describe("Chosei actions", () => {
  it("requests: create (one-off or recurring) / update / extend deadline / cancel / delete", () => {
    const rt = world();
    rejects(rt, "create-chosei-request", req("r2", { answerDeadlineAt: "2026-12-16T08:30:00.000Z" }), "CHOSEI_DEADLINE_IN_PAST");
    rejects(rt, "create-chosei-request", req("r2", { answerDeadlineAt: "2026-12-15T00:00:00.000Z" }), "CHOSEI_DEADLINE_BEFORE_CREATION");
    rejects(rt, "create-chosei-request", req("r2", { title: "mail a@b.example" }), "CHOSEI_TEXT_CONTAINS_CONTACT_DATA");
    rejects(rt, "create-chosei-request", req("r2", { recurrence: "weekly" }), "CHOSEI_RECURRENCE_COUNT_OUT_OF_RANGE");
    rejects(rt, "create-chosei-request", req("r2", { recurrenceCount: 4 }), "CHOSEI_RECURRENCE_COUNT_WITHOUT_RECURRENCE");
    rejects(rt, "create-chosei-request", req("r2", { recurrence: "daily", recurrenceCount: 4 }), "PARAM_NOT_ALLOWED:recurrence");
    ok(rt, "create-chosei-request", req("r2", { recurrence: "biweekly", recurrenceCount: 6 }));
    assert.equal(rt.view.get("ChoseiRequest", "r1")?.recurrence, "none");

    ok(rt, "update-chosei-request", { objectToModifyParameter: "r1", title: "Weekly sync (v2)", actorKind: "human", updatedAt: T1 });
    rejects(rt, "update-chosei-request", { objectToModifyParameter: "r1", actorKind: "human", updatedAt: T1 }, "CHOSEI_NOTHING_TO_UPDATE");
    rejects(rt, "update-chosei-request", { objectToModifyParameter: "r1", durationMinutes: 0, actorKind: "human", updatedAt: T1 }, "CHOSEI_INVALID_DURATION");
    rejects(rt, "update-chosei-request", { objectToModifyParameter: "r1", title: "x", actorKind: "human", updatedAt: "2026-12-16T07:00:00.000Z" }, "CHOSEI_STALE_UPDATE");

    ok(rt, "extend-answer-deadline", { objectToModifyParameter: "r1", answerDeadlineAt: "2026-12-21T00:00:00.000Z", actorKind: "agent", updatedAt: T1 });
    rejects(rt, "extend-answer-deadline", { objectToModifyParameter: "r1", answerDeadlineAt: DEADLINE, actorKind: "agent", updatedAt: T1 }, "CHOSEI_DEADLINE_NOT_LATER");

    rejects(rt, "cancel-chosei-request", { objectToModifyParameter: "r1", status: "cancelled", actorKind: "agent" }, "PARAM_NOT_ALLOWED:actorKind");
    rejects(rt, "delete-chosei-request", { objectToDeleteParameter: "r2" }, "CHOSEI_CANCEL_BEFORE_DELETE");
    ok(rt, "cancel-chosei-request", { objectToModifyParameter: "r2", status: "cancelled", actorKind: "human" });
    rejects(rt, "cancel-chosei-request", { objectToModifyParameter: "r2", status: "cancelled", actorKind: "human" }, "CHOSEI_REQUEST_ALREADY_CANCELLED");
    rejects(rt, "extend-answer-deadline", { objectToModifyParameter: "r2", answerDeadlineAt: "2026-12-21T00:00:00.000Z", actorKind: "human", updatedAt: T1 }, "CHOSEI_REQUEST_NOT_OPEN");
    ok(rt, "delete-chosei-request", { objectToDeleteParameter: "r2" });
    ok(rt, "cancel-chosei-request", { objectToModifyParameter: "r1", status: "cancelled", actorKind: "human" });
    rejects(rt, "delete-chosei-request", { objectToDeleteParameter: "r1" }, "CHOSEI_REQUEST_HAS_SLOTS");
  });

  it("slots: add / remove / delete", () => {
    const rt = world();
    rejects(rt, "add-candidate-slot", slot("s3", "2026-12-22T01:00:00.000Z"), "CHOSEI_DUPLICATE_SLOT_TIME");
    rejects(rt, "add-candidate-slot", slot("s3", "2026-12-24T01:00:00.000Z", { requestId: "nope" }), "CHOSEI_REQUEST_NOT_FOUND");
    rejects(rt, "delete-candidate-slot", { objectToDeleteParameter: "s2" }, "CHOSEI_REMOVE_SLOT_BEFORE_DELETE");
    ok(rt, "remove-candidate-slot", { objectToModifyParameter: "s2", status: "removed", actorKind: "agent" });
    rejects(rt, "remove-candidate-slot", { objectToModifyParameter: "s2", status: "removed", actorKind: "agent" }, "CHOSEI_SLOT_NOT_FOUND");
    ok(rt, "delete-candidate-slot", { objectToDeleteParameter: "s2" });
    ok(rt, "answer-availability", ans("s1", "pa-1111", "yes"));
    ok(rt, "remove-candidate-slot", { objectToModifyParameter: "s1", status: "removed", actorKind: "human" });
    rejects(rt, "delete-candidate-slot", { objectToDeleteParameter: "s1" }, "CHOSEI_SLOT_HAS_ANSWERS");
  });

  it("answers: only participants, once per slot, change / withdraw before the deadline", () => {
    const rt = world();
    ok(rt, "answer-availability", ans("s1", "pa-1111", "maybe"));
    rejects(rt, "answer-availability", ans("s1", "pa-1111", "yes", { availabilityId: "dup" }), "CHOSEI_ALREADY_ANSWERED");
    rejects(rt, "answer-availability", ans("s1", "px-9999", "yes"), "CHOSEI_NOT_A_PARTICIPANT");
    rejects(rt, "answer-availability", ans("s1", "pb-2222", "yes", { actorKind: "agent" }), "PARAM_NOT_ALLOWED:actorKind");
    rejects(rt, "answer-availability", ans("s1", "pb-2222", "yes"), "CHOSEI_ANSWERS_CLOSED", new Date("2026-12-21T00:00:00.000Z"));
    ok(rt, "change-availability", { objectToModifyParameter: "s1-pa-1111", answer: "yes", answeredAt: "2026-12-16T08:40:00.000Z", actorKind: "human" });
    assert.equal(rt.view.get("Availability", "s1-pa-1111")?.answer, "yes");
    rejects(rt, "change-availability", { objectToModifyParameter: "s1-pa-1111", answer: "yes", answeredAt: "2026-12-16T08:50:00.000Z", actorKind: "human" }, "CHOSEI_ANSWER_UNCHANGED");
    rejects(rt, "change-availability", { objectToModifyParameter: "s1-pa-1111", answer: "no", answeredAt: T0, actorKind: "human" }, "CHOSEI_STALE_ANSWER");
    rejects(rt, "withdraw-availability", { objectToDeleteParameter: "s1-pa-1111" }, "CHOSEI_ANSWERS_CLOSED", new Date("2026-12-21T00:00:00.000Z"));
    ok(rt, "withdraw-availability", { objectToDeleteParameter: "s1-pa-1111" });
    // Without a participant list anyone with the link answers.
    ok(rt, "create-chosei-request", req("open1"));
    ok(rt, "add-candidate-slot", slot("o1", "2026-12-22T01:00:00.000Z", { requestId: "open1" }));
    ok(rt, "answer-availability", ans("o1", "pz-0000", "no", { requestId: "open1" }));
  });

  it("decisions: a person decides once; the Yotei event id is deterministic; recurring requests add a Yotei recurrence", () => {
    const rt = world();
    const d = { decisionId: "d1", requestId: "r1", slotId: "s1", yoteiEventId: yoteiEventIdFor("d1"), decidedAt: T1, actorKind: "human" };
    rejects(rt, "decide-chosei-slot", { ...d, actorKind: "agent" }, "PARAM_NOT_ALLOWED:actorKind");
    rejects(rt, "decide-chosei-slot", { ...d, yoteiEventId: "evt-x" }, "CHOSEI_YOTEI_EVENT_ID_MISMATCH");
    rejects(rt, "decide-chosei-slot", { ...d, slotId: "nope" }, "CHOSEI_SLOT_NOT_FOUND");
    ok(rt, "decide-chosei-slot", d);
    rejects(rt, "decide-chosei-slot", { ...d, decisionId: "d2", yoteiEventId: yoteiEventIdFor("d2") }, "CHOSEI_REQUEST_NOT_OPEN");
    rejects(rt, "add-candidate-slot", slot("s9", "2026-12-24T01:00:00.000Z"), "CHOSEI_REQUEST_NOT_OPEN");
    rejects(rt, "delete-chosei-decision", { objectToDeleteParameter: "d1" }, "CHOSEI_DECISION_IS_FINAL");
    ok(rt, "cancel-chosei-request", { objectToModifyParameter: "r1", status: "cancelled", actorKind: "human" });
    ok(rt, "delete-chosei-decision", { objectToDeleteParameter: "d1" });

    const request = { ...req("r3", { recurrence: "biweekly", recurrenceCount: 6 }) } as never;
    const params = yoteiRecurrenceParams(request, { decisionId: "d3", requestId: "r3", slotId: "s1", yoteiEventId: yoteiEventIdFor("d3"), decidedAt: T1 });
    assert.deepEqual(Object.keys(params!).sort(), [...YOTEI_SET_RECURRENCE_PARAMETERS].sort());
    assert.deepEqual([params!.frequency, params!.interval, params!.count, params!.eventId], ["weekly", 2, 6, "chosei-d3"]);
    assert.equal(yoteiRecurrenceParams(req("r4") as never, { decisionId: "d4", requestId: "r4", slotId: "s1", yoteiEventId: "chosei-d4", decidedAt: T1 }), null);
  });

  it("invitations: consent scope must match the channel; links revoke, sends do not", () => {
    const rt = world();
    const inv = { invitationId: "i1", requestId: "r1", channel: "share-link", destinationDigest: D2, consentScope: "explicit-per-operation", consentRecordDigest: D1, sentAt: T1, actorKind: "human" };
    rejects(rt, "send-chosei-invitation", { ...inv, consentScope: "owner-only" }, "CHOSEI_CONSENT_SCOPE_MISMATCH");
    rejects(rt, "send-chosei-invitation", { ...inv, destinationDigest: "someone@example.test" }, "CHOSEI_DESTINATION_NOT_DIGEST");
    rejects(rt, "send-chosei-invitation", { ...inv, destination: "someone@example.test" }, "ADR-0093:FORBIDDEN_KEY:destination");
    ok(rt, "send-chosei-invitation", inv);
    ok(rt, "send-chosei-invitation", { ...inv, invitationId: "i2", channel: "external-send", consentScope: "owner-only" });
    rejects(rt, "revoke-chosei-invitation", { objectToModifyParameter: "i2", state: "revoked", revokedAt: T1 }, "CHOSEI_SEND_CANNOT_BE_RECALLED");
    rejects(rt, "delete-chosei-invitation", { objectToDeleteParameter: "i1" }, "CHOSEI_INVITATION_STILL_ACTIVE");
    ok(rt, "revoke-chosei-invitation", { objectToModifyParameter: "i1", state: "revoked", revokedAt: T1 });
    rejects(rt, "revoke-chosei-invitation", { objectToModifyParameter: "i1", state: "revoked", revokedAt: T1 }, "CHOSEI_INVITATION_REVOKED");
    ok(rt, "delete-chosei-invitation", { objectToDeleteParameter: "i1" });
  });

  it("participants (renrakusaki Person): add / remove / delete", () => {
    const rt = world();
    rejects(rt, "add-chosei-participant", part("p3", "pa-1111", "person-c3"), "CHOSEI_ALREADY_PARTICIPANT");
    rejects(rt, "add-chosei-participant", part("p3", "pc-3333", "person-a1"), "CHOSEI_ALREADY_PARTICIPANT");
    rejects(rt, "add-chosei-participant", part("p3", "Taro Example", "person-c3"), "CHOSEI_HANDLE_NOT_OPAQUE");
    rejects(rt, "add-chosei-participant", part("p3", "pc-09012345678", "person-c3"), "CHOSEI_HANDLE_LOOKS_LIKE_PHONE");
    ok(rt, "add-chosei-participant", part("p3", "pc-3333", "person-c3"));
    ok(rt, "answer-availability", ans("s1", "pc-3333", "no"));
    ok(rt, "remove-chosei-participant", { objectToModifyParameter: "p3", status: "removed", actorKind: "human" });
    rejects(rt, "remove-chosei-participant", { objectToModifyParameter: "p3", status: "removed", actorKind: "human" }, "CHOSEI_PARTICIPANT_REMOVED");
    rejects(rt, "delete-chosei-participant", { objectToDeleteParameter: "p3" }, "CHOSEI_PARTICIPANT_HAS_ANSWERS");
    rejects(rt, "delete-chosei-participant", { objectToDeleteParameter: "p2" }, "CHOSEI_REMOVE_PARTICIPANT_BEFORE_DELETE");
    ok(rt, "remove-chosei-participant", { objectToModifyParameter: "p2", status: "removed", actorKind: "agent" });
    ok(rt, "delete-chosei-participant", { objectToDeleteParameter: "p2" });
  });

  it("reminders: only to non-answerers, before the deadline, consent-gated, at most daily", () => {
    const rt = world();
    ok(rt, "answer-availability", ans("s1", "pa-1111", "yes"));
    ok(rt, "answer-availability", ans("s2", "pa-1111", "no"));
    // pa-1111 answered both slots; only pb-2222 is still missing.
    const rem = { reminderId: "m1", requestId: "r1", channel: "in-app", recipientCount: 1, ownerConfirmed: false, sentAt: T1, actorKind: "agent" };
    rejects(rt, "send-answer-reminder", { ...rem, recipientCount: 2 }, "CHOSEI_RECIPIENT_COUNT_MISMATCH");
    rejects(rt, "send-answer-reminder", rem, "CHOSEI_ANSWERS_CLOSED", new Date("2026-12-21T00:00:00.000Z"));
    rejects(rt, "send-answer-reminder", { ...rem, channel: "external-send" }, "CHOSEI_EXTERNAL_REMINDER_HUMAN_ONLY");
    rejects(rt, "send-answer-reminder", { ...rem, channel: "external-send", actorKind: "human" }, "CHOSEI_CONSENT_RECORD_MISSING");
    rejects(rt, "send-answer-reminder", { ...rem, channel: "external-send", actorKind: "human", consentRecordDigest: D1, consentExpiresAt: "2026-12-16T08:59:00.000Z" }, "CHOSEI_CONSENT_EXPIRED");
    rejects(rt, "send-answer-reminder", { ...rem, channel: "external-send", actorKind: "human", consentRecordDigest: D1, consentExpiresAt: DEADLINE }, "CHOSEI_OWNER_CONFIRMATION_REQUIRED");
    ok(rt, "send-answer-reminder", rem);
    assert.equal(rt.view.get("ChoseiReminder", "m1")?.consentScope, "notice-record");
    rejects(rt, "send-answer-reminder", { ...rem, reminderId: "m2", sentAt: "2026-12-16T20:00:00.000Z" }, "CHOSEI_REMINDED_RECENTLY");
    ok(rt, "send-answer-reminder", { ...rem, reminderId: "m3", channel: "external-send", actorKind: "human", ownerConfirmed: true, consentRecordDigest: D1, consentExpiresAt: DEADLINE, sentAt: "2026-12-17T09:00:00.000Z" });
    assert.equal(rt.view.get("ChoseiReminder", "m3")?.consentScope, "owner-only");
    ok(rt, "answer-availability", ans("s1", "pb-2222", "yes"));
    ok(rt, "answer-availability", ans("s2", "pb-2222", "maybe"));
    rejects(rt, "send-answer-reminder", { ...rem, reminderId: "m4", recipientCount: 0, sentAt: "2026-12-18T09:00:00.000Z" }, "CHOSEI_NOBODY_TO_REMIND");
    ok(rt, "delete-answer-reminder", { objectToDeleteParameter: "m1" });
  });

  it("VALIDATE_ONLY writes nothing; Green-Cross and Credential Cards fail closed", () => {
    const rt = world();
    assert.equal(rt.apply("create-chosei-request", req("r9"), { mode: "VALIDATE_ONLY", now: NOW }).ok, true);
    assert.equal(rt.view.get("ChoseiRequest", "r9"), undefined);
    assert.equal(rt.execute("create-chosei-request", { ...req("r9"), egressPermitted: true }, NOW).ok, false);
    assert.deepEqual(rt.execute("create-chosei-request", { ...req("r9"), title: "ghp_abcdefghijklmnopqrstuvwxyz0123" }, NOW), { ok: false, code: "ADR-0093:SECRET_VALUE:title" });
    rejects(rt, "create-chosei-request", { ...req("r9"), location: "x" }, "PARAM_UNDECLARED:location");
  });
});

after(() => {
  const declared = Object.values(readIr("ontology.json").ontology.actionTypes as Record<string, { actionType: { metadata: { apiName: string } } }>)
    .map((a) => a.actionType.metadata.apiName)
    .sort();
  assert.deepEqual([...covered].sort(), declared, "every declared action has an accepted case");
});
