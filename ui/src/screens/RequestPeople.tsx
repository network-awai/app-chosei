import { useMemo, useState } from "react";
import type { Osdk } from "@osdk/client";
import {
  addCandidateSlot,
  addChoseiParticipant,
  deleteAnswerReminder,
  deleteCandidateSlot,
  deleteChoseiInvitation,
  deleteChoseiParticipant,
  removeCandidateSlot,
  removeChoseiParticipant,
  revokeChoseiInvitation,
  sendAnswerReminder,
  sendChoseiInvitation,
  type ChoseiRequest,
} from "@chosei/osdk";
import { evaluateInvitation } from "../../../osdk/consent.mts";
import { newId, nowIso, useAction, useAwai, useFunction, useOpenApp } from "../awai-osdk/osdk.js";
import { openFailureText } from "../awai-osdk/host.js";
import { ConsentDialog, Field, formatDate, fromLocalInput, toLocalInput, type ConsentGrant } from "../awai-osdk/ui.js";
import { inviteTier, reminderTier, type InviteChannel, type ReminderChannel } from "../consent-tier.js";
import { CHANNEL_JA } from "../lib.js";
import type { ChoseiData } from "../App.js";

type Req = Osdk.Instance<ChoseiRequest>;

/** How each participant is shown: the organizer is わたし, others are numbered in the order they joined. */
export function useParticipantLabels(data: ChoseiData, requestId: string) {
  const { me } = useAwai();
  return useMemo(() => {
    const m = new Map<string, string>([[me, "わたし"]]);
    let n = 0;
    const list = data.participants.filter((p) => p.requestId === requestId).sort((a, b) => String(a.invitedAt).localeCompare(String(b.invitedAt)));
    for (const p of list) if (p.participantHandle !== me) m.set(p.participantHandle as string, `参加者 ${++n}`);
    return m;
  }, [data.participants, requestId, me]);
}

export function SlotsSection(props: { request: Req; data: ChoseiData; open: boolean }) {
  const id = props.request.requestId as string;
  const slots = props.data.slots.filter((s) => s.requestId === id).sort((a, b) => String(a.startsAt).localeCompare(String(b.startsAt)));
  const [value, setValue] = useState(() => toLocalInput(new Date(Date.now() + 8 * 86_400_000).toISOString()));
  const add = useAction(addCandidateSlot);
  const remove = useAction(removeCandidateSlot);
  const del = useAction(deleteCandidateSlot);
  return (
    <section className="awai-card" aria-labelledby="chosei-slots">
      <h2 className="kit-section-title" id="chosei-slots">
        候補の日時
      </h2>
      <ul className="kit-list">
        {slots.map((s) => (
          <li key={s.slotId} className="kit-row">
            <span className={`kit-grow${s.status === "removed" ? " awai-muted" : ""}`}>
              {formatDate(s.startsAt as string)}
              {s.status === "removed" ? "（外しました）" : ""}
            </span>
            {s.status === "active" && props.open ? (
              <button type="button" className="awai-button awai-button--text" aria-label={`${formatDate(s.startsAt as string)}を候補から外す`} onClick={() => void remove.run({ objectToModifyParameter: s.slotId, status: "removed", actorKind: "human" }, "候補から外しました。")}>
                外す
              </button>
            ) : null}
            {s.status === "removed" ? (
              <button type="button" className="awai-button awai-button--text" aria-label={`${formatDate(s.startsAt as string)}の候補を削除する`} onClick={() => void del.run({ objectToDeleteParameter: s.slotId }, "候補を削除しました。")}>
                削除する
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      {props.open ? (
        <div className="kit-row">
          <Field label="候補を足す">{(fid) => <input id={fid} type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} />}</Field>
          <button
            type="button"
            className="awai-button awai-button--tonal"
            onClick={() => {
              const iso = fromLocalInput(value);
              if (iso) void add.run({ slotId: newId("slot"), requestId: id, startsAt: iso, durationMinutes: props.request.durationMinutes, status: "active", actorKind: "human" }, "候補を足しました。");
            }}
          >
            足す
          </button>
        </div>
      ) : null}
    </section>
  );
}

export function RemindersSection(props: { request: Req; data: ChoseiData; open: boolean; labels: Map<string, string> }) {
  const id = props.request.requestId as string;
  const pending = useFunction<Array<{ participant: { $primaryKey: string }; missing: number }>>("nonAnswerers", { requestId: id });
  const [channel, setChannel] = useState<ReminderChannel>("in-app");
  const [asking, setAsking] = useState(false);
  const send = useAction(sendAnswerReminder);
  const del = useAction(deleteAnswerReminder);
  const byPk = new Map(props.data.participants.map((p) => [p.participantId as string, p]));
  const rows = (pending.data ?? []).map((x) => ({ p: byPk.get(x.participant.$primaryKey), missing: x.missing })).filter((x) => x.p);
  const history = props.data.reminders.filter((r) => r.requestId === id).sort((a, b) => String(b.sentAt).localeCompare(String(a.sentAt)));
  const tier = reminderTier(channel);

  async function remind(grant: ConsentGrant) {
    setAsking(false);
    await send.run(
      {
        reminderId: newId("remind"),
        requestId: id,
        channel,
        recipientCount: rows.length,
        ownerConfirmed: grant.ownerConfirmed,
        sentAt: nowIso(),
        actorKind: "human",
        ...(tier === "notice-record" ? {} : { consentRecordDigest: grant.consentRecordDigest, consentExpiresAt: grant.consentExpiresAt }),
      },
      `まだ回答していない ${rows.length} 人への催促を記録しました。`,
    );
  }

  return (
    <section className="awai-card" aria-labelledby="chosei-pending">
      <h2 className="kit-section-title" id="chosei-pending">
        まだ回答していない人
      </h2>
      {rows.length === 0 ? <p className="awai-muted">全員が回答しています。</p> : null}
      <ul className="kit-list">
        {rows.map(({ p, missing }) => (
          <li key={p!.participantId} className="kit-row">
            <span className="kit-grow">{props.labels.get(p!.participantHandle as string)}</span>
            <span className="awai-caption awai-muted">残り {missing} 件</span>
          </li>
        ))}
      </ul>
      {props.open && rows.length ? (
        <div className="kit-row">
          <Field label="催促の送り方">
            {(fid) => (
              <select id={fid} value={channel} onChange={(e) => setChannel(e.target.value as ReminderChannel)}>
                <option value="in-app">{CHANNEL_JA["in-app"]}</option>
                <option value="external-send">{CHANNEL_JA["external-send"]}</option>
              </select>
            )}
          </Field>
          <button type="button" className="awai-button awai-button--tonal" onClick={() => setAsking(true)}>
            催促する
          </button>
        </div>
      ) : null}
      {history.length ? (
        <>
          <h3 className="awai-caption">催促の記録</h3>
          <ul className="kit-list">
            {history.map((r) => (
              <li key={r.reminderId} className="kit-row">
                <span className="kit-grow">
                  {formatDate(r.sentAt as string)}・{CHANNEL_JA[r.channel as ReminderChannel]}・{r.recipientCount} 人
                </span>
                <button type="button" className="awai-button awai-button--text" aria-label={`${formatDate(r.sentAt as string)}の催促の記録を削除する`} onClick={() => void del.run({ objectToDeleteParameter: r.reminderId }, "催促の記録を削除しました。")}>
                  削除
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {asking ? (
        <ConsentDialog
          title="回答の催促"
          tier={tier}
          recipient={`まだ回答していない ${rows.length} 人`}
          what={`「${props.request.title}」の回答のお願い（日程調整の名前と締め切りだけ）`}
          subject={{ action: "send-answer-reminder", audience: channel, target: id }}
          onCancel={() => setAsking(false)}
          onConsent={remind}
        />
      ) : null}
    </section>
  );
}

export function ParticipantsSection(props: { request: Req; data: ChoseiData; open: boolean; labels: Map<string, string> }) {
  const { me, host, notify } = useAwai();
  const id = props.request.requestId as string;
  const openApp = useOpenApp();
  const add = useAction(addChoseiParticipant);
  const remove = useAction(removeChoseiParticipant);
  const del = useAction(deleteChoseiParticipant);
  const list = props.data.participants.filter((p) => p.requestId === id).sort((a, b) => String(a.invitedAt).localeCompare(String(b.invitedAt)));

  async function pick() {
    const r = await host.pickPerson();
    if ("error" in r) {
      if (r.error !== "cancelled") notify(openFailureText("renrakusaki", r.error));
      return;
    }
    // Chosei keeps the renrakusaki Person id and an opaque handle; the name stays in renrakusaki.
    await add.run({ participantId: newId("part"), requestId: id, participantHandle: newId("p"), personId: r.personId, invitedAt: nowIso(), actorKind: "human" }, `${r.label || "選んだ人"}を参加者に入れました。`);
  }

  return (
    <section className="awai-card" aria-labelledby="chosei-people">
      <h2 className="kit-section-title" id="chosei-people">
        参加者
      </h2>
      <ul className="kit-list">
        {list.map((p) => {
          const label = props.labels.get(p.participantHandle as string) ?? "参加者";
          return (
            <li key={p.participantId} className="kit-row">
              <span className={`kit-grow${p.status === "removed" ? " awai-muted" : ""}`}>
                {label}
                {p.status === "removed" ? "（外しました）" : ""}
              </span>
              {p.participantHandle !== me ? (
                <button type="button" className="awai-button awai-button--text" aria-label={`${label}を連絡先アプリで見る`} onClick={() => void openApp({ app: "renrakusaki", objectType: "Person", primaryKey: p.personId as string })}>
                  連絡先で見る
                </button>
              ) : null}
              {p.status === "invited" && p.participantHandle !== me && props.request.status !== "cancelled" ? (
                <button type="button" className="awai-button awai-button--text" aria-label={`${label}を参加者から外す`} onClick={() => void remove.run({ objectToModifyParameter: p.participantId, status: "removed", actorKind: "human" }, `${label}を参加者から外しました。`)}>
                  外す
                </button>
              ) : null}
              {p.status === "removed" ? (
                <button type="button" className="awai-button awai-button--text" aria-label={`${label}を削除する`} onClick={() => void del.run({ objectToDeleteParameter: p.participantId }, "参加者を削除しました。")}>
                  削除
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
      {props.open ? (
        <button type="button" className="awai-button awai-button--tonal" onClick={() => void pick()}>
          連絡先から参加者を選ぶ
        </button>
      ) : null}
    </section>
  );
}

export function SharingSection(props: { request: Req; data: ChoseiData; open: boolean }) {
  const { notify } = useAwai();
  const id = props.request.requestId as string;
  const [channel, setChannel] = useState<InviteChannel>("share-link");
  const [destination, setDestination] = useState("");
  const [asking, setAsking] = useState(false);
  const send = useAction(sendChoseiInvitation);
  const revoke = useAction(revokeChoseiInvitation);
  const del = useAction(deleteChoseiInvitation);
  const list = props.data.invitations.filter((i) => i.requestId === id).sort((a, b) => String(b.sentAt).localeCompare(String(a.sentAt)));
  const tier = inviteTier(channel);

  async function share(grant: ConsentGrant) {
    setAsking(false);
    // KOTOBA-164 (osdk/consent.mts): only the digest of the destination is kept; fail closed otherwise.
    const r = evaluateInvitation(
      { invitationId: newId("invite"), requestId: id, channel, destination, actorKind: "human", humanConfirmed: grant.ownerConfirmed, consentRecordDigest: grant.consentRecordDigest, consentCoversOperation: true, consentExpiresAt: grant.consentExpiresAt },
      new Date(),
    );
    if (r.decision !== "execute") return notify("同意の内容が足りないため、共有しませんでした。");
    if (await send.run(r.record, channel === "share-link" ? "共有リンクの記録を作りました。Awai の共有機能が届けます。" : "送信の記録を作りました。Awai の送信機能が届けます。")) setDestination("");
  }

  return (
    <section className="awai-card" aria-labelledby="chosei-share">
      <h2 className="kit-section-title" id="chosei-share">
        共有
      </h2>
      <p className="awai-muted">このアプリは直接どこにも送りません。共有するときは、あなたの同意を記録してから Awai の共有機能に任せます。</p>
      <ul className="kit-list">
        {list.map((i) => (
          <li key={i.invitationId} className="kit-row">
            <span className="kit-grow">
              {CHANNEL_JA[i.channel as InviteChannel]}・{formatDate(i.sentAt as string)}
              {i.state === "revoked" ? "（止めました）" : ""}
            </span>
            {i.channel === "share-link" && i.state === "active" ? (
              <button type="button" className="awai-button awai-button--text" onClick={() => void revoke.run({ objectToModifyParameter: i.invitationId, state: "revoked", revokedAt: nowIso() }, "共有リンクを止めました。")}>
                リンクを止める
              </button>
            ) : null}
            {i.state === "revoked" || props.request.status === "cancelled" ? (
              <button type="button" className="awai-button awai-button--text" aria-label={`${formatDate(i.sentAt as string)}の共有の記録を削除する`} onClick={() => void del.run({ objectToDeleteParameter: i.invitationId }, "共有の記録を削除しました。")}>
                削除
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      {props.open ? (
        <>
          <Field label="共有のしかた">
            {(fid) => (
              <select id={fid} value={channel} onChange={(e) => setChannel(e.target.value as InviteChannel)}>
                <option value="share-link">{CHANNEL_JA["share-link"]}（あとで止められます）</option>
                <option value="external-send">{CHANNEL_JA["external-send"]}（取り消せません）</option>
              </select>
            )}
          </Field>
          <Field label="共有する相手" hint="グループ名や宛先。記録には残さず、照合用の値だけを残します。">
            {(fid) => <input id={fid} value={destination} maxLength={200} onChange={(e) => setDestination(e.target.value)} />}
          </Field>
          <button type="button" className="awai-button awai-button--tonal" disabled={!destination.trim()} onClick={() => setAsking(true)}>
            共有する
          </button>
        </>
      ) : null}
      {asking ? (
        <ConsentDialog
          title={channel === "share-link" ? "共有リンクを作る" : "外部に送る"}
          tier={tier}
          recipient={destination}
          what={`「${props.request.title}」の候補日時と回答の入口（あなたの連絡先や他の人の名前は含みません）`}
          subject={{ action: "send-chosei-invitation", audience: channel, target: id }}
          onCancel={() => setAsking(false)}
          onConsent={share}
        />
      ) : null}
    </section>
  );
}
