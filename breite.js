// Im Kopf von blatt.html: beschriebene Blätter auf schmalen Geräten gleich ganz zeigen (handschrift.js)
if (/bau=1/.test(location.hash) && /schreiben=1|hand(=|%3D)/.test(location.hash) && innerWidth < 830) document.querySelector("meta[name=viewport]").content = "width=830";
