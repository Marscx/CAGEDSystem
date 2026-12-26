// =============================================================================
// Lese-Blatt: Rhythmus-Kärtli und Noten-Wörter (blatt.html?lesen=…, Eingabe: lesen.html)
// =============================================================================
// Nach Marcs Blättern «Sechzehntelfiguren Einführung Kärtlivorlage», «Noten Wörteraufgabe (Violinschlüssel)»
// und «FACE Wörterspiel». Das ganze Blatt steht im Link; gezeichnet wird mit noten.js (abcjs).
//
// Schreibweise:
//   lesen=karten          Rhythmus-Kärtli: je Figur ein Kärtchen mit Silben darüber (zum Ausschneiden)
//   lesen=rhythmus        Übungszeilen: Takte aus zufälligen Figuren, z=Zahl wählt die Folge (gleiche Zahl = gleiches Blatt)
//        fig=ta,tate,tagatege,tagate,tatege      Figuren (Liste FIGUREN), zeilen=6, takte=2, schlaege=4 (Taktart 2/4 bis 7/4), silben=1 (Silben darunter)
//   lesen=woerter         Noten-Wörter: Sätze unter einem Notensystem, Buchstaben = Notennamen
//        text=Satz|Satz   Sätze (| = neue Zeile), noten=FACE (welche Buchstaben als Noten gelten; B = b', H = h')
//        aufgabe=schreiben   Buchstaben stehen da, Noten fehlen («Noten Wörteraufgabe»)
//        aufgabe=lesen       Noten stehen da, Buchstaben fehlen («FACE Wörterspiel»)
//        aufgabe=loesung     beides (Lösungsblatt)
//   titel=…               eigene Überschrift
// =============================================================================

var LESEN = (function () {
    "use strict";

    var BLAETTER = {
        karten: { name: "Rhythmus-Kärtli" },
        rhythmus: { name: "Rhythmus lesen" },
        woerter: { name: "Noten-Wörter" }
    };

    // Figuren für einen Schlag: n = Dauern für noten.js (s=linie), silben, b = Breite des Kärtchens
    var FIGUREN = {
        ta: { n: "4", silben: "ta", b: 60 },
        tate: { n: "8_8", silben: "ta,te", b: 90 },
        tagatege: { n: "16_16_16_16", silben: "ta,ga,te,ge", b: 125 },
        tagate: { n: "16_16_8", silben: "ta,ga,te", b: 110 },
        tatege: { n: "8_16_16", silben: "ta,te,ge", b: 110 },
        tage: { n: "8._16", silben: "ta,ge", b: 90 },
        triole: { n: "3:8_8_8", silben: "ta,te,ti", b: 110 },
        synkope: { n: "16_8_16", silben: "ta,ga,ge", b: 110 },   // kurz – lang – kurz
        pause: { n: "z4", silben: "–", b: 60 }
    };
    var REIHE = ["ta", "tate", "tagatege", "tagate", "tatege", "tage", "triole", "synkope", "pause"];
    var STANDARD_FIG = ["ta", "tate", "tagatege", "tagate", "tatege"];   // wie Marcs Kärtlivorlage

    // Sätze aus Marcs Blättern (Noten-Wörteraufgabe, FACE Wörterspiel) – für «Zufällige Sätze» auf der Eingabeseite
    var SAETZE = [
        "Zeigt was ihr könnt und gebt Gas", "Das Chuchichäschtli bleibt in der Chuchi", "Fahren wir mit der Blechbüchse nach Bern",
        "Fahrradsattel", "Schlaraffenland", "Rasend schneller Leopard", "Fischers Fritz fischt frische Fische", "Frische Erdbeertorte",
        "Die englische Teezeit heisst Teatime", "Schneeballschlacht", "Schlafwandelnde Seelöwenmütter"
    ];
    var STANDARD_TEXT = SAETZE.slice(0, 3);

    // Buchstabe → Ton im Violinschlüssel (im System: f' bis e'')
    var LAGE = { F: "F", G: "G", A: "A", H: "B", B: "_B", C: "c", D: "d", E: "e" };

    function einstellungen(q) {
        var art = BLAETTER[q.get("lesen")] ? q.get("lesen") : "karten";
        var fig = (q.get("fig") || "").split(",").filter(function (f) { return FIGUREN[f]; });
        var noten = (q.get("noten") || "FACE").toUpperCase().split("").filter(function (b, i, a) { return LAGE[b] && a.indexOf(b) === i; });
        var text = (q.get("text") || "").split("|").map(function (s) { return s.trim(); }).filter(Boolean);
        return {
            art: art, fig: fig.length ? fig : STANDARD_FIG.slice(), z: Math.abs(parseInt(q.get("z"), 10) || 1),
            zeilen: Math.max(1, Math.min(10, parseInt(q.get("zeilen"), 10) || 6)), takte: Math.max(1, Math.min(3, parseInt(q.get("takte"), 10) || 2)),
            silben: q.get("silben") === "1", schlaege: Math.max(2, Math.min(7, parseInt(q.get("schlaege"), 10) || 4)), noten: noten.length ? noten : ["F", "A", "C", "E"], text: text.length ? text : STANDARD_TEXT.slice(),
            aufgabe: ["schreiben", "lesen", "loesung"].indexOf(q.get("aufgabe")) >= 0 ? q.get("aufgabe") : "schreiben", titel: q.get("titel")
        };
    }

    // Zufall mit Startzahl (mulberry32): dieselbe Zahl gibt immer dasselbe Blatt
    function zufall(start) {
        var a = start >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            var t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function folge(e) {   // Zeilen × Takte × 4 Schläge
        var r = zufall(e.z), zeilen = [];
        for (var i = 0; i < e.zeilen; i++) {
            var takte = [];
            for (var t = 0; t < e.takte; t++) {
                var schlaege = [];
                for (var s = 0; s < e.schlaege; s++) schlaege.push(e.fig[Math.floor(r() * e.fig.length)]);
                takte.push(schlaege);
            }
            zeilen.push(takte);
        }
        return zeilen;
    }

    // ---------- Noten-Wörter: Text in Zeilen von höchstens 42 Zeichen, je Zeichen ein Platz im System ----------
    function umbrechen(saetze) {
        var zeilen = [];
        saetze.forEach(function (satz) {
            var zeile = "";
            satz.split(/\s+/).forEach(function (w) {
                if (zeile && (zeile + " " + w).length > 42) { zeilen.push(zeile); zeile = w; }
                else zeile = zeile ? zeile + " " + w : w;
            });
            if (zeile) zeilen.push(zeile);
        });
        return zeilen;
    }
    function istNote(ch, e) { var g = ch.toUpperCase(); return /[A-Za-z]/.test(ch) && e.noten.indexOf(g) >= 0; }
    function wortAbc(zeile, e) {
        var t = [];
        zeile.split("").forEach(function (ch) {
            if (ch === " ") { t.push("x2"); return; }
            if (!/[A-Za-zÄÖÜäöüé]/.test(ch)) return;
            var note = istNote(ch, e), b = '"_' + ch + '"';
            if (note && e.aufgabe === "lesen") t.push(LAGE[ch.toUpperCase()] + "4");
            else if (note && e.aufgabe === "loesung") t.push(b + LAGE[ch.toUpperCase()] + "4");
            else t.push(b + "x4");
        });
        return t.join(" ");
    }
    function auftrag(e) {
        var n = e.noten.join(" ");
        if (e.aufgabe === "schreiben") return "Findet alle Buchstaben " + n + " und schreibt die Noten darüber ins Notensystem.";
        if (e.aufgabe === "lesen") return "Lest die Noten und schreibt die fehlenden Buchstaben (" + n + ") darunter.";
        return "Lösung: die Buchstaben " + n + " als Noten.";
    }

    function bauen(q) {
        var e = einstellungen(q), z = [];
        var titel = e.titel || (e.art === "karten" ? "Rhythmus-Kärtli" : e.art === "rhythmus" ? "Rhythmus lesen" :
            "Noten-Wörter" + (e.aufgabe === "loesung" ? " – Lösung" : ""));
        z.push("titel: " + titel, "format: hoch", "autor: -", "fuss: CC BY-NC-SA 4.0 Marc Scheidegger");
        if (e.art === "karten") {
            z.push("spalten: 2", "groesse: 230", "rahmen: 1");
            e.fig.forEach(function (f) {
                var x = FIGUREN[f];
                z.push("noten: s=linie&ende=0&breite=" + x.b + "&n=" + x.n.replace(/_/g, "_"), "  oben: " + x.silben.split(",").join(" "));
            });
        } else if (e.art === "rhythmus") {
            z.push("text: Klatscht oder spielt jede Zeile – zuerst langsam mit Silben, dann zum Metronom.", "spalten: 1");
            if (e.zeilen > 6) z.push("dicht: 1", "groesse: " + Math.min(100, Math.floor(100 * 7.5 / e.zeilen * (e.silben ? .85 : 1))));   // mehr Zeilen: kleiner, damit eine Seite reicht
            folge(e).forEach(function (takte, i) {
                var n = [], silben = [];
                takte.forEach(function (schlaege, t) {
                    if (t) n.push("|");
                    schlaege.forEach(function (f) {
                        n.push(FIGUREN[f].n.split("_").join("_"));
                        if (f === "pause") silben.push("–"); else silben = silben.concat(FIGUREN[f].silben.split(","));
                    });
                });
                z.push("noten: s=rhythmus&m=" + e.schlaege + "/4&breite=" + Math.min(720, 120 + 75 * e.schlaege * e.takte) + "&n=" + n.join(",") +
                    (e.silben ? "&text=" + silben.join(",") : ""), "  oben: " + (i + 1));
            });
        } else {
            z.push("text: " + auftrag(e), "spalten: 1", "groesse: 86");
            umbrechen(e.text).forEach(function (zeile) { z.push("noten: breite=640&ende=|&abc=" + wortAbc(zeile, e) + " |"); });
        }
        return { e: e, quelle: z.join("\n"), titel: titel };
    }
    function quelle(q) { return bauen(q).quelle; }
    function titel(q) { return bauen(q).titel; }

    // ---------- MusicXML: Rhythmus auf einer Linie (Schlagzeug) bzw. die Noten der Wörter mit Buchstaben als Liedtext ----------
    function musicxml(q) {
        var b = bauen(q), e = b.e, takte = [], T = e.art !== "woerter" && e.fig.indexOf("triole") >= 0 ? 3 : 1;   // Triolen: feinere Einteilung (12 statt 4 je Viertel)
        var esc = function (x) { return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
        var TYP = { 1: "whole", 2: "half", 4: "quarter", 8: "eighth", 16: "16th" };
        function note(d, punkt, pause, balken, silbe, ton, tr) {   // d in 1/16 (divisions 4); tr: Triole, 1–3 = wievielte Note
            var s = "<note>" + (pause ? "<rest/>" : ton ? "<pitch><step>" + ton.step + "</step>" + (ton.alter ? "<alter>" + ton.alter + "</alter>" : "") +
                "<octave>" + ton.oct + "</octave></pitch>" : "<unpitched><display-step>B</display-step><display-octave>4</display-octave></unpitched>") +
                "<duration>" + d * T * (tr ? 2 / 3 : 1) + "</duration><type>" + TYP[punkt ? 16 / (d / 1.5) : 16 / d] + "</type>" + (punkt ? "<dot/>" : "") + (tr ? "<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>" : "") +
                (pause ? "" : "<stem>up</stem>") + (balken || "") + (tr === 1 || tr === 3 ? "<notations><tuplet type=\"" + (tr === 1 ? "start" : "stop") + "\"/></notations>" : "") +
                (silbe ? "<lyric><text>" + esc(silbe) + "</text></lyric>" : "") + "</note>";
            return s;
        }
        if (e.art === "woerter") {
            var TON = { F: ["F", 0, 4], G: ["G", 0, 4], A: ["A", 0, 4], H: ["B", 0, 4], B: ["B", -1, 4], C: ["C", 0, 5], D: ["D", 0, 5], E: ["E", 0, 5] };
            var toene = [];
            e.text.join(" ").split("").forEach(function (ch) {
                if (istNote(ch, e)) { var t = TON[ch.toUpperCase()]; toene.push({ step: t[0], alter: t[1], oct: t[2], silbe: ch }); }
            });
            for (var i = 0; i < toene.length; i += 4) {
                var m = toene.slice(i, i + 4).map(function (t) { return note(4, false, false, "", t.silbe, t); });
                while (m.length < 4) m.push(note(4, false, true));
                takte.push(m.join(""));
            }
        } else {
            var schlaege = e.art === "karten" ? e.fig.slice() : [].concat.apply([], [].concat.apply([], folge(e)));
            while (schlaege.length % 4) schlaege.push("pause");
            for (var j = 0; j < schlaege.length; j += 4) {
                takte.push(schlaege.slice(j, j + 4).map(function (f) {
                    var x = FIGUREN[f], tr = /^3:/.test(x.n), teile = x.n.replace(/^3:/, "").split("_"), si = x.silben.split(",");
                    return teile.map(function (d, k) {
                        var p = /^z/.test(d), punkt = /\.$/.test(d), w = 16 / parseInt(d.replace(/^z/, ""), 10) * (punkt ? 1.5 : 1);
                        var balken = teile.length > 1 ? "<beam number=\"1\">" + (k === 0 ? "begin" : k === teile.length - 1 ? "end" : "continue") + "</beam>" : "";
                        var d16 = teile.map(function (t) { return /16/.test(t); });
                        if (teile.length > 1 && d16[k]) {   // zweiter Balken für Sechzehntel
                            var vor = k > 0 && d16[k - 1], nach = k < teile.length - 1 && d16[k + 1];
                            balken += "<beam number=\"2\">" + (vor && nach ? "continue" : vor ? "end" : nach ? "begin" : (k === 0 ? "forward hook" : "backward hook")) + "</beam>";
                        }
                        return note(w, punkt, p, balken, e.silben || e.art === "karten" ? (p ? "" : si[k]) : "", null, tr ? k + 1 : 0);
                    }).join("");
                }).join(""));
            }
        }
        var rhythmus = e.art !== "woerter";
        var inhalt = takte.map(function (t, i) {
            return '<measure number="' + (i + 1) + '">' + (!i ? "<attributes><divisions>" + 4 * T + "</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time>" +
                (rhythmus ? "<staff-details><staff-lines>1</staff-lines></staff-details><clef><sign>percussion</sign></clef>" : "<clef><sign>G</sign><line>2</line></clef>") +
                "</attributes>" : "") + t + (i === takte.length - 1 ? '<barline location="right"><bar-style>light-heavy</bar-style></barline>' : "") + "</measure>";
        }).join("");
        return '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n' +
            '<score-partwise version="4.0"><work><work-title>' + esc(b.titel) + "</work-title></work>" +
            '<identification><creator type="composer">Marc Scheidegger</creator><rights>CC BY-NC-SA 4.0</rights></identification>' +
            '<part-list><score-part id="P1"><part-name>' + (rhythmus ? "Rhythmus" : "Noten") + '</part-name></score-part></part-list><part id="P1">' + inhalt + "</part></score-partwise>\n";
    }

    return { BLAETTER: BLAETTER, FIGUREN: FIGUREN, REIHE: REIHE, SAETZE: SAETZE, quelle: quelle, titel: titel, musicxml: musicxml };
})();

if (typeof module !== "undefined") module.exports = LESEN;
