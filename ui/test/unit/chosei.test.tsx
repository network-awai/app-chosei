import { describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { memoryStorage, renderChosei } from "./helpers.js";
import { createChoseiEngine } from "../../src/runtime.js";
import { createTestHost } from "../../src/awai-osdk/host.js";
import { sha256Hex } from "../../src/awai-osdk/sha256.js";

const toast = () => document.querySelector(".kit-toast")?.textContent ?? "";

async function withSample(opts: Parameters<typeof renderChosei>[0] = {}) {
  const r = renderChosei(opts);
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "例の日程調整を入れて試す" }));
  await waitFor(() => expect(r.engine.view.list("Availability").length === 7 ? "done" : toast()).toBe("done"));
  return { ...r, user };
}
async function openSample(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole("button", { name: /月例の打ち合わせ/ }));
  return screen.findByRole("heading", { name: "回答の一覧" });
}

describe("Chosei on the on-device OSDK runtime", () => {
  it("lists requests and the ones waiting for my answer (requestsAwaitingAnswer)", async () => {
    const r = await withSample();
    expect(await screen.findByRole("button", { name: /歓迎会/ })).toBeInTheDocument();
    await r.user.click(screen.getByRole("link", { name: /回答待ち/ }));
    const list = await screen.findByRole("list", { name: "回答待ち" });
    await waitFor(() => expect(within(list).getAllByRole("button")).toHaveLength(1));
    expect(within(list).getByRole("button")).toHaveTextContent("月例の打ち合わせ");
  });

  it("creates a request with candidate slots and answers it in the grid (slotTally, bestSlot)", async () => {
    const r = renderChosei();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "＋ 日程調整を作る" }));
    const dlg = await screen.findByRole("dialog", { name: "日程調整を作る" });
    await user.type(within(dlg).getByLabelText("名前"), "読書会");
    await user.click(within(dlg).getByRole("button", { name: "候補に足す" }));
    await user.click(within(dlg).getByRole("button", { name: "候補に足す" }));
    expect(within(within(dlg).getByRole("list", { name: "足した候補" })).getAllByRole("listitem")).toHaveLength(2);
    await user.click(within(dlg).getByRole("button", { name: "保存する" }));
    await screen.findByRole("heading", { name: "回答の一覧" });
    expect(r.engine.view.list("CandidateSlot")).toHaveLength(2);
    expect(r.engine.view.list("ChoseiParticipant")).toEqual([expect.objectContaining({ participantHandle: "watashi", personId: "person-watashi", status: "invited" })]);
    const groups = await screen.findAllByRole("group", { name: /わたしの回答/ });
    await user.click(within(groups[1]!).getByRole("button", { name: "参加できる" }));
    await waitFor(() => expect(within(groups[1]!).getByRole("button", { name: "参加できる" })).toHaveAttribute("aria-pressed", "true"));
    await user.click(within(groups[1]!).getByRole("button", { name: "参加できない" }));
    await waitFor(() => expect(r.engine.view.list("Availability")[0]).toMatchObject({ answer: "no" }));
    await user.click(within(groups[0]!).getByRole("button", { name: "たぶん参加できる" }));
    // bestSlot: the "maybe" slot beats the "no" slot.
    const best = await screen.findByRole("heading", { name: "いちばん良い候補" });
    await waitFor(() => expect(best.parentElement).toHaveTextContent("○ 0・△ 1・× 0"));
  });

  it("decides the best slot and opens Yotei with the event draft (decide-chosei-slot)", async () => {
    const r = await withSample();
    await openSample(r.user);
    const best = (await screen.findByRole("heading", { name: "いちばん良い候補" })).parentElement!;
    await waitFor(() => expect(best).toHaveTextContent("○ 2・△ 0・× 0"));
    await r.user.click(within(best).getByRole("button", { name: "この日時に決める" }));
    await r.user.click(within(await screen.findByRole("dialog", { name: "日時を決める" })).getByRole("button", { name: "決めて予定アプリで開く" }));
    await waitFor(() => expect(r.host.opened).toHaveLength(1));
    const decision = r.engine.view.list("ChoseiDecision")[0]!;
    expect(decision).toMatchObject({ requestId: "chosei-sample-teirei", slotId: "slot-sample-a", yoteiEventId: `chosei-${decision.decisionId}` });
    expect(r.host.opened[0]).toMatchObject({ app: "yotei", objectType: "CalendarEvent", primaryKey: decision.yoteiEventId, draft: { title: "月例の打ち合わせ", durationMinutes: 60, frequency: "monthly", interval: 1, count: 6 } });
    expect(r.host.opened[0]!.draft!.scheduledAt).toBe(r.engine.view.get("CandidateSlot", "slot-sample-a")!.startsAt);
    expect(await screen.findByRole("heading", { name: "決まった日時" })).toBeInTheDocument();
    await r.user.click(screen.getByRole("button", { name: "予定アプリで開く" }));
    await waitFor(() => expect(r.host.opened).toHaveLength(2));
  });

  it("shows who has not answered and records an in-app reminder, then an external one with consent (nonAnswerers)", async () => {
    const r = await withSample();
    await openSample(r.user);
    const sec = (await screen.findByRole("heading", { name: "まだ回答していない人" })).parentElement!;
    await waitFor(() => expect(within(sec).getAllByText(/残り \d 件/)).toHaveLength(2));
    expect(sec).toHaveTextContent("わたし");
    expect(sec).toHaveTextContent("参加者 2");
    await r.user.click(within(sec).getByRole("button", { name: "催促する" }));
    const consent = await screen.findByRole("dialog", { name: "回答の催促" });
    expect(consent).toHaveTextContent("記録に残る共有です");
    await r.user.click(within(consent).getByRole("button", { name: "同意して進める" }));
    await waitFor(() => expect(r.engine.view.list("ChoseiReminder")).toEqual([expect.objectContaining({ channel: "in-app", recipientCount: 2, consentScope: "notice-record" })]));
    // A second reminder within a day is refused by the rule.
    await r.user.selectOptions(within(sec).getByLabelText("催促の送り方"), "external-send");
    await r.user.click(within(sec).getByRole("button", { name: "催促する" }));
    const ext = await screen.findByRole("dialog", { name: "回答の催促" });
    const go = within(ext).getByRole("button", { name: "同意して進める" });
    expect(go).toBeDisabled();
    await r.user.click(within(ext).getByLabelText("内容を確かめ、この1回に同意します"));
    await r.user.click(within(ext).getByLabelText("送ったあとは取り消せないことを理解しました"));
    await r.user.click(go);
    await waitFor(() => expect(toast()).toBe("催促は 1 日に 1 回までです。"));
    await r.user.click(within(sec).getByRole("button", { name: /催促の記録を削除する/ }));
    await waitFor(() => expect(r.engine.view.list("ChoseiReminder")).toHaveLength(0));
  });

  it("adds a participant from renrakusaki and opens them there; removes and deletes", async () => {
    const r = await withSample();
    await openSample(r.user);
    const sec = (await screen.findByRole("heading", { name: "参加者" })).parentElement!;
    await r.user.click(within(sec).getByRole("button", { name: "連絡先から参加者を選ぶ" }));
    await waitFor(() => expect(r.engine.view.list("ChoseiParticipant").some((p) => p.personId === "person-test-hinata")).toBe(true));
    await waitFor(() => expect(toast()).toBe("日向さんを参加者に入れました。"));
    await r.user.click(await within(sec).findByRole("button", { name: "参加者 3を連絡先アプリで見る" }));
    expect(r.host.opened.at(-1)).toEqual({ app: "renrakusaki", objectType: "Person", primaryKey: "person-test-hinata" });
    await r.user.click(within(sec).getByRole("button", { name: "参加者 3を参加者から外す" }));
    await r.user.click(await within(sec).findByRole("button", { name: "参加者 3を削除する" }));
    await waitFor(() => expect(r.engine.view.list("ChoseiParticipant").some((p) => p.personId === "person-test-hinata")).toBe(false));
  });

  it("shares with explicit consent: keeps only digests, and the link can be stopped (send/revoke/delete invitation)", async () => {
    const r = await withSample();
    await openSample(r.user);
    const sec = (await screen.findByRole("heading", { name: "共有" })).parentElement!;
    await r.user.type(within(sec).getByLabelText("共有する相手"), "読書サークル");
    await r.user.click(within(sec).getByRole("button", { name: "共有する" }));
    const consent = await screen.findByRole("dialog", { name: "共有リンクを作る" });
    expect(consent).toHaveTextContent("外部の人に届く操作です");
    await r.user.click(within(consent).getByLabelText("内容を確かめ、この1回に同意します"));
    await r.user.click(within(consent).getByRole("button", { name: "同意して進める" }));
    await waitFor(() => expect(r.engine.view.list("ChoseiInvitation")).toHaveLength(1));
    const inv = r.engine.view.list("ChoseiInvitation")[0]!;
    expect(inv).toMatchObject({ channel: "share-link", consentScope: "explicit-per-operation", state: "active", destinationDigest: sha256Hex("読書サークル") });
    expect(String(inv.consentRecordDigest)).toMatch(/^[0-9a-f]{64}$/);
    expect(r.storage.map.get("network.awai.chosei:ontology-journal")).not.toContain("読書サークル");
    await r.user.click(await within(sec).findByRole("button", { name: "リンクを止める" }));
    await r.user.click(await within(sec).findByRole("button", { name: /共有の記録を削除する/ }));
    await waitFor(() => expect(r.engine.view.list("ChoseiInvitation")).toHaveLength(0));
  });

  it("edits, extends the deadline, adds/removes/deletes a slot, cancels and deletes a request", async () => {
    const r = renderChosei();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "＋ 日程調整を作る" }));
    const dlg = await screen.findByRole("dialog", { name: "日程調整を作る" });
    await user.type(within(dlg).getByLabelText("名前"), "面談");
    await user.click(within(dlg).getByRole("button", { name: "候補に足す" }));
    await user.click(within(dlg).getByRole("button", { name: "保存する" }));
    await screen.findByRole("heading", { name: "回答の一覧" });
    const id = r.engine.view.list("ChoseiRequest")[0]!.requestId as string;
    await user.click(screen.getByRole("button", { name: "直す" }));
    const edit = await screen.findByRole("dialog", { name: "日程調整を直す" });
    await user.clear(within(edit).getByLabelText("名前"));
    await user.type(within(edit).getByLabelText("名前"), "面談（30分）");
    await user.selectOptions(within(edit).getByLabelText("長さ"), "30");
    await user.click(within(edit).getByRole("button", { name: "保存する" }));
    await waitFor(() => expect(r.engine.view.get("ChoseiRequest", id)).toMatchObject({ title: "面談（30分）", durationMinutes: 30 }));
    const before = r.engine.view.get("ChoseiRequest", id)!.answerDeadlineAt as string;
    await user.click(screen.getByRole("button", { name: "締め切りを延ばす" }));
    await user.click(within(await screen.findByRole("dialog", { name: "締め切りを延ばす" })).getByRole("button", { name: "延ばす" }));
    await waitFor(() => expect(Date.parse(r.engine.view.get("ChoseiRequest", id)!.answerDeadlineAt as string)).toBeGreaterThan(Date.parse(before)));
    const slots = (await screen.findByRole("heading", { name: "候補の日時" })).parentElement!;
    await user.click(within(slots).getByRole("button", { name: "足す" }));
    await waitFor(() => expect(r.engine.view.list("CandidateSlot")).toHaveLength(2));
    await waitFor(() => expect(within(slots).getAllByRole("button", { name: /を候補から外す$/ })).toHaveLength(2));
    await user.click(within(slots).getAllByRole("button", { name: /を候補から外す$/ })[1]!);
    await waitFor(() => expect(r.engine.view.list("CandidateSlot").filter((x) => x.status === "removed")).toHaveLength(1));
    await user.click(await within(slots).findByRole("button", { name: /の候補を削除する$/ }));
    await waitFor(() => expect(r.engine.view.list("CandidateSlot")).toHaveLength(1));
    await user.click(screen.getByRole("button", { name: "取り消す" }));
    await waitFor(() => expect(r.engine.view.get("ChoseiRequest", id)).toMatchObject({ status: "cancelled" }));
    await user.click(await screen.findByRole("button", { name: "削除する" }));
    // Slots and the organizer are still there, so the rule refuses and says why.
    await waitFor(() => expect(toast()).toBe("候補日時が残っているので削除できません。"));
  });

  it("opens a request another app asked for (OPEN_OBJECT)", async () => {
    const storage = memoryStorage();
    const seeded = await withSample({ storage });
    seeded.unmount();
    renderChosei({ storage, host: createTestHost({ incoming: { objectType: "ChoseiRequest", primaryKey: "chosei-sample-kangei" } }) });
    expect(await screen.findByRole("heading", { name: "歓迎会", level: 2 })).toBeInTheDocument();
  });

  it("keeps everything on the device: the journal replays into a new engine, egress is rejected", async () => {
    const storage = memoryStorage();
    const r = await withSample({ storage });
    const again = createChoseiEngine({ storage });
    expect(again.view.list("Availability")).toEqual(r.engine.view.list("Availability"));
    expect(again.refusedOnReplay).toEqual([]);
    await expect(again.fetch("https://example.com/")).rejects.toThrow(/EGRESS_REJECTED/);
    fireEvent.click(screen.getByRole("button", { name: /歓迎会/ }));
  });
});
