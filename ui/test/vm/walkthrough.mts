// Walk the main flows of this app on the Awai OS (Android 17 Cuttlefish) VM on gad, in a throwaway
// Android user with synthetic data, take screenshots, then restore the VM: switch back to the user
// that was in front before and remove only the throwaway user. Fails closed and records why.
//
//   node test/vm/walkthrough.mts <apk> <outDir> [other Awai app APKs for cross-app jumps...]
//   (env: AWAI_VM_HOST=gad AWAI_VM_SERIAL=127.0.0.1:6520)
//
// The steps come from test/vm/steps.mts. Text in the WebView is found through the accessibility
// tree that `uiautomator dump` returns; only taps, ASCII text and keys are sent. Nothing is sent to
// the app's network (it has no INTERNET permission).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { APP, STEPS, type Step } from "./steps.mts";
export type { Step };

const [apkArg, outArg, ...extraApks] = process.argv.slice(2);
if (!apkArg || !outArg) throw new Error("usage: walkthrough.mts <apk> <outDir>");
const apk = resolve(apkArg);
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
const HOST = process.env.AWAI_VM_HOST ?? "gad";
const SERIAL = process.env.AWAI_VM_SERIAL ?? "127.0.0.1:6520";
const LOCK = "/tmp/awai-vm-walk.lock";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const ssh = (cmd: string, input?: Buffer) => execFileSync("ssh", ["-o", "BatchMode=yes", HOST, cmd], { input, maxBuffer: 64 << 20 });
const adb = (args: string) => ssh(`adb -s ${SERIAL} ${args}`).toString().trim();
const sh = (args: string) => adb(`shell ${args}`);
const q = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;

interface Record_ { step: string; ok: boolean; detail?: unknown }
const record: { schema: string; app: string; package: string; observedAt: string; vm?: unknown; apkSha256: string; steps: Record_[]; screenshots: string[]; restored?: unknown; failure?: string } = {
  schema: "awai.apps-ui-osdk.vm-walkthrough.v1",
  app: APP.wamei,
  package: APP.packageId,
  observedAt: new Date().toISOString(),
  apkSha256: createHash("sha256").update(readFileSync(apk)).digest("hex"),
  steps: [],
  screenshots: [],
};
const note = (step: string, ok: boolean, detail?: unknown) => {
  record.steps.push({ step, ok, ...(detail === undefined ? {} : { detail }) });
  console.log(`${ok ? "ok  " : "FAIL"} ${step}${detail === undefined ? "" : " " + JSON.stringify(detail)}`);
  if (!ok) throw new Error(step);
};

interface Node { text: string; desc: string; bounds: [number, number, number, number] }
function dump(): Node[] {
  const xml = ssh(`adb -s ${SERIAL} exec-out uiautomator dump /dev/tty`).toString();
  const nodes: Node[] = [];
  for (const m of xml.matchAll(/<node [^>]*?text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/g)) {
    const un = (s: string) =>
      s
        .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
        .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
        .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#10;/g, "\n");
    nodes.push({ text: un(m[1]!), desc: un(m[2]!), bounds: [Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6])] });
  }
  return nodes;
}
const matches = (n: Node, label: string | RegExp) => (typeof label === "string" ? n.text === label || n.desc === label : label.test(n.text) || label.test(n.desc));
let screenSize: [number, number] | undefined;
function size(): [number, number] {
  if (!screenSize) {
    const m = /(\d+)x(\d+)\s*$/.exec(sh("wm size"));
    screenSize = m ? [Number(m[1]), Number(m[2])] : [1080, 1920];
  }
  return screenSize;
}
/** Scroll the content: "up" moves the page up (shows what is below). */
function swipe(dir: "up" | "down") {
  const [w, h] = size();
  const x = Math.round(w / 2);
  const [a, b] = [Math.round(h * 0.72), Math.round(h * 0.3)];
  sh(dir === "up" ? `input swipe ${x} ${a} ${x} ${b} 500` : `input swipe ${x} ${b} ${x} ${a} 500`);
}
async function find(label: string | RegExp, timeoutMs = 15000, pick: "first" | "last" = "first"): Promise<Node> {
  const until = Date.now() + timeoutMs;
  let scrolls = 0;
  for (;;) {
    const all = dump().filter((n) => matches(n, label));
    const hit = all.filter((n) => n.bounds[2] > n.bounds[0] && n.bounds[3] > n.bounds[1]);
    // "last": the bottom-most match (the bottom navigation rather than a weekday heading).
    if (hit.length) {
      const n = pick === "last" ? hit.sort((a, b) => a.bounds[1] - b.bounds[1]).at(-1)! : hit[0]!;
      // Partly under a sticky app bar or the navigation bar: bring it to the middle first.
      const cy = (n.bounds[1] + n.bounds[3]) / 2;
      const h = size()[1];
      if ((cy < h * 0.16 || cy > h * 0.9) && scrolls < 12 && pick !== "last") {
        scrolls++;
        swipe(cy < h * 0.16 ? "down" : "up");
        await sleep(600);
        continue;
      }
      return n;
    }
    // In the page but scrolled out of view (WebView reports it with no height): scroll toward it.
    if (all.length && scrolls < 12) {
      scrolls++;
      swipe(all[0]!.bounds[1] >= size()[1] / 2 ? "up" : "down");
      await sleep(600);
      continue;
    }
    if (Date.now() > until) throw new Error(`not on screen: ${String(label)}`);
    await sleep(700);
    // Another agent's browser shell may have come to the front meanwhile.
    if (currentPkg) await front(currentPkg);
  }
}
async function shot(name: string) {
  const png = ssh(`adb -s ${SERIAL} exec-out screencap -p`);
  const file = join(out, `${APP.wamei}-${String(record.screenshots.length + 1).padStart(2, "0")}-${name}.png`);
  writeFileSync(file, png);
  record.screenshots.push(file);
}
// Another agent may launch a browser shell into whichever user is in front; before every step and
// screenshot, bring the expected app back to the front and check it is the resumed activity.
let foregroundUser = "";
let currentPkg = "";
async function front(pkg: string) {
  for (let i = 0; i < 5; i++) {
    const top = sh("dumpsys activity activities | grep -m1 topResumedActivity || true");
    if (top.includes(` u${foregroundUser} ${pkg}/`)) return;
    sh(`am start --user ${foregroundUser} -n ${pkg}/.MainActivity`);
    await sleep(1500);
  }
  throw new Error(`${pkg} is not in front`);
}
async function run(s: Step) {
  const pkg = s.front ?? APP.packageId;
  currentPkg = pkg;
  if (!("intent" in s) && !("key" in s)) await front(pkg);
  if ("tap" in s) {
    const n = await find(s.tap, s.timeoutMs, s.pick);
    sh(`input tap ${Math.round((n.bounds[0] + n.bounds[2]) / 2)} ${Math.round((n.bounds[1] + n.bounds[3]) / 2)}`);
  } else if ("see" in s) await find(s.see, s.timeoutMs);
  else if ("text" in s) {
    if (!/^[A-Za-z0-9 ._-]*$/.test(s.text)) throw new Error("only ASCII text can be typed through adb");
    sh(`input text ${q(s.text.replace(/ /g, "%s"))}`);
  } else if ("key" in s) sh(`input keyevent ${s.key}`);
  else if ("swipe" in s) swipe(s.swipe);
  else if ("intent" in s) sh(`am start --user ${foregroundUser} -a network.awai.intent.action.OPEN_OBJECT -p ${APP.packageId} --es objectType ${s.intent.objectType} --es primaryKey ${s.intent.primaryKey}${s.intent.draft ? ` --es draft ${q(q(JSON.stringify(s.intent.draft)))}` : ""}`);
  else if ("wait" in s) await sleep(s.wait);
  if (s.shot) {
    await sleep(900);
    await front(pkg);
    await shot(s.shot);
  }
}

/** Copy an APK to gad once per content hash (the link is slow); returns the path on gad. */
function upload(file: string): string {
  const bytes = readFileSync(file);
  const path = `/tmp/awai-walk-cache/${createHash("sha256").update(bytes).digest("hex")}.apk`;
  try {
    ssh(`test -s ${path}`);
  } catch {
    ssh(`mkdir -p /tmp/awai-walk-cache && cat > ${path}.part && mv ${path}.part ${path}`, bytes);
  }
  return path;
}

let previousUser: string | undefined;
let user: string | undefined;
let locked = false;
try {
  const sdk = sh("getprop ro.build.version.sdk");
  const product = sh("getprop ro.product.name");
  record.vm = { host: HOST, serial: SERIAL, sdk, product };
  note("Awai OS VM reachable", sdk === "37" && product.startsWith("aosp_cf_"), record.vm);
  // Upload before taking the shared display, so it is held only for the walk itself.
  const apkOnGad = upload(apk);
  const extrasOnGad = extraApks.map((e) => [e, upload(resolve(e))] as const);
  // The display is shared with other workers: take it only while the Owner user (0) is in front,
  // never from a throwaway user someone else made; otherwise wait for them, then fail closed.
  const waitUntil = Date.now() + Number(process.env.AWAI_VM_WAIT_MS ?? 30 * 60_000);
  for (;;) {
    const current = sh("am get-current-user");
    if (current === "0") {
      try {
        ssh(`mkdir ${LOCK} && echo ${q(APP.wamei)} > ${LOCK}/owner`);
        locked = true;
        break;
      } catch {
        /* another walkthrough of this kit holds the lock */
      }
    }
    if (Date.now() > waitUntil) note("display free (Owner user in front)", false, { current });
    await sleep(20_000);
  }
  previousUser = sh("am get-current-user");
  note("display free (Owner user in front)", previousUser === "0", { previousUser });
  const created = sh(`pm create-user awai-walk-${APP.wamei}`);
  user = /created user id (\d+)/i.exec(created)?.[1];
  note("throwaway user created", !!user, { user, previousUser });
  sh(`am start-user -w ${user}`);
  sh(`am switch-user ${user}`);
  for (let i = 0; i < 60 && sh("am get-current-user") !== user; i++) await sleep(1000);
  note("throwaway user in front", sh("am get-current-user") === user);
  foregroundUser = user!;
  await sleep(6000);
  adb(`push ${apkOnGad} /data/local/tmp/awai-walk.apk`);
  const inst = sh(`pm install -r -t --user ${user} /data/local/tmp/awai-walk.apk`);
  const signer = sh(`pm dump ${APP.packageId} | grep -m1 -i 'signatures'`) || "";
  note("debug APK installed in the throwaway user", inst.includes("Success"), { file: basename(apk), signer: signer.trim().slice(0, 80) });
  for (const [extra, onGad] of extrasOnGad) {
    adb(`push ${onGad} /data/local/tmp/awai-walk-extra.apk`);
    note(`other Awai app installed for cross-app jumps: ${basename(extra)}`, sh(`pm install -r -t --user ${user} /data/local/tmp/awai-walk-extra.apk`).includes("Success"));
    sh("rm -f /data/local/tmp/awai-walk-extra.apk");
  }
  sh(`am start --user ${user} -W -n ${APP.packageId}/.MainActivity`);
  await find(APP.ready, 30000);
  note("app started", true);
  for (const s of STEPS) {
    await run(s);
    note(s.name, true);
  }
} catch (err) {
  record.failure = String((err as Error).message ?? err).slice(0, 400);
  console.error(record.failure);
  if (user) {
    await shot("failure").catch(() => undefined);
    // What the accessibility tree showed at the failure (synthetic data only), for the record.
    try {
      writeFileSync(join(out, `${APP.wamei}-failure-ui.xml`), ssh(`adb -s ${SERIAL} exec-out uiautomator dump /dev/tty`));
    } catch {
      /* best effort */
    }
  }
} finally {
  const restored: Record<string, unknown> = {};
  try {
    if (user && previousUser) {
      sh(`am switch-user ${previousUser}`);
      for (let i = 0; i < 30 && sh("am get-current-user") !== previousUser; i++) await sleep(1000);
      restored.foreground = sh("am get-current-user");
      // Remove only the user this walk made; retry after stopping it (removal can race the switch).
      for (let i = 0; i < 5; i++) {
        try {
          restored.removeUser = sh(`pm remove-user ${user}`);
          break;
        } catch (err) {
          restored.removeUser = String(err).slice(0, 200);
          try {
            sh(`am stop-user -w -f ${user}`);
          } catch {
            /* already stopped */
          }
          await sleep(3000);
        }
      }
      restored.usersAfter = sh("pm list users").split("\n").map((l) => l.trim()).filter((l) => l.startsWith("UserInfo"));
      sh("rm -f /data/local/tmp/awai-walk.apk");
    }
  } catch (err) {
    restored.error = String(err).slice(0, 300);
  }
  if (locked) ssh(`rm -rf ${LOCK}`);
  record.restored = restored;
  writeFileSync(join(out, `${APP.wamei}-vm-walkthrough.json`), JSON.stringify(record, null, 2) + "\n");
  console.log(JSON.stringify(restored));
  if (record.failure) process.exitCode = 1;
}
