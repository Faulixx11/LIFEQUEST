# GAMEPLAY #20 – Etappe 3: lebendiges lokales Ökosystem

Fortsetzung auf dem bereits offenen Gameplay-PR #49. Die Basis bleibt main 0350a17; kein konkurrierender PR für battle/fauna.

## Inhalt und Spielwirkung

Alle 20 vorhandenen Feldarten erhalten ein Sozialprofil: Lichtungsgemeinschaft, Schwarm, Wache, Weggemeinschaft oder Einzelgänger. In einem lokalen Umkreis von 5,8 m können kompatible, tatsächlich gleichzeitig geladene Wesen desselben Habitats miteinander agieren. Vier unterschiedliche gemeinsame Aktivitäten und gemeinsames Ruhen entstehen aus den vorhandenen Klima-/Tageszeit-Routinen. Nah beieinander stehende Wesen machen einander Platz. Das gilt auch für verschiedene Arten; Einzelgänger schließen sich keiner Gruppe an. Der Avatar hat bei Beobachtung oder unmittelbarer Neugier Vorrang.

Das Modul verwendet Momentaufnahmen vor der Bewegungsaktualisierung und ein Raster aus 6-m-Zellen. Es fragt nur die Nachbarzellen ab. Der Spawnanker bleibt unverändert, Bewegungsziel und Geschwindigkeit sind begrenzt. Es entstehen keine zusätzlichen Spawns, keine persistenten Tiergruppen, kein neuer Save-Schlüssel, keine Ressourcen und keine neuen Belohnungen. Aktive Prüfungen, Dungeons und unsichtbare Akteure werden nicht in die soziale Simulation einbezogen. Gemeinsame Aktivitäten erscheinen im vorhandenen Zielstatus und können in bestehenden Feldnotizen gespeichert werden. Das Bestiarium zeigt das artspezifische Sozialprofil.

Sicherheit gegen unerwartete automatische Begegnungen: auch bei achsenweise blockierter Bewegung wird die tatsächliche Endposition gegen Heimatgrenze und Begegnungsradius geprüft; unzulässige Schritte werden auf die vorherige gültige Position zurückgesetzt. Vorhandene Story- und Kollisionsregeln bleiben beim WORLD-/INTEGRATION-Team.

## Integration und Abnahme

Nur CREATURES-Dateien und neue eigene Tests/Dokumentation. Keine neue zentrale Registrierung, kein neuer Provider. Der vorherige Orvyn- und Fundstellenvertrag gilt unverändert. `wildlifeRoutines(entries)` ist eine reine lokale Funktion; `battle.update` verwendet ihre Ergebnisse direkt für die tatsächlich existierenden 3D-Akteure.

Testdatei `tests/gameplay-social.test.js`: vier Gruppenaktivitäten, gemeinsame Ruhe, Abstandsverhalten, deterministische Entscheidung unabhängig von Update-Reihenfolge, Trennung nach Habitat und Höhe, 600 weit getrennte Rasterakteure, tatsächliches Verhalten in einer Three.js-Szene, Unload, Kollisionsgrenzen und Feldnotiz-Roundtrip. Reale Browser-/Touch-Performance und visuelle Verständlichkeit bleiben offen; Reichweiten und Sozialprofile sind erste Balanceannahmen. Das Raster ist keine harte Laufzeitgarantie für extrem dicht gepackte Akteure.

## Nächste Etappe

CEO: bisherigen PR #49 samt allen Commits prüfen. WORLD: reale Häufigkeit gemeinsamer Wesen in der gestreamten Welt evaluieren, ohne künstliche Spawns durch GAMEPLAY. Danach G4/G6: lesbare virtuelle Prüfungsrückmeldungen und Zugänglichkeit unter realer Kamerasteuerung, Integration der Fundstellenführung sowie Browser-/Touch-Abnahme. Kein G1–G6-Gesamtabschluss.
