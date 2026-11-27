// Vídeo promocional para Instagram (1080×1920, 30 fps) con «So Good to Be True».
// Se dibuja fotograma a fotograma: los visualizadores son los del diseño (clase Component), movidos por el
// espectro real de la canción, y la letra entra palabra a palabra con los tiempos de la transcripción.
// Necesita build/promo/console-clean.png (tools/promo-shots.js) y ffmpeg.
// Uso: electron web/video.js <salida.mp4>
const { app, BrowserWindow } = require('electron');
const fs = require('node:fs'); const path = require('node:path'); const { pathToFileURL } = require('node:url'); const { spawn } = require('node:child_process');
const root = path.join(__dirname, '..'); const u = f => pathToFileURL(path.join(root, f)).href; const F = 'web-diseno/unpacked/';
const OUT = process.argv[2] || path.join(__dirname, 'soniqus-reel.mp4');
const FPS = 30, DUR = 12.6, W = 1080, H = 1920;
const SONG = 'assets/Soniqus - So Good to Be True.mp3';
// Letra y tiempos (s) — transcripción automática de la canción, revisada a mano.
const L1 = [['This', 0.0], ['is', 0.6], ['too', 0.9], ['good', 1.24], ['to', 1.86], ['be', 2.18], ['true', 2.52]];
const L2 = [['So', 3.12], ['good', 3.72], ['to', 4.32], ['be', 4.64], ['true,', 4.96]];
const T_YEAH = 5.74, T_SO = 6.02, T_GOOD = 6.32, T_LOGO = 8.82;

const tpl = fs.readFileSync(path.join(root, F, 'template.html'), 'utf8');
const script = tpl.slice(tpl.indexOf('const COPY'), tpl.indexOf('</script>', tpl.indexOf('const COPY')));
const cls = script.slice(script.indexOf('class Component'));

const logo = (px, c, id = '') => `<div ${id} style="display:flex;align-items:baseline;font-family:'Unbounded';font-weight:900;font-size:${px}px;letter-spacing:-.04em;color:${c};line-height:1"><span class="ls">s</span><span class="lo" style="width:.74em;height:.61em;border-radius:50%;border:.1em solid ${c};box-sizing:border-box;margin:0 .025em;transform:translateY(.018em);flex:none;position:relative"><span style="position:absolute;inset:0;margin:auto;width:.26em;height:.26em;border-radius:50%;background:${c}"></span></span><span class="ln">niqus</span></div>`;
const word = (w, t, css) => `<span class="w" data-t="${t}" style="display:inline-block;${css}">${w}</span>`;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Unbounded';font-weight:100 900;src:url(${u(F + 'e4f4755c-e818-49da-b84f-6c2247198f5a.woff2')})}
@font-face{font-family:'JetBrains Mono';font-weight:100 900;src:url(${u(F + '1561d2e3-d78b-4d25-b547-a761abe8bd70.woff2')})}
*{box-sizing:border-box}
body{margin:0;width:${W}px;height:${H}px;position:relative;overflow:hidden;background:#0a0f5c;color:#eef0ff}
.abs{position:absolute;left:0;top:0}
.h{font-family:'Unbounded';font-weight:900;letter-spacing:-.055em;line-height:.9;text-shadow:0 6px 24px rgba(2,4,26,.75), 0 0 6px rgba(2,4,26,.6)}
.m{font-family:'JetBrains Mono';font-weight:700;letter-spacing:.14em}
.w{opacity:0;will-change:transform}
</style></head><body>
<canvas id="bg" class="abs" width="${W}" height="${H}"></canvas>
<div id="vign" class="abs" style="width:${W}px;height:${H}px;background:radial-gradient(90% 70% at 50% 45%, transparent 40%, rgba(2,4,26,.75) 100%)"></div>

<div id="s1" class="abs" style="width:${W}px;height:${H}px">
  <div style="position:absolute;left:0;right:0;top:210px;display:flex;justify-content:center">${logo(46, '#f4ff3a')}</div>
  <div class="h" style="position:absolute;left:70px;right:70px;top:520px;display:flex;flex-direction:column;gap:26px">
    <div style="font-size:128px">${word('This', 0.0, 'color:#eef0ff')} ${word('is', 0.6, 'color:#eef0ff')}</div>
    <div style="font-size:134px;white-space:nowrap">${word('too', 0.9, 'color:#f4ff3a')} ${word('good', 1.24, 'color:#f4ff3a')}</div>
    <div style="font-size:128px">${word('to', 1.86, 'color:#eef0ff')} ${word('be', 2.18, 'color:#eef0ff')}</div>
    <div style="font-size:236px">${word('true.', 2.52, 'color:#ff5fa2;font-style:italic')}</div>
  </div>
</div>

<div id="app" class="abs" style="width:${W}px;height:${H}px;opacity:0">
  <div id="stage" style="position:absolute;left:0;top:0;width:940px;height:946px;transform-origin:0 0">
    <img src="${u('build/promo/console-clean.png')}" style="position:absolute;left:0;top:0;width:940px">
    <div id="scrwrap" style="position:absolute;left:110px;top:116px;width:588px;height:340px;border-radius:22px;overflow:hidden;-webkit-mask-image:radial-gradient(circle 76px at 637.5px 274px, transparent 97%, #000 100%)">
      <canvas id="scr" width="1176" height="680" style="width:588px;height:340px;display:block;background:#060a33"></canvas>
      <div style="position:absolute;inset:0;box-shadow:inset 0 10px 30px rgba(0,0,0,.75);border-radius:22px;background:linear-gradient(155deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,.03) 30%, transparent 42%)"></div>
    </div>
    <div id="eq" style="position:absolute;left:108px;top:634px;width:610px;height:166px;border-radius:13px;background:radial-gradient(120% 120% at 50% 35%, #0e1566 0%, #060a33 55%, #02041a 100%)"></div>
  </div>
</div>

<div id="l2" class="abs h" style="left:60px;top:250px;width:960px;display:flex;flex-direction:column;gap:18px">
  <div style="font-size:172px">${word('So', 3.12, 'color:#f4ff3a')} ${word('good', 3.72, 'color:#f4ff3a')}</div>
  <div style="font-size:112px">${word('to', 4.32, 'color:#eef0ff')} ${word('be', 4.64, 'color:#eef0ff')} ${word('true,', 4.96, 'color:#ff5fa2;font-style:italic')}</div>
</div>

<div id="l3" class="abs" style="left:0;top:0;width:${W}px;height:${H}px">
  <span id="yeah" class="h" style="position:absolute;right:70px;top:236px;font-size:92px;background:#ff5fa2;color:#0a0f5c;padding:22px 40px 26px;border-radius:70px;text-shadow:none;opacity:0">yeah,</span>
  <div class="h" style="position:absolute;left:60px;top:440px;width:960px">
    <div id="so" style="font-size:150px;color:#eef0ff;opacity:0">so</div>
    <div id="good" style="color:#f4ff3a;opacity:0;white-space:nowrap;transform-origin:0 50%">good</div>
  </div>
  <div id="chips" style="position:absolute;left:60px;right:60px;top:1470px;display:flex;flex-wrap:wrap;gap:16px;justify-content:center">
    ${[['20-BAND EQ', '#f4ff3a', 6.5], ['EQ PRESETS', '#3cf2c8', 6.95], ['4 LIVE VISUALS', '#ff5fa2', 7.4], ['6 SKINS', '#f4ff3a', 7.85]].map(([s, c, t]) => `<span class="w m" data-t="${t}" style="display:inline-block;background:${c};color:#0a0f5c;font-size:30px;padding:14px 24px;border-radius:40px">${s}</span>`).join('')}
  </div>
</div>

<div id="s4" class="abs" style="width:${W}px;height:${H}px;opacity:0">
  <div id="waves" style="position:absolute;left:0;top:0"></div>
  <div id="lg" style="position:absolute;left:0;right:0;top:800px;display:flex;justify-content:center;transform-origin:50% 50%">
    <div style="position:relative">
      <div id="gl1" style="position:absolute;left:0;top:0;mix-blend-mode:screen;opacity:0">${logo(184, '#ff5fa2')}</div>
      <div id="gl2" style="position:absolute;left:0;top:0;mix-blend-mode:screen;opacity:0">${logo(184, '#3cf2c8')}</div>
      ${logo(184, '#f4ff3a', 'id="lgmain"')}
    </div>
  </div>
  <div id="tag" class="h" style="position:absolute;left:0;right:0;top:1060px;text-align:center;font-size:58px;font-weight:700;letter-spacing:-.03em;opacity:0">So good to be <span style="color:#ff5fa2;font-style:italic">true.</span></div>
  <div id="tag2" class="m" style="position:absolute;left:0;right:0;top:1176px;text-align:center;font-size:27px;color:#c9cdff;opacity:0">FREE · OPEN SOURCE · macOS</div>
  <div id="url" style="position:absolute;left:0;right:0;top:1270px;display:flex;justify-content:center;opacity:0"><span class="m" style="background:#f4ff3a;color:#0a0f5c;font-size:32px;padding:18px 34px;border-radius:50px;box-shadow:0 8px 0 #b9c400">SONIQUS.COM</span></div>
  <img id="nuv" src="${u('assets/nuvola-logo.png')}" style="position:absolute;left:50%;top:1560px;height:54px;transform:translateX(-50%);opacity:0">
</div>
<div id="flash" class="abs" style="width:${W}px;height:${H}px;background:#f4ff3a;opacity:0;pointer-events:none"></div>

<script>
const FPS = ${FPS}, T_YEAH = ${T_YEAH}, T_SO = ${T_SO}, T_GOOD = ${T_GOOD}, T_LOGO = ${T_LOGO};
const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, p) => a + (b - a) * p;
const eo = p => 1 - Math.pow(1 - p, 3), eio = p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const back = p => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
const seg = (t, a, b) => clamp((t - a) / (b - a));
let simT = 0; performance.now = () => simT * 1000;

class DCLogic { constructor() { this.props = {}; } setState() {} }
${cls}
const C = new Component();

// ---- audio: espectro y forma de onda por paso de simulación (imitando un AnalyserNode: fft 1024, suavizado .6) ----
let PCM = null, SR = 48000; const N = 1024, smoothL = new Float32Array(N / 2), smoothR = new Float32Array(N / 2);
const win = Float32Array.from({ length: N }, (_, i) => 0.42 - 0.5 * Math.cos(2 * Math.PI * i / N) + 0.08 * Math.cos(4 * Math.PI * i / N));
function fftMag(x) { // FFT radix-2 en sitio; devuelve magnitudes (N/2)
  const re = Float32Array.from(x), im = new Float32Array(N);
  for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; } }
  for (let len = 2; len <= N; len <<= 1) { const ang = -2 * Math.PI / len; for (let i = 0; i < N; i += len) for (let k = 0; k < len / 2; k++) { const wr = Math.cos(ang * k), wi = Math.sin(ang * k), a = i + k, b = a + len / 2; const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; } }
  const m = new Float32Array(N / 2); for (let i = 0; i < N / 2; i++) m[i] = Math.hypot(re[i], im[i]) / N; return m;
}
function analyse(ch, sm, t) {
  const end = Math.floor(t * SR), buf = new Float32Array(N), time = new Float32Array(N);
  for (let i = 0; i < N; i++) { const k = end - N + i; const v = k >= 0 && k < ch.length ? ch[k] : 0; time[i] = v; buf[i] = v * win[i]; }
  const m = fftMag(buf), bytes = new Float32Array(N / 2);
  for (let i = 0; i < N / 2; i++) { sm[i] = 0.6 * sm[i] + 0.4 * m[i]; const db = 20 * Math.log10(sm[i] || 1e-12); bytes[i] = clamp((db + 100) / 70) * 255; }
  return { bytes, time };
}
C.data = function () {
  const NB = 32, spec = new Array(NB).fill(0), L = new Array(128).fill(0), R = new Array(128).fill(0);
  if (PCM) {
    const a = analyse(PCM[0], smoothL, simT), b = analyse(PCM[1], smoothR, simT), n = N / 2;
    for (let i = 0; i < NB; i++) { const lo = Math.floor(Math.pow(n * 0.7, i / NB)), hi = Math.max(lo + 1, Math.floor(Math.pow(n * 0.7, (i + 1) / NB))); let s = 0; for (let j = lo; j < hi; j++) s += a.bytes[j] + b.bytes[j]; spec[i] = s / ((hi - lo) * 510); }
    const st = Math.floor(N / 128); for (let i = 0; i < 128; i++) { L[i] = clamp(a.time[i * st] * 1.6, -1, 1); R[i] = clamp(b.time[i * st] * 1.6, -1, 1); }
  }
  for (let i = 0; i < NB; i++) { this.sm[i] = spec[i] > this.sm[i] ? spec[i] : this.sm[i] * 0.88 + spec[i] * 0.12; spec[i] = this.sm[i]; }
  return { spec, L, R };
};
async function loadAudio(url) {
  const ac = new AudioContext({ sampleRate: 48000 }); const buf = await ac.decodeAudioData(await (await fetch(url)).arrayBuffer());
  SR = buf.sampleRate; PCM = [buf.getChannelData(0), buf.numberOfChannels > 1 ? buf.getChannelData(1) : buf.getChannelData(0)]; return buf.duration;
}

// ---- ecualizador en movimiento, sobre la pantalla de bandas de la captura ----
const eqEl = $('eq'), bands = [];
for (let i = 0; i < 20; i++) {
  const x = 23 + i * 29.68 - 9, col = document.createElement('div');
  col.style.cssText = 'position:absolute;top:12px;width:18px;height:130px;left:' + x + 'px';
  col.innerHTML = '<span style="position:absolute;left:7px;top:0;bottom:0;width:4px;border-radius:2px;background:#02041a;box-shadow:inset 0 1px 2px rgba(0,0,0,.8), 0 1px 0 rgba(255,255,255,.08)"></span><span style="position:absolute;left:3px;right:3px;top:50%;height:1px;background:#343ca8"></span><span class="f" style="position:absolute;left:7px;width:4px;background:#f4ff3a;border-radius:2px;box-shadow:0 0 8px rgba(244,255,58,.6)"></span><span class="k" style="position:absolute;left:0;width:18px;height:8px;margin-top:-4px;border-radius:3px;background:linear-gradient(180deg,#fff,#b9bdd6);box-shadow:inset 0 -1px 0 rgba(0,0,0,.25), 0 2px 4px rgba(0,0,0,.6)"></span><span style="position:absolute;left:-6px;width:30px;top:138px;text-align:center;font:500 9px JetBrains Mono;color:#8f96d6">' + (i + 1) + '</span>';
  eqEl.appendChild(col); bands.push({ f: col.querySelector('.f'), k: col.querySelector('.k'), v: 0 });
}
function drawEq(spec) {
  bands.forEach((b, i) => { const s = spec[Math.min(31, Math.round(i * 31 / 19))]; b.m = b.m == null ? s : b.m * 0.965 + s * 0.035; // cada banda baila alrededor de su propia media
    const target = clamp((s - b.m) * 70 + Math.sin(simT * 4 + i * 0.9) * 2, -12, 12); b.v += (target - b.v) * 0.35; const pos = ((12 - b.v) / 24) * 100; b.k.style.top = pos + '%'; b.f.style.top = Math.min(50, pos) + '%'; b.f.style.height = Math.abs(50 - pos) + '%'; });
}

// ---- fondos a pantalla completa ----
const bg = $('bg').getContext('2d'), scr = $('scr').getContext('2d');
function ripples(ctx, w, h, cx, cy, bass, t) {
  ctx.clearRect(0, 0, w, h);
  const R = Math.hypot(w, h) * 0.62, n = 10, dur = 4.2;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.6); g.addColorStop(0, 'rgba(43,59,255,' + (0.28 + bass * 0.3) + ')'); g.addColorStop(1, 'rgba(43,59,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const p = ((t / dur) + i / n) % 1, r = p * R, a = p < 0.12 ? p / 0.12 : 1 - (p - 0.12) / 0.88; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.strokeStyle = ['rgba(244,255,58,' + a * 0.6 + ')', 'rgba(43,59,255,' + a + ')', 'rgba(255,95,162,' + a * 0.5 + ')', 'rgba(60,242,200,' + a * 0.45 + ')'][i % 4]; ctx.lineWidth = 3 + bass * 5; ctx.stroke(); }
}

// ---- pasos de simulación (60 por segundo) y dibujo ----
let step = 0, cur = { spec: new Array(32).fill(0), L: [], R: [] };
function sim(t) {
  simT = t; cur = C.data();
  if (C.frame++ % 2 === 0) { C.hist.unshift(cur.spec.slice()); if (C.hist.length > 24) C.hist.pop(); }
  const bass = (cur.spec[0] + cur.spec[1] + cur.spec[2]) / 3;
  if (t < 3.2) { bg.setTransform(1, 0, 0, 1, 0, 0); C.drawHalo(bg, ${W}, ${H}, cur); }
  else if (t >= T_LOGO - 0.15) { bg.setTransform(1, 0, 0, 1, 0, 0); ripples(bg, ${W}, ${H}, LOGO_O[0], LOGO_O[1], bass, t); }
  else { bg.setTransform(1, 0, 0, 1, 0, 0); ripples(bg, ${W}, ${H}, 540, 1100, bass, t); }
  if (t >= 3.0 && t < T_LOGO + 0.1) { scr.setTransform(2, 0, 0, 2, 0, 0); if (t < T_YEAH) C.draw3d(scr, 588, 340); else C.drawFly(scr, 588, 340); drawEq(cur.spec); }
  return bass;
}
let LOGO_O = [540, 890];

function pop(el, t, dur = 0.24, rot = -7) {
  const tw = +el.dataset.t, p = seg(t, tw, tw + dur);
  if (t < tw) { el.style.opacity = 0; return; }
  el.style.opacity = 1; el.style.transform = 'scale(' + (1.55 - 0.55 * back(p)) + ') rotate(' + (1 - eo(p)) * rot + 'deg)';
}
const words1 = [...document.querySelectorAll('#s1 .w')], words2 = [...document.querySelectorAll('#l2 .w')], chips = [...document.querySelectorAll('#chips .w')];
const waves = $('waves'); const WCOL = ['#f4ff3a', '#2b3bff', '#ff5fa2', '#3cf2c8', '#f4ff3a', '#eef0ff'];
WCOL.forEach((c, i) => { const s = document.createElement('span'); s.style.cssText = 'position:absolute;width:2600px;height:2600px;margin:-1300px 0 0 -1300px;border-radius:50%;border:10px solid ' + c + ';opacity:0'; waves.appendChild(s); });

function frame(f) {
  const t = f / FPS; let bass = 0;
  for (; step <= Math.round(t * 60); step++) bass = sim(step / 60);
  // --- escena 1: letra sobre Halo ---
  const out1 = seg(t, 2.98, 3.14);
  $('s1').style.opacity = t < 3.14 ? 1 - out1 : 0; $('s1').style.transform = 'scale(' + (1 + out1 * 0.5) + ')'; $('s1').style.transformOrigin = '50% 45%';
  words1.forEach(w => pop(w, t));
  // --- escenas 2 y 3: la app con el visual y el ecualizador vivos ---
  const in2 = seg(t, 3.1, 3.62), cam = eio(seg(t, 5.55, 6.2)), out3 = seg(t, T_LOGO - 0.16, T_LOGO);
  const K3 = 1.42, k = lerp(1.256, K3, cam), tx = lerp(-50.5, 540 - 470 * K3, cam), ty = lerp(560, 1160 - 695 * K3, cam) + (1 - back(in2)) * 1500;
  $('app').style.opacity = t >= 3.1 && t < T_LOGO ? 1 - out3 : 0;
  $('stage').style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + (k * (1 + out3 * 0.25)) + ')';
  $('app').style.filter = out3 > 0 ? 'blur(' + out3 * 14 + 'px)' : 'none';
  const out2 = seg(t, 5.5, 5.72);
  $('l2').style.opacity = t >= 3.1 && t < 5.72 ? 1 - out2 : 0; $('l2').style.transform = 'translateX(' + (-out2 * 140) + 'px)';
  words2.forEach(w => pop(w, t));
  // --- escena 3: «yeah, so good» + etiquetas ---
  const l3 = t >= T_YEAH - 0.02 && t < T_LOGO; $('l3').style.opacity = l3 ? 1 - out3 : 0;
  const py = seg(t, T_YEAH, T_YEAH + 0.22); $('yeah').style.opacity = t >= T_YEAH ? 1 : 0; $('yeah').style.transform = 'rotate(' + (8 + (1 - eo(py)) * 20) + 'deg) scale(' + (1.6 - 0.6 * back(py)) + ')';
  const ps = seg(t, T_SO, T_SO + 0.22); $('so').style.opacity = t >= T_SO ? 1 : 0; $('so').style.transform = 'scale(' + (1.5 - 0.5 * back(ps)) + ')'; $('so').style.transformOrigin = '0 50%';
  const g = $('good'), pg = seg(t, T_GOOD, T_GOOD + 0.22);
  if (t >= T_GOOD) { const n = 2 + Math.min(8, Math.floor((t - T_GOOD) / 0.27)); g.textContent = 'g' + 'o'.repeat(n) + 'd'; g.style.fontSize = Math.min(210, 940 / ((n + 2) * 0.9)) + 'px'; g.style.opacity = 1; g.style.transform = 'scale(' + (1.4 - 0.4 * back(pg)) * (1 + bass * 0.04) + ')'; } else g.style.opacity = 0;
  chips.forEach((c, i) => pop(c, t, 0.22, i % 2 ? 6 : -6));
  // --- escena 4: logo ---
  const u4 = t - T_LOGO; $('s4').style.opacity = u4 >= 0 ? 1 : 0; $('vign').style.opacity = u4 >= 0 ? 0.6 : 1;
  $('flash').style.opacity = u4 >= 0 ? Math.max(0, 0.85 - u4 / 0.28) : (t >= 3.08 && t < 3.3 ? Math.max(0, 0.5 - Math.abs(t - 3.13) / 0.18) : 0);
  if (u4 >= 0) {
    const main = $('lgmain'), o = main.querySelector('.lo'), s = main.querySelector('.ls'), nq = main.querySelector('.ln');
    const po = seg(u4, 0, 0.42), pl = eo(seg(u4, 0.16, 0.62));
    o.style.transform = 'translateY(.018em) scale(' + (u4 < 0.42 ? Math.max(0, back(po)) * 1 : 1 + Math.sin((u4 - 0.42) * 2.6) * 0.035) + ')';
    o.style.boxShadow = '0 0 ' + (40 + Math.sin(u4 * 2.6) * 22 + (1 - po) * 120) + 'px rgba(244,255,58,' + (0.45 + (1 - po) * 0.5) + ')';
    s.style.clipPath = 'inset(-20% 0 -20% ' + (1 - pl) * 100 + '%)'; s.style.transform = 'translateX(' + (1 - pl) * 90 + 'px)'; s.style.filter = 'blur(' + (1 - pl) * 14 + 'px)';
    nq.style.clipPath = 'inset(-20% ' + (1 - pl) * 100 + '% -30% 0)'; nq.style.transform = 'translateX(' + (1 - pl) * -150 + 'px)'; nq.style.filter = 'blur(' + (1 - pl) * 14 + 'px)'; nq.style.display = s.style.display = 'inline-block';
    $('lg').style.transform = 'scale(' + (1 + Math.sin(Math.max(0, u4 - 0.6) * 1.9) * 0.012) + ')';
    const r = o.getBoundingClientRect(); LOGO_O = [r.left + r.width / 2, r.top + r.height / 2]; waves.style.transform = 'translate(' + LOGO_O[0] + 'px,' + LOGO_O[1] + 'px)';
    [...waves.children].forEach((w, i) => { const p = seg(u4, i * 0.07, i * 0.07 + 1.1); w.style.opacity = p > 0 && p < 1 ? (1 - p) * 0.9 : 0; w.style.transform = 'scale(' + (0.02 + eo(p) * 0.98) + ')'; });
    // destello cromático mientras se forma
    const gp = seg(u4, 0.12, 0.7), fl = gp > 0 && gp < 1 ? (Math.sin(u4 * 90) > -0.2 ? 1 : 0.25) * (1 - gp) : 0;
    [['gl1', -1], ['gl2', 1]].forEach(([id, d]) => { const e = $(id); e.style.opacity = fl * 0.9; e.style.transform = 'translate(' + d * (1 - gp) * 22 + 'px,' + d * (1 - gp) * -6 + 'px)'; e.querySelector('.ls').style.clipPath = s.style.clipPath; e.querySelector('.ln').style.clipPath = nq.style.clipPath; e.querySelector('.ls').style.display = e.querySelector('.ln').style.display = 'inline-block'; e.querySelector('.ls').style.transform = s.style.transform; e.querySelector('.ln').style.transform = nq.style.transform; e.querySelector('.lo').style.transform = o.style.transform; });
    const up = (id, a, dy = 40) => { const p = eo(seg(u4, a, a + 0.5)); const e = $(id); e.style.opacity = p; if (id !== 'nuv') e.style.transform = 'translateY(' + (1 - p) * dy + 'px)'; };
    up('tag', 0.9); up('tag2', 1.2); up('url', 1.45); up('nuv', 1.8);
  }
  return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(t))));
}
window.ready = Promise.all([document.fonts.ready, loadAudio(${JSON.stringify(u(SONG))}), ...[...document.images].map(i => i.decode().catch(() => 0))]).then(x => x[1]);
</script></body></html>`;

app.on('window-all-closed', () => {}); app.dock && app.dock.hide();
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: W, height: H, show: false, useContentSize: true, webPreferences: { offscreen: true, webSecurity: false, backgroundThrottling: false } });
  win.webContents.setAudioMuted(true); win.webContents.setFrameRate(60);
  const file = path.join(__dirname, '_video.html'); fs.writeFileSync(file, html);
  const errs = []; win.webContents.on('console-message', (e) => { if (e.level === 'error' || e.level === 3) errs.push(e.message); });
  await win.loadFile(file);
  const dur = await win.webContents.executeJavaScript('window.ready');
  const only = process.env.VIDEO_STILLS; // p. ej. VIDEO_STILLS=1.5,4.2,7,9.2,11 → solo fotogramas sueltos
  if (only) {
    const dir = path.dirname(OUT);
    const times = only.split(',').map(Number).sort((a, b) => a - b);
    for (const t of times) { await win.webContents.executeJavaScript(`frame(${Math.round(t * FPS)})`); fs.writeFileSync(path.join(dir, `still-${String(t).replace('.', '_')}.png`), (await win.webContents.capturePage()).toPNG()); }
  } else {
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-i', path.join(root, SONG), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '15', '-preset', 'slow', '-r', String(FPS), '-c:a', 'aac', '-b:a', '256k', '-af', 'apad', '-t', String(DUR), '-movflags', '+faststart', OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = 0; f < Math.round(FPS * DUR); f++) {
      await win.webContents.executeJavaScript(`frame(${f})`);
      const png = (await win.webContents.capturePage()).toPNG();
      if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  fs.rmSync(file);
  console.log('hecho', OUT, 'audio', dur.toFixed(2) + 's', 'errores', JSON.stringify(errs.slice(0, 5)));
  app.exit(0);
});
