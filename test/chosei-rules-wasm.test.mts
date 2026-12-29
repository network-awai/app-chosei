// AWAI-4770: restricted-wasm-v1 kernel parity + fail-closed loader tests.
//
// The Rust kernel in wasm/chosei-rules is a pure deterministic mirror of
// osdk/chosei-rules.mts. These tests load wasm/chosei-rules.wasm through the
// browser-ready loader and verify manifest integrity, zero imports, exact
// exports, TS/WASM parity across normal/boundary/invalid inputs, and
// fail-closed rejection on tampering, size/hash/budget/import/export/identity errors.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  ACTOR_KIND,
  ADD_SLOT_JUDGMENT,
  addSlotJudgment,
  ANSWER_CODE,
  ANSWER_JUDGMENT,
  answerJudgment,
  answersOpen,
  compareSlotTally,
  deadlineExtensionValid,
  deadlineValid,
  DECISION_JUDGMENT,
  decisionJudgment,
  durationValid,
  hasNextPage,
  I64_MAX,
  I64_MIN,
  MAX_DURATION_MINUTES,
  MAX_REVISION,
  MAX_SLOTS_PER_REQUEST,
  nextRevision,
  quorumMet,
  READ_DEFAULT_LIMIT,
  READ_MAX_LIMIT,
  readDefaultLimit,
  readLimitClamp,
  readMaxLimit,
  RECURRENCE_KIND,
  recurrenceValid,
  REMINDER_COOLDOWN_MS,
  reminderCooldownOk,
  REQUEST_STATUS,
  requestTransitionValid,
  REVISION_JUDGMENT,
  revisionJudgment,
  SLOT_STATUS,
  slotCapacityLimit,
  slotScore,
  slotsOverlap,
  slotValid,
  TALLY_COMPARE,
  TEXT_LIMIT,
  textLengthValid,
} from "../osdk/chosei-rules.mts";
import {
  CHOSEI_REQUIRED_EXPORTS,
  ChoseiWasmError,
  loadChoseiRulesWasm,
  matchesChoseiAppId,
} from "../osdk/chosei-rules-wasm.mts";
import { APP, wasmRuntime } from "../operations/chosei.mts";
import {
  EXPECTED_FUNCTION_EXPORTS,
  verifyManifest,
  type ChoseiWasmManifest,
} from "../scripts/chosei-wasm.mts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const artifact = readFileSync(resolve(root, "wasm/chosei-rules.wasm"));
const manifest = JSON.parse(
  readFileSync(resolve(root, "operations/wasm-manifest.json"), "utf8"),
) as ChoseiWasmManifest;

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", copy);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function encodeU32Leb(value: number): number[] {
  const out: number[] = [];
  let v = value >>> 0;
  do {
    let byte = v & 0x7f;
    v >>>= 7;
    if (v !== 0) byte |= 0x80;
    out.push(byte);
  } while (v !== 0);
  return out;
}

function section(id: number, body: number[]): number[] {
  return [id, ...encodeU32Leb(body.length), ...body];
}

function encodeName(name: string): number[] {
  const bytes = [...new TextEncoder().encode(name)];
  return [...encodeU32Leb(bytes.length), ...bytes];
}

/** Build a valid zero-import WASM module exporting all required names plus a 2-page memory. */
function buildTwoPageMemoryModule(): Uint8Array {
  // Type section: one function type () -> i32
  const typeSec = section(0x01, [0x01, 0x60, 0x00, 0x01, 0x7f]);
  // Function section: one function of type 0
  const funcSec = section(0x03, [0x01, 0x00]);
  // Memory section: 1 memory, limits min=2 (no max)
  const memSec = section(0x05, [0x01, 0x00, 0x02]);
  // Export section: "memory" + every required function export -> func 0
  const exportEntries: number[] = [...encodeName("memory"), 0x02, 0x00];
  for (const name of CHOSEI_REQUIRED_EXPORTS) {
    exportEntries.push(...encodeName(name), 0x00, 0x00);
  }
  const exportSec = section(0x07, [...encodeU32Leb(CHOSEI_REQUIRED_EXPORTS.length + 1), ...exportEntries]);
  // Code section: i32.const 0; end
  const body = [0x00, 0x41, 0x00, 0x0b];
  const codeSec = section(0x0a, [0x01, ...encodeU32Leb(body.length), ...body]);
  return new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
    ...typeSec,
    ...funcSec,
    ...memSec,
    ...exportSec,
    ...codeSec,
  ]);
}

test("manifest matches the checked-in artifact (wasm:verify semantics)", () => {
  assert.deepEqual(verifyManifest(artifact, manifest), []);
  assert.equal(manifest.schema, "kotoba.mcp-app.wasm-module.v1");
  assert.equal(manifest.appId, "network.awai.chosei");
  assert.equal(manifest.legacyAppIds, undefined);
  assert.equal(manifest.appVersion, "0.2.0");
  assert.equal(manifest.profile, "restricted-wasm-v1");
  assert.equal(manifest.target, "wasm32-unknown-unknown");
  assert.equal(manifest.artifactPath, "wasm/chosei-rules.wasm");
  assert.deepEqual(manifest.imports, []);
  assert.deepEqual(manifest.budgets, { maxBytes: 65536, maxMemoryPages: 1 });
  assert.equal(manifest.uiResourceUri, "ui://network.awai.chosei/app");
  assert.equal(manifest.paritySource, "osdk/chosei-rules.mts");
  assert.equal(manifest.byteLength, artifact.byteLength);
  assert.match(manifest.sha256, /^[0-9a-f]{64}$/);

  assert.equal(matchesChoseiAppId("network.awai.chosei", manifest), true);
  assert.equal(matchesChoseiAppId("network.itonami.chosei", manifest), false);
  assert.equal(matchesChoseiAppId("network.awai.yotei", manifest), false);

  const tampered = new Uint8Array(artifact);
  tampered[0] ^= 0xff;
  assert.ok(verifyManifest(tampered, manifest).some((p) => p.includes("sha256")));

  const downgraded = { ...manifest, imports: ["env.seeded:function"], budgets: { maxBytes: 10, maxMemoryPages: 1 } };
  const problems = verifyManifest(artifact, downgraded);
  assert.ok(problems.some((p) => p.includes("imports")));
  assert.ok(problems.some((p) => p.includes("budget")));

  const wrongAppId = { ...manifest, appId: "network.itonami.chosei" } as unknown as ChoseiWasmManifest;
  assert.ok(verifyManifest(artifact, wrongAppId).some((p) => p.includes("appId mismatch")));

  const wrongUri = { ...manifest, uiResourceUri: "ui://network.itonami.chosei/app" } as unknown as ChoseiWasmManifest;
  assert.ok(verifyManifest(artifact, wrongUri).some((p) => p.includes("uiResourceUri mismatch")));

  const dupLegacy = { ...manifest, legacyAppIds: ["network.awai.chosei"] } as unknown as ChoseiWasmManifest;
  assert.ok(verifyManifest(artifact, dupLegacy).some((p) => p.includes("legacyAppIds")));
});

test("kernel module has zero imports, exact exports, and fits memory budget", () => {
  const mod = new WebAssembly.Module(artifact);
  assert.equal(WebAssembly.Module.imports(mod).length, 0);
  const instance = new WebAssembly.Instance(mod, {});
  const memory = instance.exports.memory as WebAssembly.Memory | undefined;
  const pages = memory ? memory.buffer.byteLength / 65536 : 0;
  assert.ok(pages <= 1, `expected <= 1 memory page, got ${pages}`);

  const names = WebAssembly.Module.exports(mod).map((e) => e.name);
  for (const required of CHOSEI_REQUIRED_EXPORTS) {
    assert.ok(names.includes(required), `missing export ${required}`);
  }
  assert.deepEqual([...manifest.exports], [...CHOSEI_REQUIRED_EXPORTS]);
  assert.deepEqual([...EXPECTED_FUNCTION_EXPORTS], [...CHOSEI_REQUIRED_EXPORTS]);
});

test("TS/WASM parity: duration, text, recurrence, slot validity, and overlap", async () => {
  const wasm = await loadChoseiRulesWasm(artifact, manifest);
  assert.equal(wasm.slotCapacityLimit(), slotCapacityLimit());
  assert.equal(slotCapacityLimit(), MAX_SLOTS_PER_REQUEST);
  assert.equal(MAX_DURATION_MINUTES, 1440);
  assert.equal(TEXT_LIMIT, 160);

  for (const m of [-60, -1, 0, 1, 15, 60, 1439, 1440, 1441, 100_000, I64_MIN, I64_MAX]) {
    assert.equal(wasm.durationValid(m), durationValid(m), `durationValid(${String(m)})`);
  }
  for (const n of [-5, 0, 1, 80, 160, 161, 1000]) {
    for (const hasContact of [false, true]) {
      assert.equal(wasm.textLengthValid(n, hasContact), textLengthValid(n, hasContact), `textLengthValid(${n},${hasContact})`);
    }
  }
  for (const kind of [-1, RECURRENCE_KIND.none, RECURRENCE_KIND.weekly, RECURRENCE_KIND.biweekly, RECURRENCE_KIND.monthly, 4]) {
    for (const count of [undefined, -1, 0, 1, 2, 12, 52, 53]) {
      assert.equal(wasm.recurrenceValid(kind, count), recurrenceValid(kind, count), `recurrenceValid(${kind},${count})`);
    }
  }

  const slotCases: Array<[number | bigint, number | bigint]> = [
    [0, 60],
    [0, 0],
    [0, 1440],
    [0, 1441],
    [I64_MIN, 1],
    [I64_MAX - 60_000n, 1],
    [I64_MAX - 59_999n, 1],
    [9_007_199_254_740_993n, 30],
  ];
  for (const [start, dur] of slotCases) {
    assert.equal(wasm.slotValid(start, dur), slotValid(start, dur), `slotValid(${String(start)},${String(dur)})`);
  }

  const overlapCases: Array<[number | bigint, number | bigint, number | bigint, number | bigint]> = [
    [0, 60, 3_600_000, 60],
    [0, 61, 3_600_000, 60],
    [0, 0, 0, 60],
    [0, 60, I64_MAX, 1],
    [-3_600_000, 60, -1_800_000, 30],
    [9_007_199_254_740_993n, 10, 9_007_199_254_740_993n + 300_000n, 10],
    [9_007_199_254_740_993n, 10, 9_007_199_254_740_993n + 600_000n, 10],
  ];
  for (const [as_, ad, bs, bd] of overlapCases) {
    assert.equal(
      wasm.slotsOverlap(as_, ad, bs, bd),
      slotsOverlap(as_, ad, bs, bd),
      `slotsOverlap(${String(as_)},${String(ad)},${String(bs)},${String(bd)})`,
    );
  }
});

test("TS/WASM parity: deadlines, transitions, and slot/answer/decision judgments", async () => {
  const wasm = await loadChoseiRulesWasm(artifact, manifest);
  const big = 9_007_199_254_740_993n;

  for (const [deadline, now] of [[101, 100], [100, 100], [99, 100], [I64_MIN, I64_MAX], [big + 1n, big]] as const) {
    assert.equal(wasm.deadlineValid(deadline, now), deadlineValid(deadline, now));
  }
  for (const [cur, next, now] of [[100, 101, 50], [100, 100, 50], [100, 150, 150], [100, 150, 200], [big, big + 2n, big + 1n]] as const) {
    assert.equal(wasm.deadlineExtensionValid(cur, next, now), deadlineExtensionValid(cur, next, now));
  }
  for (const [now, deadline, status] of [[99, 100, 0], [100, 100, 0], [99, 100, 1], [99, 100, 2], [big, big + 1n, 0]] as const) {
    assert.equal(wasm.answersOpen(now, deadline, status), answersOpen(now, deadline, status));
  }
  for (const from of [REQUEST_STATUS.open, REQUEST_STATUS.decided, REQUEST_STATUS.cancelled, 9]) {
    for (const to of [REQUEST_STATUS.open, REQUEST_STATUS.decided, REQUEST_STATUS.cancelled, 9]) {
      for (const actor of [ACTOR_KIND.human, ACTOR_KIND.agent, 2]) {
        assert.equal(
          wasm.requestTransitionValid(from, to, actor),
          requestTransitionValid(from, to, actor),
          `requestTransitionValid(${from},${to},${actor})`,
        );
      }
    }
  }

  const addCases: Array<[number, number, boolean, number | bigint]> = [
    [0, 0, false, 60],
    [1, -1, true, 0],
    [2, 0, false, 60],
    [0, -1, true, 0],
    [0, 0, false, 1441],
    [0, 50, true, 60],
    [0, 50, false, 60],
    [0, -1, false, 60],
    [0, 49, false, 1440],
  ];
  for (const [rs, count, dup, dur] of addCases) {
    assert.equal(wasm.addSlotJudgment(rs, count, dup, dur), addSlotJudgment(rs, count, dup, dur));
  }
  assert.equal(ADD_SLOT_JUDGMENT.tooManySlots, 4);

  const answerCases: Array<[number, number, boolean, number, number, number | bigint, number | bigint]> = [
    [0, 0, true, ANSWER_CODE.yes, 0, 99, 100],
    [2, 1, false, 9, 1, 200, 100],
    [0, 1, false, 9, 1, 200, 100],
    [0, 0, false, 9, 1, 200, 100],
    [0, 0, true, 0, 1, 200, 100],
    [0, 0, true, 4, 1, 200, 100],
    [0, 0, true, ANSWER_CODE.maybe, 1, 200, 100],
    [0, 0, true, ANSWER_CODE.no, 0, 100, 100],
    [0, SLOT_STATUS.active, true, ANSWER_CODE.yes, ACTOR_KIND.human, big, big + 1n],
  ];
  for (const args of answerCases) {
    assert.equal(wasm.answerJudgment(...args), answerJudgment(...args));
  }
  assert.equal(ANSWER_JUDGMENT.answersClosed, 6);

  const decisionCases: Array<[number, number, boolean, boolean, number]> = [
    [0, 0, false, true, 0],
    [1, 1, true, false, 1],
    [0, 1, true, false, 1],
    [0, 1, false, false, 1],
    [0, 0, false, false, 1],
    [0, 0, false, true, 1],
  ];
  for (const args of decisionCases) {
    assert.equal(wasm.decisionJudgment(...args), decisionJudgment(...args));
  }
  assert.equal(DECISION_JUDGMENT.humanOnly, 5);
});

test("TS/WASM parity: tally, quorum, reminder cooldown, paging, and revisions", async () => {
  const wasm = await loadChoseiRulesWasm(artifact, manifest);

  for (const [y, m, n] of [[3, 2, 1], [0, 0, 0], [-1, 2, 1], [3, -1, 1], [3, 2, -1], [MAX_REVISION, 1, 0]] as const) {
    assert.equal(wasm.slotScore(y, m, n), slotScore(y, m, n), `slotScore(${y},${m},${n})`);
  }
  assert.equal(wasm.slotScore(MAX_REVISION, 1, 0), MAX_REVISION);

  const quorumCases: Array<[number, number, number, number]> = [
    [2, 4, 1, 1],
    [1, 3, 1, 1],
    [2, 3, 2, 2],
    [2, 3, 2, 1],
    [0, 0, 0, 0],
    [4, 3, 0, 0],
    [2, 3, 0, 3],
    [-1, 3, 0, 0],
    [1, 3, -1, 0],
    [1, 3, 0, -1],
    [MAX_REVISION, MAX_REVISION, 1, 1],
  ];
  for (const args of quorumCases) {
    assert.equal(wasm.quorumMet(...args), quorumMet(...args));
  }

  const big = 9_007_199_254_740_993n;
  const tallyPairs = [
    [{ yes: 3, maybe: 1, no: 0, startsAtMs: 100 }, { yes: 2, maybe: 5, no: 0, startsAtMs: 50 }],
    [{ yes: 2, maybe: 1, no: 0, startsAtMs: 100 }, { yes: 2, maybe: 1, no: 1, startsAtMs: 50 }],
    [{ yes: 2, maybe: 2, no: 0, startsAtMs: 100 }, { yes: 2, maybe: 1, no: 0, startsAtMs: 50 }],
    [{ yes: 2, maybe: 1, no: 0, startsAtMs: big }, { yes: 2, maybe: 1, no: 0, startsAtMs: big + 1n }],
    [{ yes: 2, maybe: 1, no: 0, startsAtMs: big + 1n }, { yes: 2, maybe: 1, no: 0, startsAtMs: big }],
    [{ yes: 2, maybe: 1, no: 0, startsAtMs: 100 }, { yes: 2, maybe: 1, no: 0, startsAtMs: 100 }],
    [{ yes: -1, maybe: 0, no: 0, startsAtMs: 0 }, { yes: 0, maybe: 0, no: 0, startsAtMs: 0 }],
    [{ yes: 0, maybe: 0, no: 0, startsAtMs: 0 }, { yes: 0, maybe: 0, no: -1, startsAtMs: 0 }],
  ] as const;
  for (const [a, b] of tallyPairs) {
    assert.equal(wasm.compareSlotTally(a, b), compareSlotTally(a, b));
  }
  assert.equal(TALLY_COMPARE.invalid, 2);

  const reminderCases: Array<[number | bigint | undefined, number | bigint]> = [
    [undefined, 0],
    [1000, 1000 + REMINDER_COOLDOWN_MS - 1],
    [1000, 1000 + REMINDER_COOLDOWN_MS],
    [big, big + BigInt(REMINDER_COOLDOWN_MS)],
    [I64_MIN, I64_MAX],
    [I64_MAX, I64_MIN],
  ];
  for (const [last, now] of reminderCases) {
    assert.equal(wasm.reminderCooldownOk(last, now), reminderCooldownOk(last, now));
  }

  assert.equal(wasm.readDefaultLimit(), readDefaultLimit());
  assert.equal(readDefaultLimit(), READ_DEFAULT_LIMIT);
  assert.equal(wasm.readMaxLimit(), readMaxLimit());
  assert.equal(readMaxLimit(), READ_MAX_LIMIT);
  for (const req of [-2147483648, -5, 0, 1, 200, 500, 501, 2147483647]) {
    assert.equal(wasm.readLimitClamp(req), readLimitClamp(req));
  }
  for (const [o, l, t] of [[0, 200, 201], [0, 200, 200], [-1, 10, 100], [0, 0, 100], [MAX_REVISION, 1, MAX_REVISION]] as const) {
    assert.equal(wasm.hasNextPage(o, l, t), hasNextPage(o, l, t));
  }
  for (const [e, c] of [[0, 0], [5, 5], [5, 4], [-1, -1], [-1, 0]] as const) {
    assert.equal(wasm.revisionJudgment(e, c), revisionJudgment(e, c));
  }
  assert.equal(REVISION_JUDGMENT.proceed, 0);
  for (const rev of [-2147483648, -1, 0, 1, 41, MAX_REVISION - 1, MAX_REVISION]) {
    assert.equal(wasm.nextRevision(rev), nextRevision(rev));
  }
});

test("loader fails closed on tampered bytes, size, hash, budget, identity, and integer ranges", async () => {
  const tampered = new Uint8Array(artifact);
  tampered[tampered.length - 1] ^= 0xff;
  await assert.rejects(
    loadChoseiRulesWasm(tampered, manifest),
    (e: unknown) => e instanceof ChoseiWasmError && e.code === "hash-mismatch",
  );
  await assert.rejects(
    loadChoseiRulesWasm(artifact.subarray(0, artifact.length - 1), manifest),
    (e: unknown) => e instanceof ChoseiWasmError && e.code === "size-mismatch",
  );
  await assert.rejects(
    loadChoseiRulesWasm(artifact, { ...manifest, budgets: { maxBytes: 10, maxMemoryPages: 1 } }),
    (e: unknown) => e instanceof ChoseiWasmError && e.code === "over-budget",
  );
  await assert.rejects(
    loadChoseiRulesWasm(artifact, { ...manifest, budgets: { maxBytes: 65536, maxMemoryPages: 0 } }),
    (e: unknown) => e instanceof ChoseiWasmError && e.code === "over-budget",
  );
  const twoPage = buildTwoPageMemoryModule();
  const twoPageManifest: ChoseiWasmManifest = {
    ...manifest,
    byteLength: twoPage.byteLength,
    sha256: await sha256Hex(twoPage),
    budgets: { maxBytes: 65536, maxMemoryPages: 1 },
  };
  await assert.rejects(
    loadChoseiRulesWasm(twoPage, twoPageManifest),
    (e: unknown) => e instanceof ChoseiWasmError && e.code === "over-budget",
  );
  await assert.rejects(
    loadChoseiRulesWasm(artifact, { ...manifest, sha256: "0".repeat(64) }),
    (e: unknown) => e instanceof ChoseiWasmError && e.code === "hash-mismatch",
  );
  await assert.rejects(
    loadChoseiRulesWasm(artifact, { ...manifest, appId: "network.itonami.chosei" } as unknown as ChoseiWasmManifest),
    (e: unknown) => e instanceof ChoseiWasmError && e.code === "invalid-app-id",
  );
  await assert.rejects(
    loadChoseiRulesWasm(
      artifact,
      { ...manifest, uiResourceUri: "ui://network.itonami.chosei/app" } as unknown as ChoseiWasmManifest,
    ),
    (e: unknown) => e instanceof ChoseiWasmError && e.code === "invalid-manifest",
  );
  for (const legacyAppIds of [
    ["network.awai.chosei"],
    ["legacy.a", "legacy.a"],
    ["   "],
  ]) {
    await assert.rejects(
      loadChoseiRulesWasm(artifact, { ...manifest, legacyAppIds } as unknown as ChoseiWasmManifest),
      (e: unknown) => e instanceof ChoseiWasmError && e.code === "invalid-manifest",
    );
  }

  const wasm = await loadChoseiRulesWasm(artifact, manifest);
  assert.throws(
    () => wasm.durationValid(Number.MAX_SAFE_INTEGER + 1),
    (e: unknown) => e instanceof ChoseiWasmError && e.code === "unsafe-integer",
  );
  assert.throws(
    () => wasm.readLimitClamp(2147483648),
    (e: unknown) => e instanceof ChoseiWasmError && e.code === "i32-range",
  );
  assert.throws(
    () => wasm.durationValid(I64_MAX + 1n),
    (e: unknown) => e instanceof ChoseiWasmError && e.code === "i64-range",
  );
});

test("loader fails closed on unexpected imports and missing exports", async () => {
  // Minimal valid module importing env.seeded: must be rejected under imports=[].
  const withImport = new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
    0x01, 0x07, 0x01, 0x60, 0x02, 0x7e, 0x7e, 0x01, 0x7f,
    0x02, 0x0e, 0x01, 0x03, 0x65, 0x6e, 0x76, 0x06, 0x73, 0x65, 0x65, 0x64, 0x65, 0x64, 0x00, 0x00,
    0x03, 0x02, 0x01, 0x00,
    0x07, 0x12, 0x01, 0x0e, 0x64, 0x75, 0x72, 0x61, 0x74, 0x69, 0x6f, 0x6e, 0x5f, 0x76, 0x61, 0x6c, 0x69, 0x64, 0x00, 0x01,
    0x0a, 0x09, 0x01, 0x07, 0x00, 0x20, 0x00, 0x20, 0x01, 0x51, 0x0b,
  ]);
  const importManifest: ChoseiWasmManifest = {
    ...manifest,
    byteLength: withImport.byteLength,
    sha256: await sha256Hex(withImport),
    budgets: { maxBytes: 65536, maxMemoryPages: 1 },
  };
  await assert.rejects(
    loadChoseiRulesWasm(withImport, importManifest),
    (e: unknown) => e instanceof ChoseiWasmError && e.code === "undeclared-import",
  );

  // Empty valid module: compiles cleanly but lacks required kernel exports.
  const empty = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);
  const emptyManifest: ChoseiWasmManifest = {
    ...manifest,
    byteLength: empty.byteLength,
    sha256: await sha256Hex(empty),
  };
  await assert.rejects(
    loadChoseiRulesWasm(empty, emptyManifest),
    (e: unknown) => e instanceof ChoseiWasmError && e.code === "missing-export",
  );
});

test("browser loader, parity rules, and schema stay free of Node-only imports", () => {
  for (const rel of [
    "osdk/chosei-rules-wasm.mts",
    "osdk/chosei-rules.mts",
    "scripts/chosei-wasm-schema.mts",
  ]) {
    const src = readFileSync(resolve(root, rel), "utf8");
    assert.doesNotMatch(src, /from\s+["']node:/, `${rel} must not import node: modules`);
  }
});

test("operations/chosei.mts exports stay intact and expose wasmRuntime", async () => {
  assert.equal(APP.appId, "network.awai.chosei");
  assert.equal(APP.resourceUri, "ui://network.awai.chosei/app");
  assert.equal(wasmRuntime.resourceUri, APP.resourceUri);
  assert.equal(wasmRuntime.artifactPath, "wasm/chosei-rules.wasm");
  assert.deepEqual(wasmRuntime.manifest, manifest);
  const ops: Record<string, unknown> = await import("../operations/chosei.mts");
  for (const name of [
    "APP",
    "app",
    "screens",
    "modelOperations",
    "operations",
    "call",
    "state",
    "snapshot",
    "agUiMappings",
    "a2UiMappings",
    "protocol",
    "wasmRuntime",
  ]) {
    assert.ok(name in ops, `operations/chosei.mts must keep export ${name}`);
  }
});
