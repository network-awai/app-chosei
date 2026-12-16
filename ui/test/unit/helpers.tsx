import { render } from "@testing-library/react";
import { AwaiProvider } from "../../src/awai-osdk/osdk.js";
import { createTestHost } from "../../src/awai-osdk/host.js";
import { App } from "../../src/App.js";
import { createChoseiEngine, ME } from "../../src/runtime.js";

export function memoryStorage() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), map: m };
}

export function renderChosei(opts: { storage?: ReturnType<typeof memoryStorage>; host?: ReturnType<typeof createTestHost> } = {}) {
  const storage = opts.storage ?? memoryStorage();
  const engine = createChoseiEngine({ storage });
  const host = opts.host ?? createTestHost({ person: { personId: "person-test-hinata", label: "日向さん" } });
  const utils = render(
    <AwaiProvider client={engine.createClient()} engine={engine} host={host} me={ME}>
      <App />
    </AwaiProvider>,
  );
  return { ...utils, engine, host, storage };
}
