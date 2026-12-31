// =============================================================================
// Notenbild per Link: noten.html?… zeichnet ein kurzes Notenbeispiel als SVG
// =============================================================================
// Gegenstück zu griff.html. Die Noten stehen nur in der Adresse, gezeichnet wird mit abcjs
// (bibliothek/abcjs-basic-min.js, MIT-Lizenz, liegt auf diesem Server – nichts wird von fremden Servern geladen).
//
// Schreibweise:
//   s=violin | bass | gitarre                  Schlüssel (gitarre = Violinschlüssel mit 8 darunter,
//                                              klingt eine Oktave tiefer; Standard: violin)
//   m=4/4                                      Taktart (weglassen = keine)
//   n=a'-1,c''-2,z-4                           Töne: Name-Dauer, durch Komma getrennt
//                                              Name deutsch (Helmholtz): C c c' c'' … oder mit Zahl: c4 = c', a2 = A
//                                              b oder h = h; Vorzeichen mit # oder b dahinter: f#', eb', Bb
//                                              Dauer: 1 ganze, 2 halbe, 4 Viertel, 8 Achtel, 16; Punkt: 4. ; z = Pause
//                                              Taktstrich als eigener Eintrag: |
//                                              Zusammenklang mit +: d'+f'-1 (Intervall, Akkord)
//                                              Triole mit 3: davor: 3:8_8_8 (Achtel) oder 3:4_8 (Shuffle)
//                                              Balken mit _: c'-8_d'-8 ; Wiederholung: |: :| [|: :|]
//   s=ohne                                     fünf Linien ohne Schlüssel (leeres Notensystem: abc=x16 x16)
//   s=rhythmus | linie                         Rhythmus auf einer Linie (mit Schlagzeugschlüssel | ohne Schlüssel):
//                                              n=4,8_8,z4,4. – nur Dauern, z = Pause
//   text=ta,ta,te  zahl=1,2,und                Silben und Zählzeiten unter den Noten (je Note oder Pause ein Eintrag);
//   finger=D,D                                 weitere Zeile darunter; Reihenfolge wie in der Adresse
//   oben=1,2,3                                 Zahlen über den Noten
//   schlag=ab,auf | d,u                        Schlagrichtung über den Noten (Ab- und Aufschlag)
//   farbe=rot | blau | gruen | orange | violett | 3366cc   ganzes Bild farbig
//   kopf=strich                                Schrägstriche statt Notenköpfe (Schlagmuster), auch mit s=violin: n=4,8_8
//   x4, x8 (in n=, nur Rhythmus/Strich)        gedämpfter Schlag: Notenkopf als ×
//   weiter=4/4                                 Taktart nach dem Schlussstrich (Hinweis aufs nächste Muster)
//   ende=| | || | |] | 0                      Strich am Schluss (Standard |]  = Schlussstrich, bei Rhythmus |; 0 = keiner)
//   abc=…                                      statt n= direkt in ABC-Schreibweise (für alles, was n= nicht kann)
//   breite=200                                 Breite des Notensystems (Standard passend zur Anzahl Töne)
//   titel=…                                    Überschrift über dem Bild
//   tonart=G | F | Bb | Am …                   Vorzeichen am Anfang (Töne in n= dann ohne die Vorzeichen der Tonart schreiben)
//   tab=2-1,2-1,1-0,,3-2                       TAB-Zeile unter den Noten: Saite-Bund je Note (Saite 1 = hohe E), leer = keine Zahl
//   saiten=6 | 4                               TAB-Zeile selbst zeichnen, dicht unter den Noten (6 = Gitarre, 4 = Ukulele);
//                                              Akkorde in tab= dann mit +: tab=6-1+5-3+4-3
//   nurtab=1                                   (mit saiten=) nur die TAB-Zeile, ohne Notensystem
//   unter=D,Z,M,R                              (mit saiten=) Text unter der TAB-Zeile, je Note ein Eintrag
//                                              ein f nach dem Bund = Flageolett, steht als <12>
//   form=4;t:A;segno,4;v:1.;ve,4;e:D.S. al Coda   Formzeichen je Takt (Leadsheet): Anzahl Noten; t: Abschnitt; segno | coda; v: Klammer (v:1. = Beginn, v: = weiter, ve = Ende); e: Text am Taktende
//   zeichen=,H,B 1,R,V,PM                     (mit saiten=) Spielzeichen an der TAB-Zeile, je Note ein Eintrag: H, P = Bogen von der Note davor mit Buchstabe,
//                                              S = Bogen und Linie, B ¼ | B ½ | B 1 | B 1½ = Pfeil nach oben mit Angabe (bei zwei Saiten zieht die tiefere),
//                                              R = Pfeil zurück nach unten, V = Wellenlinie (auch «B 1 V»), PM = P.M. mit gestrichelter Linie
//   strecken=1                                 Noten auf die ganze breite= verteilen (bei saiten= immer)
//   markiert=1,17,8-9                          rote Ellipse um diese Noten (gezählt wie bei text=, ab 1; 8-9 = eine Ellipse um zwei Noten)
//   dyn=p,mp,mf,f                              Dynamik unter den Noten (pp p mp mf f ff fff, je Note ein Eintrag)
//   puls=gleit,leit                            Punkte dieser Farben blenden langsam ein und aus (Animation, 3 s)
//   punkte=akk-1,penta-2,^akk-1,akk-1-c        farbige Stufenpunkte wie in griff.html (akk, penta, leit, gleit, grund, weiss):
//                                              Farbe-Zahl(-Beschriftung darunter); ^ = über dem System; leer = keiner;
//                                              Akkord: Punkte neben den Köpfen, von unten nach oben mit + : akk-1+akk-3+akk-5
//
// Gespielt wird beim Gitarrenschlüssel der klingende Ton: n=A-1 (Leersaite A) steht unter dem System.

var NOTEN = (function () {
    var STAMM = { c: 0, d: 1, e: 2, f: 3, g: 4, a: 5, h: 6, b: 6 };
    var ABC_NAME = "CDEFGAB";

    // Tonname → { stufe (0 = C), oktave (wissenschaftlich, c' = 4), vorzeichen }
    function ton(name) {
        var m = /^([A-Ha-h])(#|b|is|es)?('*|,*)(\d)?$/.exec(name.replace(/[’`´]/g, "'"));
        if (!m) return null;
        var buchstabe = m[1], okt;
        if (m[4] !== undefined) okt = +m[4];                                     // c4 = c'
        else if (buchstabe === buchstabe.toUpperCase()) okt = 2 - m[3].length;    // C = 2, C, = 1
        else okt = 3 + m[3].length;                                             // c = 3, c' = 4
        var vz = m[2] === "#" || m[2] === "is" ? "^" : m[2] === "b" || m[2] === "es" ? "_" : "";
        return { stufe: STAMM[buchstabe.toLowerCase()], oktave: okt, vz: vz };
    }

    // Ton → ABC (C = c' = Oktave 4, c = Oktave 5)
    function abcTon(t) {
        var s = ABC_NAME[t.stufe], o = t.oktave;
        if (o >= 5) s = s.toLowerCase() + "'".repeat(o - 5);
        else s = s + ",".repeat(4 - o);
        return t.vz + s;
    }

    // Dauer 1, 2, 4, 8, 16 (mit Punkt) → Vielfaches von 1/16
    function dauer(d) {
        var m = /^(\d+)(\.?)$/.exec(d || "4");
        if (!m || [1, 2, 4, 8, 16].indexOf(+m[1]) < 0) return "4";
        var x = 16 / +m[1];
        return String(m[2] ? x * 1.5 : x);
    }

    // Zeilen unter den Noten in der Reihenfolge, wie sie in der Adresse stehen
    function zeilenUnten(q) {
        var k = [];
        q.forEach(function (v, key) { if (/^(text|zahl|finger)$/.test(key) && v && k.indexOf(key) < 0) k.push(key); });
        return k;
    }

    var STRICH = /^(\[\|:?|\|:|:\|\]?|:\|\||::|\|\||\|\]|\|)$/;   // | || |] |: :| [|: :|] ::

    function abc(q) {
        var s = (q.get("s") || "violin").toLowerCase();
        var rhythmus = s === "rhythmus" || s === "linie";
        var schluessel = s === "ohne" ? "none" : s === "bass" ? "bass" : s === "gitarre" ? "treble-8" : s === "rhythmus" ? "perc" : s === "linie" ? "none" : "treble";
        var takt = q.get("m") || "none";
        var koerper = q.get("abc");
        var strich = /^strich/i.test(q.get("kopf") || "");   // Notenköpfe als Schrägstriche (Schlagmuster)
        var anzahl = 1;
        if (!koerper) {
            // Zeilen unter den Noten (text, zahl, finger – in der Reihenfolge der Adresse), Zahlen darüber (oben)
            // und Schlagrichtung (schlag): je ein Eintrag pro Note oder Pause, durch Komma getrennt (leer = nichts)
            var unten = zeilenUnten(q).map(function (k) { return q.get(k).split(","); });
            var oben = (q.get("oben") || "").split(","), schlag = (q.get("schlag") || "").split(","), dyn = (q.get("dyn") || "").split(",");
            var nr = 0;
            function beschriftung() {
                var a = "", o = (oben[nr] || "").trim(), sch = (schlag[nr] || "").trim().toLowerCase();
                if (o) a += '"^' + o.replace(/"/g, "") + '"';
                unten.forEach(function (z) { var t = (z[nr] || "").trim(); if (t) a += '"_' + t.replace(/"/g, "") + '"'; });
                var dy = (dyn[nr] || "").trim();
                if (/^(ppp|pp|p|mp|mf|f|ff|fff|sfz)$/.test(dy)) a += "!" + dy + "!";
                if (/^(d|ab|v)$/.test(sch)) a += "!downbow!";      // Schlag nach unten
                if (/^(u|auf|h)$/.test(sch)) a += "!upbow!";        // Schlag nach oben
                nr++;
                return a;
            }
            // ein Element: Ton(e) mit Dauer, Pause oder (Rhythmus) nur Dauer
            function element(teil) {
                var p = teil.split("-");
                if (/^z$/i.test(p[0])) return beschriftung() + "z" + dauer(p[1]);
                if (/^z\d/i.test(p[0])) return beschriftung() + "z" + dauer(p[0].slice(1));
                if ((rhythmus || strich) && /^\d+\.?$/.test(p[0])) return beschriftung() + "B" + dauer(p[0]);
                if ((rhythmus || strich) && /^x\d+\.?$/i.test(p[0])) return beschriftung() + "!style=x!B" + dauer(p[0].slice(1));
                var toene = p[0].split(/[+\s]+/).map(ton);   // «+» kommt in der Adresse oft als Leerzeichen an
                if (!toene.length || toene.some(function (t) { return !t; })) return "";
                var abcToene = toene.map(function (t) {
                    // Gitarrenschlüssel: geschrieben wird eine Oktave höher als klingend
                    if (schluessel === "treble-8") t.oktave += 1;
                    return abcTon(t);
                });
                var d = dauer(p[1]);
                return beschriftung() + (abcToene.length > 1 ? "[" + abcToene.join("") + "]" + d : abcToene[0] + d);
            }
            var teile = (q.get("n") || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
            anzahl = teile.length || 1;
            koerper = teile.map(function (teil) {
                if (STRICH.test(teil)) return teil;
                var tr = /^3:/.test(teil), l = (tr ? teil.slice(2) : teil).split("_");
                return (tr ? "(3:2:" + l.length : "") + l.map(element).join("");   // mit _ verbunden = Balken
            }).join(" ");
            var ende = q.get("ende") || (rhythmus ? "|" : "|]");
            if (ende !== "0") koerper += " " + ende;
            if (/^\d+\/\d+$/.test(q.get("weiter") || "")) koerper += " [M:" + q.get("weiter") + "]";
        }
        // abcjs zeichnet bei «treble-8» die 8 unter den Schlüssel, verschiebt die Noten aber nicht;
        // darum oben schon eine Oktave höher geschrieben.
        var kopf = ["X:1", "M:" + takt, "L:1/16"];
        if (q.get("saiten") || q.get("strecken")) kopf.push("%%stretchlast 1");   // Zeile füllt immer die ganze breite=, auch mit wenig Tönen
        if (zeilenUnten(q).length || q.get("oben")) kopf.push("%%annotationfont Times 11");   // Silben in normaler Schrift
        var tonart = /^[A-G][b#]?m?$/.test(q.get("tonart") || "") ? q.get("tonart") : "C";
        kopf.push("K:" + tonart + " clef=" + schluessel + (rhythmus ? " stafflines=1" : ""));
        // Rhythmus: Notenköpfe auf der Linie, Hälse nach oben; kopf=strich: Schrägstriche statt Köpfe
        if (rhythmus || strich) kopf.push("V:1" + (rhythmus || strich ? " stem=up" : "") + (strich ? " style=rhythm" : ""));
        // TAB: je Note «Saite-Bund» (Taktstriche zählen nicht); markiert: Nummern der Noten mit roter Ellipse
        var tab = q.get("tab") ? q.get("tab").split(",").map(function (x) { return x.trim(); }).filter(function (x) { return !STRICH.test(x); })
            .map(function (x) { var m = /^([1-6])-(\d{1,2})$/.exec(x); return m ? { saite: +m[1], bund: m[2] } : null; }) : null;
        var saiten = +q.get("saiten"), griffe = tab && (saiten === 6 || saiten === 4) ? q.get("tab").split(",").filter(function (x) { return !STRICH.test(x.trim()); })
            .map(function (x) { return (x.match(/[1-6]-\d{1,2}f?/g) || []).map(function (y) { return { saite: +y[0], bund: y.slice(2).replace("f", ""), fl: /f$/.test(y) }; }); }) : null;
        if (griffe) tab = null;   // dann nicht von abcjs
        var markiert = (q.get("markiert") || "").split(",").map(function (x) { var m = /^(\d+)(?:-(\d+))?$/.exec(x.trim()); return m ? [+m[1], +(m[2] || m[1])] : null; })
            .filter(function (x) { return x && x[0] > 0; });
        var punkte = q.get("punkte") ? q.get("punkte").split(",").map(function (x) { return x.trim(); }) : null;
        return { text: kopf.join("\n") + "\n" + koerper + "\n", gitarre: schluessel === "treble-8", bass: schluessel === "bass", rhythmus: rhythmus, anzahl: anzahl,
                 tab: tab, griffe: griffe, saiten: saiten, nurTab: !!griffe && q.get("nurtab") === "1", unter: griffe && q.get("unter") ? q.get("unter").split(",") : null, zeichen: griffe && q.get("zeichen") ? q.get("zeichen").split(",") : null, markiert: markiert, punkte: punkte,
                 form: q.get("form") ? q.get("form").split(",").map(function (x) { return x.split(";"); }) : null,
                 puls: (q.get("puls") || "").toLowerCase().split(",").filter(Boolean) };
    }

    // Optionen für abcjs; Breite wächst mit der Anzahl Töne
    function optionen(q, info) {
        var breite = +q.get("breite") || Math.min(560, 150 + 45 * info.anzahl);
        var zeilen = zeilenUnten(q).length;
        var o = { staffwidth: breite, paddingtop: 4, paddingbottom: zeilen ? 2 + 13 * zeilen : 4, paddingleft: 6, paddingright: 6, scale: 1, add_classes: true };
        var farbe = FARBEN[(q.get("farbe") || "").toLowerCase()] || (/^#?[0-9a-f]{6}$/i.test(q.get("farbe") || "") ? "#" + q.get("farbe").replace("#", "") : "");
        // Text über der letzten Note ragt rechts hinaus: so viel Platz dazugeben, dass er nicht abgeschnitten wird
        var letzteOben = ((q.get("oben") || "").split(",").pop() || "").trim();
        if (letzteOben) o.paddingright = Math.max(6, 3.5 * letzteOben.length);
        if (farbe) o.foregroundColor = farbe;   // ganzes Bild in einer Farbe
        // abcjs zeichnet die TAB-Zeile; Saite und Bund setzt nachbearbeiten() so, wie sie in tab= stehen
        // (abcjs wählt sonst selbst, oft nicht die Lage aus der Vorlage)
        if (info.tab) o.tablature = [{ instrument: "guitar", label: "" }];   // ohne Beschriftung (das 𝒯𝒜ℬ zeichnet abcjs selbst)
        return o;
    }
    var FARBEN = { rot: "#d0343a", blau: "#1f6fd1", gruen: "#2e9a4a", "grün": "#2e9a4a", orange: "#e8862a", violett: "#8a4fc2" };

    // Notenlinien (y-Werte) aus den Pfaden des ersten Systems lesen
    function linien(svg) {
        var ys = [];
        var staff = svg.querySelector(".abcjs-staff");
        (staff ? staff.querySelectorAll("path") : []).forEach(function (p) {
            var m = /^M\s*[\d.]+\s+([\d.]+)\s*L\s*[\d.]+\s+([\d.]+)/.exec(p.getAttribute("d") || "");
            if (m && Math.abs(+m[1] - +m[2]) < 0.01) ys.push(+m[1]);
        });
        return ys.sort(function (a, b) { return a - b; });
    }

    // Schlüssel in der Form der Notenschrift Bravura (SMuFL-Referenzschrift von Steinberg, SIL Open Font License 1.1,
    // siehe bibliothek/Bravura-LICENSE.txt). Umrisse in Schrift-Einheiten: 250 = ein Linienabstand,
    // Nullpunkt links auf der G-Linie (Violinschlüssel) bzw. F-Linie (Bassschlüssel), y nach unten.
    var BRAVURA = {
        violin: "M376 -415C374 -427 376 -428 382 -434C398 -449 419 -470 438 -491C522 -583 572 -702 572 -815C572 -902 548 -988 507 -1048C492 -1070 466 -1098 455 -1098C441 -1098 410 -1072 390 -1050C316 -968 292 -843 292 -739C292 -681 299 -616 306 -575C308 -563 309 -561 297 -551C233 -498 164 -437 112 -373C43 -287 0 -194 0 -87C0 87 119 252 364 252C387 252 413 250 433 246C444 244 446 243 448 255C460 322 475 409 475 456C475 604 375 622 316 622C262 622 236 606 236 593C236 586 245 583 268 576C299 567 335 540 335 482C335 427 300 380 239 380C172 380 132 433 132 495C132 560 171 658 322 658C389 658 519 628 519 458C519 401 501 306 490 244C488 232 489 233 503 227C604 187 671 102 671 -11C671 -139 577 -252 430 -252C404 -252 404 -252 401 -270ZM470 -943C503 -943 530 -916 530 -861C530 -792 497 -728 419 -650C403 -634 379 -611 356 -591C349 -585 345 -586 343 -599C339 -625 337 -659 337 -691C337 -847 409 -943 470 -943ZM361 -262C364 -243 364 -244 346 -238C258 -208 201 -129 201 -44C201 46 248 110 316 133C324 136 336 139 343 139C351 139 355 134 355 128C355 121 347 118 340 115C298 97 268 54 268 8C268 -49 307 -92 368 -109C384 -113 386 -112 388 -101L438 197C440 208 439 208 424 211C408 214 388 216 368 216C193 216 80 119 80 -20C80 -79 90 -158 173 -252C233 -319 279 -356 326 -394C336 -402 338 -401 340 -390ZM430 -103C428 -115 429 -118 441 -117C522 -110 589 -42 589 46C589 109 551 160 495 188C483 194 481 194 479 182Z",
        gitarre: "M376 -415C374 -427 376 -428 382 -434C398 -449 419 -470 438 -491C522 -583 572 -702 572 -815C572 -902 548 -988 507 -1048C492 -1070 466 -1098 455 -1098C441 -1098 410 -1072 390 -1050C316 -968 292 -843 292 -739C292 -681 299 -616 306 -575C308 -563 309 -561 297 -551C233 -498 164 -437 112 -373C43 -287 0 -194 0 -87C0 87 119 252 364 252C387 252 413 250 433 246C444 244 446 243 448 255C460 322 475 409 475 456C475 604 375 622 316 622C262 622 236 606 236 593C236 586 245 583 268 576C299 567 335 540 335 482C335 427 300 380 239 380C172 380 132 433 132 495C132 556 166 645 294 657C276 668 266 686 266 709C266 724 270 736 278 746C283 753 285 755 273 760C241 773 228 795 228 819C228 852 252 878 306 878C355 878 397 853 397 807C397 789 393 776 381 763C374 755 372 753 384 747C411 733 421 712 421 694C421 674 411 657 390 648C452 629 519 579 519 458C519 401 501 306 490 244C488 232 489 233 503 227C604 187 671 102 671 -11C671 -139 577 -252 430 -252C404 -252 404 -252 401 -270ZM470 -943C503 -943 530 -916 530 -861C530 -792 497 -728 419 -650C403 -634 379 -611 356 -591C349 -585 345 -586 343 -599C339 -625 337 -659 337 -691C337 -847 409 -943 470 -943ZM361 -262C364 -243 364 -244 346 -238C258 -208 201 -129 201 -44C201 46 248 110 316 133C324 136 336 139 343 139C351 139 355 134 355 128C355 121 347 118 340 115C298 97 268 54 268 8C268 -49 307 -92 368 -109C384 -113 386 -112 388 -101L438 197C440 208 439 208 424 211C408 214 388 216 368 216C193 216 80 119 80 -20C80 -79 90 -158 173 -252C233 -319 279 -356 326 -394C336 -402 338 -401 340 -390ZM430 -103C428 -115 429 -118 441 -117C522 -110 589 -42 589 46C589 109 551 160 495 188C483 194 481 194 479 182ZM351 657C375 657 383 673 383 689C383 706 376 723 359 735C355 738 352 738 344 733C321 715 313 706 313 692C313 670 329 657 351 657ZM295 773C300 770 303 771 310 776C342 801 350 808 350 823C350 849 331 863 307 863C277 863 267 843 267 825C267 809 274 786 295 773Z",
        bass: "M252 -262C78 -262 0 -135 0 -39C0 41 42 110 123 110C186 110 229 66 229 4C229 -60 182 -100 133 -100C106 -100 96 -93 83 -93C70 -93 67 -101 67 -111C67 -151 127 -224 229 -224C335 -224 381 -120 381 37C381 140 359 260 297 356C237 449 134 534 10 605C1 610 -5 615 -5 623C-5 629 -1 635 8 635C13 635 19 633 25 630C158 565 286 489 392 375C479 281 531 159 531 28C531 -146 425 -262 252 -262ZM629 -180C598 -180 574 -156 574 -125C574 -94 598 -70 629 -70C660 -70 684 -94 684 -125C684 -156 660 -180 629 -180ZM630 71C599 71 576 94 576 125C576 156 599 179 630 179C661 179 684 156 684 125C684 94 661 71 630 71Z"
    };

    // kleinstes x eines abcjs-Pfads (absolutes M, danach relative Befehle)
    function linksAussen(d) {
        var t = d.match(/[a-zA-Z]|-?[\d.]+(?:e-?\d+)?/g) || [], i = 0, cmd = "", x = 0, y = 0, sx = 0, min = Infinity;
        var n = { m: 2, l: 2, c: 6, h: 1, v: 1, s: 4, q: 4, t: 2 };
        while (i < t.length) {
            if (/[a-zA-Z]/.test(t[i])) { cmd = t[i++]; if (/z/i.test(cmd)) continue; }
            var k = n[cmd.toLowerCase()]; if (!k) { i++; continue; }
            var a = t.slice(i, i + k).map(Number); i += k;
            var rel = cmd === cmd.toLowerCase(), lc = cmd.toLowerCase();
            for (var j = 0; j < k; j += 2) {
                if (lc === "h") { sx = rel ? x + a[0] : a[0]; min = Math.min(min, sx); continue; }
                if (lc === "v") continue;
                min = Math.min(min, rel ? x + a[j] : a[j]);
            }
            if (lc === "h") x = rel ? x + a[0] : a[0];
            else if (lc !== "v") { x = rel ? x + a[k - 2] : a[k - 2]; y = rel ? y + a[k - 1] : a[k - 1]; }
            if (lc === "m") cmd = rel ? "l" : "L";
        }
        return min;
    }

    // abcjs-Schlüssel durch Bravura ersetzen (gleiche linke Kante, auf G- bzw. F-Linie)
    function schluessel(svg, info, ys) {
        var g = svg.querySelector(".abcjs-clef");
        if (!g || ys.length < 5) return;
        var pfade = g.querySelectorAll("path"); if (!pfade.length) return;
        var x0 = linksAussen(pfade[0].getAttribute("d") || "");
        if (!isFinite(x0)) return;
        var art = info.gitarre ? "gitarre" : info.bass ? "bass" : "violin";
        var abstand = (ys[4] - ys[0]) / 4, f = abstand / 250;
        var bezug = art === "bass" ? ys[1] : ys[3];
        var neu = svg.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "path");
        neu.setAttribute("d", BRAVURA[art]);
        neu.setAttribute("transform", "translate(" + +x0.toFixed(2) + " " + +bezug.toFixed(2) + ") scale(" + +f.toFixed(5) + ")");
        while (g.firstChild) g.removeChild(g.firstChild);
        g.appendChild(neu);
    }

    // Schlagzeichen (Ab- ⊓ und Aufschlag V) wie in Marcs Schlagmuster-Blättern: alle auf einer gemeinsamen Linie
    // knapp über dem höchsten Hals bzw. Balken (Rhythmus: fester Abstand zur Linie), mittig über dem Hals, beide gleich hoch (Masse aus der Vorlage,
    // gemessen an der Halslänge von abcjs, rund 30 Einheiten). abcjs setzt sie sonst je Note verschieden hoch und klein.
    function schlagzeichen(svg, ys) {
        var zeichen = [].slice.call(svg.querySelectorAll('path[data-name="scripts.downbow"], path[data-name="scripts.upbow"]'));
        if (!zeichen.length) return;
        var zahlen = function (d) { return (d.match(/-?[\d.]+/g) || []).map(Number); };
        var oben = Infinity;
        [].forEach.call(svg.querySelectorAll(".abcjs-stem, .abcjs-beam-elem"), function (p) {
            var z = zahlen(p.getAttribute("d") || "");
            for (var i = 1; i < z.length; i += 2) oben = Math.min(oben, z[i]);
        });
        if (!isFinite(oben)) oben = Math.min.apply(null, zeichen.map(function (z) { return zahlen(z.getAttribute("d"))[1] + 12; }));
        var y = oben - 5.2;   // Unterkante beider Zeichen
        // Rhythmus auf einer Linie: fester Abstand zur Linie, damit alle Muster gleich hoch beschriftet sind
        // (abcjs setzt Balken bei gemischten Mustern etwas höher als die Hälse einzelner Viertel)
        if (ys && ys.length === 1) y = Math.min(y, ys[0] - 40);
        zeichen.forEach(function (alt) {
            var g = alt.parentNode, hals = g.querySelector(".abcjs-stem"), x;
            if (hals) { var h = zahlen(hals.getAttribute("d")); x = (h[0] + h[4]) / 2; }
            else x = zahlen(alt.getAttribute("d"))[0] + 5.5;
            var neu = svg.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "path");
            var r = function (v) { return +v.toFixed(2); };
            if (alt.getAttribute("data-name") === "scripts.downbow") {
                // ⊓: dicker Querbalken, dünne Beine; 11.6 breit, 11.2 hoch
                neu.setAttribute("d", "M" + r(x - 5.8) + " " + r(y) + "V" + r(y - 11.2) + "H" + r(x + 5.8) + "V" + r(y) +
                    "H" + r(x + 4.3) + "V" + r(y - 7.2) + "H" + r(x - 4.3) + "V" + r(y) + "Z");
                neu.setAttribute("stroke", "none");
            } else {
                // V: zwei dünne Striche, 7.2 breit, 13.6 hoch, Spitze unten auf derselben Linie
                neu.setAttribute("d", "M" + r(x - 3.6) + " " + r(y - 13.6) + "L" + r(x) + " " + r(y) + "L" + r(x + 3.6) + " " + r(y - 13.6));
                neu.setAttribute("fill", "none");
                neu.setAttribute("stroke", g.getAttribute("fill") || "currentColor");   // farbe= färbt auch das V
                neu.setAttribute("stroke-width", "1");
                neu.setAttribute("stroke-linejoin", "miter");
            }
            neu.setAttribute("data-name", alt.getAttribute("data-name"));
            g.replaceChild(neu, alt);
        });
    }

    // TAB-Zahlen auf die Saite und den Bund aus tab= setzen (abcjs legt für jede Note eine Zahl an, in derselben Reihenfolge)
    function tabZahlen(svg, info) {
        if (!info.tab) return;
        var staffs = svg.querySelectorAll(".abcjs-staff"), tabStaff = staffs[staffs.length - 1];
        if (staffs.length < 2) return;
        var saiten = [];
        [].forEach.call(tabStaff.querySelectorAll("path"), function (p) {
            var m = /^M\s*[\d.]+\s+([\d.]+)/.exec(p.getAttribute("d") || "");
            if (m) saiten.push(+m[1]);
        });
        saiten.sort(function (a, b) { return a - b; });   // oben = Saite 1
        if (saiten.length !== 6) return;
        info.tabUnten = saiten[5];   // für die Bildhöhe (abcjs rechnet die TAB-Zeile nicht immer ganz ein)
        [].forEach.call(svg.querySelectorAll(".abcjs-tabNumber"), function (g, i) {
            var t = g.querySelector("text"), soll = info.tab[i];
            if (!t) return;
            if (!soll) { g.parentNode.removeChild(g); return; }
            var y = +t.getAttribute("y"), naechste = saiten.reduce(function (a, b) { return Math.abs(b - y) < Math.abs(a - y) ? b : a; });
            t.setAttribute("y", +(saiten[soll.saite - 1] + (y - naechste)).toFixed(2));
            while (t.firstChild) t.removeChild(t.firstChild);
            t.textContent = soll.bund;
        });
    }

    // Eigene TAB-Zeile (saiten=): unter dem System, Saite und Bund genau wie in tab=, auch für Akkorde und Ukulele.
    // Immer gleich weit unter dem System, damit die Zeilen mehrerer Bilder nebeneinander auf einer Höhe stehen.
    function tabZeile(svg, info, ys) {
        if (!info.griffe || ys.length < 5) return;
        var a = (ys[4] - ys[0]) / 4, d = a * 1.5, y0 = ys[4] + a * (info.zeichen ? 8.4 : 5.4), n = info.saiten, ns = "http://www.w3.org/2000/svg", doc = svg.ownerDocument;
        var m = /^M\s*([\d.]+)\s+[\d.]+\s*L\s*([\d.]+)/.exec(svg.querySelector(".abcjs-staff path").getAttribute("d")), x0 = +m[1], x1 = +m[2];
        var g = doc.createElementNS(ns, "g"); g.setAttribute("class", "tab-zeile"); g.setAttribute("stroke", "none");
        var neu = function (art, werte, text) { var e = doc.createElementNS(ns, art); Object.keys(werte).forEach(function (k) { e.setAttribute(k, typeof werte[k] === "number" ? +werte[k].toFixed(2) : werte[k]); }); if (text) e.textContent = text; g.appendChild(e); };
        var senkrecht = function (x) { neu("path", { d: "M" + x.toFixed(2) + " " + y0.toFixed(2) + "V" + (y0 + (n - 1) * d).toFixed(2), stroke: "#000", "stroke-width": 0.8, fill: "none" }); };
        for (var i = 0; i < n; i++) neu("path", { d: "M" + x0 + " " + (y0 + i * d).toFixed(2) + "H" + x1, stroke: "#000", "stroke-width": 0.6, fill: "none" });
        var taktstriche = []; senkrecht(x0); senkrecht(x1);
        [].slice.call(svg.querySelectorAll(".abcjs-bar"), 0, -1).forEach(function (b) {   // Taktstriche innerhalb der Zeile
            var p = /M\s*([\d.]+)/.exec((b.querySelector("path") || b).getAttribute("d") || ""); if (p) { senkrecht(+p[1]); taktstriche.push(+p[1]); }
        });
        var schrift = "Arial, Helvetica, sans-serif", hoch = (n - 1) * d / 3;
        ["T", "A", "B"].forEach(function (z, k) { neu("text", { x: x0 + a * 1.6, y: y0 + hoch * (k + 0.5) + a * 0.7, "text-anchor": "middle", "font-family": schrift, "font-size": a * 1.9, "font-weight": "bold", fill: "#000" }, z); });
        [].forEach.call(svg.querySelectorAll(".abcjs-note, .abcjs-rest"), function (note, k) {
            var kopf = koepfe(note)[0]; if (!kopf || !info.griffe[k]) return;
            info.griffe[k].forEach(function (p) {
                var y = y0 + (p.saite - 1) * d, b = a * ((p.bund.length > 1 ? 2.3 : 1.3) + (p.fl ? 1.5 : 0)), px = kopf.x;
                if (p.fl) taktstriche.forEach(function (s) { if (s < kopf.x && px - b / 2 < s + a * 0.4) px = s + a * 0.4 + b / 2; });   // <12> ist breit: vom Taktstrich weg
                neu("rect", { x: px - b / 2, y: y - a * 0.7, width: b, height: a * 1.4, fill: "#fff" });
                neu("text", { x: px, y: y + a * 0.68, "text-anchor": "middle", "font-family": schrift, "font-size": a * 1.9, fill: "#000" }, p.fl ? "<" + p.bund + ">" : p.bund);
            });
            if (info.unter && info.unter[k]) neu("text", { x: kopf.x, y: y0 + (n - 1) * d + a * 3.1, "text-anchor": "middle", "font-family": schrift, "font-size": a * 1.9, fill: "#000" }, info.unter[k]);
        });
        if (info.zeichen) spielzeichen(svg, info, neu, { a: a, d: d, y0: y0, x1: x1, schrift: schrift });
        svg.appendChild(g);
        info.tabUnten = y0 + (n - 1) * d - a + (info.unter ? a * 2.8 : 0);   // für die Bildhöhe
        info.tabOben = y0 - a * (info.zeichen ? 4.4 : 1.4);
    }

    // Spielzeichen der TAB (zeichen=): Bogen, Linie, Pfeil und Wellenlinie, wie in gedruckten Ausgaben üblich
    function spielzeichen(svg, info, neu, m) {
        var a = m.a, y0 = m.y0, x = [].map.call(svg.querySelectorAll(".abcjs-note, .abcjs-rest"), function (g) { var k = koepfe(g)[0]; return k ? k.x : null; });
        var f = function (v) { return v.toFixed(2); }, hoehe = function (p) { return y0 + (p.saite - 1) * m.d; }, spitze = y0 - a * 2, gezogen = null;
        var strich = function (weg, dick) { neu("path", { d: weg, fill: "none", stroke: "#000", "stroke-width": dick || 1, "stroke-linecap": "round" }); };
        var text = function (tx, ty, t, wo) { neu("text", { x: tx, y: ty, "text-anchor": wo || "middle", "font-family": m.schrift, "font-size": a * 1.6, fill: "#000" }, t); };
        var pfeil = function (px, py, r) { neu("path", { d: "M" + f(px) + " " + f(py) + "l" + f(-a * 0.45) + " " + f(r * a) + "h" + f(a * 0.9) + "z", fill: "#000" }); };   // r = 1: Spitze oben, -1: unten
        var naechste = function (k) { for (var i = k + 1; i < x.length; i++) if (x[i] !== null) return x[i]; return m.x1; };
        var striche = [].map.call(svg.querySelectorAll(".abcjs-bar"), function (b) { var p = /M\s*([\d.]+)/.exec((b.querySelector("path") || b).getAttribute("d") || ""); return p ? +p[1] : 0; });
        var bisStrich = function (k) { return Math.min.apply(null, striche.filter(function (s) { return s > x[k]; }).concat(naechste(k))); };   // Wellenlinie endet vor dem Taktstrich
        info.zeichen.forEach(function (z, k) {
            z = z.trim(); if (!z || x[k] === null || x[k] === undefined || !info.griffe[k]) return;
            var toene = info.griffe[k], b = /^B(?: (\S+?))?( V)?$/.exec(z), rechts = naechste(k), ab = x[k] - a * 0.3;
            if (/^[HPS]$/.test(z)) {
                toene.forEach(function (p, i) {
                    var v = (info.griffe[k - 1] || []).filter(function (q) { return q.saite === p.saite; })[0], y = hoehe(p), xa = v ? x[k - 1] : x[k] - a * 3;
                    if (v) strich("M" + f(xa + a * 0.4) + " " + f(y - a * 0.85) + "Q" + f((xa + x[k]) / 2) + " " + f(y - a * (z === "S" ? 2.6 : 2.1)) + " " + f(x[k] - a * 0.4) + " " + f(y - a * 0.85));
                    if (z !== "S") { if (!i) text(v ? (xa + x[k]) / 2 : x[k], y0 - a * 1.9, z); return; }
                    var r = v && +v.bund > +p.bund ? -1 : 1, breit = p.bund.length > 1 ? 1.4 : 0.9;
                    strich("M" + f(xa + a * (v && v.bund.length > 1 ? 1.4 : 0.9)) + " " + f(y + r * a * 0.45) + "L" + f(x[k] - a * breit) + " " + f(y - r * a * 0.45), 1.1);
                });
            } else if (b) {
                var p = toene.slice().sort(function (q, r) { return r.saite - q.saite; })[0]; if (!p) return;
                var von = x[k] + a * (p.bund.length > 1 ? 1.3 : 0.8), bis = Math.min(von + a * 1.9, x[k] + (rechts - x[k]) * 0.75), y = hoehe(p);
                strich("M" + f(von) + " " + f(y) + "C" + f(bis) + " " + f(y) + " " + f(bis) + " " + f(y - a) + " " + f(bis) + " " + f(spitze + a * 0.8)); pfeil(bis, spitze, 1);
                if (b[1]) text(bis, spitze - a * 0.5, b[1] === "1" ? "full" : b[1]);
                gezogen = { x: bis, p: p, k: k }; if (b[2]) welle(bis + a * 0.9, bisStrich(k) - a * 0.6);
            } else if (z === "R" && gezogen) {   // zurück zum gegriffenen Bund, darum die Zahl in Klammern
                var ziel = hoehe(gezogen.p), breite = a * (gezogen.p.bund.length > 1 ? 3.6 : 2.6);
                strich("M" + f(gezogen.x) + " " + f(spitze) + "C" + f(x[k]) + " " + f(spitze) + " " + f(x[k]) + " " + f(spitze + a) + " " + f(x[k]) + " " + f(ziel - a * 1.6)); pfeil(x[k], ziel - a * 0.85, -1);
                neu("rect", { x: x[k] - breite / 2, y: ziel - a * 0.7, width: breite, height: a * 1.4, fill: "#fff" });
                neu("text", { x: x[k], y: ziel + a * 0.68, "text-anchor": "middle", "font-family": m.schrift, "font-size": a * 1.9, fill: "#000" }, "(" + gezogen.p.bund + ")"); gezogen = null;
            } else if (z === "V") {   // über gehaltene Töne läuft eine einzige Wellenlinie
                if (!toene.length && (info.zeichen[k - 1] || "").trim() === "V") return;
                var w = k; while ((info.zeichen[w + 1] || "").trim() === "V" && !(info.griffe[w + 1] || [1]).length) w++;
                welle(ab, bisStrich(w) - a * 0.6);
            }
            else if (z === "PM" && (info.zeichen[k - 1] || "").trim() !== "PM") {   // eine Klammer für alle gedämpften Töne nacheinander
                var e = k; while ((info.zeichen[e + 1] || "").trim() === "PM") e++;
                text(x[k] - a * 0.7, y0 - a * 1.5, "P.M.", "start"); var li = x[k] + a * 2.9, re = x[e] + a * 0.6, yl = y0 - a * 2;
                if (re > li) { neu("path", { d: "M" + f(li) + " " + f(yl) + "H" + f(re), fill: "none", stroke: "#000", "stroke-width": 0.9, "stroke-dasharray": f(a * 0.6) + " " + f(a * 0.45) }); strich("M" + f(re) + " " + f(yl - a * 0.5) + "v" + f(a)); }
            }
        });
        function welle(links, re) {
            var l = a * 0.62, n = Math.max(2, Math.min(60, Math.floor((re - links) / l))), weg = "M" + f(links) + " " + f(y0 - a * 1.7);
            for (var i = 0; i < n; i++) weg += "q" + f(l / 2) + " " + f((i % 2 ? 1 : -1) * a * 0.75) + " " + f(l) + " 0";
            strich(weg, 1.5);
        }
    }

    // Rote Ellipse um einzelne Noten (Tonumfang markieren), gezählt wie text= (Noten und Pausen der ersten Notenzeile)
    function ellipsen(svg, info, ys) {
        if (!info.markiert || !info.markiert.length || ys.length < 5) return;
        var abstand = (ys[4] - ys[0]) / 4;
        var noten = [].filter.call(svg.querySelectorAll(".abcjs-note, .abcjs-rest"), function (g) { return !/abcjs-tabNumber/.test(g.getAttribute("class")); });
        info.markiert.forEach(function (paar) {
            var k = [paar[0], paar[1]].map(function (nr) { var h = koepfe(noten[nr - 1]); return h.length ? h[0] : null; });
            if (!k[0] || !k[1]) return;
            var x0 = Math.min(k[0].x, k[1].x), x1 = Math.max(k[0].x, k[1].x);
            var e = svg.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "ellipse");
            e.setAttribute("cx", +((x0 + x1) / 2 - 1.3).toFixed(2)); e.setAttribute("cy", +((k[0].y + k[1].y) / 2 + abstand / 2).toFixed(2));
            e.setAttribute("rx", +(abstand * 1.25 + (x1 - x0) / 2).toFixed(2)); e.setAttribute("ry", +(abstand * 3 + Math.abs(k[0].y - k[1].y) / 2).toFixed(2));
            e.setAttribute("fill", "none"); e.setAttribute("stroke", "#d0343a"); e.setAttribute("stroke-width", "1.5");
            e.setAttribute("class", "markiert");
            noten[paar[0] - 1].parentNode.appendChild(e);
        });
    }

    // Notenköpfe einer Note (Akkord: alle), von unten nach oben: x = Mitte, y = Mitte des Kopfs
    function koepfe(g) {
        if (!g) return [];
        return [].filter.call(g.querySelectorAll("path"), function (p) {
            return !/^(ledger|stem|flags|accidentals|dots|scripts|tabNumber)/.test(p.getAttribute("data-name") || "");
        }).map(function (p) {
            var m = /^M\s*([\d.]+)\s+([\d.]+)/.exec(p.getAttribute("d") || "");
            return m ? { x: +m[1] - 1.3, y: +m[2] } : null;
        }).filter(Boolean).sort(function (a, b) { return b.y - a.y; });
    }

    // Farbige Stufenpunkte (punkte=): Farben wie in griff.html (instrumente.js)
    var PUNKTFARBE = { akk: ["#2f6fde", "#fff"], grund: ["#2f6fde", "#fff"], penta: ["#9fd0f7", "#0b1220"], leit: ["#d9483b", "#fff"],
                       gleit: ["#3fae6a", "#fff"], weiss: ["#fff", "#0b1220"], o: ["#fff", "#0b1220"] };
    var PULS_STIL = ".puls{animation:puls 3s ease-in-out infinite}@keyframes puls{0%,100%{opacity:0}50%{opacity:1}}" +
        "@media (prefers-reduced-motion:reduce){.puls{animation:none}}";
    function stufenpunkte(svg, info, ys) {
        if (!info.punkte || ys.length < 5) return null;
        var a = (ys[4] - ys[0]) / 4, r0 = a * 0.75, ns = "http://www.w3.org/2000/svg", doc = svg.ownerDocument;
        var noten = [].filter.call(svg.querySelectorAll(".abcjs-note, .abcjs-rest"), function (g) { return !/abcjs-tabNumber/.test(g.getAttribute("class")); });
        var unten = ys[4] + a * 5.4, ueber = ys[0] - a * 4.4, rand = { min: Infinity, max: -Infinity };
        var gruppe = doc.createElementNS(ns, "g"); gruppe.setAttribute("class", "stufenpunkte");
        function punkt(x, y, eintrag, klein) {
            var p = eintrag.split("-"), f = PUNKTFARBE[(p[0] || "").toLowerCase()], r = klein ? a * 0.5 : r0;
            if (!f) return;
            // puls=gleit,leit: diese Punkte blenden langsam ein und aus (eigene Gruppe mit Klasse «puls»)
            var ziel = gruppe;
            if ((info.puls || []).indexOf((p[0] || "").toLowerCase()) >= 0) {
                ziel = doc.createElementNS(ns, "g"); ziel.setAttribute("class", "puls"); gruppe.appendChild(ziel);
            }
            var c = doc.createElementNS(ns, "circle");
            c.setAttribute("cx", +x.toFixed(2)); c.setAttribute("cy", +y.toFixed(2)); c.setAttribute("r", +r.toFixed(2));
            c.setAttribute("fill", f[0]); c.setAttribute("stroke", "#0b1220"); c.setAttribute("stroke-width", "0.8");
            ziel.appendChild(c);
            function text(t, ty, farbe, groesse, fett) {
                var e = doc.createElementNS(ns, "text");
                e.setAttribute("x", +x.toFixed(2)); e.setAttribute("y", +ty.toFixed(2)); e.setAttribute("text-anchor", "middle");
                e.setAttribute("font-family", "Arial, Helvetica, sans-serif"); e.setAttribute("font-size", +groesse.toFixed(2));
                if (fett) e.setAttribute("font-weight", "bold");
                e.setAttribute("fill", farbe); e.textContent = t; ziel.appendChild(e);
            }
            if (p[1]) text(p[1], y + r * 0.42, f[1], r * 1.15, true);
            if (p[2]) text(p.slice(2).join("-"), y + r + a * 1.7, "#0b1220", a * 1.5, true);
            rand.min = Math.min(rand.min, y - r); rand.max = Math.max(rand.max, y + r + (p[2] ? a * 2 : 0));
        }
        info.punkte.forEach(function (eintrag, i) {
            if (!eintrag) return;
            var k = koepfe(noten[i]); if (!k.length) return;
            var teile = eintrag.split(/[+\s]+/);   // «+» kommt in der Adresse oft als Leerzeichen an
            if (teile.length > 1 || k.length > 1) {   // Akkord: Punkt rechts neben jedem Kopf
                teile.forEach(function (t, j) { if (k[j]) punkt(k[j].x + a * 2.2, k[j].y + a / 2, t, true); });
            } else if (eintrag.charAt(0) === "^") punkt(k[0].x, ueber, eintrag.slice(1));
            else punkt(k[0].x, unten, eintrag);
        });
        svg.appendChild(gruppe);
        if (gruppe.querySelector(".puls")) {   // Animation steckt im Bild selbst, läuft also auch als Vorschaubild in Moodle
            var stil = doc.createElementNS(ns, "style");
            stil.textContent = PULS_STIL;
            svg.insertBefore(stil, svg.firstChild);
        }
        return isFinite(rand.min) ? rand : null;
    }

    // Formzeichen eines Leadsheets (form=): Abschnitt, Segno, Coda und Klammern über den Akkorden, Sprünge und Fine unter dem Taktende
    function formzeichen(svg, info, h) {
        if (!info.form) return null;
        var ns = "http://www.w3.org/2000/svg", doc = svg.ownerDocument, g = doc.createElementNS(ns, "g"), nr = 0, f = function (v) { return v.toFixed(1); }; g.setAttribute("class", "formzeichen");
        var neu = function (art, werte, text) { var e = doc.createElementNS(ns, art); Object.keys(werte).forEach(function (k) { e.setAttribute(k, werte[k]); }); if (text !== undefined) e.textContent = text; g.appendChild(e); return e; };
        var linie = function (weg, dick) { neu("path", { d: weg, fill: "none", stroke: "#000", "stroke-width": dick || 1, "stroke-linecap": "round" }); };
        var wort = function (x, y, t, wo, gr) { neu("text", { x: f(x), y: f(y), "text-anchor": wo, "font-family": "Arial, Helvetica, sans-serif", "font-size": gr || 11, "font-weight": "bold", fill: "#000", stroke: "none" }, t); };
        var coda = function (x, y) { neu("ellipse", { cx: f(x), cy: f(y), rx: 4.6, ry: 5.6, fill: "none", stroke: "#000", "stroke-width": 1.7 }); linie("M" + f(x - 8) + " " + f(y) + "h16M" + f(x) + " " + f(y - 8.5) + "v17", 1.1); };
        var segno = function (x, y) {
            linie("M" + f(x + 4.4) + " " + f(y - 4.6) + "C" + f(x + 3.4) + " " + f(y - 8.4) + " " + f(x - 4.6) + " " + f(y - 8.2) + " " + f(x - 4.4) + " " + f(y - 4) + "C" + f(x - 4.2) + " " + f(y - 0.6) + " " + f(x + 4.2) + " " + f(y + 0.6) + " " + f(x + 4.4) + " " + f(y + 4) + "C" + f(x + 4.6) + " " + f(y + 8.2) + " " + f(x - 3.4) + " " + f(y + 8.4) + " " + f(x - 4.4) + " " + f(y + 4.6), 2);
            linie("M" + f(x - 6) + " " + f(y + 7.6) + "L" + f(x + 6) + " " + f(y - 7.6), 1.1); [-6.4, 6.4].forEach(function (d) { neu("circle", { cx: f(x + d), cy: f(y + (d < 0 ? -0.6 : 0.6)), r: 1.3, fill: "#000" }); });
        };
        var x = [].map.call(svg.querySelectorAll(".abcjs-note, .abcjs-rest"), function (n) { var k = koepfe(n)[0]; return k ? k.x : 0; });
        var striche = [].map.call(svg.querySelectorAll(".abcjs-bar"), function (b) { var l = [].map.call(b.querySelectorAll("path"), function (p) { var m = /^M\s*([\d.]+)/.exec(p.getAttribute("d") || ""); return m ? +m[1] : NaN; }).filter(isFinite); return l.length ? Math.max.apply(null, l) : NaN; }).filter(isFinite);
        var takte = info.form.map(function (t) {
            var a = nr, z = nr += +t[0], links = striche.filter(function (s) { return s < x[a] && (!a || s > x[a - 1]); }).pop(), rechts = striche.filter(function (s) { return s > x[z - 1]; })[0];
            return { a: links === undefined ? x[a] - 9 : links, z: rechts === undefined ? x[z - 1] + 14 : rechts, l: t.slice(1) };
        });
        var hat = function (t, r) { return t.l.some(function (c) { return r.test(c); }); }, marke = /^(t:|segno|coda)/, klammer = /^v:/, doppelt = takte.some(function (t) { return hat(t, marke) && hat(t, klammer); });
        var oben = takte.some(function (t) { return hat(t, marke) || hat(t, klammer); }), unten = takte.some(function (t) { return hat(t, /^e:/); }), yM = doppelt ? -29 : -9;
        takte.forEach(function (t) {
            var px = t.a + 2;
            t.l.forEach(function (c) {
                if (c.indexOf("t:") === 0) { var b = 9 + 7.2 * (c.length - 2); neu("rect", { x: f(px), y: yM - 8.5, width: f(b), height: 16, fill: "none", stroke: "#000", "stroke-width": 1.2 }); wort(px + b / 2, yM + 3.8, c.slice(2), "middle", 11.5); px += b + 6; }
                else if (c === "segno") { segno(px + 8, yM); px += 22; } else if (c === "coda") { coda(px + 8, yM); wort(px + 20, yM + 4, "Coda", "start"); px += 54; }
                else if (/^v:/.test(c)) { linie("M" + f(t.a + 1.5) + " " + (c.length > 2 ? "-3V-16" : "-16") + "H" + f(t.z + (t.l.indexOf("ve") >= 0 ? -1.5 : 1.5)) + (t.l.indexOf("ve") >= 0 ? "V-3" : "")); if (c.length > 2) wort(t.a + 6, -5, c.slice(2), "start"); }
                else if (/^e:/.test(c)) {
                    var s = c.slice(2), mit = /zur Coda$/.test(s); if (mit) coda(t.z - 10, h + 5); wort(t.z - (mit ? 22 : 2), h + 9, s, "end");
                }
            });
        });
        svg.appendChild(g);
        return { oben: oben ? doppelt ? 40 : 20 : 0, unten: unten ? 16 : 0 };
    }

    // SVG aufräumen: einheitliche Höhe, Titel für Screenreader.
    // Damit alle Notenbilder gleich hoch sind und das System immer an derselben Stelle steht, bekommt jedes Bild
    // über und unter dem System gleich viel Platz (genug für zwei Hilfslinien und die 8 unter dem Gitarrenschlüssel).
    // Nur was darüber hinausragt, macht das Bild höher.
    function nachbearbeiten(svg, info, titel) {
        var w = parseFloat(svg.getAttribute("width")), h = parseFloat(svg.getAttribute("height"));
        var ys = linien(svg);
        schluessel(svg, info, ys);
        schlagzeichen(svg, ys);
        tabZahlen(svg, info);
        tabZeile(svg, info, ys);
        ellipsen(svg, info, ys);
        var rand = stufenpunkte(svg, info, ys), platz = formzeichen(svg, info, h);
        if (w && h && ys.length >= 5) {
            var oben = ys[0], unten = ys[ys.length - 1], abstand = (unten - oben) / 4;
            var y0 = Math.min(oben - 4 * abstand, 0), y1 = Math.max(unten + 4.75 * abstand, h);
            if (rand) { y0 = Math.min(y0, rand.min - 3); y1 = Math.max(y1, rand.max + 3); }
            if (info.tabUnten) y1 = Math.max(y1, info.tabUnten + 2 * abstand);
            var hoehe = Math.round((y1 - y0) * 100) / 100;
            if (info.nurTab && info.tabOben) {   // Notensystem weg, Bild auf die TAB-Zeile zuschneiden
                [].slice.call(svg.children).forEach(function (e) { if (!/^(title|style)$/.test(e.tagName) && e.getAttribute("class") !== "tab-zeile") svg.removeChild(e); });
                y0 = info.tabOben; hoehe = Math.round((info.tabUnten + 2.4 * abstand - y0) * 100) / 100;
            }
            svg.setAttribute("viewBox", "0 " + Math.round(y0 * 100) / 100 + " " + w + " " + hoehe);
            svg.setAttribute("height", hoehe);
        } else if (w && h && platz) { svg.setAttribute("viewBox", "0 " + -platz.oben + " " + w + " " + (h + platz.oben + platz.unten)); svg.setAttribute("height", h + platz.oben + platz.unten); }
        else if (w && h) svg.setAttribute("viewBox", "0 0 " + w + " " + h);
        svg.setAttribute("aria-label", titel || "Notenbild");
        svg.removeAttribute("role");
        svg.setAttribute("role", "img");
        var t = svg.querySelector("title"); if (t) t.textContent = titel || "Notenbild";
        var stil = svg.querySelector("style"); if (stil) stil.parentNode.removeChild(stil);
        return svg;
    }

    return { abc: abc, optionen: optionen, nachbearbeiten: nachbearbeiten, ton: ton };
})();

if (typeof module !== "undefined") module.exports = NOTEN;

// Im Browser: zeichnen, Titel, Knöpfe
if (typeof document !== "undefined" && document.getElementById("noten")) (function () {
    var q = new URLSearchParams(location.search);
    var ziel = document.getElementById("noten");
    if (!q.get("n") && !q.get("abc")) { document.getElementById("hilfe").hidden = false; return; }
    var info = NOTEN.abc(q), titel = q.get("titel");
    ABCJS.renderAbc(ziel, info.text, NOTEN.optionen(q, info));
    var svg = ziel.querySelector("svg");
    if (!svg) return;
    NOTEN.nachbearbeiten(svg, info, titel);
    svg.removeAttribute("width"); svg.removeAttribute("height");
    ziel.style.width = ""; ziel.style.height = "";
    // auf der Seite grösser als das Vorschaubild, damit man die Noten gut lesen kann (höchstens so breit wie das Fenster)
    var box = svg.viewBox && svg.viewBox.baseVal;
    if (box && box.width) svg.style.width = Math.round(box.width * 1.8) + "px";
    if (titel) {
        var h = document.createElement("h1");
        h.textContent = titel;
        document.title = titel + " – Notenbild";
        ziel.before(h);
    }
    knoepfe(svg, titel);

    // «Link kopieren» und «Bild kopieren» unter dem Bild, wie in griff.js
    function knoepfe(svg, titel) {
        var leiste = document.createElement("div");
        leiste.className = "knoepfe";
        leiste.innerHTML = '<button type="button" data-a="link">Link kopieren</button> <button type="button" data-a="bild">Bild kopieren</button>';
        ziel.after(leiste);
        function melden(knopf, text) {
            var alt = knopf.dataset.text || knopf.textContent; knopf.dataset.text = alt;
            knopf.textContent = text; setTimeout(function () { knopf.textContent = alt; }, 1800);
        }
        function png() {
            return new Promise(function (fertig, fehler) {
                var box = svg.viewBox.baseVal, f = 3, w = box.width * f, h = box.height * f;
                var kopie = svg.cloneNode(true);
                kopie.setAttribute("xmlns", "http://www.w3.org/2000/svg");
                kopie.setAttribute("width", w); kopie.setAttribute("height", h);
                var bild = new Image();
                bild.onload = function () {
                    var c = document.createElement("canvas"); c.width = w; c.height = h;
                    var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(bild, 0, 0, w, h);
                    c.toBlob(function (b) { b ? fertig(b) : fehler(new Error("kein Bild")); }, "image/png");
                };
                bild.onerror = fehler;
                bild.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(kopie));
            });
        }
        function speichern(blob) {   // Ausweg, wenn der Browser keine Bilder in die Zwischenablage lässt
            var a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = (titel || "Notenbild").replace(/[^\wäöüÄÖÜ#' -]+/g, "").trim() + ".png";
            a.click();
        }
        leiste.addEventListener("click", function (e) {
            var knopf = e.target.closest("button"); if (!knopf) return;
            if (knopf.dataset.a === "link") {
                if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { melden(knopf, "Link kopiert ✓"); }, function () { window.prompt("Link", location.href); });
                else window.prompt("Link", location.href);
                return;
            }
            if (navigator.clipboard && window.ClipboardItem) {
                // Safari (iPad) verlangt, dass das Bild als Promise im selben Klick übergeben wird
                navigator.clipboard.write([new ClipboardItem({ "image/png": png() })])
                    .then(function () { melden(knopf, "Bild kopiert ✓"); }, function () { png().then(speichern); melden(knopf, "Bild gespeichert"); });
            } else { png().then(speichern); melden(knopf, "Bild gespeichert"); }
        });
    }
})();
