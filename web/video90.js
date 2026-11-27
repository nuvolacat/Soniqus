// Vídeo promocional para Instagram, versión «anuncio noventero» (1080×1920, 30 fps) con «So Good to Be True»:
// producto protagonista sobre un fondo liso, letra en mayúsculas que entra barrida, muro de letra y cierre con el logo.
// Se dibuja fotograma a fotograma: los visualizadores son los del diseño (clase Component), movidos por el
// espectro real de la canción, y la letra entra palabra a palabra con los tiempos de la transcripción.
// Necesita las capturas de build/promo/ (tools/promo-shots.js) y ffmpeg.
// Uso: electron web/video.js <salida.mp4>
const { app, BrowserWindow } = require('electron');
const fs = require('node:fs'); const path = require('node:path'); const { pathToFileURL } = require('node:url'); const { spawn } = require('node:child_process');
const root = path.join(__dirname, '..'); const u = f => pathToFileURL(path.join(root, f)).href; const F = 'web-diseno/unpacked/';
const OUT = process.argv[2] || path.join(__dirname, 'soniqus-reel-90.mp4');
const FPS = 30, DUR = 12.6, W = 1080, H = 1920;
const VLANG = process.env.VIDEO_LANG || 'en'; // en | es | ca — solo cambia el texto del cierre y el crédito, y el idioma de la interfaz capturada
const PROMO = VLANG === 'ca' ? 'build/promo-ca/' : 'build/promo/';
const VT = { en: ['FREE · OPEN SOURCE · macOS', 'BY SONIQUS'], es: ['GRATIS · CÓDIGO ABIERTO · macOS', 'DE SONIQUS'], ca: ['GRATIS · CODI OBERT · macOS', 'DE SONIQUS'] }[VLANG];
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

const prod = (file, id, w) => `<div id="${id}" class="prod" style="position:absolute;left:0;top:0;width:500px;height:840px;transform-origin:50% 50%;opacity:0"><img src="${u(PROMO + file)}" style="position:absolute;left:0;top:0;width:500px"><canvas class="mid" width="504" height="504" style="position:absolute;left:124px;top:74px;width:252px;height:252px;border-radius:50%;background:#060a33"></canvas><div style="position:absolute;left:124px;top:74px;width:252px;height:252px;border-radius:50%;box-shadow:inset 0 10px 30px rgba(0,0,0,.75);background:linear-gradient(155deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,.03) 30%, transparent 42%)"></div></div>`;
const consoleStage = id => `<div id="${id}" style="position:absolute;left:0;top:0;width:940px;height:946px;transform-origin:50% 50%;opacity:0">
    <img src="${u(PROMO + 'console-clean.png')}" style="position:absolute;left:0;top:0;width:940px">
    <div style="position:absolute;left:110px;top:116px;width:588px;height:340px;border-radius:22px;overflow:hidden;-webkit-mask-image:radial-gradient(circle 76px at 637.5px 274px, transparent 97%, #000 100%)">
      <canvas class="scr" width="1176" height="680" style="width:588px;height:340px;display:block;background:#060a33"></canvas>
      <div style="position:absolute;inset:0;box-shadow:inset 0 10px 30px rgba(0,0,0,.75);border-radius:22px;background:linear-gradient(155deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,.03) 30%, transparent 42%)"></div>
    </div>
    <div class="eq" style="position:absolute;left:108px;top:634px;width:610px;height:166px;border-radius:13px;background:radial-gradient(120% 120% at 50% 35%, #0e1566 0%, #060a33 55%, #02041a 100%)"></div>
  </div>`;
const line = (txt, fit, css = '') => `<div class="fit" data-fit="${fit}" style="white-space:nowrap;${css}">${txt}</div>`;
const W1 = (w, t) => `<span class="w" data-t="${t}" style="display:inline-block">${w}</span>`;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Unbounded';font-weight:100 900;src:url(${u(F + 'e4f4755c-e818-49da-b84f-6c2247198f5a.woff2')})}
@font-face{font-family:'JetBrains Mono';font-weight:100 900;src:url(${u(F + '1561d2e3-d78b-4d25-b547-a761abe8bd70.woff2')})}
*{box-sizing:border-box}
body{margin:0;width:${W}px;height:${H}px;position:relative;overflow:hidden;background:#0a0f5c;color:#fff}
.abs{position:absolute;left:0;top:0;width:${W}px;height:${H}px}
.h{font-family:'Unbounded';font-weight:900;letter-spacing:-.045em;line-height:.92;text-transform:uppercase;color:#fff}
.m{font-family:'JetBrains Mono';font-weight:700;letter-spacing:.14em}
.w{opacity:0}
</style></head><body>
<!-- plató: un solo color, con luz arriba y suelo abajo -->
<div class="abs" style="background:radial-gradient(120% 70% at 28% 8%, #2a35c2 0%, #1620a0 26%, #0a0f5c 62%, #060a33 100%)"></div>
<div id="floor" class="abs" style="top:1330px;height:590px;background:linear-gradient(180deg, rgba(43,59,255,.30) 0%, rgba(10,15,92,.0) 60%);border-top:2px solid rgba(143,150,214,.22)"></div>
<div id="shadow" style="position:absolute;left:190px;top:1690px;width:700px;height:90px;border-radius:50%;background:radial-gradient(closest-side, rgba(2,4,26,.75), rgba(2,4,26,0));opacity:0"></div>

<div id="brand" class="abs" style="opacity:0"><span class="h" style="position:absolute;left:64px;top:214px;font-size:30px;letter-spacing:.02em">soniqus</span>
  <span class="m" style="position:absolute;right:60px;bottom:250px;font-size:18px;line-height:1.5;text-align:right;color:rgba(255,255,255,.8)">“SO GOOD TO BE TRUE”<br>${VT[1]}</span></div>

<div id="prods" class="abs">${prod('compact.png', 'pA')}${prod('compact-azul.png', 'pB')}${prod('compact-amarillo.png', 'pC')}${prod('compact-grafito.png', 'pD')}${consoleStage('cons')}</div>

<div id="l1" class="abs h" style="left:64px;top:300px;width:952px;display:flex;flex-direction:column;gap:10px;font-size:118px">
  <div style="white-space:nowrap">${W1('This', 0.0)} ${W1('is', 0.6)}</div>
  <div style="white-space:nowrap">${W1('too', 0.9)} ${W1('good', 1.24)}</div>
  <div style="white-space:nowrap;font-size:104px">${W1('to', 1.86)} ${W1('be', 2.18)} ${W1('true', 2.52)}</div>
</div>

<div id="l2" class="abs h" style="left:64px;top:290px;width:952px;height:330px">
  ${[['So', 3.12], ['good', 3.72], ['to be', 4.32], ['true', 4.96]].map(([w, t]) => `<div class="big" data-t="${t}" style="position:absolute;left:0;top:0;white-space:nowrap;opacity:0;transform-origin:0 50%">${w}</div>`).join('')}
</div>

<div id="l3" class="abs">
  <div id="yeah" class="h" style="position:absolute;left:64px;top:258px;font-size:64px;opacity:0">yeah,</div>
  <div id="so" class="h" style="position:absolute;left:64px;top:336px;font-size:128px;opacity:0;transform-origin:0 50%">so</div>
  <div id="good" class="h" style="position:absolute;left:64px;top:462px;height:170px;display:flex;align-items:center;opacity:0;white-space:nowrap;transform-origin:0 50%">good</div>
</div>

<!-- muro de letra -->
<div id="wall" class="abs" style="background:radial-gradient(120% 70% at 28% 8%, #2a35c2 0%, #1620a0 26%, #0a0f5c 62%, #060a33 100%);opacity:0">
  <div class="h" style="position:absolute;left:60px;top:270px;width:960px;display:flex;flex-direction:column;gap:6px;line-height:.9">
    ${[['This is', ''], ['too good', ''], ['to be true', ''], ['So good', ''], ['to be true', ''], ['yeah, so', ''], ['gooooood', 'color:#f4ff3a']].map(([s, c], i) => `<div class="wl fit" data-fit="960" data-i="${i}" style="white-space:nowrap;align-self:flex-start;opacity:0;transform-origin:0 50%;${c}">${s}</div>`).join('')}
  </div>
</div>

<!-- cierre -->
<div id="s4" class="abs" style="opacity:0">
  <div id="waves" style="position:absolute;left:0;top:0"></div>
  <div id="lg" style="position:absolute;left:0;right:0;top:300px;display:flex;justify-content:center;transform-origin:50% 50%">
    <div style="position:relative">
      <div id="gl1" style="position:absolute;left:0;top:0;mix-blend-mode:screen;opacity:0">${logo(168, '#ff5fa2')}</div>
      <div id="gl2" style="position:absolute;left:0;top:0;mix-blend-mode:screen;opacity:0">${logo(168, '#3cf2c8')}</div>
      ${logo(168, '#f4ff3a', 'id="lgmain"')}
    </div>
  </div>
  <div id="tag" class="h" style="position:absolute;left:0;right:0;top:520px;text-align:center;font-size:50px;opacity:0">So good to be true.</div>
  <div id="url" style="position:absolute;left:0;right:0;top:1596px;display:flex;justify-content:center;opacity:0"><span class="m" style="background:#f4ff3a;color:#0a0f5c;font-size:30px;padding:16px 32px;border-radius:50px;box-shadow:0 8px 0 #b9c400">SONIQUS.COM</span></div>
  <div id="tag2" class="m" style="position:absolute;left:0;right:0;top:612px;text-align:center;font-size:24px;color:rgba(255,255,255,.85);opacity:0">${VT[0]}</div>
  <img id="nuv" src="${u('assets/nuvola-logo.png')}" style="position:absolute;left:50%;top:1700px;height:46px;transform:translateX(-50%);opacity:0">
</div>
<div id="flash" class="abs" style="background:#fff;opacity:0;pointer-events:none"></div>

<script>
const FPS = ${FPS}, T_YEAH = ${T_YEAH}, T_SO = ${T_SO}, T_GOOD = ${T_GOOD}, T_LOGO = ${T_LOGO}, T_WALL = 7.62;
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
// ---- ecualizador en movimiento, sobre la pantalla de bandas de la consola ----
const eqEl = document.querySelector('.eq'), bands = [];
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
// ---- visuales: uno maestro para las pantallas redondas del compacto y otro para la consola ----
const master = document.createElement('canvas'); master.width = master.height = 504; const mctx = master.getContext('2d');
const mids = [...document.querySelectorAll('canvas.mid')].map(c => c.getContext('2d')), scr = document.querySelector('canvas.scr').getContext('2d');
let step = 0, cur = { spec: new Array(32).fill(0), L: [], R: [] }, bass = 0;
function sim(t) {
  simT = t; cur = C.data();
  if (C.frame++ % 2 === 0) { C.hist.unshift(cur.spec.slice()); if (C.hist.length > 24) C.hist.pop(); }
  bass = (cur.spec[0] + cur.spec[1] + cur.spec[2]) / 3;
  mctx.setTransform(2, 0, 0, 2, 0, 0);
  if (t < 3.1 || t >= T_LOGO - 0.1) C.drawOndas(mctx, 252, 252, cur); else if (t < 4.3) C.draw3d(mctx, 252, 252); else C.drawHalo(mctx, 252, 252, cur);
  scr.setTransform(2, 0, 0, 2, 0, 0); if (t < T_YEAH) C.draw3d(scr, 588, 340); else if (t < T_LOGO) C.drawFly(scr, 588, 340); else C.draw3d(scr, 588, 340);
  drawEq(cur.spec);
}
// ajusta el cuerpo de cada línea a su ancho (como los titulares del anuncio)
function fit(el, max, cap = 400) { el.style.fontSize = '100px'; const w = el.scrollWidth || el.getBoundingClientRect().width; el.style.fontSize = Math.min(cap, 100 * max / w) + 'px'; }
// entrada barrida: llega desde la izquierda, estirada y desenfocada
function wipe(el, t, tw, dur = 0.2) {
  if (t < tw) { el.style.opacity = 0; return 0; }
  const p = eo(seg(t, tw, tw + dur)); el.style.opacity = 1;
  el.style.transform = 'translateX(' + (1 - p) * -90 + 'px) scaleX(' + (1 + (1 - p) * 0.9) + ')'; el.style.filter = p < 1 ? 'blur(' + (1 - p) * 16 + 'px)' : 'none'; el.style.transformOrigin = '0 50%';
  return p;
}
const place = (el, cx, cy, k, ry = 0, rx = 0, rz = 0, op = 1) => { const bw = el.offsetWidth, bh = el.offsetHeight; el.style.opacity = op; el.style.transform = 'translate(' + (cx - bw / 2) + 'px,' + (cy - bh / 2) + 'px) perspective(1700px) rotateY(' + ry + 'deg) rotateX(' + rx + 'deg) rotateZ(' + rz + 'deg) scale(' + k + ')'; };
const hide = el => { el.style.opacity = 0; };
const words1 = [...document.querySelectorAll('#l1 .w')], bigs = [...document.querySelectorAll('#l2 .big')], wls = [...document.querySelectorAll('.wl')];
const pA = $('pA'), pB = $('pB'), pC = $('pC'), pD = $('pD'), cons = $('cons');
const waves = $('waves'); ['#f4ff3a', '#ffffff', '#ff5fa2', '#3cf2c8', '#f4ff3a', '#2b3bff'].forEach(c => { const s = document.createElement('span'); s.style.cssText = 'position:absolute;width:2600px;height:2600px;margin:-1300px 0 0 -1300px;border-radius:50%;border:10px solid ' + c + ';opacity:0'; waves.appendChild(s); });
let LOGO_O = [540, 380];
function init() { bigs.forEach(b => fit(b, 940, 330)); document.querySelectorAll('.fit').forEach(e => fit(e, +e.dataset.fit, 260)); }

function frame(f) {
  const t = f / FPS;
  for (; step <= Math.round(t * 60); step++) sim(step / 60);
  mids.forEach(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 504, 504); c.drawImage(master, 0, 0); });
  const float = Math.sin(t * 1.7) * 10, u4 = t - T_LOGO, wall = t >= T_WALL && u4 < 0;
  $('brand').style.opacity = t < T_WALL ? 1 : 0;
  $('floor').style.opacity = u4 >= 0 ? 0.5 : 1;
  // --- plano 1 (0–3,1 s): el compacto protagonista, la letra arriba ---
  words1.forEach(w => wipe(w, t, +w.dataset.t)); $('l1').style.opacity = t < 3.08 ? 1 : 0;
  // --- plano 2 (3,1–5,7 s): una palabra enorme por corte, cambiando de producto como las latas ---
  bigs.forEach((b, i) => { const tw = +b.dataset.t, nx = i < 3 ? +bigs[i + 1].dataset.t : 5.7; if (t >= tw && t < nx) wipe(b, t, tw, 0.16); else b.style.opacity = 0; });
  [pA, pB, pC, pD, cons].forEach(hide); $('shadow').style.opacity = 0;
  const cut = (el, a, b, cx, cy, k, ry0) => { if (t < a || t >= b) return; const p = eo(seg(t, a, a + 0.28)); place(el, cx, cy + float, k * (0.9 + 0.1 * back(seg(t, a, a + 0.28))), lerp(ry0, ry0 * -0.25, p) + Math.sin(t * 1.1) * 3, 4, 0, 1); $('shadow').style.opacity = 0.9; };
  if (t < 3.12) { const p = seg(t, 0, 3.1); place(pA, 540, 1215 + float, lerp(1.3, 1.42, p), lerp(-26, -6, eo(p)), 5, lerp(-3, 0, p), 1); $('shadow').style.opacity = 0.9; }
  cut(pA, 3.12, 3.72, 540, 1215, 1.38, 30);
  if (t >= 3.72 && t < 4.32) { const p = eo(seg(t, 3.72, 4.0)); place(cons, 540, 1190 + float, 1.02 * (0.9 + 0.1 * back(seg(t, 3.72, 4.0))), lerp(-24, 8, p), 6, 0, 1); $('shadow').style.opacity = 0.9; }
  cut(pB, 4.32, 4.96, 540, 1215, 1.38, -30);
  cut(pC, 4.96, T_YEAH, 540, 1215, 1.38, 30);
  // --- plano 3 (5,7–7,6 s): primer plano de la consola con el ecualizador bailando; «SO GOOOOD» se estira ---
  if (t >= T_YEAH && t < T_WALL + 0.2) { const p = eio(seg(t, T_YEAH, T_WALL)); place(cons, lerp(560, 530, p), lerp(1235, 1262, p) + float * 0.5, lerp(1.16, 1.3, p), lerp(14, -9, p), lerp(7, 3, p), lerp(2, -2, p), 1); }
  $('l3').style.opacity = t >= T_YEAH && t < T_WALL ? 1 : 0;
  wipe($('yeah'), t, T_YEAH, 0.16); wipe($('so'), t, T_SO, 0.16);
  const g = $('good');
  if (t >= T_GOOD) { const n = 2 + Math.min(7, Math.floor((t - T_GOOD) / 0.17)); g.textContent = 'g' + 'o'.repeat(n) + 'd'; fit(g, 952, 190); wipe(g, t, T_GOOD, 0.16); } else g.style.opacity = 0;
  // --- muro de letra (7,6–8,8 s) ---
  $('wall').style.opacity = wall ? 1 : 0;
  if (wall) wls.forEach((w, i) => { const p = wipe(w, t, T_WALL + i * 0.13, 0.14); if (i === 6 && p > 0) w.style.transform += ' scale(' + (1 + bass * 0.03) + ')'; });
  // --- cierre: logo + las dos interfaces ---
  $('s4').style.opacity = u4 >= 0 ? 1 : 0;
  $('flash').style.opacity = u4 >= 0 ? Math.max(0, 0.9 - u4 / 0.25) : 0;
  if (u4 >= 0) {
    const main = $('lgmain'), o = main.querySelector('.lo'), s = main.querySelector('.ls'), nq = main.querySelector('.ln');
    const po = seg(u4, 0, 0.42), pl = eo(seg(u4, 0.16, 0.62));
    o.style.transform = 'translateY(.018em) scale(' + (u4 < 0.42 ? Math.max(0, back(po)) : 1 + Math.sin((u4 - 0.42) * 2.6) * 0.035) + ')';
    o.style.boxShadow = '0 0 ' + (36 + Math.sin(u4 * 2.6) * 20 + (1 - po) * 120) + 'px rgba(244,255,58,' + (0.4 + (1 - po) * 0.5) + ')';
    s.style.display = nq.style.display = 'inline-block';
    s.style.clipPath = 'inset(-20% 0 -20% ' + (1 - pl) * 100 + '%)'; s.style.transform = 'translateX(' + (1 - pl) * 90 + 'px)'; s.style.filter = 'blur(' + (1 - pl) * 14 + 'px)';
    nq.style.clipPath = 'inset(-20% ' + (1 - pl) * 100 + '% -30% 0)'; nq.style.transform = 'translateX(' + (1 - pl) * -150 + 'px)'; nq.style.filter = 'blur(' + (1 - pl) * 14 + 'px)';
    $('lg').style.transform = 'scale(' + (1 + Math.sin(Math.max(0, u4 - 0.6) * 1.9) * 0.012) + ')';
    const r = o.getBoundingClientRect(); LOGO_O = [r.left + r.width / 2, r.top + r.height / 2]; waves.style.transform = 'translate(' + LOGO_O[0] + 'px,' + LOGO_O[1] + 'px)';
    [...waves.children].forEach((w, i) => { const p = seg(u4, i * 0.07, i * 0.07 + 1.1); w.style.opacity = p > 0 && p < 1 ? (1 - p) * 0.9 : 0; w.style.transform = 'scale(' + (0.02 + eo(p) * 0.98) + ')'; });
    const gp = seg(u4, 0.12, 0.7), fl = gp > 0 && gp < 1 ? (Math.sin(u4 * 90) > -0.2 ? 1 : 0.25) * (1 - gp) : 0;
    [['gl1', -1], ['gl2', 1]].forEach(([id, d]) => { const e = $(id); e.style.opacity = fl * 0.9; e.style.transform = 'translate(' + d * (1 - gp) * 22 + 'px,' + d * (1 - gp) * -6 + 'px)'; const es = e.querySelector('.ls'), en = e.querySelector('.ln'); es.style.display = en.style.display = 'inline-block'; es.style.clipPath = s.style.clipPath; en.style.clipPath = nq.style.clipPath; es.style.transform = s.style.transform; en.style.transform = nq.style.transform; e.querySelector('.lo').style.transform = o.style.transform; });
    const up = (id, a) => { const p = eo(seg(u4, a, a + 0.45)); const e = $(id); e.style.opacity = p; if (id !== 'nuv') e.style.transform = 'translateY(' + (1 - p) * 36 + 'px)'; };
    up('tag', 0.75); up('tag2', 1.0); up('url', 1.5); up('nuv', 1.8);
    // los productos suben desde abajo, como el bodegón final
    const rise = (el, a, cx, cy, k, ry, rz) => { const p = back(seg(u4, a, a + 0.6)); if (u4 < a) return hide(el); place(el, cx, cy + (1 - p) * 1100 + Math.sin(t * 1.5 + cx) * 5, k, ry, 3, rz, 1); };
    pA.style.zIndex = pC.style.zIndex = 3; rise(cons, 0.35, 540, 1045, 0.86, 0, 0); rise(pA, 0.55, 215, 1322, 0.72, 16, -6); rise(pC, 0.7, 865, 1322, 0.72, -16, 6);
    $('shadow').style.opacity = seg(u4, 0.5, 1.0) * 0.8;
  }
  return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(t))));
}
window.ready = Promise.all([document.fonts.ready, loadAudio(${JSON.stringify(u(SONG))}), ...[...document.images].map(i => i.decode().catch(() => 0))]).then(x => { init(); return x[1]; });
</script></body></html>`;

app.on('window-all-closed', () => {}); app.dock && app.dock.hide();
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: W, height: H, show: false, useContentSize: true, webPreferences: { offscreen: true, webSecurity: false, backgroundThrottling: false } });
  win.webContents.setAudioMuted(true); win.webContents.setFrameRate(60);
  const file = path.join(__dirname, '_video90.html'); fs.writeFileSync(file, html);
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
