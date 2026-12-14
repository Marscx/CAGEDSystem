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
//   groesse: 90                              Notenbilder in Prozent (Standard 100), wenn ein Blatt knapp nicht auf A4 passt
//   text: Ein Absatz …                       Text; **fett** ist erlaubt
//   spalten: 3                               die folgenden Bilder nebeneinander (bis zur nächsten «spalten:»-Zeile)
//   griff: g=x02210&titel=Am                 Griffbild, Schreibweise wie griff.html
//   noten: s=rhythmus&m=4/4&n=4,4,4,4        Notenbild, Schreibweise wie noten.html
//     kasten: Sm 1 (4/4)                     Beschriftung im Rahmen über dem Bild
//     oben: 2m / IIm / Dorisch               Beschriftung über dem Bild (« / » = neue Zeile)
//     unten: …                               Beschriftung unter dem Bild
//   pfeile: klammer 1-2, bogen 2-3           unter der letzten Bilderreihe: Klammer bzw. Bogenpfeil von Bild 1 zu 2 …
//   linien: 4                                leere Schreiblinien
//   abstand: 2                               senkrechter Abstand (Zeilen)
//   seite                                    neue Seite beim Drucken
//
// Gezeichnet wird mit genau dem Code von griff.html (instrumente.js + griff.js) und noten.html (noten.js + abcjs).
// Es wird nichts von fremden Servern geladen.

(function () {
    var q = new URLSearchParams(location.search);
    var name = (q.get("b") || "").replace(/[^a-z0-9_-]/gi, "");
    var blatt = document.getElementById("blatt");

    if (!name) { verzeichnis(); return; }

    var griffQuelle = null;   // instrumente.js + griff.js als Text, einmal geladen

    holen("blaetter/" + name + ".txt").then(function (text) {
        return zeichnen(lesen(text));
    }).then(function () {
        document.body.classList.add("fertig");   // Zeichen für das PDF-Werkzeug
    }).catch(function (e) {
        blatt.innerHTML = '<p class="fehler">Dieses Blatt gibt es nicht (' + name + ').</p>';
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
        var kopf = { titel: "", autor: "Marc Scheidegger", format: "hoch", fuss: "CC BY-NC-SA 4.0 Marc Scheidegger", groesse: "100" };
        liste.forEach(function (b) { if (b.art in kopf) kopf[b.art] = b.wert; });
        document.title = (kopf.titel || "Arbeitsblatt") + " – Marc Scheidegger";
        document.body.classList.add(kopf.format === "quer" ? "quer" : "hoch");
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
                    if (b.kasten) feld.innerHTML += '<figcaption class="kasten">' + esc(b.kasten) + "</figcaption>";
                    if (b.oben) feld.innerHTML += '<figcaption class="oben">' + zeilen(b.oben) + "</figcaption>";
                    var platz = document.createElement("div");
                    platz.className = "grafik";
                    feld.appendChild(platz);
                    if (b.unten) feld.insertAdjacentHTML("beforeend", '<figcaption class="unten">' + zeilen(b.unten) + "</figcaption>");
                    reihe.appendChild(feld);
                    if (b.art === "griff") reihe.classList.add("mit-griff");
                    reihe.classList.toggle("nur-noten", !reihe.classList.contains("mit-griff"));
                    auftraege.push(b.art === "griff" ? griff(platz, b.wert) : noten(platz, b.wert, Math.max(30, Math.min(150, +kopf.groesse || 100)) / 100));
                    break;
            }
        });
        if (kopf.fuss) anhaengen('<footer class="fuss">' + esc(kopf.fuss) + "</footer>");
        return Promise.all(auftraege);

        function anhaengen(h) { blatt.insertAdjacentHTML("beforeend", h); }
    }

    // ---------- Griffbild: griff.js mit einer Ersatz-Seite ausführen (wie werkzeug/vorschau.js) ----------
    function griff(platz, abfrage) {
        var laden = griffQuelle || (griffQuelle = Promise.all([holen("instrumente.js?v=8"), holen("griff.js?v=5")]));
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
            svg.style.maxWidth = "100%";
        }
        platz.style.width = ""; platz.style.height = "";
        return Promise.resolve();
    }

    // ---------- Klammer und Bogenpfeil zwischen Bildern einer Reihe ----------
    function pfeile(reihe, wert) {
        var n = reihe.children.length || 1, B = 100 * n, H = 34;
        var mitte = function (i) { return (i - 0.5) * 100; };
        var teile = "";
        wert.split(",").forEach(function (t) {
            var m = /^\s*(klammer|bogen)\s+(\d+)\s*-\s*(\d+)\s*$/i.exec(t);
            if (!m) return;
            var a = mitte(+m[2]) + 12, b = mitte(+m[3]) - 12;
            if (/klammer/i.test(m[1])) teile += '<path d="M' + a + ' 4 V' + (H - 6) + ' H' + b + ' V4" />';
            else teile += '<path d="M' + a + ' 6 Q' + (a + b) / 2 + ' ' + (H + 18) + ' ' + b + ' 6" />' +
                          '<path d="M' + (b - 9) + ' 4 L' + b + ' 6 L' + (b - 3) + ' 15" />';
        });
        var div = document.createElement("div");
        div.className = "pfeile";
        div.innerHTML = '<svg viewBox="0 0 ' + B + " " + H + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
            '<g fill="none" stroke="#000" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">' + teile + "</g></svg>";
        reihe.after(div);
        return Promise.resolve();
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
            blatt.innerHTML = '<header class="kopf"><h1>Arbeitsblätter</h1></header><ul class="liste">' + eintraege.join("") + "</ul>";
            document.body.classList.add("fertig");
        });
    }

    // ---------- Knöpfe: Drucken / PDF, PDF herunterladen, Link kopieren ----------
    var leiste = document.getElementById("knoepfe");
    if (leiste && name) {
        leiste.hidden = false;
        var pdf = "blaetter/pdf/" + name + ".pdf";
        fetch(pdf, { method: "HEAD" }).then(function (r) {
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
