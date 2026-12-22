// =============================================================================
// Kadenz in openDAW öffnen (opendaw.studio, freie DAW im Browser)
// =============================================================================
// Braucht kadenz.js. OPENDAW.link(q, stil) → Promise mit https://opendaw.studio/open-project?name=…#…
// Hinter dem # steckt das ganze Projekt (deflate-raw, base64url). Dieser Teil bleibt im Browser, er geht an keinen Server.
// Im Projekt: Tonart- und Akkordspur mit einem Takt je Akkord (aufgefüllt auf ganze Viertakter, als Schleife) und zwei
//   Klavierspuren: «Rechte Hand» der Akkord, von Akkord zu Akkord mit möglichst kurzen Wegen (Umkehrungen), «Linke Hand» der Grundton.
//   Eingestellt für die Ansicht «Piano Tutorial Mode» von openDAW: kleine Klaviatur, Tonnamen, je Hand eine Farbe.
//   Die Ansicht selbst lässt sich über den Link nicht wählen, man klickt sie in openDAW oben rechts an.
// Dateiformat aus dem Quelltext von openDAW (ProjectSkeleton, Serializer, forge-boxes; Dezember 2026): «OPEN», Version 2,
// dann «Boxen» mit nummerierten Feldern. Es stehen nur die gesetzten Felder drin, der Rest sind Vorgaben von openDAW.

var OPENDAW = (function () {
    var K = typeof KADENZ !== "undefined" ? KADENZ : require("./kadenz.js");
    var VIERTEL = 960, TAKT = 4 * VIERTEL;
    var DUR = 0xAB5, MOLL = 0x5AD;   // Tonleiter als Bits ab dem Grundton
    var TEMPO = { "Medium Swing": 100, "Ballad": 60, "Pop": 90, "Rock": 110 };
    // Klavierklang aus der Bibliothek von openDAW: «Upright Piano KW» (CC0), openDAW lädt ihn beim ersten Mal (57 MB)
    var KLAVIER = { name: "Upright Piano KW", id: "d9f51577-2096-4671-9067-27ca2e12b329" };

    // ---------- Bytes (big-endian) ----------
    function int(v) { return [v >>> 24 & 255, v >>> 16 & 255, v >>> 8 & 255, v & 255]; }
    function kurz(v) { return [v >>> 8 & 255, v & 255]; }
    function komma(v) { var d = new DataView(new ArrayBuffer(4)); d.setFloat32(0, v); return int(d.getInt32(0)); }
    function bool(v) { return [v ? 1 : 0]; }
    function text(t) { var b = int(t.length); for (var i = 0; i < t.length; i++) b = b.concat(kurz(t.charCodeAt(i))); return b; }
    function zeiger(box, felder) {   // Verweis auf eine Box oder ein Feld darin
        return [1].concat(box.id, [(felder || []).length], [].concat.apply([], (felder || []).map(kurz)));
    }
    function felder(f) {   // { Nummer: Bytes }
        var k = Object.keys(f), b = int(0x464C4453).concat(kurz(k.length));
        k.forEach(function (n) { b = b.concat(kurz(+n), int(f[n].length), f[n]); });
        return b;
    }
    function uuid() {
        var u = crypto.getRandomValues(new Uint8Array(16));
        u[6] = u[6] & 15 | 64; u[8] = u[8] & 63 | 128;
        return [].slice.call(u);
    }

    // ---------- Klaviersatz (MIDI): je Akkord { rechts: […], links: Ton } ----------
    // Rechts die Umkehrung mit dem kürzesten Weg vom letzten Akkord, zwischen g und a² (55–81); links der Grundton (40–51).
    // Beim 7b9 spielt rechts 3 5 7 b9, der Grundton liegt nur links.
    function klaviersatz(q, liste) {
        var h = K.hoehe(K.tonart(q.get("ton"))), vorher = null;
        return liste.map(function (a) {
            var grund = (h + a.grund) % 12, bestes = null;
            var stufen = (a.verm ? a.toene.slice(1) : a.toene).map(function (t) { return ((t + h) % 12 + 12) % 12; });
            for (var u = 0; u < stufen.length; u++) for (var oktave = 48; oktave <= 72; oktave += 12) {
                var l = [];
                for (var i = 0; i < stufen.length; i++) {
                    var m = oktave + stufen[(u + i) % stufen.length];
                    while (l.length && m <= l[l.length - 1]) m += 12;
                    l.push(m);
                }
                if (l[0] < 55 || l[l.length - 1] > 81) continue;
                var weg = vorher ? abstand(l, vorher) + abstand(vorher, l) : u * 100 + Math.abs(l[0] - 60);   // der erste in Grundstellung
                weg += Math.abs((l[0] + l[l.length - 1]) / 2 - 67) / 10;   // bei gleichem Weg in der Mitte bleiben
                if (!bestes || weg < bestes.weg) bestes = { weg: weg, l: l };
            }
            vorher = bestes.l;
            return { rechts: bestes.l, links: 40 + ((grund - 40) % 12 + 12) % 12 };
        });
    }
    function abstand(a, b) {   // Summe der Wege jedes Tons zum nächsten Ton des anderen Akkords
        return a.reduce(function (s, x) { return s + Math.min.apply(null, b.map(function (y) { return Math.abs(x - y); })); }, 0);
    }

    // ---------- Projekt ----------
    function projekt(q, stil) {
        var liste = K.akkorde(q), k = K.tonart(q.get("ton")), boxen = [];
        if (!liste.length) return null;
        var moll = q.get("vorlage") === "736", grund = (K.hoehe(k) + (moll ? 9 : 0)) % 12;
        var takte = Math.ceil(liste.length / 4) * 4;   // wie bei iReal Pro: der letzte Akkord klingt weiter
        function box(name, f) { var b = { name: name, id: uuid(), f: f || {} }; boxen.push(b); return b; }

        var shuffle = box("GrooveShuffleBox"), wurzel = box("RootBox"), bus = box("AudioBusBox"), ausgang = box("AudioUnitBox"),
            zeit = box("TimelineBox"), tempo = box("ValueEventCollectionBox"), nutzer = box("UserInterfaceBox");
        shuffle.f = { 1: text("Global Shuffle"), 2: zeiger(wurzel, [12]) };
        wurzel.f = { 1: zeiger(zeit, [1]), 3: text(new Date().toISOString()), 4: zeiger(shuffle),
            40: felder({ 1: int(3), 2: komma(8), 4: bool(true) }) };   // Tutorial-Ansicht: 49 Tasten, zwei Takte sichtbar, Tonnamen
        bus.f = { 1: zeiger(wurzel, [21]), 2: zeiger(ausgang, [22]), 5: text("SpeakerHeadphone"), 6: text("Output"), 7: text("hsl(189, 100%, 65%)") };
        ausgang.f = { 1: text("output"), 2: zeiger(wurzel, [20]), 11: int(0), 25: zeiger(wurzel, [30]) };
        nutzer.f = { 1: zeiger(wurzel, [2]) };
        zeit.f = {
            11: felder({ 1: bool(true), 2: int(0), 3: int(takte * TAKT) }),
            22: felder({ 1: zeiger(tempo, [2]) }),
            24: felder({ 10: int(grund), 11: int(moll ? MOLL : DUR) }),
            31: komma(TEMPO[stil] || 90)
        };
        liste.forEach(function (a, i) {
            var akk = a.verm ? a.toene.slice(0, 4) : a.toene;   // 7b9 kennt die Akkordspur nicht: normaler Septakkord, b9 spielt die rechte Hand
            var dauer = i === liste.length - 1 ? takte - i : 1;
            box("ChordEventBox", {
                1: zeiger(zeit, [25, 1]), 2: int(i * TAKT), 3: int(dauer * TAKT),
                4: int(moll ? (a.stufe + 1) % 7 + 1 : a.stufe), 5: int(a.vz),
                6: int(akk.reduce(function (bits, t) { return bits | 1 << (t - a.grund + 12) % 12; }, 0)), 7: int(akk.length)
            });
        });

        var klang = box("SoundfontFileBox", { 1: text(KLAVIER.name) });
        klang.id = KLAVIER.id.replace(/-/g, "").match(/../g).map(function (x) { return parseInt(x, 16); });
        function hand(nr, name, farbe, toene) {   // toene(i) = Töne des i-ten Akkords
            var aufnahme = box("CaptureMidiBox");
            var einheit = box("AudioUnitBox", { 1: text("instrument"), 2: zeiger(wurzel, [20]), 11: int(nr), 25: zeiger(bus, [3]), 26: zeiger(aufnahme) });
            box("SoundfontDeviceBox", { 1: zeiger(einheit, [22]), 2: text(name), 3: text("Piano"), 10: zeiger(klang) });
            var spur = box("TrackBox", { 1: zeiger(einheit, [20]), 2: zeiger(einheit), 10: int(0), 11: int(1) }), noten = box("NoteEventCollectionBox");
            for (var i = 0; i < takte; i++) toene(Math.min(i, liste.length - 1)).forEach(function (m) {
                box("NoteEventBox", { 1: zeiger(noten, [1]), 10: int(i * TAKT), 11: int(TAKT - VIERTEL / 8), 20: int(m) });   // kurz absetzen
            });
            box("NoteRegionBox", { 1: zeiger(spur, [3]), 2: zeiger(noten, [2]), 10: int(0), 11: int(takte * TAKT), 13: int(takte * TAKT), 16: text(name), 17: int(farbe) });
        }
        var satz = klaviersatz(q, liste);
        hand(1, "Rechte Hand", 200, function (i) { return satz[i].rechts; });
        hand(2, "Linke Hand", 30, function (i) { return [satz[i].links]; });

        var inhalt = int(boxen.length);
        boxen.forEach(function (b, n) {
            var teil = int(n).concat(text(b.name), b.id, felder(b.f));
            inhalt = inhalt.concat(int(teil.length), teil);
        });
        return new Uint8Array(int(0x4F50454E).concat(int(2), int(inhalt.length), inhalt));
    }

    // ---------- Link ----------
    function packen(bytes) {   // deflate-raw; ohne CompressionStream (Safari vor 16.4) als unkomprimierte Blöcke
        if (typeof CompressionStream !== "undefined") {
            try {
                return new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()
                    .then(function (b) { return new Uint8Array(b); });
            } catch (e) { }
        }
        var aus = [];
        for (var i = 0; i < bytes.length; i += 65535) {
            var teil = bytes.subarray(i, i + 65535), n = teil.length;
            aus.push(i + 65535 >= bytes.length ? 1 : 0, n & 255, n >> 8, ~n & 255, ~n >> 8 & 255);
            for (var j = 0; j < n; j++) aus.push(teil[j]);
        }
        return Promise.resolve(new Uint8Array(aus));
    }
    function link(q, stil) {
        var p = projekt(q, stil);
        if (!p) return Promise.resolve("");
        return packen(p).then(function (b) {
            var t = ""; for (var i = 0; i < b.length; i++) t += String.fromCharCode(b[i]);
            var name = K.titel(q).replace(/⁷/g, "7");
            return "https://opendaw.studio/open-project?name=" + encodeURIComponent(name) + "#" +
                btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        });
    }

    return { link: link, projekt: projekt, klaviersatz: klaviersatz };
})();
if (typeof module !== "undefined") module.exports = OPENDAW;
