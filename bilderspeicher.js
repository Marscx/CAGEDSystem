// =============================================================================
// Speicher für Ausschnitte (Bilder aus PDFs) und Handschrift im Browser dieses Geräts
// =============================================================================
// Ein Bild ist zu gross für den Link. Es liegt darum in der Datenbank des Browsers (IndexedDB), der Link enthält nur seine Kennung.
// Nichts davon gelangt von selbst auf einen Server, nur Marc speichert mit seinem Login in der Bibliothek (blattdatei.js). Gebraucht von baukasten.html (speichern) und blatt.html (zeigen).
// Handschrift (handschrift.js) liegt im gleichen Speicher: { id, striche: […], zeit }
// Eintrag: { id, daten: "data:image/png;base64,…", b: Breite auf dem Papier in Pixeln (96 pro Zoll), zeit }

var BILDER = (function () {
    "use strict";
    var offen = null, zaehler = 0;   // zaehler: So oft wurde hier etwas geändert (mitspeichern in blattdatei.js). Handschrift ändert sich, ohne dass sich die Adresse ändert.
    function db() {
        return offen || (offen = new Promise(function (ja, nein) {
            var r = indexedDB.open("baukasten", 1);
            r.onupgradeneeded = function () { r.result.createObjectStore("bilder", { keyPath: "id" }); };
            r.onsuccess = function () { ja(r.result); };
            r.onerror = function () { offen = null; nein(r.error); };
        }));
    }
    function tun(art, was) {   // art: readonly | readwrite; was(speicher) gibt die Anfrage zurück
        return db().then(function (d) {
            return new Promise(function (ja, nein) {
                var t = d.transaction("bilder", art), a = was(t.objectStore("bilder"));
                t.oncomplete = function () { ja(a.result); }; t.onerror = t.onabort = function () { nein(t.error || a.error); };
            });
        });
    }
    // Blatt aus der Bibliothek, dessen Bilder auf diesem Gerät fehlen: von dort holen, einmal pro Seite. Geht nur im Baukasten der Bibliothek.
    var geholt = null;
    function nachholen(id) {
        var k = /(^#|&)bib=([0-9a-f]{20})/.exec(location.hash); if (!k || !/\/baukasten\//.test(location.pathname)) return Promise.resolve(undefined);
        geholt = geholt || BILDER.ausBibliothek(k[2]).then(function (a) { return a.datei.bilder; }).catch(function () { return []; });
        return geholt.then(function (l) { return l.find(function (x) { return x.id === id; }); });
    }
    return {
        ausBibliothek: function (kennung) {   // → { stand, datei }; ein Fehler trägt den Text für die Leserin
            return fetch("../blatt.php?k=" + kennung).catch(function () { throw new Error("Das Blatt lässt sich gerade nicht laden. Bist du mit dem Internet verbunden?"); })
                .then(function (r) { return r.json(); }).then(function (a) { if (a.fehler || !a.datei) { var f = new Error(a.fehler || "Das Blatt lässt sich nicht lesen."); f.anmelden = !!a.anmelden; throw f; } return a; });
        },
        neueId: function () { var z = new Uint8Array(10); crypto.getRandomValues(z); return [].map.call(z, function (x) { return (x % 36).toString(36); }).join(""); },
        gueltig: function (x) { return !!x && /^[a-z0-9]{10}$/.test(x.id) && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(x.daten) && x.b > 0; },
        gueltigeStriche: function (x) {
            return !!x && /^[a-z0-9]{10}$/.test(x.id) && Array.isArray(x.striche) && x.striche.every(function (s) {
                return !!s && (s.w === "stift" || s.w === "marker") && /^#[0-9a-f]{6}$/.test(s.f) && s.d > 0 && s.d < 100 && isFinite(s.a) && Array.isArray(s.p) && s.p.length >= 3 && s.p.length % 3 === 0 && s.p.every(function (z) { return typeof z === "number" && isFinite(z); });
            });
        },
        holen: function (id) {   // live=1: Blatt bei einem Zuschauer (live.js), die Bilder kommen aus der Präsentation
            if (/[?&]live=1/.test(location.search) && window.parent !== window) return Promise.resolve(window.parent.LIVEBILDER[id]);
            return tun("readonly", function (s) { return s.get(id); }).then(function (x) { return x || nachholen(id); }, function (e) { return nachholen(id).then(function (x) { if (x) return x; throw e; }); });
        },
        aenderungen: function () { return zaehler; },
        speichern: function (x) {
            zaehler++;
            if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { });   // bittet den Browser, nichts von selbst zu löschen
            return tun("readwrite", function (s) { return s.put(x); });
        },
        loeschen: function (id) { zaehler++; return tun("readwrite", function (s) { return s.delete(id); }); },
        ids: function () { return tun("readonly", function (s) { return s.getAllKeys(); }); }
    };
})();
