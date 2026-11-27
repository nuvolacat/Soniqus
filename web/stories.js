// Historias de Instagram en castellano (1080×1920), con el estilo del vídeo: plató azul, titulares en mayúsculas
// y el producto de protagonista. Cuatro con ventajas del reproductor y una quinta con la dirección de la web.
// Necesita las capturas de build/promo/ (tools/promo-shots.js). Uso: electron web/stories.js [carpeta de salida]
const { app, BrowserWindow } = require('electron');
const fs = require('node:fs'); const path = require('node:path'); const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..'), out = process.argv[2] || path.join(__dirname, 'ig-opciones');
const u = f => pathToFileURL(path.join(root, f)).href; const F = 'web-diseno/unpacked/';
const W = 1080, H = 1920;
const LANG = process.env.STORY_LANG || 'es'; // es | ca
const PROMO = LANG === 'ca' ? 'build/promo-ca/' : 'build/promo/';
const TX = {
  es: { h1: ['El reproductor', 'que echabas', 'de menos'], b1: ['Gratis', 'Sin anuncios', 'Sin cuenta', 'Código abierto'],
    h2: ['Tu música,', 'pero la', 'puedes ver'], c2: ['4 VISUALES EN VIVO', 'BAILAN CON EL AUDIO REAL', 'UN CLIC Y PANTALLA LIMPIA'],
    h3: ['Suena', 'como tú', 'quieras'], c3: ['ECUALIZADOR DE 20 BANDAS', '12 PRESETS Y LOS TUYOS', 'AMPLI · BALANCE · TONO'],
    h4: ['Vístelo', 'a tu', 'manera'], c4: ['6 ASPECTOS', 'MP3 · FLAC · OGG · WAV · M4A', 'EDITOR DE ETIQUETAS ID3', 'LISTAS ARRASTRANDO'],
    h5: ['Descárgalo', 'gratis'], f5: 'PARA macOS · CÓDIGO ABIERTO', file: 'historia' },
  ca: { h1: ['El reproductor', 'que trobaves', 'a faltar'], b1: ['Gratis', 'Sense anuncis', 'Sense compte', 'Codi obert'],
    h2: ['La teva música,', 'però la', 'pots veure'], c2: ['4 VISUALS EN DIRECTE', 'BALLEN AMB L’ÀUDIO REAL', 'UN CLIC I PANTALLA NETA'],
    h3: ['Sona', 'com tu', 'vulguis'], c3: ['EQUALITZADOR DE 20 BANDES', '12 PRESETS I ELS TEUS', 'AMPLI · BALANÇ · TO'],
    h4: ['Vesteix-lo', 'a la teva', 'manera'], c4: ['6 ASPECTES', 'MP3 · FLAC · OGG · WAV · M4A', 'EDITOR D’ETIQUETES ID3', 'LLISTES ARROSSEGANT'],
    h5: ['Descarrega’l', 'gratis'], f5: 'PER A macOS · CODI OBERT', file: 'historia-ca' },
}[LANG];
const H3 = a => [[a[0]], [a[1]], [a[2], '#f4ff3a']];
const logo = (px, c) => `<div style="display:flex;align-items:baseline;font-family:'Unbounded';font-weight:900;font-size:${px}px;letter-spacing:-.04em;color:${c};line-height:1"><span>s</span><span style="width:.74em;height:.61em;border-radius:50%;border:.1em solid ${c};box-sizing:border-box;margin:0 .025em;transform:translateY(.018em);flex:none;position:relative"><span style="position:absolute;inset:0;margin:auto;width:.26em;height:.26em;border-radius:50%;background:${c}"></span></span><span>niqus</span></div>`;
// producto: imagen centrada en (cx, cy), con escala e inclinación
const prod = (file, baseW, cx, cy, k, ry = 0, rz = 0, z = 1) => `<img src="${u(PROMO + file)}" style="position:absolute;left:${cx - baseW / 2}px;top:${cy}px;width:${baseW}px;transform:translateY(-50%) perspective(1700px) rotateY(${ry}deg) rotateX(4deg) rotateZ(${rz}deg) scale(${k});z-index:${z};filter:drop-shadow(0 40px 50px rgba(2,4,26,.55))">`;
const head = (lines, top = 300, cap = 150) => `<div class="h" style="position:absolute;left:64px;top:${top}px;width:952px;display:flex;flex-direction:column;gap:4px">${lines.map(([t, c]) => `<div class="fit" data-cap="${cap}" style="align-self:flex-start;white-space:nowrap;color:${c || '#fff'}">${t}</div>`).join('')}</div>`;
const chips = (items, top, css = 'justify-content:center') => `<div style="position:absolute;left:54px;right:54px;top:${top}px;display:flex;flex-wrap:wrap;gap:14px;${css}">${items.map((s, i) => `<span class="m" style="background:${i % 2 ? '#fff' : '#f4ff3a'};color:#0a0f5c;font-size:26px;padding:13px 22px;border-radius:40px;white-space:nowrap">${s}</span>`).join('')}</div>`;
const bullets = (items, left, top) => `<div style="position:absolute;left:${left}px;top:${top}px;display:flex;flex-direction:column;gap:30px">${items.map(s => `<div style="display:flex;align-items:center;gap:20px"><span style="width:26px;height:26px;flex:none;border-radius:50%;border:7px solid #f4ff3a;box-sizing:border-box"></span><span class="h" style="font-size:37px;line-height:1">${s}</span></div>`).join('')}</div>`;
const frame = n => `<div style="position:absolute;left:64px;top:208px">${logo(38, '#f4ff3a')}</div>`;
const nuv = (css = 'right:64px;top:1650px;height:40px') => `<img src="${u('assets/nuvola-logo.png')}" style="position:absolute;${css}">`;
const V = {
  // 1 · Qué es y cuánto cuesta: nada
  1: frame(1) + head(H3(TX.h1)) + prod('compact.png', 500, 815, 1215, 1.28, -16, 3)
    + bullets(TX.b1, 64, 960) + nuv('left:64px;top:1650px;height:40px'),
  // 2 · Los visuales
  2: frame(2) + head(H3(TX.h2), 300, 128) + prod('console-flight.png', 940, 540, 1150, 0.97, 8, -1)
    + chips(TX.c2, 1578) + nuv('left:50%;top:1722px;height:36px;transform:translateX(-50%)'),
  // 3 · El ecualizador y los presets
  3: frame(3) + head(H3(TX.h3), 300, 128) + prod('console-presets.png', 940, 540, 1150, 0.97, -8, 1)
    + chips(TX.c3, 1578) + nuv('left:50%;top:1722px;height:36px;transform:translateX(-50%)'),
  // 4 · Aspectos, formatos, etiquetas y listas
  4: frame(4) + head(H3(TX.h4)) + prod('compact-azul.png', 500, 175, 1150, 0.72, 14, -5, 1) + prod('compact-grafito.png', 500, 905, 1150, 0.72, -14, 5, 1) + prod('compact-amarillo.png', 500, 660, 1175, 0.84, -7, 2, 2) + prod('compact.png', 500, 410, 1175, 0.84, 7, -2, 3)
    + chips(TX.c4, 1500) + nuv('left:50%;top:1740px;height:36px;transform:translateX(-50%)'),
  // 5 · La dirección
  5: `<div style="position:absolute;left:0;right:0;top:262px;display:flex;justify-content:center">${logo(150, '#f4ff3a')}</div>`
    + head([[TX.h5[0]], [TX.h5[1], '#f4ff3a']], 470) + prod('console-vu3d.png', 940, 540, 1175, 0.74, 0, 0, 1) + prod('compact.png', 500, 190, 1330, 0.6, 16, -6, 2) + prod('compact-amarillo.png', 500, 890, 1330, 0.6, -16, 6, 2)
    + `<div style="position:absolute;left:0;right:0;top:1500px;display:flex;justify-content:center;z-index:5"><span class="h" style="background:#f4ff3a;color:#0a0f5c;font-size:72px;letter-spacing:-.03em;padding:26px 50px 30px;border-radius:80px;box-shadow:0 12px 0 #b9c400">soniqus.com</span></div>
       <span class="m" style="position:absolute;left:0;right:0;top:1668px;text-align:center;font-size:24px;color:rgba(255,255,255,.85)">${TX.f5}</span>` + nuv('left:50%;top:1730px;height:44px;transform:translateX(-50%)'),
};
const page = n => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Unbounded';font-weight:100 900;src:url(${u(F + 'e4f4755c-e818-49da-b84f-6c2247198f5a.woff2')})}
@font-face{font-family:'Unbounded';font-weight:100 900;src:url(${u(F + '9e4d1c2e-6022-49a1-a2c7-686c98680d75.woff2')});unicode-range:U+0100-02BA}
@font-face{font-family:'JetBrains Mono';font-weight:100 900;src:url(${u(F + '1561d2e3-d78b-4d25-b547-a761abe8bd70.woff2')})}
*{box-sizing:border-box}
body{margin:0;width:${W}px;height:${H}px;position:relative;overflow:hidden;background:radial-gradient(120% 70% at 28% 8%, #2a35c2 0%, #1620a0 26%, #0a0f5c 62%, #060a33 100%)}
.h{font-family:'Unbounded';font-weight:900;letter-spacing:-.045em;line-height:.94;text-transform:uppercase;color:#fff}
.m{font-family:'JetBrains Mono';font-weight:700;letter-spacing:.12em}
</style></head><body>
<div style="position:absolute;left:0;right:0;top:1330px;height:590px;background:linear-gradient(180deg, rgba(43,59,255,.30) 0%, rgba(10,15,92,0) 60%);border-top:2px solid rgba(143,150,214,.22)"></div>
${V[n]}
<script>window.ready = Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode().catch(() => 0))]).then(() => { document.querySelectorAll('.fit').forEach(e => { e.style.fontSize = '100px'; e.style.fontSize = Math.min(+e.dataset.cap, 100 * 952 / e.getBoundingClientRect().width) + 'px'; }); return 1; });</script>
</body></html>`;
app.on('window-all-closed', () => {}); app.dock && app.dock.hide();
app.whenReady().then(async () => {
  fs.mkdirSync(out, { recursive: true });
  const win = new BrowserWindow({ width: W, height: H, show: false, useContentSize: true, webPreferences: { offscreen: true } });
  for (const n of Object.keys(V)) {
    const file = path.join(__dirname, `_story-${n}.html`); fs.writeFileSync(file, page(n));
    await win.loadFile(file); await win.webContents.executeJavaScript('window.ready'); await new Promise(r => setTimeout(r, 700));
    fs.writeFileSync(path.join(out, `${TX.file}-${n}.png`), (await win.webContents.capturePage()).resize({ width: W, height: H, quality: 'best' }).toPNG()); fs.rmSync(file);
  }
  console.log('historias en', out); app.exit(0);
});
