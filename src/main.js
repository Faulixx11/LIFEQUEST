import {equipment,reality,initRpg,grant,check,dailyTemplates} from './reality.js'
import {shrines} from './field.js'
import {symbols} from './temple.js'
import {world,areas,rooms} from './world.js'
import {catalog} from './items.js'
import {categories,quests,suggest,feedbackButtons} from './quests.js'
import {residents,life,eventsOn} from './life.js'
import {archive,progress} from './archive.js'
import {guildPage} from './guilds.js'
import {score} from './score.js'
import {initJourney,regionName,journeyPage,regionsButton} from './journey.js'
async function start(){
const $=id=>document.getElementById(id)
const esc=x=>String(x??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')
const day=(d=new Date())=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
const uuid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8)
const paths={
 map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3z M9 2v17 M15 5v17',
 quests:'M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15 M6 9h2 M6 13h2 M16 9h2 M16 13h2',
 generator:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M17 6.8l-3 7-7 3.4 3-7z M10 10l4 4',
 build:'M14 4l4 4-2 2-1-1L5 20l-2-2L13 7l-2-2 2-2 1 1z M16 3l2-1 4 4-2 2z M13 16l5 5 3-3-5-5 M4 3l4 2 .3 2.7-1 1L4 8z',
 week:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2z M7 3v4 M17 3v4 M3 10h18 M7 14h1 M12 14h1 M17 14h.1 M7 17h1 M12 17h1',
 bag:'M4 20V10a8 7 0 0 1 16 0v10q0 2-2 2H6q-2 0-2-2z M8 4Q12-2 16 4 M7 21v-6q0-2 2-2h6q2 0 2 2v6 M9 8h6 M8 16h8',
 menu:'M5 4h4v5H4V4z M15 4h5v5h-5z M4 15h5v5H4z M15 15h5v5h-5z',
 setting:'M9 4l1-2h4l1 2 2 1 3-.1 2 3.5L20 11v2l2 2.5-2 3.5-3-.1-2 1-1 2h-4l-1-2-2-1-3 .1-2-3.5L4 13v-2L2 8.5 4 5l3 .1z M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 photo:'M3 7h4l2-3h6l2 3h4q1 0 1 2v10H2V9q0-2 1-2z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0 M12 1v2 M12 21v2 M1 12h2 M21 12h2 M4 4l1.5 1.5 M18.5 18.5L20 20 M4 20l1.5-1.5 M18.5 5.5L20 4',
 profile:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21q0-7 8-7t8 7z',
 people:'M11 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M1 20q0-6 6-6t6 6 M15 4q6 3 0 7 M16 14q6 0 6 6',
 leaf:'M20 3C18 7 5 2 5 13c0 8 17 10 15-10z M3 21l12-11',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 house:'M2 11L12 3l10 8 M5 10v11h14V10 M10 21v-7h4v7',
 flag:'M5 22V3c6-4 9 5 15 0v10c-6 5-9-4-15 0'
}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const defaults=['Zuhause','Akademie','Wissensmuseum','Café Mohnrot','Werkstatt','Musikhalle','Sportzentrum','Naturpark','Hafen']
const stages=['Inselanfang','Sommercamp','Kleines Dorf','Lebendiges Dorf','Blühende Gemeinde','Kleine Stadt','Entdeckerinsel','Archipel','Lebenswelt','Inselparadies']
const spots=[[-5.7,-1.45],[-7,-9],[6,-9],[5.75,-1.7],[-12,-3],[11,-6],[-11,7],[10,7],[3.6,13]]
const roofs=['#df5638','#40858f','#6986ae','#3c9991','#936349','#9867a9','#497bb5','#589961','#387b99']
const cats=['Erholung','Schule','Allgemeinwissen','Kochen','Kreativität','Musik','Bewegung','Natur','Entdeckung']
const newState=()=>({version:2,zone:'green',realm:'Aetheria',met:false,boss:false,secret:false,trophy:false,seals:[],visits:[],bestiary:[],born:Date.now(),name:'Alex',island:'Sonnenbucht',style:{skin:'#edb384',hair:'#653421',shirt:'#234956',pants:'#42657f',shoes:'#85492b',cut:0,hat:0,bag:false,glasses:false},interests:'',goals:'',people:structuredClone(residents),buildings:defaults.map((name,i)=>({name,type:i,level:[0,3,8].includes(i)?1:0,x:spots[i][0],z:spots[i][1],rot:0,color:roofs[i],cat:cats[i]})),weather:'Sonne',season:'Sommer',time:'Tag',quality:'Auto',iso:false,volume:22,events:[],history:[],skills:{},xp:0,coins:75,wood:4,stone:2,found:[],deco:[5,28,33,51,60,67,78,129,28].map((item,i)=>({item,room:[0,0,0,1,1,2,2,3,3][i],x:[-3,2,0,-2,3,-2,2,2,-3][i],z:[-2,0,-2,-2,-3,-1,-3,-3,-1][i],rot:0})),custom:[],extra:[],fav:[],blocked:[],active:['story0'],chapter:0,log:[],receipts:{}})
let toastTimer
function toast(text){$('toast').textContent=text;$('toast').className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').className='',3000)}
function parse(str){
 let a=JSON.parse(str,(k,v)=>['__proto__','constructor','prototype'].includes(k)?undefined:v)
 if(!a||![1,2,3].includes(a.version)||!Array.isArray(a.buildings)||a.buildings.length<9||!Array.isArray(a.history)||!a.style||!Array.isArray(a.people))throw Error()
 let n=newState()
 for(let k in n)if(k in a&&(typeof a[k]!==typeof n[k]||a[k]===null||Array.isArray(n[k])!==Array.isArray(a[k])))throw Error()
 if(!a.buildings.every(o=>o&&Number.isInteger(o.type)&&o.type>=0&&o.type<9&&Number.isInteger(o.level)&&o.level>=0&&o.level<=5&&[o.x,o.z,o.rot].every(Number.isFinite)&&typeof o.name==='string')||!a.buildings[0].level||!a.people.every(p=>p&&p.style&&typeof p.name==='string')||!a.deco?.every(o=>Number.isInteger(o.item)&&catalog[o.item]&&[o.x,o.z,o.rot].every(Number.isFinite)))throw Error()
 for(let k of ['journal','projects','events','custom','history'])if(a[k]&&(!Array.isArray(a[k])||a[k].some(o=>!o||typeof o!=='object')))throw Error()
 if(a.events?.some(o=>!o.start||!o.end||!o.date||!Array.isArray(o.done)||!Array.isArray(o.people)))throw Error()
 if(a.history.some(o=>typeof o.id!=='string'||!Number.isFinite(Date.parse(o.date))))throw Error()
 let next={...n,...a,version:3}
 if(!['home','green','temple','coast','tide','peak','storm'].includes(next.zone)||next.seals.length>3||next.seals.some((v,i)=>v!==[0,2,1][i])||next.history.some(o=>typeof o.title!=='string'))throw Error()
 if([next.xp,next.coins,next.wood,next.stone].some(x=>!Number.isSafeInteger(x)||x<0))throw Error()
 if(next.journal?.some(m=>typeof m.title!=='string'||typeof m.date!=='string'||!Number.isFinite(Date.parse(m.date))))throw Error()
 if(a.rpg){
  for(let k of ['skills','owned','routines'])if(!Array.isArray(a.rpg[k]))throw Error()
  if(!a.rpg.materials||typeof a.rpg.materials!=='object'||!a.rpg.routines.every(o=>o&&typeof o.title==='string'&&typeof o.id==='string'))throw Error()
 }
 initRpg(next)
 initJourney(next)
 if([next.rpg.treasure,next.rpg.essence,next.rpg.points,next.rpg.experiences,...Object.values(next.rpg.materials)].some(v=>!Number.isSafeInteger(v)||v<0))throw Error()
 if(!next.rpg.owned.every(id=>typeof id==='string'&&Object.hasOwn(equipment,id)))throw Error()
 if(next.custom.some(q=>typeof q.title!=='string'||typeof q.id!=='string'||!Number.isFinite(q.min)||!Number.isInteger(q.level)))throw Error()
 if(next.bestiary.some(id=>typeof id!=='string'))throw Error()
 if(!next.rpg.skills.every(id=>typeof id==='string')||new Set(next.rpg.owned).size!==next.rpg.owned.length)throw Error()
 if([next.music,next.volume,next.ambience].some(v=>v!=null&&(!Number.isFinite(v)||v<0||v>100)))throw Error()
 return next
}
let s=newState(),storageOK=true,store
s.version=3
try{
 store=await archive()
 const raw=await store.read()
 if(raw)s=parse(raw)
}catch{storageOK=false;toast('Spielstand nicht lesbar. Automatisches Speichern pausiert. Bitte Sicherung laden.')}
initRpg(s)
initJourney(s)
s.music??=0
s.ambience??=0
s.rpg.difficulty??=1
function storageError(error){
 toast(error?.message?.startsWith('Ein anderer')?error.message:'Speichern fehlgeschlagen. Bitte JSON exportieren.')
}
function save(){
 if(!storageOK){storageError();return false}
 store.write(JSON.stringify(s)).catch(storageError)
 return true
}
async function backup(){
 if(!storageOK)return storageError()
 try{await store.write(JSON.stringify(s),'backup');toast('Sicherung angelegt.')}catch(e){storageError(e)}
}
function download(blob,name){let link=document.createElement('a');link.download=name;link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)}
async function restore(raw,slot='backup'){
 const writable=storageOK
 try{
  let next=parse(raw??await store.read(slot))
  if(!confirm('Diese Insel laden? Der aktuelle Stand wird ersetzt.'))return
  storageOK=false
  await store.write(JSON.stringify(next),'current',true)
  location.reload()
 }catch{storageOK=writable;toast('Sicherung fehlt, ist ungültig oder passt nicht in den Speicher.')}
}
function upload(){let input=document.createElement('input');input.type='file';input.accept='.json';input.onchange=async()=>{const file=input.files[0];if(!file)return;if(file.size>64*1024*1024)return toast('Datei größer als 64 MiB.');try{await restore(await file.text())}catch{toast('Datei nicht lesbar.')}};input.click()}
let audio
function sound(type='tap'){
 if(!window.AudioContext||(!s.music&&!s.ambience&&!s.volume))return
 try{
 if(!audio){audio=new AudioContext();score(audio,s)}
 if(audio.state==='suspended')audio.resume()
 if(!s.volume)return
 let len=type==='step'?.094:type==='reward'?.48:.116,buf=audio.createBuffer(1,Math.floor(audio.sampleRate*len),audio.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++){let p=i/data.length;data[i]=(Math.random()-.5)*Math.exp(-5*p)*(type==='reward'?Math.sin(22*p)**2:1)}
 let source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
 source.buffer=buf;filter.frequency.value=type==='step'?520:type==='reward'?5800:1050;gain.gain.value=s.volume*.008;source.connect(filter).connect(gain).connect(audio.destination);source.start()
 }catch{}
}
const lvl=()=>progress(s.xp).level
const stage=()=>[0,30,90,180,300,450,650,925,1250,1700].filter(x=>s.xp>=x).length
const allCats=()=>[...new Set([...categories,...s.extra])]
let game,current=null,stack=[],handlers=[],placing=false,undo=[],filter={},questFilters={},timer
function panel(title,html){
 $('title').textContent=title;$('body').innerHTML=html;$('body').scrollTop=0;$('panel').hidden=false;$('back').hidden=!stack.length;document.body.classList.add('open');game?.reset()
}
function close(){if(!game){openWorld();return}document.activeElement?.blur();$('panel').hidden=true;document.body.classList.remove('open');current=null;stack=[];game?.unpreview();hud()}
function back(){let p=stack.pop();if(p)go(...p,true);else close()}
$('close').onclick=close;$('back').onclick=back
function refresh(){save();game?.setup();hud()}
const btn=(label,fn,cls='')=>'<button type="button" class="'+cls+'" data-do="'+(handlers.push(fn)-1)+'">'+label+'</button>'
$('body').addEventListener('click',e=>{let b=e.target.closest('[data-do]');if(b){sound();handlers[+b.dataset.do]?.()}})
const nav=(label,page,arg,cls='soft')=>btn(label,()=>go(page,arg),cls)
const row=(...a)=>'<div class="row">'+a.join('')+'</div>'
const card=(a,c='')=>'<div class="card '+c+'">'+a+'</div>'
const field=(label,key,value='',type='text',extra='')=>'<label>'+label+'<input '+extra+' type="'+type+'" name="'+key+'" value="'+esc(value)+'"></label>'
const select=(label,key,opts,val)=>'<label>'+label+'<select name="'+key+'">'+opts.map(o=>{let [id,name]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(id)+'" '+(String(val)===String(id)?'selected':'')+'>'+esc(name)+'</option>'}).join('')+'</select></label>'
const form=(html,submit)=>'<form id="form">'+html+'<button type="submit" class="full">'+submit+'</button></form>'
const onSubmit=f=>$('form').onsubmit=e=>{e.preventDefault();f(Object.fromEntries(new FormData(e.target)))}
const gr=(...a)=>'<div class="grid">'+a.join('')+'</div>'
const playerPortrait=()=>{let p=s.style;return `<svg viewBox="0 0 56 56"><path fill="${esc(p.shirt)}" d="M5 59q4-18 23-18t23 18"/><circle fill="${esc(p.hair)}" cx="28" cy="24" r="20"/><ellipse fill="${esc(p.skin)}" cx="28" cy="29" rx="17" ry="16"/><path fill="${esc(p.hair)}" d="M10 26Q8 4 29 6q18 1 18 20l-12-9q-3 5-14 6l4-5z"/><g fill="#382520"><ellipse cx="22" cy="29" rx="2" ry="3"/><ellipse cx="35" cy="29" rx="2" ry="3"/></g><path d="M25 35q3 4 6 0" fill="none" stroke="#632d20" stroke-width="1.8" stroke-linecap="round"/>${p.hat?'<path d="M9 19q2-16 19-16t19 16z" fill="'+esc(p.shirt)+'"/><rect x="7" y="15" rx="4" width="38" height="6" fill="#ffca58"/>':''}</svg>`}
const slots=[['map','Karte'],['quests','Quests'],['build','Bauen'],['generator','Abenteuer'],['week','Woche'],['bag','Rucksack'],['menu','Menü']]
$('dock').innerHTML=slots.map(([k,n])=>'<button data-nav="'+k+'" class="'+(k==='generator'?'hero':'')+'">'+icon(k)+n+'</button>').join('')
$('hud').addEventListener('click',e=>{let b=e.target.closest('[data-nav]');if(!b)return;sound();let page=b.dataset.nav;if(page==='interact')game.interact();else if(page==='photo')game.photo();else go(page,b.dataset.id)})
function hud(){
 if(!game)return
 document.body.classList.toggle('adventure',s.zone!=='home')
 if(s.zone!=='home'){drawHUD();return}
 $('realmUI').innerHTML='';$('hud').hidden=false;lastPrompt='';$('action').innerHTML=''
 const room=game?.room()??-1
 $('left').innerHTML='<button data-nav="profile" class="player" aria-label="Profil bearbeiten"><span class="portrait">'+playerPortrait()+'</span><span><b>'+esc(s.name)+'</b><span class="level">Lv. '+lvl()+' <span class="xp"><i style="width:'+(progress(s.xp).percent)+'%"></i></span></span></span></button><button class="money" data-nav="bag"><span class="coin">✦</span>'+s.coins+'</button>'
 const date=new Date(),time=date.toTimeString().slice(0,5)
 $('right').innerHTML='<button class="clock" data-nav="week">'+icon('sun')+'<span>'+date.toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'})+'</span>'+time+'</button><button class="photo" aria-label="Inselfoto" data-nav="photo">'+icon('photo')+'</button><button aria-label="Einstellungen" data-nav="settings">'+icon('setting')+'</button>'
 let q=find(s.active[0]),ev=eventsOn(s.events).find(x=>x.start<=time&&x.end>time)
 $('task').innerHTML='<button data-nav="'+(q?'detail':'story')+'" data-id="'+esc(q?.id||'')+'"><i>'+icon(q?'flag':'leaf')+'</i><span><small>'+(q?'Aktive Quest · '+q.min+' Min.':'Inselgeschichte')+'</small><strong>'+esc(q?.title||s.island)+'</strong></span></button>'+(ev?'<button data-nav="week">'+icon('week')+esc(ev.title)+' · '+esc(s.buildings[ev.home]?.name)+'</button>':'')
 $('space').innerHTML=room<0?'<button data-nav="green">'+icon('generator')+' Greenhaven</button>':'<button data-nav="rooms">'+icon('house')+rooms[room]+'</button><button data-nav="exit">Nach draußen</button>'
 $('guide').innerHTML='<div><kbd>W A S D</kbd> Laufen</div><div><kbd>F</kbd> Aktion &nbsp; <kbd>Q E</kbd> Kamera</div>'
}
let lastPrompt=''
function prompt(o,sit){
 let label=o?o.label:sit?'Aufstehen':'Hinsetzen'
 if(label===lastPrompt)return
 lastPrompt=label;$('action').innerHTML=o||sit||matchMedia('(pointer:coarse)').matches?'<button data-nav="interact"><kbd>F</kbd>'+esc(label)+'</button>':''
}
const stick=$('joystick')
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
stick.onpointermove=e=>{if(!stick.hasPointerCapture(e.pointerId))return;let b=stick.getBoundingClientRect(),x=e.clientX-b.left-49,z=e.clientY-b.top-49,f=Math.max(1,Math.hypot(x,z)/36);game.joy(x/f/36,z/f/36);stick.firstChild.style.transform='translate('+x/f+'px,'+z/f+'px)'}
stick.onlostpointercapture=()=>{game.joy(0,0);stick.firstChild.style.transform=''}

const chapters=[
 ['Eine Insel für dich','Mira findet vor deiner Tür eine Flaschenpost. Auf dem Papier ist nur ein leerer Umriss zu sehen. „Die Insel wartet auf deine erste Erinnerung.“','Schau dich kurz um. Wähle etwas aus deinem Alltag, das du auf deiner Insel wiederfinden möchtest.','Entdeckung'],
 ['Ein Licht im Fenster','Die erste Linie auf der Karte führt bis zu deiner Tür. Innen fehlt noch etwas Gemütlichkeit.','Richte dir einen kleinen, gemütlichen Platz zum Ausruhen ein.','Erholung'],
 ['Der fehlende Maßstab','Taro hält die Karte an den Horizont. „Passt genau. Wenn ich ein Auge zukneife.“','Zeichne den Grundriss eines vertrauten Raums aus dem Gedächtnis.','Kreativität'],
 ['Wind aus Papier','Ein gefaltetes Boot mit einem grünen Punkt auf dem Segel liegt am Steg.','Falte ein kleines Papierboot oder zeichne ein Schiff mit deinem eigenen Zeichen.','Praktische Fähigkeiten'],
 ['Ein grüner Punkt','Lio erkennt das Zeichen. Es markiert eine Pflanze, die früher überall auf der Insel wuchs.','Betrachte eine Pflanze. Finde ein Detail, das du bisher übersehen hast.','Natur'],
 ['Das Blätterbuch','Juri sucht in einem Buch, aus dem beim Öffnen drei trockene Blätter fallen.','Lies ein paar Seiten aus einem Buch deiner Wahl.','Lernen'],
 ['Rezept mit Lücke','Zwischen den Seiten liegt ein Rezept. Die letzte Zutat ist ein großer Klecks.','Überlege dir aus vorhandenen Zutaten eine neue Snackidee.','Kochen'],
 ['Picknickpost','Mira hat eine Einladung an alle geschrieben. Nun sucht sie ein Briefmarkenmotiv.','Entwirf eine kleine Briefmarke für deine Insel.','Kreativität'],
 ['Die leise Bühne','Vor dem Picknick lauscht Sami in den Wald. Die schönsten Geräusche kennt er noch gar nicht.','Nimm dir eine ruhige Minute und höre auf die Geräusche um dich herum.','Erholung'],
 ['Tanzende Schatten','Auf dem Dorfplatz tanzen die Blätter im Wind. Kaja tanzt einfach mit.','Bewege dich so, wie es dir gerade guttut, auch im Sitzen.','Bewegung'],
 ['Die warme Bank','Auf der Bank ist ein Platz für einen Gast frei.','Überlege, mit wem du gern Zeit verbringen würdest und was ihr machen könntet.','Freundschaften'],
 ['Die Spur der Wolken','Die Sonne verschwindet hinter einer Wolke in Form eines Wals. Taro zückt sofort den Stift.','Entdecke am Himmel oder in einem Muster eine Fantasiefigur.','Spaß'],
 ['Drei Inselwörter','Ein Schild am Strand ist in einer Sprache beschriftet, die nur die Möwen lesen können.','Finde heraus, wie man Meer, Wind oder Sonne in einer anderen Sprache sagt.','Sprachen'],
 ['Das Archiv','Ove hat achtunddreißig leere Schachteln und eine einzige Muschel. Er plant eine Ausstellung.','Wähle einen Gegenstand aus und verfasse einen Satz für sein Museumsschild.','Kultur'],
 ['Werkstatt am Meer','Bo hält die Muschel ans Ohr und hört ein leises Klappern. Zeit, die Werkstatt zu ordnen.','Sortiere eine kleine Sammlung oder ein Fach nach deinem eigenen System.','Organisation'],
 ['Ein freier Tag','Heute bleibt die Werkstatt zu. Am Türgriff hängt eine kleine Hängematte für Käfer.','Gönn dir eine Pause ohne festes Ziel.','Erholung'],
 ['Über den Horizont','Am Abend blitzt ein Licht auf der Nachbarinsel. Ayla winkt mit einer Sternkarte.','Schau auf einer Karte nach, wo du einmal hinreisen möchtest.','Entdeckung'],
 ['Der neue Steg','Die alte Karte ist fast voll. Nur eine dünne Linie trennt die Inseln.','Baue eine kleine Brücke aus Papier und zwei Büchern.','Praktische Fähigkeiten'],
 ['Der letzte Fleck','Unter der Brücke erkennt Mira einen Schriftzug. Er hat die Form deines ersten Inselzeichens.','Erinnere dich an etwas Schönes der letzten Zeit und halte es mit einem Bild oder Satz fest.','Kreativität'],
 ['Post an morgen','Auf der Rückseite der Karte steht jetzt deine Geschichte. Mira holt ein leeres Blatt hervor.','Schreibe eine freundliche Nachricht an dein zukünftiges Ich. Behalte sie für dich.','Kommunikation']
].map(([title,intro,desc,cat],i)=>({id:'story'+i,title,intro,desc,cat,min:[2,5,10,5,3,10,5,10,1,5,3,3,5,5,5,10,5,10,5,5][i],level:1,repeat:false,building:Math.max(0,cats.indexOf(cat))}))
function residentQuests(){return s.people.flatMap((p,i)=>p.quest?[{id:'person'+i,title:p.quest,desc:p.quest,intro:p.name+' · '+p.role,cat:s.buildings[p.home]?.cat||'Spaß',level:1,min:10,building:p.home,repeat:false}]:[])}
function find(id){return [...chapters,...s.custom,...quests,...residentQuests()].find(q=>q.id===id)}
const api={s,sound,btn,nav,row,gr,card,field,select,form,onSubmit,day,dailyTemplates:()=>dailyTemplates(s),panel,go,save,refresh,close,toast,esc,get categories(){return allCats()},award,backup,restore,download:()=>download(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}),'LIFEQUEST-'+day()+'.json'),upload,preview:style=>game.preview(style),level:lvl}
$('hud').insertAdjacentHTML('beforeend','<section id="realmUI"></section>')
async function openWorld(page,arg){
 if(game||leavingQuick)return
 leavingQuick=true
 try{
  if(!storageOK)throw Error('Speicher nicht verfügbar')
  await store.write(JSON.stringify(s))
  startWorld()
  if(page)go(page,arg)
  else close()
 }catch(err){
  if(game)throw err
  toast('Welt konnte nicht geöffnet werden. Prüfe Speicher und WebGL 2.')
 }finally{leavingQuick=false}
}
function startWorld(){
 game=world($('scene'),s,{go,stage,sound,toast,hud,download,prompt,save,overlay,page:()=>current?.[0],busy:()=>!!current,escape:()=>placing?cancelPlace():current?back():go('menu'),valid:ok=>{if($('place'))$('place').disabled=!ok},placed:p=>placed(p)})
 document.body.classList.remove('quickOnly')
 $('close').setAttribute('aria-label','Schließen')
 if(location.hash==='#quick'&&location.protocol!=='file:')history.replaceState(null,'',location.pathname+location.search)
 hud()
}
let leavingQuick=false
if(location.hash==='#quick'){
 document.body.classList.add('quickOnly')
 $('close').setAttribute('aria-label','3D-Welt öffnen')
 go('daily')
}else startWorld()
save();let simulatedHour=new Date().getHours()
setInterval(()=>{if(game&&!current&&!placing){hud();let hr=new Date().getHours();if(hr!==simulatedHour){simulatedHour=hr;if(s.time==='Auto'||s.weather==='Auto'||s.season==='Auto')game.setup()}}},30000)
requestAnimationFrame(()=>{$('load').hidden=true})
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline-Installation nicht verfügbar.'))

function go(page,arg,replace=false){
 if(!game&&page!=='daily')return openWorld(page,arg)
 if(current&&!replace&&current[0]!==page)stack.push(current)
 game?.unpreview();handlers=[];current=[page,arg]
 if(page==='home'||page==='green'||page==='leave'){travelZone(page==='home'?'home':'green',0,page==='leave'?-23:12);return}
 if(page==='map'&&s.zone!=='home')page='atlas'
 if(journeyPage(page,arg,api,travelZone))return
 if(page==='guilds')return guildPage(api,quests,finished)
 if(['build','shop','deco','building','rooms','newPlace'].includes(page)&&s.zone!=='home'){game.switchTo('home');save();hud()}
 if(['daily','reality','gear','forge','vault','skills','pet','epic'].includes(page))return reality(page,arg,api)
 if(['campaign','atlas','elara','portal','victory','seal','riddle','secret','shrine','adventureMenu','legend','display'].includes(page))return storyPage(page,arg)
 if(page==='menu'&&s.zone!=='home')return storyPage('adventureMenu')
 if(['week','people','profile','settings','book'].includes(page))return life(page,api,arg)
 if(page==='exit'){close();game.enter(-1);return}
 if(page==='museum'){
  if(s.zone!=='home')travelZone('home')
  else close()
  game.enter(4)
  return
 }
 if(page==='exhibit'){
  const entry=s.journal?.[arg]
  if(!entry?.exhibit)return go('book')
  return panel(entry.title,card('<small>'+esc(entry.date)+' · '+esc(entry.kind)+'</small><p>'+esc(entry.note)+'</p>')+nav('Erinnerungsbuch','book'))
 }
 if(page==='photo'){close();game.photo();return}
 if(page==='menu'){
  panel('LIFEQUEST',row(nav('Gilden','guilds'),nav('Greenhaven','green',null,''),nav('Dauerquests','daily'),nav('Ausrüstung','gear'))+card('<small>MEINE INSEL · STUFE '+stage()+'</small><h2>'+esc(s.island)+'</h2><p>'+stages[stage()-1]+' · '+s.xp+' XP</p>'+nav('Inselgeschichte','story',null,''),'accent')+gr(...[['profile','Profil & Outfit','profile'],['people','Bewohner','people'],['book','Erinnerungen','quests'],['skills','Fähigkeiten','star'],['projects','Projekte','flag'],['custom','Eigene Quest','leaf'],['photo','Inselfoto','photo'],['settings','Einstellungen','setting']].map(([key,title,ic])=>nav(icon(ic)+title,['skills','projects'].includes(key)?'book':key,['skills','projects'].includes(key)?key:undefined,'soft tile')))+card('<h4>So spielst du</h4><p>Gehe mit WASD, Pfeiltasten oder einem Tipp auf den Boden. Halte Umschalt zum Rennen. Ziehe die Kamera mit der Maus oder einem Finger. Nutze das Mausrad oder zwei Finger zum Zoomen.</p><p>Mit F sprichst du Figuren an, öffnest Orte oder setzt dich hin. J öffnet die Quests, M die Karte, B den Baumodus.</p><p>Benutze dein Profil, um der Insel einen Namen zu geben. Bestätige echte Abenteuer im Questbuch. Mit den Materialien baust du deine Welt aus.</p>'))
  return
 }
 if(['quests','story','detail','custom','generator'].includes(page))return questPage(page,arg)
 return islandPage(page,arg)
}
function award(q){
 if(!q||finished(q)||q.id.startsWith('story')&&q.id!=='story'+s.chapter)return false
 let error=check(s,q);if(error){toast(error);return false}
 let amount=reward(q),prev=stage()
 s.xp+=amount;s.coins+=Math.round(amount*.8);s.wood+=2;s.stone++
 s.skills[q.cat]=(Object.hasOwn(s.skills,q.cat)?Number(s.skills[q.cat])||0:0)+amount
 s.receipts[q.id]=day()
 s.history.push({id:q.id,title:q.title,cat:q.cat,guild:q.guild||'',xp:amount,date:new Date().toISOString(),note:q.note||''})
 let bonus=grant(s,q)
 s.active=s.active.filter(x=>x!==q.id)
 if(q.id==='story'+s.chapter){s.chapter++;if(chapters[s.chapter])s.active.push(chapters[s.chapter].id)}
 sound('reward');save();hud()
 if(stage()!==prev||s.history.length<=11)game?.setup()
 toast('+'+amount+' XP · +'+Math.round(amount*.8)+' Gold · '+bonus+(stage()>prev?'   ✦   '+stages[stage()-1]:''))
 return true
}
function finished(q){let then=s.receipts[q.id];return !!then&&(!q.repeat||then===day()||q.repeat==='weekly'&&Date.parse(day())-Date.parse(then)<604800000)}
function reward(q){if(q.points)return Math.min(100,Math.max(1,Math.round(q.points)));return Math.min(75,25+5*(q.level||1)+Math.floor(Math.min(60,q.min)/10)*5)}

function toggle(list,id){let i=list.indexOf(id);if(i<0)list.push(id);else list.splice(i,1);save()}
function qcard(q){
 if(!q)return ''
 return card('<small>'+esc(q.cat)+' · '+q.min+' Min. · '+(finished(q)?'Erledigt':'+'+reward(q)+' XP')+(s.fav.includes(q.id)?' · ★':'')+'</small><h4>'+esc(q.title)+'</h4><p>'+esc(q.desc)+'</p>'+row(nav(finished(q)?'Ansehen':s.active.includes(q.id)?'Quest öffnen':'Details','detail',q.id,''),!finished(q)&&!s.active.includes(q.id)?btn('Annehmen',()=>activate(q),'soft'):''),s.active.includes(q.id)?'accent':'')
}
function activate(q){
 if(!q||finished(q))return
 s.active=[q.id,...s.active.filter(x=>x!==q.id)];save();close();toast('Aktiv · '+q.title)
}
function questPage(page,arg){
 if(page==='detail'){
  const q=find(arg)
  if(!q)return go('quests',undefined,true)
  const amount=reward(q),done=finished(q),active=s.active.includes(q.id),own=s.custom.includes(q),isStory=chapters.includes(q)
  let info='<small>'+esc(q.cat)+' · '+q.min+' Minuten · '+['','Leicht','Mittel','Aufwendig'][q.level]+'</small><h2>'+esc(q.title)+'</h2><p>'+esc(q.desc)+'</p>'
  if(q.requires)info+='<small>Voraussetzung · '+esc(q.requires)+'</small>'
  if(q.materials)info+='<small>Material · '+esc(q.materials)+'</small>'
  if(q.goal)info+='<small>Geschafft, wenn … '+esc(q.goal)+'</small>'
  info+=feedbackButtons(q,api)
  panel(isStory?'Kapitel '+(chapters.indexOf(q)+1):'Dein Abenteuer',(q.intro?card('<p>'+esc(q.intro)+'</p>','accent'):'')+card(info+'<p><b>+'+amount+' XP · +'+Math.round(amount*.8)+' Münzen</b></p><small>+2 Holz · +1 Stein · '+(q.repeat==='weekly'?'Wöchentlich':q.repeat?'Täglich wiederholbar':'Einmalig')+'</small>')+
   (done?card('✓ Bereits bestätigt. '+(q.repeat?'Du kannst die Aufgabe später wiederholen.':'')):(active?
    card('<h4>Im echten Leben erledigt?</h4><label>Erinnerung (optional)<textarea id="note" maxlength="800" placeholder="Was möchtest du behalten?"></textarea></label>'+btn('Ja, Quest abschließen',()=>{if(award({...q,note:$('note').value.trim()})){close();sparkles() }},'full')+row(btn('Zurücklegen',()=>{toggle(s.active,q.id);close()},'soft'),s.active[0]!==q.id?btn('Anheften',()=>activate(q),'soft'):'')):btn('Quest annehmen',()=>activate(q),'full')))+
   row(btn(s.fav.includes(q.id)?'★ Favorit entfernen':'☆ Merken',()=>{toggle(s.fav,q.id);go(page,arg,true)},'soft'),
   !isStory?btn(s.blocked.includes(q.id)?'Wieder vorschlagen':'Nicht vorschlagen',()=>{toggle(s.blocked,q.id);go(page,arg,true)},'soft'):'',
   own?nav('Bearbeiten','custom',arg):'',nav('Ort · '+esc(s.buildings[q.building]?.name),'building',q.building),isStory?nav('Geschichte','story'):''))
  return
 }
 if(page==='story'){
  panel('Inselgeschichte',card('<small>'+esc(s.island)+' · '+s.chapter+' von '+chapters.length+' Kapiteln</small><h3>'+stages[stage()-1]+'</h3>Erlebe die Geschichte in deinem Tempo. Jede echte Aktivität lässt die Insel wachsen.','accent')+(chapters[s.chapter]?qcard(chapters[s.chapter]):'<h3>Alle Kapitel erlebt!</h3>')+chapters.slice(0,s.chapter).reverse().map(q=>card('<h4>✓ '+esc(q.title)+'</h4><p>'+esc(q.intro)+'</p>')).join('')+nav('Alle Quests','quests'));return
 }
 if(page==='custom'){
  let old=s.custom.find(q=>q.id===arg),q=old||{}
  panel(old?'Quest bearbeiten':'Eigene Quest',form(field('Titel','title',q.title,'text','required maxlength="95"')+'<label>Was möchtest du tun?<textarea name="desc" maxlength="600">'+esc(q.desc)+'</textarea></label>'+field('Abschlusskriterium','goal',q.goal)+gr(select('Kategorie','cat',allCats(),q.cat||'Spaß'),field('Neue Kategorie','extra','','text','maxlength="32"'),field('Zeit in Minuten','min',q.min||15,'number','min="1" max="10080" required'),select('Schwierigkeit','level',[[1,'Leicht'],[2,'Mittel'],[3,'Aufwendig']],q.level),select('Ort','building',s.buildings.map((b,i)=>[i,b.name]),q.building),select('Wiederholung','repeat',[['no','Einmal'],['yes','Täglich'],['weekly','Wöchentlich']],q.repeat===true?'yes':q.repeat),select('Umgebung','place',[['both','Überall'],['in','Drinnen'],['out','Draußen']],q.place),select('Begleitung','social',[['solo','Allein'],['group','Gemeinsam']],q.social?'group':'solo'),select('Bereich','kind',['Freizeit','Lernen'],q.kind),select('Budget','cost',[['no','Kostenlos'],['yes','Mit Kosten']],q.cost?'yes':'no')),old?'Speichern':'Quest erstellen'))
  onSubmit(f=>{
   if(!f.title.trim())return toast('Gib der Quest einen Titel.')
   let cat=f.extra.trim()||f.cat;if(!allCats().includes(cat))s.extra.push(cat)
   Object.assign(q,{...f,id:old?.id||'own'+uuid(),cat,desc:f.desc||f.title,min:+f.min,building:+f.building,level:+f.level,social:f.social==='group',cost:f.cost==='yes',repeat:f.repeat==='yes'||(f.repeat==='weekly'?'weekly':false)})
   if(!old)s.custom.push(q);save();go('detail',q.id,true)
  });return
 }
 if(page==='generator'){
  let opts=[['','Egal']],n=[...opts,[1,'Wenig'],[2,'Mittel'],[3,'Viel']]
  const sel=(label,k,a)=>select(label,k,a,filter[k])
  panel('Abenteuer finden','<p>Was passt jetzt zu dir?</p>'+form(sel('Abenteuermodus','mode',[...opts,['quick','Kurz · 5–15 Min.'],['short','Kleine Tour · 15–30 Min.'],['standard','Auszeit · 30–60 Min.'],['great','Große Tour · 1–3 Std.'],['day','Tagesausflug'],['weekend','Wochenende'],['cozy','Erholung'],['discovery','Entdeckung'],['creative','Kreativität'],['knowledge','Wissen'],['cooking','Kochen'],['skill','Fähigkeit üben'],['social','Gemeinsam'],['offline','Bildschirmarme Ideen'],['epic','Langzeitprojekt']])+gr(sel('Zeit','min',[...opts,...[5,10,15,30,45,60,120,240].map(v=>[v,'Bis '+v+' Min.'])]),sel('Energie','energy',n),sel('Stimmung','mood',[...opts,'ruhig','neugierig','aktiv','kreativ']),sel('Umgebung','place',[...opts,['in','Drinnen'],['out','Draußen']]),sel('Begleitung','social',[...opts,['solo','Allein'],['group','Gemeinsam']]),sel('Kategorie','cat',[...opts,...allCats()]),sel('Schwierigkeit','level',[...opts,[1,'Leicht'],[2,'Bis mittel'],[3,'Alle']]),sel('Budget','budget',[['free','Kostenlos'],['paid','Auch mit Kosten']]),sel('Hilfsmittel','tools',[...opts,['none','Ohne aufgeführtes Material'],['paper','Höchstens Papier & Stifte']]),sel('Bereich','kind',[...opts,'Lernen','Freizeit']),sel('Erfahrung','novelty',[...opts,['new','Neu'],['known','Bekannt']]))+field('Interessen','interests',filter.interests??s.interests)+field('Materialien zur Hand','materials',filter.materials)+field('Ausschließen · Stichwörter mit Komma','avoid',filter.avoid),'Abenteuer vorschlagen')+'<div id="results"></div>')
  const show=()=>{let list=suggest([...quests,...s.custom].filter(q=>!finished(q)),{...filter,goals:s.goals,feedback:s.rpg.feedback},s.history,s.fav,s.blocked);$('results').innerHTML=list.length?list.map(qcard).join(''):card('Keine passenden Abenteuer. Versuche es mit weniger Filtern.');$('results').scrollIntoView({block:'start',behavior:'smooth'})}
  onSubmit(f=>{filter=f;show()});return
 }
 let tab=arg||'aktiv'
 let tabs=[['aktiv','Meine'],['alle','Entdecken'],['eigen','Eigene'],['story','Story'],['fav','Favoriten'],['challenge','Challenges'],['blocked','Ausgeblendet']]
 panel('Questbuch','<div class="tabs">'+tabs.map(([k,l])=>nav(l,k==='story'?'story':'quests',k,k===tab?'on':'')).join('')+'</div>'+row(nav('Dauerquests','daily',null,''),nav('Epic','epic'),nav('+ Eigene Quest','custom',null,''),nav('Verlauf','book','stats'))+'<div id="filters"></div><div id="results"></div>')
 if(tab==='aktiv'){
  $('results').innerHTML=(s.active.map(id=>qcard(find(id))).join('')||'<p>Nimm ein Abenteuer an, wenn du Lust hast.</p>')+'<h3>Ideen für heute</h3>'+suggest(quests.filter(q=>!finished(q)&&!s.active.includes(q.id)),{min:30,budget:'free',interests:s.interests,goals:s.goals,feedback:s.rpg.feedback},s.history,s.fav,s.blocked).slice(0,3).map(qcard).join('');return
 }
 let list=tab==='eigen'?s.custom:tab==='fav'?s.fav.map(find).filter(Boolean):tab==='blocked'?s.blocked.map(find).filter(Boolean):tab==='challenge'?quests.filter(q=>q.challenge):[...quests,...s.custom]
 $('filters').innerHTML='<form id="search">'+field('Suche','text',questFilters.text,'search')+gr(select('Kategorie','cat',[['','Alle'],...allCats()],questFilters.cat),select('Zeit','min',[['','Alle'],...[5,15,30,60,120].map(v=>[v,'Bis '+v+' Min.'])],questFilters.min))+'</form>'
 function results(n=12){let f=questFilters=Object.fromEntries(new FormData($('search'))),visible=list.filter(q=>(!f.cat||q.cat===f.cat)&&(!f.min||q.min<=+f.min)&&(q.title+' '+q.desc).toLowerCase().includes(f.text.toLowerCase()))
 $('results').innerHTML='<small>'+visible.length+' Abenteuer</small>'+visible.slice(0,n).map(qcard).join('')+(visible.length>n?btn('Mehr anzeigen',()=>results(n+12),'soft full'):'')}
 $('search').oninput=()=>results();$('search').onsubmit=e=>e.preventDefault();results()
}
function sparkles(){
 for(let i=0;i<24;i++){
 let el=document.createElement('span');el.textContent='✦';el.style.cssText='position:fixed;left:50%;top:48%;color:'+(i%2?'#ffcd42':'white')+';pointer-events:none;font-size:25px;z-index:5'
 document.body.append(el);let a=i*2.39,d=65+Math.random()*160
 el.animate([{transform:'scale(.3)'},{transform:'translate('+Math.cos(a)*d+'px,'+Math.sin(a)*d+'px) rotate(140deg)',opacity:0}],{duration:900,easing:'ease-out'}).finished.then(()=>el.remove())
 }
}
function begin(obj,type='deco',price=0){
 if(s.coins<price)return toast('Dafür fehlen noch '+(price-s.coins)+' Münzen.')
 if(type==='building'&&game.room()>=0)game.enter(-1)
 close();placing=true;$('hud').hidden=true
 let box=$('builder');box.hidden=false
 box.innerHTML='<small>Auf den Boden tippen</small><button id="rotate" class="soft">Drehen</button><label><input id="grid" type="checkbox" checked>Raster</label>'+['←','↑','↓','→'].map((l,i)=>'<button class="soft" id="shift'+i+'">'+l+'</button>').join('')+'<button id="place">Platzieren'+(price?' · '+price:'')+'</button><button class="soft" id="cancel">Abbrechen</button>'
 $('rotate').onclick=game.rotate;$('cancel').onclick=cancelPlace;$('grid').onchange=e=>game.grid(e.target.checked);$('place').onclick=game.confirmPlace
 ;[[-.5,0],[0,-.5],[0,.5],[.5,0]].forEach(([x,z],i)=>$('shift'+i).onclick=()=>game.shift(x,z))
 game.place(obj,type,true)
}
function cancelPlace(){placing=false;$('hud').hidden=false;$('builder').hidden=true;game.setup();hud()}
function placed(p){
 let o=p.obj,added=p.type==='deco'&&!s.deco.includes(o),cost=added?catalog[o.item].price:0
 if(cost>s.coins)return
 let before={...o}
 if(p.type==='building'&&!o.level){
   if(s.coins<30||s.wood<2||s.stone<1)return toast('Material fehlt.')
   s.coins-=30;s.wood-=2;s.stone--;o.level=1
 }
 undo.push(()=>{if(added){s.deco.splice(s.deco.indexOf(o),1);s.coins+=cost}else {if(p.type==='building'&&!before.level){s.coins+=30;s.wood+=2;s.stone++}Object.assign(o,before)}})
 if(added){s.deco.push(o);s.coins-=cost}
 Object.assign(o,{x:p.x,z:p.z,rot:p.rot,stored:false})
 if(p.type==='deco')o.room=game.room()
 save();cancelPlace();toast('Platziert · Rückgängig im Baumodus');sparkles()
}
function locationButton(x,z,name){return btn(esc(name),()=>{close();game.travel(x,z)},'soft')}
const supply=()=>card('<b>✦ '+s.coins+' Münzen &nbsp; · &nbsp; '+s.wood+' Holz &nbsp; · &nbsp; '+s.stone+' Stein</b>','accent')
const finds=['','Perlmuschel','Apfelkern','Sonnenblüte','Glastropfen','Kristall','Mondblatt','Seestern','Windrose']
function islandPage(page,arg){
 let i=Number(arg)||0,b=s.buildings[i]
 if(page==='building'&&b){
  let cost=30+b.level*20,wood=2+b.level,stone=1+b.level
  const label=b.level?'Ausbauen':'Errichten'
  const suggestions=[...s.custom,...quests].filter(q=>(q.cat===b.cat||q.building===i)&&!finished(q)&&!s.blocked.includes(q.id)).slice(0,3)
  panel(b.name,supply()+card('<small>'+defaults[b.type]+' · Stufe '+b.level+' / 5</small>'+row(
    b.level?locationButton(b.x+Math.sin(b.rot)*2.65,b.z+Math.cos(b.rot)*2.65,'Zum Ort'):'',
    i===0?nav('Haus betreten','rooms',undefined,''):'',
    b.level?btn('Verschieben',()=>begin(b,'building'),'soft'):'',
    b.type===2&&b.level?nav('Sammlung','collection'):'')+
    (b.level<5?'<p>'+cost+' Münzen · '+wood+' Holz · '+stone+' Stein</p>'+btn(label+' auf Stufe '+(b.level+1),()=>{
     if(s.coins<cost||s.wood<wood||s.stone<stone)return toast('Noch zu wenig Material. Eine echte Quest bringt Nachschub.')
     if(!b.level&&(i>=9||!game.vacant(b)))return begin(b,'building')
     undo=[];s.coins-=cost;s.wood-=wood;s.stone-=stone;b.level++
     close();if(game.room()>=0)game.enter(-1);refresh();game.travel(b.x+Math.sin(b.rot)*4.3,b.z+Math.cos(b.rot)*4.3);sparkles();toast(esc(b.name)+' · Stufe '+b.level)
    },'full sun'):'<p>Vollständig ausgebaut</p>'))+
   form(field('Ortsname','name',b.name,'text','required maxlength="45"')+gr(field('Dachfarbe','color',b.color,'color'),select('Lebensbereich','cat',allCats(),b.cat)),'Ort speichern')+'<h3>Passende Quests</h3>'+suggestions.map(qcard).join(''))
  onSubmit(f=>{if(!f.name.trim())return;Object.assign(b,f);refresh();go('building',i,true);toast('Ort gespeichert.')});return
 }
 if(page==='build'){
  panel('Bauen & Gestalten',supply()+row(nav('Einrichten','shop',0,''),nav('Inventar','bag'),undo.length?btn('Rückgängig',()=>{undo.pop()();refresh();go('build',null,true)},'soft'):'')+'<h3>Meine Orte</h3>'+s.buildings.map((b,i)=>card('<small>'+esc(b.cat)+' · '+(b.level?'Stufe '+b.level:'Bauplatz')+'</small><h4>'+esc(b.name)+'</h4>'+row(nav('Details','building',i,''),b.level?btn('Versetzen',()=>begin(b,'building'),'soft'):''))).join('')+nav('+ Eigener Ort','newPlace'));return
 }
 if(page==='newPlace'){
  panel('Eigener Ort',form(field('Name','name','','text','required maxlength="45"')+select('Vorlage','type',defaults.map((n,i)=>[i,n]),0)+select('Kategorie','cat',allCats(),'Spaß')+'<p>Der Bau kostet 30 Münzen, 2 Holz und 1 Stein. Die Position wählst du im Anschluss.</p>','Bauplatz anlegen'))
  onSubmit(f=>{if(!f.name.trim())return;let type=+f.type;s.buildings.push({name:f.name,type,cat:f.cat,color:roofs[type],rot:0,x:0,z:9,level:0});save();go('building',s.buildings.length-1,true)});return
 }
 if(page==='rooms'){
  panel(s.buildings[0].name,(s.boss?nav('Trophäe von Elyr','display'):'')+'<p>Wähle einen Raum. Mit jeder Hausstufe wird mehr Platz frei.</p>'+gr(...rooms.map((name,j)=>btn(icon('house')+name,()=>{close();game.enter(j)},'soft tile')))+row(nav('Möbel platzieren','shop',0,''),nav('Inventar','bag'),game.room()>=0?nav('Nach draußen','exit'):'')+card('Für deine ersten neun Abenteuer erscheinen kleine Bilder an der Wand.'));return
 }
 if(page==='shop'){
  let j=i%8,variant=catalog[j].name.split(' · ')[1]
  panel('Inselladen',supply()+'<small>Die Münzen werden erst beim Platzieren abgezogen. Du gestaltest gerade '+(game.room()<0?'die Insel':'den Raum „'+rooms[game.room()]+'“')+'.</small><h3>'+variant+'</h3>'+row(...catalog.slice(0,8).map((o,k)=>btn('<span title="'+o.name.split(' · ')[1]+'" style="background:'+o.c+';height:23px;width:23px;border-radius:50%;border:2px solid #fff"></span>',()=>go('shop',k,true),k===j?'mini':'mini soft')))+gr(...catalog.map((o,k)=>[o,k]).filter(([o])=>o.j===j).map(([o,k])=>btn(icon([10,11,12,13,21].includes(o.i)?'leaf':'house')+o.name.split(' · ')[0]+'<span>✦ '+o.price+'</span>',()=>begin({item:k,room:game.room(),rot:0},'deco',o.price),'tile soft'))))
  return
 }
 if(page==='bag'){
  let count=cat=>s.history.filter(q=>cat.includes(q.cat)).length
  panel('Rucksack',supply()+row(nav('Inselladen','shop',0,''),nav('Sammlung','collection'),nav('Bauen','build'))+card('<h4>Erinnerungsstücke</h4><p>'+count(['Lernen','Allgemeinwissen','Schule','Sprachen'])+' Wissensbücher · '+count(['Musik','Kreativität','Kochen'])+' Kreativmarken · '+count(['Natur','Entdeckung','Kultur'])+' Entdeckermarken</p><small>Aus deinen abgeschlossenen Erlebnissen</small>')+'<h3>Möbel & Dekoration</h3>'+s.deco.map((o,k)=>card('<b>'+catalog[o.item].name+'</b><small>'+(o.stored?'Eingelagert':rooms[o.room]||'Insel')+'</small>'+row(nav('Verwalten','deco',k),btn('Hier platzieren',()=>begin(o),'soft')))).join(''));return
 }
 if(page==='deco'){
  let o=s.deco[i],info=catalog[o.item]
  panel(info.name,card('<small>'+(o.stored?'Eingelagert':rooms[o.room]||'Insel')+'</small>'+row(btn('Versetzen',()=>begin(o)),!o.stored?btn('Einlagern',()=>{o.stored=true;refresh();close()},'soft'):''))+'<h3>Umgestalten</h3>'+gr(...catalog.filter(a=>a.i===info.i).map(a=>btn(a.name.split(' · ')[1],()=>{o.item=a.i*8+a.j;refresh();close()},'soft'))));return
 }
 if(page==='map'){
  let p=game.position()
  let svg='<svg style="width:100%;height:auto;border-radius:20px;margin-top:12px;background:#95dfdd" viewBox="-23 -22 59 45"><path fill="#a2d579" stroke="#ffe0a6" stroke-width="2" d="M-18 2Q-22-15-6-18Q14-23 18-6T8 17Q-14 23-18 2"/><path stroke="#f8df99" stroke-width="1.7" d="M0 -12V18 M-13 2H13"/>'+(stage()>=6?'<path stroke="#bf8158" stroke-width="2" d="M17-1H25"/>':'')+'<circle cx="28" cy="-1" r="5" fill="'+(stage()>=6?'#9ed870':'#bfddc5')+'"/>'+s.buildings.map((b,k)=>b.level?'<g transform="translate('+b.x+' '+b.z+')"><rect x="-2" y="-1.7" width="4" height="3.3" fill="#fffae5"/><path fill="'+esc(b.color)+'" d="M-2.6-.6 0-3 2.6-.6Z"/><text font-size="2.25" x="0" y="1.36" text-anchor="middle" fill="#384c44">'+(k+1)+'</text></g>':'').join('')+(game.room()<0?'<circle cx="'+p.x+'" cy="'+p.z+'" r="1.1" fill="#ed633d" stroke="white" stroke-width=".45"/>':'')+'</svg>'
  panel(s.island,svg+'<small>Der orange Punkt zeigt deinen Standort. Wähle ein Ziel zur Schnellreise.</small><h3>Orte</h3>'+row(...s.buildings.map((o,k)=>o.level?nav((k+1)+' · '+esc(o.name),'building',k):''))+'<h3>Gebiete · Inselstufe '+stage()+'</h3>'+gr(...areas.map(([name,x,z,l])=>stage()>=l?locationButton(x,z,name):'<small>'+name+' · ab Stufe '+l+'</small>'))+nav('Fundstücke','collection')+card(stages.map((name,k)=>'<p>'+(stage()>k?'✓ ':'')+(k+1)+'. '+name+' · '+[0,30,90,180,300,450,650,925,1250,1700][k]+' XP</p>').join('')));return
 }
 if(page==='find'){
  if(!s.found.includes(i)){s.found.push(i);refresh();sparkles()}
  panel('Entdeckung',card('<small>'+areas[i][0]+'</small><h2>'+finds[i]+'</h2><p>Du hast ein Stück der Inselgeschichte gefunden.</p>','accent')+nav('Meine Sammlung','collection'));return
 }
 if(page==='collection'){
  panel('Fundstücke','<p>Suche auf der Insel nach schwebenden goldenen Kristallen.</p>'+areas.slice(1).map(([n,x,z,l],j)=>card('<h4>'+n+'</h4>'+(s.found.includes(j+1)?'✦ '+finds[j+1]:stage()>=l?locationButton(x,z,'Suchen'):'Ab Inselstufe '+l))).join(''));return
 }
 if(page==='npc'){
  let p=s.people[i],q=residentQuests().find(q=>q.id==='person'+i)
  panel(p.name,card('<small>'+esc(p.role)+' · '+esc(p.interest)+'</small>'+(p.dialog?'<h3>„'+esc(p.dialog)+'“</h3>':'')+'<p>'+esc(s.buildings[p.home]?.name)+'</p>','accent')+qcard(q)+row(nav('Figur bearbeiten','people',i),nav('Alle Bewohner','people')));return
 }
 if(page==='garden'){
  panel('Dein Garten',card('Hier wachsen Pflanzen mit der Zeit und deinen Erlebnissen. Sie verwelken nie.')+row(nav('Blumen & Bäume','shop',3),nav('Ideen finden','generator'))+quests.filter(q=>q.cat==='Natur').slice(0,3).map(qcard).join(''));return
 }
 close()
}
function travelZone(zone,x,z){close();game.switchTo(zone,x,z);save();hud()}
function drawHUD(){
 for(let k of ['left','right','space','task','action','guide'])$(k).innerHTML=''
 const r=s.rpg
 const link=(page,k,label)=>'<button data-nav="'+page+'">'+icon(k)+label+'</button>'
 $('realmUI').innerHTML=`<div id="vitals"><button data-nav="profile" title="${progress(s.xp).remaining || 0} XP bis zum nächsten Level"><b>${lvl()}</b><span>${esc(s.name)}<small>${esc(r.class)} · ${s.xp} XP</small></span></button><div id="health"></div><div id="energy"></div></div>
 <button id="quickLog" data-nav="daily">+ Aktivität</button><button id="objective" data-nav="campaign"></button><button id="radar" data-nav="atlas"><canvas id="mini" width="270" height="270"></canvas><span>${regionName(s.zone)}</span></button>
 <div id="foe"></div><div id="quick">${link('reality','leaf','Mein Leben')}${link('quests','quests','Quests')}${link('gear','bag','Ausrüstung')}${link('menu','menu','Menü')}</div>
 <div id="powers">${['star','sun','leaf','generator','flag'].map((ic,i)=>'<button data-cast="'+i+'" title="'+['Sternenfunke','Frostnova','Lichtkreis','Ausweichen','Springen'][i]+'">'+icon(ic)+'<small>'+[1,2,3,4,'↑'][i]+'</small><em></em></button>').join('')}</div>
 <div id="near"></div><div id="marker">◇</div>`
 $('realmUI').onclick=e=>{let b=e.target.closest('[data-cast]');if(b)game.cast(+b.dataset.cast)}
}
function overlay({state:v,player:p,yaw,near,dungeon,spots,creatures,objective:o,aim}){
 if(!$('health'))return
 $('health').style.width=100*v.hp/v.maxHp+'%';$('energy').style.width=100*v.stamina/v.maxStamina+'%'
 let d=Math.round(Math.hypot(p.x-o[1],p.z-o[2]))
 $('objective').innerHTML='<small>✦ &nbsp; '+esc(s.realm)+' &nbsp; / &nbsp; Akt '+(['peak','storm'].includes(s.zone)?'III':s.boss?'II':'I')+'</small>'+esc(o[0])+' · '+(s.zone==='green'&&!s.rpg.key&&s.met&&!dungeon&&o[1]===0?Math.min(s.rpg.experiences,5)+' Erlebnisse':d+' m')
 $('marker').hidden=!aim||aim.z>1||d<3
 if(aim){$('marker').style.left=(aim.x+1)*50+'%';$('marker').style.top=(1-aim.y)*50+'%'}
 if($('near').dataset.label!==(near?.label||'')){$('near').dataset.label=near?.label||'';$('near').innerHTML=near?'<button data-nav="interact"><kbd>F</kbd>'+esc(near.label)+'</button>':''}
 const f=v.target
 $('foe').innerHTML=f?'<b>'+esc(f.name)+'</b><progress max="'+f.maxHp+'" value="'+f.hp+'"></progress>'+esc(f.warning||''):''
 $('realmUI').style.boxShadow=v.hurt>0?'inset 0 0 85px #ff432885':''
 for(let [i,e] of [...document.querySelectorAll('#powers em')].entries())e.textContent=v.cooldowns[i]>.4?Math.ceil(v.cooldowns[i]):''
 let c=$('mini').getContext('2d');c.save();c.fillStyle=dungeon?'#242437':'#334f43';c.fillRect(0,0,270,270)
 c.translate(135,135);c.rotate(yaw);let sc=dungeon?6:4;c.scale(sc,sc);c.translate(-p.x,-p.z)
 c.fillStyle=dungeon?'#595575':'#417e85';c.fillRect(-60,-7,120,4)
 c.fillStyle='#95896b';c.fillRect(-1.3,-29,2.6,70);c.fillRect(-42,9,84,2)
 function dot(x,z,col,r){c.fillStyle=col;c.beginPath();c.arc(x,z,r,0,7);c.fill()}
 for(let a of spots)dot(a.x,a.z,'#ffe39a',1)
 for(let m of creatures)if(m?.parent)dot(m.position.x,m.position.z,'#ff815e',1)
 dot(o[1],o[2],'#ffba30',1.45);c.restore();c.fillStyle='white';c.beginPath();c.moveTo(135,117);c.lineTo(146,149);c.lineTo(135,144);c.lineTo(124,149);c.fill()
}
function storyPage(page,i){
 let r=s.rpg
 let chain=card('<h4>Schlüssel zum Waldtempel</h4><p>'+(r.key?'✓ Der Weg steht dir dauerhaft offen.':'Erlebe drei echte Aktivitäten, darunter eine kreative, oder fünf frei gewählte. Auch Erholung zählt.')+'</p><b>'+r.experiences+' Erlebnisse · '+r.essence+' Essenz · '+r.treasure+' Schatzpunkte</b>'+row(nav('Dauerquests','daily',null,''),nav('Challenges','epic'),nav('Schatzkammer','vault')),'accent')
 if(page==='adventureMenu')return panel('LIFEQUEST · INFINITY',gr(...[['campaign','Kampagne'],['guilds','Gilden'],['atlas','Weltkarte'],['profile','Charakter'],['reality','Mein Leben'],['daily','Dauerquests'],['epic','Challenges'],['generator','Abenteuer finden'],['gear','Ausrüstung'],['skills','Talente'],['forge','Schmiede'],['vault','Schatzkammer'],['pet','Begleiter'],['home','Heimatreich'],['week','Wochenplan'],['book','Erinnerungen'],['legend','Sammlung'],['photo','Foto'],['settings','Einstellungen']].map(([p,n])=>nav(n,p)))+card('WASD · Laufen, Umschalt · Sprint, F · Aktion, Leertaste · Springen. Ziehen oder Q/E dreht die Kamera. Klicke oder halte 1 für Sternenfunken. 2 friert ein, 3 heilt, 4 weicht aus. M öffnet die Karte, L die Dauerquests. Menüs pausieren das Gefecht.'))
 if(page==='elara')return panel('Elara · Wegweiserin',card('<h3>„Du kommst aus der Welt hinter dem Riss?“</h3><p>Als der Himmel zerbrach, verstummte Elyr. Jetzt bewacht er den Tempel sogar vor uns. Dieses Buch bindet die Essenz deiner Erlebnisse. Ein Bild, eine Entdeckung oder ein freier Nachmittag können sein Siegel lösen.</p>')+btn(s.met?'Questbuch öffnen':'Questbuch annehmen',()=>{s.met=true;save();go('reality')}))
 if(page==='campaign'||page==='portal')return panel(s.boss?'II · Das Echo':'I · Der Riss',regionsButton(api)+card(s.boss?'Elyr hat dir sein Licht anvertraut. Reise in dein Heimatreich und zeige seine Krone in deinem Wohnzimmer.':s.zone==='temple'?'Suche drei Siegel. Das Blatt erwacht vor dem Mond. Der Stern leuchtet zuletzt. Jenseits des Tores wartet Elyr.':'Sprich mit Elara auf dem Weg, folge der Straße nach Norden über die Brücke und suche den leuchtenden Torbogen.')+(page==='portal'&&r.key?btn('Waldtempel betreten',()=>travelZone('temple',0,15),'full sun'):'')+chain+row(nav('Weltkarte','atlas'),nav('Echte Abenteuer','reality'),nav('Schmiede','forge'),nav('Heimatreich','home'),s.boss?nav('Trophäe','display'):''))
 if(page==='atlas'){
  const fast=(label,x,z)=>btn(label,()=>{if(s.zone!=='green')travelZone('green',x,z);else{close();game.warp(x,z)}})
  return panel(s.realm,regionsButton(api)+card('<h3>Greenhaven</h3><p>Norden · Waldtempel<br>Fluss · Drei Brücken<br>Süden · Elara und Gasthof</p><small>Goldene Punkte markieren Orte, rote Punkte zeigen Geister.</small>'+row(fast('Gasthof',0,12),fast('Waldtor',0,-24),nav('Heimatreich','home')))+card('<h4>Schreine · '+s.visits.length+'/3</h4>'+shrines.map(([x,z,n],j)=>row(s.visits.includes(j)?fast(n,x,z+2):btn('Markieren · '+n,()=>{s.waypoint=j;save();close()},'soft'))).join(''))+row(nav('Kampagne','campaign'),nav('Sammlung','legend'),s.zone==='temple'?nav('Tempel verlassen','leave'):''))
 }
 if(page==='shrine'){if(!s.visits.includes(i)){s.visits.push(i);s.xp+=10;r.essence+=3;save();sparkles()}return panel(shrines[i][2],card('Dieser Schrein ist jetzt ein Schnellreisepunkt. Die erste Entdeckung schenkt dir 10 XP und 3 Essenz.')+nav('Karte','atlas'))}
 if(page==='seal'){
  if(s.seals.includes(i)){toast('Dieses Siegel leuchtet bereits.');return close()}
  return panel('Siegel des Waldes',card('Zuerst regt sich ein Blatt. Danach steigt der Mond auf. Zuletzt blitzt der erste Stern. Eins nach dem anderen antworten die Steine.')+btn(symbols[i]+' erwecken',()=>{if([0,2,1][s.seals.length]===i){s.seals.push(i);save();sparkles();toast('Siegel '+s.seals.length+' / 3')}else toast('Noch nicht. Suche das nächste Symbol.');close()}))
 }
 if(page==='riddle')return panel('Torinschrift',card('Blatt vor Mond, Mond vor Stern. Berühre die drei Steine der Halle. '+s.seals.length+' / 3'))
 if(page==='secret'){if(!s.secret){s.secret=true;r.treasure+=10;r.materials.crystal+=3;save();sparkles()}return panel('Geheimes Archiv',card('Du findest drei Kristalle und 10 Schatzpunkte.')+nav('Schatzkammer','vault'))}
 if(page==='victory')return panel('Elyr ist frei',regionsButton(api)+card('<h2>Die Krone des Waldes</h2><p>Unter dem Wurzelgeflecht leuchtet eine zweite Karte. Ihr Umriss zeigt dein Zuhause. Der Wald hat die Erinnerung an deine Welt bewahrt.</p><b>Legendäre Ausrüstung · +50 XP · +12 Essenz · +20 Schatzpunkte</b>','accent')+row(nav('Ausrüsten','gear'),nav('Trophäe aufstellen','display'),nav('Heimreise','home')))
 if(page==='display'&&s.boss)return panel('Elyrs Krone',btn(s.trophy?'Im Wohnzimmer ansehen':'Im Wohnzimmer aufstellen',()=>{s.trophy=true;travelZone('home');game.enter(0)}))
 return panel('Sammlung',chain+card('<p>Geister · '+s.bestiary.length+' / 3<br>Schreine · '+s.visits.length+' / 3<br>Waldtempel · '+(s.boss?'Geheilt':'Verschlossenes Herz')+'</p>')+row(nav('Schatzkammer','vault'),nav('Erinnerungen','book'),s.boss?nav('Krone','display'):''))
}
}
start().catch(error=>{
 console.error(error)
 document.getElementById('load').textContent='Start fehlgeschlagen. Bitte WebGL 2 prüfen und die Seite neu laden.'
})
