import "../vendor/awai-ui/awai-ui.css";
import "./awai-osdk/kit.css";
import "./styles/chosei.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.js";
import { AwaiProvider } from "./awai-osdk/osdk.js";
import { createHost } from "./awai-osdk/host.js";
import { createChoseiEngine, ME } from "./runtime.js";

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("Missing #root mount point");
document.documentElement.classList.add("awai-ui");
const engine = createChoseiEngine({ storage: globalThis.localStorage });
createRoot(rootEl).render(
  <StrictMode>
    <AwaiProvider client={engine.createClient()} engine={engine} host={createHost()} me={ME}>
      <App />
    </AwaiProvider>
  </StrictMode>,
);
