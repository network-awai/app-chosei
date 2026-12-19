import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ChoseiScreen, type ScreenState } from "../../src/ChoseiScreen.js";
import { createShareBroker, SHARE_SELECTOR } from "../../src/consent.js";
import { memoryStorage, renderChosei } from "./helpers.js";

afterEach(cleanup);

const labels: Record<ScreenState, string> = {
  loading: "日程調整を読み込んでいます。",
  empty: "日程調整はまだありません。",
  denied: "日程調整を表示できません。",
  error: "日程調整を読み込めませんでした。",
  stale: "日程調整が古い可能性があります。",
  unknown: "日程調整の状態を確認できません。",
};

describe("ChoseiScreen", () => {
  it.each(Object.entries(labels) as Array<[ScreenState, string]>) ("renders %s distinctly", (state, label) => {
    render(<ChoseiScreen forcedState={state} />);
    expect(screen.getByRole("heading", { name: label })).toBeInTheDocument();
    expect(screen.getByText(state)).toBeInTheDocument();
  });

  it("does not show zero for an unconfirmed state", () => {
    render(<ChoseiScreen forcedState="unknown" />);
    expect(screen.queryByText(/0 件|0件/)).not.toBeInTheDocument();
  });

  it("creates a request through OSDK actions and records an answer", async () => {
    const r = renderChosei();
    const user = userEvent.setup();
    expect(await screen.findByRole("heading", { name: "日程調整はまだありません。" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "日程調整を作る" }));
    const dlg = await screen.findByRole("dialog", { name: "日程調整を作る" });
    await user.type(within(dlg).getByLabelText("名前"), "読書会");
    await user.click(within(dlg).getByRole("button", { name: "候補に足す" }));
    await user.click(within(dlg).getByRole("button", { name: "保存する" }));
    await waitFor(() => expect(r.engine.view.list("ChoseiRequest")).toHaveLength(1));
    await waitFor(() => expect(r.engine.view.list("CandidateSlot")).toHaveLength(1));
    const requestId = r.engine.view.list("ChoseiRequest")[0]!.requestId as string;
    const store = (r.engine as unknown as { store: { rows: Map<string, Record<string, unknown>> } }).store;
    store.rows.set("ChoseiParticipant:watashi", { participantId: "watashi", requestId, handle: "わたし", personId: "person-watashi", invitedAt: new Date().toISOString() });
    await r.engine.view.list("ChoseiRequest");
    const groups = await screen.findAllByRole("group", { name: /の回答/ });
    await user.click(within(groups[0]!).getByRole("button", { name: "参加できる" }));
    await waitFor(() => expect(r.engine.view.list("Availability")[0]).toMatchObject({ answer: "yes" }));
    await user.click(within(groups[0]!).getByRole("button", { name: "参加できない" }));
    await waitFor(() => expect(r.engine.view.list("Availability")[0]).toMatchObject({ answer: "no" }));
  });

  it("decides a slot, gates sharing behind canonical consent, and cancels the request", async () => {
    const r = renderChosei();
    const user = userEvent.setup();
    expect(await screen.findByRole("heading", { name: "日程調整はまだありません。" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "日程調整を作る" }));
    const dlg = await screen.findByRole("dialog", { name: "日程調整を作る" });
    await user.type(within(dlg).getByLabelText("名前"), "読書会");
    await user.click(within(dlg).getByRole("button", { name: "候補に足す" }));
    await user.click(within(dlg).getByRole("button", { name: "保存する" }));
    const decide = await screen.findByRole("button", { name: "この日時に決める" });
    await user.click(decide);
    await waitFor(() => expect(r.engine.view.list("ChoseiDecision")).toHaveLength(1));
    expect(r.engine.view.list("ChoseiDecision")[0]).toMatchObject({ calendarEventId: expect.stringMatching(/^chosei-decision-/) });
    await user.click(screen.getByRole("button", { name: "共有する" }));
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    const consent = await screen.findByRole("dialog", { name: "外部への送信の確認" });
    expect(consent).toHaveTextContent("日程調整の名前と候補日時");
    expect(within(consent).getByRole("button", { name: "許可する" })).toBeDisabled();
    expect(r.engine.view.list("ChoseiInvitation")).toHaveLength(0);
    await user.click(within(consent).getByRole("button", { name: "許可しない" }));
    expect(r.engine.view.list("ChoseiInvitation")).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "取り消す" }));
    await waitFor(() => expect(r.engine.view.list("ChoseiRequest")[0]).toMatchObject({ status: "cancelled" }));
  });

  it("replays the on-device journal and refuses network egress", async () => {
    const storage = memoryStorage();
    const r = renderChosei({ storage });
    expect(await screen.findByRole("heading", { name: "日程調整はまだありません。" })).toBeTruthy();
    const again = (await import("../../src/runtime.js")).createChoseiEngine({ storage });
    expect(again.view.list("ChoseiRequest")).toEqual(r.engine.view.list("ChoseiRequest"));
    await expect(again.fetch("https://example.com/")).rejects.toThrow(/EGRESS_REJECTED/);
  });

  it("declares the share operation through the canonical runtime broker", () => {
    const operation = createShareBroker(async () => ({ shared: true })).operations[0] as { consent: string; endpoint: { "browser-action": string } };
    expect(SHARE_SELECTOR).toMatchObject({ capability: "awai.chosei.share", service: "user-selected-recipient", operation: "share-scheduling-request" });
    expect(operation.consent).toBe("each-operation");
    expect(operation.endpoint["browser-action"]).toBe("share");
  });
});
