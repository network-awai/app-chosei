import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const serverCandidates = [
  process.env.ITONAMI_MCP_APP_ROOT,
  resolve(root, "../awai-os/packages/itonami-mcp-app"),
].filter((value): value is string => Boolean(value));
const serverRoot = serverCandidates.find((directory) => existsSync(resolve(directory, "server.mts")) && existsSync(resolve(directory, "protocol-bridge.mts")));

function startServer(statePath: string) {
  const directory = mkdtempSync(resolve(tmpdir(), "chosei-mcp-app-"));
  writeFileSync(resolve(directory, "apps.json"), JSON.stringify({
    schema: "itonami.mcp-app.apps.v1",
    apps: [{ appId: "network.awai.chosei", prefix: "chosei", operations: resolve(root, "operations/chosei.mts") }],
  }));
  for (const file of ["server.mts", "protocol-bridge.mts", "ag-ui-adapter.mts", "a2ui-adapter.mts"]) {
    writeFileSync(resolve(directory, file), readFileSync(resolve(serverRoot!, file)));
  }
  // The copied server imports apps.json relative to import.meta.dirname, so this isolated copy
  // exercises the same server code without touching the shared foundation worktree registry.
  const child = spawn(process.execPath, [resolve(directory, "server.mts")], {
    env: { ...process.env, CHOSEI_STATE: statePath },
    stdio: ["pipe", "pipe", "pipe"],
  });
  const lines: any[] = [];
  const answered = new Set<string>();
  let buffer = "";
  child.stdout.on("data", (chunk) => {
    buffer += chunk.toString();
    const parts = buffer.split("\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) if (part.trim()) lines.push(JSON.parse(part));
  });
  let nextId = 1;
  const rpc = async (method: string, params: Record<string, unknown> = {}, elicit?: "accept" | "decline") => {
    const id = nextId++;
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    const deadline = Date.now() + 30_000;
    while (Date.now() < deadline) {
      const response = lines.find((line) => line.id === id);
      if (response) return response;
      if (elicit) {
        const request = lines.find((line) => typeof line.id === "string" && line.method === "elicitation/create");
        if (request && !answered.has(request.id)) {
          answered.add(request.id);
          child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: request.id, result: elicit === "accept" ? { action: "accept", content: { approve: true } } : { action: "decline" } }) + "\n");
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    throw new Error(`timed out waiting for ${method}`);
  };
  return { child, rpc, directory };
}

describe.skipIf(!serverRoot)("Itonami MCP stdio server with Chosei", () => {
  it("lists Chosei tools and serves the app-body screen", async () => {
    const directory = mkdtempSync(resolve(tmpdir(), "chosei-mcp-state-"));
    const { child, rpc, directory: serverDirectory } = startServer(resolve(directory, "state.json"));
    try {
      await rpc("initialize", { protocolVersion: "2025-11-25", capabilities: { elicitation: {} } });
      const tools = await rpc("tools/list");
      const names = tools.result.tools.map((tool: any) => tool.name);
      expect(names).toContain("chosei_chosei_request_read");
      expect(names).toContain("chosei_create_chosei_request");
      expect(names).toContain("chosei_get_state");
      expect(names).toContain("chosei_put_state");
      const resource = await rpc("resources/read", { uri: "ui://network.awai.chosei/app" });
      expect(resource.result.contents[0].mimeType).toBe("text/html;profile=mcp-app");
      expect(resource.result.contents[0].text).toContain("default-src 'none'");
      expect(resource.result.contents[0].text).toContain("id=\"root\"");
    } finally {
      child.kill();
      rmSync(directory, { recursive: true, force: true });
      rmSync(serverDirectory, { recursive: true, force: true });
    }
  });

  it("reads objects and refuses a write without consent", async () => {
    const directory = mkdtempSync(resolve(tmpdir(), "chosei-mcp-state-"));
    const statePath = resolve(directory, "state.json");
    const { child, rpc, directory: serverDirectory } = startServer(statePath);
    try {
      await rpc("initialize", { protocolVersion: "2025-11-25", capabilities: {} });
      const read = await rpc("tools/call", { name: "chosei_chosei_request_read", arguments: {} });
      expect(read.result.isError).toBeUndefined();
      expect(read.result.structuredContent).toMatchObject({ count: 0 });
      const write = await rpc("tools/call", { name: "chosei_create_chosei_request", arguments: {} });
      expect(write.result.isError).toBe(true);
      expect(existsSync(statePath)).toBe(false);
    } finally {
      child.kill();
      rmSync(directory, { recursive: true, force: true });
      rmSync(serverDirectory, { recursive: true, force: true });
    }
  });

  it("asks for operation-specific consent before a write and persists it after acceptance", async () => {
    const directory = mkdtempSync(resolve(tmpdir(), "chosei-mcp-state-"));
    const statePath = resolve(directory, "state.json");
    const { child, rpc, directory: serverDirectory } = startServer(statePath);
    try {
      await rpc("initialize", { protocolVersion: "2025-11-25", capabilities: { elicitation: {} } });
      const args = {
        requestId: "request-mcp-1",
        title: "読書会",
        organizerHandle: "watashi",
        durationMinutes: 60,
        status: "open",
        answerDeadlineAt: "2099-01-01T00:00:00.000Z",
        createdAt: "2026-12-20T00:00:00.000Z",
        actorKind: "human",
      };
      const write = await rpc("tools/call", { name: "chosei_create_chosei_request", arguments: args }, "accept");
      expect(write.result.isError).toBeUndefined();
      expect(write.result.structuredContent).toMatchObject({ operation: "create-chosei-request" });
      const read = await rpc("tools/call", { name: "chosei_chosei_request_read", arguments: {} });
      expect(read.result.structuredContent).toMatchObject({ count: 1 });
      expect(existsSync(statePath)).toBe(true);
    } finally {
      child.kill();
      rmSync(directory, { recursive: true, force: true });
      rmSync(serverDirectory, { recursive: true, force: true });
    }
  });
});
