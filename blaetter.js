// =============================================================================
// Die letzten Blätter auf diesem Gerät (baukasten.html, blatt.html)
// =============================================================================
// Jedes Blatt, an dem man im Baukasten arbeitet, steht hier. Darum verdrängt ein neues oder geöffnetes Blatt nie das vorige.
// localStorage «baukasten-blaetter»: [{ nr, a: Adresse des Blatts, zeit }], das neuste zuerst. Ausschnitte und Handschrift liegen in bilderspeicher.js.
// Aufgeräumt wird nur, was unverändert in der Bibliothek liegt; was es nur hier gibt, bleibt, bis man es löscht.

var BLAETTER = (function () {
    "use strict";
    var ORT = "baukasten-blaetter", ZAHL = 20;
    function alle() { try { var l = JSON.parse(localStorage.getItem(ORT) || "[]"); return Array.isArray(l) ? l.filter(function (x) { return x && x.nr && typeof x.a === "string"; }) : []; } catch (e) { return []; } }
    function schreiben(l) { try { localStorage.setItem(ORT, JSON.stringify(l)); return true; } catch (e) { return false; } }   // voll oder privates Fenster: false
    function norm(a) { return BAU.blattSchreiben(BAU.blattLesen(new URLSearchParams(a))); }
    function kern(a) { return a.replace(/%26mass%3D[^%&]*/g, ""); }   // das Mass eines Ausschnitts kommt erst beim Speichern in der Bibliothek dazu
    function leer(a) { var b = BAU.blattLesen(new URLSearchParams(a)); return !b.module.length && !b.titel.trim(); }
    function name(a) {
        var b = BAU.blattLesen(new URLSearchParams(a));
        return b.titel.trim() || b.module.map(function (m) { return m.h && m.h !== "-" ? m.h : m.t.titel; }).filter(function (x, i, l) { return l.indexOf(x) === i; }).slice(0, 2).join(" + ") || "Ohne Titel";
    }
    function finden(nr) { return alle().find(function (x) { return x.nr === nr; }) || null; }
    return {
        neu: function () { try { return localStorage.getItem(ORT) === null; } catch (e) { return false; } },   // noch nie gebraucht
        ZAHL: ZAHL, alle: alle, finden: finden, leer: leer, name: name,
        gleich: function (a) { var k = kern(a); return alle().find(function (x) { return kern(x.a) === k; }) || null; },
        // Stand festhalten → { nr, ok }. vorher = was dieser Tab zuletzt sah. Hat ein anderer Tab das Blatt inzwischen geändert, wird daraus ein eigener Eintrag.
        halten: function (nr, a, vorher) {
            var l = alle(), alt = l.find(function (x) { return x.nr === nr; });
            if (alt && alt.a === a) return { nr: nr, ok: true };
            if (!nr || alt && kern(alt.a) !== kern(vorher)) nr = BILDER.neueId();
            l = l.filter(function (x) { return x.nr !== nr; }); l.unshift({ nr: nr, a: a, zeit: Date.now() });
            return { nr: nr, ok: schreiben(l) };
        },
        loeschen: function (nr) { var l = alle(), i = l.findIndex(function (x) { return x.nr === nr; }); if (i < 0) return null; var x = l.splice(i, 1)[0]; schreiben(l); return { x: x, i: i }; },
        zurueck: function (w) { var l = alle().filter(function (x) { return x.nr !== w.x.nr; }); l.splice(w.i, 0, w.x); return schreiben(l); },
        // Über 20 hinaus: Blätter weglassen, die genau so in der Bibliothek liegen. gesichert(a) → Versprechen auf true oder false
        aufraeumen: function (gesichert) {
            return Promise.all(alle().slice(ZAHL).map(function (x) { return gesichert(x.a).then(function (k) { return k ? x : null; }); })).then(function (weg) {
                weg = weg.filter(Boolean); if (weg.length) schreiben(alle().filter(function (x) { return !weg.some(function (w) { return w.nr === x.nr && w.a === x.a; }); }));
            });
        },
        // Auf blatt.html: Wer dort färbt, schreibt oder speichert, ändert die Adresse. Den Eintrag nachführen, damit er im Baukasten derselbe bleibt.
        mitlaufen: function () {
            var zuletzt = norm(location.hash.slice(1));
            function abgleich() {
                var jetzt = norm(location.hash.slice(1)); if (jetzt === zuletzt) return;
                var l = alle(), k = kern(zuletzt), x = l.find(function (y) { return kern(y.a) === k; });
                if (x) { l.splice(l.indexOf(x), 1); x.a = jetzt; x.zeit = Date.now(); l.unshift(x); schreiben(l); }
                try { if (kern(localStorage.getItem("baukasten-entwurf") || "") === k) localStorage.setItem("baukasten-entwurf", jetzt); } catch (e) { }
                zuletzt = jetzt;
            }
            // Beim Seitenwechsel allein wäre es zu spät: Die nächste Seite liest die Liste manchmal vorher. Darum auch gleich nach jeder Änderung.
            document.addEventListener("pointerup", function () { setTimeout(abgleich, 60); });
            document.addEventListener("click", abgleich, true);
            this.abgleich = abgleich;   // für handschrift.js
            window.addEventListener("pagehide", abgleich);
            document.addEventListener("visibilitychange", function () { if (document.hidden) abgleich(); });
        }
    };
})();
