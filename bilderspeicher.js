// =============================================================================
// Speicher für Ausschnitte (Bilder aus PDFs) im Browser dieses Geräts
// =============================================================================
// Ein Bild ist zu gross für den Link. Es liegt darum in der Datenbank des Browsers (IndexedDB), der Link enthält nur seine Kennung.
// Nichts davon gelangt auf den Server. Gebraucht von baukasten.html (speichern) und blatt.html (zeigen).
// Eintrag: { id, daten: "data:image/png;base64,…", b: Breite auf dem Papier in Pixeln (96 pro Zoll), zeit }

var BILDER = (function () {
    "use strict";
    var offen = null;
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
    return {
        neueId: function () { var z = new Uint8Array(10); crypto.getRandomValues(z); return [].map.call(z, function (x) { return (x % 36).toString(36); }).join(""); },
        gueltig: function (x) { return !!x && /^[a-z0-9]{10}$/.test(x.id) && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(x.daten) && x.b > 0; },
        holen: function (id) { return tun("readonly", function (s) { return s.get(id); }); },
        speichern: function (x) {
            if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { });   // bittet den Browser, nichts von selbst zu löschen
            return tun("readwrite", function (s) { return s.put(x); });
        },
        loeschen: function (id) { return tun("readwrite", function (s) { return s.delete(id); }); },
        ids: function () { return tun("readonly", function (s) { return s.getAllKeys(); }); }
    };
})();
