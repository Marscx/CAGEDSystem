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
// Dieselbe Übergabe benützt das Dashboard der SuS-Seite in der Bibliothek (sus-dashboard.js).
//
// Der Baukasten steht an zwei Orten, mit demselben Programm:
//   caged.marcscheidegger.ch                      für alle. Nichts geht auf einen Server, von der Bibliothek ist nichts zu sehen.
//   bibliothek.marcscheidegger.ch/baukasten/      für Marc, mit seinem Login (INTERN). Kopiert mit werkzeug/baukasten_holen.py im Projekt Bibliothek.
// INTERN speichert der Knopf «Speichern» das ganze Blatt mit Ausschnitten und Handschrift über api.php. Lesen (blatt.php) geht auch nur mit Login.
// bib = Kennung und Fassung, «20 Zeichen . 8 Zeichen». Sie steht danach in der Adresse des Blatts (BAU.blattSchreiben), damit
// der Baukasten weiss, welchen Eintrag er beim nächsten Speichern ersetzt. b.html#Kennung öffnet das Blatt, b.html#Kennung.bauen den Baukasten.
// Nachrichten gelten nur, wenn sie von einer Adresse in ERLAUBT kommen.
// Braucht bilderspeicher.js und bausteine.js.

var BLATTDATEI = (function () {
    "use strict";
    var INTERN = /\/baukasten\//.test(location.pathname), LOKAL = location.hostname === "localhost";
    var BIB = INTERN ? location.origin : LOKAL ? "http://localhost:8802" : "https://bibliothek.marcscheidegger.ch";
    var MERKER = "baukasten-mappe";   // sessionStorage: gilt nur in diesem Tab, { kennung, herkunft }
    var ERLAUBT = INTERN ? [location.origin] : ["https://marcscheidegger.ch", "https://www.marcscheidegger.ch"].concat(LOKAL ? ["http://localhost:8090", "http://localhost:8803"] : []);
    var SEITE = LOKAL ? "http://localhost:8090" : "https://marcscheidegger.ch";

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

    // ---------- Bibliothek (nur INTERN) ----------
    function vergessen() { try { sessionStorage.removeItem(MERKER); } catch (e) { } }   // Dieser Tab gehört nicht mehr zu einer Person oder Mappe
    if (/[?&]frei(&|$)/.test(location.search)) { vergessen(); history.replaceState(null, "", location.pathname + location.hash); }   // Menü der Bibliothek
    function api(d) {   // d fehlt: Liste der gespeicherten Blätter. Ein Fehler trägt den Text für Marc und «anmelden»
        return fetch("../api.php" + (d ? "" : "?blaetter=1"), d ? { method: "POST", headers: { "Content-Type": "application/json", "X-Bibliothek": "1" }, body: JSON.stringify(d) } : { cache: "no-store" })
            .catch(function () { throw new Error("Der Server antwortet nicht. Bist du mit dem Internet verbunden?"); })
            .then(function (r) { return r.json().catch(function () { throw new Error(r.status === 413 ? "Das Blatt ist zu gross für den Server." : "Der Server hat einen Fehler gemeldet."); }); })
            .then(function (a) { if (a.anmelden || a.fehler) { var f = new Error(a.fehler); f.anmelden = !!a.anmelden; f.anders = !!a.anders; f.weg = !!a.weg; throw f; } return a; });
    }
    function anmelden() { try { sessionStorage.setItem("nach-login", location.href); } catch (e) { } location.replace("../"); }   // bibliothek.js kommt nach dem Anmelden hierher zurück
    // Speichert das Blatt → { bib, id, titel }. neu: als neuer Eintrag; vorher "" ersetzt ohne Rückfrage
    function speichern(x, bib, vorher) {
        return api({ a: "blatt", kennung: bib ? bib.slice(0, 20) : "", vorher: vorher, titel: x.titel, datei: JSON.stringify(x.datei) }).then(function (a) {
            if (window.BroadcastChannel) { var k = new BroadcastChannel("sus-bibliothek"); k.postMessage({ art: "neu" }); k.close(); }   // offene Seiten der Bibliothek kennen den Eintrag gleich
            return a;
        });
    }
    function pruefsumme(text) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (h) { return [].map.call(new Uint8Array(h), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }); }
    // → Liegt das Blatt genau so in der Bibliothek?
    function gesichert(a) {
        var bib = BAU.blattLesen(new URLSearchParams(a)).bib; if (!bib || !window.crypto || !crypto.subtle) return Promise.resolve(false);
        return packen(a).then(function (x) { return x.fehlen ? "" : pruefsumme(JSON.stringify(x.datei)); }).then(function (s) { return !!s && s.slice(0, 8) === bib.slice(21); }).catch(function () { return false; });
    }
    // Auf b.html: Blatt holen, Bilder in den Speicher des Browsers legen und auf die richtige Seite wechseln
    function kurzerLink(melden) {
        if (!INTERN) { location.replace(BIB + "/baukasten/b.html" + location.hash); return; }   // Links von früher
        vergessen();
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
        }).catch(function (f) { if (f.anmelden) { anmelden(); return; } console.error(f); melden(f instanceof DOMException ? "Der Browser kann das Blatt nicht speichern. Ist das Fenster privat oder der Speicher voll?" : f.message); });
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
                sessionStorage.setItem(MERKER, JSON.stringify({ kennung: String(x.kennung), herkunft: e.origin, zentral: !!x.zentral }));
                location.replace((x.seite === "blatt" ? "blatt.html#" : "baukasten.html#") + (a || "bau=1"));
            }).catch(function (f) { console.error(f); melden("Das Blatt lässt sich nicht öffnen. Ist der Speicher des Browsers voll oder das Fenster privat?"); });
        });
        rufen();
    }
    // Das Blatt, wie es jetzt ist → { titel, datei, fehlen }. Kurz warten: Der letzte Strich wird gerade noch gespeichert.
    function jetzt() {
        return new Promise(function (r) { setTimeout(r, 400); }).then(function () {
            var b = BAU.blattLesen(new URLSearchParams(location.hash.slice(1)));
            return packen(BAU.blattSchreiben(b)).then(function (x) { return { titel: b.titel || b.module.map(function (m) { return m.h && m.h !== "-" ? m.h : m.t.titel; }).filter(function (x, i, l) { return l.indexOf(x) === i; }).slice(0, 2).join(" + "), datei: x.datei, fehlen: x.fehlen }; });
        });
    }
    // Knöpfe zum Speichern vorn in die Leiste setzen. o.uebernehmen(bib): Die Seite merkt sich, welcher Eintrag der Bibliothek das ist.
    //   Blatt aus der Übemappe oder der SuS-Seite: Es geht dorthin zurück.
    //   INTERN: «Speichern» in der Bibliothek.
    //   Sonst steht vorne nichts. «In die Übemappe» liegt im Baukasten unter «Datei und Vorlagen» (o.mappe).
    function knopf(leiste, o) {
        if (!leiste) return;
        var m = ausMappe(), ausSus = !!m && INTERN, h = document.createElement("span"), warten = 0, fehlen = 0, melden = null;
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
            if (INTERN && !(m && m.zentral)) l.push(neuerKnopf(m ? "In der Bibliothek speichern" : "Speichern", function () { ablegen(false); }));
            leiste.prepend.apply(leiste, l);
        }
        function sagen(t) { (melden || h).textContent = t; }
        function mitLink(text, wort, ziel, neuerTab) { var a = document.createElement("a"); sagen(text + " "); a.textContent = wort; a.href = ziel; if (neuerTab) { a.target = "_blank"; a.rel = "noopener"; } (melden || h).append(a); }
        function ablegen(neu) {   // INTERN: ganzes Blatt in die Bibliothek. neu: nicht ersetzen, sondern als eigenen Eintrag
            var bib = neu ? "" : BAU.blattLesen(new URLSearchParams(location.hash.slice(1))).bib;
            if (ablegen.laeuft) return; ablegen.laeuft = true; sagen("Wird gespeichert …");
            jetzt().then(function (x) {
                fehlen = x.fehlen;
                if (fehlen && bib && !window.confirm("Auf diesem Gerät fehlen " + fehlen + " Bilder oder Notizen dieses Blatts. Wenn du speicherst, fehlen sie danach auch in der Bibliothek. Trotzdem speichern?")) { sagen("Nicht gespeichert."); return; }
                return speichern(x, bib, bib.slice(21)).catch(function (f) {
                    if (f.anders) return window.confirm("Dieses Blatt wurde inzwischen anderswo geändert, zum Beispiel auf einem anderen Gerät. Trotzdem ersetzen? In der Bibliothek holst du die andere Fassung mit «Rückgängig» zurück.") ? speichern(x, bib, "") : null;
                    if (f.weg) return window.confirm("Dieses Blatt gibt es in der Bibliothek nicht mehr. Als neues Blatt speichern?") ? speichern(x, "", "") : null;
                    throw f;
                }).then(function (a) {
                    if (!a) { sagen("Nicht gespeichert."); return; }
                    if (o.uebernehmen) o.uebernehmen(String(a.bib));
                    mitLink("Gespeichert: «" + a.titel + "»." + warnung(), "An SuS geben", "../#" + a.id);
                });
            }).catch(function (f) {
                console.error(f); if (f.anmelden) mitLink("Nicht gespeichert, die Anmeldung ist abgelaufen. Melde dich im neuen Tab an und speichere hier nochmals.", "Anmelden", "../", true);
                else sagen("Nicht gespeichert. " + (f.message || "") + " Dein Blatt bleibt auf diesem Gerät.");
            }).then(function () { ablegen.laeuft = false; });
        }
        function warnung() { return fehlen ? " Achtung: " + fehlen + " Bilder oder Notizen fehlen auf diesem Gerät." : ""; }
        function fehler(e) { console.error(e); clearTimeout(warten); sagen("Das hat nicht geklappt. Sichere das Blatt im Baukasten als Datei."); }
        function start(tun, wo) {
            clearTimeout(warten); melden = wo;
            var b = BAU.blattLesen(new URLSearchParams(location.hash.slice(1)));
            if (!b.module.length && !b.hand && !b.titel) sagen("Das Blatt ist noch leer."); else tun();
        }
        function zurueck() {
            if (!window.opener || window.opener.closed) { sagen(ausSus ? "Die SuS-Seite ist nicht mehr offen. Speichere das Blatt in der Bibliothek und plane es von dort ein." : "Die Übemappe ist nicht mehr offen. Sichere das Blatt im Baukasten als Datei."); if (ausSus) { vergessen(); m = null; zeichnen(); } return; }
            sagen("Wird übergeben …");
            jetzt().then(function (x) {
                warten = setTimeout(function () { sagen("Keine Antwort. Schau in der anderen Seite nach, ob das Blatt dort ist. Sonst sichere es im Baukasten als Datei."); }, 15000);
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
            neu = { fenster: f, ort: ort, blatt: jetzt() };
            neu.blatt.then(function (x) { fehlen = x.fehlen; }).catch(fehler);
            warten = setTimeout(function () { sagen(name + " hat sich nicht gemeldet. Versuche es noch einmal oder sichere das Blatt im Baukasten als Datei."); }, 20000);
        }
        window.addEventListener("message", function (e) {
            var x = e.data; if (!x || ERLAUBT.indexOf(e.origin) < 0) return;
            if (m && e.origin === m.herkunft && x.art === "mappe-antwort" && x.kennung === m.kennung) { clearTimeout(warten); if (x.ok && x.bib && o.uebernehmen) o.uebernehmen(String(x.bib)); sagen(String(x.text) + (x.ok ? warnung() : "")); return; }
            if (!neu || e.source !== neu.fenster || e.origin !== neu.ort) return;
            if (x.art === "blatt-bereit") { neu.blatt.then(function (b) { e.source.postMessage({ art: "blatt-neu", datei: b.datei, titel: b.titel, fehlen: b.fehlen }, e.origin); }, function () {}); }
            if (x.art === "blatt-da") { clearTimeout(warten); sagen("Das Blatt liegt auf der Seite Übemappe bereit. Wähle dort die Mappe." + warnung()); }
        });
        return { alsNeu: function (wo) { start(function () { ablegen(true); }, wo); } };
    }
    function kopieren(text, sagen) {
        function vonHand() { window.prompt("Link", text); }
        if (!navigator.clipboard) return vonHand();
        navigator.clipboard.writeText(text).then(sagen, vonHand);
    }
    return { gueltig: gueltig, bildIds: bildIds, packen: packen, sichern: sichern, einlesen: einlesen, ausMappe: ausMappe, empfangen: empfangen, knopf: knopf, kurzerLink: kurzerLink, gesichert: gesichert, INTERN: INTERN, BIB: BIB, api: api, anmelden: anmelden, kopieren: kopieren, mitBib: mitBib };
})();
// b.html und uebergabe.html sind nur Durchgänge: <p id="meldung" data-start="kurzerLink">
(function () { var p = document.querySelector("[data-start]"); if (p) BLATTDATEI[p.dataset.start](function (t) { p.textContent = t; }); })();
