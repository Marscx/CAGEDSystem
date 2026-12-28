// Sammelbuch (sammelbuch.html): zeigt den Stand aus dem Link und druckt ihn als Poster.
// Der Stand steht nach dem «#» in der Adresse (Aufbau in abzeichen.js) und geht an keinen Server. Den Link macht das Dashboard der Bibliothek.
(function () {
    "use strict";
    var $ = function (id) { return document.getElementById(id); }, buch = null, detail = $("detail");
    function el(art, klasse, text) { var e = document.createElement(art); if (klasse) e.className = klasse; if (text != null) e.textContent = text; return e; }
    function datum(t) { return +t.slice(8) + "." + +t.slice(5, 7) + "." + t.slice(0, 4); }

    function zeigen() {
        var l = Abzeichen.rechnen(buch.st), n = Abzeichen.gesamt(buch), samm = Abzeichen.sammlungen(buch);
        $("titel").textContent = $("name").value.trim() ? "Sammelbuch von " + $("name").value.trim() : "Mein Sammelbuch";
        $("stand").textContent = buch.leer ? "So sieht es aus, bevor das erste Abzeichen drin ist. Deinen eigenen Link bekommst du im Unterricht." : (n === 1 ? "1 Abzeichen" : n + " Abzeichen") + " · Stand vom " + datum(buch.tag);
        $("bereiche").replaceChildren.apply($("bereiche"), l.map(function (b) {
            var k = el("button", "bereich" + (b.hoechste ? "" : " offen")), r = el("span", "reihe"); k.type = "button";
            b.stufen.forEach(function (x) { r.append(Abzeichen.klein(b, x, buch.stil)); });
            k.append(Abzeichen.gross(b, buch.stil), el("strong", "", b.name), el("span", "wort", Abzeichen.wort(b)), r); k.setAttribute("aria-label", b.name + ": " + b.geschafft + " von " + b.stufen.length + " Stufen geschafft. " + Abzeichen.wort(b)); k.addEventListener("click", function () { zeigeDetail(b); }); return k;
        }));
        $("buch").dataset.reihen = 3 + Math.ceil(samm.length / 3);   // das Poster macht die Abzeichen kleiner, wenn es mehr Reihen sind
        $("zaehler").replaceChildren.apply($("zaehler"), samm.map(function (x) {
            var k = el("div", "bereich zahl" + (x.zahl ? "" : " offen")), r = el("span", "reihe"); Abzeichen.reihe(x.zahl).forEach(function (i) { r.append(Abzeichen.kleinZahl(x, i, buch.stil)); });
            k.append(Abzeichen.grossZahl(x, buch.stil), el("strong", "", x.name), el("span", "wort", x.zahl ? x.zahl + " gesammelt" : "Noch keines"), r); return k;
        }));
        $("extras").replaceChildren.apply($("extras"), Abzeichen.EXTRAS.map(function (e) { var d = el("div", "extra"), da = buch.extras.indexOf(e[0]) >= 0; d.append(Abzeichen.zeichnen({ was: e[1], stil: buch.stil, stufe: da ? 1 : 0 }), el("span", "", e[2])); if (!da) d.append(el("span", "nur-vorlesen", "noch offen")); return d; }));
        $("stile").replaceChildren.apply($("stile"), Abzeichen.STILE.map(function (s) {
            var b = el("button", "knopf", s[1]); b.type = "button"; b.setAttribute("aria-pressed", s[0] === buch.stil);
            b.addEventListener("click", function () { buch.stil = s[0]; if (!buch.leer) history.replaceState(null, "", "#" + Abzeichen.packen(buch)); zeigen(); $("stile").querySelector("[aria-pressed=true]").focus(); }); return b;
        }));
    }
    // Ein Bereich im Einzelnen: welche Lernziele sitzen, welche fehlen noch
    function zeigeDetail(b) {
        var h = el("h2", "", b.name), zu = el("button", "knopf", "Schliessen"); h.id = "detail-titel"; zu.type = "button"; zu.addEventListener("click", function () { detail.close(); });
        detail.replaceChildren.apply(detail, [h].concat(b.stufen.map(function (x) {
            var s = el("section", "stufe"), t = el("div"), ul = el("ul"); t.append(el("h3", "", "Stufe " + x.stufe + (x.fertig ? ", geschafft" : ", " + x.sitzt + " von " + x.ziele.length)), ul);
            x.ziele.forEach(function (z) { var st = buch.st[z.id] ? buch.st[z.id].stand : "", li = el("li", st), a = el("a", "", z.name); a.href = "landkarte.html?ziel=" + z.id; li.append(a, el("span", "", st === "sitzt" ? "sitzt" : st === "dran" ? "dran" : "")); ul.append(li); });
            s.append(Abzeichen.klein(b, x, buch.stil), t); return s;
        }), [zu])); detail.showModal(); detail.scrollTop = 0;
    }
    detail.addEventListener("click", function (e) { if (e.target === detail) detail.close(); });
    function laden() { buch = Abzeichen.auspacken(location.hash) || { stil: "s", st: {}, extras: [], eigene: [], tag: "", leer: true }; if (detail.open) detail.close(); zeigen(); }
    addEventListener("hashchange", laden); $("name").addEventListener("input", function () { zeigen(); });

    // Poster: das Papier als Druckregel setzen, A3 ist dasselbe um √2 grösser
    var papier = el("style"); document.head.append(papier);
    function setzePapier(p) { papier.textContent = "@page { size: " + p + " portrait; margin: 0; }"; document.documentElement.classList.toggle("a3", p === "A3"); }
    document.querySelectorAll("[data-papier]").forEach(function (b) { b.addEventListener("click", function () { setzePapier(b.dataset.papier); print(); }); });
    setzePapier("A4"); laden();
})();
