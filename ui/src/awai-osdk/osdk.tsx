// React glue between the generated OSDK client and the on-device engine (codex:awai-apps-ui-osdk).
//
// Screens use the public @osdk/react hooks directly (useOsdkObjects, useOsdkObject, useOsdkAction,
// useOsdkFunction). The only adapter here is `functionDef`: the generated SDKs of these apps declare
// their Functions in osdk/functions.mts rather than in the SDK's queries.ts, so this builds the same
// QueryDefinition shape the generator would emit, and the engine serves the query metadata and
// execution for it. Nothing here is a second data model.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Client } from "@osdk/client";
import { OsdkProvider, useOsdkAction, useOsdkFunction } from "@osdk/react";
import type { AwaiHost, ObjectRef, OpenRequest } from "./host.js";
import { openFailureText } from "./host.js";
import type { LocalOntologyEngine } from "./engine.js";

export interface AwaiContextValue {
  engine: LocalOntologyEngine;
  host: AwaiHost;
  /** Every object type of this ontology, so Functions refresh after any action. */
  objectTypes: readonly string[];
  /** Opaque handle of the person using the app on this device. */
  me: string;
  notify: (text: string) => void;
}
const AwaiContext = createContext<AwaiContextValue | null>(null);

export function useAwai(): AwaiContextValue {
  const v = useContext(AwaiContext);
  if (!v) throw new Error("AwaiProvider missing");
  return v;
}

export function AwaiProvider(props: { client: Client; engine: LocalOntologyEngine; host: AwaiHost; me: string; children: ReactNode }) {
  const [notice, setNotice] = useState("");
  const objectTypes = useMemo(() => Object.keys(props.engine.config.metadata.objectTypes), [props.engine]);
  const value = useMemo<AwaiContextValue>(
    () => ({ engine: props.engine, host: props.host, objectTypes, me: props.me, notify: setNotice }),
    [props.engine, props.host, objectTypes, props.me],
  );
  return (
    <OsdkProvider client={props.client}>
      <AwaiContext.Provider value={value}>
        {props.children}
        <p className="awai-status kit-toast" role="status" aria-live="polite">
          {notice}
        </p>
      </AwaiContext.Provider>
    </OsdkProvider>
  );
}

/** QueryDefinition for one of this app's Functions (osdk/functions.mts), as the generator emits it. */
export function functionDef(apiName: string) {
  return { type: "query", apiName, version: "1.0.0", isFixedVersion: false } as unknown as Parameters<typeof useOsdkFunction>[0];
}

/** useOsdkFunction with every object type as a dependency, so results follow every action. */
export function useFunction<T = unknown>(apiName: string, params: Record<string, unknown> | undefined, enabled = true) {
  const { objectTypes } = useAwai();
  const def = useMemo(() => functionDef(apiName), [apiName]);
  const r = useOsdkFunction(def, { params: params as never, dependsOn: objectTypes as never, enabled, dedupeIntervalMs: 0 });
  return { data: r.data as T | undefined, isLoading: r.isLoading, error: r.error, refetch: r.refetch };
}

/** Text of an action failure: the Japanese message the engine put in the validation result. */
export function actionErrorText(err: unknown): string {
  const v = (err as { validation?: { submissionCriteria?: Array<{ configuredFailureMessage?: string }> } })?.validation;
  const msg = v?.submissionCriteria?.find((c) => c.configuredFailureMessage)?.configuredFailureMessage;
  return msg ?? "保存できませんでした。もう一度お試しください。";
}

/** useOsdkAction plus the app's notice line: `run` resolves true when the action was applied. */
export function useAction(def: Parameters<typeof useOsdkAction>[0]) {
  const { notify } = useAwai();
  const action = useOsdkAction(def);
  const run = useCallback(
    async (params: Record<string, unknown>, done?: string): Promise<boolean> => {
      try {
        const validateParams = { ...params, executionMode: "VALIDATE_ONLY" };
        const validation = await action.validateAction(validateParams as never);
        const validationResult = (validation as { result?: string } | undefined)?.result;
        if (validationResult && validationResult !== "VALID") throw { validation };
        if (!validation && !action.validationResult) {
          throw new Error("VALIDATE_ONLY did not return a VALID receipt");
        }
        await action.applyAction({ ...params, executionMode: "VALIDATE_AND_EXECUTE" } as never);
        if (done) notify(done);
        return true;
      } catch (err) {
        notify(actionErrorText(err));
        return false;
      }
    },
    [action, notify],
  );
  return { run, isPending: action.isPending };
}

/** Open another Awai app on one of its objects; report when that is not possible. */
export function useOpenApp() {
  const { host, notify } = useAwai();
  return useCallback(
    async (req: OpenRequest) => {
      const r = await host.open(req);
      if (!r.ok) notify(openFailureText(req.app, r.reason));
      return r.ok;
    },
    [host, notify],
  );
}

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
/** Opaque id: a prefix and 12 random letters (no long digit runs, no personal data). */
export function newId(prefix: string): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return `${prefix}-${Array.from(bytes, (b) => LETTERS[b % 26]).join("")}`;
}
export const nowIso = () => new Date().toISOString();

/**
 * The object another Awai app asked this app to open (Awai Shell OPEN_OBJECT intent): checked at
 * start and whenever the app comes back to the front.
 */
export function useIncoming(onIncoming: (ref: ObjectRef) => void) {
  const { host } = useAwai();
  const handler = useRef(onIncoming);
  handler.current = onIncoming;
  useEffect(() => {
    const take = () => {
      if (document.visibilityState === "hidden") return;
      void host.takeIncoming().then((ref) => ref && handler.current(ref));
    };
    take();
    document.addEventListener("visibilitychange", take);
    return () => document.removeEventListener("visibilitychange", take);
  }, [host]);
}
