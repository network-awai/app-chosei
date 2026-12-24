import "@osdk/react-components/styles.css";
import "@awai/ui/style.css";
import "../vendor/awai-ui/kotoba-client-consent.css";
import "./awai-osdk/kit.css";
import "./styles/chosei.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.js";
import { createHost } from "./awai-osdk/host.js";
import { openJournal } from "./awai-osdk/journal.js";
import { createChoseiEngine, ME, STORAGE_KEY } from "./runtime.js";

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("Missing #root mount point");
document.documentElement.classList.add("awai-ui");
const mcpStorage = (globalThis as { __choseiMcpStorage?: { storage?: Pick<Storage, "getItem" | "setItem"> } }).__choseiMcpStorage?.storage;
const engine = createChoseiEngine(mcpStorage ? { storage: mcpStorage } : await openJournal(STORAGE_KEY, globalThis.localStorage));
createRoot(rootEl).render(
  <StrictMode>
    <App client={engine.createClient()} engine={engine} host={createHost()} me={ME} />
  </StrictMode>,
);
