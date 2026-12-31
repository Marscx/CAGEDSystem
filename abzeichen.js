/* Das Sammelbuch: Abzeichen berechnen, zeichnen und in einen Link packen. Braucht lernziele.js und abzeichen-icons.js.
   Diese Datei liegt gleich in den Projekten CAGEDSystem (sammelbuch.html) und Bibliothek (Dashboard). Hier ändern, dann kopieren.

   Jeder Bereich hat pro Stufe ein Abzeichen. Es ist geschafft, wenn alle Lernziele des Bereichs auf dieser Stufe «sitzen».
   Dazu kommen besondere Abzeichen, die Marc vergibt.
   Drei Stile, die sich nur im Aussehen unterscheiden: s = Sticker, m = Medaille, l = Schlicht.

   Zählbare Abzeichen (Spieljahre, Konzerte, Bandjahre und selber definierte) wachsen um eins, sooft Marc eines dazugibt.
   Ein Buch ist { stil, st: { kennung: { stand: "sitzt" | "dran" } }, extras: ["a", "g", "g", …], eigene: [{ name, z, zahl }], tag: "2026-12-28" }.
   In extras steht ein zählbares Abzeichen so oft, wie es vergeben wurde. z ist der Buchstabe des Zeichens (ZEICHEN).
   Im Link steht es nach dem «#», geht also an keinen Server: buch=1.<Stil>.<sitzt>.<dran>.<besondere>.<Tag>[.<eigene>], zum Beispiel ag3 = 1 Konzert, 3 Spieljahre
   Jedes Lernziel ist darin mit vier Zeichen abgekürzt (kurz()). So bleibt ein alter Link gültig, wenn neue Lernziele dazukommen. */
var Abzeichen = (function () {
    "use strict";
    var SVG = "http://www.w3.org/2000/svg", Z = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    var STILE = [["s", "Sticker"], ["m", "Medaille"], ["l", "Schlicht"]];
    var NAMEN = { 1: "Akkorde", 2: "Skalen und Lagen", 3: "Improvisation", 4: "Linke Hand", 5: "Rechte Hand", 6: "Rhythmus", 7: "Gehör und Lesen", 8: "Sound und Band", 9: "Gestalten und Üben" };
    // Farbe, heller Grund, dunkle Linie, Ecken. Platzhalter wie die Zeichen
    var FORM = { 1: ["#D85A30", "#FAECE7", "#712B13", 6], 2: ["#378ADD", "#E6F1FB", "#0C447C", 4], 3: ["#EF9F27", "#FAEEDA", "#633806", 3], 4: ["#1D9E75", "#E1F5EE", "#085041", 5], 5: ["#7F77DD", "#EEEDFE", "#3C3489", 8], 6: ["#E24B4A", "#FCEBEB", "#791F1F", 7], 7: ["#D4537E", "#FBEAF0", "#72243E", 9], 8: ["#639922", "#EAF3DE", "#27500A", 12], 9: ["#8A6A52", "#F4ECE6", "#4A3426", 10] };
    var EXTRA_FORM = ["#2456c7", "#E6F1FB", "#0C2B6B", 5], GOLD = "#E3B023", GRAU = "#a9b3c6";
    // Der Buchstabe steht im Link und darf sich nie ändern. Neue hinten anfügen.
    var EXTRAS = [["b", "jam", "Erste Jamsession"], ["c", "song", "Erster eigener Song"], ["e", "aufnahme", "Erste Aufnahme"], ["f", "auswendig", "Ein Stück auswendig"], ["h", "helfen", "Anderen etwas gezeigt"]];
    var ZAEHLER = [["g", "jahr", "Spieljahre"], ["a", "auftritt", "Konzerte"], ["d", "band", "Bandjahre"]], MAX = 99, MAX_EIGENE = 6;
    // Zeichen für eigene Abzeichen. Auch diese Buchstaben stehen in Links: nur hinten anfügen.
    var ZEICHEN = [["a", "stern", "Stern"], ["b", "pokal", "Pokal"], ["c", "flamme", "Flamme"], ["d", "gitarre", "Gitarre"], ["e", "jam", "Noten"], ["f", "auftritt", "Mikrofon"], ["g", "song", "Notenblatt"], ["h", "band", "Leute"], ["i", "auswendig", "Herz"], ["j", "jahr", "Kalender"], ["k", "helfen", "Sprechblase"], ["l", "aufnahme", "Aufnahme"]];

    // ---------- Rechnen ----------
    // → [{ nr, name, stufen: [{ stufe, ziele, sitzt, fertig }], hoechste, naechste }], nur Stufen, auf denen es Ziele gibt
    function rechnen(st) {
        return LERNZIELE.BEREICHE.map(function (b) {
            var stufen = LERNZIELE.STUFEN.map(function (y) { var n = y.nr;
                var l = LERNZIELE.LISTE.filter(function (z) { return z.bereich === b.nr && z.stufe === n; }), s = l.filter(function (z) { return st[z.id] && st[z.id].stand === "sitzt"; }).length;
                return { stufe: n, ziele: l, sitzt: s, fertig: !!l.length && s === l.length };
            }).filter(function (x) { return x.ziele.length; });
            var fertig = stufen.filter(function (x) { return x.fertig; });
            return { nr: b.nr, name: NAMEN[b.nr], stufen: stufen, geschafft: fertig.length, hoechste: fertig.length ? fertig[fertig.length - 1].stufe : 0, naechste: stufen.filter(function (x) { return !x.fertig; })[0] || null };
        });
    }
    function summe(l) { return l.reduce(function (a, b) { return a + b.geschafft; }, 0); }

    function anzahl(extras, k) { return extras.filter(function (x) { return x === k; }).length; }
    // Die zählbaren Abzeichen → [{ k: Buchstabe oder "" bei eigenen, was, name, zahl }]
    function sammlungen(buch) {
        return ZAEHLER.map(function (z) { return { k: z[0], was: z[1], name: z[2], zahl: Math.min(MAX, anzahl(buch.extras, z[0])) }; }).concat((buch.eigene || []).map(function (e) { var z = ZEICHEN.filter(function (x) { return x[0] === e.z; })[0] || ZEICHEN[0]; return { k: "", was: z[1], name: e.name, zahl: e.zahl }; }));
    }
    function einmalige(buch) { return EXTRAS.filter(function (e) { return buch.extras.indexOf(e[0]) >= 0; }).length; }
    function gesamt(buch) { return summe(rechnen(buch.st)) + einmalige(buch) + sammlungen(buch).reduce(function (a, x) { return a + x.zahl; }, 0); }
    // Welche kleinen Abzeichen unter dem grossen stehen: 1 2 3 …, ab zehn zusammengefasst: 23 → 10 20 21 22 23
    function reihe(zahl) { var l = [], i; for (i = 10; i <= zahl; i += 10) l.push(i); for (i = zahl - zahl % 10 + 1; i <= zahl; i++) l.push(i); return l; }

    // ---------- Link ----------
    function text64(t) { return btoa(unescape(encodeURIComponent(t))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
    function von64(t) { return decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/")))); }
    function kurz(id) { var h = 2166136261; for (var i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); } h = (h ^ h >>> 15) >>> 0; return Z[h & 63] + Z[h >>> 6 & 63] + Z[h >>> 12 & 63] + Z[h >>> 18 & 63]; }
    function packen(buch) {
        function alle(stand) { return LERNZIELE.LISTE.filter(function (z) { return buch.st[z.id] && buch.st[z.id].stand === stand; }).map(function (z) { return kurz(z.id); }).join(""); }
        return "buch=" + ["1", buch.stil, alle("sitzt"), alle("dran"), EXTRAS.concat(ZAEHLER).map(function (e) { var n = Math.min(MAX, anzahl(buch.extras, e[0])); return n ? e[0] + (n > 1 ? n : "") : ""; }).join(""), buch.tag.replace(/-/g, "")].concat((buch.eigene || []).length ? text64(JSON.stringify(buch.eigene.map(function (e) { return [e.z, e.zahl, e.name]; }))) : []).join(".");
    }
    // Text nach dem «#» → Buch, null = kein gültiger Link
    function auspacken(text) {
        var m = /^#?buch=1\.([sml])\.((?:[\w-]{4})*)\.((?:[\w-]{4})*)\.((?:[a-z]\d{0,2})*)\.(\d{4})(\d\d)(\d\d)(?:\.([\w-]+))?$/.exec(text || ""); if (!m) return null;
        var nach = {}, st = {}; Object.keys(LERNZIELE.ALT).forEach(function (a) { nach[kurz(a)] = LERNZIELE.ALT[a]; }); LERNZIELE.LISTE.forEach(function (z) { nach[kurz(z.id)] = z.id; });
        [[m[3], "dran"], [m[2], "sitzt"]].forEach(function (x) { (x[0].match(/.{4}/g) || []).forEach(function (k) { if (Object.prototype.hasOwnProperty.call(nach, k)) st[nach[k]] = { stand: x[1] }; }); });
        var extras = [], eigene = []; (m[4].match(/[a-z]\d*/g) || []).forEach(function (x) { for (var i = 0; i < (+x.slice(1) || 1); i++) extras.push(x[0]); });
        // Was aus dem Link kommt, wird geprüft: Text, ganze Zahl, höchstens MAX_EIGENE
        try { if (m[8]) eigene = JSON.parse(von64(m[8])).filter(function (e) { return typeof e[2] === "string" && e[2] && e[1] >= 0 && e[1] <= MAX && e[1] % 1 === 0; }).slice(0, MAX_EIGENE).map(function (e) { return { z: String(e[0]), zahl: e[1], name: e[2].slice(0, 30) }; }); } catch (e) { eigene = []; }
        return { stil: m[1], st: st, extras: extras, eigene: eigene, tag: m[5] + "-" + m[6] + "-" + m[7] };
    }

    // ---------- Zeichnen ----------
    function el(art, a, k) { var e = document.createElementNS(SVG, art); Object.keys(a).forEach(function (n) { e.setAttribute(n, a[n]); }); (k || []).forEach(function (x) { e.appendChild(x); }); return e; }
    // Vieleck mit n Ecken; innen < 1 macht einen Stern oder ein Zahnrad daraus
    function eck(n, r, innen, dreh) {
        var p = [], k = innen ? 2 * n : n; for (var i = 0; i < k; i++) { var w = -Math.PI / 2 + (dreh || 0) + 2 * Math.PI * i / k, x = innen && i % 2 ? r * innen : r; p.push((60 + x * Math.cos(w)).toFixed(1) + "," + (60 + x * Math.sin(w)).toFixed(1)); }
        return p.join(" ");
    }
    function vieleck(punkte, fuell, rand, breite) { return el("polygon", { points: punkte, fill: fuell || "none", stroke: rand || "none", "stroke-width": breite || 0, "stroke-linejoin": "round" }); }
    function kreis(r, fuell, rand, breite, strich) { var a = { cx: 60, cy: 60, r: r, fill: fuell || "none", stroke: rand || "none", "stroke-width": breite || 0 }; if (strich) a["stroke-dasharray"] = strich; return el("circle", a); }
    // Ein Bogen: von und bis als Teil des ganzen Kreises
    function bogen(r, von, bis, farbe, breite) { var u = 2 * Math.PI * r, l = Math.max(0, bis - von) * u; return el("circle", { cx: 60, cy: 60, r: r, fill: "none", stroke: farbe, "stroke-width": breite, "stroke-dasharray": l.toFixed(2) + " " + (u - l).toFixed(2), transform: "rotate(" + (-90 + von * 360).toFixed(1) + " 60 60)" }); }
    function ring(stufen, r, breite, farbe, leer, luecke) { var t = 1 / stufen.length; return stufen.map(function (x, i) { return bogen(r, i * t + luecke / 2, (i + 1) * t - luecke / 2, x.fertig ? farbe : leer, breite); }); }
    function zeichen(was, farbe, mass) {
        if (typeof was === "number") { var t = el("text", { x: 60, y: 60, dy: ".35em", "text-anchor": "middle", "font-size": 24 * mass, "font-weight": 700, "font-family": "inherit", fill: farbe }); t.textContent = was; return t; }
        var g = 24 * mass; return el("path", { d: ABZEICHEN_ICONS[was] || "", fill: "none", stroke: farbe, "stroke-width": 1.7, "stroke-linecap": "round", "stroke-linejoin": "round", transform: "translate(" + (60 - g / 2) + " " + (60 - g / 2) + ") scale(" + mass + ")" });
    }
    /* Ein Abzeichen als SVG-Element.
       o = { was: Nummer des Bereichs oder Name eines besonderen, stil, stufe: 1 bis 6 oder 0 = noch offen, teil: 0 bis 1 bei offenen, stufen: für den Ring der Medaille, nr: Zahl statt Zeichen } */
    function zeichnen(o) {
        var bild = o.nr || String(o.was),   // eine Zahl wird als Ziffer gezeichnet, ein Text ist der Name des Zeichens
            f = FORM[o.was] || EXTRA_FORM, n = f[3], da = o.stufe > 0, k = [], s = o.stufe, voll = Math.max(n, 5), stufen = o.stufen || [{ fertig: da }], lue = stufen.length > 1 ? .03 : 0, i;
        if (!da) { k.push(kreis(50, "none", GRAU, 2, "6 6")); if (o.teil) k.push(bogen(50, 0, o.teil, f[0], 6)); k.push(zeichen(bild, "#7b879e", 1.9)); }
        else if (o.stil === "m") {   // dunkle Scheibe, der Ring zeigt die Stufen
            k.push(kreis(58, "#171a21")); k = k.concat(ring(stufen, 50, 8, f[0], "#454b59", lue)); k.push(vieleck(eck(voll, 38), f[0], s >= 4 ? GOLD : f[0], s >= 4 ? 4 : 2));
            if (s >= 2) k.push(vieleck(eck(voll, 32), "none", "#ffffff", 1.5)); if (s >= 3) k.push(vieleck(eck(voll, 32, 0, Math.PI / voll), "none", "#ffffff", 1.5)); if (s >= 5) k.push(kreis(43, "none", GOLD, 2)); k.push(kreis(22, f[0], s >= 6 ? GOLD : "none", s >= 6 ? 3 : 0), zeichen(bild, "#ffffff", 1.5));
        } else if (o.stil === "l") {   // nur Linien; mit jeder Stufe kommt eine Form dazu
            k = k.concat(ring(stufen, 55, 2.5, f[0], "#cfd6e3", lue)); for (i = 0; i < s; i++) k.push(vieleck(eck(voll, 45, 0, i * 2 * Math.PI / voll / 6), "none", f[0], 1)); k.push(kreis(28, "#ffffff"), zeichen(bild, "#0b1220", 1.7));
        } else {   // Sticker mit weissem Rand; ab Stufe 2 kommt immer etwas dazu
            var rand = s >= 4 ? GOLD : "#ffffff", inn = n > 6 ? .86 : .8; k.push(vieleck(eck(n, 53, inn), "#c9d1df", "#c9d1df", 12), vieleck(eck(n, 53, inn), rand, rand, 9), vieleck(eck(n, 50, inn), f[0], f[0], 4)); if (s >= 2) k.push(kreis(36, "none", f[1], 1.5)); k.push(kreis(32, f[1], s >= 6 ? GOLD : "none", s >= 6 ? 3 : 0)); if (s >= 3) k.push(kreis(28, "none", f[0], 2, "2 4"));
            k.push(zeichen(bild, f[2], FORM[o.was] ? 1.55 : 1.75)); if (FORM[o.was]) for (i = 0; i < s; i++) k.push(el("circle", { cx: 60 + (i - (s - 1) / 2) * 8.5, cy: 85.5, r: 2.7, fill: f[2] }));
        }
        return el("svg", { viewBox: "-3 -3 126 126", class: "abzeichen" + (da ? "" : " offen"), "aria-hidden": "true" }, k);
    }
    // Das grosse Abzeichen eines Bereichs: die höchste geschaffte Stufe, sonst der Weg zur ersten
    function gross(b, stil) { return zeichnen({ was: b.nr, stil: stil, stufe: b.hoechste, stufen: b.stufen, teil: b.naechste ? b.naechste.sitzt / b.naechste.ziele.length : 0 }); }
    function klein(b, x, stil) { return zeichnen({ was: b.nr, stil: stil, stufe: x.fertig ? x.stufe : 0, stufen: b.stufen.map(function (y) { return { fertig: y.stufe <= x.stufe }; }), teil: x.sitzt / x.ziele.length }); }
    // Zählbare Abzeichen: das Aussehen wächst bei 1, 2, 3, 5 und 10 Stück mit
    function wuchs(n) { return n >= 10 ? 5 : n >= 5 ? 4 : Math.min(n, 3); }
    function grossZahl(x, stil) { return zeichnen({ was: x.was, stil: stil, stufe: wuchs(x.zahl) }); }
    function kleinZahl(x, nr, stil) { return zeichnen({ was: x.was, stil: stil, stufe: wuchs(nr), nr: nr }); }
    function wort(b) { var n = b.naechste, r = n && n.ziele.length - n.sitzt; return n ? "Noch " + r + (r === 1 ? " Ziel" : " Ziele") + " bis Stufe\u00a0" + n.stufe : "Alle Stufen geschafft"; }
    return { STILE: STILE, EXTRAS: EXTRAS, ZEICHEN: ZEICHEN, MAX: MAX, MAX_EIGENE: MAX_EIGENE, sammlungen: sammlungen, gesamt: gesamt, reihe: reihe, grossZahl: grossZahl, kleinZahl: kleinZahl, rechnen: rechnen, summe: summe, kurz: kurz, packen: packen, auspacken: auspacken, zeichnen: zeichnen, gross: gross, klein: klein, wort: wort };
})();
if (typeof module !== "undefined") module.exports = Abzeichen;
