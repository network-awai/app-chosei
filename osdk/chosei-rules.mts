// Pure deterministic Chosei scheduling and coordination rules (AWAI-4770).
//
// Source of truth for the restricted-wasm-v1 Rust kernel in wasm/chosei-rules/.
// Mirrors ontology/chosei.oac.kotoba, osdk/domain-rules.mts,
// osdk/ontology-runtime.mts, operations/chosei.mts, and ui/src/errors.ts.
// Browser- and Node-compatible: zero node: imports, erasable TS syntax only.

export const MIN_DURATION_MINUTES = 1;
export const MAX_DURATION_MINUTES = 1440; // 24 * 60
export const TEXT_LIMIT = 160;
export const MAX_SLOTS_PER_REQUEST = 50;
export const RECURRENCE_COUNT_MIN = 2;
export const RECURRENCE_COUNT_MAX = 52;
export const REMINDER_COOLDOWN_MS = 86_400_000;
export const READ_DEFAULT_LIMIT = 200;
export const READ_MAX_LIMIT = 500;
export const MAX_REVISION = 2147483647;
export const I64_MIN = -9223372036854775808n;
export const I64_MAX = 9223372036854775807n;

const MS_PER_MINUTE = 60_000n;

export const REQUEST_STATUS = { open: 0, decided: 1, cancelled: 2 } as const;
export const SLOT_STATUS = { active: 0, removed: 1 } as const;
export const ANSWER_CODE = { yes: 1, maybe: 2, no: 3 } as const;
export const ACTOR_KIND = { human: 0, agent: 1 } as const;
export const RECURRENCE_KIND = { none: 0, weekly: 1, biweekly: 2, monthly: 3 } as const;

export const ADD_SLOT_JUDGMENT = {
  ok: 0,
  requestNotOpen: 1,
  invalidDuration: 2,
  duplicateSlotTime: 3,
  tooManySlots: 4,
} as const;

export const ANSWER_JUDGMENT = {
  ok: 0,
  requestNotOpen: 1,
  slotNotActive: 2,
  notParticipant: 3,
  invalidAnswer: 4,
  humanOnly: 5,
  answersClosed: 6,
} as const;

export const DECISION_JUDGMENT = {
  ok: 0,
  requestNotOpen: 1,
  alreadyDecided: 2,
  slotNotActive: 3,
  missingYoteiEvent: 4,
  humanOnly: 5,
} as const;

export const TALLY_COMPARE = {
  aBetter: -1,
  tie: 0,
  bBetter: 1,
  invalid: 2,
} as const;

export const REVISION_JUDGMENT = {
  proceed: 0,
  conflict: 1,
} as const;

export interface SlotTallyInput {
  readonly yes: number;
  readonly maybe: number;
  readonly no: number;
  readonly startsAtMs: number | bigint;
}

function asBigInt(value: number | bigint): bigint {
  return typeof value === "bigint" ? value : BigInt(value);
}

function slotEndMs(startsAtMs: number | bigint, durationMinutes: number | bigint): bigint | null {
  if (!durationValid(durationMinutes)) return null;
  const start = asBigInt(startsAtMs);
  if (start < I64_MIN || start > I64_MAX) return null;
  const end = start + asBigInt(durationMinutes) * MS_PER_MINUTE;
  if (end > I64_MAX) return null;
  return end;
}

/** 1 <= minutes <= 1440 (24 hours), integer only. */
export function durationValid(minutes: number | bigint): boolean {
  if (typeof minutes === "number" && !Number.isInteger(minutes)) return false;
  const m = asBigInt(minutes);
  return m >= BigInt(MIN_DURATION_MINUTES) && m <= BigInt(MAX_DURATION_MINUTES);
}

/** 1 <= nChars <= 160 and no detected contact data (email / phone). */
export function textLengthValid(nChars: number, hasContactData: boolean): boolean {
  return nChars >= 1 && nChars <= TEXT_LIMIT && !hasContactData;
}

/** Recurrence rules: none forbids count; weekly/biweekly/monthly require 2..=52. */
export function recurrenceValid(recurrenceCode: number, count?: number): boolean {
  if (recurrenceCode === RECURRENCE_KIND.none) return count === undefined;
  if (
    recurrenceCode === RECURRENCE_KIND.weekly
    || recurrenceCode === RECURRENCE_KIND.biweekly
    || recurrenceCode === RECURRENCE_KIND.monthly
  ) {
    return count !== undefined && count >= RECURRENCE_COUNT_MIN && count <= RECURRENCE_COUNT_MAX;
  }
  return false;
}

/** A candidate slot is valid when duration is in range and start + duration fits i64 ms. */
export function slotValid(startsAtMs: number | bigint, durationMinutes: number | bigint): boolean {
  return slotEndMs(startsAtMs, durationMinutes) !== null;
}

/** Half-open [start, start + duration*60_000) overlap; invalid slots never overlap. */
export function slotsOverlap(
  aStartMs: number | bigint,
  aDurationMin: number | bigint,
  bStartMs: number | bigint,
  bDurationMin: number | bigint,
): boolean {
  const aEnd = slotEndMs(aStartMs, aDurationMin);
  const bEnd = slotEndMs(bStartMs, bDurationMin);
  if (aEnd === null || bEnd === null) return false;
  const aStart = asBigInt(aStartMs);
  const bStart = asBigInt(bStartMs);
  return aStart < bEnd && bStart < aEnd;
}

/** Maximum candidate slots allowed per scheduling request. */
export function slotCapacityLimit(): number {
  return MAX_SLOTS_PER_REQUEST;
}

/** Answer deadline must be strictly after now. */
export function deadlineValid(deadlineMs: number | bigint, nowMs: number | bigint): boolean {
  return asBigInt(deadlineMs) > asBigInt(nowMs);
}

/** Extending a deadline must move it strictly later than both current deadline and now. */
export function deadlineExtensionValid(
  currentDeadlineMs: number | bigint,
  nextDeadlineMs: number | bigint,
  nowMs: number | bigint,
): boolean {
  const next = asBigInt(nextDeadlineMs);
  return next > asBigInt(currentDeadlineMs) && next > asBigInt(nowMs);
}

/** Answers are open only while request is open and now < deadline. */
export function answersOpen(
  nowMs: number | bigint,
  deadlineMs: number | bigint,
  requestStatus: number,
): boolean {
  return requestStatus === REQUEST_STATUS.open && asBigInt(nowMs) < asBigInt(deadlineMs);
}

/** Only humans may transition open->decided, open->cancelled, or decided->cancelled. */
export function requestTransitionValid(fromStatus: number, toStatus: number, actorKind: number): boolean {
  if (actorKind !== ACTOR_KIND.human) return false;
  return (
    (fromStatus === REQUEST_STATUS.open
      && (toStatus === REQUEST_STATUS.decided || toStatus === REQUEST_STATUS.cancelled))
    || (fromStatus === REQUEST_STATUS.decided && toStatus === REQUEST_STATUS.cancelled)
  );
}

/** Precedence: requestNotOpen -> invalidDuration -> duplicateSlotTime -> tooManySlots -> ok. */
export function addSlotJudgment(
  requestStatus: number,
  currentSlotCount: number,
  duplicateTime: boolean,
  durationMinutes: number | bigint,
): number {
  if (requestStatus !== REQUEST_STATUS.open) return ADD_SLOT_JUDGMENT.requestNotOpen;
  if (!durationValid(durationMinutes)) return ADD_SLOT_JUDGMENT.invalidDuration;
  if (duplicateTime) return ADD_SLOT_JUDGMENT.duplicateSlotTime;
  if (currentSlotCount < 0 || currentSlotCount >= MAX_SLOTS_PER_REQUEST) return ADD_SLOT_JUDGMENT.tooManySlots;
  return ADD_SLOT_JUDGMENT.ok;
}

/** Precedence: requestNotOpen -> slotNotActive -> notParticipant -> invalidAnswer -> humanOnly -> answersClosed -> ok. */
export function answerJudgment(
  requestStatus: number,
  slotStatus: number,
  isParticipant: boolean,
  answerCode: number,
  actorKind: number,
  nowMs: number | bigint,
  deadlineMs: number | bigint,
): number {
  if (requestStatus !== REQUEST_STATUS.open) return ANSWER_JUDGMENT.requestNotOpen;
  if (slotStatus !== SLOT_STATUS.active) return ANSWER_JUDGMENT.slotNotActive;
  if (!isParticipant) return ANSWER_JUDGMENT.notParticipant;
  if (answerCode !== ANSWER_CODE.yes && answerCode !== ANSWER_CODE.maybe && answerCode !== ANSWER_CODE.no) {
    return ANSWER_JUDGMENT.invalidAnswer;
  }
  if (actorKind !== ACTOR_KIND.human) return ANSWER_JUDGMENT.humanOnly;
  if (asBigInt(nowMs) >= asBigInt(deadlineMs)) return ANSWER_JUDGMENT.answersClosed;
  return ANSWER_JUDGMENT.ok;
}

/** Precedence: requestNotOpen -> alreadyDecided -> slotNotActive -> missingYoteiEvent -> humanOnly -> ok. */
export function decisionJudgment(
  requestStatus: number,
  slotStatus: number,
  alreadyDecided: boolean,
  hasYoteiEventId: boolean,
  actorKind: number,
): number {
  if (requestStatus !== REQUEST_STATUS.open) return DECISION_JUDGMENT.requestNotOpen;
  if (alreadyDecided) return DECISION_JUDGMENT.alreadyDecided;
  if (slotStatus !== SLOT_STATUS.active) return DECISION_JUDGMENT.slotNotActive;
  if (!hasYoteiEventId) return DECISION_JUDGMENT.missingYoteiEvent;
  if (actorKind !== ACTOR_KIND.human) return DECISION_JUDGMENT.humanOnly;
  return DECISION_JUDGMENT.ok;
}

/** Deterministic slot score: yes * 2 + maybe, saturated at i32::MAX; -1 for negative counts. */
export function slotScore(yesCount: number, maybeCount: number, noCount: number): number {
  if (yesCount < 0 || maybeCount < 0 || noCount < 0) return -1;
  const total = BigInt(yesCount) * 2n + BigInt(maybeCount);
  return total > BigInt(MAX_REVISION) ? MAX_REVISION : Number(total);
}

/** Quorum requires >= 50% response rate and at least minYesCount yes answers. */
export function quorumMet(
  respondedCount: number,
  participantCount: number,
  minYesCount: number,
  yesCount: number,
): boolean {
  if (
    participantCount <= 0
    || respondedCount < 0
    || respondedCount > participantCount
    || minYesCount < 0
    || yesCount < 0
    || yesCount > respondedCount
  ) {
    return false;
  }
  return BigInt(respondedCount) * 2n >= BigInt(participantCount) && yesCount >= minYesCount;
}

/** Compare two candidate slot tallies: higher yes, lower no, higher maybe, earlier start. */
export function compareSlotTally(a: SlotTallyInput, b: SlotTallyInput): number {
  if (a.yes < 0 || a.maybe < 0 || a.no < 0 || b.yes < 0 || b.maybe < 0 || b.no < 0) {
    return TALLY_COMPARE.invalid;
  }
  if (a.yes !== b.yes) return a.yes > b.yes ? TALLY_COMPARE.aBetter : TALLY_COMPARE.bBetter;
  if (a.no !== b.no) return a.no < b.no ? TALLY_COMPARE.aBetter : TALLY_COMPARE.bBetter;
  if (a.maybe !== b.maybe) return a.maybe > b.maybe ? TALLY_COMPARE.aBetter : TALLY_COMPARE.bBetter;
  const aStart = asBigInt(a.startsAtMs);
  const bStart = asBigInt(b.startsAtMs);
  if (aStart !== bStart) return aStart < bStart ? TALLY_COMPARE.aBetter : TALLY_COMPARE.bBetter;
  return TALLY_COMPARE.tie;
}

/** Reminders are allowed at most once per 24 hours; checked i64 subtraction matches Rust. */
export function reminderCooldownOk(lastSentMs: number | bigint | undefined, nowMs: number | bigint): boolean {
  if (lastSentMs === undefined) return true;
  const delta = asBigInt(nowMs) - asBigInt(lastSentMs);
  if (delta < I64_MIN || delta > I64_MAX) return false;
  return delta >= BigInt(REMINDER_COOLDOWN_MS);
}

export function readDefaultLimit(): number {
  return READ_DEFAULT_LIMIT;
}

export function readMaxLimit(): number {
  return READ_MAX_LIMIT;
}

/** Clamp requested object-read limit to [1, 500]. */
export function readLimitClamp(requestedLimit: number): number {
  return Math.max(1, Math.min(READ_MAX_LIMIT, requestedLimit));
}

/** Paging check using wide addition to prevent i32 overflow. */
export function hasNextPage(offset: number, limit: number, total: number): boolean {
  return offset >= 0 && limit > 0 && BigInt(offset) + BigInt(limit) < BigInt(total);
}

/** Optimistic concurrency check for state revisions (0 = proceed, 1 = conflict). */
export function revisionJudgment(expectedRev: number, currentRev: number): number {
  return expectedRev >= 0 && currentRev >= 0 && expectedRev === currentRev
    ? REVISION_JUDGMENT.proceed
    : REVISION_JUDGMENT.conflict;
}

/** Increment revision counter, saturating at MAX_REVISION (i32::MAX). */
export function nextRevision(currentRev: number): number {
  return currentRev >= MAX_REVISION ? MAX_REVISION : currentRev + 1;
}
