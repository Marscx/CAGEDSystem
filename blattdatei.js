// =============================================================================
// Ein Baukasten-Blatt als Datei, und die Übergabe an die Übemappe
// =============================================================================
// Eine Blattdatei ist { art: "baukasten-blatt", fassung: 1, blatt: Adresse des Blatts, bilder: Ausschnitte und Handschrift }.
// Gebraucht für «Als Datei sichern» im Baukasten und für die Übemappe (marcscheidegger.ch/mappe.html).
//
// Übergabe: Die Übemappe öffnet uebergabe.html in einem neuen Tab. Die beiden Seiten schicken sich Nachrichten
// direkt im Browser (postMessage), nichts geht über einen Server:
//   uebergabe.html → Übemappe   { art: "mappe-bereit" }
//   Übemappe → uebergabe.html   { art: "mappe-blatt", kennung, seite: "baukasten" | "blatt", datei }
//   Knopf «In die Mappe» →      { art: "mappe-zurueck", kennung, titel, datei }
//   Übemappe → Baukasten        { art: "mappe-antwort", kennung, ok, text }
// Nachrichten gelten nur, wenn sie von einer Adresse in ERLAUBT kommen.
// Braucht bilderspeicher.js und bausteine.js.

var BLATTDATEI = (function () {
    "use strict";
    var MERKER = "baukasten-mappe";   // sessionStorage: gilt nur in diesem Tab, { kennung, herkunft }
    var ERLAUBT = ["https://marcscheidegger.ch", "https://www.marcscheidegger.ch"].concat(location.hostname === "localhost" ? ["http://localhost:8090"] : []);

    // ---------- Datei ----------
    function gueltig(x) { return BILDER.gueltig(x) || BILDER.gueltigeStriche(x); }
    function bildIds(a) {   // Ausschnitte und Handschrift eines Blatts
        var b = BAU.blattLesen(new URLSearchParams(a));
        return b.module.reduce(function (l, m) { return l.concat(m.t.id === "ausschnitt" ? m.w.bild : [], m.hand || []); }, b.hand ? [b.hand] : []);
    }
    function packen(a) {   // → { datei, fehlen }; fehlen = Bilder, die auf diesem Gerät nicht (mehr) da sind
        var ids = bildIds(a).filter(function (x, i, l) { return l.indexOf(x) === i; });
        return Promise.all(ids.map(BILDER.holen)).then(function (l) {
            var da = l.filter(gueltig);
            return { datei: { art: "baukasten-blatt", fassung: 1, blatt: a, bilder: da }, fehlen: ids.length - da.length };
        });
    }
    function einlesen(x) {   // legt die Bilder in den Speicher des Browsers und gibt die Adresse des Blatts zurück
        if (!x || x.art !== "baukasten-blatt" || typeof x.blatt !== "string") return Promise.reject(new Error("Format"));
        return Promise.all((Array.isArray(x.bilder) ? x.bilder : []).filter(gueltig).map(function (b) {
            var zeit = +b.zeit || Date.now();
            return BILDER.speichern(b.striche ? { id: b.id, striche: b.striche.map(function (s) { return { w: s.w, f: s.f, d: s.d, a: s.a, p: s.p }; }), zeit: zeit } : { id: b.id, daten: b.daten, b: +b.b, zeit: zeit });
        })).then(function () { return x.blatt; });
    }

    // ---------- Übemappe ----------
    function ausMappe() {   // { kennung, herkunft }, wenn dieser Tab aus der Übemappe geöffnet wurde, sonst null
        try { var x = JSON.parse(sessionStorage.getItem(MERKER)); return x && x.kennung && ERLAUBT.indexOf(x.herkunft) >= 0 ? x : null; } catch (e) { return null; }
    }
    // Auf uebergabe.html: sich melden, das Blatt entgegennehmen und auf die richtige Seite wechseln
    function empfangen(melden) {
        if (!window.opener) { melden("Diese Seite öffnet sich aus der Übemappe. Dort wartet kein Blatt."); return; }
        var n = 0, uhr = setInterval(rufen, 400), fertig = false;
        function rufen() {
            if (n++ > 25) { clearInterval(uhr); melden("Die Übemappe antwortet nicht. Ist ihr Tab noch offen? Schliesse diesen hier und versuche es dort noch einmal."); return; }
            if (window.opener) window.opener.postMessage({ art: "mappe-bereit" }, "*");   // enthält nichts Persönliches; das Blatt kommt erst mit der Antwort
        }
        window.addEventListener("message", function (e) {
            var x = e.data; if (fertig || e.source !== window.opener || ERLAUBT.indexOf(e.origin) < 0 || !x || x.art !== "mappe-blatt") return;
            fertig = true; clearInterval(uhr);
            einlesen(x.datei).then(function (a) {
                sessionStorage.setItem(MERKER, JSON.stringify({ kennung: String(x.kennung), herkunft: e.origin }));
                location.replace((x.seite === "blatt" ? "blatt.html#" : "baukasten.html#") + (a || "bau=1"));
            }).catch(function (f) { console.error(f); melden("Das Blatt lässt sich nicht öffnen. Ist der Speicher des Browsers voll oder das Fenster privat?"); });
        });
        rufen();
    }
    // Knopf «In die Mappe» vorn in die Leiste setzen; ohne Übemappe passiert nichts
    function knopf(leiste) {
        var m = ausMappe(); if (!m || !leiste) return;
        var k = document.createElement("button"), h = document.createElement("span"), warten = 0;
        k.type = "button"; k.className = "in-mappe"; k.textContent = "In die Mappe";
        h.className = "mappe-antwort"; h.setAttribute("aria-live", "polite");
        leiste.prepend(k, h);
        function sagen(t) { h.textContent = t; }
        k.addEventListener("click", function () {
            if (!window.opener || window.opener.closed) { sagen("Die Übemappe ist nicht mehr offen. Sichere das Blatt im Baukasten als Datei und wähle sie bei der Lektion."); return; }
            sagen("Wird übergeben …"); clearTimeout(warten);
            setTimeout(function () {   // kurz warten: Der letzte Strich wird gerade noch gespeichert
                var b = BAU.blattLesen(new URLSearchParams(location.hash.slice(1))), a = BAU.blattSchreiben(b);
                packen(a).then(function (x) {
                    warten = setTimeout(function () { sagen("Keine Antwort. Schau in der Übemappe nach, ob das Blatt dort ist. Sonst sichere es im Baukasten als Datei."); }, 6000);
                    knopf.fehlen = x.fehlen;
                    window.opener.postMessage({ art: "mappe-zurueck", kennung: m.kennung, titel: b.titel || "", datei: x.datei }, m.herkunft);
                }).catch(function (e) { console.error(e); sagen("Das hat nicht geklappt. Sichere das Blatt im Baukasten als Datei."); });
            }, 400);
        });
        window.addEventListener("message", function (e) {
            var x = e.data; if (e.origin !== m.herkunft || !x || x.art !== "mappe-antwort" || x.kennung !== m.kennung) return;
            clearTimeout(warten); sagen(String(x.text) + (x.ok && knopf.fehlen ? " Achtung: " + knopf.fehlen + " Bilder oder Notizen fehlen auf diesem Gerät." : ""));
        });
    }
    return { gueltig: gueltig, bildIds: bildIds, packen: packen, einlesen: einlesen, ausMappe: ausMappe, empfangen: empfangen, knopf: knopf };
})();
