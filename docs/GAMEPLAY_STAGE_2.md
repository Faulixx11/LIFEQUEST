# GAMEPLAY #20 – Etappe 2: Orvyn und Begleiter-Wegmarken

Basis: main 0350a17. G1/G2/G3/G5/G6 Teilpaket; G1–G6 noch nicht insgesamt abgenommen.

## Spielbare Verbesserungen im Gameplay-Modul

- Orvyn, Hüter des Spiegelarchivs: ein eigenständiges, animiertes Modell aus schwebendem Archivarkörper, Kartenmantel, Maskenkern, zwei/vier/sechs beweglichen Spiegeln und einer abschließenden Sternenaura. Keine Kopie eines vorhandenen Bossmodells.
- Drei Phasen bei den vorhandenen HP-Schwellen (68/31 %), mit verschieden geformten, gefärbten und textlich benannten Warnflächen: Spiegelring, Kartenfelder, Sternbild. Die erste Phase hat einen freien Innenbereich, spätere Lichtfelder bleiben getrennt. Bestehende Klassen-/Schwierigkeitslogik, Öffnungsfenster und Ausweichmöglichkeiten bleiben gültig.
- Bestehende sechs Spur-Begleiter erzeugen jetzt eine mitwandernde Wegmarke (bis 18 s) statt nur eines kurzen Pulses. Distanz und Richtung relativ zur Blickrichtung des Avatars sind zusätzlich im Status vorhanden. Die Marke verschwindet beim Annähern, Unload, Begleiterwechsel, Beginn einer Prüfung oder Ablauf. Keine automatische Sichtung, kein Fund, kein Bonus.
- Optionale Fundstellenführung ist tatsächlich im battle-Modul implementiert und per übergebenem Provider ausführbar; die veröffentlichte Welt übergibt den Provider noch nicht. Keine zweite Weltgenerierung oder parallele Sammlungsverwaltung.

## Erweiterte Feldforschung

- Alle acht älteren Feldwesen (Knospenspringer, Flimmerfalter, Runenkoloss, Mondhüpfer, Sternkauz, Azursegler, Klippenknirps, Glutkamm) erhalten eigene Klima-/Tageszeit-Routinen und Ruheanimationen. Zusammen mit den zwölf Katalogwesen existieren damit 20 Feldprofile. Sylvar bleibt unverändert eine verpflichtende virtuelle Prüfung für seinen Story-Fortschritt.
- Legacy-Wesen können außerhalb von Dungeons friedlich beobachtet und anschließend verbündet werden. Der Beobachtungsbereich beginnt 0,4 m außerhalb des bestehenden Begegnungsradius; die alten Tutorial- und Kampagnenradien bleiben unangetastet. Beim Beobachten hält das Feldwesen seine Position und wendet sich dem Avatar zu. Idle-Bewegung überschreitet nicht absichtlich den Begegnungsradius.
- Bereits durch Prüfungen erforschte Arten können später zusätzlich eine Feldnotiz erhalten. Ein erfolgreich gewirkter Zauber unterbricht die laufende Beobachtung. Die neue Forschung vergibt keine Spieler-XP, Gegenstände oder Kampagnenfortschritte.
- Erstmalige Beobachtung einer anderen Art stärkt den aktiven Begleiter um einen Resonanzpunkt. Dieselbe Art zählt nur einmal, auch nach Unload und JSON-Reload. Die bestehenden Stufengrenzen und die bisherige Resonanzvergabe für Prüfungen bleiben unverändert. Dies ist eine begrenzte alternative Bindungsaktivität, kein neuer Wirtschaftskreislauf.
- Die acht Legacy-Begleiter erhalten Spurensinn- oder Ruhefeld-Rollen; Bestiarium zeigt konkrete Abstände und Zeiten. `fauna.observed` und `fieldNotes` akzeptieren jetzt die 20 Feldarten; keine Save-Version-Änderung, kein neuer Schlüssel.

- Begleitermodelle reagieren nun auf die tatsächliche Bewegung ihrer vorhandenen Follow-Position: Folgen, Ruhehaltung und kurze Resonanzanimation bei Bindungsfortschritt. Pausierte Spielzeit stoppt die Reaktion; Teleports lösen keine falsche Laufanimation aus. Keine neue Eingabe oder Änderung an der Bewegungsengine.
- Ein fehlerhafter optionaler Fundstellen-Provider wird ohne Guide behandelt, statt die Spielsimulation abzubrechen.

## CAMPAIGN / CEO: Orvyn

Verbindlicher Vertrag: `battle({chapter:eldoriaChapter,dungeon:true,solved,...})` und `add('boss',0,-17)`. Das Modell und seine Werte/Muster werden bei `chapter.id==='eldoria'` gewählt; `win('boss',x,z)` bleibt unverändert. Keine zusätzliche Arten-ID, kein eigener Belohnungs- oder Kampagnenabschluss. `creature(scene,'boss','eldoria')` erzeugt das Modell auch isoliert. Die bestehenden drei Hauptbosse und freien Wächter behalten ihre bisherigen Pfade.

`orvynTechnique` aus `src/orvyn.js` liefert den endgültigen Beschreibungstext. CAMPAIGN kann diesen in die Kapiteldefinition übernehmen, ohne die bisherige vorläufige Beschreibung beizubehalten. Registrierung des Kapitels, Außengebiet, Artefakt, UI, Save-Validierung und Routen bleiben bei den entsprechenden Besitzern. Kein eigenmächtiges Aktivieren der Eldoria-Registrierung.

## WORLD / INTEGRATION / COLLECTION: Fundstellen

Optionaler neuer Parameter `nearbySites: () => [{id,label,x,z,kind,available,reachable}]` an `battle()`. Standard ist ein leeres Array, daher kompatibel mit bestehenden Aufrufen. WORLD/INTEGRATION liefern **ausschließlich tatsächliche, aktuell geladene und erreichbare** Fund-/Interaktionsorte, keine hypothetischen Orte aus erneut generierten Chunks. `kind` ist resource/relic/landmark/camp; Gates, Hauptquest-Tore und Portale sind nicht Teil dieses Vertrags. `available:true` heißt unverbraucht und aktuell freigegeben; `reachable:true` muss auch Story-Barrieren und Geografie berücksichtigen. Keine verschlossenen Bereiche als Abkürzung markieren.

GAMEPLAY prüft erneut ID, Art, Reichweite, verfügbaren Zustand, vorhandenes `wilds.collected` und die bestehende Ostbarriere, solange diese geschlossen ist. Auswahl deterministisch nach Entfernung und ID; sechs Begleiter haben unterschiedliche Fundkategorien und Reichweiten. Keine Quest- oder Belohnungsmutation, kein selbständiger Eintrag in COLLECTION, keine zusätzlichen Items. Derselbe Fund wird in einer Szene nicht erneut signalisiert (begrenzt auf 256 letzte IDs); die Markierung wird spätestens nach der nächsten 0,5-s-Providerprüfung entfernt, wenn der Ort nicht mehr verfügbar ist.

Empfohlene Integration in `field.js`: read-only Adapter aus dem vorhandenen `map.sites`-/Ortsbestand; nur tatsächlich freigegebene und sichere Orte übergeben. Sammelaktion bleibt ausschließlich bei `wildAction`/COLLECTION. **Noch nicht in field.js verdrahtet**; deshalb aktuell keine neuen Fundhinweise in der realen Oberwelt behaupten. `battle.status().guide` liefert optional `{id,kind,text}` (kind='creature' oder Fundkategorie), INTERFACE kann es ohne neue Eingabe im HUD anzeigen. Das 3D-Signal und der Start-Toast funktionieren bereits ohne HUD-Erweiterung, bei Kreaturen auch ohne Provider.

TRAVERSAL bleibt Besitzer von Reiten/Gleiten/Wasserreise. Diese Etappe implementiert keine neuen Bewegungszustände oder Teleports.

## Überprüfung

`tests/gameplay-guidance.test.js`: eigenständige Orvyn-Geometrie und Phasen, realer battle-Lauf mit temporär registriertem Eldoria-Kapitel und tatsächlicher Kampagnenabschlussfunktion, Reload und Einmaligkeit; Wegmarken verfolgen/unloaden, Fundstellenfilter und live übergebener read-only Provider. Zusätzlich `tests/gameplay-legacy-research.test.js`: acht Legacy-Pakte, alte Begegnungsradien, einmalige friedliche Bindungsresonanz nach Reload, Zauberunterbrechung und Ruhepose. Bestehende Regressionstests bleiben unverändert.

Vor Merge vollständiges npm test/build sowie CEO-Abnahme. Browser-/Touch, tatsächliche Übersichtlichkeit und Balance der drei Phasen in der Kameraansicht sind noch praktisch zu prüfen.

## Nächster Schritt

1. CEO/CAMPAIGN: Orvyn-Handoff in Eldoria testen und Kapitel erst nach allen Abnahmen registrieren.
2. CEO/WORLD: echten Fundstellen-Provider anbinden, erreichbare Kategorien/Sperren prüfen; COLLECTION über Verwendung bestehender IDs informieren.
3. GAMEPLAY: bessere animierte Begleiterreaktionen und eine praktisch überprüfte regionale Begegnungsqualität und verständliche nicht-grafische Begegnungsrückmeldungen. Neue Arten erst nach tatsächlichem Regionalbedarf.
