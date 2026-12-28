/* Die Zeichen auf den Abzeichen im Sammelbuch. Im Moment Platzhalter.
   Jedes Zeichen ist ein SVG-Pfad in einem Feld von 24 × 24, gezeichnet nur mit Linien. Zum Ersetzen den Text zwischen den Anführungszeichen austauschen.
   Diese Datei liegt gleich in den Projekten CAGEDSystem und Bibliothek. Hier ändern, dann kopieren. */
var ABZEICHEN_ICONS = {
    // Die neun Bereiche der Lernlandkarte (Nummern wie in lernziele.js)
    1: "M5 4h14M5 4v17M12 4v17M19 4v17M5 9.5h14M5 15h14M12 12.2h.01M5 17.8h.01M19 6.8h.01",                       // Akkorde: Griffbild
    2: "M3 20h4.5v-4H12v-4h4.500V8H21V4",                                                                           // Skalen: Treppe
    3: "M13 3L5 13.500h6L10 21l9-11h-6.500z",                                                                       // Improvisation: Blitz
    4: "M3 6h18M3 12c5 0 5.500-4 9-4s4 4 9 4M3 18h18",                                                              // Linke Hand: gezogene Saite
    5: "M12 21C8 18 3.500 11 4.500 7c1-3.500 14-3.500 15 0 1 4-3.500 11-7.500 14z",                                 // Rechte Hand: Plektrum
    6: "M9 3h6l4 18H5zM12 17l6-11M6.500 14.500h11",                                                                 // Rhythmus: Metronom
    7: "M6.500 10a5.500 5.500 0 0 1 11 0c0 4.500-4 4.500-4 7.500a3.200 3.200 0 0 1-6 1.500M9.500 10a2.500 2.500 0 0 1 5 0c0 2-2.500 2-2.500 4", // Gehör: Ohr
    8: "M4.500 3.500h15v17h-15zM8.500 14a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0-7 0M8 7h.01M12 7h.01M16 7h.01",   // Sound und Band: Verstärker
    9: "M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4",                                                                 // Gestalten: Stift
    // Besondere Abzeichen
    auftritt: "M9 3.500h6V11a3 3 0 0 1-6 0zM5.500 10.500a6.500 6.500 0 0 0 13 0M12 17v4M8.500 21h7",                // Mikrofon
    jam: "M9 17.500V6l10-2.500V15M4 17.500a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M14 15a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0",      // Noten
    song: "M6 3h8.500L19 7.500V21H6zM14 3v5h5M9 12h7M9 16h7",                                                       // Blatt
    band: "M9 8a3 3 0 1 0 6 0a3 3 0 1 0-6 0M6.500 20c0-7 11-7 11 0M2 17c0-3 1.500-4.500 3.500-4.500M22 17c0-3-1.500-4.500-3.500-4.500",      // Leute
    aufnahme: "M3.500 12a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0-17 0M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0",           // Aufnahmeknopf
    auswendig: "M12 20.500C4 14.500 3.500 10 5.500 7.500s5.500-1.500 6.500 1c1-2.500 4.500-3.500 6.500-1S20 14.500 12 20.500z", // Herz
    jahr: "M4.500 5.500h15v15h-15zM4.500 10h15M8.500 3v4M15.500 3v4M9 15l2.200 2.200L15.500 13",                    // Kalender
    helfen: "M3.500 5h17v11.500H12L7.500 20.500v-4h-4zM8 9h8M8 12.500h5",                                           // Sprechblase
    // Für selber definierte Abzeichen
    stern: "M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17.100 6.700 20l1.100-6L3.400 9.800l6-.8z",
    pokal: "M7 4h10v6a5 5 0 0 1-10 0zM7 6H3.500c0 3.500 1.500 5 3.800 5M17 6h3.500c0 3.500-1.500 5-3.800 5M12 15v5M8 20h8",
    flamme: "M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2.500-6.500C10.500 9 12 7 12 3z",
    gitarre: "M20.500 3.500l-8 8M13.500 10.500c2 2 1 4-1 4.500 0 4-4 6.500-7 4s-1-7 3-7c.500-2 3-3.500 5-1.500zM8 16h.01"
};
