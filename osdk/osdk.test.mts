// Awai CI (awai-pr-ci.mts on gad) runs only this file, so it pulls in every suite: the projection
// and pure rules (chosei.test.mts), every action (actions.test.mts) and every Function.
import assert from "node:assert/strict";
import test from "node:test";
import "./chosei.test.mts";
import "./actions.test.mts";
import "./functions.test.mts";
import { QUERY_TYPES } from "./functions.mts";
import { getSchemaSummary } from "./runtime.mts";

test("Functions bestSlot and nonAnswerers are registered; the runtime loads fail-closed", () => {
  assert.deepEqual(Object.keys(QUERY_TYPES).sort(), ["bestSlot", "nonAnswerers", "requestsAwaitingAnswer", "slotTally"]);
  const summary = getSchemaSummary();
  assert.equal(summary.actionTypes.length, 21);
  assert.deepEqual(summary.importedObjectTypes.sort(), ["CalendarEvent", "Person"]);
});
