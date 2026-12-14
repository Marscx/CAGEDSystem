// Griffbild-Vorlagen aus Marcs Blättern auf marcscheidegger.ch (ausgelesen aus den PDFs, Dezember 2026).
// Je Punkt: Saite (1 = hohe e-Saite), Feld (1 = erstes Feld der Form), Farbe (wie griff.html), Ring (1 = Grundton),
// Halbtöne über der Tonika der Dur-Tonart. Die Lage ergibt sich daraus für jede Tonart neu.
var KADENZ_VORLAGEN = {
 "251": {
  "A": {
   "quelle": "2m 5 1 A Form Griffbilder",
   "bilder": [
    {
     "rolle": "2m",
     "punkte": "1,2,o,0,7 1,4,gleit,0,9 2,2,gleit,1,2 2,4,o,0,4 2,5,gleit,0,5 3,1,gleit,0,9 3,3,o,0,11 3,4,o,0,0 4,1,o,0,4 4,2,gleit,0,5 4,4,o,0,7 5,1,o,0,11 5,2,o,0,0 5,4,gleit,1,2 6,2,o,0,7 6,4,gleit,0,9"
    },
    {
     "rolle": "57",
     "punkte": "1,2,leit,1,7 1,4,o,0,9 2,2,leit,0,2 2,4,o,0,4 2,5,gleit,0,5 3,1,o,0,9 3,3,leit,0,11 3,4,o,0,0 4,1,o,0,4 4,2,gleit,0,5 4,4,leit,1,7 5,1,leit,0,11 5,2,o,0,0 5,4,leit,0,2 6,2,leit,1,7 6,4,o,0,9"
    },
    {
     "rolle": "1",
     "punkte": "1,2,akk,0,7 1,4,o,0,9 2,2,o,0,2 2,4,akk,0,4 2,5,o,0,5 3,1,o,0,9 3,3,o,0,11 3,4,akk,1,0 4,1,akk,0,4 4,2,o,0,5 4,4,akk,0,7 5,1,o,0,11 5,2,akk,1,0 5,4,o,0,2 6,2,akk,0,7 6,4,o,0,9"
    }
   ]
  },
  "C": {
   "quelle": "2m 5 1 C Form Griffbilder",
   "bilder": [
    {
     "rolle": "2m",
     "punkte": "1,1,o,0,4 1,2,gleit,0,5 1,4,o,0,7 2,1,o,0,11 2,2,o,0,0 2,4,gleit,1,2 3,1,o,0,7 3,3,gleit,0,9 4,1,gleit,1,2 4,3,o,0,4 4,4,gleit,0,5 5,1,gleit,0,9 5,3,o,0,11 5,4,o,0,0 6,1,o,0,4 6,2,gleit,0,5 6,4,o,0,7"
    },
    {
     "rolle": "57",
     "punkte": "1,1,o,0,4 1,2,gleit,0,5 1,4,leit,1,7 2,1,leit,0,11 2,2,o,0,0 2,4,leit,0,2 3,1,leit,1,7 3,3,o,0,9 4,1,leit,0,2 4,3,o,0,4 4,4,gleit,0,5 5,1,o,0,9 5,3,leit,0,11 5,4,o,0,0 6,1,o,0,4 6,2,gleit,0,5 6,4,leit,1,7"
    },
    {
     "rolle": "1",
     "punkte": "1,1,akk,0,4 1,4,akk,0,7 2,1,o,0,11 2,2,akk,1,0 2,4,o,0,2 3,1,akk,0,7 3,3,o,0,9 4,1,o,0,2 4,3,akk,0,4 4,4,o,0,5 5,1,o,0,9 5,3,o,0,11 5,4,akk,1,0 6,1,akk,0,4 6,4,akk,0,7"
    }
   ]
  },
  "D": {
   "quelle": "2m 5 1 D Form Griffbilder",
   "bilder": [
    {
     "rolle": "2m",
     "punkte": "1,2,gleit,1,2 1,4,o,0,4 1,5,gleit,0,5 2,2,gleit,0,9 2,4,o,0,11 2,5,o,0,0 3,1,o,0,4 3,2,gleit,0,5 3,4,o,0,7 4,1,o,0,11 4,2,o,0,0 4,4,gleit,1,2 5,2,o,0,7 5,4,gleit,0,9 6,2,gleit,1,2 6,4,o,0,4 6,5,gleit,0,5"
    },
    {
     "rolle": "57",
     "punkte": "1,2,leit,0,2 1,4,o,0,4 1,5,gleit,0,5 2,2,o,0,9 2,4,leit,0,11 2,5,o,0,0 3,1,o,0,4 3,2,gleit,0,5 3,4,leit,1,7 4,1,leit,0,11 4,2,o,0,0 4,4,leit,0,2 5,2,leit,1,7 5,4,o,0,9 6,2,leit,0,2 6,4,o,0,4 6,5,gleit,0,5"
    },
    {
     "rolle": "1",
     "punkte": "1,2,o,0,2 1,4,akk,0,4 1,5,o,0,5 2,2,o,0,9 2,4,o,0,11 2,5,akk,1,0 3,1,akk,0,4 3,2,o,0,5 3,4,akk,0,7 4,1,o,0,11 4,2,akk,1,0 4,4,o,0,2 5,2,akk,0,7 5,4,o,0,9 6,2,o,0,2 6,4,akk,0,4 6,5,o,0,5"
    }
   ]
  },
  "E": {
   "quelle": "2m 5 1 E Form Griffbilder",
   "bilder": [
    {
     "rolle": "2m",
     "punkte": "1,1,o,0,11 1,2,o,0,0 1,4,gleit,1,2 2,2,o,0,7 2,4,gleit,0,9 3,1,gleit,1,2 3,3,o,0,4 3,4,gleit,0,5 4,1,gleit,0,9 4,3,o,0,11 4,4,o,0,0 5,1,o,0,4 5,2,gleit,0,5 5,4,o,0,7 6,1,o,0,11 6,2,o,0,0 6,4,gleit,1,2"
    },
    {
     "rolle": "57",
     "punkte": "1,1,leit,0,11 1,2,o,0,0 1,4,leit,0,2 2,2,leit,1,7 2,4,o,0,9 3,1,leit,0,2 3,3,o,0,4 3,4,gleit,0,5 4,1,o,0,9 4,3,leit,0,11 4,4,o,0,0 5,1,o,0,4 5,2,gleit,0,5 5,4,leit,1,7 6,1,leit,0,11 6,2,o,0,0 6,4,leit,0,2"
    },
    {
     "rolle": "1",
     "punkte": "1,1,o,0,11 1,2,akk,1,0 1,4,o,0,2 2,2,akk,0,7 2,4,o,0,9 3,1,o,0,2 3,3,akk,0,4 3,4,o,0,5 4,1,o,0,9 4,3,o,0,11 4,4,akk,1,0 5,1,akk,0,4 5,2,o,0,5 5,4,akk,0,7 6,1,o,0,11 6,2,akk,1,0 6,4,o,0,2"
    }
   ]
  },
  "G": {
   "quelle": "2m 5 1 G Form Griffbilder",
   "bilder": [
    {
     "rolle": "2m",
     "punkte": "1,2,gleit,0,9 1,4,o,0,11 1,5,o,0,0 2,2,o,0,4 2,3,gleit,0,5 2,5,o,0,7 3,1,o,0,11 3,2,o,0,0 3,4,gleit,1,2 4,2,o,0,7 4,4,gleit,0,9 5,2,gleit,1,2 5,4,o,0,4 5,5,gleit,0,5 6,2,gleit,0,9 6,4,o,0,11 6,5,o,0,0"
    },
    {
     "rolle": "57",
     "punkte": "1,2,o,0,9 1,4,leit,0,11 1,5,o,0,0 2,2,o,0,4 2,3,gleit,0,5 2,5,leit,1,7 3,1,leit,0,11 3,2,o,0,0 3,4,leit,0,2 4,2,leit,1,7 4,4,o,0,9 5,2,leit,0,2 5,4,o,0,4 5,5,gleit,0,5 6,2,o,0,9 6,4,leit,0,11 6,5,o,0,0"
    },
    {
     "rolle": "1",
     "punkte": "1,2,o,0,9 1,4,o,0,11 1,5,akk,1,0 2,2,akk,0,4 2,3,o,0,5 2,5,akk,0,7 3,1,o,0,11 3,2,akk,1,0 3,4,o,0,2 4,2,akk,0,7 4,4,o,0,9 5,2,o,0,2 5,4,akk,0,4 5,5,o,0,5 6,2,o,0,9 6,4,o,0,11 6,5,akk,1,0"
    }
   ]
  }
 },
 "362": {
  "A": {
   "quelle": "3m7b5 67 2m A Form Griffbild",
   "bilder": [
    {
     "rolle": "3m7b5",
     "punkte": "1,2,o,0,9 1,3,orange,0,10 1,4,gelb,0,11 1,5,o,0,0 2,2,gelb,1,4 2,3,o,0,5 2,5,gelb,0,7 3,1,gelb,0,11 3,2,o,0,0 3,4,gelb,0,2 4,2,gelb,0,7 4,4,o,0,9 4,5,orange,0,10 5,2,gelb,0,2 5,4,gelb,1,4 5,5,o,0,5 6,2,o,0,9 6,3,orange,0,10 6,4,gelb,0,11 6,5,o,0,0"
    },
    {
     "rolle": "67",
     "punkte": "1,2,leit,1,9 1,4,o,0,11 1,5,grau,0,0 2,2,leit,0,4 2,3,o,0,5 2,5,gleit,0,7 3,1,o,0,11 3,2,grau,0,0 3,3,orange,0,1 3,4,o,0,2 4,2,gleit,0,7 4,4,leit,1,9 5,1,orange,0,1 5,2,o,0,2 5,4,leit,0,4 5,5,o,0,5 6,2,leit,1,9 6,4,o,0,11 6,5,grau,0,0"
    },
    {
     "rolle": "2m",
     "punkte": "1,2,gleit,0,9 1,4,o,0,11 1,5,gleit,0,0 2,2,o,0,4 2,3,gleit,0,5 2,5,o,0,7 3,1,o,0,11 3,2,o,0,0 3,4,gleit,1,2 4,2,o,0,7 4,4,gleit,0,9 5,2,gleit,1,2 5,4,o,0,4 5,5,gleit,0,5 6,2,gleit,0,9 6,4,o,0,11 6,5,gleit,0,0"
    }
   ]
  },
  "D": {
   "quelle": "3m7b5 67 2m D Form Griffbild",
   "bilder": [
    {
     "rolle": "3m7b5",
     "punkte": "1,1,gelb,1,4 1,2,o,0,5 1,4,gelb,0,7 2,1,gelb,0,11 2,2,o,0,0 2,4,gelb,0,2 3,1,gelb,0,7 3,3,o,0,9 3,4,orange,0,10 4,1,gelb,0,2 4,3,gelb,1,4 4,4,o,0,5 5,1,o,0,9 5,2,orange,0,10 5,3,gelb,0,11 5,4,o,0,0 6,1,gelb,1,4 6,2,o,0,5 6,4,gelb,0,7"
    },
    {
     "rolle": "67",
     "punkte": "1,2,leit,0,4 1,3,o,0,5 1,5,gleit,0,7 2,2,o,0,11 2,3,grau,0,0 2,4,orange,0,1 2,5,o,0,2 3,2,gleit,0,7 3,4,leit,1,9 4,1,orange,0,1 4,2,o,0,2 4,4,leit,0,4 4,5,o,0,5 5,2,leit,1,9 5,4,o,0,11 5,5,grau,0,0 6,2,leit,0,4 6,3,o,0,5 6,5,gleit,0,7"
    },
    {
     "rolle": "2m",
     "punkte": "1,1,o,0,4 1,2,gleit,0,5 1,4,o,0,7 2,1,o,0,11 2,2,o,0,0 2,4,gleit,1,2 3,1,o,0,7 3,3,gleit,0,9 4,1,gleit,1,2 4,3,o,0,4 4,4,gleit,0,5 5,1,gleit,0,9 5,3,o,0,11 5,4,o,0,0 6,1,o,0,4 6,2,gleit,0,5 6,4,o,0,7"
    }
   ]
  },
  "E": {
   "quelle": "3m7b5 67 2m E Form Griffbild",
   "bilder": [
    {
     "rolle": "3m7b5",
     "punkte": "1,2,gelb,0,2 1,4,gelb,1,4 1,5,o,0,5 2,2,o,0,9 2,3,orange,0,10 2,4,gelb,0,11 2,5,o,0,0 3,1,gelb,1,4 3,2,o,0,5 3,4,o,0,7 4,1,gelb,0,11 4,2,o,0,0 4,4,gelb,0,2 5,2,gelb,0,7 5,4,o,0,9 5,5,orange,0,10 6,2,gelb,0,2 6,4,gelb,1,4 6,5,o,0,5"
    },
    {
     "rolle": "67",
     "punkte": "1,1,orange,0,1 1,2,o,0,2 1,4,leit,0,4 1,5,o,0,5 2,2,leit,1,9 2,4,o,0,11 2,5,grau,0,0 3,1,leit,0,4 3,2,o,0,5 3,4,gleit,0,7 4,1,o,0,11 4,2,grau,0,0 4,3,orange,0,1 4,4,o,0,2 5,2,gleit,0,7 5,4,leit,1,9 6,2,o,0,2 6,4,leit,0,4 6,5,o,0,5"
    },
    {
     "rolle": "2m",
     "punkte": "1,2,gleit,1,2 1,4,o,0,4 1,5,gleit,0,5 2,2,gleit,0,9 2,4,o,0,11 2,5,o,0,0 3,1,o,0,4 3,2,gleit,0,5 3,4,o,0,7 4,1,o,0,11 4,2,o,0,0 4,4,gleit,1,2 5,2,o,0,7 5,4,gleit,0,9 6,2,gleit,1,2 6,4,o,0,4 6,5,gleit,0,5"
    }
   ]
  }
 },
 "736": {
  "Am": {
   "quelle": "7m7b5 3 6m Kadenz Ziel Am Form",
   "bilder": [
    {
     "rolle": "7m7b5",
     "punkte": "1,1,o,0,4 1,2,gelb,0,5 1,4,o,0,7 2,1,gelb,1,11 2,2,o,0,0 2,4,gelb,0,2 3,1,o,0,7 3,3,gelb,0,9 4,1,gelb,0,2 4,3,o,0,4 4,4,gelb,0,5 5,1,gelb,0,9 5,3,gelb,1,11 5,4,o,0,0 6,1,o,0,4 6,2,gelb,0,5 6,4,o,0,7"
    },
    {
     "rolle": "37",
     "punkte": "1,2,leit,1,4 1,3,o,0,5 1,5,grau,0,7 2,2,leit,0,11 2,3,o,0,0 2,5,gleit,0,2 3,2,grau,0,7 3,3,orange,0,8 3,4,o,0,9 4,2,gleit,0,2 4,4,leit,1,4 4,5,o,0,5 5,1,orange,0,8 5,2,o,0,9 5,4,leit,0,11 5,5,o,0,0 6,2,leit,1,4 6,3,o,0,5 6,5,grau,0,7"
    },
    {
     "rolle": "6m",
     "punkte": "1,1,akk,0,4 1,2,o,0,5 1,4,akk,0,7 2,1,o,0,11 2,2,akk,0,0 2,4,o,0,2 3,1,o,0,7 3,3,akk,1,9 4,1,o,0,2 4,3,akk,0,4 4,4,o,0,5 5,1,akk,1,9 5,3,o,0,11 5,4,akk,0,0 6,1,akk,0,4 6,2,o,0,5 6,4,akk,0,7"
    },
    {
     "rolle": "37 vermindert",
     "punkte": "1,2,leit,1,4 1,3,tuerkis,0,5 1,5,grau,0,7 2,2,tuerkis,0,11 2,3,o,0,0 2,5,tuerkis,0,2 3,2,grau,0,7 3,3,tuerkis,0,8 3,4,o,0,9 4,2,tuerkis,0,2 4,4,leit,1,4 4,5,tuerkis,0,5 5,1,tuerkis,0,8 5,2,o,0,9 5,4,tuerkis,0,11 5,5,o,0,0 6,2,leit,1,4 6,3,tuerkis,0,5 6,5,grau,0,7"
    }
   ]
  },
  "Cm": {
   "quelle": "7m7b5 3 6m Cm Form",
   "bilder": [
    {
     "rolle": "7m7b5",
     "punkte": "1,2,gelb,0,2 1,4,o,0,4 1,5,gelb,0,5 2,2,gelb,0,9 2,4,gelb,1,11 2,5,o,0,0 3,1,o,0,4 3,2,gelb,0,5 3,4,o,0,7 4,1,gelb,1,11 4,2,o,0,0 4,4,gelb,0,2 5,2,o,0,7 5,4,gelb,0,9 6,2,gelb,0,2 6,4,o,0,4 6,5,gelb,0,5"
    },
    {
     "rolle": "37",
     "punkte": "1,2,gleit,0,2 1,4,leit,1,4 1,5,o,0,5 2,1,orange,0,8 2,2,o,0,9 2,4,leit,0,11 2,5,o,0,0 3,1,leit,1,4 3,2,o,0,5 3,4,grau,0,7 4,1,leit,0,11 4,2,o,0,0 4,4,gleit,0,2 5,2,grau,0,7 5,3,orange,0,8 5,4,o,0,9 6,2,gleit,0,2 6,4,leit,1,4 6,5,o,0,5"
    },
    {
     "rolle": "6m",
     "punkte": "1,2,o,0,2 1,4,akk,0,4 1,5,o,0,5 2,2,akk,1,9 2,4,o,0,11 2,5,akk,0,0 3,1,akk,0,4 3,2,o,0,5 3,4,o,0,7 4,1,o,0,11 4,2,akk,0,0 4,4,o,0,2 5,2,o,0,7 5,4,akk,1,9 6,2,o,0,2 6,4,akk,0,4 6,5,o,0,5"
    },
    {
     "rolle": "37 vermindert",
     "punkte": "1,2,tuerkis,0,2 1,4,leit,1,4 1,5,tuerkis,0,5 2,1,tuerkis,0,8 2,2,o,0,9 2,4,tuerkis,0,11 2,5,o,0,0 3,1,leit,1,4 3,2,tuerkis,0,5 3,4,grau,0,7 4,1,tuerkis,0,11 4,4,tuerkis,0,2 5,2,grau,0,7 5,3,tuerkis,0,8 5,4,o,0,9 6,2,tuerkis,0,2 6,4,leit,1,4 6,5,tuerkis,0,5"
    }
   ]
  },
  "Dm": {
   "quelle": "7m7b5 3 6m Dm Form",
   "bilder": [
    {
     "rolle": "7m7b5",
     "punkte": "1,1,gelb,1,11 1,2,o,0,0 1,4,gelb,0,2 2,2,o,0,7 2,4,gelb,0,9 3,1,gelb,0,2 3,3,o,0,4 3,4,gelb,0,5 4,1,gelb,0,9 4,3,gelb,1,11 4,4,o,0,0 5,1,o,0,4 5,2,gelb,0,5 5,4,o,0,7 6,1,gelb,1,11 6,2,o,0,0 6,4,gelb,0,2"
    },
    {
     "rolle": "37",
     "punkte": "1,2,leit,0,11 1,3,o,0,0 1,5,gleit,0,2 2,3,grau,0,7 2,4,orange,0,8 2,5,o,0,9 3,2,gleit,0,2 3,4,leit,1,4 3,5,o,0,5 4,1,orange,0,8 4,2,o,0,9 4,4,leit,0,11 4,5,o,0,0 5,2,leit,1,4 5,3,o,0,5 5,5,grau,0,7 6,2,leit,0,11 6,3,o,0,0 6,5,gleit,0,2"
    },
    {
     "rolle": "6m",
     "punkte": "1,1,o,0,11 1,2,akk,0,0 1,4,o,0,2 2,2,o,0,7 2,4,akk,1,9 3,1,o,0,2 3,3,akk,0,4 3,4,o,0,5 4,1,akk,1,9 4,3,o,0,11 4,4,akk,0,0 5,1,akk,0,4 5,2,o,0,5 5,4,o,0,7 6,1,o,0,11 6,2,akk,0,0 6,4,o,0,2"
    },
    {
     "rolle": "37 vermindert",
     "punkte": "1,2,tuerkis,0,11 1,3,o,0,0 1,5,tuerkis,0,2 2,3,grau,0,7 2,4,tuerkis,0,8 2,5,o,0,9 3,2,tuerkis,0,2 3,4,leit,1,4 3,5,tuerkis,0,5 4,1,tuerkis,0,8 4,2,o,0,9 4,4,tuerkis,0,11 4,5,o,0,0 5,2,leit,1,4 5,3,tuerkis,0,5 5,5,grau,0,7 6,2,tuerkis,0,11 6,3,o,0,0 6,5,tuerkis,0,2"
    }
   ]
  },
  "Em": {
   "quelle": "7m7b5 3 6m Kadenz Ziel Em Form",
   "bilder": [
    {
     "rolle": "7m7b5",
     "punkte": "1,2,gelb,0,9 1,4,gelb,0,11 1,5,o,0,0 2,2,o,0,4 2,3,gelb,0,5 2,5,o,0,7 3,1,gelb,0,11 3,2,o,0,0 3,4,gelb,0,2 4,2,o,0,7 4,4,gelb,0,9 5,2,gelb,0,2 5,4,o,0,4 5,5,gelb,0,5 6,2,o,0,9 6,4,gelb,0,11 6,5,o,0,0"
    },
    {
     "rolle": "37",
     "punkte": "1,1,orange,0,8 1,2,o,0,9 1,4,leit,0,11 1,5,o,0,0 2,2,leit,1,4 2,3,o,0,5 2,5,grau,0,7 3,1,leit,0,11 3,2,o,0,0 3,4,gleit,0,2 4,2,grau,0,7 4,3,orange,0,8 4,4,o,0,9 5,2,gleit,0,2 5,4,leit,1,4 5,5,o,0,5 6,2,o,0,9 6,4,leit,0,11 6,5,o,0,0"
    },
    {
     "rolle": "6m",
     "punkte": "1,2,akk,1,9 1,4,o,0,11 1,5,akk,0,0 2,2,akk,0,4 2,3,o,0,5 2,5,akk,0,7 3,1,o,0,11 3,2,akk,0,0 3,4,o,0,2 4,2,akk,0,7 4,4,akk,1,9 5,2,o,0,2 5,4,akk,0,4 5,5,o,0,5 6,2,akk,1,9 6,4,o,0,11 6,5,akk,0,0"
    },
    {
     "rolle": "37 vermindert",
     "punkte": "1,1,tuerkis,0,8 1,2,o,0,9 1,4,tuerkis,0,11 1,5,o,0,0 2,2,leit,1,4 2,3,tuerkis,0,5 2,5,grau,0,7 3,1,tuerkis,0,11 3,2,o,0,0 3,4,tuerkis,0,2 4,2,grau,0,7 4,3,tuerkis,0,8 4,4,o,0,9 5,2,tuerkis,0,2 5,4,leit,1,4 5,5,tuerkis,0,5 6,2,o,0,9 6,4,tuerkis,0,11 6,5,o,0,0"
    }
   ]
  },
  "Gm": {
   "quelle": "7m7b5 3 6m Gm Form",
   "bilder": [
    {
     "rolle": "7m7b5",
     "punkte": "1,2,o,0,7 1,4,gelb,0,9 2,2,gelb,0,2 2,4,o,0,4 2,5,gelb,0,5 3,1,gelb,0,9 3,3,gelb,1,11 3,4,gelb,0,0 4,1,o,0,4 4,2,gelb,0,5 4,4,o,0,7 5,1,gelb,1,11 5,2,o,0,0 5,4,gelb,0,2 6,2,o,0,7 6,4,gelb,0,9"
    },
    {
     "rolle": "37",
     "punkte": "1,3,grau,0,7 1,4,orange,0,8 1,5,o,0,9 2,3,gleit,0,2 2,5,leit,1,4 2,6,o,0,5 3,1,orange,0,8 3,2,o,0,9 3,4,leit,0,11 3,5,o,0,0 4,2,leit,1,4 4,3,o,0,5 4,5,grau,0,7 4,6,orange,0,8 5,2,leit,0,11 5,3,o,0,0 5,5,gleit,0,2 6,3,grau,0,7 6,4,orange,0,8 6,5,o,0,9"
    },
    {
     "rolle": "6m",
     "punkte": "1,2,o,0,7 1,4,akk,1,9 2,4,akk,0,4 2,5,o,0,5 3,1,akk,1,9 3,3,o,0,11 3,4,akk,0,0 4,1,akk,0,4 4,2,o,0,5 4,4,o,0,7 5,1,o,0,11 5,2,akk,0,0 5,4,o,0,2 6,2,o,0,7 6,4,akk,1,9"
    },
    {
     "rolle": "37 vermindert",
     "punkte": "1,2,grau,0,7 1,3,tuerkis,0,8 1,4,o,0,9 2,2,tuerkis,0,2 2,4,leit,1,4 2,5,tuerkis,0,5 3,1,o,0,9 3,3,tuerkis,0,11 3,4,o,0,0 4,1,leit,1,4 4,2,tuerkis,0,5 4,4,grau,0,7 4,5,tuerkis,0,8 5,1,tuerkis,0,11 5,4,tuerkis,0,2 6,2,grau,0,7 6,3,tuerkis,0,8 6,4,o,0,9"
    }
   ]
  }
 }
};
if (typeof module !== "undefined") module.exports = KADENZ_VORLAGEN;
