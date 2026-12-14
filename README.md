## Instrumentengrafiken

Interaktive Grafiken für Ukulele, Keyboard, Gitarre (1. Lage) und den ganzen Gitarrenhals (bis 15. Bund).
Farbe wählen und Töne anklicken: Akkordtöne blau (Grundton mit Ring), Pentatonik hellblau, Leitton rot,
Gleitton grün. Tonnamen lassen sich mit # oder b einblenden, leere Punkte ausblenden; «Zurücksetzen» stellt alles auf Anfang.
Jede Grafik kann als PNG gespeichert, kopiert oder (iPad/iPhone) geteilt werden – etwa für Notiz-Apps.

## Griffbild per Link (Prototyp)

`griff.html` zeichnet ein einzelnes Griff- oder Klaviaturbild nur aus der Adresse, ohne Bilddatei – gedacht für
Links in der Moodle-Inhaltsdatenbank und in Eleno statt PNG-Griffbildern. Beispiele und Schreibweise zeigt
`griff.html` ohne Parameter, z. B. `griff.html?g=x02210` (Am) oder `griff.html?t=6-3-grund-1,5-2-akk-3` (Saite-Bund-Farbe-Text).
Im Tool erzeugt «Link kopieren» den passenden Link zur geklickten Grafik. Unter jedem Griffbild kopieren
«Link kopieren» und «Bild kopieren» den Link bzw. das Bild als PNG (falls der Browser das nicht erlaubt, wird das PNG gespeichert).

`vorschau/` enthält feste SVG-Vorschaubilder für Orte, die keine eingebetteten Seiten erlauben (Moodle-Feld «Vorschau»).
Erzeugt mit `node werkzeug/vorschau.js links.txt` (ein griff.html-Link pro Zeile) aus demselben Zeichencode; nach Änderungen an
instrumente.js oder griff.js neu erzeugen.

## Notenbild per Link (Pilot)

`noten.html` ist das Gegenstück für kurze Notenbeispiele, z. B. `noten.html?s=gitarre&m=4/4&n=A-1&ende=|`
(Schlüssel violin/bass/gitarre, Taktart, Töne als Name-Dauer mit deutschen Tonnamen, c4 = c'). Rhythmen auf einer Linie mit
`s=rhythmus` oder `s=linie`, z. B. `noten.html?s=linie&m=3/4&n=[|:,4,8_8,4,:|]&ende=0&text=ta,ta,te,ta&zahl=1,2,und,3`. Schlagmuster mit
`schlag=d,u,…` (Ab-/Aufschlag), `oben=` (Zahlen darüber), `finger=` (weitere Zeile darunter) und `kopf=strich` (Schrägstriche). `farbe=rot` (oder blau, gruen, orange, violett, Hex) färbt das ganze Bild. Hilfe: `noten.html` ohne Parameter.
Gezeichnet wird mit [abcjs](https://github.com/paulrosen/abcjs) (MIT-Lizenz, `bibliothek/abcjs-basic-min.js` mit Lizenzdatei),
die Datei liegt auf diesem Server – es wird weiterhin nichts von fremden Servern geladen.
Die Schlüssel (Violin-, Gitarren- und Bassschlüssel) haben die Form der SMuFL-Referenzschrift [Bravura](https://github.com/steinbergmedia/bravura)
(© Steinberg, SIL Open Font License 1.1, `bibliothek/Bravura-LICENSE.txt`); die Umrisse stehen als Pfade in noten.js.
Vorschau-SVGs: `cd werkzeug && npm install` (einmalig, jsdom), dann `node werkzeug/notenvorschau.js links.txt`.
Gedämpfte Schläge: `x4`/`x8` in `n=` (Notenkopf ×); `weiter=4/4` setzt die nächste Taktart hinter den Schlussstrich.

## Arbeitsblatt-Baukasten (Pilot)

`blatt.html?b=name` zeigt `blaetter/name.txt` als A4-Arbeitsblatt (hoch oder quer), z. B. `blatt.html?b=schlagmuster`.
Ein Blatt ist eine kurze Textdatei aus Bausteinen: `titel:`, `format:`, `text:`, `spalten:`, `griff:` (Schreibweise wie griff.html),
`noten:` (wie noten.html) mit eingerückten `kasten:`/`oben:`/`unten:`-Beschriftungen, `pfeile: klammer 1-2, bogen 2-3`,
`linien:`, `abstand:`, `seite`, `groesse:` und `fuss:`. Alle Bausteine sind oben in `blatt.js` erklärt.
Gezeichnet wird mit demselben Code wie griff.html und noten.html. `blatt.html` ohne Parameter listet die Blätter aus `blaetter/liste.txt`.
Auf dem Blatt: «Drucken / als PDF sichern» (Browser-Druck, A4) und «PDF herunterladen», falls `blaetter/pdf/name.pdf` existiert.
PDFs erzeugen: `node werkzeug/blattpdf.js` (alle) oder `node werkzeug/blattpdf.js schlagmuster` (braucht Google Chrome).
Pilotblätter: Dur Kadenz 2 5 1 A Form (Griffbilder), Schlagmuster 1–14, Noten-Wörterspiel (F A C E), nachgebaut nach den PDFs auf marcscheidegger.ch.

### Kadenz-Blatt (Eingabe ohne Claude)

`kadenz.html`: Stufen eingeben (z. B. `2m 57 1` oder `1 6m 2m 57`), Tonart und Form wählen – daraus entsteht ein A4-Blatt
mit Akkordnamen (deutsch oder international), Stufen, Modus und Griffbildern in der richtigen Lage, Farben je Akkord wählbar.
«Link kopieren» gibt einen Link `blatt.html?kadenz=2m,57,1&ton=F&form=A`, der das ganze Blatt enthält (keine Datei nötig);
«Bearbeiten» auf dem Blatt führt zurück zur Eingabe. Die Rechnung steht in `kadenz.js` (Schreibweise oben in der Datei).
Griffformen sind Vorlagen in `kadenz.js` (`FORMEN`); vorhanden ist die A-Form aus dem Blatt «2m 5 1 A Form».

## Licence

Dieses Werk ist lizenziert unter einer Creative Commons Namensnennung - Nicht-kommerziell - Weitergabe unter gleichen Bedingungen 4.0 International Lizenz.

## Technik

Online: https://caged.marcscheidegger.ch/ (Instrumentengrafiken)

Reines HTML/CSS/JS ohne Bibliothek (Ausnahme: abcjs für noten.html, liegt im Repo) – es werden keine Dateien von fremden Servern geladen.
Alle Grafiken zeichnet `instrumente.js` als SVG (Instrumente als Daten: Stimmung, Anzahl Bünde;
der ganze Hals mit echten Bundabständen). Die frühere Version mit jQuery und `myScript*.js` liegt in der Git-Historie. Bei Änderungen an CSS/JS die Versionsnummer `?v=N` in `index.html` erhöhen.

Gemeinsamer Auftritt mit [marcscheidegger.ch](https://marcscheidegger.ch): `marke.css` enthält
Kopfleiste (Navigation zwischen den Übe-Tools), Fusszeile und Markenfarben. Die Datei ist in allen
Übe-Tools identisch – Änderungen überall gleich übernehmen.
