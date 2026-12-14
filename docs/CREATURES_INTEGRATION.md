# CREATURES – Habitat- und Resonanzpaket 1

Bezug: Issue #3. Branch `dev/creatures-habitats-resonance`. Kein Eingriff in zentrale Registrierungen, Save-Version, Weltgeometrie, Wirtschaft oder Kampagnenabschluss.

## Inhalt

- 12 zusätzliche verbündbare Arten: Moosglocke, Dornfuchs, Prismrücken, Reifschleier, Aschenhorn, Dünenband, Echospirale, Flutlaterne, Mondluchs, Sturmflosse, Sternblüte, Schilfschild. Zusammen mit den bisherigen neun: 21 Pakt-IDs.
- 12 prozedurale, geriggte Grundmodelle, jeweils animierte Körperteile; Formaufsätze auf Bindungsstufe 3 und Resonanzaura auf Stufe 5. Freie Wächter verwenden vergrößerte Varianten mit Phasenaufsätzen.
- Zwei optionale Mini-Bosse (Bernsteinwacht, Reiforakel) und ein großer optionaler Weltwächter (Astraion) mit drei HP-Phasen, individuell geordneten Angriffsmustern und Farbsignalen. **Keine neuen Kampagnenkapitel**; die bestehenden Bosse bleiben unangetastet.
- Beobachtung als kampffreie Alternative: 3 Sekunden, 3,2–8 m (Revierwesen 5,2–8 m), Höhenabstand <3 m, ohne laufende Zauber und ohne aktiven Kampf des beobachteten Wesens. Verlassen der Zone unterbricht die Beobachtung. Spurensinn erweitert die Reichweite auf 11 m; Ruhefeld senkt die Dauer um 0,85 s.
- Affinitäten, Runenmantel, Angriffspausen, vier geometrische Warnmuster, fünf Verhaltensprofile, bestehende Run-/Jump-Perks und vier neue Resonanzeffekte (focus, ward, renew, echo).

## Schnittstellen

**WORLD:** `creature-catalog.js` exportiert `creatureCatalog`, `newPactIds`, `optionalBossIds`, `habitatPool(biome,{bosses})`, `habitatVariant(type,biome,x,z,seed)`. `battle.add(type,x,z,options)` ist abwärtskompatibel. Die bestehende `field.stream()` übergibt das volle Deskriptorobjekt `{type,x,z,scale}`. In Nicht-Dungeon-/Nicht-Kapitel-Szenen kann der Adapter daher bereits vorhandene Legacy-Slots deterministisch mit Habitatwesen belegen. Er verändert weder Spawnanzahl noch Position. Optional `biome: <ID>` übergeben. Neue IDs sind explizit und werden nie ersetzt. Bei späterer expliziter WORLD-Auswahl `variant:false` setzen, um Legacy-Adapter abzuschalten. Feste Story-Gegner und `mini`/`boss` werden nie ersetzt. Der Adapter nutzt `biomeAt(x,z,seed).id`; die regionale Spawngewichtung (bis 74 % Varianten, bis 5,5 % freie Wächter) ist eine erste Balanceannahme, nicht live validiert. Nach Abgleich mit WORLD-Atlas auf main 9583880 sind alle 23 Biome im Habitatkatalog abgedeckt, einschließlich zusammenhängender Küste und Bergregionen. Separat inszenierte Kapitelspawns bleiben unverändert; CAMPAIGN kann sie explizit mit neuen IDs ausstatten.

**INTEGRATION / Save:** `initFauna` normalisiert das additive Feld `fauna.observed` (nur gültige neue Pakt-IDs); alte Spielstände erhalten ein leeres Array. Ein bestehender `bestiary`-Eintrag bleibt gültig. Eigentum bleibt `aether_<id>` über die bestehende Equipment-Registrierung. Beobachten vergibt keine XP, kein Material und kein Geld. `recruit` akzeptiert Beobachtung oder bestehende Prüfung, verhindert Doppelbesitz. Freie Wächter sind Bestiarium-Einträge ohne Pakt. Ihre Siege laufen über den bestehenden normalen `win(id,x,z)`-Pfad, niemals den Kampagnenpfad `boss`.

**RPG:** Unveränderte Ressourcen-/Equipment-Schnittstellen. Neue Fähigkeiten nutzen nur bestehende Mana-, HP-, Ausdauer-, Schild- und Cooldown-Mechaniken. Der Standard-Paktbonus bleibt gleich. Keine neuen Ausrüstungs- oder Ökonomie-Dateien.

**CAMPAIGN:** Optional explizite Weltwächter in künftigen Prüfungen platzieren; der Kampagnenabschluss bleibt ausschließlich an ID `boss` gebunden. Benötigt ein neuer Hauptboss eigene Story-Freischaltungen, muss INTEGRATION einen eindeutigen Abschlussvertrag definieren. Keine Änderung an der bisherigen Kampagne.

**INTERFACE:** Bestiarium verwendet die vorhandenen Panels; neue Beobachtungs- und Bosswarntexte laufen über vorhandenen Status/Toast. Optional später Filter nach Habitat/Verhalten und Fortschrittsanzeige ergänzen.

## Abnahme durch CEO

1. Baseline-CI (Push auf Commit 1ea2f67): 42/42 Tests und Build erfolgreich (Run 49341159234). Nach Übernahme der neuen WORLD-Basis muss die kombinierte CI erneut geprüft werden. PR-CI: `npm test` und `npm run build` prüfen; `tests/creature-catalog.test.js` deckt Erreichbarkeit, Modelle, Registrierung, Beobachtung, Save-Roundtrip und Bossphasen ab.
2. In einem leeren Profil und einem alten Save durch Greenhaven und Emerald Highlands gehen. Sylvar muss weiterhin an seiner festen Position erscheinen. Neue Paktwesen im Bestiarium beobachten, binden, pausieren und erneut laden.
3. WORLD-Atlas: Alle 15 IDs sind auch nach den neuen Trockenland-/Zugangsregeln in 1.681 generierten Zellen des Standard-Seeds vorhanden. Praktisch prüfen, ob der Adapter auch in der gerenderten Welt korrekt greift und feste Slots nicht doppelt belegt sind.
4. Praktisch im Browser und auf Touch-Gerät prüfen: Sichtbarkeit/Modellmaßstab, Ausweichbarkeit der drei Bossphasen, Performance beim Chunkwechsel, Vorschau und Formwechsel. Balance der optionalen Weltwächter und Reichweiten abstimmen. Erst dann Projektstatus/Capabilities aktualisieren.

Nicht Teil dieses Pakets: 200 Arten/100 Mini-Bosse/50 Hauptbosse als langfristige Ziele, Kampagnenintegration zusätzlicher Hauptbosse, neue Dungeons, neue Gelände-Assets und neue Wirtschaftssysteme.
