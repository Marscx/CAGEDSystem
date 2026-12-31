// =============================================================================
// Griffbild per Link: griff.html?… zeichnet ein Griff- oder Klaviaturbild als SVG
// =============================================================================
// Gezeichnet wird mit denselben Funktionen wie in den Instrumentengrafiken (instrumente.js),
// damit Masse und Farben überall gleich sind. Keine Bilder, keine fremden Dateien.
//
// Schreibweise (alles in der Adresse, Gross-/Kleinschreibung egal ausser bei Tonnamen):
//   i=gitarre | ukulele | hals | keyboard      Instrument (Standard: gitarre)
//   g=x02210                                    Akkordgriff wie im Songbook, tiefste Saite zuerst
//                                              (bei Bünden ab 10 mit Bindestrich: g=x-10-12-12-11-x)
//   t=6-8-grund-1,5-7-akk-3,…                  einzelne Töne: Saite-Bund-Farbe-Text
//                                              Saite 1 = höchste Saite, Bund 0 = Leersaite
//                                              Farbe: akk, grund, penta, leit, gleit, schwarz, o (leer), x (nicht spielen),
//                                              weiss, gelb, orange, grau, tuerkis, violett, hellblau (= penta), hellgruen, hellrot,
//                                              hellgelb, hellorange, helltuerkis, hellviolett; mit ! am Ende dicker Ring (z. B. gleit!)
//                                              Text (optional): Stufe oder Fingersatz im Punkt, z. B. 1, b3, R
//                                              Barré-Balken: 6:1-1-akk-1 (Saite 6 bis Saite 1, Bund 1)
//   linien=6:8-6:12-schwarz,6:10-5:10-weiss    dicke Verbindungslinien unter den Punkten (Saite:Bund-Saite:Bund-Farbe, nur schwarz oder weiss);
//                                              schwarze und weisse Punkte bleiben dann schwarz und weiss, der Grundton (!) hat einen zweiten Kreis
//   eigen=1                                    selber gezeichnet: weisse Punkte bleiben weiss
//   Keyboard: t=C-grund-1,E-akk-3,G-akk-5,C'-akk  (C = tiefes c, C' eine Oktave höher, H oder B = h)
//   tasten=19                                  Keyboard: Anzahl weisse Tasten ab C (Standard 17, höchstens 29)
//   farbe=schwarz                              Farbe der Punkte bei g= (Standard: schwarz)
//   ab=5                                       erster Bund (Lage); Standard: passend zum Griff
//   buende=4                                   Anzahl Bünde (Standard 4, ganzer Hals 15)
//   namen=# | b                                Tonnamen in alle Punkte ohne eigenen Text
//   frei=1                                     verschiebbare Form: ohne Sattel und ohne Bundzahlen
//                                              (Bund 1 = erstes Feld der Form)
//   titel=A-Form                               Überschrift über dem Bild
//   Animationen (stecken im SVG selbst, laufen also auch im Vorschaubild in Moodle):
//   puls=gleit,leit                            Punkte dieser Farben blenden langsam ein und aus (3 s)
//   zeichnen=1                                 das Griffbrett zeichnet sich: Saiten, Sattel, Bünde, dann die Punkte
//   folge=C-gleit-1,E-gleit,G-gleit;D-gleit-2,F-gleit,A-gleit;…   Keyboard: Bilder nacheinander (je 1 s, mit ; getrennt)

(function () {
    var q = new URLSearchParams(location.search);
    var ziel = document.getElementById("griff");
    if (!q.toString()) { document.getElementById("hilfe").hidden = false; return; }

    var k = (q.get("i") || "gitarre").toLowerCase();
    if (!INSTRUMENTE[k]) k = "gitarre";
    var z = { farben: {}, texte: {}, ringe: {}, pinsel: "akk", namen: q.get("namen") || "aus", leereAus: true };
    if (["aus", "#", "b"].indexOf(z.namen) < 0) z.namen = "#";
    var FARB = { akk: "akk", grund: "grund", penta: "penta", leit: "leit", gleit: "gleit", schwarz: "schwarz",
                 o: "offen", offen: "offen", weiss: "offen", x: "stumm", stumm: "stumm",
                 gelb: "gelb", orange: "orange", grau: "grau", tuerkis: "tuerkis", violett: "violett",
                 hellblau: "penta", hellgruen: "hellgruen", hellrot: "hellrot", hellgelb: "hellgelb", hellorange: "hellorange",
                 helltuerkis: "helltuerkis", hellviolett: "hellviolett" };

    if (k === "keyboard") {
        zustand.keyboard = z;
        var tasten = Math.min(29, Math.max(8, +q.get("tasten") || 17));
        if (tasten !== 17) z.tasten = tasten;
        var hoechster = Math.floor((tasten - 1) / 7) * 12 + [0, 2, 4, 5, 7, 9, 11][(tasten - 1) % 7];
        (q.get("t") || "").split(",").filter(Boolean).forEach(function (teil) {
            var p = teil.split("-"), m = /^([A-Ha-h])([#b]?)('*)$/.exec(p[0].trim());
            if (!m) return;
            var tk = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, h: 11, b: 11 }[m[1].toLowerCase()] +
                     (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * m[3].length;
            if (tk < 0 || tk > hoechster) return;
            z.farben["k" + tk] = FARB[(p[1] || "akk").toLowerCase()] || "akk";
            if (p[2]) z.texte["k" + tk] = p.slice(2).join("-");
        });
        if (q.get("folge")) return zeigen(folgeSvg());
        return zeigen(keyboardSvg());
    }

    // Griffbrett: Töne sammeln (Saite 1 = oben = höchste Saite, Bund absolut)
    var basis = INSTRUMENTE[k], n = basis.saiten.length, toene = [];
    var g = q.get("g");
    if (g) {
        var griff = /[-,.]/.test(g) ? g.split(/[-,.]/) : g.split("");
        griff.slice(0, n).forEach(function (w, i) {
            var saite = n - i;   // Griffschrift beginnt bei der tiefsten Saite
            if (/^x$/i.test(w)) toene.push({ s: saite, b: 0, f: "stumm" });
            else if (w === "0") toene.push({ s: saite, b: 0, f: "offen" });
            else if (/^\d+$/.test(w)) toene.push({ s: saite, b: +w, f: FARB[(q.get("farbe") || "schwarz").toLowerCase()] || "schwarz" });
        });
    }
    (q.get("t") || "").split(",").filter(Boolean).forEach(function (teil) {
        var p = teil.split("-");
        var saiten = p[0].split(":").map(Number), s = Math.max.apply(null, saiten), bis = saiten.length > 1 ? Math.min.apply(null, saiten) : 0, b = +p[1];
        if (!(s >= 1 && s <= n && b >= 0 && b <= 24) || saiten.length > 1 && !(bis >= 1 && b >= 1)) return;
        var fn = (p[2] || "akk").toLowerCase(), ring = /!$/.test(fn);   // «gleit!» = mit Ring
        toene.push({ s: s, bis: bis, b: b, f: FARB[fn.replace(/!$/, "")] || "akk", ring: ring, text: p.slice(3).join("-") });
    });

    // Einheitlich wie auf der Website: schwarze Griffpunkte werden blau (Akkordton), mit Ring = Grundton.
    // Weisse Punkte ebenso, aber nur, wenn der Griff keine anderen Farben hat (sonst tragen sie eine Bedeutung).
    var nurGriff = q.get("eigen") !== "1" && !toene.some(function (t) { return t.b > 0 && ["offen", "schwarz", "grund"].indexOf(t.f) < 0; });
    var linien = (q.get("linien") || "").split(",").map(function (x) { return /^(\d):(\d+)-(\d):(\d+)-(schwarz|weiss)$/.exec(x); }).filter(Boolean);
    if (!linien.length) toene.forEach(function (t) {
        if (t.f === "schwarz" || (nurGriff && t.b > 0 && t.f === "offen")) { t.f = t.ring ? "grund" : "akk"; t.ring = false; }
    });

    // Ausschnitt: ganzer Hals bleibt ganz, sonst ab dem tiefsten gegriffenen Bund (1. Lage, wenn er passt)
    var ins = { titel: basis.titel, saiten: basis.saiten, saitenNamen: basis.saitenNamen, echt: basis.echt, frei: q.get("frei") === "1" };
    var gegriffen = toene.filter(function (t) { return t.b > 0; }).map(function (t) { return t.b; });
    var hoch = gegriffen.length ? Math.max.apply(null, gegriffen) : 1, tief = gegriffen.length ? Math.min.apply(null, gegriffen) : 1;
    var B = +q.get("buende") || (basis.echt ? basis.buende : Math.max(4, hoch <= 5 ? hoch : hoch - tief + 1));
    var ab = +q.get("ab") || (ins.frei ? 1 : basis.echt || hoch <= Math.max(B, 5) ? 1 : tief);
    ins.buende = B; ins.ab = basis.echt ? 1 : ab;
    INSTRUMENTE.griff = ins;
    zustand.griff = z;
    z.balken = [];
    toene.forEach(function (t) {
        var spalte = t.b === 0 ? 0 : t.b - ins.ab + 1;
        if (spalte < 0 || spalte > B) return;
        if (t.bis) { if (spalte) z.balken.push({ von: t.bis - 1, bis: t.s - 1, spalte: spalte, f: t.f, text: t.text }); return; }
        var key = (t.s - 1) + "-" + spalte;
        z.farben[key] = t.f;
        if (t.text) z.texte[key] = t.text;
        if (t.ring) z.ringe[key] = true;
    });
    z.linien = linien.map(function (m) { return { s1: m[1] - 1, b1: +m[2] && m[2] - ins.ab + 1, s2: m[3] - 1, b2: +m[4] && m[4] - ins.ab + 1, f: m[5] }; })
        .filter(function (l) { return [l.s1, l.s2].every(function (s) { return s >= 0 && s < n; }) && [l.b1, l.b2].every(function (b) { return b >= 0 && b <= B; }); });
    zeigen(griffbrettSvg("griff"));

    // Keyboard mit Bildfolge: leere Tasten einmal, darüber je Bild die Punkte, die nacheinander sichtbar sind
    function folgeSvg() {
        var bilder = q.get("folge").split(";").filter(Boolean), dauer = bilder.length, teile = [];
        bilder.forEach(function (bild, i) {
            z.farben = {}; z.texte = {};
            bild.split(",").filter(Boolean).forEach(function (teil) {
                var p = teil.split("-"), m = /^([A-Ha-h])([#b]?)('*)$/.exec(p[0].trim());
                if (!m) return;
                var tk = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, h: 11, b: 11 }[m[1].toLowerCase()] +
                         (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * m[3].length;
                z.farben["k" + tk] = FARB[(p[1] || "akk").toLowerCase()] || "akk";
                if (p[2]) z.texte["k" + tk] = p.slice(2).join("-");
            });
            // nur die Punkte dieses Bildes (Kreis und Text in den Tasten) herausnehmen
            var punkte = (keyboardSvg().match(/<circle[^>]*\/>(<text[^>]*>[^<]*<\/text>)?/g) || []).join("");
            teile.push('<g class="bild" style="animation-delay:' + (i - dauer) + 's">' + punkte + "</g>");
        });
        z.farben = {}; z.texte = {};
        var stil = "<style>.bild{opacity:0;animation:bild " + dauer + "s linear infinite}@keyframes bild{0%{opacity:1}" +
            (100 / dauer).toFixed(3) + "%{opacity:1}" + (100 / dauer + 0.001).toFixed(3) + "%,100%{opacity:0}}" +
            "@media (prefers-reduced-motion:reduce){.bild{animation-duration:" + (dauer * 3) + "s}}</style>";
        return keyboardSvg().replace(/(<svg[^>]*>)/, "$1" + stil).replace(/<\/svg>$/, teile.join("") + "</svg>");
    }

    // puls= und zeichnen= als CSS-Animation ins SVG schreiben
    function animieren(svg) {
        var css = "";
        var puls = (q.get("puls") || "").toLowerCase().split(",").map(function (f) { return FARB[f]; }).filter(Boolean);
        if (puls.length) {
            svg = svg.replace(/<g class="ton" data-ton="([^"]+)"/g, function (m, key) {
                return puls.indexOf(z.farben[key]) >= 0 ? '<g class="ton puls" data-ton="' + key + '"' : m;
            });
            css += ".puls{animation:puls 3s ease-in-out infinite}@keyframes puls{0%,100%{opacity:0}50%{opacity:1}}";
        }
        if (q.get("zeichnen") === "1") {
            var t = 0.2;
            svg = svg.replace(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g, function (m, x1, y1, x2, y2) {
                var l = Math.round(Math.hypot(x2 - x1, y2 - y1)) + 1, d = 0.15 + l / 900;
                var neu = m + ' class="zieh" style="stroke-dasharray:' + l + ';stroke-dashoffset:' + l + ';animation-delay:' + t.toFixed(2) + "s;animation-duration:" + d.toFixed(2) + 's"';
                t += d + 0.05;
                return neu;
            });
            svg = svg.replace(/<g class="ton" /g, '<g class="ton auf" style="animation-delay:' + (t + 0.2).toFixed(2) + 's" ');
            css += ".zieh{opacity:0;animation:zieh ease-in-out forwards}@keyframes zieh{from{opacity:1}to{opacity:1;stroke-dashoffset:0}}" +
                   ".auf{animation:auf .5s both}@keyframes auf{from{opacity:0}to{opacity:1}}";
        }
        if (!css) return svg;
        css += "@media (prefers-reduced-motion:reduce){.zieh{animation:none;opacity:1;stroke-dashoffset:0!important}.auf,.puls{animation:none}}";
        return svg.replace(/(<svg[^>]*>)/, "$1<style>" + css + "</style>");
    }

    function zeigen(svg) {
        svg = animieren(svg);
        var titel = q.get("titel");
        if (titel) {
            var h = document.createElement("h1");
            h.textContent = titel;
            document.title = titel + " – Griffbild";
            ziel.before(h);
        }
        ziel.innerHTML = svg;
        // Beschriftung für Screenreader; die Grafik ist nur zum Anschauen (nicht anklickbar)
        var el = ziel.querySelector("svg");
        el.setAttribute("aria-label", titel || "Griffbild");
        el.removeAttribute("width"); el.removeAttribute("height");
        document.getElementById("bearbeiten").href = "./";
        knoepfe(el, titel);
    }

    // «Link kopieren» und «Bild kopieren» unter dem Bild (z. B. für Eleno, Notizen, Arbeitsblätter)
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
            a.download = (titel || "Griffbild").replace(/[^\wäöüÄÖÜ# -]+/g, "").trim() + ".png";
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
