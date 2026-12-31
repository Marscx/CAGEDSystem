// =============================================================================
// Lernlandkarte (landkarte.html): Karte aus Stufen und Bereichen, darunter die Lernziele
// =============================================================================
// Die Ziele stehen in lernziele.js. Der Lernstand (neu, dran, sitzt) steht in der Übemappe (mappe.js, Teil «lernziele»):
// Sie ist eine Datei. Bis zum Schliessen merkt sich auch dieser Browser die offene Mappe, nie der Server.
// Die Auswahl steht in der Adresse, der Lernstand nie:
//   landkarte.html?stufe=2&bereich=3   ein Feld (oder nur eine Spalte, nur eine Zeile)
//   landkarte.html?suche=blues&blatt=1   Suche, nur Ziele mit Arbeitsblatt
//   landkarte.html?ziel=barre-e-a   zeigt das Feld dieses Ziels und hebt es hervor (für Links aus Moodle, Gespräch, Übeplan)
//   landkarte.html?alles=1   alle Ziele
//   landkarte.html#ausblick   klappt «Nach Stufe 4» auf (auch ?stufe=5 und 6 aus alten Links)
// Ausgeblendete Ziele (Stufe 5 und 6 in lernziele.js) erscheinen nur einzeln, wenn ein Link oder die Mappe auf sie zeigt.
//   …&stand=dran|sitzt|neu   nur Ziele mit diesem Stand (wirkt nur mit offener Mappe)

(function () {
    "use strict";
    var $ = function (id) { return document.getElementById(id); }, L = LERNZIELE;
    var q = new URLSearchParams(location.search), gemeint = L.ziel(q.get("ziel") || ""), anker = location.hash;   // zeigen() schreibt die Adresse neu, darum hier merken
    function verborgen(z) { return z.stufe > L.STUFEN.length; }
    function feldVon(z) { var v = verborgen(z); return { stufe: v ? 0 : z.stufe, bereich: v ? 0 : z.bereich, suche: "", mitBlatt: false, stand: "" }; }
    function zahl(k, max) { var n = +q.get(k); return n >= 1 && n <= max && n % 1 === 0 ? n : 0; }
    var w = { stufe: zahl("stufe", L.STUFEN.length), bereich: zahl("bereich", L.BEREICHE.length), suche: q.get("suche") || "", mitBlatt: q.get("blatt") === "1", stand: L.STAENDE.some(function (s) { return s[0] === q.get("stand"); }) ? q.get("stand") : "" };
    if (gemeint) w = feldVon(gemeint);
    else if (!w.stufe && !w.bereich && !w.suche && !w.mitBlatt && !w.stand && !q.has("alles")) w.bereich = 1;   // zum Einstieg eine Zeile statt aller Ziele

    function el(art, klasse, text) { var e = document.createElement(art); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; }
    function waehlen(stufe, bereich) {   // nochmals antippen hebt die Auswahl auf
        var gleich = w.stufe === stufe && w.bereich === bereich;
        w.stufe = gleich ? 0 : stufe; w.bereich = gleich ? 0 : bereich; gemeint = null; zeigen();
    }

    // ---------- Übemappe ----------
    var KEY = "uebemappe.v1", UNGESICHERT = "landkarte-ungesichert";   // KEY: hier legt mappe.js die offene Mappe ab
    function speicher(k, wert) { try { if (wert === undefined) return localStorage.getItem(k); if (wert === null) localStorage.removeItem(k); else localStorage.setItem(k, wert); } catch (e) { return null; } }
    var mappe = speicher(KEY) ? Mappe.laden() : null, st = {};   // st: Kennung → { stand, seit }
    var ungesichert = !!(mappe && speicher(UNGESICHERT));
    function teil() { return Mappe.teil(mappe, "lernziele", L.leererTeil); }
    function merken() { Mappe.merken(mappe); ungesichert = true; speicher(UNGESICHERT, "1"); }
    function standVon(z) { return st[z.id] ? st[z.id].stand : "neu"; }
    function datum(d) { var x = new Date(d); return isNaN(x) ? "" : x.toLocaleDateString("de-CH", { day: "numeric", month: "long", year: "numeric" }); }
    function melden(x) { $("m-meldung").textContent = x; }
    function verlierenOk(was) { return !mappe || !ungesichert || window.confirm(was + " In der offenen Mappe sind Änderungen, die du noch nicht gesichert hast. Sie gehen verloren."); }
    function oeffnen(m, text) { mappe = m; ungesichert = false; speicher(UNGESICHERT, null); if (m) Mappe.merken(m); else speicher(KEY, null); if (!m) w.stand = ""; melden(text); mappeZeigen(); zeigen(); }
    function zielLink(z) {
        var li = el("li"), a = el("a", "", z.name); a.href = "?ziel=" + z.id;
        a.addEventListener("click", function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); hin(z); });
        li.append(a, el("small", "", standVon(z) === "sitzt" ? datum(st[z.id].seit) : "seit " + datum(st[z.id].seit))); return li;
    }
    function hin(z) { gemeint = z; w = feldVon(z); $("suche").value = ""; zeigen(); $(z.id).scrollIntoView({ block: "center" }); }
    function nameZeigen() { $("m-titel").textContent = mappe.name ? "Lernstand von " + mappe.name : "Lernstand"; }
    function sicherungZeigen() { $("m-stand").textContent = ungesichert ? "Noch nicht gesichert: Teile oder speichere die Mappe, bevor du aufhörst." : "Neue Angaben kommen erst in die Datei, wenn du sie teilst oder speicherst."; }
    function mappeZeigen() {
        st = mappe ? L.staende(mappe.tools.lernziele) : {};
        $("ohne-mappe").hidden = !!mappe; $("mit-mappe").hidden = $("nachstand").hidden = !mappe; if (!mappe) return;
        nameZeigen(); sicherungZeigen(); if (document.activeElement !== $("m-name")) $("m-name").value = mappe.name;
        var n = L.zaehlen(st, L.LISTE); $("dran-wuerfeln").hidden = !n.dran;
        $("zahlen").replaceChildren.apply($("zahlen"), [["sitzt", "sitzt schon"], ["dran", "ist dran"], ["neu", "noch zu entdecken"]].map(function (x) {
            var d = el("div", "zahl " + x[0]); d.append(el("b", "", String(n[x[0]])), el("span", "", x[1])); return d;
        }));
        [["l-dran", "dran", 8, "Noch nichts. Wähle unten bei einem Ziel «dran»."], ["l-sitzt", "sitzt", 5, "Noch nichts. Was schon geht, markierst du unten mit «sitzt»."]].forEach(function (x) {
            var l = L.mitStand(st, x[1]), li = l.slice(0, x[2]).map(zielLink);
            if (!l.length) li = [el("li", "hinweis", x[3])]; else if (l.length > x[2]) li.push(el("li", "hinweis", "und " + (l.length - x[2]) + " weitere"));
            $(x[0]).replaceChildren.apply($(x[0]), li);
        });
    }
    function standWahl(z) {   // drei Knöpfe je Ziel; die Liste bleibt beim Antippen stehen, damit nichts wegspringt
        var box = el("div", "stand"); box.setAttribute("role", "group"); box.setAttribute("aria-label", "Stand: " + z.name);
        L.STAENDE.forEach(function (s) {
            var b = el("button", s[0], s[1]); b.type = "button"; b.setAttribute("aria-pressed", standVon(z) === s[0] ? "true" : "false");
            b.addEventListener("click", function () {
                if (standVon(z) === s[0]) return;
                L.setzen(teil(), z.id, s[0]); merken(); melden(""); mappeZeigen(); karteFuellen();
                [].forEach.call(box.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
            });
            box.appendChild(b);
        });
        return box;
    }
    L.STAENDE.slice(1).concat(L.STAENDE.slice(0, 1)).forEach(function (s) {
        var b = el("button", "", "Nur " + s[0]); b.type = "button"; b.dataset.stand = s[0];
        b.addEventListener("click", function () { w.stand = w.stand === s[0] ? "" : s[0]; if (w.stand && gemeint) w.stufe = w.bereich = 0; gemeint = null; zeigen(); });
        $("nachstand").appendChild(b);
    });
    [].forEach.call(document.querySelectorAll(".m-oeffnen"), function (b) { b.addEventListener("click", function () { $("m-datei").click(); }); });
    $("m-datei").addEventListener("change", function () {
        var d = this.files[0]; this.value = ""; if (!d) return;
        Mappe.oeffnen(d).then(function (m) { if (verlierenOk("Andere Mappe öffnen?")) oeffnen(m, "Mappe" + (m.name ? " von " + m.name : "") + " geöffnet."); }).catch(function (e) { melden(e.message); });
    });
    $("m-neu").addEventListener("click", function () { oeffnen(Mappe.neu(), "Neue Mappe begonnen."); $("m-name").focus(); });
    $("m-zu").addEventListener("click", function () { if (verlierenOk("Mappe schliessen?")) oeffnen(null, "Mappe geschlossen. Auf diesem Gerät ist hier nichts mehr davon gespeichert."); });
    $("m-name").addEventListener("input", function () { mappe.name = this.value.trim(); merken(); nameZeigen(); sicherungZeigen(); });
    $("m-teilen").textContent = Mappe.kannTeilen() ? "Mappe teilen" : "Mappe speichern";
    $("m-teilen").addEventListener("click", function () {
        var m = mappe, stand = JSON.stringify(m.tools) + m.name;
        Mappe.teilen(m).then(function (r) {
            if (r === "abgebrochen") return;
            if (mappe === m && JSON.stringify(m.tools) + m.name === stand) { ungesichert = false; speicher(UNGESICHERT, null); sicherungZeigen(); }
            melden(r === "geteilt" ? "Mappe geteilt." : "Mappe gespeichert als " + Mappe.dateiname(m) + ".");
        });
    });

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
                var td = el("td"), l = L.finden({ stufe: s.nr, bereich: x.nr });
                if (l.length) { b = feld(s.nr, x.nr, ""); felder[felder.length - 1].ziele = l; td.appendChild(b); } else td.appendChild(el("span", "leer"));
                tr.appendChild(td);
            });
            koerper.appendChild(tr);
        });
        $("karte").append(kopf, koerper);
    }

    function karteFuellen() {   // Anzahl Ziele; mit Mappe: wie viele sitzen, darunter ein Balken (grün = sitzt, gelb = dran)
        felder.forEach(function (f) {
            if (!f.ziele) return;
            var g = f.ziele.length, n = L.zaehlen(st, f.ziele), name = L.BEREICHE[f.bereich - 1].name + ", Stufe " + f.stufe + ": " + g + (g === 1 ? " Ziel" : " Ziele");
            f.b.replaceChildren(el("span", "", mappe ? n.sitzt + "/" + g : String(g)));
            if (mappe) { var balken = el("i", "balken"); ["sitzt", "dran"].forEach(function (s) { var t = el("i", s); t.style.width = n[s] / g * 100 + "%"; balken.appendChild(t); }); f.b.appendChild(balken); name += ", " + n.sitzt + " sitzt, " + n.dran + " dran"; }
            f.b.setAttribute("aria-label", name);
        });
    }

    // ---------- Ziele ----------
    function eintrag(z, mitStufe) {
        var li = el("li"), t = el("div"), a = L.link(z); li.id = z.id;
        t.append(el("h3", "", z.name), el("p", "", (verborgen(z) ? "Nach Stufe 4 · " : mitStufe ? "Stufe " + z.stufe + " · " : "") + "Ich kann " + z.text + ".")); li.appendChild(t);
        if (gemeint === z) li.className = "gemeint";
        var k = el("div", "aktionen"); if (mappe) k.appendChild(standWahl(z)); if (a || mappe) li.appendChild(k);
        if (a) { var l = el("a", "", /^https:/.test(a) ? "Übe-Timer" : "Arbeitsblatt"); l.href = a; l.setAttribute("aria-label", l.textContent + ": " + z.name); k.appendChild(l); }
        return li;
    }
    var gezeigt = [];   // die Ziele in der Liste, für «Damit würfeln»
    function zeigen() {
        felder.forEach(function (f) {
            f.b.setAttribute("aria-pressed", (w.stufe || w.bereich) && f.stufe === w.stufe && f.bereich === w.bereich ? "true" : "false");
            f.b.classList.toggle("drin", !!(f.stufe && f.bereich && (w.stufe || w.bereich) && (!w.stufe || f.stufe === w.stufe) && (!w.bereich || f.bereich === w.bereich)));
        });
        $("mitblatt").setAttribute("aria-pressed", w.mitBlatt ? "true" : "false");
        [].forEach.call($("nachstand").children, function (b) { b.setAttribute("aria-pressed", w.stand === b.dataset.stand ? "true" : "false"); });
        karteFuellen();
        var l = gemeint && verborgen(gemeint) ? [gemeint] : L.finden(w).filter(function (z) { return !mappe || !w.stand || standVon(z) === w.stand; }), nachStufe = !!w.bereich, gruppen = nachStufe ? L.STUFEN : L.BEREICHE;   // eine Zeile der Karte: nach Stufen geordnet, sonst nach Bereichen
        var worin = [w.bereich && L.BEREICHE[w.bereich - 1].name, w.stufe && "Stufe " + w.stufe + ": " + L.STUFEN[w.stufe - 1].ziel].filter(Boolean).join(", ");
        gezeigt = l; $("wuerfeln").disabled = !l.length;
        $("treffer").textContent = (l.length ? l.length + (l.length === 1 ? " Lernziel" : " Lernziele") : "Nichts gefunden") + (worin ? " – " + worin : "") + (l.length ? "" : ". Mit «Alle zeigen» siehst du wieder alles.");
        $("liste").replaceChildren.apply($("liste"), gruppen.reduce(function (aus, g) {
            var teil = l.filter(function (z) { return (nachStufe ? z.stufe : z.bereich) === g.nr; }); if (!teil.length) return aus;
            var h = el("h2", "gruppe", nachStufe ? "Stufe " + g.nr + " " : g.name), ul = el("ul", "ziele"); if (nachStufe) h.appendChild(el("small", "", g.name));
            ul.append.apply(ul, teil.map(function (z) { return eintrag(z, !nachStufe && !w.stufe); })); return aus.concat(h, ul);
        }, []));
        var p = new URLSearchParams();
        if (gemeint) p.set("ziel", gemeint.id);
        else { if (w.stufe) p.set("stufe", w.stufe); if (w.bereich) p.set("bereich", w.bereich); if (w.suche.trim()) p.set("suche", w.suche.trim()); if (w.mitBlatt) p.set("blatt", 1); if (w.stand) p.set("stand", w.stand); if (!p.toString()) p.set("alles", 1); }
        history.replaceState(null, "", "?" + p);
    }

    $("suche").addEventListener("input", function () {   // gesucht wird immer in der ganzen Karte
        w.suche = this.value; gemeint = null; if (w.suche.trim()) w.stufe = w.bereich = 0; zeigen();
    });
    $("mitblatt").addEventListener("click", function () { w.mitBlatt = !w.mitBlatt; gemeint = null; zeigen(); });
    $("alle").addEventListener("click", function () { w = { stufe: 0, bereich: 0, suche: "", mitBlatt: false, stand: "" }; gemeint = null; $("suche").value = ""; zeigen(); });
    function wuerfeln(l) { location.href = "wuerfel.html#ziele=" + l.map(function (z) { return z.id; }).join(","); }
    $("wuerfeln").addEventListener("click", function () { wuerfeln(gezeigt); });
    $("dran-wuerfeln").addEventListener("click", function () { wuerfeln(L.mitStand(st, "dran")); });
    $("drucken").addEventListener("click", function () { window.print(); });
    window.addEventListener("storage", function (e) { if (e.key !== KEY) return; mappe = e.newValue ? Mappe.laden() : null; ungesichert = !!(mappe && speicher(UNGESICHERT)); if (!mappe) w.stand = ""; mappeZeigen(); zeigen(); });   // in einem zweiten Tab geändert
    karteBauen(); $("suche").value = w.suche; mappeZeigen(); zeigen();
    if (gemeint) $(gemeint.id).scrollIntoView({ block: "center" });
    function ausblick() { $("ausblick").open = true; $("ausblick").scrollIntoView(); }
    if (anker === "#ausblick" || +q.get("stufe") > L.STUFEN.length) ausblick();
    window.addEventListener("hashchange", function () { if (location.hash === "#ausblick") ausblick(); });
})();
