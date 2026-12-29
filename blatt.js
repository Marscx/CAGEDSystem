// =============================================================================
// Arbeitsblatt-Baukasten: blatt.html?b=name zeigt blaetter/name.txt als druckbares Blatt
// =============================================================================
// Ein Blatt ist eine kurze Textdatei. Jede Zeile beginnt mit einem Baustein und einem Doppelpunkt;
// eingerückte Zeilen gehören zum Baustein darüber. Leere Zeilen und Zeilen mit # werden übergangen.
//
//   titel: Schlagmuster                      Überschrift (Pflicht)
//   autor: Marc Scheidegger                  oben rechts (Standard: Marc Scheidegger; «autor: -» = keiner)
//   format: hoch | quer                      A4 hoch (Standard) oder quer
//   fuss: CC BY-NC-SA 4.0 Marc Scheidegger   Fusszeile (Standard so)
//   rahmen: 1                                jedes Bild als Kärtchen mit gestrichelter Schnittlinie (Rhythmus-Kärtli)
//   groesse: 90                              Noten- und Griffbilder in Prozent (Standard 100), wenn ein Blatt knapp nicht auf A4 passt
//   raster: 1                                Notenbilder so breit wie ihre Spalte (Blätter mit noten=nur)
//   dicht: 1                                 weniger Abstand zwischen den Bildreihen (viele Reihen auf einer Seite)
//   text: Ein Absatz …                       Text; **fett** ist erlaubt
//   spalten: 3                               die folgenden Bilder nebeneinander (bis zur nächsten «spalten:»-Zeile)
//   griff: g=x02210&titel=Am                 Griffbild, Schreibweise wie griff.html
//   leer                                     leeres Feld in einer Reihe (z. B. damit ein Bild in der Mitte steht)
//     noten: s=gitarre&abc=…                 (eingerückt unter griff:) Noten im selben Bild über dem Griffbild
//   noten: s=rhythmus&m=4/4&n=4,4,4,4        Notenbild, Schreibweise wie noten.html
//     kasten: Sm 1 (4/4)                     Beschriftung im Rahmen über dem Bild
//     oben: 2m / IIm / Dorisch               Beschriftung über dem Bild (« / » = neue Zeile)
//     unten: …                               Beschriftung unter dem Bild
//   pfeile: klammer 1-2, bogen 2-3           unter der letzten Bilderreihe: Klammer bzw. Bogenpfeil von Bild 1 zu 2 …
//   zwischentitel: …  punkt: …  leerzeile    Text aus dem Baukasten: Titel, Listenpunkt, Abstand
//   songtext: …                              Zeichen gleich breit, verschlüsselt mit encodeURIComponent (Akkorde über dem Text)
//   notizfeld: 4 karo rahmen                 leerer Abschnitt zum Schreiben: Höhe in cm, leer | linien | karo | punkte, wahlweise Rahmen
//   linien: 4                                leere Schreiblinien
//   abstand: 2                               senkrechter Abstand (Zeilen)
//   seite                                    neue Seite beim Drucken
//
// blatt.html?kadenz=2m,57,1&ton=F&form=A erzeugt ein Kadenz-Blatt ohne Datei (siehe kadenz.js, Eingabe: kadenz.html),
// blatt.html?vorlage=736&form=Am&ton=C eines nach Marcs Vorlagen (kadenz-vorlagen.js),
// blatt.html?formen=system&ton=G ein CAGED-Formen-Blatt (formen.js, Eingabe: formen.html),
// blatt.html?lesen=rhythmus&z=7 ein Rhythmus- oder Noten-Wörter-Blatt (lesen.js, Eingabe: lesen.html).
//
// blatt.html?stufe=1&thema=power&… ein Thema aus «Gitarre nach Stufen» (stufen.js, Eingabe: stufen.html).
// blatt.html#bau=1&m=…&m=… mehrere Module auf einem Blatt (module.js, Eingabe: baukasten.html). Eigene Bausteine dafür:
//   modul: 0  mit breit: ganz|halb, faktor: 0.8, titel: …   alles Folgende gehört zu diesem Modul;   namenzeile   Linien für Name und Datum
// Bei allen: schablone=1|2 und gefaerbt=… für selber gefärbte Griffbilder (siehe faerben.js).
//
// Gezeichnet wird mit genau dem Code von griff.html (instrumente.js + griff.js) und noten.html (noten.js + abcjs).
// Es wird nichts von fremden Servern geladen.

(function () {
    var bau = /(^#|&)bau=1/.test(location.hash) && typeof BAU !== "undefined";   // Baukasten: Angaben hinter dem #
    var q = new URLSearchParams(bau ? location.hash.slice(1) : location.search);
    if (bau) { window.addEventListener("hashchange", function () { location.reload(); }); document.body.classList.add("bau"); }
    var vorschau = q.get("vorschau") || (bau && new URLSearchParams(location.search).get("vorschau"));
    var name = (q.get("b") || "").replace(/[^a-z0-9_-]/gi, "");
    var blatt = document.getElementById("blatt");

    var kadenz = q.get("kadenz") || q.get("vorlage");   // blatt.html?kadenz=2m,57,1&ton=F … (Blatt aus kadenz.js, ohne Datei)
    var formen = q.get("formen");                        // blatt.html?formen=system&ton=G … (Blatt aus formen.js)
    var lesenArt = q.get("lesen");                       // blatt.html?lesen=woerter&noten=FACE … (Blatt aus lesen.js)
    if (formen || lesenArt) kadenz = null;
    if (lesenArt) formen = null;
    var stufe = typeof STUFEN !== "undefined" && q.get("thema") ? q.get("thema") : null;   // blatt.html?stufe=1&thema=power … (stufen.js)
    if (q.get("karte")) document.body.classList.add("karte"), document.body.classList.toggle("breit", !!lesenArt);   // einzelnes Bild ohne Titel, für «Üben» in stufen.html
    if (!name && !kadenz && !formen && !lesenArt && !stufe && !bau) { verzeichnis(); return; }

    var punktFarben = null;   // FARBEN aus instrumente.js, für faerben.js
    var griffQuelle = null;   // instrumente.js + griff.js als Text, einmal geladen

    (bau ? BAU.quelle(q, holen) : stufe && STUFEN.zeichnetSelbst(q) ? Promise.resolve(STUFEN.quelle(q, holen)) :
     lesenArt && typeof LESEN !== "undefined" ? Promise.resolve(LESEN.quelle(q)) :
     formen && typeof FORMEN !== "undefined" ? Promise.resolve(FORMEN.quelle(q)) :
     kadenz && typeof KADENZ !== "undefined" ? Promise.resolve(KADENZ.quelle(q)) : holen("blaetter/" + name + ".txt")).then(function (text) {
        return zeichnen(lesen(text));
    }).then(function () {
        [].forEach.call(document.querySelectorAll(".formteil.weg .inhalt > :not(.teil-info):not(.riffe)"), function (e) { e.hidden = true; });   // auswendig: gezeichnet (Farben zählen alle Bilder), aber nicht gezeigt
        gleichHoch(); if (bau) aufSeitenBau(); else aufSeiten();
        allePfeile();
        auswahlKnoepfe();
        if (typeof FAERBEN !== "undefined") FAERBEN.start({ blatt: blatt, q: q, farben: punktFarben, knopf: vorschau ? null : document.getElementById("faerben"), fertig: allePfeile });
        if (bau && typeof HANDSCHRIFT !== "undefined") return HANDSCHRIFT.start({ blatt: blatt, vorschau: !!vorschau, praes: !!vorschau && /[?&]praes=1/.test(location.search), knopf: document.getElementById("schreiben"), faerben: document.getElementById("faerben"), neu: allePfeile });
    }).then(function () {
        document.body.classList.add("fertig");   // Zeichen für das PDF-Werkzeug
    }).catch(function (e) {
        blatt.innerHTML = '<p class="fehler">Dieses Blatt gibt es nicht (' + esc(name || kadenz || formen || lesenArt || stufe) + ').</p>';
        console.error(e);
        document.body.classList.add("fertig");
    });

    function holen(pfad) {
        return fetch(pfad, { cache: "no-cache" }).then(function (r) {
            if (!r.ok) throw new Error(pfad + ": " + r.status);
            return r.text();
        });
    }

    // Textdatei → Liste von Bausteinen
    function lesen(text) {
        var liste = [], letzter = null;
        text.split(/\r?\n/).forEach(function (zeile) {
            if (!zeile.trim() || /^\s*#/.test(zeile)) return;
            var eingerueckt = /^\s/.test(zeile);
            var m = /^\s*([a-zäöü]+)\s*(?::\s?(.*))?$/i.exec(zeile);
            if (!m) return;
            var art = m[1].toLowerCase(), wert = (m[2] || "").trim();
            if (eingerueckt && letzter) { letzter[art] = wert; return; }
            letzter = { art: art, wert: wert };
            liste.push(letzter);
        });
        return liste;
    }

    function zeichnen(liste) {
        var kopf = { titel: "", autor: "Marc Scheidegger", format: "hoch", fuss: "CC BY-NC-SA 4.0 Marc Scheidegger", groesse: "100", dicht: "", rahmen: "", raster: "" };
        liste.forEach(function (b) { if (b.art in kopf) kopf[b.art] = b.wert; });
        document.title = (kopf.titel || "Arbeitsblatt") + " – Marc Scheidegger";
        document.body.classList.add(kopf.format === "quer" ? "quer" : "hoch");
        if (kopf.dicht) document.body.classList.add("dicht");
        if (kopf.rahmen) document.body.classList.add("rahmen");   // jedes Bild als Kärtchen mit Schnittlinie
        if (+kopf.groesse && +kopf.groesse < 100) document.body.style.setProperty("--griff", Math.max(30, +kopf.groesse) + "%");   // viele Bildreihen: weniger Abstand (z. B. Fingersatz-System)
        var seitenStil = document.createElement("style");
        seitenStil.textContent = "@page { size: A4 " + (kopf.format === "quer" ? "landscape" : "portrait") + "; margin: 12mm; }";
        document.head.appendChild(seitenStil);

        var html = '<header class="kopf"><h1>' + esc(kopf.titel) + '</h1>' +
            (kopf.autor && kopf.autor !== "-" ? '<p class="autor">' + esc(kopf.autor) + '</p>' : "") + '</header>';
        blatt.innerHTML = html;
        if (kopf.raster) blatt.classList.add("mit-noten", "raster");
        var spalten = 1, reihe = null, auftraege = [], ziel = blatt, wo = blatt, faktor = Math.max(30, Math.min(300, +kopf.groesse || 100)) / 100;   // ziel: hier kommt der nächste Baustein hin; wo: Blatt oder Inhalt eines Formteils

        liste.forEach(function (b) {
            switch (b.art) {
                case "teil":   // Formteil eines Stücks: Kästchen links, die folgenden Module rechts davon
                    var ft = document.createElement("section");
                    ft.className = "formteil" + (b.weg ? " weg" : "");
                    ft.innerHTML = '<div class="marke" data-modul="' + esc(b.wert) + '"><b' + ((b.kurz || "").length > 4 ? ' class="lang"' : "") + '>' + esc(b.kurz || "?") + "</b>" + (b.name ? "<small>" + esc(b.name) + "</small>" : "") + '</div><div class="inhalt">' + (b.info ? '<p class="teil-info">' + esc(b.info) + "</p>" : "") + (b.riffe ? riffe(b.riffe) : "") + "</div>";
                    blatt.appendChild(ft); wo = ziel = ft.lastElementChild; reihe = null; break;
                case "riffe":
                    reihe = null; anhaengen(riffe(b.wert)); break;
                case "bild":   // Ausschnitt aus dem Speicher dieses Geräts (bilderspeicher.js)
                    reihe = null; auftraege.push(ausschnitt(ziel, b.wert, faktor)); break;
                case "teilende":
                    wo = ziel = blatt; reihe = null; break;
                case "urheber":
                    blatt.querySelector(".kopf").insertAdjacentHTML("beforeend", '<p class="urheber">' + esc(b.wert) + "</p>"); break;
                case "ablauf":
                    anhaengen('<p class="ablauf">' + b.wert.split(/\s+/).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</p>"); break;
                case "modul":   // Baukasten: eigener Bereich, zwei halbe nebeneinander
                    var teil = document.createElement("section"), letzter = wo.lastElementChild;
                    teil.className = "modul " + b.breit + (b.rahmen ? " mit-rahmen" : ""); teil.dataset.modul = b.wert; faktor = +b.faktor || 1; teil.style.setProperty("--faktor", faktor); reihe = null; spalten = 1;
                    if (b.titel) teil.innerHTML = "<h2>" + esc(b.titel) + "</h2>";
                    if (b.breit === "halb") {
                        if (!letzter || !letzter.classList.contains("paar") || letzter.children.length > 1) { letzter = document.createElement("div"); letzter.className = "paar"; wo.appendChild(letzter); }
                        letzter.appendChild(teil);
                    } else wo.appendChild(teil);
                    ziel = teil; break;
                case "namenzeile":
                    anhaengen('<p class="namenzeile"><span>Name</span><span>Datum</span></p>'); break;
                case "spalten":
                    spalten = Math.max(1, Math.min(8, +b.wert || 1)); reihe = null; break;
                case "text":
                    reihe = null;
                    anhaengen('<p class="text">' + fett(b.wert) + "</p>"); break;
                case "zwischentitel": case "punkt":
                    reihe = null; anhaengen(b.art === "punkt" ? '<p class="text punkt">' + fett(b.wert) + "</p>" : '<h3 class="zwischentitel">' + fett(b.wert) + "</h3>"); break;
                case "leerzeile":
                    reihe = null; anhaengen('<div class="leerzeile"></div>'); break;
                case "songtext":
                    reihe = null; anhaengen('<pre class="songtext">' + fett(decodeURIComponent(b.wert)) + "</pre>"); break;
                case "notizfeld":
                    reihe = null; anhaengen(notizfeld(b.wert)); break;
                case "linien":
                    reihe = null;
                    anhaengen('<div class="linien">' + new Array(Math.min(30, +b.wert || 3) + 1).join("<span></span>") + "</div>"); break;
                case "abstand":
                    reihe = null;
                    anhaengen('<div style="height:' + (Math.min(20, +b.wert || 1) * 1.4) + 'em"></div>'); break;
                case "seite":
                    reihe = null; ziel = wo; anhaengen('<div class="seitenumbruch"></div>'); break;
                case "pfeile":
                    if (reihe) auftraege.push(pfeile(reihe, b.wert));
                    reihe = null; break;
                case "leer":   // leeres Feld in der Reihe (z. B. um ein Bild in die Mitte zu setzen)
                case "griff": case "noten":
                    if (reihe && reihe.children.length >= spalten) reihe = null;   // Reihe voll: neue Reihe
                    if (!reihe) {
                        reihe = document.createElement("div");
                        reihe.className = "reihe";
                        reihe.style.gridTemplateColumns = "repeat(" + spalten + ", minmax(0, 1fr))";
                        ziel.appendChild(reihe);
                    }
                    var feld = document.createElement("figure");
                    feld.className = "bild " + b.art;
                    if (b.art === "leer") { feld.setAttribute("aria-hidden", "true"); reihe.appendChild(feld); break; }
                    if (b.kasten) feld.innerHTML += '<figcaption class="kasten">' + esc(b.kasten) + "</figcaption>";
                    if (b.oben) feld.innerHTML += '<figcaption class="oben">' + zeilen(b.oben) + "</figcaption>";
                    var platz = document.createElement("div");
                    platz.className = "grafik";
                    feld.appendChild(platz);
                    if (b.unten) feld.insertAdjacentHTML("beforeend", '<figcaption class="unten">' + zeilen(b.unten) + "</figcaption>");
                    reihe.appendChild(feld);
                    if (b.art === "griff") reihe.classList.add("mit-griff");
                    reihe.classList.toggle("nur-noten", !reihe.classList.contains("mit-griff"));
                    auftraege.push(b.art === "griff" ? griff(platz, b.wert).then(function () { if (b.noten) notenDarueber(platz, b.noten); }) : noten(platz, b.wert, faktor));
                    break;
            }
        });
        ziel = blatt;
        if (kopf.fuss) anhaengen('<footer class="fuss">' + esc(kopf.fuss) + "</footer>");
        return Promise.all(auftraege);

        function anhaengen(h) { ziel.insertAdjacentHTML("beforeend", h); }
    }

    function fett(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
    // Leerer Abschnitt. Linien als SVG statt als Hintergrund, weil Browser Hintergründe beim Drucken weglassen.
    function notizfeld(wert) {
        var w = wert.split(" "), cm = Math.max(1, Math.min(24, +w[0] || 4)), s = "", i, linie = function (quer, mm, dazu) {
            return quer ? '<line x1="0" x2="100%" y1="' + mm + 'mm" y2="' + mm + 'mm"' + (dazu || "") + "/>" : '<line x1="' + mm + 'mm" x2="' + mm + 'mm" y1="0" y2="100%"/>';
        };
        if (w[1] === "linien") for (i = 10; i <= cm * 10; i += 10) s += linie(true, i === cm * 10 ? i - 0.2 : i);
        if (w[1] === "karo") { for (i = 0; i <= cm * 10; i += 5) s += linie(true, i); for (i = 0; i <= 190; i += 5) s += linie(false, i); }
        if (w[1] === "punkte") for (i = 2.5; i < cm * 10; i += 5) s += linie(true, i, ' stroke-dasharray="0 5mm" stroke-dashoffset="-2.5mm"');
        return '<div class="notizfeld ' + (/^(linien|karo|punkte)$/.test(w[1]) ? w[1] : "leer") + (w[2] ? " mit-rahmen" : "") + '" style="--h:' + cm + 'cm">' + (s ? '<svg class="papier" aria-hidden="true">' + s + "</svg>" : "") + "</div>";
    }
    function riffe(text) {
        return '<p class="riffe">' + BAU.verweise(text).map(function (x) { return "<span><b>" + esc(x.name) + "</b>" + (x.mal ? " " + esc(x.mal) + "×" : "") + "</span>"; }).join("") + "</p>";
    }
    function ausschnitt(wohin, wert, faktor) {   // wert: Kennung | Mass | Link | Stelle (module.js)
        var t = wert.split("|").map(function (x) { return x.trim(); }), id = t[0], mass = /^(\d+)x(\d+)$/.exec(t[1] || ""), link = t[2] || "", wo = t.slice(3).join(" | ");
        var d = document.createElement("div"); d.className = "ausschnitt"; wohin.appendChild(d);
        var fehlt = function () { d.className = "ausschnitt fehlt"; 
            if (mass) { d.style.setProperty("--b", mass[1] * faktor + "px"); d.style.aspectRatio = mass[1] + " / " + mass[2]; d.classList.add("mit-mass"); }   // gleich viel Platz wie das Bild, damit Notizen am richtigen Ort stehen
            if (!wo && !link && !mass) { d.textContent = "Dieser Ausschnitt liegt nur auf dem Gerät, auf dem er gemacht wurde."; return; }
            var s = document.createElement("span"); s.textContent = wo ? "In den Noten: " + wo : "Diese Stelle steht in den Noten."; d.appendChild(s);
            if (/^https?:/i.test(link)) { var a = document.createElement("a"); a.href = link; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = "Noten öffnen"; try { a.textContent += " (" + new URL(link).hostname.replace(/^www\./, "") + ")"; } catch (e) { } d.appendChild(a); }
        };
        return BILDER.holen(id).then(function (x) {
            if (!BILDER.gueltig(x)) { fehlt(); return; }
            var i = new Image(); i.alt = "Ausschnitt aus einem Notenblatt"; d.style.setProperty("--b", Math.round(x.b * faktor) + "px"); d.appendChild(i);
            return new Promise(function (ja) { i.onload = ja; i.onerror = function () { fehlt(); ja(); }; i.src = x.daten; });
        }).catch(fehlt);
    }

    // ---------- Griffbild: griff.js mit einer Ersatz-Seite ausführen (wie werkzeug/vorschau.js) ----------
    function griff(platz, abfrage) {
        var laden = griffQuelle || (griffQuelle = Promise.all([holen("instrumente.js?v=11"), holen("griff.js?v=8")]));
        return laden.then(function (q) {
            function element() {
                return { hidden: false, innerHTML: "", textContent: "", className: "", style: {}, dataset: {},
                         setAttribute: function () { }, removeAttribute: function () { }, before: function () { },
                         after: function () { }, addEventListener: function () { }, appendChild: function () { },
                         querySelector: function () { return element(); } };
            }
            var ziel = element(), elemente = { griff: ziel, hilfe: element(), bearbeiten: element() };
            var doc = { getElementById: function (id) { return elemente[id] || null; }, querySelector: function () { return null; },
                        createElement: element, body: element(), title: "" };
            var ort = { search: "?" + abfrage, href: "" };
            punktFarben = new Function("document", "location", "navigator", "window", q[0] + "\n" + q[1] + "\nreturn FARBEN;")(doc, ort, {}, {});
            platz.innerHTML = ziel.innerHTML;
            if (/(^|&)eigen=1(&|$)/.test(abfrage)) platz.dataset.eigen = "1";   // selber gezeichnet, siehe faerben.js
            var svg = platz.querySelector("svg");
            if (svg) { svg.removeAttribute("width"); svg.removeAttribute("height"); svg.setAttribute("role", "img"); }
        });
    }

    // ---------- Notenbild: noten.js + abcjs ----------
    function noten(platz, abfrage, faktor) {
        var nq = new URLSearchParams(abfrage);
        var info = NOTEN.abc(nq);
        ABCJS.renderAbc(platz, info.text, NOTEN.optionen(nq, info));
        var svg = platz.querySelector("svg");
        if (svg) {
            NOTEN.nachbearbeiten(svg, info, nq.get("titel"));
            var w = svg.viewBox.baseVal.width;
            svg.removeAttribute("width"); svg.removeAttribute("height");
            // Breite wie in noten.html (1 Einheit = 1 px bei 100 %), aber nie breiter als die Spalte
            svg.style.width = (w * faktor) + "px";
            if (blatt.classList.contains("raster")) svg.style.width = "100%"; else
            svg.dataset.breite = w * faktor;
            svg.style.maxWidth = "100%";
        }
        platz.style.width = ""; platz.style.height = "";
        return Promise.resolve();
    }

    // Noten über das Griffbild setzen, beides in EINEM SVG: so bleiben Auswählen, Kopieren, Klammer und Bogen, wie sie sind.
    // Das Griffbild behält seine Koordinaten, die Noten stehen darüber (viewBox beginnt weiter oben).
    function notenDarueber(platz, abfrage) {
        var bild = platz.querySelector("svg"), halter = document.createElement("div"); if (!bild) return;
        halter.style.cssText = "position:absolute;visibility:hidden;width:1200px"; blatt.appendChild(halter);
        noten(halter, abfrage, 1);
        var n = halter.querySelector("svg"); halter.remove(); if (!n) return;
        var g = bild.viewBox.baseVal, v = n.viewBox.baseVal;
        // eine oder zwei Spalten: Griffbild schmaler als die Noten, sonst wird es unnötig gross (lange Griffbretter nicht)
        var spalten = +(/repeat\((\d+)/.exec(platz.closest(".reihe").style.gridTemplateColumns) || [0, 1])[1];
        if (spalten <= 2 && g.width / g.height < 3) { var b = Math.round(g.width / 0.65); g = { x: Math.round(g.x - (b - g.width) / 2), y: g.y, width: b, height: g.height }; }
        var hoehe = Math.round(g.width * v.height / v.width), luecke = Math.round(g.width * 0.03);
        n.removeAttribute("style"); n.removeAttribute("data-breite");
        n.setAttribute("x", g.x); n.setAttribute("y", g.y - hoehe - luecke); n.setAttribute("width", g.width); n.setAttribute("height", hoehe);
        bild.setAttribute("viewBox", [g.x, g.y - hoehe - luecke, g.width, g.height + hoehe + luecke].join(" "));
        bild.appendChild(n);
        blatt.classList.add("mit-noten");
    }

    // Bilder einer Reihe gleich hoch machen (oben Platz dazu), damit die Beschriftungen auf einer Linie stehen
    function gleichHoch() {
        [].forEach.call(document.querySelectorAll(".mit-noten .reihe.mit-griff"), function (reihe) {
            var svgs = [].slice.call(reihe.querySelectorAll(".griff .grafik > svg"));
            var min = Math.min.apply(null, svgs.map(function (s) { return s.viewBox.baseVal.y; }));
            svgs.forEach(function (s) { var v = s.viewBox.baseVal; s.setAttribute("viewBox", [v.x, min, v.width, v.height + v.y - min].join(" ")); });
        });
    }

    // Blätter mit Noten: Bildgrösse so wählen, dass alles auf eine A4-Seite passt (bzw. jeder Teil zwischen «seite»).
    // Ginge das nur mit sehr kleinen Bildern, werden es mehr Seiten. Gemessen mit den Massen des Papiers (druckmass).
    function aufSeiten() {
        if (!blatt.classList.contains("mit-noten")) return;
        var body = document.body, mm = 96 / 25.4, H = (body.classList.contains("quer") ? 184 : 271) * mm, teile = [[]];
        body.classList.add("druckmass"); linienAusrichten();
        [].forEach.call(blatt.children, function (k) {
            if (k.className === "seitenumbruch") { teile.push([]); return; }
            var st = getComputedStyle(k), svg = k.querySelectorAll(".grafik > svg"), teil = teile[teile.length - 1];
            var bild = Math.max.apply(null, [0].concat([].map.call(svg, function (s) { return s.getBoundingClientRect().height; })));
            var rest = k.offsetHeight + (parseFloat(st.marginTop) || 0) + (parseFloat(st.marginBottom) || 0) - bild;
            if (/pfeile/.test(k.className)) teil[teil.length - 1].rest += 18 * mm;   // hängt an der Reihe darüber, wird erst danach gezeichnet
            else teil.push({ bild: bild, rest: rest });
        });
        body.classList.remove("druckmass");
        var seiten = function (teil, f) {   // Reihen der Höhe nach auf Seiten verteilen
            var n = 1, y = 0;
            teil.forEach(function (r) { var h = r.rest + r.bild * f; if (y && y + h > H) { n++; y = 0; } y += h; });
            return n;
        };
        var f = 1, n;
        for (n = 1; n < 20; n++) {
            for (f = 1; f >= 0.58; f -= 0.02) if (teile.every(function (t) { return seiten(t, f) <= n; })) break;
            if (f >= 0.58) break;
        }
        body.style.setProperty("--griff", Math.round(f * 100) + "%");
        blatt.classList.toggle("mehrseitig", n > 1 || teile.length > 1);
    }

    // Baukasten: mit den Massen des Papiers messen, wo eine neue Seite beginnt, und den Umbruch dort fest setzen –
    // so stimmt die Vorschau mit dem Druck überein. eine=1: alle Bilder schrittweise verkleinern, bis eine Seite reicht.
    function aufSeitenBau() {
        var body = document.body, H = 269 * 96 / 25.4, f = 1, neu;
        body.classList.add("druckmass");
        // zwei Halbe nebeneinander, die höher sind als eine Seite: untereinander, sonst liesse sich nicht sauber umbrechen
        [].forEach.call(blatt.querySelectorAll(".paar"), function (p) { if (p.getBoundingClientRect().height > H) { while (p.firstChild) p.parentNode.insertBefore(p.firstChild, p); p.remove(); } });
        // Bilder kleiner heisst auch: mehr nebeneinander. Reihen mit gleicher Spaltenzahl eines Moduls gehören zusammen.
        var gruppen = [];
        [].forEach.call(blatt.querySelectorAll(".modul"), function (m) {
            var letzte = null;
            [].forEach.call(m.children, function (r) {
                if (!r.classList.contains("reihe")) { letzte = null; return; }
                var n = +/repeat\((\d+)/.exec(r.style.gridTemplateColumns)[1];
                if (!letzte || letzte.n !== n || letzte.klasse !== r.className) { letzte = { n: n, klasse: r.className, reihen: [], bilder: [] }; gruppen.push(letzte); }
                letzte.reihen.push(r); letzte.bilder.push.apply(letzte.bilder, r.children);
            });
        });
        var verteilen = function () {
            blatt.style.setProperty("--eine", f);
            gruppen.forEach(function (g) {
                var n = g.n === 1 ? 1 : Math.floor(g.n / f + 0.05);
                g.reihen.forEach(function (r, i) {
                    g.bilder.slice(i * n, (i + 1) * n).forEach(function (b) { r.appendChild(b); });
                    r.style.gridTemplateColumns = "repeat(" + n + ", minmax(0, 1fr))"; r.hidden = i * n >= g.bilder.length;
                    r.style.width = Math.min(100, 100 * f * n / g.n) + "%";
                });
            });
        };
        var messen = function () {
            if (q.get("eine") === "1") { verteilen(); gleichHoch(); }
            einpassen(); linienAusrichten();
            var start = blatt.getBoundingClientRect().top, l = [], vorher = null, lang = 0, beginn = new Map(), seitAnfang = 0; neu = [];   // beginn: erste Einheit eines Formteils → Formteil
            [].forEach.call(blatt.children, function (k) {   // Einheiten, die nicht getrennt werden: Paar, Reihe, Absatz; Überschrift bleibt beim Bild danach
                var dazu = function (x) { if (x.matches(".modul")) [].push.apply(l, x.children); else l.push(x); };
                if (!k.matches(".formteil")) { dazu(k); return; }
                var vor = l.length; [].forEach.call(k.lastElementChild.children, function (x) { if (!x.hidden) dazu(x); });
                if (l.length === vor) l.push(k); else beginn.set(l[vor], k);   // leerer Teil: nur das Kästchen
            });
            l = l.filter(function (e) { return !e.hidden; });
            l.forEach(function (e, i) {
                if (e.className === "seitenumbruch") { if (i < l.length - 2) neu.push(null); start = e.getBoundingClientRect().bottom; vorher = null; seitAnfang = i + 1; return; }
                if (e.className === "fuss") return;
                var r = e.getBoundingClientRect(), unten = beginn.has(e) ? Math.max(r.bottom, beginn.get(e).firstElementChild.getBoundingClientRect().bottom) : r.bottom;
                if (unten - start > H - (i === l.length - 2 ? 62 : 0) && vorher) {
                    var j = i; while (j > seitAnfang && l[j - 1].matches("h2, .teil-info, .zwischentitel") && !beginn.has(l[j])) j--;   // Überschrift und Notiz bleiben beim Bild danach
                    if (j === seitAnfang) j = i;
                    var kopf = beginn.get(l[j]) || l[j]; seitAnfang = j; neu.push(kopf); start = kopf.getBoundingClientRect().top;
                }
                while (r.bottom - start > H + 1) { lang++; start += H; }   // höher als eine Seite (langes Paar): läuft auf die nächste weiter
                vorher = e;
            });
            return neu.length + 1 + lang;
        };
        var n = messen(), fest = blatt.querySelectorAll(".seitenumbruch").length;
        if (q.get("eine") === "1") while (n > 1 + fest && f > 0.5) { f = Math.round((f - 0.04) * 100) / 100; n = messen(); }
        if (f < 1 && n > 1 + fest) { f = 1; n = messen(); blatt.dataset.zuviel = 1; }   // auch klein zu viel: lieber lesbar auf mehreren Seiten
        neu.forEach(function (e) { if (!e) return;
            e.classList.add("neue-seite");
            var ft = !e.matches(".formteil") && e.closest(".formteil"); if (!ft) return;   // Teil geht auf der nächsten Seite weiter: Kästchen wiederholen
            var k = ft.firstElementChild.cloneNode(true); k.classList.add("weiter"); if (k.querySelector("small")) k.querySelector("small").textContent = "weiter"; e.prepend(k);
        });
        body.classList.remove("druckmass");
        blatt.classList.toggle("mehrseitig", n > 1);
        blatt.dataset.seiten = n; blatt.dataset.faktor = f;
    }

    // ---------- Alle Blätter: Griff- und Notenbilder auswählen und zusammen als ein Bild kopieren ----------
    // Nur am Bildschirm, blatt.css blendet Knöpfe, Leiste und Markierung beim Drucken aus.
    // Alles kommt in EIN Bild, weil die Browser nur ein Bild auf einmal in die Zwischenablage lassen.
    // Reihenfolge im Bild = Reihenfolge des Antippens (die Nummer steht auf dem Knopf).
    function auswahlKnoepfe() {
        if (bau && vorschau) return;   // im Baukasten wählt ein Tipp das Modul
        var karten = [], wahl = [], sache = kadenz || formen === "akkorde" || formen === "barre" ? ["Akkord", "Akkorde"] : ["Bild", "Bilder"];
        [].forEach.call(blatt.querySelectorAll(".bild.griff, .bild.noten"), function (feld) {
            var svg = feld.querySelector(".grafik svg"), oben = feld.querySelector(".oben"), kasten = feld.querySelector(".kasten");
            if (!svg || feld.closest("[hidden]")) return;
            var namen = oben ? oben.innerHTML.split("<br>").map(function (h) { var d = document.createElement("div"); d.innerHTML = h; return d.textContent; }) : [];
            if (kasten) namen.unshift(kasten.textContent);
            var spalten = +(/repeat\((\d+)/.exec(feld.parentNode.style.gridTemplateColumns) || [0, 1])[1];
            var knopf = document.createElement("button"), karte = { feld: feld, svg: svg, namen: namen, knopf: knopf, noten: feld.classList.contains("noten"), spalten: spalten, eng: spalten > 4 };
            knopf.type = "button"; knopf.className = "waehlen";
            feld.appendChild(knopf); feld.classList.add("waehlbar");
            feld.addEventListener("click", function () {   // Knopf oder Bild antippen
                var i = wahl.indexOf(karte);
                if (i < 0) wahl.push(karte); else wahl.splice(i, 1);
                zeigen();
            });
            karten.push(karte);
        });
        if (!karten.length) return;

        var leiste = document.createElement("div");
        leiste.className = "auswahl"; leiste.setAttribute("role", "toolbar"); leiste.setAttribute("aria-label", "Ausgewählte " + sache[1]);
        leiste.innerHTML = '<span aria-live="polite"></span> <button type="button" data-a="kopieren" class="haupt">Kopieren</button> ' +
            '<a class="ireal" target="_top" href="#" title="Playalong mit den gewählten Akkorden, je ein Takt">iReal Pro</a> ' +
            '<button type="button" data-a="alle">Alle</button> <button type="button" data-a="keine">Aufheben</button>';
        document.body.appendChild(leiste);
        var zahl = leiste.querySelector("span"), kopieren = leiste.querySelector(".haupt"), uhr;
        // iReal Pro: gewählte Akkorde in der Reihenfolge der Wahl; Stil aus dem Eingabeblatt, wenn das Blatt dort als Vorschau steht
        var ireal = leiste.querySelector(".ireal");
        function irealLink() {
            var stil = "";
            try { if (parent !== window) stil = parent.document.getElementById("stil").value; } catch (e) { }
            if (!kadenz && !formen) return "";
            return (kadenz ? KADENZ : FORMEN).ireal(q, stil, wahl.map(function (k) { return karten.indexOf(k); }));
        }
        ireal.addEventListener("click", function () { ireal.href = irealLink(); });
        leiste.addEventListener("click", function (e) {
            var k = e.target.closest("button"); if (!k) return;
            if (k.dataset.a === "alle") { wahl = karten.slice(); zeigen(); }
            if (k.dataset.a === "keine") { wahl = []; zeigen(); }
            if (k.dataset.a === "kopieren") ablegen(wahl.slice());
        });
        zeigen();

        function zeigen() {
            karten.forEach(function (k) {
                var nr = wahl.indexOf(k) + 1;
                k.feld.classList.toggle("gewaehlt", nr > 0);
                k.knopf.textContent = nr ? "✓ " + nr : k.eng ? "+" : "Auswählen";   // fünf und mehr Spalten: kein Platz für das Wort
                k.knopf.setAttribute("aria-pressed", nr ? "true" : "false");
                k.knopf.setAttribute("aria-label", (k.namen.join(" ") || sache[0] + " " + (karten.indexOf(k) + 1)) + (nr ? " ausgewählt, Nummer " + nr : " auswählen"));
            });
            leiste.hidden = !wahl.length;
            var l = wahl.length ? irealLink() : "";
            ireal.href = l || "#"; ireal.hidden = !l;   // nur wo Akkorde gewählt sind (nicht bei Tonleitern, Noten, verschiebbaren Barré-Formen)
            zahl.textContent = wahl.length + " " + sache[wahl.length === 1 ? 0 : 1];
            clearTimeout(uhr); kopieren.textContent = "Kopieren";
            platzieren();
        }
        function melden(t) { clearTimeout(uhr); kopieren.textContent = t; uhr = setTimeout(function () { kopieren.textContent = "Kopieren"; }, 1800); }
        function ablegen(liste) {
            var bild = akkordBild(liste);
            var sichern = function () {   // Ausweg, wenn der Browser keine Bilder in die Zwischenablage lässt
                bild.then(function (blob) {
                    var a = document.createElement("a"), url = URL.createObjectURL(blob);
                    var datei = liste.map(function (k) { return k.namen.join(" "); }).join(" ").replace(/[^\wäöüÄÖÜ# -]+/g, "").trim();
                    a.href = url; a.download = (datei && datei.length <= 60 ? datei : sache[1]) + ".png";
                    a.click(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
                    melden("Gespeichert");
                }).catch(function () { melden("Geht nicht"); });
            };
            if (!navigator.clipboard || !window.ClipboardItem) { sichern(); return; }
            // Safari (iPad) verlangt, dass das Bild als Promise im selben Klick übergeben wird
            navigator.clipboard.write([new ClipboardItem({ "image/png": bild })]).then(function () { melden("Kopiert ✓"); }, sichern);
        }

        // Vorschau im Eingabeblatt: der Rahmen ist so hoch wie das ganze Blatt und verkleinert. Die Leiste dort an den
        // unteren Rand des sichtbaren Teils setzen, in normaler Grösse. Sonst genügt «fixed» aus blatt.css.
        function aussen() { try { return window.frameElement; } catch (e) { return null; } }
        function platzieren() {
            var r = aussen(); if (!r || leiste.hidden) return;
            var box = r.getBoundingClientRect(), f = box.width / window.innerWidth || 1;
            var sichtbar = Math.min(parent.innerHeight, box.bottom) - box.top;
            leiste.style.bottom = "auto";
            leiste.style.transform = "translateX(-50%) scale(" + (1 / f) + ")"; leiste.style.transformOrigin = "50% 0";
            leiste.style.top = Math.max(0, (sichtbar - leiste.offsetHeight - 12) / f) + "px";
        }
        if (aussen()) {
            parent.addEventListener("scroll", platzieren, { passive: true });
            parent.addEventListener("resize", platzieren);
            window.addEventListener("pagehide", function () { parent.removeEventListener("scroll", platzieren); parent.removeEventListener("resize", platzieren); });
        }
    }

    // Bilder mit ihrer Beschriftung darüber als ein PNG auf weissem Grund. Griffbilder höchstens vier nebeneinander (fünf, wenn
    // das Blatt fünf Spalten hat), lange Griffbretter zwei oder eins. Notenbilder behalten ihre Grösse zueinander.
    function akkordBild(liste) {
        var vb = function (k) { return k.svg.viewBox.baseVal; };
        var noten = liste.filter(function (k) { return k.noten; }), n = liste.length;
        var spalten = Math.min(liste[0].spalten > 4 ? 5 : 4, n), w = n === 1 ? 900 : 600, s = 1, lang = 0;   // s: Schriftgrösse im Verhältnis zu w
        if (noten.length) {
            lang = Math.max.apply(null, noten.map(function (k) { return vb(k).width; }));
            spalten = Math.min(noten.length < n || lang > 400 ? 1 : lang > 220 ? 2 : 4, n); w = Math.min(1600, Math.round(lang * 3)); s = Math.min(1, 240 / lang);
        } else {
            var flach = Math.max.apply(null, liste.map(function (k) { return vb(k).width / vb(k).height; }));
            if (flach > 3) { spalten = Math.min(flach > 5 ? 1 : 2, n); w = spalten === 1 ? 1600 : 1000; s = spalten === 1 ? 0.4 : 0.6; }
        }
        var rand = Math.round(w / 15 * s);
        var breit = function (k) { return k.noten ? w * vb(k).width / lang : w; };
        var masse = function () {
            var zeilen = [], y = 0, zeile = w * 0.071 * s;
            for (var i = 0; i < liste.length; i += spalten) {
                var teil = liste.slice(i, i + spalten);
                var kopf = Math.max.apply(null, teil.map(function (k) { return k.namen.length; })) * zeile + w * 0.018 * s;
                var h = Math.max.apply(null, teil.map(function (k) { return breit(k) * vb(k).height / vb(k).width; }));
                zeilen.push({ y: y, kopf: kopf }); y += kopf + h + rand;
            }
            return { zeilen: zeilen, zeile: zeile, breite: Math.ceil(spalten * w + (spalten - 1) * rand), hoehe: Math.ceil(y - rand) };
        };
        var m = masse();
        if (m.breite * m.hoehe > 16e6) { w = Math.floor(w * Math.sqrt(16e6 / (m.breite * m.hoehe))); rand = Math.round(w / 15 * s); m = masse(); }   // Grenze von Safari auf dem iPad
        return Promise.all(liste.map(function (k) {
            return new Promise(function (fertig, fehler) {
                var box = vb(k), kopie = k.svg.cloneNode(true), bild = new Image();
                kopie.removeAttribute("style");   // Notenbilder: Breite fürs Blatt
                kopie.setAttribute("xmlns", "http://www.w3.org/2000/svg");
                kopie.setAttribute("width", breit(k)); kopie.setAttribute("height", Math.round(breit(k) * box.height / box.width));
                bild.onload = function () { fertig(bild); }; bild.onerror = fehler;
                bild.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(kopie));
            });
        })).then(function (bilder) {
            var c = document.createElement("canvas"); c.width = m.breite; c.height = m.hoehe;
            var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
            g.fillStyle = "#000"; g.textBaseline = "middle";
            g.font = "600 " + Math.round(w * 0.058 * s) + 'px "Avenir Next", "Helvetica Neue", Arial, sans-serif';
            liste.forEach(function (k, i) {
                var x = (i % spalten) * (w + rand), z = m.zeilen[Math.floor(i / spalten)], box = vb(k);
                k.namen.forEach(function (n, j) { g.fillText(n, x + w * 0.022 * s, z.y + w * 0.009 * s + m.zeile * (j + 0.5), w * 0.95); });
                g.drawImage(bilder[i], x, z.y + z.kopf, breit(k), breit(k) * box.height / box.width);
            });
            return new Promise(function (fertig, fehler) { c.toBlob(function (b) { b ? fertig(b) : fehler(new Error("kein Bild")); }, "image/png"); });
        });
    }

    // ---------- Klammer und Bogenpfeil zwischen Bildern einer Reihe ----------
    // Form und Masse wie im Blatt «2m 5 1 A Form Griffbilder» (aus dem PDF gemessen), alles im Verhältnis zur
    // Breite des Griffbrett-Rasters g: Klammer von 53 % des ersten bis 9 % des zweiten Rasters, 0.127 g hoch,
    // 0.237 g unter dem Raster; Bogen von 44 % des einen bis 58 % des anderen Rasters, hängt 0.23 g durch,
    // Pfeilspitze als Ecke (waagrecht 0.079 g, senkrecht 0.072 g). Strich 0.0095 g (in der Vorlage 2 pt).
    // Gezeichnet wird erst, wenn die Griffbilder stehen, und neu bei jeder Grössenänderung.
    var pfeilAuftraege = [];
    function pfeile(reihe, wert) {
        var div = document.createElement("div");
        div.className = "pfeile";
        reihe.after(div);
        pfeilAuftraege.push(function () { pfeileZeichnen(reihe, div, wert); });
        return Promise.resolve();
    }
    function allePfeile() { einpassen(); linienAusrichten(); pfeilAuftraege.forEach(function (f) { f(); }); }

    // Notenbilder nie einzeln stauchen: ist eine Reihe zu breit, werden ALLE Notenbilder des Blatts um denselben
    // Faktor verkleinert, damit alle Muster gleich gross bleiben.
    function einpassen() {
        if (bau) [].forEach.call(document.querySelectorAll(".modul"), einpassenIn); else einpassenIn(document);
    }
    function einpassenIn(bereich) {   // Baukasten: je Modul für sich
        var bilder = [].slice.call(bereich.querySelectorAll(".bild.noten svg[data-breite]"));
        bilder.forEach(function (s) { s.style.width = s.dataset.breite + "px"; });
        var f = 1;
        [].forEach.call(bereich.querySelectorAll(".reihe.nur-noten"), function (reihe) {
            var svgs = reihe.querySelectorAll(".bild svg[data-breite]"); if (!svgs.length) return;
            var summe = 0; [].forEach.call(svgs, function (s) { summe += +s.dataset.breite; });
            var luecke = parseFloat(getComputedStyle(reihe).columnGap) || 0;
            var platz = reihe.clientWidth - luecke * (svgs.length - 1) - 4 * svgs.length;
            if (summe > platz) f = Math.min(f, platz / summe);
        });
        if (f < 1) bilder.forEach(function (s) { s.style.width = (s.dataset.breite * f) + "px"; });
    }

    // Notenbilder einer Reihe: die Notenlinie (bzw. das System) aller Muster auf dieselbe Höhe schieben.
    // Die Bilder sind verschieden hoch (Taktart, Balken, Zeichen darüber), darum Abstand oben je Bild ausgleichen.
    function linienAusrichten() {
        [].forEach.call(document.querySelectorAll(".reihe.nur-noten"), function (reihe) {
            var plaetze = [].slice.call(reihe.querySelectorAll(".grafik"));
            plaetze.forEach(function (p) { p.style.paddingTop = ""; });
            var ys = plaetze.map(function (p) {
                var l = p.querySelector(".abcjs-staff path");
                return l ? l.getBoundingClientRect().top : null;
            });
            var max = Math.max.apply(null, ys.filter(function (y) { return y !== null; }));
            plaetze.forEach(function (p, i) { if (ys[i] !== null && max - ys[i] > 0.5) p.style.paddingTop = (max - ys[i]) + "px"; });
        });
    }
    window.addEventListener("resize", allePfeile);
    // Vor dem Drucken mit den Massen des Papiers zeichnen (body.druckmass in blatt.css): sonst sitzen Klammer und Bogen
    // falsch, wenn das Fenster schmaler ist als das Blatt (iPad hochkant, Handy). Danach wieder für den Bildschirm.
    window.addEventListener("beforeprint", function () {
        if (!pfeilAuftraege.length && !bau) { allePfeile(); return; }
        document.body.classList.add("druckmass"); allePfeile(); document.body.classList.remove("druckmass");
    });
    window.addEventListener("afterprint", function () { if (pfeilAuftraege.length || bau) allePfeile(); });

    // Raster (linke/rechte Kante, Unterkante) eines Bildes in Bildschirm-Pixeln
    function raster(feld) {
        var svg = feld.querySelector("svg"); if (!svg) return null;
        var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, f = r.width / (vb.width || r.width);
        var x0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        [].forEach.call(svg.querySelectorAll("line"), function (l) {
            var a = +l.getAttribute("x1"), b = +l.getAttribute("x2"), c = +l.getAttribute("y1"), d = +l.getAttribute("y2");
            x0 = Math.min(x0, a, b); x1 = Math.max(x1, a, b); y1 = Math.max(y1, c, d);
        });
        if (!isFinite(x0)) { x0 = vb.x; x1 = vb.x + vb.width; y1 = vb.y + vb.height; }
        return { links: r.left + (x0 - vb.x) * f, breite: (x1 - x0) * f, unten: r.top + (y1 - vb.y) * f };
    }

    function pfeileZeichnen(reihe, div, wert) {
        var felder = reihe.children, d = div.getBoundingClientRect(), teile = "", maxY = 0, g = 0;
        var r2 = function (v) { return +v.toFixed(1); };
        wert.split(",").forEach(function (t) {
            var m = /^\s*(klammer|bogen)\s+(\d+)\s*-\s*(\d+)\s*$/i.exec(t);
            if (!m || !felder[m[2] - 1] || !felder[m[3] - 1]) return;
            var a = raster(felder[m[2] - 1]), b = raster(felder[m[3] - 1]);
            if (!a || !b) return;
            g = a.breite;
            var oben = Math.max(a.unten, b.unten) - d.top;   // Unterkante der Raster, relativ zum Pfeil-Bereich
            if (/klammer/i.test(m[1])) {
                var xl = a.links + 0.53 * a.breite - d.left, xr = b.links + 0.087 * b.breite - d.left;
                var y0 = oben + 0.237 * g, y1 = y0 + 0.127 * g;
                teile += '<path d="M' + r2(xl) + " " + r2(y0) + "V" + r2(y1) + "H" + r2(xr) + "V" + r2(y0 + 0.008 * g) + '"/>';
                maxY = Math.max(maxY, y1);
            } else {
                var xs = a.links + 0.438 * a.breite - d.left, xe = b.links + 0.577 * b.breite - d.left, L = xe - xs;
                var ys = oben + 0.254 * g, ye = oben + 0.241 * g;
                teile += '<path d="M' + r2(xs) + " " + r2(ys) + "C" + r2(xs + 0.296 * L) + " " + r2(ys + 0.235 * g) + " " +
                    r2(xs + 0.63 * L) + " " + r2(ys + 0.231 * g) + " " + r2(xe) + " " + r2(ye) + '"/>' +
                    '<path d="M' + r2(xe - 0.079 * g) + " " + r2(ye) + "H" + r2(xe + 0.006 * g) + "V" + r2(ye + 0.072 * g) + '"/>';
                maxY = Math.max(maxY, ys + 0.18 * g);
            }
        });
        // viewBox und Breite 100 %: wächst mit, falls das Papier doch etwas breiter oder schmaler ist
        div.innerHTML = '<svg viewBox="0 0 ' + r2(d.width) + " " + Math.max(1, Math.ceil(maxY + 4)) + '" width="100%" aria-hidden="true">' +
            '<g fill="none" stroke="#000" stroke-width="' + r2(Math.max(1, 0.0095 * g)) + '" stroke-linecap="butt" stroke-linejoin="miter">' +
            teile + "</g></svg>";
    }

    function zeilen(t) { return t.split(/\s+\/\s+/).map(esc).join("<br>"); }
    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

    // ---------- ohne b=: Liste aller Blätter ----------
    function verzeichnis() {
        document.body.classList.add("verzeichnis");
        holen("blaetter/liste.txt").then(function (text) {
            var eintraege = text.split(/\r?\n/).filter(function (z) { return z.trim() && !/^#/.test(z); }).map(function (z) {
                var p = z.split("|");
                return '<li><a href="?b=' + encodeURIComponent(p[0].trim()) + '">' + esc((p[1] || p[0]).trim()) + "</a></li>";
            });
            blatt.innerHTML = '<header class="kopf"><h1>Arbeitsblätter</h1></header><ul class="liste">' + eintraege.join("") + "</ul>" +
                '<p class="liste">Selbst erstellen: <a href="baukasten.html">Arbeitsblatt-Baukasten (Module zusammenstellen)</a> · <a href="stufen.html">Gitarre nach Stufen (Pilot: Stufen 1 bis 3)</a> · <a href="kadenz.html">Kadenz-Blatt (Stufen, Tonart, Griffbilder)</a> · ' +
                '<a href="formen.html">Formen-Blatt (CAGED: Orientierung, Powerchords, Barré, Fingersatz, diagonal, Akkordtabellen)</a> · ' +
                '<a href="lesen.html">Lese-Blatt (Rhythmus-Kärtli, Rhythmus lesen, Noten-Wörter)</a></p>';
            document.body.classList.add("fertig");
        });
    }

    // ---------- Knöpfe: Drucken / PDF, PDF herunterladen, Link kopieren ----------
    var leiste = document.getElementById("knoepfe");
    if (vorschau) document.body.classList.add("eingebettet");
    if (vorschau && /[?&]praes=1/.test(location.search)) document.body.classList.add("praes-blatt");
    if (leiste && (name || kadenz || formen || lesenArt || stufe || bau) && !vorschau) {   // vorschau=1: eingebettet im Eingabeblatt, ohne Knöpfe
        leiste.hidden = false;
        ZEIGER.knoepfe(document.getElementById("zeigen"), document.getElementById("blatt"));
        document.getElementById("faerben").addEventListener("click", function () { ZEIGER.setzen(""); });
        if (kadenz || formen || lesenArt || stufe || bau) { var bea = document.getElementById("bearbeiten"); bea.href = bau ? "baukasten.html" + location.hash : (stufe ? "stufen.html" : lesenArt ? "lesen.html" : formen ? "formen.html" : "kadenz.html") + location.search; bea.hidden = false;
            if (bau) { var pr = document.getElementById("praesentieren"); pr.hidden = false; pr.addEventListener("click", function () { pr.href = "baukasten.html?praes=1" + location.hash; }); }
            if (bau) bea.addEventListener("click", function () { bea.href = "baukasten.html" + location.hash; });
            if (bau && typeof BLATTDATEI !== "undefined") {
                BLAETTER.mitlaufen();
                var erste = BAU.blattSchreiben(BAU.blattLesen(new URLSearchParams(location.hash.slice(1))));
                BLATTDATEI.knopf(leiste, { uebernehmen: function (bib) {   // in der Bibliothek gespeichert: Adresse und Entwurf des Baukastens nachführen
                    var alt = BAU.blattSchreiben(BAU.blattLesen(new URLSearchParams(location.hash.slice(1)))), neu = BLATTDATEI.mitBib(alt, bib); history.replaceState(null, "", location.pathname + location.search + "#" + neu);
                    try { if (localStorage.getItem("baukasten-entwurf") === alt) localStorage.setItem("baukasten-entwurf", neu); sessionStorage.setItem("baukasten-nachtrag", JSON.stringify([erste, neu])); } catch (e) { }
                } });
            } }
        var pdf = "blaetter/pdf/" + name + ".pdf";
        if (name) fetch(pdf, { method: "HEAD" }).then(function (r) {
            if (r.ok) document.getElementById("pdf").href = pdf, document.getElementById("pdf").hidden = false;
        }).catch(function () { });
        leiste.addEventListener("click", function (e) {
            var k = e.target.closest("button"); if (!k) return;
            if (k.dataset.a === "drucken") window.print();
            if (k.dataset.a === "link") {
                var ok = function () { var alt = k.textContent; k.textContent = "Link kopiert ✓"; setTimeout(function () { k.textContent = alt; }, 1800); };
                if (bau && typeof BLATTDATEI !== "undefined") BLATTDATEI.kopieren(location.hash.slice(1), location.href, ok);
                else if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(ok, function () { window.prompt("Link", location.href); });
                else window.prompt("Link", location.href);
            }
        });
    }
})();
