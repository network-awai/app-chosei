import "@osdk/react-components/styles.css";
import "@awai/ui/style.css";
import "../vendor/awai-ui/kotoba-client-consent.css";
import "./awai-osdk/kit.css";
import "./styles/chosei.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.js";
import { createHost } from "./awai-osdk/host.js";
import { createChoseiEngine, ME } from "./runtime.js";

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("Missing #root mount point");
document.documentElement.classList.add("awai-ui");
const mcpStorage = (globalThis as { __choseiMcpStorage?: { storage?: Pick<Storage, "getItem" | "setItem"> } }).__choseiMcpStorage?.storage;
const engine = createChoseiEngine({ storage: mcpStorage ?? globalThis.localStorage });
createRoot(rootEl).render(
  <StrictMode>
    <App client={engine.createClient()} engine={engine} host={createHost()} me={ME} />
  </StrictMode>,
);
