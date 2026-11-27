// Genera la web estática de soniqus.com a partir del diseño (web-diseno/unpacked/template.html).
// El marcado y los estilos salen tal cual del diseño; aquí se resuelven los textos por idioma,
// se sustituye el runtime del prototipo por HTML/CSS/JS planos y se adapta lo que es propio de producción.
// Uso: node web/build.mjs  →  web/dist/
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '..');
const unp = path.join(root, 'web-diseno/unpacked'), dist = path.join(here, 'dist');
const tpl = fs.readFileSync(path.join(unp, 'template.html'), 'utf8');
const SITE = 'https://soniqus.com'; // Doku redirige www → dominio principal

// ---------- versión y descarga: el último DMG generado ----------
const dmgs = fs.readdirSync(path.join(root, 'release')).filter(f => /^Soniqus-[\d.]+\.dmg$/.test(f)).sort();
if (!dmgs.length) throw new Error('No hay ningún DMG en release/');
const DMG = dmgs[dmgs.length - 1], VERSION = DMG.replace(/^Soniqus-|\.dmg$/g, '');
const MB = Math.round(fs.statSync(path.join(root, 'release', DMG)).size / 1e6);
const DL = `/descargas/${DMG}`;
// Instalador de Windows (firmado): el último release/Soniqus-Setup-*.exe
const exes = fs.readdirSync(path.join(root, 'release')).filter(f => /^Soniqus-Setup-[\d.]+\.exe$/.test(f)).sort();
if (!exes.length) throw new Error('No hay ningún Soniqus-Setup-*.exe en release/');
const EXE = exes[exes.length - 1], DL_EXE = `/descargas/${EXE}`;
// Mac App Store: id de la ficha; mientras Apple no la apruebe el botón sale como «Próximamente» y sin enlace
const MAS_URL = 'https://apps.apple.com/app/id6839978347', MAS_PUBLICADA = false;

// ---------- datos del diseño (COPY, CARD, SKINS) ----------
const script = tpl.slice(tpl.indexOf('const COPY'), tpl.indexOf('</script>', tpl.indexOf('const COPY')));
const consts = script.slice(0, script.indexOf('class Component'));
const ctx = {}; vm.runInNewContext(consts + '\nthis.COPY = COPY; this.CARD = CARD; this.SKINS = SKINS;', ctx);
const { COPY, CARD, SKINS } = ctx;
// Adaptaciones de producción sobre los textos del diseño
for (const [lang, t] of Object.entries(COPY)) {
  t.dlNote = `v${VERSION} · ${MB} MB`;
  t.platforms = [['macOS', 'Apple Silicon']]; // la compilación actual es solo arm64
  t.badge2 = lang === 'es' ? 'PARA macOS Y WINDOWS' : 'FOR macOS & WINDOWS';
}
// Microsoft Store (publicada el 27-nov-2026): botón «Windows · Microsoft Store» junto al de macOS
const MS_STORE = 'https://apps.microsoft.com/detail/9p8fq769gwfd';

// ---------- plantilla → HTML ----------
const bodyTpl = tpl.slice(tpl.indexOf('<div style="min-height:100vh;overflow:hidden">'), tpl.indexOf('</x-dc>'));
const hov = new Map();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const get = (scope, expr) => expr.trim().split('.').reduce((o, k) => (o == null ? o : o[k]), scope);

function render(html, scope) {
  // bucles sc-for (no hay anidados en este diseño)
  html = html.replace(/<sc-for list="\{\{ (.*?) \}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g, (_, list, as, inner) =>
    get(scope, list).map(item => render(inner, { ...scope, [as]: item })).join(''));
  // estilos al pasar el ratón → clases
  html = html.replace(/ style-hover="([^"]*)"/g, (_, css) => { if (!hov.has(css)) hov.set(css, 'hv' + (hov.size + 1)); return ` class="${hov.get(css)}"`; });
  // valores
  return html.replace(/\{\{ (.*?) \}\}/g, (_, e) => { const v = get(scope, e); if (v == null) throw new Error('Sin valor: ' + e); return v && v.__html ? v.__html : esc(v); });
}

function page(lang) {
  const t = COPY[lang], other = lang === 'en' ? 'es' : 'en';
  const url = l => (l === 'en' ? '/' : '/es/');
  const items = [...t.marquee, ...t.marquee];
  const scope = {
    t,
    marquee: { __html: `<div style="display:flex;width:max-content;animation:sqMarq 28s linear infinite">${items.map(s => `<span style="display:flex;align-items:center;gap:28px;padding-right:28px;font-family:'Unbounded',sans-serif;font-weight:900;font-size:clamp(20px,2.6vw,34px);letter-spacing:-.02em;white-space:nowrap">${esc(s)}<span style="width:18px;height:18px;border-radius:50%;border:4px solid #0a0f5c;box-sizing:border-box;flex:none"></span></span>`).join('')}</div>` },
    ripples: { __html: `<div style="position:absolute;inset:0">${[0, 1, 2, 3, 4, 5].map(i => `<span style="position:absolute;left:50%;top:50%;width:100%;height:100%;border-radius:50%;border:2px solid ${['#f4ff3a', '#2b3bff', '#ff5fa2', '#3cf2c8', '#2b3bff', '#f4ff3a'][i]};opacity:0;animation:sqPulse 7.2s cubic-bezier(.2,.6,.3,1) ${-i * 1.2}s infinite"></span>`).join('')}</div>` },
    clock: { __html: `<span data-clock="${lang}">${lang === 'es' ? '12:00' : '12:00 PM'}</span>` },
    langs: ['en', 'es'].map(c => ({ code: c.toUpperCase(), url: url(c), lang: c, bg: c === lang ? '#eef0ff' : 'transparent', fg: c === lang ? '#0a0f5c' : '#eef0ff' })),
    features: t.features.map(([title, body], i) => ({ n: String(i + 1).padStart(2, '0'), title, body, bg: CARD[i][0], fg: CARD[i][1] })),
    visuals: t.visuals.map(([name, body], i) => ({ n: String(i + 1).padStart(2, '0'), name, body, canvas: { __html: `<canvas data-viz="${i}" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;display:block"></canvas>` } })),
    skins: SKINS.map(([es, en, body]) => ({ name: lang === 'es' ? es : en, body })),
    platforms: t.platforms.map(([name, sub]) => ({ name, sub })),
  };
  let b = bodyTpl;
  const sub = (a, c, n = 1) => { if (b.split(a).length - 1 !== n) throw new Error(`Adaptación «${a.slice(0, 50)}»: ${b.split(a).length - 1} ≠ ${n}`); b = b.split(a).join(c); };
  // selector de idioma: enlaces a la otra versión (en el prototipo era estado de React)
  sub(`<div sc-camel-on-click="{{ l.on }}" style="padding:5px 11px;border-radius:16px;font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;letter-spacing:.08em;cursor:pointer;background:{{ l.bg }};color:{{ l.fg }}">{{ l.code }}</div>`,
    `<a href="{{ l.url }}" hreflang="{{ l.lang }}" data-lang="{{ l.lang }}" style="padding:5px 11px;border-radius:16px;font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;letter-spacing:.08em;cursor:pointer;background:{{ l.bg }};color:{{ l.fg }}">{{ l.code }}</a>`);
  // botón de plataforma: descarga real del DMG
  sub(`<a href="#download" style="background:#0a0f5c;color:#f4ff3a;`, `<a href="${DL}" download style="background:#0a0f5c;color:#f4ff3a;`);
  // recursos locales y pie legal
  sub('url(&quot;dc31b206-e47b-462f-a975-e7db4563ec9a&quot;)', `url(&quot;/assets/soniqus-app.png?v=${VERSION}&quot;)`);
  sub('https://nuvola.cat/assets/img/nuvola-logo.png', '/assets/nuvola-logo.png');
  sub('<span>© 2026 NUVOLACAT S.L.U. · {{ t.footer }}</span>', '<a href="https://github.com/nuvolacat/Soniqus" target="_blank" rel="noopener" style="color:#8f96d6;font-family:\'JetBrains Mono\',monospace;font-size:13px;letter-spacing:.04em" style-hover="color:#eef0ff">github.com/nuvolacat/Soniqus</a>');
  // overflow:hidden en el contenedor anulaba la cabecera fija (position:sticky); clip recorta igual sin romperla
  sub('<div style="min-height:100vh;overflow:hidden">', '<div style="min-height:100vh;overflow:clip">');
  let body = render(b, scope);
  // Botones de descarga con su símbolo (opción 4 elegida por el usuario): macOS → DMG, Windows → Microsoft Store
  const boton = (href, extra, icono, nombre, sub) => `<${href ? 'a' : 'span'}${href ? ` href="${href}"` : ' aria-disabled="true"'}${extra} style="${href ? '' : 'opacity:.55;cursor:default;'}background:#0a0f5c;color:#f4ff3a;font-family:'Unbounded',sans-serif;font-weight:700;font-size:17px;padding:14px 26px 14px 22px;border-radius:40px;box-shadow:0 6px 0 #060a33;display:flex;align-items:center;gap:12px;width:282px;max-width:100%;box-sizing:border-box"${href ? ' class="hv3"' : ''}>${icono}<span style="display:flex;flex-direction:column;align-items:flex-start;gap:2px;line-height:1.1">${nombre}<span style="font-family:'JetBrains Mono',monospace;font-weight:500;font-size:11px;letter-spacing:.1em;color:#c9cdff">${sub}</span></span></${href ? 'a' : 'span'}>`;
  const manzana = `<svg width="22" height="26" viewBox="0 0 814 1000" aria-hidden="true"><path fill="#f4ff3a" d="M788 341c-6 4-108 62-108 190 0 148 130 200 134 201-1 3-21 72-69 142-43 62-88 124-157 124s-87-40-166-40c-77 0-104 41-167 41s-107-58-157-128C40 788 0 677 0 571c0-170 111-260 220-260 58 0 106 38 143 38 35 0 89-40 155-40 25 0 115 2 174 85zM554 159c27-33 47-79 47-125 0-6-1-13-2-18-44 2-97 30-128 67-25 28-48 74-48 121 0 7 1 14 2 16 3 1 8 1 13 1 40 0 90-27 116-62z"/></svg>`;
  const ventanas = `<span aria-hidden="true" style="display:grid;grid-template-columns:12px 12px;gap:2px">${'<i style="width:12px;height:12px;background:#f4ff3a;display:block"></i>'.repeat(4)}</span>`;
  // Arriba las tiendas; abajo las descargas directas (orden pedido por el usuario, 27-nov)
  const es = lang === 'es';
  const masBtn = MAS_PUBLICADA ? boton(MAS_URL, ' target="_blank" rel="noopener"', manzana, 'macOS', 'APP STORE') : boton(null, '', manzana, 'macOS', es ? 'APP STORE · PRÓXIMAMENTE' : 'APP STORE · COMING SOON');
  const msBtn = boton(`${MS_STORE}?hl=${es ? 'es-ES&amp;gl=ES' : 'en-US&amp;gl=US'}`, ' target="_blank" rel="noopener"', ventanas, 'Windows', 'MICROSOFT STORE');
  const dmgBtn = boton(DL, ' download', manzana, 'macOS', 'APPLE SILICON · DMG');
  const exeBtn = boton(DL_EXE, ' download', ventanas, 'Windows', es ? 'INSTALADOR · EXE' : 'INSTALLER · EXE');
  const fila = (a, b) => `<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">${a}\n          ${b}</div>`;
  const mac = `<div style="display:flex;flex-direction:column;gap:14px;align-items:center">${fila(masBtn, msBtn)}${fila(dmgBtn, exeBtn)}</div>`, win = '';
  const re = /<a href="\/descargas\/[^"]+" download style="[^"]*" class="hv3">macOS<span[^>]*>Apple Silicon<\/span><\/a>/;
  if (!re.test(body)) throw new Error('Botón de macOS no encontrado');
  body = body.replace(re, mac + '\n          ' + win);
  // Sin la línea de versión y tamaño bajo los botones (petición del usuario, 27-nov)
  const nota = `<span style="font-family:'JetBrains Mono',monospace;font-size:12px;letter-spacing:.14em">${esc(t.dlNote)}</span>`;
  if (body.split(nota).length !== 2) throw new Error('Nota de descarga no encontrada');
  body = body.replace(nota, '');
  const desc = lang === 'es' ? 'soniqus — el reproductor de música que tu escritorio echa de menos desde 1999. So good to be true.' : 'soniqus — the music player your desktop has been missing since 1999. So good to be true.';
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>soniqus — So good to be true.</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${url(lang)}">
<link rel="alternate" hreflang="en" href="${SITE}/">
<link rel="alternate" hreflang="es" href="${SITE}/es/">
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="soniqus">
<meta property="og:title" content="soniqus — So good to be true.">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}${url(lang)}">
<meta property="og:image" content="${SITE}/assets/og.png?v=${VERSION}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${lang === 'es' ? 'es_ES' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a0f5c">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/e4f4755c-e818-49da-b84f-6c2247198f5a.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=${VERSION}">
${lang === 'en' ? `<script>try{if(!localStorage.getItem('soniqus-lang')&&(navigator.language||'').toLowerCase().indexOf('es')===0)location.replace('/es/'+location.hash)}catch(e){}</script>` : ''}
</head>
<body>
${body}
<script src="/assets/site.js?v=${VERSION}" defer></script>
</body>
</html>
`;
}

// ---------- salida ----------
fs.rmSync(dist, { recursive: true, force: true });
for (const d of ['assets/fonts', 'es', 'descargas']) fs.mkdirSync(path.join(dist, d), { recursive: true });
const en = page('en'), es = page('es');
fs.writeFileSync(path.join(dist, 'index.html'), en);
fs.writeFileSync(path.join(dist, 'es/index.html'), es);

// CSS: tipografías del diseño (ficheros locales) + estilos globales + clases :hover
const styles = [...tpl.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]);
let css = styles.join('\n').replace(/url\("([0-9a-f-]{36})"\)/g, 'url("/assets/fonts/$1.woff2")');
const imp = d => d.split(';').map(x => x.trim()).filter(Boolean).map(x => x + ' !important').join(';');
for (const [d, c] of hov) css += `.${c}{transition:transform .2s, box-shadow .2s, background .2s, color .2s}\n.${c}:hover{${imp(d)}}\n`;
css += 'a[data-lang]{text-decoration:none}\n@media (prefers-reduced-motion:reduce){*{animation-duration:.01s !important;animation-iteration-count:1 !important}}\n';
fs.writeFileSync(path.join(dist, 'assets/site.css'), css);
for (const f of fs.readdirSync(unp)) if (f.endsWith('.woff2')) fs.copyFileSync(path.join(unp, f), path.join(dist, 'assets/fonts', f));

// JS: los visualizadores del diseño tal cual (clase Component) con un arranque mínimo, sin React
const cls = script.slice(script.indexOf('class Component'));
fs.writeFileSync(path.join(dist, 'assets/site.js'), `// soniqus.com — visualizadores (del diseño) y reloj. © NUVOLACAT
(function () {
  'use strict';
  class DCLogic { constructor() { this.props = {}; } setState(s) { Object.assign(this.state, typeof s === 'function' ? s(this.state) : s); } }
  ${cls}
  document.querySelectorAll('a[data-lang]').forEach(function (a) { a.addEventListener('click', function () { try { localStorage.setItem('soniqus-lang', a.dataset.lang); } catch (e) {} }); });
  var clock = document.querySelector('[data-clock]');
  function tick() { if (!clock) return; var d = new Date(); clock.textContent = clock.dataset.clock === 'es' ? d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
  tick(); setInterval(tick, 15000);
  var c = new Component();
  document.querySelectorAll('canvas[data-viz]').forEach(function (el) { c.cv[el.dataset.viz] = el; });
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) c.raf = requestAnimationFrame(c.loop);
  else { c.data(); c.hist.unshift(c.data().spec); c.loop(); cancelAnimationFrame(c.raf); }
})();
`);

// recursos
// La imagen del reproductor es una captura real de la app (web/appshot.js); si falta, se usa la del diseño.
fs.copyFileSync(fs.existsSync(path.join(here, 'soniqus-app.png')) ? path.join(here, 'soniqus-app.png') : path.join(unp, 'dc31b206-e47b-462f-a975-e7db4563ec9a.png'), path.join(dist, 'assets/soniqus-app.png'));
fs.copyFileSync(path.join(root, 'assets/nuvola-logo.png'), path.join(dist, 'assets/nuvola-logo.png'));
fs.writeFileSync(path.join(dist, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#0a0f5c"/><circle cx="50" cy="50" r="23.5" fill="none" stroke="#f4ff3a" stroke-width="9"/><circle cx="50" cy="50" r="8.5" fill="#f4ff3a"/></svg>\n`);
fs.copyFileSync(path.join(root, 'build/icon-32.png'), path.join(dist, 'favicon-32.png'));
fs.copyFileSync(path.join(root, 'build/icon-256.png'), path.join(dist, 'apple-touch-icon.png'));
if (fs.existsSync(path.join(here, 'og.png'))) fs.copyFileSync(path.join(here, 'og.png'), path.join(dist, 'assets/og.png'));
fs.copyFileSync(path.join(root, 'release', DMG), path.join(dist, 'descargas', DMG));
fs.copyFileSync(path.join(root, 'release', EXE), path.join(dist, 'descargas', EXE));
// Política de privacidad (la piden la Mac App Store y la Microsoft Store): /privacy/ (EN), /es/privacidad/, /ca/privacitat/
const PRIV = {
  en: { dir: 'privacy', title: 'Privacy policy', upd: 'Last updated: 27 November 2026', body: [
    ['Soniqus does not collect any data', 'Soniqus is a music player that runs on your computer. It has no account, no ads, no analytics and no tracking. NUVOLACAT does not receive any information about you or about how you use the app.'],
    ['What stays on your computer', 'Your settings, playlists, equalizer presets and the list of files you open are saved only on your computer, inside the app’s own data folder. You can erase them at any time from Settings · System · Clear cache, or by uninstalling the app.'],
    ['Optional internet features', 'If you turn on “Song info” or “Cover art” (Settings · Internet), Soniqus looks up the title and artist of the song you are editing on MusicBrainz (musicbrainz.org) and downloads the cover from the Cover Art Archive (coverartarchive.org). Those requests go straight from your computer to those services and are subject to their own privacy policies. Internet radio streams you add are played directly from the address you enter. You can switch all of this off in Settings · Internet.'],
    ['Children', 'Soniqus is suitable for all ages and does not knowingly collect information from anyone, including children.'],
    ['Contact', 'Soniqus is made by NUVOLACAT (Jordi Ruiz Bover), Sant Joan de Vilatorrada, Spain. Questions: <a href="mailto:hola@soniqus.com">hola@soniqus.com</a>.'],
  ], back: 'Back to soniqus.com', home: '/' },
  es: { dir: 'es/privacidad', title: 'Política de privacidad', upd: 'Última actualización: 27 de noviembre de 2026', body: [
    ['Soniqus no recoge ningún dato', 'Soniqus es un reproductor de música que funciona en tu ordenador. No tiene cuenta, ni anuncios, ni analítica, ni rastreo. NUVOLACAT no recibe ninguna información sobre ti ni sobre cómo usas la aplicación.'],
    ['Lo que se queda en tu ordenador', 'Tus ajustes, listas, presets del ecualizador y la lista de archivos que abres se guardan solo en tu ordenador, en la carpeta de datos de la propia aplicación. Puedes borrarlos cuando quieras desde Ajustes · Sistema · Borrar caché o desinstalando la aplicación.'],
    ['Funciones de internet opcionales', 'Si activas «Info de canciones» o «Buscar carátulas» (Ajustes · Internet), Soniqus busca el título y el artista de la canción que estás editando en MusicBrainz (musicbrainz.org) y descarga la carátula de Cover Art Archive (coverartarchive.org). Esas peticiones van directamente de tu ordenador a esos servicios y se rigen por sus propias políticas de privacidad. Las radios por internet que añades suenan directamente desde la dirección que escribes. Puedes desactivar todo esto en Ajustes · Internet.'],
    ['Menores', 'Soniqus es apta para todas las edades y no recoge información de nadie, tampoco de menores.'],
    ['Contacto', 'Soniqus es de NUVOLACAT (Jordi Ruiz Bover), Sant Joan de Vilatorrada (España). Dudas: <a href="mailto:hola@soniqus.com">hola@soniqus.com</a>.'],
  ], back: 'Volver a soniqus.com', home: '/es/' },
  ca: { dir: 'ca/privacitat', title: 'Política de privacitat', upd: 'Darrera actualització: 27 de novembre de 2026', body: [
    ['Soniqus no recull cap dada', 'Soniqus és un reproductor de música que funciona al teu ordinador. No té compte, ni anuncis, ni analítica, ni rastreig. NUVOLACAT no rep cap informació sobre tu ni sobre com fas servir l’aplicació.'],
    ['El que es queda al teu ordinador', 'Els teus ajustos, llistes, presets de l’equalitzador i la llista de fitxers que obres es desen només al teu ordinador, a la carpeta de dades de la mateixa aplicació. Els pots esborrar quan vulguis des d’Ajustos · Sistema · Esborra la memòria cau o desinstal·lant l’aplicació.'],
    ['Funcions d’internet opcionals', 'Si actives «Info de cançons» o «Cerca caràtules» (Ajustos · Internet), Soniqus cerca el títol i l’artista de la cançó que estàs editant a MusicBrainz (musicbrainz.org) i baixa la caràtula de Cover Art Archive (coverartarchive.org). Aquestes peticions van directament del teu ordinador a aquests serveis i es regeixen per les seves pròpies polítiques de privacitat. Les ràdios per internet que afegeixes sonen directament des de l’adreça que escrius. Ho pots desactivar tot a Ajustos · Internet.'],
    ['Menors', 'Soniqus és apta per a totes les edats i no recull informació de ningú, tampoc de menors.'],
    ['Contacte', 'Soniqus és de NUVOLACAT (Jordi Ruiz Bover), Sant Joan de Vilatorrada. Dubtes: <a href="mailto:hola@soniqus.com">hola@soniqus.com</a>.'],
  ], back: 'Torna a soniqus.com', home: '/es/' },
};
for (const [lg, P] of Object.entries(PRIV)) {
  fs.mkdirSync(path.join(dist, P.dir), { recursive: true });
  fs.writeFileSync(path.join(dist, P.dir, 'index.html'), `<!DOCTYPE html><html lang="${lg}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${P.title} — soniqus</title><link rel="icon" href="/favicon.svg"><link rel="canonical" href="${SITE}/${P.dir}/"><link rel="stylesheet" href="/assets/site.css?v=${VERSION}"></head><body><main style="max-width:760px;margin:0 auto;padding:64px 24px 96px;line-height:1.6;color:#e6e8ff;font-size:18px">
<a href="${P.home}" style="font-family:'Unbounded',sans-serif;font-weight:900;font-size:28px;color:#f4ff3a;text-decoration:none;letter-spacing:-.04em">soniqus</a>
<h1 style="font-family:'Unbounded',sans-serif;font-weight:900;font-size:clamp(34px,6vw,56px);line-height:1;letter-spacing:-.045em;color:#fff;margin:40px 0 8px">${P.title}</h1>
<p style="color:#9da3e6;margin:0 0 32px;font-size:15px">${P.upd}</p>
${P.body.map(([h, t]) => `<h2 style="font-family:'Unbounded',sans-serif;font-size:21px;color:#f4ff3a;margin:32px 0 8px">${h}</h2><p style="margin:0">${t}</p>`).join('\n')}
<p style="margin-top:48px"><a href="${P.home}" style="color:#f4ff3a">${P.back}</a></p>
</main></body></html>\n`);
}
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${['/', '/es/'].map(u => `  <url><loc>${SITE}${u}</loc><xhtml:link rel="alternate" hreflang="en" href="${SITE}/"/><xhtml:link rel="alternate" hreflang="es" href="${SITE}/es/"/></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dist, '404.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>404 — soniqus</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/assets/site.css?v=${VERSION}"></head><body><main style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;text-align:center;padding:24px"><h1 style="margin:0;font-family:'Unbounded',sans-serif;font-weight:900;font-size:clamp(72px,18vw,220px);line-height:.88;letter-spacing:-.055em;color:#f4ff3a">404</h1><p style="margin:0;font-size:20px;color:#c9cdff">Track not found · Pista no encontrada</p><a href="/" style="background:#f4ff3a;color:#0a0f5c;font-family:'Unbounded',sans-serif;font-weight:700;font-size:18px;padding:16px 26px;border-radius:40px;box-shadow:0 6px 0 #b9c400">soniqus.com</a></main></body></html>\n`);
fs.writeFileSync(path.join(dist, '.htaccess'), `ErrorDocument 404 /404.html\n<IfModule mod_headers.c>\n  <FilesMatch "\\.(dmg|exe)$">\n    Header set Content-Disposition attachment\n    Header set Cache-Control "public, max-age=31536000, immutable"\n  </FilesMatch>\n</IfModule>\nAddType application/x-apple-diskimage .dmg\nAddType application/vnd.microsoft.portable-executable .exe\n`);
console.log(`web/dist lista · ${DMG} (${MB} MB) · ${hov.size} estilos hover`);
