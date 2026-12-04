#!/usr/bin/env node
// Own-media mode: build the whole video from the user's OWN material, no kie.ai credit spent:
//   videos/<dir>/tu-lieu/anh/      images in order (01.png, 02.jpg, ...; natural sort by file name)
//   videos/<dir>/tu-lieu/*.mp3     the full voice-over (mp3, wav, m4a, aac, ogg or flac)
//   videos/<dir>/tu-lieu/*.srt     the subtitles of that voice (timings decide when each image appears)
//   videos/<dir>/tu-lieu/ghep-anh.txt   optional: "<image file> <subtitle number it starts at>" per line
// Settings: <channel>/cai-dat.json ("dang_video": "long" | "short", effect, captions, music...); --short / --long override.
// Images <-> subtitles: ghep-anh.txt if present; else as many images as subtitle lines = one image per line;
// else the images are spread evenly over the voice, each change snapped to the start of a subtitle line.
// Steps: scaffold the project (new-project.mjs) -> convert the voice, images (+ ink strokes for the drawing effect)
// -> script.json / scenes.json / words.json -> compose.mjs -> hyperframes render -> master.mjs -> renders/<name>.mp4
// Usage (channel folder): node <sk>/scripts/tu-lieu.mjs videos/<dir> [--short|--long] [--chuan-bi] [--music-from <s>]
//   --chuan-bi   prepare and compose only (no render): look at it with  npx hyperframes preview  in the video folder
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { channelBrand } from "./brand.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
const pos = argv.filter((a, i) => !a.startsWith("--") && !["--music-from"].includes(argv[i - 1]));
const dir = path.resolve(pos[0] || ".");
const say = (m) => console.log(m);
const fail = (m) => { console.error(`LỖI: ${m}`); process.exit(2); };

// ---------- settings ----------
const brandDir = channelBrand(dir);
const channel = brandDir ? path.dirname(brandDir) : process.cwd();
const DEF = { dang_video: "long", hieu_ung_anh: "ve", phu_de: true, nhac_nen: true, may_quay_day_nhe: true, ghep_anh: "tu-dong" };
const setFile = path.join(channel, "cai-dat.json");
const SET = { ...DEF, ...(fs.existsSync(setFile) ? JSON.parse(fs.readFileSync(setFile, "utf8")) : {}) };
if (argv.includes("--short")) SET.dang_video = "short";
if (argv.includes("--long")) SET.dang_video = "long";
const SHORT = /^(short|ngan|ngắn|doc|dọc|9:16)$/i.test(String(SET.dang_video));
const W = SHORT ? 1080 : 1920, H = SHORT ? 1920 : 1080;
say(`cài đặt: ${SHORT ? "SHORT (dọc 9:16, 1080x1920)" : "LONG (ngang 16:9, 1920x1080)"} · hiệu ứng ảnh: ${SET.hieu_ung_anh} · phụ đề: ${SET.phu_de ? "có" : "không"} · nhạc nền: ${SET.nhac_nen ? "có" : "không"}`);

// ---------- find the user's material ----------
const src = path.join(dir, "tu-lieu");
if (!fs.existsSync(src)) fail(`không thấy thư mục ${src}\n  Tạo thư mục "tu-lieu" trong ${dir}, bỏ vào: thư mục "anh" (các ảnh), 1 file giọng đọc, 1 file .srt`);
const files = (d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => fs.statSync(path.join(d, f)).isFile()) : []);
const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
const IMG = /\.(png|jpe?g|webp|bmp|tiff?|gif|avif)$/i, AUD = /\.(mp3|wav|m4a|aac|ogg|flac|opus|wma)$/i;
const imgDir = fs.existsSync(path.join(src, "anh")) ? path.join(src, "anh") : src;
const images = files(imgDir).filter((f) => IMG.test(f)).sort(natural);
const voice = files(src).filter((f) => AUD.test(f));
const srts = files(src).filter((f) => /\.srt$/i.test(f));
if (!images.length) fail(`không có ảnh nào trong ${imgDir}`);
if (voice.length !== 1) fail(voice.length ? `có ${voice.length} file âm thanh trong ${src}, chỉ để lại 1 file giọng đọc` : `không có file giọng đọc (mp3, wav, m4a...) trong ${src}`);
if (srts.length !== 1) fail(srts.length ? `có ${srts.length} file .srt trong ${src}, chỉ để lại 1 file` : `không có file .srt trong ${src}`);
say(`tư liệu: ${images.length} ảnh · giọng ${voice[0]} · phụ đề ${srts[0]}`);

// ---------- scaffold the project once ----------
if (!fs.existsSync(path.join(dir, "hyperframes.json"))) {
  say("dựng thư mục project (lần đầu, cần mạng để tải bộ dựng video)...");
  execFileSync("node", [path.join(here, "new-project.mjs"), dir], { stdio: "inherit" });
}
process.chdir(dir);
for (const d of ["assets/obj", "assets/vo", ".work", "renders"]) fs.mkdirSync(d, { recursive: true });
const STYLE = JSON.parse(fs.readFileSync("style.json", "utf8"));
const probe = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());

// ---------- subtitles ----------
const tc = (s) => { const m = s.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4].padEnd(3, "0").slice(0, 3) / 1000 : NaN; };
const raw = fs.readFileSync(path.join(src, srts[0]), "utf8").replace(/^﻿/, "").replace(/\r/g, "");
const cues = [];
for (const block of raw.split(/\n\s*\n/)) {
  const lines = block.split("\n").filter((l) => l.trim() !== "");
  const ti = lines.findIndex((l) => l.includes("-->"));
  if (ti < 0) continue;
  const [a, b] = lines[ti].split("-->");
  const text = lines.slice(ti + 1).join(" ").replace(/<[^>]+>/g, "").replace(/\{[^}]*\}/g, "").replace(/\s+/g, " ").trim();
  if (Number.isFinite(tc(a)) && Number.isFinite(tc(b))) cues.push({ start: tc(a), end: tc(b), text });
}
cues.sort((x, y) => x.start - y.start);
if (!cues.length) fail(`file ${srts[0]} không đọc được dòng phụ đề nào (cần dạng "00:00:01,000 --> 00:00:03,500")`);

// ---------- voice ----------
const voiceIn = path.join(src, voice[0]), voiceOut = "assets/vo/full.mp3";
if (!fs.existsSync(voiceOut) || fs.statSync(voiceOut).mtimeMs < fs.statSync(voiceIn).mtimeMs) {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", voiceIn, "-vn", "-ar", "48000", "-ac", "2", "-c:a", "libmp3lame", "-q:a", "2", voiceOut]);
}
const audioDur = probe(voiceOut);
say(`giọng đọc: ${audioDur.toFixed(1)} giây (${(audioDur / 60).toFixed(1)} phút) · ${cues.length} dòng phụ đề`);
if (cues.at(-1).start > audioDur + 1) say(`CHÚ Ý: phụ đề kéo dài tới ${cues.at(-1).start.toFixed(1)} s, dài hơn giọng đọc: kiểm tra lại file .srt có đúng của file giọng này không`);

// ---------- which image starts at which subtitle ----------
const N = images.length, M = cues.length;
let startCue; // startCue[k] = index of the first subtitle line of image k
const mapFile = path.join(src, "ghep-anh.txt");
if (fs.existsSync(mapFile)) {
  const map = {};
  for (const ln of fs.readFileSync(mapFile, "utf8").replace(/^﻿/, "").split(/\r?\n/)) {
    const m = ln.trim().match(/^(.+?)\s+(\d+)$/);
    if (m) map[m[1].trim().toLowerCase()] = Number(m[2]) - 1;
  }
  startCue = images.map((f, k) => {
    const v = map[f.toLowerCase()] ?? map[path.parse(f).name.toLowerCase()] ?? map[String(k + 1)];
    if (v == null) fail(`ghep-anh.txt chưa có dòng cho ảnh "${f}" (ví dụ: ${f} 12)`);
    if (v < 0 || v >= M) fail(`ghep-anh.txt: ảnh "${f}" bắt đầu ở câu ${v + 1}, nhưng phụ đề chỉ có ${M} câu`);
    return v;
  });
  for (let k = 1; k < N; k++) if (startCue[k] <= startCue[k - 1]) fail(`ghep-anh.txt: ảnh "${images[k]}" phải bắt đầu ở câu sau ảnh "${images[k - 1]}"`);
  startCue[0] = 0;
  say("ghép ảnh: theo ghep-anh.txt");
} else if (N === M) {
  startCue = images.map((_, k) => k);
  say("ghép ảnh: mỗi ảnh một dòng phụ đề (số ảnh = số dòng)");
} else if (N > M) {
  fail(`có ${N} ảnh nhưng chỉ ${M} dòng phụ đề: bớt ảnh, hoặc viết ghep-anh.txt`);
} else {
  // spread evenly over the voice, snapping each change to the nearest subtitle start
  startCue = [0];
  for (let k = 1; k < N; k++) {
    const target = (k * audioDur) / N, lo = startCue[k - 1] + 1, hi = M - (N - k);
    let best = lo;
    for (let j = lo; j <= hi; j++) if (Math.abs(cues[j].start - target) < Math.abs(cues[best].start - target)) best = j;
    startCue.push(best);
  }
  say(`ghép ảnh: tự chia đều ${N} ảnh cho ${M} dòng phụ đề (muốn tự chọn thì viết tu-lieu/ghep-anh.txt)`);
}

// ---------- images (+ ink strokes for the drawing effect) ----------
const EFFECT = { ve: "draw", "vẽ": "draw", draw: "draw", hien: "fade", "hiện": "fade", fade: "fade", bat: "pop", "bật": "pop", pop: "pop" }[String(SET.hieu_ung_anh).toLowerCase()] || "draw";
const indexFile = "assets/obj/index.json";
const index = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile, "utf8")) : {};
const MAX_STROKES = SET.so_net_ve || 320; // longest strokes kept per image: enough to read as drawing, light page
const pad = String(N).length < 2 ? 2 : String(N).length;
const ids = [];
for (const [k, f] of images.entries()) {
  const id = `anh-${String(k + 1).padStart(pad, "0")}`, inFile = path.join(imgDir, f);
  ids.push(id);
  const st = fs.statSync(inFile), stamp = `${f}|${st.size}|${Math.round(st.mtimeMs)}|${W}x${H}`;
  const needTrace = EFFECT === "draw" && !fs.existsSync(`assets/obj/${id}.trace.json`);
  if (index[id]?.stamp === stamp && fs.existsSync(index[id].src) && !needTrace) continue;
  const img = sharp(inFile).rotate();
  const meta = await img.metadata();
  const buf = await img.resize(W, H, { fit: "inside" }).toBuffer();
  const m = await sharp(buf).metadata();
  const alpha = !!meta.hasAlpha;
  const out = `assets/obj/${id}.${alpha ? "png" : "jpg"}`;
  for (const old of [`assets/obj/${id}.png`, `assets/obj/${id}.jpg`]) if (old !== out) fs.rmSync(old, { force: true });
  if (alpha) await sharp(buf).png().toFile(out); else await sharp(buf).jpeg({ quality: 90 }).toFile(out);
  index[id] = { w: m.width, h: m.height, src: out, stamp, from: f };
  if (EFFECT === "draw") {
    const flat = `.work/${id}.ink.png`;
    await sharp(buf).flatten({ background: "#ffffff" }).png().toFile(flat);
    execFileSync("node", [path.join(here, "trace.mjs"), flat, `assets/obj/${id}.trace.json`, String(STYLE.ink?.threshold ?? 95)]);
    const tr = JSON.parse(fs.readFileSync(`assets/obj/${id}.trace.json`, "utf8"));
    if (tr.paths.length > MAX_STROKES) {
      const keep = new Set(tr.paths.map((p, i) => [p.len, i]).sort((a, b) => b[0] - a[0]).slice(0, MAX_STROKES).map(([, i]) => i));
      tr.paths = tr.paths.filter((_, i) => keep.has(i));
      fs.writeFileSync(`assets/obj/${id}.trace.json`, JSON.stringify(tr));
    }
  }
  fs.writeFileSync(indexFile, JSON.stringify(index, null, 1));
  say(`ảnh ${k + 1}/${N}: ${f} -> ${id} (${m.width}x${m.height})`);
}
fs.writeFileSync(indexFile, JSON.stringify(index, null, 1));

// ---------- script.json, words.json, scenes.json ----------
const toks = (line) => line.split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t));
const sceneList = [], words = {}, scenesL = {};
for (let k = 0; k < N; k++) {
  const c0 = startCue[k], c1 = k + 1 < N ? startCue[k + 1] : M;
  const from = k === 0 ? 0 : Math.min(cues[c0].start, audioDur - 0.5);
  const to = k + 1 < N ? Math.min(cues[c1].start, audioDur) : audioDur;
  const mine = cues.slice(c0, c1);
  const text = mine.map((c) => c.text).join(" ").trim();
  // word timings: spread each subtitle line's duration over its words (by length); relative to the scene start
  const ws = [];
  for (const c of mine) {
    const t = toks(c.text), tot = t.reduce((a, x) => a + x.length + 1, 0) || 1;
    let acc = 0;
    for (const x of t) {
      const s = c.start + ((c.end - c.start) * acc) / tot; acc += x.length + 1;
      const e = c.start + ((c.end - c.start) * acc) / tot;
      ws.push([+(s - from).toFixed(3), +(e - from).toFixed(3), x]);
    }
  }
  const sid = `s${k + 1}`, dur = Math.max(0.5, to - from);
  sceneList.push({ id: sid, text, from: +from.toFixed(3), to: +Math.max(to, from + 0.5).toFixed(3), image: images[k] });
  words[`vo-${k + 1}`] = { dur: +dur.toFixed(3), words: ws };
  const o = index[ids[k]], sc = Math.min(W / o.w, H / o.h);
  const item = { obj: ids[k], x: W / 2, y: H / 2, h: Math.round(o.h * sc), at: 0, anim: EFFECT };
  if (EFFECT === "draw") item.maxDur = +Math.min(SET.giay_ve_toi_da || 7, Math.max(1.5, dur * 0.55)).toFixed(2);
  const L = { paper: "plain", items: [item] };
  // a slow, gentle push-in keeps long images alive
  if (SET.may_quay_day_nhe && dur > 4) {
    const z = 1.06, bw = (0.9 * W) / z, bh = (0.86 * H) / z;
    L.cam = [{ box: "full" }, { box: [W / 2 - bw / 2, H / 2 - bh / 2, W / 2 + bw / 2, H / 2 + bh / 2].map(Math.round), at: 0.9, dur: +Math.max(1.5, dur - 1.6).toFixed(2) }];
  }
  scenesL[sid] = L;
}
const name = path.basename(dir).replace(/^\d{4}-\d{2}-\d{2}-/, "") || "video";
const prev = fs.existsSync("script.json") ? JSON.parse(fs.readFileSync("script.json", "utf8")) : {};
const script = {
  title: prev.title || name, source: "tu-lieu", canvas: SHORT ? "9:16" : "16:9", audio: voiceOut, captions: !!SET.phu_de,
  subs: cues.map((c) => ({ start: +c.start.toFixed(3), end: +c.end.toFixed(3), text: c.text })), scenes: sceneList,
};
fs.writeFileSync("script.json", JSON.stringify(script, null, 1));
fs.writeFileSync("assets/vo/words.json", JSON.stringify(words, null, 1));
fs.writeFileSync("scenes.json", JSON.stringify(scenesL, null, 1));
say(`script.json, scenes.json: ${N} cảnh · ${sceneList.map((s) => `${s.id} ${s.from.toFixed(1)}–${s.to.toFixed(1)}s`).slice(0, 6).join(" · ")}${N > 6 ? " · ..." : ""}`);

// ---------- compose, render, master ----------
const node = (script, args) => { const r = spawnSync("node", [path.join(here, script), ...args], { stdio: "inherit" }); if (r.status) fail(`${script} dừng với lỗi (xem dòng phía trên)`); };
node("compose.mjs", []);
if (argv.includes("--chuan-bi")) { say(`đã chuẩn bị xong (chưa xuất video). Xem thử: mở thư mục ${dir} rồi chạy  npx hyperframes preview`); process.exit(0); }
say(`đang xuất video (khoảng ${Math.max(1, Math.round((audioDur / 60) * 2))} phút, đừng tắt máy)...`);
const r = spawnSync("npx", ["--yes", "hyperframes", "render", "-f", "30", "-o", "renders/raw.mp4", "--quiet"], { stdio: "inherit", shell: true });
if (r.status || !fs.existsSync("renders/raw.mp4")) fail("xuất video (hyperframes render) không thành công: xem thông báo phía trên");
const outName = `renders/${name}${SHORT ? "-short" : ""}.mp4`;
const music = [path.join(channel, "brand/music", STYLE.music?.file || "nhac-kenh.mp3")].find((f) => SET.nhac_nen && fs.existsSync(f));
node("master.mjs", ["renders/raw.mp4", outName, "1.5", "--sfx", ".work/sfx.json", ...(music ? ["--music", music, "--music-from", opt("--music-from") || "0"] : [])]);
fs.rmSync("renders/raw.mp4", { force: true });
say(`XONG: ${path.join(dir, outName)}${music ? "" : SET.nhac_nen ? " (không có nhạc nền: chưa có brand/music/nhac-kenh.mp3)" : ""}`);
