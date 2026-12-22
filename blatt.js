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
//   dicht: 1                                 weniger Abstand zwischen den Bildreihen (viele Reihen auf einer Seite)
//   text: Ein Absatz …                       Text; **fett** ist erlaubt
//   spalten: 3                               die folgenden Bilder nebeneinander (bis zur nächsten «spalten:»-Zeile)
//   griff: g=x02210&titel=Am                 Griffbild, Schreibweise wie griff.html
//   leer                                     leeres Feld in einer Reihe (z. B. damit ein Bild in der Mitte steht)
//   noten: s=rhythmus&m=4/4&n=4,4,4,4        Notenbild, Schreibweise wie noten.html
//     kasten: Sm 1 (4/4)                     Beschriftung im Rahmen über dem Bild
//     oben: 2m / IIm / Dorisch               Beschriftung über dem Bild (« / » = neue Zeile)
//     unten: …                               Beschriftung unter dem Bild
//   pfeile: klammer 1-2, bogen 2-3           unter der letzten Bilderreihe: Klammer bzw. Bogenpfeil von Bild 1 zu 2 …
//   linien: 4                                leere Schreiblinien
//   abstand: 2                               senkrechter Abstand (Zeilen)
//   seite                                    neue Seite beim Drucken
//
// blatt.html?kadenz=2m,57,1&ton=F&form=A erzeugt ein Kadenz-Blatt ohne Datei (siehe kadenz.js, Eingabe: kadenz.html),
// blatt.html?vorlage=736&form=Am&ton=C eines nach Marcs Vorlagen (kadenz-vorlagen.js),
// blatt.html?formen=system&ton=G ein CAGED-Formen-Blatt (formen.js, Eingabe: formen.html),
// blatt.html?lesen=rhythmus&z=7 ein Rhythmus- oder Noten-Wörter-Blatt (lesen.js, Eingabe: lesen.html).
//
// Gezeichnet wird mit genau dem Code von griff.html (instrumente.js + griff.js) und noten.html (noten.js + abcjs).
// Es wird nichts von fremden Servern geladen.

(function () {
    var q = new URLSearchParams(location.search);
    var name = (q.get("b") || "").replace(/[^a-z0-9_-]/gi, "");
    var blatt = document.getElementById("blatt");

    var kadenz = q.get("kadenz") || q.get("vorlage");   // blatt.html?kadenz=2m,57,1&ton=F … (Blatt aus kadenz.js, ohne Datei)
    var formen = q.get("formen");                        // blatt.html?formen=system&ton=G … (Blatt aus formen.js)
    var lesenArt = q.get("lesen");                       // blatt.html?lesen=woerter&noten=FACE … (Blatt aus lesen.js)
    if (formen || lesenArt) kadenz = null;
    if (lesenArt) formen = null;
    if (!name && !kadenz && !formen && !lesenArt) { verzeichnis(); return; }

    var griffQuelle = null;   // instrumente.js + griff.js als Text, einmal geladen

    (lesenArt && typeof LESEN !== "undefined" ? Promise.resolve(LESEN.quelle(q)) :
     formen && typeof FORMEN !== "undefined" ? Promise.resolve(FORMEN.quelle(q)) :
     kadenz && typeof KADENZ !== "undefined" ? Promise.resolve(KADENZ.quelle(q)) : holen("blaetter/" + name + ".txt")).then(function (text) {
        return zeichnen(lesen(text));
    }).then(function () {
        allePfeile();
        if (formen === "akkorde" || formen === "barre") kopierKnoepfe();
        document.body.classList.add("fertig");   // Zeichen für das PDF-Werkzeug
    }).catch(function (e) {
        blatt.innerHTML = '<p class="fehler">Dieses Blatt gibt es nicht (' + esc(name || kadenz || formen || lesenArt) + ').</p>';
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
        var kopf = { titel: "", autor: "Marc Scheidegger", format: "hoch", fuss: "CC BY-NC-SA 4.0 Marc Scheidegger", groesse: "100", dicht: "", rahmen: "" };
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
        var spalten = 1, reihe = null, auftraege = [];

        liste.forEach(function (b) {
            switch (b.art) {
                case "spalten":
                    spalten = Math.max(1, Math.min(6, +b.wert || 1)); reihe = null; break;
                case "text":
                    reihe = null;
                    anhaengen('<p class="text">' + esc(b.wert).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>") + "</p>"); break;
                case "linien":
                    reihe = null;
                    anhaengen('<div class="linien">' + new Array(Math.min(30, +b.wert || 3) + 1).join("<span></span>") + "</div>"); break;
                case "abstand":
                    reihe = null;
                    anhaengen('<div style="height:' + (Math.min(20, +b.wert || 1) * 1.4) + 'em"></div>'); break;
                case "seite":
                    reihe = null; anhaengen('<div class="seitenumbruch"></div>'); break;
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
                        blatt.appendChild(reihe);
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
                    auftraege.push(b.art === "griff" ? griff(platz, b.wert) : noten(platz, b.wert, Math.max(30, Math.min(300, +kopf.groesse || 100)) / 100));
                    break;
            }
        });
        if (kopf.fuss) anhaengen('<footer class="fuss">' + esc(kopf.fuss) + "</footer>");
        return Promise.all(auftraege);

        function anhaengen(h) { blatt.insertAdjacentHTML("beforeend", h); }
    }

    // ---------- Griffbild: griff.js mit einer Ersatz-Seite ausführen (wie werkzeug/vorschau.js) ----------
    function griff(platz, abfrage) {
        var laden = griffQuelle || (griffQuelle = Promise.all([holen("instrumente.js?v=9"), holen("griff.js?v=6")]));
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
            new Function("document", "location", "navigator", "window", q[0] + "\n" + q[1])(doc, ort, {}, {});
            platz.innerHTML = ziel.innerHTML;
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
            svg.dataset.breite = w * faktor;
            svg.style.maxWidth = "100%";
        }
        platz.style.width = ""; platz.style.height = "";
        return Promise.resolve();
    }

    // ---------- Akkordtabellen: «Kopieren» bei jedem Akkord (nur am Bildschirm, blatt.css blendet es beim Drucken aus) ----------
    function kopierKnoepfe() {
        [].forEach.call(blatt.querySelectorAll(".bild.griff"), function (feld) {
            var svg = feld.querySelector(".grafik svg"), oben = feld.querySelector(".oben");
            if (!svg) return;
            var namen = oben ? oben.innerHTML.split("<br>").map(function (h) { var d = document.createElement("div"); d.innerHTML = h; return d.textContent; }) : [];
            var knopf = document.createElement("button");
            knopf.type = "button"; knopf.className = "kopieren"; knopf.textContent = "Kopieren";
            knopf.setAttribute("aria-label", (namen.join(" ") || "Akkord") + " als Bild kopieren");
            knopf.addEventListener("click", function () {
                var bild = akkordBild(svg, namen);
                var melden = function (t) { knopf.textContent = t; setTimeout(function () { knopf.textContent = "Kopieren"; }, 1800); };
                var sichern = function () {   // Ausweg, wenn der Browser keine Bilder in die Zwischenablage lässt
                    bild.then(function (blob) {
                        var a = document.createElement("a"), url = URL.createObjectURL(blob);
                        a.href = url; a.download = (namen.join(" ") || "Akkord").replace(/[^\wäöüÄÖÜ# -]+/g, "").trim() + ".png";
                        a.click(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
                        melden("Gespeichert");
                    }).catch(function () { melden("Geht nicht"); });
                };
                if (!navigator.clipboard || !window.ClipboardItem) { sichern(); return; }
                // Safari (iPad) verlangt, dass das Bild als Promise im selben Klick übergeben wird
                navigator.clipboard.write([new ClipboardItem({ "image/png": bild })]).then(function () { melden("Kopiert ✓"); }, sichern);
            });
            feld.appendChild(knopf);
        });
    }
    // Griffbild mit dem Akkordnamen darüber als PNG auf weissem Grund, 900 px breit
    function akkordBild(svg, namen) {
        return new Promise(function (fertig, fehler) {
            var box = svg.viewBox.baseVal, w = 900, h = Math.round(w * box.height / box.width), zeile = 64, kopf = namen.length ? namen.length * zeile + 16 : 0;
            var kopie = svg.cloneNode(true), bild = new Image();
            kopie.setAttribute("xmlns", "http://www.w3.org/2000/svg");
            kopie.setAttribute("width", w); kopie.setAttribute("height", h);
            bild.onload = function () {
                var c = document.createElement("canvas"); c.width = w; c.height = h + kopf;
                var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
                g.fillStyle = "#000"; g.font = '600 52px "Avenir Next", "Helvetica Neue", Arial, sans-serif'; g.textBaseline = "middle";
                namen.forEach(function (n, i) { g.fillText(n, 20, 8 + zeile * (i + 0.5), w - 40); });
                g.drawImage(bild, 0, kopf, w, h);
                c.toBlob(function (b) { b ? fertig(b) : fehler(new Error("kein Bild")); }, "image/png");
            };
            bild.onerror = fehler;
            bild.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(kopie));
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
        var bilder = [].slice.call(document.querySelectorAll(".bild.noten svg[data-breite]"));
        bilder.forEach(function (s) { s.style.width = s.dataset.breite + "px"; });
        var f = 1;
        [].forEach.call(document.querySelectorAll(".reihe.nur-noten"), function (reihe) {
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
    window.addEventListener("beforeprint", allePfeile);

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
        div.style.height = Math.max(0, Math.ceil(maxY + 4)) + "px";
        div.innerHTML = '<svg width="' + Math.round(d.width) + '" height="' + Math.max(1, Math.ceil(maxY + 4)) + '" aria-hidden="true">' +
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
                '<p class="liste">Selbst erstellen: <a href="kadenz.html">Kadenz-Blatt (Stufen, Tonart, Griffbilder)</a> · ' +
                '<a href="formen.html">Formen-Blatt (CAGED: Orientierung, Powerchords, Barré, Fingersatz, diagonal, Akkordtabellen)</a> · ' +
                '<a href="lesen.html">Lese-Blatt (Rhythmus-Kärtli, Rhythmus lesen, Noten-Wörter)</a></p>';
            document.body.classList.add("fertig");
        });
    }

    // ---------- Knöpfe: Drucken / PDF, PDF herunterladen, Link kopieren ----------
    var leiste = document.getElementById("knoepfe");
    if (q.get("vorschau")) document.body.classList.add("eingebettet");
    if (leiste && (name || kadenz || formen || lesenArt) && !q.get("vorschau")) {   // vorschau=1: eingebettet im Eingabeblatt, ohne Knöpfe
        leiste.hidden = false;
        if (kadenz || formen || lesenArt) { var bea = document.getElementById("bearbeiten"); bea.href = (lesenArt ? "lesen.html" : formen ? "formen.html" : "kadenz.html") + location.search; bea.hidden = false; }
        var pdf = "blaetter/pdf/" + name + ".pdf";
        if (name) fetch(pdf, { method: "HEAD" }).then(function (r) {
            if (r.ok) document.getElementById("pdf").href = pdf, document.getElementById("pdf").hidden = false;
        }).catch(function () { });
        leiste.addEventListener("click", function (e) {
            var k = e.target.closest("button"); if (!k) return;
            if (k.dataset.a === "drucken") window.print();
            if (k.dataset.a === "link") {
                var ok = function () { var alt = k.textContent; k.textContent = "Link kopiert ✓"; setTimeout(function () { k.textContent = alt; }, 1800); };
                if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(ok, function () { window.prompt("Link", location.href); });
                else window.prompt("Link", location.href);
            }
        });
    }
})();
