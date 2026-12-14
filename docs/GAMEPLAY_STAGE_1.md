# GAMEPLAY #20 – Etappe 1: Lebendige Routinen

Basis: main 40c1218. Umfang: G1/G2/G3/G6 Teilziele, keine vollständige Abnahme des langfristigen Issues.

## Implementiert
- Alle zwölf vorhandenen Katalog-Paktwesen haben eigene Aktivitäts-/Ruhezyklen, Heimat-Radien, Bewegungsprofile, bevorzugte Tageszeiten und Wetter. Das Sampling ist für Seed, Heimat, simulierte Zeit und Umgebung deterministisch. Auto-Klima folgt der bestehenden Weltregel zum Szenenstart; kein realer Zeitdruck, keine Arten verschwinden wegen der Tageszeit.
- Bewegungen benutzen die bestehende kollisionsgeprüfte `move`-Funktion und bleiben im jeweiligen Heimatradius. Ruhende Modelle interpolieren die Pose, Flügelbewegungen und Schwebehöhe. Authored Story-Bosse und Dungeon-Routinen bleiben unverändert.
- Stream-Slots mit identischen Koordinaten liefern während einer Begegnung denselben Actor; nach Unload darf neu geladen werden. WORLD bleibt für sichere Anfangskoordinaten zuständig.
- Dornfuchs/Mondluchs (Spur), Flutlaterne/Reifschleier (Licht), Dünenband/Sturmflosse (Wind) melden bislang ungesichtete Wesen im Umkreis und erzeugen eine sichtbare Resonanz am tatsächlichen Ort. Reichweite steigt mit der Bindung, einmal je Art/Szene mit 5 s globalem Abstand. Keine automatischen Bestiarium-Einträge oder Belohnungen; Hinweise sind optional.
- Bei erstmaliger Beobachtung eines Katalogwesens außerhalb von Dungeons werden Aktivität, Klima und Habitat in `fauna.fieldNotes` gespeichert. Ungültige Notizen werden beim Laden verworfen, alte Spielstände erhalten ein leeres Objekt. Beobachtungsfortschritt wird auch bei Verlassen der Sichtweite zurückgesetzt.

## Schnittstellen
Keine Änderung an WORLD, RPG, CAMPAIGN, INTERFACE oder zentraler Save-Version. `battle.add` akzeptiert weiterhin `{type,x,z,scale,biome?,variant?}`; identische gestreamte Slots sind idempotent. Der Status besitzt optional `target.activity`, Routine-Text erscheint in vorhandener Warnzeile. Bestehende `toast`-/Sound-/Partikeleffekte tragen die Begleiterhinweise. Keine versteckten Fundgegenstände oder magischen Wege ohne Integrationsvertrag. `creature-ecology.js` enthält unabhängige Routinen, Hint-Profile, Normalisierung.

## Abnahme
`tests/gameplay-ecology.test.js`: deterministische Routinen und Klima, Bewegungsgrenzen, Unload/Reload, tatsächlicher Hinweis-Effekt, Save-Roundtrip, Modellruhe und Bestiarium. Vollständige npm-Tests/Build in CI prüfen. Browser/Touch und tatsächliche Sichtbarkeit der Hinweise sowie Langzeitbalance noch praktisch abzunehmen.

## Nächstes offenes Teilziel
G3: WORLD/INTEGRATION-Vertrag für echte Hinweise auf bereits existierende, noch nicht eingesammelte Fundstellen (read-only `nearbySites`/Sichtlinie oder markierte Interaktionsorte; keine neue Währung). Anschließend Begleiter-Wegweiser und unterschiedliche Reiseunterstützung implementieren, mit Regressionen für gesperrte Zonen und doppelte Funde. G5: Orvyn erst nach CAMPAIGN-Abschlussvertrag; übrige G1–G6 bleiben offen.
