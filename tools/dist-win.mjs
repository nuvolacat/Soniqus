// Microsoft Store: compila Soniqus para Windows x64 en el Mac y crea el MSIX en la máquina Windows de compilación
// (ssh bages-build-vm, Windows SDK). Uso: node tools/dist-win.mjs [self]   (npm run win)
//   self → además firma con un certificado de pruebas para instalarlo en esa máquina (la Store lo quiere sin firmar).
// Versión MSIX = 1.AAMM.DDHHm.0 (m = decena de minutos; la Store exige revisión 0 y números ≤ 65535).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { packager } from '@electron/packager';

const SELF = process.argv[2] === 'self', HOST = 'bages-build-vm', ARCH = 'x64';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const build = path.join(root, 'build'), out = path.join(root, 'release', 'win');
const run = (cmd, args, o = {}) => execFileSync(cmd, args, { stdio: 'inherit', cwd: root, ...o });

const version = JSON.parse(fs.readFileSync(path.join(root, 'app/version.json'), 'utf8')).version; // 1.AA.MMDD.HHMM
const [, yy, mmdd, hhmm] = version.split('.');
const msixVer = `1.${yy}${mmdd.slice(0, 2)}.${Number(mmdd.slice(2) + hhmm.slice(0, 3))}.0`;

run(path.join(root, 'node_modules/.bin/electron'), ['tools/icon.js']);
fs.rmSync(out, { recursive: true, force: true });
const pkg = path.join(out, 'pkg');
run('uv', ['run', '-q', '--with', 'pillow', 'python', '-I', 'tools/msix/assets.py', 'build/icon-1024.png', path.join(pkg, 'assets'), path.join(build, 'soniqus.ico')]);

const [appPath] = await packager({
  dir: root, name: 'Soniqus', platform: 'win32', arch: ARCH, out, overwrite: true, prune: true,
  icon: path.join(build, 'soniqus.ico'), appVersion: version, buildVersion: version, appCopyright: '© 2026 NUVOLACAT',
  win32metadata: { CompanyName: 'NUVOLACAT', ProductName: 'Soniqus', FileDescription: 'Soniqus', InternalName: 'Soniqus', OriginalFilename: 'Soniqus.exe' },
  ignore: [/^\/(src|diseno|release|build|assets|web|web-diseno|docs|capturas|tienda)($|\/)/, /^\/tools\/(?!selftest\.js$).+/, /^\/\.git/, /\.md$/],
});
fs.renameSync(appPath, path.join(pkg, 'app'));
fs.writeFileSync(path.join(pkg, 'AppxManifest.xml'), fs.readFileSync(path.join(root, 'tools/msix/AppxManifest.xml'), 'utf8')
  .replace('@VERSION@', msixVer).replace('@ARCH@', ARCH));
console.log(`Paquete preparado (${version} → MSIX ${msixVer})`);

// A la máquina Windows: tar → scp → makeappx (empaquetar.ps1) → de vuelta al Mac
const remote = `C:/soniqus/${version}`, name = `Soniqus-${version}-${ARCH}${SELF ? '-pruebas' : ''}.msix`;
const tgz = path.join(out, 'pkg.tgz');
run('/usr/bin/tar', ['-czf', tgz, '-C', out, 'pkg']);
const ps = s => run('ssh', ['-o', 'BatchMode=yes', HOST, `powershell -NoProfile -EncodedCommand ${Buffer.from(s, 'utf16le').toString('base64')}`]);
ps(`Remove-Item -Recurse -Force '${remote}' -EA SilentlyContinue; New-Item -ItemType Directory -Force '${remote}' | Out-Null`);
run('scp', ['-q', tgz, path.join(root, 'tools/msix/empaquetar.ps1'), `${HOST}:${remote}/`]);
ps(`Set-Location '${remote}'; tar -xzf pkg.tgz; Remove-Item pkg.tgz; & '${remote}/empaquetar.ps1' -Dir '${remote}' -Nombre '${name}' -Firmar ${SELF ? 'self' : 'no'}`);
for (const f of fs.readdirSync(path.join(root, 'release'))) if (f.endsWith('.msix') && (SELF === f.includes('-pruebas'))) fs.rmSync(path.join(root, 'release', f));
run('scp', ['-q', `${HOST}:${remote}/${name}`, path.join(root, 'release', name)]);
fs.rmSync(tgz);
console.log('MSIX listo:', path.join(root, 'release', name));
