// Propuestas de imagen lateral del instalador de Windows (Inno Setup, 164×314 a 2× = 328×628), con el estilo de soniqus.com:
// logo de soniqus, el reproductor, el eslogan «So good to be true.» y el logo de nuvola al pie.
// Uso: electron tools/instalador/lateral.js → tools/instalador/disenos/lateral-{A,B,C,D}.png
const { app, BrowserWindow } = require('electron');
const fs = require('node:fs'); const path = require('node:path'); const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '../..'); const u = f => pathToFileURL(path.join(root, f)).href; const F = 'web-diseno/unpacked/';
const W = 164, H = 314, K = 2; // tamaño base de Inno y factor
const P = 'build/promo-tienda-es/', D = 'tools/instalador/disenos/';
const Y = '#f4ff3a', N = '#0a0f5c', R = '#ff5fa2';
const logo = (px, c) => `<div style="display:flex;align-items:baseline;font-family:'Unbounded';font-weight:900;font-size:${px}px;letter-spacing:-.04em;color:${c};line-height:1"><span>s</span><span style="width:.74em;height:.61em;border-radius:50%;border:.1em solid ${c};box-sizing:border-box;margin:0 .025em;transform:translateY(.018em);flex:none;position:relative"><span style="position:absolute;inset:0;margin:auto;width:.26em;height:.26em;border-radius:50%;background:${c}"></span></span><span>niqus</span></div>`;
const img = (f, css) => `<img src="${u(f)}" style="position:absolute;${css}">`;
const sombra = 'filter:drop-shadow(0 10px 14px rgba(2,4,26,.45))';
const centro = (top, html) => `<div style="position:absolute;left:0;right:0;top:${top}px;display:flex;justify-content:center">${html}</div>`;
// eslogan apilado, «true.» en cursiva
const lema = (px, c, ct, align = 'center') => `<div class="h" style="font-size:${px}px;color:${c};text-align:${align};line-height:.95">So good<br>to be <span style="color:${ct};font-style:italic;display:inline-block;transform:skewX(-10deg)">true.</span></div>`;
const nuvola = (claro, bottom = 14, w = 56) => img(D + (claro ? 'nuvola-marino.png' : 'nuvola-blanco.png'), `left:${(W - w) / 2}px;bottom:${bottom}px;width:${w}px`);

const DISENOS = {
  // A · Amarillo señal (como la imagen social de la web): logo y lema arriba, reproductor compacto, nuvola en marino
  A: { bg: Y, html: centro(22, logo(25, N)) + `<div style="position:absolute;left:0;right:0;top:58px">${lema(19, N, R)}</div>`
      + img(P + 'console-vu3d.png', `left:${(W - 164) / 2}px;top:116px;width:164px;transform:perspective(600px) rotateY(-8deg);${sombra}`) + nuvola(true) },
  // B · Plató azul (como las capturas de las tiendas): logo amarillo, lema blanco con «true.» amarillo, reproductor y nuvola en blanco
  B: { bg: `radial-gradient(120% 80% at 30% 15%, #2a35c2 0%, #1620a0 35%, #0a0f5c 70%, #060a33 100%)`,
      html: centro(22, logo(25, Y)) + `<div style="position:absolute;left:0;right:0;top:58px">${lema(19, '#fff', Y)}</div>`
      + `<div style="position:absolute;left:-20px;right:-20px;top:190px;height:120px;background:radial-gradient(50% 50% at 50% 50%, rgba(43,59,255,.45), rgba(10,15,92,0))"></div>`
      + img(P + 'console-vu3d.png', `left:${(W - 164) / 2}px;top:116px;width:164px;transform:perspective(600px) rotateY(-8deg);${sombra}`) + nuvola(false) },
  // C · Mitad y mitad: arriba amarillo con logo y lema, abajo azul; el reproductor cabalga sobre el corte
  C: { bg: `linear-gradient(180deg, ${Y} 0 118px, ${N} 118px 100%)`,
      html: centro(20, logo(25, N)) + `<div style="position:absolute;left:0;right:0;top:54px">${lema(18, N, R)}</div>`
      + img(P + 'console-vu3d.png', `left:${(W - 176) / 2}px;top:100px;width:176px;${sombra}`) + nuvola(false) },
  // D · Cartel: fondo marino, lema enorme alineado a la izquierda, reproductor asomando por la derecha
  D: { bg: `linear-gradient(170deg, #1620a0 0%, ${N} 55%, #060a33 100%)`,
      html: `<div style="position:absolute;left:14px;top:20px">${logo(20, Y)}</div>`
      + `<div class="h" style="position:absolute;left:14px;top:52px;font-size:27px;line-height:.92;color:#fff">So<br>good<br>to be<br><span style="color:${Y};font-style:italic;display:inline-block;transform:skewX(-10deg)">true.</span></div>`
      + img(P + 'console-vu3d.png', `left:30px;top:146px;width:132px;transform:perspective(600px) rotateY(-12deg) rotate(4deg);${sombra}`) + nuvola(false) },
};

const page = d => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Unbounded';font-weight:100 900;src:url(${u(F + 'e4f4755c-e818-49da-b84f-6c2247198f5a.woff2')})}
*{box-sizing:border-box}
body{margin:0;width:${W}px;height:${H}px;position:relative;overflow:hidden;background:${d.bg}}
.h{font-family:'Unbounded';font-weight:900;letter-spacing:-.045em}
</style></head><body>${d.html}<script>window.ready=Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>0))])</script></body></html>`;

app.on('window-all-closed', () => {}); app.dock && app.dock.hide();
app.whenReady().then(async () => {
  const out = path.join(root, D); fs.mkdirSync(out, { recursive: true });
  const win = new BrowserWindow({ width: W * K, height: H * K, show: false, useContentSize: true, webPreferences: { offscreen: true, zoomFactor: K } });
  for (const [n, d] of Object.entries(DISENOS)) {
    const f = path.join(out, '_lateral.html'); fs.writeFileSync(f, page(d));
    await win.loadFile(f); win.webContents.setZoomFactor(K); await win.webContents.executeJavaScript('window.ready'); await new Promise(r => setTimeout(r, 400));
    fs.writeFileSync(path.join(out, `lateral-${n}.png`), (await win.webContents.capturePage()).toPNG()); fs.rmSync(f);
  }
  console.log('propuestas en', out); app.exit(0);
});
