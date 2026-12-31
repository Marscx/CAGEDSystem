// =============================================================================
// Bedienung des Arbeitsblatt-Baukastens (baukasten.html)
// =============================================================================
// Was es an Modulen gibt, steht in module.js. Diese Datei zeigt sie zum Aussuchen und stellt das Blatt zusammen.
// blatt = { titel, urheber, ablauf, sicht, kasten, name, eine, schablone, module: [Modul] }; ein Modul hat zusätzlich farben (selber gefärbt) und nr (nur für die Anzeige).
// Der ganze Stand steht in der Adresse hinter dem # und als Entwurf im Speicher dieses Browsers (localStorage), nie auf dem Server.
// Blätter aus der Übemappe haben einen eigenen Entwurf, damit sie den bisherigen nicht überschreiben (Übergabe: blattdatei.js).

(function () {
    "use strict";
    var $ = function (id) { return document.getElementById(id); };
    var ENTWURF = "baukasten-entwurf" + (BLATTDATEI.ausMappe() ? "-mappe" : ""), VORLAGEN = "baukasten-vorlagen", FAVORITEN = "baukasten-favoriten";
    var filter = {}, offen = null, verlauf = [], blatt, letzter = "", uhr = 0, lauf = 0, beginn = 0, frueher = [], nr = "", unveraendert = "";   // beginn: ab hier im Verlauf ist es dieses Blatt und nicht ein früheres. nr: Eintrag dieses Blatts unter «Datei», «Öffnen»; unveraendert: geöffnet und noch nichts geändert; frueher: [{ beginn, nr }] der Blätter davor

    function speicher(k, wert) {   // Safari im privaten Modus kann hier Fehler werfen: dann einfach ohne
        try { if (wert === undefined) return localStorage.getItem(k) || ""; localStorage.setItem(k, wert); } catch (e) { return ""; }
    }
    function knopf(text, gedrueckt, tun, name) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = text;
        if (gedrueckt !== null) b.setAttribute("aria-pressed", gedrueckt ? "true" : "false");
        if (name) { b.title = name; b.setAttribute("aria-label", name); }
        b.addEventListener("click", tun); return b;
    }

    // ---------- Stand ↔ Adresse ----------
    // Farben zählen in der Adresse die Griffbilder des ganzen Blatts, hier hängen sie am Modul: So bleiben sie beim Verschieben richtig.
    function anzahlGriffe(m) { if (m.t.datei) return 0; try { return (BAU.quelleVon(m).match(/^griff:/gm) || []).length; } catch (e) { return 0; } }
    // Auf dem Blatt gefärbte Punkte («Färben») würden im Editor neu gezeichnete verdecken: Wo sich ein Punkt ändert, gilt wieder die Zeichnung.
    function farbenLoesen(m) {
        var jetzt = BAU.griffeLesen(m.w.t), vorher = m.gezeichnet || jetzt; m.gezeichnet = BAU.griffeLesen(m.w.t); if (!m.farben.length) return;
        var wert = function (l, i, key) {
            var g = l[i], k = key.split("-"); if (!g) return ""; var b = +k[1] ? +k[1] + g.ab - 1 : 0;
            return g.punkte.filter(function (p) { return p.b === b && (p.bis ? p.bis <= +k[0] + 1 && +k[0] + 1 <= p.s : p.s === +k[0] + 1); }).map(function (p) { return p.farbe + "-" + p.text; }).join("|");
        };
        m.farben = m.farben.map(function (x) { return [x[0], x[1].split(",").filter(function (w) { var key = w.split("-").slice(0, 2).join("-"); return wert(vorher, x[0], key) === wert(jetzt, x[0], key); }).join(",")]; }).filter(function (x) { return x[1]; });
    }
    function lesen(text) {
        var b = BAU.blattLesen(new URLSearchParams(text)), start = 0;
        var teile = b.gefaerbt.split(";").map(function (x) { var k = /^(\d+):(.*)$/.exec(x); return k ? [+k[1], k[2]] : null; }).filter(Boolean);
        b.module.forEach(function (m) {
            var n = anzahlGriffe(m);
            m.farben = teile.filter(function (x) { return x[0] >= start && x[0] < start + n; }).map(function (x) { return [x[0] - start, x[1]]; });
            start += n;
        });
        return b;
    }
    function schreiben() {
        var start = 0, f = [];
        blatt.module.forEach(function (m) { if (m.farben.length) m.farben.forEach(function (x) { f.push((x[0] + start) + ":" + x[1]); }); start += anzahlGriffe(m); });
        blatt.gefaerbt = f.join(";");
        return BAU.blattSchreiben(blatt);
    }

    // Nach jeder Änderung: Adresse, Entwurf und Vorschau nachführen. warten = beim Tippen kurz abwarten
    function geaendert(warten, still) {   // still: Die Vorschau zeigt die Änderung schon (Handschrift in der Präsentation)
        var a = schreiben(), vorher = letzter;
        if (a !== letzter && still && verlauf[verlauf.length - 1] === a) { verlauf.pop(); letzter = a; }   // Handschrift ganz zurückgenommen
        if (a !== letzter) { if (!warten || Date.now() - geaendert.zuletzt > 1500) verlauf.push(letzter); if (verlauf.length > 100) { verlauf.shift(); beginn = Math.max(0, beginn - 1); frueher.forEach(function (f) { f.beginn = Math.max(0, f.beginn - 1); }); } letzter = a; geaendert.zuletzt = Date.now(); }
        history.replaceState(null, "", "#" + a); speicher(ENTWURF, a); halten(vorher);
        $("zurueck").disabled = !verlauf.length;
        $("oeffnen").href = "blatt.html#" + a;
        $("schreiben").href = "blatt.html#" + a + "&schreiben=1"; $("schreiben").setAttribute("aria-disabled", blatt.module.length ? "false" : "true");
        var anz = blatt.module.filter(function (m) { return !istTeil(m); }).length; $("r-blatt").textContent = "Mein Blatt" + (anz ? " (" + anz + ")" : "");
        standZeigen(); if (still) return;
        clearTimeout(uhr); uhr = setTimeout(vorschau, warten ? 350 : 0);
    }
    geaendert.zuletzt = 0;
    function laden(a) { blatt = lesen(a); letzter = schreiben(); offen = null; allesZeigen(); geaendert(); }

    // ---------- Blätter auf diesem Gerät (blaetter.js) ----------
    var MAPPE = BLATTDATEI.ausMappe(), INTERN = BLATTDATEI.INTERN, PERSON = !!MAPPE && !!MAPPE.person, gehalten = true;
    function halten(vorher) {   // Blätter aus einer Mappe oder einem Journal nicht: Sie gehören dorthin zurück
        if (MAPPE || letzter === unveraendert || BLAETTER.leer(letzter)) return;
        unveraendert = ""; var x = BLAETTER.halten(nr, letzter, vorher); nr = x.nr; gehalten = x.ok;
    }
    function zuordnen(neu) { var x = BLAETTER.gleich(letzter); nr = x ? x.nr : ""; unveraendert = x || !neu ? "" : letzter; }   // neu: ein blosser Link kommt erst mit der ersten Änderung in die Liste
    // Zu einem anderen Blatt. Das bisherige steht unter «Datei», «Öffnen», mit «Rückgängig» kommt man auch zurück. eigen: immer ein eigener Eintrag (Vorlage)
    function wechseln(a, eigen, wie) {
        var alt = letzter; blatt = lesen(a); letzter = schreiben(); offen = null;
        if (alt !== letzter) { frueher.push({ beginn: beginn, nr: nr }); verlauf.push(alt); beginn = verlauf.length; geaendert.zuletzt = 0; }
        zuordnen(eigen || wie === "link"); if (eigen) { nr = ""; unveraendert = letzter; }
        geaendert(); allesZeigen();
    }
    function sagen(text, tun, dialog) {   // kurze Meldung unter der Leiste oder in der Liste, tun = [Knopf, Funktion]
        var p = $(dialog ? "blaetter-meldung" : "blatt-meldung"); if (!dialog) clearTimeout(sagen.uhr); p.replaceChildren(text + " "); p.hidden = !text; if (tun) p.append(knopf(tun[0], null, tun[1]));
        if (!dialog) sagen.uhr = setTimeout(function () { p.hidden = true; }, 12000);
    }
    function neuesFenster(a) { window.open("baukasten.html#" + a, "_blank", "noopener"); }   // Dieser Tab gehört zu einem Blatt aus dem Journal oder der Mappe: Er bleibt, wie er ist
    $("neu").addEventListener("click", function () {
        if (MAPPE) { neuesFenster("bau=1"); return; }
        var war = !BLAETTER.leer(letzter); wechseln("bau=1"); bereich(true); $("suche").value = ""; listeZeigen();
        sagen("Neues Blatt." + (!war ? "" : gehalten ? " Das vorige findest du unter «Datei», «Öffnen»." : " Der Speicher des Browsers ist voll oder gesperrt. Zum vorigen Blatt kommst du nur mit «Rückgängig»."));
    });
    function blattOeffnen(x) {
        if (MAPPE) { neuesFenster(x.a); return; }
        $("blaetter").close(); if (x.nr === nr) return;
        wechseln(x.a); nr = x.nr; bereich(false); sagen("Geöffnet: " + BLAETTER.name(x.a) + ".");
    }
    function blattLoeschen(x) {
        var war = x.nr === nr, w = BLAETTER.loeschen(x.nr); if (!w) { blaetterZeigen(); return; }
        if (war) { nr = ""; wechseln("bau=1"); }
        blaetterZeigen();
        sagen("«" + BLAETTER.name(x.a) + "» ist auf diesem Gerät gelöscht." + (INTERN && /(^|&)bib=/.test(x.a) ? " In der Bibliothek bleibt die gespeicherte Fassung." : ""), ["Rückgängig", function () {
            BLAETTER.zurueck(w); if (war && BLAETTER.leer(letzter)) { wechseln(x.a); nr = x.nr; } blaetterZeigen(); sagen("Wieder da.", null, true);
        }], true);
    }
    var zeigt = 0;
    async function blaetterZeigen() {
        var l = BLAETTER.alle(), jetzt = ++zeigt; aufraeumenZeigen();
        if (INTERN) {   // Was genau so in der Bibliothek liegt, steht dort und nicht doppelt hier
            var da = await Promise.all(l.map(function (x) { return x.nr === nr ? false : BLATTDATEI.gesichert(x.a); })); if (jetzt !== zeigt) return;
            l = l.filter(function (x, i) { return !da[i]; });
        }
        $("blaetter-liste").replaceChildren.apply($("blaetter-liste"), l.map(function (x) {
            var li = document.createElement("li"), auf = knopf("", null, function () { blattOeffnen(x); }), n = document.createElement("b"), s = document.createElement("small"), d = new Date(x.zeit), wann = d.toLocaleDateString("de-CH") + ", " + d.toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" }), mitBib = /(^|&)bib=/.test(x.a);
            n.textContent = BLAETTER.name(x.a); s.textContent = wann + (x.nr === nr ? " · jetzt offen" : "") + (INTERN ? mitBib ? " · geändert, noch nicht gespeichert" : " · nur auf diesem Gerät" : ""); auf.append(n, s);
            if (INTERN && mitBib && x.nr === nr) BLATTDATEI.gesichert(x.a).then(function (k) { if (k) s.textContent = s.textContent.replace("geändert, noch nicht gespeichert", "gespeichert"); });
            li.append(auf, knopf("×", null, function () { blattLoeschen(x); }, "«" + n.textContent + "» auf diesem Gerät löschen")); return li;
        }));
        if (!l.length) { var li = document.createElement("li"); li.className = "hinweis"; li.textContent = INTERN ? "Auf diesem Gerät liegt nichts Ungespeichertes." : "Noch keine Blätter. Sobald du etwas auf ein Blatt legst, steht es hier."; $("blaetter-liste").append(li); }
    }
    // ---------- Nur in der Bibliothek: gespeicherte Blätter, auf allen Geräten dieselben ----------
    var zentral = [];
    function zentralHolen() {
        return BLATTDATEI.api().then(function (a) { zentral = a.blaetter; zentralZeigen(); }).catch(function (f) {
            if (f.anmelden) { BLATTDATEI.anmelden(); return; } $("blaetter-zentral").replaceChildren(f.message);
        });
    }
    function zentralZeigen() {
        var eben = function (t) { return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }, worte = eben($("bl-suche").value).split(/\s+/).filter(Boolean);
        var l = zentral.filter(function (x) { return worte.every(function (w) { return eben(x.titel).indexOf(w) >= 0; }); });
        $("blaetter-zentral").replaceChildren.apply($("blaetter-zentral"), l.slice(0, 40).map(function (x) {
            var li = document.createElement("li"), a = document.createElement("a"), n = document.createElement("b"), s = document.createElement("small");
            a.href = "b.html#" + x.kennung + ".bauen";
            n.textContent = x.titel; s.textContent = x.zeit.slice(0, 10).split("-").reverse().join("."); a.append(n, s); li.append(a); return li;
        }));
        if (l.length > 40 || !l.length) { var li = document.createElement("li"); li.className = "hinweis"; li.textContent = l.length ? "und " + (l.length - 40) + " weitere. Suche nach dem Titel." : zentral.length ? "Nichts gefunden." : "Noch nichts gespeichert."; $("blaetter-zentral").append(li); }
    }
    $("blaetter-auf").addEventListener("click", function () { sagen("", null, true); blaetterZeigen(); $("blaetter").showModal(); if (INTERN) { zentralHolen(); BLAETTER.aufraeumen(BLATTDATEI.gesichert).then(blaetterZeigen); } });
    $("blaetter-zu").addEventListener("click", function () { $("blaetter").close(); });
    $("blaetter").addEventListener("click", function (e) { if (e.target === this) this.close(); });

    // ---------- Vorschau: neues Blatt unsichtbar laden, dann austauschen (kein Flackern) ----------
    function vorschau() {
        var nr = ++lauf, r = document.createElement("iframe"), box = $("vorschau"), huelle = document.createElement("div"), module = blatt.module.slice(), dieses = blatt;
        r.title = "Blatt"; r.style.cssText = "width:794px;height:1123px"; huelle.className = "hoehe"; huelle.style.cssText = "position:absolute;visibility:hidden;width:100%";
        huelle.appendChild(r); box.appendChild(huelle);
        r.addEventListener("load", function () {
            var d = r.contentDocument, mal = 0;
            (function warten() {
                if (nr !== lauf) { huelle.remove(); return; }   // schon überholt
                if (!d.body.classList.contains("fertig") && mal++ < 300) { setTimeout(warten, 40); return; }
                var oben = box.scrollTop, seitlich = box.scrollLeft;
                [].slice.call(box.children).forEach(function (x) { if (x !== huelle && !x.matches(".zeiger-flaeche, .praes-hand")) x.remove(); });
                huelle.style.cssText = ""; r.id = "rahmen";
                var b = d.getElementById("blatt"), n = +b.dataset.seiten || 1;
                r.dataset.h = Math.max(1123, b.scrollHeight); einpassen(); box.scrollTop = oben; box.scrollLeft = seitlich || box.scrollLeft;
                $("seiten").textContent = !blatt.module.length ? "" : (n === 1 ? "1 Seite" : n + " Seiten") + (b.dataset.zuviel ? " (zu viel für eine Seite)" : "");
                d.addEventListener("click", function (e) { if (PRAES.an()) return; var m = e.target.closest("[data-modul]"); if (m) oeffnen(+m.dataset.modul); });
                markieren(); if (PRAES.an()) { handschrift(r, dieses, module, nr); PRAES.neuesBlatt(); }
            })();
        });
        r.src = "blatt.html?vorschau=1" + (PRAES.an() ? "&praes=1" : "") + "&n=" + nr + "#" + letzter;
    }
    function einpassen() {
        var r = $("rahmen"); if (!r) return;
        if (PRAES.an()) { PRAES.einpassen(); return; }
        var f = $("vorschau").clientWidth / 794; r.style.height = r.dataset.h + "px"; r.style.transform = "scale(" + f + ")";
        r.parentNode.style.height = Math.ceil(r.dataset.h * f) + "px";
    }
    window.addEventListener("resize", einpassen);
    function handschrift(r, dieses, module, nr) {   // Präsentation: Kennungen der Handschrift übernehmen. module: die Module, wie sie beim Zeichnen dieser Vorschau standen
        if (!r.contentWindow.HANDSCHRIFT || !r.contentWindow.HANDSCHRIFT.fern) return;   // leeres Blatt
        r.contentWindow.HANDSCHRIFT.fern.geschrieben = function (kopf, l) {
            if (dieses !== blatt) return;   // inzwischen ein anderes Blatt offen
            blatt.hand = kopf; module.forEach(function (m, i) { m.hand = l[i]; }); geaendert(false, nr === lauf);
        };
    }
    function markieren() {
        var r = $("rahmen"); if (!r || !r.contentDocument) return;
        [].forEach.call(r.contentDocument.querySelectorAll("[data-modul]"), function (e) { e.classList.toggle("offen", !$("blattteil").hidden && (!PRAES.an() || PRAES.fensterOffen()) && blatt.module[e.dataset.modul] === offen); });
    }

    // ---------- Links oben: Suchen oder Mein Blatt ----------
    // Formteile: ein Teil reicht bis zum nächsten. Vor dem ersten Teil stehen Module über die ganze Breite.
    function istTeil(m) { return !!m && m.t.id === "teil"; }
    function teilVon(i) { while (i >= 0 && !istTeil(blatt.module[i])) i--; return i; }
    function endeVon(i) { var j = i + 1; while (j < blatt.module.length && !istTeil(blatt.module[j])) j++; return j; }
    function teilName(m) { var x = BAU.teilText(m.w); return x.name || x.kurz; }
    function zielIndex() { var i = blatt.module.indexOf(offen); return i < 0 ? blatt.module.length : endeVon(teilVon(i)); }   // neue Module kommen ans Ende des offenen Teils
    function bereich(finden) {
        $("finden").hidden = !finden; $("blattteil").hidden = finden;
        $("r-finden").setAttribute("aria-pressed", finden ? "true" : "false"); $("r-blatt").setAttribute("aria-pressed", finden ? "false" : "true");
        markieren();
    }
    $("r-finden").addEventListener("click", function () { listeZeigen(); bereich(true); });
    $("r-blatt").addEventListener("click", function () { blattZeigen(); bereich(false); });
    function oeffnen(i) {
        offen = blatt.module[i] || null; blattZeigen(); bereich(false);
        var e = $("module").children[i]; if (e) e.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    // ---------- Buffet ----------
    BAU.KATEGORIEN.forEach(function (k) {
        filter[k.id] = [];
        var box = document.createElement("fieldset"), l = document.createElement("legend"), r = document.createElement("div");
        l.textContent = k.name; r.className = "knoepfe-wahl"; box.append(l, r); $("filter").appendChild(box);
        k.werte.forEach(function (x) {
            r.appendChild(knopf(x, false, function () {
                var i = filter[k.id].indexOf(x); if (i < 0) filter[k.id].push(x); else filter[k.id].splice(i, 1);
                this.setAttribute("aria-pressed", i < 0 ? "true" : "false"); listeZeigen();
            }));
        });
    });
    // Favoriten (Stern): bleiben in diesem Browser und stehen zuoberst
    function favoriten() { try { var l = JSON.parse(speicher(FAVORITEN) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
    function stern(t, fav) {
        var b = knopf("", fav.indexOf(t.id) >= 0, function () {   // Auslage nicht neu ordnen, sonst springt sie unter dem Finger weg
            var l = favoriten(), i = l.indexOf(t.id); if (i < 0) l.push(t.id); else l.splice(i, 1);
            speicher(FAVORITEN, JSON.stringify(l)); b.setAttribute("aria-pressed", i < 0 ? "true" : "false"); b.textContent = i < 0 ? "★" : "☆";
        }, t.titel + " als Favorit");
        b.className = "stern"; b.textContent = fav.indexOf(t.id) >= 0 ? "★" : "☆"; return b;
    }
    // Eine Zeile oder Kachel für ein Modul; name nur in der Auslage
    function eintrag(t, fav, name) {
        var li = document.createElement("li"), n = blatt.module.filter(function (m) { return m.t === t; }).length;
        var b = knopf("", null, function () { dazu(t); });
        b.innerHTML = "<b></b><small></small><span class=\"plus\" aria-hidden=\"true\"></span>";
        b.querySelector("b").textContent = name || t.titel;
        b.querySelector("small").textContent = t.eigen ? t.kann : (t.basis !== t.id ? ["Vorlage"] : []).concat(t.tags.inhalt, t.tags.technik, t.tags.stil).join(" · ") + " · Niveau " + t.stufe;
        b.querySelector(".plus").textContent = n ? n + " ✓" : "+"; if (n) b.className = "drauf";
        b.setAttribute("aria-label", t.titel + " aufs Blatt legen" + (n ? ", schon " + n + "-mal drauf" : ""));
        li.append(b, stern(t, fav)); return li;
    }
    // Auslage: die frei gestaltbaren Module, nach dem geordnet, was man damit tut. [Modul, kurzer Name]
    var AUSLAGE = {
        zeichnen: [
            ["griffbau", "Griffbild"],
            ["schlagbau", "Schlagmuster"],
            ["zupfbau", "Zupfmuster"],
            ["riff", "TAB und Noten"]],
        tippen: [["eigeneakkorde", "Akkorde"], ["eigenekadenz", "Kadenz"], ["power", "Powerchords"], ["lage", "Tonleiter"], ["intervall", "Intervalle"], ["form", "Akkordfolge"], ["rhythmusbau", "Rhythmus"]],
        einfuegen: [["text", "Text"], ["notizfeld", "Platz für Notizen"], ["ausschnitt", "PDF oder Bild"], ["griffleer", "Leere Griffbilder"], ["leer", "Leere Noten, TAB"], ["linien", "Schreiblinien"], ["verweis", "Riff-Verweis"], ["seite", "Neue Seite"]]
    };
    // Fertige Kapitel: Lernziele mit Arbeitsblatt, nach Stufen. Antippen legt alle Module des Kapitels aufs Blatt.
    function kapitelDazu(z) {
        var i = zielIndex(), neu = z.blatt.split(" | ").map(function (x) { var m = BAU.lesen("thema=" + x); m.farben = []; return m; });
        if (!blatt.module.length && !blatt.titel) blatt.titel = z.name;
        blatt.module.splice.apply(blatt.module, [i, 0].concat(neu)); offen = neu.length === 1 ? neu[0] : null; geaendert(); blattZeigen(); bereich(false);
    }
    LERNZIELE.STUFEN.forEach(function (s) {
        var l = LERNZIELE.finden({ stufe: s.nr, mitBlatt: true }).filter(function (z) { return !/^https:/.test(z.blatt); }); if (!l.length) return;
        var d = document.createElement("details"), k = document.createElement("summary"), ul = document.createElement("ul"), nr = 0;
        d.className = "klapp"; k.textContent = "Stufe " + s.nr + ", " + s.name + " (" + l.length + ")"; ul.className = "kapitel"; d.append(k, ul); $("kapitel").appendChild(d);
        l.sort(function (a, b) { return a.bereich - b.bereich; }).forEach(function (z) {
            if (z.bereich !== nr) { nr = z.bereich; var h = document.createElement("li"); h.className = "titel"; h.textContent = LERNZIELE.BEREICHE[nr - 1].name; ul.appendChild(h); }
            var li = document.createElement("li"), e;
            if (/^blatt\.html/.test(z.blatt)) { e = document.createElement("a"); e.href = z.blatt; e.target = "_blank"; e.rel = "noopener"; e.textContent = z.name + " ↗"; }   // eigenes fertiges Blatt, nicht aus Modulen
            else e = knopf(z.name, null, function () { kapitelDazu(z); });
            li.appendChild(e); ul.appendChild(li);
        });
    });
    function listeZeigen() {
        var fav = favoriten().filter(function (id) { return BAU.ALLE.some(function (t) { return t.id === id; }); }), modul = function (id) { return BAU.ALLE.filter(function (t) { return t.id === id; })[0]; };
        var n = Object.keys(filter).reduce(function (s, k) { return s + filter[k].length; }, 0), gesucht = !!$("suche").value.trim();
        $("filterzahl").textContent = n ? "(" + n + ")" : "";
        var zt = blatt.module[teilVon(zielIndex() - 1)]; $("ziel").hidden = !zt || zt.w.art === "ende"; if (!$("ziel").hidden) $("ziel").textContent = "Kommt in den Teil: " + teilName(zt);
        // Ohne Suche die Auslage, beim Suchen nur die Treffer
        $("auslage").hidden = gesucht; $("filterbox").hidden = gesucht && !n;
        $("favoriten").hidden = !fav.length; $("favoriten").querySelector("ul").replaceChildren.apply($("favoriten").querySelector("ul"), fav.map(function (id) { return eintrag(modul(id), fav); }));
        Object.keys(AUSLAGE).forEach(function (k) { $(k).replaceChildren.apply($(k), AUSLAGE[k].map(function (x) { return eintrag(modul(x[0]), fav, x[1]); })); });
        var l = !gesucht && !n ? [] : BAU.finden($("suche").value, filter), istFav = function (t) { return fav.indexOf(t.id) >= 0; };
        l = l.filter(istFav).concat(l.filter(function (t) { return !istFav(t); }));
        $("treffer").textContent = !gesucht && !n ? "" : l.length ? l.length === 1 ? "1 Modul" : l.length + " Module" : "Nichts gefunden. Versuche es mit einem kürzeren Wort oder weniger Filtern.";
        $("liste").replaceChildren.apply($("liste"), l.map(function (t) { return eintrag(t, fav); }));
    }
    function teilDazu(art) {   // Formteil nach dem offenen Teil, sonst am Schluss
        var m = BAU.lesen("thema=teil&art=" + art), i = zielIndex(); m.farben = []; blatt.module.splice(i, 0, m); offen = m; geaendert(); oeffnen(i);
    }
    BAU.TEILE.forEach(function (x) { $("teilwahl").appendChild(knopf(x[1], null, function () { teilDazu(x[0]); })); });
    [["notizfeld", "Platz für Notizen"], ["text", "Text mit der Tastatur"]].forEach(function (x) {
        $("schreibwahl").appendChild(knopf("+ " + x[1], null, function () {
            var m = BAU.lesen("thema=" + x[0]), i = offen && !istTeil(offen) ? blatt.module.indexOf(offen) + 1 : zielIndex(); m.farben = []; blatt.module.splice(i, 0, m); offen = m; geaendert(); oeffnen(i);
        }));
    });
    function einfuegen(m, i) { m.farben = m.farben || []; blatt.module.splice(i, 0, m); offen = m; geaendert(); }
    // Namen, auf die man verweisen kann: alle eigenen Überschriften
    function namen() { var l = []; blatt.module.forEach(function (m) { var x = m.h === "-" || istTeil(m) ? "" : m.h.replace(/,/g, " ").trim(); if (x && l.indexOf(x) < 0) l.push(x); }); return l; }
    function ausschneiden(teil) {   // teil: Formteil, in den der Ausschnitt kommt (sonst der offene)
        var l = blatt.module, ziel = teil || l[teilVon(zielIndex() - 1)], teile = l.filter(function (m) { return istTeil(m); });
        var erster = l.length ? !istTeil(l[0]) : false;
        AUSSCHNITT.oeffnen({
            teile: (erster || !teile.length ? [["-1", "vor den Formteilen"]] : []).concat(teile.map(function (m, i) { return [String(i), teilName(m) + (teile.filter(function (x) { return teilName(x) === teilName(m); }).length > 1 ? " (" + (i + 1) + ". Teil)" : "")]; })),
            teil: String(teile.indexOf(ziel)), namen: namen(),
            dazu: function (id, name, wahl, stelle) {
                var m = BAU.lesen("thema=ausschnitt&bild=" + id), vorige = blatt.module.filter(function (x) { return x.t.id === "ausschnitt" && x.w.link; }).pop();
                m.h = name; m.w.wo = stelle; if (vorige) m.w.link = vorige.w.link;   // meistens aus denselben Noten
                einfuegen(m, endeVon(teile[+wahl] ? blatt.module.indexOf(teile[+wahl]) : -1)); blattZeigen(); bereich(false);
            }
        });
    }
    function umbenennen(alt, neu) {   // Verweise folgen dem neuen Namen
        alt = alt.replace(/,/g, " ").trim(); neu = neu.replace(/,/g, " ").trim(); if (!alt || !neu || alt === neu || namen().indexOf(alt) >= 0) return;
        blatt.module.forEach(function (m) { if (m.t.id === "verweis") m.w.auf = BAU.verweisText(BAU.verweise(m.w.auf).map(function (x) { return { name: x.name === alt ? neu : x.name, mal: x.mal }; })); });
    }
    function dazu(t) {
        if (t.id === "ausschnitt") { ausschneiden(); return; }
        var m = BAU.vorwahl(t, $("suche").value); m.farben = [];
        if (t.neu) m.w.z = Math.floor(Math.random() * 9999) + 1;
        var i = zielIndex(); blatt.module.splice(i, 0, m); if (t.id !== "seite") offen = m; geaendert();
        if (t.id !== "seite") oeffnen(i); else listeZeigen();   // gleich anpassen
    }
    $("suche").addEventListener("input", listeZeigen);

    // ---------- Mein Blatt ----------
    function blattZeigen() {
        if ($("titel") !== document.activeElement) $("titel").value = blatt.titel;
        ["urheber", "ablauf"].forEach(function (k) { if ($(k) !== document.activeElement) $(k).value = blatt[k]; });
        $("stueck").hidden = !blatt.module.some(istTeil) && !blatt.ablauf; if (!$("stueck").hidden && !blattZeigen.formteile) { blattZeigen.formteile = true; $("formteile").open = true; }   // bei einem Stück einmal von selber offen
        [["sichtwahl", "sicht"], ["kastenwahl", "kasten"]].forEach(function (x) { [].forEach.call($(x[0]).querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", b.dataset.s === blatt[x[1]] ? "true" : "false"); }); });
        $("name").setAttribute("aria-pressed", blatt.name ? "true" : "false"); $("eine").setAttribute("aria-pressed", blatt.eine ? "true" : "false");
        $("schablone-hinweis").hidden = !blatt.schablone || !blatt.module.some(function (m) { return m.t.basis === "griffbau"; });
        [].forEach.call($("schablonenwahl").querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", b.dataset.s === blatt.schablone ? "true" : "false"); });
        $("leer").hidden = blatt.module.length > 0;
        $("module").replaceChildren.apply($("module"), blatt.module.map(modulZeigen));
        vorlagenZeigen(); aufraeumenZeigen(); markieren();
    }
    function wortSetzen(wort, m) {
        if (!istTeil(m)) {
            var n = m.t.id === "verweis" ? m.w.auf.trim() : m.h !== "-" ? m.h.trim() : "", s = document.createElement("small"); wort.replaceChildren(n || m.t.titel); if (n) { s.textContent = { ausschnitt: "Ausschnitt", verweis: "Verweis" }[m.t.id] || m.t.titel; wort.append(s); }
            return;
        }
        var x = BAU.teilText(m.w), b = document.createElement("b"); b.className = "kurz"; b.textContent = x.kurz; wort.replaceChildren(); if (x.kurz) wort.append(b); wort.append(x.name);
    }
    function teilZeigen(m, i) {   // Verschieben, Verdoppeln und Entfernen gelten für den Teil mit allen seinen Modulen
        var li = document.createElement("li"), kopf = document.createElement("div"), l = blatt.module, e = endeVon(i), name = teilName(m), vor = i ? teilVon(i - 1) : -1, n = e - i - 1;
        kopf.className = "module-kopf"; li.className = "teil" + (m === offen ? " offen" : "") + (m.w.auswendig === "1" ? " gelernt" : "");
        var wort = knopf("", null, function () { offen = m === offen ? null : m; blattZeigen(); }); wort.className = "wort"; wort.setAttribute("aria-expanded", m === offen ? "true" : "false"); wortSetzen(wort, m);
        var hoch = knopf("↑", null, function () { l.splice.apply(l, [vor, 0].concat(l.splice(i, e - i))); blattZeigen(); geaendert(); }, name + " mit Modulen nach oben");
        var runter = knopf("↓", null, function () { var b = l.splice(i, e - i); l.splice.apply(l, [endeVon(i), 0].concat(b)); blattZeigen(); geaendert(); }, name + " mit Modulen nach unten");
        hoch.disabled = vor < 0; runter.disabled = e >= l.length;
        kopf.append(wort, hoch, runter, knopf("⧉", null, function () {
            var k = l.slice(i, e).map(function (x) { var y = BAU.lesen(BAU.schreiben(x)); y.farben = x.farben.slice(); return y; }); l.splice.apply(l, [e, 0].concat(k)); offen = k[0]; blattZeigen(); geaendert();
        }, name + " mit Modulen verdoppeln"), knopf("×", null, function () { var weg = l.splice(i, e - i); if (weg.indexOf(offen) >= 0) offen = null; blattZeigen(); geaendert(); }, name + (n ? " mit " + (n === 1 ? "1 Modul" : n + " Modulen") : "") + " entfernen"));
        li.appendChild(kopf);
        if (m.w.art !== "ende") {
            var r = document.createElement("div"); r.className = "knoepfe-wahl teil-knoepfe";
            r.append(knopf(m.w.auswendig === "1" ? "Auswendig ✓" : "Auswendig", m.w.auswendig === "1", function () { m.w.auswendig = m.w.auswendig === "1" ? "0" : "1"; blattZeigen(); geaendert(); }),
                knopf("+ PDF", null, function () { ausschneiden(m); }, "Ausschnitt aus PDF oder Bild in " + name + " einfügen"),
                knopf("+ Riff-Verweis", null, function () { einfuegen(BAU.lesen("thema=verweis"), endeVon(blatt.module.indexOf(m))); blattZeigen(); }, "Verweis auf ein Riff in " + name + " einfügen"),
                knopf("+ Modul", null, function () { offen = m; listeZeigen(); bereich(true); }, "Modul in " + name + " einfügen"));
            li.appendChild(r);
        }
        if (m === offen) li.appendChild(felderZeigen(m));
        return li;
    }
    function modulZeigen(m, i) {
        if (istTeil(m)) return teilZeigen(m, i);
        var li = document.createElement("li"), kopf = document.createElement("div"), l = blatt.module;
        kopf.className = "module-kopf"; var zt = blatt.module[teilVon(i)]; li.className = (m === offen ? "offen" : "") + (zt && zt.w.art !== "ende" ? " im-teil" : "");
        var wort = knopf("", null, function () { offen = m === offen ? null : m; blattZeigen(); }); wortSetzen(wort, m);
        wort.className = "wort"; wort.setAttribute("aria-expanded", m === offen ? "true" : "false");
        var tausch = function (r) { return function () { var j = i + r; l.splice(i, 1); l.splice(j, 0, m); blattZeigen(); geaendert(); }; };
        var hoch = knopf("↑", null, tausch(-1), m.t.titel + " nach oben"), runter = knopf("↓", null, tausch(1), m.t.titel + " nach unten");
        hoch.disabled = i === 0; runter.disabled = i === l.length - 1;
        kopf.append(wort, hoch, runter, knopf("⧉", null, function () {
            var k = BAU.lesen(BAU.schreiben(m)); k.farben = m.farben.slice(); l.splice(i + 1, 0, k); offen = k; blattZeigen(); geaendert();
        }, m.t.titel + " verdoppeln"), knopf("×", null, function () { l.splice(i, 1); if (offen === m) offen = null; blattZeigen(); geaendert(); }, m.t.titel + " entfernen"));
        li.appendChild(kopf);
        if (m === offen && m.t.id !== "seite") li.appendChild(felderZeigen(m));
        return li;
    }
    // Die Einstellungen eines Moduls in aufklappbaren Gruppen. Was hier nicht steht, gehört zum Inhalt.
    // Welche Gruppen offen sind, gilt für alle Module und bleibt in diesem Browser.
    var GRUPPEN = [["inhalt", "Inhalt"], ["takt", "Takt und Länge"], ["griff", "Griff und Saiten"], ["akkorde", "Akkorde dazu"], ["anzeige", "Anzeige und Beschriftung"], ["platz", "Grösse und Platz"]];
    var FELDGRUPPE = { takt: "takt", unter: "takt", takte: "takt", schlaege: "takt", zeilen: "takt", wdh: "takt", form: "griff", satz: "griff", finger: "griff", mollcg: "griff", saiten: "griff", umfang: "griff", gruppe: "griff",
        text: "anzeige", zeige: "anzeige", sicht: "anzeige", zaehlen: "anzeige", worte: "anzeige", fingersatz: "anzeige", griffe: "anzeige", penta: "anzeige", folge: "anzeige", ukename: "anzeige", bilder: "anzeige", zeigen: "anzeige" };
    var GRUPPEN_OFFEN = "baukasten-gruppen", gruppenOffen = (function () { try { var l = JSON.parse(speicher(GRUPPEN_OFFEN)); return Array.isArray(l) ? l : ["inhalt"]; } catch (e) { return ["inhalt"]; } })();
    function gruppeVon(t, f) {
        if (t.basis === "griffbau" && f.id !== "t") return "anzeige";
        if (f.name === "Vorzeichen") return "takt";
        if (t.basis === "schlagbau" && (f.id === "liste" || f.id === "griffe")) return "akkorde";
        if (t.felder.length <= 3 || f.eingabe && f.id !== "worte") return "inhalt";   // wenige Einstellungen: alle auf einen Blick
        return FELDGRUPPE[f.id] || "inhalt";
    }
    function gruppieren(box) {   // Felder mit data-g in ihre Gruppe legen; daneben steht, was gerade gewählt ist
        var teile = GRUPPEN.map(function (g) {
            var l = [].filter.call(box.children, function (e) { return e.dataset.g === g[0]; }); if (!l.length) return null;
            var d = document.createElement("details"), k = document.createElement("summary"), w = document.createElement("small");
            d.className = "klapp"; d.open = gruppenOffen.indexOf(g[0]) >= 0; k.append(g[1], w); d.append(k); d.append.apply(d, l);
            d.addEventListener("toggle", function () { var i = gruppenOffen.indexOf(g[0]); if (d.open === (i >= 0)) return; if (d.open) gruppenOffen.push(g[0]); else gruppenOffen.splice(i, 1); speicher(GRUPPEN_OFFEN, JSON.stringify(gruppenOffen)); });
            return { d: d, w: w, name: g[0] };
        }).filter(Boolean);
        box.prepend.apply(box, teile.map(function (x) { return x.d; }));
        var gewaehlt = function () {
            teile.forEach(function (x) {
                if (x.name === "inhalt") return;
                x.w.textContent = [].map.call(x.d.querySelectorAll("button[aria-pressed=true], select, input"), function (e) { return e.tagName === "SELECT" ? e.value && e.selectedOptions[0] ? e.selectedOptions[0].text : "" : e.tagName === "INPUT" ? e.value.trim() : e.textContent; }).filter(function (y) { return y && !/^(Automatisch|ja$|nein$)/i.test(y); }).join(", ");
            });
        };
        gewaehlt(); ["click", "input", "change"].forEach(function (a) { box.addEventListener(a, function () { setTimeout(gewaehlt); }); });
    }
    function felderZeigen(m) {
        var box = document.createElement("div"), t = m.t; box.className = "module-felder";
        var ordnen = function (g) { [].forEach.call(box.children, function (e) { if (!e.dataset.g) e.dataset.g = g; }); };   // alles, was seit dem letzten Mal dazukam
        var neu = function (stand) { if (!stand) m.farben = []; geaendert(); if (istTeil(m)) wortSetzen(box.parentNode.querySelector(".wort"), m); };   // andere Bilder: eigene Farben passen nicht mehr
        function gruppe(name, werte, an, tun) {
            var f = document.createElement("fieldset"), l = document.createElement("legend"), r = document.createElement("div");
            l.textContent = name; r.className = "knoepfe-wahl"; f.append(l, r); box.appendChild(f);
            var malen = function () { [].forEach.call(r.children, function (b, i) { b.setAttribute("aria-pressed", an(werte[i][0]) ? "true" : "false"); }); };
            werte.forEach(function (x) { r.appendChild(knopf(x[1], false, function () { tun(x[0]); malen(); })); });
            malen(); return f;
        }
        if (t.darstellung) gruppe("Zeigen als", [["griff", "Griffbild"], ["tab", "TAB"], ["noten", "Noten"]].slice(t.ohneGriff ? 1 : 0), function (x) { return STUFEN.teileVon(m.w.noten)[x]; }, function (x) {
            var teile = STUFEN.teileVon(m.w.noten); teile[x] = !teile[x];
            var art = STUFEN.artVon(teile.griff, teile.noten, teile.tab); if (art !== undefined && !(t.ohneGriff && !teile.noten && !teile.tab)) { var g = STUFEN.teileVon(m.w.noten).griff === teile.griff; m.w.noten = art; neu(g); frisch(); }   // etwas muss sichtbar bleiben
        });
        ordnen("anzeige");
        // Module mit Feldern, die voneinander abhängen: nach einer Wahl alle Felder neu zeigen (gleicher Knopf bleibt angewählt)
        var frisch = function () {
            var li = box.parentNode, f = [].slice.call(li.querySelectorAll("button,select,input")), i = f.indexOf(document.activeElement);
            box.replaceWith(felderZeigen(m)); if (i >= 0) { var g = li.querySelectorAll("button,select,input")[i]; if (g) g.focus({ preventScroll: true }); }
        };
        var setze = function (f, wert) { var alt = { takt: m.w.takt, unter: m.w.unter, takte: m.w.takte }; m.w[f.id] = wert; BAU.geaendert(m, f.id, alt); };
        t.felder.forEach(function (f) { if (!f.wenn || f.wenn(m.w)) { feldBauen(f); ordnen(gruppeVon(t, f)); } });
        function feldBauen(f) {
            if (f.ausgang) {   // fertiges Muster einsetzen, danach frei änderbar
                var fa = document.createElement("fieldset"), aa = document.createElement("label"), sa = document.createElement("select"); aa.className = "feld"; aa.textContent = f.name; sa.id = aa.htmlFor = "ausgang";
                sa.add(new Option("Muster einsetzen …", "")); f.ausgang.forEach(function (x, i) { sa.add(new Option(x[0], i)); });
                sa.addEventListener("change", function () { if (sa.value === "") return; Object.assign(m.w, f.ausgang[+sa.value][1]); neu(); frisch(); }); fa.append(aa, sa); box.appendChild(fa); return;
            }
            if (MUSTER[f.eingabe]) {
                var fm = document.createElement("fieldset"), lm = document.createElement("legend"); lm.textContent = f.name; fm.appendChild(lm); box.appendChild(fm);
                if (f.eingabe === "griff") m.gezeichnet = BAU.griffeLesen(m.w.t);
                MUSTER[f.eingabe](fm, { w: m.w, aendern: function () { if (f.eingabe === "griff") farbenLoesen(m); neu(); } }); return;
            }
            if (f.eingabe === "tab") {
                var ed = document.createElement("fieldset"); box.appendChild(ed);
                m.eingabe = null; setTimeout(function () { m.eingabe = TABEINGABE.starten(ed, { text: m.w.t, takt: function () { return m.w.takt; }, aendern: function (x) { m.w.t = x; geaendert(); } }); }); return;
            }
            if (f.eingabe) {
                var fs = document.createElement("fieldset"), lab = document.createElement("label"), e = document.createElement(f.eingabe === "text" ? "textarea" : "input"), h = document.createElement("p");
                lab.className = "feld"; lab.textContent = f.name; e.value = m.w[f.id]; if (f.eingabe === "zeile") e.type = "text";
                e.id = lab.htmlFor = "eingabe-" + f.id; e.autocapitalize = f.eingabe === "text" ? "sentences" : "off"; e.spellcheck = f.eingabe === "text"; h.className = "hinweis"; h.textContent = f.hilfe || "";
                e.addEventListener("input", function () { m.w[f.id] = e.value; m.farben = []; geaendert(true); if (istTeil(m) || f.namen) wortSetzen(box.parentNode.querySelector(".wort"), m); });
                fs.append(lab, e);
                if (f.formzeichen) {   // Formzeichen an der Schreibmarke einsetzen
                    var fz = document.createElement("div"), fh = document.createElement("p"); fz.className = "knoepfe-wahl oben-abstand"; fz.setAttribute("role", "group"); fz.setAttribute("aria-label", "Formzeichen einsetzen");
                    [["|:", "{", "Wiederholung beginnt"], [":|", "}", "Wiederholung endet"], ["1.", "1.", "Klammer 1"], ["2.", "2.", "Klammer 2"], ["Abschnitt", "[A]", "Abschnitt mit Namen"], ["Segno", "Segno", "Segno: Sprungziel von D.S."], ["zur Coda", "zur Coda", "Hier zur Coda springen"], ["Coda", "Coda", "Hier beginnt die Coda"],
                     ["D.S. al Coda", "D.S. al Coda", "Vom Segno bis zur Coda"], ["D.C. al Fine", "D.C. al Fine", "Von vorne bis Fine"], ["Fine", "Fine", "Hier ist Schluss"]].forEach(function (z) {
                        var kn = knopf(z[0], null, function () {
                            var p = e.selectionStart, q = e.selectionEnd, vorne = e.value.slice(0, p), x = (vorne && !/\s$/.test(vorne) ? " " : "") + z[1] + (/^\s/.test(e.value.slice(q)) ? "" : " ");
                            e.setRangeText(x, p, q, "end"); e.focus({ preventScroll: true }); m.w[f.id] = e.value; m.farben = []; geaendert(true);
                        }, z[2]);
                        kn.addEventListener("mousedown", function (x) { x.preventDefault(); }); fz.appendChild(kn);   // Schreibmarke behalten
                    });
                    fh.className = "hinweis"; fh.textContent = "Setz die Schreibmarke in den Takt und tippe ein Zeichen an. Im Feld stehen { und } für die Wiederholung, auf dem Blatt die üblichen Zeichen. |: 1. 2. Abschnitt, Segno und Coda gehören an den Anfang des Takts, die anderen ans Ende."; fs.append(fz, fh);
                }
                if (f.eingabe === "akkorde") {   // Akkorde einer Tonart einsetzen, alles transponieren
                    e.type = "text"; var hilf = document.createElement("div"), st = document.createElement("select"); hilf.className = "knoepfe-wahl oben-abstand";
                    st.setAttribute("aria-label", "Akkorde einer Tonart einsetzen"); st.add(new Option("Akkorde einer Tonart …", ""));
                    BAUSTEIN.DUR_NAME.forEach(function (d) { st.add(new Option(d + "-Dur: " + BAUSTEIN.leiterAkkorde(d), d)); }); BAUSTEIN.DUR_NAME.forEach(function (d) { st.add(new Option(d + "-Dur, Vierklänge: " + BAUSTEIN.leiterAkkorde(d, true), d + "7")); });
                    var setzeListe = function (x) { m.w[f.id] = e.value = x; neu(); };
                    st.addEventListener("change", function () { if (st.value) setzeListe(t.basis === "power" ? BAUSTEIN.leiterAkkorde(st.value.replace("7", "")).replace(/m(?=\s|$)/g, "").replace(/(\S+)/g, "$15") : BAUSTEIN.leiterAkkorde(st.value.replace("7", ""), /7$/.test(st.value))); st.value = ""; });
                    var tr = function (n) { return function () { setzeListe(BAUSTEIN.transponieren(e.value, n)); }; };
                    hilf.append(knopf("½ Ton +", null, tr(1), "Alle Akkorde einen Halbton höher"), knopf("½ Ton −", null, tr(-1), "Alle Akkorde einen Halbton tiefer"), st); fs.append(hilf);
                }
                if (f.namen) {   // Namen vom Blatt anhängen, Wiederholungen zum letzten setzen
                    var nr = document.createElement("div"), mr = document.createElement("div"); nr.className = mr.className = "knoepfe-wahl oben-abstand";
                    var schreib = function (x) { m.w[f.id] = e.value = x; neu(true); wortSetzen(box.parentNode.querySelector(".wort"), m); };
                    namen().forEach(function (n) { nr.appendChild(knopf(n, null, function () { schreib(BAU.verweisText(BAU.verweise(e.value).concat({ name: n, mal: "" }))); })); });
                    ["", "2", "4", "8", "16"].forEach(function (n) { mr.appendChild(knopf(n ? n + "×" : "1×", null, function () { var l = BAU.verweise(e.value); if (!l.length) return; l[l.length - 1].mal = n; schreib(BAU.verweisText(l)); })); });
                    if (!nr.children.length) { nr.className = "hinweis"; nr.textContent = "Gib einem Modul unter «Beschriftung» einen Namen, zum Beispiel Riff 1. Dann steht er hier zum Antippen."; }
                    fs.append(nr, mr);
                }
                if (f.eingabe === "text") {   // Knöpfe für alle, die # - ** nicht tippen wollen
                    var kt = document.createElement("div"); kt.className = "knoepfe-wahl oben-abstand"; if (m.w.schrift === "fest") e.classList.add("fest");
                    var ersetzen = function (von, bis, x, a, b) { e.setRangeText(x, von, bis, "end"); e.focus({ preventScroll: true }); e.setSelectionRange(a, b); m.w[f.id] = e.value; m.farben = []; geaendert(true); };
                    var zeilen = function (zeichen) { return function () {   // Zeichen vor alle markierten Zeilen, nochmals antippen nimmt es weg
                        var von = e.value.lastIndexOf("\n", e.selectionStart - 1) + 1, bis = e.value.indexOf("\n", Math.max(von, e.selectionEnd - (e.selectionEnd > e.selectionStart ? 1 : 0))); if (bis < 0) bis = e.value.length;
                        var l = e.value.slice(von, bis).split("\n"), da = l.every(function (z) { return !z.trim() || z.indexOf(zeichen) === 0; }) && l.some(function (z) { return z.trim(); });
                        var x = l.map(function (z) { var ohne = z.replace(/^(#+|-)\s+/, ""); return da ? ohne : z.trim() || l.length === 1 ? zeichen + ohne : z; }).join("\n");
                        ersetzen(von, bis, x, l.length > 1 ? von : von + x.length, von + x.length);
                    }; };
                    kt.append(knopf("Fett", null, function () { var a = e.selectionStart, b = e.selectionEnd, x = e.value.slice(a, b); ersetzen(a, b, "**" + x + "**", a + 2, b + 2); }), knopf("Zwischentitel", null, zeilen("# ")));
                    if (m.w.schrift !== "fest") kt.append(knopf("Liste", null, zeilen("- ")));
                    [].forEach.call(kt.children, function (b) { b.addEventListener("mousedown", function (x) { x.preventDefault(); }); });   // Markierung im Text behalten
                    fs.append(kt); if (m.w.schrift === "fest") h.textContent = "Akkorde in die Zeile über dem Text setzen, mit Leerschlägen an die richtige Stelle schieben. Leere Zeile = neue Strophe, # am Zeilenanfang = Zwischentitel";
                }
                fs.append(h); box.appendChild(fs); return;
            }
            if (f.liste) {   // viele Werte: Auswahlliste statt Knöpfe
                var fl = document.createElement("fieldset"), la = document.createElement("label"), s = document.createElement("select");
                la.className = "feld"; la.textContent = f.name; s.id = la.htmlFor = "wahl-" + f.id;
                f.werte.forEach(function (x) { s.add(new Option(x[1], x[0], false, x[0] === m.w[f.id])); });
                s.addEventListener("change", function () { setze(f, s.value); neu(); frisch(); if (m.eingabe) m.eingabe.zeichnen(); }); fl.append(la, s); box.appendChild(fl); return;
            }
            gruppe(f.name, f.erlaubt ? f.werte.filter(function (x) { return f.erlaubt(m.w, x[0]); }) : f.werte, function (x) { return f.viele ? m.w[f.id].indexOf(x) >= 0 : m.w[f.id] === x; }, function (x) {
                if (!f.viele) setze(f, x);
                else {   // Reihenfolge wie in der Liste; mindestens eines bleibt gewählt
                    var an = m.w[f.id].indexOf(x) >= 0, l = f.werte.map(function (y) { return y[0]; }).filter(function (y) { return y === x ? !an : m.w[f.id].indexOf(y) >= 0; });
                    if (l.length) m.w[f.id] = l;
                }
                neu(); frisch(); if (m.eingabe) m.eingabe.zeichnen();
            });
        }
        if (istTeil(m)) return box;
        if (BAU.hatGriff(m)) {   // gilt für alle Griffbilder des Moduls
            if (!/^griff(bau|leer)$/.test(t.basis)) {
                var gb = gruppe("Bünde der Griffbilder", [["", "Automatisch"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["10", "10"], ["12", "12"], ["15", "Ganzes Griffbrett (15)"], ["22", "Ganzes Griffbrett (22)"]], function (x) { return m.bu === x; }, function (x) { m.bu = x; neu(); });
                var gh = document.createElement("p"); gh.className = "hinweis"; gh.textContent = "Braucht ein Griff mehr Bünde, zeigt das Bild so viele wie nötig."; gb.appendChild(gh);
            }
            gruppe("Griffbilder pro Zeile", [["", "Automatisch"]].concat("12345678".split("").map(function (x) { return [x, x]; })), function (x) { return m.pz === x; }, function (x) { m.pz = x; neu(true); });
        }
        if (t.id !== "verweis" && !t.ohneGroesse) gruppe("Grösse", [["sk", "Sehr klein"], ["k", "Klein"], ["m", "Mittel"], ["g", "Gross"], ["sg", "Sehr gross"]], function (x) { return m.gr === x; }, function (x) { m.gr = x; neu(true); });
        ordnen("platz");
        gruppe("Breite", [[false, "Ganz"], [true, "Halb"]], function (x) { return m.halb === x; }, function (x) { m.halb = x; neu(true); });
        ordnen("platz");
        var u = document.createElement("fieldset"), ul = document.createElement("label"), ue = document.createElement("input");
        ul.className = "feld"; ul.textContent = "Beschriftung"; ul.htmlFor = ue.id = "modul-titel"; ue.type = "text"; ue.value = m.h === "-" ? "" : m.h; ue.placeholder = t.ohneTitel || m.h === "-" ? "keine" : "automatisch";
        var vorher = ue.value;
        ue.addEventListener("input", function () { m.h = ue.value; geaendert(true); wortSetzen(box.parentNode.querySelector(".wort"), m); });
        ue.addEventListener("change", function () { umbenennen(vorher, ue.value); vorher = ue.value; geaendert(); }); u.append(ul, ue); box.appendChild(u);
        if (blatt.module.some(istTeil) && t.id !== "verweis") { var uh = document.createElement("p"); uh.className = "hinweis"; uh.textContent = "Mit einem Namen wie Riff 1 kannst du in anderen Teilen darauf verweisen."; u.appendChild(uh); }
        if (!t.ohneTitel) { var w = document.createElement("div"); w.className = "knoepfe-wahl oben-abstand"; w.appendChild(knopf("Ohne Beschriftung", m.h === "-", function () { m.h = m.h === "-" ? "" : "-"; blattZeigen(); geaendert(); })); u.appendChild(w); }
        u.dataset.g = "inhalt"; box.prepend(u);   // zuoberst: Das sieht man auf dem Blatt zuerst
        if (t.neu) { var z = document.createElement("div"); z.className = "knoepfe-wahl oben-abstand"; z.appendChild(knopf("Neue Rhythmen", null, function () { m.w.z = Math.floor(Math.random() * 9999) + 1; geaendert(); })); box.appendChild(z); }
        if (t.rechner || t.ireal || t.akkordfeld && t.basis !== "power") {
            var i = document.createElement("a"); i.textContent = "In iReal Pro öffnen"; i.href = "#";
            i.addEventListener("click", function (e) { var l = ""; try { l = BAU.ireal(m); } catch (x) { } if (l) i.href = l; else e.preventDefault(); }); box.appendChild(i);
        }
        // Weg in die ganz freie Bearbeitung
        var frei = function (text, wandeln) {
            var d = document.createElement("div"); d.className = "knoepfe-wahl oben-abstand";
            d.appendChild(knopf(text, null, function () { var k = wandeln(m); if (!k) return; k.farben = []; k.hand = m.hand; blatt.module.splice(blatt.module.indexOf(m), 1, k); offen = k; blattZeigen(); geaendert(); })); box.appendChild(d);
        };
        if (t.basis === "zupfbau") frei("Als freie TAB weiterbearbeiten", BAU.alsTab);
        else if (t.basis !== "griffbau" && t.basis !== "griffleer" && t.basis !== "schlagbau" && t.basis !== "form" && (t.griff || t.darstellung && !t.ohneGriff)) frei("Griffbilder frei bearbeiten", BAU.alsGriffbild);
        ordnen("frei"); gruppieren(box);
        return box;
    }
    $("titel").addEventListener("input", function () { blatt.titel = this.value; geaendert(true); });
    ["urheber", "ablauf"].forEach(function (k) { $(k).addEventListener("input", function () { blatt[k] = this.value; geaendert(true); }); });
    $("ablauf-teile").addEventListener("click", function () { blatt.ablauf = blatt.module.filter(function (m) { return istTeil(m) && m.w.art !== "ende"; }).map(function (m) { return BAU.teilText(m.w).kurz.replace(/\s+/g, ""); }).join(" "); blattZeigen(); geaendert(); });
    [["sichtwahl", "sicht"], ["kastenwahl", "kasten"]].forEach(function (x) { $(x[0]).addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; blatt[x[1]] = b.dataset.s; blattZeigen(); geaendert(); }); });
    ["name", "eine"].forEach(function (k) { $(k).addEventListener("click", function () { blatt[k] = !blatt[k]; blattZeigen(); geaendert(); }); });
    $("schablonenwahl").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; blatt.schablone = b.dataset.s; blattZeigen(); geaendert(); });

    // ---------- Vorlagen (bleiben in diesem Browser) ----------
    function vorlagen() { try { var l = JSON.parse(speicher(VORLAGEN) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
    function vorlagenZeigen() {
        var l = vorlagen();
        $("vorlagen-teil").hidden = !l.length;
        $("vorlagen").replaceChildren.apply($("vorlagen"), l.map(function (v, i) {
            var li = document.createElement("li");
            li.append(knopf(v.name, null, function () { $("blaetter").close(); if (MAPPE) { neuesFenster(v.a); return; } wechseln(v.a, true); bereich(false); }), knopf("×", null, function () { if (!window.confirm("Vorlage «" + v.name + "» löschen?")) return; l.splice(i, 1); speicher(VORLAGEN, JSON.stringify(l)); vorlagenZeigen(); }, "Vorlage " + v.name + " löschen"));
            return li;
        }));
    }
    if ($("merken")) $("merken").addEventListener("click", function () {
        var name = window.prompt("Name der Vorlage", blatt.titel || blatt.module.map(function (m) { return istTeil(m) ? teilName(m) : m.t.titel; }).slice(0, 2).join(" + ")); if (!name) return;
        var l = vorlagen().filter(function (v) { return v.name !== name; }); l.unshift({ name: name, a: BLATTDATEI.mitBib(letzter, "") }); speicher(VORLAGEN, JSON.stringify(l)); vorlagenZeigen(); sagen("«" + name + "» steht unter «Datei», «Öffnen» bei den Vorlagen.");
    });
    $("zurueck").addEventListener("click", function () { if (!verlauf.length) return; var a = verlauf.pop(), rest = verlauf.slice(); blatt = lesen(a); if (rest.length < beginn && frueher.length) { var f = frueher.pop(); letzter = a; nr = f.nr; beginn = f.beginn; unveraendert = ""; }   // zurück beim vorigen Blatt
        else { var vor = letzter; letzter = a; halten(vor); }
        offen = null; allesZeigen(); geaendert(); verlauf = rest; beginn = Math.min(beginn, rest.length); $("zurueck").disabled = !verlauf.length; });

    // ---------- Exportieren und Importieren: Adresse des Blatts und die Bilder dazu ----------
    // (Lesen und Schreiben der Datei: blattdatei.js)
    var bildIds = BLATTDATEI.bildIds;
    $("sichern").addEventListener("click", function () {
        BLATTDATEI.sichern(letzter).then(function (x) { sagen(x + " Öffnen kannst du die Datei mit «Importieren»."); });
    });
    $("holen").addEventListener("click", function () { $("holen-datei").click(); });
    $("holen-datei").addEventListener("change", function () {
        var d = this.files[0]; this.value = ""; if (!d) return;
        d.text().then(function (t) {
            return BLATTDATEI.einlesen(JSON.parse(t)).then(function (a) {
                wechseln(a); bereich(false); sagen("Geöffnet: " + BLAETTER.name(letzter) + ". Mit «Rückgängig» kommst du zum vorigen Blatt zurück.");
            });
        }).catch(function (e) { console.error(e); sagen("Das ist keine Datei aus dem Baukasten, oder der Speicher ist voll. Gesucht ist die Datei mit der Endung .json."); });
    });
    // Ausschnitte und Handschrift, die weder auf einem Blatt der Liste noch in einer Vorlage oder im Verlauf vorkommen
    function unbenutzt() {
        var gebraucht = [letzter, speicher("baukasten-entwurf"), speicher("baukasten-entwurf-mappe")].concat(verlauf, BLAETTER.alle().map(function (x) { return x.a; }), vorlagen().map(function (v) { return v.a; })).reduce(function (l, a) { return l.concat(bildIds(a || "")); }, []);
        return BILDER.ids().then(function (l) { return l.filter(function (x) { return gebraucht.indexOf(x) < 0; }); }).catch(function () { return []; });
    }
    function aufraeumenZeigen() { unbenutzt().then(function (l) { $("aufraeumen").hidden = !l.length; $("aufraeumen").firstElementChild.textContent = "Unbenutztes löschen (" + l.length + ")"; }); }
    $("aufraeumen").firstElementChild.addEventListener("click", function () {
        unbenutzt().then(function (l) {
            if (!l.length || !window.confirm(l.length + (l.length === 1 ? " Eintrag" : " Einträge") + " löschen (Ausschnitte oder Handschrift), die auf keinem Blatt dieser Liste und in keiner Vorlage vorkommen? Blätter, die du nur als Link aufbewahrt hast, verlieren sie. Das lässt sich nicht rückgängig machen.")) return;
            return Promise.all(l.map(BILDER.loeschen)).then(aufraeumenZeigen);
        });
    });

    // ---------- Aktionen ----------
    // Menü «Datei»: schliesst sich nach jeder Wahl und beim Tippen daneben
    document.querySelectorAll(PERSON ? "[data-ohne=person]" : "[data-nur=person]").forEach(function (x) { x.hidden = true; });
    $("datei").addEventListener("click", function (e) { if (e.target.closest(".menue-liste button, .menue-liste a")) this.open = false; });
    document.addEventListener("pointerdown", function (e) { if ($("datei").open && !e.target.closest("#datei")) $("datei").open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && $("datei").open) { $("datei").open = false; $("datei").querySelector("summary").focus(); } });
    // Speichern in der Bibliothek, beim Blatt der Person oder in der Übemappe (blattdatei.js)
    var speichern = BLATTDATEI.knopf(document.querySelector(".leiste"), { mappe: $("in-mappe"), mappeSagt: null, speichern: $("speichern"), alsNeu: $("als-neu"), uebernehmen: function (bib) {
        blatt.bib = bib; for (var i = beginn; i < verlauf.length; i++) verlauf[i] = BLATTDATEI.mitBib(verlauf[i], bib);
        var vor = letzter; letzter = schreiben(); halten(vor); gesichert = letzter + "|" + BILDER.aenderungen(); geaendert(false, true);
    } });
    if (INTERN && !PERSON) {
        $("bl-suche").addEventListener("input", zentralZeigen);
        UMZUG.start({ knopf: $("umzug"), sagt: $("umzug-sagt"), fertig: function () { blaetterZeigen(); vorlagenZeigen(); listeZeigen(); }, hinweis: sagen });
        zentralHolen();   // prüft gleich die Anmeldung
    }
    if (PERSON) {   // ein gutes Blatt bewusst in die Bibliothek geben
        $("als-vorlage").addEventListener("click", function () { $("vorlage-name").value = blatt.titel; $("vorlage-hand").checked = false; $("vorlage-sagt").textContent = ""; $("vorlage-los").disabled = !blatt.module.length; $("vorlage").showModal(); });
        $("vorlage-zu").addEventListener("click", function () { $("vorlage").close(); });
        $("vorlage-form").addEventListener("submit", function (e) {
            e.preventDefault(); $("vorlage-los").disabled = true; $("vorlage-sagt").textContent = "Wird abgelegt …";
            BLATTDATEI.alsVorlage($("vorlage-name").value.trim(), $("vorlage-hand").checked).then(function (x) { $("vorlage").close(); sagen(x); }, function (f) { $("vorlage-sagt").textContent = f.message; $("vorlage-los").disabled = false; });
        });
    }
    // Vorlagen speichert man bewusst. Vorn steht, ob es noch etwas zu speichern gibt.
    var gesichert = "";
    function standZeigen() {
        if (!INTERN || PERSON || !speichern) return;
        function jetzt() { return letzter + "|" + BILDER.aenderungen(); }   // Weitere Striche ändern die Adresse nicht
        var a = jetzt(); if (a === gesichert) return; clearTimeout(standZeigen.uhr);
        if (BLAETTER.leer(letzter)) { speichern.stand(""); return; }
        speichern.stand("Nicht in der Bibliothek.", true);
        if (blatt.bib) standZeigen.uhr = setTimeout(function () { BLATTDATEI.gesichert(letzter).then(function (ja) { if (ja && a === jetzt()) { gesichert = a; speichern.stand("In der Bibliothek."); } }); }, 600);
    }
    $("drucken").addEventListener("click", function () { var r = $("rahmen"); if (r) { r.contentWindow.focus(); r.contentWindow.print(); } });
    if ($("link")) $("link").addEventListener("click", function () {
        var k = this; BLATTDATEI.kopieren(new URL("baukasten.html#" + letzter, location.href).href, function () { k.textContent = bildIds(letzter).length ? "Kopiert, ohne Bilder und Notizen" : "Link kopiert ✓"; setTimeout(function () { k.textContent = "Link kopieren"; }, 2600); });
    });
    function allesZeigen() { listeZeigen(); blattZeigen(); }
    window.addEventListener("hashchange", function () { if (location.hash.slice(1) !== letzter) wechseln(location.hash.slice(1), false, "link"); });
    window.addEventListener("pageshow", function (e) { if (!e.persisted) return; var x = nr && BLAETTER.finden(nr); laden(x ? x.a : speicher(ENTWURF) || letzter); });   // zurück vom Färben oder Schreiben
    function nachtrag(a) {   // mit «Zurück» vom Schreiben: Die Adresse im Verlauf kennt die neue Handschrift noch nicht
        try {
            var n = performance.getEntriesByType("navigation")[0], x = JSON.parse(sessionStorage.getItem("baukasten-nachtrag") || "[]"); sessionStorage.removeItem("baukasten-nachtrag");
            return n && n.type === "back_forward" && x[0] === a && typeof x[1] === "string" ? x[1] : a;
        } catch (e) { return a; }
    }
    (function () {   // Start: beim ersten Mal den bisherigen Entwurf in die Liste, dann das Blatt aus der Adresse
        var e = speicher(ENTWURF), a = location.hash.length > 1 ? nachtrag(location.hash.slice(1)) : e;
        if (BLAETTER.neu() && e && !MAPPE && !BLAETTER.leer(e)) { blatt = lesen(e); letzter = schreiben(); BLAETTER.halten("", letzter, ""); }
        blatt = lesen(a); letzter = schreiben(); zuordnen(true); laden(a);
    })();
    if (/(^#|&)bau=1/.test(location.hash) && blatt.module.length) bereich(false);
    PRAES.start({ rahmen: function () { return $("rahmen"); }, neuLaden: vorschau, oeffnen: oeffnen, markieren: markieren, zurueck: function () { $("zurueck").click(); } });
})();
