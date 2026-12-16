// Confirming a Chosei decision creates a Yotei CalendarEvent through Yotei's own action
// (network-awai/app-yotei osdk/ontology.mts: save-calendar-event). Chosei does not copy the
// CalendarEvent type; it only builds the action parameters and keeps the event id.
import { ACTIONS, CROSS_ONTOLOGY_LINKS } from "./oac-contract.mts";
import type { CandidateSlot, ChoseiDecision, ChoseiRequest } from "./chosei-rules.mts";

export const YOTEI_ACTION = ACTIONS["decide-chosei-slot"].invokes; // "network-awai/app-yotei#save-calendar-event"

/** Parameter names of Yotei's save-calendar-event action, as declared in app-yotei. */
export const YOTEI_SAVE_EVENT_PARAMETERS = ["eventId", "title", "scheduledAt", "durationMinutes", "status", "actorKind", "updatedAt"] as const;
export type YoteiSaveEventParams = Record<(typeof YOTEI_SAVE_EVENT_PARAMETERS)[number], string | number>;

/** Deterministic Yotei event id for a decision, so retries never create a second event. */
export const yoteiEventIdFor = (decisionId: string) => `chosei-${decisionId}`;

export function yoteiSaveEventParams(request: ChoseiRequest, slot: CandidateSlot, decision: ChoseiDecision): YoteiSaveEventParams {
  if (slot.slotId !== decision.slotId || slot.requestId !== request.requestId || decision.requestId !== request.requestId)
    throw new Error("CHOSEI_DECISION_MISMATCH");
  if (decision.yoteiEventId !== yoteiEventIdFor(decision.decisionId)) throw new Error("CHOSEI_YOTEI_EVENT_ID_MISMATCH");
  return {
    eventId: decision.yoteiEventId,
    title: request.title,
    scheduledAt: new Date(Date.parse(slot.startsAt)).toISOString(),
    durationMinutes: slot.durationMinutes,
    status: "scheduled",
    actorKind: "human",
    updatedAt: new Date(Date.parse(decision.decidedAt)).toISOString(),
  };
}

export const DECISION_LINK = CROSS_ONTOLOGY_LINKS.find((l) => l.apiName === "decision-yotei-event")!;
