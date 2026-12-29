// Chosei WASM kernel build / verify (AWAI-4770, restricted-wasm-v1).
//
// Subcommands:
//   build   cargo build the Rust kernel for wasm32-unknown-unknown, copy the
//           artifact to wasm/chosei-rules.wasm and (re)emit
//           operations/wasm-manifest.json from the real bytes.
//   verify  check the checked-in artifact against the manifest without
//           rebuilding: SHA-256, byteLength, exact imports [], expected
//           exports, memory pages, identity fields, and byte budget.
//
// Zero .sh/.mjs: TypeScript run directly by Node
// (node scripts/chosei-wasm.mts build|verify), wired as pnpm wasm:build /
// wasm:verify. Cargo is located via $CARGO or `rustup which cargo`.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  APP_ID,
  ARTIFACT_PATH,
  PARITY_SOURCE,
  UI_RESOURCE_URI,
  WASM_PROFILE,
  WASM_SCHEMA,
  WASM_TARGET,
  type ChoseiWasmManifest,
} from "./chosei-wasm-schema.mts";
export {
  APP_ID,
  ARTIFACT_PATH,
  PARITY_SOURCE,
  UI_RESOURCE_URI,
  WASM_PROFILE,
  WASM_SCHEMA,
  WASM_TARGET,
  type ChoseiWasmManifest,
} from "./chosei-wasm-schema.mts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const crateDir = resolve(root, "wasm/chosei-rules");
const artifactPath = resolve(root, ARTIFACT_PATH);
const manifestPath = resolve(root, "operations/wasm-manifest.json");

export const BUDGETS = { maxBytes: 65536, maxMemoryPages: 1 } as const;

/** Exact function export surface of the kernel, sorted for stable diffs. */
export const EXPECTED_FUNCTION_EXPORTS = [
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

function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function appVersion(): string {
  const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as { version?: string };
  return pkg.version ?? "0.0.0";
}

function inspectModule(bytes: Uint8Array): { imports: string[]; exports: string[]; memoryPages: number } {
  const source = new Uint8Array(bytes.byteLength);
  source.set(bytes);
  const mod = new WebAssembly.Module(source);
  const imports = WebAssembly.Module.imports(mod).map((i) => `${i.module}.${i.name}:${i.kind}`);
  const exports = WebAssembly.Module.exports(mod).map((e) => e.name);
  const instance = new WebAssembly.Instance(mod, {});
  const memory = instance.exports.memory as WebAssembly.Memory | undefined;
  return { imports, exports, memoryPages: memory ? memory.buffer.byteLength / 65536 : 0 };
}

export function buildManifest(bytes: Uint8Array): ChoseiWasmManifest {
  const { imports, exports, memoryPages } = inspectModule(bytes);
  if (imports.length !== 0) throw new Error(`kernel must have zero imports, got ${JSON.stringify(imports)}`);
  if (bytes.byteLength > BUDGETS.maxBytes) {
    throw new Error(`byteLength ${bytes.byteLength} exceeds budget ${BUDGETS.maxBytes}`);
  }
  if (memoryPages > BUDGETS.maxMemoryPages) {
    throw new Error(`memory pages ${memoryPages} exceeds budget ${BUDGETS.maxMemoryPages}`);
  }
  for (const name of EXPECTED_FUNCTION_EXPORTS) {
    if (!exports.includes(name)) throw new Error(`kernel is missing required export ${name}`);
  }
  return {
    schema: WASM_SCHEMA,
    appId: APP_ID,
    appVersion: appVersion(),
    profile: WASM_PROFILE,
    target: WASM_TARGET,
    artifactPath: ARTIFACT_PATH,
    sha256: sha256Hex(bytes),
    byteLength: bytes.byteLength,
    imports: [],
    exports: [...EXPECTED_FUNCTION_EXPORTS],
    budgets: { ...BUDGETS },
    uiResourceUri: UI_RESOURCE_URI,
    paritySource: PARITY_SOURCE,
  };
}

function cargoBin(): string {
  if (process.env.CARGO) return process.env.CARGO;
  try {
    return execFileSync("rustup", ["which", "cargo"], { encoding: "utf8" }).trim();
  } catch {
    return "cargo";
  }
}

function build(): void {
  const cargo = cargoBin();
  const targetDir = process.env.CARGO_TARGET_DIR || resolve(root, "wasm/.target");
  mkdirSync(targetDir, { recursive: true });
  const cargoDir = dirname(cargo);
  const pathEnv = cargoDir && cargoDir !== "."
    ? `${cargoDir}${delimiter}${process.env.PATH ?? ""}`
    : (process.env.PATH ?? "");
  execFileSync(
    cargo,
    ["build", "--release", "--target", WASM_TARGET, "--manifest-path", resolve(crateDir, "Cargo.toml")],
    {
      cwd: root,
      stdio: "inherit",
      env: {
        ...process.env,
        PATH: pathEnv,
        CARGO_TARGET_DIR: targetDir,
        RUSTFLAGS: "-C panic=abort -C link-arg=-z -C link-arg=stack-size=8192 -C link-arg=--initial-memory=65536",
      },
    },
  );
  const built = resolve(targetDir, `${WASM_TARGET}/release/chosei_rules.wasm`);
  if (!existsSync(built)) throw new Error(`cargo did not produce ${built}`);
  const bytes = readFileSync(built);
  writeFileSync(artifactPath, bytes);
  const manifest = buildManifest(bytes);
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  process.stdout.write(`built ${manifest.artifactPath} ${manifest.byteLength} bytes sha256=${manifest.sha256}\n`);
}

export function verifyManifest(bytes: Uint8Array, manifest: ChoseiWasmManifest): string[] {
  const problems: string[] = [];
  if (manifest.schema !== WASM_SCHEMA) problems.push(`schema mismatch: actual ${manifest.schema}, expected ${WASM_SCHEMA}`);
  if (manifest.appId !== APP_ID) problems.push(`appId mismatch: actual ${manifest.appId}, expected ${APP_ID}`);
  if (manifest.profile !== WASM_PROFILE) problems.push(`profile mismatch: actual ${manifest.profile}, expected ${WASM_PROFILE}`);
  if (manifest.target !== WASM_TARGET) problems.push(`target mismatch: actual ${manifest.target}, expected ${WASM_TARGET}`);
  if (manifest.artifactPath !== ARTIFACT_PATH) {
    problems.push(`artifactPath mismatch: actual ${manifest.artifactPath}, expected ${ARTIFACT_PATH}`);
  }
  if (manifest.uiResourceUri !== UI_RESOURCE_URI) {
    problems.push(`uiResourceUri mismatch: actual ${manifest.uiResourceUri}, expected ${UI_RESOURCE_URI}`);
  }
  if (manifest.paritySource !== PARITY_SOURCE) {
    problems.push(`paritySource mismatch: actual ${manifest.paritySource}, expected ${PARITY_SOURCE}`);
  }
  if (manifest.legacyAppIds !== undefined) {
    if (!Array.isArray(manifest.legacyAppIds)) {
      problems.push("legacyAppIds must be an array of non-empty strings");
    } else {
      const seen = new Set<string>();
      for (const entry of manifest.legacyAppIds) {
        if (typeof entry !== "string" || entry.trim() === "") problems.push("legacyAppIds entries must be non-empty strings");
        else if (entry === manifest.appId) problems.push(`legacyAppIds must not repeat canonical appId ${manifest.appId}`);
        else if (seen.has(entry)) problems.push(`duplicate legacyAppIds entry ${entry}`);
        else seen.add(entry);
      }
    }
  }
  if (
    !manifest.budgets
    || !Number.isSafeInteger(manifest.budgets.maxBytes)
    || manifest.budgets.maxBytes <= 0
    || !Number.isSafeInteger(manifest.budgets.maxMemoryPages)
    || manifest.budgets.maxMemoryPages < 0
  ) {
    problems.push("budgets must contain positive maxBytes and non-negative maxMemoryPages integers");
    return problems;
  }
  if (bytes.byteLength > manifest.budgets.maxBytes) {
    problems.push(`byteLength ${bytes.byteLength} exceeds budget ${manifest.budgets.maxBytes}`);
  }
  if (bytes.byteLength !== manifest.byteLength) {
    problems.push(`byteLength mismatch: actual ${bytes.byteLength}, manifest ${manifest.byteLength}`);
  }
  const digest = sha256Hex(bytes);
  if (digest !== manifest.sha256) problems.push(`sha256 mismatch: actual ${digest}, manifest ${manifest.sha256}`);
  if (!Array.isArray(manifest.imports) || manifest.imports.length !== 0) {
    problems.push(`manifest imports must be [], got ${JSON.stringify(manifest.imports)}`);
  }
  if (!Array.isArray(manifest.exports)) {
    problems.push("manifest exports must be an array");
  } else {
    const manifestExports = new Set(manifest.exports);
    if (manifestExports.size !== manifest.exports.length) problems.push("manifest exports contains duplicates");
    for (const name of EXPECTED_FUNCTION_EXPORTS) {
      if (!manifestExports.has(name)) problems.push(`manifest missing export ${name}`);
    }
    for (const name of manifest.exports) {
      if (!(EXPECTED_FUNCTION_EXPORTS as readonly string[]).includes(name)) {
        problems.push(`manifest declares unexpected export ${name}`);
      }
    }
  }
  let inspected: ReturnType<typeof inspectModule>;
  try {
    inspected = inspectModule(bytes);
  } catch (error) {
    problems.push(`module does not compile: ${error instanceof Error ? error.message : String(error)}`);
    return problems;
  }
  if (inspected.imports.length !== 0) problems.push(`expected zero imports, got ${JSON.stringify(inspected.imports)}`);
  for (const name of EXPECTED_FUNCTION_EXPORTS) {
    if (!inspected.exports.includes(name)) problems.push(`missing export ${name}`);
  }
  if (inspected.memoryPages > manifest.budgets.maxMemoryPages) {
    problems.push(`memory pages ${inspected.memoryPages} exceeds budget ${manifest.budgets.maxMemoryPages}`);
  }
  return problems;
}

function verify(): void {
  if (!existsSync(artifactPath)) throw new Error(`missing artifact ${artifactPath} (run pnpm wasm:build)`);
  if (!existsSync(manifestPath)) throw new Error(`missing manifest ${manifestPath} (run pnpm wasm:build)`);
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as ChoseiWasmManifest;
  const problems = verifyManifest(readFileSync(artifactPath), manifest);
  if (problems.length > 0) throw new Error(`wasm verify failed:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  process.stdout.write(`wasm verify ok: ${manifest.byteLength} bytes sha256=${manifest.sha256} imports=0 exports=${manifest.exports.length}\n`);
}

const command = process.argv[2];
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (command === "build") build();
  else if (command === "verify") verify();
  else throw new Error("usage: node scripts/chosei-wasm.mts <build|verify>");
}
