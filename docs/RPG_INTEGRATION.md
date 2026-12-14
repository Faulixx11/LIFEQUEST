# RPG · Übergabe an Integration (Issue #6)

## Lieferumfang
- 52 schmiedbare Ausrüstungsstücke in 13 regionalen Familien, 13 dreiteilige Sets, sechs einmalige legendäre Chronikgegenstände. Bestehende IDs und Grundmaterialien bleiben unverändert.
- 12 regionale Zusatzmaterialien, 22 zusätzliche Lagerrezepte und 13 alternative Schmuckrezepte (inklusive vier virtueller Vorräte und alternativer Essenz-/Siegelwege), 13 regionale Handelsangebote, vier zusätzliche Artefakte und neun Werkstatttalente mit Voraussetzungen und echten Wirtschaftseffekten.
- Chroniktruhen: Stufen 10/25/45/70/100/150 plus kumulative Schatzpunkte. Feste Beute, kein Verbrauch der Punkte, keine Fristen, kein Echtgeld.
- Das bestehende Levelsystem (150), die zehn Klassen und zwölf Kampftalente werden nicht überschrieben; die Werkstattbäume ergänzen sie. Die neuen Gegenstände sind über die bestehende Ausrüstung/Schmiede sichtbar und ihre Attributboni wirken über stats/activeSets. Chronik erreichbar über die vorhandenen Wirtschaftspanels.
- Neue Pack-Zähler und boolesche Artefaktflags werden durch initEconomy additiv initialisiert; die bestehenden Aktivitäts-Snapshots erfassen beide Objekte bereits. Keine Save-Version geändert. Forward-Kompatibilität mit älteren Programmversionen ist nicht zugesichert.

## Integrationsauftrag an CEO
1. PR einzeln gegen main und parallele WORLD/CAMPAIGN/QUALITY-Änderungen prüfen. RPG-Dateien bleiben im eigenen Bereich.
2. Optional die bereits funktionierende Route `chronicle` in den zentralen Buch-/HUD-Navigationen und im alten Tresor verlinken; keine alten Truhenindizes ändern.
3. Neue Ausrüstung nutzt bestehende generische 3D-Modelle; individuelle Modelle/Farben und neue Kampfklassen/aktive Fähigkeiten benötigen Abstimmung mit CREATURES/INTERFACE. Keine eigenen Modelle oder Animationen als fertig zählen.
4. WORLD kann neue Rohstoff-Fundpunkte aus regionalMaterials einbinden; derzeit existieren garantierte Lagerkonvertierungen, alternative Set-Siegel-Rezepte und Händler als alternative Zugänge. Die Regionen müssen weiterhin über den bestehenden Reisefortschritt freigeschaltet werden.
5. Die Chronik setzt Level UND Schatzpunkte voraus. Beide können durch die bestehenden realen und virtuellen Belohnungen erworben werden; reine virtuelle Langzeitprogression benötigt einen integrierten Spieltest und ggf. weitere virtuelle XP-/Schatzpunktquellen durch CAMPAIGN.
6. Langzeitbalance ist eine Entwurfshypothese: neue Familien kosten 17–53 Essenz je Stück vor Rabatten, Attributwerte bleiben in der Größenordnung vorhandener Ausrüstung. Gegenstandsoptik, vollständiger Spieldurchlauf, mobile Bedienung und Langzeitökonomie sind noch zu prüfen.

## Prüfungen
`npm test` (inklusive tests/rpg-expansion.test.js) und `npm run build` sind die Abnahmekriterien. CI läuft über vorhandene PR- und Branch-Workflows. Siehe PR für tatsächliche Ergebnisse.
