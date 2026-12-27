// =============================================================================
// Bedienung von stufen.html: Stufe, Thema und Darstellung wählen, Blatt zeigen, Karten zum Üben
// =============================================================================
// Was es an Themen gibt, steht in stufen.js. Diese Datei baut daraus die Knöpfe.
// w = alle gewählten Werte; aus ihnen entsteht die Adresse für das Blatt (STUFEN.adresse).
// Gespeichert wird nichts: Der Stand steht nur in der Adresse, das Üben vergisst die Seite beim Schliessen.

(function () {
    var $ = function (id) { return document.getElementById(id); };
    var w = STUFEN.werte(new URLSearchParams(location.search));
    var kartenStapel = null;   // beim Üben: Karten, die noch kommen (vorderste = aktuelle)
    var gesamt = 0;

    function knopf(text, gedrueckt, tun) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = text;
        if (gedrueckt !== null) b.setAttribute("aria-pressed", gedrueckt ? "true" : "false");
        b.addEventListener("click", tun);
        return b;
    }

    // ---------- Stufen, Themen und Auswahl ----------
    function aufbauen() {
        var t = STUFEN.thema(w.thema);
        $("stufen").replaceChildren.apply($("stufen"), STUFEN.LISTE.map(function (s) {
            var b = knopf("Stufe " + s.nr + (s.fertig ? " – " + s.name : ""), s.nr === t.stufe, function () { if (!s.fertig) { location.href = "landkarte.html?stufe=" + s.nr; return; } w = STUFEN.werte(new URLSearchParams({ stufe: s.nr })); neuZeigen(); });
            if (!s.fertig) b.title = s.name + ": Lernziele auf der Lernlandkarte";   // noch ohne eigene Themen hier
            return b;
        }));
        $("ziel").textContent = STUFEN.LISTE[t.stufe - 1].ziel;
        $("themen").replaceChildren.apply($("themen"), STUFEN.THEMEN.filter(function (x) { return x.stufe === t.stufe; }).map(function (x) {
            return knopf(x.name, x.id === t.id, function () {
                var art = w.noten !== undefined ? w.noten : merk;   // Darstellung beim Wechsel behalten
                merk = art;
                w = STUFEN.werte(new URLSearchParams({ thema: x.id }));
                if (x.darstellung && gewaehlt) w.noten = art;
                neuZeigen();
            });
        }));
        $("name").textContent = t.name;
        $("kann").textContent = "Ich kann: " + t.kann;
        $("darstellung").hidden = !t.darstellung;
        if (t.darstellung) {
            var teile = STUFEN.teileVon(w.noten);
            [].forEach.call($("darstellung").querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", teile[b.dataset.teil] ? "true" : "false"); });
        }
        $("felder").replaceChildren.apply($("felder"), t.felder.map(function (f) {
            var box = document.createElement("fieldset"), titel = document.createElement("legend"), reihe = document.createElement("div");
            titel.textContent = f.name; reihe.className = "knoepfe-wahl";
            f.werte.forEach(function (x) {
                var an = f.viele ? w[f.id].indexOf(x[0]) >= 0 : w[f.id] === x[0];
                reihe.appendChild(knopf(x[1], an, function () {
                    if (!f.viele) w[f.id] = x[0];
                    else {
                        // Reihenfolge wie in der Liste; mindestens eines bleibt gewählt
                        var neu = f.werte.map(function (y) { return y[0]; }).filter(function (y) { return y === x[0] ? !an : w[f.id].indexOf(y) >= 0; });
                        if (neu.length) w[f.id] = neu;
                    }
                    var platz = [].indexOf.call(reihe.children, this), feld = [].indexOf.call($("felder").children, box);
                    neuZeigen();
                    $("felder").children[feld].querySelectorAll("button")[platz].focus();   // Tastatur: am selben Ort bleiben
                }));
            });
            box.append(titel, reihe);
            return box;
        }));
        var h = t.hinweis || ""; if (typeof h === "function") h = h(w); else if (typeof h === "object") h = h[w.ton] || "";
        $("hinweis").textContent = h; $("hinweis").hidden = !h;
        $("neu").hidden = !t.neu;
        $("xml").hidden = !t.rechner; $("ireal").hidden = !t.rechner && !t.ireal;
        $("mehr").hidden = !t.mehr;
    }
    var merk = "", gewaehlt = false;   // gewaehlt: Darstellung schon einmal selbst eingestellt
    $("darstellung").addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        var teile = STUFEN.teileVon(w.noten);
        teile[b.dataset.teil] = !teile[b.dataset.teil];
        var art = STUFEN.artVon(teile.griff, teile.noten, teile.tab);
        if (art === undefined) return;   // etwas muss sichtbar bleiben
        w.noten = art; gewaehlt = true;
        neuZeigen();
    });

    // ---------- Blatt ----------
    function rechner() { var t = STUFEN.thema(w.thema); return t.rechner === "KADENZ" ? KADENZ : FORMEN; }
    function neuZeigen() {
        kartenStapel = null; kartenAnsicht();
        aufbauen();
        var a = STUFEN.adresse(w), t = STUFEN.thema(w.thema);
        history.replaceState(null, "", "?" + a);
        laden(a + "&vorschau=1");
        $("oeffnen").href = "blatt.html?" + a;
        $("malen").href = "blatt.html?" + a + "&malen=1"; $("malen").hidden = !t.griff && (!t.darstellung || !STUFEN.teileVon(w.noten).griff);
        if (t.ireal) $("ireal").href = t.ireal(w);
        else if (t.rechner) $("ireal").href = rechner().ireal(new URLSearchParams(a), "Pop") || "#";
        if (t.mehr) $("mehr").href = t.mehr + "?" + a;
    }
    function laden(a) {
        $("rahmen").style.visibility = "hidden";
        $("rahmen").contentWindow.location.replace("blatt.html?" + a);   // ohne Eintrag im Verlauf
    }
    var masse = { b: 794, h: 1123 };
    function einpassen() {   // Blatt auf die verfügbare Breite verkleinern (Karten: so gross wie möglich, aber ganz sichtbar)
        var box = $("vorschau"), f = box.clientWidth / masse.b;
        $("rahmen").style.width = masse.b + "px"; $("rahmen").style.height = masse.h + "px";
        $("rahmen").style.transform = "scale(" + f + ")";
        box.style.height = Math.ceil(masse.h * f) + "px";
    }
    $("rahmen").addEventListener("load", function () {
        var d = this.contentDocument, mal = 0;
        (function warten() {
            if (!d || !d.body || d !== $("rahmen").contentDocument || !d.getElementById("blatt")) return;
            if (!d.body.classList.contains("fertig") && mal++ < 200) { setTimeout(warten, 50); return; }
            var karte = d.body.classList.contains("karte"), quer = d.body.classList.contains("quer");
            masse = { b: karte ? 794 : quer ? 1123 : 794, h: karte ? 100 : quer ? 794 : 1123 };
            einpassen();
            masse.h = Math.max(masse.h, d.getElementById("blatt").scrollHeight);
            einpassen();
            $("rahmen").style.visibility = "";
        })();
    });
    window.addEventListener("resize", einpassen);

    // ---------- Üben: Karten in zufälliger Reihenfolge ----------
    function mischen(l) {
        for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; }
        return l;
    }
    function karteLaden(teil) { laden(STUFEN.adresse(Object.assign({}, w, teil)) + "&vorschau=1&karte=1"); }
    function kartenAnsicht() {
        var an = !!kartenStapel;
        $("karte").hidden = $("karte-knoepfe").hidden = !an;
        $("vorschau").hidden = false;
        if (!an) return;
        var k = kartenStapel[0];
        if (!k) {   // alle gekonnt
            $("zaehler").textContent = gesamt + " von " + gesamt;
            $("aufgabe").textContent = "Geschafft!"; $("frage").textContent = "Alle Karten gekonnt";
            $("vorschau").hidden = $("aufdecken").hidden = $("nochmals").hidden = true;
            $("weiter").hidden = false; $("weiter").textContent = "Noch einmal von vorn";
            return;
        }
        $("zaehler").textContent = "Gekonnt: " + (gesamt - kartenStapel.length) + " von " + gesamt;
        $("aufgabe").textContent = k.aufgabe; $("frage").textContent = k.frage; $("frage").hidden = !k.frage;
        $("weiter").textContent = "Kann ich, weiter";
        $("vorschau").hidden = !k.vorher;
        if (k.vorher) karteLaden(k.vorher);
        $("aufdecken").hidden = !k.zeige;
        $("nochmals").hidden = $("weiter").hidden = !!k.zeige;
    }
    function ueben() {
        kartenStapel = mischen(STUFEN.thema(w.thema).karten(w)); gesamt = kartenStapel.length;
        kartenAnsicht();
        $("karte").scrollIntoView({ block: "start", behavior: "smooth" });
    }
    $("ueben").addEventListener("click", ueben);
    $("aufdecken").addEventListener("click", function () {
        $("vorschau").hidden = false; karteLaden(kartenStapel[0].zeige);
        $("aufdecken").hidden = true; $("nochmals").hidden = $("weiter").hidden = false;
        $("weiter").focus({ preventScroll: true });
    });
    $("nochmals").addEventListener("click", function () {   // Karte kommt später wieder
        var k = kartenStapel.shift(); kartenStapel.splice(Math.min(3, kartenStapel.length), 0, k); kartenAnsicht();
    });
    $("weiter").addEventListener("click", function () {
        if (!kartenStapel.length) { ueben(); return; }
        kartenStapel.shift(); kartenAnsicht();
    });
    $("schluss").addEventListener("click", neuZeigen);

    // ---------- Aktionen ----------
    $("neu").addEventListener("click", function () { w.z = Math.floor(Math.random() * 9999) + 1; neuZeigen(); });
    $("drucken").addEventListener("click", function () {
        if (kartenStapel) { window.open("blatt.html?" + STUFEN.adresse(w), "_blank"); return; }
        $("rahmen").contentWindow.focus(); $("rahmen").contentWindow.print();
    });
    $("link").addEventListener("click", function () {   // Link auf diese Seite: Thema und Auswahl sind schon eingestellt
        var url = new URL("stufen.html?" + STUFEN.adresse(w), location.href).href, k = this;
        var ok = function () { k.textContent = "Link kopiert ✓"; setTimeout(function () { k.textContent = "Link kopieren"; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, function () { window.prompt("Link", url); });
        else window.prompt("Link", url);
    });
    $("xml").addEventListener("click", function () {   // Datei entsteht auf dem Gerät, nichts wird hochgeladen
        var q = new URLSearchParams(STUFEN.adresse(w)), r = rechner();
        var url = URL.createObjectURL(new Blob([r.musicxml(q)], { type: "application/vnd.recordare.musicxml+xml" })), a = document.createElement("a");
        a.href = url; a.download = r.titel(q).replace(/[^A-Za-z0-9äöüÄÖÜ#]+/g, "-").replace(/^-|-$/g, "") + ".xml";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    });
    neuZeigen();
})();
