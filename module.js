// =============================================================================
// Module für den Arbeitsblatt-Baukasten (Eingabe: baukasten.html, Blatt: blatt.html#bau=1&…)
// =============================================================================
// Ein Modul ist ein Baustein auf einem Arbeitsblatt, und jeder lässt sich ganz anpassen. Aufbau:
//   GRUND      die frei einstellbaren Module: Akkorde, Kadenz, Powerchords, Schlagmuster, Zupfmuster, Akkordfolge, Töne einer Lage, TAB, Griffbild …
//   VORLAGEN   Ausgangspunkte davon («Offene Akkorde», «Funk»): gleiches Modul, andere Startwerte. So findet die Suche sie, und trotzdem ist nichts starr.
//   dazu Themen aus stufen.js, hier mit allen Tonarten (FELDER)
// SCHLAGWORT gibt jedem Modul Schlagwörter. Ein neues Schlagwort muss auch in KATEGORIEN stehen, sonst gibt es dafür keinen Filter.
//
// Adresse des Blatts. Alles steht hinter dem #, darum erfährt der Server nichts vom Inhalt:
//   bau=1            Blatt aus dem Baukasten
//   titel=…          Überschrift           name=1      Zeile für Name und Datum
//   eine=1           Bilder so weit verkleinern, dass alles auf eine Seite passt
//   urheber=…        Zeile unter dem Titel ablauf=I V C V C  Reihenfolge der Formteile als kleine Kästchen unter dem Titel
//   m=thema=teil…    Formteil eines Stücks (art=verse, kurz=V2, name=…, info=…, auswendig=1): Kästchen links, alle Module danach stehen rechts davon,
//                    bis zum nächsten Formteil. art=ende: ab hier wieder über die ganze Breite
//   m=thema=ausschnitt&bild=…&wo=…&link=…  Ausschnitt aus einem PDF; das Bild selbst liegt nur im Browser (bilderspeicher.js). Fehlt es, stehen dort Stelle und Link.
//                              mass=Breite x Höhe hält den Platz frei; gesetzt in älteren Blättern aus der Bibliothek
//   m=thema=verweis&auf=Riff 2 16x, Lauf  verweist auf Bausteine mit eigener Überschrift (h=…), mit Anzahl Wiederholungen
//   sicht=…          leer = Module auswendiger Teile weglassen (Kästchen, Notiz und Namen der Bausteine bleiben), alles = alles zeigen, geruest = nur Kästchen
//   kasten=kurz|name Kästchen nur mit Abkürzung oder nur mit Namen (sonst beides)
//   m=…              ein Modul, so oft wie nötig: thema=akkorde&liste=C+G&noten=tab, dazu
//                    gr=sk|k|m|g|sg (Grösse), bu=4…22 (Bünde der Griffbilder, 15 und 22 = ganzes Griffbrett), pz=1…8 (Griffbilder pro Zeile), halb=1 (halbe Breite), h=… (eigene Überschrift, «-» = keine)
//   hand                  Handschrift: Kennung im Speicher des Geräts, am Blatt (Kopf) und an jedem Modul, siehe handschrift.js
//   schablone, gefaerbt   selber gefärbte Griffbilder, siehe faerben.js
//
// Eigene TAB (thema=riff), t=8_6-0,8_6-3_H,4~_5-2,8t_5-2+4-2,…
//   Spielzeichen als Text: H, P, S (Hammer-On, Pull-Off, Slide), B ¼ | B ½ | B 1 | B 1½ (Bending), R (Release beim gehaltenen Ton danach), V (Vibrato), PM, Fl (natürliches Flageolett, Bund 4, 5, 7, 9, 12, 19, 24); b5 = Blue Note
//   je Eintrag: Dauer (1 2 4 8 16, mit . = punktiert, t = Triole, ~ = Bogen zur nächsten Note) _ Saite-Bund (+ = zusammen, z = Pause) _ Text darunter
// Schlagmuster p=du-0x…: je Kästchen - = der Schlag davor klingt weiter, 0 = Pause, d/u/o = ab/auf/ohne Zeichen, x/y/z = dasselbe gedämpft, gross = betont
// Zupfmuster   p=b.3.2.1…: je Kästchen die Saiten (1 = hohe e … 6 = tiefe E, b = Basston des Akkords), leer = klingt weiter, 0 = Pause
// Griffbilder  t=Name~Bund~Bünde~Punkte;…  Punkte wie in griff.html (Saite-Bund-Farbe-Text)

var BAU = (function () {
    "use strict";
    var imNode = typeof require !== "undefined" && typeof window === "undefined";
    var S = imNode ? require("./stufen.js") : STUFEN, F = imNode ? require("./formen.js") : FORMEN;
    var K = imNode ? require("./kadenz.js") : KADENZ, L = imNode ? require("./lesen.js") : LESEN;
    var B = imNode ? require("./bausteine.js") : BAUSTEIN;
    var enc = encodeURIComponent, MIDI = B.MIDI;

    // Formteile eines Stücks: [Kennung, Name, Abkürzung]
    var TEILE = [["intro", "Intro", "I"], ["verse", "Verse", "V"], ["prechorus", "Prechorus", "PC"], ["chorus", "Chorus", "C"], ["bridge", "Bridge", "B"], ["solo", "Solo", "S"],
                 ["interlude", "Interlude", "IL"], ["outro", "Outro", "O"], ["eigen", "Eigener Teil", "?"], ["ende", "Ende der Formteile", ""]];
    function teilText(w) {   // was im Kästchen und darunter steht
        var x = TEILE.filter(function (y) { return y[0] === w.art; })[0], name = w.name.trim() || (w.art === "eigen" ? "" : x[1]);
        return { name: name, kurz: w.kurz.trim() || (w.art === "eigen" && name ? name.charAt(0).toUpperCase() : x[2]) };
    }

    // Verweise: «Riff 2 16x, Lauf» → [{ name: "Riff 2", mal: "16" }, { name: "Lauf", mal: "" }]
    function verweise(text) {
        return text.split(",").map(function (x) { var m = /^(.*?)(?:\s+(\d+)\s*[x×])?$/i.exec(x.trim()); return { name: m[1].trim(), mal: m[2] || "" }; }).filter(function (x) { return x.name; });
    }
    function verweisText(l) { return l.map(function (x) { return x.name + (x.mal ? " " + x.mal + "x" : ""); }).join(", "); }

    // ---------- Schlagwörter ----------
    var KATEGORIEN = [
        { id: "inhalt", name: "Inhalt", werte: ["Akkorde", "Kadenzen", "Skalen", "Arpeggios", "Rhythmus", "Töne lesen", "Schablonen"] },
        { id: "tun", name: "Tätigkeit", werte: ["Begleiten", "Solo spielen", "Improvisieren", "Riffs spielen", "Songs schreiben", "Lesen", "Theorie verstehen"] },
        { id: "technik", name: "Technik", werte: ["Offene Griffe", "Barré", "Powerchords", "Schlagen", "Zupfen", "Lagenspiel"] },
        { id: "stil", name: "Stil", werte: ["Pop", "Rock", "Blues", "Funk", "Folk", "Reggae", "Country", "Jazz"] },
        { id: "niveau", name: "Niveau", werte: ["1", "2", "3", "4", "5"] }
    ];
    // id: [Inhalt, Tätigkeit, Technik, Stil, weitere Suchwörter, Name im Baukasten (sonst wie in stufen.js)]
    var SCHLAGWORT = {
        akkorde: ["Akkorde", "Begleiten", "Offene Griffe", "Pop,Folk", "lagerfeuer grundakkorde"],
        power: ["Akkorde", "Begleiten,Riffs spielen", "Powerchords", "Rock", "punk metal"],
        mini: ["Akkorde", "Begleiten", "Offene Griffe", "Pop,Rock,Folk", "miniakkorde minis drei saiten diskantsaiten anfänger kinder klein einfach"],
        ukegriffe: ["Akkorde", "Begleiten", "Offene Griffe", "Pop,Folk", "ukulele uke vier saiten anfänger kinder klein einfach klasse"],
        penta1: ["Skalen", "Improvisieren,Solo spielen,Riffs spielen", "Offene Griffe,Lagenspiel", "Rock,Blues", "diskantsaiten hohe saiten g h e erste improvisation riffjam solo anfänger e-form em-form", "Pentatonik auf 3 Saiten"],
        kadenz: ["Kadenzen", "Begleiten,Songs schreiben,Theorie verstehen", "Offene Griffe", "Pop,Folk", "stufen 145"],
        toene: ["Töne lesen", "Lesen", "Offene Griffe", "", "notenlesen melodie", "Stammtöne g, h und e"],
        schlag: ["Rhythmus", "Begleiten", "Schlagen", "Pop,Folk", "", "Schlagmustertabelle"],
        zupf: ["Rhythmus", "Begleiten", "Zupfen", "Pop,Folk", "fingerpicking picking"],
        rhythmus: ["Rhythmus", "Lesen", "", "", "viertel achtel pausen ta tate klatschen", "Rhythmus: Viertel und Achtel"],
        sept: ["Akkorde", "Begleiten", "Offene Griffe", "Blues,Pop,Jazz", "septakkord dominante"],
        klein: ["Akkorde", "Begleiten", "Barré", "Pop", "f-dur fism hm"],
        barre: ["Akkorde", "Begleiten", "Barré,Lagenspiel", "Pop,Rock", ""],
        power3: ["Akkorde", "Begleiten,Riffs spielen", "Powerchords,Lagenspiel", "Rock", "punk metal oktave"],
        folge: ["Kadenzen", "Begleiten,Songs schreiben,Theorie verstehen", "Offene Griffe", "Pop,Rock", "vier akkorde popsong 1564"],
        toene2: ["Töne lesen", "Lesen", "Offene Griffe", "", "notenlesen melodie", "Stammtöne, alle Saiten"],
        leiter: ["Skalen", "Solo spielen,Lesen,Theorie verstehen", "Offene Griffe", "", "tonleiter melodie", "Dur-Tonleiter, 1. Lage"],
        penta: ["Skalen", "Solo spielen,Improvisieren,Riffs spielen", "Lagenspiel", "Rock,Blues", "solo", "Pentatonik, 2 Grundformen"],
        blues: ["Kadenzen", "Begleiten,Improvisieren", "Offene Griffe", "Blues,Rock", "bluesschema 12 takte"],
        zupf2: ["Rhythmus", "Begleiten", "Zupfen", "Pop,Folk", "fingerpicking picking"],
        rhythmus2: ["Rhythmus", "Lesen", "", "Funk", "16tel klatschen", "Rhythmus: Sechzehntel"],
        caged: ["Akkorde", "Begleiten,Theorie verstehen", "Barré,Lagenspiel", "Pop,Rock", "caged"],
        mollbarre: ["Akkorde", "Begleiten", "Barré,Lagenspiel", "Pop,Rock,Funk", ""],
        vier: ["Akkorde,Kadenzen", "Begleiten,Theorie verstehen", "Barré,Lagenspiel", "Jazz,Funk,Pop", "vierklang maj7 m7 m7b5 stufenakkorde"],
        drei: ["Akkorde", "Begleiten,Songs schreiben", "Lagenspiel", "Funk,Reggae,Pop", "dreiklang umkehrung triads"],
        zwischen: ["Kadenzen", "Songs schreiben,Theorie verstehen", "Offene Griffe", "Pop,Jazz", "moll-parallele zwischendominante"],
        penta3: ["Skalen", "Solo spielen,Improvisieren", "Lagenspiel", "Rock,Blues", "caged dur moll"],
        leiter3: ["Skalen", "Solo spielen,Improvisieren,Theorie verstehen", "Lagenspiel", "Pop,Rock", "tonleiter modus dur moll caged"],
        hals: ["Skalen", "Solo spielen,Improvisieren", "Lagenspiel", "Rock,Blues", "pentatonik tonleiter übersicht hals", "Pentatonik und Tonleiter, ganzer Hals"],
        stuhl: ["Skalen", "Solo spielen,Improvisieren", "Lagenspiel", "Rock,Blues", "pentatonik diagonal stuhl 123 56 griffbrett muster"],
        arp3: ["Arpeggios", "Solo spielen,Improvisieren", "Lagenspiel", "Rock,Jazz", "dreiklang übermässig vermindert caged"],
        improv: ["Kadenzen,Arpeggios,Skalen", "Improvisieren,Solo spielen", "Lagenspiel", "Pop,Jazz", "solo changes"],
        mixo: ["Skalen", "Improvisieren,Solo spielen", "Lagenspiel", "Blues,Rock,Funk", "modus dominante", "Mixolydisch über Septakkorde"],
        lage2: ["Töne lesen", "Lesen", "Lagenspiel", "", "notenlesen zweite lage 2. lage"],
        shell: ["Akkorde", "Begleiten,Theorie verstehen", "Lagenspiel", "Jazz,Funk", "shell voicing 3/7 vierklang maj7 m7 251 jazzgriffe comping"],
        drop3: ["Akkorde", "Begleiten,Theorie verstehen", "Lagenspiel", "Jazz", "voicing umkehrung vierklang maj7 m7 m7b5 drop"],
        dimaug: ["Akkorde", "Begleiten,Songs schreiben", "Lagenspiel", "Jazz,Pop", "dim aug halbvermindert m7b5 °7 diminished augmented"],
        option: ["Akkorde", "Begleiten,Songs schreiben", "Lagenspiel", "Jazz,Funk,Blues", "optionstöne tensions erweiterte akkorde maj9 m9 hendrix 7#9 6/9"],
        arp4: ["Arpeggios", "Solo spielen,Improvisieren", "Lagenspiel", "Jazz,Rock", "vierklang maj7 m7 m7b5 caged septakkord"],
        modi: ["Skalen", "Improvisieren,Solo spielen,Theorie verstehen", "Lagenspiel", "Jazz,Rock", "modus modes dorisch lydisch phrygisch mixolydisch lokrisch ionisch äolisch"],
        mollarten: ["Skalen", "Improvisieren,Solo spielen", "Lagenspiel", "Jazz,Rock", "harmonisch melodisch moll hm mm"],
        sekundaer: ["Kadenzen,Arpeggios,Skalen", "Improvisieren,Solo spielen", "Lagenspiel", "Jazz,Pop", "sekundärdominante zwischendominante changes solo", "Über Sekundärdominanten improvisieren"],
        guide: ["Kadenzen", "Improvisieren,Solo spielen,Theorie verstehen", "Lagenspiel", "Jazz", "guide tones leittöne terz septime linie 251 stimmführung"],
        intervall: ["Töne lesen,Akkorde", "Theorie verstehen,Lesen", "Lagenspiel", "", "intervall sekunde terz quarte quinte tritonus sexte septime oktave gehörbildung abstand"],
        bluesleiter: ["Skalen", "Solo spielen,Improvisieren", "Lagenspiel", "Blues,Rock", "blue note b5 pentatonik bluestonleiter bluesscale", "Blues-Tonleiter"],
        chromatik: ["Skalen", "Solo spielen,Improvisieren", "Lagenspiel", "Jazz,Blues,Rock", "chromatisch durchgang blue note halbton"],
        diagonal: ["Skalen", "Solo spielen,Improvisieren", "Lagenspiel", "Rock,Jazz", "diagonal lagenwechsel griffbrett"],
        lage5: ["Töne lesen", "Lesen", "Lagenspiel", "", "notenlesen fünfte lage 5. lage"],
        groove: ["Rhythmus", "Begleiten", "Schlagen", "Jazz,Blues,Rock", "swing charleston shuffle halftime bossa clave latin cha-cha-cha"],
        ungerade: ["Rhythmus", "Begleiten,Songs schreiben", "Schlagen", "Rock,Jazz", "5/4 7/8 9/8 odd meter taktart"],
        oktave: ["Akkorde", "Riffs spielen,Solo spielen", "Lagenspiel", "Funk,Jazz,Rock", "oktavgriffe"],
        zupf3: ["Rhythmus", "Begleiten", "Zupfen", "Folk,Pop,Country", "fingerpicking picking wechselbass"],
        schlagbau: ["Rhythmus", "Begleiten,Songs schreiben", "Schlagen", "", "schlagmuster strumming anschlag abschlag aufschlag subdivision unterteilung roboter begleitmuster"],
        sm_ab: ["Rhythmus", "Begleiten", "Schlagen", "Pop,Folk", "strumming anschlag"],
        sm_achtel: ["Rhythmus", "Begleiten", "Schlagen", "Pop,Rock", "strumming anschlag aufschlag"],
        sm_funk: ["Rhythmus", "Begleiten", "Schlagen", "Funk", "scratch strumming sechzehntel 16tel"],
        sm_reggae: ["Rhythmus", "Begleiten", "Schlagen", "Reggae", "strumming offbeat"],
        sm_shuffle: ["Rhythmus", "Begleiten", "Schlagen", "Blues", "strumming triolen swing"],
        sm_country: ["Rhythmus", "Begleiten", "Schlagen", "Country,Folk", "strumming bass akkord"],
        zupfbau: ["Rhythmus", "Begleiten,Songs schreiben", "Zupfen", "", "zupfmuster fingerpicking picking selber schreiben"],
        form: ["Kadenzen", "Begleiten,Songs schreiben", "Offene Griffe", "", "leadsheet songform akkorde takte ablauf"],
        lage: ["Skalen,Töne lesen", "Lesen,Solo spielen,Improvisieren,Theorie verstehen", "Lagenspiel", "", "tonleiter modus dorisch phrygisch lydisch mixolydisch lokrisch pentatonik dur moll position"],
        griffbau: ["Akkorde,Skalen,Schablonen", "Theorie verstehen,Songs schreiben", "Offene Griffe,Lagenspiel", "", "griff akkorddiagramm selber zeichnen griffbrett"],
        rhythmus3: ["Rhythmus", "Lesen", "", "Blues,Jazz", "triole synkope punktiert klatschen", "Rhythmus: Triolen und Synkopen"],
        eigeneakkorde: ["Akkorde", "Begleiten,Songs schreiben", "Offene Griffe,Barré", "", "griffe song liste"],
        eigenekadenz: ["Kadenzen,Skalen,Arpeggios", "Begleiten,Songs schreiben,Improvisieren,Theorie verstehen", "Lagenspiel", "", "stufen akkordfolge song 251"],
        riff: ["Töne lesen", "Riffs spielen,Solo spielen,Lesen", "", "", "tab melodie lick solo selber schreiben noten"],
        text: ["Schablonen", "", "", "", "aufgabe auftrag hinweis link schreiben tippen tastatur liste songtext lyrics akkorde merkkasten notizen"],
        leer: ["Schablonen", "Songs schreiben,Lesen", "", "", "notenpapier notenlinien tab leer vorlage"],
        griffleer: ["Schablonen", "Songs schreiben", "", "", "akkorddiagramm griffbild leer vorlage"],
        linien: ["Schablonen", "Songs schreiben", "", "", "notizen songtext"],
        notizfeld: ["Schablonen", "Songs schreiben", "", "", "leer leerer abschnitt handschrift schreiben schreiblinien linien kariert karo punkte notizfeld"],
        seite: ["Schablonen", "", "", "", "seitenumbruch"],
        teil: ["Schablonen", "Songs schreiben", "", "", "stück song form teil abschnitt"],
        ausschnitt: ["Schablonen", "Riffs spielen", "", "", "pdf bild foto import noten zuschnitt stück song"],
        verweis: ["Schablonen", "Riffs spielen", "", "", "riff wiederholung ablauf stück song"]
    };

    // ---------- Felder, die mehrere Module brauchen ----------
    // Felder wie in stufen.js (werte = Knöpfe, viele = mehrere wählbar, liste = Auswahlliste), dazu
    //   eingabe: "zeile" | "text" | "akkorde" (Zeile mit Tonart und Transponieren) | "tab" | "schlag" | "zupf" | "griff" (eigene Eingabe), mit start und hilfe
    //   ausgang: Liste fertiger Muster, die man danach ändern kann (steht nicht in der Adresse)
    //   wenn(w): Feld nur zeigen, wenn es etwas bewirkt
    var paare = function (l) { return l.map(function (x) { return [x, x]; }); }, JA = [["nein", "nein"], ["ja", "ja"]];
    var ZWOELF = [["C", "C"], ["Des", "Cis / Des"], ["D", "D"], ["Es", "Dis / Es"], ["E", "E"], ["F", "F"], ["Fis", "Fis / Ges"], ["G", "G"], ["As", "Gis / As"], ["A", "A"], ["B", "B"], ["H", "H"]];
    var GRUNDTON = ["C", "Cis", "Des", "D", "Dis", "Es", "E", "F", "Fis", "Ges", "G", "Gis", "As", "A", "B", "H"];
    var TONART = [["C", "C / Am"], ["G", "G / Em"], ["D", "D / Hm"], ["A", "A / Fism"], ["E", "E / Cism"], ["B", "H / Gism"], ["F#", "Fis / Dism"], ["F", "F / Dm"], ["Bb", "B / Gm"], ["Eb", "Es / Cm"], ["Ab", "As / Fm"], ["Db", "Des / Bm"]];
    var TAKT = { id: "takt", name: "Taktart", liste: true, werte: paare(B.TAKTARTEN) }, WDH = { id: "wdh", name: "Wiederholungszeichen", werte: JA };
    var UNTER = { id: "unter", name: "Unterteilung", werte: [["8", "Achtel"], ["16", "Sechzehntel"], ["8t", "Triolen"], ["4", "Viertel"]], erlaubt: function (w, x) { return !/8$/.test(w.takt) || x === "8" || x === "16"; } };
    var MTAKTE = { id: "takte", name: "Länge des Musters", werte: [["1", "1 Takt"], ["2", "2 Takte"], ["4", "4 Takte"]] };
    var GRIFFE = { id: "griffe", name: "Griffbilder der Akkorde", werte: JA };
    var GRIFFE_SATZ = { id: "griffe", name: "Griffbilder der Akkorde", werte: [["nein", "nein"], ["ja", "ganze Griffe"], ["mini", "Mini (3 Saiten)"], ["uke", "Ukulele-Griffe (4 Saiten)"]] };
    var PUNKTE = { id: "text", name: "In den Punkten", werte: [["finger", "Finger"], ["akkord", "Akkordtöne"], ["ton", "Tonnamen"], ["aus", "nichts"]] };
    var HILFE = "Mit Leerschlag trennen: C G Am7 Dsus4 D/Fis (B = b, H = h). Eigener Griff: Name=x32010, tiefste Saite zuerst";
    var HILFE_TAKT = "Jeder Akkord gilt einen Takt. Mehrere im gleichen Takt: C G | Am F. Das Muster wiederholt sich, bis alle Akkorde vorbei sind.";
    var SKALEN = { dur: [0, "Dur (Ionisch)"], moll: [9, "Moll (Äolisch)"], pdur: [0, "Dur-Pentatonik", true], pmoll: [9, "Moll-Pentatonik", true], dorisch: [2, "Dorisch"], phrygisch: [4, "Phrygisch"], lydisch: [5, "Lydisch"], mixo: [7, "Mixolydisch"], lokrisch: [11, "Lokrisch"], blues: [9, "Blues-Tonleiter", true, 6] };   // Halbton über dem Grundton der Dur-Tonart mit denselben Tönen; Name; true = ohne 4. und 7. Ton der Dur-Tonart (Pentatonik); Blue Note: Halbton über dem Grundton
    // Intervalle: Halbtöne → [Name, Zahl zum Grundton, Buchstaben weiter, wie schreiben gegenüber der Dur-Tonleiter]
    var INTERVALLE = { 1: ["kleine Sekunde", "b2", 1, -1], 2: ["grosse Sekunde", "2", 1, 0], 3: ["kleine Terz", "b3", 2, -1], 4: ["grosse Terz", "3", 2, 0], 5: ["reine Quarte", "4", 3, 0], 6: ["Tritonus", "b5", 4, -1],
        7: ["reine Quinte", "5", 4, 0], 8: ["kleine Sexte", "b6", 5, -1], 9: ["grosse Sexte", "6", 5, 0], 10: ["kleine Septime", "b7", 6, -1], 11: ["grosse Septime", "7", 6, 0], 12: ["Oktave", "8", 0, 0] };
    var ROEMISCH = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

    // Fertige Schlagmuster als Ausgangspunkt: Sm 1–14 aus Marcs Schlagmustertabelle, dazu Muster nach Stil. worte = Finger darunter
    var SM = [
        ["Sm 1", { takt: "4/4", unter: "4", p: "dddd", worte: "D D D D" }], ["Sm 2", { takt: "4/4", unter: "4", p: "dddd", worte: "D zmr D zmr" }], ["Sm 3", { takt: "3/4", unter: "4", p: "ddd", worte: "D zmr zmr" }], ["Sm 4", { takt: "4/4", unter: "4", p: "dxdx", worte: "D zmr D zmr" }],
        ["Sm 5", { takt: "4/4", unter: "8", p: "dudududu" }], ["Sm 6", { takt: "4/4", unter: "8", p: "d-dud-du" }], ["Sm 7", { takt: "3/4", unter: "8", p: "d-dudu" }], ["Sm 8", { takt: "4/4", unter: "8", p: "dddudddu" }], ["Sm 9", { takt: "4/4", unter: "8", p: "duxuduxu" }], ["Sm 10", { takt: "4/4", unter: "8", p: "ddxuddxu" }],
        ["Sm 11", { takt: "2/4", unter: "4", p: "dx" }], ["Sm 12", { takt: "6/4", unter: "8", p: "d-dud-d-dud-" }], ["Sm 13", { takt: "6/8", unter: "8", p: "duuduu" }], ["Sm 14", { takt: "6/8", unter: "8", p: "d--d--" }],
        ["Funk 1", { takt: "4/4", unter: "16", p: "dyxuxuxydyxuxuxy" }], ["Funk 2", { takt: "4/4", unter: "16", p: "xydyxydyxydyxydy" }], ["Reggae: 2 und 4", { takt: "4/4", unter: "4", p: "0d0d" }],
        ["Shuffle", { takt: "4/4", unter: "8t", p: "d-ud-ud-ud-u" }], ["Country: Bass und Akkord", { takt: "4/4", unter: "8", p: "d-dud-du", worte: "D zmr zmr D zmr zmr" }]
    ].map(function (x) { return [x[0], Object.assign({ takte: "1", worte: "" }, x[1])]; });
    var ZM = [
        ["D Z M R", { takt: "4/4", unter: "8", p: "b.3.2.1.b.3.2.1" }], ["D Z M R M Z", { takt: "6/8", unter: "8", p: "b.3.2.1.2.3" }], ["D ZMR D ZMR (geschlossen)", { takt: "4/4", unter: "4", p: "b.321.b.321" }], ["D ZMR ZMR (geschlossen)", { takt: "3/4", unter: "4", p: "b.321.321" }],
        ["Folkpicking", { takt: "4/4", unter: "8", p: "b.2.4.3.b.2.4.3" }], ["Folkpicking mit Melodieton", { takt: "4/4", unter: "8", p: "b1.2.4.3.b.2.4.3" }], ["D Z M R + D ZMR", { takt: "4/4", unter: "8", p: "b.3.2.1.b..321." }]
    ].map(function (x) { return [x[0], Object.assign({ takte: "1" }, x[1])]; });

    // ---------- Die frei einstellbaren Module ----------
    var GRUND = [
        { id: "eigeneakkorde", name: "Akkorde", kann: "Beliebige Akkorde in jeder Tonart, auch mit eigenem Griff", darstellung: true, akkorde: true,
          felder: [{ id: "liste", name: "Akkorde", eingabe: "akkorde", start: "C G Am F", hilfe: HILFE }, Object.assign({}, PUNKTE, { erlaubt: function (w, x) { return !w.satz || x !== "finger"; } }),   // kleine Griffe: ohne Fingersatz
                   { id: "satz", name: "Griffe", werte: [["", "ganze Griffe"], ["mini", "Mini (3 Saiten)"], ["uke", "Ukulele-Griffe (4 Saiten)"]] },
                   { id: "form", name: "Lage", werte: [["", "so tief wie möglich"], ["E", "Barré E-Form"], ["A", "Barré A-Form"]], wenn: function (w) { return !w.satz; } },
                   { id: "ukename", name: "Name auf der Ukulele dazu", werte: JA, wenn: function (w) { return w.satz === "uke"; } }],
          quelle: function (w) { return "titel: " + (w.satz === "mini" ? "Mini-Akkorde" : w.satz === "uke" ? "Ukulele-Akkorde auf der Gitarre" : "Akkorde") + "\n" + griffListe(w.liste, w, { form: w.satz ? "" : w.form, satz: w.satz, ukename: w.satz === "uke" && w.ukename === "ja" }); } },
        { id: "power", name: "Powerchords", kann: "Powerchords auf jedem Grundton, mit 2 oder 3 Fingern", darstellung: true, akkorde: true,
          felder: [{ id: "liste", name: "Grundtöne", eingabe: "akkorde", start: "E5 F5 G5 A5 H5 C5 D5", hilfe: "Mit Leerschlag trennen: E5 A5 D5. Auch hier geht ein eigener Griff: G5=355xxx" },
                   { id: "finger", name: "Griff", werte: [["2", "2 Finger"], ["3", "3 Finger mit Oktave"]] },
                   { id: "form", name: "Grundton auf der", werte: [["", "tiefsten Lage"], ["E", "E-Saite"], ["A", "A-Saite"], ["D", "d-Saite"]] }, PUNKTE],
          quelle: function (w) { return "titel: Powerchords\n" + griffListe(w.liste.replace(/(^|[\s,|])([A-Ha-h](?:is|es|s|#|b)?)(?=[\s,|]|$)/g, "$1$25"), w, { form: w.form, zwei: w.finger === "2" }); } },
        { id: "eigenekadenz", name: "Kadenz", kann: "Stufen eintippen und in jeder Tonart als Akkorde, Arpeggios oder Skalen erhalten", darstellung: true,
          felder: [{ id: "liste", name: "Stufen", eingabe: "zeile", start: "1 5 6m 4", hilfe: "Mit Leerschlag trennen: 1 5 6m 4, 2m7 57 1maj7. Zwischendominanten: 67, 37, 17" },
                   { id: "ton", name: "Tonart", werte: ZWOELF },
                   { id: "zeige", name: "Zeigen", werte: [["akkord", "Akkorde"], ["arpeggio", "Arpeggios"], ["penta", "Pentatonik"], ["tonleiter", "Tonleiter"]] },
                   { id: "form", name: "Lage", werte: [["lage1", "I. Lage"]].concat(["C", "A", "G", "E", "D"].map(function (f) { return [f, f + "-Form"]; })) },
                   { id: "mollcg", name: "Mollakkorde", werte: [["0", "nächste Am-, Dm- oder Em-Form"], ["1", "auch C- und G-Form"]], wenn: function (w) { return w.zeige === "akkord"; } }],
          blatt: function (w) { return { kadenz: w.liste.trim().split(/[\s,–]+/).join(",").replace(/⁷/g, "7") }; }, rechner: "KADENZ" },
        { id: "schlagbau", name: "Schlagmuster selber bauen", kann: "Takt mit Unterteilung füllen, Schläge wählen, Ab- und Aufschlag setzen", darstellung: false,
          felder: [{ ausgang: SM, name: "Ausgangspunkt" }, TAKT, UNTER, MTAKTE, { id: "p", name: "Muster", eingabe: "schlag", start: "" },
                   { id: "zaehlen", name: "Unter den Noten", werte: [["zahl", "1 und 2 und"], ["silben", "ta te"], ["beide", "beides"], ["aus", "nichts"]] },
                   { id: "worte", name: "Text unter den Schlägen", eingabe: "zeile", start: "", hilfe: "Ein Wort je gespieltem Schlag, zum Beispiel D zmr D zmr. Ein - lässt einen Schlag leer." },
                   { id: "liste", name: "Akkorde darüber (freiwillig)", eingabe: "akkorde", start: "", hilfe: HILFE_TAKT }, GRIFFE_SATZ, WDH],
          quelle: schlagQuelle, takte: folgeTakte },
        { id: "zupfbau", name: "Zupfmuster selber schreiben", kann: "Saiten im Raster antippen, die TAB entsteht für jeden Akkord", darstellung: true, ohneGriff: true, start: "nurtab",
          felder: [{ ausgang: ZM, name: "Ausgangspunkt" }, { id: "liste", name: "Akkorde", eingabe: "akkorde", start: "C Am F G", hilfe: HILFE_TAKT }, TAKT, UNTER, MTAKTE, { id: "p", name: "Muster", eingabe: "zupf", start: ZM[0][1].p },
                   { id: "fingersatz", name: "Finger D Z M R", werte: [["ja", "zeigen"], ["nein", "weglassen"]] }, Object.assign({}, GRIFFE, { start: "ja" }),
                   { id: "ton", name: "Vorzeichen", liste: true, werte: [["auto", "nach dem ersten Akkord"]].concat(TONART), wenn: function (w) { return S.teileVon(w.noten).noten; } }, WDH],
          quelle: zupfQuelle, takte: folgeTakte },
        { id: "form", name: "Akkordfolge in Takten", kann: "Ablauf eines Songs oder Teils: Akkorde über Takten, mit Wiederholungen, Klammern, Segno und Coda, Griffbilder dazu", darstellung: false, griff: true,
          felder: [{ id: "liste", name: "Akkorde", eingabe: "akkorde", start: "C | G | Am | F", formzeichen: true, hilfe: "Taktstriche mit |. Zwei Akkorde im Takt: C G | Am. Ein leerer Takt übernimmt den Akkord davor." }, TAKT, WDH, Object.assign({}, GRIFFE_SATZ, { start: "ja" }),
                   { id: "penta", name: "Pentatonik zum ersten Akkord", werte: [["aus", "keine"], ["moll", "Moll"], ["dur", "Dur"]] }],
          quelle: formQuelle, takte: function (w) { return formListe(w.liste); } },
        { id: "lage", name: "Töne und Tonleitern in einer Lage", kann: "Jede Tonleiter und jede Lage, als Griffbild, Noten und TAB", darstellung: true,
          felder: [{ id: "ton", name: "Grundton", werte: ZWOELF }, { id: "skala", name: "Tonleiter", liste: true, werte: Object.keys(SKALEN).map(function (k) { return [k, SKALEN[k][1]]; }) },
                   { id: "lage", name: "Lage", werte: ROEMISCH.map(function (r, i) { return [String(i + 1), r]; }).concat([["alle", "ganzes Griffbrett"]]) },
                   { id: "saiten", name: "Saiten", viele: true, werte: [["6", "E"], ["5", "A"], ["4", "d"], ["3", "g"], ["2", "h"], ["1", "e"]] },
                   { id: "bilder", name: "Aufteilen", werte: [["alle", "alle Saiten zusammen"], ["je", "je Saite ein Bild"], ["beide", "beides"]] },
                   { id: "umfang", name: "Umfang", werte: [["lage", "alle Töne der Lage"], ["grund", "Grundton bis Grundton"], ["mehr", "dazu Töne ausserhalb der Lage"]], wenn: function (w) { return w.lage !== "alle"; } },
                   { id: "text", name: "Beschriftung", werte: [["ton", "Tonnamen"], ["zahl", "Zahlen"], ["aus", "nichts (zum Ausfüllen)"]] }],
          quelle: lageQuelle },
        { id: "intervall", name: "Intervalle", kann: "Jedes Intervall von einem Grundton aus, als Griffbild, Noten und TAB; auch ohne Namen zum Bestimmen", darstellung: true,
          felder: [{ id: "ton", name: "Grundton", werte: ZWOELF }, { id: "inter", name: "Intervalle", viele: true, werte: Object.keys(INTERVALLE).map(function (h) { return [h, INTERVALLE[h][0]]; }) },
                   { id: "saite", name: "Grundton auf der", werte: [["6", "E-Saite"], ["5", "A-Saite"], ["4", "d-Saite"], ["3", "g-Saite"], ["hals", "ganzes Griffbrett"]] },
                   { id: "wo", name: "Zeigen", werte: [["ein", "der nächste Griff"], ["alle", "alle in Reichweite"]], wenn: function (w) { return w.saite !== "hals"; } },
                   { id: "klang", name: "Noten", werte: [["nach", "nacheinander"], ["zusammen", "zusammen"]], wenn: function (w) { return w.noten !== "" && w.saite !== "hals"; } },
                   { id: "text", name: "Beschriftung", werte: [["zahl", "Zahlen"], ["ton", "Tonnamen"], ["aus", "nichts"]] },
                   { id: "namen", name: "Name des Intervalls", werte: [["ja", "zeigen"], ["nein", "leere Linie (zum Bestimmen)"]], wenn: function (w) { return w.saite !== "hals"; } },
                   { id: "reihe", name: "Reihenfolge", werte: [["klein", "klein nach gross"], ["gemischt", "gemischt"]], wenn: function (w) { return w.saite !== "hals"; } }],
          quelle: intervallQuelle },
        { id: "riff", name: "Eigene TAB und Noten", kann: "Ein Riff, einen Lick oder eine Melodie eintippen; die Noten entstehen aus der TAB", darstellung: true, ohneGriff: true, start: "nur",
          felder: [TAKT, { id: "ton", name: "Vorzeichen", liste: true, werte: TONART }, { id: "t", name: "TAB", eingabe: "tab", start: "" }, WDH],
          quelle: riffQuelle },
        { id: "griffbau", name: "Griffbild selber zeichnen", kann: "Punkte aufs Griffbrett setzen: Akkord, Skala, Lick; auch einen fertigen Akkord ändern", darstellung: true,
          felder: [{ id: "t", name: "Griffbilder", eingabe: "griff", start: "~1~4~" }, { id: "folge", name: "Noten", werte: [["zusammen", "Zusammenklang"], ["nach", "nacheinander"]], wenn: function (w) { return w.noten !== ""; } },
                   { id: "ton", name: "Vorzeichen", liste: true, werte: TONART, wenn: function (w) { return S.teileVon(w.noten).noten; } }],
          quelle: griffbauQuelle },
        { id: "rhythmusbau", name: "Rhythmus lesen", kann: "Zufällige Rhythmen aus den Figuren, die du wählst", darstellung: false, neu: true,
          felder: [{ id: "fig", name: "Figuren", viele: true, werte: L.REIHE.map(function (f) { return [f, { tage: "tage (punktiert)", triole: "Triole", synkope: "Synkope", pause: "Pause" }[f] || f]; }), start: ["ta", "tate", "pause"] },
                   { id: "schlaege", name: "Taktart", werte: [["4", "4/4"], ["3", "3/4"], ["2", "2/4"], ["5", "5/4"], ["6", "6/4"], ["7", "7/4"]] }, { id: "zeilen", name: "Zeilen", werte: paare(["1", "2", "3", "4", "5", "6"]), start: "2" },
                   { id: "text", name: "Silben", werte: [["ja", "zeigen"], ["nein", "weglassen"]] }],
          blatt: function (w) { return { lesen: "rhythmus", fig: w.fig.join(","), silben: w.text === "ja" ? 1 : 0 }; } },
        { id: "notizfeld", name: "Platz für Notizen", kann: "Leerer Abschnitt, um von Hand hineinzuschreiben", darstellung: false, ohneTitel: true, ohneGroesse: true,
          felder: [{ id: "hoehe", name: "Höhe", werte: [["2", "2 cm"], ["4", "4 cm"], ["6", "6 cm"], ["8", "8 cm"], ["12", "12 cm"], ["16", "16 cm"], ["24", "ganze Seite"]], start: "4" },
                   { id: "grund", name: "Hintergrund", werte: [["leer", "leer"], ["linien", "Linien"], ["karo", "kariert"], ["punkte", "Punkte"]] },
                   { id: "rahmen", name: "Rahmen", werte: JA }],
          quelle: function (w) { return "notizfeld: " + w.hoehe + " " + w.grund + (w.rahmen === "ja" ? " rahmen" : ""); } },
        { id: "text", name: "Text mit der Tastatur", kann: "Aufgabe, Erklärung, Liste oder Songtext mit Akkorden", darstellung: false,
          felder: [{ id: "text", name: "Text", eingabe: "text", start: "", hilfe: "Leere Zeile = Abstand. # am Zeilenanfang = Zwischentitel, - = Liste, **fett**" },
                   { id: "schrift", name: "Schrift", werte: [["normal", "Normal"], ["fest", "Songtext mit Akkorden"]] },
                   { id: "rahmen", name: "Rahmen", werte: JA }], ohneTitel: true,
          quelle: textQuelle },
        { id: "leer", name: "Leere Noten und TAB", kann: "Notenpapier zum Schreiben von Hand", darstellung: false, ohneTitel: true,
          felder: [{ id: "was", name: "Linien", werte: [["notentab", "Noten und TAB"], ["noten", "nur Noten"], ["tab", "nur TAB"]] },
                   { id: "zeilen", name: "Zeilen", werte: ["2", "1", "3", "4", "5", "6"].sort().map(function (n) { return [n, n]; }), start: "2" },
                   { id: "takte", name: "Takte pro Zeile", werte: [["1", "keine Striche"], ["2", "2"], ["3", "3"], ["4", "4"]] }, TAKT, { id: "zeigen", name: "Taktart hinschreiben", werte: JA }],
          quelle: function (w, m) {
              var abc = new Array(+w.takte + 1).join("x" + B.taktLaenge(w.takt) + " | ").replace(/ \| $/, " |"), z = "noten: s=gitarre" + (w.zeigen === "ja" ? "&m=" + w.takt : "") + "&breite=" + breite(m) + "&strecken=1&abc=" + enc(abc) +
                  (w.was === "noten" ? "" : "&saiten=6&tab=-" + (w.was === "tab" ? "&nurtab=1" : ""));
              return new Array(+w.zeilen + 1).join(z + "\n");
          } },
        { id: "griffleer", name: "Leere Griffbilder", kann: "Griffbilder zum Ausfüllen von Hand", darstellung: false, ohneTitel: true,
          felder: [{ id: "anzahl", name: "Anzahl", werte: ["1", "2", "3", "4", "6", "8", "12"].map(function (n) { return [n, n]; }), start: "4" },
                   { id: "buende", name: "Bünde", werte: [["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["10", "10"], ["12", "12"], ["hals", "ganzes Griffbrett (15)"], ["hals22", "ganzes Griffbrett (22)"]] }],
          quelle: function (w) { return new Array(+w.anzahl + 1).join("griff: " + (/^hals/.test(w.buende) ? "i=hals&buende=" + (w.buende === "hals" ? 15 : 22) : "i=gitarre&frei=1&buende=" + w.buende) + "&t=\n  oben: ____________\n"); } },
        { id: "linien", name: "Schreiblinien", kann: "Linien für Notizen oder Songtext", darstellung: false, ohneTitel: true,
          felder: [{ id: "zeilen", name: "Zeilen", werte: ["2", "4", "6", "8", "12"].map(function (n) { return [n, n]; }), start: "4" }],
          quelle: function (w) { return "linien: " + w.zeilen; } },
        { id: "seite", name: "Neue Seite", kann: "Was danach kommt, beginnt auf einer neuen Seite", darstellung: false, ohneTitel: true, felder: [], quelle: function () { return "seite"; } },
        { id: "teil", name: "Formteil", kann: "Kästchen links, die Module danach stehen rechts davon", darstellung: false, ohneTitel: true,
          felder: [{ id: "art", name: "Formteil", werte: TEILE.map(function (x) { return [x[0], x[1]]; }), start: "verse" },
                   { id: "kurz", name: "Abkürzung", eingabe: "zeile", start: "", hilfe: "Leer = automatisch. Zum Beispiel V2 für die zweite Strophe", wenn: function (w) { return w.art !== "ende"; } },
                   { id: "name", name: "Name", eingabe: "zeile", start: "", hilfe: "Leer = automatisch", wenn: function (w) { return w.art !== "ende"; } },
                   { id: "info", name: "Notiz rechts neben dem Kästchen", eingabe: "zeile", start: "", hilfe: "Zum Beispiel 8 Takte, leise. Bleibt auch im Formgerüst stehen", wenn: function (w) { return w.art !== "ende"; } },
                   { id: "auswendig", name: "Stand", werte: [["0", "am Üben"], ["1", "auswendig"]], wenn: function () { return false; } }],   // Knopf steht in baukasten.js direkt beim Teil
          quelle: function () { return ""; } },
        { id: "ausschnitt", name: "Ausschnitt aus PDF oder Bild", kann: "Zeilen aus Noten oder TAB einrahmen und übernehmen", darstellung: false, ohneTitel: true,
          felder: [{ id: "bild", name: "Bild", eingabe: "zeile", start: "", wenn: function () { return false; } },
                   { id: "mass", name: "Mass", eingabe: "zeile", start: "", wenn: function () { return false; } },
                   { id: "wo", name: "Stelle in den Noten", eingabe: "zeile", start: "", hilfe: "Zum Beispiel Takt 9 bis 12, Seite 2" },
                   { id: "link", name: "Link zu den Noten", eingabe: "zeile", start: "", hilfe: "Zum Kaufen oder Anschauen, beginnt mit https://. Fehlt das Bild auf einem Gerät, stehen Stelle und Link an seinem Platz." }],
          quelle: function (w) { return "bild: " + [/^[a-z0-9]{10}$/.test(w.bild) ? w.bild : "-", /^\d{1,4}x\d{1,4}$/.test(w.mass) ? w.mass : "", /^https?:\/\/\S+$/i.test(w.link.trim()) ? w.link.trim().replace(/\|/g, "%7C") : "", w.wo.replace(/\s+/g, " ").trim()].join(" | "); } },
        { id: "verweis", name: "Riff-Verweis", kann: "Nur der Name und wie oft: Riff 2, 16×", darstellung: false, ohneTitel: true,
          felder: [{ id: "auf", name: "Was wird gespielt?", eingabe: "zeile", start: "", namen: true, hilfe: "Mehreres mit Komma trennen, zum Beispiel: Riff 2 16x, Lauf" }],
          quelle: function (w) { return w.auf.trim() ? "riffe: " + w.auf.trim() : "text: Noch nichts gewählt."; } }
    ];


    // ---------- Vorlagen: Ausgangspunkte der Module oben ----------
    // [id, Modul, Niveau, Name, Startwerte, noten (freiwillig)]; die ids sind dieselben wie in stufen.js, damit ältere Links weiter gehen
    var alleAkk = "A7 | D7 | A7 | A7 | D7 | D7 | A7 | A7 | E7 | D7 | A7 | E7", je = { bilder: "beide", text: "ton" };
    var VORLAGEN = [
        ["akkorde", "eigeneakkorde", 1, "Offene Akkorde", { liste: "C A G E D Em Am Dm" }],
        ["mini", "eigeneakkorde", 1, "Mini-Akkorde", { liste: "C G G7 D D7 A Am A7 E Em E7 F", satz: "mini", text: "aus" }],
        ["ukegriffe", "eigeneakkorde", 1, "Ukulele-Akkorde auf der Gitarre", { liste: "C G G7 D D7 Dm A Am A7 E Em E7", satz: "uke", ukename: "ja", text: "aus" }],
        ["kadenz", "eigenekadenz", 1, "Kadenz 1–4–5", { liste: "1 4 5" }],
        ["sm_ab", "schlagbau", 1, "Schlagmuster, Abschläge", SM[1][1]],
        ["zupf", "zupfbau", 2, "Zupfmuster", Object.assign({ liste: "C Am G Em" }, ZM[0][1])],
        ["toene", "lage", 1, "Stammtöne g, h und e", Object.assign({ saiten: ["3", "2", "1"] }, je)],
        ["rhythmus", "rhythmusbau", 1, "Rhythmus: Viertel und Achtel", { fig: ["ta", "tate", "pause"] }],
        ["sept", "eigeneakkorde", 2, "Septakkorde", { liste: "C7 A7 G7 E7 D7 H7 Em7 Am7 Dm7 Hm7" }],
        ["klein", "eigeneakkorde", 3, "F und kleiner Barré", { liste: "F Hm Fism Cism Gism" }],
        ["power3", "power", 2, "Powerchords, 3 Finger", { liste: "F5 G5 A5 H5 C5 D5", finger: "3" }],
        ["folge", "eigenekadenz", 2, "Pop-Folgen", { liste: "1 5 6m 4" }],
        ["toene2", "lage", 2, "Stammtöne, alle Saiten", Object.assign({ umfang: "mehr" }, je)],
        ["leiter", "lage", 2, "Dur-Tonleiter, 1. Lage", { umfang: "grund" }, "tab"],
        ["blues", "form", 2, "Blues, 12 Takte", { liste: alleAkk, penta: "moll" }],
        ["sm_achtel", "schlagbau", 2, "Schlagmuster ab und auf", SM[5][1]],
        ["bluesleiter", "lage", 3, "Blues-Tonleiter", { ton: "A", skala: "blues", lage: "5", text: "zahl" }],
        ["zupf2", "zupfbau", 3, "Zupfmuster geschlossen", Object.assign({ liste: "C Am D7 G" }, ZM[2][1])],
        ["rhythmus2", "rhythmusbau", 2, "Rhythmus: Sechzehntel", { fig: ["ta", "tate", "tagatege", "tagate", "tatege"] }],
        ["vier", "eigenekadenz", 4, "Vierklänge in Dur", { liste: "1maj7 2m7 3m7 4maj7 57 6m7 7m7b5", form: "E" }],
        ["zwischen", "eigenekadenz", 4, "Parallelen, Zwischendominanten", { liste: "1 37 6m 4" }],
        ["improv", "eigenekadenz", 4, "Über Kadenzen improvisieren", { liste: "1 4 5", zeige: "arpeggio", form: "A" }],
        ["lage2", "lage", 4, "Noten in der II. Lage", Object.assign({ lage: "2", umfang: "mehr" }, je)],
        ["zupf3", "zupfbau", 4, "Folkpicking und Kombinationen", Object.assign({ liste: "C Am G Em" }, ZM[4][1])],
        ["sm_funk", "schlagbau", 3, "Funk-Schlagmuster", SM[14][1]], ["sm_reggae", "schlagbau", 3, "Reggae-Schlagmuster", SM[16][1]],
        ["sm_shuffle", "schlagbau", 3, "Shuffle-Schlagmuster", SM[17][1]], ["sm_country", "schlagbau", 3, "Country-Schlagmuster", SM[18][1]],
        ["rhythmus3", "rhythmusbau", 3, "Rhythmus: Triolen und Synkopen", { fig: ["ta", "tate", "triole", "tage", "synkope"] }]
    ];
    // Themen aus stufen.js: hier mit allen Tonarten
    var FELDER = {};
    ["barre", "caged", "mollbarre", "drei", "arp3", "oktave"].forEach(function (id) { FELDER[id] = { ton: { liste: true, werte: paare(GRUNDTON) } }; });
    FELDER.mixo = { ton: { liste: true, werte: GRUNDTON.map(function (t) { return [t, t + "7"]; }) } };
    ["penta3", "leiter3", "hals", "stuhl"].forEach(function (id) { FELDER[id] = { ton: { liste: true, werte: Object.keys(S.TONPAAR).map(function (k) { return [k, S.TONPAAR[k][0]]; }) } }; });
    FELDER.penta1 = { ton: { liste: true, werte: FELDER.penta3.ton.werte } };
    FELDER.penta = { ton: { liste: true, werte: Object.keys(S.PENTA_TON).map(function (k) { return [k, S.PENTA_TON[k][0]]; }) } };
    ["shell", "drop3", "dimaug", "option", "arp4", "modi", "mollarten", "chromatik"].forEach(function (id) { FELDER[id] = { ton: { liste: true, werte: paare(GRUNDTON) } }; });
    ["guide", "sekundaer", "diagonal"].forEach(function (id) { FELDER[id] = { ton: { liste: true, werte: ZWOELF } }; });
    var VERSTECKT = { schlag: 1, schlag2: 1, stil: 1, linien: 1 };   // feste Tabellen und Schreiblinien (jetzt notizfeld): nur noch für ältere Links

    // ---------- Akkorde ----------
    function griffListe(liste, w, o) {
        var fehlt = [], art = S.teileVon(w.noten), l = B.woerter(liste).map(function (n) {
            var g = B.griffFinden(n, o); if (!g) { fehlt.push(n); return null; }
            // Ukulele-Griff: Auf der Ukulele klingt er eine Quarte höher
            if (o && o.ukename && !g.eigen) g.name += " / Ukulele: " + B.transponieren(g.name, 5);
            return B.griffBild(g, art, w.text || "finger");
        }).filter(Boolean);
        return l.join("\n") + (fehlt.length ? "\ntext: Kein Griff gefunden für: " + fehlt.join(", ") + ". Eigener Griff: Name=x32010" : "");
    }
    function griffbilderDazu(w) {   // jeder vorkommende Akkord einmal
        var l = B.woerter(w.liste), satz = w.griffe === "mini" || w.griffe === "uke" ? w.griffe : ""; return (w.griffe === "ja" || satz) && l.length ? "\nspalten: 4\n" + griffListe(l.filter(function (x, i) { return l.indexOf(x) === i; }).join(" "), { noten: "", text: "finger" }, { satz: satz }) : "";
    }
    // Akkordfolge → Takte; ein leerer Takt übernimmt den Akkord davor
    function akkorde2(text) { var vor = []; return B.akkordTakte(text).map(function (l) { if (!l.length) return vor.slice(-1); vor = l; return l; }); }
    function folgeTakte(w) {   // so viele Takte, dass das Muster ganz aufgeht
        var a = akkorde2(w.liste), n = Math.ceil(Math.max(1, a.length) / w.takte) * w.takte, l = [];
        for (var i = 0; i < n; i++) l.push(a[i] || (a.length ? a[a.length - 1].slice(-1) : []));
        return l;
    }
    function blossName(x) { return x.split("=")[0]; }
    function spielbar(l) { return Math.max(l.length, 1); }

    // ---------- Schlagmuster ----------
    var ZEICHEN = "duoxyz";
    function schlagLesen(z) {
        var i = ZEICHEN.indexOf(z.toLowerCase()); if (i < 0) return null;
        return { richtung: ["d", "u", ""][i % 3], stumm: i > 2, betont: z !== z.toLowerCase() };
    }
    function vollesMuster(w) {   // ganze Unterteilung gefüllt: ab und auf im Wechsel, Dreiergruppen ab auf auf
        var n = B.platzZahl(w), u = B.unterVon(w), s = "";
        for (var i = 0; i < n; i++) s += u === "4" ? "d" : u === "8t" || u === "8" && /8$/.test(w.takt) ? (i % 3 ? "u" : "d") : i % 2 ? "u" : "d";
        return s;
    }
    function schlagQuelle(w, m) {
        var n = B.platzZahl(w), bars = folgeTakte(w), worte = B.woerter(w.worte), nr = 0, vor = "";
        var plaetze = bars.map(function (akk, t) {
            if (t % w.takte === 0) nr = 0;
            var teil = w.p.substr((t % w.takte) * n, n), l = [];
            for (var i = 0; i < n; i++) {
                var rh = schlagLesen(teil.charAt(i)); if (!rh) { l.push(teil.charAt(i) === "0" ? { pause: true } : null); continue; }
                var wort = worte[nr++] || "", unten = [];
                if (w.zaehlen === "zahl" || w.zaehlen === "beide") unten.push(B.zaehlen(w, i, "zahl"));
                if (w.zaehlen === "silben" || w.zaehlen === "beide") unten.push(B.zaehlen(w, i, "silben"));
                if (worte.length) unten.unshift(wort === "-" ? "" : wort);
                l.push({ toene: {}, text: "", rh: rh, unten: unten, oben: "" });
            }
            return l;
        });
        var takte = B.fuellen(plaetze, w);
        // Akkorde über die Noten: beim ersten Eintrag ab der Stelle, wo der Akkord gilt
        bars.forEach(function (akk, t) { akk.forEach(function (a, k) {
            var name = blossName(a); if (name === vor) return; vor = name;
            var ab = B.taktLaenge(w.takt) * k / akk.length, pos = 0;
            takte[t].some(function (e) { var hier = pos; pos += B.laenge(e); if (hier < ab - 0.01 || e.oben) return false; e.oben = name; return true; });
        }); });
        var zeilen = (worte.length ? 1 : 0) + { zahl: 1, silben: 1, beide: 2, aus: 0 }[w.zaehlen];
        return "titel: Schlagmuster\n" + B.notenZeilen(takte, { takt: w.takt, rhythmus: true, breite: breite(m), max: Math.floor(breite(m) / 34), je: 40, wdh: w.wdh === "ja", zeilen: zeilen }) + griffbilderDazu(w);
    }

    // ---------- Zupfmuster ----------
    var FINGER = { 1: "R", 2: "M", 3: "Z" };
    function zupfTakte(w) {
        var n = B.platzZahl(w), bars = folgeTakte(w), p = w.p.split("."), vor = "", letzter = "C";
        return B.fuellen(bars.map(function (akk, t) {
            var l = [], liste = akk.length ? akk : [letzter]; letzter = liste[liste.length - 1];
            for (var i = 0; i < n; i++) {
                var teil = p[(t % w.takte) * n + i] || "", a = liste[Math.floor(i * liste.length / n + 0.001)], g = B.griffFinden(a), e = { toene: {}, text: "", oben: "" };
                if (!teil || teil === "0" || !g) { l.push(teil === "0" ? { pause: true } : null); continue; }
                e.akk = B.schreibTonart(a);
                var bass = Math.max.apply(null, Object.keys(g.b).map(Number)), finger = "";
                teil.split("").forEach(function (z) {
                    var s = z === "b" ? bass : +z; if (!(s in g.b)) return;   // gedämpfte Saite: nicht zupfen
                    e.toene[s] = g.b[s]; var f = FINGER[s] && z !== "b" ? FINGER[s] : "D"; if (finger.indexOf(f) < 0) finger += f;
                });
                if (!finger) { l.push(null); continue; }
                e.text = w.fingersatz === "ja" ? "DZMR".split("").filter(function (f) { return finger.indexOf(f) >= 0; }).join("") : "";
                if (blossName(a) !== vor) { e.oben = vor = blossName(a); }
                l.push(e);
            }
            return l;
        }), w);
    }
    function zupfQuelle(w, m) {
        var art = S.teileVon(w.noten), fehlt = B.woerter(w.liste).filter(function (x) { return !B.griffFinden(x); });
        return "titel: Zupfmuster\n" + B.notenZeilen(zupfTakte(w), { takt: w.takt, ton: zupfTon(w), breite: breite(m), noten: art.noten, tab: art.tab, wdh: w.wdh === "ja" }) + (fehlt.length && w.griffe !== "ja" ? "\ntext: Kein Griff gefunden für: " + fehlt.join(", ") : "") + griffbilderDazu(w);
    }
    function zupfTon(w) { return w.ton === "auto" ? B.tonartVon(B.woerter(w.liste)[0]) : w.ton; }

    // ---------- Akkordfolge in Takten ----------
    function formListe(text) { var vor = []; return B.formTakte(text).map(function (l) { if (l.length) { vor = l; return l; } var x = vor.slice(-1); x.form = l.form; return x; }); }
    function formQuelle(w, m) {
        var bars = formListe(w.liste), nur = Object.assign({}, w, { liste: bars.map(function (l) { return l.join(" "); }).join(" | ") }), wieder = bars.some(function (l) { return l.form && (l.form.auf || l.form.zu); }), viertel = /4$/.test(w.takt), vor = "";
        if (!bars.length) return "titel: Akkordfolge\ntext: Noch keine Akkorde eingegeben.";
        var takte = bars.map(function (akk) {
            var g = viertel ? +w.takt.split("/")[0] : w.takt === "5/8" ? [6, 4] : w.takt === "7/8" ? [4, 4, 6] : w.takt.split("/")[0] / 3, l = [];
            var werte = Array.isArray(g) ? g : new Array(g + 1).join("x").split("").map(function () { return viertel ? 4 : 6; });
            werte.forEach(function (x) { l.push({ d: 4, punkt: x === 6, triole: false, toene: {}, text: "", rh: { richtung: "" }, oben: "" }); });
            akk.forEach(function (a, k) { var name = blossName(a), i = Math.floor(k * l.length / akk.length); if (name !== vor || !k) l[i].oben = name; vor = name; });
            l.form = akk.form; return l;
        });
        var erster = B.akkordLesen(blossName(bars[0][0] || "")), penta = "";
        if (w.penta !== "aus" && erster) {
            var pc = B.mod(erster.pc + (w.penta === "dur" ? 9 : 0)), ton = Object.keys(S.PENTA_TON).filter(function (k) { return S.PENTA_TON[k][1] === pc; })[0];
            penta = "\nspalten: 2\n" + S.quelle(new URLSearchParams({ thema: "penta", ton: ton, form: "em", sicht: w.penta, text: "zahl", noten: "" })).split("\n").filter(function (z) { return /^(griff|\s)/.test(z); }).join("\n")
                .replace(/oben: .*/, "oben: " + (w.penta === "dur" ? S.PENTA_TON[ton][0].split(" / ")[1] : ton) + "-Pentatonik");
        }
        return "titel: Akkordfolge\n" + B.notenZeilen(takte, { takt: w.takt, rhythmus: true, strich: true, breite: breite(m), max: m.halb ? 8 : 28, je: 60, wdh: w.wdh === "ja" && !wieder }) + griffbilderDazu(nur) + penta;
    }

    // ---------- Töne einer Lage ----------
    function lageToene(w, bis) {   // bis: höchster Bund beim ganzen Griffbrett
          // [{ s, b, midi, i (Stufe der Dur-Tonart), name, zahl, farbe }], tief nach hoch
        var sk = SKALEN[w.skala], pc = K.hoehe(K.tonart(w.ton)), dur = B.mod(pc - sk[0]), key = B.KEY[dur], k = K.tonart(key), DUR = [0, 2, 4, 5, 7, 9, 11];
        var ri = DUR.indexOf(sk[0]), p = +w.lage, l = [], mehr = w.umfang === "mehr";
        var dazu = function (s, b) {
            var midi = MIDI[s] + b, i = DUR.indexOf(B.mod(midi - dur));
            if (sk[3] && B.mod(midi - pc) === sk[3]) {   // Blue Note = b5: schwarz, mit dem Buchstaben des 5. Tons geschrieben (in Am: Es, nicht Dis)
                var bt = K.stufenton(k, (ri + 4) % 7, -1); l.push({ s: s, b: b, midi: midi, name: K.name(bt), zahl: "b5", farbe: "schwarz", buchstabe: bt.b }); return;
            }
            if (i < 0 || sk[2] && (i === 3 || i === 6)) return;
            var st = (i - ri + 7) % 7, d = B.mod(midi - pc) - DUR[st];
            l.push({ s: s, b: b, midi: midi, name: K.name(K.stufenton(k, i, 0)), zahl: (d < 0 ? "b" : d > 0 ? "#" : "") + (st + 1), farbe: st === 0 ? "akk!" : i === 3 ? "gleit" : i === 6 ? "leit" : "penta" });
        };
        for (var s = 6; s >= 1; s--) {
            if (w.lage === "alle") { for (var b = 0; b <= bis; b++) dazu(s, b); }
            else if (p === 1) { for (b = 0; b <= 4; b++) if (s === 1 || MIDI[s] + b < MIDI[s - 1]) dazu(s, b); if (mehr && s === 1) dazu(1, 5); }
            else {
                if (mehr && s === 6) for (b = 0; b < p; b++) dazu(6, b);
                for (b = p; b <= p + 3; b++) dazu(s, b);
                if (s > 1 && s !== 3) dazu(s, p + 4);   // Ton zwischen den Saiten: der kleine Finger streckt sich
            }
        }
        if (w.umfang === "grund" && w.lage !== "alle") {
            var g = l.map(function (x, i) { return x.zahl === "1" ? i : -1; }).filter(function (i) { return i >= 0; }); if (g.length > 1) l = l.slice(g[0], g[g.length - 1] + 1);
        }
        return { toene: l, key: key, name: K.name(K.stufenton(k, ri, 0)) };
    }
    function lageQuelle(w, m) {
        var ganz = w.lage === "alle", bis = m.bu === "22" ? 22 : 15, wo = ganz ? "ganzes Griffbrett" : ROEMISCH[w.lage - 1] + ". Lage";
        var x = lageToene(w, bis), art = S.teileVon(w.noten), namen = { 6: "E", 5: "A", 4: "d", 3: "g", 2: "h", 1: "e" };
        var l = x.toene.filter(function (t) { return w.saiten.indexOf(String(t.s)) >= 0; });
        var bild = function (l, oben, breit) {
            var r = B.bereich(x.toene.map(function (t) { return t.b; })), wort = function (t) { return w.text === "aus" ? "" : w.text === "zahl" ? t.zahl : t.name; };
            if (+w.lage > 1 && w.umfang !== "mehr") r = { ab: +w.lage, buende: 5 };
            var griff = "griff: " + (ganz ? "i=hals&buende=" + bis : "i=gitarre&ab=" + r.ab + "&buende=" + r.buende) + (l.some(function (t) { return t.farbe === "schwarz"; }) ? "&sw=1" : "") + "&t=" + l.map(function (t) { return t.s + "-" + t.b + "-" + t.farbe + (wort(t) ? "-" + enc(wort(t)) : ""); }).join(",");
            var noten = (art.noten || art.tab) && breit ? B.notenZeilen([l.map(function (t) { var e = { d: 4, toene: {}, text: wort(t), buchstabe: t.buchstabe }; e.toene[t.s] = t.b; return e; })], { ton: x.key, breite: breit, noten: art.noten, tab: art.tab, je: ganz ? 80 : 32 }) : "";
            return (art.griff || !noten ? griff + (noten ? "\n  " + noten : "") : noten) + "\n  oben: " + oben;
        };
        var z = [], breit = Math.min(620, breite(m));
        var jeSaite = w.bilder !== "alle" || ganz && (art.noten || art.tab);   // ganzes Griffbrett: Noten nur je Saite, sonst wären es über 40 in einer Zeile
        if (jeSaite) w.saiten.forEach(function (s) { var t = l.filter(function (y) { return y.s === +s; }); if (t.length) z.push(bild(t, namen[s] + "-Saite", ganz ? 680 : 200)); });
        if (w.bilder !== "je" && l.length) z.push("spalten: 1", bild(l, z.length ? "alle zusammen" : wo, ganz ? 0 : breit));
        var stamm = w.ton === "C" && w.skala === "dur" && w.text !== "zahl";
        return "titel: " + (stamm ? "Stammtöne" : x.name + " " + SKALEN[w.skala][1]) + ", " + wo + "\n" + (z.length ? z.join("\n") : "text: In dieser Auswahl liegen keine Töne.");
    }

    // ---------- Intervalle ----------
    // Der Grundton liegt im 1. bis 12. Bund (nie auf der leeren Saite), damit die Form auf jeden Ton verschoben werden kann
    function intervallOrte(s, b, h) {   // Orte des oberen Tons, der handlichste zuerst: [{ s, b }]
        var l = []; for (var t = s; t >= 1; t--) { var f = MIDI[s] + b + h - MIDI[t]; if (f >= 0 && Math.abs(f - b) <= 3) l.push({ s: t, b: f }); }
        return l.sort(function (x, y) { return Math.abs(x.b - b) - Math.abs(y.b - b) || y.s - x.s; });
    }
    function intervallQuelle(w) {
        var k = K.tonart(w.ton), pc = K.hoehe(k), art = S.teileVon(w.noten), titel = "titel: Intervalle ab " + K.name(k) + "\n";
        var stufe = function (h) { var v = INTERVALLE[h]; return K.stufenton(k, v[2], v[3]); }, wort = function (t, zahl) { return w.text === "aus" ? "" : w.text === "ton" ? K.name(t) : zahl; };
        var punkt = function (s, b, farbe, t) { return s + "-" + b + "-" + farbe + (t ? "-" + enc(t) : ""); };
        if (w.saite === "hals") {
            var t = [];
            for (var s = 6; s >= 1; s--) for (var b = 0; b <= 15; b++) {
                var h = B.mod(MIDI[s] + b - pc);
                if (!h) t.push(punkt(s, b, "akk!", wort(k, "1"))); else if (w.inter.indexOf(String(h)) >= 0) t.push(punkt(s, b, "penta", wort(stufe(h), INTERVALLE[h][1])));
            }
            return titel + "spalten: 1\ngriff: i=hals&buende=15&t=" + t.join(",") + "\n  oben: " + w.inter.map(function (h) { return INTERVALLE[h][0]; }).join(", ");
        }
        var saite = +w.saite, bund = B.mod(pc - MIDI[saite]) || 12, alle = w.wo === "alle", liste = w.inter.slice().sort(function (x, y) { return w.reihe === "gemischt" ? x * 5 % 13 - y * 5 % 13 : x - y; });
        return titel + "spalten: 4\n" + liste.map(function (h) {
            var v = INTERVALLE[h], orte = intervallOrte(saite, bund, +h), o = stufe(h), um = alle ? 3 : 2, ab = Math.max(1, bund - um), breit = Math.max(2 * um + 1, orte[0].b - ab + 1);   // Oktave ab der g-Saite: drei Bünde höher
            var griff = "griff: i=gitarre&ab=" + ab + "&buende=" + breit + "&t=" + [punkt(saite, bund, "akk!", wort(k, "1"))].concat((alle ? orte : orte.slice(0, 1)).map(function (p) { return punkt(p.s, p.b, "penta", wort(o, v[1])); })).join(",");
            var noten = "";
            if (art.noten || art.tab) {
                var unten = { d: 2, toene: {}, text: wort(k, "1"), buchstaben: {} }, oben = { d: 2, toene: {}, text: wort(o, v[1]), buchstaben: {} }, p = orte.filter(function (x) { return w.klang !== "zusammen" || x.s !== saite; })[0] || orte[0];
                unten.toene[saite] = bund; unten.buchstaben[saite] = k.b; oben.toene[p.s] = p.b; oben.buchstaben[p.s] = o.b;
                if (w.klang === "zusammen" && p.s !== saite) { unten.toene[p.s] = p.b; unten.buchstaben[p.s] = o.b; unten.d = 1; unten.text = oben.text; }
                noten = B.notenZeilen([unten.d === 1 ? [unten] : [unten, oben]], { ton: "C", breite: 170, noten: art.noten, tab: art.tab, je: 40 });
            }
            return (art.griff || !noten ? griff + (noten ? "\n  " + noten : "") : noten) + "\n  oben: " + (w.namen === "nein" ? "________________" : v[0]);
        }).join("\n");
    }

    // ---------- Griffbild selber zeichnen ----------
    function griffeLesen(t) {   // "Name~ab~buende~6-0-x,5-3-akk!-3;…"; ein Barré-Balken heisst 6:1-1-akk-1 (von Saite 6 bis Saite 1)
        var l = (t || "").split(";").map(function (x) {
            var p = x.split("~"); if (p.length < 4) return null;
            return { name: p[0], ab: Math.max(1, Math.min(20, +p[1] || 1)), buende: Math.max(3, Math.min(22, +p[2] || 4)), punkte: p[3].split(",").filter(function (y) { return /^[1-6](:[1-6])?-\d{1,2}-[a-z]+!?(-|$)/.test(y); }).map(function (y) { var q = y.split("-"), v = q[0].split(":"), x = v[1] ? { s: Math.max(v[0], v[1]), bis: Math.min(v[0], v[1]) } : { s: +v[0] }; return { s: x.s, bis: x.bis, b: +q[1], farbe: q[2], text: q.slice(3).join("-") }; }) };
        }).filter(Boolean);
        return l.length ? l : [{ name: "", ab: 1, buende: 4, punkte: [] }];
    }
    function saitenText(p) { return p.s + (p.bis ? ":" + p.bis : "") + "-" + p.b + "-" + p.farbe; }
    function griffeText(l) {
        var sauber = function (t) { return String(t).replace(/[~;,]/g, " "); };
        return l.map(function (g) { return [sauber(g.name), g.ab, g.buende, g.punkte.map(function (p) { return saitenText(p) + (p.text ? "-" + sauber(p.text) : ""); }).join(",")].join("~"); }).join(";");
    }
    function klingt(punkte) {   // Töne für die Noten: Ein Balken klingt auf den Saiten, auf denen sonst nichts gesetzt ist
        var l = punkte.filter(function (p) { return !p.bis; }), dazu = [];
        punkte.forEach(function (p) {
            if (p.bis) for (var s = p.bis; s <= p.s; s++) if (!l.concat(dazu).some(function (x) { return x.s === s; })) dazu.push({ s: s, b: p.b, farbe: p.farbe, text: "" });
        });
        return l.concat(dazu).filter(function (p) { return p.farbe !== "x"; });
    }
    function griffbauQuelle(w) {
        var art = S.teileVon(w.noten);
        return "titel: Griffbilder\n" + griffeLesen(w.t).map(function (g) {
            var spielt = klingt(g.punkte).sort(function (a, b) { return MIDI[a.s] + a.b - MIDI[b.s] - b.b || b.s - a.s; }), noten = "";
            var griff = "griff: " + (g.ab === 1 && g.buende >= 15 ? "i=hals" : "i=gitarre&ab=" + g.ab) + "&buende=" + g.buende + "&eigen=1&t=" + g.punkte.map(function (p) { return saitenText(p) + (p.text ? "-" + enc(p.text) : ""); }).join(",");
            if ((art.noten || art.tab) && spielt.length) {
                var eintrag = function (l, d) { var e = { d: d, toene: {}, text: "" }; l.forEach(function (p) { e.toene[p.s] = p.b; }); return e; };
                var zusammen = w.folge === "zusammen";
                noten = B.notenZeilen([zusammen ? [eintrag(spielt, 1)] : spielt.map(function (p) { return eintrag([p], 4); })], { ton: w.ton, breite: zusammen ? 130 : 440, noten: art.noten, tab: art.tab, je: 32 });
            }
            return (art.griff || !noten ? griff + (noten ? "\n  " + noten : "") : noten) + (g.name ? "\n  oben: " + g.name : "");
        }).join("\n");
    }
    function akkordPunkte(eintrag) {   // fertiger Akkord als Ausgangspunkt zum Zeichnen
        var g = B.griffFinden(eintrag); return g ? bilderAls(B.griffBild(g, { griff: true }, "finger"))[0] : null;
    }
    function bilderAls(quelle) {   // Griffbilder aus der Schreibweise von blatt.js
        var l = [];
        quelle.split(/\n(?=\S)/).forEach(function (b) {
            var m = /^griff: (.*)/.exec(b); if (!m) return;
            var q = new URLSearchParams(m[1].replace(/\+/g, "%2B")), oben = /\n\s+oben: (.*)/.exec(b), p = griffeLesen("~1~4~" + (q.get("t") || "").split(",").join(","))[0].punkte;
            var r = B.bereich(p.map(function (x) { return x.b; }));
            l.push({ name: oben ? oben[1].split(" / ")[0] : "", ab: +q.get("ab") || (/^hals/.test(q.get("i")) ? 1 : r.ab), buende: +q.get("buende") || (/^hals/.test(q.get("i")) ? 15 : r.buende), punkte: p });
        });
        return l;
    }
    function alsGriffbild(m) {   // Griffbilder eines Moduls zum freien Bearbeiten
        if (m.t.datei) return null;
        var l = bilderAls(quelleVon(m)); if (!l.length) return null;
        var neu = lesen("thema=griffbau"); neu.w.t = griffeText(l); neu.gr = m.gr; neu.pz = m.pz; neu.halb = m.halb; neu.h = m.h; neu.w.noten = S.teileVon(m.w.noten).griff ? m.w.noten || "" : "";
        if (l.some(function (g) { var s = {}; return g.punkte.some(function (p) { if (p.farbe === "x") return false; var da = s[p.s]; s[p.s] = 1; return da; }); })) neu.w.folge = "nach";
        return neu;
    }
    function alsTab(m) {   // Zupfmuster als freie TAB
        var neu = lesen("thema=riff"); neu.w.t = riffText([].concat.apply([], zupfTakte(m.w))); neu.w.takt = m.w.takt; neu.w.ton = zupfTon(m.w); neu.w.noten = m.w.noten; neu.w.wdh = m.w.wdh; neu.gr = m.gr; neu.halb = m.halb; neu.h = m.h;
        return neu;
    }

    // ---------- Eigene TAB ----------
    function riffLesen(t) {   // "8_6-0,4_z" → [{ d: 8, punkt, triole, bogen, toene: { 6: 0 }, text }]
        return (t || "").split(",").map(function (x) {
            var p = x.split("_"), m = /^(16|8|4|2|1)(\.?)(t?)(~?)$/.exec(p[0]); if (!m || p.length < 2) return null;
            var toene = {}; p[1].split(/[+ ]/).forEach(function (y) { var g = /^([1-6])-(\d{1,2})$/.exec(y); if (g && +g[2] <= 24) toene[g[1]] = +g[2]; });
            return { d: +m[1], punkt: !!m[2] && !m[3], triole: !!m[3], bogen: !!m[4], toene: toene, text: p[2] || "" };
        }).filter(Boolean);
    }
    function riffText(l) {
        return l.map(function (e) {
            var s = Object.keys(e.toene).sort().reverse();
            return e.d + (e.triole ? "t" : e.punkt ? "." : "") + (e.bogen ? "~" : "") + "_" + (s.length ? s.map(function (x) { return x + "-" + e.toene[x]; }).join("+") : "z") + (e.text ? "_" + e.text.replace(/[,_]/g, " ") : "");
        }).join(",");
    }
    // Einträge auf Takte verteilen; ein Ton über den Taktstrich hinaus bleibt in seinem Takt (der Takt ist dann zu voll)
    function riffTakte(l, takt) {
        var voll = B.taktLaenge(takt), takte = [], offen = null;
        l.forEach(function (e, i) {
            if (!offen) { offen = { von: i, l: [], summe: 0 }; takte.push(offen); }
            offen.l.push(e); offen.summe += B.laenge(e);
            if (offen.summe > voll - 0.01) { offen.falsch = offen.summe > voll + 0.01; offen = null; }
        });
        if (offen) offen.kurz = true;
        return takte;
    }
    function riffQuelle(w, m) {
        var l = riffLesen(w.t), art = S.teileVon(w.noten); if (!l.length) return "titel: Riff\ntext: Noch keine Töne eingegeben.";
        l.forEach(function (e, i) {   // gehaltener Ton: in der TAB steht die Zahl nur einmal
            var v = l[i - 1]; if (v && v.bogen && Object.keys(e.toene).length && klang(v) === klang(e)) e.weiter = true;
        });
        l.forEach(function (e) {   // «Fl» = natürliches Flageolett (auch «Fl G»: G steht darunter); «b5» unter dem Ton = Blue Note, darum mit b geschrieben
            var m = /^Fl(?: (.+))?$/.exec(e.text.trim());
            if (m && Object.keys(e.toene).some(function (s) { return B.FLAGEOLETT[e.toene[s]]; })) { e.flageolett = true; if (art.tab) e.text = m[1] || ""; }
            if (/^b[2-7]$/.test(e.text.trim())) e.akk = "Db";
        });
        if (art.tab) l.forEach(function (e, i) { spielzeichen(e, l[i - 1]); });
        return "titel: Riff\n" + B.notenZeilen(riffTakte(l, w.takt).map(function (t) { return t.l; }), { takt: w.takt, ton: w.ton, breite: breite(m), noten: art.noten, tab: art.tab, wdh: w.wdh === "ja" });
    }
    // Text unter dem Ton, der ein Spielzeichen meint (H, P, S, B ½, R, V, PM), wird in der TAB gezeichnet (noten.js, zeichen=).
    // H und P nur auf der gleichen Saite hinauf oder hinunter, R nur beim gehaltenen Ton nach einem Bending: Sonst ist es ein Finger oder ein Tonname.
    function spielzeichen(e, v) {
        var t = e.text.trim(), m, s = Object.keys(e.toene).filter(function (x) { return v && x in v.toene; })[0], weg = s ? e.toene[s] - v.toene[s] : 0;
        if (!Object.keys(e.toene).length) return;
        if (t === "H" && weg > 0 || t === "P" && weg < 0 || t === "S" && weg || t === "PM" || /^B( (¼|½|1|1½))?( V)?$/.test(t) || t === "R" && e.weiter && /^B/.test(v.zeichen || "")) { e.zeichen = t; e.text = ""; }
        else if ((m = /^V(?: (.+))?$/.exec(t))) { e.zeichen = "V"; e.text = m[1] || ""; }   // «V Achtel»: Wellenlinie, Wort darunter
    }
    function klang(e) { return Object.keys(e.toene).map(function (s) { return MIDI[s] + e.toene[s]; }).sort().join(); }

    // ---------- Module: suchen, lesen, schreiben ----------
    var MODULE = GRUND.map(function (t) { return Object.assign({ frei: true, eigen: true, basis: t.id }, t); });
    VORLAGEN.forEach(function (v) {
        var t = MODULE.filter(function (x) { return x.id === v[1]; })[0];
        MODULE.push(Object.assign({}, t, { id: v[0], stufe: v[2], name: v[3], eigen: false, start: v[5] !== undefined ? v[5] : t.start,
            felder: t.felder.map(function (f) { return f.id in v[4] ? Object.assign({}, f, { start: v[4][f.id] }) : f; }) }));
    });
    S.THEMEN.forEach(function (t) {
        if (MODULE.some(function (x) { return x.id === t.id; })) return;
        var f = FELDER[t.id] || {};
        MODULE.push(Object.assign({}, t, { basis: t.id, versteckt: !!VERSTECKT[t.id], felder: t.felder.map(function (x) { return f[x.id] ? Object.assign({ start: x.werte[0][0] }, x, f[x.id]) : x; }) }));
    });
    MODULE.forEach(function (t) {
        var s = SCHLAGWORT[t.id] || (t.id === "rhythmusbau" ? SCHLAGWORT.rhythmus.slice(0, 5) : ["", "", "", "", ""]), liste = function (x) { return x ? x.split(",") : []; };
        t.tags = { inhalt: liste(s[0]), tun: liste(s[1]), technik: liste(s[2]), stil: liste(s[3]), niveau: t.stufe ? [String(t.stufe)] : [] };
        t.titel = t.basis === t.id ? s[5] || t.name : t.name;
        t.akkordfeld = t.felder.some(function (f) { return f.eingabe === "akkorde"; }); t.tonfeld = t.felder.some(function (f) { return f.id === "ton" && f.werte.length > 9; });
        var felder = t.felder.map(function (f) { return (f.werte || []).map(function (x) { return x[1]; }).join(" ") + (f.ausgang && t.eigen ? f.ausgang.map(function (x) { return x[0]; }).join(" ") : ""); }).join(" ");
        t.suche = woerter([t.titel, t.name, t.kann, s[0], s[1], s[2], s[3], s[4], felder].join(" "));
    });
    var RANG = { true: 0, false: 1 };
    MODULE.sort(function (a, b) { return RANG[!!a.eigen] - RANG[!!b.eigen] || (a.stufe || 0) - (b.stufe || 0); });
    function woerter(t) { return t.toLowerCase().split(/[^a-z0-9äöüé#°]+/).filter(Boolean); }
    function modul(id) { return MODULE.filter(function (t) { return t.id === id; })[0] || null; }
    // Text aus der Tastatur → Bausteine von blatt.js. Schrift «fest»: alle Zeichen gleich breit, Leerschläge bleiben,
    // damit Akkorde über der richtigen Silbe stehen; jede Strophe bleibt beim Seitenumbruch zusammen (höchstens 30 Zeilen).
    function textQuelle(w) {
        var z = w.text.replace(/\r/g, "").replace(/\t/g, "    ").split("\n"), l = [], strophe = [];
        while (z.length && !z[0].trim()) z.shift(); while (z.length && !z[z.length - 1].trim()) z.pop();
        var ablegen = function () { for (var i = 0; i < strophe.length; i += 30) l.push("songtext: " + enc(strophe.slice(i, i + 30).join("\n"))); strophe = []; };
        z.forEach(function (x, i) {
            var t = x.trim(), m;
            if (!t) { ablegen(); if (z[i - 1].trim()) l.push("leerzeile"); return; }
            if ((m = /^#+\s+(.+)$/.exec(t))) { ablegen(); l.push("zwischentitel: " + m[1]); }
            else if (w.schrift === "fest") strophe.push(x.replace(/\s+$/, ""));
            else if ((m = /^[-–•*]\s+(.+)$/.exec(t))) l.push("punkt: " + m[1]);
            else l.push("text: " + t);
        });
        ablegen(); return l.join("\n");
    }

    // Alle Wörter müssen vorkommen (Wortanfang genügt); Treffer im Namen zuerst.
    // Akkord- und Tonnamen (C, Fism, D7) passen zu jedem Modul, in dem man Akkorde oder die Tonart wählen kann.
    function istAkkord(x) { return /^[A-H]/.test(x) && !!B.akkordLesen(x); }
    function finden(text, filter) {
        var alle = (text || "").trim().split(/[\s,]+/).filter(Boolean), akk = alle.filter(istAkkord), w = woerter(alle.filter(function (x) { return !istAkkord(x); }).join(" "));
        return MODULE.filter(function (t) {
            return !t.versteckt && KATEGORIEN.every(function (k) { var f = (filter || {})[k.id] || []; return !f.length || f.some(function (x) { return t.tags[k.id].indexOf(x) >= 0; }); }) &&
                (!akk.length || t.akkordfeld || t.tonfeld) && w.every(function (x) { return t.suche.some(function (y) { return y.indexOf(x) === 0; }); });
        }).map(function (t, i) {
            var n = woerter(t.titel), p = w.filter(function (x) { return x.length > 1 && n.some(function (y) { return y.indexOf(x) === 0; }); }).length;
            return { t: t, p: p, i: i };
        }).sort(function (a, b) { return b.p - a.p || a.i - b.i; }).map(function (x) { return x.t; });
    }
    // Suche «Penta Am» stellt das Modul gleich auf Am ein, «Zupf C G» auf diese Akkorde
    function vorwahl(t, text) {
        var m = lesen("thema=" + t.id), wahl = {}, akk = [];
        (text || "").trim().split(/[\s,]+/).filter(Boolean).forEach(function (x) {
            if (t.akkordfeld && istAkkord(x)) { akk.push(x); return; }
            t.felder.some(function (f) {
                if (!f.werte || f.id === "text" || f.id === "zeilen" || f.werte === JA) return false;
                var treffer = f.werte.filter(function (y) { return y[1] === x || y[0] === x || y[1].split(/ \/ | \(/).indexOf(x) >= 0 || (x.length > 1 && y[1].toLowerCase() === x.toLowerCase()); })[0];
                if (!treffer && f.id === "ton" && istAkkord(x)) { var pc = B.akkordLesen(x).pc; if (t.basis === "eigenekadenz" && /m$/.test(x)) pc = B.mod(pc + 3);   // Am: Töne von C-Dur
                     treffer = f.werte.filter(function (y) { var a = B.akkordLesen(y[0]); return a && a.pc === pc; })[0]; }
                if (!treffer) return false;
                if (f.viele) (wahl[f.id] = wahl[f.id] || []).push(treffer[0]); else m.w[f.id] = treffer[0];
                if (f.id === "ton" && / \/ /.test(treffer[1]) && t.felder.some(function (g) { return g.id === "sicht"; })) m.w.sicht = /m$/.test(x) ? "moll" : "dur";
                return true;
            });
            if (t.basis === "lage" && /^[A-H](is|es|s)?m$/.test(x)) m.w.skala = /^p/.test(m.w.skala) ? "pmoll" : "moll";
        });
        if (akk.length) m.w.liste = akk.join(" ");
        t.felder.forEach(function (f) { if (wahl[f.id]) m.w[f.id] = f.werte.map(function (y) { return y[0]; }).filter(function (y) { return wahl[f.id].indexOf(y) >= 0; }); });
        return m;
    }

    // Angaben aus Links der ersten Fassung (feste Auswahl statt freier Eingabe)
    var ALT_POWER = { "E-0": "E5=02xxxx", "E-1": "F5=13xxxx", "E-3": "G5=35xxxx", "E-5": "A5=57xxxx", "A-0": "A5=x02xxx", "A-2": "H5=x24xxx", "A-3": "C5=x35xxx", "A-5": "D5=x57xxx", "D-2": "E5=xx245x", "D-3": "F5=xx356x", "D-5": "G5=xx578x" };
    var ALT_ZUPF = { dzmr: 0, dzmrmz: 1, d3d3: 2, d33: 3, folk: 4, folk2: 5, kombi: 6 };
    function altesLesen(q, t) {
        if (q.has("folge") && t.basis === "eigenekadenz") q.set("liste", q.get("folge").replace(/,/g, " "));
        if (t.id === "blues" && q.has("ton") && !q.has("liste")) { var alle = VORLAGEN.filter(function (v) { return v[0] === "blues"; })[0][4].liste; q.set("liste", B.transponieren(alle, { A: 0, E: 7, G: 10 }[q.get("ton")] || 0)); }
        if (t.id === "leiter" && q.has("wahl")) q.set("ton", q.get("wahl").split(",")[0]);
        if (t.basis === "lage" && t.id !== "leiter" && q.has("wahl")) {
            var s = q.get("wahl").split(","), einzeln = s.filter(function (x) { return x !== "alle"; });
            if (einzeln.length) q.set("saiten", einzeln.join(",")); q.set("bilder", einzeln.length === s.length ? "je" : einzeln.length ? "beide" : "alle");
        }
        if (q.has("wahl") && !q.has("liste") && t.akkordfeld) q.set("liste", q.get("wahl").split(",").map(function (x) { return t.basis === "power" ? (t.id === "power3" && /^[EA]-/.test(x) ? x.charAt(0) === "E" ? ALT_POWER[x].replace(/(\d)(\d)xxxx/, "$1$2$2xxx") : ALT_POWER[x].replace(/x(\d)(\d)xxx/, "x$1$2$2xx") : ALT_POWER[x]) || "" : x; }).join(" "));
        if (t.basis === "zupfbau" && q.has("muster") && ALT_ZUPF[q.get("muster")] !== undefined) { var z = ZM[ALT_ZUPF[q.get("muster")]][1]; Object.keys(z).forEach(function (k) { q.set(k, z[k]); }); }
    }
    // Links vor den einzelnen Pausen: halten=nein machte aus jedem leeren Schlag eine Pause, nach gedämpften Schlägen war immer Pause
    function altePausen(w, halten, schlag) {
        if (!schlag) { if (halten === "nein") w.p = w.p.split(".").map(function (x) { return x || "0"; }).join("."); return; }
        if (halten === "nein") { w.p = w.p.replace(/-/g, "0"); return; }
        var l = w.p.split(""), stumm = /[xyz]-*$/i.test(w.p);
        w.p = l.map(function (z) { if (z === "-") return stumm ? "0" : z; stumm = /[xyz]/i.test(z); return z; }).join("");
    }
    // Modul aus der Adresse: { t: Modul, w: gewählte Werte, gr, halb, h }
    function handId(q) { return /^[a-z0-9]{10}$/.test(q.get("hand") || "") ? q.get("hand") : ""; }
    function lesen(text) {
        var q = new URLSearchParams(text), t = modul(q.get("thema")); if (!t) return null;
        if (t.frei) altesLesen(q, t);
        var w = { thema: t.id, stufe: t.stufe };
        t.felder.forEach(function (f) {
            if (f.ausgang) return;
            if (f.eingabe) { w[f.id] = q.has(f.id) ? q.get(f.id) : f.start; return; }
            var erlaubt = f.werte.map(function (x) { return x[0]; });
            if (f.viele) { var l = (q.get(f.id) || "").split(",").filter(function (x) { return erlaubt.indexOf(x) >= 0; }); w[f.id] = l.length ? l : (f.start || erlaubt).slice(); }
            else w[f.id] = erlaubt.indexOf(q.get(f.id)) >= 0 ? q.get(f.id) : f.start !== undefined ? f.start : erlaubt[0];
        });
        if (t.neu) w.z = Math.max(1, Math.min(99999, parseInt(q.get("z"), 10) || 1));
        if (t.darstellung) {
            w.noten = q.has("noten") ? q.get("noten") : t.start || ""; var x = S.teileVon(w.noten);
            if (S.artVon(x.griff, x.noten, x.tab) !== w.noten || t.ohneGriff && x.griff) w.noten = t.ohneGriff ? S.artVon(false, x.noten, x.tab || !x.noten) : t.start || "";
        }
        if ("p" in w) { passend(w, t); if (q.has("halten")) altePausen(w, q.get("halten"), t.basis === "schlagbau"); }
        return { t: t, w: w, gr: FAKTOR[q.get("gr")] > 0 ? q.get("gr") : "m", bu: BUENDE.indexOf(q.get("bu")) > 0 ? q.get("bu") : "", pz: /^[1-8]$/.test(q.get("pz")) ? q.get("pz") : "", halb: q.get("halb") === "1", h: q.get("h") || "", hand: handId(q) };
    }
    // Muster auf die Anzahl Kästchen bringen: Fehlendes ergänzen, Überzähliges weglassen
    function passend(w, t) {
        w.unter = B.unterVon(w); var n = B.platzZahl(w) * w.takte;
        if (t.basis === "schlagbau") {
            var s = w.p.replace(/[^duoxyz0-]/gi, ""), v = vollesMuster(w), je = v.length;
            for (var i = s.length; i < n; i++) s += s.length >= je ? s.charAt(i - je) : v.charAt(i % je);
            w.p = s.slice(0, n);
        } else {
            var l = w.p.split("."), z = B.platzZahl(w); if (!w.p) l = [];
            for (var k = l.length; k < n; k++) l.push(k >= z ? l[k - z] : l.length || w.p ? "" : "");
            w.p = l.slice(0, n).map(function (x) { return x === "0" ? x : x.replace(/[^1-6b]/g, ""); }).join(".");
        }
    }
    // Nach einer Änderung von Takt, Unterteilung oder Länge das Muster anpassen; alt = Werte vorher
    function geaendert(m, feld, alt) {
        var w = m.w; if (!("p" in w) || ["takt", "unter", "takte"].indexOf(feld) < 0) return;
        w.unter = B.unterVon(w);
        var schlag = m.t.basis === "schlagbau", a = Object.assign({}, w, alt), nAlt = B.platzZahl(a), n = B.platzZahl(w), l = schlag ? w.p.split("") : w.p.split("."), aus = [];
        if (schlag && B.unterVon(a) !== w.unter) { w.p = vollesMuster(w); passend(w, m.t); return; }   // neue Unterteilung: Takt gefüllt, dann wählen
        for (var t = 0; t < w.takte; t++) for (var i = 0; i < n; i++) {
            var von = l.slice((t % a.takte) * nAlt, (t % a.takte + 1) * nAlt), j = i / n * B.taktLaenge(w.takt) / (B.taktLaenge(a.takt) / nAlt), k = Math.round(j);
            aus.push(Math.abs(j - k) < 0.01 && k < nAlt ? von[k] : schlag ? vollesMuster(w).charAt(i) : "");
        }
        w.p = aus.join(schlag ? "" : ".");
    }
    function schreiben(m) {
        var p = new URLSearchParams({ thema: m.t.id });
        m.t.felder.forEach(function (f) { if (!f.ausgang) p.set(f.id, f.viele ? m.w[f.id].join(",") : m.w[f.id]); });
        if (m.t.neu) p.set("z", m.w.z);
        if (m.t.darstellung) p.set("noten", m.w.noten);
        if (m.gr !== "m") p.set("gr", m.gr);
        if (m.bu) p.set("bu", m.bu);
        if (m.pz) p.set("pz", m.pz);
        if (m.halb) p.set("halb", 1);
        if (m.h) p.set("h", m.h);
        if (m.hand) p.set("hand", m.hand);
        return p.toString().replace(/%2C/g, ",");
    }
    // Angaben für kadenz.js, formen.js und lesen.js (auch für den iReal-Link)
    function angaben(m) {
        var q;
        if (m.t.frei) { q = new URLSearchParams(schreiben(m)); var b = m.t.blatt ? m.t.blatt(m.w) : {}; Object.keys(b).forEach(function (k) { q.set(k, b[k]); }); }
        else q = new URLSearchParams(S.adresse(m.w));
        if (m.t.neu) q.set("takte", m.halb || m.w.schlaege > 5 ? 1 : 2);
        return q;
    }
    function ireal(m) {
        if (m.t.akkordfeld) { var l = m.t.takte ? m.t.takte(m.w) : B.akkordTakte(m.w.liste); return B.woerter(m.w.liste).length ? B.irealLink(l, m.w.takt || "4/4", m.h && m.h !== "-" ? m.h : m.t.titel) : ""; }
        if (m.t.ireal) return m.t.ireal(m.w);
        if (m.t.rechner) return (m.t.rechner === "KADENZ" ? K : F).ireal(angaben(m), "Pop") || "";
        return "";
    }
    var BUENDE = ["", "4", "5", "6", "7", "8", "10", "12", "15", "22"];
    // Gewählte Anzahl Bünde in alle Griffbilder eines Moduls schreiben. Braucht ein Griff mehr, zeigt das Bild so viele wie nötig;
    // eine Tonleiter über den ganzen Hals wird abgeschnitten oder bis zum 22. Bund weitergeführt.
    function buendeSetzen(text, m) {
        if (!m.bu || typeof text !== "string" || /^griff(bau|leer)$/.test(m.t.basis)) return text;
        return text.replace(/^griff: (.*)$/gm, function (zeile, q) {
            if (!/(^|&)i=(gitarre|hals)(&|$)/.test(q)) return zeile;
            var hals = /i=hals/.test(q), n = +m.bu, l = ((/(?:^|&)t=([^&]*)/.exec(q) || ["", ""])[1]).split(",").filter(Boolean), bund = function (p) { return +p.split("-")[1]; };
            var ab = +(/(?:^|&)ab=(\d+)/.exec(q) || [0, 0])[1] || (hals ? 1 : B.bereich(l.map(bund)).ab);
            if (hals) {
                var da = l.map(function (p) { return p.split("-").slice(0, 2).join("-"); });
                if (n > 15) l.slice().forEach(function (p) { var x = p.split("-"), neu = +x[1] + 12; if (neu > 15 && neu <= n && da.indexOf(x[0] + "-" + neu) < 0) { x[1] = neu; l.push(x.join("-")); } });
                l = l.filter(function (p) { return bund(p) <= n; });
            } else { if (n >= 12) ab = 1; n = Math.max(n, Math.max.apply(null, l.map(bund).concat(0)) - ab + 1); }
            var rest = q.split("&").filter(function (x) { return x && !/^(i|ab|buende|t)=/.test(x); });
            return "griff: " + ["i=" + (n >= 15 ? "hals" : "gitarre"), "ab=" + ab, "buende=" + n].concat(rest, "t=" + l.join(",")).join("&");
        });
    }
    function quelleVon(m, holen) {   // Text in der Schreibweise von blatt.js
        var t = m.t;
        if (t.datei) return holen(t.datei).then(function (text) { return t.ausDatei(text, m.w); });
        if (t.quelle) return buendeSetzen(t.quelle(m.w, m), m);
        var q = angaben(m);
        return buendeSetzen((q.get("kadenz") ? K : q.get("lesen") ? L : F).quelle(q), m);
    }

    function hatGriff(m) {   // zeigt das Modul Griffbilder?
        if (m.t.datei) return false; try { return /^griff:/m.test(quelleVon(m)); } catch (e) { return false; }
    }

    // ---------- Anordnen: Bildgrösse nach Art des Bildes statt nach dem ganzen Blatt ----------
    var FAKTOR = { sk: 0.65, k: 0.8, m: 1, g: 1.25, sg: 1.6 }, SEITE = 703, HALB = 338, RAND = 76;   // nutzbare Breite in Pixeln (186 mm), halbe Breite, Spalte der Formteil-Kästchen (20 mm)
    function platz(m) { return m.halb ? HALB - (m.imTeil ? RAND / 2 : 0) : SEITE - (m.imTeil ? RAND : 0); }
    function breite(m) { return Math.floor(platz(m) / FAKTOR[m.gr]) - 14; }   // Notenzeile über die ganze Breite
    function spaltenFuer(bild, m, quelle) {
        var zeile = bild.split("\n")[0], b = +(/breite=(\d+)/.exec(bild) || [0, 0])[1], i = { sk: 0, k: 1, m: 2, g: 3, sg: 4 }[m.gr], n;
        if (m.pz && /^griff:/.test(zeile)) return +m.pz;
        if (/^noten:/.test(zeile)) return Math.max(1, Math.min(6, Math.floor((platz(m) + 14) / ((b + 12) * FAKTOR[m.gr] + 14))));
        if (/i=hals/.test(zeile)) n = [3, 2, 1, 1, 1][i];
        else if (/buende=(1[0-9])/.test(zeile)) n = m.bu && !/buende=1[3-9]/.test(zeile) ? [4, 3, 2, 1, 1][i] : [3, 2, 1, 1, 1][i];
        else if (m.bu && /buende=[6-9]/.test(zeile)) n = b > 330 ? [2, 1, 1, 1, 1][i] : [5, 4, 3, 2, 1][i];
        else if (!b) n = [8, 6, 4, 3, 2][i];
        else n = (b <= 200 ? [6, 5, 4, 3, 2] : b <= 330 ? [4, 3, 2, 1, 1] : b <= 420 ? [3, 2, 2, 1, 1] : [2, 1, 1, 1, 1])[i];
        // Dreier- und Zweiergruppen (Umkehrungen, Dur neben Moll) nicht auseinanderreissen
        if (quelle === 3 && n > 3) n = n >= 6 ? 6 : 3;
        if (quelle === 2 && n > 2) n = n >= 8 ? 8 : n >= 6 ? 6 : 4;
        return m.halb ? Math.max(1, Math.round(n / 2)) : n;
    }
    function anordnen(text, m) {
        var titel = "", z = [], jetzt = 0, quelle = 0;
        text.split(/\n(?=\S)/).forEach(function (b) {
            var art = (/^([a-zäöü]+)/.exec(b) || ["", ""])[1], wert = b.replace(/^[a-zäöü]+:?\s*/, "");
            if (art === "titel") titel = wert.trim();
            else if (art === "spalten") { if (jetzt) jetzt = -1; quelle = +wert; }   // neue Gruppe in der Vorlage: neue Reihe
            else if (art === "griff" || art === "noten") {
                var n = spaltenFuer(b.trim(), m, quelle);
                if (n !== jetzt) z.push("spalten: " + n);
                jetzt = n; z.push(b.replace(/\s+$/, ""));
            } else if (/^(linien|notizfeld|leerzeile|zwischentitel|punkt|songtext)$/.test(art) || art === "seite" || art === "bild" || art === "riffe") z.push(b.trim());
            else if (art === "text" && (m.t.frei || /^Kein Griff/.test(wert))) z.push(b.trim());
        });
        return { titel: m.t.ohneTitel ? "" : titel, text: z.join("\n") };
    }

    // ---------- Ganzes Blatt ----------
    function blattLesen(q) {
        return { titel: q.get("titel") || "", name: q.get("name") === "1", eine: q.get("eine") === "1", schablone: /^[12]$/.test(q.get("schablone") || "") ? q.get("schablone") : "",
                 urheber: q.get("urheber") || "", ablauf: q.get("ablauf") || "", sicht: /^(alles|geruest)$/.test(q.get("sicht") || "") ? q.get("sicht") : "", kasten: /^(kurz|name)$/.test(q.get("kasten") || "") ? q.get("kasten") : "",
                 module: q.getAll("m").map(lesen).filter(Boolean), gefaerbt: q.get("gefaerbt") || "", hand: handId(q),
                 bib: /^[0-9a-f]{20}\.[0-9a-f]{8}$/.test(q.get("bib") || "") ? q.get("bib") : "" };   // Blatt aus der Bibliothek: Kennung und Fassung (blattdatei.js)
    }
    function blattSchreiben(b) {
        var p = new URLSearchParams({ bau: 1 });
        if (b.titel) p.set("titel", b.titel);
        ["urheber", "ablauf", "sicht", "kasten"].forEach(function (k) { if (b[k]) p.set(k, b[k]); });
        if (b.name) p.set("name", 1);
        if (b.eine) p.set("eine", 1);
        b.module.forEach(function (m) { p.append("m", schreiben(m)); });
        if (b.schablone) p.set("schablone", b.schablone);
        if (b.gefaerbt) p.set("gefaerbt", b.gefaerbt);
        if (b.hand) p.set("hand", b.hand);
        if (b.bib) p.set("bib", b.bib);
        return p.toString().replace(/%2C/g, ",").replace(/%252C/g, ",");
    }
    function quelle(q, holen) {
        var b = blattLesen(q), drin = false;
        b.module.forEach(function (m) { if (m.t.id === "teil") drin = m.w.art !== "ende"; else m.imTeil = drin; });   // neben dem Kästchen ist weniger Platz
        return Promise.all(b.module.map(function (m) {
            return Promise.resolve().then(function () { return quelleVon(m, holen); }).catch(function (e) {
                if (typeof console !== "undefined") console.error(e);
                return "text: «" + m.t.titel + "» lässt sich mit diesen Angaben nicht zeichnen.";
            });
        })).then(function (texte) {
            var kopf = "titel: " + (b.titel || " ") + "\nformat: hoch\nautor: -\nfuss: " + (b.urheber.trim() || b.module.some(function (m) { return m.t.id === "ausschnitt"; }) ?   // fremde Stücke: nicht unter die eigene Lizenz stellen
                "Nur für den Unterricht · Rechte am Stück bei den Urhebern" : "CC BY-NC-SA 4.0 Marc Scheidegger") + (b.urheber.trim() ? "\nurheber: " + b.urheber.trim() : "") + (b.name ? "\nnamenzeile" : "") + (b.ablauf.trim() ? "\nablauf: " + b.ablauf.trim() : "");
            // Was von einem auswendigen Teil übrig bleibt: Namen der Bausteine und Verweise, in der Reihenfolge des Blatts
            var rest = function (i) {
                var l = []; for (var j = i + 1; j < b.module.length && b.module[j].t.id !== "teil"; j++) {
                    var m = b.module[j], x = m.t.id === "verweis" ? m.w.auf.trim() : m.h !== "-" ? m.h.replace(/,/g, " ").trim() : ""; if (x) l.push(x);
                }
                return l.join(", ");
            };
            return kopf + "\n" + texte.map(function (t, i) {
                var m = b.module[i], a = anordnen(t, m), h = m.h === "-" ? "" : m.h || a.titel;
                if (m.t.id === "seite") return "seite";
                if (m.t.id === "teil") {
                    if (m.w.art === "ende") return "teilende";
                    var x = teilText(m.w), weg = b.sicht === "geruest" || !b.sicht && m.w.auswendig === "1";
                    return "teil: " + i + "\n  kurz: " + (b.kasten === "name" ? x.name || x.kurz : x.kurz) + (b.kasten || !x.name ? "" : "\n  name: " + x.name) + (m.w.info.trim() ? "\n  info: " + m.w.info.trim() : "") + (weg ? "\n  weg: 1" + (rest(i) ? "\n  riffe: " + rest(i) : "") : "");
                }
                return "modul: " + i + "\n  breit: " + (m.halb ? "halb" : "ganz") + "\n  faktor: " + FAKTOR[m.gr] + (h ? "\n  titel: " + h : "") + (m.t.id === "text" && m.w.rahmen === "ja" ? "\n  rahmen: 1" : "") + "\n" + a.text;
            }).join("\n");
        });
    }
    return { verweise: verweise, verweisText: verweisText, TEILE: TEILE, teilText: teilText, KATEGORIEN: KATEGORIEN, MODULE: MODULE.filter(function (t) { return !t.versteckt; }), ALLE: MODULE, modul: modul, finden: finden, vorwahl: vorwahl, lesen: lesen, schreiben: schreiben, geaendert: geaendert, quelleVon: quelleVon, ireal: ireal, angaben: angaben,
             alsGriffbild: alsGriffbild, alsTab: alsTab, hatGriff: hatGriff, SM: SM, ZM: ZM, griffeLesen: griffeLesen, griffeText: griffeText, akkordPunkte: akkordPunkte,
             blattLesen: blattLesen, blattSchreiben: blattSchreiben, quelle: quelle, riffLesen: riffLesen, riffText: riffText, riffTakte: riffTakte, MIDI: MIDI };
})();

if (typeof module !== "undefined") module.exports = BAU;
