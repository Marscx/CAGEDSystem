// =============================================================================
// Gitarre nach Stufen: Themen aus Marcs Stoffplan (Eingabe: stufen.html)
// =============================================================================
// EIN Einstieg für die bisherigen Blätter: Stufe → Thema → Darstellung (Griffbild, TAB, Noten).
// Diese Datei beschreibt die Themen und zeichnet nur, was es noch nicht gab (Powerchords mit 2 und 3 Fingern, Stammtöne,
// Zupfmuster, kleiner Barré, Tonleitern und Pentatonik der 1. Lage, Blues-Schema). Alles andere kommt aus formen.js, kadenz.js, lesen.js und blaetter/schlagmuster.txt.
//
// Adresse (stufen.html und blatt.html verstehen dieselben Angaben):
//   stufe=1&thema=akkorde|power|kadenz|toene|schlag|zupf|rhythmus
//   stufe=2&thema=sept|klein|barre|power3|folge|toene2|leiter|penta|blues|schlag2|zupf2|rhythmus2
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
        { nr: 1, name: "Einstieg", ziel: "Ich begleite einfache Songs mit offenen Akkorden und spiele erste Riffs.", fertig: true },
        { nr: 2, name: "Grundstufe", ziel: "Ich begleite Songs sauber und spiele erste Melodien, Riffs und Solos.", fertig: true }, { nr: 3, name: "Mittelstufe" }, { nr: 4, name: "Oberstufe" }, { nr: 5, name: "Vertiefung" }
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
    var FINGER_SAITE = { Z: 3, M: 2, R: 1 };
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
    var PENTA_TON = { Am: ["Am / C-Dur", 9], Em: ["Em / G-Dur", 4], Dm: ["Dm / F-Dur", 2], Hm: ["Hm / D-Dur", 11] };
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
        var g = griffVon(akkord), m = MUSTER[muster] || MUSTER2[muster], finger = m.folge.split(","), dauer = m.dauer || 8;
        // je Schlag die gezupften Saiten: «D» = Bass, «ZMR» = drei Saiten gleichzeitig (tief nach hoch)
        var p = finger.map(function (f) { return f.split("").map(function (x) { var s = FINGER_SAITE[x] || g.bass; return { s: s, b: g.bund[s] }; }); });
        var n = p.map(function (l) { return l.map(function (x) { return tonName(MIDI[x.s] + x.b); }).join("+") + "-" + dauer; }), gruppen = [];
        for (var i = 0; i < n.length; i += m.balken || 1) gruppen.push(n.slice(i, i + (m.balken || 1)).join("_"));
        return bild(art, { griff: g.zeile, n: gruppen.join(","), tab: p.map(function (l) { return l.map(function (x) { return x.s + "-" + x.b; }).join("+"); }), unten: finger, takt: m.takt, breite: 290, oben: akkord + " – " + m.name });
    }

    // ---------- Bilder der Stufe 2 ----------
    // Tonname für die Anzeige: hb → b, eb → es, Rest wie geschrieben
    function anzeige(n) { return n.replace(/'/g, "").replace(/^hb$/, "b").replace(/^Hb$/, "B").replace(/^([eE])b$/, "$1s"); }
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
        { id: "zupf", stufe: 1, name: "Zupfmuster", kann: "Einfache Zupfmuster spielen", darstellung: true,
          felder: [{ id: "wahl", name: "Akkorde", viele: true, werte: paare(AKKORDE), start: ["C", "Am", "G", "Em"] },
                   { id: "muster", name: "Muster", werte: Object.keys(MUSTER).map(function (k) { return [k, MUSTER[k].name + " (" + MUSTER[k].takt + ")"]; }) }],
          hinweis: "D = Daumen auf der Bass-Saite mit dem Grundton, Z = Zeigefinger (g), M = Mittelfinger (h), R = Ringfinger (e).",
          quelle: function (w) { return kopf("Zupfmuster " + MUSTER[w.muster].name, w.noten, w.wahl.length > 1 ? 2 : 1) + "\n" + w.wahl.map(function (a) { return zupfBild(a, w.muster, w.noten); }).join("\n"); },
          start: "tab",
          karten: function (w) { return w.wahl.map(function (a) { return { aufgabe: "Zupfe dieses Muster viermal", frage: a + " mit " + MUSTER[w.muster].name, zeige: { wahl: [a] } }; }); } },
        { id: "rhythmus", stufe: 1, name: "Rhythmus lesen", kann: "Viertel, Achtel und Pausen mit Rhythmussprache (ta, tate) lesen und klatschen", darstellung: false,
          felder: [{ id: "text", name: "Silben", werte: [["ja", "zeigen"], ["nein", "weglassen"]] }], neu: true,
          blatt: function (w) { return { lesen: "rhythmus", fig: "ta,tate,pause", zeilen: w.einzeln ? 1 : 6, takte: 2, silben: w.text === "ja" ? 1 : 0 }; },
          karten: rhythmusKarten, mehr: "lesen.html" },

        // ---------- Stufe 2 ----------
        { id: "sept", stufe: 2, name: "Septakkorde", kann: "Die Septakkorde C7, A7, G7, E7, D7, H7 und die Mollseptakkorde Em7, Am7, Dm7, Hm7 spielen", darstellung: true,
          felder: [{ id: "wahl", name: "Akkorde", viele: true, werte: paare(["C7", "A7", "G7", "E7", "D7", "H7", "Em7", "Am7", "Dm7", "Hm7"]) },
                   { id: "text", name: "In den Punkten", werte: [["finger", "Finger"], ["ton", "Tonnamen"], ["akkord", "Akkordtöne"], ["aus", "nichts"]] }],
          blatt: function (w) { return { formen: "akkorde", akkorde: w.wahl.join(","), zahlen: w.text, titel: "Septakkorde der 1. Lage" }; },
          karten: function (w) { return w.wahl.map(function (a) { return { aufgabe: "Greife diesen Akkord", frage: a, zeige: { wahl: [a] } }; }); },
          rechner: "FORMEN", mehr: "formen.html" },
        { id: "klein", stufe: 2, name: "F und kleiner Barré", kann: "Akkorde mit kleinem Barré und F, Hm, Fism, Cism, Gism spielen", darstellung: true,
          felder: [{ id: "wahl", name: "Akkorde", viele: true, werte: paare(["F", "Hm", "Fism", "Cism", "Gism"]) },
                   { id: "text", name: "In den Punkten", werte: [["finger", "Finger"], ["ton", "Tonnamen"], ["aus", "nichts"]] }],
          hinweis: "Gleiche Zahl auf mehreren Saiten im gleichen Bund = Barré: Ein Finger drückt alle diese Saiten.",
          quelle: function (w) { return kopf("F und Akkorde mit kleinem Barré", w.noten, Math.min(3, w.wahl.length)) + "\n" + w.wahl.map(function (a) { return griffBild(a, w.noten, w.text); }).join("\n"); },
          karten: function (w) { return w.wahl.map(function (a) { return { aufgabe: "Greife diesen Akkord", frage: a, zeige: { wahl: [a] } }; }); } },
        { id: "barre", stufe: 2, name: "Barré E- und A-Form", kann: "Barréakkorde in der E- und A-Form spielen", darstellung: true,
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
          quelle: function (w) {
              var alle = TOENE2.map(function (x) { return [x[0], x[1], tonVon(x[0], x[1])]; }), m = /^t(\d+)$/.exec(w.wahl[0]);
              if (m) return kopf("Stammtöne", w.noten, 1) + "\n" + toeneBild([alle[+m[1]]], w.noten, w.text, w.text === "aus" ? "" : anzeige(alle[+m[1]][2]) + " – " + SAITEN2[alle[+m[1]][0]], 150, 5);
              var einzeln = w.wahl.filter(function (s) { return s !== "alle"; });
              var z = einzeln.map(function (s) { return toeneBild(alle.filter(function (x) { return x[0] === +s; }), w.noten, w.text, SAITEN2[s], 200, 5); });
              if (w.wahl.length > einzeln.length) z.push("spalten: 1", toeneBild(alle, w.noten, w.text, "alle Saiten", 620, 5));
              return kopf("Stammtöne von E bis a'' in der 1. Lage", w.noten, Math.min(3, einzeln.length) || 1) + "\n" + z.join("\n");
          },
          karten: function (w) {
              return TOENE2.map(function (x, i) { return { i: i, s: String(x[0]) }; }).filter(function (x) { return w.wahl.indexOf("alle") >= 0 || w.wahl.indexOf(x.s) >= 0; })
                  .map(function (x) { return { aufgabe: "Wie heisst dieser Ton? Spiele ihn.", frage: "", vorher: { wahl: ["t" + x.i], text: "aus", noten: "nurnoten" }, zeige: { wahl: ["t" + x.i], text: "ton", noten: "tab" } }; });
          } },
        { id: "leiter", stufe: 2, name: "Dur-Tonleitern", kann: "Die Dur-Tonleitern C, G, D, A, F und B in der 1. Lage spielen", darstellung: true,
          felder: [{ id: "wahl", name: "Tonleitern", viele: true, werte: paare(["C", "G", "D", "A", "F", "B"]), start: ["C", "G"] },
                   { id: "umfang", name: "Umfang", werte: [["grund", "Grundton bis Grundton"], ["lage", "alle Töne der Lage"]] },
                   { id: "text", name: "Beschriftung", werte: [["ton", "Tonnamen"], ["zahl", "Stufen 1–7"], ["aus", "nichts"]] }],
          hinweis: "Hellblau = Pentatonik, dunkler Ring = Grundton, grün = 4. Ton, rot = 7. Ton (Leitton).",
          quelle: function (w) { return kopf("Dur-Tonleitern in der 1. Lage", w.noten, !teileVon(w.noten).noten && !teileVon(w.noten).tab && w.wahl.length > 1 ? 2 : 1) + "\n" + w.wahl.map(function (t) { return leiterBild(t, w.umfang, w.noten, w.text); }).join("\n"); },
          karten: function (w) { return w.wahl.map(function (t) { return { aufgabe: "Spiele diese Tonleiter auf und ab", frage: t + "-Dur", zeige: { wahl: [t] } }; }); } },
        { id: "penta", stufe: 2, name: "Pentatonik", kann: "Die Pentatonik in der Em-/G- und der Am-/C-Form spielen und damit improvisieren", darstellung: true,
          felder: [{ id: "form", name: "Form", viele: true, werte: [["em", "Em-/G-Form"], ["am", "Am-/C-Form"]] },
                   { id: "ton", name: "Tonart", werte: Object.keys(PENTA_TON).map(function (k) { return [k, PENTA_TON[k][0]]; }) },
                   { id: "sicht", name: "Grundton", werte: [["moll", "Moll (1 b3 4 5 b7)"], ["dur", "Dur (1 2 3 5 6)"]] },
                   { id: "text", name: "Beschriftung", werte: [["zahl", "Zahlen"], ["ton", "Tonnamen"], ["aus", "nichts"]] }],
          quelle: function (w) {
              var t = PENTA_TON[w.ton], name = w.sicht === "dur" ? t[0].split(" / ")[1] : w.ton;
              return kopf("Pentatonik " + name, w.noten, w.noten === "" ? 2 : 1) + "\n" + w.form.map(function (f) { return pentaBild(f, t[1], w.sicht, w.noten, w.text, PENTA[f].name); }).join("\n");
          },
          karten: function (w) { var l = []; w.form.forEach(function (f) { Object.keys(PENTA_TON).forEach(function (k) {
              l.push({ aufgabe: "Spiele diese Pentatonik auf und ab", frage: (w.sicht === "dur" ? PENTA_TON[k][0].split(" / ")[1] : k) + " in der " + PENTA[f].name, zeige: { form: [f], ton: k } }); }); }); return l; } },
        { id: "blues", stufe: 2, name: "Blues, 12 Takte", kann: "Über einen 12-taktigen Blues begleiten und improvisieren", darstellung: true, zusatz: "takt",
          felder: [{ id: "ton", name: "Tonart", werte: paare(["A", "E", "G"]) }],
          quelle: bluesBlatt, ireal: bluesIreal,
          karten: function (w) { return BLUES_TAKTE.map(function (s, i) { return { aufgabe: "Welcher Akkord kommt in diesem Takt?", frage: "Blues in " + w.ton + ", Takt " + (i + 1), zeige: { takt: i + 1 } }; }); } },
        { id: "schlag2", stufe: 2, name: "Schlagmuster ab und auf", kann: "Schlagmuster mit Ab- und Aufschlag in Unterteilung spielen", darstellung: false,
          felder: [{ id: "wahl", name: "Muster aus der Schlagmustertabelle", viele: true, werte: [["5", "Sm 5 (4/4)"], ["6", "Sm 6 (4/4)"], ["7", "Sm 7 (3/4)"], ["8", "Sm 8 (4/4)"], ["9", "Sm 9 (4/4)"], ["10", "Sm 10 (4/4)"], ["12", "Sm 12 (6/4)"], ["13", "Sm 13 (6/8)"], ["14", "Sm 14 (6/8)"]], start: ["5", "6", "7", "8", "9", "10"] }],
          datei: "blaetter/schlagmuster.txt", ausDatei: schlagAusDatei, karten: schlagKarten },
        { id: "zupf2", stufe: 2, name: "Zupfmuster geschlossen", kann: "Geschlossene Zupfmuster spielen", darstellung: true,
          felder: [{ id: "wahl", name: "Akkorde", viele: true, werte: paare(AKKORDE.concat(["A7", "D7", "E7", "G7", "H7"])), start: ["C", "Am", "D7", "G"] },
                   { id: "muster", name: "Muster", werte: Object.keys(MUSTER2).map(function (k) { return [k, MUSTER2[k].name + " (" + MUSTER2[k].takt + ")"]; }) }],
          hinweis: "D = Daumen auf der Bass-Saite mit dem Grundton, ZMR = Zeige-, Mittel- und Ringfinger zupfen g-, h- und e-Saite gleichzeitig.",
          quelle: function (w) { return kopf("Zupfmuster " + MUSTER2[w.muster].name, w.noten, w.wahl.length > 1 ? 2 : 1) + "\n" + w.wahl.map(function (a) { return zupfBild(a, w.muster, w.noten); }).join("\n"); },
          start: "tab",
          karten: function (w) { return w.wahl.map(function (a) { return { aufgabe: "Zupfe dieses Muster viermal", frage: a + " mit " + MUSTER2[w.muster].name, zeige: { wahl: [a] } }; }); } },
        { id: "rhythmus2", stufe: 2, name: "Sechzehntel lesen", kann: "Sechzehntelfiguren (tagatege, tagate, tatege) lesen und spielen", darstellung: false,
          felder: [{ id: "text", name: "Silben", werte: [["ja", "zeigen"], ["nein", "weglassen"]] }], neu: true,
          blatt: function (w) { return { lesen: "rhythmus", fig: "ta,tate,tagatege,tagate,tatege", zeilen: w.einzeln ? 1 : 6, takte: 2, silben: w.text === "ja" ? 1 : 0 }; },
          karten: rhythmusKarten, mehr: "lesen.html" }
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
        if (t.zusatz) { var tk = parseInt(q.get(t.zusatz), 10); w[t.zusatz] = tk >= 1 && tk <= 12 ? tk : ""; }   // Karte: nur dieser Takt (Blues)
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

    return { LISTE: LISTE, THEMEN: THEMEN, thema: thema, werte: werte, adresse: adresse, quelle: quelle, zeichnetSelbst: zeichnetSelbst, artVon: artVon, teileVon: teileVon };
})();

if (typeof module !== "undefined") module.exports = STUFEN;
