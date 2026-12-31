// =============================================================================
// TAB eintippen (Modul «Eigene TAB und Noten» im Baukasten)
// =============================================================================
// Oben ein Raster: sechs Saiten, je Ton eine Spalte. Stelle antippen, dann Bund antippen.
// In der leeren Spalte am Schluss entsteht ein neuer Ton, danach geht es von selbst weiter. In einer bestehenden Spalte
// kommt der Bund dazu (Zusammenklang). Tastatur: Pfeile, Ziffern, Leertaste = Pause, b = Bogen, Löschtaste.
// Der Text (Schreibweise siehe module.js) ist der ganze Stand; aendern(text) meldet ihn an den Baukasten.

var TABEINGABE = (function () {
    "use strict";
    var SAITEN = ["e", "h", "g", "d", "A", "E"], DAUER = [[1, "Ganze"], [2, "Halbe"], [4, "Viertel"], [8, "Achtel"], [16, "16tel"]];
    var ZEICHEN = [["H", "Hammer-On"], ["P", "Pull-Off"], ["S", "Slide"], ["B ¼", "Bending: Smear"], ["B ½", "Bending: Halbton"], ["B 1", "Bending: Ganzton"], ["R", "Release: beim gehaltenen Ton nach dem Bending"], ["V", "Vibrato"], ["PM", "Palm Mute"], ["Fl", "Flageolett, zum Beispiel 12., 7. oder 5. Bund"], ["1", "Finger 1"], ["2", "Finger 2"], ["3", "Finger 3"], ["4", "Finger 4"]];

    function starten(platz, o) {   // o: text, takt (Funktion), aendern
        var l = BAU.riffLesen(o.text), i = l.length, saite = 1, dauer = 8, art = "", tippen = "", uhr = 0;
        var box = document.createElement("div"); box.className = "tab-eingabe"; platz.appendChild(box);
        box.innerHTML = '<div class="tab-raster" tabindex="0" role="group" aria-label="TAB: Stelle wählen"></div><p class="hinweis warnung" hidden></p>' +
            '<div class="bundtasten" role="group" aria-label="Bund"></div><div class="tab-block"><div class="knoepfe-wahl" data-g="dauer" role="group" aria-label="Notenwert"></div></div>' +
            '<div class="tab-block"><div class="knoepfe-wahl" data-g="tun"></div></div><div class="tab-block"><div class="knoepfe-wahl" data-g="zeichen" role="group" aria-label="Spielzeichen"></div></div>' +
            '<div class="tab-block"><input type="text" class="tab-text" maxlength="12" aria-label="Text unter dem Ton" placeholder="Text unter dem Ton"></div>';
        var raster = box.querySelector(".tab-raster"), warnung = box.querySelector(".warnung"), feld = box.querySelector(".tab-text");
        var gruppe = function (g) { return box.querySelector('[data-g="' + g + '"]'); };
        function knopf(ziel, text, tun, name) { var b = document.createElement("button"); b.type = "button"; b.textContent = text; if (name) { b.title = name; b.setAttribute("aria-label", name); } b.addEventListener("click", tun); ziel.appendChild(b); return b; }
        for (var n = 0; n <= 20; n++) (function (n) { knopf(box.querySelector(".bundtasten"), String(n), function () { bund(n); }, "Bund " + n); })(n);
        DAUER.forEach(function (d) { knopf(gruppe("dauer"), d[1], function () { dauer = d[0]; if (l[i]) l[i].d = dauer; fertig(); }).dataset.d = d[0]; });
        knopf(gruppe("dauer"), "Punkt", function () { art = art === "." ? "" : "."; artSetzen(); }).dataset.a = ".";
        knopf(gruppe("dauer"), "Triole", function () { art = art === "t" ? "" : "t"; artSetzen(); }).dataset.a = "t";
        knopf(gruppe("dauer"), "⌒ Bogen", bogen, "Haltebogen zum gleichen Ton, Legatobogen zu einem anderen Ton").dataset.b = 1;
        knopf(gruppe("tun"), "Pause", pause);
        knopf(gruppe("tun"), "Einfügen", function () { l.splice(i, 0, neu()); fertig(); }, "Leere Spalte davor einfügen");
        knopf(gruppe("tun"), "Löschen", loeschen, "Ton löschen");
        knopf(gruppe("tun"), "Saite ↑", function () { umlegen(-1); }, "Gleicher Ton auf der höheren Saite");
        knopf(gruppe("tun"), "Saite ↓", function () { umlegen(1); }, "Gleicher Ton auf der tieferen Saite");
        knopf(gruppe("tun"), "½ Ton +", function () { transponieren(1); }, "Alles einen Halbton höher");
        knopf(gruppe("tun"), "½ Ton −", function () { transponieren(-1); }, "Alles einen Halbton tiefer");
        ZEICHEN.forEach(function (z) { knopf(gruppe("zeichen"), z[0], function () { var e = hier(); if (!e) return; e.text = e.text === z[0] ? "" : z[0]; fertig(); }, z[1]); });
        feld.addEventListener("input", function () { var e = hier(); if (e) { e.text = feld.value.replace(/[,_]/g, " "); fertig(true); } });

        function neu() { return { d: dauer, punkt: art === ".", triole: art === "t", toene: {}, text: "" }; }
        function hier() { return l[i] || l[l.length - 1]; }   // in der leeren Spalte: der letzte Ton
        function artSetzen() { if (l[i]) { l[i].punkt = art === "."; l[i].triole = art === "t"; } fertig(); }
        function bund(n) {
            if (l[i]) { l[i].toene[saite] = n; fertig(); return; }
            var e = neu(); e.toene[saite] = n; l.push(e); i = l.length; fertig();
        }
        function bogen() {   // von hier zur nächsten Note; am Schluss entsteht der gehaltene Ton gleich dazu
            var k = l[i] ? i : l.length - 1, e = l[k]; if (!e || !Object.keys(e.toene).length) return melden("Setze zuerst einen Ton.");
            e.bogen = !e.bogen;
            if (e.bogen && !l[k + 1]) { var n = neu(); Object.assign(n.toene, e.toene); l.push(n); i = l.length; }
            fertig();
        }
        function pause() { if (l[i]) l[i].toene = {}; else { l.push(neu()); i = l.length; } fertig(); }
        function loeschen() {   // zuerst die Zahl an dieser Stelle, dann die ganze Spalte; in der leeren Spalte der letzte Ton
            if (!l[i]) { l.pop(); i = l.length; }
            else if (saite in l[i].toene && Object.keys(l[i].toene).length > 1) delete l[i].toene[saite];
            else l.splice(i, 1);
            fertig();
        }
        function umlegen(r) {   // gleicher Ton, andere Saite: so ändert man Lage und Fingersatz
            var k = l[i] ? i : l.length - 1, e = l[k]; if (!e) return;
            var von = saite in e.toene ? saite : +Object.keys(e.toene)[0], nach = von + r; if (!von || nach < 1 || nach > 6 || nach in e.toene) return melden("Diese Saite ist nicht frei.");
            var b = BAU.MIDI[von] + e.toene[von] - BAU.MIDI[nach];
            if (b < 0 || b > 20) return melden("Diesen Ton gibt es auf der anderen Saite nicht.");
            delete e.toene[von]; e.toene[nach] = b; saite = nach; i = k; fertig();
        }
        function transponieren(h) {
            var alle = l.map(function (e) { return Object.keys(e.toene).map(function (s) { return e.toene[s] + h; }); }), flach = [].concat.apply([], alle);
            if (!flach.length) return;
            if (Math.min.apply(null, flach) < 0) return melden("Tiefer geht es nicht: Ein Ton liegt schon auf der leeren Saite. Lege ihn zuerst auf eine tiefere Saite.");
            if (Math.max.apply(null, flach) > 24) return melden("Höher geht es nicht.");
            l.forEach(function (e) { Object.keys(e.toene).forEach(function (s) { e.toene[s] += h; }); }); fertig();
        }
        function melden(t) { warnung.textContent = t; warnung.hidden = false; }
        function fertig(nurText) { o.aendern(BAU.riffText(l)); zeichnen(nurText); }

        function zeichnen(nurText) {
            var x = raster.scrollLeft, z = "", takte = BAU.riffTakte(l, o.takt()), beginn = {}, falsch = [];
            takte.forEach(function (t, nr) { beginn[t.von] = nr + 1; if (t.falsch) falsch.push(nr + 1); });
            if (takte.length && !takte[takte.length - 1].kurz) beginn[l.length] = takte.length + 1;
            raster.innerHTML = "";
            z = document.createElement("div"); z.className = "tab-namen"; z.innerHTML = "<span></span>" + SAITEN.map(function (s) { return "<span>" + s + "</span>"; }).join(""); raster.appendChild(z);
            l.concat(null).forEach(function (e, k) {
                var sp = document.createElement("div"); sp.className = "tab-spalte" + (k === i ? " an" : "") + (beginn[k] ? " strich" : "");
                var wert = document.createElement("small"); wert.textContent = e ? (e.d === 1 ? "1" : "1/" + e.d) + (e.triole ? "³" : e.punkt ? "." : "") + (e.bogen ? "⌒" : "") : "neu"; sp.appendChild(wert);
                SAITEN.forEach(function (name, s) {
                    var b = document.createElement("button"), da = e && (s + 1) in e.toene; b.type = "button"; b.tabIndex = -1;
                    b.innerHTML = da ? "<span>" + e.toene[s + 1] + "</span>" : e && !Object.keys(e.toene).length && s === 2 ? "<span>–</span>" : "";
                    b.setAttribute("aria-label", (e ? "Ton " + (k + 1) : "neuer Ton") + ", " + name + "-Saite" + (da ? ", Bund " + e.toene[s + 1] : ""));
                    if (k === i && s + 1 === saite) b.className = "hier";
                    b.addEventListener("click", function () { i = k; saite = s + 1; if (e) { dauer = e.d; art = e.triole ? "t" : e.punkt ? "." : ""; } tippen = ""; zeichnen(); raster.focus({ preventScroll: true }); });
                    sp.appendChild(b);
                });
                var t = document.createElement("small"); t.textContent = e ? e.text : ""; sp.appendChild(t);
                raster.appendChild(sp);
            });
            raster.scrollLeft = x;
            var an = raster.querySelector(".an"); if (an) { if (an.offsetLeft + 80 > raster.scrollLeft + raster.clientWidth) raster.scrollLeft = an.offsetLeft + 80 - raster.clientWidth; else if (an.offsetLeft - 30 < raster.scrollLeft) raster.scrollLeft = an.offsetLeft - 30; }
            [].forEach.call(gruppe("dauer").children, function (b) { b.setAttribute("aria-pressed", (b.dataset.b ? !!(hier() && hier().bogen) : b.dataset.d ? +b.dataset.d === dauer : b.dataset.a === art) ? "true" : "false"); });
            if (!nurText) feld.value = hier() ? hier().text : "";
            warnung.hidden = !falsch.length; warnung.textContent = falsch.length ? "Takt " + falsch.join(", ") + " ist zu lang für " + o.takt() + "." : "";
        }
        raster.addEventListener("keydown", function (e) {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            if (/^\d$/.test(e.key)) {   // zwei Ziffern kurz nacheinander = Bund ab 10
                var jetzt = Date.now(), zwei = tippen && jetzt - uhr < 700 && +(tippen + e.key) <= 24 ? +(tippen + e.key) : null;
                if (zwei !== null) { var k = l[i] && saite in l[i].toene ? i : l.length - 1; l[k].toene[saite] = zwei; tippen = ""; fertig(); }
                else { bund(+e.key); tippen = e.key; uhr = jetzt; }
            }
            else if (e.key === "ArrowLeft") { i = Math.max(0, i - 1); tippen = ""; zeichnen(); }
            else if (e.key === "ArrowRight") { i = Math.min(l.length, i + 1); tippen = ""; zeichnen(); }
            else if (e.key === "ArrowUp") { saite = Math.max(1, saite - 1); tippen = ""; zeichnen(); }
            else if (e.key === "ArrowDown") { saite = Math.min(6, saite + 1); tippen = ""; zeichnen(); }
            else if (e.key === "Backspace" || e.key === "Delete") loeschen();
            else if (e.key === " " || e.key === "z") pause();
            else if (e.key === "b") bogen();
            else return;
            e.preventDefault();
        });
        zeichnen();
        return { zeichnen: zeichnen };
    }
    return { starten: starten };
})();
