// =============================================================================
// Notenbild per Link: noten.html?… zeichnet ein kurzes Notenbeispiel als SVG
// =============================================================================
// Gegenstück zu griff.html. Die Noten stehen nur in der Adresse, gezeichnet wird mit abcjs
// (bibliothek/abcjs-basic-min.js, MIT-Lizenz, liegt auf diesem Server – nichts wird von fremden Servern geladen).
//
// Schreibweise:
//   s=violin | bass | gitarre                  Schlüssel (gitarre = Violinschlüssel mit 8 darunter,
//                                              klingt eine Oktave tiefer; Standard: violin)
//   m=4/4                                      Taktart (weglassen = keine)
//   n=a'-1,c''-2,z-4                           Töne: Name-Dauer, durch Komma getrennt
//                                              Name deutsch (Helmholtz): C c c' c'' … oder mit Zahl: c4 = c', a2 = A
//                                              b oder h = h; Vorzeichen mit # oder b dahinter: f#', eb', Bb
//                                              Dauer: 1 ganze, 2 halbe, 4 Viertel, 8 Achtel, 16; Punkt: 4. ; z = Pause
//                                              Taktstrich als eigener Eintrag: |
//                                              Zusammenklang mit +: d'+f'-1 (Intervall, Akkord)
//   ende=| | || | |] | 0                      Strich am Schluss (Standard |]  = Schlussstrich, 0 = keiner)
//   abc=…                                      statt n= direkt in ABC-Schreibweise (für alles, was n= nicht kann)
//   breite=200                                 Breite des Notensystems (Standard passend zur Anzahl Töne)
//   titel=…                                    Überschrift über dem Bild
//
// Gespielt wird beim Gitarrenschlüssel der klingende Ton: n=A-1 (Leersaite A) steht unter dem System.

var NOTEN = (function () {
    var STAMM = { c: 0, d: 1, e: 2, f: 3, g: 4, a: 5, h: 6, b: 6 };
    var ABC_NAME = "CDEFGAB";

    // Tonname → { stufe (0 = C), oktave (wissenschaftlich, c' = 4), vorzeichen }
    function ton(name) {
        var m = /^([A-Ha-h])(#|b|is|es)?('*|,*)(\d)?$/.exec(name.replace(/[’`´]/g, "'"));
        if (!m) return null;
        var buchstabe = m[1], okt;
        if (m[4] !== undefined) okt = +m[4];                                     // c4 = c'
        else if (buchstabe === buchstabe.toUpperCase()) okt = 2 - m[3].length;    // C = 2, C, = 1
        else okt = 3 + m[3].length;                                             // c = 3, c' = 4
        var vz = m[2] === "#" || m[2] === "is" ? "^" : m[2] === "b" || m[2] === "es" ? "_" : "";
        return { stufe: STAMM[buchstabe.toLowerCase()], oktave: okt, vz: vz };
    }

    // Ton → ABC (C = c' = Oktave 4, c = Oktave 5)
    function abcTon(t) {
        var s = ABC_NAME[t.stufe], o = t.oktave;
        if (o >= 5) s = s.toLowerCase() + "'".repeat(o - 5);
        else s = s + ",".repeat(4 - o);
        return t.vz + s;
    }

    // Dauer 1, 2, 4, 8, 16 (mit Punkt) → Vielfaches von 1/16
    function dauer(d) {
        var m = /^(\d+)(\.?)$/.exec(d || "4");
        if (!m || [1, 2, 4, 8, 16].indexOf(+m[1]) < 0) return "4";
        var x = 16 / +m[1];
        return String(m[2] ? x * 1.5 : x);
    }

    function abc(q) {
        var s = (q.get("s") || "violin").toLowerCase();
        var schluessel = s === "bass" ? "bass" : s === "gitarre" ? "treble-8" : "treble";
        var takt = q.get("m") || "none";
        var koerper = q.get("abc");
        var anzahl = 1;
        if (!koerper) {
            var teile = (q.get("n") || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
            anzahl = teile.length || 1;
            koerper = teile.map(function (teil) {
                if (/^\|+\]?$/.test(teil)) return teil;
                var p = teil.split("-");
                if (/^z$/i.test(p[0])) return "z" + dauer(p[1]);
                var toene = p[0].split(/[+\s]+/).map(ton);   // «+» kommt in der Adresse oft als Leerzeichen an
                if (!toene.length || toene.some(function (t) { return !t; })) return "";
                var abcToene = toene.map(function (t) {
                    // Gitarrenschlüssel: geschrieben wird eine Oktave höher als klingend
                    if (schluessel === "treble-8") t.oktave += 1;
                    return abcTon(t);
                });
                var d = dauer(p[1]);
                return abcToene.length > 1 ? "[" + abcToene.join("") + "]" + d : abcToene[0] + d;
            }).join(" ");
            var ende = q.get("ende") || "|]";
            if (ende !== "0") koerper += " " + ende;
        }
        // abcjs zeichnet bei «treble-8» die 8 unter den Schlüssel, verschiebt die Noten aber nicht;
        // darum oben schon eine Oktave höher geschrieben.
        var kopf = ["X:1", "M:" + takt, "L:1/16", "K:C clef=" + schluessel];
        return { text: kopf.join("\n") + "\n" + koerper + "\n", gitarre: schluessel === "treble-8", anzahl: anzahl };
    }

    // Optionen für abcjs; Breite wächst mit der Anzahl Töne
    function optionen(q, info) {
        var breite = +q.get("breite") || Math.min(560, 150 + 45 * info.anzahl);
        return { staffwidth: breite, paddingtop: 4, paddingbottom: 4, paddingleft: 6, paddingright: 6, scale: 1, add_classes: true };
    }

    // Notenlinien (y-Werte) aus den Pfaden des ersten Systems lesen
    function linien(svg) {
        var ys = [];
        var staff = svg.querySelector(".abcjs-staff");
        (staff ? staff.querySelectorAll("path") : []).forEach(function (p) {
            var m = /^M\s*[\d.]+\s+([\d.]+)\s*L\s*[\d.]+\s+([\d.]+)/.exec(p.getAttribute("d") || "");
            if (m && Math.abs(+m[1] - +m[2]) < 0.01) ys.push(+m[1]);
        });
        return ys.sort(function (a, b) { return a - b; });
    }

    // SVG aufräumen: einheitliche Höhe, Titel für Screenreader.
    // Damit alle Notenbilder gleich hoch sind und das System immer an derselben Stelle steht, bekommt jedes Bild
    // über und unter dem System gleich viel Platz (genug für zwei Hilfslinien und die 8 unter dem Gitarrenschlüssel).
    // Nur was darüber hinausragt, macht das Bild höher.
    function nachbearbeiten(svg, info, titel) {
        var w = parseFloat(svg.getAttribute("width")), h = parseFloat(svg.getAttribute("height"));
        var ys = linien(svg);
        if (w && h && ys.length >= 5) {
            var oben = ys[0], unten = ys[ys.length - 1], abstand = (unten - oben) / 4;
            var y0 = Math.min(oben - 4 * abstand, 0), y1 = Math.max(unten + 4.75 * abstand, h);
            var hoehe = Math.round((y1 - y0) * 100) / 100;
            svg.setAttribute("viewBox", "0 " + Math.round(y0 * 100) / 100 + " " + w + " " + hoehe);
            svg.setAttribute("height", hoehe);
        } else if (w && h) svg.setAttribute("viewBox", "0 0 " + w + " " + h);
        svg.setAttribute("aria-label", titel || "Notenbild");
        svg.removeAttribute("role");
        svg.setAttribute("role", "img");
        var t = svg.querySelector("title"); if (t) t.textContent = titel || "Notenbild";
        var stil = svg.querySelector("style"); if (stil) stil.parentNode.removeChild(stil);
        return svg;
    }

    return { abc: abc, optionen: optionen, nachbearbeiten: nachbearbeiten, ton: ton };
})();

if (typeof module !== "undefined") module.exports = NOTEN;

// Im Browser: zeichnen, Titel, Knöpfe
if (typeof document !== "undefined" && document.getElementById("noten")) (function () {
    var q = new URLSearchParams(location.search);
    var ziel = document.getElementById("noten");
    if (!q.get("n") && !q.get("abc")) { document.getElementById("hilfe").hidden = false; return; }
    var info = NOTEN.abc(q), titel = q.get("titel");
    ABCJS.renderAbc(ziel, info.text, NOTEN.optionen(q, info));
    var svg = ziel.querySelector("svg");
    if (!svg) return;
    NOTEN.nachbearbeiten(svg, info, titel);
    svg.removeAttribute("width"); svg.removeAttribute("height");
    ziel.style.width = ""; ziel.style.height = "";
    if (titel) {
        var h = document.createElement("h1");
        h.textContent = titel;
        document.title = titel + " – Notenbild";
        ziel.before(h);
    }
    knoepfe(svg, titel);

    // «Link kopieren» und «Bild kopieren» unter dem Bild, wie in griff.js
    function knoepfe(svg, titel) {
        var leiste = document.createElement("div");
        leiste.className = "knoepfe";
        leiste.innerHTML = '<button type="button" data-a="link">Link kopieren</button> <button type="button" data-a="bild">Bild kopieren</button>';
        ziel.after(leiste);
        function melden(knopf, text) {
            var alt = knopf.dataset.text || knopf.textContent; knopf.dataset.text = alt;
            knopf.textContent = text; setTimeout(function () { knopf.textContent = alt; }, 1800);
        }
        function png() {
            return new Promise(function (fertig, fehler) {
                var box = svg.viewBox.baseVal, f = 3, w = box.width * f, h = box.height * f;
                var kopie = svg.cloneNode(true);
                kopie.setAttribute("xmlns", "http://www.w3.org/2000/svg");
                kopie.setAttribute("width", w); kopie.setAttribute("height", h);
                var bild = new Image();
                bild.onload = function () {
                    var c = document.createElement("canvas"); c.width = w; c.height = h;
                    var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(bild, 0, 0, w, h);
                    c.toBlob(function (b) { b ? fertig(b) : fehler(new Error("kein Bild")); }, "image/png");
                };
                bild.onerror = fehler;
                bild.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(kopie));
            });
        }
        function speichern(blob) {   // Ausweg, wenn der Browser keine Bilder in die Zwischenablage lässt
            var a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = (titel || "Notenbild").replace(/[^\wäöüÄÖÜ#' -]+/g, "").trim() + ".png";
            a.click();
        }
        leiste.addEventListener("click", function (e) {
            var knopf = e.target.closest("button"); if (!knopf) return;
            if (knopf.dataset.a === "link") {
                if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { melden(knopf, "Link kopiert ✓"); }, function () { window.prompt("Link", location.href); });
                else window.prompt("Link", location.href);
                return;
            }
            if (navigator.clipboard && window.ClipboardItem) {
                // Safari (iPad) verlangt, dass das Bild als Promise im selben Klick übergeben wird
                navigator.clipboard.write([new ClipboardItem({ "image/png": png() })])
                    .then(function () { melden(knopf, "Bild kopiert ✓"); }, function () { png().then(speichern); melden(knopf, "Bild gespeichert"); });
            } else { png().then(speichern); melden(knopf, "Bild gespeichert"); }
        });
    }
})();
