# Architektur

world.js steuert Eingabe und Renderer der Fantasywelt. wilds.js lädt anhand des Seeds 32-Meter-Zellen. field.js koppelt Funde und Gegner an die aktive Umgebung. book.js, fauna.js, grand.js und economy.js teilen das Spielstandsobjekt. Version 5 übernimmt alte Heimatstände und überträgt die bisherigen lokalen Außenpositionen in den Atlas.

`build.mjs` bündelt die Module und das CSS in eine eigenständig startbare HTML-Datei. Icons, Manifest und Service Worker werden relativ aufgelöst. Die Cache-Kennung hängt von Spiel, Manifest, Icons und Worker ab. Der Worker lädt beim Einrichten diese Dateien neu und verwaltet Caches mit dem Präfix lifequest-.

`main.js` orchestriert Menüs, Routing, Zustandsprüfung und automatische Sicherung. `archive.js` vergleicht bei jedem Schreibzugriff die zuletzt gelesene Revision mit dem aktuellen Stand in IndexedDB. Ein konkurrierender Tab muss seinen Stand exportieren und neu laden. Die Slots current, backup und previous dienen dem aktuellen Spiel, der manuellen Sicherung und dem Stand vor dem letzten Import. Bei der Übernahme liest LIFEQUEST bei fehlendem IndexedDB-Eintrag den alten Wert lifequest-v1. Der JSON-Import ist auf 64 MiB beschränkt. Fotos bleiben Teil desselben Dokuments.

`reality.js` verwaltet Belohnungsregeln und RPG-Menüs. `activity.js` trennt Einträge von Bonusansprüchen. `activity-ui.js` verwendet dieselben Regeln für Direktzugriff und Welt. Der Schnellzugriff initialisiert den WebGL-Renderer erst beim Wechsel ins Spiel. Three.js ist im gemeinsamen Download enthalten.

`world.js` verwaltet die Fantasywelt. `field.js` wechselt die Fantasy-Szenen. `journey.js` kapselt die regionalen Kapitel, `green.js` die einzige Außenwelt, `temple.js` die Dungeons. `battle.js` trennt Treffer, Gegnerverhalten und Zauber vom Kampagnenabschluss. `forge.js` enthält Gegenstände, Klassen und Setregeln. `treasury.js` betreibt einen eigenen Renderer während der Schatzansicht. `score.js` erzeugt Klang und Musik mit Web Audio.


## Integration des Kontinents

`zone=green` bezeichnet die ganze Außenwelt. `currentPlace` leitet den tatsächlichen Kapitelort aus der Weltposition und den festen Ankern ab. Der Name eines prozeduralen Bioms löst keine Kapitelinteraktion aus. Die alten Außenmodelle in `frontier.js` dienen nur dem Kompatibilitätstest. Ein Wechsel zwischen Orten erhält die Szene und die aktive Umgebung lädt nahe Zellen nach. Eine Änderung der Grafikoptionen kann einen Neuaufbau auslösen.

`continent-map.js` stellt das Straßennetz samt Nebenwegen dar. Die lokale Wegführung wählt einen der beiden möglichen Hauptwege und kontrolliert den nächsten Abschnitt anhand der echten Kollisionsabfrage. `trials.js` enthält Voraussetzungen und Belohnungen. Die laufende Prüfung ist an die konkret erzeugten Gegnerobjekte gebunden. Nur erlangte Siege und Truhenentscheidungen werden gespeichert. Die Routinen für Reisevorräte laufen über die normale Buchung mit Korrekturmöglichkeit.
