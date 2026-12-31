// =============================================================================
// Gitarre nach Stufen: Themen aus Marcs Stoffplan (Eingabe: stufen.html)
// =============================================================================
// EIN Einstieg für die bisherigen Blätter: Stufe → Thema → Darstellung (Griffbild, TAB, Noten).
// Diese Datei beschreibt die Themen und zeichnet nur, was es noch nicht gab (Powerchords mit 2 und 3 Fingern, Stammtöne,
// Zupfmuster, kleiner Barré, Tonleitern und Pentatonik, Blues-Schema, Arpeggios, Dreiklänge auf drei Saiten, Oktaven). Alles andere kommt aus formen.js, kadenz.js, lesen.js und blaetter/schlagmuster.txt.
//
// Adresse (stufen.html und blatt.html verstehen dieselben Angaben):
//   stufe=1&thema=akkorde|power|kadenz|toene|schlag|rhythmus
//   stufe=2&thema=sept|power3|folge|toene2|leiter|penta|blues|schlag2|zupf|rhythmus2
//   stufe=3&thema=klein|barre|drei|leiter3|hals|stuhl|zupf2|stil|rhythmus3
//   stufe=4&thema=caged|mollbarre|vier|zwischen|penta3|arp3|improv|mixo|lage2|oktave|zupf3
//   Ab Stufe 5 gibt es auf stufen.html absichtlich keine fertigen Blätter: Danach wählen die SuS selbst eine Richtung. Die Themen sind Bausteine für den Baukasten:
//   stufe=5&thema=shell|drop3|dimaug|option|arp4|modi|mollarten|sekundaer|guide|chromatik|diagonal|lage5|groove|ungerade
//   wahl=…       gewählte Akkorde, Töne oder Muster, durch Komma getrennt
//   ton=C        Tonart (Kadenz)         muster=dzmr|dzmrmz   Zupfmuster
//   text=…       Beschriftung            z=7                  Nummer der Rhythmusfolge
//   noten=…      Darstellung, siehe DARSTELLUNG (leer = nur Griffbild)
//
// Ein neues Thema: Eintrag in THEMEN ergänzen. Felder:
//   felder    was man wählen kann (viele: mehrere Knöpfe, sonst genau einer)
//   blatt(w)  zusätzliche Angaben für blatt.html, w = gewählte Werte
//   hinweis   Text unter der Auswahl: fest, je Tonart oder als Funktion;   ireal(w)  eigener iReal-Pro-Link
//   karten(w) Karten für «Üben»: frage, vorher (Bild zur Frage, freiwillig), zeige (Lösung)

var STUFEN = (function () {
    "use strict";
    var F = typeof FORMEN !== "undefined" ? FORMEN : typeof require !== "undefined" ? require("./formen.js") : null;

    var LISTE = [
        { nr: 1, name: "Einstieg", ziel: "Ich begleite einfache Songs mit offenen Akkorden und spiele erste Riffs und Solos.", fertig: true },
        { nr: 2, name: "Grundstufe", ziel: "Ich begleite Songs sauber und spiele erste Melodien, Riffs und Solos.", fertig: true },
        { nr: 3, name: "Aufbaustufe", ziel: "Ich spiele in der Band und an der Jamsession mit und greife erste Barréakkorde.", fertig: true },
        { nr: 4, name: "Mittelstufe", ziel: "Ich finde mich auf dem ganzen Griffbrett zurecht und gestalte Songs selbst.", fertig: true }, 
        { nr: 5, name: "Oberstufe", ziel: "Ich erarbeite zu einem Leadsheet eigene Parts und Solos." }, { nr: 6, name: "Vertiefung" }
    ];

    // Griffbild / Noten / TAB → Wert von noten= (dieselben Werte wie im Kadenz- und Formen-Blatt)
    var DARSTELLUNG = { g: "", gn: "noten", gnt: "tab", nt: "nur", n: "nurnoten", t: "nurtab", gt: "grifftab" };
    function artVon(griff, noten, tab) { return DARSTELLUNG[(griff ? "g" : "") + (noten ? "n" : "") + (tab ? "t" : "")]; }
    function teileVon(art) {   // Umkehrung: "tab" → { griff, noten, tab }
        var s = Object.keys(DARSTELLUNG).filter(function (k) { return DARSTELLUNG[k] === (art || ""); })[0] || "g";
        return { griff: s.indexOf("g") >= 0, noten: s.indexOf("n") >= 0, tab: s.indexOf("t") >= 0 };
    }

    // ---------- Daten der Stufe 1 ----------
    var AKKORDE = ["C", "A", "G", "E", "D", "Em", "Am", "Dm"];
    // Powerchords: Grundton-Saite und Bund; die Quinte liegt immer zwei Bünde höher auf der nächsten Saite
    var POWER = {
        "E-0": ["E5", 6, 0, "E", "H"], "E-1": ["F5", 6, 1, "F", "c"], "E-3": ["G5", 6, 3, "G", "d"], "E-5": ["A5", 6, 5, "A", "e"],
        "A-0": ["A5", 5, 0, "A", "e"], "A-2": ["H5", 5, 2, "H", "f#"], "A-3": ["C5", 5, 3, "c", "g"], "A-5": ["D5", 5, 5, "d", "a"]
    };
    // Stammtöne der 1. Lage: Saite, Bund, Ton (klingend, Schreibweise wie in noten.js)
    var TOENE = [[3, 0, "g"], [3, 2, "a"], [2, 0, "h"], [2, 1, "c'"], [2, 3, "d'"], [1, 0, "e'"], [1, 1, "f'"], [1, 3, "g'"]];
    var SAITEN = { "3": "g-Saite", "2": "h-Saite", "1": "e-Saite" };
    // Zupfmuster: D = Daumen (Bass-Saite mit dem Grundton), Z = g-Saite, M = h-Saite, R = e-Saite
    var MUSTER = {
        dzmr: { name: "D Z M R", takt: "4/4", folge: "D,Z,M,R,D,Z,M,R", balken: 4 },
        dzmrmz: { name: "D Z M R M Z", takt: "6/8", folge: "D,Z,M,R,M,Z", balken: 3 }
    };
    var FINGER_SAITE = { Z: 3, M: 2, R: 1, d: 4 };   // d = Wechselbass
    var MIDI = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };   // leere Saiten, klingend
    var NAMEN = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "h"];
    function tonName(midi) {   // 40 → E, 48 → c, 60 → c'
        var n = NAMEN[midi % 12], o = Math.floor(midi / 12) - 1;
        return o <= 2 ? n.charAt(0).toUpperCase() + n.slice(1) : n + "'".repeat(o - 3);
    }

    // ---------- Daten der Stufe 2 ----------
    // Griffe von der tiefen E-Saite zur hohen e-Saite, darunter die Finger (wie in den Akkordtabellen in kadenz.js)
    var KLEIN = { F: ["xx3211", "xx3211"], Fism: ["xx4222", "xx3111"], Gism: ["xx6444", "xx3111"], Hm: ["x24432", "x13421"], Cism: ["x46654", "x13421"] };
    // Powerchords mit 3 Fingern: Grundton-Saite und Bund, dazu Quinte (1 Saite höher) und Oktave (2 Saiten höher)
    var POWER3 = {
        "E-1": ["F5", 6, 1], "E-3": ["G5", 6, 3], "E-5": ["A5", 6, 5], "A-2": ["H5", 5, 2], "A-3": ["C5", 5, 3], "A-5": ["D5", 5, 5],
        "D-2": ["E5", 4, 2], "D-3": ["F5", 4, 3], "D-5": ["G5", 4, 5]
    };
    // alle Stammtöne von E bis a'' (geschrieben) in der 1. Lage; das a'' liegt im 5. Bund
    var TOENE2 = [[6, 0], [6, 1], [6, 3], [5, 0], [5, 2], [5, 3], [4, 0], [4, 2], [4, 3], [3, 0], [3, 2], [2, 0], [2, 1], [2, 3], [1, 0], [1, 1], [1, 3], [1, 5]];
    var SAITEN2 = { "6": "E-Saite", "5": "A-Saite", "4": "d-Saite", "3": "g-Saite", "2": "h-Saite", "1": "e-Saite" };
    // Dur-Tonleitern: Halbton des Grundtons, Buchstabe (0 = c), Tonart für noten.js
    var LEITER = { C: [0, 0, "C"], G: [7, 4, "G"], D: [2, 1, "D"], A: [9, 5, "A"], F: [5, 3, "F"], B: [10, 6, "Bb"] };
    var DUR = [0, 2, 4, 5, 7, 9, 11], BUCHST = "cdefgah", STAMMTON = [0, 2, 4, 5, 7, 9, 11];
    var DUR_FARBE = ["akk!", "penta", "penta", "gleit", "penta", "penta", "leit"];   // wie überall: Pentatonik hell, 4 grün, 7 rot
    // Pentatonik: Bünde je Saite (6 bis 1) ab dem Moll-Grundton r; g = Saite des Moll-Grundtons
    var PENTA = {
        em: { name: "Em-/G-Form", g: 6, p: [[0, 3], [0, 2], [0, 2], [0, 2], [0, 3], [0, 3]] },
        am: { name: "Am-/C-Form", g: 5, p: [[0, 3], [0, 3], [0, 2], [0, 2], [1, 3], [0, 3]] }
    };
    var PENTA_TON = { Am: ["Am / C-Dur", 9], Em: ["Em / G-Dur", 4], Dm: ["Dm / F-Dur", 2], Hm: ["Hm / D-Dur", 11],
        Fism: ["Fism / A-Dur", 6], Cism: ["Cism / E-Dur", 1], Gism: ["Gism / H-Dur", 8], Dism: ["Dism / Fis-Dur", 3], Gm: ["Gm / B-Dur", 7, true], Cm: ["Cm / Es-Dur", 0, true], Fm: ["Fm / As-Dur", 5, true], Bm: ["Bm / Des-Dur", 10, true] };   // true: mit b geschrieben
    var PENTA_WAHL = ["Am", "Em", "Dm", "Hm"];
    var ZAHL_MOLL = { 0: "1", 3: "b3", 5: "4", 7: "5", 10: "b7" }, ZAHL_DUR = { 3: "1", 5: "2", 7: "3", 10: "5", 0: "6" };   // ab dem Moll-Grundton
    // geschlossene Zupfmuster: ZMR zupfen gleichzeitig (gleicher Ablauf wie Sm 2 und Sm 3 der Schlagmustertabelle)
    var MUSTER2 = {
        d3d3: { name: "D ZMR D ZMR", takt: "4/4", folge: "D,ZMR,D,ZMR", dauer: 4 },
        d33: { name: "D ZMR ZMR", takt: "3/4", folge: "D,ZMR,ZMR", dauer: 4 }
    };
    // Blues mit 12 Takten: Stufe je Takt; je Tonart die drei Septakkorde und die Form der Moll-Pentatonik
    var BLUES_TAKTE = [1, 1, 1, 1, 4, 4, 1, 1, 5, 4, 1, 5];
    var BLUES = { A: [{ 1: "A7", 4: "D7", 5: "E7" }, "em", 9], E: [{ 1: "E7", 4: "A7", 5: "H7" }, "em", 4], G: [{ 1: "G7", 4: "C7", 5: "D7" }, "em", 7] };

    // ---------- Bilder ----------
    // Ein Bild: Griffbild und/oder Notenzeile. noten: [["g"], ["a","c'"] …], tab: ["3-0", …], unten: Text je Note
    function bild(art, x) {
        var t = teileVon(art), z = [], enc = encodeURIComponent, zeile = "";
        if (t.noten || t.tab) {
            zeile = "s=gitarre&breite=" + x.breite + (x.takt ? "&m=" + x.takt : "") + (x.tonart ? "&tonart=" + x.tonart : "") + "&n=" + enc(x.n);
            if (t.tab) zeile += "&saiten=6&tab=" + enc(x.tab.join(",")) + (x.unten ? "&unter=" + enc(x.unten.join(",")) : "") + (t.noten ? "" : "&nurtab=1");
            else zeile += "&strecken=1" + (x.unten ? "&text=" + enc(x.unten.join(",")) : "");
        }
        if (t.griff) { z.push("griff: " + x.griff); if (zeile) z.push("  noten: " + zeile); }
        else z.push("noten: " + zeile);
        if (x.oben) z.push("  oben: " + x.oben);
        return z.join("\n");
    }
    function kopf(titel, art, spalten) {
        return ["titel: " + titel, "format: hoch", "autor: -", "fuss: CC BY-NC-SA 4.0 Marc Scheidegger"]
            .concat(teileVon(art).griff ? [] : ["raster: 1"], "spalten: " + spalten).join("\n");
    }
    function powerBild(id, art, text) {
        var p = POWER[id], s = p[1], b = p[2], t = [];
        for (var i = 6; i >= 1; i--) if (i !== s && i !== s - 1) t.push(i + "-0-x");
        var worte = text === "finger" ? [b ? "1" : "", b ? "3" : "1"] : text === "aus" ? ["", ""] : ["1", "5"];
        var punkt = function (saite, bund, farbe, w) { return saite + "-" + bund + "-" + farbe + (w ? "-" + w : ""); };
        t.push(punkt(s, b, "grund", worte[0]), punkt(s - 1, b + 2, "akk", worte[1]));
        return bild(art, {
            griff: "i=gitarre&buende=4" + (b > 1 ? "&ab=" + b : "") + "&t=" + t.join(","),
            n: p[3] + "+" + p[4] + "-1", tab: [s + "-" + b + "+" + (s - 1) + "-" + (b + 2)], breite: 130,
            oben: p[0] + " (" + (s === 6 ? "E" : "A") + "-Saite)"
        });
    }
    function toeneBild(liste, art, text, oben, breite, buende) {   // breite: für alle Bilder eines Blatts gleich, damit die Noten gleich gross sind
        var namen = liste.map(function (x) { return x[2]; });
        return bild(art, {
            griff: "i=gitarre&buende=" + (buende || 4) + "&t=" + liste.map(function (x) { return x[0] + "-" + x[1] + "-akk" + (text === "aus" ? "" : "-" + x[2].replace("'", "")); }).join(","),
            n: namen.map(function (x) { return x + "-4"; }).join(","), tab: liste.map(function (x) { return x[0] + "-" + x[1]; }),
            unten: text === "aus" ? null : namen.map(function (x) { return x.replace("'", ""); }), breite: breite, oben: oben
        });
    }
    // Griffbilder der offenen Akkorde wie im Formen-Blatt (Grundton mit Ring), dazu Saite → Bund
    function griffVon(akkord) {
        var zeile = /^griff: (.*)$/m.exec(F.quelle(new URLSearchParams("formen=akkorde&akkorde=" + akkord)))[1], bund = {}, grund = 0;
        new URLSearchParams(zeile).get("t").split(",").forEach(function (p) {
            var x = p.split("-"); if (x[2] === "x") return;
            bund[x[0]] = +x[1];
            if (/!$|^grund/.test(x[2])) grund = Math.max(grund, +x[0]);   // tiefster Grundton
        });
        return { zeile: zeile, bund: bund, bass: grund || Math.max.apply(null, Object.keys(bund).map(Number)) };
    }
    function zupfBild(akkord, muster, art) {
        var g = griffVon(akkord), m = MUSTER[muster] || MUSTER2[muster] || MUSTER3[muster], finger = m.folge.split(","), dauer = m.dauer || 8;
        // je Schlag die gezupften Saiten: «D» = Bass, «ZMR» = drei Saiten gleichzeitig (tief nach hoch)
        var p = finger.map(function (f) { return f.split("").map(function (x) { var s = FINGER_SAITE[x] || g.bass; return { s: s, b: g.bund[s] }; }); });
        var n = p.map(function (l) { return l.map(function (x) { return tonName(MIDI[x.s] + x.b); }).join("+"); }).map(function (x, i) { return x + "-" + (m.dauern ? m.dauern[i] : dauer); }), gruppen = [];
        for (var i = 0, g2 = 0; i < n.length; g2++) { var k = m.gruppen ? m.gruppen[g2] : m.balken || 1; gruppen.push(n.slice(i, i + k).join("_")); i += k; }
        return bild(art, { griff: g.zeile, n: gruppen.join(","), tab: p.map(function (l) { return l.map(function (x) { return x.s + "-" + x.b; }).join("+"); }), unten: finger, takt: m.takt, breite: 290, oben: akkord + " – " + m.name });
    }

    // ---------- Bilder der Stufe 2 ----------
    // Tonname für die Anzeige: hb → b, eb → es, gb → ges, Rest wie geschrieben
    function anzeige(n) { return n.replace(/'/g, "").replace(/^hb$/, "b").replace(/^Hb$/, "B").replace(/^([aeAE])b$/, "$1s").replace(/^([cdfgCDFG])b$/, "$1es"); }
    function tonVon(s, b, mitB) {   // Name des Tons auf Saite s, Bund b; mitB: b-Vorzeichen statt Kreuze (z. B. g-Moll)
        var n = tonName(MIDI[s] + b);
        if (!mitB || n.indexOf("#") < 0) return n;
        var h = tonName(MIDI[s] + b + 1); return h.replace(/^([a-hA-H])/, "$1b");
    }
    function griffBild(name, art, text) {   // Griff aus KLEIN
        var g = KLEIN[name], x = [], wurzel = null, t = [];
        g[0].split("").forEach(function (z, i) {
            var s = 6 - i; if (z === "x") { t.push(s + "-0-x"); return; }
            var midi = MIDI[s] + +z; if (wurzel === null) wurzel = midi % 12;   // tiefster Ton = Grundton
            x.push({ s: s, b: +z, midi: midi, f: g[1].charAt(i) });
        });
        x.forEach(function (p) { var w = text === "finger" ? p.f : text === "ton" ? anzeige(tonName(p.midi)) : ""; t.push(p.s + "-" + p.b + "-akk" + (p.midi % 12 === wurzel ? "!" : "") + (w ? "-" + w : "")); });
        var tief = Math.min.apply(null, x.map(function (p) { return p.b; }));
        return bild(art, { griff: "i=gitarre&buende=4" + (tief > 1 ? "&ab=" + tief : "") + "&t=" + t.map(encodeURIComponent).join(","),
            n: x.map(function (p) { return tonName(p.midi); }).join("+") + "-1", tab: [x.map(function (p) { return p.s + "-" + p.b; }).join("+")], breite: 130, oben: name });
    }
    function power3Bild(id, art, text) {
        var p = POWER3[id], s = p[1], b = p[2], t = [], x = [[s, b], [s - 1, b + 2], [s - 2, b + (s === 4 ? 3 : 2)]];   // zur h-Saite einen Bund mehr
        for (var i = 6; i >= 1; i--) if (i > s || i < s - 2) t.push(i + "-0-x");
        var worte = text === "finger" ? ["1", "3", "4"] : text === "aus" ? ["", "", ""] : ["1", "5", "8"];
        x.forEach(function (y, k) { t.push(y[0] + "-" + y[1] + (k === 1 ? "-akk" : "-grund") + (worte[k] ? "-" + worte[k] : "")); });
        return bild(art, { griff: "i=gitarre&buende=4" + (b > 1 ? "&ab=" + b : "") + "&t=" + t.join(","),
            n: x.map(function (y) { return tonVon(y[0], y[1]); }).join("+") + "-1", tab: [x.map(function (y) { return y[0] + "-" + y[1]; }).join("+")], breite: 130,
            oben: p[0] + " (" + id.charAt(0) + "-Saite)" });
    }
    function lageToene(ton) {   // alle Töne der Dur-Tonleiter in der 1. Lage: je Saite Bund 0–4, ohne Töne der nächsten leeren Saite
        var l = LEITER[ton], x = [];
        for (var s = 6; s >= 1; s--) for (var b = 0; b <= 4; b++) {
            var midi = MIDI[s] + b, i = DUR.indexOf((midi - l[0] + 12) % 12);
            if (i < 0 || (s > 1 && midi >= MIDI[s - 1])) continue;
            var st = (l[1] + i) % 7, vz = ((midi - STAMMTON[st]) % 12 + 18) % 12 - 6, o = Math.floor((midi - vz) / 12) - 1, n = BUCHST.charAt(st);
            x.push({ s: s, b: b, i: i, roh: o <= 2 ? n.toUpperCase() : n + "'".repeat(o - 3), vz: vz });   // roh: ohne Vorzeichen, die stehen in der Tonart
        }
        return x;
    }
    function leiterBild(ton, umfang, art, text) {
        var x = lageToene(ton);
        if (umfang === "grund") {   // vom tiefsten bis zum höchsten Grundton
            var g = x.map(function (p, k) { return p.i === 0 ? k : -1; }).filter(function (k) { return k >= 0; });
            x = x.slice(g[0], g[g.length - 1] + 1);
        }
        var wort = function (p) { return text === "aus" ? "" : text === "zahl" ? String(p.i + 1) : anzeige(p.roh.charAt(0) + (p.vz > 0 ? "#" : p.vz < 0 ? "b" : "")); };
        return bild(art, { griff: "i=gitarre&buende=4&t=" + x.map(function (p) { var w = wort(p); return p.s + "-" + p.b + "-" + DUR_FARBE[p.i] + (w ? "-" + encodeURIComponent(w) : ""); }).join(","),
            tonart: LEITER[ton][2], n: x.map(function (p) { return p.roh + "-4"; }).join(","), tab: x.map(function (p) { return p.s + "-" + p.b; }),
            unten: text === "aus" ? null : x.map(wort), breite: 600, oben: ton + "-Dur" });
    }
    function pentaBild(form, h, sicht, art, text, oben, mitB) {   // h = Halbton des Moll-Grundtons; sicht: moll | dur
        var f = PENTA[form], r = (h - MIDI[f.g] % 12 + 12) % 12, x = [];
        f.p.forEach(function (b, k) { b.forEach(function (d) { var s = 6 - k; x.push({ s: s, b: r + d, i: (MIDI[s] + r + d - h) % 12 }); }); });
        var zahl = sicht === "dur" ? ZAHL_DUR : ZAHL_MOLL;
        var wort = function (p) { return text === "aus" ? "" : text === "zahl" ? zahl[p.i] : anzeige(tonVon(p.s, p.b, mitB)); };
        return bild(art, { griff: "i=gitarre&buende=4" + (r > 1 ? "&ab=" + r : "") + "&t=" + x.map(function (p) { var w = wort(p); return p.s + "-" + p.b + "-" + (zahl[p.i] === "1" ? "akk!" : "penta") + (w ? "-" + encodeURIComponent(w) : ""); }).join(","),
            n: x.map(function (p) { return tonVon(p.s, p.b, mitB) + "-4"; }).join(","), tab: x.map(function (p) { return p.s + "-" + p.b; }),
            unten: text === "aus" ? null : x.map(wort), breite: 440, oben: oben });
    }
    // fertige Bilder aus dem Formen-Blatt ohne dessen Kopf
    function formenBilder(liste, art, text) {
        return F.quelle(new URLSearchParams({ formen: "akkorde", akkorde: liste.join(","), zahlen: text, noten: art })).split("\n").filter(function (z) { return /^(griff|noten|\s)/.test(z); }).join("\n");
    }
    function bluesBlatt(w) {
        var b = BLUES[w.ton], akk = b[0], z = [];
        if (w.takt) return kopf("Blues", w.noten, 1) + "\n" + formenBilder([akk[BLUES_TAKTE[w.takt - 1]]], w.noten, "finger");   // Karte: Akkord eines Takts
        for (var i = 0; i < 12; i += 4) z.push("noten: s=rhythmus&kopf=strich&breite=620&strecken=1" + (i ? "" : "&m=4/4") + "&ende=" + (i === 8 ? "|]" : "|") +
            "&n=" + [0, 1, 2, 3].map(function () { return "4,4,4,4"; }).join(",|,") + "&oben=" + BLUES_TAKTE.slice(i, i + 4).map(function (s) { return akk[s] + ",,,"; }).join(","));
        return kopf("Blues mit 12 Takten in " + w.ton, w.noten, 1) + "\n" + z.join("\n") + "\nspalten: 3\n" + formenBilder([akk[1], akk[4], akk[5]], w.noten, "finger") +
            "\nspalten: 2\n" + pentaBild(b[1], b[2], "moll", w.noten, "zahl", w.ton + "-Moll-Pentatonik zum Improvisieren (" + PENTA[b[1]].name + ")", w.ton === "G");
    }
    function bluesIreal(w) {   // zwölf Takte als Wiederholung, Schreibweise wie KADENZ.ireal
        var akk = BLUES[w.ton][0], vor = "", t = BLUES_TAKTE.map(function (s) { var a = akk[s].replace("H", "B"), x = a === vor ? "x" : a; vor = a; return x; });
        return "irealbook://" + ["Blues in " + w.ton, "Scheidegger Marc", "Medium Swing", w.ton, "", "T44{" + t.join(" |") + " }"].map(encodeURIComponent).join("=");
    }

    // ---------- Stufe 3: Formen auf dem ganzen Griffbrett ----------
    // Grundtöne: Halbton und Buchstabe (0 = c)
    var WURZEL = { C: [0, 0], Cis: [1, 0], Des: [1, 1], D: [2, 1], Dis: [3, 1], Es: [3, 2], E: [4, 2], F: [5, 3], Fis: [6, 3], Ges: [6, 4], G: [7, 4], Gis: [8, 4], As: [8, 5], A: [9, 5], B: [10, 6], H: [11, 6] };
    var PC_NAME = ["C", "Des", "D", "Es", "E", "F", "Ges", "G", "As", "A", "B", "H"];
    var GRAD = { "1": 0, "2": 1, "b3": 2, "3": 2, "4": 3, "b5": 4, "5": 4, "#5": 4, "b6": 5, "6": 5, "b7": 6, "7": 6 };   // Buchstabe über dem Grundton
    // Halbtöne über dem Grundton → Zahl
    var IONISCH = { 0: "1", 2: "2", 4: "3", 5: "4", 7: "5", 9: "6", 11: "7" }, AEOLISCH = { 0: "1", 2: "2", 3: "b3", 5: "4", 7: "5", 8: "b6", 10: "b7" };
    var MIXOLYDISCH = { 0: "1", 2: "2", 4: "3", 5: "4", 7: "5", 9: "6", 10: "b7" };
    var MOLLFORM = { C: "Am", A: "Gm", G: "Em", E: "Dm", D: "Cm" };          // dieselben Töne: Form der Dur-Parallele → Moll-Form
    var DOMFORM = { C: "E", A: "D", G: "C", E: "A", D: "G" };                // Form des Dominantakkords → Form der Tonart (G7 als E-Form liegt in C-Dur, A-Form)
    var FORMEN5 = ["C", "A", "G", "E", "D"];
    var TONPAAR = { C: ["C-Dur / Am", 0, "C", "A", "Am"], G: ["G-Dur / Em", 7, "G", "E", "Em"], D: ["D-Dur / Hm", 2, "D", "H", "Hm"], A: ["A-Dur / Fism", 9, "A", "Fis", "Fism"], F: ["F-Dur / Dm", 5, "F", "D", "Dm"],
        E: ["E-Dur / Cism", 4, "E", "Cis", "Cism"], H: ["H-Dur / Gism", 11, "H", "Gis", "Gism"], Fis: ["Fis-Dur / Dism", 6, "Fis", "Dis", "Dism"], B: ["B-Dur / Gm", 10, "B", "G", "Gm"], Es: ["Es-Dur / Cm", 3, "Es", "C", "Cm"], As: ["As-Dur / Fm", 8, "As", "F", "Fm"], Des: ["Des-Dur / Bm", 1, "Des", "B", "Bm"] };
    var AUSWAHL = ["C", "G", "D", "A", "F"];   // Tonarten auf stufen.html; der Baukasten bietet alle an
    function mod12(x) { return ((x % 12) + 12) % 12; }
    // Tonname mit richtigem Buchstaben, z. B. (63, 2) → eb'
    function geschrieben(midi, st) {
        var vz = mod12(midi - STAMMTON[st] + 6) - 6;
        if (Math.abs(vz) > 1) { st = (st + (vz > 0 ? 1 : 6)) % 7; vz = mod12(midi - STAMMTON[st] + 6) - 6; }   // statt Doppelkreuz oder Doppel-b der gleiche Ton einfacher geschrieben
        var o = Math.floor((midi - vz) / 12) - 1, n = BUCHST.charAt(st), z = vz > 0 ? "#" : vz < 0 ? "b" : "";
        return o <= 2 ? n.toUpperCase() + z : n + z + "'".repeat(o - 3);
    }
    // alle Töne der Dur-Tonleiter einer CAGED-Form aus Marcs Fingersatz-System, h = Halbton der Tonart
    function formToene(form, h) {
        var zeile = /^griff: (.*)$/m.exec(F.quelle(new URLSearchParams({ formen: "system", form: form, ton: PC_NAME[h], zeilen: 0 })))[1];
        var l = new URLSearchParams(zeile).get("t").split(",").map(function (p) { var x = p.split("-"); return { s: +x[0], b: +x[1] }; });
        return l;
    }
    function tief(l) {   // so tief wie möglich auf dem Hals, aber nie unter die leere Saite
        var min = Math.min.apply(null, l.map(function (p) { return p.b; })), d = min < 0 ? 12 : min >= 12 ? -12 : 0;
        return l.map(function (p) { return Object.assign({}, p, { b: p.b + d }); });
    }
    // Töne [{ s, b, z (Zahl), farbe }] als Bild. x: art, text (zahl|ton|aus), wurzel, oben, breite; akkord: Zusammenklang statt Folge; stumm: übrige Saiten ×
    function tonBild(l, x) {
        var st = WURZEL[x.wurzel][1];
        l = tief(l).map(function (p) { var m = MIDI[p.s] + p.b; return Object.assign(p, { midi: m, name: geschrieben(m, (st + GRAD[p.z]) % 7) }); }).sort(function (a, b) { return a.midi - b.midi; });
        var wort = function (p) { return p.wort !== undefined && x.text === "finger" ? p.wort : x.text === "aus" ? "" : x.text === "ton" ? anzeige(p.name) : p.z; };
        var bund = l.map(function (p) { return p.b; }), min = Math.min.apply(null, bund), max = Math.max.apply(null, bund), ab = max <= 4 || min < 2 ? 1 : min;
        var t = l.map(function (p) { var w = wort(p); return p.s + "-" + p.b + "-" + p.farbe + (w ? "-" + encodeURIComponent(w) : ""); });
        if (x.stumm) for (var s = 6; s >= 1; s--) if (!l.some(function (p) { return p.s === s; })) t.push(s + "-0-x");
        var tab = l.map(function (p) { return p.s + "-" + p.b; });
        return bild(x.art, { griff: "i=gitarre&buende=" + Math.max(4, max - ab + 1) + (ab > 1 ? "&ab=" + ab : "") + (x.sw ? "&sw=1" : "") + "&t=" + t.join(","),
            n: x.akkord ? l.map(function (p) { return p.name; }).join("+") + "-1" : l.map(function (p) { return p.name + "-4"; }).join(","),
            tab: x.akkord ? [tab.join("+")] : tab, unten: x.text === "aus" || x.akkord ? null : l.map(wort), breite: x.breite, oben: x.oben });
    }
    // Tonleiter oder Pentatonik einer Form. key = Halbton der Dur-Tonart; Farben nach der Tonart: Pentatonik hell, 4 grün, 7 rot
    function skalaBild(form, key, x) {
        var w = WURZEL[x.wurzel][0], l = formToene(form, key).map(function (p) {
            var pc = mod12(MIDI[p.s] + p.b), h = mod12(pc - key); p.h = h; p.z = x.zahlen[mod12(pc - w)];
            p.farbe = x.farbe ? x.farbe(p.z) : p.z === "1" ? "akk!" : h === 5 ? "gleit" : h === 11 ? "leit" : "penta"; return p;
        });
        return tonBild(l.filter(function (p) { return (!x.penta || (p.h !== 5 && p.h !== 11)) && (!x.saiten || x.saiten.indexOf(p.s) >= 0); }), x);   // saiten: "321" = nur diese
    }
    function dominantFarbe(z) { return z === "1" ? "leit!" : z === "b7" ? "gleit" : z === "3" || z === "5" ? "leit" : "hellrot"; }   // wie 5⁷ auf dem Kadenz-Blatt
    function sichten(w) { return w.sicht === "beide" ? ["dur", "moll"] : [w.sicht]; }
    function formenBlatt(titel, w, penta) {   // Themen penta3 und leiter3: je Form ein Bild, bei «beide» Dur und Moll nebeneinander
        var p = TONPAAR[w.ton], l = [], arten = { dur: penta ? "Dur-Pentatonik" : "Ionisch (Dur)", moll: penta ? "Moll-Pentatonik" : "Äolisch (Moll)" };
        w.form.forEach(function (f) { sichten(w).forEach(function (s) {
            l.push(skalaBild(f, p[1], { art: w.noten, text: w.text, penta: penta, saiten: w.saiten, wurzel: s === "dur" ? p[2] : p[3], zahlen: s === "dur" ? IONISCH : AEOLISCH, breite: penta ? 300 : 400,
                oben: (s === "dur" ? p[2] + "-Dur, " + f : p[4] + ", " + MOLLFORM[f]) + "-Form" }));
        }); });
        var name = w.sicht === "beide" ? p[0] : w.sicht === "dur" ? p[2] + "-Dur" : p[4];
        return kopf(titel + " " + name + (w.sicht === "beide" ? "" : " – " + arten[w.sicht]), w.noten, l.length > 1 ? 2 : 1) + "\n" + l.join("\n");
    }
    function formKarten(w, wort) {
        var l = [];
        w.form.forEach(function (f) { sichten(w).forEach(function (s) { var p = TONPAAR[w.ton];
            l.push({ aufgabe: wort, frage: s === "dur" ? p[2] + "-Dur in der " + f + "-Form" : p[4] + " in der " + MOLLFORM[f] + "-Form", zeige: { form: [f], sicht: s } }); }); });
        return l;
    }
    // Dreiklangsarpeggio: Dur und Moll aus der Form, übermässig und vermindert daraus mit verschobener Quinte
    var DREIKLANG = { dur: ["", [0, 4, 7], ["1", "3", "5"]], moll: ["m", [0, 3, 7], ["1", "b3", "5"]], aug: ["+", [0, 4, 7], ["1", "3", "#5"]], dim: ["°", [0, 3, 7], ["1", "b3", "b5"]] };
    function arpBild(form, ton, art, w) {
        var a = DREIKLANG[art], h = WURZEL[ton][0], moll = art === "moll" || art === "dim", l = [];
        formToene(form, moll ? mod12(h + 3) : h).forEach(function (p) {
            var i = a[1].indexOf(mod12(MIDI[p.s] + p.b - h)); if (i < 0) return;
            if (i === 2) p.b += art === "aug" ? 1 : art === "dim" ? -1 : 0;
            p.z = a[2][i]; p.farbe = i === 0 ? "akk!" : "akk"; l.push(p);
        });
        return tonBild(l, { art: w.noten, text: w.text, wurzel: ton, breite: 260, oben: ton + a[0] + ", " + (moll ? MOLLFORM[form] : form) + "-Form" });
    }
    // Dreiklänge auf drei benachbarten Saiten in allen Umkehrungen, vom tiefsten Griff an
    var SAITENGRUPPE = { "123": ["g-, h- und e-Saite", 3], "234": ["d-, g- und h-Saite", 4], "345": ["A-, d- und g-Saite", 5], "456": ["E-, A- und d-Saite", 6] };
    var UMKEHRUNG = ["Grundstellung", "1. Umkehrung", "2. Umkehrung"];
    function dreiklangBilder(ton, art, gruppe, w, nur) {
        var a = DREIKLANG[art], h = WURZEL[ton][0], g = SAITENGRUPPE[gruppe], l = [0, 1, 2].map(function (u) {
            var vorher = -1, p = [0, 1, 2].map(function (k) {
                var i = (u + k) % 3, s = g[1] - k, m = MIDI[s] + mod12(h + a[1][i] - MIDI[s]) - 12;
                while (m <= vorher || k === 0 && m < MIDI[s]) m += 12;
                vorher = m; return { s: s, b: m - MIDI[s], z: a[2][i], farbe: i === 0 ? "akk!" : "akk" };
            });
            return { u: u, p: tief(p) };
        });
        l.sort(function (x, y) { return Math.min.apply(null, x.p.map(function (q) { return q.b; })) - Math.min.apply(null, y.p.map(function (q) { return q.b; })); });
        return l.filter(function (x) { return !nur || x.u === nur - 1; }).map(function (x) {
            return tonBild(x.p, { art: w.noten, text: w.text, wurzel: ton, breite: 130, akkord: true, stumm: true, oben: ton + a[0] + ", " + UMKEHRUNG[x.u] + " / " + g[0] });
        });
    }
    // Oktavgriffe: Grundton auf Saite s, Oktave zwei Saiten höher (d- und g-Saite: ein Bund mehr)
    var OKTAVE = { "6": 2, "5": 2, "4": 3, "3": 3 };
    function oktavBild(ton, s, w) {
        var b = mod12(WURZEL[ton][0] - MIDI[s]), d = OKTAVE[s], f = b ? ["1", d === 2 ? "3" : "4"] : ["", String(d)];
        return tonBild([{ s: +s, b: b, z: "1", farbe: "akk!", wort: f[0] }, { s: +s - 2, b: b + d, z: "1", farbe: "akk", wort: f[1] }],
            { art: w.noten, text: w.text, wurzel: ton, breite: 130, akkord: true, stumm: true, oben: ton + " – " + SAITEN2[s] });
    }
    function halsBild(w, s) {   // Griffbild des ganzen Halses, Bund 0 bis 15
        var p = TONPAAR[w.ton], wz = s === "dur" ? p[2] : p[3], zahlen = s === "dur" ? IONISCH : AEOLISCH, t = [];
        for (var sa = 1; sa <= 6; sa++) for (var b = 0; b <= 15; b++) {
            var m = MIDI[sa] + b, h = mod12(m - p[1]), z = zahlen[mod12(m - WURZEL[wz][0])];
            if (!z || (w.skala === "penta" && (h === 5 || h === 11))) continue;
            var wort = w.text === "aus" ? "" : w.text === "zahl" ? z : anzeige(geschrieben(m, (WURZEL[wz][1] + GRAD[z]) % 7));
            t.push(sa + "-" + b + "-" + (z === "1" ? "akk!" : h === 5 ? "gleit" : h === 11 ? "leit" : "penta") + (wort ? "-" + encodeURIComponent(wort) : ""));
        }
        return "griff: i=hals&t=" + t.join(",") + "\n  oben: " + (s === "dur" ? p[2] + "-Dur" : p[4]);
    }
    // Stuhlform: 1 2 3 auf einer Saite, 5 6 auf der nächsten, dann wieder von vorn. b = Bund der ersten 1; mit der h-Saite rutscht alles einen Bund höher
    var STUHL = { "6": [[6, [0, 2, 4]], [5, [2, 4]], [4, [2, 4, 6]], [3, [4, 6]], [2, [5, 7, 9]], [1, [7, 9]]],
                  "5": [[6, [0, 2]], [5, [0, 2, 4]], [4, [2, 4]], [3, [2, 4, 6]], [2, [5, 7]], [1, [5, 7, 9]]] };
    function stuhlBild(w, start, sicht) {
        var p = TONPAAR[w.ton], b = mod12(p[1] - MIDI[start]), wz = sicht === "dur" ? p[2] : p[3], zahlen = sicht === "dur" ? IONISCH : AEOLISCH, l = [];
        // Jeder Stuhl liegt auf zwei Saiten (1 2 3, dann 5 6). Abwechselnd schwarz und weiss, damit man sie auseinanderhält
        var schwarz = start === "6";
        STUHL[start].forEach(function (x) {
            var s = x[0], lehne = x[1].length === 3, f;
            if (lehne && s < +start) schwarz = !schwarz; else if (lehne) schwarz = true;
            f = schwarz ? "schwarz" : "weiss";
            x[1].forEach(function (d) { var z = zahlen[mod12(MIDI[s] + b + d - WURZEL[wz][0])]; l.push({ s: s, b: b + d, z: z, farbe: f + (z === "1" ? "!" : "") }); });
        });
        return tonBild(l, { art: w.noten, text: w.text, wurzel: wz, breite: 620, sw: true, oben: (sicht === "dur" ? p[2] + "-Dur" : p[4]) + ", Start auf der " + (start === "6" ? "E-Saite" : "A-Saite, vorher 5 6 auf der E-Saite") });
    }
    // Stammtöne in der II. Lage; E und F liegen darunter und werden mit leerer Saite und im 1. Bund gespielt
    var TOENE3 = [[6, 0], [6, 1], [6, 3], [6, 5], [5, 2], [5, 3], [5, 5], [4, 2], [4, 3], [4, 5], [3, 2], [3, 4], [3, 5], [2, 3], [2, 5], [2, 6], [1, 3], [1, 5]];
    function leseBlatt(liste, buende, titel, w) {   // Stammtöne je Saite und alle zusammen (Themen toene2 und lage2); t0, t1 … = einzelne Karte
        var alle = liste.map(function (x) { return [x[0], x[1], tonVon(x[0], x[1])]; }), m = /^t(\d+)$/.exec(w.wahl[0]);
        if (m) return kopf("Stammtöne", w.noten, 1) + "\n" + toeneBild([alle[+m[1]]], w.noten, w.text, w.text === "aus" ? "" : anzeige(alle[+m[1]][2]) + " – " + SAITEN2[alle[+m[1]][0]], 150, buende);
        var einzeln = w.wahl.filter(function (s) { return s !== "alle"; });
        var z = einzeln.map(function (s) { return toeneBild(alle.filter(function (x) { return x[0] === +s; }), w.noten, w.text, SAITEN2[s], 200, buende); });
        if (w.wahl.length > einzeln.length) z.push("spalten: 1", toeneBild(alle, w.noten, w.text, "alle Saiten", 620, buende));
        return kopf(titel, w.noten, Math.min(3, einzeln.length) || 1) + "\n" + z.join("\n");
    }
    function leseKarten(liste, w) {
        return liste.map(function (x, i) { return { i: i, s: String(x[0]) }; }).filter(function (x) { return w.wahl.indexOf("alle") >= 0 || w.wahl.indexOf(x.s) >= 0; })
            .map(function (x) { return { aufgabe: "Wie heisst dieser Ton? Spiele ihn.", frage: "", vorher: { wahl: ["t" + x.i], text: "aus", noten: "nurnoten" }, zeige: { wahl: ["t" + x.i], text: "ton", noten: "tab" } }; });
    }
    var LESEFELDER = [{ id: "wahl", name: "Saiten", viele: true, werte: [["6", "E-Saite"], ["5", "A-Saite"], ["4", "d-Saite"], ["3", "g-Saite"], ["2", "h-Saite"], ["1", "e-Saite"], ["alle", "alle zusammen"]] },
                      { id: "text", name: "Tonnamen", werte: [["ton", "zeigen"], ["aus", "weglassen (zum Ausfüllen)"]] }];
    // Folkpicking (d = Wechselbass auf der d-Saite) und kombinierte Zupfmuster; dauern: Notenwert je Schlag, gruppen: Töne je Balken
    var MUSTER3 = {
        folk: { name: "Folkpicking", takt: "4/4", folge: "D,M,d,Z,D,M,d,Z", balken: 4 },
        folk2: { name: "Folkpicking mit Melodieton", takt: "4/4", folge: "DR,M,d,Z,D,M,d,Z", balken: 4 },
        kombi: { name: "D Z M R + D ZMR", takt: "4/4", folge: "D,Z,M,R,D,ZMR", dauern: [8, 8, 8, 8, 4, 4], gruppen: [4, 1, 1] }
    };
    // Begleitmuster nach Stil: Rhythmus, Anschlag (d = ab, u = auf), Zählen; x = gedämpft
    var STIL = {
        funk1: ["Funk: Scratch 1", "16_x16_x16_16,x16_16_x16_x16,16_x16_x16_16,x16_16_x16_x16", "du", "1,,und,,2,,und,,3,,und,,4,,und,"],
        funk2: ["Funk: Scratch 2", "x16_x16_16_x16,x16_x16_16_x16,x16_x16_16_x16,x16_x16_16_x16", "du", "1,,und,,2,,und,,3,,und,,4,,und,"],
        reggae: ["Reggae: 2 und 4", "z4,4,z4,4", "-d-d", "1,2,3,4"],
        shuffle: ["Blues: Shuffle", "3:4_8,3:4_8,3:4_8,3:4_8", "du", "1,und,2,und,3,und,4,und"],
        country: ["Country: Bass und Akkord", "4,8_8,4,8_8", "dduddu", "1,2,und,3,4,und", "D,zmr,zmr,D,zmr,zmr"]
    };
    function stilBild(id, tabelle) {   // tabelle: STIL (Standard), GROOVE oder UNGERADE; freiwillig s[4] Finger, s[5] Dynamik, s[6] Taktart
        var s = (tabelle || STIL)[id], n = s[1].split(/[_,]/).filter(function (x) { return x !== "|"; }).length, sch = [];
        for (var i = 0; i < n; i++) sch.push(s[2].charAt(i % s[2].length).replace("-", ""));
        return "noten: s=rhythmus&m=" + (s[6] || "4/4") + "&breite=" + (n > 9 ? 520 : tabelle ? 420 : /\|/.test(s[1]) || n > 8 ? 400 : 300) + "&n=" + s[1] + "&ende=|]&schlag=" + sch.join(",") + (s[4] ? "&finger=" + s[4] : "") + (s[5] ? "&dyn=" + s[5] : "") + "&zahl=" + s[3] + "\n  kasten: " + s[0];
    }

    // ---------- Stufe 5: Vierklänge, Modi, Chromatik ----------
    Object.assign(GRAD, { "#4": 3, "b2": 1, "bb7": 6, "b9": 1, "9": 1, "#9": 1, "11": 3, "13": 5 });
    var GRUND7 = ["C", "D", "E", "F", "G", "A", "H"];
    // Vierklänge: Zeichen, Halbtöne über dem Grundton, Zahlen
    var VIERKLANG = { maj7: ["maj7", [0, 4, 7, 11], ["1", "3", "5", "7"]], "7": ["7", [0, 4, 7, 10], ["1", "3", "5", "b7"]], m7: ["m7", [0, 3, 7, 10], ["1", "b3", "5", "b7"]],
        m7b5: ["m7b5", [0, 3, 6, 10], ["1", "b3", "b5", "b7"]], dim7: ["°7", [0, 3, 6, 9], ["1", "b3", "b5", "bb7"]], aug7: ["7#5", [0, 4, 8, 10], ["1", "3", "#5", "b7"]],
        aug: ["+", [0, 4, 8], ["1", "3", "#5"]], dim: ["°", [0, 3, 6], ["1", "b3", "b5"]] };   // die letzten zwei sind Dreiklänge
    var VIERFELD = function (l, start) { return { id: "arten", name: "Art", viele: true, werte: l.map(function (k) { return [k, VIERKLANG[k][0]]; }), start: start }; };
    // Akkord aus Vierklangstönen: saiten von tief nach hoch, folge = welcher Akkordton (0 = Grundton) auf welcher Saite; jede Stimme liegt so nah wie möglich über der vorigen
    function stapel(ton, art, saiten, folge) {
        var a = VIERKLANG[art], h = WURZEL[ton][0], vor = -1;
        return tief(folge.map(function (i, k) {
            var s = saiten[k], m = MIDI[s] + mod12(h + a[1][i] - MIDI[s]); if (vor >= 0) m = vor + 1 + mod12(h + a[1][i] - vor - 1);
            vor = m; return { s: s, b: m - MIDI[s], z: a[2][i], farbe: i === 0 ? "akk!" : "akk" };
        }));
    }
    function tiefster(l) { return Math.min.apply(null, l.map(function (p) { return p.b; })); }
    function griffTon(l, w, ton, oben) { return tonBild(l, { art: w.noten, text: w.text, wurzel: ton, breite: 150, akkord: true, stumm: true, oben: oben }); }
    // Shell Voicings: Grundton, 3 und 7. Grundton auf der E-Saite: 1 7 3 auf E, d, g; auf der A-Saite: 1 3 7 auf A, d, g
    var SHELL = { "6": [[6, 4, 3], [0, 3, 1]], "5": [[5, 4, 3], [0, 1, 3]] };
    function shell(ton, art, s) { return stapel(ton, art, SHELL[s][0], SHELL[s][1]); }
    // Kadenz: Stufe → [Halbtöne über der Tonart, Akkordart, Buchstaben über der Tonart]
    var STUFE7 = { "1maj7": [0, "maj7", 0], "2m7": [2, "m7", 1], "3m7": [4, "m7", 2], "37": [4, "7", 2], "4maj7": [5, "maj7", 3], "57": [7, "7", 4], "6m7": [9, "m7", 5], "67": [9, "7", 5], "17": [0, "7", 0], "7m7b5": [11, "m7b5", 6] };
    function akkordTon(ton, stufe) {   // Grundton des Akkords mit richtigem Buchstaben, z. B. As-Dur, 2m7 → B
        var x = STUFE7[stufe], h = mod12(WURZEL[ton][0] + x[0]), st = (WURZEL[ton][1] + x[2]) % 7;
        return Object.keys(WURZEL).filter(function (k) { return WURZEL[k][0] === h && WURZEL[k][1] === st; })[0] || Object.keys(WURZEL).filter(function (k) { return WURZEL[k][0] === h; })[0];
    }
    function shellKadenz(w, start) {   // 2m7 57 1maj7: der Grundton wechselt zwischen E- und A-Saite, die anderen Finger bewegen sich kaum
        var vor = null;
        return ["2m7", "57", "1maj7"].map(function (st, i) {
            var ton = akkordTon(w.ton, st), art = STUFE7[st][1], l = shell(ton, art, (i % 2 === 0) === (start === "6") ? "6" : "5");
            if (vor !== null) { var t = tiefster(l), d = t - vor > 6 ? -12 : vor - t > 6 ? 12 : 0; if (t + d >= 0) l.forEach(function (p) { p.b += d; }); }
            vor = tiefster(l); return { l: l, ton: ton, name: ton + VIERKLANG[art][0], stufe: st };
        });
    }
    // Drop 3: aus dem engen Akkord wandert die dritte Stimme von oben eine Oktave tiefer; Zeile = Umkehrung (Basston 1, 3, 5, 7)
    var DROP3 = [[0, 3, 1, 2], [1, 0, 2, 3], [2, 1, 3, 0], [3, 2, 0, 1]], DROP3_SAITEN = { "6": [6, 4, 3, 2], "5": [5, 3, 2, 1] };
    var LAGE4 = ["Grundstellung", "1. Umkehrung", "2. Umkehrung", "3. Umkehrung"];
    function umkehrungen(ton, art, saiten, folgen, w, nur) {   // vom tiefsten Griff an
        return folgen.map(function (f, u) { return { u: u, l: stapel(ton, art, saiten, f) }; }).sort(function (a, b) { return tiefster(a.l) - tiefster(b.l); })
            .filter(function (x) { return !nur || x.u === nur - 1; }).map(function (x) { return griffTon(x.l, w, ton, ton + VIERKLANG[art][0] + " / " + LAGE4[x.u]); });
    }
    // Vermindert und übermässig: Dreiklänge auf g-, h- und e-Saite, m7b5 mit Grundton auf A und E, °7 in allen vier Lagen
    var DIMAUG = { aug: "+", dim: "°", m7b5: "m7b5", dim7: "°7" };
    function dimAugBilder(ton, art, w) {
        if (art === "aug" || art === "dim") return umkehrungen(ton, art, [3, 2, 1], [[0, 1, 2], [1, 2, 0], [2, 0, 1]], w);
        if (art === "dim7") return umkehrungen(ton, art, [5, 4, 3, 2], [[0, 2, 3, 1], [1, 3, 0, 2], [2, 0, 1, 3], [3, 1, 2, 0]], w);
        return [griffTon(stapel(ton, art, [5, 4, 3, 2], [0, 2, 3, 1]), w, ton, ton + "m7b5 / Grundton A-Saite"), griffTon(stapel(ton, art, [6, 4, 3, 2], [0, 3, 1, 2]), w, ton, ton + "m7b5 / Grundton E-Saite")];
    }
    // Akkorde mit Optionstönen: je Ton [Saite, Bünde über dem Grundton, Zahl]. Quinte (und bei 11 und 13 die 9) weggelassen
    var OPTION = {
        "9": [[5, 0, "1"], [4, -1, "3"], [3, 0, "b7"], [2, 0, "9"]], maj9: [[5, 0, "1"], [4, -1, "3"], [3, 1, "7"], [2, 0, "9"]], m9: [[5, 0, "1"], [4, -2, "b3"], [3, 0, "b7"], [2, 0, "9"]],
        "6/9": [[5, 0, "1"], [4, -1, "3"], [3, -1, "6"], [2, 0, "9"]], "7b9": [[5, 0, "1"], [4, -1, "3"], [3, 0, "b7"], [2, -1, "b9"]], "7#9": [[5, 0, "1"], [4, -1, "3"], [3, 0, "b7"], [2, 1, "#9"]],
        m11: [[6, 0, "1"], [4, 0, "b7"], [3, 0, "b3"], [2, -2, "11"]], "13": [[6, 0, "1"], [4, 0, "b7"], [3, 1, "3"], [2, 2, "13"]], maj13: [[6, 0, "1"], [4, 1, "7"], [3, 1, "3"], [2, 2, "13"]]
    };
    function optionBild(ton, art, w) {
        var o = OPTION[art], b = mod12(WURZEL[ton][0] - MIDI[o[0][0]]);
        return griffTon(o.map(function (x) { return { s: x[0], b: b + x[1], z: x[2], farbe: x[2] === "1" ? "akk!" : /9|11|13|^6$/.test(x[2]) ? "orange" : "akk" }; }), w, ton, ton + art);
    }
    // Ton einer Form um einen Halbton verschieben. Liegt er danach neben der Form, wandert er auf die Nachbarsaite, wenn er dort in der Lage liegt
    function verschieben(l) {   // l: Töne mit d = Verschiebung in Halbtönen
        var alt = l.map(function (p) { return p.b; }), min = Math.min.apply(null, alt), max = Math.max.apply(null, alt);
        l.forEach(function (p) {
            var b = p.b + (p.d || 0), m = MIDI[p.s] + b, n = b < min ? p.s + 1 : b > max ? p.s - 1 : 0;
            if (n >= 1 && n <= 6 && m - MIDI[n] >= min && m - MIDI[n] <= max) { p.s = n; p.b = m - MIDI[n]; } else p.b = b;
        });
        return l;
    }
    // Vierklangsarpeggio aus der Dur- oder Mollform, die übrigen Arten mit verschobenen Tönen
    var ARP4 = { maj7: ["dur", {}], "7": ["dur", { 3: -1 }], aug7: ["dur", { 2: 1, 3: -1 }], m7: ["moll", {}], m7b5: ["moll", { 2: -1 }], dim7: ["moll", { 2: -1, 3: -1 }] };
    function arp4Bild(form, ton, art, w) {
        var a = VIERKLANG[art], r = ARP4[art], moll = r[0] === "moll", roh = moll ? [0, 3, 7, 10] : [0, 4, 7, 11], h = WURZEL[ton][0], l = [];
        formToene(form, moll ? mod12(h + 3) : h).forEach(function (p) {
            var i = roh.indexOf(mod12(MIDI[p.s] + p.b - h)); if (i < 0) return;
            p.d = r[1][i] || 0; p.z = a[2][i]; p.farbe = i === 0 ? "akk!" : "akk"; l.push(p);
        });
        return tonBild(verschieben(l), { art: w.noten, text: w.text, wurzel: ton, breite: 300, oben: ton + a[0] + ", " + (moll ? MOLLFORM[form] : form) + "-Form" });
    }
    // Kirchentonarten: Name, Halbton des Grundtons in der Dur-Tonleiter, Zahlen, Töne im Unterschied zu Dur oder Moll, Begleitung
    var MODUS = {
        dorisch: ["Dorisch", 2, ["1", "2", "b3", "4", "5", "6", "b7"], ["6"], "Moll mit 6 statt b6", ["m7", 5, "7"]],
        lydisch: ["Lydisch", 5, ["1", "2", "3", "#4", "5", "6", "7"], ["#4"], "Dur mit #4 statt 4", ["maj7", 2, ""]],
        mixo: ["Mixolydisch", 7, ["1", "2", "3", "4", "5", "6", "b7"], ["b7"], "Dur mit b7 statt 7", ["7", 10, ""]],
        phrygisch: ["Phrygisch", 4, ["1", "b2", "b3", "4", "5", "b6", "b7"], ["b2"], "Moll mit b2 statt 2", ["m", 1, ""]],
        lokrisch: ["Lokrisch", 11, ["1", "b2", "b3", "4", "b5", "b6", "b7"], ["b2", "b5"], "Moll mit b2 und b5", ["m7b5", 0, ""]],
        ionisch: ["Ionisch", 0, ["1", "2", "3", "4", "5", "6", "7"], [], "die normale Dur-Tonleiter", ["maj7", 5, "maj7"]],
        aeolisch: ["Äolisch", 9, ["1", "2", "b3", "4", "5", "b6", "b7"], [], "die natürliche Moll-Tonleiter", ["m", 10, ""]]
    };
    var STUFENWORT = { 0: 0, 1: 1, 2: 1, 5: 3, 10: 6 };   // Halbtöne des zweiten Akkords → Buchstaben
    function modusTonart(w) {   // Dur-Tonart mit denselben Tönen, z. B. D Dorisch → C
        var m = MODUS[w.art], h = mod12(WURZEL[w.ton][0] - m[1]), st = (WURZEL[w.ton][1] + 7 - DUR.indexOf(m[1])) % 7;
        var gleich = Object.keys(WURZEL).filter(function (k) { return WURZEL[k][0] === h; });
        return gleich.filter(function (k) { return WURZEL[k][1] === st; })[0] || gleich[0];
    }
    function modusVamp(w) {
        var v = MODUS[w.art][5], h = mod12(WURZEL[w.ton][0] + v[1]), st = (WURZEL[w.ton][1] + STUFENWORT[v[1]]) % 7, gleich = Object.keys(WURZEL).filter(function (k) { return WURZEL[k][0] === h; });
        return w.ton + v[0] + (v[1] ? " – " + (gleich.filter(function (k) { return WURZEL[k][1] === st; })[0] || gleich[0]) + v[2] : "");
    }
    function modusBild(w, form) {
        var m = MODUS[w.art], zahlen = {}; m[2].forEach(function (z, i) { zahlen[mod12(DUR[(DUR.indexOf(m[1]) + i) % 7] - m[1])] = z; });
        var key = mod12(WURZEL[w.ton][0] - m[1]), dreiklang = [m[2][0], m[2][2], m[2][4]];
        return skalaBild(form, key, { art: w.noten, text: w.text, wurzel: w.ton, zahlen: zahlen, breite: 400, oben: w.ton + " " + m[0] + " (" + modusTonart(w) + "-Dur, " + form + "-Form)",
            farbe: function (z) { return z === "1" ? "akk!" : m[3].indexOf(z) >= 0 ? "orange" : dreiklang.indexOf(z) >= 0 ? "akk" : "penta"; } });
    }
    // Harmonisch und melodisch Moll: natürliches Moll mit 7 statt b7, melodisch dazu 6 statt b6
    var MOLLARTEN = { hm: ["harmonisch Moll", { "b7": "7" }], mm: ["melodisch Moll", { "b7": "7", "b6": "6" }] };
    function mollBild(w, art, form) {
        var a = MOLLARTEN[art], h = WURZEL[w.ton][0], l = formToene(form, mod12(h + 3)).map(function (p) {
            var z = AEOLISCH[mod12(MIDI[p.s] + p.b - h)], neu = a[1][z]; p.d = neu ? 1 : 0; p.z = neu || z;
            p.farbe = neu ? "orange" : p.z === "1" ? "akk!" : p.z === "b3" || p.z === "5" ? "akk" : "penta"; return p;
        });
        return tonBild(verschieben(l), { art: w.noten, text: w.text, wurzel: w.ton, breite: 400, oben: w.ton + " " + a[0] + ", " + MOLLFORM[form] + "-Form" });
    }
    // Chromatik: Bünde je Saite (6 bis 1) ab dem Grundton auf der E-Saite
    var CHROM = ["1", "b2", "2", "b3", "3", "4", "b5", "5", "b6", "6", "b7", "7"];
    var CHROMATIK = {
        lage: ["Chromatische Tonleiter in einer Lage", [[0, 3], [-1, 3], [-1, 3], [-1, 3], [0, 3], [-1, 3]]],
        durchgang: ["Moll-Pentatonik mit Durchgangstönen", [[0, 3], [0, 1, 2], [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 3]]]
    };
    function chromBild(w, was) {
        var c = CHROMATIK[was], b = mod12(WURZEL[w.ton][0] - MIDI[6]), l = [];
        c[1].forEach(function (x, k) {
            var s = 6 - k, liste = was === "lage" ? [] : x; if (was === "lage") for (var i = x[0]; i <= x[1]; i++) liste.push(i);
            liste.forEach(function (d) { var z = CHROM[mod12(MIDI[s] + b + d - WURZEL[w.ton][0])]; l.push({ s: s, b: b + d, z: z, farbe: z === "1" ? "akk!" : ZAHL_MOLL_WERTE.indexOf(z) >= 0 ? "penta" : was === "lage" ? "weiss" : "orange" }); });
        });
        return tonBild(l, { art: w.noten, text: w.text, wurzel: w.ton, breite: 620, oben: was === "lage" ? c[0] + " ab " + w.ton : w.ton + "m-Pentatonik mit b5 und 7 als Durchgang" });
    }
    var ZAHL_MOLL_WERTE = ["b3", "4", "5", "b7"];
    // Guide Tone Lines: 3 und 7 jedes Akkords auf dem kürzesten Weg verbunden, ein Ton pro Takt
    function guideBild(w, start) {
        var vor = null, l = w.folge.split(",").map(function (st) {
            var x = STUFE7[st], a = VIERKLANG[x[1]], ton = akkordTon(w.ton, st), h = WURZEL[ton][0];
            var wahl = (vor === null ? [start === "3" ? 1 : 3] : [1, 3]).map(function (i) {
                var ziel = vor === null ? 60 : vor, m = ziel - 6 + mod12(h + a[1][i] - ziel + 6); return { m: m, z: a[2][i], weit: Math.abs(m - ziel) };
            }).sort(function (p, q) { return p.weit - q.weit; })[0];
            vor = wahl.m; return { m: wahl.m, z: wahl.z, akkord: ton + a[0], name: geschrieben(wahl.m, (WURZEL[ton][1] + GRAD[wahl.z]) % 7) };
        });
        var saite = Math.min.apply(null, l.map(function (x) { return x.m; })) >= 55 ? 3 : 4, enc = encodeURIComponent;
        return "noten: s=gitarre&m=4/4&strecken=1&saiten=6&breite=620&n=" + enc(l.map(function (x) { return x.name + "-1"; }).join(",|,")) + "&ende=|]&tab=" + l.map(function (x) { return saite + "-" + (x.m - MIDI[saite]); }).join(",") +
            "&unter=" + enc(l.map(function (x) { return x.z; }).join(",")) + "&oben=" + enc(l.map(function (x) { return x.akkord; }).join(",")) + "\n  oben: Linie ab der " + (start === "3" ? "Terz (3)" : "Septime (7)");
    }
    // Stammtöne in der V. Lage; E, F und G liegen darunter. Das h auf der g-Saite: Der Zeigefinger streckt sich in den 4. Bund
    var TOENE5 = [[6, 0], [6, 1], [6, 3], [6, 5], [6, 7], [6, 8], [5, 5], [5, 7], [5, 8], [4, 5], [4, 7], [3, 4], [3, 5], [3, 7], [2, 5], [2, 6], [2, 8], [1, 5], [1, 7], [1, 8]];
    // Grooves und ungerade Taktarten, Aufbau wie STIL, dazu Dynamik und Taktart
    var GROOVE = {
        swing: ["Swing: vier Schläge", "4,4,4,4", "dddd", "1,2,3,4"],
        charleston: ["Swing: Charleston", "4.,8,z2", "du-", "1,2 und,"],
        shuffle: ["Shuffle", "3:4_8,3:4_8,3:4_8,3:4_8", "du", "1,und,2,und,3,und,4,und"],
        halftime: ["Halftime: Betonung auf 3", "8_8,8_8,8_8,8_8", "du", "1,und,2,und,3,und,4,und", "", "mp,,,,f,mp"],
        halfshuffle: ["Halftime-Shuffle: Betonung auf 3", "3:4_8,3:4_8,3:4_8,3:4_8", "du", "1,und,2,und,3,und,4,und", "", "mp,,,,f,mp"],
        bossa: ["Bossa Nova: Clave (2 Takte)", "4.,4.,4,|,z4,4.,4.", "dud-du", "1,2 und,4,,2,3 und"],
        chacha: ["Cha-Cha-Cha", "4,4,4,8_8", "ddddu", "1,2,3,4,und"]
    };
    var UNGERADE = {
        "54a": ["5/4 als 3 + 2", "4,8_8,4,4,8_8", "ddudddu", "1,2,und,3,1,2,und", "", "", "5/4"],
        "54b": ["5/4 als 2 + 3", "4,8_8,4,8_8,4", "dduddud", "1,2,und,1,2,und,3", "", "", "5/4"],
        "78a": ["7/8 als 2 + 2 + 3", "8_8,8_8,8_8_8", "dududuu", "1,2,1,2,1,2,3", "", "", "7/8"],
        "78b": ["7/8 als 3 + 2 + 2", "8_8_8,8_8,8_8", "duududu", "1,2,3,1,2,1,2", "", "", "7/8"],
        "78c": ["7/8 als 2 + 3 + 2", "8_8,8_8_8,8_8", "duduudu", "1,2,1,2,3,1,2", "", "", "7/8"],
        "98a": ["9/8 als 2 + 2 + 2 + 3", "8_8,8_8,8_8,8_8_8", "dudududuu", "1,2,1,2,1,2,1,2,3", "", "", "9/8"]
    };

    // ---------- Themen ----------
    var paare = function (l) { return l.map(function (x) { return [x, x]; }); };
    function schlagAusDatei(text, w) {   // nur die gewählten Muster, in zwei Spalten
        var bilder = text.split(/\r?\n(?=noten:|spalten:)/).filter(function (b) { var m = /kasten: Sm (\d+)/.exec(b); return m && w.wahl.indexOf(m[1]) >= 0; });
        return kopf("Schlagmuster", "", w.wahl.length > 1 ? 2 : 1) + "\ngroesse: 150\n" + bilder.join("\n");
    }
    function schlagKarten(w) { return w.wahl.map(function (n) { return { aufgabe: "Spiele das Muster viermal ohne Pause", frage: "Schlagmuster " + n, vorher: { wahl: [n] } }; }); }
    function rhythmusKarten(w) {
        return [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { var z = (w.z || 1) * 10 + n;
            return { aufgabe: "Klatsche die Zeile und sprich dazu", frage: "", vorher: { z: z, text: "nein", einzeln: 1 }, zeige: { z: z, text: "ja", einzeln: 1 } }; });
    }
    // mehrfach gebrauchte Auswahlen der Stufe 3
    var VIER = ["1maj7", "2m7", "3m7", "4maj7", "57", "6m7", "7m7b5"];
    var TONFELD = { id: "ton", name: "Tonart", werte: AUSWAHL.map(function (k) { return [k, TONPAAR[k][0]]; }) };
    var FORMFELD = { id: "form", name: "Form (Dur / Moll)", viele: true, werte: FORMEN5.map(function (f) { return [f, f + " / " + MOLLFORM[f]]; }) };
    var SICHTFELD = { id: "sicht", name: "Grundton", werte: [["dur", "Dur"], ["moll", "Moll"], ["beide", "beide zum Vergleichen"]] };
    var TEXTFELD = { id: "text", name: "Beschriftung", werte: [["zahl", "Zahlen"], ["ton", "Tonnamen"], ["aus", "nichts"]] };
    var THEMEN = [
        { id: "akkorde", stufe: 1, name: "Offene Akkorde", kann: "Die offenen Dur- und Moll-Akkorde greifen und wechseln", darstellung: true,
          felder: [{ id: "wahl", name: "Akkorde", viele: true, werte: paare(AKKORDE) },
                   { id: "text", name: "In den Punkten", werte: [["finger", "Finger"], ["ton", "Tonnamen"], ["aus", "nichts"]] }],
          blatt: function (w) { return { formen: "akkorde", akkorde: w.wahl.join(","), zahlen: w.text, titel: "Offene Akkorde" }; },
          karten: function (w) { return w.wahl.map(function (a) { return { aufgabe: "Greife diesen Akkord", frage: a, zeige: { wahl: [a] } }; }); },
          rechner: "FORMEN", mehr: "formen.html" },
        { id: "power", stufe: 1, name: "Powerchords", kann: "Powerchords mit 2 Fingern auf der E- und A-Saite spielen", darstellung: true,
          felder: [{ id: "wahl", name: "Grundton auf der E-Saite (E) oder A-Saite (A)", viele: true, werte: Object.keys(POWER).map(function (k) { return [k, POWER[k][0] + " (" + k.charAt(0) + ")"]; }) },
                   { id: "text", name: "In den Punkten", werte: [["finger", "Finger"], ["zahl", "Grundton 1, Quinte 5"], ["aus", "nichts"]] }],
          quelle: function (w) { return kopf("Powerchords mit 2 Fingern", w.noten, Math.min(4, w.wahl.length)) + "\n" + w.wahl.map(function (id) { return powerBild(id, w.noten, w.text); }).join("\n"); },
          karten: function (w) { return w.wahl.map(function (id) { return { aufgabe: "Spiele diesen Powerchord", frage: POWER[id][0] + " auf der " + id.charAt(0) + "-Saite", zeige: { wahl: [id] } }; }); } },
        { id: "kadenz", stufe: 1, name: "Kadenz 1–4–5", kann: "Songs mit 3–4 Akkorden begleiten und die Kadenz 1–4–5 in C, G und D erkennen", darstellung: true,
          felder: [{ id: "ton", name: "Tonart", werte: paare(["C", "G", "D"]) }],
          hinweis: { C: "In C-Dur ist der 4. Akkord ein F. Er kommt im Stoffplan erst in Stufe 2, hier steht der kleine F-Griff." },
          blatt: function (w) { return { kadenz: "1,4,5", ton: w.ton, form: "lage1", zeige: "akkord" }; },
          karten: function () { return ["C", "G", "D"].map(function (t) { return { aufgabe: "Welche drei Akkorde sind das? Spiele sie nacheinander.", frage: "1 – 4 – 5 in " + t + "-Dur", zeige: { ton: t } }; }); },
          rechner: "KADENZ", mehr: "kadenz.html" },
        { id: "toene", stufe: 1, einzelton: TOENE.length, name: "Stammtöne", kann: "Die Stammtöne auf den Saiten e, h und g in der 1. Lage spielen und benennen", darstellung: true,
          felder: [{ id: "wahl", name: "Saiten", viele: true, werte: [["3", "g-Saite"], ["2", "h-Saite"], ["1", "e-Saite"], ["alle", "alle drei zusammen"]] },
                   { id: "text", name: "Tonnamen", werte: [["ton", "zeigen"], ["aus", "weglassen (zum Ausfüllen)"]] }],
          quelle: function (w) {
              return kopf("Stammtöne in der 1. Lage", w.noten, w.wahl.length > 1 ? 2 : 1) + "\n" + w.wahl.map(function (s) {
                  var m = /^t(\d)$/.exec(s);   // t0–t7: ein einzelner Ton (Karten zum Üben)
                  if (m) return toeneBild([TOENE[+m[1]]], w.noten, w.text, w.text === "aus" ? "" : TOENE[+m[1]][2].replace("'", "") + " – " + SAITEN[TOENE[+m[1]][0]], 150);
                  return toeneBild(TOENE.filter(function (x) { return s === "alle" || +s === x[0]; }), w.noten, w.text, SAITEN[s] || "g-, h- und e-Saite", w.wahl.indexOf("alle") >= 0 ? 320 : 180);
              }).join("\n");
          },
          karten: function (w) {
              return TOENE.map(function (x, i) { return { i: i, s: String(x[0]) }; }).filter(function (x) { return w.wahl.indexOf("alle") >= 0 || w.wahl.indexOf(x.s) >= 0; })
                  .map(function (x) { return { aufgabe: "Wie heisst dieser Ton? Spiele ihn.", frage: "", vorher: { wahl: ["t" + x.i], text: "aus", noten: "nurnoten" }, zeige: { wahl: ["t" + x.i], text: "ton", noten: "tab" } }; });
          } },
        { id: "schlag", stufe: 1, name: "Schlagmuster", kann: "Schlagmuster mit Daumen und Zeigefinger und Abschläge spielen", darstellung: false,
          felder: [{ id: "wahl", name: "Muster aus der Schlagmustertabelle", viele: true, werte: [["1", "Sm 1 (4/4)"], ["2", "Sm 2 (4/4)"], ["3", "Sm 3 (3/4)"], ["4", "Sm 4 (4/4)"], ["11", "Sm 11 (2/4)"]] }],
          datei: "blaetter/schlagmuster.txt",
          ausDatei: schlagAusDatei, karten: schlagKarten },
        { id: "rhythmus", stufe: 1, name: "Rhythmus lesen", kann: "Viertel, Achtel und Pausen mit Rhythmussprache (ta, tate) lesen und klatschen", darstellung: false,
          felder: [{ id: "text", name: "Silben", werte: [["ja", "zeigen"], ["nein", "weglassen"]] }], neu: true,
          blatt: function (w) { return { lesen: "rhythmus", fig: "ta,tate,pause", zeilen: w.einzeln ? 1 : 6, takte: 2, silben: w.text === "ja" ? 1 : 0 }; },
          karten: rhythmusKarten, mehr: "lesen.html" },

        // ---------- Stufe 2 ----------
        { id: "penta1", stufe: 1, name: "Pentatonik auf 3 Saiten", kann: "Mit der Pentatonik auf den hohen Saiten (Diskantsaiten) erste Solos improvisieren", darstellung: true, start: "grifftab",
          felder: [{ id: "ton", name: "Tonart", werte: ["G", "C", "D", "A", "F"].map(function (k) { return [k, TONPAAR[k][0]]; }) },
                   Object.assign({}, FORMFELD, { werte: ["G", "E", "D", "C", "A"].map(function (f) { return [f, f + " / " + MOLLFORM[f]]; }), start: ["G", "E"] }),
                   { id: "saiten", name: "Saiten", werte: [["321", "g, h und e"], ["21", "nur h und e"]] },
                   { id: "sicht", name: "Grundton", werte: [["moll", "Moll"], ["dur", "Dur"], ["beide", "beide zum Vergleichen"]] }, TEXTFELD],
          hinweis: "Der dunkle Ring ist der Grundton: Dort klingt ein Solo fertig. Fang mit zwei oder drei Tönen an und lass Pausen.",
          quelle: function (w) { return formenBlatt("Pentatonik", w, true); }, karten: function (w) { return formKarten(w, "Erfinde ein kurzes Solo in der Pentatonik"); } },
        { id: "sept", stufe: 2, name: "Septakkorde", kann: "Die Septakkorde C7, A7, G7, E7, D7, H7 und die Mollseptakkorde Em7, Am7, Dm7, Hm7 spielen", darstellung: true,
          felder: [{ id: "wahl", name: "Akkorde", viele: true, werte: paare(["C7", "A7", "G7", "E7", "D7", "H7", "Em7", "Am7", "Dm7", "Hm7"]) },
                   { id: "text", name: "In den Punkten", werte: [["finger", "Finger"], ["ton", "Tonnamen"], ["akkord", "Akkordtöne"], ["aus", "nichts"]] }],
          blatt: function (w) { return { formen: "akkorde", akkorde: w.wahl.join(","), zahlen: w.text, titel: "Septakkorde der 1. Lage" }; },
          karten: function (w) { return w.wahl.map(function (a) { return { aufgabe: "Greife diesen Akkord", frage: a, zeige: { wahl: [a] } }; }); },
          rechner: "FORMEN", mehr: "formen.html" },
        { id: "power3", stufe: 2, name: "Powerchords, 3 Finger", kann: "Powerchords mit 3 Fingern auf der E-, A- und D-Saite spielen", darstellung: true,
          felder: [{ id: "wahl", name: "Grundton auf der E-, A- oder D-Saite", viele: true, werte: Object.keys(POWER3).map(function (k) { return [k, POWER3[k][0] + " (" + k.charAt(0) + ")"]; }) },
                   { id: "text", name: "In den Punkten", werte: [["finger", "Finger"], ["zahl", "Grundton 1, Quinte 5, Oktave 8"], ["aus", "nichts"]] }],
          quelle: function (w) { return kopf("Powerchords mit 3 Fingern", w.noten, Math.min(3, w.wahl.length)) + "\n" + w.wahl.map(function (id) { return power3Bild(id, w.noten, w.text); }).join("\n"); },
          karten: function (w) { return w.wahl.map(function (id) { return { aufgabe: "Spiele diesen Powerchord", frage: POWER3[id][0] + " auf der " + id.charAt(0) + "-Saite", zeige: { wahl: [id] } }; }); } },
        { id: "folge", stufe: 2, name: "Stufen und Pop-Folgen", kann: "Die Stufen einer Dur-Tonart benennen und typische Pop-Folgen wie 1–5–6m–4 und 6m–4–1–5 spielen", darstellung: true,
          felder: [{ id: "ton", name: "Tonart", werte: paare(["C", "G", "D", "A"]) },
                   { id: "folge", name: "Folge", werte: [["1,5,6m,4", "1–5–6m–4"], ["6m,4,1,5", "6m–4–1–5"], ["1,6m,4,5", "1–6m–4–5"], ["1,2m,3m,4,5,6m", "alle Stufen 1 bis 6m"]] }],
          hinweis: function (w) { return w.ton === "A" && /3m/.test(w.folge) ? "Cism steht hier als Griff ohne hohe e-Saite. Den Barré-Griff findest du unter «F und kleiner Barré»." : ""; },
          blatt: function (w) { return { kadenz: w.folge, form: "lage1", zeige: "akkord" }; },
          karten: function (w) { return ["C", "G", "D", "A"].map(function (t) { return { aufgabe: "Welche Akkorde sind das? Spiele sie nacheinander.", frage: w.folge.replace(/,/g, " – ") + " in " + t + "-Dur", zeige: { ton: t } }; }); },
          rechner: "KADENZ", mehr: "kadenz.html" },
        { id: "toene2", stufe: 2, name: "Alle Stammtöne", kann: "Alle Stammtöne von E bis a'' in der 1. Lage spielen", darstellung: true, einzelton: TOENE2.length,
          felder: [{ id: "wahl", name: "Saiten", viele: true, werte: [["6", "E-Saite"], ["5", "A-Saite"], ["4", "d-Saite"], ["3", "g-Saite"], ["2", "h-Saite"], ["1", "e-Saite"], ["alle", "alle zusammen"]] },
                   { id: "text", name: "Tonnamen", werte: [["ton", "zeigen"], ["aus", "weglassen (zum Ausfüllen)"]] }],
          hinweis: "Die Gitarre klingt eine Oktave tiefer als geschrieben. Das hohe a liegt im 5. Bund, dafür rutscht die Hand kurz nach oben.",
          quelle: function (w) { return leseBlatt(TOENE2, 5, "Stammtöne von E bis a'' in der 1. Lage", w); }, karten: function (w) { return leseKarten(TOENE2, w); } },
        { id: "leiter", stufe: 2, name: "Dur-Tonleitern", kann: "Die Dur-Tonleitern C, G, D, A, F und B in der 1. Lage spielen", darstellung: true,
          felder: [{ id: "wahl", name: "Tonleitern", viele: true, werte: paare(["C", "G", "D", "A", "F", "B"]), start: ["C", "G"] },
                   { id: "umfang", name: "Umfang", werte: [["grund", "Grundton bis Grundton"], ["lage", "alle Töne der Lage"]] },
                   { id: "text", name: "Beschriftung", werte: [["ton", "Tonnamen"], ["zahl", "Stufen 1–7"], ["aus", "nichts"]] }],
          hinweis: "Hellblau = Pentatonik, dunkler Ring = Grundton, grün = 4. Ton, rot = 7. Ton (Leitton).",
          quelle: function (w) { return kopf("Dur-Tonleitern in der 1. Lage", w.noten, !teileVon(w.noten).noten && !teileVon(w.noten).tab && w.wahl.length > 1 ? 2 : 1) + "\n" + w.wahl.map(function (t) { return leiterBild(t, w.umfang, w.noten, w.text); }).join("\n"); },
          karten: function (w) { return w.wahl.map(function (t) { return { aufgabe: "Spiele diese Tonleiter auf und ab", frage: t + "-Dur", zeige: { wahl: [t] } }; }); } },
        { id: "penta", stufe: 2, name: "Pentatonik", kann: "Die Pentatonik in der Em-/G- und der Am-/C-Form spielen und damit improvisieren", darstellung: true,
          felder: [{ id: "form", name: "Form", viele: true, werte: [["em", "Em-/G-Form"], ["am", "Am-/C-Form"]] },
                   { id: "ton", name: "Tonart", werte: PENTA_WAHL.map(function (k) { return [k, PENTA_TON[k][0]]; }) },
                   { id: "sicht", name: "Grundton", werte: [["moll", "Moll (1 b3 4 5 b7)"], ["dur", "Dur (1 2 3 5 6)"]] },
                   { id: "text", name: "Beschriftung", werte: [["zahl", "Zahlen"], ["ton", "Tonnamen"], ["aus", "nichts"]] }],
          quelle: function (w) {
              var t = PENTA_TON[w.ton], name = w.sicht === "dur" ? t[0].split(" / ")[1] : w.ton;
              return kopf("Pentatonik " + name, w.noten, w.noten === "" ? 2 : 1) + "\n" + w.form.map(function (f) { return pentaBild(f, t[1], w.sicht, w.noten, w.text, PENTA[f].name, t[2]); }).join("\n");
          },
          karten: function (w) { var l = []; w.form.forEach(function (f) { PENTA_WAHL.forEach(function (k) {
              l.push({ aufgabe: "Spiele diese Pentatonik auf und ab", frage: (w.sicht === "dur" ? PENTA_TON[k][0].split(" / ")[1] : k) + " in der " + PENTA[f].name, zeige: { form: [f], ton: k } }); }); }); return l; } },
        { id: "blues", stufe: 2, name: "Blues, 12 Takte", kann: "Über einen 12-taktigen Blues begleiten und improvisieren", darstellung: true, zusatz: "takt",
          felder: [{ id: "ton", name: "Tonart", werte: paare(["A", "E", "G"]) }],
          quelle: bluesBlatt, ireal: bluesIreal,
          karten: function (w) { return BLUES_TAKTE.map(function (s, i) { return { aufgabe: "Welcher Akkord kommt in diesem Takt?", frage: "Blues in " + w.ton + ", Takt " + (i + 1), zeige: { takt: i + 1 } }; }); } },
        { id: "schlag2", stufe: 2, name: "Schlagmuster ab und auf", kann: "Schlagmuster mit Ab- und Aufschlag in Unterteilung spielen", darstellung: false,
          felder: [{ id: "wahl", name: "Muster aus der Schlagmustertabelle", viele: true, werte: [["5", "Sm 5 (4/4)"], ["6", "Sm 6 (4/4)"], ["7", "Sm 7 (3/4)"], ["8", "Sm 8 (4/4)"], ["9", "Sm 9 (4/4)"], ["10", "Sm 10 (4/4)"], ["12", "Sm 12 (6/4)"], ["13", "Sm 13 (6/8)"], ["14", "Sm 14 (6/8)"]], start: ["5", "6", "7", "8", "9", "10"] }],
          datei: "blaetter/schlagmuster.txt", ausDatei: schlagAusDatei, karten: schlagKarten },
        { id: "zupf", stufe: 2, name: "Zupfmuster", kann: "Einfache Zupfmuster spielen", darstellung: true,
          felder: [{ id: "wahl", name: "Akkorde", viele: true, werte: paare(AKKORDE), start: ["C", "Am", "G", "Em"] },
                   { id: "muster", name: "Muster", werte: Object.keys(MUSTER).map(function (k) { return [k, MUSTER[k].name + " (" + MUSTER[k].takt + ")"]; }) }],
          hinweis: "D = Daumen auf der Bass-Saite mit dem Grundton, Z = Zeigefinger (g), M = Mittelfinger (h), R = Ringfinger (e).",
          quelle: function (w) { return kopf("Zupfmuster " + MUSTER[w.muster].name, w.noten, w.wahl.length > 1 ? 2 : 1) + "\n" + w.wahl.map(function (a) { return zupfBild(a, w.muster, w.noten); }).join("\n"); },
          start: "tab",
          karten: function (w) { return w.wahl.map(function (a) { return { aufgabe: "Zupfe dieses Muster viermal", frage: a + " mit " + MUSTER[w.muster].name, zeige: { wahl: [a] } }; }); } },
        { id: "rhythmus2", stufe: 2, name: "Sechzehntel lesen", kann: "Sechzehntelfiguren (tagatege, tagate, tatege) lesen und spielen", darstellung: false,
          felder: [{ id: "text", name: "Silben", werte: [["ja", "zeigen"], ["nein", "weglassen"]] }], neu: true,
          blatt: function (w) { return { lesen: "rhythmus", fig: "ta,tate,tagatege,tagate,tatege", zeilen: w.einzeln ? 1 : 6, takte: 2, silben: w.text === "ja" ? 1 : 0 }; },
          karten: rhythmusKarten, mehr: "lesen.html" },

        // ---------- Stufe 3 ----------
        { id: "klein", stufe: 3, name: "F und kleiner Barré", kann: "Akkorde mit kleinem Barré und F, Hm, Fism, Cism, Gism spielen", darstellung: true,
          felder: [{ id: "wahl", name: "Akkorde", viele: true, werte: paare(["F", "Hm", "Fism", "Cism", "Gism"]) },
                   { id: "text", name: "In den Punkten", werte: [["finger", "Finger"], ["ton", "Tonnamen"], ["aus", "nichts"]] }],
          hinweis: "Gleiche Zahl auf mehreren Saiten im gleichen Bund = Barré: Ein Finger drückt alle diese Saiten.",
          quelle: function (w) { return kopf("F und Akkorde mit kleinem Barré", w.noten, Math.min(3, w.wahl.length)) + "\n" + w.wahl.map(function (a) { return griffBild(a, w.noten, w.text); }).join("\n"); },
          karten: function (w) { return w.wahl.map(function (a) { return { aufgabe: "Greife diesen Akkord", frage: a, zeige: { wahl: [a] } }; }); } },
        { id: "barre", stufe: 3, name: "Barré E- und A-Form", kann: "Barréakkorde in der E- und A-Form spielen", darstellung: true,
          felder: [{ id: "ton", name: "Grundton", werte: paare(["F", "G", "B", "H", "C", "D"]) },
                   { id: "form", name: "Form", viele: true, werte: [["E", "E-Form (Grundton E-Saite)"], ["A", "A-Form (Grundton A-Saite)"]] },
                   { id: "arten", name: "Art", viele: true, werte: [["dur", "Dur"], ["7", "7"], ["m", "Moll"], ["m7", "Moll 7"]], start: ["dur", "m"] },
                   { id: "text", name: "In den Punkten", werte: [["akkord", "Akkordtöne"], ["ton", "Tonnamen"], ["aus", "nichts"]] }],
          blatt: function (w) { return { formen: "barre", zahlen: w.text, titel: "Barré-Akkorde in der " + w.form.join("- und ") + "-Form: " + w.ton }; },
          karten: function (w) {
              var l = [], art = { dur: "", "7": "7", m: "m", m7: "m7" };
              w.form.forEach(function (f, i) { ["F", "G", "B", "H", "C", "D"].forEach(function (t, k) {
                  var a = w.arten[(k + i) % w.arten.length];
                  l.push({ aufgabe: "Greife diesen Barré-Akkord", frage: t + art[a] + " in der " + f + "-Form", zeige: { ton: t, form: [f], arten: [a] } });
              }); });
              return l;
          }, rechner: "FORMEN", mehr: "formen.html" },
        { id: "caged", stufe: 4, name: "Barré in allen Formen", kann: "Barréakkorde in allen CAGED-Formen spielen", darstellung: true,
          felder: [{ id: "ton", name: "Akkord", werte: paare(["C", "D", "F", "G", "A"]) },
                   { id: "form", name: "Form", viele: true, werte: FORMEN5.map(function (f) { return [f, f + "-Form"]; }) },
                   { id: "text", name: "In den Punkten", werte: [["akkord", "Akkordtöne"], ["ton", "Tonnamen"], ["aus", "nichts"]] }],
          quelle: function (w) {   // nur die gewählten Formen aus dem Barré-Blatt (das hängt sonst die F-Form an)
              var b = F.quelle(new URLSearchParams({ formen: "barre", ton: w.ton, form: w.form.join(","), arten: "dur", zahlen: w.text, noten: w.noten })).split(/\n(?=griff:|noten:)/).slice(1);
              return kopf(w.ton + "-Dur in den CAGED-Formen", w.noten, Math.min(3, w.form.length)) + "\n" + b.filter(function (x) { return w.form.indexOf(/\((\w)-Form\)/.exec(x)[1]) >= 0; }).map(function (x) {
                  var tief = Math.min.apply(null, (x.match(/[=,]\d-\d+(?=-akk)/g) || ["=1-0"]).map(function (y) { return +y.split("-")[1]; }));
                  return x.replace("griff: i=gitarre&", "griff: i=gitarre&buende=4" + (tief > 1 ? "&ab=" + tief : "") + "&");   // alle Bilder vier Bünde, damit sie gleich gross sind
              }).join("\n");
          },
          karten: function (w) { var l = []; w.form.forEach(function (f, i) { ["C", "D", "F", "G", "A"].forEach(function (t, k) { if ((i + k) % 2 === 0) l.push({ aufgabe: "Greife diesen Akkord", frage: t + " in der " + f + "-Form", zeige: { ton: t, form: [f] } }); }); }); return l; } },
        { id: "mollbarre", stufe: 4, name: "Moll-Barré", kann: "Moll-Barréakkorde in der Am-, Em- und Dm-Form spielen", darstellung: true,
          felder: [{ id: "ton", name: "Grundton", werte: paare(["C", "D", "F", "G", "B", "H"]) },
                   { id: "form", name: "Form", viele: true, werte: [["A", "Am-Form"], ["E", "Em-Form"], ["D", "Dm-Form"]] },
                   { id: "arten", name: "Art", viele: true, werte: [["m", "Moll"], ["m7", "Moll 7"]] },
                   { id: "text", name: "In den Punkten", werte: [["akkord", "Akkordtöne"], ["ton", "Tonnamen"], ["aus", "nichts"]] }],
          blatt: function (w) { return { formen: "barre", zahlen: w.text, titel: "Moll-Barré-Akkorde: " + w.ton + "m" }; },
          karten: function (w) { var l = []; w.form.forEach(function (f, i) { ["C", "D", "F", "G"].forEach(function (t, k) { var a = w.arten[(i + k) % w.arten.length];
              l.push({ aufgabe: "Greife diesen Barré-Akkord", frage: t + a + " in der " + f + "m-Form", zeige: { ton: t, form: [f], arten: [a] } }); }); }); return l; },
          rechner: "FORMEN", mehr: "formen.html" },
        { id: "vier", stufe: 4, name: "Vierklänge in Dur", kann: "Die Vierklänge 7, maj7, m7 und m7b5 als Stufenakkorde in Dur spielen", darstellung: true, zusatz: "nr",
          felder: [{ id: "ton", name: "Tonart", werte: paare(["C", "G", "D", "A", "F"]) },
                   { id: "form", name: "Lage", werte: [["E", "Lage der E-Form"], ["A", "Lage der A-Form"]] }],
          blatt: function (w) { return { kadenz: w.nr && w.nr <= 7 ? VIER[w.nr - 1] : VIER.join(","), zeige: "akkord" }; },
          karten: function (w) { return VIER.map(function (s, i) { return { aufgabe: "Welcher Akkord ist das? Greife ihn.", frage: s + " in " + w.ton + "-Dur", zeige: { nr: i + 1 } }; }); },
          rechner: "KADENZ", mehr: "kadenz.html" },
        { id: "drei", stufe: 3, name: "Dreiklänge auf 3 Saiten", kann: "Dreiklänge auf Saitengruppen in allen Umkehrungen spielen", darstellung: true, zusatz: "nr",
          felder: [{ id: "ton", name: "Grundton", werte: paare(["C", "D", "E", "F", "G", "A"]) },
                   { id: "arten", name: "Art", viele: true, werte: [["dur", "Dur"], ["moll", "Moll"]] },
                   { id: "gruppe", name: "Saiten", viele: true, werte: Object.keys(SAITENGRUPPE).map(function (k) { return [k, SAITENGRUPPE[k][0]]; }), start: ["123"] },
                   { id: "text", name: "In den Punkten", werte: [["zahl", "Akkordtöne"], ["ton", "Tonnamen"], ["aus", "nichts"]] }],
          quelle: function (w) {
              var l = []; w.gruppe.forEach(function (g) { w.arten.forEach(function (a) { l = l.concat(dreiklangBilder(w.ton, a, g, w, w.nr)); }); });
              return kopf("Dreiklänge in allen Umkehrungen: " + w.arten.map(function (a) { return w.ton + DREIKLANG[a][0]; }).join(" und "), w.noten, Math.min(3, l.length)) + "\n" + l.join("\n");
          },
          karten: function (w) { var l = []; w.gruppe.forEach(function (g) { w.arten.forEach(function (a) { UMKEHRUNG.forEach(function (u, i) {
              l.push({ aufgabe: u + " auf der " + SAITENGRUPPE[g][0], frage: w.ton + DREIKLANG[a][0], zeige: { gruppe: [g], arten: [a], nr: i + 1 } }); }); }); }); return l; } },
        { id: "zwischen", stufe: 4, name: "Parallelen, Zwischendominanten", kann: "Moll-Parallelen und Zwischendominanten in Songs erkennen", darstellung: true,
          felder: [{ id: "ton", name: "Tonart", werte: paare(["C", "G", "D"]) },
                   { id: "folge", name: "Folge", werte: [["1,37,6m,4", "1–3⁷–6m–4"], ["1,67,2m,57", "1–6⁷–2m–5⁷"], ["1,17,4,57", "1–1⁷–4–5⁷"], ["1,27,57,1", "1–2⁷–5⁷–1"], ["1,6m,4,2m,5,3m", "Parallelen: 1–6m, 4–2m, 5–3m"]] }],
          hinweis: "Eine Zwischendominante führt eine Quinte tiefer: 3⁷ zu 6m, 6⁷ zu 2m, 1⁷ zu 4, 2⁷ zu 5. Orange = Ton, der nicht zur Tonart gehört. Die Moll-Parallele hat dieselben Töne wie ihre Dur-Tonart.",
          blatt: function (w) { return { kadenz: w.folge, form: "lage1", zeige: "akkord" }; },
          karten: function (w) { var par = /3m$/.test(w.folge); return ["C", "G", "D"].map(function (t) { return { aufgabe: par ? "Welche Akkorde sind Parallelen? Spiele sie." : "Welche Akkorde sind das? Welcher ist die Zwischendominante?", frage: w.folge.replace(/(\d)7/g, "$1⁷").replace(/,/g, " – ") + " in " + t + "-Dur", zeige: { ton: t } }; }); },
          rechner: "KADENZ", mehr: "kadenz.html" },
        { id: "penta3", stufe: 4, name: "Pentatonik in 5 Formen", kann: "Die Dur-Pentatonik in den CAGED-Formen und die Moll-Pentatonik in den Formen Am, Em, Dm, Cm, Gm spielen", darstellung: true,
          felder: [TONFELD, FORMFELD, SICHTFELD, TEXTFELD],
          hinweis: "Dieselben Töne, zwei Grundtöne: Die C-Form in Dur ist die Am-Form in Moll. Genauso A und Gm, G und Em, E und Dm, D und Cm.",
          quelle: function (w) { return formenBlatt("Pentatonik", w, true); }, karten: function (w) { return formKarten(w, "Spiele die Pentatonik auf und ab"); } },
        { id: "leiter3", stufe: 3, name: "Ionisch und Äolisch", kann: "Mit Ionisch (Dur) und Äolisch (Moll) in allen Formen spielen und den Zusammenhang von Dur und Moll erklären", darstellung: true,
          felder: [TONFELD, Object.assign({}, FORMFELD, { start: ["C", "E"] }), SICHTFELD, TEXTFELD],
          hinweis: "Hellblau = Pentatonik, dunkler Ring = Grundton, grün und rot = die zwei Töne, die zur ganzen Tonleiter dazukommen (4 und 7 der Dur-Tonart, in Moll b6 und 2).",
          quelle: function (w) { return formenBlatt("Tonleiter", w, false); }, karten: function (w) { return formKarten(w, "Spiele die Tonleiter auf und ab"); } },
        { id: "hals", stufe: 3, name: "Ganzes Griffbrett", kann: "Die Pentatonik in Moll und Dur über das Griffbrett spielen", darstellung: false, griff: true,
          felder: [TONFELD, { id: "skala", name: "Töne", werte: [["penta", "Pentatonik"], ["leiter", "ganze Tonleiter"]] }, SICHTFELD, TEXTFELD],
          quelle: function (w) { return kopf((w.skala === "penta" ? "Pentatonik" : "Tonleiter") + " auf dem ganzen Griffbrett", "", 1).replace("format: hoch", "format: quer") + "\n" + sichten(w).map(function (s) { return halsBild(w, s); }).join("\n"); },
          karten: function (w) { return Object.keys(TONPAAR).map(function (k) { var s = sichten(w)[0]; return { aufgabe: "Spiele von der tiefsten zur höchsten Lage", frage: s === "dur" ? TONPAAR[k][2] + "-Dur" : TONPAAR[k][4], zeige: { ton: k, sicht: s } }; }); } },
        { id: "stuhl", stufe: 3, name: "Pentatonik: Stuhlform", kann: "Die Pentatonik mit der Stuhlform diagonal über das Griffbrett spielen", darstellung: true,
          felder: [TONFELD, { id: "wahl", name: "Start", viele: true, werte: [["6", "E-Saite"], ["5", "A-Saite"]] }, SICHTFELD, TEXTFELD],
          hinweis: "Jeder Stuhl liegt auf zwei Saiten: 1 2 3 auf einer Saite, 5 6 auf der nächsten, dann beginnt es auf der nächsten Saite wieder mit 1 2 3. Der nächste Stuhl steht zwei Bünde höher, mit der h-Saite kommt ein Bund dazu.",
          quelle: function (w) { var p = TONPAAR[w.ton], l = []; w.wahl.forEach(function (x) { sichten(w).forEach(function (s) { l.push(stuhlBild(w, x, s)); }); });
              return kopf("Pentatonik in der Stuhlform: " + (w.sicht === "beide" ? p[0] : w.sicht === "dur" ? p[2] + "-Dur" : p[4]), w.noten, 1) + "\n" + l.join("\n"); },
          karten: function (w) { var l = [], s = sichten(w)[0]; Object.keys(TONPAAR).forEach(function (k) { w.wahl.forEach(function (x) {
              l.push({ aufgabe: "Spiele die Stuhlform hinauf und hinunter", frage: (s === "dur" ? TONPAAR[k][2] + "-Dur" : TONPAAR[k][4]) + ", Start auf der " + (x === "6" ? "E" : "A") + "-Saite", zeige: { ton: k, wahl: [x], sicht: s } }); }); }); return l; } },
        { id: "arp3", stufe: 4, name: "Dreiklangsarpeggios", kann: "Dreiklangsarpeggios in den CAGED-Formen und in Am, Dm, Em, Cm, Gm spielen, auch übermässig und vermindert", darstellung: true,
          felder: [{ id: "ton", name: "Grundton", werte: paare(["C", "D", "E", "F", "G", "A"]) },
                   { id: "arten", name: "Art", viele: true, werte: [["dur", "Dur"], ["moll", "Moll"], ["aug", "übermässig (+)"], ["dim", "vermindert (°)"]], start: ["dur"] }, FORMFELD, TEXTFELD],
          quelle: function (w) {
              var l = []; w.form.forEach(function (f) { w.arten.forEach(function (a) { l.push(arpBild(f, w.ton, a, w)); }); });
              return kopf("Dreiklangsarpeggios: " + w.arten.map(function (a) { return w.ton + DREIKLANG[a][0]; }).join(", "), w.noten, Math.min(l.length, w.arten.length > 2 ? w.arten.length : 2)) + "\n" + l.join("\n");
          },
          karten: function (w) { var l = []; w.form.forEach(function (f) { w.arten.forEach(function (a) { l.push({ aufgabe: "Spiele dieses Arpeggio auf und ab", frage: w.ton + DREIKLANG[a][0] + " in der " + (a === "moll" || a === "dim" ? MOLLFORM[f] : f) + "-Form", zeige: { form: [f], arten: [a] } }); }); }); return l; } },
        { id: "improv", stufe: 4, name: "Über Kadenzen improvisieren", kann: "Mit Pentatonik, Tonleiter und Dreiklangsarpeggios über diatonische Kadenzen improvisieren", darstellung: true,
          felder: [{ id: "ton", name: "Tonart", werte: paare(["C", "G", "D", "A", "F"]) },
                   { id: "folge", name: "Folge", werte: [["1,4,5", "1–4–5"], ["1,6m,4,5", "1–6m–4–5"], ["2m,5,1", "2m–5–1"], ["6m,4,1,5", "6m–4–1–5"], ["6m,2m,3m", "6m–2m–3m (Moll)"]] },
                   { id: "zeige", name: "Tonmaterial", werte: [["arpeggio", "Dreiklangsarpeggios"], ["penta", "Pentatonik je Akkord"], ["tonleiter", "ganze Tonleiter"]] },
                   { id: "form", name: "Form", werte: ["A", "E", "C", "G", "D"].map(function (f) { return [f, f + "-Form"]; }) }],
          hinweis: "Alle Akkorde liegen in derselben Lage. Tipp: «In iReal Pro öffnen» gibt dir die Begleitung dazu.",
          blatt: function (w) { return { kadenz: w.folge }; },
          karten: function (w) { return ["C", "G", "D", "A", "F"].map(function (t) { return { aufgabe: "Improvisiere vier Durchgänge", frage: w.folge.replace(/,/g, " – ") + " in " + t + "-Dur", zeige: { ton: t } }; }); },
          rechner: "KADENZ", mehr: "kadenz.html" },
        { id: "mixo", stufe: 4, name: "Mixolydisch", kann: "Mit Mixolydisch über Dominantakkorde improvisieren", darstellung: true,
          felder: [{ id: "ton", name: "Akkord", werte: [["G", "G7"], ["A", "A7"], ["D", "D7"], ["E", "E7"], ["C", "C7"]] },
                   Object.assign({}, FORMFELD, { werte: FORMEN5.map(function (f) { return [f, f + "-Form"]; }), start: ["E", "A"] }), TEXTFELD],
          hinweis: "Mixolydisch = Dur-Tonleiter mit b7. Rot = Akkordtöne 1 3 5, grün = b7, hell = übrige Töne. Der Name der Form gehört zum Akkord.",
          quelle: function (w) {
              return kopf(w.ton + " Mixolydisch über " + w.ton + "7", w.noten, w.form.length > 1 ? 2 : 1) + "\n" + w.form.map(function (f) {
                  return skalaBild(DOMFORM[f], mod12(WURZEL[w.ton][0] + 5), { art: w.noten, text: w.text, wurzel: w.ton, zahlen: MIXOLYDISCH, farbe: dominantFarbe, breite: 400, oben: w.ton + "7, " + f + "-Form" });
              }).join("\n");
          },
          karten: function (w) { var l = []; w.form.forEach(function (f) { ["G", "A", "D", "E", "C"].forEach(function (t) { l.push({ aufgabe: "Spiele Mixolydisch auf und ab", frage: t + "7 in der " + f + "-Form", zeige: { ton: t, form: [f] } }); }); }); return l; } },
        { id: "lage2", stufe: 4, name: "Noten in der II. Lage", kann: "In der II. Lage Noten lesen (Umfang E bis a')", darstellung: true, einzelton: TOENE3.length, felder: LESEFELDER,
          hinweis: "Der Zeigefinger liegt im 2. Bund. E (leere Saite) und F (1. Bund) liegen unter der Lage. Für das hohe f streckt sich der kleine Finger in den 6. Bund.",
          quelle: function (w) { return leseBlatt(TOENE3, 6, "Stammtöne in der II. Lage", w); }, karten: function (w) { return leseKarten(TOENE3, w); } },
        { id: "oktave", stufe: 4, name: "Oktaven", kann: "Oktaven spielen", darstellung: true,
          felder: [{ id: "ton", name: "Ton", werte: paare(["C", "D", "E", "F", "G", "A", "H"]) },
                   { id: "wahl", name: "Tiefer Ton auf der", viele: true, werte: ["6", "5", "4", "3"].map(function (s) { return [s, SAITEN2[s]]; }) },
                   { id: "text", name: "In den Punkten", werte: [["finger", "Finger"], ["ton", "Tonnamen"], ["aus", "nichts"]] }],
          hinweis: "Die Saite dazwischen dämpfst du mit dem Zeigefinger ab.",
          quelle: function (w) { return kopf("Oktaven: " + w.ton, w.noten, Math.min(4, w.wahl.length)) + "\n" + w.wahl.map(function (s) { return oktavBild(w.ton, s, w); }).join("\n"); },
          karten: function (w) { var l = []; w.wahl.forEach(function (s, i) { ["C", "D", "E", "F", "G", "A", "H"].forEach(function (t, k) { if ((i + k) % 2 === 0) l.push({ aufgabe: "Spiele diese Oktave", frage: t + " auf der " + SAITEN2[s], zeige: { ton: t, wahl: [s] } }); }); }); return l; } },
        { id: "zupf2", stufe: 3, name: "Zupfmuster geschlossen", kann: "Geschlossene Zupfmuster spielen", darstellung: true,
          felder: [{ id: "wahl", name: "Akkorde", viele: true, werte: paare(AKKORDE.concat(["A7", "D7", "E7", "G7", "H7"])), start: ["C", "Am", "D7", "G"] },
                   { id: "muster", name: "Muster", werte: Object.keys(MUSTER2).map(function (k) { return [k, MUSTER2[k].name + " (" + MUSTER2[k].takt + ")"]; }) }],
          hinweis: "D = Daumen auf der Bass-Saite mit dem Grundton, ZMR = Zeige-, Mittel- und Ringfinger zupfen g-, h- und e-Saite gleichzeitig.",
          quelle: function (w) { return kopf("Zupfmuster " + MUSTER2[w.muster].name, w.noten, w.wahl.length > 1 ? 2 : 1) + "\n" + w.wahl.map(function (a) { return zupfBild(a, w.muster, w.noten); }).join("\n"); },
          start: "tab",
          karten: function (w) { return w.wahl.map(function (a) { return { aufgabe: "Zupfe dieses Muster viermal", frage: a + " mit " + MUSTER2[w.muster].name, zeige: { wahl: [a] } }; }); } },
        { id: "zupf3", stufe: 4, name: "Folkpicking und Kombinationen", kann: "Folkpicking spielen und Zupfmuster kombinieren", darstellung: true,
          felder: [{ id: "wahl", name: "Akkorde", viele: true, werte: paare(["C", "A", "G", "E", "Em", "Am", "C7", "A7", "G7", "E7"]), start: ["C", "Am", "G", "Em"] },
                   { id: "muster", name: "Muster", werte: Object.keys(MUSTER3).map(function (k) { return [k, MUSTER3[k].name]; }) }],
          hinweis: "D = Daumen auf der Bass-Saite mit dem Grundton, d = Daumen auf der d-Saite (Wechselbass), Z M R = Zeige-, Mittel- und Ringfinger auf g, h und e. Zusammen Geschriebenes klingt gleichzeitig.",
          quelle: function (w) { return kopf(MUSTER3[w.muster].name, w.noten, w.wahl.length > 1 ? 2 : 1) + "\n" + w.wahl.map(function (a) { return zupfBild(a, w.muster, w.noten); }).join("\n"); },
          start: "tab",
          karten: function (w) { return w.wahl.map(function (a) { return { aufgabe: "Zupfe dieses Muster viermal", frage: a + " mit " + MUSTER3[w.muster].name, zeige: { wahl: [a] } }; }); } },
        { id: "stil", stufe: 3, name: "Begleitmuster nach Stil", kann: "Typische Begleitmuster für Blues, Funk, Reggae und Country spielen", darstellung: false,
          felder: [{ id: "wahl", name: "Muster", viele: true, werte: Object.keys(STIL).map(function (k) { return [k, STIL[k][0]]; }) }],
          hinweis: "× = gedämpfter Anschlag (Scratch): Die Greifhand liegt locker auf den Saiten.",
          quelle: function (w) { return kopf("Begleitmuster nach Stil", "", 1) + "\n" + w.wahl.map(stilBild).join("\n"); },
          karten: function (w) { return w.wahl.map(function (k) { return { aufgabe: "Spiele das Muster viermal ohne Pause", frage: STIL[k][0], vorher: { wahl: [k] } }; }); } },
        { id: "rhythmus3", stufe: 3, name: "Triolen und Synkopen lesen", kann: "Triolen, punktierte Rhythmen und Synkopen lesen und spielen", darstellung: false,
          felder: [{ id: "text", name: "Silben", werte: [["ja", "zeigen"], ["nein", "weglassen"]] }], neu: true,
          blatt: function (w) { return { lesen: "rhythmus", fig: "ta,tate,triole,tage,synkope", zeilen: w.einzeln ? 1 : 5, takte: 2, silben: w.text === "ja" ? 1 : 0 }; },
          karten: rhythmusKarten, mehr: "lesen.html" },

        // ---------- Stufe 5 ----------
        { id: "shell", stufe: 5, name: "Shell Voicings", kann: "3/7-Akkorde (Shell Voicings) spielen", darstellung: true,
          felder: [{ id: "ton", name: "Grundton", werte: paare(GRUND7) }, { id: "wahl", name: "Grundton auf der", viele: true, werte: [["6", "E-Saite"], ["5", "A-Saite"]] }, VIERFELD(["maj7", "7", "m7"]),
                   { id: "dazu", name: "2m7–5⁷–1maj7 dazu", werte: [["ja", "zeigen"], ["nein", "weglassen"]] }, TEXTFELD],
          hinweis: "Nur Grundton, 3 und 7: Die 3 sagt Dur oder Moll, die 7 sagt maj7 oder 7. In der Kadenz wechselt der Grundton die Saite, und die anderen Finger bewegen sich kaum.",
          quelle: function (w) {
              var l = []; w.wahl.forEach(function (s) { w.arten.forEach(function (a) { l.push(griffTon(shell(w.ton, a, s), w, w.ton, w.ton + VIERKLANG[a][0] + ", " + SAITEN2[s])); }); });
              if (w.dazu === "ja") { l.push("zwischentitel: 2m7 – 5⁷ – 1maj7 in " + w.ton + "-Dur", "spalten: 3"); w.wahl.forEach(function (s) { shellKadenz(w, s).forEach(function (x) { l.push(griffTon(x.l, w, x.ton, x.name + " (" + x.stufe.replace("57", "5⁷") + ")")); }); }); }
              return kopf("Shell Voicings: " + w.ton, w.noten, w.arten.length) + "\n" + l.join("\n");
          },
          karten: function (w) { var l = []; w.wahl.forEach(function (s, i) { GRUND7.forEach(function (t, k) { var a = w.arten[(i + k) % w.arten.length]; l.push({ aufgabe: "Greife dieses Shell Voicing", frage: t + VIERKLANG[a][0] + " auf der " + SAITEN2[s], zeige: { ton: t, wahl: [s], arten: [a], dazu: "nein" } }); }); }); return l; } },
        { id: "drop3", stufe: 5, name: "Drop-3-Voicings", kann: "Drop-3-Voicings (m7, 7, maj7, m7b5) mit Umkehrungen spielen", darstellung: true, zusatz: "nr",
          felder: [{ id: "ton", name: "Grundton", werte: paare(GRUND7) }, VIERFELD(["maj7", "7", "m7", "m7b5"]), { id: "wahl", name: "Basston auf der", viele: true, werte: [["6", "E-Saite"], ["5", "A-Saite"]], start: ["6"] }, TEXTFELD],
          hinweis: "Drop 3: Vom eng gelegten Vierklang kommt die dritte Stimme von oben eine Oktave tiefer in den Bass. Eine Saite zwischen Bass und Akkord bleibt stumm.",
          quelle: function (w) { var l = []; w.wahl.forEach(function (s) { w.arten.forEach(function (a) { l = l.concat(umkehrungen(w.ton, a, DROP3_SAITEN[s], DROP3, w, w.nr)); }); });
              return kopf("Drop-3-Voicings: " + w.arten.map(function (a) { return w.ton + VIERKLANG[a][0]; }).join(", "), w.noten, Math.min(4, l.length)) + "\n" + l.join("\n"); },
          karten: function (w) { var l = []; w.wahl.forEach(function (s) { w.arten.forEach(function (a) { LAGE4.forEach(function (u, i) { l.push({ aufgabe: u + ", Bass auf der " + SAITEN2[s], frage: w.ton + VIERKLANG[a][0], zeige: { wahl: [s], arten: [a], nr: i + 1 } }); }); }); }); return l; } },
        { id: "dimaug", stufe: 5, name: "Vermindert und übermässig", kann: "Verminderte und übermässige Akkorde spielen", darstellung: true,
          felder: [{ id: "ton", name: "Grundton", werte: paare(GRUND7) }, { id: "arten", name: "Art", viele: true, werte: [["aug", "übermässig (+)"], ["dim", "vermindert (°)"], ["m7b5", "halbvermindert (m7b5)"], ["dim7", "vermindert mit 7 (°7)"]] }, TEXTFELD],
          hinweis: "Übermässig: Derselbe Griff wiederholt sich alle vier Bünde. °7: Derselbe Griff wiederholt sich alle drei Bünde, jeder Ton kann Grundton sein. m7b5 ist der 7. Akkord in Dur und der 2. in Moll.",
          quelle: function (w) { var l = []; w.arten.forEach(function (a) { l.push("spalten: " + (a === "dim7" ? 4 : 3)); l = l.concat(dimAugBilder(w.ton, a, w)); });
              return kopf("Verminderte und übermässige Akkorde: " + w.ton, w.noten, 3) + "\n" + l.join("\n"); },
          karten: function (w) { var l = []; w.arten.forEach(function (a, i) { GRUND7.forEach(function (t, k) { if ((i + k) % 2 === 0) l.push({ aufgabe: "Greife diesen Akkord", frage: t + DIMAUG[a], zeige: { ton: t, arten: [a] } }); }); }); return l; } },
        { id: "option", stufe: 5, name: "Akkorde mit 9, 11 und 13", kann: "Akkorde mit Optionstönen (9, 11, 13) spielen", darstellung: true,
          felder: [{ id: "ton", name: "Grundton", werte: paare(GRUND7) }, { id: "arten", name: "Art", viele: true, werte: paare(["9", "maj9", "m9", "6/9", "7b9", "7#9", "m11", "13", "maj13"]) }, TEXTFELD],
          hinweis: "Orange = die Farbtöne. 9 ist die 2, 11 die 4 und 13 die 6, eine Oktave höher. Die 5 fehlt in diesen Griffen, sie ist am ehesten entbehrlich.",
          quelle: function (w) { return kopf("Akkorde mit Optionstönen: " + w.ton, w.noten, Math.min(3, w.arten.length)) + "\n" + w.arten.map(function (a) { return optionBild(w.ton, a, w); }).join("\n"); },
          karten: function (w) { var l = []; w.arten.forEach(function (a, i) { GRUND7.forEach(function (t, k) { if ((i + k) % 3 === 0) l.push({ aufgabe: "Greife diesen Akkord", frage: t + a, zeige: { ton: t, arten: [a] } }); }); }); return l; } },
        { id: "arp4", stufe: 5, name: "Vierklangsarpeggios", kann: "Vierklangsarpeggios 7, maj7, m7, m7b5, übermässig und vermindert in den CAGED-Formen spielen", darstellung: true,
          felder: [{ id: "ton", name: "Grundton", werte: paare(GRUND7) }, VIERFELD(["maj7", "7", "m7", "m7b5", "dim7", "aug7"], ["maj7", "7", "m7", "m7b5"]), Object.assign({}, FORMFELD, { start: ["E", "A"] }), TEXTFELD],
          quelle: function (w) { var l = []; w.arten.forEach(function (a) { w.form.forEach(function (f) { l.push(arp4Bild(f, w.ton, a, w)); }); });
              return kopf("Vierklangsarpeggios: " + w.arten.map(function (a) { return w.ton + VIERKLANG[a][0]; }).join(", "), w.noten, Math.min(l.length, w.form.length === 3 ? 3 : 2)) + "\n" + l.join("\n"); },
          karten: function (w) { var l = []; w.form.forEach(function (f) { w.arten.forEach(function (a) { l.push({ aufgabe: "Spiele dieses Arpeggio auf und ab", frage: w.ton + VIERKLANG[a][0] + " in der " + (ARP4[a][0] === "moll" ? MOLLFORM[f] : f) + "-Form", zeige: { form: [f], arten: [a] } }); }); }); return l; } },
        { id: "modi", stufe: 5, name: "Kirchentonarten", kann: "Die Kirchentonarten herleiten und mit ihnen, vor allem mit Dorisch und Lydisch, improvisieren", darstellung: true,
          felder: [{ id: "ton", name: "Grundton", werte: paare(["D", "C", "E", "F", "G", "A", "H"]) }, { id: "art", name: "Tonart", werte: Object.keys(MODUS).map(function (k) { return [k, MODUS[k][0]]; }) },
                   { id: "form", name: "Form der Dur-Tonart", viele: true, werte: FORMEN5.map(function (f) { return [f, f + "-Form"]; }), start: ["E", "A"] }, TEXTFELD],
          hinweis: function (w) { var m = MODUS[w.art]; return w.ton + " " + m[0] + " hat dieselben Töne wie " + modusTonart(w) + "-Dur, aber " + w.ton + " ist der Grundton. Klang: " + m[4] + (m[3].length ? " (orange)" : "") + ". Zum Improvisieren: " + modusVamp(w) + " im Wechsel.".replace(m[5][1] ? "" : " im Wechsel", ""); },
          quelle: function (w) { return kopf(w.ton + " " + MODUS[w.art][0], w.noten, w.form.length > 1 ? 2 : 1) + "\n" + w.form.map(function (f) { return modusBild(w, f); }).join("\n") + "\ntext: Töne von " + modusTonart(w) + "-Dur, Grundton " + w.ton + ". " + MODUS[w.art][4].replace(/^./, function (x) { return x.toUpperCase(); }) + ". Begleitung zum Improvisieren: " + modusVamp(w); },
          karten: function (w) { return Object.keys(MODUS).map(function (k, i) { var t = GRUND7[(i * 3 + 1) % 7]; return { aufgabe: "Aus welcher Dur-Tonart stammen die Töne? Spiele die Tonleiter.", frage: t + " " + MODUS[k][0], zeige: { ton: t, art: k, form: [w.form[0]] } }; }); } },
        { id: "mollarten", stufe: 5, name: "Harmonisch und melodisch Moll", kann: "Mit harmonisch und melodisch Moll improvisieren", darstellung: true,
          felder: [{ id: "ton", name: "Grundton", werte: paare(["A", "C", "D", "E", "F", "G", "H"]) }, { id: "arten", name: "Tonleiter", viele: true, werte: [["hm", "harmonisch Moll"], ["mm", "melodisch Moll"]] },
                   { id: "form", name: "Form", viele: true, werte: FORMEN5.map(function (f) { return [f, MOLLFORM[f] + "-Form"]; }), start: ["G", "C"] }, TEXTFELD],
          hinweis: "Orange = der Unterschied zum natürlichen Moll: harmonisch hat 7 statt b7, melodisch dazu 6 statt b6. Melodisch Moll gilt hier wie im Jazz aufwärts und abwärts gleich.",
          quelle: function (w) { var l = []; w.form.forEach(function (f) { w.arten.forEach(function (a) { l.push(mollBild(w, a, f)); }); }); return kopf(w.ton + " " + w.arten.map(function (a) { return MOLLARTEN[a][0]; }).join(" und "), w.noten, l.length > 1 ? 2 : 1) + "\n" + l.join("\n"); },
          karten: function (w) { var l = []; w.form.forEach(function (f) { w.arten.forEach(function (a) { ["A", "D", "E", "G"].forEach(function (t) { l.push({ aufgabe: "Spiele die Tonleiter auf und ab", frage: t + " " + MOLLARTEN[a][0] + " in der " + MOLLFORM[f] + "-Form", zeige: { ton: t, arten: [a], form: [f] } }); }); }); }); return l; } },
        { id: "sekundaer", stufe: 5, name: "Über Sekundärdominanten", kann: "Mit Pentatonik und Arpeggios über Kadenzen mit Sekundärdominanten improvisieren", darstellung: true,
          felder: [{ id: "ton", name: "Tonart", werte: paare(["C", "G", "D", "A", "F"]) }, { id: "folge", name: "Folge", werte: [["1,37,6m,4", "1–3⁷–6m–4"], ["1,67,2m,57", "1–6⁷–2m–5⁷"], ["1,17,4,57", "1–1⁷–4–5⁷"], ["1,27,57,1", "1–2⁷–5⁷–1"]] },
                   { id: "zeige", name: "Tonmaterial", werte: [["arpeggio", "Arpeggios"], ["penta", "Pentatonik je Akkord"], ["tonleiter", "ganze Tonleiter"]] }, { id: "form", name: "Form", werte: ["A", "E", "C", "G", "D"].map(function (f) { return [f, f + "-Form"]; }) }],
          hinweis: "Orange = Ton, der nicht zur Tonart gehört. Er ist die 3 der Sekundärdominante und löst sich einen Halbton höher auf. Alle Akkorde liegen in derselben Lage.",
          blatt: function (w) { return { kadenz: w.folge }; },
          karten: function (w) { return ["C", "G", "D", "A", "F"].map(function (t) { return { aufgabe: "Improvisiere vier Durchgänge", frage: w.folge.replace(/(\d)7/g, "$1⁷").replace(/,/g, " – ") + " in " + t + "-Dur", zeige: { ton: t } }; }); },
          rechner: "KADENZ", mehr: "kadenz.html" },
        { id: "guide", stufe: 5, name: "Guide Tone Lines", kann: "Mit Guide Tone Lines durch eine Kadenz führen", darstellung: false,
          felder: [{ id: "ton", name: "Tonart", werte: paare(["C", "G", "D", "A", "F"]) }, { id: "folge", name: "Folge", werte: [["2m7,57,1maj7", "2–5–1"], ["1maj7,6m7,2m7,57", "1–6–2–5"], ["3m7,67,2m7,57,1maj7", "3–6–2–5–1"], ["1maj7,37,6m7,4maj7", "1–3⁷–6–4"], ["4maj7,7m7b5,37,6m7", "4–7–3⁷–6 (Moll)"]] },
                   { id: "wahl", name: "Beginn mit", viele: true, werte: [["3", "Terz"], ["7", "Septime"]] }],
          hinweis: "Guide Tones sind die 3 und die 7 jedes Akkords. Von Akkord zu Akkord bleiben sie liegen oder gehen einen kleinen Schritt. Spiele die Linie, dann umspiele sie.",
          quelle: function (w) { return kopf("Guide Tone Lines in " + w.ton + "-Dur", "", 1) + "\n" + w.wahl.map(function (s) { return guideBild(w, s); }).join("\n"); },
          karten: function (w) { return ["C", "G", "D", "A", "F"].map(function (t) { return { aufgabe: "Spiele beide Linien aus dem Kopf", frage: w.folge.replace(/([357])7(?=,|$)/g, "$1⁷").replace(/,/g, " – ") + " in " + t + "-Dur", zeige: { ton: t } }; }); } },
        { id: "chromatik", stufe: 5, name: "Chromatik", kann: "Die chromatische Tonleiter spielen und chromatische Durchgänge einsetzen", darstellung: true,
          felder: [{ id: "ton", name: "Grundton", werte: paare(["A", "G", "H", "C", "D", "F"]) }, { id: "wahl", name: "Was", viele: true, werte: [["lage", "chromatische Tonleiter"], ["durchgang", "Pentatonik mit Durchgängen"]] }, TEXTFELD],
          hinweis: "Tonleiter: Auf den meisten Saiten rutscht der Zeigefinger für den ersten Ton einen Bund zurück. Durchgänge (orange) gehören auf unbetonte Schläge und führen zum nächsten Ton weiter.",
          quelle: function (w) { return kopf("Chromatik: " + w.ton, w.noten, 1) + "\n" + w.wahl.map(function (x) { return chromBild(w, x); }).join("\n"); },
          karten: function (w) { var l = []; w.wahl.forEach(function (x) { ["A", "G", "H", "C", "D", "F"].forEach(function (t) { l.push({ aufgabe: "Spiele auf und ab, jeder Ton gleich lang", frage: x === "lage" ? "Chromatische Tonleiter ab " + t : t + "m-Pentatonik mit Durchgängen", zeige: { ton: t, wahl: [x] } }); }); }); return l; } },
        { id: "diagonal", stufe: 5, name: "Diagonale Fingersätze", kann: "Diagonale Fingersätze mit Lagenwechsel spielen", darstellung: true,
          felder: [{ id: "ton", name: "Tonart", werte: paare(AUSWAHL) }, { id: "leiter", name: "Töne", werte: [["dur", "Dur-Tonleiter"], ["penta", "Pentatonik"]] }, { id: "start", name: "Zentrum", werte: [["6", "C-Form"], ["5", "G-Form"]] }],
          blatt: function () { return { formen: "diagonal" }; },
          karten: function (w) { return AUSWAHL.map(function (t) { return { aufgabe: "Spiele den Weg hinauf und hinunter", frage: t + "-Dur, Zentrum " + (w.start === "6" ? "C" : "G") + "-Form", zeige: { ton: t } }; }); },
          rechner: "FORMEN", mehr: "formen.html" },
        { id: "lage5", stufe: 5, name: "Noten in der V. Lage", kann: "In der V. Lage Noten lesen (Umfang E bis c'')", darstellung: true, einzelton: TOENE5.length, felder: LESEFELDER,
          hinweis: "Der Zeigefinger liegt im 5. Bund. E, F und G auf der tiefen Saite liegen unter der Lage. Für das h auf der g-Saite streckt er sich in den 4. Bund.",
          quelle: function (w) { return leseBlatt(TOENE5, 8, "Stammtöne in der V. Lage", w); }, karten: function (w) { return leseKarten(TOENE5, w); } },
        { id: "groove", stufe: 5, name: "Swing, Halftime, Latin", kann: "Swing, Shuffle, Halftime und Latin-Grooves spielen", darstellung: false,
          felder: [{ id: "wahl", name: "Muster", viele: true, werte: Object.keys(GROOVE).map(function (k) { return [k, GROOVE[k][0]]; }) }],
          hinweis: "mp und f zeigen, welcher Schlag laut ist. Die Bossa-Clave geht über zwei Takte.",
          quelle: function (w) { return kopf("Swing, Halftime und Latin", "", 1) + "\n" + w.wahl.map(function (k) { return stilBild(k, GROOVE); }).join("\n"); },
          karten: function (w) { return w.wahl.map(function (k) { return { aufgabe: "Spiele das Muster viermal ohne Pause", frage: GROOVE[k][0], vorher: { wahl: [k] } }; }); } },
        { id: "ungerade", stufe: 5, name: "Ungerade Taktarten", kann: "In ungeraden Taktarten wie 5/4 und 7/8 spielen", darstellung: false,
          felder: [{ id: "wahl", name: "Muster", viele: true, werte: Object.keys(UNGERADE).map(function (k) { return [k, UNGERADE[k][0]]; }) }],
          hinweis: "Zähle in Gruppen und betone jede 1. Klatsche zuerst nur die Einsen, dann das ganze Muster.",
          quelle: function (w) { return kopf("Ungerade Taktarten", "", 1) + "\n" + w.wahl.map(function (k) { return stilBild(k, UNGERADE); }).join("\n"); },
          karten: function (w) { return w.wahl.map(function (k) { return { aufgabe: "Spiele das Muster viermal ohne Pause", frage: UNGERADE[k][0], vorher: { wahl: [k] } }; }); } }
    ];
    function thema(id, stufe) {   // unbekannt: erstes Thema der Stufe
        return THEMEN.filter(function (t) { return t.id === id; })[0] || THEMEN.filter(function (t) { return t.stufe === +stufe; })[0] || THEMEN[0];
    }

    // Werte aus der Adresse, Unbekanntes durch die Vorgabe ersetzt
    function werte(q) {
        var t = thema(q.get("thema"), q.get("stufe")), w = { thema: t.id, stufe: t.stufe };
        t.felder.forEach(function (f) {
            var erlaubt = f.werte.map(function (x) { return x[0]; });
            if (f.viele) {
                var l = (q.get(f.id) || "").split(",").filter(function (x) { return erlaubt.indexOf(x) >= 0 || (t.einzelton && /^t\d+$/.test(x) && +x.slice(1) < t.einzelton); });
                w[f.id] = l.length ? l : (f.start || erlaubt).slice();
            } else w[f.id] = erlaubt.indexOf(q.get(f.id)) >= 0 ? q.get(f.id) : erlaubt[0];
        });
        if (t.neu) { w.z = Math.max(1, Math.min(99999, parseInt(q.get("z"), 10) || 1)); w.einzeln = q.get("einzeln") ? 1 : ""; }
        if (t.zusatz) { var tk = parseInt(q.get(t.zusatz), 10); w[t.zusatz] = tk >= 1 && tk <= 12 ? tk : ""; }   // Karte: nur dieser Takt (Blues), diese Stufe oder Umkehrung
        if (t.darstellung) {
            var n = q.get("noten"); w.noten = n === null ? t.start || "" : n;
            if (!Object.keys(DARSTELLUNG).some(function (k) { return DARSTELLUNG[k] === w.noten; })) w.noten = "";
        }
        return w;
    }
    // Werte → Adresse (für stufen.html und blatt.html dieselbe)
    function adresse(w) {
        var t = thema(w.thema), p = new URLSearchParams({ stufe: t.stufe, thema: t.id });
        t.felder.forEach(function (f) { p.set(f.id, f.viele ? w[f.id].join(",") : w[f.id]); });
        if (t.neu) { p.set("z", w.z); if (w.einzeln) p.set("einzeln", 1); }
        if (t.zusatz && w[t.zusatz]) p.set(t.zusatz, w[t.zusatz]);
        if (t.darstellung) p.set("noten", w.noten);
        var b = t.blatt ? t.blatt(w) : {};
        Object.keys(b).forEach(function (k) { p.set(k, b[k]); });
        return p.toString().replace(/%2C/g, ",");
    }
    // Blatt (Schreibweise von blatt.js); holen = Datei laden, nur für die Schlagmuster. null = ein anderes Programm zeichnet.
    function quelle(q, holen) {
        var t = thema(q.get("thema")), w = werte(q);
        if (t.datei) return holen(t.datei).then(function (text) { return t.ausDatei(text, w); });
        return t.quelle ? t.quelle(w) : null;
    }
    function zeichnetSelbst(q) { if (!q.get("thema")) return false; var t = thema(q.get("thema")); return !!(t.quelle || t.datei); }

    return { LISTE: LISTE, THEMEN: THEMEN, TONPAAR: TONPAAR, PENTA_TON: PENTA_TON, WURZEL: WURZEL, thema: thema, werte: werte, adresse: adresse, quelle: quelle, zeichnetSelbst: zeichnetSelbst, artVon: artVon, teileVon: teileVon };
})();

if (typeof module !== "undefined") module.exports = STUFEN;
