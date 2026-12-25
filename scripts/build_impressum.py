#!/usr/bin/env python3
"""Erzeugt impressum.html aus templates/impressum.html + config/impressum.json.

Verweigert die Ausgabe, solange Platzhalter (z. B. "[...]") oder leere Pflichtfelder
enthalten sind. So kann keine Seite mit Platzhaltern versehentlich live gehen.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / 'templates' / 'impressum.html'
CONFIG = ROOT / 'config' / 'impressum.json'
OUT = ROOT / 'impressum.html'
REQUIRED = ['provider_name', 'provider_street', 'provider_zip', 'provider_city',
            'provider_country', 'email', 'content_responsible_name',
            'content_responsible_address']
OPTIONAL = {'representative': ['representative'], 'register': ['register_court', 'register_number'],
            'vat': ['vat_id'], 'phone': ['phone']}


def fail(msg):
    print('FEHLER: ' + msg, file=sys.stderr)
    sys.exit(1)


def main():
    if not CONFIG.exists():
        fail('config/impressum.json fehlt (Vorlage: config/impressum.example.json). Nichts geschrieben.')
    try:
        cfg = json.loads(CONFIG.read_text(encoding='utf-8'))
    except Exception as exc:
        fail(f'config/impressum.json unlesbar: {exc}')
    cfg.setdefault('license', 'MIT')
    missing = [k for k in REQUIRED if not str(cfg.get(k, '')).strip()]
    if missing:
        fail('Pflichtfelder leer: ' + ', '.join(missing))
    for k, v in cfg.items():
        if k == 'license':
            continue
        if re.search(r'\[[^\]]+\]', str(v)):
            fail(f'Platzhalter in Feld "{k}" erkannt: {v}')
    html = TEMPLATE.read_text(encoding='utf-8')
    for name, fields in OPTIONAL.items():
        block = re.compile(r'<!-- optional:' + name + r' -->(.*?)<!-- /optional:' + name + r' -->', re.S)
        if all(str(cfg.get(f, '')).strip() for f in fields):
            html = block.sub(lambda m: m.group(1), html)
        else:
            html = block.sub('', html)
    for key, value in cfg.items():
        html = html.replace('{{' + key + '}}', str(value))
    leftovers = re.findall(r'\{\{[^}]+\}\}|\[[^\]]+\]', html)
    if leftovers:
        fail('Unaufgelöste Platzhalter in Ausgabe: ' + ', '.join(sorted(set(leftovers))))
    if 'TEMPLATE – NICHT VERÖFFENTLICHEN' in html:
        fail('Template-Warnhinweis noch in Ausgabe.')
    OUT.write_text(html, encoding='utf-8')
    print(f'OK: {OUT.relative_to(ROOT)} erzeugt (keine Platzhalter).')


if __name__ == '__main__':
    main()
