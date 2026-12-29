// Auf Geräten von Marc stehen in der Kopfleiste zuerst «Bibliothek» und «SuS» (Merker im localStorage, gesetzt in blattdatei.js).
// Beide Seiten sind ohnehin nur mit Login offen, das hier ist bloss eine Abkürzung.
function marcNav() {
    "use strict";
    var ul = document.querySelector(".ms-nav"), an = false, ort = location.hostname === "localhost" ? "http://localhost:8802/" : "https://bibliothek.marcscheidegger.ch/";
    try { an = localStorage.getItem("baukasten-bibliothek") === "1"; } catch (e) { }
    if (!ul) return;
    [].forEach.call(ul.querySelectorAll(".nur-marc"), function (x) { x.remove(); });
    if (an) ul.prepend.apply(ul, [["Bibliothek", ""], ["SuS", "sus.html"]].map(function (x) { var li = document.createElement("li"), a = document.createElement("a"); li.className = "nur-marc"; a.href = ort + x[1]; a.textContent = x[0]; li.append(a); return li; }));
}
marcNav();
