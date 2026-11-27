"""Datos para el revisor de Apple (contacto y notas) de la versión en preparación. Uso: python3 -I tienda/revision_apple.py
El contacto (nombre, teléfono y correo) se lee de tienda/contacto.json, que no se versiona."""
import json, subprocess, urllib.request, urllib.error
from pathlib import Path
APP_ID = '6839978347'
TOKEN = subprocess.run([str(Path.home() / '.appstoreconnect/asc-jwt.sh')], capture_output=True, text=True).stdout.strip()
def req(m, p, b=None):
    r = urllib.request.Request('https://api.appstoreconnect.apple.com/v1' + p, method=m, data=json.dumps(b).encode() if b else None,
                               headers={'Authorization': f'Bearer {TOKEN}', 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as res: raw = res.read(); return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e: raise RuntimeError(f'{m} {p}: {e.code} {e.read()[:500]!r}')
NOTES = ("Soniqus is a free desktop music player. No sign-in, no account, no purchases and no ads.\n\n"
         "How to test: on first launch a short welcome song (our own track, \"So Good to Be True\") is added and starts playing. "
         "Use OPEN (or File > Open, Cmd+O) to add audio files or a folder, or drag them onto the window. "
         "The Up/Down arrow keys change the visual effect (clicking the screen clears it to show only the effect); the lower panel is the 20-band equalizer with its preset menu. "
         "Cmd+1 / Cmd+2 / Cmd+3 switch between compact mode, the navigation console and the mini bar. Space plays/pauses; Help > Keyboard Shortcuts lists the rest.\n\n"
         "Sandbox: the app reads the user's Music folder and the files/folders the user picks (security-scoped bookmarks keep them available after relaunch). "
         "Network access is only used for optional song info and cover art lookups on MusicBrainz / Cover Art Archive (both can be turned off in Settings > Internet) "
         "and for internet radio URLs the user enters.\n\n"
         "Soniqus is an independent, open-source project (MIT license, github.com/nuvolacat/Soniqus) and is not affiliated with any other player.")
ver = next(v for v in req('GET', f'/apps/{APP_ID}/appStoreVersions')['data'] if v['attributes']['appStoreState'] in ('PREPARE_FOR_SUBMISSION', 'REJECTED', 'DEVELOPER_REJECTED', 'METADATA_REJECTED'))
attrs = {**json.load(open(Path(__file__).with_name('contacto.json'))),  # contacto del revisor: fichero local, no se versiona (repo público)
        
         'demoAccountRequired': False, 'notes': NOTES}
cur = req('GET', f'/appStoreVersions/{ver["id"]}/appStoreReviewDetail').get('data')
if cur: req('PATCH', f'/appStoreReviewDetails/{cur["id"]}', {'data': {'type': 'appStoreReviewDetails', 'id': cur['id'], 'attributes': attrs}})
else: req('POST', '/appStoreReviewDetails', {'data': {'type': 'appStoreReviewDetails', 'attributes': attrs, 'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': ver['id']}}}}})
print('  ✓ datos para el revisor')
