# Real-Life-Atlas: Integrationsauftrag (#5)

200 einzeln redigierte Aufgaben, fünf unabhängige Pakete mit jeweils 40 Zeilen. 36 Challenges nach bestehender Definition (>=35 Minuten). Alle Aufgaben haben einen konkreten Abschluss, sind freiwillig und ohne verpflichtende Außenaktivität oder Anschaffung angelegt. Ruhe ist auch ohne Nachweis möglich. Reale Aktivitäten liefern nur über bestehende Regeln Erlebnisse; keine neuen Pflichtbedingungen oder Belohnungslogik.

## INTEGRATION / CEO

In `src/content/quest-packs/index.js` zusätzlich importieren:

```js
import {eldoriaQuestPack} from './eldoria-atlas.js'
import {greenhavenGuildQuestPack} from './greenhaven-atlas.js'
import {silverCoastQuestPack} from './silver-coast-atlas.js'
import {stormpeakQuestPack} from './stormpeak-atlas.js'
import {starRoadQuestPack} from './star-road-atlas.js'
```

Alle fünf Arrays in `questPackRows` ergänzen, bestehende Reihenfolge erhalten. Bei unverändertem Ausgangskatalog: 840 Quests, 187 Challenges. CAPABILITIES.json und PROJECT_STATE.md auf tatsächliche Katalogzahlen aktualisieren. IDs erhalten das bestehende Präfix `infinity-`; keine Migration. Test: npm test und npm run build; danach einige neue Aufgaben im Lebensbuch filtern und buchen. Keine Änderung an index.js, quests.js, Save-Format oder gemeinsamen Dateien durch REALITY.

Eldoria- und Sternenstraßen-Bezüge sind erzählerisch und keine Zusicherung neuer 3D-Orte. Keine WORLD/CREATURES-Abhängigkeit für diese Pakete.
