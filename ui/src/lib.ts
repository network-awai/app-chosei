import type { Osdk } from "@osdk/client";
import type { ChoseiDecision, ChoseiRequest } from "@chosei/osdk";

export type Status = "open" | "decided" | "cancelled";
export const STATUS_JA: Record<Status, string> = { open: "受付中", decided: "決定済み", cancelled: "取り消し済み" };
export const ANSWER_JA = { yes: "○", maybe: "△", no: "×" } as const;
export const ANSWER_LONG_JA = { yes: "参加できる", maybe: "たぶん参加できる", no: "参加できない" } as const;
export type Answer = keyof typeof ANSWER_JA;
export const RECURRENCE_JA = { none: "繰り返さない", weekly: "毎週", biweekly: "隔週", monthly: "毎月" } as const;
export const CHANNEL_JA = { "share-link": "共有リンク", "external-send": "外部に送る（メールなど）", "in-app": "アプリの通知" } as const;

/** Same rule as osdk/functions.mts effectiveStatus: a decision record makes a request decided. */
export function statusOf(r: Osdk.Instance<ChoseiRequest>, decisions: readonly Osdk.Instance<ChoseiDecision>[]): Status {
  if (r.status === "cancelled") return "cancelled";
  return decisions.some((d) => d.requestId === r.requestId) ? "decided" : "open";
}

export function durationText(min: number): string {
  if (min % 60 === 0) return `${min / 60} 時間`;
  return min > 60 ? `${Math.floor(min / 60)} 時間 ${min % 60} 分` : `${min} 分`;
}

/** Local datetime-input value for a date a given number of days ahead at a whole hour. */
export function daysAhead(days: number, hour: number, from = new Date()): Date {
  return new Date(from.getFullYear(), from.getMonth(), from.getDate() + days, hour);
}
