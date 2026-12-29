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
//
// Bibliothek: Marc speichert Blätter dort zentral, mit Handschrift, aber ohne Ausschnitte aus Noten (Urheberrecht). «In der Bibliothek speichern» öffnet
// bibliothek.marcscheidegger.ch/#blatt (bibliothek.js, braucht seinen Login). Nachrichten wie oben, die letzte heisst anders:
//   Bibliothek → Baukasten      { art: "blatt-gespeichert", bib, text }
// bib = Kennung und Fassung, «20 Zeichen . 8 Zeichen». Sie steht danach in der Adresse des Blatts (BAU.blattSchreiben), damit
// der Baukasten weiss, welchen Eintrag er beim nächsten Speichern ersetzt. SuS bekommen den kurzen Link b.html#Kennung.
// Die Knöpfe der Bibliothek erscheinen nur auf Geräten, die Marc dafür eingerichtet hat (MARC im localStorage).
// Nachrichten gelten nur, wenn sie von einer Adresse in ERLAUBT kommen.
// Braucht bilderspeicher.js und bausteine.js.

var BLATTDATEI = (function () {
    "use strict";
    var MARC = "baukasten-bibliothek", BIB = location.hostname === "localhost" ? "http://localhost:8802" : "https://bibliothek.marcscheidegger.ch";
    var MERKER = "baukasten-mappe";   // sessionStorage: gilt nur in diesem Tab, { kennung, herkunft }
    var ERLAUBT = ["https://marcscheidegger.ch", "https://www.marcscheidegger.ch", "https://bibliothek.marcscheidegger.ch"].concat(location.hostname === "localhost" ? ["http://localhost:8090", "http://localhost:8802"] : []);
    var SEITE = location.hostname === "localhost" ? "http://localhost:8090" : ERLAUBT[0];

    // ---------- Datei ----------
    function gueltig(x) { return BILDER.gueltig(x) || BILDER.gueltigeStriche(x); }
    function bildIds(a) {   // Ausschnitte und Handschrift eines Blatts
        var b = BAU.blattLesen(new URLSearchParams(a));
        return b.module.reduce(function (l, m) { return l.concat(m.t.id === "ausschnitt" ? m.w.bild : [], m.hand || []); }, b.hand ? [b.hand] : []);
    }
    function mitBib(a, bib) { var b = BAU.blattLesen(new URLSearchParams(a)); if (b.bib === bib) return a; b.bib = bib; return BAU.blattSchreiben(b); }
    // Immer dieselben Felder in derselben Reihenfolge: So ergibt das gleiche Blatt die gleiche Datei und damit die gleiche Fassung
    function schlank(b) {
        var zeit = +b.zeit || Date.now();
        return b.striche ? { id: b.id, striche: b.striche.map(function (s) { return { w: s.w, f: s.f, d: s.d, a: s.a, p: s.p }; }), zeit: zeit } : { id: b.id, daten: b.daten, b: +b.b, zeit: zeit };
    }
    // Für die Bibliothek: ohne die Ausschnitte, denn fremde Noten gehören nicht auf den Server. An ihrer Stelle stehen dort Stelle und Link,
    // dazu das Mass, damit die Handschrift am richtigen Ort bleibt. → { datei, fehlen, ausschnitte: wie viele nicht mitkommen }
    function packenZentral(a) {
        var b = BAU.blattLesen(new URLSearchParams(a)), l = b.module.filter(function (m) { return m.t.id === "ausschnitt"; }), hand = b.module.map(function (m) { return m.hand; }).concat(b.hand).filter(function (x, i, y) { return x && y.indexOf(x) === i; });
        b.bib = "";
        return Promise.all(l.map(function (m) {
            return BILDER.holen(m.w.bild).then(function (x) {
                if (!BILDER.gueltig(x)) return;
                return new Promise(function (ja) { var i = new Image(); i.onload = function () { m.w.mass = Math.round(x.b) + "x" + Math.max(1, Math.round(x.b * i.naturalHeight / i.naturalWidth)); ja(); }; i.onerror = ja; i.src = x.daten; });
            }).catch(function () { });
        })).then(function () { return Promise.all(hand.map(BILDER.holen)); }).then(function (h) {
            var da = h.filter(BILDER.gueltigeStriche).map(schlank);
            return { datei: { art: "baukasten-blatt", fassung: 1, blatt: BAU.blattSchreiben(b), bilder: da }, fehlen: hand.length - da.length, ausschnitte: l.length };
        });
    }
    // Vollständige Datei herunterladen, mit Ausschnitten. Sie weiss, zu welchem Eintrag der Bibliothek sie gehört. → Text für die Anzeige
    function sichern(a) {
        var b = BAU.blattLesen(new URLSearchParams(a));
        return packen(a).then(function (x) {
            x.datei.blatt = mitBib(x.datei.blatt, b.bib);
            var url = URL.createObjectURL(new Blob([JSON.stringify(x.datei)], { type: "application/json" })), k = document.createElement("a");
            k.href = url; k.download = (b.titel || "Arbeitsblatt").replace(/[^A-Za-z0-9äöüÄÖÜ]+/g, "-").replace(/^-|-$/g, "") + ".json"; document.body.appendChild(k); k.click(); k.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
            return x.fehlen ? "Gesichert, aber " + x.fehlen + " Ausschnitte oder Notizen fehlen auf diesem Gerät." : "Gesichert als " + k.download + ".";
        }).catch(function (e) { console.error(e); return "Sichern hat nicht geklappt."; });
    }
    function packen(a) {   // → { datei, fehlen }; fehlen = Bilder, die auf diesem Gerät nicht (mehr) da sind
        var ids = bildIds(a).filter(function (x, i, l) { return l.indexOf(x) === i; });
        return Promise.all(ids.map(BILDER.holen)).then(function (l) {
            var da = l.filter(gueltig).map(schlank);
            return { datei: { art: "baukasten-blatt", fassung: 1, blatt: mitBib(a, ""), bilder: da }, fehlen: ids.length - da.length };
        });
    }
    function einlesen(x) {   // legt die Bilder in den Speicher des Browsers und gibt die Adresse des Blatts zurück
        if (!x || x.art !== "baukasten-blatt" || typeof x.blatt !== "string") return Promise.reject(new Error("Format"));
        return Promise.all((Array.isArray(x.bilder) ? x.bilder : []).filter(gueltig).map(function (b) { return BILDER.speichern(schlank(b)); })).then(function () { return x.blatt; });
    }

    // ---------- Bibliothek ----------
    function istMarc(an) {   // Gerät für die Bibliothek eingerichtet? an = true oder false stellt um
        try { if (an === true) localStorage.setItem(MARC, "1"); if (an === false) localStorage.removeItem(MARC); return localStorage.getItem(MARC) === "1"; } catch (e) { return false; }
    }
    if (/[?&]ort=bibliothek(&|$)/.test(location.search)) {   // Links aus der Bibliothek richten das Gerät ein
        istMarc(true); history.replaceState(null, "", location.pathname + location.search.replace(/([?&])ort=bibliothek(&|$)/, function (x, a, b) { return b ? a : ""; }) + location.hash);
    }
    function pruefsumme(text) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (h) { return [].map.call(new Uint8Array(h), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }); }
    // → kurzer Link, wenn das Blatt genau so in der Bibliothek liegt, sonst ""
    function kurz(a) {
        var bib = BAU.blattLesen(new URLSearchParams(a)).bib; if (!bib || !window.crypto || !crypto.subtle) return Promise.resolve("");
        return packenZentral(a).then(function (x) { return x.fehlen ? "" : pruefsumme(JSON.stringify(x.datei)); }).then(function (s) { return s && s.slice(0, 8) === bib.slice(21) ? new URL("b.html#" + bib.slice(0, 20), location.href).href : ""; }).catch(function () { return ""; });
    }
    // Auf b.html: Blatt holen, Bilder in den Speicher des Browsers legen und auf die richtige Seite wechseln
    function kurzerLink(melden) {
        var k = /^#([0-9a-f]{20})(\.bauen)?$/.exec(location.hash); if (!k) { melden("Dieser Link ist nicht vollständig."); return; }
        BILDER.ausBibliothek(k[1]).then(function (x) {
            var d = x.datei, a = d.blatt;
            // Auf diesem Gerät wurde auf dem gleichen Blatt schon weitergeschrieben: Das bleibt. Die Fassung aus der Bibliothek bekommt eigene Kennungen.
            return Promise.all(d.bilder.map(function (b) {
                return BILDER.holen(b.id).catch(function () { return null; }).then(function (da) {
                    if (!gueltig(b) || !da || JSON.stringify(schlank(da)) === JSON.stringify(schlank(b))) return;
                    var neu = BILDER.neueId(); a = a.split(b.id).join(neu); b.id = neu;
                });
            })).then(function () { return einlesen({ art: d.art, blatt: a, bilder: d.bilder }); }).then(function (a) {
                location.replace((k[2] ? "baukasten.html#" : "blatt.html#") + mitBib(a, k[1] + "." + x.stand.slice(0, 8)));
            });
        }).catch(function (f) { console.error(f); melden(f instanceof DOMException ? "Der Browser kann das Blatt nicht speichern. Ist das Fenster privat oder der Speicher voll?" : f.message); });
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
            fertig = true; clearInterval(uhr); if (e.origin === BIB) istMarc(true);
            einlesen(x.datei).then(function (a) {
                sessionStorage.setItem(MERKER, JSON.stringify({ kennung: String(x.kennung), herkunft: e.origin, zentral: !!x.zentral }));
                location.replace((x.seite === "blatt" ? "blatt.html#" : "baukasten.html#") + (a || "bau=1"));
            }).catch(function (f) { console.error(f); melden("Das Blatt lässt sich nicht öffnen. Ist der Speicher des Browsers voll oder das Fenster privat?"); });
        });
        rufen();
    }
    // Das Blatt, wie es jetzt ist → { titel, datei, fehlen }. Kurz warten: Der letzte Strich wird gerade noch gespeichert.
    function jetzt(zentral) {
        return new Promise(function (r) { setTimeout(r, 400); }).then(function () {
            var b = BAU.blattLesen(new URLSearchParams(location.hash.slice(1)));
            return (zentral ? packenZentral : packen)(BAU.blattSchreiben(b)).then(function (x) { return { titel: b.titel || b.module.map(function (m) { return m.h && m.h !== "-" ? m.h : m.t.titel; }).filter(function (x, i, l) { return l.indexOf(x) === i; }).slice(0, 2).join(" + "), datei: x.datei, fehlen: x.fehlen, ausschnitte: x.ausschnitte || 0 }; });
        });
    }
    // Knöpfe zum Speichern vorn in die Leiste setzen. o.uebernehmen(bib): Die Seite merkt sich, welcher Eintrag der Bibliothek das ist.
    //   Blatt aus der Übemappe oder der SuS-Seite: Es geht dorthin zurück.
    //   Gerät von Marc: «In der Bibliothek speichern».
    //   Sonst steht vorne nichts. «In die Übemappe» liegt im Baukasten unter «Datei und Vorlagen» (o.mappe).
    function knopf(leiste, o) {
        if (!leiste) return;
        var m = ausMappe(), ausSus = !!m && m.herkunft === BIB, h = document.createElement("span"), warten = 0, fehlen = 0, ohne = 0, melden = null;
        var neu = null;   // laufende Übergabe an ein anderes Fenster: { fenster, ort, blatt }
        o = o || {};
        h.className = "mappe-antwort"; h.setAttribute("aria-live", "polite"); leiste.prepend(h);
        if (o.mappe) o.mappe.addEventListener("click", function () { start(function () { hin(SEITE, "/mappe.html#blatt", "Die Übemappe"); }, o.mappeSagt); });
        zeichnen();
        function neuerKnopf(text, tun) { var k = document.createElement("button"); k.type = "button"; k.className = "in-mappe"; k.textContent = text; k.addEventListener("click", function () { start(tun, h); }); return k; }
        function zeichnen() {
            [].forEach.call(leiste.querySelectorAll(".in-mappe"), function (x) { x.remove(); });
            var l = [];
            if (m) l.push(neuerKnopf(ausSus ? m.zentral ? "Speichern und einplanen" : "Im Journal speichern" : "In die Mappe", zurueck));
            if (istMarc() && !(m && m.zentral)) l.push(neuerKnopf("In der Bibliothek speichern", function () { hin(BIB, "/#blatt", "Die Bibliothek"); }));
            leiste.prepend.apply(leiste, l);
        }
        function sagen(t) { (melden || h).textContent = t; }
        function gespeichert(text) {   // in der Bibliothek; Ausschnitte liegen nur hier, darum gleich die ganze Datei anbieten
            sagen(text + warnung()); if (!ohne) return;
            var k = document.createElement("button"); k.type = "button"; k.textContent = "Vollständige Datei sichern";
            k.addEventListener("click", function () { sichern(location.hash.slice(1)).then(function (t) { sagen(t + " Leg sie ins kDrive."); }); });
            h.append(" Ohne " + (ohne === 1 ? "den Ausschnitt, er bleibt" : "die " + ohne + " Ausschnitte, sie bleiben") + " auf diesem Gerät. ", k);
        }
        function warnung() { return fehlen ? " Achtung: " + fehlen + " Bilder oder Notizen fehlen auf diesem Gerät." : ""; }
        function fehler(e) { console.error(e); clearTimeout(warten); sagen("Das hat nicht geklappt. Sichere das Blatt im Baukasten als Datei."); }
        function start(tun, wo) {
            clearTimeout(warten); melden = wo;
            var b = BAU.blattLesen(new URLSearchParams(location.hash.slice(1)));
            if (!b.module.length && !b.hand && !b.titel) sagen("Das Blatt ist noch leer."); else tun();
        }
        function zurueck() {
            if (!window.opener || window.opener.closed) { sagen(ausSus ? "Die SuS-Seite ist nicht mehr offen. Speichere das Blatt in der Bibliothek und plane es von dort ein." : "Die Übemappe ist nicht mehr offen. Sichere das Blatt im Baukasten als Datei."); if (ausSus) { istMarc(true); m = null; zeichnen(); } return; }
            sagen("Wird übergeben …");
            jetzt(m.zentral).then(function (x) {
                ohne = x.ausschnitte; warten = setTimeout(function () { sagen("Keine Antwort. Schau in der anderen Seite nach, ob das Blatt dort ist. Sonst sichere es im Baukasten als Datei."); }, 15000);
                fehlen = x.fehlen;
                window.opener.postMessage({ art: "mappe-zurueck", kennung: m.kennung, titel: x.titel, datei: x.datei }, m.herkunft);
            }).catch(fehler);
        }
        function fensterNr() {   // bleibt gleich, auch beim Wechsel zwischen Baukasten und Blatt
            try { var n = sessionStorage.getItem("baukasten-ablage"); if (!n) sessionStorage.setItem("baukasten-ablage", n = BILDER.neueId()); return n; } catch (e) { return hin.nr = hin.nr || BILDER.neueId(); }
        }
        function hin(ort, seite, name) {
            // Ein eigener Name pro Tab: Beim nächsten Speichern kommt dasselbe Fenster wieder, statt dass sich Tabs ansammeln
            var f = window.open(ort + seite, "ablage-" + fensterNr());   // gleich beim Klick, sonst blockiert der Browser den Tab
            if (!f) { sagen("Der Browser hat den neuen Tab blockiert. Erlaube Pop-ups für diese Seite und versuche es noch einmal."); return; }
            sagen(name + " wird geöffnet …"); f.focus();
            neu = { fenster: f, ort: ort, blatt: jetzt(ort === BIB) };
            neu.blatt.then(function (x) { fehlen = x.fehlen; ohne = x.ausschnitte; }).catch(fehler);
            warten = setTimeout(function () { sagen(name + " hat sich nicht gemeldet. Versuche es noch einmal oder sichere das Blatt im Baukasten als Datei."); }, 20000);
        }
        window.addEventListener("message", function (e) {
            var x = e.data; if (!x || ERLAUBT.indexOf(e.origin) < 0) return;
            if (m && e.origin === m.herkunft && x.art === "mappe-antwort" && x.kennung === m.kennung) { clearTimeout(warten); if (x.ok && x.bib) { if (o.uebernehmen) o.uebernehmen(String(x.bib)); gespeichert(String(x.text)); return; } sagen(String(x.text) + (x.ok ? warnung() : "")); return; }
            if (!neu || e.source !== neu.fenster || e.origin !== neu.ort) return;
            if (x.art === "blatt-bereit") { var zu = BAU.blattLesen(new URLSearchParams(location.hash.slice(1))).bib; neu.blatt.then(function (b) { e.source.postMessage({ art: "blatt-neu", datei: b.datei, titel: b.titel, bib: zu, fehlen: b.fehlen, ausschnitte: b.ausschnitte }, e.origin); }, function () {}); }
            if (x.art === "blatt-da") { clearTimeout(warten); sagen((neu.ort === BIB ? "Das Blatt liegt in der Bibliothek bereit. Bestätige dort das Speichern." : "Das Blatt liegt auf der Seite Übemappe bereit. Wähle dort die Mappe.") + warnung()); }
            if (x.art === "blatt-gespeichert" && neu.ort === BIB) { clearTimeout(warten); if (o.uebernehmen) o.uebernehmen(String(x.bib)); gespeichert(String(x.text)); }
        });
        return { zeichnen: zeichnen };
    }
    // Link in die Zwischenablage: der kurze, wenn das Blatt so in der Bibliothek liegt. sagen(kurz, geklappt)
    function kopieren(a, lang, sagen) {
        var war = false, text = kurz(a).then(function (k) { war = !!k; return k || lang; });
        function vonHand() { text.then(function (t) { window.prompt("Link", t); }); }
        if (!navigator.clipboard) return vonHand();
        // Safari erlaubt das Kopieren nur gleich beim Klick. Darum bekommt es den Text als Versprechen.
        var los = window.ClipboardItem && navigator.clipboard.write ? navigator.clipboard.write([new ClipboardItem({ "text/plain": text.then(function (t) { return new Blob([t], { type: "text/plain" }); }) })]) : text.then(function (t) { return navigator.clipboard.writeText(t); });
        los.then(function () { sagen(war); }, vonHand);
    }
    return { gueltig: gueltig, bildIds: bildIds, packen: packen, sichern: sichern, einlesen: einlesen, ausMappe: ausMappe, empfangen: empfangen, knopf: knopf, kurzerLink: kurzerLink, kurz: kurz, BIB: BIB, kopieren: kopieren, istMarc: istMarc, mitBib: mitBib };
})();
