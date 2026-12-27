// =============================================================================
// Lernwürfel (wuerfel.html): ein Würfel, den man mit Lernzielen der Lernlandkarte füllt
// =============================================================================
// Füllen kann man ihn aus der Landkarte (Stufe × Bereich), aus einer Übemappe (was dran ist, letzte Lektion, Auftrag)
// oder mit eigenen Wörtern, zum Beispiel einem Stück. Die Ziele stehen in lernziele.js.
// Hat ein Ziel ein Arbeitsblatt, würfelt er auch daraus: zwei Akkorde zum Wechseln oder eine der Tonarten.
// Der Inhalt steht in der Adresse hinter dem # und bleibt in diesem Browser. Der Server erfährt nichts davon:
//   wuerfel.html#ziele=offene-dur,power&eigen=Mein Riff|Strophe
// Eine Übemappe wird nur gelesen, nie verändert.

(function () {
    "use strict";
    var $ = function (id) { return document.getElementById(id); }, L = LERNZIELE, SPEICHER = "lernwuerfel";
    var inhalt = [], feld = null, anzahl = 1, zuletzt = [];   // inhalt: [{ z: Ziel }] oder [{ text }]; feld: angetippte Ziele der Karte
    function el(art, klasse, text) { var e = document.createElement(art); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; }
    function knopf(text, tun, klasse, an) { var b = el("button", klasse || "", text); b.type = "button"; if (an !== undefined) b.setAttribute("aria-pressed", an ? "true" : "false"); b.addEventListener("click", tun); return b; }
    function zufall(l) { return l[Math.floor(Math.random() * l.length)]; }
    function drin(z) { return inhalt.some(function (x) { return x.z === z; }); }
    function name(x) { return x.z ? x.z.name : x.text; }

    // ---------- Inhalt ↔ Adresse ----------
    function lesen(text) {
        var q = new URLSearchParams(text), l = [];
        (q.get("ziele") || "").split(",").forEach(function (id) { var z = L.ziel(id); if (z && !l.some(function (x) { return x.z === z; })) l.push({ z: z }); });
        (q.get("eigen") || "").split("|").forEach(function (t) { t = t.trim().slice(0, 80); if (t && !l.some(function (x) { return x.text === t; })) l.push({ text: t }); });
        return l;
    }
    function schreiben() {
        var p = new URLSearchParams(), z = inhalt.filter(function (x) { return x.z; }).map(function (x) { return x.z.id; }), t = inhalt.filter(function (x) { return x.text; }).map(function (x) { return x.text; });
        if (z.length) p.set("ziele", z.join(",")); if (t.length) p.set("eigen", t.join("|"));
        return p.toString();
    }
    function geaendert() {
        var a = schreiben(); history.replaceState(null, "", a ? "#" + a : location.pathname);
        try { localStorage.setItem(SPEICHER, a); } catch (e) { /* ohne Speicher weiter */ }
        zeigen();
    }
    function dazu(l) { l.forEach(function (x) { if (x.z ? !drin(x.z) : !inhalt.some(function (y) { return y.text === x.text; })) inhalt.push(x); }); geaendert(); }
    function weg(l) { inhalt = inhalt.filter(function (x) { return l.indexOf(x.z) < 0; }); geaendert(); }

    // ---------- Würfeln ----------
    // Aus dem Arbeitsblatt eines Ziels eine kleine Aufgabe machen → { aufgabe, modul: Adresse des Moduls, bild: dasselbe grösser }
    function aufgabe(z) {
        if (!z.blatt || /^(https:|blatt\.html)/.test(z.blatt)) return { aufgabe: "", modul: "" };
        var teile = z.blatt.split(" | "), m = BAU.lesen("thema=" + zufall(teile)), t = "";
        if (m.t.basis === "eigeneakkorde" || m.t.basis === "power") {
            var l = m.w.liste.split(/[\s|]+/).filter(function (x) { return x && x !== "%"; });
            if (l.length > 1) { var a = zufall(l), b = zufall(l.filter(function (x) { return x !== a; })); m.w.liste = a + " " + b; t = [a, b].map(function (x) { return x.split("=")[0]; }).join(" → "); }
        } else if (teile.length > 1 && m.w.ton) {
            var f = m.t.felder.filter(function (x) { return x.id === "ton" && x.werte; })[0], w = f && f.werte.filter(function (x) { return x[0] === m.w.ton; })[0];
            if (w) t = "in " + w[1];
        }
        var modul = BAU.schreiben(m); m.gr = / → /.test(t) ? "sg" : "g"; return { aufgabe: t, modul: modul, bild: BAU.schreiben(m) };   // auf der Karte grössere Bilder als auf dem Blatt
    }
    function wuerfeln() {
        if (!inhalt.length) return;
        var topf = inhalt.filter(function (x) { return zuletzt.indexOf(name(x)) < 0; }), wurf = []; if (topf.length < anzahl) topf = inhalt.slice();   // nicht zweimal nacheinander das Gleiche, wenn es genug gibt
        while (wurf.length < anzahl && topf.length) wurf.push(topf.splice(Math.floor(Math.random() * topf.length), 1)[0]);
        zuletzt = wurf.map(name);
        var ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        $("wurf").replaceChildren.apply($("wurf"), wurf.map(karte));
        if (ruhig || !$("wurf").animate) return;
        $("wuerfel").animate([{ transform: "rotate(0)" }, { transform: "rotate(200deg) scale(1.15)" }, { transform: "rotate(360deg)" }], { duration: 450, easing: "ease-out" });
        [].forEach.call($("wurf").children, function (k, i) { k.animate([{ opacity: 0, transform: "translateY(-14px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: 150 + i * 90, fill: "backwards" }); });
    }
    function karte(x) {
        var k = el("section", "wurf-karte"), a = x.z ? aufgabe(x.z) : { aufgabe: "", modul: "" }, r = el("div", "knoepfe-wahl"), bild = el("div", "wurf-bild"); bild.hidden = true;
        if (x.z) k.append(el("p", "wurf-bereich", L.BEREICHE[x.z.bereich - 1].name + " · Stufe " + x.z.stufe));
        k.append(el("h2", "", name(x)));
        if (a.aufgabe) k.append(el("p", "wurf-aufgabe", a.aufgabe));
        if (x.z) k.append(el("p", "wurf-text", "Ich kann " + x.z.text + "."));
        if (a.modul) {
            var zeig = knopf("Zeigen", function () { bild.hidden = !bild.hidden; zeig.textContent = bild.hidden ? "Zeigen" : "Verbergen"; if (!bild.firstChild) blattZeigen(bild, a.bild); }, "haupt"), b = el("a", "", "Arbeitsblatt");
            b.href = "baukasten.html#bau=1&titel=" + encodeURIComponent(x.z.name) + "&m=" + encodeURIComponent(a.modul); b.target = "_blank"; b.rel = "noopener"; r.append(zeig, b);
        } else if (x.z && x.z.blatt) { var c = el("a", "", /^https:/.test(x.z.blatt) ? "Übe-Timer" : "Arbeitsblatt"); c.href = x.z.blatt; c.target = "_blank"; c.rel = "noopener"; r.append(c); }
        r.append(knopf("Kann ich, raus damit", function () { inhalt = inhalt.filter(function (y) { return y !== x && name(y) !== name(x); }); this.disabled = true; this.textContent = "Ist draussen"; geaendert(); }));
        k.append(r, bild); return k;
    }
    // Das Modul als Bild: blatt.html eingebettet und auf die Breite der Karte verkleinert
    function blattZeigen(box, modul) {
        var r = document.createElement("iframe"), mal = 0; r.title = "Bild zur Aufgabe"; box.append(r);
        r.addEventListener("load", function () {
            var d = r.contentDocument;
            (function warten() {
                if (!d.body.classList.contains("fertig") && mal++ < 300) { setTimeout(warten, 40); return; }
                var teile = [].map.call(d.querySelectorAll("[data-modul]"), function (e) { return e.getBoundingClientRect().bottom; }), h = Math.max.apply(null, teile.concat(120)) + 8;
                var passen = function () { var f = Math.min(1, box.clientWidth / 794); if (!f) return; r.style.height = h + "px"; r.style.transform = "scale(" + f + ")"; box.style.height = Math.ceil(h * f) + "px"; };
                passen(); window.addEventListener("resize", passen);
            })();
        });
        r.src = "blatt.html?vorschau=1#bau=1&m=" + encodeURIComponent(modul);
    }

    // ---------- Füllen aus der Übemappe ----------
    var mappe = null;
    function ausMappe() {   // [Beschriftung, Einträge]
        var st = L.staende(mappe.tools.lernziele), u = mappe.tools.unterricht, lek = (Array.isArray(u && u.lektionen) ? u.lektionen : []).filter(function (l) { return l && !l.ausgefallen; }).sort(function (a, b) { return String(a.datum).localeCompare(String(b.datum)); });
        var ziele = function (ids) { return (ids || []).map(L.ziel).filter(Boolean).map(function (z) { return { z: z }; }); }, text = function (t) { return { text: String(t).replace(/\|/g, " ").trim().slice(0, 80) }; };
        var letzte = lek[lek.length - 1], mitAuftrag = lek.filter(function (l) { return (l.auftrag || []).some(function (a) { return (a.thema || "").trim(); }); }).pop();
        return [
            ["Was dran ist", L.mitStand(st, "dran").map(function (z) { return { z: z }; })],
            ["Letzte Lektion", letzte ? ziele(letzte.ziele).concat((letzte.stuecke || []).map(text)) : []],
            ["Auftrag", mitAuftrag ? mitAuftrag.auftrag.filter(function (a) { return (a.thema || "").trim(); }).map(function (a) { var z = a.ziel && L.ziel(a.ziel); return z ? { z: z } : text(a.thema); }) : []],
            ["Was schon sitzt", L.mitStand(st, "sitzt").map(function (z) { return { z: z }; })]
        ].filter(function (x) { return x[1].length; });
    }
    function mappeZeigen(meldung) {
        var l = mappe ? ausMappe() : [];
        $("aus-mappe").replaceChildren.apply($("aus-mappe"), l.map(function (x) { return knopf("+ " + x[0] + " (" + x[1].length + ")", function () { dazu(x[1]); }); })
            .concat(knopf(mappe ? "Andere Mappe öffnen" : "Mappe öffnen", function () { $("datei").click(); })));
        $("mappe-meldung").textContent = meldung || (mappe ? l.length ? "Aus der Mappe" + (mappe.name ? " von " + mappe.name : "") + "." : "In dieser Mappe stehen noch keine Lernziele." : "Dann füllst du den Würfel mit dem, was gerade dran ist. Die Mappe wird nur gelesen.");
    }
    $("datei").addEventListener("change", function () { var d = this.files[0]; this.value = ""; if (d) Mappe.oeffnen(d).then(function (m) { mappe = m; mappeZeigen(); }, function (e) { mappeZeigen(e.message); }); });

    // ---------- Füllen aus der Landkarte: ein Feld antippen nimmt alle seine Ziele, nochmals antippen nimmt sie heraus ----------
    var felder = [];
    function feldKnopf(ziele, titel) {
        var b = knopf("", function () { feld = { ziele: ziele, titel: titel }; if (ziele.every(drin)) weg(ziele); else dazu(ziele.map(function (z) { return { z: z }; })); }, "knopf");
        felder.push({ b: b, ziele: ziele, titel: titel }); return b;
    }
    function karteBauen() {
        var kopf = el("thead"), tr = el("tr"), koerper = el("tbody"); tr.append(el("td"));
        L.STUFEN.forEach(function (s) { var th = el("th"), b = feldKnopf(L.finden({ stufe: s.nr }), "Stufe " + s.nr + ", " + s.name), t = el("span"); th.scope = "col"; t.append(el("span", "wort", "Stufe "), String(s.nr)); b.append(t); th.append(b); tr.append(th); });
        kopf.append(tr);
        L.BEREICHE.forEach(function (x) {
            var z = el("tr"), th = el("th"), b = feldKnopf(L.finden({ bereich: x.nr }), x.name); th.scope = "row"; b.append(x.name); th.append(b); z.append(th);
            L.STUFEN.forEach(function (s) { var td = el("td"), l = L.finden({ stufe: s.nr, bereich: x.nr }); if (l.length) { td.append(feldKnopf(l, x.name + ", Stufe " + s.nr)); felder[felder.length - 1].zahl = true; } else td.append(el("span", "leer")); z.append(td); });
            koerper.append(z);
        });
        $("karte").append(kopf, koerper);
    }

    // ---------- Anzeige ----------
    function zeigen() {
        felder.forEach(function (f) {
            var n = f.ziele.filter(drin).length; if (f.zahl) f.b.textContent = n ? n + "/" + f.ziele.length : String(f.ziele.length);
            f.b.setAttribute("aria-pressed", n === f.ziele.length ? "true" : "false"); f.b.classList.toggle("drin", n > 0 && n < f.ziele.length);
            f.b.setAttribute("aria-label", f.titel + ": " + n + " von " + f.ziele.length + " Zielen im Würfel");
        });
        $("feld").hidden = !feld;
        if (feld) { $("feld-titel").textContent = feld.titel; $("feld-ziele").replaceChildren.apply($("feld-ziele"), feld.ziele.map(function (z) { return knopf(z.name, function () { if (drin(z)) weg([z]); else dazu([{ z: z }]); }, "", drin(z)); })); }
        $("zahl").textContent = inhalt.length === 1 ? "1 Aufgabe im Würfel" : inhalt.length + " Aufgaben im Würfel";
        $("inhalt").replaceChildren.apply($("inhalt"), inhalt.map(function (x) { var b = knopf(name(x) + " ×", function () { inhalt = inhalt.filter(function (y) { return y !== x; }); geaendert(); }); b.setAttribute("aria-label", name(x) + " herausnehmen"); return b; }));
        $("leeren").hidden = !inhalt.length; $("wuerfel").disabled = !inhalt.length; $("leer").hidden = inhalt.length > 0;
        [].forEach.call($("anzahl").children, function (b) { b.setAttribute("aria-pressed", +b.dataset.n === anzahl ? "true" : "false"); });
    }
    [1, 2, 3].forEach(function (n) { var b = knopf(String(n), function () { anzahl = n; zeigen(); }, "", false); b.dataset.n = n; b.setAttribute("aria-label", n === 1 ? "1 Aufgabe" : n + " Aufgaben"); $("anzahl").append(b); });
    $("wuerfel").addEventListener("click", wuerfeln);
    $("leeren").addEventListener("click", function () { inhalt = []; geaendert(); });
    $("eigen").addEventListener("submit", function (e) { e.preventDefault(); var t = $("eigen-text").value.replace(/\|/g, " ").trim(); if (!t) return; $("eigen-text").value = ""; dazu([{ text: t }]); });

    var start = location.hash.slice(1); if (!start) try { start = localStorage.getItem(SPEICHER) || ""; } catch (e) { start = ""; }
    inhalt = lesen(start); $("fuellen").open = !inhalt.length;
    try { if (localStorage.getItem("uebemappe.v1")) mappe = Mappe.laden(); } catch (e) { mappe = null; }   // auf der Landkarte geöffnete Mappe
    window.addEventListener("hashchange", function () { inhalt = lesen(location.hash.slice(1)); geaendert(); });
    karteBauen(); mappeZeigen(); geaendert();
})();
