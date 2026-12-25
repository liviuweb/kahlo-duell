# Kahlo-Duell

Quizduelle zu zweit für KahloGames: https://liviuweb.github.io/kahlo-duell/
Ausprobieren ohne KahloGames: https://liviuweb.github.io/kahlo-duell/?demo (alles bleibt auf dem Gerät)

- 6 Runden zu 3 Fragen, abwechselnd gespielt, 20 Sekunden je Frage, 40 Kategorien.
- Wer eine Runde eröffnet, wählt eine von 3 Inseln aus dem Karussell. Keine Joker.
- Training gegen den Computer, wird nicht übertragen.

## Speicherung
Es gibt keinen eigenen Server. Jedes Duell ist eine Partie in der KahloGames-Tabelle (`game: "duell"`). Der Spielstand steht im Feld `duell`
(`st`: offen/fertig, `rev`: Zugnummer, `rounds`: je Runde `cat`, `q`, `a` = [Antwort, Sekunden] je Spieler, `n`/`per` = Runden und Fragen; ältere Duelle ohne diese Felder: 5 zu 4 mit Joker `x2`). Antwort 0 ist richtig, -1 heißt Zeit abgelaufen.
KahloGames zeigt nur fertige Duelle.

## Fragen ergänzen
`python3 fragen.py --lesen > fragen.txt`, neue Zeilen unten an die Kategorie anhängen, dann `python3 fragen.py fragen.txt`.
Zu leichte Fragen mit einem Minus am Zeilenanfang ausmustern. Keine Zeilen löschen oder umsortieren, laufende Duelle merken sich die Nummer der Frage. `fragen.txt` nicht hochladen, darin stehen die Lösungen.

## Updates
In `index.html` und `sw.js` das `?v=` hochzählen, in `sw.js` zusätzlich `V`.

## Inseln
`welt.js` zeichnet die 3D-Inseln und das Karussell (three.js r128, liegt als `three.min.js` dabei). Jede Kategorie hat dort in `F` eine eigene Figur. Neue Kategorie: Figur in `F` und Farbe in `CATS` (app.js) ergänzen. Ohne WebGL zeigt die App farbige Kreise mit Zeichen.
