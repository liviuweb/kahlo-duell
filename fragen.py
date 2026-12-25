#!/usr/bin/env python3
"""Kahlo-Duell: Fragen lesen und schreiben.

  python3 fragen.py --lesen > fragen.txt    alle Fragen als lesbaren Text (Achtung: mit Lösungen)
  python3 fragen.py fragen.txt              prüfen und als fragen.json speichern

Format von fragen.txt:
  # kürzel | Name der Kategorie
  Frage?|richtige Antwort|falsch|falsch|falsch
  -Frage?|…   Minus davor: zu leicht, wird nicht mehr gezogen (bleibt nur für laufende Duelle)

Neue Fragen immer UNTEN an eine Kategorie anhängen und keine Zeile löschen:
Laufende Duelle merken sich die Nummer der Frage. Neue Kategorien kommen ans Ende der Datei
und brauchen in app.js (Liste CATS) ein Zeichen und eine Farbe.
"""
import base64, difflib, json, os, sys

KEY = b'kahlo-duell'
HERE = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HERE, 'fragen.json')
xor = lambda b: bytes(c ^ KEY[i % len(KEY)] for i, c in enumerate(b))


def lesen(text):
    cats, errs, alle = [], [], []
    for n, z in enumerate(text.splitlines(), 1):
        z = z.strip()
        if not z:
            continue
        if z.startswith('#'):
            k, name = [x.strip() for x in z[1:].split('|')]
            if k in [c['id'] for c in cats]:
                errs.append(f'Zeile {n}: Kategorie {k} doppelt')
            cats.append({'id': k, 'name': name, 'q': []})
            continue
        weg = z.startswith('-')
        t = [x.strip() for x in z.lstrip('-').split('|')]
        if len(t) != 5 or not all(t):
            errs.append(f'Zeile {n}: es braucht Frage und 4 Antworten')
            continue
        if len({x.lower() for x in t[1:]}) != 4:
            errs.append(f'Zeile {n}: Antworten doppelt')
        for m, u in alle:
            if u[0] == t[0] and u[1] == t[1] or u[1] == t[1] and difflib.SequenceMatcher(None, u[0], t[0]).ratio() > .85:
                errs.append(f'Zeile {n}: fast gleich wie Zeile {m}: {t[0]}')
        alle.append((n, t))
        cats[-1]['q'].append(t + ['-'] if weg else t)
    for c in cats:
        if len([q for q in c['q'] if len(q) == 5]) < 8:
            errs.append(f'{c["name"]}: mindestens 8 Fragen nötig')
    return cats, errs


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    if sys.argv[1] == '--lesen':
        d = json.loads(xor(base64.b64decode(json.load(open(ZIEL, encoding='utf-8'))['d'])))
        for c in d:
            print(f'# {c["id"]} | {c["name"]}')
            for q in c['q']:
                print('-' * (len(q) - 5) + '|'.join(q[:5]))
        sys.exit()
    cats, errs = lesen(open(sys.argv[1], encoding='utf-8').read())
    if errs:
        sys.exit('\n'.join(errs))
    raw = json.dumps(cats, ensure_ascii=False, separators=(',', ':')).encode()
    json.dump({'v': 1, 'd': base64.b64encode(xor(raw)).decode()}, open(ZIEL, 'w'))
    print(len(cats), 'Kategorien,', sum(len(q) == 5 for c in cats for q in c['q']), 'Fragen im Spiel')
