// Auf Geräten von Marc (Merker im localStorage, gesetzt durch Links aus der Bibliothek mit ?ort=bibliothek) stehen auf der Lernlandkarte
// zuerst «Bibliothek» und «SuS», und Arbeitsblätter öffnen sich in seinem Baukasten in der Bibliothek statt hier.
// Dort braucht es ohnehin seinen Login, das hier ist bloss eine Abkürzung. Für alle anderen ändert sich nichts.
(function () {
    "use strict";
    var MERKER = "baukasten-bibliothek", ORT = location.hostname === "localhost" ? "http://localhost:8802/" : "https://bibliothek.marcscheidegger.ch/", an = false;
    try {
        if (/[?&]ort=bibliothek(&|$)/.test(location.search)) { localStorage.setItem(MERKER, "1"); history.replaceState(null, "", location.pathname + location.hash); }
        an = localStorage.getItem(MERKER) === "1";
    } catch (e) { }
    if (!an) return;
    var ul = document.querySelector(".ms-nav");
    if (ul) ul.prepend.apply(ul, [["Bibliothek", ""], ["SuS", "sus.html"]].map(function (x) { var li = document.createElement("li"), a = document.createElement("a"); a.href = ORT + x[1]; a.textContent = x[0]; li.append(a); return li; }));
    document.addEventListener("click", function (e) {   // zuletzt an der Reihe: Manche Links bekommen ihre Adresse erst beim Klick
        var a = e.target.closest && e.target.closest("a[href]"), u; if (!a) return; u = new URL(a.href, location.href);
        if (u.host === location.host && (/\/baukasten\.html$/.test(u.pathname) || /\/blatt\.html$/.test(u.pathname) && /(^#|&)bau=1/.test(u.hash))) a.href = ORT + "baukasten/" + u.pathname.split("/").pop() + u.search + u.hash;
    });
})();
