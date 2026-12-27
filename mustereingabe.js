// =============================================================================
// Eingaben für Schlagmuster, Zupfmuster und Griffbilder (Module im Baukasten)
// =============================================================================
// Jede Funktion zeichnet ihre Eingabe in «platz» und meldet Änderungen mit aendern(text). Schreibweise der Texte: siehe module.js.
//   MUSTER.schlag   je Unterteilung ein Kästchen; oben wählt man, was Antippen bewirkt (Schlag, Ab/Auf, gedämpft, betont)
//   MUSTER.zupf     Raster Saite × Unterteilung, dazu die Zeile «Bass» (tiefster Ton des Akkords)
//   MUSTER.griff    Griffbrett: Farbe und Text wählen, dann Bund antippen; Barré-Balken: erste und letzte Saite antippen; mehrere Bilder nebeneinander

var MUSTER = (function () {
    "use strict";
    var SAITEN = ["e", "h", "g", "d", "A", "E"];
    function teil(art, klasse, text) { var e = document.createElement(art); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; }
    function knopf(text, tun, name) { var b = teil("button", "", text); b.type = "button"; if (name) { b.title = name; b.setAttribute("aria-label", name); } b.addEventListener("click", tun); return b; }
    function reihe(platz, knoepfe) { var r = teil("div", "knoepfe-wahl"); r.append.apply(r, knoepfe); platz.appendChild(r); return r; }
    function druck(b, an) { b.setAttribute("aria-pressed", an ? "true" : "false"); }
    // Kästchen nach Takten und Schlägen gruppieren: [{ takt, schlag, von, bis }]
    function schlaege(w) {
        var n = BAUSTEIN.platzZahl(w), l = [];
        for (var t = 0; t < w.takte; t++) for (var i = 0; i < n; i++) { if (!i || /^\d+$/.test(BAUSTEIN.zaehlen(w, i, "zahl"))) l.push({ takt: t, neu: !i, von: t * n + i }); }
        l.forEach(function (x, k) { x.bis = l[k + 1] ? l[k + 1].von : n * w.takte; }); return l;
    }

    // ---------- Schlagmuster ----------
    var ART = [["an", "Schlag"], ["-", "⌒ Halten"], ["0", "Pause"], ["richtung", "Ab / Auf"], ["stumm", "× gedämpft"], ["betont", "> betont"]], modus = "an";
    function schlag(platz, o) {
        var w = o.w, box = teil("div", "schlag-eingabe"), wahl, raster; platz.appendChild(box);
        wahl = reihe(box, ART.map(function (a) { return knopf(a[1], function () { modus = a[0]; zeichnen(); }); })); wahl.setAttribute("role", "group"); wahl.setAttribute("aria-label", "Was Antippen bewirkt");
        raster = teil("div", "schlag-raster"); box.appendChild(raster);
        reihe(box, [knopf("Alle füllen", function () { setzen(voll()); }), knopf("Leeren", function () { setzen(w.p.replace(/./g, "0")); }), knopf("Alle Pausen halten", function () { setzen(w.p.replace(/0/g, "-")); }), knopf("Alles Gehaltene als Pause", function () { setzen(w.p.replace(/-/g, "0")); }), knopf("Nur Abschläge", function () { setzen(w.p.replace(/[uo]/g, "d").replace(/[UO]/g, "D").replace(/[yz]/g, "x").replace(/[YZ]/g, "X")); }), knopf("Ab und auf im Wechsel", function () { setzen(w.p.split("").map(function (z, i) { return /[-0]/.test(z) ? z : richtung(z, i % BAUSTEIN.platzZahl(w) % 2 ? 1 : 0); }).join("")); })]
            .concat(w.takte > 1 ? [knopf("Takt 1 in alle Takte", function () { var n = BAUSTEIN.platzZahl(w); setzen(w.p.slice(0, n).repeat(w.takte)); })] : []));
        function voll() { var m = BAU.lesen("thema=schlagbau&takt=" + w.takt + "&unter=" + w.unter + "&takte=" + w.takte); return m.w.p; }
        function setzen(p) { w.p = p; o.aendern(p); zeichnen(); }
        function richtung(z, r) { var i = "duoxyz".indexOf(z.toLowerCase()), n = "duoxyz".charAt((i > 2 ? 3 : 0) + r); return z === z.toLowerCase() ? n : n.toUpperCase(); }
        function tippen(k) {
            var z = w.p.charAt(k), i = "duoxyz".indexOf(z.toLowerCase());
            if (modus === "-" || modus === "0") z = z === modus ? voll().charAt(k) : modus;   // nochmals antippen: wieder ein Schlag
            else if (i < 0) z = voll().charAt(k);   // jede andere Art schaltet einen leeren Platz zuerst ein
            else if (modus === "an") z = "-";
            else if (modus === "richtung") z = richtung(z, (i % 3 + 1) % 3);
            else if (modus === "stumm") { i = "duoxyz".charAt((i + 3) % 6); z = z === z.toLowerCase() ? i : i.toUpperCase(); }
            else z = z === z.toLowerCase() ? z.toUpperCase() : z.toLowerCase();
            setzen(w.p.slice(0, k) + z + w.p.slice(k + 1));
        }
        function zeichnen() {
            [].forEach.call(wahl.children, function (b, i) { druck(b, ART[i][0] === modus); });
            raster.replaceChildren(); var n = BAUSTEIN.platzZahl(w);
            schlaege(w).forEach(function (s) {
                if (s.neu && w.takte > 1) raster.appendChild(teil("p", "schlag-takt", "Takt " + (s.takt + 1)));
                var g = teil("div", "schlag-gruppe");
                for (var k = s.von; k < s.bis; k++) (function (k) {
                    var z = w.p.charAt(k), i = "duoxyz".indexOf(z.toLowerCase()), da = i >= 0, zahl = BAUSTEIN.zaehlen(w, k % n, "zahl");
                    var b = knopf("", function () { tippen(k); }, "Schlag " + (zahl || "·") + ": " + (da ? ["Abschlag", "Aufschlag", "ohne Zeichen"][i % 3] + (i > 2 ? ", gedämpft" : "") + (z === z.toLowerCase() ? "" : ", betont") : z === "0" ? "Pause" : "klingt weiter"));
                    druck(b, da); b.append(teil("small", "", zahl || "·"), teil("b", "", da ? ["↓", "↑", "•"][i % 3] : z === "0" ? "𝄽" : "⌒"), teil("small", "", da ? (i > 2 ? "×" : "") + (z === z.toLowerCase() ? "" : ">") : ""));
                    g.appendChild(b);
                })(k);
                raster.appendChild(g);
            });
        }
        zeichnen();
    }

    // ---------- Zupfmuster ----------
    function zupf(platz, o) {
        var w = o.w, zeilen = ["1", "2", "3", "4", "5", "6", "b", "0"], raster = teil("div", "zupf-raster"); platz.appendChild(raster);
        reihe(platz, [knopf("Leeren", function () { setzen(w.p.split(".").map(function () { return ""; })); })].concat(w.takte > 1 ? [knopf("Takt 1 in alle Takte", function () { var n = BAUSTEIN.platzZahl(w), l = w.p.split(".").slice(0, n), a = []; for (var i = 0; i < w.takte; i++) a = a.concat(l); setzen(a); })] : []));
        platz.appendChild(teil("p", "hinweis", "«Bass» zupft den tiefsten Ton des Akkords. Ist eine Spalte leer, klingt der Ton davor weiter; «Pause» macht dort eine Pause. Saiten, die der Akkord dämpft, bleiben still."));
        function setzen(l) { w.p = l.join("."); o.aendern(w.p); zeichnen(); }
        function zeichnen() {
            var x = raster.scrollLeft, l = w.p.split("."), n = BAUSTEIN.platzZahl(w); raster.replaceChildren();
            var namen = teil("div", "zupf-namen"); namen.append(teil("small", "", "")); SAITEN.concat("Bass", "Pause").forEach(function (s) { namen.append(teil("span", "", s)); }); raster.appendChild(namen);
            schlaege(w).forEach(function (s) {
                var g = teil("div", "zupf-gruppe" + (s.neu && s.takt ? " strich" : ""));
                for (var k = s.von; k < s.bis; k++) (function (k) {
                    var sp = teil("div", "zupf-spalte"), zahl = BAUSTEIN.zaehlen(w, k % n, "zahl"); sp.append(teil("small", "", zahl || "·"));
                    zeilen.forEach(function (z, i) {
                        var an = l[k].indexOf(z) >= 0, b = knopf("", function () { l[k] = z === "0" ? (an ? "" : "0") : an ? l[k].replace(z, "") : zeilen.filter(function (y) { return y === z || y !== "0" && l[k].indexOf(y) >= 0; }).join(""); setzen(l); }, (i < 6 ? SAITEN[i] + "-Saite" : i === 6 ? "Bass" : "Pause") + ", Schlag " + (zahl || "·") + (s.takt ? ", Takt " + (s.takt + 1) : ""));
                        druck(b, an); sp.appendChild(b);
                    });
                    g.appendChild(sp);
                })(k);
                raster.appendChild(g);
            });
            raster.scrollLeft = x;
        }
        zeichnen();
    }

    // ---------- Griffbild ----------
    var FARBEN = [["akk!", "Grundton"], ["akk", "Akkordton"], ["penta", "hell"], ["gleit", "grün"], ["leit", "rot"], ["weiss", "weiss"]], farbe = "akk", schrift = "";
    function istPunkt(s, b) { return function (p) { return !p.bis && p.s === s && p.b === b; }; }
    function imBalken(s, b) { return function (p) { return p.bis && p.b === b && p.bis <= s && s <= p.s; }; }
    function griff(platz, o) {
        var l = BAU.griffeLesen(o.w.t), nr = 0, balken = false, anfang = null, box = teil("div", "griff-eingabe"); platz.appendChild(box);
        function fertig() { o.w.t = BAU.griffeText(l); o.aendern(o.w.t); zeichnen(); }
        function tippen(s, b) {
            var g = l[nr], i = g.punkte.findIndex(istPunkt(s, b)), da = g.punkte[i];
            if (balken && b) {   // erste Saite merken, zweite im gleichen Bund macht den Balken; Antippen eines Balkens entfernt ihn
                var alt = g.punkte.findIndex(imBalken(s, b));
                if (!anfang && alt >= 0) { g.punkte.splice(alt, 1); fertig(); return; }
                if (!anfang || anfang.b !== b || anfang.s === s) { anfang = anfang && anfang.b === b ? null : { s: s, b: b }; zeichnen(); return; }
                var von = Math.max(s, anfang.s), bis = Math.min(s, anfang.s); anfang = null;
                g.punkte = g.punkte.filter(function (p) { return !(p.bis && p.b === b && p.bis <= von && bis <= p.s); });   // überlappende ersetzen
                g.punkte.push({ s: von, bis: bis, b: b, farbe: farbe.replace("!", ""), text: schrift }); fertig(); return;
            }
            if (b === 0) {   // Spalte vor dem Sattel: leer → offen → gedämpft → leer
                if (da) g.punkte.splice(i, 1);
                if (!da) g.punkte.push({ s: s, b: 0, farbe: farbe === "akk!" ? "o!" : /^(akk|weiss)$/.test(farbe) ? "o" : farbe, text: schrift }); else if (da.farbe !== "x") g.punkte.push({ s: s, b: 0, farbe: "x", text: "" });
            } else if (da && da.farbe === farbe && da.text === schrift) g.punkte.splice(i, 1);
            else if (da) { da.farbe = farbe; da.text = schrift; } else g.punkte.push({ s: s, b: b, farbe: farbe, text: schrift });
            fertig();
        }
        function schieben(n) {   // Form auf dem Hals verschieben; leere Saiten können nicht mit
            var g = l[nr], z = g.punkte.filter(function (p) { return p.farbe !== "x" || p.b; }), neu = z.map(function (p) { return p.b + n; }); if (!z.length) { g.ab = Math.max(1, g.ab + n); fertig(); return; }
            if (z.some(function (p) { return p.bis && p.b + n < 1; })) return;
            if (Math.min.apply(null, neu) < 0 || Math.max.apply(null, neu) > 22) return;
            z.forEach(function (p) { if (!p.b && n > 0 && /^o/.test(p.farbe)) p.farbe = p.farbe === "o!" ? "akk!" : "akk"; p.b += n; if (!p.b && /^akk/.test(p.farbe)) p.farbe = p.farbe === "akk!" ? "o!" : "o"; });
            var r = BAUSTEIN.bereich(neu); if (g.buende < 12) { g.ab = r.ab; g.buende = Math.max(g.buende, r.buende); } fertig();
        }
        function zeichnen() {
            var g = l[nr], rollen = box.querySelector(".griff-brett"), links = rollen ? rollen.scrollLeft : 0; box.replaceChildren();
            var r = reihe(box, l.map(function (x, i) { var b = knopf(x.name || "Bild " + (i + 1), function () { nr = i; zeichnen(); }); druck(b, i === nr); return b; })
                .concat(knopf("+ Bild", function () { l.push({ name: "", ab: 1, buende: 4, punkte: [] }); nr = l.length - 1; fertig(); }), knopf("Verdoppeln", function () { l.splice(nr + 1, 0, JSON.parse(JSON.stringify(g))); nr++; fertig(); })));
            if (l.length > 1) r.appendChild(knopf("Bild entfernen", function () { l.splice(nr, 1); nr = Math.max(0, nr - 1); fertig(); }));
            var name = teil("input"); name.type = "text"; name.placeholder = "Name über dem Bild"; name.setAttribute("aria-label", "Name über dem Bild"); name.value = g.name;
            name.addEventListener("input", function () { g.name = name.value; o.w.t = BAU.griffeText(l); o.aendern(o.w.t); });
            box.append(name);
            var bb = knopf("Barré-Balken", function () { balken = !balken; anfang = null; zeichnen(); }); druck(bb, balken);
            var f = reihe(box, FARBEN.map(function (x) { var b = knopf("", function () { farbe = x[0]; zeichnen(); }); b.append(teil("i", "punkt " + x[0].replace("!", " ring")), x[1]); druck(b, farbe === x[0]); return b; }).concat(bb)); f.setAttribute("role", "group"); f.setAttribute("aria-label", "Farbe");
            if (balken) box.appendChild(teil("p", "hinweis", anfang ? "Jetzt die letzte Saite im gleichen Bund antippen." : "Erste und letzte Saite im gleichen Bund antippen. Ein Tipp auf einen Balken entfernt ihn."));
            var brett = teil("div", "griff-brett" + (g.ab === 1 ? " sattel" : "")); brett.style.gridTemplateColumns = "18px 38px repeat(" + g.buende + ", minmax(38px, 1fr))";
            SAITEN.forEach(function (sname, i) {
                brett.appendChild(teil("span", "", sname));
                for (var b = 0; b <= g.buende; b++) (function (bund) {
                    var p = g.punkte.filter(istPunkt(i + 1, bund))[0], q = g.punkte.filter(imBalken(i + 1, bund))[0], k = knopf("", function () { tippen(i + 1, bund); }, sname + "-Saite, " + (bund ? "Bund " + bund : "leere Saite") + (p ? p.farbe === "x" ? ", gedämpft" : ", gesetzt" : "") + (q ? ", Barré" : ""));
                    if (q) {
                        var ts = q.s; while (ts > q.bis && g.punkte.some(istPunkt(ts, bund))) ts--;   // Text wie auf dem Blatt
                        k.appendChild(teil("u", "punkt balken " + q.farbe + (q.bis === i + 1 ? " oben" : "") + (q.s === i + 1 ? " unten" : ""), ts === i + 1 ? q.text : ""));
                    }
                    if (anfang && anfang.s === i + 1 && anfang.b === bund) k.classList.add("anfang");
                    if (!bund) k.className = "leer"; if (p) k.appendChild(p.farbe === "x" ? teil("b", "", "×") : teil("i", "punkt " + p.farbe.replace("!", " ring"), p.text));
                    brett.appendChild(k);
                })(b ? g.ab + b - 1 : 0);
            });
            brett.append(teil("span"), teil("span")); for (var b = 0; b < g.buende; b++) brett.appendChild(teil("span", "", String(g.ab + b)));
            box.appendChild(brett); brett.scrollLeft = links;
            reihe(box, [knopf("Ansicht ◀", function () { g.ab = Math.max(1, g.ab - 1); fertig(); }, "Bereich einen Bund tiefer"), knopf("Ansicht ▶", function () { g.ab = Math.min(20, g.ab + 1); fertig(); }, "Bereich einen Bund höher"), knopf("Griff ◀", function () { schieben(-1); }, "Alle Punkte einen Bund tiefer"), knopf("Griff ▶", function () { schieben(1); }, "Alle Punkte einen Bund höher"),
                knopf("Leeren", function () { g.punkte = []; fertig(); })]);
            var wahl = teil("select"); wahl.setAttribute("aria-label", "Anzahl Bünde"); [4, 5, 6, 7, 8, 10, 12, 15, 22].forEach(function (x) { wahl.add(new Option(x < 15 ? x + " Bünde" : "Ganzes Griffbrett (" + x + ")", x, false, g.buende === x)); });
            wahl.addEventListener("change", function () { g.buende = +wahl.value; if (g.buende >= 12) g.ab = 1; fertig(); });
            box.append(wahl);
            var t = reihe(box, ["", "1", "2", "3", "4", "5", "b3", "b7"].map(function (x) { var b = knopf(x || "ohne Text", function () { schrift = x; zeichnen(); }); druck(b, schrift === x); return b; }));
            var frei = teil("input"); frei.type = "text"; frei.maxLength = 3; frei.className = "griff-text"; frei.placeholder = "Text"; frei.setAttribute("aria-label", "Eigener Text im Punkt"); frei.value = schrift; frei.addEventListener("input", function () { schrift = frei.value.replace(/[-~;,]/g, ""); }); t.appendChild(frei);
            var zeile = teil("div", "griff-zeile"), akk = teil("input");
            akk.type = "text"; akk.placeholder = "Akkord, z. B. Am7"; akk.setAttribute("aria-label", "Akkord einsetzen"); akk.autocapitalize = "off";
            var holen = function () { var x = BAU.akkordPunkte(akk.value.trim()); if (!x) { akk.setCustomValidity("Kein Griff gefunden"); akk.reportValidity(); return; } l[nr] = x; fertig(); };
            akk.addEventListener("input", function () { akk.setCustomValidity(""); }); akk.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); holen(); } });
            zeile.append(akk, knopf("Einsetzen", holen)); box.append(zeile);
        }
        zeichnen();
    }
    return { schlag: schlag, zupf: zupf, griff: griff };
})();
