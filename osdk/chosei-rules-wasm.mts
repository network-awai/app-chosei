// Fail-closed loader for the Chosei restricted-wasm-v1 rules kernel
// (AWAI-4770). Browser- and Node 22+-compatible: the only platform APIs used
// are WebAssembly and globalThis.crypto.subtle.digest, so this module has zero
// Node-only imports and can ship inside an MCP App UI bundle as-is.
//
// loadChoseiRulesWasm rejects (fail closed, before instantiation):
//   - invalid manifest identity/profile/target/artifactPath/uiResourceUri/paritySource/budgets
//   - byteLength over budget or not exactly manifest.byteLength
//   - SHA-256 mismatch against the manifest
//   - any import not declared in manifest.imports (which is [] under restricted-wasm-v1)
//   - any missing required function export
//   - a memory export larger than budgets.maxMemoryPages (when present)
//
// Mirrors osdk/chosei-rules.mts semantics exactly using safe-integer/bigint checks.
import {
  APP_ID,
  ARTIFACT_PATH,
  PARITY_SOURCE,
  UI_RESOURCE_URI,
  WASM_PROFILE,
  WASM_SCHEMA,
  WASM_TARGET,
  type ChoseiWasmManifest,
} from "../scripts/chosei-wasm-schema.mts";

export type ChoseiWasmManifestLike = ChoseiWasmManifest;

const I64_MIN = -9223372036854775808n;
const I64_MAX = 9223372036854775807n;

/** Matches the manifest's canonical appId or an explicitly declared legacy alias. */
export function matchesChoseiAppId(
  appId: string,
  manifest: Pick<ChoseiWasmManifest, "appId" | "legacyAppIds">,
): boolean {
  return appId === manifest.appId || (manifest.legacyAppIds?.includes(appId) ?? false);
}

export const CHOSEI_REQUIRED_EXPORTS = [
  "add_slot_judgment",
  "answer_judgment",
  "answers_open",
  "compare_slot_tally",
  "deadline_extension_valid",
  "deadline_valid",
  "decision_judgment",
  "duration_valid",
  "has_next_page",
  "next_revision",
  "quorum_met",
  "read_default_limit",
  "read_limit_clamp",
  "read_max_limit",
  "recurrence_valid",
  "reminder_cooldown_ok",
  "request_transition_valid",
  "revision_judgment",
  "slot_capacity_limit",
  "slot_score",
  "slot_valid",
  "slots_overlap",
  "text_length_valid",
] as const;

export class ChoseiWasmError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "ChoseiWasmError";
    this.code = code;
  }
}

function validateManifestIdentity(manifest: ChoseiWasmManifest): void {
  if (manifest.schema !== WASM_SCHEMA) {
    throw new ChoseiWasmError("invalid-manifest", `schema ${manifest.schema} !== ${WASM_SCHEMA}`);
  }
  if (manifest.appId !== APP_ID) {
    throw new ChoseiWasmError("invalid-app-id", `appId ${manifest.appId} !== ${APP_ID}`);
  }
  if (manifest.profile !== WASM_PROFILE) {
    throw new ChoseiWasmError("invalid-manifest", `profile ${manifest.profile} !== ${WASM_PROFILE}`);
  }
  if (manifest.target !== WASM_TARGET) {
    throw new ChoseiWasmError("invalid-manifest", `target ${manifest.target} !== ${WASM_TARGET}`);
  }
  if (manifest.artifactPath !== ARTIFACT_PATH) {
    throw new ChoseiWasmError("invalid-manifest", `artifactPath ${manifest.artifactPath} !== ${ARTIFACT_PATH}`);
  }
  if (manifest.uiResourceUri !== UI_RESOURCE_URI) {
    throw new ChoseiWasmError("invalid-manifest", `uiResourceUri ${manifest.uiResourceUri} !== ${UI_RESOURCE_URI}`);
  }
  if (manifest.paritySource !== PARITY_SOURCE) {
    throw new ChoseiWasmError("invalid-manifest", `paritySource ${manifest.paritySource} !== ${PARITY_SOURCE}`);
  }
  if (manifest.legacyAppIds !== undefined) {
    if (!Array.isArray(manifest.legacyAppIds)) {
      throw new ChoseiWasmError("invalid-manifest", "legacyAppIds must be an array of non-empty strings");
    }
    const seen = new Set<string>();
    for (const entry of manifest.legacyAppIds) {
      if (typeof entry !== "string" || entry.trim() === "") {
        throw new ChoseiWasmError("invalid-manifest", "legacyAppIds entries must be non-empty strings");
      }
      if (entry === manifest.appId) {
        throw new ChoseiWasmError("invalid-manifest", `legacyAppIds must not repeat canonical appId ${manifest.appId}`);
      }
      if (seen.has(entry)) {
        throw new ChoseiWasmError("invalid-manifest", `duplicate legacyAppIds entry ${entry}`);
      }
      seen.add(entry);
    }
  }
  if (
    !manifest.budgets
    || !Number.isSafeInteger(manifest.budgets.maxBytes)
    || manifest.budgets.maxBytes <= 0
    || !Number.isSafeInteger(manifest.budgets.maxMemoryPages)
    || manifest.budgets.maxMemoryPages < 0
  ) {
    throw new ChoseiWasmError("invalid-manifest", "budgets must contain positive maxBytes and non-negative maxMemoryPages");
  }
  if (!Array.isArray(manifest.imports) || manifest.imports.length !== 0) {
    throw new ChoseiWasmError("invalid-manifest", `manifest imports must be [], got ${JSON.stringify(manifest.imports)}`);
  }
  if (!Array.isArray(manifest.exports)) {
    throw new ChoseiWasmError("invalid-manifest", "manifest exports must be an array");
  }
  const declaredExports = new Set(manifest.exports);
  for (const name of CHOSEI_REQUIRED_EXPORTS) {
    if (!declaredExports.has(name)) {
      throw new ChoseiWasmError("missing-export", `manifest is missing required export ${name}`);
    }
  }
}

type RawFn = (...args: (number | bigint)[]) => number;

export interface SlotTallyWasmInput {
  readonly yes: number;
  readonly maybe: number;
  readonly no: number;
  readonly startsAtMs: number | bigint;
}

export interface ChoseiRulesWasm {
  readonly manifest: ChoseiWasmManifest;
  readonly raw: Readonly<Record<string, RawFn>>;
  durationValid(minutes: number | bigint): boolean;
  textLengthValid(nChars: number, hasContactData: boolean): boolean;
  recurrenceValid(recurrenceCode: number, count?: number): boolean;
  slotValid(startsAtMs: number | bigint, durationMinutes: number | bigint): boolean;
  slotsOverlap(
    aStartMs: number | bigint,
    aDurationMin: number | bigint,
    bStartMs: number | bigint,
    bDurationMin: number | bigint,
  ): boolean;
  slotCapacityLimit(): number;
  deadlineValid(deadlineMs: number | bigint, nowMs: number | bigint): boolean;
  deadlineExtensionValid(
    currentDeadlineMs: number | bigint,
    nextDeadlineMs: number | bigint,
    nowMs: number | bigint,
  ): boolean;
  answersOpen(nowMs: number | bigint, deadlineMs: number | bigint, requestStatus: number): boolean;
  requestTransitionValid(fromStatus: number, toStatus: number, actorKind: number): boolean;
  addSlotJudgment(
    requestStatus: number,
    currentSlotCount: number,
    duplicateTime: boolean,
    durationMinutes: number | bigint,
  ): number;
  answerJudgment(
    requestStatus: number,
    slotStatus: number,
    isParticipant: boolean,
    answerCode: number,
    actorKind: number,
    nowMs: number | bigint,
    deadlineMs: number | bigint,
  ): number;
  decisionJudgment(
    requestStatus: number,
    slotStatus: number,
    alreadyDecided: boolean,
    hasYoteiEventId: boolean,
    actorKind: number,
  ): number;
  slotScore(yesCount: number, maybeCount: number, noCount: number): number;
  quorumMet(respondedCount: number, participantCount: number, minYesCount: number, yesCount: number): boolean;
  compareSlotTally(a: SlotTallyWasmInput, b: SlotTallyWasmInput): number;
  reminderCooldownOk(lastSentMs: number | bigint | undefined, nowMs: number | bigint): boolean;
  readDefaultLimit(): number;
  readMaxLimit(): number;
  readLimitClamp(requestedLimit: number): number;
  hasNextPage(offset: number, limit: number, total: number): boolean;
  revisionJudgment(expectedRev: number, currentRev: number): number;
  nextRevision(currentRev: number): number;
}

function toI64(value: number | bigint, label: string): bigint {
  if (typeof value === "bigint") {
    if (value < I64_MIN || value > I64_MAX) {
      throw new ChoseiWasmError("i64-range", `${label} must fit signed i64, got ${value}`);
    }
    return value;
  }
  if (!Number.isSafeInteger(value)) {
    throw new ChoseiWasmError("unsafe-integer", `${label} must be a safe integer or bigint, got ${value}`);
  }
  return BigInt(value);
}

function toI32(value: number, label: string): number {
  if (!Number.isSafeInteger(value) || value < -2147483648 || value > 2147483647) {
    throw new ChoseiWasmError("i32-range", `${label} must fit i32, got ${value}`);
  }
  return value;
}

const bit = (value: boolean): number => (value ? 1 : 0);

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new ChoseiWasmError("no-crypto", "globalThis.crypto.subtle is required to verify the WASM artifact");
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await subtle.digest("SHA-256", copy);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Verify manifest identity, byte size, SHA-256, zero imports, exports, and memory
 * budget before exposing the typed Chosei rules kernel wrapper.
 */
export async function loadChoseiRulesWasm(
  bytes: Uint8Array | ArrayBuffer,
  manifest: ChoseiWasmManifest,
): Promise<ChoseiRulesWasm> {
  validateManifestIdentity(manifest);
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (data.byteLength > manifest.budgets.maxBytes) {
    throw new ChoseiWasmError(
      "over-budget",
      `artifact ${data.byteLength} bytes exceeds budget ${manifest.budgets.maxBytes}`,
    );
  }
  if (data.byteLength !== manifest.byteLength) {
    throw new ChoseiWasmError("size-mismatch", `byteLength ${data.byteLength} !== manifest ${manifest.byteLength}`);
  }
  const digest = await sha256Hex(data);
  if (digest !== manifest.sha256) {
    throw new ChoseiWasmError("hash-mismatch", `sha256 ${digest} !== manifest ${manifest.sha256}`);
  }

  let mod: WebAssembly.Module;
  try {
    const source = new Uint8Array(data.byteLength);
    source.set(data);
    mod = new WebAssembly.Module(source);
  } catch (error) {
    throw new ChoseiWasmError(
      "compile-failed",
      `WebAssembly.Module failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  const imports = WebAssembly.Module.imports(mod);
  if (imports.length !== 0) {
    const first = imports[0]!;
    throw new ChoseiWasmError(
      "undeclared-import",
      `module imports ${first.module}.${first.name}:${first.kind} but restricted-wasm-v1 requires zero imports`,
    );
  }

  const have = new Set(WebAssembly.Module.exports(mod).map((e) => e.name));
  for (const name of CHOSEI_REQUIRED_EXPORTS) {
    if (!have.has(name)) {
      throw new ChoseiWasmError("missing-export", `module is missing required export ${name}`);
    }
  }

  const instance = new WebAssembly.Instance(mod, {});
  const memory = instance.exports.memory as WebAssembly.Memory | undefined;
  if (memory && memory.buffer.byteLength / 65536 > manifest.budgets.maxMemoryPages) {
    throw new ChoseiWasmError(
      "over-budget",
      `memory ${memory.buffer.byteLength / 65536} pages exceeds budget ${manifest.budgets.maxMemoryPages}`,
    );
  }

  const raw = instance.exports as unknown as Record<string, RawFn>;
  for (const name of CHOSEI_REQUIRED_EXPORTS) {
    if (typeof raw[name] !== "function") {
      throw new ChoseiWasmError("missing-export", `export ${name} is not a function`);
    }
  }

  return {
    manifest,
    raw,
    durationValid: (minutes) => raw.duration_valid(toI64(minutes, "minutes")) !== 0,
    textLengthValid: (nChars, hasContactData) =>
      raw.text_length_valid(toI32(nChars, "nChars"), bit(hasContactData)) !== 0,
    recurrenceValid: (recurrenceCode, count) =>
      raw.recurrence_valid(
        toI32(recurrenceCode, "recurrenceCode"),
        count === undefined ? 0 : 1,
        count === undefined ? 0 : toI32(count, "count"),
      ) !== 0,
    slotValid: (startsAtMs, durationMinutes) =>
      raw.slot_valid(toI64(startsAtMs, "startsAtMs"), toI64(durationMinutes, "durationMinutes")) !== 0,
    slotsOverlap: (aStartMs, aDurationMin, bStartMs, bDurationMin) =>
      raw.slots_overlap(
        toI64(aStartMs, "aStartMs"),
        toI64(aDurationMin, "aDurationMin"),
        toI64(bStartMs, "bStartMs"),
        toI64(bDurationMin, "bDurationMin"),
      ) !== 0,
    slotCapacityLimit: () => raw.slot_capacity_limit(),
    deadlineValid: (deadlineMs, nowMs) =>
      raw.deadline_valid(toI64(deadlineMs, "deadlineMs"), toI64(nowMs, "nowMs")) !== 0,
    deadlineExtensionValid: (currentDeadlineMs, nextDeadlineMs, nowMs) =>
      raw.deadline_extension_valid(
        toI64(currentDeadlineMs, "currentDeadlineMs"),
        toI64(nextDeadlineMs, "nextDeadlineMs"),
        toI64(nowMs, "nowMs"),
      ) !== 0,
    answersOpen: (nowMs, deadlineMs, requestStatus) =>
      raw.answers_open(
        toI64(nowMs, "nowMs"),
        toI64(deadlineMs, "deadlineMs"),
        toI32(requestStatus, "requestStatus"),
      ) !== 0,
    requestTransitionValid: (fromStatus, toStatus, actorKind) =>
      raw.request_transition_valid(
        toI32(fromStatus, "fromStatus"),
        toI32(toStatus, "toStatus"),
        toI32(actorKind, "actorKind"),
      ) !== 0,
    addSlotJudgment: (requestStatus, currentSlotCount, duplicateTime, durationMinutes) =>
      raw.add_slot_judgment(
        toI32(requestStatus, "requestStatus"),
        toI32(currentSlotCount, "currentSlotCount"),
        bit(duplicateTime),
        toI64(durationMinutes, "durationMinutes"),
      ),
    answerJudgment: (requestStatus, slotStatus, isParticipant, answerCode, actorKind, nowMs, deadlineMs) =>
      raw.answer_judgment(
        toI32(requestStatus, "requestStatus"),
        toI32(slotStatus, "slotStatus"),
        bit(isParticipant),
        toI32(answerCode, "answerCode"),
        toI32(actorKind, "actorKind"),
        toI64(nowMs, "nowMs"),
        toI64(deadlineMs, "deadlineMs"),
      ),
    decisionJudgment: (requestStatus, slotStatus, alreadyDecided, hasYoteiEventId, actorKind) =>
      raw.decision_judgment(
        toI32(requestStatus, "requestStatus"),
        toI32(slotStatus, "slotStatus"),
        bit(alreadyDecided),
        bit(hasYoteiEventId),
        toI32(actorKind, "actorKind"),
      ),
    slotScore: (yesCount, maybeCount, noCount) =>
      raw.slot_score(
        toI32(yesCount, "yesCount"),
        toI32(maybeCount, "maybeCount"),
        toI32(noCount, "noCount"),
      ),
    quorumMet: (respondedCount, participantCount, minYesCount, yesCount) =>
      raw.quorum_met(
        toI32(respondedCount, "respondedCount"),
        toI32(participantCount, "participantCount"),
        toI32(minYesCount, "minYesCount"),
        toI32(yesCount, "yesCount"),
      ) !== 0,
    compareSlotTally: (a, b) =>
      raw.compare_slot_tally(
        toI32(a.yes, "a.yes"),
        toI32(a.maybe, "a.maybe"),
        toI32(a.no, "a.no"),
        toI64(a.startsAtMs, "a.startsAtMs"),
        toI32(b.yes, "b.yes"),
        toI32(b.maybe, "b.maybe"),
        toI32(b.no, "b.no"),
        toI64(b.startsAtMs, "b.startsAtMs"),
      ),
    reminderCooldownOk: (lastSentMs, nowMs) =>
      raw.reminder_cooldown_ok(
        lastSentMs === undefined ? 0 : 1,
        lastSentMs === undefined ? 0n : toI64(lastSentMs, "lastSentMs"),
        toI64(nowMs, "nowMs"),
      ) !== 0,
    readDefaultLimit: () => raw.read_default_limit(),
    readMaxLimit: () => raw.read_max_limit(),
    readLimitClamp: (requestedLimit) => raw.read_limit_clamp(toI32(requestedLimit, "requestedLimit")),
    hasNextPage: (offset, limit, total) =>
      raw.has_next_page(toI32(offset, "offset"), toI32(limit, "limit"), toI32(total, "total")) !== 0,
    revisionJudgment: (expectedRev, currentRev) =>
      raw.revision_judgment(toI32(expectedRev, "expectedRev"), toI32(currentRev, "currentRev")),
    nextRevision: (currentRev) => raw.next_revision(toI32(currentRev, "currentRev")),
  };
}
