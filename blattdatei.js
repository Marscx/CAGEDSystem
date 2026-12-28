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
// Ist das Blatt nicht aus der Übemappe gekommen, öffnet «In die Mappe» mappe.html#blatt in einem neuen Tab:
//   Übemappe → Baukasten        { art: "blatt-bereit" }
//   Baukasten → Übemappe        { art: "blatt-neu", datei }
//   Übemappe → Baukasten        { art: "blatt-da" }        das Blatt wartet dort, bis jemand die Mappe wählt
// Dieselbe Übergabe benützt das Dashboard der SuS-Seite (bibliothek.marcscheidegger.ch, sus-dashboard.js).
// Nachrichten gelten nur, wenn sie von einer Adresse in ERLAUBT kommen.
// Braucht bilderspeicher.js und bausteine.js.

var BLATTDATEI = (function () {
    "use strict";
    var MERKER = "baukasten-mappe";   // sessionStorage: gilt nur in diesem Tab, { kennung, herkunft }
    var ERLAUBT = ["https://marcscheidegger.ch", "https://www.marcscheidegger.ch", "https://bibliothek.marcscheidegger.ch"].concat(location.hostname === "localhost" ? ["http://localhost:8090", "http://localhost:8802"] : []);
    var SEITE = location.hostname === "localhost" ? "http://localhost:8090" : ERLAUBT[0];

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
    // Das Blatt, wie es jetzt ist → { titel, datei, fehlen }. Kurz warten: Der letzte Strich wird gerade noch gespeichert.
    function jetzt() {
        return new Promise(function (r) { setTimeout(r, 400); }).then(function () {
            var b = BAU.blattLesen(new URLSearchParams(location.hash.slice(1)));
            return packen(BAU.blattSchreiben(b)).then(function (x) { return { titel: b.titel || "", datei: x.datei, fehlen: x.fehlen }; });
        });
    }
    // Knopf «In die Mappe» vorn in die Leiste setzen. Kam das Blatt aus der Übemappe, geht es dorthin zurück.
    // Sonst öffnet der Knopf die Seite Übemappe und gibt ihr das Blatt mit; dort wählt man die Mappe.
    function knopf(leiste) {
        if (!leiste) return;
        var m = ausMappe(), k = document.createElement("button"), h = document.createElement("span"), warten = 0, fehlen = 0;
        var neu = null;   // laufende Übergabe an eine frisch geöffnete Übemappe: { fenster, blatt }
        k.type = "button"; k.className = "in-mappe"; k.textContent = "In die Mappe";
        h.className = "mappe-antwort"; h.setAttribute("aria-live", "polite");
        leiste.prepend(k, h);
        function sagen(t) { h.textContent = t; }
        function warnung() { return fehlen ? " Achtung: " + fehlen + " Bilder oder Notizen fehlen auf diesem Gerät." : ""; }
        function fehler(e) { console.error(e); clearTimeout(warten); sagen("Das hat nicht geklappt. Sichere das Blatt im Baukasten als Datei."); }
        function zurueck() {
            sagen("Wird übergeben …");
            jetzt().then(function (x) {
                warten = setTimeout(function () { sagen("Keine Antwort. Schau in der Übemappe nach, ob das Blatt dort ist. Sonst sichere es im Baukasten als Datei."); }, 6000);
                fehlen = x.fehlen;
                window.opener.postMessage({ art: "mappe-zurueck", kennung: m.kennung, titel: x.titel, datei: x.datei }, m.herkunft);
            }).catch(fehler);
        }
        function hin() {
            var f = window.open(SEITE + "/mappe.html#blatt", "_blank");   // gleich beim Klick, sonst blockiert der Browser den Tab
            if (!f) { sagen("Der Browser hat den neuen Tab blockiert. Erlaube Pop-ups für diese Seite und versuche es noch einmal."); return; }
            sagen("Die Übemappe wird geöffnet …");
            neu = { fenster: f, blatt: jetzt() };
            neu.blatt.then(function (x) { fehlen = x.fehlen; }).catch(fehler);
            warten = setTimeout(function () { sagen("Die Übemappe hat sich nicht gemeldet. Versuche es noch einmal oder sichere das Blatt im Baukasten als Datei."); }, 15000);
        }
        k.addEventListener("click", function () {
            clearTimeout(warten);
            if (m && window.opener && !window.opener.closed) { zurueck(); return; }
            var b = BAU.blattLesen(new URLSearchParams(location.hash.slice(1)));
            if (!b.module.length && !b.hand && !b.titel) sagen("Das Blatt ist noch leer."); else hin();
        });
        window.addEventListener("message", function (e) {
            var x = e.data; if (!x || ERLAUBT.indexOf(e.origin) < 0) return;
            if (m && e.origin === m.herkunft && x.art === "mappe-antwort" && x.kennung === m.kennung) { clearTimeout(warten); sagen(String(x.text) + (x.ok ? warnung() : "")); return; }
            if (!neu || e.source !== neu.fenster) return;
            if (x.art === "blatt-bereit") neu.blatt.then(function (b) { e.source.postMessage({ art: "blatt-neu", datei: b.datei }, e.origin); }, function () {});
            if (x.art === "blatt-da") { clearTimeout(warten); sagen("Das Blatt liegt auf der Seite Übemappe bereit. Wähle dort die Mappe." + warnung()); }
        });
    }
    return { gueltig: gueltig, bildIds: bildIds, packen: packen, einlesen: einlesen, ausMappe: ausMappe, empfangen: empfangen, knopf: knopf };
})();
