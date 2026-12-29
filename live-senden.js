// =============================================================================
// Live teilen (in der Präsentation des Baukastens): schickt Blatt, Ausschnitt, Handschrift und Zeiger an live.php
// =============================================================================
// Zuschauer öffnen live.html und geben den Code ein. Sie sehen nur das Blatt, nie die Werkzeuge.
// Es wird immer nur geschickt, was sich geändert hat, höchstens eine Anfrage aufs Mal.
// Code und Schlüssel stehen in sessionStorage: Nach dem Neuladen dieses Tabs geht es weiter.
// ZURZEIT AUS (Entscheid Marc, 30.12.2026). Einschalten: README, «Live teilen».

window.LIVE = true;   // praesentation.js zeigt dann den Knopf

(function () {
    "use strict";
    var MERKER = "baukasten-live", PAUSE = 60, LEBT = 4000;
    var raum = null, war = {}, unterwegs = false, nochmals = false, uhr = 0, puls = 0, zuschauer = 0, fehler = "", feld = null, knopf = null, blattVon = {};

    function merken(x) { try { if (x === undefined) return JSON.parse(sessionStorage.getItem(MERKER)); if (x) sessionStorage.setItem(MERKER, JSON.stringify(x)); else sessionStorage.removeItem(MERKER); } catch (e) { return null; } }
    function rufen(a, x) {
        return fetch("live.php?a=" + a + (raum ? "&raum=" + raum.raum : ""), { method: "POST", headers: { "Content-Type": "application/json", "X-Live": "1" }, body: JSON.stringify(x || {}) }).then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var f = new Error(j.fehler || "server"); f.code = r.status; throw f; } return j; });
        });
    }

    // ---------- Was soll gerade zu sehen sein? ----------
    function blatt() {   // Adresse des gezeigten Blatts ohne Handschrift; die geht einzeln, damit das Blatt nicht neu geladen werden muss
        var r = document.getElementById("rahmen"), a = r ? r.src.split("#")[1] || "" : ""; if (blattVon.a === a) return blattVon.x;
        var b = BAU.blattLesen(new URLSearchParams(a)); b.hand = b.bib = ""; b.module.forEach(function (m) { m.hand = ""; });
        var x = BAU.blattSchreiben(b); blattVon = { a: a, x: x }; return x;
    }
    function stand() {
        var x = {}, a = PRAES.ausschnitt(), z = ZEIGER.stand(), h = PRAES.fern(), r = function (v) { return Math.round(v * 10) / 10; }, k = a.w / document.getElementById("vorschau").clientWidth;
        x.blatt = blatt(); x.sicht = [r(a.x), r(a.y), r(a.w), r(a.h)];
        var p = function (q) { return [r(q[0] * k + a.rand), r(q[1] * k)]; };
        x.zeiger = { punkt: z.punkt && p(z.punkt), linien: z.linien.map(function (l) { return l.map(p); }) };
        if (h) { var s = h.stand(), t = h.strich(); Object.keys(s).forEach(function (n) { x["hand:" + n] = s[n]; }); x.strich = t && t.s.p.length ? { key: t.key, s: t.s } : null; }
        return x;
    }
    function gleich(n, a, b) { return n.slice(0, 5) === "hand:" ? a === b : JSON.stringify(a) === JSON.stringify(b); }   // Handschrift: Jede Änderung ergibt eine neue Liste

    function senden() {
        clearTimeout(uhr); uhr = 0; if (!raum || !PRAES.an() || !document.getElementById("rahmen")) return;
        if (unterwegs) { nochmals = true; return; }
        var jetzt = stand(), werte = {}, neu = {}, bilder = jetzt.blatt === war.blatt ? [] : BLATTDATEI.bildIds(jetzt.blatt).filter(function (id) { return !war["bild:" + id]; });
        Object.keys(jetzt).forEach(function (n) { if (!(n in war) ? jetzt[n] !== null : !gleich(n, war[n], jetzt[n])) werte[n] = neu[n] = jetzt[n]; });
        Object.keys(war).forEach(function (n) { if (n.slice(0, 5) === "hand:" && !(n in jetzt)) werte[n] = neu[n] = null; });
        if (werte.strich) werte.strich = JSON.parse(JSON.stringify(werte.strich)), neu.strich = werte.strich;   // wächst sonst unter der Hand weiter
        if (!Object.keys(werte).length && Date.now() - puls < LEBT) return;
        unterwegs = true; puls = Date.now(); var dieser = raum;
        bilder.reduce(function (reihe, id) {   // Bilder zuerst, eines nach dem anderen
            return reihe.then(function () { return BILDER.holen(id); }).then(function (b) {
                var w = {}; if (!BILDER.gueltig(b)) return; w["bild:" + id] = { id: b.id, daten: b.daten, b: b.b };
                return rufen("schreiben", { schluessel: dieser.schluessel, werte: w }).then(function () { war["bild:" + id] = true; }, function (f) { if (f.code !== 413) throw f; war["bild:" + id] = true; });   // zu gross: das Blatt zeigt dort einen Hinweis
            });
        }, Promise.resolve()).then(function () { return rufen("schreiben", { schluessel: dieser.schluessel, werte: werte }); }).then(function (x) {
            if (raum !== dieser) return; Object.keys(neu).forEach(function (n) { if (neu[n] === null) delete war[n]; else war[n] = neu[n]; });
            melden("", x.zuschauer); warten(nochmals ? PAUSE : 0);
        }).catch(function (f) {
            if (raum !== dieser) return;
            if (f.code === 404 || f.code === 403) { aufhoeren(); melden("Die Übertragung ist abgelaufen. Starte sie neu.", 0); return; }
            melden("Keine Verbindung. Ich versuche es weiter.", zuschauer); warten(1500);
        }).then(function () { unterwegs = false; });
    }
    function warten(ms) { nochmals = false; if (ms) { clearTimeout(uhr); uhr = setTimeout(senden, ms); } }
    function geaendert() { if (!raum) return; if (unterwegs) nochmals = true; else if (!uhr) uhr = setTimeout(senden, 25); }

    // ---------- Beginnen und beenden ----------
    function beginnen() {
        melden("Verbinde …", 0); war = {};
        rufen("neu").then(function (x) { raum = x; merken(x); melden("", 0); senden(); }).catch(function (f) { console.error(f); melden(f.message === "voll" ? "Der Server ist gerade ausgelastet. Versuche es später noch einmal." : "Das Teilen hat nicht geklappt. Ist das iPad mit dem Internet verbunden?", 0); });
    }
    function aufhoeren() { raum = null; war = {}; merken(null); clearTimeout(uhr); uhr = 0; }
    function beenden() { var x = raum; if (!x) return; rufen("ende", { schluessel: x.schluessel }).catch(function () { }); aufhoeren(); melden("", 0); }

    // ---------- Fenster mit Code und Link ----------
    function adresse(code) { return new URL("live.html" + (code ? "#" + raum.raum : ""), location.href).href.replace(/\?[^#]*/, ""); }
    function melden(t, n) {
        var neu = [t, n, raum && raum.raum].join("|"); fehler = t; zuschauer = n || 0; if (!feld || feld.dataset.stand === neu) return; feld.dataset.stand = neu;
        knopf.classList.toggle("sendet", !!raum); document.getElementById("praesentieren").textContent = raum ? "Präsentieren (live)" : "Präsentieren";
        feld.querySelector(".pl-code").textContent = raum ? raum.raum.slice(0, 3) + " " + raum.raum.slice(3) : "";
        feld.querySelector(".pl-an").hidden = !raum; feld.querySelector(".pl-aus").hidden = !!raum;
        feld.querySelector(".pl-zahl").textContent = zuschauer === 1 ? "1 Gerät schaut zu" : zuschauer ? zuschauer + " Geräte schauen zu" : "Noch schaut niemand zu";
        feld.querySelector(".pl-meldung").textContent = t; PRAES.anzeigen();
    }
    function bauen() {
        if (feld) return; var l = PRAES.leiste();
        knopf = l.querySelector("[data-a=live]"); feld = document.createElement("div"); feld.className = "praes-live"; feld.hidden = true;
        feld.innerHTML = '<div class="pl-aus"><p>Andere Geräte zeigen nur das Blatt, ohne deine Werkzeuge. Es läuft über deinen Server, bis du es beendest.</p><button type="button" data-l="an" class="hell">Live teilen</button></div>' +
            '<div class="pl-an" hidden><p>Am anderen Gerät öffnen: <b class="pl-adresse"></b></p><p class="pl-code" aria-label="Code"></p><p class="pl-zahl" aria-live="polite"></p>' +
            '<button type="button" data-l="link" class="hell">Link kopieren</button> <button type="button" data-l="aus">Beenden</button></div><p class="pl-meldung" aria-live="polite"></p>';
        l.insertBefore(feld, l.querySelector(".praes-zeile")); feld.querySelector(".pl-adresse").textContent = adresse().replace(/^https?:\/\//, "");
        knopf.addEventListener("click", function () { feld.hidden = !feld.hidden; knopf.setAttribute("aria-pressed", String(!feld.hidden)); PRAES.anzeigen(); });
        feld.addEventListener("click", function (e) {
            var b = e.target.closest("button"); if (!b) return;
            if (b.dataset.l === "an") beginnen();
            if (b.dataset.l === "aus") beenden();
            if (b.dataset.l === "link") { var u = adresse(true), ok = function () { b.textContent = "Kopiert ✓"; setTimeout(function () { b.textContent = "Link kopieren"; }, 1800); }; if (navigator.clipboard) navigator.clipboard.writeText(u).then(ok, function () { window.prompt("Link", u); }); else window.prompt("Link", u); }
        });
    }
    raum = merken(); if (!raum || !raum.raum || !raum.schluessel) raum = null;
    ZEIGER.beiZeichnen(geaendert);
    PRAES.beiWechsel(function () { if (!PRAES.leiste()) return; if (!feld) { bauen(); melden("", 0); } geaendert(); });
    setInterval(function () { if (raum && PRAES.an() && !document.hidden) senden(); }, 5000);   // Lebenszeichen und Zahl der Zuschauer
})();
