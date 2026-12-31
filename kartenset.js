// Kartenset (kartenset.html): alle Abzeichen als Karten (A6, vier pro A4-Blatt) mit den Superkräften auf der Rückseite, dazu die Sticker in Schwarzweiss.
// Die Superkräfte sind die Lernziele aus lernziele.js, die Abzeichen kommen aus abzeichen.js. Ändert sich dort etwas, ändern sich die Karten mit.
(function () {
    "use strict";
    var $ = function (id) { return document.getElementById(id); }, stil = "s", BLATT = 4, STICKER = 70;
    // Sammelkarten: Name, Zeichen, Zahl der Stickerfelder oder Namen der Felder, Text hinten
    var SAMMEL = [
        ["Spieljahre", "jahr", 12, "Für jedes Jahr, in dem du Gitarre spielst, kommt ein Sticker dazu."],
        ["Konzerte", "auftritt", 12, "Für jeden Auftritt kommt ein Sticker dazu, ob auf der grossen Bühne oder in der Stube."],
        ["Bandjahre", "band", 12, "Für jedes Jahr in einer Band kommt ein Sticker dazu."],
        ["Besondere Momente", "auswendig", Abzeichen.EXTRAS, "Manches gibt es nur ein erstes Mal. Hier hältst du es fest."]];
    function el(art, klasse, text) { var e = document.createElement(art); if (klasse) e.className = klasse; if (text != null) e.textContent = text; return e; }
    // Vor- und Rückseite aller Karten → [[vorne, hinten], …], nach Stufe geordnet, damit zusammen bleibt, was zusammen gebraucht wird
    function karten() {
        var l = [];
        Abzeichen.rechnen({}).forEach(function (b) {
            b.stufen.forEach(function (x) {
                var v = el("article", "karte b" + b.nr), h = el("article", "karte hinten b" + b.nr), ul = el("ul"), feld = el("div", "feld"), stufe = LERNZIELE.STUFEN[x.stufe - 1];
                feld.append(el("span", "", "Sticker"));
                v.append(el("p", "oben", "Stufe " + x.stufe + " · " + stufe.name), Abzeichen.zeichnen({ was: b.nr, stil: stil, stufe: x.stufe, stufen: b.stufen.map(function (y) { return { fertig: y.stufe <= x.stufe }; }) }), el("h2", "", b.name), feld);
                x.ziele.forEach(function (z) { ul.append(el("li", "", z.text)); });
                h.append(el("p", "oben", b.name + " · Stufe " + x.stufe), el("h3", "", "Meine Superkräfte"), el("p", "kann", "Ich kann …"), ul); l.push([x.stufe, b.nr, v, h]);
            });
        });
        l.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
        var alle = l.map(function (k) { return [k[2], k[3]]; }).concat(SAMMEL.map(function (s) {
            var v = el("article", "karte sammel"), h = el("article", "karte hinten sammel"), g = el("div", "felder"), namen = Array.isArray(s[2]), i;
            if (namen) { g.classList.add("mit-namen"); s[2].forEach(function (e) { var d = el("div"); d.append(el("div", "feld"), el("span", "", e[2])); g.append(d); }); } else for (i = 1; i <= s[2]; i++) { var f = el("div", "feld"); f.append(el("span", "", i)); g.append(f); }
            v.append(el("p", "oben", "Sammelkarte"), Abzeichen.zeichnen({ was: s[1], stil: stil, stufe: 5 }), el("h2", "", s[0]), el("p", "text", s[3]));
            h.append(el("p", "oben", s[0]), g); return [v, h];
        }));
        do alle.push(leer()); while (alle.length % BLATT);
        return alle;
    }
    // Leere Sammelkarte für eigene Abzeichen, füllt das letzte Blatt auf
    function leer() {
        var v = el("article", "karte sammel leer"), h = el("article", "karte hinten sammel"), g = el("div", "felder"), f, i; for (i = 1; i <= 12; i++) { f = el("div", "feld"); f.append(el("span", "", i)); g.append(f); }
        v.append(el("p", "oben", "Meine eigene Sammelkarte"), el("div", "zeichnen"), el("p", "linie", "Name"), el("p", "text", "Zeichne dein Abzeichen in den Kreis und gib ihm einen Namen.")); h.append(el("p", "oben", "Meine eigene Sammelkarte"), g); return [v, h];
    }
    function blatt(l, klasse) { var s = el("section", "blatt " + (klasse || "")); s.append.apply(s, l); return s; }
    // Beim Wenden an der langen Seite tauschen links und rechts: hinten jede Reihe spiegeln
    function gespiegelt(l) { var r = []; for (var i = 0; i < l.length; i += 2) r = r.concat(l.slice(i, i + 2).reverse()); return r; }

    // ---------- Sticker ----------
    // Reines Schwarzweiss mit kräftigen Formen, damit sie auch ein Thermodrucker sauber druckt.
    function svg(art, a, k) { var e = document.createElementNS("http://www.w3.org/2000/svg", art); Object.keys(a).forEach(function (n) { e.setAttribute(n, a[n]); }); (k || []).forEach(function (x) { e.append(x); }); return e; }
    function zeichen(was, mass, y) { var g = 12 * mass; return svg("path", { d: ABZEICHEN_ICONS[was], fill: "none", stroke: "#fff", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round", transform: "translate(" + (60 - g) + " " + (y - g) + ") scale(" + mass + ")" }); }
    // Gross: der Ring hat so viele Teile, wie es Stufen gibt, und so viele weisse, wie geschafft sind
    function gross(b, stufe) {
        var t = 1 / b.stufen.length, r = 51, u = 2 * Math.PI * r, k = [svg("circle", { cx: 60, cy: 60, r: 60, fill: "#000" })];
        b.stufen.forEach(function (x, i) { if (x.stufe <= stufe) k.push(svg("circle", { cx: 60, cy: 60, r: r, fill: "none", stroke: "#fff", "stroke-width": 8, "stroke-dasharray": (t - .04) * u + " " + (1 - t + .04) * u, transform: "rotate(" + (-90 + (i * t + .02) * 360) + " 60 60)" })); });
        k.push(zeichen(b.nr, 2.5, 60)); return svg("svg", { viewBox: "0 0 120 120", class: "abzeichen", role: "img", "aria-label": b.name + ", Stufe " + stufe }, k);
    }
    // Klein, für die Sammelkarten: Zeichen und Zahl, oder nur das Zeichen
    function klein(was, name, zahl) {
        var k = [svg("circle", { cx: 60, cy: 60, r: 60, fill: "#000" }), svg("circle", { cx: 60, cy: 60, r: 54, fill: "none", stroke: "#fff", "stroke-width": 3 }), zeichen(was, zahl ? 1.5 : 2.8, zahl ? 34 : 60)];
        if (zahl) { var t = svg("text", { x: 60, y: 97, "text-anchor": "middle", "font-size": 50, "font-weight": 700, "font-family": "inherit", fill: "#fff" }); t.textContent = zahl; k.push(t); }
        return svg("svg", { viewBox: "0 0 120 120", class: "abzeichen klein", role: "img", "aria-label": name + (zahl ? " " + zahl : "") }, k);
    }
    function sticker() {
        var l = [];
        Abzeichen.rechnen({}).forEach(function (b) { b.stufen.forEach(function (x) { l.push(gross(b, x.stufe)); }); });
        Abzeichen.EXTRAS.forEach(function (e) { l.push(klein(e[1], e[2])); });
        SAMMEL.slice(0, 3).forEach(function (s) { for (var i = 1; i <= s[2]; i++) l.push(klein(s[1], s[0], i)); });
        return l;
    }
    // Volle Rückseiten: die Schrift so lange verkleinern, bis alles in den Rahmen passt
    function einpassen() {
        document.querySelectorAll(".hinten ul").forEach(function (ul) {
            var k = ul.parentElement, mm = k.offsetWidth / 105, g = 5; do { ul.style.fontSize = g + "mm"; g -= .1; } while (g > 3 && ul.offsetTop + ul.offsetHeight > k.offsetHeight - 9 * mm);
        });
    }
    function zeigen() {
        var l = karten(), s = []; for (var i = 0; i < l.length; i += BLATT) { var t = l.slice(i, i + BLATT); s.push(blatt(t.map(function (k) { return k[0]; })), blatt(gespiegelt(t.map(function (k) { return k[1]; })))); }
        $("karten").replaceChildren.apply($("karten"), s); for (var st = sticker(), sb = []; st.length;) sb.push(blatt(st.splice(0, STICKER), "sticker")); $("sticker").replaceChildren.apply($("sticker"), sb); einpassen();
        $("stile").replaceChildren.apply($("stile"), Abzeichen.STILE.map(function (x) { var b = el("button", "", x[1]); b.type = "button"; b.setAttribute("aria-pressed", x[0] === stil); b.addEventListener("click", function () { stil = x[0]; zeigen(); $("stile").querySelector("[aria-pressed=true]").focus(); }); return b; }));
    }
    document.querySelectorAll("[data-druck]").forEach(function (b) { b.addEventListener("click", function () { document.documentElement.dataset.druck = b.dataset.druck; print(); }); });
    zeigen(); document.fonts.ready.then(einpassen);
})();
