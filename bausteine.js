// =============================================================================
// Grundlage der anpassbaren Module im Arbeitsblatt-Baukasten (benutzt von module.js, tabeingabe.js, mustereingabe.js)
// =============================================================================
// 1. Akkorde: Namen lesen (C, Fism7, Dsus4, C/G), Griff finden, transponieren. Eigener Griff: Name=x32010
// 2. Takte: Taktarten, Schlaggruppen, Zählen
// 3. Muster: gewählte Schläge einer Unterteilung → Notenwerte mit Haltebögen oder Pausen
// 4. Notenzeilen: Einträge → Schreibweise von blatt.js (Noten, TAB, Rhythmus)
//
// Ein Eintrag (eine Note oder Pause):
//   { d: 1|2|4|8|16, punkt, triole, toene: { Saite: Bund }, text, bogen,          wie in der eigenen TAB
//     oben: Akkord darüber, unten: [Texte], weiter: Fortsetzung eines gehaltenen Tons,
//     rh: { richtung: "d"|"u"|"", stumm, betont } }                               nur Schlagmuster

var BAUSTEIN = (function () {
    "use strict";
    var K = typeof KADENZ !== "undefined" ? KADENZ : require("./kadenz.js");
    var enc = encodeURIComponent;
    var MIDI = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };   // leere Saiten, klingend
    var STAMM = [0, 2, 4, 5, 7, 9, 11];
    function mod(x) { return ((x % 12) + 12) % 12; }

    // ---------- 1. Akkorde ----------
    // Akkordart → Töne in Halbtönen über dem Grundton
    var TOENE = { "": [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m7b5: [0, 3, 6, 10], "°": [0, 3, 6], "°7": [0, 3, 6, 9], "+": [0, 4, 8],
                  sus2: [0, 2, 7], sus4: [0, 5, 7], "7sus4": [0, 5, 7, 10], "6": [0, 4, 7, 9], m6: [0, 3, 7, 9], add9: [0, 2, 4, 7], "9": [0, 2, 4, 7, 10], "5": [0, 7] };
    var GLEICH = { M: "", dur: "", min: "m", "-": "m", "-7": "m7", min7: "m7", M7: "maj7", j7: "maj7", "^7": "maj7", "ø": "m7b5", "ø7": "m7b5", dim: "°", o: "°", dim7: "°7", o7: "°7", aug: "+", sus: "sus4", "2": "add9" };
    var IREAL = { "": "", m: "-", "7": "7", m7: "-7", maj7: "^7", m7b5: "h7", "°": "o", "°7": "o7", "+": "+", sus2: "2", sus4: "sus", "7sus4": "7sus", "6": "6", m6: "-6", add9: "add9", "9": "9", "5": "5" };
    var ZAHL = ["1", "b9", "2", "b3", "3", "4", "b5", "5", "#5", "6", "b7", "7"], BUCHSTABE = [0, 1, 1, 2, 2, 3, 4, 4, 4, 5, 6, 6];   // Halbtöne → Zahl und Buchstabe über dem Grundton
    // Griffe von der tiefen zur hohen Saite, Grundton im tiefsten gespielten Bund der Form; lassen sich verschieben
    var FORM = {
        E: { "": "022100", m: "022000", "7": "020100", m7: "020000", sus4: "022200", "7sus4": "020200", maj7: "0x110x", "5": "022xxx" },
        A: { "": "x02220", m: "x02210", "7": "x02020", m7: "x02010", maj7: "x02120", m7b5: "x0101x", "°": "x0121x", "+": "x0322x", sus2: "x02200", sus4: "x02230", "7sus4": "x02030", "6": "x02222", m6: "x02212", add9: "x02420", "9": "x10111", "5": "x022xx" },
        D: { "": "xx0232", m: "xx0231", "7": "xx0212", m7: "xx0211", maj7: "xx0222", m7b5: "xx0111", "°7": "xx0101", sus2: "xx0230", sus4: "xx0233", "7sus4": "xx0213", "6": "xx0202", "5": "xx023x" }
    };
    // Übliche Finger der Barréformen (nur wenn ein Barré nötig ist, nicht mit leeren Saiten)
    var FORM_FINGER = {
        E: { "": "134211", m: "134111", "7": "131211", m7: "131111", sus4: "134411" },
        A: { "": "x12341", m: "x13421", "7": "x13141", m7: "x13121", maj7: "x13241" }
    };
    // feste Griffe: Marcs Akkordtabellen (kadenz.js), dazu Griffe mit kleinem Barré und Add9 in der I. Lage
    var FEST = {};
    K.SAMMLUNG.erweitert.griffe.concat(K.SAMMLUNG.lage1.griffe).forEach(function (g) { if (g) FEST[K.hoehe(K.tonart(g[0])) + "|" + g[1]] = [g[2], g[3] || ""]; });
    [["H", "m", "x24432", "x13421"], ["Fis", "m", "xx4222", "xx3111"], ["Gis", "m", "xx6444", "xx3111"], ["Cis", "m", "x46654", "x13421"], ["C", "add9", "x32030", ""], ["G", "add9", "320203", ""]]
        .forEach(function (g) { FEST[K.hoehe(K.tonart(g[0])) + "|" + g[1]] = [g[2], g[3]]; });

    var NAME = /^([A-Ha-h])(is|es|s(?!us)|#|b(?!5))?([^\/=]*)(?:\/([A-Ha-h](?:is|es|s|#|b)?))?$/;
    function akkordLesen(name) {   // "Fism7/E" → { wurzel (Buchstabe und Vorzeichen), pc, art, bass }; unbekannt: null
        var m = NAME.exec((name || "").trim()); if (!m) return null;
        var art = m[3] in TOENE ? m[3] : m[3] in GLEICH ? GLEICH[m[3]] : null; if (art === null) return null;
        var w = K.tonart(m[1].toUpperCase() + (m[2] || ""));
        return { wurzel: w, pc: K.hoehe(w), art: art, bass: m[4] ? K.hoehe(K.tonart(m[4].charAt(0).toUpperCase() + m[4].slice(1))) : null };
    }
    function bundText(t) {   // "x32010" oder "x-10-12-12-11-x" → { Saite: Bund }
        var l = /-/.test(t) ? t.split("-") : t.split(""), b = {}; if (l.length !== 6 || !l.every(function (x) { return /^(x|\d{1,2})$/i.test(x); })) return null;
        l.forEach(function (x, i) { if (!/x/i.test(x)) b[6 - i] = +x; }); return Object.keys(b).length ? b : null;
    }
    function tiefste(b) { return Math.max.apply(null, Object.keys(b).map(Number)); }   // tiefste gespielte Saite
    // Kleine Griffe auf den hohen Saiten. mini: Saiten g h e (Marcs Tabelle «Mini-Akkorde»); uke: Saiten d g h e mit den Griffen der Tabelle
    // «Ukulele-Akkorde». Diese vier Saiten sind wie eine Ukulele gestimmt, nur eine Quarte tiefer: Der C-Griff der Ukulele klingt hier als G.
    var KLEIN = { mini: { saiten: [3, 2, 1], fest: {} }, uke: { saiten: [4, 3, 2, 1], fest: {} } };
    K.SAMMLUNG.mini.griffe.forEach(function (g) { if (g) KLEIN.mini.fest[K.hoehe(K.tonart(g[0])) + "|" + g[1]] = g[2]; });
    K.SAMMLUNG.ukulele.griffe.forEach(function (g) { if (g) KLEIN.uke.fest[mod(K.hoehe(K.tonart(g[0])) - 5) + "|" + g[1]] = "xx" + g[2]; });
    function kleinerGriff(a, satz) {   // steht der Akkord nicht in der Tabelle: tiefster Griff mit allen nötigen Tönen, höchstens vier Bünde breit
        var k = KLEIN[satz], fest = k.fest[a.pc + "|" + a.art]; if (fest) return bundText(fest);
        // Terz, Septime und Zusatztöne müssen dabei sein. Ab vier Tönen darf die Quinte fehlen, auf drei Saiten auch der Grundton (den spielt der Bass).
        var toene = TOENE[a.art], viele = toene.length > 3, best = null, noetig = toene.filter(function (h) { return !viele || h !== 7 && (h || toene.length === 4 && k.saiten.length === 4); });
        var suchen = function (i, b) {
            if (i === k.saiten.length) {
                var l = k.saiten.map(function (s) { return b[s]; }), g = l.filter(Boolean), max = Math.max.apply(null, g.concat(0)), min = Math.min.apply(null, g.concat(99));
                var da = k.saiten.map(function (s) { return mod(MIDI[s] + b[s] - a.pc); });
                if (g.length && max - min > 3 || !noetig.every(function (h) { return da.indexOf(h) >= 0; })) return;
                var wert = max + (g.length ? (max - min) / 2 : 0) + g.length / 10 + (da.indexOf(0) < 0 ? 2 : 0) + (toene.indexOf(7) >= 0 && da.indexOf(7) < 0 ? 0.6 : 0); if (!best || wert < best.wert) best = { wert: wert, b: Object.assign({}, b) };
                return;
            }
            for (var f = 0; f <= 8; f++) if (toene.indexOf(mod(MIDI[k.saiten[i]] + f - a.pc)) >= 0) { b[k.saiten[i]] = f; suchen(i + 1, b); }
        };
        suchen(0, {}); return best && best.b;
    }
    // Griff zu einem Eintrag der Akkordliste. o.form: "" (so tief wie möglich) | E | A | D; o.zwei: Powerchord ohne Oktave; o.satz: mini | uke (kleine Griffe)
    function griffFinden(eintrag, o) {
        o = o || {};
        var teile = eintrag.split("="), name = teile[0], a = akkordLesen(name), b = null, finger = {}, g;
        if (teile.length > 1) {
            b = bundText(teile[1]); if (!b) return null;
            var s0 = tiefste(b); if (!a) a = { wurzel: null, pc: mod(MIDI[s0] + b[s0]), art: "", bass: null };
            if (a.art === "5" && b[s0 - 1] - b[s0] === 2) powerFinger(finger, s0, b);
            return { name: name, b: b, finger: finger, a: a, eigen: true };
        }
        if (!a) return null;
        if (o.satz) { b = kleinerGriff(a, o.satz); return b && { name: name.split("/")[0], b: b, finger: finger, a: a }; }   // ohne Basston und ohne Fingersatz (Marcs Tabellen haben dort keinen)
        var fest = !o.form && FEST[a.pc + "|" + a.art];
        if (fest) { b = bundText(fest[0]); fest[1].split("").forEach(function (f, i) { if (f !== "x") finger[6 - i] = f; }); }
        else {
            var kand = [];
            (o.form ? [o.form] : ["E", "A", "D"]).forEach(function (f, rang) {
                var t = FORM[f][a.art]; if (!t) return;
                var x = bundText(t), s = { E: 6, A: 5, D: 4 }[f], d = mod(a.pc - MIDI[s]) - x[s]; if (Math.min.apply(null, Object.keys(x).map(function (k) { return x[k] + d; })) < 0) d += 12;
                Object.keys(x).forEach(function (k) { x[k] += d; });
                kand.push({ b: x, d: d, f: d && (FORM_FINGER[f] || {})[a.art] || "", rang: d ? rang * (f === "D" ? 6 : 0.1) : -1 });   // D-Form nur mit leeren Saiten, sonst wenn nichts anderes passt
            });
            if (!kand.length) return null;
            kand.sort(function (x, y) { return x.d + x.rang - y.d - y.rang; }); b = kand[0].b; kand[0].f.split("").forEach(function (f, i) { if (f !== "x") finger[6 - i] = f; });
            if (a.art === "5") { g = tiefste(b); powerFinger(finger, g, b); if (o.zwei) delete b[g - 2]; }
        }
        if (a.bass !== null) {   // C/G: anderer Basston, tiefere Saiten dämpfen
            var min = Math.min.apply(null, Object.keys(b).map(function (k) { return b[k] || 99; })), best = null;
            [6, 5, 4].forEach(function (s) {
                [mod(a.bass - MIDI[s]), mod(a.bass - MIDI[s]) + 12].forEach(function (f) {
                    if (f && (f > Math.max(4, min + 3) || f < Math.min(min, 5) - 2)) return;
                    var alt = tiefste(b), wert = f / 20 + (s > alt ? (s - alt - 1) / 2 : s === alt ? 1 : 1.5 + alt - s - (b[s] === f ? 1 : 0));   // am liebsten auf der nächsttieferen Saite dazu
                    if (!best || wert < best.wert) best = { s: s, f: f, wert: wert };
                });
            });
            if (best) { for (var s = 6; s > best.s; s--) delete b[s]; if (b[best.s] !== best.f) { b[best.s] = best.f; finger = {}; } }
        }
        return { name: name, b: b, finger: finger, a: a };
    }
    function powerFinger(finger, g, b) {   // Grundton 1, Quinte 3, Oktave 4; mit leerem Grundton 1 und 2
        var leer = b[g] === 0; finger[g] = leer ? "" : "1"; finger[g - 1] = leer ? "1" : "3"; finger[g - 2] = leer ? "2" : "4";
    }
    function bereich(bund) {   // welche Bünde das Bild zeigt
        var g = bund.filter(Boolean), max = Math.max.apply(null, g.concat(0)), min = Math.min.apply(null, g.concat(99)), ab = max <= 4 ? 1 : min;
        return { ab: ab, buende: Math.max(4, max - ab + 1) };
    }
    function tonName(pc, wurzel) {   // Name eines Akkordtons, richtig geschrieben
        if (!wurzel) return ["C", "Cis", "D", "Es", "E", "F", "Fis", "G", "As", "A", "B", "H"][pc];
        var h = mod(pc - K.hoehe(wurzel)), b = (wurzel.b + BUCHSTABE[h]) % 7; return K.name({ b: b, v: mod(pc - STAMM[b] + 6) - 6 });
    }
    // Griff → Bild für blatt.js. art = { griff, noten, tab }, text: finger | ton | akkord | aus
    function griffBild(g, art, text) {
        var s = Object.keys(g.b).map(Number).sort(function (x, y) { return y - x; }), r = bereich(s.map(function (x) { return g.b[x]; }));
        var t = s.map(function (x) {
            var pc = mod(MIDI[x] + g.b[x]), h = mod(pc - g.a.pc), w = text === "finger" ? g.finger[x] || "" : text === "ton" ? tonName(pc, g.a.wurzel) : text === "akkord" ? ZAHL[h] : "";
            return x + "-" + g.b[x] + "-" + (g.b[x] ? "akk" : "o") + (h ? "" : "!") + (w ? "-" + enc(w) : "");
        });
        for (var i = 6; i >= 1; i--) if (!(i in g.b)) t.push(i + "-0-x");
        var zeile = "", z = [];
        if (art.noten || art.tab) {
            var merk = {}, abc = s.map(function (x) { return x; }).sort(function (x, y) { return MIDI[x] + g.b[x] - MIDI[y] - g.b[y]; }).map(function (x) {
                var m = MIDI[x] + g.b[x]; if (!g.a.wurzel) return schreibweise(m, "C", merk);
                var st = (g.a.wurzel.b + BUCHSTABE[mod(m - g.a.pc)]) % 7; return abcTon(m, st, mod(m - STAMM[st] + 6) - 6, 0, merk);
            }).join("");
            zeile = "s=gitarre&breite=130&strecken=1&abc=" + enc("[" + abc + "]16 |]") + (art.tab ? "&saiten=6&tab=" + enc(s.map(function (x) { return x + "-" + g.b[x]; }).join("+")) + (art.noten ? "" : "&nurtab=1") : "");
        }
        if (art.griff) { z.push("griff: i=gitarre&ab=" + r.ab + "&buende=" + r.buende + "&t=" + t.join(",")); if (zeile) z.push("  noten: " + zeile); }
        else z.push("noten: " + zeile);
        if (g.name) z.push("  oben: " + g.name);
        return z.join("\n");
    }
    // "C G | Am" → [["C","G"],["Am"]]; ohne Taktstrich gilt jeder Akkord einen Takt
    function akkordTakte(text) {
        var t = (text || "").trim(); if (!t) return [];
        if (t.indexOf("|") < 0) return woerter(t).map(function (x) { return [x]; });
        return t.replace(/^\||\|$/g, "").split("|").map(woerter);
    }
    // Akkordfolge mit Formzeichen: { } oder |: :| Wiederholung, 1. 2. Klammern, [A] Abschnitt, Segno, Coda, zur Coda, D.S., D.C., al Coda, al Fine, Fine.
    // Jeder Takt ist eine Liste von Akkorden; seine Zeichen stehen in takt.form = { auf, zu, teil, segno, coda, volta, voltaEnde, ende: [Text am Taktende] }
    function formTakte(text) {
        var t = (text || "").replace(/:\|\|?:/g, " } | { ").replace(/\|\|?:/g, "| { ").replace(/:\|\|?/g, " } |")
            .replace(/\bD\.\s?([SC])\.(?:\s*al\s*(Coda|Fine))?/gi, function (x, a, b) { return " D." + a.toUpperCase() + "." + (b ? "al" + b.charAt(0).toUpperCase() + b.slice(1).toLowerCase() : "") + " "; })
            .replace(/\b(?:zur|to)\s*coda\b/gi, " zurCoda ").replace(/\[([^\]|]*)\]/g, function (x, a) { return " [" + a.trim().replace(/\s+/g, "_") + "] "; }).replace(/[{}]/g, " $& ").trim().replace(/^\||\|$/g, "").trim();
        if (!t) return [];
        var VOR = /^(\{|\[.*\]|segno|coda|[1-4](?:[-+][1-4])*\.)$/i, NACH = /^(\}|fine|zurCoda|D\.[SC]\.(?:al(?:Coda|Fine))?)$/i, l;
        if (t.indexOf("|") >= 0) l = t.split("|").map(woerter);
        else {   // ohne Taktstriche: je Akkord ein Takt, Zeichen gehören zum Akkord danach oder davor
            l = []; var offen = [];
            woerter(t).forEach(function (w) { if (VOR.test(w)) offen.push(w); else if (NACH.test(w) && l.length && !offen.length) l[l.length - 1].push(w); else { l.push(offen.concat(w)); offen = []; } });
        }
        var takte = l.map(function (x) {
            var f = { ende: [] }, da = false, akk = x.filter(function (w) {
                if (!VOR.test(w) && !NACH.test(w)) return true;
                da = true; var k = w.toLowerCase();
                if (w === "{") f.auf = true; else if (w === "}") f.zu = true; else if (w.charAt(0) === "[") f.teil = w.slice(1, -1).replace(/_/g, " ");
                else if (k === "segno") f.segno = true; else if (k === "coda") f.coda = true; else if (/^\d/.test(w)) f.volta = w;
                else f.ende.push(k === "fine" ? "Fine" : k === "zurcoda" ? "zur Coda" : w.replace("al", " al "));
                return false;
            });
            if (da) akk.form = f; return akk;
        });
        // Klammer 1 reicht bis zum Wiederholungszeichen, Klammer 2 ist gleich lang wie die davor
        var lang = 0;
        for (var i = 0; i < takte.length; i++) if (takte[i].form && takte[i].form.volta) {
            var n = i, f; while (takte[n + 1] && !(takte[n].form && takte[n].form.zu) && !(takte[n + 1].form && (takte[n + 1].form.volta || takte[n + 1].form.teil || takte[n + 1].form.coda))) n++;
            if (!(takte[n].form && takte[n].form.zu)) n = Math.min(n, i + Math.max(1, lang) - 1);
            lang = n - i + 1;
            for (var j = i; j <= n; j++) { f = takte[j].form = takte[j].form || { ende: [] }; f.klammer = true; if (j === n) f.voltaEnde = true; }
        }
        return takte;
    }
    function woerter(t) { return t.split(/[\s,;–|]+/).filter(Boolean); }
    var DUR_NAME = ["C", "Des", "D", "Es", "E", "F", "Fis", "G", "As", "A", "B", "H"], MOLL_NAME = ["C", "Cis", "D", "Es", "E", "F", "Fis", "G", "Gis", "A", "B", "H"];
    function transponieren(text, n) {   // ganze Liste um n Halbtöne; eigene Griffe rutschen mit, solange es geht
        return text.replace(/[^\s,;–|]+/g, function (w) {
            var teile = w.split("="), a = akkordLesen(teile[0]); if (!a) return w;
            var m = NAME.exec(teile[0]), moll = /^(m|°)/.test(a.art), wurzel = (moll ? MOLL_NAME : DUR_NAME)[mod(a.pc + n)], neu = wurzel + m[3] + (a.bass !== null ? "/" + tonName(mod(a.bass + n), K.tonart(wurzel)) : "");
            if (teile[1]) { var b = bundText(teile[1]), l = b && Object.keys(b).map(function (s) { return b[s] + n; }); if (b && Math.min.apply(null, l) >= 0) neu += "=" + [6, 5, 4, 3, 2, 1].map(function (s) { return s in b ? b[s] + n : "x"; }).join(Math.max.apply(null, l) > 9 ? "-" : ""); }
            return neu;
        });
    }
    function leiterAkkorde(ton, vier) {   // die Akkorde 1 bis 6 einer Dur-Tonart
        var k = K.tonart(ton), arten = vier ? ["maj7", "m7", "m7", "maj7", "7", "m7"] : ["", "m", "m", "", "", "m"];
        return arten.map(function (a, i) { return K.name(K.stufenton(k, i, 0)) + a; }).join(" ");
    }
    function irealLink(takte, takt, titel, stil) {
        var vor = "", form = takte.some(function (l) { return l.form; }), t = takte.map(function (l) {
            var x = l.map(function (n) { var a = akkordLesen(n.split("=")[0]); return a ? K.name(a.wurzel, "en") + IREAL[a.art] + (a.bass !== null ? "/" + ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"][a.bass] : "") : "n"; }).join(" ") || "x";
            var y = x === vor && !form ? "x" : x; if (x !== "x") vor = x; return y;   // mit Sprüngen ist «wie davor» nicht eindeutig
        });
        if (form) t = t.map(function (x, i) {   // Formzeichen in der Schreibweise von iReal Pro
            var f = takte[i].form || { ende: [] }, buchstabe = /^[A-D]$/.test(f.teil || "");
            return (f.auf ? "{" : "") + (buchstabe ? "*" + f.teil : "") + (f.volta ? "N" + f.volta.charAt(0) : "") + (f.segno ? "S" : "") + (f.coda ? "Q" : "") + (f.teil && !buchstabe ? "<" + f.teil + ">" : "") + x +
                f.ende.map(function (z) { return z === "zur Coda" ? "Q" : "<" + z + ">"; }).join("") + (i === takte.length - 1 ? f.zu ? "}" : "Z" : f.zu ? "}" : takte[i + 1].form && takte[i + 1].form.auf ? "" : "|");
        });
        var erster = takte[0] && akkordLesen((takte[0][0] || "").split("=")[0]), art = { "4/4": "44", "3/4": "34", "2/4": "24", "5/4": "54", "6/4": "64", "7/4": "74", "3/8": "38", "5/8": "58", "6/8": "68", "7/8": "78", "9/8": "98", "12/8": "12" }[takt] || "44";
        return "irealbook://" + [titel, "Scheidegger Marc", stil || "Pop", erster ? K.name(erster.wurzel, "en") + (/^m/.test(erster.art) && erster.art !== "maj7" ? "-" : "") : "C", "", form ? "T" + art + (takte[0].form && takte[0].form.auf ? "" : "[") + t.join("") : "T" + art + "{" + t.join(" |") + " }"].map(enc).join("=");
    }

    // ---------- Schreibweise der Töne ----------
    // Tonarten: Anzahl Kreuze (+) oder Be (−)
    var QUINTEN = { C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, "F#": 6, F: -1, Bb: -2, Eb: -3, Ab: -4, Db: -5 }, KREUZE = [3, 0, 4, 1, 5, 2, 6];
    function schreibweise(midi, ton, merk, akk) {   // akk = Tonart, nach der Töne ausserhalb der Vorzeichen geschrieben werden; klingender Ton → ABC (Gitarre: eine Oktave höher geschrieben); merk = Vorzeichen, die im Takt schon gelten
        var n = QUINTEN[ton] || 0, pc = midi % 12, tonart = [0, 0, 0, 0, 0, 0, 0], st = -1, vz = 0, i;
        for (i = 0; i < Math.abs(n); i++) if (n > 0) tonart[KREUZE[i]] = 1; else tonart[KREUZE[6 - i]] = -1;
        if (typeof akk === "number") return abcTon(midi, akk, mod(pc - STAMM[akk] + 6) - 6, tonart[akk], merk);   // Buchstabe vorgegeben (0 = C)
        for (i = 0; i < 7; i++) if ((STAMM[i] + tonart[i] + 12) % 12 === pc) { st = i; vz = tonart[i]; }
        if (st < 0 && akk) {   // Akkord ausserhalb der Tonart: Es-Dur auch in C mit Es, nicht Dis
            var a = QUINTEN[akk] || 0, von = [0, 0, 0, 0, 0, 0, 0]; if (a) n = a;
            for (i = 0; i < Math.abs(a); i++) von[a > 0 ? KREUZE[i] : KREUZE[6 - i]] = a > 0 ? 1 : -1;
            for (i = 0; i < 7; i++) if ((STAMM[i] + von[i] + 12) % 12 === pc) { st = i; vz = von[i]; }
        }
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
    var KEY = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];   // Halbton → Tonart für noten.js
    function tonartVon(akkord) { var a = akkordLesen((akkord || "").split("=")[0]); if (!a) return "C"; return KEY[/^(m|°)/.test(a.art) && a.art !== "maj7" ? mod(a.pc + 3) : a.pc]; }

    function schreibTonart(akkord) {   // Tonart, in der ein Akkord zu Hause ist (C7 → F), nur für die Schreibweise seiner Töne
        var a = akkordLesen((akkord || "").split("=")[0]); return a && /^(7|9|11|13)/.test(a.art) ? KEY[mod(a.pc + 5)] : tonartVon(akkord);
    }

    // ---------- 2. Takte ----------
    var TAKTARTEN = ["4/4", "3/4", "2/4", "6/8", "12/8", "5/4", "6/4", "7/4", "3/8", "5/8", "7/8", "9/8"];
    function taktLaenge(takt) { var m = takt.split("/"); return 16 * m[0] / m[1]; }   // in Sechzehnteln
    function gruppen(takt) {   // Schläge, nach denen Balken enden
        var n = +takt.split("/")[0], l = [];
        if (/4$/.test(takt)) { while (n--) l.push(4); return l; }
        if (n === 5) return [6, 4]; if (n === 7) return [4, 4, 6];
        for (; n > 0; n -= 3) l.push(6); return l;
    }
    function grenzen(takt) { var s = 0; return gruppen(takt).map(function (x) { s += x; return s; }); }
    function laenge(e) { return 16 / e.d * (e.triole ? 2 / 3 : e.punkt ? 1.5 : 1); }
    // Unterteilung: Länge eines Kästchens. In Achteltakten gibt es nur Achtel und Sechzehntel.
    var UNTER = { "4": 4, "8": 2, "8t": 4 / 3, "16": 1 };
    function unterVon(w) { return /8$/.test(w.takt) && w.unter !== "16" ? "8" : w.unter; }
    function platzZahl(w) { return Math.round(taktLaenge(w.takt) / UNTER[unterVon(w)]); }   // Kästchen je Takt
    function zaehlen(w, i, art) {   // Text unter dem Kästchen i: art = zahl | silben
        var u = unterVon(w), n = 0, p = 0, z;
        if (/8$/.test(w.takt)) {
            var je = u === "16" ? 2 : 1, g = gruppen(w.takt), a = Math.floor(i / je);
            if (art === "zahl") return i % je ? "und" : String(a + 1);
            while (a >= g[n] / 2) { a -= g[n] / 2; n++; }
            return i % je ? "" : ["ta", "te", "ti"][a];
        }
        n = Math.round(4 / UNTER[u]); p = i % n; z = String(Math.floor(i / n) + 1);
        if (art === "zahl") return { 1: [z], 2: [z, "und"], 3: [z, "", "und"], 4: [z, "e", "und", "e"] }[n][p];
        return { 1: ["ta"], 2: ["ta", "te"], 3: ["ta", "te", "ti"], 4: ["ta", "ga", "te", "ge"] }[n][p];
    }

    // ---------- 3. Muster → Notenwerte ----------
    var WERT = { 1: [16, false], 2: [8, false], 3: [8, true], 4: [4, false], 6: [4, true], 8: [2, false], 12: [2, true], 16: [1, false], 24: [1, true] };
    function teilen(p, len, takt) {   // Stück ab Sechzehntel p: in lesbare Notenwerte zerlegt, an den Schlägen getrennt
        var g = grenzen(takt), aus = [], viertel = /4$/.test(takt);
        while (len > 0.01) {
            var i = 0; while (g[i] <= p) i++;
            var von = i ? g[i - 1] : 0, bis = g[i], n = 0;
            if (p === von && len >= bis - von) {   // ganze Schläge zusammenfassen
                for (var j = i; j < g.length && g[j] - p <= len; j++) { var x = g[j] - p; if (WERT[x] && (!viertel || x < 12 || p === 0 || p === 4 && x === 12)) n = x; }
            } else if (viertel && p % 8 === 2 && len >= 4) n = 4;   // Synkope: Viertel ab «und»
            else { n = Math.min(len, bis - p); if (n === 5) n = p === von ? 4 : 1; }
            aus.push(n); p += n; len -= n;
        }
        return aus;
    }
    // plaetze: je Takt eine Liste mit dem Eintrag, null (der Schlag davor klingt weiter) oder { pause: true }
    function fuellen(plaetze, w) {
        var u = unterVon(w), l = UNTER[u], takte = [], letzter = null;   // letzter = zuletzt angeschlagener Eintrag, solange er klingt
        plaetze.forEach(function (takt) {
            var aus = [];
            var stueck = function (e, von, bis) {   // Kästchen von … bis (ohne bis); e = null: Pause; e.weiter: Fortsetzung aus dem Takt davor
                var teile = [];
                if (u !== "8t") teile = teilen(von * l, (bis - von) * l, w.takt).map(function (n) { return { d: WERT[n][0], punkt: WERT[n][1], triole: false }; });
                else while (von < bis) {
                    if (von % 3 === 0 && bis - von >= 3) { var voll = Math.floor((bis - von) / 3); teilen(von / 3 * 4, voll * 4, w.takt).forEach(function (n) { teile.push({ d: WERT[n][0], punkt: WERT[n][1], triole: false }); }); von += voll * 3; }
                    else { var n = Math.min(bis - von, 3 - von % 3); teile.push({ d: n === 2 ? 4 : 8, punkt: false, triole: true }); von += n; }
                }
                teile.forEach(function (t, k) {
                    var x = e ? Object.assign({}, e, t) : Object.assign({ toene: {}, text: "" }, t);
                    if (e && (k || e.weiter)) { x.weiter = true; x.oben = ""; x.unten = []; x.text = ""; }
                    if (e && k < teile.length - 1) x.bogen = true;
                    aus.push(x);
                });
            };
            var i = 0, n = takt.length;
            while (i < n) {
                var j = i + 1, e = takt[i];
                while (j < n && (!takt[j] || e && e.pause && takt[j].pause)) j++;
                if (e && e.pause) { stueck(null, i, j); letzter = null; }
                else if (e) {
                    stueck(e, i, j);
                    letzter = e.rh && e.rh.stumm ? null : e;   // ein gedämpfter Schlag klingt nicht über den Taktstrich
                } else if (letzter) {   // klingt über den Taktstrich
                    var vor = takte[takte.length - 1]; vor[vor.length - 1].bogen = true;
                    stueck(Object.assign({}, letzter, { weiter: true }), i, j);
                } else stueck(null, i, j);
                i = j;
            }
            takte.push(aus);
        });
        return takte;
    }

    // ---------- 4. Notenzeilen ----------
    var FLAGEOLETT = { 4: 28, 5: 24, 7: 19, 9: 28, 12: 12, 19: 19, 24: 24 };   // Bund → Halbtöne über der leeren Saite, die das natürliche Flageolett klingt
    function klang(e) { return Object.keys(e.toene).map(function (s) { return MIDI[s] + e.toene[s]; }).sort().join(); }
    // takte: je Takt eine Liste von Einträgen. o: takt (null = ohne Taktart), ton (Tonart), breite, noten, tab, rhythmus, strich (Schrägstriche),
    //   max (Noten je Zeile), wdh (Wiederholungszeichen), zeilen (Anzahl Textzeilen unter den Noten)
    function notenZeilen(takte, o) {
        var reihen = [], reihe = null, g = o.takt ? grenzen(o.takt) : [], max = o.max || Math.round(o.breite / 40);
        takte.forEach(function (t) {   // so viele Takte auf eine Zeile, wie gut lesbar sind
            if (!reihe || reihe.n + t.length > max || reihe.takte.length >= 4 || t.form && (t.form.teil || t.form.coda)) { reihe = { takte: [], n: 0 }; reihen.push(reihe); }
            reihe.takte.push(t); reihe.n += t.length;
        });
        // Bleibt für die letzte Zeile wenig übrig, die Takte gleichmässig verteilen (2 + 2 statt 3 + 1)
        var je = Math.ceil(takte.length / reihen.length), letzteReihe = reihen[reihen.length - 1];
        if (reihen.length > 1 && letzteReihe.takte.length < je && !takte.some(function (t) { return t.form; })) {
            var gleich = []; for (var a = 0; a < takte.length; a += je) { var teil = takte.slice(a, a + je); gleich.push({ takte: teil, n: teil.reduce(function (z, t) { return z + t.length; }, 0) }); }
            if (gleich.every(function (r) { return r.n <= max || r.takte.length === 1; })) reihen = gleich;
        }
        var meiste = Math.max.apply(null, reihen.map(function (r) { return r.n; }));
        var sauber = function (t) { return String(t).replace(/["\\]/g, ""); };
        return reihen.map(function (r, nr) {
            var tab = [], unter = [], zeichen = [], alle = [].concat.apply([], r.takte), folgende = reihen[nr + 1] && reihen[nr + 1].takte[0][0], i = 0, offen = false;
            var bogen = alle.map(function (e, k) {   // "-" = Haltebogen, "(" = Legatobogen zur nächsten Note
                var n = alle[k + 1] || folgende; if (!e.bogen || !n || !e.rh && !klang(e)) return "";
                if (e.rh || klang(e) === klang(n)) return "-";
                return alle[k + 1] && klang(n) ? "(" : "";
            });
            var abc = r.takte.map(function (t) {
                var pos = 0, merk = {}, s = "", rest = 0;
                t.forEach(function (e, k) {
                    if (e.triole && !rest) {   // Triolennoten zusammenfassen, bis die Gruppe voll ist
                        var summe = 0; do { summe += 16 / t[k + rest].d; rest++; } while (t[k + rest] && t[k + rest].triole && !(rest > 1 && [3, 6, 12, 24].indexOf(summe) >= 0));
                        s += "(3:2:" + rest;
                    }
                    if (rest) rest--;
                    var saiten = Object.keys(e.toene).sort().reverse(), d = 16 / e.d * (e.punkt ? 1.5 : 1), b = bogen[i], kopf;
                    if (b === "(" && !offen) { s += "("; offen = true; }
                    if (e.oben) s += '"^' + sauber(e.oben) + '"';
                    if (o.rhythmus) {
                        (e.unten || []).forEach(function (x, z) { s += '"_' + (sauber(x) || " ") + '"'; });
                        if (e.rh && !e.weiter) s += (e.rh.stumm ? "!style=x!" : "") + (e.rh.richtung === "d" ? "!downbow!" : e.rh.richtung === "u" ? "!upbow!" : "") + (e.rh.betont ? '"^>"' : "");
                        kopf = e.rh ? "B" : "z";
                    } else {
                        var noten = saiten.map(function (x) { return [MIDI[x] + (e.flageolett && FLAGEOLETT[e.toene[x]] || e.toene[x]), e.buchstaben ? e.buchstaben[x] : e.buchstabe]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return schreibweise(x[0], o.ton, merk, x[1] !== undefined ? x[1] : e.akk); });
                        if (e.flageolett) s += "!style=harmonic!";   // Raute, klingende Höhe
                        if (e.text && !o.tab) s += '"_' + sauber(e.text) + '"';
                        kopf = noten.length > 1 ? "[" + noten.join("") + "]" : noten[0] || "z";
                    }
                    s += kopf + d + (b === "-" ? "-" : "");
                    if (b !== "(" && offen) { s += ")"; offen = false; }
                    tab.push(e.weiter ? "" : saiten.map(function (x) { return x + "-" + e.toene[x] + (e.flageolett && FLAGEOLETT[e.toene[x]] ? "f" : ""); }).join("+")); unter.push((e.text || "").replace(/,/g, " ")); zeichen.push(e.zeichen || "");
                    var vorher = pos; pos += laenge(e); i++;
                    if (!rest && (e.d <= 4 && !e.triole || !o.takt || g.some(function (x) { return x > vorher + 0.01 && x <= pos + 0.01; }))) s += " ";   // Leerschlag = Balken endet
                });
                return s.trim();
            }).reduce(function (z, s, k) {   // Taktstriche: einfach, mit Wiederholung
                var v = k && r.takte[k - 1].form || {}, f = r.takte[k].form || {};
                return z + (k ? v.zu && f.auf ? " :: " : v.zu ? " :| " : f.auf ? " |: " : " | " : f.auf ? "|: " : "") + s;
            }, "");
            var letzte = nr === reihen.length - 1;
            var formen = r.takte.some(function (t) { return t.form; }), schluss = r.takte[r.takte.length - 1].form || {}, danach = !letzte && reihen[nr + 1].takte[0].form || {};
            abc = (o.wdh && !nr ? "|: " : "") + abc + (schluss.zu ? " :|" : letzte ? o.wdh ? " :|" : " |]" : danach.teil || danach.coda ? " ||" : " |");
            var zeichenJe = formen ? r.takte.map(function (t) {   // für noten.js (form=): Anzahl Noten im Takt, dann die Zeichen
                var f = t.form || { ende: [] }, w = function (x) { return String(x).replace(/[,;]/g, " "); };
                return [t.length].concat(f.teil ? "t:" + w(f.teil) : [], f.segno ? "segno" : [], f.coda ? "coda" : [], f.klammer ? "v:" + (f.volta || "") : [], f.voltaEnde ? "ve" : [], f.ende.length ? "e:" + w(f.ende.join(" · ")) : []).join(";");
            }).join(",") : "";
            var weit = reihen.length > 1 ? letzte && r.n < meiste * 0.7 ? Math.round(o.breite * Math.max(0.3, r.n / meiste)) : o.breite : Math.min(o.breite, 90 + (o.je || (alle.some(function (e) { return e.flageolett; }) ? 70 : 46)) * r.n);
            return "noten: " + (zeichenJe ? "form=" + enc(zeichenJe) + "&" : "") + "s=" + (o.rhythmus ? "rhythmus" + (o.strich ? "&kopf=strich" : "") : "gitarre") + (nr || !o.takt ? "" : "&m=" + o.takt) + (o.rhythmus ? "" : "&tonart=" + enc(o.ton)) + "&breite=" + weit + "&strecken=1&abc=" + enc(abc) +
                (o.rhythmus ? ["&zahl=x", "&text=x", "&finger=x"].slice(0, o.zeilen || 0).join("") : o.tab ? "&saiten=6&tab=" + enc(tab.join(",")) + (unter.join("") ? "&unter=" + enc(unter.join(",")) : "") + (zeichen.join("") ? "&zeichen=" + enc(zeichen.join(",")) : "") + (o.noten ? "" : "&nurtab=1") : unter.join("") ? "&text=x" : "") +
                (alle.some(function (e) { return e.oben; }) ? "&oben=x" : "");
        }).join("\n");
    }

    return { MIDI: MIDI, FLAGEOLETT: FLAGEOLETT, KEY: KEY, DUR_NAME: DUR_NAME, TAKTARTEN: TAKTARTEN, mod: mod, akkordLesen: akkordLesen, griffFinden: griffFinden, griffBild: griffBild, bereich: bereich, akkordTakte: akkordTakte, formTakte: formTakte, woerter: woerter, transponieren: transponieren,
             leiterAkkorde: leiterAkkorde, irealLink: irealLink, schreibweise: schreibweise, tonartVon: tonartVon, schreibTonart: schreibTonart, taktLaenge: taktLaenge, laenge: laenge, unterVon: unterVon, platzZahl: platzZahl, zaehlen: zaehlen, fuellen: fuellen, notenZeilen: notenZeilen, tonName: tonName, TOENE: TOENE, bundText: bundText };
})();

if (typeof module !== "undefined") module.exports = BAUSTEIN;
