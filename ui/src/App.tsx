import { useMemo, useState } from "react";
import { useOsdkObjects } from "@osdk/react";
import { Availability, CandidateSlot, ChoseiDecision, ChoseiInvitation, ChoseiParticipant, ChoseiReminder, ChoseiRequest } from "@chosei/osdk";
import { useAwai, useFunction, useIncoming } from "./awai-osdk/osdk.js";
import { AppBar, BottomNav, Empty, formatDate, type NavItem } from "./awai-osdk/ui.js";
import { RequestEditor, type EditorTarget } from "./screens/RequestEditor.js";
import { RequestDetail } from "./screens/RequestDetail.js";
import { SampleDataButton } from "./screens/SampleData.js";
import { statusOf, STATUS_JA } from "./lib.js";

type Tab = "requests" | "awaiting";

/** Lists every screen reads; the observable client shares one cached copy of each. */
export function useChoseiObjects() {
  const requests = useOsdkObjects(ChoseiRequest, { pageSize: 500 });
  const slots = useOsdkObjects(CandidateSlot, { pageSize: 2000 });
  const answers = useOsdkObjects(Availability, { pageSize: 5000 });
  const decisions = useOsdkObjects(ChoseiDecision, { pageSize: 500 });
  const invitations = useOsdkObjects(ChoseiInvitation, { pageSize: 1000 });
  const participants = useOsdkObjects(ChoseiParticipant, { pageSize: 2000 });
  const reminders = useOsdkObjects(ChoseiReminder, { pageSize: 1000 });
  return useMemo(
    () => ({
      requests: requests.data ?? [],
      slots: slots.data ?? [],
      answers: answers.data ?? [],
      decisions: decisions.data ?? [],
      invitations: invitations.data ?? [],
      participants: participants.data ?? [],
      reminders: reminders.data ?? [],
      loading: requests.isLoading && !requests.data,
    }),
    [requests.data, requests.isLoading, slots.data, answers.data, decisions.data, invitations.data, participants.data, reminders.data],
  );
}
export type ChoseiData = ReturnType<typeof useChoseiObjects>;

export function App() {
  const { me, notify } = useAwai();
  const data = useChoseiObjects();
  const [tab, setTab] = useState<Tab>("requests");
  const [openId, setOpenId] = useState<string | null>(null);
  const [editor, setEditor] = useState<EditorTarget | null>(null);
  const [now] = useState(() => new Date().toISOString());
  const awaiting = useFunction<Array<{ $primaryKey: string }>>("requestsAwaitingAnswer", { participantHandle: me, now });

  // Another Awai app (Yotei, Yoro) asked to open one of the requests.
  useIncoming((ref) => {
    if (ref.objectType === "ChoseiRequest") setOpenId(ref.primaryKey);
    else notify("この内容は調整アプリでは開けません。");
  });

  const open = openId ? data.requests.find((r) => r.requestId === openId) : undefined;
  if (openId && (open || data.loading)) {
    return (
      <div className="kit-root">
        <AppBar title={open?.title ?? "日程調整"} onBack={() => setOpenId(null)} />
        <main className="kit-main">{open ? <RequestDetail request={open} data={data} onEdit={() => setEditor({ kind: "edit", requestId: open.requestId as string })} onDeleted={() => setOpenId(null)} /> : null}</main>
        {editor ? <RequestEditor target={editor} data={data} onClose={() => setEditor(null)} onSaved={() => setEditor(null)} /> : null}
      </div>
    );
  }

  const nav: NavItem<Tab>[] = [
    { id: "requests", label: "日程調整" },
    { id: "awaiting", label: "回答待ち", badge: awaiting.data?.length || undefined },
  ];
  const byId = new Map(data.requests.map((r) => [r.requestId as string, r]));
  const list = tab === "requests" ? [...data.requests].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))) : (awaiting.data ?? []).map((x) => byId.get(x.$primaryKey)).filter((r) => r !== undefined);

  return (
    <div className="kit-root">
      <AppBar title="調整" />
      <main className="kit-main">
        <h2 className="kit-section-title">{tab === "requests" ? "日程調整の一覧" : "あなたの回答を待っている日程調整"}</h2>
        {!data.loading && list.length === 0 ? (
          <Empty title={tab === "requests" ? "日程調整はまだありません" : "回答待ちはありません"}>
            {tab === "requests" ? (
              <>
                <p className="awai-muted">右下の「日程調整を作る」から、候補の日時を出して参加者に聞けます。</p>
                <SampleDataButton />
              </>
            ) : null}
          </Empty>
        ) : null}
        <ul className="kit-list" aria-label={tab === "requests" ? "日程調整" : "回答待ち"}>
          {list.map((r) => {
            const status = statusOf(r, data.decisions);
            const slotCount = data.slots.filter((s) => s.requestId === r.requestId && s.status === "active").length;
            return (
              <li key={r.requestId}>
                <button type="button" className="awai-card kit-item" onClick={() => setOpenId(r.requestId as string)}>
                  <span className="kit-item-main">
                    <strong>{r.title}</strong>
                    <span className="awai-caption awai-muted">
                      {STATUS_JA[status]}・候補 {slotCount} 件・締め切り {formatDate(r.answerDeadlineAt as string)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </main>
      <button type="button" className="awai-button awai-button--primary kit-fab" onClick={() => setEditor({ kind: "new" })}>
        ＋ 日程調整を作る
      </button>
      <BottomNav items={nav} current={tab} onSelect={setTab} label="画面の切り替え" />
      {editor ? (
        <RequestEditor
          target={editor}
          data={data}
          onClose={() => setEditor(null)}
          onSaved={(id) => {
            setEditor(null);
            if (id) setOpenId(id);
          }}
        />
      ) : null}
    </div>
  );
}
