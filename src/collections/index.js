import {initCollections,syncCollections} from './albums.js'
import {initTreasureMaps,treasureMapList} from './treasure-maps.js'
import {collectionAlbumPage,ALBUM_JOURNAL_ROUTE} from './album-journal.js'
import {mapJournalPage,MAP_JOURNAL_ROUTE} from './map-journal.js'

// Single integration entry point. Validate both additive fields before writing
// either one. Existing save version, world data and economy stay untouched.
export function initCollectionState(s){
 const candidate={...s}
 initCollections(candidate)
 initTreasureMaps(candidate)
 s.collections=candidate.collections
 s.collectionMaps=candidate.collectionMaps
 return s
}
export function syncCollectionState(s){
 initCollectionState(s)
 return syncCollections(s)
}
export function collectionPage(page,arg,api,{atlasRoute='regions',rewardRoute}={}){
 if(page===ALBUM_JOURNAL_ROUTE)return collectionAlbumPage(page,arg,api,{maps:treasureMapList,mapRoute:MAP_JOURNAL_ROUTE})
 if(page===MAP_JOURNAL_ROUTE)return mapJournalPage(page,arg,api,{albumRoute:ALBUM_JOURNAL_ROUTE,atlasRoute,rewardRoute})
 return false
}
export function collectionNavigation(api){
 return api.row(api.nav('Entdeckungsjournal',ALBUM_JOURNAL_ROUTE),api.nav('Schatzkarten',MAP_JOURNAL_ROUTE))
}
