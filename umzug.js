// =============================================================================
// Einmal pro Gerät: Blätter, Vorlagen und Favoriten vom Baukasten auf caged.marcscheidegger.ch in den der Bibliothek holen
// =============================================================================
// Jede Adresse hat im Browser ihren eigenen Speicher. Darum öffnet der Baukasten der Bibliothek umzug.html am alten Ort,
// und die beiden Tabs schicken sich Nachrichten (postMessage). Nichts geht über einen Server, am alten Ort bleibt alles liegen.
//   umzug.html → Bibliothek   { art: "umzug-bereit" }
//   Bibliothek → umzug.html   { art: "umzug-los" }, danach { art: "umzug-weiter" } nach jedem Teil
//   umzug.html → Bibliothek   { art: "umzug-listen", listen }, { art: "umzug-bild", bild }, …, { art: "umzug-fertig" }

var UMZUG = (function () {
    "use strict";
    var LOKAL = location.hostname === "localhost", ALT = LOKAL ? "http://localhost:8792" : "https://caged.marcscheidegger.ch", NEU = LOKAL ? "http://localhost:8802" : "https://bibliothek.marcscheidegger.ch";
    var LISTEN = ["baukasten-blaetter", "baukasten-vorlagen", "baukasten-favoriten", "baukasten-entwurf"], MERKER = "baukasten-umzug";
    function lies(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
    function liste(t) { try { var l = JSON.parse(t || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }

    // ---------- Am alten Ort ----------
    function geben(p) {
        if (!window.opener) return;
        var teile = null, laeuft = false; p.textContent = "Die Blätter werden übergeben …";
        function weiter() {
            var x = teile.shift(); if (x === undefined) { window.opener.postMessage({ art: "umzug-fertig" }, NEU); p.textContent = "Fertig. Du kannst diesen Tab schliessen."; setTimeout(function () { window.close(); }, 600); return; }
            if (typeof x !== "string") { window.opener.postMessage(x, NEU); return; }
            BILDER.holen(x).then(function (b) { window.opener.postMessage({ art: "umzug-bild", bild: b || null }, NEU); }, function () { window.opener.postMessage({ art: "umzug-bild", bild: null }, NEU); });
        }
        window.addEventListener("message", function (e) {
            if (e.origin !== NEU || e.source !== window.opener || !e.data) return;
            if (e.data.art === "umzug-los" && !laeuft) {
                laeuft = true; var l = {}; LISTEN.forEach(function (k) { l[k] = lies(k); });
                BILDER.ids().catch(function () { return []; }).then(function (ids) { teile = [{ art: "umzug-listen", listen: l, bilder: ids.length }].concat(ids); weiter(); });
            }
            if (e.data.art === "umzug-weiter" && teile) weiter();
        });
        window.opener.postMessage({ art: "umzug-bereit" }, NEU);
    }

    // ---------- In der Bibliothek ----------
    function einsortieren(l) {   // → Anzahl neuer Blätter und Vorlagen. Was hier schon ist, bleibt, wie es ist.
        var da = BLAETTER.alle(), n = 0, vor = liste(lies("baukasten-vorlagen")), fav = liste(lies("baukasten-favoriten")), v = 0;
        var kommt = liste(l["baukasten-blaetter"]).filter(function (x) { return x && typeof x.nr === "string" && typeof x.a === "string"; });
        if (l["baukasten-entwurf"] && !kommt.some(function (x) { return x.a === l["baukasten-entwurf"]; })) kommt.push({ nr: BILDER.neueId(), a: l["baukasten-entwurf"], zeit: Date.now() });
        kommt.forEach(function (x) { if (BLAETTER.leer(x.a) || da.some(function (y) { return y.nr === x.nr || y.a === x.a; })) return; da.push({ nr: x.nr, a: x.a, zeit: +x.zeit || Date.now() }); n++; });
        da.sort(function (a, b) { return b.zeit - a.zeit; }); localStorage.setItem("baukasten-blaetter", JSON.stringify(da));
        liste(l["baukasten-vorlagen"]).forEach(function (x) { if (!x || typeof x.name !== "string" || typeof x.a !== "string" || vor.some(function (y) { return y.name === x.name; })) return; vor.push({ name: x.name, a: x.a }); v++; });
        localStorage.setItem("baukasten-vorlagen", JSON.stringify(vor));
        liste(l["baukasten-favoriten"]).forEach(function (x) { if (typeof x === "string" && fav.indexOf(x) < 0) fav.push(x); }); localStorage.setItem("baukasten-favoriten", JSON.stringify(fav));
        return [n, v];
    }
    function start(o) {   // o: { knopf, sagt, fertig(), hinweis(text, [Knopf, Funktion]) }
        var f = null, zahl = [0, 0], uhr = 0, ruf = 0, sagen = function (t) { o.sagt.textContent = t; };
        function holen() {
            f = window.open(ALT + "/umzug.html", "baukasten-umzug"); if (!f) { sagen("Der Browser hat den neuen Tab blockiert. Erlaube Pop-ups für diese Seite."); return; }
            sagen("Wird geholt …"); clearTimeout(uhr); uhr = setTimeout(function () { sagen("Der alte Baukasten antwortet nicht. Versuche es nochmals."); }, 20000);
        }
        o.knopf.addEventListener("click", holen);
        window.addEventListener("message", function (e) {
            var x = e.data; if (e.origin !== ALT || !f || e.source !== f || !x) return; clearTimeout(uhr);
            function weiter() { f.postMessage({ art: "umzug-weiter" }, ALT); }
            function schief(g) { console.error(g); sagen("Das hat nicht geklappt. Ist der Speicher des Browsers voll oder das Fenster privat?"); }
            if (x.art === "umzug-bereit") f.postMessage({ art: "umzug-los" }, ALT);
            if (x.art === "umzug-listen") { try { zahl = einsortieren(x.listen || {}); weiter(); } catch (g) { schief(g); } }
            if (x.art === "umzug-bild") {
                var b = x.bild; if (!BILDER.gueltig(b) && !BILDER.gueltigeStriche(b)) { weiter(); return; }
                BILDER.ids().then(function (ids) { return ids.indexOf(b.id) >= 0 ? null : BILDER.speichern(b); }).then(weiter, schief);
            }
            if (x.art === "umzug-fertig") {
                localStorage.setItem(MERKER, "1");
                sagen("Geholt: " + zahl[0] + (zahl[0] === 1 ? " Blatt" : " Blätter") + " und " + zahl[1] + (zahl[1] === 1 ? " Vorlage" : " Vorlagen") + (zahl[0] ? ". Speichere, was du behalten willst." : ".")); o.fertig();
            }
        });
        var mal = lies(MERKER); if (mal !== "1") { try { localStorage.setItem(MERKER, mal === "gesagt" ? "1" : "gesagt"); } catch (e) { } }   // zweimal erinnern reicht, der Knopf bleibt
        if (mal !== "1") o.hinweis("Deine bisherigen Blätter und Vorlagen auf diesem Gerät liegen noch im alten Baukasten. Du findest «Vom alten Baukasten holen» unter «Datei», «Öffnen».");
    }
    var p = document.getElementById("umzug-geben"); if (p) geben(p);
    return { start: start };
})();
