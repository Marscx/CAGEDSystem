// Erzeugt aus griff.html-Links feste SVG-Dateien (für Vorschaubilder, z. B. in Moodle, wo keine eingebetteten Seiten erlaubt sind).
// Gezeichnet wird mit genau dem Code von instrumente.js und griff.js.
//
//   node werkzeug/vorschau.js links.txt      eine Adresse oder Abfrage (i=…&t=…) pro Zeile
//
// Ergebnis: vorschau/<kennung>.svg; die Kennung ergibt sich aus der Abfrage (gleicher Link = gleiche Datei).
// Ausgabe auf stdout: Abfrage<TAB>Dateiname
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
var wurzel = path.join(__dirname, "..");
var quelleInstrumente = fs.readFileSync(path.join(wurzel, "instrumente.js"), "utf8");
var quelleGriff = fs.readFileSync(path.join(wurzel, "griff.js"), "utf8");

function element() {
    return { hidden: false, innerHTML: "", textContent: "", className: "", style: {}, attrs: {},
             setAttribute: function (k, v) { this.attrs[k] = v; }, removeAttribute: function () { },
             before: function () { }, after: function () { }, addEventListener: function () { },
             querySelector: function () { return element(); }, appendChild: function () { } };
}

function zeichnen(abfrage) {
    var ziel = element(), elemente = { griff: ziel, hilfe: element(), bearbeiten: element() };
    var doc = { getElementById: function (id) { return elemente[id] || null; }, querySelector: function () { return null; },
                createElement: element, body: element(), title: "" };
    var ctx = { document: doc, location: { search: "?" + abfrage, href: "https://caged.marcscheidegger.ch/griff.html?" + abfrage },
                URLSearchParams: URLSearchParams, URL: URL, navigator: {}, console: console };
    ctx.window = ctx;
    vm.createContext(ctx);
    vm.runInContext(quelleInstrumente, ctx);
    vm.runInContext(quelleGriff, ctx);
    var svg = ziel.innerHTML;
    if (!/^<svg/.test(svg)) throw new Error("kein Bild für " + abfrage);
    if (!/xmlns=/.test(svg)) svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    return svg;
}

var zeilen = fs.readFileSync(process.argv[2], "utf8").split(/\r?\n/).map(function (z) { return z.trim(); }).filter(Boolean);
var ordner = path.join(wurzel, "vorschau");
fs.mkdirSync(ordner, { recursive: true });
zeilen.forEach(function (z) {
    var abfrage = z.replace(/^.*?griff\.html\?/, "");
    var name = crypto.createHash("sha1").update(abfrage).digest("hex").slice(0, 12) + ".svg";
    fs.writeFileSync(path.join(ordner, name), zeichnen(abfrage) + "\n");
    console.log(abfrage + "\t" + name);
});
