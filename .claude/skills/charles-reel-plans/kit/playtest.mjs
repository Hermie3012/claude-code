#!/usr/bin/env node
// Cold playback test of a built plan page, as a computer that has never opened it gets it:
//
//   node <skill>/kit/playtest.mjs <video folder> [--mbps 12] [--cpu 4] [--line <n>]
//
// 1. Serves build/site through page.route at about 12 Mbps with the CPU slowed 4x, presses Play on #check, and reports
//    how long each line's still or clip took to show after its line started, how far each clip ran from the reel's
//    clock, whether the music played, and how many files came into memory.
// 2. Serves whole files to range requests, as a host without byte ranges does, and checks that pause, play and a jump
//    to a later script line (--line, counted from 1; two thirds of the way in by default) carry on instead of starting over.
// 3. Presses the 2× toggle once the files are in, and checks that the reel, its music and its clips all run at 2×.
// 4. The review guides: the Safe area and Instagram UI layers are on when the page opens and each checkbox hides its own;
//    ?solo starts clean unless &safe=1 / &ig=1 ask, and &safe=0 / &ig=0 turn them off on an ordinary page; and both stay
//    on the reel, to the pixel, at a laptop's size (1440×900) and a phone's (390×844, emulated), after the window
//    resizes (1440×900 → 1000×900 → 1000×640, which shrinks the reel, → 1440×900) and in full screen, the browser's
//    own and the page filling its window where the browser refuses (as an iPhone does). The hatched zones and the usable
//    area's edge must sit at the lines of the reel-spec.json beside this kit, so a page built before the spec changed fails.
// On a plan with green-screen lines ("me": "front"), 1 and 3 also time the stand-in loop against the reel's clock.
// --guides runs only 4, for a quick check after a change to the guides; --shots <folder> saves a screenshot of each
// state 4 checks there, to look at. It exits 1 when a check fails. It needs Google Chrome (or CHROME_PATH) and
// playwright-core, found from the video folder, the folder you run it from, or this kit (`npm install --prefix
// <skill>/kit playwright-core` when none has it).
import { createRequire } from "node:module";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(name); return i === -1 ? fallback : Number(args.splice(i, 2)[1]); };
const flag = (name) => { const i = args.indexOf(name); return i !== -1 && args.splice(i, 1).length === 1; };
const MBPS = opt("--mbps", 12), CPU = opt("--cpu", 4), LINE = opt("--line", null);
const GUIDES_ONLY = flag("--guides");
const SHOTS = (() => { const i = args.indexOf("--shots"); return i === -1 ? null : resolve(args.splice(i, 2)[1]); })();
const VD = resolve(args[0] || ".");
const SITE = join(VD, "build/site");
if (!existsSync(join(SITE, "index.html"))) {
  console.error(`${SITE}/index.html isn't there: build it first (python3 -I <skill>/kit/build.py ${args[0] || "."} --site)`);
  process.exit(2);
}

function playwright() {
  for (const from of [join(VD, "x.js"), join(process.cwd(), "x.js"), fileURLToPath(import.meta.url)]) {
    try { return createRequire(from)("playwright-core"); } catch { /* try the next place */ }
  }
  console.error("playwright-core isn't installed where this can find it: npm install --prefix <skill>/kit playwright-core");
  process.exit(2);
}
const { chromium } = playwright();
const BPS = (MBPS * 1e6) / 8;
const TYPES = { ".webp": "image/webp", ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime",
  ".mp3": "audio/mpeg", ".png": "image/png", ".jpg": "image/jpeg" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const failures = [];
// the lines the review guides must draw: what Instagram covers, the usable area's sides and the sides the phone crops
const PLATFORM = JSON.parse(readFileSync(new URL("../reel-spec.json", import.meta.url), "utf8")).platform;

function launch() {
  // Chrome plays into its own silent output, which keeps time whatever the computer's sound device is: on 30 Nov 2026
  // the Mac mini's default output was a remote-desktop app's virtual device whose clock stood still, so the music never
  // advanced and the reel (which follows the music's clock) never left 0.00 s. The test is of the page, not the speakers.
  const o = { headless: true, args: ["--autoplay-policy=no-user-gesture-required", "--disable-audio-output"] };
  return chromium.launch(process.env.CHROME_PATH ? { ...o, executablePath: process.env.CHROME_PATH } : { ...o, channel: "chrome" });
}

async function open(wholeFiles) {
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await serve(page, wholeFiles);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
  await page.goto("https://plan.test/#check");
  await page.waitForSelector("#play");
  return { browser, page };
}

// build/site as https://plan.test/, at about --mbps unless `slow` is off (the guides' checks need no slow network)
async function serve(page, wholeFiles, slow = true) {
  await page.route("https://plan.test/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/" || url.pathname === "/index.html") {
      // the published page has no head of its own: the Artifact host wraps it, as this does
      const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>${readFileSync(join(SITE, "index.html"), "utf8")}</body></html>`;
      return route.fulfill({ status: 200, contentType: "text/html", body });
    }
    const file = join(SITE, decodeURIComponent(url.pathname));
    if (!existsSync(file)) return route.fulfill({ status: 404, body: "" });
    const buf = readFileSync(file);
    const type = TYPES[file.slice(file.lastIndexOf("."))] || "application/octet-stream";
    const range = route.request().headers()["range"];
    let status = 200, body = buf;
    const headers = { "content-type": type, "accept-ranges": wholeFiles ? "none" : "bytes" };
    if (range && !wholeFiles) {
      const [a, b] = range.replace("bytes=", "").split("-");
      const start = +a, end = b ? Math.min(+b, buf.length - 1) : buf.length - 1;
      body = buf.subarray(start, end + 1);
      status = 206;
      headers["content-range"] = `bytes ${start}-${end}/${buf.length}`;
    }
    if (slow) await sleep((body.length / BPS) * 1000);
    return route.fulfill({ status, headers, body });
  });
}

// The reel's clock comes from #scrub, never the rounded #t-now. For a clip, `drift` is how far its frame is from where
// the reel's clock puts it (page.js syncClip: its line's start, plus `from`, looping or holding its last frame).
const state = (page) => page.evaluate(() => {
  const V = window.VIDEO, t = +document.querySelector("#scrub").value;
  const i = V.beats.findLastIndex((b) => t >= b.start);
  const v = document.querySelector("#visual");
  const el = v && !v.hidden ? v.querySelector("img, video") : null;
  const shown = !el ? null : el.tagName === "IMG" ? (el.complete && el.naturalWidth > 0) : el.readyState >= 2;
  let drift = null;
  const b = V.beats[i], vis = b && b.visual;
  if (el && el.tagName === "VIDEO" && vis && vis.type === "video" && Number.isFinite(el.duration) && el.duration > 0 && !el.paused) {
    let u = t - b.start + (vis.from || 0);
    if (vis.wait && u > vis.wait[0]) u = Math.max(vis.wait[0], u - vis.wait[1]);   // held on its change until its word
    let want = Math.max(0, u);
    const c = vis.cycle || 0, top = el.duration - c;                  // a loop card runs its last cycle round again
    if (c && el.duration > c && want >= el.duration - 0.02) want = top + ((want - top) % c);
    want = el.loop ? want % el.duration : Math.min(want, Math.max(0, el.duration - 0.04));
    const d = Math.abs(el.currentTime - want);
    drift = el.loop ? Math.min(d, el.duration - d) : c ? Math.min(d, c - d) : d;
  }
  // the green-screen stand-in: a loop on the reel's clock (page.js syncMe), measured while it shows and plays
  const mv = document.querySelector("#me:not([hidden]) video");
  let meDrift = null;
  if (mv && !mv.paused && Number.isFinite(mv.duration) && mv.duration > 0) {
    const d = Math.abs(mv.currentTime - (t % mv.duration));
    meDrift = Math.min(d, mv.duration - d);
  }
  return { t, i, shown, drift, meDrift,
    dot: !!document.querySelector(".heard-dot.on"), mem: (document.querySelector(".mem-note") || {}).textContent || "",
    total: V.total, beats: V.beats.map((x) => ({ start: x.start, dur: x.dur, say: x.say, visual: !!x.visual, video: !!(x.visual && x.visual.type === "video") })),
    script: (V.script || []).filter((ln) => ln.text.trim()).map((ln) => ({ i: ln.i, text: ln.text })) };
});

// 1. Cold play with byte ranges
if (!GUIDES_ONLY) {
  const { browser, page } = await open(false);
  const first = await state(page);
  const beats = first.beats, total = first.total;
  await page.click("#play");
  const firstSeen = new Map(), drifts = new Map(), dotSeen = [], meDrifts = [];
  const t0 = Date.now();
  let last = first;
  const LIMIT = 3 * total + 6;   // slowed down on a busy computer it can hold for clips and run under real time
  while (Date.now() - t0 < LIMIT * 1000) {
    const s = await state(page);
    last = s;
    dotSeen.push(s.dot);
    if (s.i >= 0 && beats[s.i].visual && s.shown && !firstSeen.has(s.i)) firstSeen.set(s.i, s.t - beats[s.i].start);
    // a clip's drift counts from 0.5 s into its line, once the first seek has had time to land
    if (s.drift != null && s.t - beats[s.i].start > 0.5) drifts.set(s.i, [...(drifts.get(s.i) || []), s.drift]);
    if (s.meDrift != null && s.t - beats[s.i].start > 0.5) meDrifts.push(s.meDrift);
    if (s.t >= total - 0.05) break;
    await sleep(50);
  }
  const late = [], drifting = [], medians = [];
  beats.forEach((b, i) => {
    if (!b.visual) return;
    const d = firstSeen.get(i);
    if (d == null || d > 0.15) late.push(`line ${i + 1} (${b.say.slice(0, 28)}): ${d == null ? "never" : d.toFixed(2) + " s"}`);
    const ds = (drifts.get(i) || []).sort((x, y) => x - y);
    if (ds.length) {
      const med = ds[Math.floor(ds.length / 2)];
      medians.push(med);
      // page.js lets a running clip drift up to 0.25 s before it seeks, so a median past that never caught up
      if (med > 0.25) drifting.push(`line ${i + 1} (${b.say.slice(0, 28)}): median ${med.toFixed(2)} s off, worst ${ds.at(-1).toFixed(2)} s`);
    }
  });
  const wall = (Date.now() - t0) / 1000;
  const [inMem, files] = (last.mem.match(/(\d+)\/(\d+)/) || []).slice(1).map(Number);
  const heard = dotSeen.filter(Boolean).length;
  console.log(`cold play: reached ${last.t.toFixed(2)} of ${total} s in ${wall.toFixed(1)} s (${wall <= total + 6 ? "kept real time" : "held for files or ran slow"}); `
    + `music played in ${heard} of ${dotSeen.length} samples; files in memory ${last.mem || "not shown"}`);
  console.log(late.length ? `  late visuals: ${late.join("; ")}` : "  every visual showed within 0.15 s of its line");
  const clips = beats.filter((b) => b.video).length;
  console.log(drifting.length ? `  clips off the reel's clock: ${drifting.join("; ")}`
    : !clips ? "  no clips to time"
    : `  every clip stayed on the reel's clock (${medians.length} of ${clips} clip lines measured, worst median ${Math.max(0, ...medians).toFixed(3)} s)`);
  if (meDrifts.length) {
    meDrifts.sort((x, y) => x - y);
    const med = meDrifts[Math.floor(meDrifts.length / 2)];
    console.log(`  the green-screen stand-in: median ${med.toFixed(3)} s off the reel's clock (${meDrifts.length} samples)`);
    if (med > 0.25) failures.push(`the green-screen stand-in ran ${med.toFixed(2)} s off the reel's clock`);
  }
  if (last.t < total - 0.1) failures.push(`the reel stopped at ${last.t.toFixed(2)} of ${total} s`);
  if (late.length) failures.push(`${late.length} visual(s) showed late`);
  if (drifting.length) failures.push(`${drifting.length} clip(s) ran off the reel's clock`);
  if (!heard) failures.push("the music never played");
  if (files && inMem < files) failures.push(`only ${inMem} of ${files} files came into memory`);
  await browser.close();
}

// 2. Whole files only (no byte ranges): pause, play and a jump to a later script line must carry on
if (!GUIDES_ONLY) {
  const { browser, page } = await open(true);
  const s0 = await state(page);
  const lines = s0.script.filter((ln) => ln.i != null);
  const want = LINE != null ? LINE - 1 : Math.floor((s0.beats.length * 2) / 3);
  const k = lines.findIndex((ln) => ln.i >= want);
  await page.click("#play");
  await sleep(6000);
  const a = await state(page);
  await page.click("#play");
  await sleep(800);
  const b = await state(page);
  await page.click("#play");
  await sleep(1500);
  const c = await state(page);
  let jump = "no script line is tied to a later line, so no jump was tested";
  if (k >= 0) {
    const target = s0.beats[lines[k].i].start;
    await page.locator("#script-lines p.seekable").nth(k).click();
    await sleep(1500);
    const d = await state(page);
    const ok = d.t >= target && d.t < target + 3;
    jump = `jumped to line ${lines[k].i + 1} at ${target.toFixed(2)} s, now ${d.t.toFixed(2)} (${ok ? "ok" : "WRONG"}); music ${d.dot ? "on" : "off"}`;
    if (!ok) failures.push(`a jump to line ${lines[k].i + 1} landed at ${d.t.toFixed(2)} s instead of ${target.toFixed(2)}`);
  }
  console.log(`whole files: playing ${a.t.toFixed(2)} s, paused at ${b.t.toFixed(2)}, playing again ${c.t.toFixed(2)} `
    + `(${c.t > b.t ? "carried on" : "STARTED OVER"}); ${jump}`);
  if (!(c.t > b.t)) failures.push("pause and play started the reel over");
  await browser.close();
}

// 3. The 2× toggle: once the files are in, the reel, its music and its clips all run at twice the speed
if (!GUIDES_ONLY) {
  const { browser, page } = await open(false);
  const s0 = await state(page);
  const t0 = Date.now();
  for (let s = s0; Date.now() - t0 < (3 * s0.total + 6) * 1000; s = await state(page)) {
    const [inMem, files] = (s.mem.match(/(\d+)\/(\d+)/) || []).slice(1).map(Number);
    if (files && inMem >= files) break;
    await sleep(250);
  }
  await page.click("#speed");
  await page.click("#play");
  await sleep(1500);                                   // the music's start, which the reel waits up to 1.5 s for
  const a = await state(page), wa = Date.now();
  const drifts = [];
  for (let k = 0; k < 16; k += 1) {
    await sleep(250);
    const s = await state(page);
    if (s.drift != null && s.t - s.beats[s.i].start > 0.5) drifts.push(s.drift);
    if (s.t >= s.total - 0.5) break;
  }
  const b = await state(page), wb = Date.now();
  const speed = (b.t - a.t) / ((wb - wa) / 1000);
  const media = await page.evaluate(() => ({
    music: (document.querySelector("audio") || {}).playbackRate ?? null,
    clips: [...document.querySelectorAll("video")].filter((v) => v.src && !v.closest(".sheets, dialog")).map((v) => v.playbackRate),
    label: document.querySelector("#speed").textContent }));
  drifts.sort((x, y) => x - y);
  const med = drifts.length ? drifts[Math.floor(drifts.length / 2)] : null;
  console.log(`2× toggle: the button reads ${media.label}; the reel ran ${speed.toFixed(2)}× real time from ${a.t.toFixed(2)} to ${b.t.toFixed(2)} s; `
    + `music at ${media.music ?? "none"}×, clips at ${[...new Set(media.clips)].join("/") || "none"}×`
    + (med != null ? `; clip median ${med.toFixed(3)} s off the clock` : ""));
  if (media.label !== "2×") failures.push(`the speed button reads ${media.label} after one press`);
  if (!(speed > 1.6 && speed < 2.4)) failures.push(`at 2× the reel ran ${speed.toFixed(2)}× real time`);
  if (media.music != null && media.music !== 2) failures.push(`at 2× the music played at ${media.music}×`);
  if (media.clips.some((r) => r !== 2)) failures.push("at 2× a clip played at another speed");
  if (med != null && med > 0.25) failures.push(`at 2× the clips ran ${med.toFixed(2)} s off the reel's clock`);
  await browser.close();
}

// 4. The review guides (page.js): the Safe area and Instagram UI layers are on when the page opens, each checkbox hides
// its own, a ?solo frame is clean unless the URL asks, and both layers stay on the reel at every size and in full screen
{
  const LAPTOP = { viewport: { width: 1440, height: 900 } };
  const PHONE = { viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 }, deviceScaleFactor: 3,
    isMobile: true, hasTouch: true };
  const browser = await launch();
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const seen = [];
  async function at(context, path = "/", { noFullscreen = false } = {}) {
    const ctx = await browser.newContext(context);
    // an iPhone has no full screen for a page's own elements, so the page fills its window instead
    if (noFullscreen) {
      await ctx.addInitScript(() => {
        Object.defineProperty(Document.prototype, "fullscreenEnabled", { get: () => false });
        Element.prototype.requestFullscreen = () => Promise.reject(new TypeError("full screen isn't allowed here"));
      });
    }
    const page = await ctx.newPage();
    await serve(page, false, false);
    await page.goto(`https://plan.test${path}`);
    await page.waitForFunction(() => document.querySelector("#reel")?.style.transform);   // page.js has run (?solo hides the bar)
    await page.evaluate(() => document.fonts.ready);
    await sleep(400);
    return page;
  }
  // each layer's 1080x1920 drawing and the reel, as screen rectangles [left, top, right, bottom], and what shows
  const look = (page) => page.evaluate(() => {
    const $ = (s) => document.querySelector(s);
    const rect = (el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
    const layer = (key) => {
      const el = $(`#${key}`), on = !el.hidden && getComputedStyle(el).display !== "none";
      return { on, checked: $(`#opt-${key}`).checked, grid: on ? rect(el.querySelector("svg") || el) : null };
    };
    const safe = layer("safe"), line = $("#safe-edge"), e = safe.on && line ? line.getBBox() : null;   // a hidden drawing has no box
    const at = (id, a) => Number($(`#${id}`)?.getAttribute(a));
    return { reel: rect($("#reel")), phone: rect($("#phone")), safe, ig: layer("ig"), noEdge: safe.on && !line,
      edge: e && [e.x, e.y, e.x + e.width, e.y + e.height],
      zones: { top: at("safe-top", "height"), bottom: at("safe-bottom", "y"), rail_x: at("safe-right", "x"),
        rail_y: at("safe-right", "y"), crop_x: at("safe-crop-l", "width") },
      full: $("#player").classList.contains("full"), real: !!document.fullscreenElement };
  });
  const off = (a, b) => Math.max(...a.map((v, k) => Math.abs(v - b[k])));
  const NAME = { safe: "Safe area", ig: "Instagram UI" };
  // where: the state's name; want: which layers should show
  async function check(page, where, want, shot) {
    await page.evaluate(() => document.querySelector("#player").scrollIntoView({ block: "start" }));
    await sleep(100);
    const s = await look(page);
    for (const key of ["safe", "ig"]) {
      if (s[key].on !== want[key]) failures.push(`${where}: the ${NAME[key]} layer is ${s[key].on ? "showing" : "hidden"}`);
      if (s[key].checked !== want[key]) failures.push(`${where}: the ${NAME[key]} box is ${s[key].checked ? "ticked" : "unticked"}`);
    }
    const frame = off(s.reel, s.phone);
    if (frame > 1) failures.push(`${where}: the reel sits ${frame.toFixed(1)} px off its frame`);
    const gaps = ["safe", "ig"].filter((key) => s[key].grid).map((key) => [key, off(s[key].grid, s.reel)]);
    for (const [key, d] of gaps) if (d > 0.5) failures.push(`${where}: the ${NAME[key]} layer sits ${d.toFixed(1)} px off the reel`);
    const { side, top, bottom, buttons, crop_x } = PLATFORM;
    if (s.noEdge) failures.push(`${where}: the safe area draws no edge for the usable area (#safe-edge)`);
    if (s.edge && off(s.edge, [side, top, 1080 - side, bottom]) > 0.01) {
      failures.push(`${where}: the safe area's edge is drawn at ${s.edge.map(Math.round).join(", ")}, not reel-spec.json's ${side}, ${top}, ${1080 - side}, ${bottom} (build the page again after the spec changes)`);
    }
    if (s.safe.on) {
      const lines = { top, bottom, rail_x: Math.min(buttons.left, 1080 - side), rail_y: buttons.top, crop_x };
      for (const [key, want] of Object.entries(lines)) {
        if (Math.abs(s.zones[key] - want) > 0.01) failures.push(`${where}: the safe area hatches ${key} at ${s.zones[key]}, not reel-spec.json's ${want}`);
      }
    }
    const on = ["safe", "ig"].filter((key) => s[key].on).map((key) => NAME[key]);
    seen.push(`${where}: ${on.length ? on.join(" and ") : "no guide"} showing; reel ${(s.reel[2] - s.reel[0]).toFixed(1)} px wide`
      + (gaps.length ? `, layers within ${Math.max(...gaps.map(([, d]) => d)).toFixed(2)} px of it` : ""));
    if (SHOTS && shot) await page.screenshot({ path: join(SHOTS, `${shot}.png`) });
    return s;
  }
  const both = { safe: true, ig: true }, none = { safe: false, ig: false };

  // a laptop: on when it opens, each box hides its own layer, a resize down and back, and the browser's own full screen
  let page = await at(LAPTOP);
  await check(page, "laptop 1440×900, as it opens", both, "laptop-default");
  await page.click("#opt-safe");
  await check(page, "laptop, Safe area unticked", { safe: false, ig: true }, "laptop-ig-only");
  await page.click("#opt-safe");
  await page.click("#opt-ig");
  await check(page, "laptop, Instagram UI unticked", { safe: true, ig: false }, "laptop-safe-only");
  await page.click("#opt-safe");
  await check(page, "laptop, both unticked", none, "laptop-none");
  await page.click("#opt-safe");
  await page.click("#opt-ig");
  // narrower (the player keeps its size, which the window's height sets), shorter (the reel shrinks, so its scale and
  // the guides must follow the frame), then back
  for (const [width, height] of [[1000, 900], [1000, 640], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await sleep(300);
    await check(page, `laptop resized to ${width}×${height}`, both, `laptop-resized-${width}x${height}`);
  }
  await page.click("#full");
  await sleep(800);
  const real = await check(page, "laptop, the browser's full screen", both, "laptop-full-browser");
  if (!real.full) failures.push("the full-screen button didn't fill the screen");
  if (!real.real) console.log("  (the browser refused its own full screen here, so that state is the page filling its window)");
  await page.click("#full");
  await sleep(400);
  await page.context().close();
  page = await at(LAPTOP, "/", { noFullscreen: true });
  await page.click("#full");
  await sleep(400);
  const filled = await check(page, "laptop, the page filling its window", both, "laptop-full-window");
  if (!filled.full || filled.real) failures.push("without the browser's full screen, the page didn't fill its window");
  await page.context().close();

  // a phone (an iPhone's 390×844 screen): the same, then the full screen it gets, the page filling its window, and the
  // browser's own where a phone's browser has it
  page = await at(PHONE);
  await check(page, "phone 390×844, as it opens", both, "phone-default");
  await page.click("#opt-safe");
  await check(page, "phone, Safe area unticked", { safe: false, ig: true }, "phone-ig-only");
  await page.click("#opt-safe");
  await page.click("#opt-ig");
  await check(page, "phone, Instagram UI unticked", { safe: true, ig: false }, "phone-safe-only");
  await page.click("#opt-safe");
  await check(page, "phone, both unticked", none, "phone-none");
  await page.click("#opt-safe");
  await page.click("#opt-ig");
  await page.click("#full");
  await sleep(800);
  await check(page, "phone, the browser's full screen", both, "phone-full-browser");
  await page.context().close();
  page = await at(PHONE, "/", { noFullscreen: true });
  await page.click("#full");
  await sleep(400);
  const phoneFilled = await check(page, "phone, the page filling its window", both, "phone-full-window");
  if (!phoneFilled.full) failures.push("on a phone, the full-screen button didn't fill the window");
  await page.context().close();

  // a frame for export: ?solo is clean, &safe=1&ig=1 asks for both, and &safe=0&ig=0 clears an ordinary page
  const FRAME = { viewport: { width: 1080, height: 1920 } };
  const mid = await (async () => { const p = await at(FRAME); const t = await p.evaluate(() => window.VIDEO.total / 2); await p.context().close(); return t.toFixed(2); })();
  for (const [path, want, name] of [[`/?solo&t=${mid}`, none, "?solo"], [`/?solo&t=${mid}&safe=1&ig=1`, both, "?solo&safe=1&ig=1"],
    [`/?solo&t=${mid}&safe=1`, { safe: true, ig: false }, "?solo&safe=1"], ["/?safe=0&ig=0", none, "?safe=0&ig=0"]]) {
    page = await at(FRAME, path);
    await check(page, name, want, null);
    await page.context().close();
  }
  await browser.close();
  console.log(`review guides:\n  ${seen.join("\n  ")}${SHOTS ? `\n  screenshots in ${SHOTS}` : ""}`);
}

console.log(failures.length ? `\nFAIL: ${failures.join("; ")}` : "\nPASS");
process.exit(failures.length ? 1 : 0);
