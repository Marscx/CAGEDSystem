// =============================================================================
// Zeigen auf dem Blatt (Baukasten-Vorschau und blatt.html): Punkt oder Linie, die wieder verschwindet
// =============================================================================
// Über dem Blatt liegt eine durchsichtige Fläche, solange das Zeigen an ist. Gespeichert und gedruckt wird nichts.
//   Punkt: folgt der Maus und dem Stift; mit dem Finger bleibt er nach dem Loslassen noch kurz stehen.
//   Linie: bleibt nach dem Absetzen kurz stehen und verblasst dann. Wer vorher weiterzeichnet, behält alles bis zum Schluss.
// Ein Finger zeigt, zwei Finger rollen. Liegt der Stift auf, zählt die Hand daneben nicht.
//
// ZEIGER.setzen(art, ort)   art: "punkt", "linie" oder "" (aus); ort: Element, auf dem gezeigt wird
// ZEIGER.knoepfe(box, ort)  zwei Knöpfe; nochmals tippen oder Escape schaltet aus
// ZEIGER.beiWechsel(fn)     fn(art) nach jedem Wechsel (Schreibleiste in handschrift.js)

var ZEIGER = (function () {
    "use strict";
    var NS = "http://www.w3.org/2000/svg", BLEIBT = 1500, VERBLASST = 700;   // Millisekunden
    var art = "", flaeche = null, svg = null, punkt = null, spur = null, strich = null, finger = {}, stiftZeit = 0, uhrPunkt, melden = [], gezeichnet = [], punktLage = null;

    function neu(name, klasse, in_) { var e = document.createElementNS(NS, name); e.setAttribute("class", klasse); in_.appendChild(e); return e; }

    function setzen(x, ort) {
        if (x === art && (!x || flaeche.parentNode === ort)) return;
        if (flaeche) { clearTimeout(uhrPunkt); if (spur) clearTimeout(spur.uhr); flaeche.remove(); }
        flaeche = svg = punkt = spur = strich = null; finger = {}; art = x;
        document.removeEventListener("keydown", taste);
        if (x) {
            flaeche = document.createElement("div"); flaeche.className = "zeiger-flaeche"; svg = neu("svg", "", flaeche); svg.setAttribute("aria-hidden", "true");
            punkt = neu("g", "zeiger-punkt weg", svg); neu("circle", "hof", punkt).setAttribute("r", 24); neu("circle", "kern", punkt).setAttribute("r", 7);
            flaeche.addEventListener("pointerdown", unten); flaeche.addEventListener("pointermove", bewegt); flaeche.addEventListener("pointerup", oben); flaeche.addEventListener("pointercancel", oben);
            flaeche.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch" && !strich) punktWeg(0); });
            ["touchstart", "touchmove"].forEach(function (n) { flaeche.addEventListener(n, function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false }); });   // Safari würde sonst rollen
            flaeche.addEventListener("contextmenu", function (e) { e.preventDefault(); });
            ort.appendChild(flaeche); document.addEventListener("keydown", taste);
        }
        punktLage = null; melden.forEach(function (f) { f(art); }); neues();
    }
    function neues() { gezeichnet.forEach(function (f) { f(); }); }
    function taste(e) { if (e.key === "Escape") setzen(""); }

    function lage(e) { var r = flaeche.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 10) / 10, Math.round((e.clientY - r.top) * 10) / 10]; }
    function punktZeigen(e) { var p = lage(e); clearTimeout(uhrPunkt); punkt.setAttribute("transform", "translate(" + p[0] + " " + p[1] + ")"); punkt.classList.remove("weg"); punktLage = p; neues(); }
    function punktWeg(ms) { var p = punkt; clearTimeout(uhrPunkt); uhrPunkt = setTimeout(function () { p.classList.add("weg"); if (punktLage) { punktLage = null; neues(); } }, ms); }

    function unten(e) {
        if (e.pointerType === "pen") { stiftZeit = Date.now(); finger = {}; if (strich && strich.touch) verwerfen(); }
        if (e.pointerType === "touch") {
            if (strich && !strich.touch || Date.now() - stiftZeit < 600) return;   // Hand neben dem Stift
            finger[e.pointerId] = { x: e.clientX, y: e.clientY };
            if (Object.keys(finger).length > 1) { verwerfen(); punktWeg(0); return; }
        }
        if (strich || e.button > 0) return;
        e.preventDefault(); try { flaeche.setPointerCapture(e.pointerId); } catch (x) { }
        strich = { id: e.pointerId, touch: e.pointerType === "touch", p: [], linien: [] };
        if (art === "punkt") { punktZeigen(e); return; }
        punktWeg(0);
        if (spur) clearTimeout(spur.uhr); else spur = { g: neu("g", "zeiger-spur", svg), uhr: 0, l: [] };
        spur.l.push(strich.p);
        strich.linien = [neu("path", "hof", spur.g), neu("path", "kern", spur.g)]; dazu(e); zeichnen();
    }
    function dazu(e) { var p = lage(e), l = strich.p, v = l[l.length - 1]; if (!v || Math.hypot(p[0] - v[0], p[1] - v[1]) >= 1) l.push(p); }
    function zeichnen() { var d = kurve(strich.p); strich.linien.forEach(function (x) { x.setAttribute("d", d); }); neues(); }
    function kurve(l) {   // durch die Mitten, damit schnelle Kreise rund bleiben
        var n = l.length, d = "M" + l[0].join(" ");
        for (var i = 1; i < n - 1; i++) d += "Q" + l[i].join(" ") + " " + (l[i][0] + l[i + 1][0]) / 2 + " " + (l[i][1] + l[i + 1][1]) / 2;
        d += n > 1 ? "L" + l[n - 1].join(" ") : "l.01 0";
        return d;
    }
    function bewegt(e) {
        if (e.pointerType === "pen") stiftZeit = Date.now();
        if (finger[e.pointerId]) {
            var k = Object.keys(finger), alt = finger[e.pointerId]; finger[e.pointerId] = { x: e.clientX, y: e.clientY };
            if (k.length > 1) { rollen((alt.x - e.clientX) / k.length, (alt.y - e.clientY) / k.length); return; }
        }
        if (!strich) { if (e.pointerType !== "touch") punktZeigen(e); return; }   // Maus oder Stift schwebt
        if (strich.id !== e.pointerId) return;
        if (art === "punkt") { punktZeigen(e); return; }
        var l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach(dazu); zeichnen();
    }
    function oben(e) {
        delete finger[e.pointerId];
        if (!strich || strich.id !== e.pointerId) return;
        strich = null;
        if (art === "punkt") { if (e.pointerType !== "mouse") punktWeg(900); return; }
        verblassen();
    }
    function verwerfen() { if (!strich) return; strich.linien.forEach(function (x) { x.remove(); }); if (spur) spur.l = spur.l.filter(function (l) { return l !== strich.p; }); strich = null; if (spur) verblassen(); }
    function verblassen() {
        var s = spur; clearTimeout(s.uhr);
        s.uhr = setTimeout(function () { s.g.classList.add("weg"); if (spur === s) { spur = null; neues(); } setTimeout(function () { s.g.remove(); }, VERBLASST); }, BLEIBT);
    }
    function rollen(x, y) {   // zuerst die Vorschau, an ihrem Ende die ganze Seite
        if (api.rollen) { api.rollen(x, y); return; }   // Präsentation: rollt und vergrössert selber
        var b = flaeche.parentNode, vorher = b.scrollTop; b.scrollTop += y; if (b.scrollTop === vorher) window.scrollBy(x, y);
    }

    function knoepfe(box, ort) {
        var l = [["punkt", "Punkt", "Mit einem Punkt zeigen"], ["linie", "Linie", "Mit einer Linie zeigen, die wieder verschwindet"]].map(function (x) {
            var b = document.createElement("button"); b.type = "button"; b.textContent = x[1]; b.title = x[2]; b.dataset.zeiger = x[0]; b.setAttribute("aria-label", x[2]); b.setAttribute("aria-pressed", "false");
            b.addEventListener("click", function () { setzen(art === x[0] ? "" : x[0], ort); }); box.appendChild(b); return b;
        });
        melden.push(function (a) { l.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.zeiger === a ? "true" : "false"); }); });
    }
    // Für Zuschauer (live.js): zeichnet, was ZEIGER.stand() auf dem anderen Gerät meldet
    function bild(ort) {
        var s = neu("svg", "", ort), p = neu("g", "zeiger-punkt weg", s), g = null; neu("circle", "hof", p).setAttribute("r", 24); neu("circle", "kern", p).setAttribute("r", 7);
        return function (x) {
            if (x.punkt) { if (p.classList.contains("weg")) { p.style.transition = "none"; p.style.transform = "translate(" + x.punkt[0] + "px," + x.punkt[1] + "px)"; p.getBoundingClientRect(); p.style.transition = ""; } p.style.transform = "translate(" + x.punkt[0] + "px," + x.punkt[1] + "px)"; }
            p.classList.toggle("weg", !x.punkt);
            if (!x.linien.length) { if (g) { var alt = g; g = null; alt.classList.add("weg"); setTimeout(function () { alt.remove(); }, VERBLASST); } return; }
            if (!g) g = neu("g", "zeiger-spur", s); g.textContent = "";
            x.linien.forEach(function (l) { if (!l.length) return; var d = kurve(l); neu("path", "hof", g).setAttribute("d", d); neu("path", "kern", g).setAttribute("d", d); });
        };
    }
    var api = { bild: bild, beiZeichnen: function (f) { gezeichnet.push(f); }, stand: function () { return { punkt: punktLage, linien: spur ? spur.l : [] }; }, setzen: setzen, knoepfe: knoepfe, beiWechsel: function (f) { melden.push(f); }, rollen: null };
    return api;
})();
