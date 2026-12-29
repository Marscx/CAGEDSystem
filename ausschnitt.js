// =============================================================================
// PDF oder Bild öffnen und Zeilen daraus aufs Blatt legen (baukasten.html)
// =============================================================================
// AUSSCHNITT.oeffnen({ teile: [[Wert, Name], …], teil: Wert, namen: [vorhandene Namen], dazu: function (id, name, teil, stelle) })
// Die Datei bleibt auf dem Gerät: PDF.js (bibliothek/pdf.min.js, von der eigenen Seite) zeichnet sie hier im Browser.
// Rahmen ziehen: neu = irgendwo auf der Seite, ändern = am Rand, verschieben = in der Mitte. Zwei Finger rollen die Seite.

var AUSSCHNITT = (function () {
    "use strict";
    var $ = function (id) { return document.getElementById(id); };
    var RAND = 22, SCHAERFE = 300 / 72, PDFJS = "bibliothek/pdf.min.js?v=6.5.438", ARBEITER = "bibliothek/pdf.worker.min.js?v=6.5.438";
    var pdf = null, bild = null, nr = 1, seiten = 0, seite = null, mass = null, auftrag = null, r = null, zug = null, lauf = 0, w;   // mass: Breite und Höhe der Seite in Punkt; r: Rahmen als Anteile 0…1

    function sagen(text) { $("as-meldung").textContent = text || ""; }
    function alteSchliessen() { if (auftrag) auftrag.cancel(); auftrag = null; if (pdf) pdf.loadingTask.destroy(); pdf = null; seite = null; }
    function laden(datei) {
        if (!datei) return;
        sagen("Wird geöffnet …"); rahmenWeg();
        var pdfDatei = datei.type === "application/pdf" || /\.pdf$/i.test(datei.name);
        (pdfDatei ? Promise.all([import(new URL(PDFJS, location.href).href), datei.arrayBuffer()]).then(function (x) {
            x[0].GlobalWorkerOptions.workerSrc = new URL(ARBEITER, location.href).href;
            return x[0].getDocument({ data: x[1], isEvalSupported: false }).promise;
        }).then(function (d) { alteSchliessen(); pdf = d; bild = null; seiten = d.numPages; }) :
        new Promise(function (ja, nein) {
            var i = new Image(), u = URL.createObjectURL(datei);
            i.onload = function () { ja(i); }; i.onerror = function () { URL.revokeObjectURL(u); nein(new Error("Bild")); }; i.src = u;
        }).then(function (i) { alteSchliessen(); pdf = null; bild = i; seiten = 1; })).then(function () {
            nr = 1; $("as-datei-name").textContent = datei.name; sagen(""); return zeigen();
        }).catch(function (e) {
            console.error(e); sagen(e && e.name === "PasswordException" ? "Dieses PDF ist mit einem Passwort geschützt." : "Diese Datei lässt sich nicht öffnen. Möglich sind PDF, PNG und JPG.");
        });
    }
    function zeigen() {   // Seite nr auf die Zeichenfläche
        var c = $("as-seite"), jetzt = ++lauf; rahmenWeg();
        $("as-blaettern").hidden = seiten < 2; $("as-nr").textContent = "Seite " + nr + " von " + seiten; $("as-vor").disabled = nr <= 1; $("as-nach").disabled = nr >= seiten;
        $("as-flaeche").hidden = !pdf && !bild; $("as-anfang").hidden = !!(pdf || bild);
        if (bild) {
            var f = Math.min(1, 2400 / Math.max(bild.naturalWidth, bild.naturalHeight)); c.width = Math.round(bild.naturalWidth * f); c.height = Math.round(bild.naturalHeight * f);
            c.getContext("2d").drawImage(bild, 0, 0, c.width, c.height); mass = { b: 558, h: 558 * c.height / c.width }; return Promise.resolve();   // Foto: Breite wie ein A4-Blatt
        }
        if (!pdf) return Promise.resolve();
        if (auftrag) auftrag.cancel();
        return pdf.getPage(nr).then(function (s) {
            if (jetzt !== lauf) return;
            seite = s; var v = s.getViewport({ scale: 1 }); mass = { b: v.width, h: v.height };
            v = s.getViewport({ scale: Math.min(1800 / v.width, 2600 / v.height) }); c.width = Math.floor(v.width); c.height = Math.floor(v.height);
            auftrag = s.render({ canvas: c, viewport: v, background: "#fff" });
            return auftrag.promise;
        }).catch(function (e) { if (!e || e.name !== "RenderingCancelledException") throw e; });
    }

    // ---------- Rahmen ----------
    function rahmenWeg() { r = null; malen(); }
    function malen() {
        var e = $("as-rahmen"); e.hidden = !r; $("as-dazu").disabled = !r;
        if (r) { e.style.left = r.x * 100 + "%"; e.style.top = r.y * 100 + "%"; e.style.width = r.b * 100 + "%"; e.style.height = r.h * 100 + "%"; }
    }
    function punkt(e) { var k = $("as-flaeche").getBoundingClientRect(); return { x: Math.max(0, Math.min(1, (e.clientX - k.left) / k.width)), y: Math.max(0, Math.min(1, (e.clientY - k.top) / k.height)), kb: k.width, kh: k.height }; }
    var finger = {};
    function unten(e) {
        finger[e.pointerId] = 1; if (Object.keys(finger).length > 1) { if (zug) { r = zug.alt; zug = null; malen(); } return; }   // zweiter Finger: rollen statt ziehen
        if (e.button) return;
        var p = punkt(e), rx = RAND / p.kb, ry = RAND / p.kh; zug = { p: p, alt: r && Object.assign({}, r), art: "neu" };
        if (r && p.x > r.x - rx && p.x < r.x + r.b + rx && p.y > r.y - ry && p.y < r.y + r.h + ry) {
            var ix = Math.min(rx, r.b / 4), iy = Math.min(ry, r.h / 4);
            zug.l = p.x < r.x + ix; zug.re = !zug.l && p.x > r.x + r.b - ix; zug.o = p.y < r.y + iy; zug.u = !zug.o && p.y > r.y + r.h - iy;
            zug.art = zug.l || zug.re || zug.o || zug.u ? "rand" : "schieben";
        }
        try { $("as-flaeche").setPointerCapture(e.pointerId); } catch (f) { }
        e.preventDefault();
    }
    function bewegt(e) {
        if (!zug) return;
        var p = punkt(e), a = zug.alt, dx = p.x - zug.p.x, dy = p.y - zug.p.y, x1, y1, x2, y2;
        if (zug.art === "schieben") { r = { x: Math.max(0, Math.min(1 - a.b, a.x + dx)), y: Math.max(0, Math.min(1 - a.h, a.y + dy)), b: a.b, h: a.h }; malen(); return; }
        if (zug.art === "rand") { x1 = a.x + (zug.l ? dx : 0); x2 = a.x + a.b + (zug.re ? dx : 0); y1 = a.y + (zug.o ? dy : 0); y2 = a.y + a.h + (zug.u ? dy : 0); }
        else { x1 = zug.p.x; y1 = zug.p.y; x2 = p.x; y2 = p.y; }
        var k = function (z) { return Math.max(0, Math.min(1, z)); }; x1 = k(x1); x2 = k(x2); y1 = k(y1); y2 = k(y2);
        r = { x: Math.min(x1, x2), y: Math.min(y1, y2), b: Math.abs(x2 - x1), h: Math.abs(y2 - y1) }; malen();
    }
    function oben(e) {
        delete finger[e.pointerId]; if (!zug) return;
        var k = $("as-flaeche").getBoundingClientRect(); if (!r || r.b * k.width < 12 || r.h * k.height < 12) r = e.type === "pointercancel" ? zug.alt : null;   // nur getippt: Rahmen weg
        zug = null; malen(); if (r) sagen("");
    }

    // ---------- Ausschneiden: neu in Druckqualität zeichnen, weissen Rand abschneiden ----------
    function schneiden() {
        var c = document.createElement("canvas"), s = $("as-seite"), g;
        if (bild) {
            var fx = bild.naturalWidth, fy = bild.naturalHeight, f = Math.min(1, 2400 / (r.b * fx));
            c.width = Math.max(1, Math.round(r.b * fx * f)); c.height = Math.max(1, Math.round(r.h * fy * f)); g = c.getContext("2d");
            g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bild, r.x * fx, r.y * fy, r.b * fx, r.h * fy, 0, 0, c.width, c.height);
            return Promise.resolve(c);
        }
        var m = Math.min(SCHAERFE, 2600 / (r.b * mass.b), 3400 / (r.h * mass.h));
        c.width = Math.max(1, Math.round(r.b * mass.b * m)); c.height = Math.max(1, Math.round(r.h * mass.h * m));
        return seite.render({ canvas: c, viewport: seite.getViewport({ scale: m, offsetX: -r.x * mass.b * m, offsetY: -r.y * mass.h * m }), background: "#fff" }).promise.then(function () { return c; });
    }
    function ohneRand(c) {
        var d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, b = c.width, h = c.height, x1 = b, x2 = -1, y1 = h, y2 = -1;
        for (var y = 0; y < h; y++) for (var x = 0; x < b; x++) { var i = (y * b + x) * 4; if (d[i] < 235 || d[i + 1] < 235 || d[i + 2] < 235) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; } }
        if (x2 < 0) return null;   // nur Weiss
        var p = Math.round(b / (r.b * mass.b) * 2); x1 = Math.max(0, x1 - p); y1 = Math.max(0, y1 - p); x2 = Math.min(b - 1, x2 + p); y2 = Math.min(h - 1, y2 + p);
        var n = document.createElement("canvas"); n.width = x2 - x1 + 1; n.height = y2 - y1 + 1; n.getContext("2d").drawImage(c, -x1, -y1); return n;
    }
    function dazu() {
        if (!r) return;
        var knopf = $("as-dazu"), name = $("as-name").value.replace(/,/g, " ").trim(), teil = $("as-teil").value; knopf.disabled = true; sagen("Wird ausgeschnitten …");
        schneiden().then(function (c) {
            var n = ohneRand(c); if (!n) { sagen("In diesem Rahmen ist nichts zu sehen."); knopf.disabled = false; return; }
            var x = { id: BILDER.neueId(), daten: bild ? n.toDataURL("image/jpeg", 0.88) : n.toDataURL("image/png"), b: Math.round(n.width / c.width * r.b * mass.b * 96 / 72), zeit: Date.now() };
            return BILDER.speichern(x).then(function () {
                w.dazu(x.id, name, teil, seiten > 1 ? "Seite " + nr : ""); if (name) w.namen.push(name);
                rahmenWeg(); $("as-name").value = ""; vorschlag();
                sagen((name ? "«" + name + "»" : "Der Ausschnitt") + " liegt auf dem Blatt. Du kannst gleich den nächsten Rahmen ziehen.");
            });
        }).catch(function (e) { console.error(e); knopf.disabled = !r; sagen("Das hat nicht geklappt. Vielleicht erlaubt der Browser hier kein Speichern (privates Fenster) oder der Speicher ist voll."); });
    }
    function vorschlag() { var n = 1; while (w.namen.indexOf("Riff " + n) >= 0) n++; $("as-riff").textContent = "Riff " + n; }

    function bereit() {
        var f = $("as-flaeche"); if (f.dataset.bereit) return; f.dataset.bereit = 1;
        $("as-datei").addEventListener("change", function () { laden(this.files[0]); this.value = ""; });
        ["as-waehlen", "as-waehlen2"].forEach(function (k) { $(k).addEventListener("click", function () { $("as-datei").click(); }); });
        $("as-vor").addEventListener("click", function () { if (nr > 1) { nr--; zeigen(); } }); $("as-nach").addEventListener("click", function () { if (nr < seiten) { nr++; zeigen(); } });
        $("as-riff").addEventListener("click", function () { $("as-name").value = this.textContent; });
        $("as-dazu").addEventListener("click", dazu); $("as-zu").addEventListener("click", function () { $("ausschneiden").close(); });
        f.addEventListener("pointerdown", unten); f.addEventListener("pointermove", bewegt); f.addEventListener("pointerup", oben); f.addEventListener("pointercancel", oben);
        var d = $("ausschneiden");
        d.addEventListener("dragover", function (e) { e.preventDefault(); }); d.addEventListener("drop", function (e) { e.preventDefault(); laden(e.dataTransfer.files[0]); });
        d.addEventListener("close", function () { finger = {}; zug = null; });
    }
    function oeffnen(o) {
        w = o; bereit(); sagen(""); vorschlag();
        $("as-teil").replaceChildren.apply($("as-teil"), o.teile.map(function (x) { return new Option(x[1], x[0], false, String(x[0]) === String(o.teil)); }));
        $("as-teilfeld").hidden = o.teile.length < 2; $("ausschneiden").showModal(); malen();
    }
    return { oeffnen: oeffnen, laden: laden };
})();
