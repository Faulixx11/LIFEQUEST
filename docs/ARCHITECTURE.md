# Architektur

world.js steuert Eingabe und Renderer der Fantasywelt. wilds.js lädt anhand des Seeds 32-Meter-Zellen. field.js koppelt Funde und Gegner an die aktive Umgebung. book.js, fauna.js, grand.js und economy.js teilen das Spielstandsobjekt. Version 4 überführt alte Heimatstände nach Greenhaven.

`build.mjs` bündelt die Module und das CSS in eine eigenständig startbare HTML-Datei. Icons, Manifest und Service Worker werden relativ aufgelöst. Die Cache-Kennung hängt von Spiel, Manifest, Icons und Worker ab. Der Worker lädt beim Einrichten diese Dateien neu und verwaltet Caches mit dem Präfix lifequest-.

`main.js` orchestriert Menüs, Routing, Zustandsprüfung und automatische Sicherung. `archive.js` vergleicht bei jedem Schreibzugriff die zuletzt gelesene Revision mit dem aktuellen Stand in IndexedDB. Ein konkurrierender Tab muss seinen Stand exportieren und neu laden. Die Slots current, backup und previous dienen dem aktuellen Spiel, der manuellen Sicherung und dem Stand vor dem letzten Import. Bei der Übernahme liest LIFEQUEST bei fehlendem IndexedDB-Eintrag den alten Wert lifequest-v1. Der JSON-Import ist auf 64 MiB beschränkt. Fotos bleiben Teil desselben Dokuments.

`reality.js` verwaltet Belohnungsregeln und RPG-Menüs. `activity.js` trennt Einträge von Bonusansprüchen. `activity-ui.js` verwendet dieselben Regeln für Direktzugriff und Welt. Der Schnellzugriff initialisiert den WebGL-Renderer erst beim Wechsel ins Spiel. Three.js ist im gemeinsamen Download enthalten.

`world.js` verwaltet die Fantasywelt. `field.js` wechselt die Fantasy-Szenen. `journey.js` kapselt die regionalen Kapitel, `frontier.js` und `green.js` die Außenwelten, `temple.js` die Dungeons. `battle.js` trennt Treffer, Gegnerverhalten und Zauber vom Kampagnenabschluss. `forge.js` enthält Gegenstände, Klassen und Setregeln. `treasury.js` betreibt einen eigenen Renderer während der Schatzansicht. `score.js` erzeugt Klang und Musik mit Web Audio.
