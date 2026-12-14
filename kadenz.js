// =============================================================================
// Kadenz-Blätter: Akkordnamen und Griffbilder in jeder Tonart (blatt.html?kadenz=… bzw. ?vorlage=…)
// =============================================================================
// Braucht kadenz-vorlagen.js (Griffbilder aus Marcs Blättern). Eingabeseite: kadenz.html.
//
// A) Eigene Stufen:  blatt.html?kadenz=3m7b5,67,2m&ton=F&form=A
//    Stufe 1–7 der Dur-Tonart, davor b oder # erlaubt (b7, #4), danach die Art von Hand:
//      (nichts) = Dur   m = Moll   7 = Dominantseptakkord   maj7   m7   m7b5   ° (vermindert)   °7
//    Zwischendominanten einfach so schreiben: 67 (= V7 von 2m), 37 (= V7 von 6m), 77 (= V7 von 3m), 17 (= V7 von 4).
//    Farbe je Akkord mit Doppelpunkt: 2m:gleit, 57:leit:gleit (zweite Farbe = Septime).
//    Töne, die nicht in der Dur-Tonleiter sind (z. B. #1 bei 67), werden orange, der ersetzte Leiterton grau –
//    so wie in Marcs Blättern «3m7b5 67 2m» und «7m7b5 3 6m».
// B) Marcs Vorlagen: blatt.html?vorlage=251|362|736&form=A&ton=C
//    251 = 2m 5⁷ 1 (Formen A C D E G), 362 = 3m7b5 6⁷ 2m (A D E), 736 = 7m7b5 3⁷ 6m mit Ziel Moll und
//    verminderten Tönen (Formen Am Cm Dm Em Gm). Griffbilder genau wie in den Blättern, nur in die Tonart verschoben.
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
        m7b5: [0, 3, 6, 10], "°": [0, 3, 6], "°7": [0, 3, 6, 9]
    };
    var FARBEN = ["akk", "gleit", "leit", "gelb", "orange", "penta", "grund", "violett", "tuerkis", "grau"];
    var FORMEN_FREI = ["A", "C", "D", "E", "G"];
    var ART_VORLAGE = {
        "251": { name: "Dur-Kadenz 2m 5⁷ 1", formen: ["A", "C", "D", "E", "G"] },
        "362": { name: "Dur-Kadenz 3m7b5 6⁷ 2m", formen: ["A", "D", "E"] },
        "736": { name: "Mollkadenz 7m7b5 3⁷ 6m (mit vermindert)", formen: ["Am", "Cm", "Dm", "Em", "Gm"] }
    };
    // Beschriftung der Rollen in Marcs Blättern (Modus wie im Blatt)
    var ROEM_VORLAGE = { "3m7b5": "IIm7b5", "7m7b5": "IIm7b5", "67": "V7/IIm", "37": "V7/VIm" };   // Funktion zum Ziel, wie in den Blättern
    var ROLLEN = {
        "2m": "Dorisch", "57": "Mixolydisch", "1": "Ionisch", "3m7b5": "Lokrisch", "67": "Mixolydisch 9 b13",
        "7m7b5": "Lokrischer Modus", "37": "HM5", "6m": "Äolischer Modus", "37 vermindert": "vermindert"
    };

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
        var m = /^([b#♭♯]?)([1-7])\s*(maj7|m7b5|m7|m|7|⁷|°7|°|dim7|dim|ø)?$/i.exec(p[0].trim());
        if (!m) return null;
        var art = (m[3] || "").replace("⁷", "7").replace(/^dim7$/i, "°7").replace(/^dim$/i, "°").replace("ø", "m7b5");
        art = art === "M" ? "m" : art.toLowerCase() === "maj7" ? "maj7" : art.replace("M", "m");
        var a = { stufe: +m[2], vz: /[b♭]/.test(m[1]) ? -1 : /[#♯]/.test(m[1]) ? 1 : 0, art: art, eingabe: p[0].trim() };
        a.grund = mod(DUR[a.stufe - 1] + a.vz);
        a.toene = ARTEN[art].map(function (x) { return mod(a.grund + x); });
        // Standardfarben wie in Marcs Blättern
        var std = art === "7" ? "leit" : art === "m7b5" ? "gelb" : a.stufe === 2 && /^m/.test(art) ? "gleit" : "akk";
        var std7 = art === "7" ? "gleit" : std;
        var f = (p[1] || "").toLowerCase(), f7 = (p[2] || "").toLowerCase();
        a.farbe = FARBEN.indexOf(f) >= 0 ? f : std;
        a.farbe7 = FARBEN.indexOf(f7) >= 0 ? f7 : FARBEN.indexOf(f) >= 0 ? f : std7;
        a.std = std; a.std7 = std7; a.sieben = a.toene.length > 3;
        return a;
    }
    function folge(text) { return (text || "").split(/[\s,;]+/).filter(Boolean).map(akkord).filter(Boolean); }

    function beschriftung(a, k, sprache) {
        var g = name(stufenton(k, a.stufe - 1, a.vz), sprache);
        var vz = a.vz < 0 ? "b" : a.vz > 0 ? "#" : "";
        var roem = vz + ROEM[a.stufe - 1] + a.art;
        var leiter = DUR.map(function (x) { return x; });
        var diatonisch = a.toene.every(function (t) { return leiter.indexOf(t) >= 0; });
        var funktion = "";
        if (a.art === "7" && !diatonisch && !a.vz) {   // Zwischendominante: Ziel eine Quinte tiefer
            var ziel = (a.stufe + 2) % 7 + 1, zArt = [2, 3, 6].indexOf(ziel) >= 0 ? "m" : ziel === 7 ? "°" : "";
            roem = "V7/" + ROEM[ziel - 1] + zArt;
            funktion = "Zwischendominante";
        }
        return { akkord: g + a.art, roem: roem, modus: diatonisch && !a.vz ? MODI[a.stufe - 1] : funktion };
    }

    // ---------- Griffbild aus Punkten [saite, feld, farbe, ring, h] in Tonart k ----------
    function abfrage(punkte, k, felder) {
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
    function frei(a, k, form, skala) {
        var leiter = muster(form), felder = felderVon(leiter), punkte = [], belegt = {};
        var sept = a.toene.length > 3 ? a.toene[3] : null;
        leiter.forEach(function (p) { belegt[p[0] + "-" + p[1]] = true; });
        // Akkordtöne ausserhalb der Leiter: Buchstabe wie im Akkord, verändert gegenüber dem Leiterton
        var fremd = {};
        a.toene.forEach(function (t, i) {
            if (DUR.indexOf(t) >= 0) return;
            var schritt = [0, 2, 4, 6][i], leiterIndex = (a.stufe - 1 + schritt) % 7;
            fremd[DUR[leiterIndex]] = { h: t, v: mod(t - DUR[leiterIndex] + 6) - 6, i: i };
        });
        leiter.forEach(function (p) {
            var h = p[4], s = p[0], f = p[1], idx = a.toene.indexOf(h);
            if (idx >= 0) punkte.push([s, f, idx === 3 ? a.farbe7 : a.farbe, h === a.grund ? 1 : 0, h, stufenText(h)]);
            else if (fremd[h] !== undefined) {
                punkte.push([s, f, "grau", 0, h, stufenText(h)]);
                var neu = f + fremd[h].v, x = fremd[h];
                if (neu >= 1 && neu <= felder && !belegt[s + "-" + neu]) {
                    belegt[s + "-" + neu] = true;
                    punkte.push([s, neu, x.i === 3 ? a.farbe7 : x.h === a.grund ? a.farbe : "orange", x.h === a.grund ? 1 : 0, x.h,
                        (x.v > 0 ? "#" : "b") + (DUR.indexOf(h) + 1)]);
                }
            }
            else if (skala !== "aus") punkte.push([s, f, "o", 0, h, skala === "leer" ? "" : stufenText(h)]);
        });
        return abfrage(punkte, k, felder);
    }

    // Vorlage: Punkte wie im Blatt; Beschriftung als Stufe (bzw. bei «vermindert» als Intervall über der Dominante)
    function vorlageBild(bild, k, skala) {
        var punkte = lesen(bild.punkte), verm = /vermindert/.test(bild.rolle);
        var dom = verm ? (punkte.filter(function (p) { return p[3] && p[2] === "leit"; })[0] || [0, 0, 0, 0, 4])[4] : 0;
        var liste = [];
        punkte.forEach(function (p) {
            var text = verm ? intervallText(p[4] - dom) : stufenText(p[4]);
            if (p[2] === "o" && skala === "aus") return;
            if (p[2] === "o" && skala === "leer") text = "";
            liste.push([p[0], p[1], p[2], p[3], p[4], text]);
        });
        return abfrage(liste, k, felderVon(punkte));
    }

    // ---------- ganzes Blatt (Schreibweise von blatt.js) ----------
    function quelle(q) {
        var k = tonart(q.get("ton")), sprache = q.get("namen") === "en" ? "en" : "de";
        var skala = ["zahl", "leer", "aus"].indexOf(q.get("skala")) >= 0 ? q.get("skala") : "zahl";
        var art = q.get("vorlage"), z = [], titel, anzahl;
        var kopf = function (t, n, eng) {   // eng: zwei Bildreihen (verminderte Töne) – ohne Abstand unter dem Titel
            return ["titel: " + (q.get("titel") || t), "format: quer", "autor: -", "fuss: CC BY-NC-SA 4.0 Marc Scheidegger"]
                .concat(eng ? [] : ["abstand: 2"], ["spalten: " + Math.max(1, Math.min(4, n))]);
        };
        if (art && ART_VORLAGE[art]) {
            var formen = ART_VORLAGE[art].formen, form = formen.indexOf(q.get("form")) >= 0 ? q.get("form") : formen[0];
            var vl = V[art] && V[art][form];
            if (!vl) return "titel: Vorlage fehlt";
            var haupt = vl.bilder.filter(function (b) { return !/vermindert/.test(b.rolle); });
            var wo = art === "736" ? " mit Ziel " + name(stufenton(k, 5, 0), sprache) + "m" : " in " + name(k, sprache) + "-Dur";
            z = kopf(ART_VORLAGE[art].name.replace(/ \(.*\)$/, "") + wo + " (" + form + "-Form)", 3, haupt.length < vl.bilder.length);
            haupt.forEach(function (b) {
                var a = akkord(b.rolle);
                var be = beschriftung(a, k, sprache);
                z.push("griff: " + vorlageBild(b, k, skala));
                z.push("  oben: " + be.akkord + " (" + a.eingabe.replace(/^(\d)7$/, "$1⁷") + ") / " + (ROEM_VORLAGE[b.rolle] || be.roem) + " / " + ROLLEN[b.rolle]);
            });
            if (q.get("pfeile") !== "") z.push("pfeile: " + (q.get("pfeile") || "klammer 1-2, bogen 2-3"));
            vl.bilder.filter(function (b) { return /vermindert/.test(b.rolle); }).forEach(function (b) {
                var d = akkord(b.rolle.split(" ")[0]), dn = beschriftung(d, k, sprache);
                var vd = name(stufenton(k, (d.stufe + 1) % 7, 1), sprache);   // verminderter Akkord auf der Terz der Dominante (z. B. Gis°7 bei E7)
                z.push("spalten: 3", "leer", "griff: " + vorlageBild(b, k, skala),
                       "  oben: " + dn.akkord + "b9 / " + vd + "°7 – verminderte Töne / Zahlen ab " + dn.akkord.replace(/7$/, "") + " (1)", "leer");
            });
            return z.join("\n");
        }
        var liste = folge(q.get("kadenz"));
        var formF = FORMEN_FREI.indexOf((q.get("form") || "A").toUpperCase()) >= 0 ? (q.get("form") || "A").toUpperCase() : "A";
        var anzeige = liste.map(function (a) { return a.eingabe.replace(/^([b#]?\d)7$/, "$1⁷"); }).join(" ");
        z = kopf("Kadenz " + anzeige + " in " + name(k, sprache) + "-Dur (" + formF + "-Form)", liste.length);
        liste.forEach(function (a) {
            var b = beschriftung(a, k, sprache);
            z.push("griff: " + frei(a, k, formF, skala));
            z.push("  oben: " + b.akkord + " / " + b.roem + (b.modus ? " / " + b.modus : ""));
        });
        var pf = q.get("pfeile");
        if (pf === null && liste.length === 3) {
            var s = liste.map(function (a) { return a.eingabe.replace(/[^0-9]/g, "").charAt(0); }).join("");
            if (s === "251" || s === "362" || s === "736") pf = "klammer 1-2, bogen 2-3";
        }
        if (pf && liste.length <= 4) z.push("pfeile: " + pf);
        return z.join("\n");
    }

    // ---------- MusicXML (für Noteflight, MuseScore …): ein Takt je Akkord, Akkordsymbol, Stufe als Liedtext ----------
    var KIND = { "": "major", m: "minor", "7": "dominant", maj7: "major-seventh", m7: "minor-seventh",
                 m7b5: "half-diminished", "°": "diminished", "°7": "diminished-seventh" };
    function titelVon(q) { return /^titel: (.*)$/m.exec(quelle(q))[1]; }
    // xml=akkorde: ein Takt je Akkord (Ganze). xml=auf / aufab (Standard): Arpeggio aus genau den Akkordtönen des Griffbilds,
    // tiefster bis höchster Ton (und zurück) in Achteln mit Balken, ein Takt je Akkord, ohne sichtbare Taktart
    // (damit alle Töne Platz haben), mit Saite und Bund für eine TAB-Zeile.
    var MIDI_OFFEN = [64, 59, 55, 50, 45, 40];   // klingend; notiert eine Oktave höher
    function musicxml(q) {
        var k = tonart(q.get("ton")), art = q.get("vorlage"), modus = q.get("xml") || "aufab", liste;
        if (art && ART_VORLAGE[art]) {
            var formen = ART_VORLAGE[art].formen, form = formen.indexOf(q.get("form")) >= 0 ? q.get("form") : formen[0];
            var bilder = V[art] && V[art][form] ? V[art][form].bilder : [];
            // gleiche Reihenfolge wie die Griffbilder im Blatt: Hauptakkorde, dann vermindert
            liste = bilder.filter(function (b) { return !/vermindert/.test(b.rolle); }).concat(bilder.filter(function (b) { return /vermindert/.test(b.rolle); }))
                .map(function (b) {
                    if (!/vermindert/.test(b.rolle)) { var a = akkord(b.rolle); a.roemV = ROEM_VORLAGE[b.rolle]; return a; }
                    var d = akkord(b.rolle.split(" ")[0]), terz = (d.stufe + 1) % 7;   // °7 auf der Terz der Dominante
                    var v = akkord((mod(DUR[d.stufe - 1] + 4) === DUR[terz] ? "" : "#") + (terz + 1) + "°7");
                    v.roemV = "vermindert";
                    return v;
                });
        } else liste = folge(q.get("kadenz"));
        var griffe = quelle(q).split("\n").filter(function (z) { return /^griff: /.test(z); }).map(function (z) {
            var t = /[?&]?t=([^&]*)/.exec(z.slice(7));
            return t ? t[1].split(",").map(function (p) { var x = p.split("-"); return { s: +x[0], b: +x[1] }; }) : [];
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
            var harmonie = "<harmony><root><root-step>" + BUCHST[g.b] + "</root-step>" + (g.v ? "<root-alter>" + g.v + "</root-alter>" : "") +
                '</root><kind text="' + esc(a.art) + '">' + KIND[a.art] + "</kind></harmony>";
            var text = a.roemV || be.roem;
            var gesehen = {};   // pro Takt: Vorzeichen schon gesetzt?
            var schreib = function (midi, s, bund) {   // notierte Tonhöhe (klingend + 12)
                var w = midi + 12, x = buchst[mod(w)], o = Math.round((w - x.alter - BH[x.b]) / 12) - 1;
                var key = x.b + "/" + o, zeichen = gesehen[key] === undefined ? x.alter !== vorz[x.b] : gesehen[key] !== x.alter;
                gesehen[key] = x.alter;
                return { b: x.b, alter: x.alter, o: o, zeichen: zeichen, s: s, bund: bund };
            };
            if (modus === "akkorde") {
                var okt = gH >= 7 ? 3 : 4, vorher = -1, toene = ARTEN[a.art].map(function (iv) {
                    var m = (okt + 1) * 12 + gH + iv; while (m <= vorher) m += 12; vorher = m; return m;
                });
                takte.push({ achtel: 8, inhalt: harmonie + toene.map(function (m, i) { return note(schreib(m - 12), 8, "whole", i > 0, i ? "" : text); }).join("") });
                return;
            }
            // Arpeggio: Akkordtöne des Griffbilds, nach Tonhöhe; gleiche Tonhöhe auf zwei Saiten nur einmal (tiefere Saite)
            var pkte = (griffe[n] || []).map(function (p) { return { s: p.s, bund: p.b, m: MIDI_OFFEN[p.s - 1] + p.b }; })
                .filter(function (p) { return a.toene.indexOf(mod(p.m - hoehe(k))) >= 0; })   // toene: Halbtöne über der Tonika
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
    var IREAL = { "": "", m: "-", "7": "7", maj7: "^7", m7: "-7", m7b5: "h7", "°": "o", "°7": "o7" };
    function ireal(q, stil) {
        var k = tonart(q.get("ton")), art = q.get("vorlage"), liste;
        if (art && ART_VORLAGE[art]) {
            var formen = ART_VORLAGE[art].formen, form = formen.indexOf(q.get("form")) >= 0 ? q.get("form") : formen[0];
            liste = (V[art] && V[art][form] ? V[art][form].bilder : []).filter(function (b) { return !/vermindert/.test(b.rolle); })
                .map(function (b) { return akkord(b.rolle); });
        } else liste = folge(q.get("kadenz"));
        var takte = liste.map(function (a) { return name(stufenton(k, a.stufe - 1, a.vz), "en") + IREAL[a.art]; });
        if (!takte.length) return "";
        while (takte.length % 4) takte.push("x");   // x = Takt wiederholen
        var akk = "T44{" + takte.join(" |") + " }";
        // Tonart nur aus der Liste von iReal Pro (z. B. Gb statt F#, C#- statt Db-)
        var DUR_LISTE = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
        var MOLL_LISTE = ["C-", "C#-", "D-", "Eb-", "E-", "F-", "F#-", "G-", "G#-", "A-", "Bb-", "B-"];
        var tonartText = art === "736" ? MOLL_LISTE[mod(hoehe(k) + 9)] : DUR_LISTE[hoehe(k)];
        var titel = titelVon(q).replace(/⁷/g, "7").replace(/\s*\([^)]*-Form\)\s*$/, "");
        return "irealbook://" + [titel, "Scheidegger Marc", stil || "Medium Swing", tonartText, "", akk]
            .map(function (t) { return encodeURIComponent(t); }).join("=");
    }

    return { quelle: quelle, folge: folge, musicxml: musicxml, ireal: ireal, titel: titelVon, akkord: akkord, tonart: tonart, name: name, beschriftung: beschriftung,
             FARBEN: FARBEN, FORMEN_FREI: FORMEN_FREI, ART_VORLAGE: ART_VORLAGE };
})();
if (typeof module !== "undefined") module.exports = KADENZ;
