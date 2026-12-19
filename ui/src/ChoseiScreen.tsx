import { useEffect, useMemo, useState } from "react";
import type { Osdk } from "@osdk/client";
import { useOsdkObjects } from "@osdk/react";
import { ActionButton, Dialog, SkeletonBar } from "@osdk/react-components/primitives";
import { Button, Card, Container, Field, Heading, Navigation, Stack, Status } from "@awai/ui/react";
import {
  Availability,
  CandidateSlot,
  ChoseiDecision,
  ChoseiInvitation,
  ChoseiParticipant,
  ChoseiRequest,
  addCandidateSlot,
  answerAvailability,
  cancelChoseiRequest,
  createChoseiRequest,
  decideChoseiSlot,
  sendChoseiInvitation,
} from "@chosei/osdk";
import { newId, nowIso, useAction, useAwai } from "./awai-osdk/osdk.js";
import { shareThroughCanonicalConsent } from "./consent.js";

export type ScreenState = "loading" | "empty" | "denied" | "error" | "stale" | "unknown";

export interface ChoseiScreenProps {
  forcedState?: ScreenState;
}

type RequestObj = Osdk.Instance<ChoseiRequest>;

const STATE_COPY: Record<ScreenState, { title: string; detail: string }> = {
  loading: { title: "日程調整を読み込んでいます。", detail: "読み込みが終わるまで、値は表示しません。" },
  empty: { title: "日程調整はまだありません。", detail: "最初の日程調整を作ると、ここに表示されます。" },
  denied: { title: "日程調整を表示できません。", detail: "この端末では、日程調整を見る許可がありません。" },
  error: { title: "日程調整を読み込めませんでした。", detail: "通信をやり直してください。" },
  stale: { title: "日程調整が古い可能性があります。", detail: "読み込み済みの内容は残していますが、最新とは確認できません。" },
  unknown: { title: "日程調整の状態を確認できません。", detail: "値が未確認のため、件数や内容を表示しません。" },
};

const ANSWER_JA = { yes: "○", maybe: "△", no: "×" } as const;
type Answer = keyof typeof ANSWER_JA;
const ANSWER_LONG_JA: Record<Answer, string> = { yes: "参加できる", maybe: "たぶん参加できる", no: "参加できない" };

function stateFromError(error: unknown): ScreenState {
  const e = error as { status?: number; code?: string } | null;
  if (e?.status === 401 || e?.status === 403 || e?.code === "PERMISSION_DENIED" || e?.code === "DENIED") return "denied";
  if (e?.status === 503 || e?.status === 504 || e?.code === "STALE") return "stale";
  if (e?.status === 502 || e?.code === "UNKNOWN") return "unknown";
  return "error";
}

function formatDate(iso: string | undefined): string {
  if (!iso) return "日時は未確認です。";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "日時は未確認です。";
  const week = ["日", "月", "火", "水", "木", "金", "土"][d.getDay()];
  return `${d.getMonth() + 1}月${d.getDate()}日(${week}) ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function durationText(min: number | undefined): string {
  if (min === undefined) return "長さは未確認です。";
  if (min % 60 === 0) return `${min / 60} 時間`;
  return min > 60 ? `${Math.floor(min / 60)} 時間 ${min % 60} 分` : `${min} 分`;
}

function toLocalInput(iso: string | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function fromLocalInput(value: string): string | null {
  if (!value) return null;
  const t = Date.parse(value);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

function daysAhead(days: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

function actionParams(params: Record<string, unknown>) {
  return { ...params, egressPermitted: false, validationDigest: "governed", governanceStatus: "recorded" };
}

export function ChoseiScreen({ forcedState }: ChoseiScreenProps) {
  if (forcedState) return <ChoseiStateView state={forcedState} />;
  return <ChoseiWorkspace />;
}

function ChoseiStateView({ state }: { state: ScreenState }) {
  const copy = STATE_COPY[state];
  return (
    <Container className="chosei-shell" data-state={state}>
      <Stack>
        <Heading level={1}>調整</Heading>
        <Status>{state}</Status>
        <Card>
          <Heading level={2}>{copy.title}</Heading>
          <p>{copy.detail}</p>
          {state === "loading" ? <SkeletonBar width="72%" height={16} /> : null}
          {state === "error" ? <Button onClick={() => window.location.reload()}>再読み込み</Button> : null}
          {state === "empty" ? <Button onClick={() => window.location.reload()}>最初の日程調整を作る</Button> : null}
        </Card>
      </Stack>
    </Container>
  );
}

function ChoseiWorkspace() {
  const { me } = useAwai();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(60);
  const [deadline, setDeadline] = useState(() => toLocalInput(daysAhead(3, 18)));
  const [slotInput, setSlotInput] = useState(() => toLocalInput(daysAhead(7, 10)));
  const [slots, setSlots] = useState<string[]>([]);
  const [answerWho, setAnswerWho] = useState(me);
  const requests = useOsdkObjects(ChoseiRequest, { pageSize: 200 });
  const candidates = useOsdkObjects(CandidateSlot, { pageSize: 500 });
  const answers = useOsdkObjects(Availability, { pageSize: 1000 });
  const people = useOsdkObjects(ChoseiParticipant, { pageSize: 500 });
  const decisions = useOsdkObjects(ChoseiDecision, { pageSize: 500 });
  const invitations = useOsdkObjects(ChoseiInvitation, { pageSize: 500 });
  const create = useAction(createChoseiRequest);
  const addSlot = useAction(addCandidateSlot);
  const answer = useAction(answerAvailability);
  const decide = useAction(decideChoseiSlot);
  const invite = useAction(sendChoseiInvitation);
  const cancel = useAction(cancelChoseiRequest);
  const isLoading = requests.isLoading && !requests.data;
  const error = requests.error ?? candidates.error ?? answers.error ?? people.error ?? decisions.error ?? invitations.error;
  const state: ScreenState | "ready" = isLoading ? "loading" : error ? stateFromError(error) : requests.data && requests.data.length === 0 ? "empty" : "ready";
  const requestList = useMemo(() => [...(requests.data ?? [])].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))), [requests.data]);
  const selected = requestList.find((r) => r.requestId === selectedId) ?? requestList[0];
  const selectedSlots = (candidates.data ?? []).filter((s) => s.requestId === selected?.requestId);
  const selectedAnswers = (answers.data ?? []).filter((a) => selectedSlots.some((s) => s.slotId === a.slotId));
  const selectedPeople = (people.data ?? []).filter((p) => p.requestId === selected?.requestId);
  const selectedDecision = (decisions.data ?? []).find((d) => d.requestId === selected?.requestId);
  const selectedInvites = (invitations.data ?? []).filter((i) => i.requestId === selected?.requestId);

  async function createRequest() {
    const deadlineIso = fromLocalInput(deadline);
    if (!title.trim() || !deadlineIso || slots.length === 0) return;
    const requestId = newId("chosei");
    const createdAt = nowIso();
    const ok = await create.run(
      actionParams({
        requestId,
        title,
        organizerHandle: me,
        durationMinutes: duration,
        status: "open",
        answerDeadlineAt: deadlineIso,
        createdAt,
        actorKind: "human",
      }),
      "日程調整を作りました。",
    );
    if (!ok) return;
    for (const startsAt of slots) {
      await addSlot.run(actionParams({ slotId: newId("slot"), requestId, startsAt, durationMinutes: duration, status: "active", createdAt, actorKind: "human" }), "候補の日時を足しました。");
    }
    setEditorOpen(false);
    setTitle("");
    setSlots([]);
    setSelectedId(requestId);
  }

  async function answerSlot(slot: Osdk.Instance<CandidateSlot>, value: Answer) {
    const existing = selectedAnswers.find((a) => a.slotId === slot.slotId && a.participantId === answerWho);
    await answer.run(
      actionParams({
        availabilityId: existing?.availabilityId ?? `ans-${slot.slotId}-${answerWho}`,
        slotId: slot.slotId,
        participantId: answerWho,
        answer: value,
        answeredAt: nowIso(),
        createdAt: nowIso(),
        actorKind: "human",
      }),
      "回答を記録しました。",
    );
  }

  async function decideSlot(slot: Osdk.Instance<CandidateSlot>) {
    if (!selected) return;
    const decisionId = newId("decision");
    const calendarEventId = `chosei-${decisionId}`;
    await decide.run(
      actionParams({ decisionId, requestId: selected.requestId, slotId: slot.slotId, calendarEventId, decidedAt: nowIso(), createdAt: nowIso(), actorKind: "human" }),
      "日時を決めました。",
    );
  }

  async function shareRequest() {
    if (!selected) return;
    const invitationId = newId("invite");
    try {
      await shareThroughCanonicalConsent(invitationId, String(selected.title ?? "日程調整"), async () => {
        await invite.run(
          actionParams({ invitationId, requestId: selected.requestId, shareToken: newId("token"), sentAt: nowIso(), createdAt: nowIso(), actorKind: "human" }),
          "共有の記録を作りました。",
        );
      });
    } catch (error) {
      if (!(error instanceof Error) || error.message !== "client operation was not approved") throw error;
    }
  }

  async function cancelRequest() {
    if (!selected) return;
    await cancel.run(
      actionParams({
        requestId: selected.requestId,
        title: selected.title,
        organizerHandle: selected.organizerHandle,
        durationMinutes: selected.durationMinutes,
        createdAt: selected.createdAt ?? nowIso(),
        status: "cancelled",
        actorKind: "human",
      }),
      "日程調整を取り消しました。",
    );
  }

  if (state === "empty") {
    return (
      <Container className="chosei-shell awai-native-host" data-state="empty">
        <Stack>
          <Heading level={1}>調整</Heading>
          <Status>empty</Status>
          <Card>
            <Heading level={2}>日程調整はまだありません。</Heading>
            <p>最初の日程調整を作ると、ここに表示されます。</p>
            <ActionButton variant="primary" onClick={() => setEditorOpen(true)}>日程調整を作る</ActionButton>
          </Card>
          <RequestDialog open={editorOpen} title={title} duration={duration} deadline={deadline} slotInput={slotInput} slots={slots} pending={create.isPending || addSlot.isPending} onTitle={setTitle} onDuration={setDuration} onDeadline={setDeadline} onSlotInput={setSlotInput} onAddSlot={() => { const iso = fromLocalInput(slotInput); if (iso && !slots.includes(iso)) { setSlots([...slots, iso].sort()); setSlotInput(toLocalInput(new Date(Date.parse(iso) + 86_400_000).toISOString())); } }} onClose={() => setEditorOpen(false)} onSave={() => void createRequest()} />
        </Stack>
      </Container>
    );
  }
  if (state === "denied" || state === "error") return <ChoseiStateView state={state} />;

  return (
    <Container className="chosei-shell awai-native-host" data-state={state}>
      <Stack>
        <Heading level={1}>調整</Heading>
        <Status>{state}</Status>
        <div className="chosei-toolbar">
          <ActionButton variant="primary" onClick={() => setEditorOpen(true)} disabled={create.isPending}>日程調整を作る</ActionButton>
          <Button variant="text" onClick={() => void requests.refetch()}>再読み込み</Button>
        </div>
        <Card>
          <Heading level={2}>日程調整の一覧</Heading>
          {requestList.length === 0 ? <p>日程調整はまだありません。</p> : null}
          <ul className="chosei-list">
            {requestList.map((r) => (
              <li key={r.requestId}>
                <button type="button" className="chosei-row" aria-current={r.requestId === selected?.requestId ? "page" : undefined} onClick={() => setSelectedId(r.requestId)}>
                  <strong>{String(r.title ?? "名前は未確認です。")}</strong>
                  <span>{formatDate(r.answerDeadlineAt)}・{durationText(r.durationMinutes)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
        {selected ? (
          <Card>
            <Heading level={2}>{String(selected.title ?? "日程調整")}</Heading>
            <p>{formatDate(selected.answerDeadlineAt)}・{durationText(selected.durationMinutes)}</p>
            {selectedDecision ? <p>決まった日時：{formatDate(selectedSlots.find((s) => s.slotId === selectedDecision.slotId)?.startsAt)}</p> : null}
            <Heading level={3}>候補の日時</Heading>
            {selectedSlots.length === 0 ? <p>候補の日時がありません。</p> : null}
            <ul className="chosei-list">
              {selectedSlots.map((slot) => (
                <li key={slot.slotId} className="chosei-slot-row">
                  <span>{formatDate(slot.startsAt)}</span>
                  {selected.status !== "cancelled" && !selectedDecision ? <ActionButton variant="secondary" onClick={() => void decideSlot(slot)} disabled={decide.isPending}>この日時に決める</ActionButton> : null}
                </li>
              ))}
            </ul>
            {selected.status !== "cancelled" && !selectedDecision ? (
              <div className="chosei-answer-area">
                <Field id="chosei-answer-who" label="回答する人">
                  {(attributes) => (
                    <select {...attributes} value={answerWho} onChange={(e) => setAnswerWho(e.target.value)}>
                      {selectedPeople.map((p) => <option key={p.participantId} value={p.participantId}>{String(p.handle ?? "参加者")}</option>)}
                      {selectedPeople.length === 0 ? <option value={me}>わたし</option> : null}
                    </select>
                  )}
                </Field>
                <ul className="chosei-list">
                  {selectedSlots.map((slot) => (
                    <li key={slot.slotId} className="chosei-slot-row">
                      <span>{formatDate(slot.startsAt)}</span>
                      <span role="group" aria-label={`${formatDate(slot.startsAt)}の回答`}>
                        {(["yes", "maybe", "no"] as const).map((value) => (
                          <button key={value} type="button" className="chosei-answer" aria-pressed={selectedAnswers.some((a) => a.slotId === slot.slotId && a.participantId === answerWho && a.answer === value)} aria-label={ANSWER_LONG_JA[value]} onClick={() => void answerSlot(slot, value)}>
                            {ANSWER_JA[value]}
                          </button>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div className="chosei-toolbar">
              {selected.status !== "cancelled" ? <Button variant="text" onClick={() => void cancelRequest()}>取り消す</Button> : null}
              <Button variant="tonal" onClick={() => void shareRequest()}>共有する</Button>
            </div>
            <Heading level={3}>共有の記録</Heading>
            {selectedInvites.length === 0 ? <p>共有の記録はありません。</p> : null}
            <ul className="chosei-list">{selectedInvites.map((i) => <li key={i.invitationId}>{formatDate(i.sentAt)}に共有しました。</li>)}</ul>
          </Card>
        ) : null}
      </Stack>
      <RequestDialog open={editorOpen} title={title} duration={duration} deadline={deadline} slotInput={slotInput} slots={slots} pending={create.isPending || addSlot.isPending} onTitle={setTitle} onDuration={setDuration} onDeadline={setDeadline} onSlotInput={setSlotInput} onAddSlot={() => { const iso = fromLocalInput(slotInput); if (iso && !slots.includes(iso)) { setSlots([...slots, iso].sort()); setSlotInput(toLocalInput(new Date(Date.parse(iso) + 86_400_000).toISOString())); } }} onClose={() => setEditorOpen(false)} onSave={() => void createRequest()} />
      <Navigation label="調整の画面" current="chosei" items={[{ id: "chosei", label: "調整", href: "#chosei" }]} />
    </Container>
  );
}

function RequestDialog(props: {
  open: boolean; title: string; duration: number; deadline: string; slotInput: string; slots: string[]; pending: boolean;
  onTitle: (value: string) => void; onDuration: (value: number) => void; onDeadline: (value: string) => void; onSlotInput: (value: string) => void; onAddSlot: () => void; onClose: () => void; onSave: () => void;
}) {
  return (
    <Dialog isOpen={props.open} onOpenChange={props.onClose} title="日程調整を作る" footer={<Button onClick={() => props.onClose()}>やめる</Button>}>
      <Stack>
        <Field id="chosei-title" label="名前">{(attributes) => <input {...attributes} value={props.title} maxLength={160} onChange={(e) => props.onTitle(e.target.value)} />}</Field>
        <Field id="chosei-duration" label="長さ">{(attributes) => <select {...attributes} value={props.duration} onChange={(e) => props.onDuration(Number(e.target.value))}>{[15, 30, 45, 60, 90, 120, 180, 240].map((d) => <option key={d} value={d}>{durationText(d)}</option>)}</select>}</Field>
        <Field id="chosei-deadline" label="回答の締め切り">{(attributes) => <input {...attributes} type="datetime-local" value={props.deadline} onChange={(e) => props.onDeadline(e.target.value)} />}</Field>
        <Field id="chosei-slot" label="候補の日時">{(attributes) => <input {...attributes} type="datetime-local" value={props.slotInput} onChange={(e) => props.onSlotInput(e.target.value)} />}</Field>
        <Button variant="tonal" onClick={props.onAddSlot}>候補に足す</Button>
        <ul className="chosei-list" aria-label="足した候補">{props.slots.map((slot) => <li key={slot}>{formatDate(slot)}</li>)}</ul>
        <ActionButton variant="primary" onClick={props.onSave} disabled={props.pending}>保存する</ActionButton>
      </Stack>
    </Dialog>
  );
}
