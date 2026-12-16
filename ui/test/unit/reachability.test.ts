// Every Action and every Function of this app's ontology is reachable from a screen: each action's
// generated SDK definition is passed to useAction / applyAction in src/, and each Function is
// called through useFunction in src/. Fails when the ontology gains one the UI does not offer.
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import metadata from "../../../osdk/ontology-metadata.json";
import { QUERY_TYPES } from "../../../osdk/functions.mts";

const src = resolve(import.meta.dirname, "../../src");
const files = (readdirSync(src, { recursive: true }) as string[]).filter((f) => /\.(tsx?|ts)$/.test(f) && !f.includes("awai-osdk"));
const code = files.map((f) => readFileSync(join(src, f), "utf8")).join("\n");
const camel = (kebab: string) => kebab.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

describe("every Action and Function is reachable from a screen", () => {
  const actions = Object.keys((metadata as { actionTypes: Record<string, unknown> }).actionTypes);
  it.each(actions)("action %s", (apiName) => {
    const name = camel(apiName);
    expect(code).toMatch(new RegExp(`(?:useAction|applyAction)\\(\\s*${name}\\b`));
  });
  it.each(Object.keys(QUERY_TYPES))("function %s", (apiName) => {
    expect(code).toMatch(new RegExp(`useFunction<[^(]*\\(\\s*"${apiName}"|useFunction\\(\\s*"${apiName}"`));
  });
});
