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

## Arbeitsblätter aus Textdateien (Pilot)

`blatt.html?b=name` zeigt `blaetter/name.txt` als A4-Arbeitsblatt (hoch oder quer), z. B. `blatt.html?b=schlagmuster`.
Ein Blatt ist eine kurze Textdatei aus Bausteinen: `titel:`, `format:`, `text:`, `spalten:`, `griff:` (Schreibweise wie griff.html),
`noten:` (wie noten.html) mit eingerückten `kasten:`/`oben:`/`unten:`-Beschriftungen, `pfeile: klammer 1-2, bogen 2-3`,
`linien:`, `abstand:`, `seite`, `groesse:` und `fuss:`. Alle Bausteine sind oben in `blatt.js` erklärt.
Gezeichnet wird mit demselben Code wie griff.html und noten.html. `blatt.html` ohne Parameter listet die Blätter aus `blaetter/liste.txt`.
Auf dem Blatt: «Drucken / als PDF sichern» (Browser-Druck, A4) und «PDF herunterladen», falls `blaetter/pdf/name.pdf` existiert.
PDFs erzeugen: `node werkzeug/blattpdf.js` (alle) oder `node werkzeug/blattpdf.js schlagmuster` (braucht Google Chrome).
Pilotblätter: Dur Kadenz 2 5 1 A Form (Griffbilder), Schlagmuster 1–14, Noten-Wörterspiel (F A C E), nachgebaut nach den PDFs auf marcscheidegger.ch.

### Arbeitsblatt-Baukasten (Testversion)

`baukasten.html`: Module suchen oder filtern, einzeln einstellen, ordnen und als ein Blatt drucken. Kein fester Lehrgang, die Stufe ist nur ein Filter.
- `module.js`: die Module. `GRUND` = frei einstellbare Module (Akkorde, Kadenz, Schlagmuster, Zupfmuster, Akkordfolge, Töne einer Lage, TAB, Griffbild …), `VORLAGEN` = Ausgangspunkte davon mit anderen Startwerten, dazu Themen aus `stufen.js` mit allen Tonarten. Schlagwörter stehen in `SCHLAGWORT`.
- Für alle Griffbilder eines Moduls: `bu` = Bünde (4 bis 22, ab 15 das ganze Griffbrett), `pz` = Bilder pro Zeile. Grösse `gr` = sk, k, m, g, sg in jedem Modul. Im Schlagmuster steht `-` für Halten und `0` für Pause.
- `bausteine.js`: das Handwerk darunter: Akkordnamen lesen, Griffe finden, transponieren, Takte füllen, Haltebögen, Notenzeilen.
- Kleine Griffe: `satz=mini` (Saiten g h e) und `satz=uke` (Ukulele-Griffe auf d g h e, klingen eine Quarte tiefer als auf der Ukulele) im Modul Akkorde. Griffe aus Marcs Tabellen, fehlende rechnet `kleinerGriff` in `bausteine.js`. In Schlagmuster und Akkordfolge: `griffe=mini|uke`.
- Formzeichen im Modul «Akkordfolge in Takten»: `{ G | D | 1. C } | 2. C`, `[A]`, `Segno`, `zur Coda`, `Coda`, `D.S. al Coda`, `D.C. al Fine`, `Fine`. `formTakte()` in `bausteine.js` liest sie, `noten.js` zeichnet sie (`form=`), iReal Pro bekommt sie auch.
- `tabeingabe.js`: TAB antippen, die Noten entstehen daraus. Spielzeichen (Hammer-On, Pull-Off, Slide, Bending, Release, Vibrato, Palm Mute, Flageolett) stehen als Text am Ton (`H`, `B ½`, `V` …) und werden in `noten.js` (`zeichen=`) als Bogen, Pfeil und Wellenlinie gezeichnet. `mustereingabe.js`: Schlagmuster, Zupfmuster und Griffbilder antippen (auch Barré-Balken, Schreibweise `6:1-1-akk-1` in `griff.js`). Favoriten (Stern) liegen als `baukasten-favoriten` im Speicher des Browsers. `baukasten.js`/`baukasten.css`: Bedienung und Aussehen. Die Auslage zeigt vorne die frei gestaltbaren Module (`AUSLAGE`), Fertiges kommt als Kapitel aus `lernziele.js`. Die Einstellungen eines Moduls liegen in aufklappbaren Gruppen (`GRUPPEN`, `FELDGRUPPE`); ein neues Feld ohne Eintrag dort landet unter «Inhalt».
- `wuerfel.html`, `wuerfel.js`, `wuerfel.css`: Lernwürfel, gefüllt aus der Lernlandkarte, einer Übemappe (nur gelesen) oder mit eigenen Wörtern. Adresse: `wuerfel.html#ziele=kennung,kennung&eigen=Text|Text`. Der frühere Würfel (zufall.marcscheidegger.ch) läuft weiter und steht in der Tool-History auf marcscheidegger.ch/lernen.html.
- Stücke: `thema=teil` ist ein Formteil (Intro, Verse, Chorus …) mit Kästchen links; die Module danach stehen rechts davon. `auswendig=1` lässt sie weg, das Kästchen bleibt. Dazu im Blatt `urheber`, `ablauf`, `sicht` (leer, `alles`, `geruest`), `kasten` (leer, `kurz`, `name`).
- `ausschnitt.js`: PDF oder Bild öffnen, Zeilen einrahmen und als Modul `ausschnitt` übernehmen. Zeichnet mit [PDF.js](https://github.com/mozilla/pdf.js) 6.5.438 (Apache-2.0, `bibliothek/pdf.min.js`, `pdf.worker.min.js`, Lizenz daneben; Endung .js statt .mjs, damit der Server den richtigen Typ schickt).
- Schreiben im Baukasten: Modul `notizfeld` (leerer Abschnitt, Linien, Karo, Punkte) und Modul `text` (Tastatur: `# ` Zwischentitel, `- ` Liste, `**fett**`, Schrift «fest» für Akkorde über dem Songtext).
- `praesentation.js`, `praesentation.css`: «Präsentieren» im Baukasten (`baukasten.html?praes=1`): nur das Blatt, gross, mit schwebenden Werkzeugen und dem Bedienfeld als Fenster. Für das gespiegelte iPad.
- `live.php`, `live-senden.js`, `live.html/.js/.css`: «Live teilen» in der Präsentation. Andere Geräte öffnen `live.html`, geben den Code ein und sehen nur das Blatt mit Handschrift und Zeiger. Braucht PHP 8.1 auf dem Server; die Räume liegen im Zwischenspeicher des Servers (`sys_get_temp_dir`), nie im Repo. «Beenden» löscht den Raum, sonst gilt er 3 Stunden nach der letzten Änderung. Lokal testen: `PHP_CLI_SERVER_WORKERS=6 php -S localhost:8792`. **Zurzeit ausgeschaltet** (Entscheid 30.12.2026). Einschalten: `AN` in `live.php` auf `true`, in `live.html` die beiden Kommentare `<!--aus … aus-->` entfernen, in `baukasten.html` nach `praesentation.js` wieder `live-senden.js` laden und die Datenschutzerklärung der Website ergänzen.
- `zeiger.js`, `zeiger.css`: Zeigen mit Punkt oder Linie, die wieder verschwindet; über der Vorschau im Baukasten und auf jedem Blatt. Nichts davon wird gespeichert oder gedruckt.
- `handschrift.js`: Stift, Marker und Radierer auf dem Blatt (`blatt.html`, Knopf «Schreiben», nur Baukasten). Die Striche hängen am Modul und liegen wie die Ausschnitte im Speicher des Geräts; im Link steht nur `hand=…`.
- `bilderspeicher.js`: Die Ausschnitte liegen nur im Browser des Geräts (IndexedDB), nie im Link und nie auf dem Server. «Exportieren» schreibt Blatt und Ausschnitte in eine JSON-Datei.
- `blattdatei.js`: Blatt und Bilder als Datei packen und einlesen, dazu die Übergabe an die Übemappe (Knopf «In die Mappe»; ohne verbundene Mappe öffnet er die Seite Übemappe, wo man sie auswählt). `uebergabe.html` ist der Durchgang von dort. Die Seiten reden direkt im Browser miteinander, nichts geht über den Server.
- `blaetter.js`: Liste der letzten Blätter auf diesem Gerät (localStorage `baukasten-blaetter`), im Baukasten unter «Datei», «Öffnen». Jedes bearbeitete Blatt steht dort, «Neues Blatt» verdrängt darum nichts. Über 20 hinaus fällt nur weg, was unverändert in der Bibliothek liegt.
- **Zwei Orte, ein Programm:** Hier steht die Fassung für alle: bauen, schreiben, drucken, exportieren. Nichts geht auf einen Server. Marcs Fassung mit «In der Bibliothek speichern» steht hinter dem Login unter `bibliothek.marcscheidegger.ch/baukasten/` und ist eine Kopie von hier. Nach jeder Änderung am Baukasten: `python3 ../Bibliothek/werkzeug/baukasten_holen.py`, dann beide Projekte committen. Unterschiede stehen im HTML zwischen `<!--extern-->` und `<!--/extern-->` (nur hier) und in `<!--intern … intern-->` (nur dort), im Programm hinter `BLATTDATEI.INTERN`. In den Seiten des Baukastens keine Programme direkt ins HTML schreiben: Die Bibliothek verbietet das.
- `b.html`: Adresse eines Blatts aus der Bibliothek (`b.html#Kennung`, mit `.bauen` in den Baukasten). Funktioniert nur dort mit Login; hier leitet die Seite alte Links dorthin weiter. Danach steht `bib=Kennung.Fassung` in der Adresse, damit der Baukasten beim Speichern den richtigen Eintrag ersetzt.
- `umzug.html`, `umzug.js`: holt Blätter, Vorlagen und Favoriten dieses Browsers einmal in den Baukasten der Bibliothek.
- Hinter dem Login gibt es eine Kopie von Baukasten und Lernlandkarte in Petrol (Projekt Bibliothek, `intern.css`). Die öffentlichen Seiten wissen nichts davon.
- `thema=verweis`: «Riff 2 16x» verweist auf Module mit eigener Überschrift. In auswendigen Teilen bleiben diese Namen stehen.
- Das Blatt zeichnet `blatt.js`. Der ganze Inhalt steht im Link hinter dem `#` (`blatt.html#bau=1&titel=…&m=…`) und gelangt so nicht auf den Server. `eine=1` verkleinert auf eine Seite.
- Vorlagen und der letzte Entwurf liegen nur im Browser des Geräts (localStorage). Zum Weitergeben den Link kopieren.

### Lernlandkarte

`landkarte.html`: die 127 Lernziele der Stufen 1 bis 4 als Karte mit neun Bereichen und Suche. Nach Stufe 4 steht nur ein kurzer Ausblick auf mögliche Richtungen (`landkarte.html#ausblick`). Die 42 früheren Ziele der Stufen 5 und 6 bleiben ausgeblendet in `lernziele.js` (`ALLE`), damit alte Links und Mappen funktionieren. Viele Ziele haben einen Knopf zum passenden Arbeitsblatt.
Die Ziele stehen in `lernziele.js` (dort oben erklärt). Jedes hat eine feste Kennung, die **nie umbenannt** wird, weil andere Werkzeuge und Links sie sich merken.
Link auf ein Ziel: `landkarte.html?ziel=barre-e-a`, auf ein Feld: `landkarte.html?stufe=2&bereich=3`.
Mit einer Übemappe (`mappe.js`, Beschreibung in `MAPPE.md`, in allen Übe-Tools gleich) bekommt jedes Ziel den Stand «neu», «dran» oder «sitzt»;
die Seite zeigt dann ein Dashboard und Balken in der Karte. Der Stand liegt nur in der Datei und, bis man die Mappe schliesst, im Browser.
`lernziele.js` hat eine gleiche Kopie auf der Website (`js/lernziele.js`, für mappe.html): nach Änderungen dorthin kopieren.

### Gitarre nach Stufen (Stufen 1 bis 4)

Danach entstehen die Blätter aus dem Unterricht: Die Themen der Stufe 5 in `stufen.js` sind nur Module im Baukasten.

`stufen.html`: ein Einstieg für alle Blätter nach dem Stoffplan: Stufe → Thema → Darstellung (Griffbild, TAB, Noten, einzeln oder zusammen).
Die Themen stehen als Liste in `stufen.js` (dort oben erklärt, auch wie man ein neues ergänzt), die Bedienung in `stufen-seite.js`, das Aussehen in `stufen.css`.
Offene Akkorde, Kadenz und Rhythmus zeichnen formen.js, kadenz.js und lesen.js, die Schlagmuster kommen aus `blaetter/schlagmuster.txt`;
neu in stufen.js sind Powerchords mit 2 und 3 Fingern, Stammtöne, Zupfmuster, kleiner Barré, Tonleitern, Pentatonik und das Blues-Schema. Link: `blatt.html?stufe=1&thema=power&noten=tab`.
«Üben» zeigt Karten in zufälliger Reihenfolge (nichts wird gespeichert). Neue Werte für `noten=`: `nurnoten`, `nurtab`, `grifftab`.

### Griffbilder selber färben

Knopf «Färben» auf jedem Blatt mit Griffbildern (`faerben.js`): Grundfarben oder eigene Farbe wählen und Punkte antippen, dazu Ring, Text, ×, Löschen,
«Alles weiss» und «Weiss ohne Text» als Schablone. Die Änderungen stehen im Link (`schablone=1|2`, `gefaerbt=…`), auf dem Server wird nichts gespeichert.
Sie gelten auch beim Kopieren und Drucken. `malen=1` öffnet das Färben gleich.

### Kadenz-Blatt (Eingabe ohne Claude)

`kadenz.html`: Stufen mit Art eingeben (z. B. `2m 57 1`, `1 67 2m 57 1`, `3m7b5 67 2m`; Art: nichts = Dur, `m`, `7`, `maj7`,
`m7`, `m7b5`, `°`, `°7`, davor `b`/`#` möglich), Tonart und Form (A C D E G) wählen – daraus entsteht ein A4-Blatt
mit Akkordnamen (deutsch oder international), Stufen, Modus und Griffbildern in der richtigen Lage, Farben je Akkord wählbar.
Zwischendominanten (z. B. `67` = V7/IIm) werden erkannt: Töne ausserhalb der Dur-Tonleiter orange, der ersetzte Ton grau.
Jede Dominante lässt sich mit verminderten Tönen zeigen (`37b9` oder Häkchen «vermindert»; bei Vorlagen `verm=1`): Grundton rot
mit Ring, verminderter Akkord auf der Terz (3 5 7 b9) türkis, Zahlen ab dem Grundton der Dominante – wie im Blatt «7m7b5 3 6m».
«Link kopieren» gibt einen Link `blatt.html?kadenz=2m,57,1&ton=F&form=A`, der das ganze Blatt enthält (keine Datei nötig);
«Bearbeiten» auf dem Blatt führt zurück zur Eingabe. Die Rechnung steht in `kadenz.js` (Schreibweise oben in der Datei).
«MusicXML» lädt die Kadenz als Notendatei herunter: Arpeggios aus den Akkordtönen der Griffbilder (auf und ab oder nur auf, Achtel,
ein Takt je Akkord ohne sichtbare Taktart, Saite und Bund für TAB) oder Akkorde als Ganze; mit Akkordsymbol und Stufe als Liedtext,
zum Weiterbearbeiten in Noteflight, MuseScore usw.; die Datei entsteht im Browser, es wird nichts hochgeladen.
«In iReal Pro öffnen» ist ein Link `irealbook://…` (Protokoll von irealpro.com): legt die Kadenz als Song zum Mitspielen an (ein Takt je Akkord, wiederholt).

Vorlagen (`blatt.html?vorlage=251|362|736&form=…&ton=…`): die Griffbilder aus den Blättern «2m 5 1» (Formen A C D E G),
«3m7b5 67 2m» (A D E) und «7m7b5 3 6m» (Am Cm Dm Em Gm; das verminderte Bild erscheint mit der Option «vermindert» anstelle der Dominante), genau wie im Blatt, in jede Tonart verschoben.
Sie stehen in `kadenz-vorlagen.js` (aus den PDFs auf marcscheidegger.ch ausgelesen). Die Tonleiter-Muster der eigenen Stufen
sind die I-Griffbilder der 2-5-1-Blätter.

### Formen-Blatt (CAGED, Eingabe ohne Claude)

`formen.html`: Blatt, Tonart und Formen wählen; Link `blatt.html?formen=…&ton=…` (Rechnung in `formen.js`, Schreibweise oben in der Datei).
Nach den PDFs auf marcscheidegger.ch:
- `orientierung`: «CAGED Orientierung» – je Form die Saite ihres Grundtons, alle Töne der Tonart (in C-Dur wie im Blatt).
- `power`: «Powerchords CAGED» – dieselben Saiten mit dem Powerchord der Form an seinem Platz.
- `barre`: «CAGED Barré Akkorde» – Formen × Dur, Dur 7, Moll, Moll 7 (+ F-Form); `ton=frei` = verschiebbare Formen wie im Blatt.
- `system`: «CAGED Gitarrenlogik / Fingersatz-System» – je Form Tonleiter und Arpeggios I–VII (Muster aus den 2-5-1-Vorlagen).
- `diagonal`: «Pentatonik diagonaler Fingersatz» – `start=6` (Zentrum C-Form) oder `start=5` (Zentrum G-Form), ganzer Hals.
- `akkorde`: Akkordtabellen nach «CAGED Akkorde I. Lage» (`sammlung=lage1`, Fingersatz aus «Die Akkorde der 1. Lage» mit `zahlen=finger`),
  «Mini Akkorde» (`mini`), «Die Erweiterten Akkorde» (`erweitert`), «Ukulele Akkorde» (`ukulele`) oder eigene Liste `akkorde=C,G,Am,F` (`i=ukulele`).
Dazu MusicXML (Tonleitern/Arpeggios auf und ab mit TAB, Griffe als Akkorde) und ein iReal-Pro-Playalong (Akkordtabelle: alle Akkorde nacheinander).
### Lese-Blatt (Rhythmus und Noten-Wörter)

`lesen.html`: Link `blatt.html?lesen=…` (Rechnung in `lesen.js`, Schreibweise oben in der Datei). Nach den PDFs auf marcscheidegger.ch:
- `karten`: «Sechzehntelfiguren Kärtlivorlage» – je Figur ein Kärtchen mit Silben und Schnittlinie (`fig=ta,tate,tagatege,tagate,tatege,tage,pause`).
- `rhythmus`: Übungszeilen aus zufälligen Figuren; `z=Zahl` legt die Folge fest (gleiche Zahl = gleiches Blatt), `zeilen` (bis 10), `takte` (bis 3), `silben=1`.
- `woerter`: «Noten Wörteraufgabe» und «FACE Wörterspiel» – Sätze (`text=Satz|Satz`) unter dem Notensystem, `noten=FACE` (welche Buchstaben Noten sind),
  `aufgabe=schreiben` (Noten fehlen), `lesen` (Buchstaben fehlen) oder `loesung`.
Dazu MusicXML (Rhythmus auf einer Linie mit Silben bzw. die Noten mit den Buchstaben als Liedtext). `rahmen: 1` im Blatt zeichnet jedes Bild als Kärtchen.

`groesse: N` im Blatt verkleinert auch Griffbilder (lange Akkordtabellen passen so auf eine Seite).

## Licence

Dieses Werk ist lizenziert unter einer Creative Commons Namensnennung - Nicht-kommerziell - Weitergabe unter gleichen Bedingungen 4.0 International Lizenz.

### Sammelbuch
`sammelbuch.html` zeigt Abzeichen für alles, was schon sitzt, und druckt sie als Poster (A4 oder A3, eine Seite). Den Link dazu macht das SuS-Dashboard der Bibliothek.
- Der Stand steht nach dem `#` in der Adresse, ohne Namen, und geht an keinen Server. Aufbau: oben in `abzeichen.js`. Ohne gültigen Link zeigt die Seite ein leeres Buch.
- Pro Bereich und Stufe gibt es ein Abzeichen, sobald alle Lernziele dieser Stufe sitzen (51 Stück). Dazu fünf besondere, die Marc einmal vergibt (`EXTRAS`), und zählbare, die immer weiter wachsen: Spieljahre, Konzerte, Bandjahre (`ZAEHLER`) und bis zu sechs selber definierte mit Namen und Zeichen. Die Buchstaben in diesen Listen stehen in verschickten Links und bleiben gleich.
- `abzeichen-icons.js`: die Zeichen, im Moment Platzhalter, einzeln austauschbar. Farben und Formen: `FORM` in `abzeichen.js`.
- `abzeichen.js` und `abzeichen-icons.js` liegen gleich im Projekt Bibliothek (`oeffentlich/`). Hier ändern, dann kopieren und dort `?v=N` erhöhen. Neue Lernziele stören alte Links nicht; `Abzeichen.kurz()` muss für alle Kennungen verschieden bleiben.

### Kartenset (Entwurf)
`kartenset.html`: 51 Karten in A6, eine pro Bereich und Stufe, dazu vier Sammelkarten und eine leere für eigene Abzeichen. Vorne Abzeichen und Stickerfeld, hinten die Lernziele als «Superkräfte». Vierzehn A4-Blätter mit je vier Karten, doppelseitig, an der langen Seite wenden.
Dazu Sticker in reinem Schwarzweiss für einen Etikettendrucker. Ihre Grösse steht oben in `kartenset.css` (`--s`, `--feld`), das Format des Etiketts ist noch offen. Alles wird aus `lernziele.js` und `abzeichen.js` gezeichnet.

## Technik

Online: https://caged.marcscheidegger.ch/ (Instrumentengrafiken)

Reines HTML/CSS/JS ohne Bibliothek (Ausnahme: abcjs für noten.html, liegt im Repo) – es werden keine Dateien von fremden Servern geladen.
Alle Grafiken zeichnet `instrumente.js` als SVG (Instrumente als Daten: Stimmung, Anzahl Bünde;
der ganze Hals mit echten Bundabständen). Die frühere Version mit jQuery und `myScript*.js` liegt in der Git-Historie. Bei Änderungen an CSS/JS die Versionsnummer `?v=N` in `index.html` erhöhen.

Gemeinsamer Auftritt mit [marcscheidegger.ch](https://marcscheidegger.ch): `marke.css` enthält
Kopfleiste (Navigation zwischen den Übe-Tools), Fusszeile und Markenfarben. Die Datei ist in allen
Übe-Tools identisch – Änderungen überall gleich übernehmen.
