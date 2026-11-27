// Logotipos de la ficha de Microsoft Store: póster 2:3 (1440×2160) y caja 1:1 (2160×2160), mismo plató azul que las capturas.
// Uso: electron tienda/logos.js → tienda/capturas/microsoft/logos/{poster,caja}.png
const { app, BrowserWindow } = require('electron');
const fs = require('node:fs'); const path = require('node:path'); const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..'); const u = f => pathToFileURL(path.join(root, f)).href; const F = 'web-diseno/unpacked/';
const P = 'build/promo-tienda-es/';
const logo = (px, c) => `<div style="display:flex;align-items:baseline;font-family:'Unbounded';font-weight:900;font-size:${px}px;letter-spacing:-.04em;color:${c};line-height:1"><span>s</span><span style="width:.74em;height:.61em;border-radius:50%;border:.1em solid ${c};box-sizing:border-box;margin:0 .025em;transform:translateY(.018em);flex:none;position:relative"><span style="position:absolute;inset:0;margin:auto;width:.26em;height:.26em;border-radius:50%;background:${c}"></span></span><span>niqus</span></div>`;
const img = (f, css) => `<img src="${u(P + f)}" style="position:absolute;${css};filter:drop-shadow(0 30px 40px rgba(2,4,26,.55))">`;
const page = (W, H, body) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Unbounded';font-weight:100 900;src:url(${u(F + 'e4f4755c-e818-49da-b84f-6c2247198f5a.woff2')})}
body{margin:0;width:${W}px;height:${H}px;position:relative;overflow:hidden;background:radial-gradient(110% 90% at 30% 10%, #2a35c2 0%, #1620a0 30%, #0a0f5c 66%, #060a33 100%)}
</style></head><body>${body}<script>window.ready=Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>0))])</script></body></html>`;
const L = {
  // póster 2:3 (CSS 720×1080 a 2×): logo arriba, reproductor compacto grande abajo
  poster: [720, 1080, `<div style="position:absolute;left:0;right:0;top:120px;display:flex;justify-content:center">${logo(104, '#f4ff3a')}</div>`
    + img('compact.png', 'left:50%;top:300px;width:430px;transform:translateX(-50%) rotate(-4deg)')],
  // caja 1:1 (CSS 1080×1080 a 2×): logo y consola
  caja: [1080, 1080, `<div style="position:absolute;left:0;right:0;top:110px;display:flex;justify-content:center">${logo(140, '#f4ff3a')}</div>`
    + img('console-vu3d.png', 'left:50%;top:300px;width:700px;transform:translateX(-50%) perspective(1700px) rotateY(-8deg)')],
};
app.on('window-all-closed', () => {}); app.dock && app.dock.hide();
app.whenReady().then(async () => {
  const out = path.join(__dirname, 'capturas/microsoft/logos'); fs.mkdirSync(out, { recursive: true });
  for (const [n, [W, H, body]] of Object.entries(L)) {
    const win = new BrowserWindow({ width: W * 2, height: H * 2, show: false, useContentSize: true, webPreferences: { offscreen: true, zoomFactor: 2 } });
    const f = path.join(__dirname, '_logo.html'); fs.writeFileSync(f, page(W, H, body));
    await win.loadFile(f); win.webContents.setZoomFactor(2); await win.webContents.executeJavaScript('window.ready'); await new Promise(r => setTimeout(r, 500));
    fs.writeFileSync(path.join(out, n + '.png'), (await win.webContents.capturePage()).toPNG()); fs.rmSync(f); win.destroy();
  }
  console.log('logos en', out); app.exit(0);
});
