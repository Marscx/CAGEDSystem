// =============================================================================
// Griffbilder auf einem Blatt selber färben (blatt.html, Knopf «Färben»)
// =============================================================================
// Funktioniert auf jedem Blatt mit Griffbildern (Gitarre, ganzer Hals, Ukulele): Farbe wählen, Punkte antippen.
// Ein Tipp auf eine leere Stelle setzt einen neuen Punkt. Alles steht in der Adresse, gespeichert wird nichts:
//
//   schablone=1        alle Punkte weiss (Ring des Grundtons und Text bleiben)
//   schablone=2        alle Punkte weiss, ohne Ring und Text
//                      (selber gezeichnete Griffbilder, eigen=1 in griff.js, behalten ihre Farben)
//   gefaerbt=0:1-3-akk!-5,2-0-ff8800;4:0-1-weg
//                      Nummer des Griffbilds (ab 0) : Saite-Feld-Farbe-Text, …  ; nächstes Bild
//                      Saite ab 0 von oben, Feld 0 = links vom Sattel (wie data-ton in instrumente.js)
//                      Farbe: Name aus instrumente.js (akk, penta, leit …), sechsstellige Farbe, stumm (×) oder weg; ! = Ring
//   malen=1            Färben gleich öffnen (Knopf «Färben» in den Eingabeseiten)
//
// blatt.js ruft FAERBEN.start auf, wenn das Blatt gezeichnet ist. Gefärbt wird das SVG selbst,
// darum stimmen auch «Auswählen und Kopieren», Drucken und PDF.

var FAERBEN = (function () {
    "use strict";
    var NS = "http://www.w3.org/2000/svg", SCHRIFT = "Avenir Next, Helvetica Neue, Arial, sans-serif";
    // Grundfarben der Blätter: oben die kräftigen, darunter die hellen
    var REIHEN = [["akk", "leit", "gleit", "gelb", "orange", "tuerkis", "violett", "schwarz"],
                  ["penta", "hellrot", "hellgruen", "hellgelb", "hellorange", "helltuerkis", "hellviolett", "grau", "offen"]];
    var NAMEN = { akk: "Blau (Akkordton)", leit: "Rot (Leitton)", gleit: "Grün (Gleitton)", penta: "Hellblau (Pentatonik)", schwarz: "Schwarz", offen: "Weiss",
                  gelb: "Gelb", orange: "Orange", tuerkis: "Türkis", violett: "Violett", hellrot: "Hellrot", hellgruen: "Hellgrün",
                  hellgelb: "Hellgelb", hellorange: "Hellorange", helltuerkis: "Helltürkis", hellviolett: "Hellviolett", grau: "Grau" };

    function start(o) {   // o: blatt, q (Adresse), farben (FARBEN aus instrumente.js), knopf, fertig (nach dem Schliessen)
        var FARBEN = o.farben, bilder = [], leiste = null, pinsel = "akk", werkzeug = "farbe", frei = "#e0569b", verlauf = [];
        var schablone = 0, aend = {};   // aend["Bild:Saite-Feld"] = { f, ring, text }
        [].forEach.call(o.blatt.querySelectorAll(".bild.griff .grafik > svg"), function (svg) {
            var toene = {}, da = false;
            [].forEach.call(svg.querySelectorAll('.ton[data-ton]'), function (g) {
                var k = g.querySelectorAll("circle"), c = k[k.length - 1]; if (!/^\d+-\d+$/.test(g.dataset.ton) || !c) return;   // nicht für Klaviaturen
                toene[g.dataset.ton] = { g: g, x: +c.getAttribute("cx"), y: +c.getAttribute("cy"), r: +c.getAttribute("r"), doppelt: !!svg.querySelector(".ton circle + circle"), original: lesen(g, c) }; da = true;
            });
            bilder.push(da ? { svg: svg, toene: toene, eigen: !!svg.parentNode.dataset.eigen } : null);
        });
        if (!FARBEN || !bilder.some(Boolean)) return;
        ausText(o.q.get("schablone"), o.q.get("gefaerbt"));
        alleZeichnen();
        if (!o.knopf) return;   // Vorschau im Eingabeblatt: nur anzeigen
        o.knopf.hidden = false;
        o.knopf.addEventListener("click", function () { if (leiste && !leiste.hidden) schliessen(); else oeffnen(); });
        if (o.q.get("malen")) oeffnen();

        // ---------- Punkt lesen und zeichnen ----------
        function lesen(g, c) {
            var fill = c.getAttribute("fill"), text = g.querySelector("text");
            if (g.querySelector("path")) return { f: "stumm", ring: false, text: "" };
            if (fill === "transparent") return { f: "weg", ring: false, text: "" };
            var name = Object.keys(FARBEN).filter(function (n) { return n !== "grund" && FARBEN[n].fill === fill; })[0];
            return { f: name || fill.replace("#", ""), ring: c.getAttribute("stroke-width") === "3" || c !== g.querySelector("circle"),   // zwei Kreise = Grundton bei schwarzen und weissen Punkten (sw=1 in griff.js)
                      text: text ? text.textContent : "" };
        }
        function basis(t, eigen) {   // ohne eigene Änderungen: Original oder Schablone
            var p = t.original;
            if (!schablone || eigen || p.f === "weg" || p.f === "stumm") return p;
            return { f: "offen", ring: schablone === 1 && p.ring, text: schablone === 1 ? p.text : "" };
        }
        function eigeneWeiss() {   // «Alles weiss» auf dem Blatt gilt auch für selber Gezeichnetes: als eigene Änderung
            if (schablone) bilder.forEach(function (b, i) {
                if (b && b.eigen) Object.keys(b.toene).forEach(function (k) {
                    var p = b.toene[k].original; if (p.f !== "weg" && p.f !== "stumm") aend[i + ":" + k] = { f: "offen", ring: schablone === 1 && p.ring, text: schablone === 1 ? p.text : "" };
                });
            });
        }
        function stand(i, key) { return aend[i + ":" + key] || basis(bilder[i].toene[key], bilder[i].eigen); }
        function schriftFarbe(hex) {   // dunkle Schrift auf hellen Farben
            var n = parseInt(hex, 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) > 150 ? "#0b1220" : "#ffffff";
        }
        function neu(g, art, a, text) {
            var e = document.createElementNS(NS, art); Object.keys(a).forEach(function (k) { e.setAttribute(k, a[k]); });
            if (text) e.textContent = text; g.appendChild(e);
        }
        function zeichnen(i, key) {
            var t = bilder[i].toene[key], p = stand(i, key), g = t.g; g.textContent = "";
            var farbe = FARBEN[p.f] || { fill: "#" + p.f, text: schriftFarbe(p.f) }, unsichtbar = p.f === "weg" || p.f === "stumm";
            var zwei = p.ring && t.doppelt && !unsichtbar;
            if (zwei) neu(g, "circle", { cx: t.x, cy: t.y, r: t.r + 3, fill: FARBEN.papier, stroke: FARBEN.linie, "stroke-width": 1.6 });
            neu(g, "circle", unsichtbar ? { cx: t.x, cy: t.y, r: t.r, fill: "transparent" } :
                { cx: t.x, cy: t.y, r: t.r, fill: farbe.fill, stroke: FARBEN.linie, "stroke-width": p.ring && !zwei ? 3 : 1.4 });
            if (p.f === "stumm") neu(g, "path", { d: "M" + (t.x - 5) + " " + (t.y - 5) + "l10 10M" + (t.x + 5) + " " + (t.y - 5) + "l-10 10", stroke: farbe.fill, "stroke-width": 2, "stroke-linecap": "round" });
            if (!unsichtbar && p.text) neu(g, "text", { x: t.x, y: t.y + t.r * 0.36, "text-anchor": "middle", "font-family": SCHRIFT,
                "font-size": (t.r * (p.text.length > 1 ? 0.88 : 1.05)).toFixed(1), "font-weight": 700, fill: farbe.text, "pointer-events": "none" }, p.text);
        }
        function alleZeichnen() {
            if (!schablone && !Object.keys(aend).length && !verlauf.length) return;   // nichts geändert: SVG unberührt lassen
            bilder.forEach(function (b, i) { if (b) Object.keys(b.toene).forEach(function (k) { zeichnen(i, k); }); });
        }

        // ---------- Stand ↔ Adresse ----------
        function alsText() {
            var je = {};
            Object.keys(aend).forEach(function (k) {
                var z = k.split(":"), p = aend[k];
                (je[z[0]] = je[z[0]] || []).push(z[1] + "-" + p.f + (p.ring ? "!" : "") + (p.text ? "-" + p.text : ""));
            });
            return Object.keys(je).map(function (i) { return i + ":" + je[i].join(","); }).join(";");
        }
        function ausText(s, t) {
            schablone = s === "1" ? 1 : s === "2" ? 2 : 0; aend = {};
            (t || "").split(";").forEach(function (teil) {
                var m = /^(\d+):(.*)$/.exec(teil); if (!m || !bilder[m[1]]) return;
                m[2].split(",").forEach(function (w) {
                    var p = /^(\d+-\d+)-([a-z]+|[0-9a-f]{6})(!?)(?:-(.*))?$/.exec(w);
                    if (!p || !bilder[m[1]].toene[p[1]]) return;
                    if (!/^[0-9a-f]{6}$/.test(p[2]) && p[2] !== "weg" && !(FARBEN[p[2]] && FARBEN[p[2]].fill)) return;
                    aend[m[1] + ":" + p[1]] = { f: p[2], ring: !!p[3], text: (p[4] || "").slice(0, 3) };
                });
            });
        }
        function merken() { verlauf.push([String(schablone), alsText()]); if (verlauf.length > 200) verlauf.shift(); }
        function sichern() {   // Adresse nachführen: «Link kopieren» enthält damit die Farben
            var u = new URL(location.href), t = alsText();
            if (/(^#|&)bau=1/.test(u.hash)) {   // Baukasten: Angaben hinter dem #
                var h = u.hash.slice(1).split("&").filter(function (x) { return !/^(malen|schablone|gefaerbt)=/.test(x); });
                if (schablone) h.push("schablone=" + schablone);
                if (t) h.push("gefaerbt=" + encodeURIComponent(t));
                history.replaceState(null, "", u.pathname + u.search + "#" + h.join("&")); return;
            }
            u.searchParams.delete("malen");
            if (schablone) u.searchParams.set("schablone", schablone); else u.searchParams.delete("schablone");
            if (t) u.searchParams.set("gefaerbt", t); else u.searchParams.delete("gefaerbt");
            history.replaceState(null, "", u.pathname + u.search);
        }

        // ---------- Antippen ----------
        // Die Punkte sind klein: Es zählt der nächste sichtbare Punkt in Reichweite, sonst die nächste freie Stelle.
        function naechster(i, e) {
            var b = bilder[i], m = b.svg.getScreenCTM(); if (!m) return null;
            var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), best = null, sicht = null;
            Object.keys(b.toene).forEach(function (k) {
                var t = b.toene[k], d = Math.hypot(t.x - p.x, t.y - p.y);
                if (!best || d < best.d) best = { k: k, d: d };
                if (stand(i, k).f !== "weg" && d < 12 && (!sicht || d < sicht.d)) sicht = { k: k, d: d };
            });
            return sicht ? sicht.k : best && best.d < 22 ? best.k : null;   // weiter weg = neben dem Griffbrett
        }
        o.blatt.addEventListener("click", function (e) {
            if (!leiste || leiste.hidden) return;
            var feld = e.target.closest(".bild"); if (!feld) return;
            e.stopPropagation(); e.preventDefault();   // nicht zugleich zum Kopieren auswählen
            var svg = feld.querySelector(".grafik > svg"), i = bilder.findIndex(function (b) { return b && b.svg === svg; });
            var key = i < 0 ? null : naechster(i, e); if (key === null) return;
            if (werkzeug === "stumm") key = key.split("-")[0] + "-0";   // × gehört links vor den Sattel
            var alt = stand(i, key), p = { f: alt.f, ring: alt.ring, text: alt.text }, leer = alt.f === "weg" || alt.f === "stumm";
            if (werkzeug === "farbe") {
                var f = pinsel === "frei" ? frei.slice(1) : pinsel;
                if (alt.f !== f) p.f = f;
                else p.f = bilder[i].toene[key].original.f === "weg" ? "weg" : "offen";   // nochmals = Farbe wieder weg
            }
            else if (werkzeug === "ring") { if (leer) return; p.ring = !p.ring; }
            else if (werkzeug === "text") { if (leer) return; p.text = leiste.querySelector(".f-text").value.replace(/[,;]/g, "").trim(); }
            else if (werkzeug === "stumm") p.f = alt.f === "stumm" ? "weg" : "stumm";
            else p.f = "weg";
            if (p.f === "weg" || p.f === "stumm") { p.ring = false; p.text = ""; }
            merken();
            var b = basis(bilder[i].toene[key], bilder[i].eigen);
            if (b.f === p.f && b.ring === p.ring && b.text === p.text) delete aend[i + ":" + key]; else aend[i + ":" + key] = p;
            zeichnen(i, key); sichern(); anzeigen();
        }, true);

        // ---------- Leiste ----------
        function oeffnen() {
            if (!leiste) bauen();
            leiste.hidden = false; document.body.classList.add("malen"); o.knopf.setAttribute("aria-pressed", "true");
            sichern(); anzeigen();
        }
        function schliessen() {
            leiste.hidden = true; document.body.classList.remove("malen"); o.knopf.setAttribute("aria-pressed", "false");
            o.fertig();
        }
        function bauen() {
            var klecks = function (n) { return '<button type="button" class="f-farbe" data-farbe="' + n + '" title="' + NAMEN[n] + '" aria-label="' + NAMEN[n] + '" style="background:' + FARBEN[n].fill + '"></button>'; };
            leiste = document.createElement("div"); leiste.className = "faerben"; leiste.setAttribute("role", "toolbar"); leiste.setAttribute("aria-label", "Griffbilder färben");
            leiste.innerHTML =
                '<div class="f-farben">' + REIHEN.map(function (r) { return "<div>" + r.map(klecks).join("") + "</div>"; }).join("") + "</div>" +
                '<div class="f-gruppe"><label class="f-frei" title="Eigene Farbe wählen"><input type="color" value="' + frei + '" aria-label="Eigene Farbe wählen"><span>Eigene Farbe</span></label></div>' +
                '<div class="f-gruppe"><button type="button" data-w="ring">Ring</button>' +
                '<span class="f-paar"><button type="button" data-w="text">Text</button><input class="f-text" maxlength="3" value="1" aria-label="Text für die Punkte" autocapitalize="off" autocomplete="off" spellcheck="false"></span>' +
                '<button type="button" data-w="stumm" aria-label="Saite nicht spielen">×</button><button type="button" data-w="weg">Löschen</button></div>' +
                '<div class="f-gruppe"><button type="button" data-s="1">Alles weiss</button><button type="button" data-s="2">Weiss ohne Text</button><button type="button" data-s="0">Original</button></div>' +
                '<div class="f-gruppe"><button type="button" data-a="zurueck">Rückgängig</button><button type="button" data-a="fertig" class="haupt">Fertig</button></div>';
            document.body.appendChild(leiste);
            var farbe = leiste.querySelector("input[type=color]"), text = leiste.querySelector(".f-text");
            leiste.addEventListener("click", function (e) {
                var k = e.target.closest("button"); if (!k) return;
                if (k.dataset.farbe) { werkzeug = "farbe"; pinsel = k.dataset.farbe; }
                if (k.dataset.w) werkzeug = k.dataset.w;
                if (k.dataset.s) { merken(); schablone = +k.dataset.s; aend = {}; eigeneWeiss(); alleZeichnen(); sichern(); }
                if (k.dataset.a === "zurueck" && verlauf.length) { var v = verlauf.pop(); ausText(v[0], v[1]); verlauf.push(0); alleZeichnen(); verlauf.pop(); sichern(); }
                if (k.dataset.a === "fertig") { schliessen(); return; }
                anzeigen();
            });
            var eigene = function () { frei = farbe.value; werkzeug = "farbe"; pinsel = "frei"; anzeigen(); };
            farbe.addEventListener("click", eigene); farbe.addEventListener("input", eigene);
            text.addEventListener("focus", function () { werkzeug = "text"; anzeigen(); text.select(); });
        }
        function anzeigen() {
            var an = function (e, x) { e.setAttribute("aria-pressed", x ? "true" : "false"); };
            [].forEach.call(leiste.querySelectorAll("[data-farbe]"), function (k) { an(k, werkzeug === "farbe" && pinsel === k.dataset.farbe); });
            [].forEach.call(leiste.querySelectorAll("[data-w]"), function (k) { an(k, werkzeug === k.dataset.w); });
            leiste.querySelector(".f-frei").classList.toggle("an", werkzeug === "farbe" && pinsel === "frei");
            leiste.querySelector("[data-a=zurueck]").disabled = !verlauf.length;
            document.body.style.setProperty("--leiste", leiste.offsetHeight + 32 + "px");   // letzte Reihe bleibt über der Leiste erreichbar
        }
    }
    return { start: start };
})();
