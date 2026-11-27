"""Envía a revisión la versión de Soniqus (macOS) en preparación. Uso: python3 -I tienda/enviar_apple.py"""
import json, subprocess, urllib.request, urllib.error
from pathlib import Path
APP_ID = '6839978347'
TOKEN = subprocess.run([str(Path.home() / '.appstoreconnect/asc-jwt.sh')], capture_output=True, text=True).stdout.strip()
def req(m, p, b=None):
    r = urllib.request.Request('https://api.appstoreconnect.apple.com/v1' + p, method=m, data=json.dumps(b).encode() if b else None,
                               headers={'Authorization': f'Bearer {TOKEN}', 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as res: raw = res.read(); return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e: raise RuntimeError(f'{m} {p}: {e.code} {e.read()[:1500].decode()}')
ver = next(v for v in req('GET', f'/apps/{APP_ID}/appStoreVersions?filter[platform]=MAC_OS')['data'] if v['attributes']['appStoreState'] in ('PREPARE_FOR_SUBMISSION', 'REJECTED', 'DEVELOPER_REJECTED', 'METADATA_REJECTED'))
subs = [s for s in req('GET', f'/reviewSubmissions?filter[app]={APP_ID}&filter[platform]=MAC_OS')['data'] if s['attributes']['state'] in ('READY_FOR_REVIEW', 'UNRESOLVED_ISSUES')]
sub = subs[0] if subs else req('POST', '/reviewSubmissions', {'data': {'type': 'reviewSubmissions', 'attributes': {'platform': 'MAC_OS'},
      'relationships': {'app': {'data': {'type': 'apps', 'id': APP_ID}}}}})['data']
items = req('GET', f'/reviewSubmissions/{sub["id"]}/items')['data']
if not items:
    req('POST', '/reviewSubmissionItems', {'data': {'type': 'reviewSubmissionItems', 'relationships': {
        'reviewSubmission': {'data': {'type': 'reviewSubmissions', 'id': sub['id']}},
        'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': ver['id']}}}}})
r = req('PATCH', f'/reviewSubmissions/{sub["id"]}', {'data': {'type': 'reviewSubmissions', 'id': sub['id'], 'attributes': {'submitted': True}}})
print('envío', sub['id'], '→', r['data']['attributes']['state'])
