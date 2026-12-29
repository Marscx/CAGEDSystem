// =============================================================================
// Präsentieren (baukasten.html, Knopf «Präsentieren»): nur das Blatt, gross, mit schwebenden Werkzeugen
// =============================================================================
// Für den Unterricht mit gespiegeltem iPad. Das Blatt ist die gewohnte Vorschau, sie füllt den ganzen Bildschirm.
//   Leiste: Hand, Punkt, Linie, Stift, Marker, Radierer, Rückgängig, Grösse, Blättern, Module, Vollbild, Beenden.
//           Sie lässt sich am Griff verschieben und zu einem kleinen Knopf einklappen.
//   Module: das Bedienfeld des Baukastens (.links) als schwebendes Fenster.
//   Hand:   ein Finger rollt, zwei Finger vergrössern, ein Tipp auf ein Modul zeigt es bildschirmfüllend.
//           Ist das Fenster «Module» offen, wählt der Tipp das Modul zum Bearbeiten.
// Geschrieben wird in der Vorschau selbst (handschrift.js, «fern»), gezeigt mit zeiger.js.
//
// baukasten.js ruft auf:  PRAES.start({ rahmen, neuLaden, oeffnen, zurueck })
//   PRAES.an()             läuft die Präsentation?
//   PRAES.neuesBlatt()     nach jedem Neuzeichnen der Vorschau
//   PRAES.einpassen()      setzt Grösse und Lage

var PRAES = (function () {
    "use strict";
    var BREIT = 794, SEITE = 1123, RAND = 45, ORT = "baukasten-praes-ort";   // A4 in Pixeln; RAND: 12 mm weisser Rand des Blatts
    var ICON = {
        griff: "M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01",
        hand: "M8 12V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-4.5a1.5 1.5 0 0 1 3 0V12m0-2.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.7-2.3L4.4 14a1.6 1.6 0 0 1 2.4-2.1L8 13",
        punkt: "M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM12 3v2M12 19v2M3 12h2M19 12h2",
        linie: "M4 15c1-7 7-10 12-8s4 9-2 10-8-4-4-6",
        stift: "M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1zM14.5 6.5l3 3",
        marker: "M9 14l-2 2v2h4l2-2M9 14l7.5-9.5 4 3.5L13 16l-4-2zM4 21h16",
        radierer: "M8.5 19L4 14.5a1.5 1.5 0 0 1 0-2L12 4.5a1.5 1.5 0 0 1 2 0L19 9.5a1.5 1.5 0 0 1 0 2L11.5 19zM8 8.5l6.5 6.5M8.5 19H20",
        zurueck: "M9 5L4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3",
        kleiner: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20M7.5 10.5h6",
        groesser: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20M7.5 10.5h6M10.5 7.5v6",
        seite: "M6 3h12v18H6zM9 7h6M9 11h6M9 15h6",
        breite: "M3 4v16M21 4v16M7 12h10M9.5 9L6.5 12l3 3M14.5 9l3 3-3 3",
        vor: "M15 5l-7 7 7 7", nach: "M9 5l7 7-7 7",
        module: "M4 4h7v7H4zM13 13h7v7h-7zM4 13h7v7H4zM16.5 4v7M13 7.5h7",
        live: "M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8",
        voll: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
        klein: "M6 12h12", ende: "M6 6l12 12M18 6L6 18"
    };
    var o = null, box, hoehe, leiste, hand, links, laeuft = false, werkzeug = "hand", wahl = { stift: { f: 1, d: 1 }, marker: { f: 0, d: 1 } };
    var f = 1, sicht = { art: "breite", modul: -1 }, wach = null, hoerer = [];

    function icon(n) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="' + (n === "griff" ? 3 : 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICON[n] + '"/></svg>'; }
    function speicher(k, x) { try { if (x === undefined) return localStorage.getItem(k); localStorage.setItem(k, x); } catch (e) { return null; } }
    function rufen() { hoerer.forEach(function (h) { h(); }); }
    function fern() { var r = o.rahmen(); try { return r && r.contentWindow.HANDSCHRIFT && r.contentWindow.HANDSCHRIFT.fern || null; } catch (e) { return null; } }

    // ---------- Beginnen und beenden ----------
    function start(x) {
        o = x; box = document.getElementById("vorschau"); links = document.querySelector(".links");
        document.getElementById("praesentieren").addEventListener("click", beginnen);
        window.addEventListener("resize", function () { if (laeuft) { einpassen(); platzieren(); } });
        document.addEventListener("visibilitychange", wachBleiben);
        if (/[?&]praes=1/.test(location.search)) beginnen();
    }
    function beginnen() {
        if (laeuft) return; laeuft = true; werkzeug = "hand"; sicht = { art: "breite", modul: -1 };
        ZEIGER.setzen(""); ZEIGER.rollen = function () { };   // zwei Finger: siehe kneifen()
        document.body.classList.add("praes"); adresse(true);
        if (!leiste) bauen();
        leiste.hidden = false; links.scrollTop = 0; box.appendChild(hand); platzieren(); fenster(false); anzeigen(); wachBleiben(); o.neuLaden();
    }
    function beenden() {
        if (!laeuft) return; laeuft = false; ZEIGER.setzen(""); ZEIGER.rollen = null;
        document.body.classList.remove("praes", "praes-module"); adresse(false); leiste.hidden = true; hand.remove();
        box.classList.remove("praes-platz"); if (document.fullscreenElement || document.webkitFullscreenElement) vollbild();
        if (hoehe) hoehe.style.width = ""; links.removeAttribute("style"); wachBleiben(); o.neuLaden(); rufen();
    }
    function adresse(an) {   // nach dem Neuladen der Seite geht es am gleichen Ort weiter
        var p = new URLSearchParams(location.search); if (an) p.set("praes", "1"); else p.delete("praes");
        history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : "") + location.hash);
    }
    function wachBleiben() {   // Bildschirm nicht abschalten
        if (!laeuft) { if (wach) wach.release().catch(function () { }); wach = null; return; }
        if (navigator.wakeLock && document.visibilityState === "visible") navigator.wakeLock.request("screen").then(function (w) { if (laeuft) wach = w; else w.release(); }).catch(function () { });
    }

    // ---------- Grösse und Lage ----------
    function neuesBlatt() {
        var r = o.rahmen(), x = fern(); if (!r) return;
        if (x) x.melden = function (art) { if (art === "stift") anzeigen(); rufen(); };
        kneifen(r.contentDocument, function (t) { var k = r.getBoundingClientRect(); return [k.left + t.clientX * f, k.top + t.clientY * f]; });
        if (sicht.art === "modul" && !rechteck(sicht.modul)) sicht = { art: "breite", modul: -1 };
        werkzeugSetzen(); rufen();
    }
    function groesse(x) {   // Lage bleibt, wie sie ist
        var r = o.rahmen(); if (!r) return; f = Math.max(0.3, Math.min(5, x)); hoehe = r.parentNode;
        r.style.height = r.dataset.h + "px"; r.style.transform = "scale(" + f + ")";
        hoehe.style.width = Math.ceil(BREIT * f) + "px"; hoehe.style.height = Math.ceil(r.dataset.h * f) + "px";
    }
    function einpassen() {
        var w = box.clientWidth, h = box.clientHeight, m;
        box.classList.toggle("praes-platz", sicht.art !== "seite");
        if (sicht.art === "frei") { groesse(f); return; }
        if (sicht.art === "seite") { var s = Math.round(box.scrollTop / (SEITE * f)); groesse(Math.min(w / BREIT, h / SEITE)); if (sicht.neu) box.scrollTop = s * SEITE * f; }
        else if (sicht.art === "modul" && (m = rechteck(sicht.modul))) {
            groesse(Math.min(4, (w - 48) / m.w, (h - 48) / m.h)); if (sicht.neu) hin(m.x + m.w / 2, m.y + m.h / 2);
        } else { var y = box.scrollTop / f; groesse(w / (BREIT - 2 * RAND + 36)); if (sicht.neu) { box.scrollTop = y * f; box.scrollLeft = (BREIT * f - w) / 2; } }
        if (!sicht.fertig) { box.scrollLeft = Math.max(0, box.scrollLeft || (sicht.art === "breite" ? (BREIT * f - w) / 2 : 0)); sicht.fertig = true; }
        sicht.neu = false; rufen();
    }
    function ansehen(art, modul) { sicht = { art: art, modul: modul === undefined ? -1 : modul, neu: true, fertig: true }; einpassen(); anzeigen(); }
    function links0() { return Math.max(0, (box.clientWidth - BREIT * f) / 2); }   // schmaler als der Bildschirm: Blatt steht in der Mitte
    function hin(x, y) { box.scrollLeft = x * f - box.clientWidth / 2; box.scrollTop = y * f - box.clientHeight / 2; }
    function zoom(faktor, x, y) {   // der Punkt (x, y) auf dem Bildschirm bleibt stehen
        var r = box.getBoundingClientRect(), px, py;
        if (x === undefined) { x = r.left + r.width / 2; y = r.top + r.height / 2; }
        px = (x - r.left + box.scrollLeft - links0()) / f; py = (y - r.top + box.scrollTop) / f;
        sicht = { art: "frei", modul: -1, fertig: true }; box.classList.add("praes-platz"); groesse(f * faktor);
        box.scrollLeft = px * f + links0() - (x - r.left); box.scrollTop = py * f - (y - r.top); anzeigen(); rufen();
    }
    function rechteck(i) {   // wirklich bedruckter Bereich eines Moduls: Bilder und Text, ohne den leeren Rest der Zeile
        var r = o.rahmen(), d = r && r.contentDocument, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; if (!d) return null;
        var dazu = function (k) { if (k.width < 1 || k.height < 1) return; x0 = Math.min(x0, k.left); y0 = Math.min(y0, k.top); x1 = Math.max(x1, k.right); y1 = Math.max(y1, k.bottom); };
        [].forEach.call(d.querySelectorAll('[data-modul="' + i + '"]'), function (m) {
            var w = d.createTreeWalker(m, 4), n, g = d.createRange();
            while ((n = w.nextNode())) if (n.data.trim() && !n.parentNode.closest("svg, style")) { g.selectNodeContents(n); [].forEach.call(g.getClientRects(), dazu); }
            [].forEach.call(m.querySelectorAll("svg, img, .notizfeld"), function (e) { if (!e.parentNode.closest("svg")) dazu(e.getBoundingClientRect()); });
        });
        return x1 < x0 ? null : { x: x0 - 6, y: y0 - 6, w: x1 - x0 + 12, h: y1 - y0 + 12 };
    }
    function moduleAufBlatt() {
        var r = o.rahmen(), l = []; if (r) [].forEach.call(r.contentDocument.querySelectorAll(".modul[data-modul]"), function (m) { var i = +m.dataset.modul; if (l.indexOf(i) < 0 && rechteck(i)) l.push(i); }); return l;
    }
    function blaettern(d) {
        if (sicht.art === "modul") { var l = moduleAufBlatt(), i = l.indexOf(sicht.modul) + d; if (l[i] !== undefined) ansehen("modul", l[i]); return; }
        if (sicht.art === "seite") { box.scrollTop = (Math.round(box.scrollTop / (SEITE * f)) + d) * SEITE * f; return; }
        box.scrollBy({ top: d * box.clientHeight * 0.8, behavior: "smooth" });
    }

    // ---------- Zwei Finger: rollen und vergrössern ----------
    function kneifen(ziel, ort) {
        var v = null;
        var lage = function (e) {
            var t = e.touches; if (!laeuft || t.length !== 2 || t[0].touchType === "stylus" || t[1].touchType === "stylus") return null;
            var a = ort(t[0]), b = ort(t[1]); return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1 };
        };
        ziel.addEventListener("touchstart", function (e) { v = lage(e); if (v) { v.d0 = v.d; v.zoomt = false; if (e.cancelable) e.preventDefault(); } }, { passive: false });
        ziel.addEventListener("touchmove", function (e) {
            var n = lage(e); if (!n || !v) return; if (e.cancelable) e.preventDefault();
            n.d0 = v.d0; n.zoomt = v.zoomt || Math.abs(n.d / v.d0 - 1) > 0.1;   // kleine Unterschiede beim Rollen nicht als Vergrössern werten
            box.scrollLeft += v.x - n.x; box.scrollTop += v.y - n.y; if (n.zoomt) zoom(n.d / (v.zoomt ? v.d : n.d), n.x, n.y);
            v = n;
        }, { passive: false });
        ["touchend", "touchcancel"].forEach(function (x) { ziel.addEventListener(x, function () { v = null; }); });
    }
    function getippt(e) {
        var r = o.rahmen(); if (!r) return; var k = r.getBoundingClientRect(), el = r.contentDocument.elementFromPoint((e.clientX - k.left) / f, (e.clientY - k.top) / f), m = el && el.closest("[data-modul]");
        if (document.body.classList.contains("praes-module")) { if (m) o.oeffnen(+m.dataset.modul); return; }
        if (sicht.art === "modul") ansehen("breite"); else if (m && rechteck(+m.dataset.modul)) ansehen("modul", +m.dataset.modul);
    }

    // ---------- Werkzeuge ----------
    function schreibt(w) { return w === "stift" || w === "marker" || w === "radierer"; }
    function werkzeugSetzen() {
        var x = fern(); hand.hidden = werkzeug !== "hand";
        ZEIGER.setzen(werkzeug === "punkt" || werkzeug === "linie" ? werkzeug : "", box);
        if (x) { if (schreibt(werkzeug)) x.an(werkzeug, wahl[werkzeug]); else x.aus(); }
        anzeigen();
    }
    function fenster(an) { document.body.classList.toggle("praes-module", an); if (o) o.markieren(); anzeigen(); }
    function vollbild() {
        var d = document, e = d.documentElement;
        if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
        else { var p = (e.requestFullscreen || e.webkitRequestFullscreen).call(e); if (p && p.catch) p.catch(function () { }); }
    }
    function bauen() {
        hand = document.createElement("div"); hand.className = "praes-hand"; hand.addEventListener("click", getippt);
        kneifen(hand, function (t) { return [t.clientX, t.clientY]; }); kneifen(box, function (t) { return [t.clientX, t.clientY]; });
        box.addEventListener("wheel", function (e) { if (laeuft && e.ctrlKey) { e.preventDefault(); zoom(Math.exp(-e.deltaY / 200), e.clientX, e.clientY); } }, { passive: false });   // Trackpad: zwei Finger spreizen
        box.addEventListener("scroll", function () { if (laeuft) rufen(); }, { passive: true });
        var k = function (n, name, art) { return '<button type="button" data-' + (art || "a") + '="' + n + '" title="' + name + '" aria-label="' + name + '">' + icon(n) + "</button>"; };
        leiste = document.createElement("div"); leiste.className = "praes-leiste"; leiste.setAttribute("role", "toolbar"); leiste.setAttribute("aria-label", "Präsentieren");
        leiste.innerHTML = '<button type="button" class="praes-knopf" title="Werkzeuge zeigen" aria-label="Werkzeuge zeigen">' + icon("stift") + "</button>" +
            '<div class="praes-zeile"><span class="praes-griff" title="Verschieben">' + icon("griff") + "</span>" +
            k("hand", "Hand: rollen und Modul antippen", "w") + k("punkt", "Mit einem Punkt zeigen", "w") + k("linie", "Mit einer Linie zeigen", "w") + "<i></i>" +
            k("stift", "Stift", "w") + k("marker", "Marker", "w") + k("radierer", "Radierer", "w") + k("zurueck", "Rückgängig") + "<i></i>" +
            k("kleiner", "Kleiner") + k("groesser", "Grösser") + k("breite", "Volle Breite") + k("seite", "Ganze Seite") + k("vor", "Zurückblättern") + k("nach", "Weiterblättern") + "<i></i>" +
            k("module", "Module zum Bauen") + (window.LIVE ? k("live", "Live auf anderen Geräten zeigen") : "") + k("voll", "Vollbild") + k("klein", "Werkzeuge verstecken") + k("ende", "Präsentation beenden") + "</div>" +
            '<div class="praes-zeile praes-farben" hidden></div><p class="praes-hinweis" aria-live="polite" hidden></p>';
        document.body.appendChild(leiste);
        if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) leiste.querySelector("[data-a=voll]").hidden = true;
        leiste.addEventListener("click", function (e) {
            var b = e.target.closest("button"), d = b && b.dataset, x = fern(); if (!b || ziehen.gerade) return;
            if (b.matches(".praes-knopf")) einklappen(false);
            if (d.w) { werkzeug = d.w; werkzeugSetzen(); }
            if (d.f || d.d) { if (d.f) wahl[werkzeug].f = +d.f; else wahl[werkzeug].d = +d.d; werkzeugSetzen(); }
            if (d.a === "finger" && x) { x.finger(!x.finger()); anzeigen(); }
            if (d.a === "zurueck" && !(x && x.zurueck())) o.zurueck();
            if (d.a === "kleiner") zoom(1 / 1.25);
            if (d.a === "groesser") zoom(1.25);
            if (d.a === "breite" || d.a === "seite") ansehen(d.a);
            if (d.a === "vor") blaettern(-1);
            if (d.a === "nach") blaettern(1);
            if (d.a === "module") fenster(!document.body.classList.contains("praes-module"));
            if (d.a === "voll") vollbild();
            if (d.a === "klein") einklappen(true);
            if (d.a === "ende") beenden();
        });
        ziehen(leiste, function (e) { return e.target.closest(".praes-griff, .praes-knopf"); }, function (x, y) { leiste.dataset.x = x; leiste.dataset.y = y; speicher(ORT, JSON.stringify([x, y])); platzieren(); });
        try { var p = JSON.parse(speicher(ORT)); if (p && isFinite(p[0]) && isFinite(p[1])) { leiste.dataset.x = p[0]; leiste.dataset.y = p[1]; } } catch (e) { }
        // Kopf des schwebenden Fensters
        var kopf = document.createElement("div"); kopf.className = "praes-kopf"; kopf.innerHTML = '<span class="praes-griff">' + icon("griff") + '</span><b>Module</b><button type="button" aria-label="Module verstecken" title="Module verstecken">' + icon("ende") + "</button>";
        kopf.querySelector("button").addEventListener("click", function () { fenster(false); }); links.insertBefore(kopf, links.firstChild);
        ziehen(links, function (e) { return laeuft && e.target.closest(".praes-kopf") && !e.target.closest("button"); }, function (x, y) {
            links.style.left = Math.max(0, Math.min(1 - links.offsetWidth / innerWidth, x - links.offsetWidth / 2 / innerWidth)) * 100 + "%"; links.style.top = Math.max(0, Math.min(0.7, y)) * 100 + "%";
        }, true);
        ZEIGER.beiWechsel(function (art) { if (laeuft && !art && (werkzeug === "punkt" || werkzeug === "linie")) { werkzeug = "hand"; hand.hidden = false; anzeigen(); } });   // Escape
    }
    function einklappen(ja) { leiste.classList.toggle("klein", ja); platzieren(); }
    // x, y: Mitte der Leiste (oben beim Fenster) als Anteil des Bildschirms, damit sie nach dem Drehen am gleichen Ort ist
    function ziehen(el, darf, setzen, oben) {
        var z = null;
        el.addEventListener("pointerdown", function (e) { if (!darf(e)) return; var r = el.getBoundingClientRect(); z = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: r.left + r.width / 2 - e.clientX, dy: (oben ? r.top : r.top + r.height / 2) - e.clientY, weit: false }; });
        window.addEventListener("pointermove", function (e) {
            if (!z || z.id !== e.pointerId) return; if (!z.weit && Math.hypot(e.clientX - z.x, e.clientY - z.y) < 6) return;
            if (!z.weit) { z.weit = true; try { el.setPointerCapture(e.pointerId); } catch (x) { } } ziehen.gerade = true;
            setzen((e.clientX + z.dx) / innerWidth, (e.clientY + z.dy) / innerHeight);
        });
        ["pointerup", "pointercancel"].forEach(function (n) { window.addEventListener(n, function (e) { if (!z || z.id !== e.pointerId) return; z = null; setTimeout(function () { ziehen.gerade = false; }); }); });
    }
    function platzieren() {
        var w = leiste.offsetWidth, h = leiste.offsetHeight, x = +(leiste.dataset.x || 0.5) * innerWidth, y = +(leiste.dataset.y || 0.94) * innerHeight;
        leiste.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + "px"; leiste.style.top = Math.max(8, Math.min(innerHeight - h - 8, y - h / 2)) + "px";
    }
    function anzeigen() {
        if (!leiste) return; var an = function (e, x) { if (e) e.setAttribute("aria-pressed", x ? "true" : "false"); }, x = fern(), farben = leiste.querySelector(".praes-farben"), w = wahl[werkzeug];
        [].forEach.call(leiste.querySelectorAll("[data-w]"), function (b) { an(b, b.dataset.w === werkzeug); });
        an(leiste.querySelector("[data-a=breite]"), sicht.art === "breite"); an(leiste.querySelector("[data-a=seite]"), sicht.art === "seite");
        an(leiste.querySelector("[data-a=module]"), document.body.classList.contains("praes-module"));
        leiste.querySelector(".praes-knopf").innerHTML = icon(werkzeug);
        farben.hidden = !schreibt(werkzeug) || !x;
        if (!farben.hidden) farben.innerHTML = (w ? x.FARBEN[werkzeug].map(function (c, i) { return '<button type="button" class="f-farbe" data-f="' + i + '" title="' + c[1] + '" aria-label="' + c[1] + '" aria-pressed="' + (w.f === i) + '"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="' + c[0] + '"/></svg></button>'; }).join("") + "<i></i>" +
            x.DICKEN[werkzeug].map(function (c, i) { return '<button type="button" data-d="' + i + '" aria-pressed="' + (w.d === i) + '">' + c[1] + "</button>"; }).join("") : "") +
            (navigator.maxTouchPoints ? "<i></i>" + '<button type="button" data-a="finger" aria-pressed="' + x.finger() + '">Finger schreibt</button>' : "");
        var p = leiste.querySelector(".praes-hinweis"), t = x && x.hinweis || ""; p.textContent = t; p.hidden = !t;
        platzieren();
    }
    return {
        start: start, an: function () { return laeuft; }, neuesBlatt: neuesBlatt, einpassen: einpassen, anzeigen: anzeigen, beiWechsel: function (h) { hoerer.push(h); },
        fensterOffen: function () { return document.body.classList.contains("praes-module"); },
        ausschnitt: function () { return { x: (box.scrollLeft - links0()) / f, y: box.scrollTop / f, w: box.clientWidth / f, h: box.clientHeight / f, rand: -links0() / f }; },   // sichtbarer Teil in Massen des Papiers
        leiste: function () { return leiste; }, icon: icon, fern: fern
    };
})();
