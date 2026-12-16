import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import * as sdk from "./sdk/dist/index.js";
import { actions as semanticActions } from "./sdk/semantic-actions.ts";
import { loadOntology, renderContractMts, renderOntologyMts } from "./project-ontology.mts";
import { readForms } from "./kotoba-reader.mts";
import { loadActionSpecs } from "./ontology-runtime.mts";
import { ACTIONS, CROSS_ONTOLOGY_LINKS, OBJECT_TYPES, ONTOLOGY_RID } from "./oac-contract.mts";
import {
  addSlot, answer, assertPiiFreeHandle, cancel, ChoseiRuleError, decide, removeSlot, tally, validateRequest,
  type Availability, type CandidateSlot, type ChoseiDecision, type ChoseiRequest,
} from "./chosei-rules.mts";
import { CHANNEL_DIMENSIONS, computeConsentScope, destinationDigest, evaluateInvitation, type InvitationRequest } from "./consent.mts";
import { YOTEI_ACTION, YOTEI_SAVE_EVENT_PARAMETERS, yoteiEventIdFor, yoteiSaveEventParams } from "./yotei-bridge.mts";

const osdkDir = import.meta.dirname;
const NOW = new Date("2026-12-16T09:00:00.000Z");
const rule = (code: string) => (e: unknown) => e instanceof ChoseiRuleError && e.message === code;

const request: ChoseiRequest = {
  requestId: "req-1", title: "Weekly sync", organizerHandle: "org-7f3a", durationMinutes: 30, status: "open",
  answerDeadlineAt: "2026-12-20T00:00:00.000Z", createdAt: "2026-12-15T00:00:00.000Z",
};
const slot = (slotId: string, startsAt: string): CandidateSlot => ({ slotId, requestId: "req-1", startsAt, durationMinutes: 30, status: "active" });
const ans = (slotId: string, participantHandle: string, a: Availability["answer"]): Availability => ({
  availabilityId: `${slotId}-${participantHandle}`, requestId: "req-1", slotId, participantHandle, answer: a, answeredAt: "2026-12-16T08:00:00.000Z",
});

test("the .kotoba module is canonical: generated ontology.mts and oac-contract.mts match it byte for byte", async () => {
  const o = loadOntology();
  assert.equal(await readFile(join(osdkDir, "ontology.mts"), "utf8"), renderOntologyMts(o));
  assert.equal(await readFile(join(osdkDir, "oac-contract.mts"), "utf8"), renderContractMts(o));
  assert.deepEqual(o.klasses.map((k) => k.apiName), ["ChoseiRequest", "CandidateSlot", "Availability", "ChoseiDecision", "ChoseiInvitation", "ChoseiParticipant", "ChoseiReminder"]);
  assert.equal(ONTOLOGY_RID, "ri.ontology.main.ontology.network-awai-app-chosei-v1");
});

test("the reader rejects EDN reader tags and unbalanced forms", () => {
  assert.throws(() => readForms("(a #inst \"2026\")"), /reader tags/);
  assert.throws(() => readForms("(a [b)"), /unexpected \)|missing/);
});

test("ontology.json has the seven object types, create / change / delete actions and no function rules", async () => {
  const raw = JSON.parse(await readFile(join(osdkDir, "ontology.json"), "utf8"));
  const objects = Object.keys(raw.ontology.objectTypes).sort();
  assert.deepEqual(objects, ["Availability", "CandidateSlot", "ChoseiDecision", "ChoseiInvitation", "ChoseiParticipant", "ChoseiReminder", "ChoseiRequest"].sort());
  // Yotei CalendarEvent and renrakusaki Person are imported by reference, never copied.
  assert.deepEqual(Object.keys(raw.importedOntology?.objectTypes ?? {}).sort(), ["CalendarEvent", "Person"]);
  assert.ok("chosei-decision-yotei-event" in raw.ontology.linkTypes && "chosei-participant-person" in raw.ontology.linkTypes);
  const actionNames = Object.keys(raw.ontology.actionTypes).sort();
  assert.deepEqual(actionNames, [
    "add-candidate-slot", "add-chosei-participant", "answer-availability", "cancel-chosei-request", "change-availability",
    "create-chosei-request", "decide-chosei-slot", "delete-answer-reminder", "delete-candidate-slot", "delete-chosei-decision",
    "delete-chosei-invitation", "delete-chosei-participant", "delete-chosei-request", "extend-answer-deadline",
    "remove-candidate-slot", "remove-chosei-participant", "revoke-chosei-invitation", "send-answer-reminder",
    "send-chosei-invitation", "update-chosei-request", "withdraw-availability",
  ]);
  // Every object type has a create and a delete action, and all but the answer-only decision a change.
  const kinds = new Map<string, Set<string>>();
  for (const a of Object.values(loadActionSpecs(raw))) kinds.set(a.objectType, (kinds.get(a.objectType) ?? new Set()).add(a.kind));
  for (const o of objects) {
    const k = kinds.get(o) ?? new Set();
    assert.ok(k.has("create") && k.has("delete") && (k.has("modify") || o === "ChoseiDecision" || o === "ChoseiReminder"), `${o}: ${[...k]}`);
  }
  for (const [name, entry] of Object.entries<any>(raw.ontology.actionTypes)) {
    const rules = entry.actionType.actionTypeLogic.logic.rules;
    assert(rules.length > 0 && rules.every((r: { type: string }) => r.type !== "functionRule"), name);
  }
  for (const [name, entry] of Object.entries<any>(raw.ontology.objectTypes)) {
    const names = Object.values<any>(entry.objectType.propertyTypes).map((p) => p.displayMetadata?.displayName);
    assert.equal(new Set(names).size, names.length, name);
  }
  // Modify actions only touch the declared parameters.
  assert.deepEqual([...semanticActions["cancel-chosei-request"].parameters.map((p) => p.name)].sort(), ["actorKind", "objectToModifyParameter", "status"].sort());
  assert.deepEqual([...semanticActions["remove-candidate-slot"].parameters.map((p) => p.name)].sort(), ["actorKind", "objectToModifyParameter", "status"].sort());
  assert.ok(sdk.$Actions.decideChoseiSlot && sdk.$Objects.ChoseiDecision);
});

test("request, slot, answer, decide and cancel rules", () => {
  validateRequest(request);
  assert.throws(() => validateRequest({ ...request, title: "call me at taro@example.com" }), rule("CHOSEI_TEXT_CONTAINS_CONTACT_DATA"));
  assert.throws(() => validateRequest({ ...request, answerDeadlineAt: request.createdAt }), rule("CHOSEI_DEADLINE_BEFORE_CREATION"));

  let slots = addSlot(request, [], slot("s1", "2026-12-21T01:00:00.000Z"));
  slots = addSlot(request, slots, slot("s2", "2026-12-22T01:00:00.000Z"));
  slots = addSlot(request, slots, slot("s3", "2026-12-23T01:00:00.000Z"));
  assert.throws(() => addSlot(request, slots, slot("s4", "2026-12-22T01:00:00.000Z")), rule("CHOSEI_DUPLICATE_SLOT_TIME"));

  let answers: Availability[] = [];
  answers = answer(request, slots, answers, ans("s1", "p-alpha", "yes"), NOW);
  answers = answer(request, slots, answers, ans("s1", "p-bravo", "no"), NOW);
  answers = answer(request, slots, answers, ans("s2", "p-alpha", "yes"), NOW);
  answers = answer(request, slots, answers, ans("s2", "p-bravo", "maybe"), NOW);
  answers = answer(request, slots, answers, ans("s3", "p-alpha", "maybe"), NOW);
  // A newer answer replaces the older one for the same participant and slot.
  answers = answer(request, slots, answers, ans("s2", "p-bravo", "yes"), NOW);
  assert.equal(answers.filter((a) => a.slotId === "s2" && a.participantHandle === "p-bravo").length, 1);
  assert.throws(() => answer(request, slots, answers, ans("s1", "taro@example.com", "yes"), NOW), rule("CHOSEI_HANDLE_NOT_OPAQUE"));
  assert.throws(() => answer(request, slots, answers, ans("s1", "p-alpha", "yes"), new Date("2026-12-21T00:00:00Z")), rule("CHOSEI_ANSWERS_CLOSED"));

  assert.deepEqual(tally(slots, answers).map((t) => [t.slotId, t.score]), [["s2", 4], ["s1", 2], ["s3", 1]]);
  slots = removeSlot(request, slots, "s2");
  assert.deepEqual(tally(slots, answers).map((t) => t.slotId), ["s1", "s3"]);
  assert.throws(() => answer(request, slots, answers, ans("s2", "p-charlie", "yes"), NOW), rule("CHOSEI_SLOT_NOT_FOUND"));

  const decision: ChoseiDecision = { decisionId: "d-1", requestId: "req-1", slotId: "s1", yoteiEventId: yoteiEventIdFor("d-1"), decidedAt: "2026-12-16T09:00:00.000Z" };
  assert.throws(() => decide(request, slots, [], decision, "agent"), rule("CHOSEI_DECISION_HUMAN_ONLY"));
  assert.throws(() => decide(request, slots, [], { ...decision, slotId: "s2" }, "human"), rule("CHOSEI_SLOT_NOT_FOUND"));
  const decided = decide(request, slots, [], decision, "human");
  assert.equal(decided.status, "decided");
  assert.throws(() => decide(request, slots, [decision], decision, "human"), rule("CHOSEI_ALREADY_DECIDED"));
  assert.equal(cancel(decided, "human").status, "cancelled");
  assert.throws(() => cancel({ ...request, status: "cancelled" }, "human"), rule("CHOSEI_REQUEST_ALREADY_CANCELLED"));
  assert.throws(() => cancel(request, "agent"), rule("CHOSEI_CANCEL_HUMAN_ONLY"));
  assert.equal(cancel(request, "human").status, "cancelled");
  assert.throws(() => addSlot({ ...request, status: "cancelled" }, [], slot("s9", "2026-12-24T01:00:00.000Z")), rule("CHOSEI_REQUEST_NOT_OPEN"));
});

test("deciding a slot builds Yotei's save-calendar-event parameters, without copying the event type", () => {
  assert.equal(YOTEI_ACTION, "network-awai/app-yotei#save-calendar-event");
  assert.deepEqual(CROSS_ONTOLOGY_LINKS, [
    { apiName: "decision-yotei-event", from: "ChoseiDecision", foreignKey: "yoteiEventId", toOntology: "network-awai/app-yotei", toObjectType: "CalendarEvent", toPrimaryKey: "eventId", linkType: "chosei-decision-yotei-event" },
    { apiName: "participant-person", from: "ChoseiParticipant", foreignKey: "personId", toOntology: "network-awai/app-renrakusaki", toObjectType: "Person", toPrimaryKey: "personId", linkType: "chosei-participant-person" },
  ]);
  assert.ok(!("CalendarEvent" in OBJECT_TYPES));
  const s = slot("s1", "2026-12-21T10:00:00+09:00");
  const d: ChoseiDecision = { decisionId: "d-1", requestId: "req-1", slotId: "s1", yoteiEventId: yoteiEventIdFor("d-1"), decidedAt: "2026-12-16T09:00:00Z" };
  const params = yoteiSaveEventParams(request, s, d);
  assert.deepEqual(Object.keys(params), [...YOTEI_SAVE_EVENT_PARAMETERS]);
  assert.deepEqual(params, {
    eventId: "chosei-d-1", title: "Weekly sync", scheduledAt: "2026-12-21T01:00:00.000Z", durationMinutes: 30,
    status: "scheduled", actorKind: "human", updatedAt: "2026-12-16T09:00:00.000Z",
  });
  assert.throws(() => yoteiSaveEventParams(request, s, { ...d, yoteiEventId: "other" }), /YOTEI_EVENT_ID_MISMATCH/);
});

test("sending to outside participants is gated by the KOTOBA-164 consent-scope rule", () => {
  // Rule table spot checks (same function as owner-gates-policy.mts rule 4).
  assert.equal(computeConsentScope({ reversibility: "reversible", impactScope: "self-sandbox", externalTransmission: "none", personalData: "none" }), "none");
  assert.equal(computeConsentScope({ reversibility: "reversible", impactScope: "owned-org", externalTransmission: "none", personalData: "none" }), "notice-record");
  assert.equal(computeConsentScope(CHANNEL_DIMENSIONS["share-link"]), "explicit-per-operation");
  assert.equal(computeConsentScope(CHANNEL_DIMENSIONS["external-send"]), "owner-only");
  assert.equal(computeConsentScope({ reversibility: "reversible", impactScope: "owned-org", externalTransmission: "external", personalData: "identifiable" }), "owner-only");
  assert.equal(computeConsentScope({ reversibility: "bogus" as never, impactScope: "owned-org", externalTransmission: "none", personalData: "none" }), null);

  const base: InvitationRequest = {
    invitationId: "inv-1", requestId: "req-1", channel: "share-link", destination: "Team-Room-Link",
    actorKind: "human", humanConfirmed: false, consentRecordDigest: "a".repeat(64), consentCoversOperation: true,
    consentExpiresAt: "2026-12-17T00:00:00Z",
  };
  const ok = evaluateInvitation(base, NOW);
  assert.equal(ok.decision, "execute");
  if (ok.decision === "execute") {
    assert.equal(ok.consentScope, "explicit-per-operation");
    assert.equal(ok.record.destinationDigest, destinationDigest("team-room-link"));
    assert.ok(!JSON.stringify(ok.record).includes("Team-Room-Link"), "destination never leaves the evaluator");
    const allowedScopes = ACTIONS["send-chosei-invitation"].allowedValues.consentScope as readonly string[];
    assert.ok(allowedScopes.includes(ok.record.consentScope));
  }
  const send = { ...base, channel: "external-send" as const, destination: "taro@example.com" };
  assert.deepEqual(evaluateInvitation(send, NOW), { decision: "fail-closed-block", reasons: ["owner-only send needs the user's own confirmation"] });
  const sent = evaluateInvitation({ ...send, humanConfirmed: true }, NOW);
  assert.equal(sent.decision, "execute");
  if (sent.decision === "execute") assert.ok(!JSON.stringify(sent.record).includes("taro"));

  const blocked = (patch: Partial<InvitationRequest>) => evaluateInvitation({ ...base, ...patch }, NOW).decision;
  assert.equal(blocked({ actorKind: "agent" }), "fail-closed-block");
  assert.equal(blocked({ consentRecordDigest: undefined }), "fail-closed-block");
  assert.equal(blocked({ consentCoversOperation: false }), "fail-closed-block");
  assert.equal(blocked({ consentExpiresAt: "2026-12-16T08:00:00Z" }), "fail-closed-block");
  assert.equal(blocked({ channel: "carrier-pigeon" as never }), "fail-closed-block");
  assert.equal(blocked({ destination: " " }), "fail-closed-block");
});

test("handles stay opaque", () => {
  for (const h of ["p-alpha", "org-7f3a", "x9y8"]) assertPiiFreeHandle(h);
  for (const h of ["Taro Yamada", "taro@example.com", "09012345678", "ab"]) assert.throws(() => assertPiiFreeHandle(h), ChoseiRuleError, h);
});
