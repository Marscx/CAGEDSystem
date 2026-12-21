// =============================================================================
// Schlüssel schreiben: schluessel.html?s=violin | bass   (s=note: Note mit Kopf und Hals)
// =============================================================================
// Zeigt, wie man den Violin- oder Bassschlüssel von Hand schreibt: Schritt 1 (schwarz), 2 (rot), 3 (grün),
// danach der fertige Schlüssel. Darunter zeichnet sich der Schlüssel Strich für Strich (Animation).
// Ein Notensystem-Abstand = 10 Einheiten; y = 0 oberste Linie, 40 unterste.
// Auch für werkzeug/schluesselvorschau.js (Vorschaubilder für Moodle) – darum ohne Bezug auf die Seite.
(function (wurzel) {
    "use strict";
    var SCHWARZ = "#0b1220", ROT = "#d0343a", GRUEN = "#2e9a4a";

    // Jeder Schritt: Liste von Teilen { d: Pfad } oder { punkt: [x, y, r] }
    var SCHLUESSEL = {
        violin: {
            titel: "Violinschlüssel schreiben",
            schritte: [
                // 1: Kringel um die G-Linie (zweitunterste Linie)
                [{ d: "M17,30 C17,26 11,25 9,29 C7,34 12,38 17,37 C24,35 26,26 20,21" }],
                // 2: hinauf über das System, Schlaufe und wieder hinunter durch den Kringel
                [{ d: "M20,21 C16,17 10,13 10,4 C10,-5 15,-13 19,-17 C22,-20 25,-16 23,-9 C21,-1 15,5 14,14 L14.6,38" }],
                // 3: weiter hinunter unter das System, mit Bogen am Schluss
                [{ d: "M14.6,38 L15,48 C15.3,54 10,56 8,52" }]
            ]
        },
        bass: {
            titel: "Bassschlüssel schreiben",
            schritte: [
                // 1: dicker Punkt auf der F-Linie (zweitoberste Linie), Bogen nach oben
                [{ punkt: [7, 10, 3.2] }, { d: "M6,10 C6,4 14,1 19,5" }],
                // 2: Bogen rechts hinunter bis zur untersten Linie
                [{ d: "M19,5 C24,9 23,22 4,38" }],
                // 3: zwei Punkte rechts, über und unter der F-Linie
                [{ punkt: [27, 5, 2.2] }, { punkt: [27, 15, 2.2] }]
            ]
        },
        note: {
            titel: "Noten schreiben",
            schritte: [
                // 1: Kopf, ein leicht schräges Oval auf der Mittellinie
                [{ d: "M6.74,21.92 A5.6,3.9 -20 1 1 17.26,18.08 A5.6,3.9 -20 1 1 6.74,21.92" }],
                // 2: Hals rechts am Kopf hinauf (gut drei Linienabstände)
                [{ d: "M17.26,18.08 L17.26,-15" }]
            ],
            // am Schluss: Hals nach oben (rechts) und Hals nach unten (links), mit Beschriftung
            fertig: [
                [{ d: "M6.74,21.92 A5.6,3.9 -20 1 1 17.26,18.08 A5.6,3.9 -20 1 1 6.74,21.92" }, { d: "M17.26,18.08 L17.26,-15" },
                 { text: [21, -6, "Hals"] }, { text: [20, 29, "Kopf"] }],
                [{ d: "M6.74,11.92 A5.6,3.9 -20 1 1 17.26,8.08 A5.6,3.9 -20 1 1 6.74,11.92" }, { d: "M6.74,11.92 L6.74,45" }]
            ],
            breite: 26
        }
    };
    var FARBE = [SCHWARZ, ROT, GRUEN];

    function teilSvg(t, farbe, animiert, verzoegerung, dauer) {
        var anim = animiert ? ' class="zieh" style="animation-delay:' + verzoegerung + 's;animation-duration:' + dauer + 's"' : "";
        if (t.text) return '<text x="' + t.text[0] + '" y="' + t.text[1] + '" font-family="Avenir Next, Helvetica Neue, Arial, sans-serif" font-size="7" fill="#5a6785" stroke="none">' + t.text[2] + '</text>';
        if (t.punkt) return '<circle cx="' + t.punkt[0] + '" cy="' + t.punkt[1] + '" r="' + t.punkt[2] + '" fill="' + farbe + '" stroke="none"' +
            (animiert ? ' class="tupf" style="animation-delay:' + verzoegerung + 's"' : "") + '/>';
        return '<path d="' + t.d + '" stroke="' + farbe + '"' + (animiert ? ' pathLength="1"' : "") + anim + '/>';
    }

    // Reihe: 1., 2., 3. und der fertige Schlüssel
    function schritteSvg(art) {
        var s = SCHLUESSEL[art] || SCHLUESSEL.violin, n = s.schritte.length, abstand = 50, teile = [];
        var fertig = s.fertig || [null], bilder = n + fertig.length, b2 = s.breite || abstand;
        for (var bild = 0; bild < bilder; bild++) {
            if (bild >= n && s.fertig) {
                teile.push('<g transform="translate(' + (10 + n * abstand + 10 + (bild - n) * (b2 + 24)) + ',0)">' +
                    s.fertig[bild - n].map(function (t) { return teilSvg(t, SCHWARZ); }).join("") + "</g>");
                continue;
            }
            var g = '<g transform="translate(' + (10 + bild * abstand + (bild === n ? 10 : 0)) + ',0)">';
            s.schritte.forEach(function (schritt, i) {
                if (i > bild) return;
                // im Bild «Schritt k» ist der neue Teil farbig, alles davor schwarz; das letzte Bild ganz schwarz
                var farbe = (bild < n && i === bild) ? FARBE[i] : SCHWARZ;
                schritt.forEach(function (t) { g += teilSvg(t, farbe); });
            });
            teile.push(g + "</g>");
        }
        var breite = s.fertig ? 10 + n * abstand + 10 + fertig.length * (b2 + 24) : 10 + n * abstand + 10 + 40;
        var zahlen = s.schritte.map(function (_, i) {
            return '<text x="' + (22 + i * abstand) + '" y="68" font-family="Avenir Next, Helvetica Neue, Arial, sans-serif" font-size="9" fill="' + FARBE[i] + '">' + (i + 1) + '.</text>';
        }).join("");
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -24 ' + (breite + 6) + ' 98" width="' + 3 * (breite + 6) + '" height="294" role="img" aria-label="' + s.titel + '">' +
            linien(-4, breite) + '<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6">' + teile.join("") + "</g>" + zahlen + "</svg>";
    }

    // Grosser Schlüssel, der sich Strich für Strich zeichnet (Schleife)
    function animationSvg(art) {
        var s = SCHLUESSEL[art] || SCHLUESSEL.violin, t = 0.3, g = "";
        s.schritte.forEach(function (schritt, i) {
            schritt.forEach(function (teil) {
                var dauer = teil.punkt ? 0.2 : 1.1;
                g += teilSvg(teil, FARBE[i], true, t, dauer);
                t += dauer + 0.15;
            });
            t += 0.35;
        });
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -24 70 98" width="280" height="392" role="img" aria-label="' + s.titel + ' (Animation)">' +
            linien(-12, 54) + '<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6">' + g + "</g></svg>";
    }

    function linien(von, bis) {
        var d = "";
        for (var y = 0; y <= 40; y += 10) d += "M" + von + " " + y + "H" + bis;
        return '<path d="' + d + '" stroke="#8a93a6" stroke-width="0.8" fill="none"/>';
    }

    var api = { SCHLUESSEL: SCHLUESSEL, schritteSvg: schritteSvg, animationSvg: animationSvg };
    if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }

    // ---------- Seite ----------
    var q = new URLSearchParams(location.search), art = (q.get("s") || "violin").toLowerCase();
    if (!SCHLUESSEL[art]) art = "violin";
    document.title = SCHLUESSEL[art].titel + " – Marc Scheidegger";
    document.getElementById("titel").textContent = SCHLUESSEL[art].titel;
    document.getElementById("schritte").innerHTML = schritteSvg(art);
    function abspielen() { document.getElementById("animation").innerHTML = animationSvg(art); }
    abspielen();
    document.getElementById("nochmal").addEventListener("click", abspielen);
    var anderer = art === "violin" ? "bass" : "violin";
    var link = document.getElementById("anderer");
    if (art === "note") anderer = "violin";
    link.href = "?s=" + anderer;
    link.textContent = SCHLUESSEL[anderer].titel;
})(this);
