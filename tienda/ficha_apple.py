"""
Ficha de Soniqus en la Mac App Store por la API de App Store Connect: textos (es-ES, ca, en-US), URLs, categorías,
clasificación por edad, derechos de contenido, copyright, precio gratis y capturas (opcional).
Uso: python3 -I tienda/ficha_apple.py [--capturas]
Idempotente: crea lo que falta y actualiza lo que hay. Textos en tienda/fichas.json, capturas en tienda/capturas/apple/<lang>/.
"""
import hashlib
import json
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

APP_ID = '6839978347'
HERE = Path(__file__).resolve().parent
TXT = json.load(open(HERE / 'fichas.json'))
LOCALES = {'es-ES': 'es', 'ca': 'ca', 'en-US': 'en'}
VERSION = '.'.join(json.load(open(HERE.parent / 'app/version.json'))['version'].split('.')[:3])  # 1.AA.MMDD
TOKEN = subprocess.run([str(Path.home() / '.appstoreconnect/asc-jwt.sh')], capture_output=True, text=True).stdout.strip()
API = 'https://api.appstoreconnect.apple.com/v1'


def req(method, path, body=None, raw=None, headers=None):
    r = urllib.request.Request(path if path.startswith('http') else API + path, method=method,
                               data=raw if raw is not None else (json.dumps(body).encode() if body is not None else None),
                               headers=headers or {'Authorization': f'Bearer {TOKEN}', 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as res:
            data = res.read()
            return json.loads(data) if data and not raw else {}
    except urllib.error.HTTPError as e:
        err = json.loads(e.read() or b'{}').get('errors', [{}])
        raise RuntimeError(f'{method} {path}: {e.code} ' + ' | '.join(f"{x.get('title','')}: {x.get('detail','')}" for x in err))


def upsert(kind, parent_rel, parent_id, existing, locale, attrs):
    cur = next((x for x in existing if x['attributes']['locale'] == locale), None)
    if cur:
        req('PATCH', f'/{kind}/{cur["id"]}', {'data': {'type': kind, 'id': cur['id'], 'attributes': attrs}})
        print(f'  ✓ {kind} {locale}')
        return cur['id']
    d = req('POST', f'/{kind}', {'data': {'type': kind, 'attributes': {'locale': locale, **attrs},
                                          'relationships': {parent_rel: {'data': {'type': parent_rel + 's', 'id': parent_id}}}}})
    print(f'  ✓ {kind} {locale} (nueva)')
    return d['data']['id']


# ── Información de la app: nombre, subtítulo, privacidad, categorías ──
info = next(i for i in req('GET', f'/apps/{APP_ID}/appInfos')['data']
            if i['attributes'].get('appStoreState', i['attributes'].get('state')) not in ('READY_FOR_SALE', 'REPLACED_WITH_NEW_INFO'))
locs = req('GET', f'/appInfos/{info["id"]}/appInfoLocalizations')['data']
for loc, lg in LOCALES.items():
    upsert('appInfoLocalizations', 'appInfo', info['id'], locs, loc,
           {'name': TXT[lg]['name'], 'subtitle': TXT[lg]['subtitle'], 'privacyPolicyUrl': TXT[lg]['privacy']})
req('PATCH', f'/appInfos/{info["id"]}', {'data': {'type': 'appInfos', 'id': info['id'], 'relationships': {
    'primaryCategory': {'data': {'type': 'appCategories', 'id': 'MUSIC'}},
    'secondaryCategory': {'data': {'type': 'appCategories', 'id': 'ENTERTAINMENT'}}}}})
print('  ✓ categorías MUSIC / ENTERTAINMENT')

# ── Versión: número, copyright y textos ──
ver = next(v for v in req('GET', f'/apps/{APP_ID}/appStoreVersions')['data']
           if v['attributes']['appStoreState'] in ('PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED'))
req('PATCH', f'/appStoreVersions/{ver["id"]}', {'data': {'type': 'appStoreVersions', 'id': ver['id'],
    'attributes': {'versionString': VERSION, 'copyright': '© 2026 NUVOLACAT'}}})
print(f'  ✓ versión {VERSION} y copyright')
vlocs = req('GET', f'/appStoreVersions/{ver["id"]}/appStoreVersionLocalizations')['data']
vloc_ids = {}
for loc, lg in LOCALES.items():
    t = TXT[lg]
    vloc_ids[loc] = upsert('appStoreVersionLocalizations', 'appStoreVersion', ver['id'], vlocs, loc, {
        'description': t['description'], 'keywords': t['keywords'], 'promotionalText': t['promotionalText'],
        'supportUrl': t['support'], 'marketingUrl': t['marketing']})

# ── Clasificación por edad: todo NO / NINGUNO (salvo radio por internet = acceso a contenido no filtrado: no aplica) ──
ard = req('GET', f'/appInfos/{info["id"]}/ageRatingDeclaration')['data']
BOOL = ('advertising', 'gambling', 'lootBox', 'parentalControls', 'ageAssurance', 'unrestrictedWebAccess', 'messagingAndChat',
        'userGeneratedContent', 'healthOrWellnessTopics', 'socialMedia')
LEVEL = ('contests', 'gamblingSimulated', 'gunsOrOtherWeapons', 'horrorOrFearThemes', 'matureOrSuggestiveThemes', 'profanityOrCrudeHumor',
         'sexualContentGraphicAndNudity', 'sexualContentOrNudity', 'violenceCartoonOrFantasy', 'violenceRealistic',
         'violenceRealisticProlongedGraphicOrSadistic', 'alcoholTobaccoOrDrugUseOrReferences', 'medicalOrTreatmentInformation')
age = {k: False for k in BOOL if k in ard['attributes']} | {k: 'NONE' for k in LEVEL if k in ard['attributes']}
req('PATCH', f'/ageRatingDeclarations/{ard["id"]}', {'data': {'type': 'ageRatingDeclarations', 'id': ard['id'], 'attributes': age}})
print('  ✓ clasificación por edad')

# ── Derechos de contenido: datos de MusicBrainz y carátulas de Cover Art Archive (a petición del usuario) ──
req('PATCH', f'/apps/{APP_ID}', {'data': {'type': 'apps', 'id': APP_ID, 'attributes': {'contentRightsDeclaration': 'USES_THIRD_PARTY_CONTENT'}}})
print('  ✓ derechos de contenido')

# ── Capturas (APP_DESKTOP 2880×1800) ──
if '--capturas' in sys.argv:
    for loc, lg in LOCALES.items():
        sets = req('GET', f'/appStoreVersionLocalizations/{vloc_ids[loc]}/appScreenshotSets')['data']
        s = next((x for x in sets if x['attributes']['screenshotDisplayType'] == 'APP_DESKTOP'), None)
        if s:  # se rehace entero
            for old in req('GET', f'/appScreenshotSets/{s["id"]}/appScreenshots')['data']:
                req('DELETE', f'/appScreenshots/{old["id"]}')
        else:
            s = req('POST', '/appScreenshotSets', {'data': {'type': 'appScreenshotSets', 'attributes': {'screenshotDisplayType': 'APP_DESKTOP'},
                'relationships': {'appStoreVersionLocalization': {'data': {'type': 'appStoreVersionLocalizations', 'id': vloc_ids[loc]}}}}})['data']
        for f in sorted((HERE / 'capturas/apple' / lg).glob('*.png')):
            data = f.read_bytes()
            sh = req('POST', '/appScreenshots', {'data': {'type': 'appScreenshots', 'attributes': {'fileName': f.name, 'fileSize': len(data)},
                'relationships': {'appScreenshotSet': {'data': {'type': 'appScreenshotSets', 'id': s['id']}}}}})['data']
            for op in sh['attributes']['uploadOperations']:
                part = data[op['offset']:op['offset'] + op['length']]
                req(op['method'], op['url'], raw=part, headers={h['name']: h['value'] for h in op['requestHeaders']})
            req('PATCH', f'/appScreenshots/{sh["id"]}', {'data': {'type': 'appScreenshots', 'id': sh['id'],
                'attributes': {'uploaded': True, 'sourceFileChecksum': hashlib.md5(data).hexdigest()}}})
        print(f'  ✓ capturas {loc}')
