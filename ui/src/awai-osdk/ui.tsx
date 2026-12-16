// Shared screen parts on the Awai UI design tokens (vendor/awai-ui). Japanese everyday words,
// 48px touch targets, visible focus, labels on every control, and dialogs TalkBack announces.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { sha256Hex } from "./sha256.js";

export function AppBar(props: { title: string; onBack?: () => void; actions?: ReactNode }) {
  return (
    <header className="kit-appbar">
      {props.onBack ? (
        <button type="button" className="awai-button awai-button--text kit-icon-button" onClick={props.onBack} aria-label="戻る">
          ←
        </button>
      ) : null}
      <h1 className="awai-heading kit-appbar-title">{props.title}</h1>
      <div className="kit-appbar-actions">{props.actions}</div>
    </header>
  );
}

export interface NavItem<T extends string> {
  id: T;
  label: string;
  badge?: number;
}
export function BottomNav<T extends string>(props: { items: readonly NavItem<T>[]; current: T; onSelect: (id: T) => void; label: string }) {
  return (
    <nav className="awai-navigation" aria-label={props.label}>
      <ul>
        {props.items.map((it) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              aria-current={it.id === props.current ? "page" : undefined}
              onClick={(e) => {
                e.preventDefault();
                props.onSelect(it.id);
              }}
            >
              <span className="awai-nav-indicator" aria-hidden="true">
                <span className="awai-nav-mark" />
              </span>
              <span>
                {it.label}
                {it.badge ? <span className="kit-badge" aria-label={`未読 ${it.badge} 件`}>{it.badge}</span> : null}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Dialog(props: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const first = ref.current?.querySelector<HTMLElement>("input,select,textarea,button:not([data-dialog-close])");
    (first ?? ref.current)?.focus();
    // Give focus back to the opener only when closing left it nowhere; never take it from a
    // field or dialog the person has already moved to.
    return () => {
      const now = document.activeElement;
      if (!now || now === document.body) prev?.focus?.();
    };
  }, []);
  return (
    <div className="kit-scrim" onKeyDown={(e) => e.key === "Escape" && props.onClose()}>
      <div className="kit-dialog awai-card" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={ref} tabIndex={-1}>
        <div className="kit-dialog-head">
          <h2 className="awai-heading" id={titleId}>
            {props.title}
          </h2>
          <button type="button" data-dialog-close className="awai-button awai-button--text kit-icon-button" onClick={props.onClose} aria-label="閉じる">
            ×
          </button>
        </div>
        <div className="awai-stack kit-dialog-body">{props.children}</div>
        {props.footer ? <div className="kit-dialog-foot">{props.footer}</div> : null}
      </div>
    </div>
  );
}

export function Field(props: { label: string; children: (id: string) => ReactNode; hint?: string }) {
  const id = useId();
  return (
    <div className="awai-field">
      <label htmlFor={id}>{props.label}</label>
      {props.children(id)}
      {props.hint ? <span className="awai-caption awai-muted">{props.hint}</span> : null}
    </div>
  );
}

export function Empty(props: { title: string; children?: ReactNode }) {
  return (
    <div className="awai-card kit-empty">
      <p className="awai-heading">{props.title}</p>
      {props.children}
    </div>
  );
}

export function Chip(props: { children: ReactNode; pressed?: boolean; onClick?: () => void; label?: string }) {
  if (!props.onClick) return <span className="kit-chip">{props.children}</span>;
  return (
    <button type="button" className="kit-chip" aria-pressed={props.pressed} onClick={props.onClick} aria-label={props.label}>
      {props.children}
    </button>
  );
}

// --- KOTOBA-164 consent step ------------------------------------------------------------------

export type ConsentTier = "none" | "notice-record" | "explicit-per-operation" | "owner-only";
export interface ConsentGrant {
  consentRecordDigest: string;
  consentExpiresAt: string;
  ownerConfirmed: boolean;
}
const TIER_TEXT: Record<ConsentTier, string> = {
  none: "この端末の中だけの操作です。",
  "notice-record": "記録に残る共有です。あとから取り消せます。",
  "explicit-per-operation": "外部の人に届く操作です。この1回だけ、内容を確かめて同意してください。",
  "owner-only": "取り消せない送信です。あなた自身が内容を確かめて同意したときだけ行います。",
};
export const CONSENT_VALID_MINUTES = 15;

/** The consent record kept for one operation: only its digest is stored with the object. */
export async function makeConsentGrant(subject: { action: string; audience: string; tier: ConsentTier; target: string }, ownerConfirmed: boolean, now = new Date()): Promise<ConsentGrant> {
  const consentExpiresAt = new Date(now.getTime() + CONSENT_VALID_MINUTES * 60_000).toISOString();
  const record = { schema: "kotoba-164.consent-record.v1", ...subject, ownerConfirmed, confirmedAt: now.toISOString(), consentExpiresAt };
  return { consentRecordDigest: sha256Hex(JSON.stringify(record)), consentExpiresAt, ownerConfirmed };
}

/**
 * The consent step shown before any sharing, invitation or sending. It names who receives what,
 * whether it can be undone, and the tier from the app's KOTOBA-164 rule (osdk/consent.mts).
 * Nothing is transmitted by this app: it records the consented operation for the Awai sender.
 */
export function ConsentDialog(props: {
  title: string;
  tier: ConsentTier;
  recipient: string;
  what: string;
  subject: { action: string; audience: string; target: string };
  onCancel: () => void;
  onConsent: (grant: ConsentGrant) => void | Promise<void>;
}) {
  const [checked, setChecked] = useState(false);
  const [irreversibleOk, setIrreversibleOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const needsCheck = props.tier === "explicit-per-operation" || props.tier === "owner-only";
  const ready = (!needsCheck || checked) && (props.tier !== "owner-only" || irreversibleOk);
  return (
    <Dialog
      title={props.title}
      onClose={props.onCancel}
      footer={
        <>
          <button type="button" className="awai-button awai-button--text" onClick={props.onCancel}>
            やめる
          </button>
          <button
            type="button"
            className="awai-button awai-button--primary"
            disabled={!ready || busy}
            aria-busy={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await props.onConsent(await makeConsentGrant({ ...props.subject, tier: props.tier }, props.tier === "owner-only" && irreversibleOk));
              } finally {
                setBusy(false);
              }
            }}
          >
            同意して進める
          </button>
        </>
      }
    >
      <dl className="kit-consent">
        <dt>相手</dt>
        <dd>{props.recipient}</dd>
        <dt>渡すもの</dt>
        <dd>{props.what}</dd>
        <dt>確認の段階</dt>
        <dd>{TIER_TEXT[props.tier]}</dd>
      </dl>
      <p className="awai-caption awai-muted">同意は {CONSENT_VALID_MINUTES} 分間だけ有効です。このアプリ自身はインターネットに送信しません。</p>
      {needsCheck ? <ConsentCheck label="内容を確かめ、この1回に同意します" checked={checked} onChange={setChecked} /> : null}
      {props.tier === "owner-only" ? <ConsentCheck label="送ったあとは取り消せないことを理解しました" checked={irreversibleOk} onChange={setIrreversibleOk} /> : null}
    </Dialog>
  );
}

// --- dates --------------------------------------------------------------------------------------

const pad = (n: number) => String(n).padStart(2, "0");
/** `YYYY-MM-DDTHH:mm` for <input type="datetime-local"> in the device time zone. */
/**
 * A consent checkbox. Android WebView does not name a checkbox from a wrapping label (TalkBack
 * reads an unnamed control), so it gets an explicit label and the same text as its accessible name.
 */
function ConsentCheck(props: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="kit-row">
      <input id={id} type="checkbox" aria-label={props.label} checked={props.checked} onChange={(e) => props.onChange(e.target.checked)} />
      <label htmlFor={id}>{props.label}</label>
    </div>
  );
}

export function toLocalInput(iso: string | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
export function fromLocalInput(v: string): string | null {
  if (!v) return null;
  const t = new Date(v).getTime();
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}
const WEEK = ["日", "月", "火", "水", "木", "金", "土"];
export function formatDate(iso: string, withTime = true): string {
  const d = new Date(iso);
  const date = `${d.getMonth() + 1}月${d.getDate()}日(${WEEK[d.getDay()]})`;
  return withTime ? `${date} ${pad(d.getHours())}:${pad(d.getMinutes())}` : date;
}
export function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
export { WEEK as WEEKDAYS_JA };
