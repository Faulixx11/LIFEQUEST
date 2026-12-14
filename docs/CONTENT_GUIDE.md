# Inhalte ergänzen

In wilds.js Biome, Fundorte und Zugangsbedingungen abstimmen. Neue Arten brauchen Geometrie und Verhalten in battle.js sowie Angaben im Bestiarium in fauna.js. Für neue Tauschaktionen zuerst die Bestandsprüfung in economy.js testen.

Bestehende IDs und die Reihenfolge der ursprünglichen Kategorien und Truhen erhalten. Neue eigenständige Abenteuer in `src/quests.js` mit stabilem Schlüssel, bestehender Kategorie, Zeit, Aufgabe, überprüfbarem Ergebnis und Material eintragen. Prüfen, ob eine Aufgabe alleine möglich ist, ob gemeinsame Aktivitäten freiwillig bleiben und ob eine Alternative ohne Anschaffungen sinnvoll ist.

In `src/voyages.js` hat jede Kampagne eine ID und pro Etappe zwei Auswahlmöglichkeiten. In der Oberfläche lassen sich eigene Kampagnen mit zwei bis zwölf Zeilen anlegen. Den Abschluss und das erneute Öffnen nach einem Neustart testen.

Regionen benötigen Kapiteldefinition, Zugangsbedingung, Gelände, sichere Spawnpositionen, Rätsel, Hüterverhalten und eine registrierte Belohnung. Dabei Zonenprüfung und Migration in main.js, Karte, Musik und Tests ergänzen. Einträge aus `forge.js` auf Ausrüstungsplatz, Modell, Kosten, Setboni und Duplikate testen. Vor dem Veröffentlichen `npm test` und `npm run build` ausführen.


## Quest-Pakete

Neue Pakete in `src/content/quest-packs/` als eigenständige Module ablegen. Ein Paket exportiert Zeilen `[id, cat, min, title, desc, goal, materials?, social?]` wie die bestehenden Expeditionen. IDs sind global eindeutig und bleiben stabil; die Spiel-ID erhält das Präfix `infinity-`. Nur bestehende Kategorien verwenden. Der Integrator registriert das Paket in `index.js`. Der Katalogtest überprüft IDs, Referenzen, Felder und die dokumentierte Menge. Neue Inhalte nicht in gemeinsamen Dateien parallel registrieren.
