// Capturas de las fichas de tienda (horizontales), con el estilo del material de Instagram: plató azul, titulares en
// mayúsculas y el reproductor de protagonista. Mismas 6 imágenes en dos tamaños:
//   apple     → 2880×1800 (Mac App Store, 16:10)
//   microsoft → 3840×2160 (Microsoft Store, 16:9)
// Necesita las capturas de build/promo-tienda-<es|ca|en>/ (tools/promo-shots.js con SONIQUS_STORE=1 y PROMO_LANG).
// Uso: electron tienda/capturas.js [apple|microsoft|todas]   → tienda/capturas/<tienda>/<lang>/NN.png
const { app, BrowserWindow } = require('electron');
const fs = require('node:fs'); const path = require('node:path'); const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..'); const u = f => pathToFileURL(path.join(root, f)).href; const F = 'web-diseno/unpacked/';
const STORES = { apple: [1440, 900, 2], microsoft: [1920, 1080, 2] };
const which = process.argv[2] && process.argv[2] !== 'todas' ? [process.argv[2]] : Object.keys(STORES);

const TX = {
  es: {
    h1: ['El reproductor', 'que echabas', 'de menos'], b1: ['Sin anuncios', 'Sin cuenta', 'Sin rastreo', 'Código abierto'],
    h2: ['Tu música,', 'pero la', 'puedes ver'], c2: ['4 VISUALES EN VIVO', 'BAILAN CON EL AUDIO REAL', 'UN CLIC Y PANTALLA LIMPIA'],
    h3: ['Suena', 'como tú', 'quieras'], c3: ['ECUALIZADOR DE 20 BANDAS', '12 PRESETS Y LOS TUYOS', 'AMPLI · BALANCE · TONO'],
    h4: ['Vístelo', 'a tu', 'manera'], c4: ['6 ASPECTOS', 'COMPACTO · CONSOLA · MINI', 'SIEMPRE ENCIMA'],
    h5: ['Tu lista,', 'tus', 'etiquetas'], c5: ['MP3 · FLAC · OGG · WAV · M4A', 'LISTAS M3U · PLS · CUE', 'EDITOR DE ETIQUETAS ID3', 'CARÁTULAS DE MUSICBRAINZ'],
    h6: ['Grande,', 'pequeño', 'o mini'], c6: ['CONSOLA DE NAVEGACIÓN', 'MODO COMPACTO', 'BARRA MINI', 'ATAJOS DE TECLADO'],
  },
  ca: {
    h1: ['El reproductor', 'que trobaves', 'a faltar'], b1: ['Sense anuncis', 'Sense compte', 'Sense rastreig', 'Codi obert'],
    h2: ['La teva música,', 'però la', 'pots veure'], c2: ['4 VISUALS EN DIRECTE', 'BALLEN AMB L’ÀUDIO REAL', 'UN CLIC I PANTALLA NETA'],
    h3: ['Sona', 'com tu', 'vulguis'], c3: ['EQUALITZADOR DE 20 BANDES', '12 PRESETS I ELS TEUS', 'AMPLI · BALANÇ · TO'],
    h4: ['Vesteix-lo', 'a la teva', 'manera'], c4: ['6 ASPECTES', 'COMPACTE · CONSOLA · MINI', 'SEMPRE A SOBRE'],
    h5: ['La teva llista,', 'les teves', 'etiquetes'], c5: ['MP3 · FLAC · OGG · WAV · M4A', 'LLISTES M3U · PLS · CUE', 'EDITOR D’ETIQUETES ID3', 'CARÀTULES DE MUSICBRAINZ'],
    h6: ['Gran,', 'petit', 'o mini'], c6: ['CONSOLA DE NAVEGACIÓ', 'MODE COMPACTE', 'BARRA MINI', 'DRECERES DE TECLAT'],
  },
  en: {
    h1: ['The player', 'you’ve been', 'missing'], b1: ['No ads', 'No account', 'No tracking', 'Open source'],
    h2: ['Your music,', 'now you', 'can see it'], c2: ['4 LIVE VISUALS', 'DRIVEN BY THE REAL AUDIO', 'ONE CLICK FOR A CLEAN SCREEN'],
    h3: ['Make it', 'sound your', 'way'], c3: ['20-BAND EQUALIZER', '12 PRESETS PLUS YOUR OWN', 'AMP · BALANCE · PITCH'],
    h4: ['Dress it', 'up your', 'way'], c4: ['6 SKINS', 'COMPACT · CONSOLE · MINI', 'ALWAYS ON TOP'],
    h5: ['Your playlist,', 'your', 'tags'], c5: ['MP3 · FLAC · OGG · WAV · M4A', 'M3U · PLS · CUE PLAYLISTS', 'ID3 TAG EDITOR', 'MUSICBRAINZ COVER ART'],
    h6: ['Big,', 'small', 'or mini'], c6: ['NAVIGATION CONSOLE', 'COMPACT MODE', 'MINI BAR', 'KEYBOARD SHORTCUTS'],
  },
};

const logo = (px, c) => `<div style="display:flex;align-items:baseline;font-family:'Unbounded';font-weight:900;font-size:${px}px;letter-spacing:-.04em;color:${c};line-height:1"><span>s</span><span style="width:.74em;height:.61em;border-radius:50%;border:.1em solid ${c};box-sizing:border-box;margin:0 .025em;transform:translateY(.018em);flex:none;position:relative"><span style="position:absolute;inset:0;margin:auto;width:.26em;height:.26em;border-radius:50%;background:${c}"></span></span><span>niqus</span></div>`;

function page(W, H, L, n) {
  const P = `build/promo-tienda-${L}/`, T = TX[L];
  const colW = Math.round(W * 0.37), x0 = Math.round(W * 0.055), sc = H / 900; // sc: tamaño relativo al lienzo de Apple
  // producto: imagen con su ancho en px CSS, centrada en (cx, cy) con inclinación
  const prod = (file, w, cx, cy, ry = 0, rz = 0, z = 1) => `<img src="${u(P + file)}" style="position:absolute;left:${cx - w / 2}px;top:${cy}px;width:${w}px;transform:translateY(-50%) perspective(1700px) rotateY(${ry}deg) rotateX(3deg) rotateZ(${rz}deg);z-index:${z};filter:drop-shadow(0 ${30 * sc}px ${40 * sc}px rgba(2,4,26,.55))">`;
  const head = lines => `<div style="position:absolute;left:${x0}px;top:${200 * sc}px;width:${colW}px;display:flex;flex-direction:column;gap:${4 * sc}px">${lines.map((t, i) => `<div class="h fit" data-cap="${96 * sc}" data-w="${colW}" style="align-self:flex-start;white-space:nowrap;color:${i === 2 ? '#f4ff3a' : '#fff'}">${t}</div>`).join('')}</div>`;
  const chips = items => `<div style="position:absolute;left:${x0}px;width:${colW}px;top:${560 * sc}px;display:flex;flex-wrap:wrap;gap:${12 * sc}px">${items.map((s, i) => `<span class="m" style="background:${i % 2 ? '#fff' : '#f4ff3a'};color:#0a0f5c;font-size:${17 * sc}px;padding:${11 * sc}px ${18 * sc}px;border-radius:${40 * sc}px;white-space:nowrap">${s}</span>`).join('')}</div>`;
  const bullets = items => `<div style="position:absolute;left:${x0}px;top:${560 * sc}px;display:flex;flex-direction:column;gap:${22 * sc}px">${items.map(s => `<div style="display:flex;align-items:center;gap:${16 * sc}px"><span style="width:${22 * sc}px;height:${22 * sc}px;flex:none;border-radius:50%;border:${6 * sc}px solid #f4ff3a;box-sizing:border-box"></span><span class="h" style="font-size:${30 * sc}px;line-height:1">${s}</span></div>`).join('')}</div>`;
  const top = `<div style="position:absolute;left:${x0}px;top:${96 * sc}px">${logo(30 * sc, '#f4ff3a')}</div>`
    + `<img src="${u('assets/nuvola-logo.png')}" style="position:absolute;left:${x0}px;bottom:${60 * sc}px;height:${28 * sc}px">`;
  const R = W * 0.71, C = H * 0.5, cw = Math.min(W * 0.50, H * 0.98); // centro y ancho de la consola
  const V = {
    1: head(T.h1) + bullets(T.b1) + prod('console-vu3d.png', cw, R + W * 0.04, C, -10, 0, 1) + prod('compact.png', cw * 0.36, R - W * 0.13, C + H * 0.17, 12, -3, 2),
    2: head(T.h2) + chips(T.c2) + prod('console-flight.png', cw, R, C, -8, 0),
    3: head(T.h3) + chips(T.c3) + prod('console-presets.png', cw, R, C, -8, 0),
    4: head(T.h4) + chips(T.c4) + prod('compact-azul.png', cw * 0.34, R - cw * 0.40, C + 10 * sc, 14, -5, 1) + prod('compact-grafito.png', cw * 0.34, R + cw * 0.40, C + 10 * sc, -14, 5, 1)
      + prod('compact-amarillo.png', cw * 0.38, R + cw * 0.14, C + 24 * sc, -7, 2, 2) + prod('compact.png', cw * 0.38, R - cw * 0.14, C + 24 * sc, 7, -2, 3),
    5: head(T.h5) + chips(T.c5) + prod('console-playlist.png', cw * 0.86, R - W * 0.05, C - H * 0.03, -8, 0, 1) + prod('console-id3.png', cw * 0.66, R + W * 0.10, C + H * 0.12, -12, 1, 2),
    6: head(T.h6) + chips(T.c6) + prod('console-halo.png', cw * 0.80, R + W * 0.05, C - H * 0.06, -10, 0, 1) + prod('compact-vu3d.png', cw * 0.30, R - W * 0.12, C + H * 0.10, 12, -3, 2)
      + prod('mini-bar.png', cw * 0.72, R + W * 0.02, C + H * 0.36, -4, 0, 3),
  };
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Unbounded';font-weight:100 900;src:url(${u(F + 'e4f4755c-e818-49da-b84f-6c2247198f5a.woff2')})}
@font-face{font-family:'Unbounded';font-weight:100 900;src:url(${u(F + '9e4d1c2e-6022-49a1-a2c7-686c98680d75.woff2')});unicode-range:U+0100-02BA}
@font-face{font-family:'JetBrains Mono';font-weight:100 900;src:url(${u(F + '1561d2e3-d78b-4d25-b547-a761abe8bd70.woff2')})}
*{box-sizing:border-box}
body{margin:0;width:${W}px;height:${H}px;position:relative;overflow:hidden;background:radial-gradient(110% 120% at 18% 10%, #2a35c2 0%, #1620a0 30%, #0a0f5c 66%, #060a33 100%)}
.h{font-family:'Unbounded';font-weight:900;letter-spacing:-.045em;line-height:.94;text-transform:uppercase;color:#fff}
.m{font-family:'JetBrains Mono';font-weight:700;letter-spacing:.12em}
</style></head><body>
<div style="position:absolute;left:${W * 0.46}px;right:0;top:0;bottom:0;background:radial-gradient(60% 55% at 55% 50%, rgba(43,59,255,.35) 0%, rgba(10,15,92,0) 70%)"></div>
${top}${V[n]}
<script>window.ready = Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode().catch(() => 0))]).then(() => { document.querySelectorAll('.fit').forEach(e => { e.style.fontSize = '100px'; e.style.fontSize = Math.min(+e.dataset.cap, 100 * (+e.dataset.w) / e.getBoundingClientRect().width) + 'px'; }); return 1; });</script>
</body></html>`;
}

app.on('window-all-closed', () => {}); app.dock && app.dock.hide();
app.whenReady().then(async () => {
  for (const st of which) {
    const [W, H, k] = STORES[st];
    const win = new BrowserWindow({ width: W * k, height: H * k, show: false, useContentSize: true, webPreferences: { offscreen: true, zoomFactor: k } }); // lienzo CSS W×H a k aumentos
    for (const L of Object.keys(TX)) {
      const out = path.join(__dirname, 'capturas', st, L); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
      for (let n = 1; n <= 6; n++) {
        const file = path.join(__dirname, `_captura.html`); fs.writeFileSync(file, page(W, H, L, n));
        await win.loadFile(file); win.webContents.setZoomFactor(k); await win.webContents.executeJavaScript('window.ready'); await new Promise(r => setTimeout(r, 500));
        const img = await win.webContents.capturePage();
        fs.writeFileSync(path.join(out, String(n).padStart(2, '0') + '.png'), img.resize({ width: W * k, height: H * k, quality: 'best' }).toPNG() /* ya mide W·k×H·k: resize no cambia nada */); fs.rmSync(file);
      }
      console.log(st, L, '→', out);
    }
    win.destroy();
  }
  app.exit(0);
});
