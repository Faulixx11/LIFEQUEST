// Explicit membership on a personal routine takes priority over category hints.
export const houses = [
 ['Archiv der Gelehrten','Liora',1,['Schule','Lernen','Allgemeinwissen','Literatur','Geschichte'],'Liora sucht verlorene Seiten für das Buch der Insel.'],
 ['Waldhüter','Finn',7,['Natur','Naturwissenschaften'],'Finn zeichnet den Wechsel der Jahreszeiten im Hain auf.'],
 ['Pfadfinder','Nami',8,['Entdeckung','Abenteuer'],'Nami legt einen Atlas für den nächsten Küstentörn an.'],
 ['Werkbund','Iven',4,['Programmierung','Praktische Fähigkeiten','Handwerk','Persönliche Projekte'],'Iven tüftelt an einer Brücke zwischen den Gipfeln.'],
 ['Klanggilde','Mira',5,['Musik'],'Mira sammelt Melodien für den Abend am Hafen.'],
 ['Sternenorden','Elara',6,['Erholung','Gesundheit','Bewegung','Entspannung'],'Elara richtet einen stillen Rastplatz am Waldweg ein.'],
 ['Tafelrunde','Jori',3,['Kochen','Haushalt'],'Jori gestaltet ein Rezeptbuch für den Markt.'],
 ['Farbenhaus','Yara',2,['Fotografie','Kreativität','Kultur'],'Yara öffnet die Fenster der Galerie für neue Farben.'],
 ['Brückenrat','Sora',0,['Kommunikation','Freundschaften','Sprachen','Politik'],'Sora möchte Reisenden in ihrer Sprache begegnen.'],
 ['Weggefährten','Rune',8,['Spaß','Organisation','Strategie und Logik','Philosophie','Selbstständigkeit','Brettspiele'],'Rune bereitet einen Spieleabend für die Hafencrew vor.']
]
export function reputation(history,house){
 const [name,,,categories]=house
 const count=history.filter(h=>h.xp>0&&(h.guild?h.guild===name:categories.includes(h.cat))).length
 const thresholds=[1,3,7,15,30]
 const rank=thresholds.filter(t=>count>=t).length
 return {count,rank,next:thresholds[rank]}
}
export function guildPage(api,quests,finished){
 const {s,panel,card,nav,esc,row}=api
 const list=houses.map(house=>{
  const [name,guide,building,cats,story]=house
  const {count,rank,next}=reputation(s.history,house)
  const ideas=quests.filter(q=>cats.includes(q.cat)&&!s.blocked.includes(q.id)&&!finished(q))
  const pick=ideas.length?ideas[count%ideas.length]:null
  return card('<small>'+guide+' · '+esc(s.buildings[building].name)+'</small><h3>'+name+' · Rang '+rank+'</h3>'+
   '<p>'+story+'</p><p>'+count+' gewertete Erlebnisse · '+(next?'Nächster Rang bei '+next:'Alle Ränge erreicht')+'</p>'+
   row(pick?nav(esc(pick.title),'detail',pick.id):'',nav('Dauerquests','daily')))
 }).join('')
 panel('Gilden von Aetheria','<p>Jede gewertete Aktivität zählt für eine Gilde. Deine Zuordnung in der Dauerquest geht vor. Die Ränge zeigen deinen Spielfortschritt.</p>'+list)
}
