#!/usr/bin/env python3
"""Erzeugt impressum.html aus templates/impressum.html + config/impressum.json.

Unterstuetzt das verschachtelte Template-Schema (provider/contact/registry/
editorial_responsibility) sowie das flache Legacy-Schema. Verweigert die
Ausgabe, solange Pflichtfelder fehlen oder TODO-/[...]-Platzhalter enthalten
sind. So kann keine Seite mit Platzhaltern versehentlich live gehen.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / 'templates' / 'impressum.html'
CONFIG = ROOT / 'config' / 'impressum.json'
OUT = ROOT / 'impressum.html'


def fail(msg):
    print('FEHLER: ' + msg, file=sys.stderr)
    sys.exit(1)


def normalize(cfg):
    if 'provider' in cfg:
        p = cfg.get('provider') or {}
        c = cfg.get('contact') or {}
        r = cfg.get('registry') or {}
        e = cfg.get('editorial_responsibility') or {}
        return {
            'provider_name': ' '.join(x for x in [p.get('legal_name', ''), p.get('legal_form', '')] if str(x).strip()),
            'provider_street': p.get('street_address', ''),
            'provider_zip': p.get('postal_code', ''),
            'provider_city': p.get('city', ''),
            'provider_country': p.get('country', ''),
            'representative': p.get('represented_by', ''),
            'register_court': r.get('register_court', ''),
            'register_number': r.get('register_number', ''),
            'vat_id': r.get('vat_id', ''),
            'email': c.get('email', ''),
            'phone': c.get('phone', ''),
            'content_responsible_name': e.get('name', ''),
            'content_responsible_address': e.get('address', ''),
            'license': 'MIT',
        }
    return dict(cfg)


def main():
    if not CONFIG.exists():
        fail('config/impressum.json fehlt (Vorlage: config/impressum.example.json). Nichts geschrieben.')
    try:
        cfg = normalize(json.loads(CONFIG.read_text(encoding='utf-8')))
    except Exception as exc:
        fail(f'config/impressum.json unlesbar: {exc}')
    required = ['provider_name', 'provider_street', 'provider_zip', 'provider_city',
                'provider_country', 'email', 'content_responsible_name', 'content_responsible_address']
    optional = {'representative': ['representative'], 'register': ['register_court', 'register_number'],
                'vat': ['vat_id'], 'phone': ['phone']}
    missing = [k for k in required if not str(cfg.get(k, '')).strip()]
    if missing:
        fail('Pflichtfelder leer: ' + ', '.join(missing))
    for k, v in cfg.items():
        if k == 'license':
            continue
        s = str(v)
        if re.search(r'\[[^\]]+\]', s) or re.search(r'\bTODO\b', s, re.I):
            fail(f'Platzhalter in Feld "{k}" erkannt: {s}')
    if str(cfg.get('representative', '')).strip().upper() == 'TODO':
        fail('Platzhalter in Feld "representative" erkannt')
    html = TEMPLATE.read_text(encoding='utf-8')
    for name, fields in optional.items():
        block = re.compile(r'<!-- optional:' + name + r' -->(.*?)<!-- /optional:' + name + r' -->', re.S)
        vals = [str(cfg.get(f, '')).strip() for f in fields]
        if any(v.upper() == 'TODO' for v in vals):
            fail('Platzhalter in optionalem Feld: ' + ', '.join(fields))
        if all(vals):
            html = block.sub(lambda m: m.group(1), html)
        else:
            html = block.sub('', html)
    for key, value in cfg.items():
        html = html.replace('{{' + key + '}}', str(value))
    leftovers = re.findall(r'\{\{[^}]+\}\}|\[[^\]]+\]|\bTODO\b', html)
    if leftovers:
        fail('Unaufgeloeste Platzhalter in Ausgabe: ' + ', '.join(sorted(set(leftovers))))
    if 'TEMPLATE – NICHT VERÖFFENTLICHEN' in html:
        fail('Template-Warnhinweis noch in Ausgabe.')
    OUT.write_text(html, encoding='utf-8')
    print(f'OK: {OUT.relative_to(ROOT)} erzeugt (keine Platzhalter).')


if __name__ == '__main__':
    main()
