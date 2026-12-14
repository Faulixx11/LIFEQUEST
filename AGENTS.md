# LIFEQUEST – verbindliche Entwicklungsregeln

AETHERIA 3.0 ist die Basis. Keine Rückkehr zur Heimatinsel und kein Engine-Neustart. Bewahre Three.js-Stil, Spielstände, lokale/offline Nutzung und bestehende IDs.

## Vor jeder Änderung

1. Lies PROJECT_STATE.md, NEXT_ACTION.md, docs/ARCHITECTURE.md, docs/DEVELOPMENT.md und den konkreten GitHub-Auftrag.
2. Prüfe aktuellen main-Commit und offene PRs. Erzeuge einen neuen Aufgabenbranch vom aktuellen main.
3. Bearbeite nur den zugewiesenen Dateibereich. Schnittstellenänderungen vorher als Integrationsauftrag definieren. Keine parallelen Änderungen an gemeinsamem Code.
4. Implementiere kleine zusammenhängende, tatsächlich nutzbare Erweiterungen. Keine Platzhalter als fertig zählen.
5. Prüfe npm test und npm run build. Bei grafischen Änderungen zusätzlich praktische Browser-/Touch-Tests, soweit möglich. Dokumentiere nicht ausgeführte Tests.
6. Erstelle einen PR mit Ziel, Dateien, Schnittstellen, Testnachweisen und offenen Problemen. Nicht direkt auf main schreiben. Keine automatischen Merges ohne Integrationsprüfung.
7. Keine unnötigen Abhängigkeiten, Secrets, Echtgeld- oder manipulativen Zufallsbelohnungen. Reale Quests freiwillig, gleichwertige Alternativen, keine Nachteile bei Pausen. Survival betrifft nur den Avatar.

## Zuständigkeiten

Siehe docs/DEVELOPMENT.md. Die Rollen sind Arbeitsbereiche, keine Behauptung über laufende Agenten. Nur der Integrator ändert zentrale Registrierungen, Save-Version, gemeinsame Schnittstellen und Release-Metadaten.
