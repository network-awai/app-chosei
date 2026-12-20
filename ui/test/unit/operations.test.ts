import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import chosenOperations from "../../../operations/chosei.mts";
import {
  APP,
  a2UiMappings,
  agUiMappings,
  call,
  modelOperations,
  operations,
  protocol,
  screens,
  snapshot,
} from "../../../operations/chosei.mts";

const root = resolve(import.meta.dirname, "../../..");
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), "utf8"));
const stateDirectory = mkdtempSync(resolve(tmpdir(), "chosei-operations-"));
const previousState = process.env.CHOSEI_STATE;

beforeAll(() => {
  process.env.CHOSEI_STATE = resolve(stateDirectory, "state.json");
});

afterAll(() => {
  if (previousState === undefined) delete process.env.CHOSEI_STATE;
  else process.env.CHOSEI_STATE = previousState;
  rmSync(stateDirectory, { recursive: true, force: true });
});

describe("Chosei app-local operations module", () => {
  it("matches the app identity, ontology catalog, and same-app-body screen", () => {
    const tauri = read("ui/src-tauri/tauri.conf.json");
    const ir = read("osdk/ontology.json");
    expect(APP.appId).toBe(tauri.identifier);
    expect(APP.appId).toBe("network.awai.chosei");
    expect(APP.screenId).toBe("app");
    expect(APP.resourceUri).toBe("ui://network.awai.chosei/app");
    expect(screens[0]).toMatchObject({ id: "app", resourceUri: "ui://network.awai.chosei/app", sameAsAppBody: true, source: "ui/src/App.tsx" });
    expect(protocol.bridgeRegistration.registry).toBe("packages/itonami-mcp-app/apps.json");
    expect(protocol.bridgeRegistration.operations).toBe("../../apps/chosei/operations/chosei.mts");
    expect(chosenOperations.app.appId).toBe(APP.appId);
    expect(chosenOperations.screens[0].id).toBe("app");
    expect(chosenOperations.operations).toHaveLength(14);
    expect(protocol.catalog.objects).toEqual(Object.keys(ir.ontology.objectTypes).filter((name) => !name.startsWith("gov.") && !name.startsWith("oac.")).sort());
    expect(protocol.catalog.actions).toEqual(Object.keys(ir.ontology.actionTypes).sort());
  });

  it("derives one read tool per object and one consent-gated tool per action", () => {
    expect(modelOperations.filter((operation) => operation.sourceKind === "object")).toHaveLength(6);
    expect(modelOperations.filter((operation) => operation.sourceKind === "action")).toHaveLength(6);
    expect(modelOperations.filter((operation) => !operation.readOnly)).toHaveLength(6);
    expect(modelOperations.filter((operation) => !operation.readOnly).every((operation) => operation.consentRequired && operation.screen === "app")).toBe(true);
    expect(modelOperations.filter((operation) => operation.readOnly).every((operation) => operation.sourceKind === "object" || operation.sourceKind === "function")).toBe(true);
    expect(modelOperations.some((operation) => operation.name === "create_chosei_request" && operation.consentRequired)).toBe(true);
    expect(operations).toHaveLength(14);
  });

  it("exposes AG-UI STATE_SNAPSHOT/ACTION_REQUEST and A2UI List/Button/Text mappings", () => {
    expect(agUiMappings.filter((mapping) => mapping.eventName === "STATE_SNAPSHOT")).toHaveLength(6);
    expect(agUiMappings.filter((mapping) => mapping.eventName === "ACTION_REQUEST")).toHaveLength(6);
    expect(a2UiMappings.filter((mapping) => mapping.componentType === "List")).toHaveLength(6);
    expect(a2UiMappings.filter((mapping) => mapping.componentType === "Button")).toHaveLength(6);
    expect(a2UiMappings.every((mapping) => mapping.mappingStatus === "implemented")).toBe(true);
  });

  it("reads objects and rejects invalid writes through the shared OSDK runtime", () => {
    expect(call("chosei_request_read", {})).toMatchObject({ text: "0 件", structured: { count: 0 } });
    expect(snapshot()).toMatchObject({ revision: 0, objects: { ChoseiRequest: [] } });
    expect(() => call("create_chosei_request", {})).toThrow(/CHOSEI_/);
    expect(() => call("missing_operation", {})).toThrow(/unknown operation/);
  });

  it("persists a validated action through the same ontology journal the app uses", () => {
    const now = new Date().toISOString();
    const created = call("create_chosei_request", {
      requestId: "request-1",
      title: "読書会",
      organizerHandle: "watashi",
      durationMinutes: 60,
      status: "open",
      answerDeadlineAt: "2099-01-01T00:00:00.000Z",
      createdAt: now,
      actorKind: "human",
    });
    expect((created.structured as { result?: unknown }).result).toMatchObject({ ok: true, primaryKey: "request-1" });
    expect(call("chosei_request_read", {})).toMatchObject({ text: "1 件", structured: { count: 1 } });
    expect(snapshot()).toMatchObject({ revision: 1 });
    expect(() => call("put_state", { expectedRevision: 99, data: { schema: "awai.ontology-journal.v1", entries: [] } })).toThrow(/state-conflict/);
  });

  it("exposes app-only state tools without treating them as model tools", () => {
    const stateTools = protocol.stateTools as typeof operations;
    expect(stateTools.map((tool) => tool.name)).toEqual(["get_state", "put_state"]);
    expect(stateTools.every((tool) => tool.visibility?.[0] === "app")).toBe(true);
    expect(stateTools.find((tool) => tool.name === "put_state")).toMatchObject({ readOnly: false, destructive: true });
  });

  it("serves the app body screen when the production bundle is present", () => {
    const htmlPath = resolve(root, "ui/dist/app.js");
    if (!existsSync(htmlPath)) return;
    const html = screens[0]!.html();
    expect(html).toContain("<meta http-equiv=\"Content-Security-Policy\"");
    expect(html).toContain("__choseiMcpStorage");
    expect(html).toContain("default-src 'none'");
    expect(html).toContain("id=\"root\"");
  });
});
