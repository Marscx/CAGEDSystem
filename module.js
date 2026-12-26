// =============================================================================
// Module für den Arbeitsblatt-Baukasten (Eingabe: baukasten.html, Blatt: blatt.html#bau=1&…)
// =============================================================================
// Ein Modul ist ein Baustein auf einem Arbeitsblatt. Es gibt zwei Sorten:
//   1. alle Themen aus stufen.js (Akkorde, Pentatonik, Zupfmuster …); die Stufe ist hier nur eine Angabe zum Niveau
//   2. EIGENE (weiter unten): eigene Akkorde, eigene Kadenz, eigene TAB, Text und leere Schablonen
// SCHLAGWORT gibt jedem Modul Schlagwörter. Ein neues Schlagwort muss auch in KATEGORIEN stehen, sonst gibt es dafür keinen Filter.
//
// Adresse des Blatts. Alles steht hinter dem #, darum erfährt der Server nichts vom Inhalt:
//   bau=1            Blatt aus dem Baukasten
//   titel=…          Überschrift           name=1      Zeile für Name und Datum
//   eine=1           Bilder so weit verkleinern, dass alles auf eine Seite passt
//   m=…              ein Modul, so oft wie nötig: thema=akkorde&wahl=C,G&noten=tab, dazu
//                    gr=k|m|g (Grösse), halb=1 (halbe Breite), h=… (eigene Überschrift, «-» = keine)
//   schablone, gefaerbt   selber gefärbte Griffbilder, siehe faerben.js
//
// Eigene TAB (thema=riff), t=8_6-0,8_6-3_H,4_z,8t_5-2+4-2,…
//   je Eintrag: Dauer (1 2 4 8 16, mit . = punktiert, mit t = Triole) _ Saite-Bund (+ = zusammen, z = Pause) _ Text darunter

var BAU = (function () {
    "use strict";
    var imNode = typeof require !== "undefined" && typeof window === "undefined";
    var S = imNode ? require("./stufen.js") : STUFEN, F = imNode ? require("./formen.js") : FORMEN;
    var K = imNode ? require("./kadenz.js") : KADENZ, L = imNode ? require("./lesen.js") : LESEN;
    var enc = encodeURIComponent;

    // ---------- Schlagwörter ----------
    var KATEGORIEN = [
        { id: "inhalt", name: "Inhalt", werte: ["Akkorde", "Kadenzen", "Skalen", "Arpeggios", "Rhythmus", "Töne lesen", "Schablonen"] },
        { id: "tun", name: "Tätigkeit", werte: ["Begleiten", "Solo spielen", "Improvisieren", "Riffs spielen", "Songs schreiben", "Lesen", "Theorie verstehen"] },
        { id: "technik", name: "Technik", werte: ["Offene Griffe", "Barré", "Powerchords", "Schlagen", "Zupfen", "Lagenspiel"] },
        { id: "stil", name: "Stil", werte: ["Pop", "Rock", "Blues", "Funk", "Folk", "Reggae", "Country", "Jazz"] },
        { id: "niveau", name: "Niveau", werte: ["1", "2", "3"] }
    ];
    // id: [Inhalt, Tätigkeit, Technik, Stil, weitere Suchwörter, Name im Baukasten (sonst wie in stufen.js)]
    var SCHLAGWORT = {
        akkorde: ["Akkorde", "Begleiten", "Offene Griffe", "Pop,Folk", "lagerfeuer grundakkorde"],
        power: ["Akkorde", "Begleiten,Riffs spielen", "Powerchords", "Rock", "punk metal", "Powerchords, 2 Finger"],
        kadenz: ["Kadenzen", "Begleiten,Songs schreiben,Theorie verstehen", "Offene Griffe", "Pop,Folk", "stufen 145"],
        toene: ["Töne lesen", "Lesen", "Offene Griffe", "", "notenlesen melodie", "Stammtöne g, h und e"],
        schlag: ["Rhythmus", "Begleiten", "Schlagen", "Pop,Folk", "strumming anschlag", "Schlagmuster, Abschläge"],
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
        schlag2: ["Rhythmus", "Begleiten", "Schlagen", "Pop,Rock", "strumming anschlag aufschlag"],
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
        arp3: ["Arpeggios", "Solo spielen,Improvisieren", "Lagenspiel", "Rock,Jazz", "dreiklang übermässig vermindert caged"],
        improv: ["Kadenzen,Arpeggios,Skalen", "Improvisieren,Solo spielen", "Lagenspiel", "Pop,Jazz", "solo changes"],
        mixo: ["Skalen", "Improvisieren,Solo spielen", "Lagenspiel", "Blues,Rock,Funk", "modus dominante", "Mixolydisch über Septakkorde"],
        lage2: ["Töne lesen", "Lesen", "Lagenspiel", "", "notenlesen zweite lage 2. lage"],
        oktave: ["Akkorde", "Riffs spielen,Solo spielen", "Lagenspiel", "Funk,Jazz,Rock", "oktavgriffe"],
        zupf3: ["Rhythmus", "Begleiten", "Zupfen", "Folk,Pop,Country", "fingerpicking picking wechselbass"],
        stil: ["Rhythmus", "Begleiten", "Schlagen", "Funk,Reggae,Blues,Country", "scratch shuffle strumming"],
        rhythmus3: ["Rhythmus", "Lesen", "", "Blues,Jazz", "triole synkope punktiert klatschen", "Rhythmus: Triolen und Synkopen"],
        eigeneakkorde: ["Akkorde", "Begleiten,Songs schreiben", "Offene Griffe,Barré", "", "griffe song liste"],
        eigenekadenz: ["Kadenzen,Skalen,Arpeggios", "Begleiten,Songs schreiben,Improvisieren,Theorie verstehen", "Lagenspiel", "", "stufen akkordfolge song 251"],
        riff: ["Töne lesen", "Riffs spielen,Solo spielen,Lesen", "", "", "tab melodie lick solo selber schreiben noten"],
        text: ["Schablonen", "", "", "", "aufgabe auftrag hinweis link"],
        leer: ["Schablonen", "Songs schreiben,Lesen", "", "", "notenpapier notenlinien tab leer vorlage"],
        griffleer: ["Schablonen", "Songs schreiben", "", "", "akkorddiagramm griffbild leer vorlage"],
        linien: ["Schablonen", "Songs schreiben", "", "", "notizen songtext"],
        seite: ["Schablonen", "", "", "", "seitenumbruch"]
    };

    // ---------- Eigene Module ----------
    // Felder wie in stufen.js, dazu eingabe: "zeile" | "text" | "tab" (freie Eingabe) mit start und hilfe
    var TONART = [["C", "C / Am"], ["G", "G / Em"], ["D", "D / Hm"], ["A", "A / Fism"], ["E", "E / Cism"], ["F", "F / Dm"], ["Bb", "B / Gm"], ["Eb", "Es / Cm"], ["Ab", "As / Fm"]];
    var PUNKTE = { id: "text", name: "In den Punkten", werte: [["finger", "Finger"], ["ton", "Tonnamen"], ["aus", "nichts"]] };
    var EIGENE = [
        { id: "eigeneakkorde", name: "Eigene Akkorde", kann: "Akkorde eintippen, zum Beispiel aus einem Song", darstellung: true,
          felder: [{ id: "liste", name: "Akkorde", eingabe: "zeile", start: "C G Am F", hilfe: "Mit Leerschlag trennen: C G Am F, auch D7, Em7, Fism (B = b, H = h)" }, PUNKTE],
          quelle: function (w) { return akkordListe(w); } },
        { id: "eigenekadenz", name: "Eigene Kadenz", kann: "Stufen eintippen und in jeder Tonart als Akkorde, Arpeggios oder Skalen erhalten", darstellung: true,
          felder: [{ id: "liste", name: "Stufen", eingabe: "zeile", start: "1 5 6m 4", hilfe: "Mit Leerschlag trennen: 1 5 6m 4, 2m7 57 1maj7. Zwischendominanten: 67, 37, 17" },
                   { id: "ton", name: "Tonart", werte: ["C", "G", "D", "A", "E", "F", "B", "Es", "As"].map(function (t) { return [t, t]; }) },
                   { id: "zeige", name: "Zeigen", werte: [["akkord", "Akkorde"], ["arpeggio", "Arpeggios"], ["penta", "Pentatonik"], ["tonleiter", "Tonleiter"]] },
                   { id: "form", name: "Lage", werte: [["lage1", "I. Lage"]].concat(["C", "A", "G", "E", "D"].map(function (f) { return [f, f + "-Form"]; })) }],
          blatt: function (w) { return { kadenz: w.liste.trim().split(/[\s,–]+/).join(",").replace(/⁷/g, "7") }; }, rechner: "KADENZ" },
        { id: "riff", name: "Eigene TAB und Noten", kann: "Ein Riff, einen Lick oder eine Melodie eintippen; die Noten entstehen aus der TAB", darstellung: true, ohneGriff: true, start: "nur",
          felder: [{ id: "takt", name: "Taktart", werte: [["4/4", "4/4"], ["3/4", "3/4"], ["2/4", "2/4"], ["6/8", "6/8"], ["12/8", "12/8"]] },
                   { id: "ton", name: "Vorzeichen", liste: true, werte: TONART }, { id: "t", name: "TAB", eingabe: "tab", start: "" }],
          quelle: function (w, m) { return riffQuelle(w, m); } },
        { id: "text", name: "Text", kann: "Aufgabe, Hinweis, Songtext oder Link", darstellung: false,
          felder: [{ id: "text", name: "Text", eingabe: "text", start: "", hilfe: "**fett** ist möglich, jede Zeile wird ein Absatz" }], ohneTitel: true,
          quelle: function (w) { return w.text.split(/\n/).filter(function (z) { return z.trim(); }).map(function (z) { return "text: " + z.trim(); }).join("\n"); } },
        { id: "leer", name: "Leere Noten und TAB", kann: "Notenpapier zum Schreiben von Hand", darstellung: false, ohneTitel: true,
          felder: [{ id: "was", name: "Linien", werte: [["notentab", "Noten und TAB"], ["noten", "nur Noten"], ["tab", "nur TAB"]] },
                   { id: "zeilen", name: "Zeilen", werte: ["2", "1", "3", "4", "5", "6"].sort().map(function (n) { return [n, n]; }), start: "2" },
                   { id: "takte", name: "Takte pro Zeile", werte: [["1", "keine Striche"], ["2", "2"], ["3", "3"], ["4", "4"]] }],
          quelle: function (w, m) {
              var abc = new Array(+w.takte + 1).join("x16 | ").replace(/ \| $/, " |"), z = "noten: s=gitarre&breite=" + breite(m) + "&strecken=1&abc=" + enc(abc) +
                  (w.was === "noten" ? "" : "&saiten=6&tab=-" + (w.was === "tab" ? "&nurtab=1" : ""));
              return new Array(+w.zeilen + 1).join(z + "\n");
          } },
        { id: "griffleer", name: "Leere Griffbilder", kann: "Griffbilder zum Ausfüllen von Hand", darstellung: false, ohneTitel: true,
          felder: [{ id: "anzahl", name: "Anzahl", werte: ["1", "2", "3", "4", "6", "8", "12"].map(function (n) { return [n, n]; }), start: "4" },
                   { id: "buende", name: "Bünde", werte: [["4", "4"], ["5", "5"], ["6", "6"], ["hals", "ganzer Hals"]] }],
          quelle: function (w) { return new Array(+w.anzahl + 1).join("griff: " + (w.buende === "hals" ? "i=hals" : "i=gitarre&frei=1&buende=" + w.buende) + "&t=\n  oben: ____________\n"); } },
        { id: "linien", name: "Schreiblinien", kann: "Linien für Notizen oder Songtext", darstellung: false, ohneTitel: true,
          felder: [{ id: "zeilen", name: "Zeilen", werte: ["2", "4", "6", "8", "12"].map(function (n) { return [n, n]; }), start: "4" }],
          quelle: function (w) { return "linien: " + w.zeilen; } },
        { id: "seite", name: "Neue Seite", kann: "Was danach kommt, beginnt auf einer neuen Seite", darstellung: false, ohneTitel: true, felder: [], quelle: function () { return "seite"; } }
    ];

    // Eigene Akkorde: Griff aus Marcs Akkordtabellen, sonst der tiefste passende Barré-Griff
    function akkordListe(w) {
        var fehlt = [], l = w.liste.trim().split(/[\s,;|–]+/).filter(Boolean).map(function (n) {
            var q = { formen: "akkorde", akkorde: n, zahlen: w.text, noten: w.noten }, b = bilderVon(F.quelle(new URLSearchParams(q)));
            if (b.length) return b[0];
            var m = /^([A-Ha-h](?:is|es|s|#|b)?)(m7|m|7)?$/.exec(n);
            var alle = m ? bilderVon(F.quelle(new URLSearchParams({ formen: "barre", ton: m[1], form: "E,A", arten: m[2] || "dur", zahlen: w.text === "finger" ? "aus" : w.text }))) : [];
            alle = alle.filter(function (x) { return !/F-Form/.test(x); }).sort(function (x, y) { return tiefster(x) - tiefster(y); });
            if (!alle.length) { fehlt.push(n); return null; }
            return barreBild(alle[0], n, m[1], w.noten);
        }).filter(Boolean);
        return "titel: Akkorde\n" + l.join("\n") + (fehlt.length ? "\ntext: Kein Griff gefunden für: " + fehlt.join(", ") : "");
    }
    // Barré-Griff mit eigener Notenzeile: ohne Tonart, Vorzeichen nach dem Akkord (1 3 5 7 auf dem richtigen Buchstaben)
    function barreBild(b, name, grundton, art) {
        var t = S.teileVon(art), z = /[?&]t=([^&\n]*)/.exec(b), g = K.tonart(grundton), zeile = "";
        var l = (z ? z[1] : "").split(",").map(function (x) { return x.split("-"); }).filter(function (x) { return x[2] !== "x"; }).map(function (x) { return { s: +x[0], b: +x[1], m: MIDI[x[0]] + +x[1] }; }).sort(function (x, y) { return x.m - y.m; });
        if (t.noten || t.tab) {
            var wz = (STAMM[g.b] + g.v + 12) % 12, merk = {};
            var abc = l.map(function (p) {
                var h = (p.m - wz + 24) % 12, st = (g.b + (h === 0 ? 0 : h < 5 ? 2 : h < 9 ? 4 : 6)) % 7, vz = (p.m % 12 - STAMM[st] + 18) % 12 - 6;
                return abcTon(p.m, st, vz, 0, merk);
            }).join("");
            zeile = "s=gitarre&breite=130&strecken=1&abc=" + enc("[" + abc + "]16 |]") + (t.tab ? "&saiten=6&tab=" + enc(l.map(function (p) { return p.s + "-" + p.b; }).join("+")) + (t.noten ? "" : "&nurtab=1") : "");
        }
        return (t.griff ? "griff: " + /griff: (.*)/.exec(b)[1] + (zeile ? "\n  noten: " + zeile : "") : "noten: " + zeile) + "\n  oben: " + name;
    }
    function tiefster(b) { return Math.min.apply(null, (b.match(/[=,]\d-\d+(?=-akk)/g) || ["=1-0"]).map(function (x) { return +x.split("-")[1]; })); }
    function bilderVon(text) { return text.split(/\n(?=\S)/).filter(function (b) { return /^(griff|noten):/.test(b); }); }

    // ---------- Eigene TAB ----------
    var MIDI = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };   // leere Saiten, klingend
    function riffLesen(t) {   // "8_6-0,4_z" → [{ d: 8, punkt, triole, toene: { 6: 0 }, text }]
        return (t || "").split(",").map(function (x) {
            var p = x.split("_"), m = /^(16|8|4|2|1)(\.?)(t?)$/.exec(p[0]); if (!m || p.length < 2) return null;
            var toene = {}; p[1].split(/[+ ]/).forEach(function (y) { var g = /^([1-6])-(\d{1,2})$/.exec(y); if (g && +g[2] <= 24) toene[g[1]] = +g[2]; });
            return { d: +m[1], punkt: !!m[2] && !m[3], triole: !!m[3], toene: toene, text: p[2] || "" };
        }).filter(Boolean);
    }
    function riffText(l) {
        return l.map(function (e) {
            var s = Object.keys(e.toene).sort().reverse();
            return e.d + (e.triole ? "t" : e.punkt ? "." : "") + "_" + (s.length ? s.map(function (x) { return x + "-" + e.toene[x]; }).join("+") : "z") + (e.text ? "_" + e.text.replace(/[,_]/g, " ") : "");
        }).join(",");
    }
    function laenge(e) { return 16 / e.d * (e.triole ? 2 / 3 : e.punkt ? 1.5 : 1); }   // in Sechzehnteln
    function taktLaenge(takt) { var m = takt.split("/"); return 16 * m[0] / m[1]; }
    // Einträge auf Takte verteilen; ein Ton über den Taktstrich hinaus bleibt in seinem Takt (der Takt ist dann zu voll)
    function riffTakte(l, takt) {
        var voll = taktLaenge(takt), takte = [], offen = null;
        l.forEach(function (e, i) {
            if (!offen) { offen = { von: i, l: [], summe: 0 }; takte.push(offen); }
            offen.l.push(e); offen.summe += laenge(e);
            if (offen.summe > voll - 0.01) { offen.falsch = offen.summe > voll + 0.01; offen = null; }
        });
        if (offen) offen.kurz = true;
        return takte;
    }
    // Tonarten für die Schreibweise: Anzahl Kreuze (+) oder Be (−)
    var QUINTEN = { C: 0, G: 1, D: 2, A: 3, E: 4, F: -1, Bb: -2, Eb: -3, Ab: -4 }, KREUZE = [3, 0, 4, 1, 5, 2, 6], STAMM = [0, 2, 4, 5, 7, 9, 11];
    function schreibweise(midi, ton, merk) {   // klingender Ton → ABC (Gitarre: eine Oktave höher geschrieben); merk = Vorzeichen, die im Takt schon gelten
        var n = QUINTEN[ton], pc = midi % 12, tonart = [0, 0, 0, 0, 0, 0, 0], st = -1, vz = 0, i;
        for (i = 0; i < Math.abs(n); i++) if (n > 0) tonart[KREUZE[i]] = 1; else tonart[KREUZE[6 - i]] = -1;
        for (i = 0; i < 7; i++) if ((STAMM[i] + tonart[i] + 12) % 12 === pc) { st = i; vz = tonart[i]; }
        if (st < 0) {   // nicht in der Tonart: Stammton, sonst # (Kreuztonarten) oder b (Be-Tonarten)
            st = STAMM.indexOf(pc);
            if (st < 0) { vz = n < 0 ? -1 : 1; st = STAMM.indexOf((pc - vz + 12) % 12); }
        }
        return abcTon(midi, st, vz, tonart[st], merk);
    }
    function abcTon(midi, st, vz, tonart, merk) {   // st = Buchstabe (0 = C), vz = Vorzeichen, tonart = was am Anfang der Zeile steht
        var o = Math.floor((midi + 12 - vz) / 12) - 1, key = st + "/" + o, gilt = key in merk ? merk[key] : tonart, zeichen = "";
        if (gilt !== vz) { zeichen = vz > 1 ? "^^" : vz > 0 ? "^" : vz < -1 ? "__" : vz < 0 ? "_" : "="; merk[key] = vz; }
        var b = "CDEFGAB".charAt(st);
        return zeichen + (o >= 5 ? b.toLowerCase() + "'".repeat(o - 5) : b + ",".repeat(4 - o));
    }
    function riffQuelle(w, m) {
        var l = riffLesen(w.t), takte = riffTakte(l, w.takt), art = S.teileVon(w.noten), b = breite(m), max = Math.round(b / 40);
        if (!l.length) return "titel: Riff\ntext: Noch keine Töne eingegeben.";
        var schlag = /8$/.test(w.takt) ? 6 : 4, reihen = [], reihe = null;
        takte.forEach(function (t) {   // so viele Takte auf eine Zeile, wie gut lesbar sind
            if (!reihe || reihe.n + t.l.length > max || reihe.takte.length >= 4) { reihe = { takte: [], n: 0 }; reihen.push(reihe); }
            reihe.takte.push(t); reihe.n += t.l.length;
        });
        return "titel: Riff\n" + reihen.map(function (r, nr) {
            var tab = [], unter = [], abc = r.takte.map(function (t) {
                var pos = 0, merk = {}, s = "", rest = 0;
                t.l.forEach(function (e, i) {
                    if (e.triole && !rest) {   // bis zu drei gleich lange Triolennoten gehören zusammen
                        rest = 1; while (rest < 3 && t.l[i + rest] && t.l[i + rest].triole && t.l[i + rest].d === e.d) rest++;
                        s += "(3:2:" + rest;
                    }
                    if (rest) rest--;
                    var saiten = Object.keys(e.toene).sort().reverse(), d = 16 / e.d * (e.punkt ? 1.5 : 1);
                    var noten = saiten.map(function (x) { return schreibweise(MIDI[x] + e.toene[x], w.ton, merk); });
                    var text = e.text && !art.tab ? '"_' + e.text.replace(/"/g, "") + '"' : "";
                    s += text + (noten.length > 1 ? "[" + noten.join("") + "]" : noten[0] || "z") + d;
                    tab.push(saiten.map(function (x) { return x + "-" + e.toene[x]; }).join("+")); unter.push(e.text.replace(/,/g, " "));
                    var vorher = Math.floor(pos / schlag + 0.001); pos += laenge(e);
                    if (!rest && (e.d <= 4 || Math.floor(pos / schlag + 0.001) !== vorher)) s += " ";   // Leerschlag = Balken endet
                });
                return s.trim();
            }).join(" | ") + (nr === reihen.length - 1 ? " |]" : " |");
            var weit = reihen.length > 1 ? b : Math.min(b, 90 + 46 * r.n);
            return "noten: s=gitarre" + (nr ? "" : "&m=" + w.takt) + "&tonart=" + w.ton + "&breite=" + weit + "&strecken=1&abc=" + enc(abc) +
                (art.tab ? "&saiten=6&tab=" + enc(tab.join(",")) + (unter.join("") ? "&unter=" + enc(unter.join(",")) : "") + (art.noten ? "" : "&nurtab=1") : unter.join("") ? "&text=x" : "");
        }).join("\n");
    }

    // ---------- Module: suchen, lesen, schreiben ----------
    var MODULE = EIGENE.concat(S.THEMEN.map(function (t) {
        // Rhythmus: Anzahl Zeilen wählbar (auf einem gemischten Blatt genügen oft zwei)
        return t.neu ? Object.assign({}, t, { felder: t.felder.concat({ id: "zeilen", name: "Zeilen", werte: ["1", "2", "3", "4", "5", "6"].map(function (n) { return [n, n]; }), start: "2" }) }) : t;
    }));
    MODULE.forEach(function (t) {
        var s = SCHLAGWORT[t.id] || ["", "", "", "", ""], liste = function (x) { return x ? x.split(",") : []; };
        t.tags = { inhalt: liste(s[0]), tun: liste(s[1]), technik: liste(s[2]), stil: liste(s[3]), niveau: t.stufe ? [String(t.stufe)] : [] };
        t.titel = s[5] || t.name; t.eigen = !t.stufe;
        var felder = t.felder.map(function (f) { return (f.werte || []).map(function (x) { return x[1]; }).join(" "); }).join(" ");
        t.suche = woerter([t.titel, t.name, t.kann, s[0], s[1], s[2], s[3], s[4], felder].join(" "));
    });
    function woerter(t) { return t.toLowerCase().split(/[^a-z0-9äöüé#°]+/).filter(Boolean); }
    function modul(id) { return MODULE.filter(function (t) { return t.id === id; })[0] || null; }
    // Alle Wörter müssen vorkommen (Wortanfang genügt); Treffer im Namen zuerst
    function finden(text, filter) {
        var w = woerter(text || "");
        return MODULE.filter(function (t) {
            return KATEGORIEN.every(function (k) { var f = (filter || {})[k.id] || []; return !f.length || f.some(function (x) { return t.tags[k.id].indexOf(x) >= 0; }); }) &&
                w.every(function (x) { return t.suche.some(function (y) { return y.indexOf(x) === 0; }); });
        }).map(function (t, i) {
            var n = woerter(t.titel), p = w.filter(function (x) { return x.length > 1 && n.some(function (y) { return y.indexOf(x) === 0; }); }).length;
            return { t: t, p: p, i: i };
        }).sort(function (a, b) { return b.p - a.p || a.i - b.i; }).map(function (x) { return x.t; });
    }
    // Suche «Penta Am» stellt das Modul gleich auf Am ein: Wörter, die genau einem Auswahlknopf entsprechen
    function vorwahl(t, text) {
        var m = lesen("thema=" + t.id), wahl = {};
        (text || "").trim().split(/[\s,]+/).filter(Boolean).forEach(function (x) {
            t.felder.some(function (f) {
                if (!f.werte || f.id === "text" || f.id === "zeilen") return false;
                var treffer = f.werte.filter(function (y) { return y[1] === x || y[0] === x || y[1].split(/ \/ | \(/).indexOf(x) >= 0 || (x.length > 1 && y[1].toLowerCase() === x.toLowerCase()); })[0];
                if (!treffer) return false;
                if (f.viele) (wahl[f.id] = wahl[f.id] || []).push(treffer[0]); else m.w[f.id] = treffer[0];
                if (f.id === "ton" && t.felder.some(function (g) { return g.id === "sicht"; }) && / \/ /.test(treffer[1])) m.w.sicht = /m$/.test(x) ? "moll" : "dur";
                return true;
            });
        });
        t.felder.forEach(function (f) { if (wahl[f.id]) m.w[f.id] = f.werte.map(function (y) { return y[0]; }).filter(function (y) { return wahl[f.id].indexOf(y) >= 0; }); });
        return m;
    }

    // Modul aus der Adresse: { t: Modul, w: gewählte Werte, gr, halb, h }
    function lesen(text) {
        var q = new URLSearchParams(text), t = modul(q.get("thema")); if (!t) return null;
        var w = t.eigen ? { thema: t.id } : S.werte(q);
        t.felder.forEach(function (f) {
            if (f.eingabe) { w[f.id] = q.has(f.id) ? q.get(f.id) : f.start; return; }
            if (!t.eigen && f.id !== "zeilen") return;   // hat S.werte schon gelesen
            var erlaubt = f.werte.map(function (x) { return x[0]; });
            w[f.id] = erlaubt.indexOf(q.get(f.id)) >= 0 ? q.get(f.id) : f.start || erlaubt[0];
        });
        if (t.eigen && t.darstellung) { w.noten = q.has("noten") ? q.get("noten") : t.start || ""; if (S.artVon(S.teileVon(w.noten).griff, S.teileVon(w.noten).noten, S.teileVon(w.noten).tab) !== w.noten) w.noten = t.start || ""; }
        return { t: t, w: w, gr: /^[kg]$/.test(q.get("gr")) ? q.get("gr") : "m", halb: q.get("halb") === "1", h: q.get("h") || "" };
    }
    function schreiben(m) {
        var p = new URLSearchParams({ thema: m.t.id });
        m.t.felder.forEach(function (f) { p.set(f.id, f.viele ? m.w[f.id].join(",") : m.w[f.id]); });
        if (m.t.neu) p.set("z", m.w.z);
        if (m.t.darstellung) p.set("noten", m.w.noten);
        if (m.gr !== "m") p.set("gr", m.gr);
        if (m.halb) p.set("halb", 1);
        if (m.h) p.set("h", m.h);
        return p.toString().replace(/%2C/g, ",");
    }
    // Angaben für kadenz.js, formen.js und lesen.js (auch für den iReal-Link)
    function angaben(m) {
        var q;
        if (m.t.eigen) { q = new URLSearchParams(schreiben(m)); var b = m.t.blatt ? m.t.blatt(m.w) : {}; Object.keys(b).forEach(function (k) { q.set(k, b[k]); }); }
        else q = new URLSearchParams(S.adresse(m.w));
        if (m.t.neu) { q.set("zeilen", m.w.zeilen); q.set("takte", m.halb ? 1 : 2); }
        return q;
    }
    function ireal(m) {
        if (m.t.ireal) return m.t.ireal(m.w);
        if (m.t.rechner) return (m.t.rechner === "KADENZ" ? K : F).ireal(angaben(m), "Pop") || "";
        return "";
    }
    function quelleVon(m, holen) {   // Text in der Schreibweise von blatt.js
        var t = m.t;
        if (t.datei) return holen(t.datei).then(function (text) { return t.ausDatei(text, m.w); });
        if (t.quelle) return t.quelle(m.w, m);
        var q = angaben(m);
        return (q.get("kadenz") ? K : q.get("lesen") ? L : F).quelle(q);
    }

    // ---------- Anordnen: Bildgrösse nach Art des Bildes statt nach dem ganzen Blatt ----------
    var FAKTOR = { k: 0.8, m: 1, g: 1.25 }, SEITE = 703, HALB = 338;   // nutzbare Breite in Pixeln (186 mm), halbe Breite
    function breite(m) { return Math.floor((m.halb ? HALB : SEITE) / FAKTOR[m.gr]) - 14; }   // Notenzeile über die ganze Breite
    function spaltenFuer(bild, m, quelle) {
        var zeile = bild.split("\n")[0], b = +(/breite=(\d+)/.exec(bild) || [0, 0])[1], i = { k: 0, m: 1, g: 2 }[m.gr], n;
        if (/^noten:/.test(zeile)) return Math.max(1, Math.min(6, Math.floor(((m.halb ? HALB : SEITE) + 14) / ((b + 12) * FAKTOR[m.gr] + 14))));
        if (/i=hals/.test(zeile)) n = [2, 1, 1][i];
        else if (!b) n = [6, 4, 3][i];
        else n = (b <= 200 ? [5, 4, 3] : b <= 330 ? [3, 2, 1] : b <= 420 ? [2, 2, 1] : [1, 1, 1])[i];
        // Dreier- und Zweiergruppen (Umkehrungen, Dur neben Moll) nicht auseinanderreissen
        if (quelle === 3 && n > 3) n = n >= 6 ? 6 : 3;
        if (quelle === 2 && n > 2) n = n >= 6 ? 6 : 4;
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
            } else if (art === "linien" || art === "seite") z.push(b.trim());
            else if (art === "text" && (m.t.eigen || /^Kein Griff/.test(wert))) z.push(b.trim());
        });
        return { titel: m.t.ohneTitel ? "" : titel, text: z.join("\n") };
    }

    // ---------- Ganzes Blatt ----------
    function blattLesen(q) {
        return { titel: q.get("titel") || "", name: q.get("name") === "1", eine: q.get("eine") === "1", schablone: /^[12]$/.test(q.get("schablone") || "") ? q.get("schablone") : "",
                 module: q.getAll("m").map(lesen).filter(Boolean), gefaerbt: q.get("gefaerbt") || "" };
    }
    function blattSchreiben(b) {
        var p = new URLSearchParams({ bau: 1 });
        if (b.titel) p.set("titel", b.titel);
        if (b.name) p.set("name", 1);
        if (b.eine) p.set("eine", 1);
        b.module.forEach(function (m) { p.append("m", schreiben(m)); });
        if (b.schablone) p.set("schablone", b.schablone);
        if (b.gefaerbt) p.set("gefaerbt", b.gefaerbt);
        return p.toString().replace(/%2C/g, ",").replace(/%252C/g, ",");
    }
    function quelle(q, holen) {
        var b = blattLesen(q);
        return Promise.all(b.module.map(function (m) {
            return Promise.resolve().then(function () { return quelleVon(m, holen); }).catch(function (e) {
                if (typeof console !== "undefined") console.error(e);
                return "text: «" + m.t.titel + "» lässt sich mit diesen Angaben nicht zeichnen.";
            });
        })).then(function (texte) {
            var kopf = "titel: " + (b.titel || " ") + "\nformat: hoch\nautor: -\nfuss: CC BY-NC-SA 4.0 Marc Scheidegger" + (b.name ? "\nnamenzeile" : "");
            return kopf + "\n" + texte.map(function (t, i) {
                var m = b.module[i], a = anordnen(t, m), h = m.h === "-" ? "" : m.h || a.titel;
                if (m.t.id === "seite") return "seite";
                return "modul: " + i + "\n  breit: " + (m.halb ? "halb" : "ganz") + "\n  faktor: " + FAKTOR[m.gr] + (h ? "\n  titel: " + h : "") + "\n" + a.text;
            }).join("\n");
        });
    }
    return { KATEGORIEN: KATEGORIEN, MODULE: MODULE, modul: modul, finden: finden, vorwahl: vorwahl, lesen: lesen, schreiben: schreiben, quelleVon: quelleVon, ireal: ireal, angaben: angaben,
             blattLesen: blattLesen, blattSchreiben: blattSchreiben, quelle: quelle, riffLesen: riffLesen, riffText: riffText, riffTakte: riffTakte, taktLaenge: taktLaenge, laenge: laenge, MIDI: MIDI };
})();

if (typeof module !== "undefined") module.exports = BAU;
