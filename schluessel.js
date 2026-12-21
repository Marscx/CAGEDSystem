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
            // nach der Form des gedruckten Schlüssels: Schnecke um die G-Linie im Uhrzeigersinn nach aussen,
            // dann schräg rechts hinauf, oben über die Spitze, links hinunter und gerade durch die Schnecke in den Fuss
            schritte: [
                // 1: die Schnecke, innen beginnen, im Uhrzeigersinn um die G-Linie (zweitunterste Linie)
                [{ d: "M11.9,33.5 C11.5,32.9 9.7,31.0 9.7,29.6 C9.7,28.2 11.0,26.1 12,25.2 C13.0,24.3 14.3,23.9 15.7,24.2 C17.1,24.5 19.3,25.6 20.1,27 C20.9,28.4 21.0,31.0 20.5,32.7 C20.0,34.5 18.7,36.7 17,37.5 C15.3,38.3 12.3,38.5 10.1,37.7 C7.9,36.9 5.1,34.8 3.8,32.7 C2.5,30.6 2.7,26.4 2.5,25.2" }],
                // 2: der Kopf: schräg rechts hinauf über das System, Spitze, links hinunter bis in die Schnecke
                [{ d: "M2.5,25.2 C3.0,24.0 4.2,20.3 5.7,18.2 C7.2,16.1 9.4,14.6 11.3,12.6 C13.2,10.6 15.6,8.6 17,6.3 C18.4,4.0 19.2,1.1 19.5,-1.3 C19.8,-3.7 19.1,-6.2 18.6,-8.2 C18.1,-10.2 17.3,-12.9 16.4,-13.2 C15.5,-13.5 14.0,-11.7 13.2,-10.1 C12.3,-8.5 11.7,-6.1 11.3,-3.8 C10.9,-1.5 10.6,0.9 10.8,3.8 C11.0,6.7 12.0,10.2 12.6,13.8 C13.2,17.4 14.0,22.0 14.5,25.2 C15.0,28.4 15.6,31.5 15.8,32.7" }],
                // 3: der Fuss: gerade weiter unter das System, Bogen nach links mit Punkt
                [{ d: "M15.8,32.7 C16.0,33.9 16.6,37.3 17,39.6 C17.4,41.9 18.1,44.6 18.2,46.5 C18.3,48.4 18.3,49.7 17.9,50.9 C17.5,52.1 16.8,53.3 15.7,53.8 C14.6,54.3 12.6,54.4 11.6,54 C10.6,53.6 10.1,52.0 9.8,51.6" }, { punkt: [10.4, 50.4, 1.9] }]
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
