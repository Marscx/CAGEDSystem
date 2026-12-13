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
//                                              weiss, gelb, orange, grau, tuerkis, violett; mit ! am Ende dicker Ring (z. B. gleit!)
//                                              Text (optional): Stufe oder Fingersatz im Punkt, z. B. 1, b3, R
//   Keyboard: t=C-grund-1,E-akk-3,G-akk-5,C'-akk  (C = tiefes c, C' eine Oktave höher, H oder B = h)
//   tasten=19                                  Keyboard: Anzahl weisse Tasten ab C (Standard 17, höchstens 29)
//   farbe=schwarz                              Farbe der Punkte bei g= (Standard: schwarz)
//   ab=5                                       erster Bund (Lage); Standard: passend zum Griff
//   buende=4                                   Anzahl Bünde (Standard 4, ganzer Hals 15)
//   namen=# | b                                Tonnamen in alle Punkte ohne eigenen Text
//   frei=1                                     verschiebbare Form: ohne Sattel und ohne Bundzahlen
//                                              (Bund 1 = erstes Feld der Form)
//   titel=A-Form                               Überschrift über dem Bild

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
                 gelb: "gelb", orange: "orange", grau: "grau", tuerkis: "tuerkis", violett: "violett" };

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
        var s = +p[0], b = +p[1];
        if (!(s >= 1 && s <= n && b >= 0 && b <= 24)) return;
        var fn = (p[2] || "akk").toLowerCase(), ring = /!$/.test(fn);   // «gleit!» = mit Ring
        toene.push({ s: s, b: b, f: FARB[fn.replace(/!$/, "")] || "akk", ring: ring, text: p.slice(3).join("-") });
    });

    // Einheitlich wie auf der Website: schwarze Griffpunkte werden blau (Akkordton), mit Ring = Grundton.
    // Weisse Punkte ebenso, aber nur, wenn der Griff keine anderen Farben hat (sonst tragen sie eine Bedeutung).
    var nurGriff = !toene.some(function (t) { return t.b > 0 && ["offen", "schwarz", "grund"].indexOf(t.f) < 0; });
    toene.forEach(function (t) {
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
    toene.forEach(function (t) {
        var spalte = t.b === 0 ? 0 : t.b - ins.ab + 1;
        if (spalte < 0 || spalte > B) return;
        var key = (t.s - 1) + "-" + spalte;
        z.farben[key] = t.f;
        if (t.text) z.texte[key] = t.text;
        if (t.ring) z.ringe[key] = true;
    });
    zeigen(griffbrettSvg("griff"));

    function zeigen(svg) {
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
