import {journeys, longJourneys} from './inspiration.js'

const supplies=[['ore','Sternenerz'],['thread','Lichtfaden'],['herb','Mondkraut'],['crystal','Runenkristall']]
// Each stage offers equivalent paths. Choices are saved independently of rewards.
export const voyages=[
 {
  id:'voyage-kitchen',title:'Die wandernde Tafel',cat:'Kochen',guild:'Tafelrunde',
  story:'Die fahrende Küche erreicht den Hafen. Für ihre erste Speisekarte fehlt ein Gericht, das von einer Reise erzählt. Nutze nur geeignete Zutaten und sichere Hilfe. Die Papierroute funktioniert komplett ohne Küche.',
  steps:[
   ['Entdecke in einem Kochbuch ein Gericht aus einer für dich neuen Region.','Frag eine vertraute Person nach einem Gericht aus einer anderen Gegend.'],
   ['Zeichne die Zutaten als kleine Landkarte.','Schreibe auf, welche Zutaten du sicher aus deinen Vorräten ersetzen könntest.'],
   ['Bereite eine passende Variante mit geeigneter Hilfe zu. Beachte Unverträglichkeiten.','Gestalte für das Gericht eine illustrierte Rezeptseite mit einer eigenen Variation.'],
   ['Plane ein gemeinsames Essen mit einer vertrauten Person.','Entwirf eine Menükarte mit einem Satz zur Herkunft des Gerichts.']
  ]
 },
 {
  id:'voyage-architect',title:'Die Brücke der Wolkengärten',cat:'Kreativität',guild:'Werkbund',
  story:'Zwischen zwei schwebenden Gärten fehlt ein Übergang. Der Werkbund braucht einen Entwurf, der auch bei Wind funktioniert.',
  steps:[
   ['Vergleiche auf Abbildungen eine Bogen- und eine Hängebrücke.','Suche an zwei Alltagsgegenständen Beispiele für stabile Formen.'],
   ['Falte aus Papier zwei verschiedene Brückenformen.','Skizziere einen windgeschützten Übergang für die Bewohner.'],
   ['Lege das Modell zwischen zwei Bücher und teste es mit einem Radiergummi.','Prüfe auf deiner Skizze, ob ein kleiner Rollwagen den Weg schaffen könnte.'],
   ['Verbessere eine Schwachstelle und gib dem Bauwerk einen Namen.','Beschreibe einem fiktiven Baumeister eine Verbesserung und warum sie hilft.']
  ]
 },
 {
  id:'voyage-language',title:'Die verschwundene Stimme',cat:'Sprachen',guild:'Archiv der Gelehrten',
  story:'Ein alter Wegweiser erzählt von einem Markt. Seine Beschriftung ist verblasst. Hilf dem Archiv mit einer Sprache deiner Wahl.',
  steps:[
   ['Finde zwei Begrüßungen in einem Wörterbuch und vergleiche sie.','Lass dir eine Begrüßung und eine Verabschiedung erklären.'],
   ['Zeichne drei Marktstände mit passenden Beschriftungen.','Erstelle eine kleine zweisprachige Einkaufsliste für den Fantasiemarkt.'],
   ['Schreibe einen kurzen Dialog über eine ungewöhnliche Frucht.','Spiele beide Seiten eines Gesprächs an einem Marktstand.'],
   ['Gestalte eine zweisprachige Postkarte vom Markt.','Erzähle die Begegnung noch einmal mit einem anderen Ende.']
  ]
 },
 ...journeys
]

// Keep the original export for compatibility with the ten legacy four-stage campaigns.
export const allVoyages=[...voyages,...longJourneys]

export function initVoyages(r){
 r.stageRewards??={}
 if(typeof r.stageRewards!=='object'||Array.isArray(r.stageRewards))throw Error('Ungültige Etappenboni')
 r.voyages??=[]
 r.routes??={}
 if(!Array.isArray(r.voyages)||typeof r.routes!=='object'||Array.isArray(r.routes))throw Error('Ungültige Abenteuer')
 for(const v of r.voyages){
  if(!/^voyage-user-\d+(-\d+){3}$/.test(v.id)||typeof v.title!=='string'||typeof v.cat!=='string'||
   !Array.isArray(v.steps)||v.steps.length<2||v.steps.length>12||
   !v.steps.every(a=>Array.isArray(a)&&a.length>=1&&a.length<=2&&a.every(x=>typeof x==='string')))throw Error('Ungültige Etappen')
 }
 for(const v of [...allVoyages,...r.voyages]){
  const choices=r.routes[v.id]??[]
  const paid=r.stageRewards[v.id]??0
  if(!Number.isInteger(paid)||paid<0||paid>=2**v.steps.length)throw Error('Ungültige Etappenboni')
  if(!Array.isArray(choices)||choices.length>v.steps.length||!choices.every((n,i)=>Number.isInteger(n)&&v.steps[i][n]))throw Error('Ungültige Wahl')
 }
}

export function campaignSteps(input){
 const choices=input.trim().split(/\r?\n/).map(line=>line.split('|').map(s=>s.trim()))
 if(choices.length<2||choices.length>12||choices.some(a=>a.length>2||a.some(x=>x.length<3||x.length>180)))return null
 return choices
}

export function voyagePage(id,api){
 const {s,panel,nav,form,field,select,categories,btn,row,card,esc,toast,go,onSubmit,save,award}=api
 const r=s.rpg, all=[...allVoyages,...r.voyages]
 const show=id=>go('daily',{voyage:id},true)
 const link=(text,id)=>nav(text,'daily',{voyage:id})
 if(id==='new'){
  panel('Eigene Kampagne',form(field('Name','title','','text','required maxlength="64"')+select('Lebensbereich','cat',categories)+
   field('Die Geschichte','story','','text','maxlength="280"')+
   '<label>2 bis 12 Etappen, eine pro Zeile<textarea required rows="7" maxlength="4400" name="steps" placeholder="Eine Melodie summen | Einen Rhythmus klopfen&#10;Ein Lied daraus machen"></textarea></label><small>Pro Zeile kannst du zwei Möglichkeiten mit | trennen. Jede Möglichkeit benötigt 3 bis 180 Zeichen.</small>','Kampagne erstellen'))
  onSubmit(f=>{
   const steps=campaignSteps(f.steps)
   if(!steps||!f.title.trim())return toast('Bitte prüfe Name, Anzahl und Länge der Etappen.')
   const key='voyage-user-'+crypto.getRandomValues(new Uint32Array(4)).join('-')
   r.voyages.push({id:key,title:f.title.trim(),story:f.story,cat:f.cat,steps,guild:'Freie Reisende'})
   save();show(key)
  })
  return
 }
 const v=all.find(x=>x.id===id)
 if(!v){
  panel('Reale Kampagnen',card('Alle Kampagnen sind freiwillig. Wähle eine der beiden Varianten, mache Pausen nach Wunsch oder wechsle jederzeit zu einem anderen Abenteuer.')+row(link('+ Eigene Kampagne','new'),nav('Dauerquests','daily'))+
   all.map(x=>card('<small>'+esc(x.guild)+' · '+(r.routes[x.id]?.length||0)+' / '+x.steps.length+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.story)+'</p>'+link(s.receipts[x.id]?'Rückblick':'Öffnen',x.id))).join(''))
  return
 }
 const choices=r.routes[id]??[],n=choices.length,done=s.receipts[id]
 function choose(i){
  if(done||s.receipts[id]||choices.length!==n||!v.steps[n]?.[i]||(r.routes[id]&&r.routes[id]!==choices))return
  choices.push(i)
  r.routes[id]=choices
  if(allVoyages.includes(v)&&n<supplies.length&&!(paid & (1<<n))){
   const [key]=supplies[n]
   r.materials[key]++
   r.stageRewards[id]=paid | (1<<n)
  }
  save();show(id)
 }
 function finish(){
  if(s.receipts[id]||choices.length!==v.steps.length||r.routes[id]!==choices)return
  const note=choices.map((choice,i)=>v.steps[i][choice]).join(' · ')
  if(award({id,title:v.title,cat:v.cat,guild:v.guild,note,points:75,epic:true,repeat:false}))show(id)
 }
 // Older saves can start midway without any earlier stage rewards.
 const paid=r.stageRewards[id]||0
 const bonus=i=>allVoyages.includes(v)&&i<supplies.length&&!(paid & (1<<i))?' · +1 '+supplies[i][1]:''
 panel(v.title,card('<small>'+esc(v.guild)+' · '+n+' / '+v.steps.length+'</small><p>'+esc(v.story)+'</p>','accent')+
  choices.map((choice,i)=>card('✓ '+esc(v.steps[i][choice]))).join('')+
  (done?card('Abgeschlossen · Im Erinnerungsbuch gespeichert.'):
   (n<v.steps.length?'<h3>Etappe '+(n+1)+' · Welche Variante hast du erlebt?'+bonus(n)+'</h3>'+v.steps[n].map((step,i)=>card('<p>'+esc(step)+'</p>'+btn('Diese Etappe bestätigen',()=>choose(i)))).join(''):
    btn('Kampagne abschließen · 75 XP',finish))+
   (n?row(btn('Letzte Wahl zurücknehmen',()=>{if(s.receipts[id]||choices.length!==n||r.routes[id]!==choices)return;choices.pop();save();show(id)},'soft')):''))+
  (paid?card('<small>Etappenfunde · '+supplies.filter((_,i)=>paid & (1<<i)).map(x=>x[1]).join(' · ')+'</small><p>Die Funde bleiben bei einer Korrektur erhalten. Jede Etappe gibt ihren Fund nur einmal.</p>'+nav('Zur Schmiede','forge')):'')+
  row(link('Alle Kampagnen','list')))
}
