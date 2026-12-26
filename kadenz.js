// =============================================================================
// Kadenz-Blätter: Akkordnamen und Griffbilder in jeder Tonart (blatt.html?kadenz=… bzw. ?vorlage=…)
// =============================================================================
// Braucht kadenz-vorlagen.js (Griffbilder aus Marcs Blättern). Eingabeseite: kadenz.html.
//
// A) Eigene Stufen:  blatt.html?kadenz=3m7b5,67,2m&ton=F&form=A
//    Stufe 1–7 der Dur-Tonart, davor b oder # erlaubt (b7, #4), danach die Art von Hand:
//      (nichts) = Dur   m = Moll   7 = Dominantseptakkord   maj7   m7   m7b5   ° (vermindert)   °7
//    Zwischendominanten einfach so schreiben: 67 (= V7 von 2m), 37 (= V7 von 6m), 77 (= V7 von 3m), 17 (= V7 von 4).
//    Dominante mit verminderten Tönen: 7b9 (oder 7v), z. B. 37b9 – Griffbild wie in Marcs Blatt «7m7b5 3 6m»: Grundton der
//    Dominante rot mit Ring, verminderter Akkord auf der Terz (3 5 7 b9) türkis, Zahlen ab dem Grundton der Dominante.
//    Farbe je Akkord mit Doppelpunkt: 2m:gleit, 57:leit:gleit (zweite Farbe = Septime).
//    Töne, die nicht in der Dur-Tonleiter sind (z. B. #1 bei 67), werden orange, der ersetzte Leiterton grau –
//    so wie in Marcs Blättern «3m7b5 67 2m» und «7m7b5 3 6m».
// B) Marcs Vorlagen: blatt.html?vorlage=251|362|736&form=A&ton=C
//    251 = 2m 5⁷ 1 (Formen A C D E G), 362 = 3m7b5 6⁷ 2m (A D E), 736 = 7m7b5 3⁷ 6m mit Ziel Moll und
//    verminderten Tönen (Formen Am Cm Dm Em Gm). Griffbilder genau wie in den Blättern, nur in die Tonart verschoben.
//    verm=1: die Dominante (5⁷, 6⁷, 3⁷) mit verminderten Tönen zeigen statt als normalen Dominantseptakkord.
// Darstellung: zeige=tonleiter (Standard) | penta (Pentatonik des Akkords hell in der Akkordfarbe, übrige Töne der Tonleiter weiss) |
//            arpeggio (nur Akkordtöne) | akkord (spielbare Griffe in der Lage der Form);
//            klang=3 alle Akkorde als Dreiklänge, klang=4 als Vierklänge (Standard: wie eingegeben bzw. wie in der Vorlage)
// form=lage1: I. Lage mit Leersaiten (Bund 0–4) statt einer CAGED-Form, für eigene Stufen und Vorlagen. Bei zeige=akkord
//            die offenen Griffe aus Marcs Akkordtabellen; wo es keinen gibt, der passendste verschiebbare Griff.
// mollcg=1: Mollakkorde (m, m7) bei zeige=akkord auch in der C- und G-Form. Standard: die nächste Am-, Dm- oder Em-Form
// Gemeinsam: ton=F (Dur-Tonart, deutsch oder international), namen=de|en, skala=zahl|leer|aus,
//            pfeile=klammer 1-2, bogen 2-3 (Standard bei drei Akkorden), titel=…

var KADENZ = (function () {
    var V = typeof KADENZ_VORLAGEN !== "undefined" ? KADENZ_VORLAGEN : (typeof require !== "undefined" ? require("./kadenz-vorlagen.js") : {});
    var OFFEN = [4, 11, 7, 2, 9, 4];   // leere Saiten 1–6 (e h g d A E)
    var BUCHST = "CDEFGAB", BH = [0, 2, 4, 5, 7, 9, 11], DUR = [0, 2, 4, 5, 7, 9, 11];
    var MODI = ["Ionisch", "Dorisch", "Phrygisch", "Lydisch", "Mixolydisch", "Äolisch", "Lokrisch"];
    var ROEM = ["I", "II", "III", "IV", "V", "VI", "VII"];
    var ARTEN = {   // Intervalle über dem Grundton; Index 3 = Septime
        "": [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10],
        m7b5: [0, 3, 6, 10], "°": [0, 3, 6], "°7": [0, 3, 6, 9],
        "7b9": [0, 4, 7, 10, 1]   // Dominante mit verminderten Tönen: 3 5 7 b9 = °7 auf der Terz (wie in Marcs Blättern)
    };
    var FARBEN = ["akk", "gleit", "leit", "gelb", "orange", "penta", "grund", "violett", "tuerkis", "grau"];
    var FORMEN_FREI = ["A", "C", "D", "E", "G"];
    var ART_VORLAGE = {
        "251": { name: "Dur-Kadenz 2m 5⁷ 1", formen: ["A", "C", "D", "E", "G"] },
        "362": { name: "Dur-Kadenz 3m7b5 6⁷ 2m", formen: ["A", "D", "E"] },
        "736": { name: "Mollkadenz 7m7b5 3⁷ 6m", formen: ["Am", "Cm", "Dm", "Em", "Gm"] }
    };
    // Beschriftung der Rollen in Marcs Blättern (Modus wie im Blatt)
    var ROEM_VORLAGE = { "3m7b5": "IIm7b5", "7m7b5": "IIm7b5", "67": "V7/IIm", "37": "V7/VIm" };   // Funktion zum Ziel, wie in den Blättern
    var ROLLEN = {
        "2m": "Dorisch", "57": "Mixolydisch", "1": "Ionisch", "3m7b5": "Lokrisch", "67": "Mixolydisch 9 b13",
        "7m7b5": "Lokrischer Modus", "37": "HM5", "6m": "Äolischer Modus", "37 vermindert": "vermindert"
    };

    // ---------- Griffe für zeige=akkord: Saite-Feld (Feld 1 = erstes Feld der Form), x = nicht spielen, g = Grundton-Saite ----------
    var BARRE = {
        C: { g: 5, dur: "5-4 4-3 3-1 2-2 1-1 x6", "7": "5-3 4-2 3-3 2-1 x6 x1" },
        A: { g: 5, dur: "5-1 4-3 3-3 2-3 1-1 x6", "7": "5-1 4-3 3-1 2-3 1-1 x6", m: "5-1 4-3 3-3 2-2 1-1 x6", m7: "5-1 4-3 3-1 2-2 1-1 x6" },
        G: { g: 6, dur: "6-4 5-3 4-1 3-1 2-1 1-4", "7": "6-4 5-3 4-1 3-1 2-1 1-2" },
        E: { g: 6, dur: "6-1 5-3 4-3 3-2 2-1 1-1", "7": "6-1 5-3 4-1 3-2 2-1 1-1", m: "6-1 5-3 4-3 3-1 2-1 1-1", m7: "6-1 5-3 4-1 3-1 2-1 1-1" },
        D: { g: 4, dur: "4-1 3-3 2-4 1-3 x6 x5", "7": "4-1 3-3 2-2 1-3 x6 x5", m: "4-1 3-3 2-4 1-2 x6 x5", m7: "4-1 3-3 2-2 1-2 x6 x5" },
        F: { g: 4, dur: "4-3 3-2 2-1 1-1 x6 x5" }
    };
    var MEHR = {   // gebräuchliche verschiebbare Griffe für die Arten, die in der Barré-Tabelle fehlen
        C: { m: "5-4 4-2 3-1 2-2 x6 x1", m7: "5-3 4-1 3-3 2-1 x6 x1", maj7: "5-4 4-3 3-1 2-1 1-1 x6" },
        A: { maj7: "5-1 4-3 3-2 2-3 1-1 x6", m7b5: "5-1 4-2 3-1 2-2 x6 x1", "°": "5-1 4-2 3-3 2-2 x6 x1", "°7": "5-2 4-3 3-1 2-3 x6 x1", "7b9": "5-2 4-1 3-2 2-1 x6 x1" },
        G: { m: "6-4 5-2 4-1 3-1 x2 x1" },
        E: { maj7: "6-1 4-2 3-2 2-1 x5 x1", m7b5: "6-2 4-2 3-2 2-1 x5 x1", "°": "6-1 5-2 4-3 3-1 x2 x1", "°7": "6-2 4-1 3-2 2-1 x5 x1", "7b9": "6-1 4-1 3-2 2-1 1-2 x5" },
        D: { maj7: "4-1 3-3 2-3 1-3 x6 x5", m7b5: "4-1 3-2 2-2 1-2 x6 x5", "°": "4-1 3-2 2-4 1-2 x6 x5", "°7": "4-1 3-2 2-1 1-2 x6 x5" }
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
    var ANSICHT = { penta: "Pentatonik", arpeggio: "Arpeggios", akkord: "Akkorde" };

    // ---------- Tonart und Tonnamen ----------
    function tonart(t) {
        t = (t || "C").trim();
        var de = { h: [6, 0], b: [6, -1], es: [2, -1], as: [5, -1], ges: [4, -1], des: [1, -1], ces: [0, -1],
                   fis: [3, 1], cis: [0, 1], gis: [4, 1], dis: [1, 1], ais: [5, 1] };
        if (de[t.toLowerCase()] && !/^[A-G](#|b)$/.test(t)) { var d = de[t.toLowerCase()]; return { b: d[0], v: d[1] }; }
        var m = /^([A-Ga-g])([#♯]|b|♭)?$/.exec(t);
        if (!m) return { b: 0, v: 0 };
        return { b: BUCHST.indexOf(m[1].toUpperCase()), v: m[2] ? (/[#♯]/.test(m[2]) ? 1 : -1) : 0 };
    }
    function hoehe(t) { return ((BH[t.b] + t.v) % 12 + 12) % 12; }
    function mod(a) { return ((a % 12) + 12) % 12; }
    // Ton auf Stufe i (0–6) der Tonart, um v Halbtöne verändert (b7, #1 …), richtig geschrieben
    function stufenton(k, i, v) {
        var b = (k.b + i) % 7, soll = mod(hoehe(k) + DUR[i] + (v || 0));
        return { b: b, v: mod(soll - BH[b] + 6) - 6 };
    }
    function name(t, sprache) {
        var L = BUCHST[t.b];
        if (sprache === "en") return L + (t.v > 0 ? new Array(t.v + 1).join("#") : new Array(-t.v + 1).join("b"));
        if (L === "B") return t.v === 0 ? "H" : t.v === -1 ? "B" : t.v > 0 ? "H" + new Array(t.v + 1).join("is") : "Heses";
        if (t.v > 0) return L + new Array(t.v + 1).join("is");
        if (t.v < 0) return (L === "E" || L === "A" ? L + "s" : L + "es") + new Array(-t.v).join("es");
        return L;
    }
    // Stufenzahl eines Tons (Halbtöne über der Tonika): 1–7, sonst #1, b3, #4, #5, b7
    function stufenText(h) {
        var i = DUR.indexOf(mod(h));
        return i >= 0 ? String(i + 1) : { 1: "#1", 3: "b3", 6: "#4", 8: "#5", 10: "b7" }[mod(h)];
    }
    function intervallText(h) {   // über dem Grundton eines Dominantseptakkords (verminderte Töne)
        return { 0: "1", 1: "b9", 2: "9", 3: "#9", 4: "3", 5: "4", 6: "#11", 7: "5", 8: "b13", 9: "6", 10: "7", 11: "maj7" }[mod(h)];
    }

    // ---------- Akkord lesen: «b7maj7:gleit» ----------
    function akkord(text) {
        var p = text.trim().split(":");
        var m = /^([b#♭♯]?)([1-7])\s*(maj7|m7b5|m7|m|7b9|7v|7|⁷|°7|°|dim7|dim|ø)?$/i.exec(p[0].trim());
        if (!m) return null;
        var art = (m[3] || "").replace("⁷", "7").replace(/^dim7$/i, "°7").replace(/^dim$/i, "°").replace("ø", "m7b5").replace(/^7v$/i, "7b9");
        art = art === "M" ? "m" : art.toLowerCase() === "maj7" ? "maj7" : art.replace("M", "m");
        var a = { stufe: +m[2], vz: /[b♭]/.test(m[1]) ? -1 : /[#♯]/.test(m[1]) ? 1 : 0, art: art, eingabe: p[0].trim() };
        a.grund = mod(DUR[a.stufe - 1] + a.vz);
        a.toene = ARTEN[art].map(function (x) { return mod(a.grund + x); });
        // Standardfarben wie in Marcs Blättern
        var std = /^7/.test(art) ? "leit" : art === "m7b5" ? "gelb" : a.stufe === 2 && /^m/.test(art) ? "gleit" : "akk";
        var std7 = art === "7" ? "gleit" : art === "7b9" ? "tuerkis" : std;   // bei 7b9: Farbe der verminderten Töne
        var f = (p[1] || "").toLowerCase(), f7 = (p[2] || "").toLowerCase();
        a.farbe = FARBEN.indexOf(f) >= 0 ? f : std;
        a.farbe7 = FARBEN.indexOf(f7) >= 0 ? f7 : FARBEN.indexOf(f) >= 0 ? f : std7;
        a.std = std; a.std7 = std7; a.sieben = a.toene.length > 3; a.verm = art === "7b9";
        return a;
    }
    function folge(text) { return (text || "").split(/[\s,;]+/).filter(Boolean).map(akkord).filter(Boolean); }

    // alle Akkorde als Dreiklang (klang=3) oder Vierklang (klang=4); Farben bleiben, wo sie von Hand gewählt sind
    function alsKlang(a, klang) {
        var art = a.art, neu = art;
        if (klang === "3") neu = { "7": "", "7b9": "", maj7: "", m7: "m", m7b5: "°", "°7": "°" }[art];
        if (klang === "4") neu = art === "" ? (!a.vz && [1, 4].indexOf(a.stufe) >= 0 || a.vz < 0 && a.stufe !== 7 ? "maj7" : "7") :   // I IV bIII bVI: maj7, sonst Dominante
            art === "m" ? "m7" : art === "°" ? (a.stufe === 7 && !a.vz ? "m7b5" : "°7") : art;
        if (neu === undefined || neu === art) return a;
        var n = akkord((a.vz < 0 ? "b" : a.vz > 0 ? "#" : "") + a.stufe + neu), hand = a.farbe !== a.std;
        if (klang === "3" || hand) n.farbe = a.farbe;
        if (klang === "4" && hand) n.farbe7 = a.farbe;
        n.vorher = a;
        return n;
    }

    function beschriftung(a, k, sprache) {
        var g = name(stufenton(k, a.stufe - 1, a.vz), sprache);
        var vz = a.vz < 0 ? "b" : a.vz > 0 ? "#" : "";
        var roem = vz + ROEM[a.stufe - 1] + a.art;
        var leiter = DUR.map(function (x) { return x; });
        var diatonisch = a.toene.every(function (t) { return leiter.indexOf(t) >= 0; });
        var funktion = "";
        var zwischen = /^7/.test(a.art) && !a.vz && a.toene.slice(0, 4).some(function (t) { return leiter.indexOf(t) < 0; });
        if (zwischen) {   // Zwischendominante: Ziel eine Quinte tiefer
            var ziel = (a.stufe + 2) % 7 + 1, zArt = [2, 3, 6].indexOf(ziel) >= 0 ? "m" : ziel === 7 ? "°" : "";
            roem = "V" + a.art + "/" + ROEM[ziel - 1] + zArt;
            funktion = "Zwischendominante";
        } else if (a.verm) roem = "V7b9";
        if (a.verm) {   // verminderter Akkord auf der Terz, Zahlen ab dem Grundton der Dominante
            var g0 = stufenton(k, a.stufe - 1, a.vz), tb = (g0.b + 2) % 7, th = mod(hoehe(k) + a.grund + 4);
            funktion = name({ b: tb, v: mod(th - BH[tb] + 6) - 6 }, sprache) + "°7 – Zahlen ab " + g + " (1)";
        }
        return { akkord: g + a.art, roem: roem, modus: diatonisch && !a.vz ? MODI[a.stufe - 1] : funktion };
    }

    // ---------- Griffbild aus Punkten [saite, feld, farbe, ring, h] in Tonart k ----------
    function abfrage(punkte, k, felder, offen) {   // offen: Feld 1 = leere Saite
        if (offen) return "i=gitarre&buende=4&ab=1" + (punkte.length ? "&t=" : "") + punkte.map(function (p) {
            return p[0] + "-" + (p[1] - 1) + "-" + p[2] + (p[3] ? "!" : "") + (p[5] ? "-" + p[5] : "");
        }).join(",");
        if (!punkte.length) return "i=gitarre&buende=" + felder;
        var p0 = punkte[0];
        var ab = mod(hoehe(k) + p0[4] - OFFEN[p0[0] - 1] - (p0[1] - 1));
        if (ab === 0) ab = 12;
        return "i=gitarre&buende=" + felder + "&ab=" + ab + "&t=" + punkte.map(function (p) {
            return p[0] + "-" + (ab + p[1] - 1) + "-" + p[2] + (p[3] ? "!" : "") + (p[5] ? "-" + p[5] : "");
        }).join(",");
    }
    function lesen(text) {
        return text.split(" ").map(function (t) { var z = t.split(","); return [+z[0], +z[1], z[2], +z[3], +z[4]]; });
    }
    function felderVon(punkte) { return Math.max(5, Math.max.apply(null, punkte.map(function (p) { return p[1]; }))); }

    // Tonleiter-Muster einer Form = Punkte des I-Griffbilds aus Marcs 2-5-1-Blatt dieser Form
    function muster(form) {
        var b = V["251"] && V["251"][form] && V["251"][form].bilder.filter(function (x) { return x.rolle === "1"; })[0];
        return b ? lesen(b.punkte) : [];
    }

    // eigener Akkord auf dem Muster: Akkordtöne farbig, fremde Töne orange, ersetzter Leiterton grau
    function frei(a, k, form, skala, zeige) {
        var leiter = muster(form);
        return abfrage(filtern(faerben(leiter, a, felderVon(leiter), skala), a, zeige), k, felderVon(leiter));
    }
    // I. Lage: alle Töne auf Bund 0–4 (g-Saite 0–3, denn Bund 4 ist die leere h-Saite), Feld = Bund + 1
    var LAGE1 = { von: 0, bis: 4 };
    function offeneLage(a, k, skala, zeige) {
        var alle = [];
        for (var s = 1; s <= 6; s++) for (var b = 0; b <= (s === 3 ? 3 : 4); b++) alle.push([s, b + 1, "o", 0, mod(OFFEN[s - 1] + b - hoehe(k))]);
        var leiter = alle.filter(function (p) { return DUR.indexOf(p[4]) >= 0; });
        return abfrage(filtern(faerben(leiter, a, 5, skala, alle), a, zeige), k, 5, true);
    }
    // Pentatonik: 4 und 7 der Tonart weg, ausser als Akkordton. Arpeggio: nur die Akkordtöne.
    function filtern(punkte, a, zeige) {
        return punkte.filter(function (p) {
            return zeige !== "arpeggio" || a.toene.indexOf(p[4]) >= 0;
        });
    }

    // Pentatonik des Akkords als Halbtöne über der Tonika: Dur 1 2 3 5 6, Moll 1 b3 4 5 b7, vermindert 1 b3 4 b5 b7
    function pentaVon(a) {
        return (/^(°|m7b5)/.test(a.art) ? [0, 3, 5, 6, 10] : /^m(?!aj)/.test(a.art) ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]).map(function (i) { return mod(a.grund + i); });
    }
    // Pentatonik: farbig sind nur ihre fünf Töne, Akkordtöne kräftig, die anderen hell. Alles andere weiss (weg: weglassen),
    // auch Akkordtöne ausserhalb der Pentatonik (b7 bei G7, 7 bei Cmaj7)
    // Ganze Tonleiter: übrige Töne nicht weiss, sondern 1 2 3 5 6 hell in der Akkordfarbe (Farbe des Grundtons
    // mit Ring), 4 grün (Gleitton), 7 rot (Leitton) – wie auf dem Formen-Blatt
    var HELL = { akk: "penta", grund: "penta", gleit: "hellgruen", leit: "hellrot", gelb: "hellgelb", orange: "hellorange",
                 tuerkis: "helltuerkis", violett: "hellviolett" };
    function restFarben(bild, a, k, zeige, weg) {
        if (zeige && zeige !== "penta") return bild;
        var ring = /-([a-z]+)!/.exec(bild), hell = HELL[ring ? ring[1] : a.farbe] || "o";
        if (zeige === "penta") {
            var penta = pentaVon(a);
            return bild.replace(/([?&]?t=)([^&]*)/, function (_, vor, t) {
                return vor + t.split(",").map(function (p) {
                    var m = /^(\d)-(\d+)-([a-z]+)!?(?=-|$)/.exec(p), h = m && mod(OFFEN[m[1] - 1] + +m[2] - hoehe(k));
                    if (!m || m[3] === "x") return p;
                    if (penta.indexOf(h) < 0) return weg ? "" : m[1] + "-" + m[2] + "-o" + p.slice(m[0].length);
                    if (a.toene.indexOf(h) >= 0) return m[3] !== "o" ? p :   // Akkordtöne bleiben; in zwei Vorlagen ist einer weiss geblieben
                        m[1] + "-" + m[2] + "-" + (ring ? ring[1] : a.farbe) + (h === a.grund ? "!" : "") + p.slice(m[0].length);
                    return m[1] + "-" + m[2] + "-" + hell + p.slice(m[0].length);
                }).filter(Boolean).join(",");
            });
        }
        return bild.replace(/(\d)-(\d+)-o(?=[-,]|$)/g, function (_, s, b) {
            var h = mod(OFFEN[s - 1] + +b - hoehe(k));
            return s + "-" + b + "-" + (h === 5 ? "gleit" : h === 11 ? "leit" : hell);
        });
    }

    // ---------- zeige=akkord: spielbarer Griff möglichst innerhalb der Lage der Form ----------
    function lageVon(punkte, k) {   // erster und letzter Bund des Musters; Lage ab dem 12. Bund = leere Saiten
        var p0 = punkte[0], ab = mod(hoehe(k) + p0[4] - OFFEN[p0[0] - 1] - (p0[1] - 1));
        return { von: ab, bis: ab + felderVon(punkte) - 1 };
    }
    function offenerGriff(a, k) {   // Griff aus «Akkorde der I. Lage», sonst aus «Die erweiterten Akkorde»
        var wurzel = mod(hoehe(k) + a.grund), g = SAMMLUNG.lage1.griffe.concat(SAMMLUNG.erweitert.griffe).filter(function (x) {
            return x && x[1] === a.art && hoehe(tonart(x[0])) === wurzel;
        })[0];
        if (!g) return null;
        var erg = { stumm: [], punkte: [] };
        g[2].split("").forEach(function (z, i) {
            var s = 6 - i;
            if (z === "x") erg.stumm.push(s); else erg.punkte.push({ s: s, b: +z, h: mod(OFFEN[s - 1] + +z - hoehe(k)) });
        });
        return erg;
    }
    function griffFuer(a, k, lage, mollCG) {
        var offen = lage === LAGE1 && offenerGriff(a, k);
        if (offen) return offen;
        var wurzel = mod(hoehe(k) + a.grund), art = a.art === "" ? "dur" : a.art, best = null;
        ["E", "A", "D", "C", "G"].forEach(function (form, rang) {
            var text = BARRE[form][art] || MEHR[form][art]; if (!text || /^m7?$/.test(art) && /[CG]/.test(form) && !mollCG) return;
            var g = BARRE[form].g, stumm = [], pk = [];
            text.split(" ").forEach(function (w) { if (w.charAt(0) === "x") stumm.push(+w.slice(1)); else { var z = w.split("-"); pk.push({ s: +z[0], f: +z[1] }); } });
            var feld = pk.filter(function (p) { return p.s === g; })[0].f, d0 = mod(wurzel - OFFEN[g - 1]) - feld;
            [d0, d0 + 12].forEach(function (d) {
                var b = pk.map(function (p) { return p.f + d; }), tief = Math.min.apply(null, b), hoch = Math.max.apply(null, b);
                if (tief < 0) return;
                var note = 10 * (Math.max(0, lage.von - tief) + Math.max(0, hoch - lage.bis)) + rang;
                if (!best || note < best.note) best = { note: note, form: form, stumm: stumm, punkte: pk.map(function (p) {
                    return { s: p.s, b: p.f + d, h: mod(OFFEN[p.s - 1] + p.f + d - hoehe(k)) };
                }) };
            });
        });
        return best;
    }
    // Griffe aller Akkorde im gleichen Bund-Ausschnitt, damit man die Wege von Akkord zu Akkord sieht
    function griffbilder(liste, k, lage, mollCG) {
        var griffe = liste.map(function (a) { return griffFuer(a, k, lage, mollCG); });
        var spanne = function (gr) {
            var b = []; gr.forEach(function (g) { g.punkte.forEach(function (p) { if (p.b > 0) b.push(p.b); }); });
            var tief = Math.min.apply(null, b), hoch = Math.max.apply(null, b), ab = hoch <= 5 ? 1 : tief;
            return { ab: ab, n: Math.max(4, hoch - ab + 1) };
        };
        var alle = spanne(griffe);
        return griffe.map(function (g, i) {
            var a = liste[i], w = alle.n <= 7 ? alle : spanne([g]);
            var t = g.punkte.map(function (p) {
                var idx = a.toene.indexOf(p.h), ring = p.h === a.grund;
                var farbe = a.verm ? (ring ? a.farbe : a.farbe7) : idx === 3 ? a.farbe7 : ring || DUR.indexOf(p.h) >= 0 ? a.farbe : "orange";
                return p.s + "-" + p.b + "-" + farbe + (ring ? "!" : "") + "-" + (a.verm ? intervallText(p.h - a.grund) : a.vz || DUR.indexOf(p.h) >= 0 ? stufenText(p.h) : fremdText(a, idx));
            }).concat(g.stumm.map(function (s) { return s + "-0-x"; }));
            return "i=gitarre&buende=" + w.n + "&ab=" + w.ab + "&t=" + t.join(",");
        });
    }
    function fremdText(a, idx) {   // Akkordton ausserhalb der Leiter, benannt nach dem Leiterton, den er ersetzt (#1, b7 …)
        var li = (a.stufe - 1 + [0, 2, 4, 6, 1][idx]) % 7, v = mod(a.toene[idx] - DUR[li] + 6) - 6;
        return (v > 0 ? new Array(v + 1).join("#") : new Array(-v + 1).join("b")) + (li + 1);
    }
    // Punkte [saite, feld, farbe, ring, h] einfärben: Akkordtöne farbig, fremde Töne dazu (orange), ersetzter Ton grau.
    // Bei 7b9 (vermindert): Grundton der Dominante mit Ring, die verminderten Töne 3 5 7 b9 in der zweiten Farbe
    // (Standard türkis), alle Zahlen ab dem Grundton der Dominante – so wie Marcs Blatt «7m7b5 3 6m».
    // alle (nur I. Lage): alle erlaubten Plätze; fremde Töne kommen dann überall hin, wo sie dort liegen.
    function faerben(leiter, a, felder, skala, alle) {
        var punkte = [], belegt = {};
        var text = function (h) { return a.verm ? intervallText(h - a.grund) : stufenText(h); };
        var sept = a.toene.length > 3 ? a.toene[3] : null;
        leiter.forEach(function (p) { belegt[p[0] + "-" + p[1]] = true; });
        // Akkordtöne ausserhalb der Leiter: Buchstabe wie im Akkord, verändert gegenüber dem Leiterton
        var fremd = {};
        a.toene.forEach(function (t, i) {
            if (DUR.indexOf(t) >= 0) return;
            var schritt = [0, 2, 4, 6, 1][i], leiterIndex = (a.stufe - 1 + schritt) % 7;
            fremd[DUR[leiterIndex]] = { h: t, v: mod(t - DUR[leiterIndex] + 6) - 6, i: i };
        });
        var farbeVon = function (i, h) { return a.verm ? (i === 0 ? a.farbe : a.farbe7) : i === 3 ? a.farbe7 : h === a.grund ? a.farbe : null; };
        leiter.forEach(function (p) {
            var h = p[4], s = p[0], f = p[1], idx = a.toene.indexOf(h);
            if (idx >= 0) punkte.push([s, f, farbeVon(idx, h) || a.farbe, h === a.grund ? 1 : 0, h, text(h)]);
            else if (fremd[h] !== undefined) {
                punkte.push([s, f, "grau", 0, h, text(h)]);
                var neu = f + fremd[h].v, x = fremd[h];
                if (!alle && neu >= 1 && neu <= felder && !belegt[s + "-" + neu]) {
                    belegt[s + "-" + neu] = true;
                    punkte.push([s, neu, farbeVon(x.i, x.h) || "orange", x.h === a.grund ? 1 : 0, x.h,
                        a.verm ? text(x.h) : (x.v > 0 ? "#" : "b") + (DUR.indexOf(h) + 1)]);
                }
            }
            else if (skala !== "aus") punkte.push([s, f, "o", 0, h, skala === "leer" ? "" : text(h)]);
        });
        if (alle) Object.keys(fremd).forEach(function (l) {
            var x = fremd[l];
            alle.forEach(function (p) {
                if (p[4] !== x.h || belegt[p[0] + "-" + p[1]]) return;
                punkte.push([p[0], p[1], farbeVon(x.i, x.h) || "orange", x.h === a.grund ? 1 : 0, x.h,
                    a.verm ? text(x.h) : (x.v > 0 ? "#" : "b") + (DUR.indexOf(+l) + 1)]);
            });
        });
        return punkte;
    }

    // Vorlage: Punkte wie im Blatt; Beschriftung als Stufe (bzw. bei «vermindert» als Intervall über der Dominante)
    // a: Akkord der Vorlage, evtl. mit klang=3|4 umgestellt (dann a.vorher) – neue Akkordtöne färben, weggefallene weiss
    function vorlageBild(bild, k, skala, a, zeige) {
        var punkte = lesen(bild.punkte), verm = /vermindert/.test(bild.rolle), felder = felderVon(punkte);
        if (a.vorher) punkte.forEach(function (p) {
            var i = a.toene.indexOf(p[4]);
            if (i >= 0) { if (p[2] === "o" || p[2] === "grau") p[2] = i === 3 ? a.farbe7 : a.farbe; }
            else if (a.vorher.toene.indexOf(p[4]) >= 0) p[2] = "o";
        });
        punkte = filtern(punkte, a, zeige);
        var dom = verm ? (punkte.filter(function (p) { return p[3] && p[2] === "leit"; })[0] || [0, 0, 0, 0, 4])[4] : 0;
        var liste = [];
        punkte.forEach(function (p) {
            var text = verm ? intervallText(p[4] - dom) : stufenText(p[4]);
            if (p[2] === "o" && skala === "aus") return;
            if (p[2] === "o" && skala === "leer") text = "";
            liste.push([p[0], p[1], p[2], p[3], p[4], text]);
        });
        return abfrage(liste, k, felder);
    }

    // Akkorde einer Vorlage in Blatt-Reihenfolge; verm: Dominanten (Stufe mit 7) als 7b9
    function vorlageAkkorde(art, form, verm, klang) {
        var bilder = V[art] && V[art][form] ? V[art][form].bilder : [];
        return bilder.filter(function (b) { return !/vermindert/.test(b.rolle); }).map(function (b) {
            var dom = /^\d7$/.test(b.rolle), a = akkord(verm && dom ? b.rolle + "b9" : b.rolle);
            a.roemV = ROEM_VORLAGE[b.rolle] && (verm && dom ? ROEM_VORLAGE[b.rolle].replace(/^V7/, "V7b9") : ROEM_VORLAGE[b.rolle]);
            var n = alsKlang(a, klang);
            if (n !== a) n.roemV = "";
            return { bild: b, akkord: n, verm: verm && dom && n.verm };
        });
    }
    // Akkorde des Blatts in Reihenfolge, mit Vorlage, verm= und klang= (für Blatt, MusicXML und iReal Pro)
    function akkordListe(q) {
        var art = q.get("vorlage");
        if (!art || !ART_VORLAGE[art]) return folge(q.get("kadenz")).map(function (a) { return alsKlang(a, q.get("klang")); });
        var formen = ART_VORLAGE[art].formen, form = formen.indexOf(q.get("form")) >= 0 ? q.get("form") : formen[0];
        return vorlageAkkorde(art, form, q.get("verm") === "1", q.get("klang")).map(function (x) { return x.akkord; });
    }

    // ---------- ganzes Blatt (Schreibweise von blatt.js) ----------
    function grundQuelle(q) {   // nur Griffbilder; quelle() setzt mit noten= die Noten dazu
        var k = tonart(q.get("ton")), sprache = q.get("namen") === "en" ? "en" : "de";
        var skala = ["zahl", "leer", "aus"].indexOf(q.get("skala")) >= 0 ? q.get("skala") : "zahl";
        var weg = q.get("zeige") === "penta" && skala === "aus";   // Pentatonik: nur die weissen Töne weglassen, das macht restFarben()
        if (weg) skala = "zahl";
        var zeige = ANSICHT[q.get("zeige")] ? q.get("zeige") : "", klang = q.get("klang");
        var zusatz = zeige ? " – " + ANSICHT[zeige] : "", ohneModus = zeige === "akkord" || zeige === "arpeggio";   // Modus nur, wo eine Tonleiter zu sehen ist
        var stufen = function (l) { return l.map(function (a) { return a.eingabe.replace(/^([b#]?\d)7$/, "$1⁷"); }).join(" "); };
        var art = q.get("vorlage"), z = [], offen = q.get("form") === "lage1";
        var kopf = function (t, n, eng) {   // eng: zwei Bildreihen (verminderte Töne) – ohne Abstand unter dem Titel
            return ["titel: " + (q.get("titel") || t), "format: quer", "autor: -", "fuss: CC BY-NC-SA 4.0 Marc Scheidegger"]
                .concat(eng ? [] : ["abstand: 2"], ["spalten: " + Math.max(1, Math.min(4, n))]);
        };
        if (art && ART_VORLAGE[art]) {
            var formen = ART_VORLAGE[art].formen, form = formen.indexOf(q.get("form")) >= 0 ? q.get("form") : formen[0];
            var vl = V[art] && V[art][form];
            if (!vl) return "titel: Vorlage fehlt";
            var wo = art === "736" ? " mit Ziel " + name(stufenton(k, 5, 0), sprache) + "m" : " in " + name(k, sprache) + "-Dur";
            var vx = vorlageAkkorde(art, form, q.get("verm") === "1", klang), vn = ART_VORLAGE[art].name;
            var va = vx.map(function (x) { return x.akkord; });
            if (va.some(function (a) { return a.vorher; })) vn = vn.replace(/ .*$/, " " + stufen(va));
            z = kopf(vn + wo + " (" + (offen ? "I. Lage" : form + "-Form") + ")" + zusatz, 3);
            var vg = zeige === "akkord" ? griffbilder(va, k, offen ? LAGE1 : lageVon(lesen(vl.bilder[0].punkte), k), q.get("mollcg") === "1") : null;
            vx.forEach(function (x, i) {
                var a = x.akkord, b = x.bild, be = beschriftung(a, k, sprache);
                var nr = a.eingabe.replace(/^(\d)7$/, "$1⁷");
                if (vg || offen || a.vorher) {
                    z.push("griff: " + restFarben(vg ? vg[i] : offen ? offeneLage(a, k, skala, zeige) : vorlageBild(b, k, skala, a, zeige), a, k, zeige, weg));
                    z.push("  oben: " + be.akkord + " (" + nr + ") / " + (!a.vorher && !x.verm && ROEM_VORLAGE[b.rolle] || be.roem) + (x.verm || !ohneModus ? " / " + (x.verm ? be.modus : ROLLEN[b.rolle]) : ""));
                } else if (x.verm) {   // Dominante als verminderte Töne: Marcs Bild, wo es eines gibt, sonst aus dem Dominant-Bild gefärbt
                    var vb = vl.bilder.filter(function (y) { return y.rolle === b.rolle + " vermindert"; })[0];
                    var pk = lesen(b.punkte);
                    z.push("griff: " + restFarben(vb ? vorlageBild(vb, k, skala, a, zeige) : abfrage(filtern(faerben(pk, a, felderVon(pk), skala), a, zeige), k, felderVon(pk)), a, k, zeige, weg));
                    z.push("  oben: " + be.akkord + " (" + nr.replace(/b9$/, "") + ") / " + (ROEM_VORLAGE[b.rolle] || "V7").replace(/^V7/, "V7b9") + " / " + be.modus);
                } else {
                    z.push("griff: " + restFarben(vorlageBild(b, k, skala, a, zeige), a, k, zeige, weg));
                    z.push("  oben: " + be.akkord + " (" + nr + ") / " + (ROEM_VORLAGE[b.rolle] || be.roem) + (ohneModus ? "" : " / " + ROLLEN[b.rolle]));
                }
            });
            if (q.get("pfeile") !== "") z.push("pfeile: " + (q.get("pfeile") || "klammer 1-2, bogen 2-3"));
            return z.join("\n");
        }
        var liste = akkordListe(q);
        var formF = FORMEN_FREI.indexOf((q.get("form") || "A").toUpperCase()) >= 0 ? (q.get("form") || "A").toUpperCase() : "A";
        z = kopf("Kadenz " + stufen(liste) + " in " + name(k, sprache) + "-Dur (" + (offen ? "I. Lage" : formF + "-Form") + ")" + zusatz, liste.length);
        var gb = zeige === "akkord" && liste.length ? griffbilder(liste, k, offen ? LAGE1 : lageVon(muster(formF), k), q.get("mollcg") === "1") : null;
        liste.forEach(function (a, i) {
            var b = beschriftung(a, k, sprache), modus = ohneModus && MODI.indexOf(b.modus) >= 0 ? "" : b.modus;
            z.push("griff: " + restFarben(gb ? gb[i] : offen ? offeneLage(a, k, skala, zeige) : frei(a, k, formF, skala, zeige), a, k, zeige, weg));
            z.push("  oben: " + b.akkord + " / " + b.roem + (modus ? " / " + modus : ""));
        });
        var pf = q.get("pfeile");
        if (pf === null && liste.length === 3) {
            var s = liste.map(function (a) { return a.eingabe.replace(/[^0-9]/g, "").charAt(0); }).join("");
            if (s === "251" || s === "362" || s === "736") pf = "klammer 1-2, bogen 2-3";
        }
        if (pf && liste.length <= 4) z.push("pfeile: " + pf);
        return z.join("\n");
    }

    // ---------- Noten und TAB auf dem Blatt (noten=noten | tab | nur) ----------
    // noten: Noten über jedem Griffbild · tab: Noten und TAB über jedem Griffbild · nur: Noten und TAB statt Griffbild.
    // Die Noten kommen aus derselben Berechnung wie die MusicXML-Datei: gleiche Töne, Vorzeichen, Saiten und Bünde.
    var NOTEN_ART = ["noten", "tab", "nur", "nurnoten", "nurtab", "grifftab"], DUR_TONART = ["Cb", "Gb", "Db", "Ab", "Eb", "Bb", "F", "C", "G", "D", "A", "E", "B", "F#", "C#"];
    function notenArt(q) { return NOTEN_ART.indexOf(q.get("noten")) >= 0 ? q.get("noten") : ""; }
    // text: Blatt mit «griff:»-Zeilen; daten: { quinten, takte: [{ bild, inhalt }] } aus musicxml(…, true); bild = Nummer der Griff-Zeile
    function mitNoten(text, daten, art, uke, lang) {   // lang: langes Griffbrett, Akkorde brauchen dort mehr Breite
        var ohneGriff = /^nur/.test(art), nurTab = art === "nurtab" || art === "grifftab", ohneTab = art === "noten" || art === "nurnoten";
        var bilder = {}, meiste = 1, ganze = true, ZEICHEN = { "flat-flat": "__", flat: "_", natural: "=", sharp: "^", "double-sharp": "^^" };
        daten.takte.forEach(function (t) {
            var b = bilder[t.bild] || (bilder[t.bild] = { abc: [], tab: [], n: 0 }), gruppe = "", folge = [];
            (t.inhalt.match(/<note>.*?<\/note>/g) || []).forEach(function (n) {
                if (/<rest\/>/.test(n)) return;
                var w = function (x) { var m = new RegExp("<" + x + ">([^<]*)<").exec(n); return m ? m[1] : ""; }, o = +w("octave"), s = w("step");
                var ton = (ZEICHEN[w("accidental")] || "") + (o >= 5 ? s.toLowerCase() + "'".repeat(o - 5) : s + ",".repeat(Math.max(0, 4 - o)));
                var tab = w("string") ? w("string") + "-" + w("fret") : "";
                if (/<chord\/>/.test(n)) { folge[folge.length - 1].t.push(ton); folge[folge.length - 1].tab.push(tab); }
                else folge.push({ t: [ton], tab: [tab], d: w("type") === "whole" ? 16 : 2 });
            });
            if (t.saiten && folge.length) folge[0].tab = t.saiten;   // Griff: alle Saiten, auch wenn zwei denselben Ton haben (Ukulele)
            // Balken je vier Achtel, ein einzelnes letztes Achtel kommt noch zur Gruppe davor
            folge.forEach(function (x, i) { if (x.d === 2) ganze = false; gruppe += (i && i % 4 === 0 && i < folge.length - 1 ? " " : "") + "[" + x.t.join("") + "]" + x.d; b.tab.push(x.tab.join("+")); });
            b.abc.push(gruppe); b.n += folge.length;
            meiste = Math.max(meiste, b.n + b.abc.length - 1);
        });
        var vz = Math.abs(daten.quinten), breite = ganze ? (lang ? 300 : 150) + 8 * vz : Math.max(150, 50 + 8 * vz + 21 * meiste);   // alle gleich breit: gleich grosse Noten auf dem ganzen Blatt
        var nr = 0;
        return text.split("\n").map(function (z) {
            if (ohneGriff && /^pfeile: /.test(z)) return "";
            if (ohneGriff && /^titel: /.test(z)) return z + "\nraster: 1";
            if (!/^griff: /.test(z)) return z;
            var b = bilder[nr++]; if (!b) return z;
            var a = "s=" + (uke ? "violin" : "gitarre") + "&tonart=" + encodeURIComponent(DUR_TONART[daten.quinten + 7]) + "&breite=" + breite + "&abc=" + encodeURIComponent(b.abc.join(" | ") + " |]") +
                (ohneTab ? "&strecken=1" : "&saiten=" + (uke ? 4 : 6) + "&tab=" + encodeURIComponent(b.tab.join(",")) + (nurTab ? "&nurtab=1" : ""));
            return ohneGriff ? "noten: " + a : z + "\n  noten: " + a;
        }).filter(Boolean).join("\n");
    }
    function quelle(q) {
        var art = notenArt(q), text = grundQuelle(q);
        if (!art) return text;
        var qx = new URLSearchParams(q); qx.set("xml", q.get("zeige") === "akkord" ? "akkorde" : "auf");   // Akkordbild: der Griff; sonst die Akkordtöne des Bilds aufwärts
        return mitNoten(text, musicxml(qx, true), art, false);
    }

    // ---------- MusicXML (für Noteflight, MuseScore …): ein Takt je Akkord, Akkordsymbol, Stufe als Liedtext ----------
    var KIND = { "": "major", m: "minor", "7": "dominant", "7b9": "dominant", maj7: "major-seventh", m7: "minor-seventh",
                 m7b5: "half-diminished", "°": "diminished", "°7": "diminished-seventh" };
    function titelVon(q) { return /^titel: (.*)$/m.exec(grundQuelle(q))[1]; }
    // xml=akkorde: ein Takt je Akkord (Ganze). xml=auf / aufab (Standard): Arpeggio aus genau den Akkordtönen des Griffbilds,
    // tiefster bis höchster Ton (und zurück) in Achteln mit Balken, ein Takt je Akkord, ohne sichtbare Taktart
    // (damit alle Töne Platz haben), mit Saite und Bund für eine TAB-Zeile.
    var MIDI_OFFEN = [64, 59, 55, 50, 45, 40];   // klingend; notiert eine Oktave höher
    function musicxml(q, nurTakte) {   // nurTakte: Takte für mitNoten() statt der ganzen Datei
        var k = tonart(q.get("ton")), modus = q.get("xml") || "aufab", liste = akkordListe(q);   // gleiche Reihenfolge wie die Griffbilder
        var griffe = grundQuelle(q).split("\n").filter(function (z) { return /^griff: /.test(z); }).map(function (z) {
            var t = /[?&]?t=([^&]*)/.exec(z.slice(7));
            return t ? t[1].split(",").filter(function (p) { return !/-x$/.test(p); }).map(function (p) { var x = p.split("-"); return { s: +x[0], b: +x[1] }; }) : [];
        });
        var esc = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
        var quinten = [0, 2, 4, -1, 1, 3, 5][k.b] + 7 * k.v;
        if (quinten > 7) quinten -= 12; if (quinten < -7) quinten += 12;
        var vorz = [0, 0, 0, 0, 0, 0, 0];   // Vorzeichen der Tonart je Buchstabe (C D E F G A B)
        for (var i = 0; i < Math.abs(quinten); i++) vorz[quinten > 0 ? [3, 0, 4, 1, 5, 2, 6][i] : [6, 2, 5, 1, 4, 0, 3][i]] = quinten > 0 ? 1 : -1;
        var ZEICHEN = { "-2": "flat-flat", "-1": "flat", "0": "natural", "1": "sharp", "2": "double-sharp" };
        var nr = 0, takte = [];

        function note(ton, dauer, typ, mitChord, lyric, balken) {
            if (!ton) return "<note><rest/><duration>" + dauer + "</duration><voice>1</voice><type>" + typ + "</type></note>";
            return "<note>" + (mitChord ? "<chord/>" : "") + "<pitch><step>" + BUCHST[ton.b] + "</step>" + (ton.alter ? "<alter>" + ton.alter + "</alter>" : "") +
                "<octave>" + ton.o + "</octave></pitch><duration>" + dauer + "</duration><voice>1</voice><type>" + typ + "</type>" +
                (ton.zeichen ? "<accidental>" + ZEICHEN[ton.alter] + "</accidental>" : "") + (balken ? "<beam number=\"1\">" + balken + "</beam>" : "") +
                (ton.s ? "<notations><technical><string>" + ton.s + "</string><fret>" + ton.bund + "</fret></technical></notations>" : "") +
                (lyric ? "<lyric><text>" + esc(lyric) + "</text></lyric>" : "") + "</note>";
        }
        function attribute(erster, achtel) {   // Taktart unsichtbar, passend zur Zahl der Achtel
            return "<attributes>" + (erster ? "<divisions>2</divisions><key><fifths>" + quinten + "</fifths></key>" : "") +
                '<time print-object="no"><beats>' + achtel + "</beats><beat-type>8</beat-type></time>" +
                (erster ? "<clef><sign>G</sign><line>2</line><clef-octave-change>-1</clef-octave-change></clef>" : "") + "</attributes>";
        }

        liste.forEach(function (a, n) {
            var g = stufenton(k, a.stufe - 1, a.vz), gH = mod(BH[g.b] + g.v), be = beschriftung(a, k, "en");
            var buchst = {};   // Akkordton (Halbton über C) → Buchstabe und Vorzeichen
            ARTEN[a.art].forEach(function (iv, i) { var b = (g.b + 2 * i) % 7, h = mod(gH + iv); buchst[h] = { b: b, alter: mod(h - BH[b] + 6) - 6 }; });
            var penta = q.get("zeige") === "penta" ? pentaVon(a) : null;   // Pentatonik-Ansicht: ihre fünf Töne statt des Arpeggios
            if (penta) penta.forEach(function (t, i) {
                var b = (g.b + (/^(°|m(?!aj))/.test(a.art) ? [0, 2, 3, 4, 6] : [0, 1, 2, 4, 5])[i]) % 7, h = mod(t + hoehe(k)); buchst[h] = { b: b, alter: mod(h - BH[b] + 6) - 6 };
            });
            var harmonie = "<harmony><root><root-step>" + BUCHST[g.b] + "</root-step>" + (g.v ? "<root-alter>" + g.v + "</root-alter>" : "") +
                '</root><kind text="' + esc(a.art) + '">' + KIND[a.art] + "</kind>" +
                (a.verm ? "<degree><degree-value>9</degree-value><degree-alter>-1</degree-alter><degree-type>add</degree-type></degree>" : "") + "</harmony>";
            var text = a.roemV || be.roem;
            var gesehen = {};   // pro Takt: Vorzeichen schon gesetzt?
            var schreib = function (midi, s, bund) {   // notierte Tonhöhe (klingend + 12)
                var w = midi + 12, x = buchst[mod(w)], o = Math.round((w - x.alter - BH[x.b]) / 12) - 1;
                var key = x.b + "/" + o, zeichen = gesehen[key] === undefined ? x.alter !== vorz[x.b] : gesehen[key] !== x.alter;
                gesehen[key] = x.alter;
                return { b: x.b, alter: x.alter, o: o, zeichen: zeichen, s: s, bund: bund };
            };
            if (modus === "akkorde" && q.get("zeige") === "akkord") {   // genau der Griff aus dem Bild, mit Saite und Bund
                var gt = (griffe[n] || []).map(function (p) { return { s: p.s, b: p.b, m: MIDI_OFFEN[p.s - 1] + p.b }; }).sort(function (x, y) { return x.m - y.m; });
                takte.push({ achtel: 8, inhalt: harmonie + gt.map(function (p, i) { return note(schreib(p.m, p.s, p.b), 8, "whole", i > 0, i ? "" : text); }).join("") });
                return;
            }
            if (modus === "akkorde") {
                var okt = gH >= 7 ? 3 : 4, vorher = -1, toene = ARTEN[a.art].map(function (iv) {
                    var m = (okt + 1) * 12 + gH + iv; while (m <= vorher) m += 12; vorher = m; return m;
                });
                takte.push({ achtel: 8, inhalt: harmonie + toene.map(function (m, i) { return note(schreib(m - 12), 8, "whole", i > 0, i ? "" : text); }).join("") });
                return;
            }
            // Arpeggio: Akkordtöne des Griffbilds, nach Tonhöhe; gleiche Tonhöhe auf zwei Saiten nur einmal (tiefere Saite)
            var pkte = (griffe[n] || []).map(function (p) { return { s: p.s, bund: p.b, m: MIDI_OFFEN[p.s - 1] + p.b }; })
                .filter(function (p) { return (penta || (a.verm ? a.toene.slice(1) : a.toene)).indexOf(mod(p.m - hoehe(k))) >= 0; })   // 7b9: nur die verminderten Töne   // toene: Halbtöne über der Tonika
                .sort(function (x, y) { return x.m - y.m || y.s - x.s; })
                .filter(function (p, i, l) { return !i || l[i - 1].m !== p.m; });
            var folgeT = pkte.slice();
            if (modus !== "auf") folgeT = folgeT.concat(pkte.slice(0, -1).reverse());
            gesehen = {};
            var noten = folgeT.map(function (p, i) {   // Balken je vier Achtel
                var ende = i === folgeT.length - 1 || i % 4 === 3, anfang = i % 4 === 0;
                var balken = anfang && ende ? null : anfang ? "begin" : ende ? "end" : "continue";
                return note(schreib(p.m, p.s, p.bund), 1, "eighth", false, i === 0 ? text : "", balken);
            });
            takte.push({ achtel: Math.max(1, folgeT.length), inhalt: harmonie + noten.join("") });
        });
        if (nurTakte) { takte.forEach(function (t, i) { t.bild = i; }); return { quinten: quinten, takte: takte }; }
        var inhalt = takte.map(function (t, i) {
            var neu = !i || t.achtel !== takte[i - 1].achtel;
            return '<measure number="' + (i + 1) + '">' + (neu ? attribute(!i, t.achtel) : "") + t.inhalt +
                (i === takte.length - 1 ? '<barline location="right"><bar-style>light-heavy</bar-style></barline>' : "") + "</measure>";
        }).join("");
        return '<?xml version="1.0" encoding="UTF-8"?>\n' +
            '<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n' +
            '<score-partwise version="4.0"><work><work-title>' + esc(titelVon(q)) + "</work-title></work>" +
            "<identification><creator type=\"composer\">Marc Scheidegger</creator><rights>CC BY-NC-SA 4.0 Marc Scheidegger</rights></identification>" +
            '<part-list><score-part id="P1"><part-name>Gitarre</part-name></score-part></part-list><part id="P1">' + inhalt + "</part></score-partwise>\n";
    }

    // ---------- iReal Pro: Link «irealbook://Titel=Komponist=Stil=Tonart=n=Akkorde» (Protokoll von irealpro.com) ----------
    // Ein Takt je Akkord, auf ganze Zeilen (4 Takte) mit Wiederholungstakten aufgefüllt, als Wiederholung { … } zum Mitspielen.
    var IREAL = { "": "", m: "-", "7": "7", "7b9": "7b9", maj7: "^7", m7: "-7", m7b5: "h7", "°": "o", "°7": "o7" };
    // auswahl (freiwillig): Nummern der Griffbilder ab 0, in dieser Reihenfolge; sonst die ganze Kadenz
    function ireal(q, stil, auswahl) {
        var k = tonart(q.get("ton")), art = q.get("vorlage"), alle = akkordListe(q);
        var liste = auswahl ? auswahl.map(function (i) { return alle[i]; }).filter(Boolean) : alle;
        var teil = liste.length !== alle.length || liste.some(function (a, i) { return a !== alle[i]; });
        var takte = liste.map(function (a) { return name(stufenton(k, a.stufe - 1, a.vz), "en") + IREAL[a.art]; });
        if (!takte.length) return "";
        while (takte.length % 4) takte.push("x");   // x = Takt wiederholen
        var akk = "T44{" + takte.join(" |") + " }";
        // Tonart nur aus der Liste von iReal Pro (z. B. Gb statt F#, C#- statt Db-)
        var DUR_LISTE = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
        var MOLL_LISTE = ["C-", "C#-", "D-", "Eb-", "E-", "F-", "F#-", "G-", "G#-", "A-", "Bb-", "B-"];
        var tonartText = art === "736" ? MOLL_LISTE[mod(hoehe(k) + 9)] : DUR_LISTE[hoehe(k)];
        var titel = titelVon(q).replace(/⁷/g, "7").replace(/\s*\((?:[^)]*-Form|I\. Lage)\)( – .*)?\s*$/, "");
        if (teil && liste.length <= 8) titel = liste.map(function (a) { return beschriftung(a, k, q.get("namen") === "en" ? "en" : "de").akkord; }).join(" ");
        return "irealbook://" + [titel, "Scheidegger Marc", stil || "Medium Swing", tonartText, "", akk]
            .map(function (t) { return encodeURIComponent(t); }).join("=");
    }

    return { quelle: quelle, notenArt: notenArt, mitNoten: mitNoten, HELL: HELL, pentaVon: pentaVon, folge: folge, akkorde: akkordListe, musicxml: musicxml, ireal: ireal, titel: titelVon, akkord: akkord, tonart: tonart, name: name, beschriftung: beschriftung,
             hoehe: hoehe, stufenton: stufenton, stufenText: stufenText, abfrage: abfrage, alsKlang: alsKlang, BARRE: BARRE, SAMMLUNG: SAMMLUNG, vorlagen: V,   // für formen.js
             FARBEN: FARBEN, FORMEN_FREI: FORMEN_FREI, ART_VORLAGE: ART_VORLAGE };
})();
if (typeof module !== "undefined") module.exports = KADENZ;
