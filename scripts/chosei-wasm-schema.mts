// Shared manifest schema types for the Chosei restricted-wasm-v1 kernel
// (AWAI-4770). Kept dependency-free so the browser-ready loader in
// osdk/chosei-rules-wasm.mts can import it without pulling Node APIs.

export const WASM_SCHEMA = "kotoba.mcp-app.wasm-module.v1";
export const APP_ID = "network.awai.chosei";
export const UI_RESOURCE_URI = "ui://network.awai.chosei/app";
export const PARITY_SOURCE = "osdk/chosei-rules.mts";
export const ARTIFACT_PATH = "wasm/chosei-rules.wasm";
export const WASM_PROFILE = "restricted-wasm-v1";
export const WASM_TARGET = "wasm32-unknown-unknown";

export interface ChoseiWasmManifest {
  readonly schema: typeof WASM_SCHEMA;
  readonly appId: typeof APP_ID;
  readonly legacyAppIds?: readonly string[];
  readonly appVersion: string;
  readonly profile: typeof WASM_PROFILE;
  readonly target: typeof WASM_TARGET;
  readonly artifactPath: typeof ARTIFACT_PATH;
  readonly sha256: string;
  readonly byteLength: number;
  readonly imports: readonly string[];
  readonly exports: readonly string[];
  readonly budgets: { readonly maxBytes: number; readonly maxMemoryPages: number };
  readonly uiResourceUri: typeof UI_RESOURCE_URI;
  readonly paritySource: typeof PARITY_SOURCE;
}
