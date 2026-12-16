import { useMemo, useState } from "react";
import type { Osdk } from "@osdk/client";
import { answerAvailability, cancelChoseiRequest, changeAvailability, decideChoseiSlot, deleteChoseiDecision, deleteChoseiRequest, extendAnswerDeadline, withdrawAvailability, type ChoseiRequest } from "@chosei/osdk";
import { yoteiEventIdFor, yoteiRecurrenceParams, yoteiSaveEventParams } from "../../../osdk/yotei-bridge.mts";
import type { CandidateSlot as SlotRow, ChoseiDecision as DecisionRow, ChoseiRequest as RequestRow } from "../../../osdk/chosei-rules.mts";
import { newId, nowIso, useAction, useAwai, useFunction, useOpenApp } from "../awai-osdk/osdk.js";
import { Dialog, Field, formatDate, formatTime, fromLocalInput, toLocalInput } from "../awai-osdk/ui.js";
import { ANSWER_JA, ANSWER_LONG_JA, durationText, RECURRENCE_JA, statusOf, STATUS_JA, type Answer } from "../lib.js";
import type { ChoseiData } from "../App.js";
import { ParticipantsSection, RemindersSection, SharingSection, SlotsSection, useParticipantLabels } from "./RequestPeople.js";

type Req = Osdk.Instance<ChoseiRequest>;
interface Tally {
  slot: { $primaryKey: string };
  yes: number;
  maybe: number;
  no: number;
  score: number;
  everyoneCan: boolean;
}

/** The Yotei draft for a decision: Yotei's own save-calendar-event / set-recurrence-rule parameters. */
function yoteiDraft(request: Req, slot: Record<string, unknown>, decision: Record<string, unknown>) {
  const ev = yoteiSaveEventParams(request as unknown as RequestRow, slot as unknown as SlotRow, decision as unknown as DecisionRow);
  const rec = yoteiRecurrenceParams(request as unknown as RequestRow & { recurrence?: string; recurrenceCount?: number }, decision as unknown as DecisionRow);
  return {
    eventId: ev.eventId as string,
    draft: { title: ev.title, scheduledAt: ev.scheduledAt, durationMinutes: ev.durationMinutes, ...(rec ? { frequency: rec.frequency, interval: rec.interval, count: rec.count } : {}) },
  };
}

export function RequestDetail(props: { request: Req; data: ChoseiData; onEdit: () => void; onDeleted: () => void }) {
  const r = props.request;
  const id = r.requestId as string;
  const status = statusOf(r, props.data.decisions);
  const [extendOpen, setExtendOpen] = useState(false);
  const cancel = useAction(cancelChoseiRequest);
  const del = useAction(deleteChoseiRequest);
  const slots = props.data.slots.filter((s) => s.requestId === id);
  const decision = props.data.decisions.find((d) => d.requestId === id);
  const labels = useParticipantLabels(props.data, id);

  return (
    <>
      <section className="awai-card" aria-labelledby="chosei-summary">
        <h2 className="kit-section-title" id="chosei-summary">
          {r.title}
        </h2>
        <p>
          <span className="kit-chip">{STATUS_JA[status]}</span> 長さ {durationText(r.durationMinutes as number)}・{RECURRENCE_JA[(r.recurrence as keyof typeof RECURRENCE_JA) ?? "none"]}
          {r.recurrence && r.recurrence !== "none" ? `（${r.recurrenceCount} 回）` : ""}
        </p>
        <p className="awai-muted">回答の締め切り：{formatDate(r.answerDeadlineAt as string)}</p>
        <div className="kit-row">
          {status === "open" ? (
            <>
              <button type="button" className="awai-button awai-button--tonal" onClick={props.onEdit}>
                直す
              </button>
              <button type="button" className="awai-button awai-button--tonal" onClick={() => setExtendOpen(true)}>
                締め切りを延ばす
              </button>
            </>
          ) : null}
          {status !== "cancelled" ? (
            <button type="button" className="awai-button awai-button--text" onClick={() => void cancel.run({ objectToModifyParameter: id, status: "cancelled", actorKind: "human" }, "日程調整を取り消しました。")}>
              取り消す
            </button>
          ) : (
            <button type="button" className="awai-button awai-button--text" onClick={async () => (await del.run({ objectToDeleteParameter: id }, "日程調整を削除しました。")) && props.onDeleted()}>
              削除する
            </button>
          )}
        </div>
      </section>
      {decision ? <DecisionCard request={r} decision={decision} slot={slots.find((s) => s.slotId === decision.slotId)} cancelled={status === "cancelled"} /> : null}
      {status === "open" ? <BestSlot request={r} slots={slots} /> : null}
      <AnswerGrid request={r} data={props.data} open={status === "open"} labels={labels} />
      <SlotsSection request={r} data={props.data} open={status === "open"} />
      <RemindersSection request={r} data={props.data} open={status === "open"} labels={labels} />
      <ParticipantsSection request={r} data={props.data} open={status === "open"} labels={labels} />
      <SharingSection request={r} data={props.data} open={status === "open"} />
      {extendOpen ? <ExtendDeadline request={r} onClose={() => setExtendOpen(false)} /> : null}
    </>
  );
}

function ExtendDeadline(props: { request: Req; onClose: () => void }) {
  const [value, setValue] = useState(() => toLocalInput(new Date(Date.parse(props.request.answerDeadlineAt as string) + 2 * 86_400_000).toISOString()));
  const extend = useAction(extendAnswerDeadline);
  return (
    <Dialog
      title="締め切りを延ばす"
      onClose={props.onClose}
      footer={
        <button
          type="button"
          className="awai-button awai-button--primary"
          onClick={async () => {
            const iso = fromLocalInput(value);
            if (iso && (await extend.run({ objectToModifyParameter: props.request.requestId, answerDeadlineAt: iso, actorKind: "human", updatedAt: nowIso() }, "締め切りを延ばしました。"))) props.onClose();
          }}
        >
          延ばす
        </button>
      }
    >
      <Field label="新しい締め切り">{(id) => <input id={id} type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} />}</Field>
    </Dialog>
  );
}

function BestSlot(props: { request: Req; slots: ChoseiData["slots"] }) {
  const best = useFunction<Tally | null>("bestSlot", { requestId: props.request.requestId });
  const [confirm, setConfirm] = useState(false);
  const slot = best.data ? props.slots.find((s) => s.slotId === best.data!.slot.$primaryKey) : undefined;
  if (!best.data || !slot) return null;
  return (
    <section className="awai-card chosei-best" aria-labelledby="chosei-best">
      <h2 className="kit-section-title" id="chosei-best">
        いちばん良い候補
      </h2>
      <p className="chosei-best-time">{formatDate(slot.startsAt as string)}</p>
      <p>
        ○ {best.data.yes}・△ {best.data.maybe}・× {best.data.no}
        {best.data.everyoneCan ? "（全員が参加できます）" : ""}
      </p>
      <button type="button" className="awai-button awai-button--primary" onClick={() => setConfirm(true)}>
        この日時に決める
      </button>
      {confirm ? <DecideDialog request={props.request} slot={slot} onClose={() => setConfirm(false)} /> : null}
    </section>
  );
}

export function DecideDialog(props: { request: Req; slot: ChoseiData["slots"][number]; onClose: () => void }) {
  const decide = useAction(decideChoseiSlot);
  const openApp = useOpenApp();
  return (
    <Dialog
      title="日時を決める"
      onClose={props.onClose}
      footer={
        <>
          <button type="button" className="awai-button awai-button--text" onClick={props.onClose}>
            やめる
          </button>
          <button
            type="button"
            className="awai-button awai-button--primary"
            disabled={decide.isPending}
            onClick={async () => {
              const decisionId = newId("decision");
              const decision = { decisionId, requestId: props.request.requestId, slotId: props.slot.slotId, yoteiEventId: yoteiEventIdFor(decisionId), decidedAt: nowIso(), actorKind: "human" };
              if (!(await decide.run(decision, "日時を決めました。予定アプリで保存してください。"))) return;
              props.onClose();
              const y = yoteiDraft(props.request, props.slot as unknown as Record<string, unknown>, decision);
              await openApp({ app: "yotei", objectType: "CalendarEvent", primaryKey: y.eventId, draft: y.draft });
            }}
          >
            決めて予定アプリで開く
          </button>
        </>
      }
    >
      <p>
        「{props.request.title}」を <strong>{formatDate(props.slot.startsAt as string)}</strong> に決めます。
      </p>
      <p className="awai-muted">決めたあとは回答を受け付けません。予定アプリが開くので、内容を確かめて保存してください。</p>
    </Dialog>
  );
}

function DecisionCard(props: { request: Req; decision: ChoseiData["decisions"][number]; slot?: ChoseiData["slots"][number]; cancelled: boolean }) {
  const openApp = useOpenApp();
  const del = useAction(deleteChoseiDecision);
  return (
    <section className="awai-card chosei-best" aria-labelledby="chosei-decided">
      <h2 className="kit-section-title" id="chosei-decided">
        決まった日時
      </h2>
      <p className="chosei-best-time">{props.slot ? formatDate(props.slot.startsAt as string) : "候補が見つかりません"}</p>
      <div className="kit-row">
        {props.slot ? (
          <button
            type="button"
            className="awai-button awai-button--tonal"
            onClick={() => {
              const y = yoteiDraft(props.request, props.slot as unknown as Record<string, unknown>, props.decision as unknown as Record<string, unknown>);
              void openApp({ app: "yotei", objectType: "CalendarEvent", primaryKey: y.eventId, draft: y.draft });
            }}
          >
            予定アプリで開く
          </button>
        ) : null}
        {props.cancelled ? (
          <button type="button" className="awai-button awai-button--text" onClick={() => void del.run({ objectToDeleteParameter: props.decision.decisionId }, "決定の記録を削除しました。")}>
            決定の記録を削除する
          </button>
        ) : null}
      </div>
    </section>
  );
}

function AnswerGrid(props: { request: Req; data: ChoseiData; open: boolean; labels: Map<string, string> }) {
  const { me } = useAwai();
  const id = props.request.requestId as string;
  const tally = useFunction<Tally[]>("slotTally", { requestId: id });
  const people = props.data.participants.filter((p) => p.requestId === id && p.status === "invited");
  const [who, setWho] = useState(me);
  const answer = useAction(answerAvailability);
  const change = useAction(changeAvailability);
  const withdraw = useAction(withdrawAvailability);
  const slotById = useMemo(() => new Map(props.data.slots.map((s) => [s.slotId as string, s])), [props.data.slots]);
  const answers = props.data.answers.filter((a) => a.requestId === id);
  const find = (slotId: string, handle: string) => answers.find((a) => a.slotId === slotId && a.participantHandle === handle);
  const rows = (tally.data ?? []).map((t) => ({ t, slot: slotById.get(t.slot.$primaryKey) })).filter((x) => x.slot);
  // Show the rows in time order; the tally order is the ranking.
  rows.sort((a, b) => String(a.slot!.startsAt).localeCompare(String(b.slot!.startsAt)));
  const columns = people.length ? people.map((p) => p.participantHandle as string) : [me];
  const whoLabel = props.labels.get(who) ?? who;

  async function pick(slotId: string, value: Answer) {
    const current = find(slotId, who);
    const done = `${whoLabel}の回答を「${ANSWER_LONG_JA[value]}」にしました。`;
    if (!current) await answer.run({ availabilityId: newId("ans"), requestId: id, slotId, participantHandle: who, answer: value, answeredAt: nowIso(), actorKind: "human" }, done);
    else if (current.answer !== value) await change.run({ objectToModifyParameter: current.availabilityId, answer: value, answeredAt: nowIso(), actorKind: "human" }, done);
  }

  return (
    <section className="awai-card" aria-labelledby="chosei-grid">
      <h2 className="kit-section-title" id="chosei-grid">
        回答の一覧
      </h2>
      {rows.length === 0 ? <p className="awai-muted">候補の日時がありません。</p> : null}
      {rows.length ? (
        <div className="kit-scroll-x">
          <table className="kit-table">
            <caption className="awai-sr-only">候補の日時ごとの回答（○ 参加できる、△ たぶん、× 参加できない）</caption>
            <thead>
              <tr>
                <th scope="col">候補</th>
                {columns.map((h) => (
                  <th scope="col" key={h}>
                    {props.labels.get(h) ?? h}
                  </th>
                ))}
                <th scope="col">合計</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ t, slot }) => (
                <tr key={slot!.slotId}>
                  <th scope="row">{formatDate(slot!.startsAt as string)}</th>
                  {columns.map((h) => {
                    const a = find(slot!.slotId as string, h)?.answer as Answer | undefined;
                    return (
                      <td key={h} aria-label={`${props.labels.get(h) ?? h}：${a ? ANSWER_LONG_JA[a] : "未回答"}`}>
                        {a ? ANSWER_JA[a] : "－"}
                      </td>
                    );
                  })}
                  <td>
                    ○{t.yes} △{t.maybe} ×{t.no}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {props.open && rows.length ? (
        <div className="awai-field chosei-fieldset">
          <Field label="回答する人" hint="ほかの人から聞いた回答も、代わりに入れられます。">
            {(fid) => (
              <select id={fid} value={who} onChange={(e) => setWho(e.target.value)}>
                {columns.map((h) => (
                  <option key={h} value={h}>
                    {props.labels.get(h) ?? h}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <ul className="kit-list">
            {rows.map(({ slot }) => {
              const current = find(slot!.slotId as string, who);
              const when = `${formatDate(slot!.startsAt as string)}〜${formatTime(new Date(Date.parse(slot!.startsAt as string) + (slot!.durationMinutes as number) * 60_000).toISOString())}`;
              return (
                <li key={slot!.slotId} className="kit-row">
                  <span className="kit-grow">{when}</span>
                  <span role="group" aria-label={`${when}の${whoLabel}の回答`} className="kit-row">
                    {(["yes", "maybe", "no"] as const).map((v) => (
                      <button key={v} type="button" className="kit-chip chosei-answer" aria-pressed={current?.answer === v} aria-label={ANSWER_LONG_JA[v]} onClick={() => void pick(slot!.slotId as string, v)}>
                        {ANSWER_JA[v]}
                      </button>
                    ))}
                  </span>
                  {current ? (
                    <button type="button" className="awai-button awai-button--text" onClick={() => void withdraw.run({ objectToDeleteParameter: current.availabilityId }, "回答を取り消しました。")}>
                      取り消す
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
