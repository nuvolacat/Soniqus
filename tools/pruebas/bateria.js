// Batería de pruebas de Soniqus. Se ejecuta DENTRO de la app (proceso principal) con:
//   SONIQUS_TEST=<carpeta de resultados> SONIQUS_TEST_SCRIPT=tools/pruebas/bateria.js electron .
// (o con `node tools/pruebas/ejecutar.mjs`, que además prepara los archivos de prueba y resume el resultado).
// Cada prueba conduce la interfaz real (window.__app) y comprueba el estado; nada de simulacros del reproductor.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { ipcMain } = require('electron');

module.exports = ({ app, win, dir }) => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const js = code => win.webContents.executeJavaScript(code, true);
  const WINDOWS = process.platform === 'win32';
  const SIM_MAS = !!process.env.SONIQUS_SIM_MAS;
  const only = (process.env.SONIQUS_PRUEBAS || '').split(',').filter(Boolean);
  const results = [], consoleErrors = [];
  win.webContents.on('console-message', (e, level, message) => { if (level >= 2 && !/Autofill|DevTools/.test(message)) consoleErrors.push(message); });

  // ---------- archivos de prueba ----------
  const FX = path.join(os.tmpdir(), 'soniqus-pruebas');
  const wav = (secs, freq, sr = 8000) => {
    const n = Math.round(sr * secs), pcm = Buffer.alloc(n * 2), h = Buffer.alloc(44);
    for (let i = 0; i < n; i++) pcm.writeInt16LE(Math.round(Math.sin(2 * Math.PI * freq * i / sr) * 9000), i * 2);
    h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
    h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
    return Buffer.concat([h, pcm]);
  };
  const mk = (d, files) => { fs.mkdirSync(d, { recursive: true }); for (const [n, b] of Object.entries(files)) fs.writeFileSync(path.join(d, n), b); return d; };
  function fixtures() {
    try { for (const f of walkAll(FX)) try { fs.chmodSync(f, 0o644); } catch (e) { /* nada */ } } catch (e) { /* primera vez */ }
    fs.rmSync(FX, { recursive: true, force: true });
    // 1.100 canciones (enlaces duros a 40 bases distintas: rutas distintas, casi sin ocupar disco)
    const base = path.join(FX, 'base'); fs.mkdirSync(base, { recursive: true });
    for (let i = 0; i < 40; i++) fs.writeFileSync(path.join(base, `b${i}.wav`), wav(20, 220 + i * 30));
    const mil = path.join(FX, 'mil'); fs.mkdirSync(mil);
    for (let i = 1; i <= 1100; i++) { const dst = path.join(mil, `${String(i).padStart(4, '0')} - Canción ${i}.wav`), src = path.join(base, `b${i % 40}.wav`); try { fs.linkSync(src, dst); } catch (e) { fs.copyFileSync(src, dst); } }
    // 25 canciones (para comprobar la bolsa del aleatorio entera)
    const v25 = path.join(FX, 'v25'); fs.mkdirSync(v25);
    for (let i = 1; i <= 25; i++) fs.linkSync(path.join(base, `b${i % 40}.wav`), path.join(v25, `${String(i).padStart(2, '0')}.wav`));
    // canciones cortas (1,2 s) para el final de canción y de lista
    mk(path.join(FX, 'cortas'), Object.fromEntries([1, 2, 3, 4].map(i => [`c${i}.wav`, wav(1.2, 300 + i * 100)])));
    // buenas y malas mezcladas: 10 buenas, 6 dañadas (bytes al azar), 6 sin permiso (no en Windows) + 6 que no existen (en la m3u)
    const mal = path.join(FX, 'malas'); fs.mkdirSync(mal);
    const order = [];
    for (let i = 1; i <= 10; i++) { fs.writeFileSync(path.join(mal, `ok${i}.wav`), wav(20, 400 + i * 20)); order.push(`ok${i}.wav`); }
    for (let i = 1; i <= 6; i++) { const b = Buffer.alloc(40000); for (let k = 0; k < b.length; k++) b[k] = (k * 7919 + i * 131) & 255; fs.writeFileSync(path.join(mal, `danada${i}.mp3`), b); order.push(`danada${i}.mp3`); }
    if (!WINDOWS) for (let i = 1; i <= 6; i++) { const f = path.join(mal, `bloqueada${i}.wav`); fs.writeFileSync(f, wav(5, 500)); fs.chmodSync(f, 0); order.push(`bloqueada${i}.wav`); }
    for (let i = 1; i <= 6; i++) order.push(`no-existe${i}.wav`);
    order.sort((a, b) => ((a.length * 31 + a.charCodeAt(a.length - 5)) % 7) - ((b.length * 31 + b.charCodeAt(b.length - 5)) % 7));
    fs.writeFileSync(path.join(FX, 'malas.m3u'), '#EXTM3U\n' + order.map(n => 'malas/' + n).join('\n') + '\n');
    // solo malas
    const tod = path.join(FX, 'todasmalas'); fs.mkdirSync(tod);
    for (let i = 1; i <= 5; i++) { const b = Buffer.alloc(20000, i); fs.writeFileSync(path.join(tod, `x${i}.mp3`), b); }
    // listas
    const L = path.join(FX, 'listas'); mk(path.join(L, 'sub'), { 'a.wav': wav(3, 330), 'b.wav': wav(3, 440) });
    fs.writeFileSync(path.join(L, 'rel.m3u'), '﻿#EXTM3U\n#EXTINF:3,Artista - Título A\nsub/a.wav\n\n#EXTINF:3,B\nsub\\b.wav\nhttp://radio.example/stream\nno-existe.wav\n');
    fs.writeFileSync(path.join(L, 'abs.m3u8'), path.join(L, 'sub', 'a.wav') + '\n');
    fs.writeFileSync(path.join(L, 'lista.pls'), '[playlist]\nFile2=sub/b.wav\nTitle2=Segunda\nFile1=sub/a.wav\nTitle1=Primera\nNumberOfEntries=2\n');
    fs.writeFileSync(path.join(L, 'disco.cue'), 'TITLE "Disco"\nFILE "sub/a.wav" WAVE\n  TRACK 01 AUDIO\nFILE "sub/b.wav" WAVE\n');
    // mp3 real (la canción de bienvenida) para las etiquetas
    const welcome = path.join(__dirname, '..', '..', 'app', 'assets', 'Soniqus - So Good to Be True.mp3');
    const alt = path.join(process.resourcesPath || '', 'app', 'app', 'assets', 'Soniqus - So Good to Be True.mp3');
    mk(path.join(FX, 'mp3'), {});
    try { fs.copyFileSync(fs.existsSync(welcome) ? welcome : alt, path.join(FX, 'mp3', 'cancion.mp3')); } catch (e) { /* sin mp3 */ }
  }
  function* walkAll(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) yield* walkAll(p); else yield p; } }

  // ---------- utilidades dentro de la página ----------
  const HELPERS = `(() => {
    const a = window.__app, sl = ms => new Promise(r => setTimeout(r, ms));
    window.__T = {
      sl,
      async load(paths, { play = true, shuffle = false, repeat = false, formats = null } = {}) {
        a.clearList(); a.setState({ vol: 0, shuffle, repeat, view: 'viz', win: 'full', clearArm: false }); await sl(30);
        const r = await sq.expand(paths, formats);
        a.addItems(r.items, r.folder, play); await sl(60);
        return a.tracks.length;
      },
      async scanned(ms = 60000) { const t0 = Date.now(); while ((a.scanning || a.tracks.some(t => !t.scanned)) && Date.now() - t0 < ms) await sl(40); return !a.tracks.some(t => !t.scanned); },
      rec() {
        const log = []; let last = a.state.idx, t0 = performance.now();
        const iv = setInterval(() => { if (a.state.idx !== last) { last = a.state.idx; log.push({ t: performance.now() - t0, idx: last }); } }, 2);
        const evs = [], A = a.audio;
        const on = ev => () => evs.push({ t: performance.now() - t0, ev, idx: a.state.idx });
        const hs = A ? ['error', 'playing', 'ended'].map(ev => { const h = on(ev); A.addEventListener(ev, h); return [ev, h]; }) : [];
        return { log, evs, stop() { clearInterval(iv); if (A) for (const [ev, h] of hs) A.removeEventListener(ev, h); return { log, evs }; } };
      },
      id: () => a.tracks[a.state.idx] && a.tracks[a.state.idx].id,
      name: i => { const t = a.tracks[i == null ? a.state.idx : i]; return t ? (t.path || t.url).split(/[\\\\/]/).pop() : null; },
    };
    return true;
  })()`;

  // ---------- registro de pruebas ----------
  const tests = [];
  const T = (name, fn, opts = {}) => tests.push({ name, fn, ...opts });
  const check = (cond, msg) => { if (!cond) throw new Error(msg); };

  // 1. Lista grande
  T('Carga de 1.100 canciones y lectura de etiquetas', async () => {
    const n = await js(`__T.load([${JSON.stringify(path.join(FX, 'mil'))}], { play: false })`);
    check(n === 1100, `hay ${n} canciones, esperaba 1100`);
    const ok = await js(`__T.scanned(120000)`);
    check(ok, 'el escaneo no terminó');
    const bad = await js(`__app.tracks.filter(t => t.missing || t.error).length`);
    check(bad === 0, `${bad} canciones marcadas como malas`);
    const order = await js(`[__T.name(0), __T.name(1), __T.name(1099)]`);
    check(order[0].startsWith('0001') && order[1].startsWith('0002') && order[2].startsWith('1100'), 'orden natural: ' + order);
    return '1.100 canciones, orden natural, ' + (await js(`Math.round(__app.tracks.reduce((s, t) => s + (t.d || 0), 0))`)) + ' s en total';
  });

  T('Aleatorio en 1.100 canciones: cada «Siguiente» avanza UNA sola canción', async () => {
    await js(`__T.load([${JSON.stringify(path.join(FX, 'mil'))}], { play: true, shuffle: true })`);
    await js(`__T.scanned(120000)`); await sleep(400);
    const r = await js(`(async () => {
      const seen = new Set([__T.id()]), steps = [];
      for (let k = 0; k < 120; k++) {
        const rec = __T.rec(); __app.vals.next(); await __T.sl(90); const { log } = rec.stop();
        steps.push(log.length); seen.add(__T.id());
      }
      await __T.sl(600);
      return { steps, distinct: seen.size, playing: __app.state.playing, paused: __app.audio.paused, src: __app.srcId === __T.id() };
    })()`);
    const multi = r.steps.filter(x => x !== 1).length;
    check(multi === 0, `${multi} pulsaciones cambiaron de canción 0 o varias veces: ${r.steps.join(',')}`);
    check(r.distinct === 121, `se repitieron canciones: ${r.distinct} distintas de 121`);
    check(r.playing && !r.paused && r.src, 'al acabar no está sonando la canción actual');
    return '120 pulsaciones, 120 saltos, 121 canciones distintas';
  });

  T('Bolsa del aleatorio: no repite hasta haber sonado todas', async () => {
    await js(`__T.load([${JSON.stringify(path.join(FX, 'v25'))}], { play: true, shuffle: true })`); await sleep(300);
    const r = await js(`(async () => { const ids = [__T.id()]; for (let k = 0; k < 24; k++) { __app.vals.next(); await __T.sl(40); ids.push(__T.id()); } return ids; })()`);
    check(new Set(r).size === 25, `en 25 canciones salieron ${new Set(r).size} distintas`);
    return '25 de 25 sin repetir';
  });

  T('Aleatorio: Anterior recorre el historial y Siguiente lo rehace', async () => {
    await js(`__T.load([${JSON.stringify(path.join(FX, 'mil'))}], { play: true, shuffle: true })`); await sleep(300);
    const r = await js(`(async () => {
      const fw = [__T.id()]; for (let k = 0; k < 10; k++) { __app.vals.next(); await __T.sl(40); fw.push(__T.id()); }
      const bk = []; for (let k = 0; k < 10; k++) { __app.setState({ t: 0 }); await __T.sl(10); __app.vals.prev(); await __T.sl(40); bk.push(__T.id()); }
      const rd = []; for (let k = 0; k < 10; k++) { __app.vals.next(); await __T.sl(40); rd.push(__T.id()); }
      // quitar de la lista una canción del historial: Anterior se la salta
      for (let k = 0; k < 3; k++) { __app.vals.next(); await __T.sl(40); }
      const h = __app.atras.slice(-3); const gone = h[2];
      __app.removeTrack(__app.tracks.findIndex(t => t.id === gone)); await __T.sl(40);
      __app.setState({ t: 0 }); await __T.sl(10); __app.vals.prev(); await __T.sl(40);
      const afterRemove = __T.id() === h[1];
      // mover canciones no rompe el historial (va por id, no por posición)
      __app.vals.next(); await __T.sl(40); const before = __app.atras[__app.atras.length - 1];
      __app.moveTrack(0, 500); __app.moveTrack(800, 2); await __T.sl(40);
      __app.setState({ t: 0 }); await __T.sl(10); __app.vals.prev(); await __T.sl(40);
      return { fw, bk, rd, afterRemove, afterMove: __T.id() === before };
    })()`);
    check(JSON.stringify(r.bk) === JSON.stringify(r.fw.slice(0, 10).reverse()), 'Anterior no deshace en orden');
    check(JSON.stringify(r.rd) === JSON.stringify(r.fw.slice(1)), 'Siguiente no rehace el mismo camino');
    check(r.afterRemove, 'tras quitar una canción del historial, Anterior no fue a la anterior válida');
    check(r.afterMove, 'tras mover canciones, Anterior no volvió a la canción correcta');
    return 'historial correcto, también tras quitar y mover';
  });

  T('Orden normal: Siguiente/Anterior, vuelta al principio y «Anterior» reinicia pasados 3 s', async () => {
    await js(`__T.load([${JSON.stringify(path.join(FX, 'v25'))}], { play: true })`); await sleep(300);
    const r = await js(`(async () => {
      const o = {}; __app.vals.next(); await __T.sl(40); o.n1 = __app.state.idx;
      __app.setState({ idx: 24, sel: 24, t: 0 }); await __T.sl(60); __app.vals.next(); await __T.sl(40); o.wrap = __app.state.idx;
      __app.setState({ t: 0 }); await __T.sl(10); __app.vals.prev(); await __T.sl(40); o.back = __app.state.idx;
      await __T.sl(3600); o.tNow = __app.state.t; __app.vals.prev(); await __T.sl(80); o.restart = __app.state.idx; o.t = __app.audio.currentTime;
      return o;
    })()`);
    check(r.n1 === 1, 'Siguiente desde la 1 no fue a la 2');
    check(r.wrap === 0, 'Siguiente desde la última no volvió a la primera');
    check(r.back === 24, 'Anterior desde la primera no fue a la última');
    check(r.tNow > 3 && r.restart === 24 && r.t < 1, `Anterior pasados 3 s no reinició la canción (t=${r.tNow}, idx=${r.restart}, pos=${r.t})`);
    return 'secuencial correcto';
  });

  T('Canciones que no se pueden abrir: se marcan con el motivo y no se encadenan', async () => {
    const n = await js(`__T.load([${JSON.stringify(path.join(FX, 'malas.m3u'))}], { play: false })`);
    await js(`__T.scanned(30000)`);
    const kinds = await js(`__app.tracks.map(t => [__T.name(__app.tracks.indexOf(t)), !!(t.missing || t.error), t.errKind || null])`);
    const want = k => kinds.filter(x => x[0].startsWith(k));
    check(want('no-existe').every(x => x[1] && x[2] === 'missing'), 'las que no existen no se marcan como «no se encuentra»');
    if (!WINDOWS) check(want('bloqueada').every(x => x[1] && x[2] === 'perm'), 'las bloqueadas no se marcan «sin permiso»: ' + JSON.stringify(want('bloqueada')));
    check(want('ok').every(x => !x[1]), 'alguna buena marcada como mala');
    // reproducir en aleatorio y en orden: solo las dañadas fallan (una vez cada una) y los saltos van espaciados
    const res = {};
    for (const shuffle of [true, false]) {
      await js(`(() => { for (const t of __app.tracks) if (t.errKind === 'format') { t.error = false; t.errKind = null; } __app.bag = []; __app.setState({ shuffle: ${shuffle}, idx: 0, sel: 0, t: 0, playing: true }); })()`);
      await sleep(400);
      res[shuffle] = await js(`(async () => {
        const rec = __T.rec(); const played = [];
        for (let k = 0; k < 30; k++) { __app.vals.next(); await __T.sl(260); const t = __app.tracks[__app.state.idx]; played.push(__T.name()); }
        await __T.sl(1200); const out = rec.stop();
        return { played, errors: out.evs.filter(e => e.ev === 'error').map(e => e.idx), times: out.evs.filter(e => e.ev === 'error').map(e => Math.round(e.t)), playing: __app.state.playing,
          marks: __app.tracks.filter(t => t.errKind === 'format').length, badPlayed: played.filter(p => /no-existe|bloqueada/.test(p)).length };
      })()`);
      const r = res[shuffle];
      check(r.badPlayed === 0, `${shuffle ? 'aleatorio' : 'orden'}: sonaron canciones ya marcadas`);
      const dup = r.errors.length - new Set(r.errors).size;
      check(dup === 0, `${shuffle ? 'aleatorio' : 'orden'}: una dañada falló más de una vez`);
      check(r.errors.length <= 6, `${shuffle ? 'aleatorio' : 'orden'}: ${r.errors.length} errores (máx. 6 dañadas)`);
      check(r.playing, `${shuffle ? 'aleatorio' : 'orden'}: se detuvo habiendo canciones buenas`);
    }
    const tech = await js(`(() => { const i = __app.tracks.findIndex(t => t.errKind === 'format'); if (i < 0) return null; __app.setState({ idx: i, playing: false }); return null; })()`);
    await sleep(100);
    const label = await js(`__app.vals.cur.artist`);
    check(/dañado|no compatible/i.test(label), 'la pantalla no explica el motivo: ' + label);
    return `${n} canciones; aleatorio ${res.true.errors.length} errores, orden ${res.false.errors.length} errores; motivo visible`;
  });

  T('Errores al reproducir sin escaneo previo: saltos espaciados y respetando el aleatorio', async () => {
    // Como si el escaneo aún no hubiera llegado: se fuerzan como «escaneadas» para que fallen al sonar
    await js(`(async () => { __app.clearList(); __app.setState({ vol: 0, shuffle: true });
      const r = await sq.expand([${JSON.stringify(path.join(FX, 'malas.m3u'))}], null);
      for (const it of r.items) { const t = __app.mkTrack(it); t.scanned = true; __app.tracks.push(t); }
      __app.forceUpdate(); })()`);
    await sleep(100);
    const r = await js(`(async () => {
      const bad = __app.tracks.findIndex(t => /no-existe/.test(t.path));
      __app.setState({ idx: bad, sel: bad, t: 0, playing: true }); await __T.sl(50);
      const rec = __T.rec(); await __T.sl(4000); const out = rec.stop();
      return { log: out.log.map(x => Math.round(x.t)), errs: out.evs.filter(e => e.ev === 'error').length, playing: __app.state.playing, now: __T.name(), paused: __app.audio.paused };
    })()`);
    const gaps = r.log.slice(1).map((t, i) => t - r.log[i]);
    check(gaps.every(g => g >= 200), 'saltos demasiado seguidos: ' + gaps.join(','));
    check(r.playing && /^ok/.test(r.now) && !r.paused, `no acabó sonando una buena (${r.now}, errores ${r.errs})`);
    return `${r.errs} errores, ${r.log.length} saltos con ≥200 ms entre ellos, suena ${r.now}`;
  });

  T('Lista en la que no suena ninguna: se detiene y lo explica', async () => {
    await js(`__T.load([${JSON.stringify(path.join(FX, 'todasmalas'))}], { play: true, shuffle: true })`);
    await sleep(5000);
    const r = await js(`({ playing: __app.state.playing, errs: __app.tracks.filter(t => t.error).length, label: __app.vals.cur.artist })`);
    check(!r.playing, 'sigue «reproduciendo» sin ninguna canción válida');
    check(r.errs >= 1 && r.errs <= 5, `${r.errs} marcadas`);
    check(/dañado|no compatible|reproducir/i.test(r.label), 'sin explicación: ' + r.label);
    return `parada tras ${r.errs} intentos · «${r.label}»`;
  });

  T('Final de canción: orden (se para al acabar la lista), Repetir y Aleatorio', async () => {
    const C = JSON.stringify(path.join(FX, 'cortas'));
    await js(`__T.load([${C}], { play: true })`);
    await sleep(6500);
    const seq = await js(`({ playing: __app.state.playing, idx: __app.state.idx })`);
    check(!seq.playing && seq.idx === 0, `en orden no se paró al final (${JSON.stringify(seq)})`);
    await js(`__T.load([${C}], { play: true, repeat: true })`);
    const rep = await js(`(async () => { const rec = __T.rec(); await __T.sl(4200); const o = rec.stop(); return { changes: o.log.length, ended: o.evs.filter(e => e.ev === 'ended').length, playing: __app.state.playing }; })()`);
    check(rep.changes === 0 && rep.playing, `Repetir cambió de canción (${JSON.stringify(rep)})`);
    await js(`__T.load([${C}], { play: true, shuffle: true })`);
    const sh = await js(`(async () => { const ids = [__T.id()]; const rec = __T.rec(); await __T.sl(4300); const o = rec.stop(); return { changes: o.log.map(x => x.idx), playing: __app.state.playing }; })()`);
    check(sh.changes.length >= 2 && sh.playing, `Aleatorio no siguió al acabar (${JSON.stringify(sh)})`);
    check(sh.changes.every((x, i) => i === 0 || x !== sh.changes[i - 1]), 'Aleatorio repitió la misma seguida');
    return 'correcto en los tres modos';
  });

  T('Botón VACIAR: pide confirmación, vacía todo y se puede volver a añadir', async () => {
    await js(`__T.load([${JSON.stringify(path.join(FX, 'v25'))}], { play: true, shuffle: true })`);
    await js(`(async () => { for (let k = 0; k < 4; k++) { __app.vals.next(); await __T.sl(30); } })()`);
    await js(`__app.setState({ view: 'list' })`); await sleep(700);
    const btn = await js(`(() => { const el = [...document.querySelectorAll('div')].find(d => d.children.length === 2 && /^VACIAR$/.test(d.textContent.trim())); if (!el) return null; el.click(); return el.getBoundingClientRect().width; })()`);
    check(btn, 'no aparece el botón VACIAR en la lista');
    await sleep(80);
    const armed = await js(`({ n: __app.tracks.length, arm: __app.state.clearArm, label: [...document.querySelectorAll('div')].some(d => /PULSA OTRA VEZ/.test(d.textContent) && d.children.length === 2) })`);
    check(armed.n === 25 && armed.arm && armed.label, 'la primera pulsación no pide confirmación o ya vació: ' + JSON.stringify(armed));
    await sleep(4300);
    check(!(await js(`__app.state.clearArm`)), 'la confirmación no caduca');
    await js(`__app.vals.clearAll()`); await sleep(50); await js(`__app.vals.clearAll()`); await sleep(150);
    const r = await js(`({ n: __app.tracks.length, playing: __app.state.playing, src: __app.audio.getAttribute('src'), atras: __app.atras.length, bag: __app.bag.length, info: __app.vals.listInfo, snap: __app.snapshot().playlist.length, title: __app.vals.cur.title })`);
    check(r.n === 0 && !r.playing && !r.src && !r.atras && !r.bag && r.snap === 0, 'no quedó vacía del todo: ' + JSON.stringify(r));
    await js(`__app.vals.clearAll()`); // con la lista vacía no hace nada
    const n = await js(`__T.load([${JSON.stringify(path.join(FX, 'cortas'))}], { play: true })`); await sleep(400);
    check(n === 4 && (await js(`__app.state.playing && !__app.audio.paused`)), 'tras vaciar no se puede volver a añadir y reproducir');
    return `vacía (${r.info}); botón de ${Math.round(btn)} px`;
  });

  T('Quitar y mover canciones: la canción actual y la selección siguen siendo las correctas (300 operaciones al azar)', async () => {
    await js(`__T.load([${JSON.stringify(path.join(FX, 'v25'))}], { play: false })`);
    const r = await js(`(async () => {
      let seed = 7; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
      for (let k = 0; k < 300 && __app.tracks.length > 1; k++) {
        const n = __app.tracks.length, curId = __T.id(), op = rnd(3);
        if (op === 0) { const i = rnd(n); const wasCur = i === __app.state.idx; __app.removeTrack(i); await __T.sl(1);
          if (!wasCur && __T.id() !== curId) return 'quitar la ' + i + ' cambió la canción actual';
          if (__app.state.idx >= __app.tracks.length || __app.state.sel >= __app.tracks.length) return 'índice fuera de rango tras quitar';
          if (__app.tracks.length < 5) { const r2 = await sq.expand([${JSON.stringify(path.join(FX, 'v25'))}], null); __app.addItems(r2.items, false, false); await __T.sl(1); } }
        else if (op === 1) { const f = rnd(n), t = rnd(n + 1); __app.moveTrack(f, t); await __T.sl(1); if (__T.id() !== curId) return 'mover ' + f + '→' + t + ' cambió la canción actual'; }
        else { __app.setState({ idx: rnd(n), sel: rnd(n) }); await __T.sl(1); }
      }
      return 'ok';
    })()`);
    check(r === 'ok', r);
    return '300 operaciones sin descuadres';
  });

  T('Guardar y recuperar la lista al reabrir', async () => {
    await js(`__T.load([${JSON.stringify(path.join(FX, 'v25'))}], { play: false })`);
    await js(`(() => { __app.setState({ idx: 7, sel: 7, shuffle: true, repeat: false }); })()`); await sleep(100);
    await js(`sq.saveStateSync(__app.snapshot())`);
    const ready = new Promise(r => ipcMain.once('ready', r));
    win.webContents.reload(); await ready; await sleep(800); await js(HELPERS);
    const r = await js(`({ n: __app.tracks.length, idx: __app.state.idx, shuffle: __app.state.shuffle, name: __T.name() })`);
    check(r.n === 25 && r.idx === 7 && r.shuffle && r.name === '08.wav', 'no se recuperó igual: ' + JSON.stringify(r));
    return 'lista, posición y aleatorio recuperados';
  });

  T('Listas m3u/m3u8/pls/cue (rutas relativas, barras de Windows, BOM, títulos, radios)', async () => {
    const L = path.join(FX, 'listas');
    const r = await js(`(async () => {
      const ex = async (p, f) => (await sq.expand([p], f)).items;
      return {
        rel: await ex(${JSON.stringify(path.join(L, 'rel.m3u'))}), abs: await ex(${JSON.stringify(path.join(L, 'abs.m3u8'))}),
        pls: await ex(${JSON.stringify(path.join(L, 'lista.pls'))}), cue: await ex(${JSON.stringify(path.join(L, 'disco.cue'))}),
        onlyMp3: await ex(${JSON.stringify(path.join(L, 'sub'))}, ['mp3']), folder: await ex(${JSON.stringify(path.join(L, 'sub'))}, null),
      };
    })()`);
    const b = p => p && p.path && path.basename(p.path);
    check(r.rel.length === 4 && b(r.rel[0]) === 'a.wav' && r.rel[0].title === 'Artista - Título A' && b(r.rel[1]) === 'b.wav' && r.rel[2].url && b(r.rel[3]) === 'no-existe.wav', 'm3u relativa: ' + JSON.stringify(r.rel));
    check(r.abs.length === 1 && b(r.abs[0]) === 'a.wav', 'm3u8');
    check(r.pls.length === 2 && b(r.pls[0]) === 'a.wav' && r.pls[0].title === 'Primera', 'pls en orden de número');
    check(r.cue.length === 2, 'cue');
    check(r.onlyMp3.length === 0 && r.folder.length === 2, 'filtro de formatos');
    // radio con «Radio por internet» desactivado: no entra en la lista
    const n = await js(`(async () => { __app.setState(st => ({ prefs: { ...st.prefs, stream: false } })); await __T.sl(20); const n = await __T.load([${JSON.stringify(path.join(L, 'rel.m3u'))}], { play: false }); __app.setState(st => ({ prefs: { ...st.prefs, stream: true } })); return n; })()`);
    check(n === 3, `con la radio desactivada entraron ${n} (esperaba 3)`);
    return 'las cuatro clases de lista y el filtro de formatos';
  });

  T('Pulsar Siguiente 60 veces seguidas sin esperar', async () => {
    await js(`__T.load([${JSON.stringify(path.join(FX, 'mil'))}], { play: true, shuffle: true })`); await sleep(500);
    const r = await js(`(async () => { const rec = __T.rec(); for (let k = 0; k < 60; k++) __app.vals.next(); await __T.sl(1500); const o = rec.stop();
      return { changes: o.log.length, errs: o.evs.filter(e => e.ev === 'error').length, playing: __app.state.playing, paused: __app.audio.paused, ok: __app.srcId === __T.id(), err: __app.tracks.filter(t => t.error).length }; })()`);
    check(r.errs === 0 && r.err === 0, `${r.errs} errores al saltar deprisa`);
    check(r.playing && !r.paused && r.ok, 'después no suena la canción que marca la pantalla: ' + JSON.stringify(r));
    return `${r.changes} cambios, sin errores, suena la correcta`;
  });

  T('Teclado: espacio, flechas, Enter y Suprimir en la lista', async () => {
    await js(`__T.load([${JSON.stringify(path.join(FX, 'v25'))}], { play: false })`);
    const key = k => `window.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(k)}, bubbles: true }))`;
    const r = await js(`(async () => {
      const o = {}; ${key(' ')}; await __T.sl(80); o.play1 = __app.state.playing; ${key(' ')}; await __T.sl(80); o.play2 = __app.state.playing;
      __app.setState({ view: 'list', win: 'full', sel: 0 }); await __T.sl(700);
      ${key('ArrowDown')}; ${key('ArrowDown')}; await __T.sl(40); o.sel = __app.state.sel;
      ${key('Enter')}; await __T.sl(80); o.idx = __app.state.idx; o.playing = __app.state.playing;
      const n = __app.tracks.length; ${key('Delete')}; await __T.sl(60); o.removed = n - __app.tracks.length;
      return o; })()`);
    check(r.play1 === true && r.play2 === false, 'espacio no alterna');
    check(r.sel === 2 && r.idx === 2 && r.playing, 'flechas/Enter: ' + JSON.stringify(r));
    check(r.removed === 1, 'Suprimir no quita la seleccionada');
    return 'correcto';
  });

  T('Rendimiento con 1.100 canciones (repintado de la interfaz)', async () => {
    await js(`__T.load([${JSON.stringify(path.join(FX, 'mil'))}], { play: false })`); await js(`__T.scanned(120000)`);
    const m = await js(`(async () => {
      const time = async () => { const ts = []; for (let k = 0; k < 15; k++) { const t0 = performance.now(); __app.forceUpdate(); await new Promise(r => requestAnimationFrame(() => r())); ts.push(performance.now() - t0); } ts.sort((a, b) => a - b); return Math.round(ts[7]); };
      __app.setState({ view: 'viz' }); await __T.sl(900); const viz = await time();
      __app.setState({ view: 'list' }); await __T.sl(1200); const list = await time();
      __app.setState({ view: 'viz' }); await __T.sl(600);
      return { viz, list };
    })()`);
    check(m.viz < 40, `pantalla visual: ${m.viz} ms por repintado`);
    check(m.list < 400, `lista: ${m.list} ms por repintado`);
    return `visual ${m.viz} ms · lista abierta ${m.list} ms (mediana)`;
  });

  T('Etiquetas ID3: escribir en una copia y volver a leerlas', async () => {
    const src = path.join(FX, 'mp3', 'cancion.mp3'), dst = path.join(FX, 'mp3', 'copia.mp3');
    if (!fs.existsSync(src)) return 'sin mp3 de prueba (omitida)';
    const r = await js(`(async () => { const w = await sq.writeTags(${JSON.stringify(src)}, { title: 'Título ñandú', artist: 'Artista €', album: 'Álbum', year: '2026', genre: 'Pop', track: '3', comment: 'hola' }, null, ${JSON.stringify(dst)});
      const t = await sq.readTags(${JSON.stringify(dst)}, false); return { w, t }; })()`);
    check(r.w && r.w.ok, 'no se escribió: ' + JSON.stringify(r.w));
    check(r.t.tags.title === 'Título ñandú' && r.t.tags.artist === 'Artista €' && r.t.tags.album === 'Álbum' && String(r.t.tags.year) === '2026', 'no se leen igual: ' + JSON.stringify(r.t.tags));
    return 'escritas y leídas con acentos y €';
  });

  T('Presets del ecualizador', async () => {
    const r = await js(`(async () => {
      __app.applyPreset('Rock'); await __T.sl(20); const rock = __app.state.eq.join() !== Array(20).fill(0).join();
      __app.setState({ presetDraft: 'Mi preset' }); await __T.sl(10); __app.savePreset(); await __T.sl(20);
      const saved = !!__app.state.userPresets['Mi preset'] && __app.state.preset === 'Mi preset';
      __app.setState({ presetDraft: 'rock' }); await __T.sl(10); __app.savePreset(); await __T.sl(20);
      const renamed = Object.keys(__app.state.userPresets).includes('rock 2');
      __app.deletePreset('Mi preset'); __app.deletePreset('rock 2'); await __T.sl(20);
      return { rock, saved, renamed, left: Object.keys(__app.state.userPresets).length };
    })()`);
    check(r.rock && r.saved && r.renamed && r.left === 0, JSON.stringify(r));
    return 'aplicar, guardar, no pisar los de fábrica y borrar';
  });

  T('Cambiar de modo de ventana y de pantalla sin errores', async () => {
    await js(`__T.load([${JSON.stringify(path.join(FX, 'v25'))}], { play: true })`);
    await js(`(async () => { for (const w of ['compact', 'min', 'full', 'compact', 'full']) { __app.setState({ win: w }); await __T.sl(350); }
      for (const v of ['list', 'settings', 'info', 'about', 'home', 'viz']) { __app.setState({ view: v }); await __T.sl(300); } })()`);
    return 'compacto, mini, consola y todas las pantallas';
  });

  if (SIM_MAS) T('Mac App Store (simulada): pedir acceso a la carpeta una sola vez y recuperar las canciones', async () => {
    const d = path.join(FX, 'sandbox'); mk(d, { 's1.wav': wav(5, 300), 's2.wav': wav(5, 350), 's3.wav': wav(5, 400) });
    for (const f of fs.readdirSync(d)) fs.chmodSync(path.join(d, f), 0);
    const need = await js(`(async () => [await sq.needAccess([${JSON.stringify(path.join(d, 's1.wav'))}, ${JSON.stringify(path.join(d, 's2.wav'))}]), await sq.needAccess([${JSON.stringify(path.join(app.getPath('userData'), 'x.mp3'))}])])()`);
    check(need[0] && need[0].suggest === d && need[1] === null, 'carpetas a pedir: ' + JSON.stringify(need));
    await js(`__app.askedFor.clear()`);
    await js(`__T.load([${JSON.stringify(d)}], { play: false })`); await js(`__T.scanned(10000)`); await sleep(1500);
    const st1 = await js(`({ perm: __app.tracks.filter(t => t.errKind === 'perm').length, asked: [...__app.askedFor] })`);
    check(st1.perm === 3, 'no se marcaron «sin permiso»: ' + JSON.stringify(st1));
    check(st1.asked.length === 1, 'pidió acceso ' + st1.asked.length + ' veces');
    // el usuario da acceso (aquí: se devuelve el permiso) → se vuelven a leer y suenan
    for (const f of fs.readdirSync(d)) fs.chmodSync(path.join(d, f), 0o644);
    await js(`(async () => { __app.askedFor.clear(); await __app.askAccess(__app.tracks.map(t => t.path), true); })()`);
    await js(`__T.scanned(10000)`); await sleep(300);
    const st2 = await js(`(async () => ({ bad: __app.tracks.filter(t => t.missing || t.error).length, again: await sq.needAccess([${JSON.stringify(path.join(d, 's1.wav'))}]) }))()`);
    check(st2.bad === 0 && st2.again === null, 'tras dar acceso: ' + JSON.stringify(st2));
    return 'una sola petición de acceso; tras darlo, las 3 vuelven a sonar y la carpeta queda recordada';
  });

  // ---------- ejecución ----------
  ipcMain.once('ready', async () => {
    const t0 = Date.now();
    try {
      fixtures();
      await sleep(1200);
      await js(HELPERS);
      for (const t of tests) {
        if (only.length && !only.some(o => t.name.toLowerCase().includes(o.toLowerCase()))) continue;
        const s = Date.now(); let ok = true, detail;
        const errsBefore = consoleErrors.length;
        try { detail = await Promise.race([t.fn(), sleep(180000).then(() => { throw new Error('tiempo agotado'); })]); } catch (e) { ok = false; detail = e.message; }
        const newErrs = consoleErrors.slice(errsBefore);
        if (ok && newErrs.length) { ok = false; detail = 'errores en la consola: ' + newErrs.slice(0, 3).join(' | '); }
        results.push({ name: t.name, ok, detail, ms: Date.now() - s });
        fs.writeFileSync(path.join(dir, 'resultados.json'), JSON.stringify({ platform: process.platform, simMas: SIM_MAS, results, ms: Date.now() - t0 }, null, 1));
      }
    } catch (e) { results.push({ name: 'arranque de la batería', ok: false, detail: e.stack }); }
    fs.writeFileSync(path.join(dir, 'resultados.json'), JSON.stringify({ platform: process.platform, simMas: SIM_MAS, results, consoleErrors, ms: Date.now() - t0 }, null, 1));
    try { for (const f of walkAll(FX)) try { fs.chmodSync(f, 0o644); } catch (e) { /* nada */ } } catch (e) { /* nada */ }
    app.exit(0);
  });
};
