// =============================================================================
// Von Hand auf ein Arbeitsblatt schreiben (blatt.html, Knopf «Schreiben»)
// =============================================================================
// Stift, Marker und Radierer für Blätter aus dem Baukasten. blatt.js ruft HANDSCHRIFT.start auf, wenn das Blatt gezeichnet ist.
//
// Wo die Striche hängen («Anker»): am Modul, neben dem man schreibt, am Kästchen eines Formteils oder am Kopf des Blatts.
//   Wird das Modul verschoben, wandern sie mit. Gezeichnet werden sie in der einzelnen Zeile («Einheit») des Moduls,
//   damit sie auch bei einem Seitenumbruch mitten im Modul am richtigen Ort bleiben.
// Wo sie gespeichert sind: im Browser dieses Geräts (bilderspeicher.js), im Link steht nur die Kennung hand=….
//   Jedes Öffnen des Schreibens legt neue Einträge an. So behalten Vorlagen und «Rückgängig» im Baukasten ihren alten Stand.
//
// In der Präsentation (praesentation.js) steht das Blatt in einem Rahmen, die Knöpfe sind aussen: Sie bedienen HANDSCHRIFT.fern.
//
// Ein Strich: { w: "stift" | "marker", f: "#0b1220", d: Dicke, a: Höhe, die über die Zeile entscheidet, p: [x, y, Druck, x, y, Druck, …] }
//   Masse in Pixeln des Papiers (96 pro Zoll) ab der linken oberen Ecke des Ankers; Druck 0–100, 50 ohne Drucksensor.

var HANDSCHRIFT = (function () {
    "use strict";
    var NS = "http://www.w3.org/2000/svg", STIFT = "baukasten-stift";
    var FARBEN = { stift: [["#0b1220", "Schwarz"], ["#d9483b", "Rot"], ["#2f6fde", "Blau"], ["#2c8a50", "Grün"]],
                   marker: [["#f4cc3d", "Gelb"], ["#5fcf80", "Grün"], ["#f08c3a", "Orange"], ["#5aa9f0", "Blau"]] };
    var DICKEN = { stift: [["1.4", "Fein"], ["2.2", "Mittel"], ["3.8", "Dick"]], marker: [["9", "Fein"], ["14", "Mittel"], ["22", "Dick"]] };

    function start(o) {   // o: blatt, vorschau, knopf, neu (Blatt neu ausrichten), faerben (Knopf «Färben»), praes (in der Präsentation)
        var blatt = o.blatt, b = BAU.blattLesen(new URLSearchParams(location.hash.slice(1)));
        var anker = [], stand = {}, anfang = {}, leiste = null, flaeche = null, aktiv = false, verlauf = [], strich = null, radiert = null, letzterStrich = null;
        var werkzeug = "stift", zuletzt = "stift", wahl = { stift: { f: 0, d: 1 }, marker: { f: 0, d: 1 } }, nurStift = merker() === "1", finger = {}, reihe = Promise.resolve(), spaeter = false;   // spaeter: Fenster änderte sich mitten im Strich

        adresse.anfang = BAU.blattSchreiben(b);   // mit dieser Adresse steht das Blatt im Verlauf des Browsers

        // ---------- Anker: Kopf des Blatts, Kästchen der Formteile, Module ----------
        function dazu(key, el) { if (el) anker.push({ key: key, el: el, einheiten: [] }); }
        dazu("blatt", blatt.querySelector(".kopf"));
        [].forEach.call(blatt.querySelectorAll(".marke[data-modul]:not(.weiter), .modul[data-modul]"), function (e) { dazu(e.dataset.modul, e); });
        function kennung(key) { return key === "blatt" ? b.hand : b.module[key] ? b.module[key].hand : ""; }
        function f() { return +blatt.dataset.faktor || 1; }   // «Auf eine Seite verkleinern»

        if (o.praes || anker.some(function (a) { return kennung(a.key); })) papier();
        if (!o.vorschau && o.knopf) {
            o.knopf.hidden = false;
            o.knopf.addEventListener("click", function () { if (offen()) schliessen(); else oeffnen(); });
            if (o.faerben) o.faerben.addEventListener("click", function () { if (offen()) schliessen(); }, true);
        }
        var bereit = Promise.all(anker.map(function (a) {
            var id = kennung(a.key); if (!id) return null;
            return BILDER.holen(id).then(function (x) { if (BILDER.gueltigeStriche(x)) { stand[a.key] = { id: id, striche: x.striche, neu: false }; anfang[a.key] = { id: id, striche: x.striche }; } });
        })).catch(function (e) { console.error(e); }).then(function () {
            alles(); window.addEventListener("resize", alles);
            if (o.praes) fernbedienung();
            if (!o.vorschau && /(^|&)schreiben=1/.test(location.hash)) oeffnen();
        });
        return bereit;

        // ---------- Masse ----------
        // Beschriebene Blätter stehen immer in der Breite des Papiers, sonst sässe die Schrift im Druck am falschen Ort.
        function papier() {
            if (document.body.classList.contains("mit-hand")) return;
            document.body.classList.add("mit-hand");
            var v = document.querySelector("meta[name=viewport]"); if (v && !o.vorschau && window.innerWidth < 830) v.content = "width=830";   // iPad hochkant, Telefon: ganzes Blatt zeigen
            o.neu();
        }
        function messen() {   // Lage der Einheiten im Modul, gerechnet ohne Seitenumbrüche
            var neu = [].slice.call(blatt.querySelectorAll(".neue-seite"));
            neu.forEach(function (e) { e.classList.remove("neue-seite"); });
            anker.forEach(function (a) {
                var r = a.el.getBoundingClientRect(), l = a.el.matches(".modul") ? [].filter.call(a.el.children, function (e) { return !e.hidden && e.offsetHeight; }) : [];
                a.da = r.height > 0;
                a.einheiten = (l.length ? l : [a.el]).map(function (e) { var k = e.getBoundingClientRect(); return { el: e, x: k.left - r.left, y: k.top - r.top }; });
            });
            neu.forEach(function (e) { e.classList.add("neue-seite"); });
        }
        function einheit(a, y) { var u = a.einheiten[0]; a.einheiten.forEach(function (e) { if (e.y <= y + 0.5) u = e; }); return u; }

        // ---------- Zeichnen ----------
        function pfad(s) {   // Marker und gleichmässiger Druck: Linie. Sonst: Fläche aus Kreisen und Vierecken, je nach Druck dicker oder dünner
            var p = s.p, n = p.length / 3, r = function (v) { return +v.toFixed(1); }, i, gleich = true;
            for (i = 1; i < n; i++) if (p[i * 3 + 2] !== p[2]) gleich = false;
            if (s.w === "marker" || gleich) {
                var d = "M" + r(p[0]) + " " + r(p[1]); if (n === 1) return { linie: true, d: d + "l.01 0" };
                for (i = 1; i < n - 1; i++) d += "Q" + r(p[i * 3]) + " " + r(p[i * 3 + 1]) + " " + r((p[i * 3] + p[i * 3 + 3]) / 2) + " " + r((p[i * 3 + 1] + p[i * 3 + 4]) / 2);
                return { linie: true, d: d + "L" + r(p[n * 3 - 3]) + " " + r(p[n * 3 - 2]) };
            }
            var q = [], dicke = function (x) { return s.d * (0.35 + x / 77) / 2; }, nimm = function (x, y, t) { q.push([x, y, dicke(t)]); };   // halbe Dicke; Druck 50 = gewählte Dicke
            nimm(p[0], p[1], p[2]);
            for (i = 1; i < n - 1; i++) {   // Kurve durch die Mitten, damit schnelle Striche nicht eckig werden
                var v = q[q.length - 1], mx = (p[i * 3] + p[i * 3 + 3]) / 2, my = (p[i * 3 + 1] + p[i * 3 + 4]) / 2, md = dicke((p[i * 3 + 2] + p[i * 3 + 5]) / 2), k = Math.max(1, Math.min(12, Math.ceil(Math.hypot(mx - v[0], my - v[1]) / 2)));
                for (var j = 1; j <= k; j++) { var t = j / k, u = 1 - t; q.push([u * u * v[0] + 2 * u * t * p[i * 3] + t * t * mx, u * u * v[1] + 2 * u * t * p[i * 3 + 1] + t * t * my, v[2] + (md - v[2]) * t]); }
            }
            nimm(p[n * 3 - 3], p[n * 3 - 2], p[n * 3 - 1]);
            var r2 = function (x) { return +x.toFixed(2); };
            return { d: q.map(function (c, i) {
                var z = "M" + r2(c[0] - c[2]) + " " + r2(c[1]) + "a" + r2(c[2]) + " " + r2(c[2]) + " 0 1 0 " + r2(2 * c[2]) + " 0a" + r2(c[2]) + " " + r2(c[2]) + " 0 1 0 " + r2(-2 * c[2]) + " 0z", e = q[i + 1]; if (!e) return z;
                var l = Math.hypot(e[0] - c[0], e[1] - c[1]); if (l < 0.05) return z;
                var nx = -(e[1] - c[1]) / l, ny = (e[0] - c[0]) / l;   // Umlaufsinn wie bei den Kreisen, sonst gäbe es Löcher
                return z + "M" + r2(c[0] + nx * c[2]) + " " + r2(c[1] + ny * c[2]) + "L" + r2(e[0] + nx * e[2]) + " " + r2(e[1] + ny * e[2]) + "L" + r2(e[0] - nx * e[2]) + " " + r2(e[1] - ny * e[2]) + "L" + r2(c[0] - nx * c[2]) + " " + r2(c[1] - ny * c[2]) + "z";
            }).join("") };
        }
        function malen(el, s) {
            var x = pfad(s), a = x.linie ? { d: x.d, fill: "none", stroke: s.f, "stroke-width": s.d, "stroke-linecap": "round", "stroke-linejoin": "round" } : { d: x.d, fill: s.f, stroke: "none" };
            if (s.w === "marker") a["stroke-opacity"] = 0.4;
            Object.keys(a).forEach(function (k) { el.setAttribute(k, a[k]); });
        }
        function ebene(u, marker) {   // SVG in der Einheit; Marker liegt unter dem Stift
            var k = marker ? "marker" : "stift", s = u[k]; if (s && s.parentNode === u.el) return s;
            s = u[k] = document.createElementNS(NS, "svg"); s.setAttribute("class", "hand " + k); s.setAttribute("aria-hidden", "true"); s.appendChild(document.createElementNS(NS, "g"));
            u.el.classList.add("hand-traeger"); u.el.appendChild(s); return s;
        }
        function einpassen(u, s) {   // SVG so gross wie die Schrift darin: Safari schneidet sonst beim Drucken ab
            var k; s.style.cssText = "left:0;top:0;width:1px;height:1px"; s.removeAttribute("viewBox");
            s.firstChild.setAttribute("transform", "translate(" + -u.x + " " + -u.y + ") scale(" + f() + ")");
            var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
            u.striche.forEach(function (t) { if ((t.w === "marker") !== s.classList.contains("marker")) return; for (k = 0; k < t.p.length; k += 3) { x0 = Math.min(x0, t.p[k] - t.d); x1 = Math.max(x1, t.p[k] + t.d); y0 = Math.min(y0, t.p[k + 1] - t.d); y1 = Math.max(y1, t.p[k + 1] + t.d); } });
            if (x1 < x0) return;
            var x = Math.floor(x0 * f() - u.x), y = Math.floor(y0 * f() - u.y), w = Math.ceil((x1 - x0) * f()) + 2, h = Math.ceil((y1 - y0) * f()) + 2;
            s.setAttribute("viewBox", [x, y, w, h].join(" ")); s.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px";
        }
        function zeigen(a) {
            a.einheiten.forEach(function (u) { u.striche = []; });
            [].forEach.call(a.el.querySelectorAll("svg.hand"), function (s) { s.remove(); });
            if (!a.da || !stand[a.key]) return;
            stand[a.key].striche.forEach(function (s) {
                var u = einheit(a, s.a * f()), e = document.createElementNS(NS, "path"); malen(e, s); u.striche.push(s); ebene(u, s.w === "marker").firstChild.appendChild(e);
            });
            a.einheiten.forEach(function (u) { [].forEach.call(u.el.querySelectorAll(":scope > svg.hand"), function (s) { einpassen(u, s); }); });
        }
        function alles() { if (strich || radiert) { spaeter = true; return; } spaeter = false; letzterStrich = null; [].forEach.call(blatt.querySelectorAll("svg.hand"), function (s) { s.remove(); }); messen(); anker.forEach(zeigen); }

        // ---------- Schreiben ----------
        function offen() { return aktiv; }
        function merker(x) { try { if (x === undefined) return localStorage.getItem(STIFT); localStorage.setItem(STIFT, x); } catch (e) { return ""; } }
        function ort(e, a, u) {   // Zeiger → Papiermass im Anker; am Rand des bedruckbaren Bereichs ist Schluss
            var k = flaeche.getBoundingClientRect(), r = u.el.getBoundingClientRect();
            var x = Math.max(k.left, Math.min(k.right, e.clientX)), y = Math.max(k.top, Math.min(k.bottom, e.clientY));
            return [(x - r.left + u.x) / f(), (y - r.top + u.y) / f()];
        }
        function amNaechsten(e) {   // Anker neben dem Zeiger: zuerst zählt die Höhe, dann der Abstand zur Seite
            var best = null;
            anker.forEach(function (a) {
                if (!a.da) return;
                var r = a.el.getBoundingClientRect(), dy = Math.max(r.top - e.clientY, e.clientY - r.bottom, 0), dx = Math.max(r.left - e.clientX, e.clientX - r.right, 0), w = dy * 10000 + dx, teil = a.el.closest(".formteil");
                if (dx > 12 && a.el.matches(".marke") && [].some.call(teil.querySelectorAll(".modul"), function (m) { return m.offsetHeight; })) return;   // rechts vom Kästchen: gehört zum Modul daneben
                if (!best || w < best.w) best = { w: w, a: a };
            });
            if (!best) return null;
            var a = best.a, u = a.einheiten[0]; a.einheiten.forEach(function (x) { if (x.el.getBoundingClientRect().top <= e.clientY) u = x; }); return { a: a, u: u };
        }
        function aendern(key, striche) {   // neuer Stand eines Ankers; beim ersten Mal unter neuer Kennung
            var s = stand[key]; stand[key] = { id: s && s.neu ? s.id : BILDER.neueId(), striche: striche, neu: true }; return stand[key];
        }
        function merken() { var k = {}; Object.keys(stand).forEach(function (x) { k[x] = stand[x].striche; }); verlauf.push(k); if (verlauf.length > 200) verlauf.shift(); }
        function sichern(keys) {
            keys.forEach(function (key) {
                var s = stand[key], x = { id: s.id, striche: s.striche, zeit: Date.now() };
                reihe = reihe.then(function () { return x.striche.length ? BILDER.speichern(x) : BILDER.loeschen(x.id); }).then(function () { melden(""); }).catch(function (e) { console.error(e); melden("Speichern hat nicht geklappt. Ist der Speicher voll oder das Fenster privat?"); });
                var id = s.striche.length ? s.id : ""; if (key === "blatt") b.hand = id; else b.module[key].hand = id;
            });
            reihe = reihe.then(adresse);
        }
        function adresse() {   // Kennungen in den Link und in den Entwurf des Baukastens schreiben
            if (o.praes) { HANDSCHRIFT.fern.kennungen = function () { return [b.hand, b.module.map(function (m) { return m.hand; })]; }; HANDSCHRIFT.fern.geschrieben(b.hand, b.module.map(function (m) { return m.hand; })); return; }   // der Baukasten schreibt die Adresse
            var alt = BAU.blattSchreiben(BAU.blattLesen(new URLSearchParams(location.hash.slice(1)))), jetzt = new URLSearchParams(location.hash.slice(1));
            b.gefaerbt = jetzt.get("gefaerbt") || ""; b.schablone = /^[12]$/.test(jetzt.get("schablone") || "") ? jetzt.get("schablone") : ""; b.bib = /^[0-9a-f.]{29}$/.test(jetzt.get("bib") || "") ? jetzt.get("bib") : "";   // in der Zwischenzeit in der Bibliothek gespeichert
            var neu = BAU.blattSchreiben(b); history.replaceState(null, "", location.pathname + location.search + "#" + neu);
            try {
                ["baukasten-entwurf", "baukasten-entwurf-mappe"].forEach(function (k) { if (localStorage.getItem(k) === alt) localStorage.setItem(k, neu); });
                sessionStorage.setItem("baukasten-nachtrag", JSON.stringify([adresse.anfang, neu]));   // falls man mit «Zurück» in den Baukasten geht
            } catch (e) { }
            if (typeof BLAETTER !== "undefined" && BLAETTER.abgleich) BLAETTER.abgleich();
        }
        function nah(k) { return letzterStrich && Date.now() - letzterStrich.zeit < 1500 && Math.hypot(k.clientX - letzterStrich.x, k.clientY - letzterStrich.y) < 70; }   // gleiches Wort: gleicher Anker

        function unten(e) {
            if (e.pointerType === "pen" && !nurStift) { nurStift = true; merker("1"); if (strich) abbrechen(); finger = {}; anzeigen(); }   // Stift erkannt: ab jetzt rollt der Finger
            if (e.pointerType === "touch") {
                if (nurStift) return;
                finger[e.pointerId] = { x: e.clientX, y: e.clientY };
                if (Object.keys(finger).length > 1) { abbrechen(); return; }   // zweiter Finger: rollen statt schreiben
            }
            if (strich || radiert || e.button > 0 && e.button !== 5) return;
            e.preventDefault(); try { flaeche.setPointerCapture(e.pointerId); } catch (x) { }
            if (werkzeug === "radierer" || e.button === 5) { radiert = { id: e.pointerId, vorher: null, keys: {} }; radieren(e); return; }
            var z = nah(e) ? letzterStrich.ziel : amNaechsten(e); if (!z) return;
            var w = wahl[werkzeug], p = ort(e, z.a, z.u), s = { w: werkzeug, f: FARBEN[werkzeug][w.f][0], d: +DICKEN[werkzeug][w.d][0], a: 0, p: [] };
            var folgt = z.a.einheiten[z.a.einheiten.indexOf(z.u) + 1];   // im Leerraum vor einem Seitenumbruch bleibt der Strich bei der Zeile darüber
            s.a = Math.round((nah(e) ? letzterStrich.a : Math.max(z.u.y / f(), Math.min(p[1], folgt ? (folgt.y - 1) / f() : p[1]))) * 10) / 10;
            strich = { id: e.pointerId, ziel: z, s: s, el: document.createElementNS(NS, "path") };
            var svg = ebene(z.u, werkzeug === "marker"); z.u.striche = z.u.striche || []; einpassen(z.u, svg); svg.firstChild.appendChild(strich.el);
            punkt(e); malen(strich.el, s);
        }
        function punkt(e) {
            var p = ort(e, strich.ziel.a, strich.ziel.u), l = strich.s.p, n = l.length, x = Math.round(p[0] * 10) / 10, y = Math.round(p[1] * 10) / 10;
            var d = e.pointerType === "pen" && e.pressure ? Math.round(e.pressure * 100) : 50;
            if (n && Math.hypot(x - l[n - 3], y - l[n - 2]) < 0.8) return;
            if (n && e.pointerType === "pen") d = Math.round((l[n - 1] * 2 + d) / 3);   // Druck beruhigen
            l.push(x, y, d);
        }
        function bewegt(e) {
            if (finger[e.pointerId]) {
                var k = Object.keys(finger), alt = finger[e.pointerId]; finger[e.pointerId] = { x: e.clientX, y: e.clientY };
                if (k.length > 1) { if (!o.praes) window.scrollBy((alt.x - e.clientX) / k.length, (alt.y - e.clientY) / k.length); return; }
            }
            if (radiert && radiert.id === e.pointerId) { alleOrte(e).forEach(radieren); return; }
            if (!strich || strich.id !== e.pointerId) return;
            alleOrte(e).forEach(punkt); malen(strich.el, strich.s); gemeldet("strich");
        }
        function alleOrte(e) { var l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; return l.length ? l : [e]; }   // der Stift misst öfter, als der Bildschirm zeichnet
        function oben(e) {
            delete finger[e.pointerId];
            if (radiert && radiert.id === e.pointerId) { var k = Object.keys(radiert.keys); if (k.length) { sichern(k); anzeigen(); } radiert = null; return; }
            if (!strich || strich.id !== e.pointerId) return;
            if (e.type === "pointercancel") { abbrechen(); return; }
            var z = strich.ziel, s = strich.s; strich = null;
            merken(); aendern(z.a.key, (stand[z.a.key] ? stand[z.a.key].striche : []).concat(s)); zeigen(z.a); sichern([z.a.key]); anzeigen();
            letzterStrich = { zeit: Date.now(), x: e.clientX, y: e.clientY, ziel: z, a: s.a }; if (spaeter) alles();
        }
        function abbrechen() { if (!strich) return; var a = strich.ziel.a; strich = null; zeigen(a); }
        function radieren(e) {   // schnelle Bewegung: auch die Stellen dazwischen
            var v = radiert.vorher || { x: e.clientX, y: e.clientY }, n = Math.max(1, Math.ceil(Math.hypot(e.clientX - v.x, e.clientY - v.y) / 5));
            for (var i = 1; i <= n; i++) radierenBei({ clientX: v.x + (e.clientX - v.x) * i / n, clientY: v.y + (e.clientY - v.y) * i / n });
            radiert.vorher = { x: e.clientX, y: e.clientY };
        }
        function radierenBei(e) {   // ganze Striche, die der Zeiger berührt
            anker.forEach(function (a) {
                if (!a.da || !stand[a.key] || !stand[a.key].striche.length) return;
                var weg = [];
                a.einheiten.forEach(function (u) {
                    if (!u.striche || !u.striche.length) return;
                    var p = ort(e, a, u);
                    u.striche.forEach(function (s) {
                        var r = s.d / 2 + 6, l = s.p;
                        for (var i = 0; i < l.length; i += 3) {
                            var j = i + 3 < l.length ? i + 3 : i, dx = l[j] - l[i], dy = l[j + 1] - l[i + 1], q = dx * dx + dy * dy, t = q ? Math.max(0, Math.min(1, ((p[0] - l[i]) * dx + (p[1] - l[i + 1]) * dy) / q)) : 0;
                            if (Math.hypot(l[i] + t * dx - p[0], l[i + 1] + t * dy - p[1]) < r) { weg.push(s); return; }
                        }
                    });
                });
                if (!weg.length) return;
                if (!Object.keys(radiert.keys).length) merken();
                radiert.keys[a.key] = 1; aendern(a.key, stand[a.key].striche.filter(function (s) { return weg.indexOf(s) < 0; })); zeigen(a);
            });
        }
        function zurueck() {
            if (!verlauf.length) return; var v = verlauf.pop(), keys = Object.keys(stand).filter(function (k) { return (v[k] || []) !== stand[k].striche; });
            if (o.praes && !verlauf.length) {   // alles zurück: wieder die Kennungen vom Anfang, damit «Rückgängig» im Baukasten nahtlos weitergeht
                stand = {}; Object.keys(anfang).forEach(function (k) { stand[k] = { id: anfang[k].id, striche: anfang[k].striche, neu: false }; });
                b.hand = anfang.blatt ? anfang.blatt.id : ""; b.module.forEach(function (m, i) { m.hand = anfang[i] ? anfang[i].id : ""; });
                anker.forEach(zeigen); reihe = reihe.then(adresse); letzterStrich = null; anzeigen(); return;
            }
            keys.forEach(function (k) { aendern(k, v[k] || []); }); anker.forEach(zeigen); sichern(keys); letzterStrich = null; anzeigen();
        }
        function leeren() {
            var keys = anker.filter(function (a) { return a.da && stand[a.key] && stand[a.key].striche.length; }).map(function (a) { return a.key; }); if (!keys.length) return;
            merken(); keys.forEach(function (k) { aendern(k, []); }); anker.forEach(zeigen); sichern(keys); letzterStrich = null; anzeigen();
        }
        // Safari und Chrome würden mit dem Stift die Seite rollen: hier verhindern, der Finger darf weiter rollen
        function beruehrt(e) {
            var t = e.changedTouches[0]; if (!nurStift || strich || radiert || t && t.touchType === "stylus") if (e.cancelable) e.preventDefault();
        }

        // ---------- Leiste ----------
        function oeffnen() {
            if (o.faerben && o.faerben.getAttribute("aria-pressed") === "true") o.faerben.click();
            if (!leiste) bauen();
            ZEIGER.setzen(""); aktiv = true;
            leiste.hidden = false; flaeche.hidden = false; document.body.classList.add("schreibt"); o.knopf.setAttribute("aria-pressed", "true");
            papier(); alles(); anzeigen();
        }
        function schliessen() {
            abbrechen(); ZEIGER.setzen(""); aktiv = false; leiste.hidden = true; flaeche.hidden = true; document.body.classList.remove("schreibt"); o.knopf.setAttribute("aria-pressed", "false");
        }
        function flaecheBauen() {
            flaeche = document.createElement("div"); flaeche.className = "hand-flaeche"; blatt.appendChild(flaeche);
            flaeche.addEventListener("pointerdown", unten); flaeche.addEventListener("pointermove", bewegt); flaeche.addEventListener("pointerup", oben); flaeche.addEventListener("pointercancel", oben);
            flaeche.addEventListener("touchstart", beruehrt, { passive: false }); flaeche.addEventListener("touchmove", beruehrt, { passive: false });
            flaeche.addEventListener("contextmenu", function (e) { e.preventDefault(); });
        }
        // Präsentation: gleiche Fläche, aber ohne eigene Leiste
        function fernbedienung() {
            flaecheBauen(); flaeche.hidden = true;
            HANDSCHRIFT.fern = {
                FARBEN: FARBEN, DICKEN: DICKEN, hinweis: "", melden: null, geschrieben: function () { },
                an: function (w, x) { abbrechen(); werkzeug = w; if (x) wahl[w] = { f: x.f, d: x.d }; aktiv = true; flaeche.hidden = false; anzeigen(); },
                aus: function () { abbrechen(); aktiv = false; flaeche.hidden = true; },
                finger: function (x) { if (x !== undefined) { nurStift = !x; merker(nurStift ? "1" : "0"); finger = {}; anzeigen(); } return !nurStift; },
                zurueck: function () { if (!verlauf.length) return false; zurueck(); return true; },
                stand: function () { var k = {}; Object.keys(stand).forEach(function (x) { k[x] = stand[x].striche; }); return k; },
                strich: function () { return strich ? { key: strich.ziel.a.key, s: strich.s } : null; },
                setzen: function (key, striche) { stand[key] = { id: "", striche: striche, neu: true }; anker.forEach(function (a) { if (a.key === key) zeigen(a); }); }
            };
        }
        function gemeldet(art) { if (o.praes && HANDSCHRIFT.fern && HANDSCHRIFT.fern.melden) HANDSCHRIFT.fern.melden(art); }
        function bauen() {
            flaecheBauen();
            leiste = document.createElement("div"); leiste.className = "faerben schreibleiste"; leiste.setAttribute("role", "toolbar"); leiste.setAttribute("aria-label", "Von Hand schreiben");
            leiste.innerHTML = '<div class="f-gruppe"><button type="button" data-w="stift">Stift</button><button type="button" data-w="marker">Marker</button><button type="button" data-w="radierer">Radierer</button></div>' +
                '<div class="f-gruppe"><button type="button" data-w="punkt" title="Mit einem Punkt zeigen">Zeigepunkt</button><button type="button" data-w="linie" title="Mit einer Linie zeigen, die wieder verschwindet">Zeigelinie</button></div>' +
                '<div class="f-gruppe" data-g="f"></div><div class="f-gruppe" data-g="d"></div>' +
                '<div class="f-gruppe"><button type="button" data-a="finger">Finger schreibt</button><button type="button" data-a="zurueck">Rückgängig</button><button type="button" data-a="leeren">Alles löschen</button><button type="button" data-a="fertig" class="haupt">Fertig</button></div>' +
                '<p class="h-hinweis" aria-live="polite" hidden></p>';
            document.body.appendChild(leiste);
            ZEIGER.beiWechsel(function (art) {   // auch mit den Knöpfen oben oder mit Escape: danach gilt wieder das letzte Schreibwerkzeug
                if (art) { if (!zeigt(werkzeug)) zuletzt = werkzeug; werkzeug = art; } else if (zeigt(werkzeug)) werkzeug = zuletzt;
                if (offen()) anzeigen();
            });
            leiste.addEventListener("click", function (e) {
                var k = e.target.closest("button"); if (!k) return; var d = k.dataset;
                if (d.w) { if (!zeigt(d.w)) werkzeug = d.w; ZEIGER.setzen(zeigt(d.w) ? d.w : "", blatt); }
                if (d.f) wahl[werkzeug].f = +d.f;
                if (d.d) wahl[werkzeug].d = +d.d;
                if (d.a === "finger") { nurStift = !nurStift; merker(nurStift ? "1" : "0"); finger = {}; }
                if (d.a === "zurueck") zurueck();
                if (d.a === "leeren") leeren();
                if (d.a === "fertig") { schliessen(); return; }
                anzeigen();
            });
        }
        function zeigt(w) { return w === "punkt" || w === "linie"; }
        function melden(x) { if (o.praes && HANDSCHRIFT.fern.hinweis !== x) { HANDSCHRIFT.fern.hinweis = x; gemeldet("stift"); } if (!leiste) return; var p = leiste.querySelector(".h-hinweis"); p.textContent = x; p.hidden = !x; }
        function anzeigen() {
            flaeche.classList.toggle("rollen", nurStift);
            if (o.praes) { gemeldet("stift"); return; }
            var an = function (e, x) { e.setAttribute("aria-pressed", x ? "true" : "false"); }, w = wahl[werkzeug], g = function (n) { return leiste.querySelector("[data-g=" + n + "]"); };
            [].forEach.call(leiste.querySelectorAll("[data-w]"), function (k) { an(k, k.dataset.w === werkzeug); });
            g("f").hidden = g("d").hidden = !w;
            if (w) {
                g("f").innerHTML = FARBEN[werkzeug].map(function (x, i) { return '<button type="button" class="f-farbe" data-f="' + i + '" title="' + x[1] + '" aria-label="' + x[1] + '" aria-pressed="' + (w.f === i) + '" style="background:' + x[0] + '"></button>'; }).join("");
                g("d").innerHTML = DICKEN[werkzeug].map(function (x, i) { return '<button type="button" data-d="' + i + '" aria-pressed="' + (w.d === i) + '">' + x[1] + "</button>"; }).join("");
            }
            var fi = leiste.querySelector("[data-a=finger]"); fi.hidden = !navigator.maxTouchPoints; an(fi, !nurStift);
            leiste.querySelector("[data-a=zurueck]").disabled = !verlauf.length;
            leiste.querySelector("[data-a=leeren]").disabled = !anker.some(function (a) { return a.da && stand[a.key] && stand[a.key].striche.length; });
            document.body.style.setProperty("--leiste", leiste.offsetHeight + 32 + "px");
        }
    }
    return { start: start, fern: null };
})();
