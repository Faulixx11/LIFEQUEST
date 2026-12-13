# LIFEQUEST

Ein deutschsprachiges 3D-Inselspiel für eigene Erlebnisse. Du steuerst deinen Avatar, nimmst eine Quest an, erledigst sie außerhalb des Spiels und bestätigst sie selbst. Mit Holz, Stein und Spielmünzen baust du deine Insel aus. Auch Ausruhen zählt.

## Spielen

Die Datei `dist/index.html` aus dem Produktionsbuild lässt sich in einem aktuellen Browser mit WebGL 2 direkt öffnen. Die HTML-Datei enthält das Spiel und seine 3D-Engine. Ein Webserver ist dafür optional.

1. Oben links bearbeitest du deinen Namen, die Insel, Interessen und dein Outfit. Die Startwerte Alex und Sonnenbucht sind frei gewählt.
2. Klicke auf „Eine Insel für dich“. Bestätige erst nach der echten Aktivität. Für den ersten Abschluss erhältst du 30 XP, 24 Münzen, zwei Holz und einen Stein. Damit blüht die erste Wiese auf.
3. Über „Bauen“ und „Details“ kannst du dein Zuhause ausbauen, benennen oder betreten. Im Rucksack findest du den Inselladen, deine Möbel und Fundstücke.
4. Über „Abenteuer“ filterst du Ideen nach Zeit, Energie und Interessen. Unter „Quests“ kannst du eigene Aufgaben und Lebensbereiche anlegen. „Woche“ enthält Termine und Tagesplanung.
5. Menü und Einstellungen öffnen Erinnerungen, Fotos, Fähigkeiten, eigene Figuren, Projekte und Sicherungen.

| Bedienung | Funktion |
| --- | --- |
| WASD, Pfeile, Joystick oder auf den Boden tippen | Gehen |
| Umschalt halten | Rennen |
| Maus oder Finger ziehen, Q und E | Kamera drehen |
| Mausrad oder zwei Finger | Zoomen |
| F, Leertaste oder Aktionstaste | Interagieren oder sitzen |
| M, J, B | Karte, Quests, Bauen |
| Esc | Zurück oder abbrechen |
| Im Baumodus tippen, dann drehen und platzieren | Position wählen und bestätigen |

## Lokale Daten

Kein Spielkonto, keine Telemetrie, keine KI-API und keine externen Spielinhalte. Spielstände liegen im lokalen Browserspeicher. Verschiedene Geräte, Browser, lokale Dateipfade und die Webversion können unterschiedliche Spielstände verwenden. Auch andere Seiten desselben Web-Ursprungs können grundsätzlich auf dessen lokalen Speicher zugreifen. Verwende Spitznamen und speichere keine vertraulichen Angaben. Fotos werden verkleinert. Die Speicherkapazität ist begrenzt.

Unter Einstellungen gibt es eine lokale Sicherung und JSON-Export und -Import. Exportiere regelmäßig, vor einem Browserwechsel und besonders vor dem Löschen von Browserdaten. Der Export enthält deine Einträge und Fotos. Lege ihn privat ab. Eine lokale Sicherung allein schützt nicht vor dem Löschen der Browserdaten. Die Datenstruktur hat Version 1. Beim Laden werden fehlende optionale Felder ergänzt. Fremde Versionen werden abgelehnt.

## Entwickeln und installieren

Mit Node.js 22 oder neuer im Projektordner `npm ci`, dann `npm run build` und `npm start` ausführen. Die lokale Webversion läuft unter <http://127.0.0.1:4187/>. Mit Strg+C beendest du den Server. Das Build bündelt die ES-Module, Three.js und CSS und legt die installierbare Webversion in `dist/` ab. Three.js steht unter der MIT-Lizenz, die Lizenz liegt dem Build bei.

Für GitHub Pages unter Settings → Pages die Quelle GitHub Actions wählen. Der Workflow in `.github/workflows/pages.yml` baut bei einem Push auf main oder bei manuellem Start. Relative Pfade erlauben den Betrieb unter einem Projektpfad. Nach dem ersten erfolgreichen Online-Aufruf und der Einrichtung des Service Workers funktioniert die Webversion auch offline. In Chrome oder Edge über das Browsermenü als App installieren. Bei direktem Öffnen der lokalen Datei stehen Service Worker und Installation nicht zur Verfügung.

## Umfang und Grenzen

* 504 Katalogaufgaben in 21 Kategorien, davon 105 Challenges, dazu 20 erzählte Kapitel und zwölf Bewohneraufträge. Die Aufgaben werden selbst bestätigt. Kein Punktabzug bei Pausen.
* 100 Spiellevel, zehn Inselstufen, acht Entdeckungsorte neben dem Dorfplatz, vier einzeln betretbare Wohnräume, neun Gebäudetypen mit je fünf Stufen. Die Insel wächst durch XP. Neue Gebäude errichtest du separat.
* 25 Objektmodelle mit je acht Farbvarianten. Der Laden hat damit 200 Kombinationen. Inventar und Dekoration sind lokal. Die letzte Platzierung kann innerhalb der Sitzung rückgängig gemacht werden.
* Eigene Figuren sind virtuelle Darstellungen. Ihre Dialoge kommen vom Nutzer. Es gibt keine Beziehungswerte.
* Prozedurale Modelle, gebündelte Geometrien, weiche Schatten ab mittlerer Qualität, Wasser, Wetter, Jahreszeiten, Bewegung und kurze Geräusche. Die Voreinstellung ist ein sonniger Sommertag. „Auto“ orientiert sich an der lokalen Uhr und am Kalender. Wetter wird simuliert.
* NPCs nutzen einfache Wege und Pausen. Beim Klicken auf ein Ziel werden Hindernisse nicht automatisch umgangen. Bei ungünstiger Sicht die Kamera drehen. Einrichtungen außer dem Wohnhaus öffnen Ortsmenüs. Steg-Deko ersetzt keine begehbare Verbindung zur Nachbarinsel. Diese öffnet sich auf Inselstufe 6.
* Für eine nächste Version bieten sich eine größere Fotodatenbank mit IndexedDB, komplexere Tagesabläufe, zusätzliche Innenräume, eigene Minispiele und weitere Tests auf Android-Geräten an. Es gibt keine Hintergrundmusik oder Cloud-Synchronisation.

## Quellcode

`src/main.js` enthält Spielregeln, Menüs und Speicherlogik. `world.js` verwaltet Szene, Bewegung und Interaktionen. `models.js` und `items.js` erzeugen Modelle. `quests.js` enthält den Offline-Katalog und die Auswahlregeln. `life.js` enthält persönliche Funktionen und Bewohner. Der Build benötigt nur Three.js und esbuild.

