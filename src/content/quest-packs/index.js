// Nur der Integrator registriert geprüfte Pakete.
import {aetheriaQuestPack} from './aetheria.js'
import {eldoriaQuestPack} from './eldoria-atlas.js'
import {greenhavenGuildQuestPack} from './greenhaven-atlas.js'
import {silverCoastQuestPack} from './silver-coast-atlas.js'
import {stormpeakQuestPack} from './stormpeak-atlas.js'
import {starRoadQuestPack} from './star-road-atlas.js'
export const questPackRows = [
 ...aetheriaQuestPack,
 ...eldoriaQuestPack,
 ...greenhavenGuildQuestPack,
 ...silverCoastQuestPack,
 ...stormpeakQuestPack,
 ...starRoadQuestPack
]
