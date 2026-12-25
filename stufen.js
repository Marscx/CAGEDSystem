// =============================================================================
// Gitarre nach Stufen: Themen aus Marcs Stoffplan (Eingabe: stufen.html)
// =============================================================================
// EIN Einstieg für die bisherigen Blätter: Stufe → Thema → Darstellung (Griffbild, TAB, Noten).
// Diese Datei beschreibt die Themen und zeichnet nur, was es noch nicht gab (Powerchords mit 2 Fingern,
// Stammtöne, Zupfmuster). Alles andere kommt aus formen.js, kadenz.js, lesen.js und blaetter/schlagmuster.txt.
//
// Adresse (stufen.html und blatt.html verstehen dieselben Angaben):
//   stufe=1&thema=akkorde|power|kadenz|toene|schlag|zupf|rhythmus
//   wahl=…       gewählte Akkorde, Töne oder Muster, durch Komma getrennt
//   ton=C        Tonart (Kadenz)         muster=dzmr|dzmrmz   Zupfmuster
//   text=…       Beschriftung            z=7                  Nummer der Rhythmusfolge
//   noten=…      Darstellung, siehe DARSTELLUNG (leer = nur Griffbild)
//
// Ein neues Thema: Eintrag in THEMEN ergänzen. Felder:
//   felder    was man wählen kann (viele: mehrere Knöpfe, sonst genau einer)
//   blatt(w)  zusätzliche Angaben für blatt.html, w = gewählte Werte
//   karten(w) Karten für «Üben»: frage, vorher (Bild zur Frage, freiwillig), zeige (Lösung)

var STUFEN = (function () {
    "use strict";
    var F = typeof FORMEN !== "undefined" ? FORMEN : typeof require !== "undefined" ? require("./formen.js") : null;

    var LISTE = [
        { nr: 1, name: "Einstieg", ziel: "Ich begleite einfache Songs mit offenen Akkorden und spiele erste Riffs.", fertig: true },
        { nr: 2, name: "Grundstufe" }, { nr: 3, name: "Mittelstufe" }, { nr: 4, name: "Oberstufe" }, { nr: 5, name: "Vertiefung" }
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

    // ---------- Bilder ----------
    // Ein Bild: Griffbild und/oder Notenzeile. noten: [["g"], ["a","c'"] …], tab: ["3-0", …], unten: Text je Note
    function bild(art, x) {
        var t = teileVon(art), z = [], enc = encodeURIComponent, zeile = "";
        if (t.noten || t.tab) {
            zeile = "s=gitarre&breite=" + x.breite + (x.takt ? "&m=" + x.takt : "") + "&n=" + enc(x.n);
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
    function toeneBild(liste, art, text, oben, breite) {   // breite: für alle Bilder eines Blatts gleich, damit die Noten gleich gross sind
        var namen = liste.map(function (x) { return x[2]; });
        return bild(art, {
            griff: "i=gitarre&buende=4&t=" + liste.map(function (x) { return x[0] + "-" + x[1] + "-akk" + (text === "aus" ? "" : "-" + x[2].replace("'", "")); }).join(","),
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
        var g = griffVon(akkord), m = MUSTER[muster], finger = m.folge.split(",");
        var p = finger.map(function (f) { var s = FINGER_SAITE[f] || g.bass; return { s: s, b: g.bund[s] }; });
        var n = p.map(function (x) { return tonName(MIDI[x.s] + x.b) + "-8"; }), gruppen = [];
        for (var i = 0; i < n.length; i += m.balken) gruppen.push(n.slice(i, i + m.balken).join("_"));
        return bild(art, { griff: g.zeile, n: gruppen.join(","), tab: p.map(function (x) { return x.s + "-" + x.b; }), unten: finger, takt: m.takt, breite: 290, oben: akkord + " – " + m.name });
    }

    // ---------- Themen ----------
    var paare = function (l) { return l.map(function (x) { return [x, x]; }); };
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
        { id: "toene", stufe: 1, name: "Stammtöne", kann: "Die Stammtöne auf den Saiten e, h und g in der 1. Lage spielen und benennen", darstellung: true,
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
          ausDatei: function (text, w) {   // nur die gewählten Muster, in zwei Spalten
              var bilder = text.split(/\r?\n(?=noten:|spalten:)/).filter(function (b) { var m = /kasten: Sm (\d+)/.exec(b); return m && w.wahl.indexOf(m[1]) >= 0; });
              return kopf("Schlagmuster", "", w.wahl.length > 1 ? 2 : 1) + "\ngroesse: 150\n" + bilder.join("\n");
          },
          karten: function (w) { return w.wahl.map(function (n) { return { aufgabe: "Spiele das Muster viermal ohne Pause", frage: "Schlagmuster " + n, vorher: { wahl: [n] } }; }); } },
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
          karten: function (w) {
              return [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { var z = (w.z || 1) * 10 + n;
                  return { aufgabe: "Klatsche die Zeile und sprich dazu", frage: "", vorher: { z: z, text: "nein", einzeln: 1 }, zeige: { z: z, text: "ja", einzeln: 1 } }; });
          }, mehr: "lesen.html" }
    ];
    function thema(id) { return THEMEN.filter(function (t) { return t.id === id; })[0] || THEMEN[0]; }

    // Werte aus der Adresse, Unbekanntes durch die Vorgabe ersetzt
    function werte(q) {
        var t = thema(q.get("thema")), w = { thema: t.id, stufe: t.stufe };
        t.felder.forEach(function (f) {
            var erlaubt = f.werte.map(function (x) { return x[0]; });
            if (f.viele) {
                var l = (q.get(f.id) || "").split(",").filter(function (x) { return erlaubt.indexOf(x) >= 0 || (t.id === "toene" && /^t[0-7]$/.test(x)); });
                w[f.id] = l.length ? l : (f.start || erlaubt).slice();
            } else w[f.id] = erlaubt.indexOf(q.get(f.id)) >= 0 ? q.get(f.id) : erlaubt[0];
        });
        if (t.neu) { w.z = Math.max(1, Math.min(99999, parseInt(q.get("z"), 10) || 1)); w.einzeln = q.get("einzeln") ? 1 : ""; }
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
