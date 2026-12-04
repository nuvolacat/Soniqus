"""
Prepara una actualización de Soniqus en la Mac App Store: crea la versión (1.AA.MMDD de app/version.json) si no existe,
pone las novedades (tienda/novedades.json, es-ES/ca/en-US) y, cuando la compilación subida está procesada, la asocia.
Uso: python3 -I tienda/version_apple.py   (después: python3 -I tienda/enviar_apple.py)
"""
import json
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path

APP_ID = '6839978347'
HERE = Path(__file__).resolve().parent
full = json.load(open(HERE.parent / 'app/version.json'))['version']          # 1.AA.MMDD.HHMM
VERSION = '.'.join(full.split('.')[:3])                                        # 1.AA.MMDD
BUILD = VERSION + full.split('.')[3]                                           # 1.AA.MMDDHHMM
NEWS = json.load(open(HERE / 'novedades.json'))
LOC = {'es-ES': 'es', 'ca': 'ca', 'en-US': 'en'}
API = 'https://api.appstoreconnect.apple.com/v1'


def req(m, p, b=None):
    token = subprocess.run([str(Path.home() / '.appstoreconnect/asc-jwt.sh')], capture_output=True, text=True).stdout.strip()
    r = urllib.request.Request(API + p, method=m, data=json.dumps(b).encode() if b else None,
                               headers={'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as res:
            raw = res.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        raise RuntimeError(f'{m} {p}: {e.code} {e.read()[:1500].decode()}')


vers = req('GET', f'/apps/{APP_ID}/appStoreVersions?filter[platform]=MAC_OS')['data']
ver = next((v for v in vers if v['attributes']['versionString'] == VERSION), None)
if not ver:
    ver = req('POST', '/appStoreVersions', {'data': {'type': 'appStoreVersions', 'attributes': {'platform': 'MAC_OS', 'versionString': VERSION,
              'copyright': '© 2026 NUVOLACAT', 'releaseType': 'AFTER_APPROVAL'},
              'relationships': {'app': {'data': {'type': 'apps', 'id': APP_ID}}}}})['data']
    print('  ✓ versión', VERSION, 'creada')
else:
    print('  · versión', VERSION, ver['attributes']['appStoreState'])

for loc in req('GET', f'/appStoreVersions/{ver["id"]}/appStoreVersionLocalizations')['data']:
    lg = LOC.get(loc['attributes']['locale'])
    if lg:
        req('PATCH', f'/appStoreVersionLocalizations/{loc["id"]}', {'data': {'type': 'appStoreVersionLocalizations', 'id': loc['id'], 'attributes': {'whatsNew': NEWS[lg]}}})
        print('  ✓ novedades', loc['attributes']['locale'])

# Compilación: esperar a que Apple la procese (VALID) y asociarla
for i in range(60):
    b = req('GET', f'/builds?filter[app]={APP_ID}&filter[version]={BUILD}&filter[preReleaseVersion.platform]=MAC_OS')['data']
    st = b[0]['attributes']['processingState'] if b else 'sin subir'
    if st == 'VALID':
        req('PATCH', f'/appStoreVersions/{ver["id"]}/relationships/build', {'data': {'type': 'builds', 'id': b[0]['id']}})
        if b[0]['attributes'].get('usesNonExemptEncryption') is None:
            try: req('PATCH', f'/builds/{b[0]["id"]}', {'data': {'type': 'builds', 'id': b[0]['id'], 'attributes': {'usesNonExemptEncryption': False}}})
            except RuntimeError: pass
        print('  ✓ compilación', BUILD, 'asociada')
        break
    print('  … compilación', BUILD, st)
    time.sleep(30)
else:
    raise SystemExit('la compilación no llegó a VALID')
