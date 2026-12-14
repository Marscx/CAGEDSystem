// =============================================================================
// Kadenzen per Stufen: aus «2m 57 1», Tonart und Form ein Arbeitsblatt mit Akkordnamen und Griffbildern
// =============================================================================
// Wird von blatt.html (blatt.html?kadenz=…) und vom Eingabeblatt kadenz.html benutzt.
// Adresse (alles optional ausser kadenz):
//   kadenz=2m,57,1          Stufen der Dur-Tonleiter; 7 = mit Septime (5⁷), m/maj werden ignoriert
//                           (die Art des Akkords ergibt sich aus der Tonleiter: 2 = Moll, 5⁷ = Dominantseptakkord …)
//                           Farbe je Akkord mit Doppelpunkt: 2m:gleit, 57:leit:gleit (zweite Farbe = Septime)
//                           Farben: akk (blau), gleit (grün), leit (rot), penta, grund, gelb, orange, violett, tuerkis, grau
//   ton=F                   Tonart (C G D A E H Fis Ges Des As Es B F, auch international: Bb, F#, Eb …)
//   form=A                  Griffform (Vorlagen unten in FORMEN)
//   namen=de | en           Tonnamen deutsch (H, B, Fis, Es) oder international (B, Bb, F#, Eb); Standard de
//   skala=zahl | leer | aus übrige Töne der Tonleiter: weiss mit Stufe, weiss ohne Zahl, weglassen
//   pfeile=klammer 1-2, bogen 2-3   wie im Blatt (bei genau 3 Akkorden 2 5 1 Standard)
//   titel=…                 eigene Überschrift
// Standardfarben wie im Blatt «Dur Kadenz 2 5 1 A Form»: 2 grün, 5 rot (Septime grün), alle anderen blau.

var KADENZ = (function () {
    // Griffformen: Dur-Tonleiter als verschiebbares Muster. Jeder Ton: [Saite (1 = hohe e-Saite), Feld 1–5, Stufe].
    // grund = Saite und Feld der Stufe 1 (daran wird die Lage für die Tonart berechnet).
    // A-Form: genau wie im Blatt «2m 5 1 A Form Griffbilder».
    var FORMEN = {
        A: { name: "A-Form", felder: 5, grund: [5, 2], toene: [
            [1, 2, 5], [1, 4, 6],
            [2, 2, 2], [2, 4, 3], [2, 5, 4],
            [3, 1, 6], [3, 3, 7], [3, 4, 1],
            [4, 1, 3], [4, 2, 4], [4, 4, 5],
            [5, 1, 7], [5, 2, 1], [5, 4, 2],
            [6, 2, 5], [6, 4, 6]] }
    };
    var OFFEN = [4, 11, 7, 2, 9, 4];   // Tonhöhe der leeren Saiten 1–6 (e h g d A E)
    var BUCHST = "CDEFGAB", BH = [0, 2, 4, 5, 7, 9, 11], DUR = [0, 2, 4, 5, 7, 9, 11];
    var MODI = ["Ionisch", "Dorisch", "Phrygisch", "Lydisch", "Mixolydisch", "Äolisch", "Lokrisch"];
    var ROEM = ["I", "II", "III", "IV", "V", "VI", "VII"];
    var DREI = ["", "m", "m", "", "", "m", "°"], VIER = ["maj7", "m7", "m7", "maj7", "7", "m7", "m7b5"];
    var FARBEN = ["akk", "gleit", "leit", "penta", "grund", "gelb", "orange", "violett", "tuerkis", "grau"];

    // Tonart lesen: deutsch (H, B, Fis, Es, As …) oder international (B, Bb, F#, Eb) → {b: Buchstabe 0–6, v: Vorzeichen}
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
    // Stufe i (0–6) der Dur-Tonleiter mit richtiger Schreibweise (F-Dur: B bzw. Bb, nicht Ais)
    function stufenton(k, i) {
        var b = (k.b + i) % 7, soll = (hoehe(k) + DUR[i]) % 12;
        var v = ((soll - BH[b]) % 12 + 18) % 12 - 6;
        return { b: b, v: v };
    }
    function name(t, sprache) {
        var L = BUCHST[t.b];
        if (sprache === "en") return L + (t.v > 0 ? new Array(t.v + 1).join("#") : new Array(-t.v + 1).join("b"));
        if (L === "B") return t.v === 0 ? "H" : t.v === -1 ? "B" : t.v > 0 ? "H" + new Array(t.v + 1).join("is") : "Heses";
        if (t.v > 0) return L + new Array(t.v + 1).join("is");
        if (t.v < 0) return (L === "E" || L === "A" ? L + "s" : L + "es") + new Array(-t.v).join("es");
        return L;
    }

    // «2m:gleit» → {stufe: 2, sieben: false, farbe: "gleit", farbe7: …}
    function akkord(text) {
        var p = text.trim().split(":"), m = /^([1-7])\s*(m|maj|dim|°)?\s*(7|⁷)?$/i.exec(p[0].trim());
        if (!m) return null;
        var s = +m[1], sieben = !!m[3];
        var f = (p[1] || "").toLowerCase(), f7 = (p[2] || "").toLowerCase();
        var std = s === 2 ? "gleit" : s === 5 ? "leit" : "akk";
        return { stufe: s, sieben: sieben, farbe: FARBEN.indexOf(f) >= 0 ? f : std,
                 farbe7: FARBEN.indexOf(f7) >= 0 ? f7 : (s === 5 && sieben ? "gleit" : FARBEN.indexOf(f) >= 0 ? f : std),
                 eingabe: p[0].trim() };
    }
    function folge(text) { return (text || "").split(/[\s,;]+/).filter(Boolean).map(akkord).filter(Boolean); }

    // Griffbild-Abfrage für einen Akkord in Tonart k und Form f
    function griff(a, k, form, skala) {
        var f = FORMEN[form] || FORMEN.A;
        // Bund des Grundtons auf der Saite der Form, so dass das Muster ab Bund 1 passt
        var r = ((hoehe(k) - OFFEN[f.grund[0] - 1]) % 12 + 12) % 12;
        var ab = r - f.grund[1] + 1;
        while (ab < 1) ab += 12;
        var ton = [a.stufe, a.stufe + 2, a.stufe + 4].map(function (x) { return (x - 1) % 7 + 1; });
        var sept = (a.stufe + 5) % 7 + 1;
        var teile = [];
        f.toene.forEach(function (t) {
            var saite = t[0], bund = ab + t[1] - 1, st = t[2], farbe, text = String(st);
            if (ton.indexOf(st) >= 0) farbe = a.farbe + (st === a.stufe ? "!" : "");
            else if (a.sieben && st === sept) farbe = a.farbe7;
            else if (skala === "aus") return;
            else { farbe = "o"; if (skala === "leer") text = ""; }
            teile.push(saite + "-" + bund + "-" + farbe + (text ? "-" + text : ""));
        });
        return "i=gitarre&buende=" + f.felder + "&ab=" + ab + "&t=" + teile.join(",");
    }

    function beschriftung(a, k, sprache) {
        var i = a.stufe - 1, grund = name(stufenton(k, i), sprache);
        var art = a.sieben ? VIER[i] : DREI[i];
        return { akkord: grund + art, roem: ROEM[i] + art, modus: MODI[i] };
    }

    // ganze Blatt-Quelle (Schreibweise von blatt.js) aus den Adress-Parametern
    function quelle(q) {
        var liste = folge(q.get("kadenz"));
        var k = tonart(q.get("ton")), sprache = q.get("namen") === "en" ? "en" : "de";
        var form = FORMEN[(q.get("form") || "A").toUpperCase()] ? (q.get("form") || "A").toUpperCase() : "A";
        var skala = ["zahl", "leer", "aus"].indexOf(q.get("skala")) >= 0 ? q.get("skala") : "zahl";
        var anzeige = liste.map(function (a) { return a.stufe + (DREI[a.stufe - 1] === "m" ? "m" : "") + (a.sieben ? "⁷" : ""); }).join(" ");
        var titel = q.get("titel") || ("Kadenz " + anzeige + " in " + name(k, sprache) + "-Dur (" + FORMEN[form].name + ")");
        var z = ["titel: " + titel, "format: quer", "autor: -", "fuss: CC BY-NC-SA 4.0 Marc Scheidegger", "abstand: 2",
                 "spalten: " + Math.max(1, Math.min(4, liste.length))];
        liste.forEach(function (a) {
            var b = beschriftung(a, k, sprache);
            z.push("griff: " + griff(a, k, form, skala));
            z.push("  oben: " + b.akkord + " / " + b.roem + " / " + b.modus);
        });
        var pf = q.get("pfeile");
        if (pf === null && liste.length === 3 && liste[0].stufe === 2 && liste[1].stufe === 5 && liste[2].stufe === 1) pf = "klammer 1-2, bogen 2-3";
        if (pf && liste.length <= 4) z.push("pfeile: " + pf);
        return z.join("\n");
    }

    return { quelle: quelle, folge: folge, tonart: tonart, name: name, beschriftung: beschriftung, griff: griff,
             FORMEN: FORMEN, FARBEN: FARBEN };
})();
if (typeof module !== "undefined") module.exports = KADENZ;
