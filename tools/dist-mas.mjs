// Mac App Store: genera release/mas/Soniqus.app (universal, sandbox, firma de distribución) y Soniqus-<versión>-mas.pkg.
// Uso: node tools/dist-mas.mjs          → .pkg para subir (npm run mas; npm run mas:subir lo sube)
//      node tools/dist-mas.mjs dev      → .app firmada para desarrollo (abre en este Mac con la sandbox real, para probar)
// Certificados y perfiles en ~/.appstoreconnect (perfiles en profiles/soniqus-{mas,dev}.provisionprofile).
// Versión: CFBundleShortVersionString = 1.AA.MMDD; CFBundleVersion = 1.AA.MMDDHHMM (siempre creciente, como pide Apple).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { packager } from '@electron/packager';

const DEV = process.argv[2] === 'dev';
const TEAM = 'V9Q7Y5J9R9', BID = 'cat.nuvola.soniqus';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const build = path.join(root, 'build'), out = path.join(root, 'release', DEV ? 'mas-dev' : 'mas');
const run = (cmd, args) => execFileSync(cmd, args, { stdio: 'inherit', cwd: root });
const prof = path.join(os.homedir(), '.appstoreconnect/profiles', DEV ? 'soniqus-dev.provisionprofile' : 'soniqus-mas.provisionprofile');

// Icono (.icns) igual que en tools/dist.mjs
run(path.join(root, 'node_modules/.bin/electron'), ['tools/icon.js']);
const set = path.join(build, 'icon.iconset');
fs.rmSync(set, { recursive: true, force: true }); fs.mkdirSync(set, { recursive: true });
for (const s of [16, 32, 128, 256, 512]) {
  run('/usr/bin/sips', ['-z', String(s), String(s), 'build/icon-1024.png', '--out', path.join(set, `icon_${s}x${s}.png`)]);
  run('/usr/bin/sips', ['-z', String(s * 2), String(s * 2), 'build/icon-1024.png', '--out', path.join(set, `icon_${s}x${s}@2x.png`)]);
}
run('/usr/bin/iconutil', ['-c', 'icns', set, '-o', path.join(build, 'icon.icns')]);

const version = JSON.parse(fs.readFileSync(path.join(root, 'app/version.json'), 'utf8')).version; // 1.AA.MMDD.HHMM
const [maj, yy, mmdd, hhmm] = version.split('.');
const short = `${maj}.${yy}.${mmdd}`, bundleVer = `${maj}.${yy}.${mmdd}${hhmm}`;
const AUDIO = ['mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac', 'opus'], LISTS = ['m3u', 'm3u8', 'pls', 'cue'];
const ent = f => path.join(root, 'tools/mas', f);
fs.rmSync(out, { recursive: true, force: true });
const [appPath] = await packager({
  dir: root, name: 'Soniqus', platform: 'mas', arch: 'universal', out, overwrite: true, prune: true,
  icon: path.join(build, 'icon.icns'), appBundleId: BID, appVersion: short, buildVersion: bundleVer,
  appCopyright: '© 2026 NUVOLACAT', appCategoryType: 'public.app-category.music',
  ignore: [/^\/(src|diseno|release|build|assets|web|web-diseno|docs|capturas|tienda)($|\/)/, /^\/tools\/(?!selftest\.js$).+/, /^\/\.git/, /\.md$/],
  extendInfo: {
    ElectronTeamID: TEAM,
    ITSAppUsesNonExemptEncryption: false,
    CFBundleDocumentTypes: [
      { CFBundleTypeName: 'Audio', CFBundleTypeRole: 'Viewer', LSHandlerRank: 'Alternate', CFBundleTypeExtensions: AUDIO },
      { CFBundleTypeName: 'Playlist', CFBundleTypeRole: 'Viewer', LSHandlerRank: 'Alternate', CFBundleTypeExtensions: LISTS },
    ],
    NSHumanReadableCopyright: '© 2026 NUVOLACAT',
  },
  osxSign: {
    identity: DEV ? 'Apple Development: Created via API (598H4MJDFT)' : `Apple Distribution: Jordi Ruiz Bover (${TEAM})`,
    platform: 'mas', type: DEV ? 'development' : 'distribution', provisioningProfile: prof, preAutoEntitlements: false,
    optionsForFile: f => ({ hardenedRuntime: false, entitlements: /Soniqus\.app$/.test(f) ? ent('parent.plist') : ent('child.plist') }),
  },
});
const app = path.join(appPath, 'Soniqus.app');
// El perfil se copia con los permisos del original (600): el instalador exige que todo sea legible por cualquier usuario.
run('/bin/chmod', ['-R', 'a+rX', app]);
console.log(`App lista (${short} / ${bundleVer}):`, app);
if (!DEV) {
  const pkg = path.join(root, 'release', `Soniqus-${version}-mas.pkg`);
  for (const f of fs.readdirSync(path.join(root, 'release'))) if (f.endsWith('-mas.pkg')) fs.rmSync(path.join(root, 'release', f));
  run('/usr/bin/productbuild', ['--component', app, '/Applications', '--sign', `3rd Party Mac Developer Installer: Jordi Ruiz Bover (${TEAM})`, pkg]);
  console.log('Paquete listo:', pkg);
}
