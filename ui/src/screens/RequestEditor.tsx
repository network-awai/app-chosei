import { useState } from "react";
import { addCandidateSlot, addChoseiParticipant, createChoseiRequest, updateChoseiRequest } from "@chosei/osdk";
import { newId, nowIso, useAction, useAwai } from "../awai-osdk/osdk.js";
import { Dialog, Field, formatDate, fromLocalInput, toLocalInput } from "../awai-osdk/ui.js";
import { daysAhead, durationText, RECURRENCE_JA } from "../lib.js";
import { MY_PERSON_ID } from "../runtime.js";
import type { ChoseiData } from "../App.js";

export type EditorTarget = { kind: "new" } | { kind: "edit"; requestId: string };
const DURATIONS = [15, 30, 45, 60, 90, 120, 180, 240];

export function RequestEditor(props: { target: EditorTarget; data: ChoseiData; onClose: () => void; onSaved: (requestId?: string) => void }) {
  const { me, notify } = useAwai();
  const existing = props.target.kind === "edit" ? props.data.requests.find((r) => r.requestId === (props.target as { requestId: string }).requestId) : undefined;
  const [title, setTitle] = useState((existing?.title as string | undefined) ?? "");
  const [duration, setDuration] = useState((existing?.durationMinutes as number | undefined) ?? 60);
  const [deadline, setDeadline] = useState(() => toLocalInput(daysAhead(3, 18).toISOString()));
  const [recurrence, setRecurrence] = useState<keyof typeof RECURRENCE_JA>("none");
  const [count, setCount] = useState(4);
  const [slotInput, setSlotInput] = useState(() => toLocalInput(daysAhead(7, 10).toISOString()));
  const [slots, setSlots] = useState<string[]>([]);
  const create = useAction(createChoseiRequest);
  const update = useAction(updateChoseiRequest);
  const addSlot = useAction(addCandidateSlot);
  const addMe = useAction(addChoseiParticipant);
  const busy = create.isPending || update.isPending || addSlot.isPending;

  function pushSlot() {
    const iso = fromLocalInput(slotInput);
    if (!iso) return notify("候補の日時を入れてください。");
    if (slots.includes(iso)) return notify("同じ日時の候補がすでにあります。");
    setSlots([...slots, iso].sort());
    // Next suggestion: the same time one day later.
    setSlotInput(toLocalInput(new Date(Date.parse(iso) + 86_400_000).toISOString()));
  }

  async function save() {
    if (existing) {
      const changes: Record<string, unknown> = {};
      if (title !== existing.title) changes.title = title;
      if (duration !== existing.durationMinutes) changes.durationMinutes = duration;
      const ok = await update.run({ objectToModifyParameter: existing.requestId, ...changes, actorKind: "human", updatedAt: nowIso() }, "日程調整を直しました。");
      if (ok) props.onSaved(existing.requestId as string);
      return;
    }
    const deadlineIso = fromLocalInput(deadline);
    if (!deadlineIso) return notify("回答の締め切りを入れてください。");
    if (!slots.length) return notify("候補の日時を 1 つ以上入れてください。");
    const requestId = newId("chosei");
    const createdAt = nowIso();
    const ok = await create.run({
      requestId,
      title,
      organizerHandle: me,
      durationMinutes: duration,
      status: "open",
      answerDeadlineAt: deadlineIso,
      createdAt,
      actorKind: "human",
      ...(recurrence === "none" ? { recurrence } : { recurrence, recurrenceCount: count }),
    });
    if (!ok) return;
    // The organizer answers too, so they are the first participant.
    await addMe.run({ participantId: newId("part"), requestId, participantHandle: me, personId: MY_PERSON_ID, invitedAt: createdAt, actorKind: "human" });
    for (const startsAt of slots) await addSlot.run({ slotId: newId("slot"), requestId, startsAt, durationMinutes: duration, status: "active", actorKind: "human" });
    notify("日程調整を作りました。");
    props.onSaved(requestId);
  }

  return (
    <Dialog
      title={existing ? "日程調整を直す" : "日程調整を作る"}
      onClose={props.onClose}
      footer={
        <>
          <button type="button" className="awai-button awai-button--text" onClick={props.onClose}>
            やめる
          </button>
          <button type="button" className="awai-button awai-button--primary" disabled={busy} onClick={() => void save()}>
            保存する
          </button>
        </>
      }
    >
      <Field label="名前">{(id) => <input id={id} value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} placeholder="例：月例の打ち合わせ" />}</Field>
      <Field label="長さ">
        {(id) => (
          <select id={id} value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            {[...new Set([...DURATIONS, duration])].sort((a, b) => a - b).map((d) => (
              <option key={d} value={d}>
                {durationText(d)}
              </option>
            ))}
          </select>
        )}
      </Field>
      {existing ? null : (
        <>
          <Field label="回答の締め切り">{(id) => <input id={id} type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} />}</Field>
          <Field label="繰り返し" hint="決まった日時から、予定アプリで繰り返します。">
            {(id) => (
              <select id={id} value={recurrence} onChange={(e) => setRecurrence(e.target.value as keyof typeof RECURRENCE_JA)}>
                {Object.entries(RECURRENCE_JA).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            )}
          </Field>
          {recurrence !== "none" ? (
            <Field label="回数（2〜52回）">{(id) => <input id={id} type="number" min={2} max={52} value={count} onChange={(e) => setCount(Number(e.target.value))} />}</Field>
          ) : null}
          <fieldset className="awai-field chosei-fieldset">
            <legend>候補の日時</legend>
            <div className="kit-row">
              <Field label="日時">{(id) => <input id={id} type="datetime-local" value={slotInput} onChange={(e) => setSlotInput(e.target.value)} />}</Field>
              <button type="button" className="awai-button awai-button--tonal" onClick={pushSlot}>
                候補に足す
              </button>
            </div>
            <ul className="kit-list" aria-label="足した候補">
              {slots.map((s) => (
                <li key={s} className="kit-row">
                  <span className="kit-grow">{formatDate(s)}</span>
                  <button type="button" className="awai-button awai-button--text" aria-label={`${formatDate(s)}を候補から外す`} onClick={() => setSlots(slots.filter((x) => x !== s))}>
                    外す
                  </button>
                </li>
              ))}
            </ul>
          </fieldset>
        </>
      )}
    </Dialog>
  );
}
