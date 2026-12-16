// Main flows of this app for the Awai OS VM walkthrough (test/vm/walkthrough.mts).
export type Step = { name: string; shot?: string; timeoutMs?: number; pick?: "first" | "last"; front?: string } & (
  | { tap: string | RegExp }
  | { see: string | RegExp }
  | { text: string }
  | { key: number }
  | { swipe: "up" | "down" }
  | { intent: { objectType: string; primaryKey: string; draft?: Record<string, string | number | boolean> } }
  | { wait: number }
);

export const APP = { wamei: "chosei", packageId: "network.awai.chosei", ready: "日程調整の一覧" } as const;

export const STEPS: Step[] = [
  { name: "request list, empty", see: "日程調整はまだありません", shot: "list-empty" },
  { name: "synthetic sample data", tap: "例の日程調整を入れて試す" },
  { name: "request list", see: /^月例の打ち合わせ/, timeoutMs: 30000, shot: "list" },
  { name: "waiting for my answer (requestsAwaitingAnswer)", tap: /^回答待ち/, pick: "last", shot: "awaiting" },
  { name: "open the request", tap: /^月例の打ち合わせ/ },
  { name: "best slot (bestSlot)", see: "いちばん良い候補", shot: "detail-best" },
  { name: "availability grid (slotTally)", swipe: "up", shot: "grid" },
  { name: "answer ○ (参加できる) for me", tap: "○" },
  { name: "answered", wait: 1500, shot: "answered" },
  { name: "who has not answered (nonAnswerers)", swipe: "up", shot: "non-answerers" },
  { name: "reminder consent step", tap: "催促する", shot: "reminder-consent" },
  { name: "record the in-app reminder", tap: "同意して進める" },
  { name: "participants and sharing", swipe: "up", shot: "participants-share" },
  { name: "share-link destination", tap: "共有する相手" },
  { name: "type a synthetic group", text: "book club" },
  { name: "share consent step (explicit-per-operation)", tap: "共有する", shot: "share-consent" },
  { name: "consent", tap: "内容を確かめ、この1回に同意します" },
  { name: "record the share", tap: "同意して進める", wait: 1500, shot: "shared" },
  { name: "back to the top", swipe: "down" },
  { name: "back to the top again", swipe: "down" },
  { name: "decide the best slot", tap: "この日時に決める", shot: "decide" },
  { name: "decide and open 予定", tap: "決めて予定アプリで開く" },
  { name: "予定 shows the decided event as a draft to confirm", see: /予定を追加$/, timeoutMs: 30000, shot: "yotei-draft", front: "network.awai.yotei" },
  { name: "save it in 予定", tap: "保存", wait: 2000, shot: "yotei-saved", front: "network.awai.yotei" },
];
