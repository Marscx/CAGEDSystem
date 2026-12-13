// Erzeugt aus noten.html-Links feste SVG-Dateien (Vorschaubilder für Moodle), wie vorschau.js für griff.html.
// Gezeichnet wird mit genau dem Code der Seite: bibliothek/abcjs-basic-min.js und noten.js.
//
//   cd werkzeug && npm install          einmalig (jsdom als Browser-Ersatz)
//   node werkzeug/notenvorschau.js links.txt [zielordner]
//
// Ergebnis: <zielordner, Standard vorschau>/<kennung>.svg; Kennung = sha1 der Abfrage (gleicher Link = gleiche Datei).
// Ausgabe auf stdout: Abfrage<TAB>Dateiname
"use strict";
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var JSDOM = require("jsdom").JSDOM;
var wurzel = path.join(__dirname, "..");
var dom = new JSDOM('<!doctype html><div id="noten"></div>', { runScripts: "outside-only" });
var w = dom.window;
// jsdom misst keinen Text; abcjs braucht das nur für Beschriftungen (Titel, Text über den Noten)
w.SVGElement.prototype.getBBox = function () { var t = this.textContent || ""; return { x: 0, y: 0, width: t.length * 6, height: 12 }; };
w.eval(fs.readFileSync(path.join(wurzel, "bibliothek", "abcjs-basic-min.js"), "utf8"));
var NOTEN = require(path.join(wurzel, "noten.js"));

function zeichnen(abfrage) {
    var q = new URLSearchParams(abfrage), info = NOTEN.abc(q), ziel = w.document.getElementById("noten");
    ziel.innerHTML = "";
    w.ABCJS.renderAbc(ziel, info.text, NOTEN.optionen(q, info));
    var svg = ziel.querySelector("svg");
    if (!svg) throw new Error("kein Bild für " + abfrage);
    NOTEN.nachbearbeiten(svg, info, q.get("titel"));
    var text = svg.outerHTML;
    if (!/xmlns=/.test(text)) text = text.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    return text.replace(/fill="currentColor"/, 'fill="#000"').replace(/stroke="currentColor"/, 'stroke="#000"');
}

var zeilen = fs.readFileSync(process.argv[2], "utf8").split(/\r?\n/).map(function (z) { return z.trim(); }).filter(Boolean);
var ordner = process.argv[3] ? path.resolve(process.argv[3]) : path.join(wurzel, "vorschau");
fs.mkdirSync(ordner, { recursive: true });
zeilen.forEach(function (z) {
    var abfrage = z.replace(/^.*?noten\.html\?/, "");
    var name = crypto.createHash("sha1").update("noten?" + abfrage).digest("hex").slice(0, 12) + ".svg";
    fs.writeFileSync(path.join(ordner, name), zeichnen(abfrage) + "\n");
    console.log(abfrage + "\t" + name);
});
