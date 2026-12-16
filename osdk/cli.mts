import { createDomainOsdkRuntime, getSchemaSummary } from "./runtime.mts";

const cmd = process.argv[2] ?? "inspect";

if (cmd === "inspect" || cmd === "summary") {
  console.log(JSON.stringify({ ok: true, command: cmd, schema: getSchemaSummary() }, null, 2));
} else if (cmd === "validate") {
  // Loading the runtime fails closed when an action has no domain rule or the IR is unsupported.
  const runtime = createDomainOsdkRuntime();
  const summary = getSchemaSummary();
  console.log(JSON.stringify({ ok: true, command: "validate", actions: Object.keys(runtime.store.actions).length, queryTypes: summary.queryTypes.length }, null, 2));
} else {
  console.error(`Unknown command: ${cmd}`);
  process.exit(1);
}
