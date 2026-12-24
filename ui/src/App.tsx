import type { Client } from "@osdk/client";
import { OsdkProvider } from "@osdk/react";
import { OsdkThemeProvider } from "@osdk/react-components/experimental/theme";
import { bind_native } from "@awai/ui/react";
import { useEffect } from "react";
import { ChoseiScreen } from "./ChoseiScreen.js";
import type { AwaiHost } from "./awai-osdk/host.js";
import { AwaiProvider } from "./awai-osdk/osdk.js";
import type { LocalOntologyEngine } from "./awai-osdk/engine.js";

export interface AppProps {
  client: Client;
  engine: LocalOntologyEngine;
  host: AwaiHost;
  me: string;
}

export function App({ client, engine, host, me }: AppProps) {
  useEffect(() => bind_native(document.documentElement, { tonal: ".awai-button--tonal", text: ".awai-button--text", skip: ".kotoba-client-consent,.chosei-row,.chosei-answer" }), []);
  return (
    <OsdkThemeProvider defaultTheme="system">
      <OsdkProvider client={client}>
        <AwaiProvider client={client} engine={engine} host={host} me={me}>
          {engine.journalUnreadable ? (
            <div className="awai-status" role="alert">
              <span>保存内容を読めません。元のデータは保持し、上書きを停止しました。</span>
              <button type="button" className="awai-button awai-button--text" onClick={() => window.location.reload()}>
                再読み込みする
              </button>
            </div>
          ) : null}
          <ChoseiScreen />
        </AwaiProvider>
      </OsdkProvider>
    </OsdkThemeProvider>
  );
}
