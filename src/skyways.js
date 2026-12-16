import {roadStage} from './story-road.js'
import {species} from './battle.js'

// The beacons sit at dry, two-way road crossings on the streamed atlas.
// Distinct IDs, never tied to a generated cell or to the current weather.
export const beacons=[
 ['aurora','Blütentor',864,-86,0xffaabd,'budtapir','starbloom','Kreativität','Ein rosa Blütenblatt steckt in Skyes Brief. Unter dem Siegel schläft ein Samen.'],
 ['saffron','Das gläserne Meer',576,586,0xffbd63,'sunscarab','sandskein','Lernen','Die Dünen singen genau dann, wenn der Sonnenkäfer seine Flügel hebt. In den Sand geschrieben steht ein Takt.'],
 ['chimes','Ebene der Glocken',-192,778,0xb7f698,'windhoof','sailbeak','Musik','Kein Wind weht. Erst als du den Takt des Meeres nachklopfst, drehen sich die Wetterräder.'],
 ['gloam','Dämmergrund',-672,682,0xab9aff,'moonpelt','briarfox','Erholung','Zwischen zwei Herzschlägen hörst du Lea. Sie liest dir aus einem Buch vor, das es noch gar nicht gibt.'],
 ['pyre','Der rote Schlund',-768,-86,0xff7c54,'cinderhorn','emberpang','Entdeckung','Im Feuer schmilzt das Siegel. Auf der Rückseite der Karte erscheint eine Küste mit zwei Sonnen.'],
 ['frostlight','Eislicht',-960,-662,0x92eaff,'frostyak','rimeveil','Natur','Unter dem Eis liegt das Schiff, auf das Nerida gewartet hat. An Deck glimmt noch eine Laterne.'],
 ['telescope','Himmelslinse',-288,-758,0x87a5ff,'nightfan','stormfin','Sprachen','Noor zeigt dir einen winzigen Punkt in der Linse. Er hat die Form von Greenhaven, bis auf einen riesigen Baum.'],
 ['lilac','Violetter Horizont',768,-854,0xee93fd,'starbloom','nightfan','Bewegung','Über dem Tal steigt ein Stern auf. Die letzte Seite des Briefs ist offen. Sie trägt deine Handschrift.']
].map(([id,name,x,z,tint,sign,champion,life,story],i)=>({id,name,title:name,x,z,tint,sign,champion,life,story,i,scale:2.1+i*.12}))
export const skyAt=id=>beacons.find(b=>b.id===id)
export function readySky(s,b){
 return roadStage(s)===6&&!!(s.fauna?.observed.includes(b.sign)||s.fauna?.bonds[b.sign]||
   s.history.some(h=>h.xp>0&&h.cat===b.life))
}
export function lightSky(s,b){
 if(!readySky(s,b)||s.wildheart.beacons.includes(b.id))return false
 s.wildheart.beacons.push(b.id)
 s.xp+=65;s.rpg.essence+=10;s.rpg.treasure+=20
 return true
}
export function skyPage(page,id,api){
 if(page!=='skyways')return false
 const {s,btn,panel,card,row,nav,toast,position,close}=api
 const active=skyAt(id),lit=s.wildheart.beacons,p=position()
 const unlocked=roadStage(s)===6
 const report=lit.length===beacons.length?'Der Brief ist vollständig. Im Dorf hat Leas Saatigel den ersten Trieb eines neuen Weltenbaums gefunden. Die acht Lichter bleiben als Reiseportale erhalten.':
 'Skyes Brief ist in acht Seiten zerfallen. Folge den goldenen Wegpunkten zu den Fernfeuern. Jedes gewonnene Duell enthüllt eine Seite und öffnet ein Rückreiseportal.'
 const list=active?[active]:beacons
 panel('Die acht Fernfeuer',card('<small>'+lit.length+' / '+beacons.length+' · JENSEITS DER STERNENSTRASSE</small><p>'+report+'</p>'+
   (unlocked?'': 'Die Fernfeuer öffnen sich nach der Hauptgeschichte.'),'accent')+
  list.map(b=>{
   const won=lit.includes(b.id),ready=readySky(s,b),near=s.zone==='green'&&Math.hypot(p.x-b.x,p.z-b.z)<4.5
   const champion=species[b.champion]
   return card('<small>0'+(b.i+1)+' · X '+b.x+' / Z '+b.z+'</small><h3>'+(won?'✦ ':'◇ ')+b.name+'</h3>'+
    (won?'<p>'+b.story+'</p>':'<b>'+champion.form+' · St. '+Math.round(champion.level*b.scale)+'</b><p>'+(ready?'✓ Spur gelesen':'Beobachte '+species[b.sign].name+' direkt am Weg oder trage eine Aktivität aus dem Bereich '+b.life+' ein.')+'</p>'+
    '<small>Einmalig · 65 XP, 10 Essenz und 20 Schatzpunkte. Das entwickelte Wesen verteidigt sein Revier. Seine Grundform findest du in der Wildnis.</small>')+
    (unlocked?row(near&&ready?btn(won?'Erneut antreten · ohne Beute':'Duell beginnen',()=>{if(api.challenge(b.id))close();else toast('Beende zuerst deine laufende Prüfung.')},'sun'):'',
     !near&&s.zone==='green'?btn('Weg weisen',()=>{s.destination=b.id;api.save();close()}):'',
     won&&!near&&s.zone==='green'?btn('Portal nehmen',()=>{if(api.fly(b.id))close()},'soft'):'',
     !won?nav('Feldnotiz','fauna',b.sign):''):''))
  }).join('')+row(nav('Kontinent','continent'),active?nav('Alle Fernfeuer','skyways'):'',nav('Wilde Liga','fieldLeague')))
 return true
}
