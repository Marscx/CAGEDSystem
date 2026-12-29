// =============================================================================
// Live zuschauen (live.html): zeigt das Blatt aus der Präsentation des Baukastens, mit Handschrift und Zeiger
// =============================================================================
// Fragt live.php laufend, was neu ist. Gezeichnet wird das Blatt von blatt.html in einem Rahmen (live=1).
// Bilder aus der Präsentation bleiben nur im Arbeitsspeicher (LIVEBILDER) und sind nach dem Schliessen weg.

var LIVEBILDER = {};
(function () {
    "use strict";
    var $ = function (id) { return document.getElementById(id); };
    var raum = "", seit = 0, werte = {}, rahmen = null, gezeigt = "", lauf = 0, fehler = 0, ich = BILDER.neueId(), zeiger = ZEIGER.bild($("zeiger")), f = 1, x0 = 0, y0 = 0, uhr, wach;

    function warte(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function sauber(t) { return t.toUpperCase().replace(/[^0-9A-Z]/g, ""); }

    function verbinden(code) {
        raum = sauber(code); seit = 0; werte = {}; gezeigt = ""; fehler = 0;
        if (raum.length !== 6) { ende("Der Code hat sechs Zeichen."); return; }
        $("meldung").textContent = "Verbinde …"; fragen(raum);
    }
    function ende(text) { raum = ""; lauf++; if (rahmen) rahmen.remove(); rahmen = null; LIVEBILDER = {}; $("blaetter").textContent = ""; zeiger({ punkt: null, linien: [] }); $("buehne").hidden = true; $("eingang").hidden = false; $("meldung").textContent = text; }
    function fragen(r) {
        if (r !== raum) return;
        fetch("live.php?a=lesen&raum=" + r + "&seit=" + seit + "&ich=" + ich, { cache: "no-store" }).then(function (a) {
            if (a.status === 404) { var schon = seit > 0; if (r === raum) ende(schon ? "Die Präsentation ist zu Ende." : "Diesen Code gibt es nicht. Ist er richtig abgeschrieben?"); return null; }
            if (!a.ok) throw new Error("Server " + a.status); return a.json();
        }).then(function (x) {
            if (!x || r !== raum) return; fehler = 0; $("stoerung").hidden = true;
            if (!seit) { $("eingang").hidden = true; $("buehne").hidden = false; history.replaceState(null, "", "#" + r); wachBleiben(); rege(); }
            seit = Math.max(x.seit, 1); aufnehmen(x.werte); return x.wartet || Object.keys(x.werte).length ? warte(15) : warte(400);
        }).then(function () { fragen(r); }).catch(function (e) {
            console.error(e); if (r !== raum) return;
            if (++fehler > 2) { $("stoerung").textContent = $("meldung").textContent = "Verbindung unterbrochen. Ich versuche es weiter."; $("stoerung").hidden = false; }
            setTimeout(function () { fragen(r); }, Math.min(5000, 500 * fehler));
        });
    }
    function aufnehmen(neu) {
        var hand = {};
        Object.keys(neu).forEach(function (n) {
            werte[n] = neu[n];
            if (n.slice(0, 5) === "bild:" && BILDER.gueltig(neu[n])) LIVEBILDER[n.slice(5)] = neu[n];
            if (n.slice(0, 5) === "hand:") hand[n.slice(5)] = 1;
        });
        if (neu.strich) hand[neu.strich.key] = 1; else if ("strich" in neu && aufnehmen.zuletzt) hand[aufnehmen.zuletzt] = 1;
        if ("strich" in neu) aufnehmen.zuletzt = neu.strich ? neu.strich.key : "";
        if ("blatt" in neu && neu.blatt !== gezeigt) laden(neu.blatt); else if (rahmen) schreiben(rahmen, Object.keys(hand));
        if ("sicht" in neu) einpassen();
        if ("zeiger" in neu || "sicht" in neu) zeigen();
    }
    function laden(a) {   // neues Blatt unsichtbar laden, dann austauschen
        var nr = ++lauf, r = document.createElement("iframe"), mal = 0; gezeigt = a; r.title = "Blatt"; r.style.visibility = "hidden"; $("blaetter").appendChild(r);
        r.addEventListener("load", function warten() {
            if (nr !== lauf) { r.remove(); return; }
            var d = r.contentDocument; if (!d.body.classList.contains("fertig") && mal++ < 300) { setTimeout(warten, 40); return; }
            schreiben(r, Object.keys(werte).filter(function (n) { return n.slice(0, 5) === "hand:"; }).map(function (n) { return n.slice(5); }).concat(werte.strich ? werte.strich.key : []));
            r.style.height = Math.max(1123, d.getElementById("blatt").scrollHeight) + "px"; r.style.visibility = "";
            [].slice.call($("blaetter").children).forEach(function (x) { if (x !== r) x.remove(); }); rahmen = r;
        });
        r.src = "blatt.html?vorschau=1&praes=1&live=1&n=" + nr + "#" + String(a);
    }
    function schreiben(r, keys) {   // Handschrift eines Ankers; der Strich, der gerade entsteht, kommt dazu
        var h = r.contentWindow.HANDSCHRIFT && r.contentWindow.HANDSCHRIFT.fern; if (!h) return;
        keys.forEach(function (k) {
            var l = (werte["hand:" + k] || []).concat(werte.strich && werte.strich.key === k ? werte.strich.s : []);
            if (!l.length || BILDER.gueltigeStriche({ id: "0000000000", striche: l })) h.setzen(k, l);
        });
    }
    function einpassen() {
        var s = werte.sicht, w = innerWidth, h = innerHeight; if (!Array.isArray(s) || !(s[2] > 0) || !(s[3] > 0)) return;
        f = Math.min(w / s[2], h / s[3]); x0 = (w - s[2] * f) / 2 - s[0] * f; y0 = (h - s[3] * f) / 2 - s[1] * f;
        $("blaetter").style.transform = "translate(" + x0 + "px," + y0 + "px) scale(" + f + ")";
    }
    function zeigen() {
        var z = werte.zeiger, p = function (q) { return [q[0] * f + x0, q[1] * f + y0]; }; if (!z) return;
        zeiger({ punkt: z.punkt && p(z.punkt), linien: (z.linien || []).map(function (l) { return l.map(p); }) });
    }

    // ---------- Vollbild, Bildschirm wach halten ----------
    function rege() { $("buehne").classList.remove("ruhig"); clearTimeout(uhr); uhr = setTimeout(function () { $("buehne").classList.add("ruhig"); }, 3000); }
    function wachBleiben() { if (navigator.wakeLock && document.visibilityState === "visible" && raum) navigator.wakeLock.request("screen").then(function (w) { wach = w; }).catch(function () { }); }
    var wurzel = document.documentElement, voll = wurzel.requestFullscreen || wurzel.webkitRequestFullscreen; $("voll").hidden = !voll;
    $("voll").addEventListener("click", function () { if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { var p = voll.call(wurzel); if (p && p.catch) p.catch(function () { }); } });
    ["pointermove", "pointerdown", "keydown"].forEach(function (n) { document.addEventListener(n, rege); });
    document.addEventListener("visibilitychange", wachBleiben);
    window.addEventListener("resize", function () { einpassen(); zeigen(); });
    window.addEventListener("hashchange", function () { var c = sauber(location.hash.slice(1)); if (c && c !== raum) verbinden(c); });
    $("form").addEventListener("submit", function (e) { e.preventDefault(); verbinden($("code").value); });
    if (location.hash.length > 1) { $("code").value = location.hash.slice(1); verbinden(location.hash.slice(1)); } else $("code").focus();
})();
