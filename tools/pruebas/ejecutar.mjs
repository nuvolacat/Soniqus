// Ejecuta la batería de pruebas (tools/pruebas/bateria.js) en la app real y resume el resultado.
// Uso: node tools/pruebas/ejecutar.mjs [mas] [filtro,filtro…]
//   mas    → simula la sandbox de la Mac App Store (permisos de carpetas)
//   filtro → solo las pruebas cuyo nombre contenga ese texto
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), mas = args.includes('mas'), filtro = args.filter(a => a !== 'mas').join(',');
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'soniqus-resultados-'));
const electron = path.join(root, 'node_modules/.bin/electron' + (process.platform === 'win32' ? '.cmd' : ''));
const env = { ...process.env, SONIQUS_TEST: out, SONIQUS_TEST_SCRIPT: path.join(root, 'tools/pruebas/bateria.js'), SONIQUS_PRUEBAS: filtro };
if (mas) Object.assign(env, { SONIQUS_SIM_MAS: '1', SONIQUS_TEST_GRANT: '' });
console.log(`Batería de pruebas${mas ? ' (Mac App Store simulada)' : ''}…`);
spawnSync(electron, ['.'], { cwd: root, env, stdio: 'ignore', timeout: 30 * 60 * 1000, shell: process.platform === 'win32' });
let r;
try { r = JSON.parse(fs.readFileSync(path.join(out, 'resultados.json'), 'utf8')); } catch (e) { console.error('Sin resultados (¿se cerró la app?) en', out); process.exit(2); }
for (const x of r.results) console.log(`${x.ok ? '✓' : '✗'} ${x.name} — ${x.detail} (${(x.ms / 1000).toFixed(1)} s)`);
const bad = r.results.filter(x => !x.ok).length;
console.log(`\n${r.results.length - bad}/${r.results.length} correctas en ${(r.ms / 1000).toFixed(0)} s` + (r.consoleErrors && r.consoleErrors.length ? ` · errores de consola: ${r.consoleErrors.length}` : ''));
process.exit(bad ? 1 : 0);
