# AETHERIA – Entwicklungskoordination

Basis: 58000e2715db5d3be6b9f930846685dd3dad56b0. Produktziele: weitläufige 3D-Welt, originelle Aetherlings, frei erkundbare Biome, anspruchsvolle virtuelle Prüfungen, Real-Life-Progression, klarer Grand Journey, dauerhaft erweiterbare Expeditionen. Alte Heimatwelt bleibt entfernt.

## Arbeitsbereiche und Dateizuständigkeiten

| Bereich | Kernzuständigkeit | Dateien (bestehend oder neu) |
| --- | --- | --- |
| WORLD | Gelände, Entdeckungsorte, Biome, Streaming | src/wilds.js, src/green.js, src/frontier.js, tests/wilds.test.js |
| CREATURES | Arten, Verhaltensprofile, Entwicklung | src/fauna.js, src/battle.js, tests/fauna.test.js |
| REALITY | Quest-Qualität, Kampagnen, Aktivitätsbuch | src/content/quest-packs/<eigenes-paket>.js, src/voyages.js, src/inspiration.js, src/activity.js, src/activity-ui.js |
| RPG | Rohstoffe, Ausrüstung, Rezepte, Truhen, Avatar-Survival | src/economy.js, src/forge.js, src/treasury.js, src/items.js |
| CAMPAIGN | Story, Barrieren, Dungeons, Expeditionen | src/grand.js, src/journey.js, src/temple.js, src/seal-puzzle.js |
| INTERFACE | Abenteuerbuch, HUD, Übersicht | src/book.js, src/style.css |
| QUALITY | Regressionen, Browserprüfungen, CI | tests/<eigene-neue-datei>, .github/workflows/ci.yml |
| INTEGRATION | Gemeinsame Schnittstellen, Spielstand, Veröffentlichung | src/main.js, src/field.js, src/world.js, src/archive.js, src/quests.js, src/content/quest-packs/index.js, PROJECT_STATE.md, CAPABILITIES.json |

Dateizuständigkeiten sind ein Planungsinstrument, keine technische Sperre. Andere Dateien nur nach expliziter Abstimmung. Bei Änderungen an einer bestehenden Testdatei entscheidet deren Besitzer mit. Ein neuer Inhaltsbranch darf ein eigenes Modul und einen eigenen Test ergänzen, nicht die zentrale Registrierung ändern.

## Reihenfolge

1. Koordination und CI-Prüfung übernehmen.
2. WORLD: reproduzierbare Welt, Übergänge Küste/Gebirge und Messungen an Chunk-Grenzen; Spawn-/Kollisionsschnittstellen stabilisieren.
3. CREATURES und CAMPAIGN: unabhängige Entwürfe für Kreaturen/Prüfungen; Integration der gemeinsamen Gegner-/Regionsschnittstellen nach Schritt 2.
4. REALITY und RPG: eigenständige Inhaltspakete, sichere Aktivitätsbuchung, nachvollziehbare Wirtschaft. Datenverträge prüfen, bevor Belohnungen an Freischaltungen gekoppelt werden.
5. INTERFACE: konsistente Navigation und Filter auf stabilen Datenmodellen; Touch und Tastatur.
6. INTEGRATION: PRs einzeln gegen aktuellen main prüfen, relevante Tests ausführen, Save-Migration und Spielablauf prüfen. Erst dann veröffentlichen.

## PR-Protokoll

Ein Issue = ein überprüfbares Ziel. Branch dev/<bereich>-<kurzname> vom aktuellen main. PR nennt Issue, Umfang, veränderte Dateien, erwartete Schnittstellen und Testbefunde. Vor Merge prüfen, dass main nicht zwischenzeitlich inkompatibel geändert wurde. Kein Force-Push auf main. Bei Konflikten nicht fremde Änderungen überschreiben: Ausgangsstand und beide Absichten prüfen, gezielt integrieren, erneut testen. CI allein ersetzt keinen Spieldurchlauf.

Offene Arbeit wird in GitHub-Issues dokumentiert. Keine fiktiven Agenten, Fortschrittsprozente oder impliziten Hintergrundaufgaben.
