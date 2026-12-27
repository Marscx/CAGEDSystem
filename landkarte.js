// =============================================================================
// Lernlandkarte (landkarte.html): Karte aus Stufen und Bereichen, darunter die Lernziele
// =============================================================================
// Die Ziele stehen in lernziele.js. Gespeichert wird nichts, die Auswahl steht in der Adresse:
//   landkarte.html?stufe=2&bereich=3   ein Feld (oder nur eine Spalte, nur eine Zeile)
//   landkarte.html?suche=blues&blatt=1   Suche, nur Ziele mit Arbeitsblatt
//   landkarte.html?ziel=barre-e-a   zeigt das Feld dieses Ziels und hebt es hervor (für Links aus Moodle, Gespräch, Übeplan)
//   landkarte.html?alles=1   alle Ziele

(function () {
    "use strict";
    var $ = function (id) { return document.getElementById(id); }, L = LERNZIELE;
    var q = new URLSearchParams(location.search), gemeint = L.ziel(q.get("ziel") || "");
    function zahl(k, max) { var n = +q.get(k); return n >= 1 && n <= max && n % 1 === 0 ? n : 0; }
    var w = { stufe: zahl("stufe", L.STUFEN.length), bereich: zahl("bereich", L.BEREICHE.length), suche: q.get("suche") || "", mitBlatt: q.get("blatt") === "1" };
    if (gemeint) w = { stufe: gemeint.stufe, bereich: gemeint.bereich, suche: "", mitBlatt: false };
    else if (!w.stufe && !w.bereich && !w.suche && !w.mitBlatt && !q.has("alles")) w.bereich = 1;   // zum Einstieg eine Zeile statt aller Ziele

    function el(art, klasse, text) { var e = document.createElement(art); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; }
    function waehlen(stufe, bereich) {   // nochmals antippen hebt die Auswahl auf
        var gleich = w.stufe === stufe && w.bereich === bereich;
        w.stufe = gleich ? 0 : stufe; w.bereich = gleich ? 0 : bereich; gemeint = null; zeigen();
    }

    // ---------- Karte: einmal aufbauen, danach nur die Markierung ändern (so bleibt der Tastaturfokus) ----------
    var felder = [];
    function feld(stufe, bereich, name) {
        var b = el("button", "knopf"); b.type = "button"; b.setAttribute("aria-label", name);
        b.addEventListener("click", function () { waehlen(stufe, bereich); });
        felder.push({ b: b, stufe: stufe, bereich: bereich }); return b;
    }
    function karteBauen() {
        var kopf = el("thead"), z = el("tr"), koerper = el("tbody"); z.appendChild(el("td"));
        L.STUFEN.forEach(function (s) {
            var th = el("th"), b = feld(s.nr, 0, "Stufe " + s.nr + ", " + s.name), t = el("span"); th.scope = "col";
            t.append(el("span", "wort", "Stufe "), String(s.nr)); b.append(t, el("small", "", s.name)); th.appendChild(b); z.appendChild(th);
        });
        kopf.appendChild(z);
        L.BEREICHE.forEach(function (x) {
            var tr = el("tr"), th = el("th"), b = feld(0, x.nr, x.name); th.scope = "row"; b.textContent = x.name; th.appendChild(b); tr.appendChild(th);
            L.STUFEN.forEach(function (s) {
                var td = el("td"), n = L.finden({ stufe: s.nr, bereich: x.nr }).length;
                if (n) { b = feld(s.nr, x.nr, x.name + ", Stufe " + s.nr + ": " + n + (n === 1 ? " Ziel" : " Ziele")); b.textContent = n; td.appendChild(b); } else td.appendChild(el("span", "leer"));
                tr.appendChild(td);
            });
            koerper.appendChild(tr);
        });
        $("karte").append(kopf, koerper);
    }

    // ---------- Ziele ----------
    function eintrag(z, mitStufe) {
        var li = el("li"), t = el("div"), a = L.link(z); li.id = z.id;
        t.append(el("h3", "", z.name), el("p", "", (mitStufe ? "Stufe " + z.stufe + " · " : "") + "Ich kann " + z.text + ".")); li.appendChild(t);
        if (gemeint === z) li.className = "gemeint";
        if (a) { var k = el("div", "aktionen"), l = el("a", "", /^https:/.test(a) ? "Übe-Timer" : "Arbeitsblatt"); l.href = a; l.setAttribute("aria-label", l.textContent + ": " + z.name); k.appendChild(l); li.appendChild(k); }
        return li;
    }
    function zeigen() {
        felder.forEach(function (f) {
            f.b.setAttribute("aria-pressed", (w.stufe || w.bereich) && f.stufe === w.stufe && f.bereich === w.bereich ? "true" : "false");
            f.b.classList.toggle("drin", !!(f.stufe && f.bereich && (w.stufe || w.bereich) && (!w.stufe || f.stufe === w.stufe) && (!w.bereich || f.bereich === w.bereich)));
        });
        $("mitblatt").setAttribute("aria-pressed", w.mitBlatt ? "true" : "false");
        var l = L.finden(w), nachStufe = !!w.bereich, gruppen = nachStufe ? L.STUFEN : L.BEREICHE;   // eine Zeile der Karte: nach Stufen geordnet, sonst nach Bereichen
        var worin = [w.bereich && L.BEREICHE[w.bereich - 1].name, w.stufe && "Stufe " + w.stufe + ": " + L.STUFEN[w.stufe - 1].ziel].filter(Boolean).join(", ");
        $("treffer").textContent = (l.length ? l.length + (l.length === 1 ? " Lernziel" : " Lernziele") : "Nichts gefunden") + (worin ? " – " + worin : "") + (l.length ? "" : ". Mit «Alle zeigen» siehst du wieder alles.");
        $("liste").replaceChildren.apply($("liste"), gruppen.reduce(function (aus, g) {
            var teil = l.filter(function (z) { return (nachStufe ? z.stufe : z.bereich) === g.nr; }); if (!teil.length) return aus;
            var h = el("h2", "gruppe", nachStufe ? "Stufe " + g.nr + " " : g.name), ul = el("ul", "ziele"); if (nachStufe) h.appendChild(el("small", "", g.name));
            ul.append.apply(ul, teil.map(function (z) { return eintrag(z, !nachStufe && !w.stufe); })); return aus.concat(h, ul);
        }, []));
        var p = new URLSearchParams();
        if (gemeint) p.set("ziel", gemeint.id);
        else { if (w.stufe) p.set("stufe", w.stufe); if (w.bereich) p.set("bereich", w.bereich); if (w.suche.trim()) p.set("suche", w.suche.trim()); if (w.mitBlatt) p.set("blatt", 1); if (!p.toString()) p.set("alles", 1); }
        history.replaceState(null, "", "?" + p);
    }

    $("suche").addEventListener("input", function () {   // gesucht wird immer in der ganzen Karte
        w.suche = this.value; gemeint = null; if (w.suche.trim()) w.stufe = w.bereich = 0; zeigen();
    });
    $("mitblatt").addEventListener("click", function () { w.mitBlatt = !w.mitBlatt; gemeint = null; zeigen(); });
    $("alle").addEventListener("click", function () { w = { stufe: 0, bereich: 0, suche: "", mitBlatt: false }; gemeint = null; $("suche").value = ""; zeigen(); });
    $("drucken").addEventListener("click", function () { window.print(); });
    karteBauen(); $("suche").value = w.suche; zeigen();
    if (gemeint) $(gemeint.id).scrollIntoView({ block: "center" });
})();
