// Erzeugt blaetter/pdf/<name>.pdf für jedes Blatt aus blaetter/liste.txt (oder nur die genannten).
// Druckt blatt.html mit Google Chrome ohne Fenster, genau wie «Drucken / als PDF sichern» im Browser.
//   node werkzeug/blattpdf.js                 alle Blätter
//   node werkzeug/blattpdf.js schlagmuster    nur dieses
// Chrome läuft asynchron, damit der kleine Webserver weiter antworten kann.
// Startet dafür kurz einen eigenen kleinen Webserver auf einem freien Port (nur localhost).
const http = require("http"), fs = require("fs"), path = require("path"), { execFile } = require("child_process");

const wurzel = path.join(__dirname, "..");
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const typen = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".txt": "text/plain; charset=utf-8",
                ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".pdf": "application/pdf" };

let namen = process.argv.slice(2);
if (!namen.length) namen = fs.readFileSync(path.join(wurzel, "blaetter/liste.txt"), "utf8").split("\n")
    .filter(z => z.trim() && !z.startsWith("#")).map(z => z.split("|")[0].trim());

const server = http.createServer((req, res) => {
    const datei = path.join(wurzel, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!datei.startsWith(wurzel) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": typen[path.extname(datei)] || "application/octet-stream" });
    fs.createReadStream(datei).pipe(res);
}).listen(0, "127.0.0.1", async () => {
    const port = server.address().port;
    fs.mkdirSync(path.join(wurzel, "blaetter/pdf"), { recursive: true });
    for (const name of namen) {
        const ziel = path.join(wurzel, "blaetter/pdf", name + ".pdf");
        await new Promise((ok, fehler) => execFile(chrome, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--run-all-compositor-stages-before-draw",
            "--virtual-time-budget=8000", "--print-to-pdf=" + ziel, `http://127.0.0.1:${port}/blatt.html?b=${name}`], { timeout: 60000 }, e => e ? fehler(e) : ok()));
        console.log("✓", path.relative(wurzel, ziel), Math.round(fs.statSync(ziel).size / 1024) + " KB");
    }
    server.close();
});
