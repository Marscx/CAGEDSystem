// =============================================================================
// Formen-Blätter (CAGED) in jeder Tonart: blatt.html?formen=…&ton=…   Eingabe: formen.html
// =============================================================================
// Braucht kadenz.js (Tonnamen, Griffbild-Adresse) und kadenz-vorlagen.js (Tonleiter-Muster der Formen).
// Nach Marcs Blättern auf marcscheidegger.ch (Griffe und Muster aus den PDFs ausgelesen, Dezember 2026):
//
//   formen=orientierung   «CAGED Orientierung»: je Form die Saite, auf der ihr Grundton liegt
//                         (C-Form H-Saite, A-Form A-Saite, G-Form G-Saite, E-Form E-Saite, D-Form D-Saite),
//                         alle Töne der Tonart grün und beschriftet, Bund 0–12. In C-Dur = die Stammtöne wie im Blatt.
//   formen=power          «Powerchords CAGED»: dieselben Saiten, dazu der Powerchord der Form an seinem Platz.
//   formen=barre          «CAGED Barré Akkorde»: Tabelle Formen × Dur, Dur7, Moll, Moll7 (+ F-Form).
//                         ton=frei: verschiebbare Formen ohne Lage wie im Blatt, sonst in der Tonart an ihrem Bund.
//   formen=system         «CAGED Gitarrenlogik / Fingersatz-System»: je Form eine Spalte mit der Tonleiter
//                         (Pentatonik hellblau, 4 grün, 7 rot, Grundton mit Ring) und den Arpeggios der Stufen
//                         I–VII (Tonika blau, Subdominante grün, Dominante rot, VII gelb, wie im Blatt).
//   formen=akkorde        Akkordtabellen: sammlung=lage1 («CAGED Akkorde I. Lage», Finger aus «Die Akkorde der 1. Lage»),
//                         mini («Mini Akkorde»), erweitert («Die Erweiterten Akkorde»), ukulele («Ukulele Akkorde»)
//                         oder eigene Liste akkorde=C,G,Am,F (i=ukulele für Ukulele); zahlen=finger für den Fingersatz.
//   formen=diagonal       «Pentatonik diagonaler Fingersatz»: ganzer Hals, der diagonale Weg farbig,
//                         die übrigen Töne der Tonart weiss. start=6 (Zentrum C-Form) oder start=5 (Zentrum G-Form).
// Gemeinsam: ton=C (Dur-Tonart), form=C,A,G,E,D (Auswahl und Reihenfolge), namen=de|en,
//            zahlen=aus|stufe|akkord|ton (Text in den Punkten), rest=leer|zahl|aus (übrige Töne),
//            leiter=dur|penta (4 und 7 im Weg bzw. in der Tonleiter farbig oder nicht), sept=1 (Vierklänge),
//            arten=dur,7,m,m7 (Barré), zeilen=0,1,…,7 (System: 0 = Tonleiter), titel=…

var FORMEN = (function () {
    var K = typeof KADENZ !== "undefined" ? KADENZ : require("./kadenz.js");
    var V = K.vorlagen;
    var DUR = [0, 2, 4, 5, 7, 9, 11], BH = [0, 2, 4, 5, 7, 9, 11], BUCHST = "CDEFGAB";
    var OFFEN = [4, 11, 7, 2, 9, 4];              // leere Saiten 1–6 (e h g d A E)
    var MIDI_OFFEN = [64, 59, 55, 50, 45, 40];    // klingend
    var SAITE = ["e", "H", "G", "D", "A", "E"];
    var REIHE = ["C", "A", "G", "E", "D"];
    var BLAETTER = {
        orientierung: { name: "CAGED Orientierung", format: "quer" },
        power: { name: "Powerchords in den CAGED-Formen", format: "quer" },
        barre: { name: "CAGED Barré-Akkorde", format: "hoch" },
        system: { name: "CAGED Fingersatz-System", format: "hoch" },
        diagonal: { name: "Diagonaler Fingersatz", format: "quer" },
        akkorde: { name: "Akkordtabelle", format: "hoch" }
    };
    var ORIENT = { C: 2, A: 5, G: 3, E: 6, D: 4 };   // Saite des Grundtons je Form (wie im Blatt)
    var FUNKTION = ["akk", "gleit", "leit", "gleit", "leit", "akk", "gelb"];   // Farbe der Stufen I–VII
    // Powerchords: Saite-Feld (Feld 1 = erstes Feld der Form), x = nicht spielen; Grundton auf Saite «g»
    var POWER = {
        C: { g: 5, p: "5-4 3-1 2-2 1-4 x6 x4" }, A: { g: 5, p: "5-3 4-5 3-5 x6 x2 x1" },
        G: { g: 6, p: "6-4 4-1 3-1 2-4 1-4 x5" }, E: { g: 6, p: "6-3 5-5 4-5 x3 x2 x1" },
        D: { g: 4, p: "4-1 3-3 2-4 x6 x5 x1" }
    };
    var BARRE = {
        C: { g: 5, dur: "5-4 4-3 3-1 2-2 1-1 x6", "7": "5-3 4-2 3-3 2-1 x6 x1" },
        A: { g: 5, dur: "5-1 4-3 3-3 2-3 1-1 x6", "7": "5-1 4-3 3-1 2-3 1-1 x6", m: "5-1 4-3 3-3 2-2 1-1 x6", m7: "5-1 4-3 3-1 2-2 1-1 x6" },
        G: { g: 6, dur: "6-4 5-3 4-1 3-1 2-1 1-4", "7": "6-4 5-3 4-1 3-1 2-1 1-2" },
        E: { g: 6, dur: "6-1 5-3 4-3 3-2 2-1 1-1", "7": "6-1 5-3 4-1 3-2 2-1 1-1", m: "6-1 5-3 4-3 3-1 2-1 1-1", m7: "6-1 5-3 4-1 3-1 2-1 1-1" },
        D: { g: 4, dur: "4-1 3-3 2-4 1-3 x6 x5", "7": "4-1 3-3 2-2 1-3 x6 x5", m: "4-1 3-3 2-4 1-2 x6 x5", m7: "4-1 3-3 2-2 1-2 x6 x5" },
        F: { g: 4, dur: "4-3 3-2 2-1 1-1 x6 x5" }
    };
    var ARTEN = {
        dur: { text: "", spalte: "Dur", kind: "major", ireal: "" }, "7": { text: "7", spalte: "Dur 7", kind: "dominant", ireal: "7" },
        m: { text: "m", spalte: "Moll", kind: "minor", ireal: "-" }, m7: { text: "m7", spalte: "Moll 7", kind: "minor-seventh", ireal: "-7" }
    };
    // ---------- Akkordtabellen (Griffe aus Marcs Blättern «CAGED Akkorde I. Lage», «Mini Akkorde»,
    // «Die Erweiterten Akkorde», «Ukulele Akkorde»; Fingersätze aus «Die Akkorde der 1. Lage»).
    // Je Griff: Grundton (deutsch), Art, Griff wie im Songbook (tiefste Saite zuerst), Finger (optional, gleiche Reihenfolge).
    // null = leeres Feld in der Tabelle (wie im Blatt).
    var SAMMLUNG = {
        lage1: { name: "Die Akkorde der I. Lage", spalten: ["Dur", "Dur 7", "Moll", "Moll 7"], dicht: true, griffe: [
            ["C", "", "x32010", "x32x1x"], ["C", "7", "x32310", "x3241x"], null, null,
            ["A", "", "x02220", "xx123x"], ["A", "7", "x02020", "xx1x2x"], ["A", "m", "x02210", "xx231x"], ["A", "m7", "x02010", "xx2x1x"],
            ["G", "", "320003", "21xxx3"], ["G", "7", "320001", "32xxx1"], null, null,
            ["E", "", "022100", "x231xx"], ["E", "7", "020100", "x2x1xx"], ["E", "m", "022000", "x12xxx"], ["E", "m7", "020000", "x1xxxx"],
            ["D", "", "xx0232", "xxx132"], ["D", "7", "xx0212", "xxx213"], ["D", "m", "xx0231", "xxx231"], ["D", "m7", "xx0211", "xxx211"],
            ["F", "", "xx3211", "xx3211"], null, null, null,
            null, ["H", "7", "x21202", "x213x4"], null, ["H", "m7", "x20202", "x1x2x3"]] },
        mini: { name: "Mini-Akkorde", spalten: ["", "", ""], griffe: [
            ["C", "", "xxx010"], null, null,
            ["A", "", "xxx220"], ["A", "m", "xxx210"], ["A", "7", "xxx020"],
            ["G", "", "xxx003"], null, ["G", "7", "xxx001"],
            ["E", "", "xxx100"], ["E", "m", "xxx000"], ["E", "7", "xxx130"],
            ["D", "", "xxx232"], ["D", "m", "xxx231"], ["D", "7", "xxx212"],
            ["F", "", "xxx211"], ["H", "7", "xxx202"], ["H", "m", "xxx432"],
            ["Fis", "m", "xxx222"]] },
        erweitert: { name: "Die erweiterten Akkorde", spalten: ["maj7", "7", "m7", "m7b5"], griffe: [
            ["C", "maj7", "x32000"], ["C", "7", "x32310"], null, null,
            ["A", "maj7", "x02120"], ["A", "7", "x02020"], ["A", "m7", "x02010"], ["A", "m7b5", "x01013"],
            ["G", "maj7", "xx0002"], ["G", "7", "320001"], null, ["G", "m7b5", "3x332x"],
            null, ["E", "7", "020100"], ["E", "m7", "020000"], null,
            ["D", "maj7", "xx0222"], ["D", "7", "xx0212"], ["D", "m7", "xx0211"], ["D", "m7b5", "xx0111"],
            ["F", "maj7", "xx3210"], null, null, null] },
        ukulele: { name: "Ukulele-Akkorde", instrument: "ukulele", spalten: ["", "", ""], griffe: [
            ["C", "", "0003"], null, ["C", "7", "0001"],
            ["A", "", "2100"], ["A", "m", "2000"], ["A", "7", "0100"],
            ["G", "", "0232"], ["G", "m", "0231"], ["G", "7", "0212"],
            ["E", "", "4442"], ["E", "m", "4432"], ["E", "7", "1202"],
            ["D", "", "2220"], ["D", "m", "2210"], ["D", "7", "2020"],
            ["F", "", "2010"], null, null,
            ["B", "", "3211"], null, null,
            ["H", "7", "4320"], null, null] }
    };
    var AKK_ART = {
        "": { iv: [0, 4, 7], kind: "major", ireal: "" }, "7": { iv: [0, 4, 7, 10], kind: "dominant", ireal: "7" },
        m: { iv: [0, 3, 7], kind: "minor", ireal: "-" }, m7: { iv: [0, 3, 7, 10], kind: "minor-seventh", ireal: "-7" },
        maj7: { iv: [0, 4, 7, 11], kind: "major-seventh", ireal: "^7" }, m7b5: { iv: [0, 3, 6, 10], kind: "half-diminished", ireal: "h7" }
    };
    var UKE_OFFEN = [9, 4, 0, 7], UKE_MIDI = [69, 64, 60, 67];   // Saiten 1–4 (A E C G), G hoch

    var INTERVALL = { 0: "1", 1: "b9", 2: "9", 3: "b3", 4: "3", 5: "4", 6: "b5", 7: "5", 8: "#5", 9: "6", 10: "b7", 11: "7" };

    function mod(a) { return ((a % 12) + 12) % 12; }
    function einstellungen(q) {
        var k = q.get("ton") === "frei" ? null : K.tonart(q.get("ton") || "C");
        var formen = (q.get("form") || "").split(",").map(function (f) { return f.trim().toUpperCase(); })
            .filter(function (f) { return REIHE.indexOf(f) >= 0 || f === "F"; });
        var wahl = function (n, liste, std) { return liste.indexOf(q.get(n)) >= 0 ? q.get(n) : std; };
        return {
            art: BLAETTER[q.get("formen")] ? q.get("formen") : "orientierung", k: k || K.tonart("C"), frei: !k,
            formen: formen.length ? formen : REIHE.slice(), sprache: q.get("namen") === "en" ? "en" : "de",
            zahlen: wahl("zahlen", ["aus", "stufe", "akkord", "ton", "finger"], "aus"), rest: wahl("rest", ["leer", "zahl", "aus"], "leer"),
            penta: q.get("leiter") === "penta", sept: q.get("sept") === "1", start: q.get("start") === "5" ? 5 : 6,
            arten: (q.get("arten") || "dur,7,m,m7").split(",").filter(function (a) { return ARTEN[a]; }),
            zeilen: (q.get("zeilen") || "0,1,2,3,4,5,6,7").split(",").map(Number).filter(function (z) { return z >= 0 && z <= 7; }),
            sammlung: SAMMLUNG[q.get("sammlung")] ? q.get("sammlung") : q.get("akkorde") ? "" : "lage1",
            liste: q.get("akkorde") || "", instrument: q.get("i") === "ukulele" ? "ukulele" : "gitarre",
            titel: q.get("titel")
        };
    }

    // Tonname eines Tons h (Halbtöne über der Tonika): Leiterton richtig geschrieben, sonst als erniedrigte Stufe
    function tonVon(k, h) {
        var i = DUR.indexOf(mod(h));
        if (i >= 0) return K.stufenton(k, i, 0);
        return K.stufenton(k, DUR.indexOf(mod(h + 1)), -1);
    }
    function stufe(h) { return K.stufenText(h); }
    // Farbe eines Tonleitertons: Pentatonik hellblau, 4 grün (Gleitton), 7 rot (Leitton) – im Pentatonik-Modus weiss
    function leiterFarbe(h, e) {
        h = mod(h);
        if (h === 5 || h === 11) return e.penta ? "o" : h === 5 ? "gleit" : "leit";
        return "penta";
    }
    function text(e, h, wurzel) {   // Text im Punkt: Stufe der Tonart, Intervall zum Akkordgrundton oder Tonname
        if (e.zahlen === "stufe") return stufe(h);
        if (e.zahlen === "akkord") return INTERVALL[mod(h - (wurzel || 0))];
        if (e.zahlen === "ton") return K.name(tonVon(e.k, h), e.sprache);
        return "";
    }
    // Punkt für die Griffbild-Adresse: Saite-Bund-Farbe[!]-Text
    function t(p) { return p.s + "-" + p.b + "-" + p.farbe + (p.ring ? "!" : "") + (p.text ? "-" + String(p.text).replace(/[,&]/g, "") : ""); }
    function adresse(punkte, extra) {
        return "i=gitarre" + (extra || "") + "&t=" + punkte.map(t).join(",");
    }

    // ---------- Griffform (Barré, Powerchord) an ihren Platz in der Tonart setzen ----------
    function griff(text, g, e) {
        var stumm = [], pk = [];
        text.split(" ").forEach(function (w) {
            if (/^x/.test(w)) stumm.push(+w.slice(1));
            else { var z = w.split("-"); pk.push({ s: +z[0], f: +z[1] }); }
        });
        var wurzel = pk.filter(function (p) { return p.s === g; })[0];
        pk.forEach(function (p) { p.rel = mod(OFFEN[p.s - 1] + p.f - OFFEN[g - 1] - wurzel.f); });
        var d = 0;
        if (!e.frei) {
            d = mod(K.hoehe(e.k) - OFFEN[g - 1]) - wurzel.f;
            if (Math.min.apply(null, pk.map(function (p) { return p.f + d; })) < 0) d += 12;
        }
        pk.forEach(function (p) { p.b = p.f + d; p.midi = MIDI_OFFEN[p.s - 1] + p.b; });
        return { punkte: pk, stumm: stumm };
    }

    // ---------- Orientierung: Töne der Tonart auf der Grundton-Saite der Form, Bund 0–12 ----------
    function linie(form, e) {
        var s = ORIENT[form], liste = [];
        for (var b = 0; b <= 12; b++) {
            var h = mod(OFFEN[s - 1] + b - K.hoehe(e.k));
            if (DUR.indexOf(h) < 0) continue;
            // grün wie in Marcs Blatt (weisse Punkte würden in griff.js ohne andere Farben blau)
            liste.push({ s: s, b: b, farbe: "gleit", ring: h === 0, h: h, text: K.name(tonVon(e.k, h), e.sprache), midi: MIDI_OFFEN[s - 1] + b });
        }
        return liste;
    }
    function orientierung(e, mitPower) {
        var bilder = [];
        e.formen.filter(function (f) { return ORIENT[f]; }).forEach(function (form) {
            var pk = linie(form, e), extra = "&ab=1&buende=12", akkord = null, stumm = [];
            if (mitPower) {
                var gr = griff(POWER[form].p, POWER[form].g, { k: e.k });
                if (Math.max.apply(null, gr.punkte.map(function (p) { return p.b; })) > 12 && Math.min.apply(null, gr.punkte.map(function (p) { return p.b; })) >= 12)
                    gr.punkte.forEach(function (p) { p.b -= 12; p.midi -= 12; });
                var hoch = Math.max.apply(null, gr.punkte.map(function (p) { return p.b; }));
                if (hoch > 12) extra = "&ab=1&buende=" + hoch;
                var belegt = {};
                gr.punkte.forEach(function (p) {
                    var h = mod(p.rel), name = K.name(tonVon(e.k, p.rel), e.sprache);
                    belegt[p.s + "-" + p.b] = { s: p.s, b: p.b, farbe: "akk", ring: h === 0, h: p.rel, text: e.zahlen === "stufe" || e.zahlen === "akkord" ? INTERVALL[h] : name, midi: p.midi };
                });
                pk = pk.filter(function (p) { return !belegt[p.s + "-" + p.b]; }).concat(Object.keys(belegt).map(function (x) { return belegt[x]; }));
                stumm = gr.stumm;
                akkord = gr.punkte;
            }
            var alle = pk.concat(stumm.map(function (s) { return { s: s, b: 0, farbe: "x" }; }));
            var g = K.name(e.k, e.sprache);
            bilder.push({
                form: form, abfrage: adresse(alle, extra), punkte: pk.filter(function (p) { return p.s === ORIENT[form]; }), akkord: akkord,
                oben: mitPower ? g + "5 – " + form + "-Form (Grundton auf der " + SAITE[ORIENT[form] - 1] + "-Saite)"
                               : form + "-Form – " + SAITE[ORIENT[form] - 1] + "-Saite",
                harmonie: mitPower ? { ton: e.k, kind: "power", text: "5" } : null
            });
        });
        return {
            titel: mitPower ? "Powerchords in " + K.name(e.k, e.sprache) + " – CAGED-Formen" : "CAGED Orientierung in " + K.name(e.k, e.sprache) + "-Dur",
            format: "quer", spalten: 2, bilder: bilder,
            ireal: mitPower ? { stil: "Rock", art: "5" } : { stil: "Pop", vamp: true }
        };
    }

    // ---------- Barré-Akkorde: Formen × Arten ----------
    function barre(e) {
        var bilder = [], formen = e.formen.slice();
        if (formen.length === 5 && !/F/.test(formen.join(""))) formen.push("F");   // wie im Blatt: F-Form am Schluss
        var spalten = e.arten.filter(function (a) { return formen.some(function (f) { return BARRE[f][a]; }); });
        formen.forEach(function (form) {
            if (!BARRE[form]) return;
            spalten.forEach(function (a) {
                if (!BARRE[form][a]) { bilder.push({ leer: true }); return; }
                var gr = griff(BARRE[form][a], BARRE[form].g, e);
                var pk = gr.punkte.map(function (p) {
                    var h = mod(p.rel);
                    return { s: p.s, b: p.b, farbe: "akk", ring: h === 0, h: p.rel, midi: p.midi,
                        text: e.zahlen === "aus" ? "" : e.zahlen === "ton" ? K.name(tonVon(e.k, p.rel), e.sprache) : INTERVALL[h] };
                });
                var alle = pk.concat(gr.stumm.map(function (s) { return { s: s, b: 0, farbe: "x" }; }));
                var hoch = Math.max.apply(null, pk.map(function (p) { return p.b; }));
                var extra = e.frei ? "&frei=1&buende=" + Math.max(4, hoch) : "";
                var name = e.frei ? form + "-Form " + ARTEN[a].spalte : K.name(e.k, e.sprache) + ARTEN[a].text + " (" + form + "-Form)";
                bilder.push({ form: form, abfrage: adresse(alle, extra), punkte: pk, akkord: pk, oben: name,
                    harmonie: { ton: e.k, kind: ARTEN[a].kind, text: ARTEN[a].text },
                    ireal: e.frei ? "" : K.name(e.k, "en") + ARTEN[a].ireal });
            });
        });
        return {
            titel: e.frei ? "CAGED Barré-Akkorde" : "CAGED Barré-Akkorde in " + K.name(e.k, e.sprache),
            format: "hoch", spalten: spalten.length, dicht: formen.length > 4, bilder: bilder,
            ireal: { stil: "Pop", akkorde: spalten.map(function (a) { return ARTEN[a].ireal; }) }
        };
    }

    // ---------- Fingersatz-System: Tonleiter und Arpeggios I–VII je Form ----------
    function muster(form) {   // alle Töne der drei Griffbilder aus Marcs 2-5-1-Blatt der Form = die ganze Tonleiter
        var u = {};
        ((V["251"] && V["251"][form] && V["251"][form].bilder) || []).forEach(function (b) {
            b.punkte.split(" ").forEach(function (w) { var z = w.split(","); u[z[0] + "-" + z[1]] = [+z[0], +z[1], +z[4]]; });
        });
        return Object.keys(u).map(function (x) { return u[x]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    }
    var TOKEN = [["1", "1maj7"], ["2m", "2m7"], ["3m", "3m7"], ["4", "4maj7"], ["5", "57"], ["6m", "6m7"], ["7°", "7m7b5"]];
    function system(e) {
        var formen = e.formen.filter(function (f) { return REIHE.indexOf(f) >= 0; });
        var reihen = [];
        e.zeilen.forEach(function (z) {
            formen.forEach(function (form) {
                var m = muster(form), felder = Math.max(5, Math.max.apply(null, m.map(function (p) { return p[1]; })));
                var pk, oben, harmonie = null;
                if (z === 0) {
                    pk = m.map(function (p) {
                        var f = leiterFarbe(p[2], e);
                        return [p[0], p[1], f, p[2] === 0 ? 1 : 0, p[2], f === "o" && e.rest === "leer" ? "" : text(e, p[2], 0)];
                    });
                    oben = form + "-Form – Tonleiter";
                } else {
                    var a = K.akkord(TOKEN[z - 1][e.sept ? 1 : 0]), be = K.beschriftung(a, e.k, e.sprache);
                    pk = [];
                    m.forEach(function (p) {
                        var dabei = a.toene.indexOf(mod(p[2])) >= 0;
                        if (!dabei && e.rest === "aus") return;
                        pk.push([p[0], p[1], dabei ? FUNKTION[z - 1] : "o", dabei && mod(p[2]) === a.grund ? 1 : 0, p[2],
                            !dabei && e.rest === "leer" ? "" : text(e, p[2], a.grund)]);
                    });
                    oben = be.akkord + " (" + be.roem + ")";
                    harmonie = { akkord: a };
                }
                var abfrage = K.abfrage(pk, e.k, felder);
                // Lage der Punkte (Bund) aus der Adresse, für MusicXML
                var ab = +(/&ab=(\d+)/.exec(abfrage) || [0, 1])[1];
                var punkte = pk.map(function (p) {
                    var b = ab + p[1] - 1;
                    return { s: p[0], b: b, farbe: p[2], h: p[4], midi: MIDI_OFFEN[p[0] - 1] + b };
                }).filter(function (p) { return p.farbe !== "o"; });
                reihen.push({ form: form, zeile: z, abfrage: abfrage, oben: oben, punkte: punkte, harmonie: harmonie });
            });
        });
        return {
            titel: "CAGED Fingersatz-System in " + K.name(e.k, e.sprache) + "-Dur", format: "hoch", spalten: formen.length, dicht: true,
            bilder: reihen, ireal: { stil: "Pop", stufen: e.zeilen.filter(function (z) { return z > 0; }) }
        };
    }

    // ---------- Diagonaler Fingersatz über den ganzen Hals ----------
    // Je Saite abwechselnd «tief» (7 1 2 3 4) und «hoch» (4 5 6 7); der erste Ton einer Saite ist derselbe Ton wie
    // der letzte der Saite darunter (so wie in Marcs Blättern). start=6: E-Saite tief (Zentrum C-Form),
    // start=5: E-Saite hoch, A-Saite tief (Zentrum G-Form).
    function weg(e) {
        var TIEF = [11, 0, 2, 4, 5], HOCH = [5, 7, 9, 11];   // Stufen 7 1 2 3 4 bzw. 4 5 6 7 als Halbtöne über der Tonika
        var art = function (s) { return (e.start === 6 ? s % 2 === 0 : s % 2 === 1) ? TIEF : HOCH; };
        var liste = [], midi = null;
        for (var s = 6; s >= 1; s--) {
            art(s).forEach(function (h, i) {
                if (midi === null) {   // erster Ton auf der E-Saite: tiefster Bund ab 0
                    midi = MIDI_OFFEN[5] + mod(K.hoehe(e.k) + h - OFFEN[5]);
                    // Grundton auf der leeren E-Saite: die 7 darunter gibt es nicht, der Weg beginnt beim Grundton
                    if (h === 11 && mod(K.hoehe(e.k) - OFFEN[5]) === 0) { midi = null; return; }
                } else if (i > 0) {
                    var vorher = mod(midi - K.hoehe(e.k));
                    midi += mod(h - vorher) || 12;
                }
                liste.push({ s: s, b: midi - MIDI_OFFEN[s - 1], h: mod(midi - K.hoehe(e.k)), midi: midi, erster: i === 0 });
            });
        }
        return liste;
    }
    function diagonal(e) {
        var pfad = weg(e), belegt = {};
        var hoch = Math.max.apply(null, pfad.map(function (p) { return p.b; }));
        var buende = Math.max(15, hoch + 1);
        var punkte = [];
        pfad.forEach(function (p) {
            var f = leiterFarbe(p.h, e);
            belegt[p.s + "-" + p.b] = true;
            punkte.push({ s: p.s, b: p.b, farbe: f, ring: p.h === 0, h: p.h, midi: p.midi, text: f === "o" && e.rest === "leer" ? "" : text(e, p.h, 0) });
        });
        if (e.rest !== "aus") for (var s = 1; s <= 6; s++) for (var b = 1; b <= buende; b++) {
            var h = mod(OFFEN[s - 1] + b - K.hoehe(e.k));
            if (DUR.indexOf(h) < 0 || belegt[s + "-" + b]) continue;
            punkte.push({ s: s, b: b, farbe: "o", ring: h === 0, h: h, text: e.rest === "zahl" ? stufe(h) : "" });
        }
        var reihe = e.start === 6 ? "E D C A G" : "C A G E D";
        return {
            titel: (e.penta ? "Pentatonik" : "Dur-Tonleiter") + " diagonal in " + K.name(e.k, e.sprache) + " – Zentrum " + (e.start === 6 ? "C" : "G") + "-Form",
            format: "quer", spalten: 1,
            // gleichmässige Bünde wie im Blatt (der echte Hals wird über Bund 15 zu eng)
            bilder: [{ abfrage: "i=gitarre&ab=1&buende=" + buende + "&t=" + punkte.map(t).join(","), oben: "Formen von tief nach hoch: " + reihe,
                punkte: pfad.filter(function (p) { return leiterFarbe(p.h, e) !== "o"; }), weg: true }],
            linien: 6, ireal: { stil: "Pop", vamp: true }
        };
    }

    // ---------- Akkordtabelle: Sammlung aus Marcs Blättern oder eigene Liste (akkorde=C,G,Am,F) ----------
    function akkordName(g, e) { return K.name(K.tonart(g[0]), e.sprache) + g[1]; }
    // Akkordname lesen: deutsch (H, B = b, Fis, Es) oder international (B = h, Bb, F#)
    function akkordLesen(text, sprache) {
        var m = /^([A-Ha-h])(is|es|s|#|b)?(maj7|m7b5|m7|m|7)?$/.exec(text.trim().replace("♯", "#").replace("♭", "b"));
        if (!m) return null;
        var g = m[1].toUpperCase(), vz = m[2] || "";
        if (sprache === "en" && g === "B" && !vz) g = "H";
        if (sprache === "en" && g === "B" && vz === "b") { g = "B"; vz = ""; }
        var t = K.tonart(g === "H" || g === "B" ? (g + (vz === "#" ? "is" : "")) : g + (vz === "#" ? "is" : vz === "b" ? (g === "E" || g === "A" ? "s" : "es") : vz));
        return { h: K.hoehe(t), art: m[3] || "" };
    }
    function griffbild(g, e, instrument) {
        var uke = instrument === "ukulele", offen = uke ? UKE_OFFEN : OFFEN, midi0 = uke ? UKE_MIDI : MIDI_OFFEN, n = offen.length;
        var ton = K.tonart(g[0]), wurzel = K.hoehe(ton), pk = [], stumm = [];
        g[2].split("").forEach(function (z, i) {
            var s = n - i, f = g[3] ? g[3].charAt(i) : "";
            if (z === "x") { stumm.push(s); return; }
            var b = +z, h = mod(offen[s - 1] + b - wurzel);
            var text = e.zahlen === "finger" ? (/[1-4]/.test(f) ? f : "") : e.zahlen === "akkord" || e.zahlen === "stufe" ? INTERVALL[h] :
                e.zahlen === "ton" ? K.name(tonVon(ton, h), e.sprache) : "";
            pk.push({ s: s, b: b, farbe: b === 0 ? "o" : "akk", ring: h === 0, h: h, text: text, midi: midi0[s - 1] + b, ton: ton });
        });
        var alle = pk.concat(stumm.map(function (s) { return { s: s, b: 0, farbe: "x" }; }));
        var hoch = Math.max.apply(null, pk.map(function (p) { return p.b; }).concat([0]));
        return {
            abfrage: "i=" + (uke ? "ukulele" : "gitarre") + "&ab=1&buende=" + Math.max(4, hoch) + "&t=" + alle.map(t).join(","),
            oben: akkordName(g, e), punkte: pk, akkord: pk, uke: uke,
            harmonie: { ton: ton, kind: AKK_ART[g[1]].kind, text: g[1] }, ireal: K.name(ton, "en") + AKK_ART[g[1]].ireal
        };
    }
    function akkorde(e) {
        var bilder = [], sm = SAMMLUNG[e.sammlung], spalten, titel, dicht = false, instrument = e.instrument;
        if (sm) {
            instrument = sm.instrument || "gitarre";
            spalten = sm.spalten.length; titel = sm.name; dicht = !!sm.dicht;
            sm.griffe.forEach(function (g) { bilder.push(g ? griffbild(g, e, instrument) : { leer: true }); });
            // Tabelle: Zeilen, die nur leer sind, weglassen
        } else {
            // eigene Liste: Griffe aus allen Sammlungen des Instruments (volle Griffe vor Mini-Griffen)
            var quellen = instrument === "ukulele" ? ["ukulele"] : ["lage1", "erweitert", "mini"];
            e.liste.split(/[\s,;]+/).filter(Boolean).forEach(function (w) {
                var a = akkordLesen(w, e.sprache), g = null;
                if (a) quellen.some(function (qn) {
                    g = SAMMLUNG[qn].griffe.filter(function (x) { return x && K.hoehe(K.tonart(x[0])) === a.h && x[1] === a.art; })[0] || null;
                    return g;
                });
                bilder.push(g ? griffbild(g, e, instrument) : { leer: true, fehlt: w });
            });
            spalten = Math.min(4, Math.max(1, bilder.length)); titel = instrument === "ukulele" ? "Ukulele-Akkorde" : "Akkorde";
            dicht = bilder.length > 16;
        }
        var reihen = Math.ceil(bilder.length / spalten);   // viele Reihen: Bilder kleiner, damit alles auf eine Seite passt
        var groesse = Math.round(Math.min(100, (instrument === "ukulele" ? 185 : 136) * spalten / reihen));   // Bildhöhe ~ Breite / Spalten
        if (groesse >= 100) groesse = 0;
        if (reihen > 5) dicht = true;
        var takte = bilder.filter(function (x) { return x.ireal; }).map(function (x) { return x.ireal; });
        return { titel: titel, format: "hoch", spalten: spalten, dicht: dicht, groesse: groesse, bilder: bilder, uke: instrument === "ukulele",
            fehlt: bilder.filter(function (x) { return x.fehlt; }).map(function (x) { return x.fehlt; }),
            ireal: { stil: "Pop", liste: takte } };
    }

    function bauen(q) {
        var e = einstellungen(q);
        var b = e.art === "orientierung" ? orientierung(e, false) : e.art === "power" ? orientierung(e, true) :
            e.art === "barre" ? barre(e) : e.art === "system" ? system(e) : e.art === "akkorde" ? akkorde(e) : diagonal(e);
        b.e = e;
        if (e.titel) b.titel = e.titel;
        return b;
    }

    // ---------- Blatt (Schreibweise von blatt.js) ----------
    function quelle(q) {
        var b = bauen(q), z = ["titel: " + b.titel, "format: " + b.format, "autor: -", "fuss: CC BY-NC-SA 4.0 Marc Scheidegger",
            "spalten: " + Math.max(1, b.spalten)];
        if (b.dicht) z.push("dicht: 1");
        if (b.groesse) z.push("groesse: " + b.groesse);
        b.bilder.forEach(function (x) {
            if (x.leer) { z.push("leer"); return; }
            z.push("griff: " + x.abfrage);
            if (x.oben) z.push("  oben: " + x.oben);
        });
        if (b.linien) z.push("abstand: 1", "linien: " + b.linien);
        if (b.fehlt && b.fehlt.length) z.push("text: Kein Griff gefunden für: " + b.fehlt.join(", "));
        return z.join("\n");
    }
    function titel(q) { return bauen(q).titel; }

    // ---------- MusicXML: Tonleitern und Arpeggios auf und ab (Achtel, TAB), Akkorde als Ganze ----------
    var KIND_TEXT = { major: "", dominant: "7", minor: "m", "minor-seventh": "m7", power: "5", "major-seventh": "maj7", "half-diminished": "m7b5" };
    function musicxml(q) {
        var b = bauen(q), k = b.e.k;
        var esc = function (x) { return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
        var quinten = [0, 2, 4, -1, 1, 3, 5][k.b] + 7 * k.v;
        if (quinten > 7) quinten -= 12; if (quinten < -7) quinten += 12;
        var vorz = [0, 0, 0, 0, 0, 0, 0];
        for (var i = 0; i < Math.abs(quinten); i++) vorz[quinten > 0 ? [3, 0, 4, 1, 5, 2, 6][i] : [6, 2, 5, 1, 4, 0, 3][i]] = quinten > 0 ? 1 : -1;
        var ZEICHEN = { "-2": "flat-flat", "-1": "flat", "0": "natural", "1": "sharp", "2": "double-sharp" };
        var gesehen = {};
        function schreib(p) {   // Gitarre: notiert eine Oktave höher als klingend; Akkordtabelle: Töne vom Akkordgrundton aus
            var bezug = p.ton || k, w = p.midi + (b.uke ? 0 : 12), ton = tonVon(bezug, mod(p.midi - K.hoehe(bezug)));
            var alter = ton.v, o = Math.round((w - alter - BH[ton.b]) / 12) - 1, key = ton.b + "/" + o;
            var zeichen = gesehen[key] === undefined ? alter !== vorz[ton.b] : gesehen[key] !== alter;
            gesehen[key] = alter;
            return { b: ton.b, alter: alter, o: o, zeichen: zeichen, s: p.s, bund: p.b };
        }
        function note(ton, dauer, typ, akkord, lyric, balken) {
            if (!ton) return "<note><rest/><duration>" + dauer + "</duration><voice>1</voice><type>" + typ + "</type></note>";
            return "<note>" + (akkord ? "<chord/>" : "") + "<pitch><step>" + BUCHST[ton.b] + "</step>" + (ton.alter ? "<alter>" + ton.alter + "</alter>" : "") +
                "<octave>" + ton.o + "</octave></pitch><duration>" + dauer + "</duration><voice>1</voice><type>" + typ + "</type>" +
                (ton.zeichen ? "<accidental>" + ZEICHEN[ton.alter] + "</accidental>" : "") + (balken ? '<beam number="1">' + balken + "</beam>" : "") +
                "<notations><technical><string>" + ton.s + "</string><fret>" + ton.bund + "</fret></technical></notations>" +
                (lyric ? "<lyric><text>" + esc(lyric) + "</text></lyric>" : "") + "</note>";
        }
        function harmonie(x) {
            if (!x) return "";
            if (x.akkord) {   // Stufenakkord aus kadenz.js
                var a = x.akkord, g = K.stufenton(k, a.stufe - 1, a.vz);
                var KIND = { "": "major", m: "minor", "7": "dominant", maj7: "major-seventh", m7: "minor-seventh", m7b5: "half-diminished", "°": "diminished" };
                return "<harmony><root><root-step>" + BUCHST[g.b] + "</root-step>" + (g.v ? "<root-alter>" + g.v + "</root-alter>" : "") +
                    '</root><kind text="' + esc(a.art) + '">' + KIND[a.art] + "</kind></harmony>";
            }
            return "<harmony><root><root-step>" + BUCHST[x.ton.b] + "</root-step>" + (x.ton.v ? "<root-alter>" + x.ton.v + "</root-alter>" : "") +
                '</root><kind text="' + esc(KIND_TEXT[x.kind]) + '">' + x.kind + "</kind></harmony>";
        }
        // Töne nach Tonhöhe, gleiche Tonhöhe nur einmal (tiefere Saite)
        function ordnen(pk) {
            return pk.slice().sort(function (x, y) { return x.midi - y.midi || y.s - x.s; })
                .filter(function (p, i, l) { return !i || l[i - 1].midi !== p.midi; });
        }
        function achtel(folge, lyric) {
            return folge.map(function (p, i) {
                var ende = i === folge.length - 1 || i % 4 === 3, anfang = i % 4 === 0;
                return note(schreib(p), 1, "eighth", false, typeof lyric === "function" ? lyric(p, i) : i === 0 ? lyric : "",
                    anfang && ende ? null : anfang ? "begin" : ende ? "end" : "continue");
            }).join("");
        }
        var takte = [], liste = b.bilder.filter(function (x) { return !x.leer; });
        if (b.e.art === "system") liste.sort(function (x, y) { return REIHE.indexOf(x.form) - REIHE.indexOf(y.form) || x.zeile - y.zeile; });
        liste.forEach(function (x) {
            gesehen = {};
            if (x.weg) {   // diagonaler Weg: auf und ab in 4/4-Takten zu acht Achteln
                var auf = ordnen(x.punkte), alle = auf.concat(auf.slice(0, -1).reverse());
                for (var i = 0; i < alle.length; i += 8) {
                    gesehen = {};
                    var stueck = alle.slice(i, i + 8), inhalt = achtel(stueck, i === 0 ? x.oben.replace(/^.*: /, "") : "");
                    for (var r = stueck.length; r < 8; r++) inhalt += note(null, 1, "eighth");
                    takte.push({ achtel: 8, sichtbar: true, inhalt: inhalt });
                }
                return;
            }
            if (x.akkord) {   // Griff als Akkord (Ganze)
                var tone = ordnen(x.akkord);
                takte.push({ achtel: 8, inhalt: harmonie(x.harmonie) + tone.map(function (p, i) { return note(schreib(p), 8, "whole", i > 0, i ? "" : x.oben); }).join("") });
                return;
            }
            var t0 = ordnen(x.punkte), folge = b.e.art === "orientierung" ? t0 : t0.concat(t0.slice(0, -1).reverse());
            var lyric = b.e.art === "orientierung" ? function (p) { return K.name(tonVon(k, p.midi - K.hoehe(k)), b.e.sprache); } : x.oben;
            takte.push({ achtel: Math.max(1, folge.length), inhalt: harmonie(x.harmonie) + achtel(folge, lyric) });
        });
        var inhalt = takte.map(function (x, i) {
            var neu = !i || x.achtel !== takte[i - 1].achtel;
            var attr = neu ? "<attributes>" + (!i ? "<divisions>2</divisions><key><fifths>" + quinten + "</fifths></key>" : "") +
                (x.sichtbar ? "<time><beats>4</beats><beat-type>4</beat-type></time>" : '<time print-object="no"><beats>' + x.achtel + "</beats><beat-type>8</beat-type></time>") +
                (!i ? "<clef><sign>G</sign><line>2</line>" + (b.uke ? "" : "<clef-octave-change>-1</clef-octave-change>") + "</clef>" : "") + "</attributes>" : "";
            return '<measure number="' + (i + 1) + '">' + attr + x.inhalt +
                (i === takte.length - 1 ? '<barline location="right"><bar-style>light-heavy</bar-style></barline>' : "") + "</measure>";
        }).join("");
        return '<?xml version="1.0" encoding="UTF-8"?>\n' +
            '<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n' +
            '<score-partwise version="4.0"><work><work-title>' + esc(b.titel) + "</work-title></work>" +
            '<identification><creator type="composer">Marc Scheidegger</creator><rights>CC BY-NC-SA 4.0 Marc Scheidegger</rights></identification>' +
            '<part-list><score-part id="P1"><part-name>' + (b.uke ? "Ukulele" : "Gitarre") + '</part-name></score-part></part-list><part id="P1">' + inhalt + "</part></score-partwise>\n";
    }

    // ---------- iReal Pro: Begleitung zum Üben (Protokoll irealbook:// von irealpro.com) ----------
    // auswahl (nur Akkordtabelle und Barré): Nummern der gewählten Bilder ohne leere Felder, in der Reihenfolge der Wahl
    function ireal(q, stil, auswahl) {
        var b = bauen(q), k = b.e.k, x = b.ireal, titel = b.titel, tonart = "";
        if (!x || b.e.frei && b.e.art === "barre") return "";
        var en = function (h) { return K.name(tonVon(k, h), "en"); };
        var IR = { "": "", m: "-", "7": "7", maj7: "^7", m7: "-7", m7b5: "h7", "°": "o" };
        var takte;
        if (auswahl) {
            var alle = b.bilder.filter(function (y) { return !y.leer; }), gewaehlt = auswahl.map(function (i) { return alle[i]; }).filter(function (y) { return y && y.ireal; });
            if (!gewaehlt.length) return "";
            takte = gewaehlt.map(function (y) { return y.ireal; });
            if (b.e.art === "akkorde" && gewaehlt.length <= 8) titel = gewaehlt.map(function (y) { return y.oben; }).join(" ");   // Song heisst z. B. «C G Am F»
            // Tonart: Grundton des ersten Akkords, Moll bei einem Mollakkord (nur Namen aus der Liste von iReal Pro)
            var erster = gewaehlt[0], h1 = K.hoehe(erster.harmonie.ton), moll = /^m(7)?$/.test(erster.harmonie.text);
            tonart = moll ? ["C-", "C#-", "D-", "Eb-", "E-", "F-", "F#-", "G-", "G#-", "A-", "Bb-", "B-"][h1] : "";
            if (!moll) k = erster.harmonie.ton;
        }
        else if (x.liste) takte = x.liste.slice();                                                    // Akkordtabelle: je Akkord ein Takt
        else if (x.vamp) takte = [en(0) + "^7", "x", en(5) + "^7", "x"];                           // Tonleiter: I – IV
        else if (x.art === "5") takte = [0, 5, 7, 0].map(function (h) { return en(h) + "5"; });  // Powerchords: I IV V I
        else if (x.akkorde) takte = x.akkorde.map(function (a) { return en(0) + a; });           // Barré: die Arten auf dem Grundton
        else takte = x.stufen.map(function (z) {                                                 // System: die Stufen der Zeilen
            var a = K.akkord(TOKEN[z - 1][b.e.sept ? 1 : 0]);
            return en(a.grund) + IR[a.art];
        });
        if (!takte.length) return "";
        while (takte.length % 4) takte.push("x");
        var DUR_LISTE = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
        return "irealbook://" + [titel, "Scheidegger Marc", stil || x.stil, tonart || DUR_LISTE[K.hoehe(k)], "", "T44{" + takte.join(" |") + " }"]
            .map(function (w) { return encodeURIComponent(w); }).join("=");
    }

    return { quelle: quelle, titel: titel, musicxml: musicxml, ireal: ireal, bauen: bauen, BLAETTER: BLAETTER, REIHE: REIHE, BARRE: BARRE, POWER: POWER };
})();
if (typeof module !== "undefined") module.exports = FORMEN;
