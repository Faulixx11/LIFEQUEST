// Die Bewohner der Insel. Selbst erstellte Figuren beginnen ohne Text.
import {recordActivity} from './activity.js'
import {grant} from './reality.js'
const colours = ['#7a4531', '#a46346', '#cb815b', '#e3ac7f', '#f7cfa4', '#58372e']
function islander(name, role, interest, home, dialog, quest, skin, hair, shirt, pants, cut, hat, bag, glasses) {
  return {name, role, interest, home, dialog, quest,
    style: {skin: colours[skin], hair: '#'+hair, shirt: '#'+shirt, pants: '#'+pants, shoes: '#724936', cut, hat, bag, glasses}}
}
export const residents = [
  islander('Mira','Inselpost','Briefe und kleine Umwege',0,
    'Die erste Postkarte hier kam in einem Marmeladenglas an. Ohne Adresse! Seitdem sammle ich Grüße für die ganze Insel.',
    'Schreibe jemandem, den du kennst, eine kleine Postkarte.',2,'422a23','df7257','334966',3,1,true,false),
  islander('Juri','Bibliothekar','Sprachen und alte Atlanten',1,
    'Im hintersten Atlas fehlt eine Seite. Manchmal drucke ich ein neues Wort auf ein Blatt und lege es an ihre Stelle.',
    'Finde drei Wörter in einer anderen Sprache und notiere, was sie bedeuten.',4,'925534','508ca0','574241',1,0,false,true),
  islander('Nila','Küchenchefin','Kräuter und Familienrezepte',3,
    'Das erste Café war ein Tisch unter dem Apfelbaum. Auf der Karte stand genau ein Gericht. Rate mal, mit welchem Obst!',
    'Stelle aus vorhandenen Zutaten einen kleinen Snack zusammen.',5,'30232d','f1ae3f','6c433d',1,2,false,false),
  islander('Taro','Kartograf','Küstenwege und Wolken',8,
    'Bei Nebel zeichne ich nach Gehör. Dort, wo die Möwen am lautesten sind, ist meistens auch der Hafen.',
    'Skizziere einen vertrauten Weg mit drei markanten Punkten.',3,'272d3e','3a9586','343554',0,1,true,true),
  islander('Elin','Illustratorin','Aquarelle und Licht',4,
    'Meine erste Ausstellung hat ein Windstoß eröffnet. Die Bilder hingen danach in sieben verschiedenen Bäumen.',
    'Zeichne einen Gegenstand aus zwei verschiedenen Blickwinkeln.',1,'663745','cb6d95','643c55',2,0,false,true),
  islander('Lio','Gärtner','Wildblumen und Käfer',7,
    'Die erste Blume im Garten wuchs in einer Gießkanne. Seitdem bleibt immer eine Ecke für Überraschungen frei.',
    'Beobachte eine Pflanze und zeichne die Form ihrer Blätter.',4,'ba6234','82aa4f','434432',0,3,true,false),
  islander('Sami','Bühnenmeister','Klang und Theater',5,
    'Die alte Bühne knarrt an drei Stellen. Früher haben wir so das Geräusch eines Segelschiffs nachgemacht.',
    'Höre eine Minute lang zu und beschreibe drei Geräusche aus deiner Umgebung.',0,'292234','985898','3e3455',1,0,true,true),
  islander('Bo','Tüftler','Papiermodelle und Reparaturen',4,
    'Der Entwurf für unsere Brücke war mal ein Einkaufszettel. Auf der Unterseite steht heute noch „Birnen“.',
    'Falte aus Altpapier ein kleines Boot und gib ihm einen Namen.',3,'70382e','df8352','364f64',0,2,false,true),
  islander('Ayla','Forscherin','Sternbilder und Wetter',2,
    'Drei helle Punkte über dem Hügel heißen hier die Teekanne. Den Henkel suche ich noch.',
    'Finde ein Sternbild in einem Buch oder einer Sternkarte und zeichne es nach.',2,'31232b','677ed1','494371',3,0,true,true),
  islander('Ove','Chronist','Fundstücke und Geschichten',2,
    'Unser ältestes Ausstellungsstück ist ein einzelner Knopf. Zu wem er gehörte? Dazu gibt es schon acht Theorien.',
    'Schreibe auf, welche Geschichte ein Lieblingsgegenstand für dich hat.',4,'d0c0ab','458e9b','584e50',2,3,false,true),
  islander('Kaja','Wanderführerin','Bewegung und Pausen',6,
    'Am schönsten finde ich die Bank auf halber Strecke. Von da aus sieht die Insel aus wie ein schlafender Fuchs.',
    'Mach einen kurzen Spaziergang oder eine Bewegungspause, die dir guttut.',1,'29212a','df5363','464161',3,1,true,false),
  islander('Fen','Architekt','Gemütliche Räume und Formen',0,
    'Mein erstes Haus hatte sechs Fenster und keine Tür. Zum Glück war es nur ein Modell aus Pappe.',
    'Skizziere eine gemütliche Ecke, in der du gerne Zeit verbringen würdest.',3,'483028','89b989','345464',2,0,false,false)
]

const pad = n => String(n).padStart(2,'0')
const localDate = d => [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
const asDay = str => new Date(str+'T12:00:00')
const dayText = (str, fields = {weekday:'long',day:'numeric',month:'long'}) => asDay(str).toLocaleDateString('de-DE',fields)
function offset(d, n) {
  const copy = asDay(d)
  copy.setDate(copy.getDate()+n)
  return localDate(copy)
}
const toMin = val => Number(val.slice(0,2))*60 + Number(val.slice(3,5))
const fromMin = min => pad(Math.floor(min/60))+':'+pad(min%60)
const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,9)
const safeColour = hex => /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#388675'
const safePic = url => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(url) ? url : ''
export function eventsOn(events, date = new Date()) {
  const day = typeof date === 'string' ? date : localDate(date)
  const dow = asDay(day).getDay()
  return events.filter(e => e.date === day || (e.repeat==='weekly' && e.day===dow && e.date < day))
    .sort((a,b) => a.start.localeCompare(b.start))
}

function badge(style) {
  const {cut,hat,glasses} = style
  const hair = safeColour(style.hair)
  return `<svg width="54" height="54" viewBox="0 0 56 56" aria-hidden="true" style="flex:none">
    <circle cx="28" cy="28" r="27" fill="#dbece3"/>
    <path d="M10 48Q26 29 46 48Q28 62 10 48" fill="${safeColour(style.shirt)}"/>
    <rect x="10" y="7" width="36" height="${cut===2?37:30}" rx="${cut===2?9:15}" fill="${hair}"/>
    ${cut===3?'<path d="M13 29L8 42M43 29L48 42" stroke="'+hair+'" stroke-width="8" stroke-linecap="round"/>':''}
    <ellipse cx="28" cy="28" rx="15" ry="15" fill="${safeColour(style.skin)}"/>
    <path d="M11 23Q12 4 28 8Q46 9 44 26L35 17Q28 23 11 23" fill="${hair}"/>
    ${cut===1?[13,20,28,36,43].map((x,i)=>'<circle cx="'+x+'" cy="'+(12+3*Math.abs(2-i))+'" r="6" fill="'+hair+'"/>').join(''):''}
    ${hat?'<path d="M10 16Q12 -1 28 1Q44 1 46 16Z" fill="'+['','#4f7c9d','#c46850','#edbf66'][hat]+'"/><rect x="'+(hat===3?2:9)+'" y="13" width="'+(hat===3?52:38)+'" height="5" rx="3" fill="'+['','#365c77','#a65142','#daa64e'][hat]+'"/>':''}
    <g stroke="#33252a" stroke-linecap="round" fill="none"><path d="M22 28v2M34 28v2" stroke-width="3"/><path d="M25 35q3 3 6 0" stroke-width="1.5"/>
    ${glasses?'<circle cx="21" cy="29" r="5"/><circle cx="35" cy="29" r="5"/><path d="M26 29h4"/>':''}</g></svg>`
}

const personalCSS = `<style>
  #body .lqLife{overflow-wrap:anywhere;line-height:1.42}
  .lqLife form,.lqLife .lqStack{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
  .lqLife .grid>*{min-width:0}
  .lqLife .lqItem{display:flex;align-items:center;gap:12px}
  .lqLife .lqItem>div{flex:1;min-width:0}
  .lqLife .lqColors{display:flex;flex-wrap:wrap;gap:7px}
  .lqLife .lqColors label{flex:1 1 55px;min-width:55px;text-align:center;font-size:.81em}
  .lqLife input[type=color]{height:38px;min-width:0;padding:3px;cursor:pointer;width:100%}
  .lqLife input[type=checkbox]{width:18px;height:18px;accent-color:#287c70}
  .lqLife .lqDay{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:12px auto}
  .lqLife .lqDay button{min-width:0;padding:7px 0;line-height:1.3;border-radius:12px}
  .lqLife .lqDay strong{display:block;font-size:1.1em}
  .lqLife .lqDot{display:block;border-radius:50%;width:6px;height:6px;margin:4px auto 0}
  .lqLife .lqPic{display:block;width:100%;margin:5px auto;object-fit:contain;max-height:300px;border:6px solid white;border-radius:12px;box-shadow:0 2px 6px #2542341a}
  .lqLife progress{width:100%;height:10px;display:block;margin:6px 0;accent-color:#429a7c}
  .lqLife .lqMemo{white-space:pre-wrap;line-height:1.55}
  .lqLife .lqHint:empty{display:none}
  .lqLife .lqHint{color:#964329}
  .lqLife .lqHead{display:flex;justify-content:space-between;align-items:center;gap:6px}
  .lqLife .lqHead button{padding:8px 11px}
  .lqLife .lqCheck{display:flex;align-items:center;gap:6px}
  .lqLife .lqButtons{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0}
  .lqLife .lqButtons button{padding:8px 12px}
  .lqLife .lqButtons button:only-child{flex-grow:1}
  .lqLife .lqCount{font-size:1.35em;display:block}
  .lqLife .lqTrack{display:flex;gap:5px;flex-wrap:wrap}
</style>`

export function life(page, api, arg) {
  const {s, go, esc, panel, toast, categories} = api
  const E = val => esc(String(val??'')).replaceAll('"','&quot;')
  const now = new Date(), today = localDate(now)
  const actions = []
  function button(text, fn, soft=true, attrs='') {
    return `<button type="button" class="${soft?'soft':''}" data-life="${actions.push(fn)-1}" ${attrs}>${E(text)}</button>`
  }
  const sub = (label, cancel) => `<small class="lqHint" role="alert"></small><div class="row"><button type="submit">${E(label)}</button>${cancel?button('Abbrechen',cancel):''}</div>`
  const input = (label,key,value='',options='maxlength="64"') => `<label>${E(label)}<input name="${key}" value="${E(value)}" ${options}></label>`
  const area = (label,key,value='',limit=400) => `<label>${E(label)}<textarea name="${key}" maxlength="${limit}" rows="3">${E(value)}</textarea></label>`
  const check = (label,key,value) => `<label class="lqCheck"><input type="checkbox" name="${key}" ${value?'checked':''}>${E(label)}</label>`
  const choose = (label,key,value,items) => `<label>${E(label)}<select name="${key}">${items.map(item => {
    const [id,title] = Array.isArray(item)?item:[item,item]
    return `<option value="${E(id)}" ${String(id)===String(value)?'selected':''}>${E(title)}</option>`
  }).join('')}</select></label>`
  const homes = home => choose('Ort','home',home,s.buildings.map((b,i)=>[i,b.name]))
  const cats = cat => choose('Bereich','cat',cat,[...new Set([...categories, ...(cat?[cat]:[])])])
  const text = (form,k) => String(form.elements.namedItem(k)?.value??'').trim()
  const error = (form,msg) => {form.querySelector('.lqHint').textContent=msg}
  const view = (title, html, onSubmit) => {
    panel(title,personalCSS+'<div class="lqLife">'+html+'</div>')
    const root = document.querySelector('#body .lqLife')
    root.querySelectorAll('button[data-life]').forEach(b=>b.onclick=()=>actions[Number(b.dataset.life)](b))
    const form = root.querySelector('form')
    if(form && onSubmit) form.onsubmit = e => { e.preventDefault(); onSubmit(form) }
    return form
  }
  const save = (msg, redraw=false) => {if(redraw) api.refresh(); else api.save(); if(msg) toast(msg)}
  const del = (label,arr,i,back) => button(label,()=>{
    if(window.confirm('Diesen Eintrag wirklich löschen?')) {arr.splice(i,1);save();back()}
  })
  const journal = s.journal ??= []
  const projects = s.projects ??= []
  const styleKeys = ['skin','hair','shirt','pants','shoes']
  const outfits = [
    ['Meeresbrise','#308c9b','#313f72','#eec38c',1,true],
    ['Aprikose','#e66b50','#975d42','#643f38',3,false],
    ['Waldpfad','#76a34f','#385242','#ad6241',2,true],
    ['Flieder','#ab8add','#423460','#f9e6d9',0,false]
  ]
  function styleControls(style,live) {
    const presets = outfits.map(([title,shirt,pants,shoes,hat,bag])=>button(title,b=>{
      Object.entries({shirt,pants,shoes,hat}).forEach(([k,v])=>b.form.elements.namedItem(k).value=v)
      b.form.elements.namedItem('bag').checked=bag
      b.form.oninput()
    })).join('')
    return `<div class="lqItem"><span data-portrait>${badge(style)}</span><div><b>Outfits</b><div class="muted">${live?'Teste deinen Look direkt auf der Insel.':'Farben und Zubehör kannst du frei anpassen.'}</div></div></div>
      <div class="lqTrack">${presets}</div><div class="grid">
      ${choose('Frisur','cut',style.cut,['Kurz','Locken','Bob','Zöpfe'].map((a,i)=>[i,a]))}
      ${choose('Kopfbedeckung','hat',style.hat,['Ohne','Kappe','Mütze','Strohhut'].map((a,i)=>[i,a]))}</div>
      <div class="lqColors">${styleKeys.map((k,i)=>input(['Haut','Haare','Shirt','Hose','Schuhe'][i],k,safeColour(style[k]),'type="color"')).join('')}</div>
      <div class="row">${check('Brille','glasses',style.glasses)}${check('Rucksack','bag',style.bag)}</div>`
  }
  const readStyle = f => ({...Object.fromEntries(styleKeys.map(k=>[k,safeColour(text(f,k))])),
    cut:+text(f,'cut'),hat:+text(f,'hat'),bag:f.elements.namedItem('bag').checked,glasses:f.elements.namedItem('glasses').checked})
  const showStyle = (form,live) => {
    let lastStyle
    form.oninput=()=>{
      const style = readStyle(form)
      const signature = JSON.stringify(style)
      if (lastStyle===signature) return
      lastStyle=signature
      form.querySelector('[data-portrait]').innerHTML=badge(style)
      if(live) api.preview(style)
    }
    form.oninput()
  }
  if(page==='profile') {
    const extras = {hobbies:'Hobbys', subjects:'Schulfächer', favouritePlaces:'Lieblingsorte', wishes:'Was möchtest du ausprobieren?', routines:'Regelmäßige Aktivitäten'}
    const form=view('Meine Insel & ich',`<form>
      <small>Spitznamen reichen. Alle Angaben sind freiwillig und bleiben auf diesem Gerät.</small>
      <div class="grid">${input('Mein Name','name',s.name,'maxlength="24"')}${input('Meine Insel','island',s.island,'maxlength="32"')}</div>
      ${styleControls(s.style,true)}
      ${input('Meine Interessen','interests',s.interests,'maxlength="240" placeholder="z. B. Zeichnen, Natur, Musik"')}
      ${area('Meine Ziele','goals',s.goals)}
      <details><summary>Mehr über mich</summary><div class="lqStack">${Object.entries(extras).map(([k,label])=>input(label,k,s[k],'maxlength="200"')).join('')}</div></details>
      ${input('Name der Welt','realm',s.realm)}${sub('Profil speichern',api.close)}</form>
      <div class="lqButtons">${button('Projekte',()=>go('book','projects'))}${button('Wochenplan',()=>go('week'))}${button('Eigene Quest',()=>go('custom'))}</div>`, f=>{
        s.name=text(f,'name')||s.name;s.realm=text(f,'realm')||s.realm
        s.island=text(f,'island')||s.island
        for(const k of ['interests','goals',...Object.keys(extras)]) s[k]=text(f,k)
        s.style={...s.style,...readStyle(f)}
        api.close()
        save('Dein Profil ist gespeichert.',true)
      })
    showStyle(form,true)
    return
  }
  if(page==='people') {
    const back=()=>go('people')
    if(Number.isInteger(arg) || arg==='new') {
      const p=s.people[arg], custom=!p || Boolean(p.custom)
      const style=p?.style??{...s.style,shirt:'#409c82',hat:0}
      const form=view(p?'Figur bearbeiten':'Neue Figur',`<form>
        <small>Alle Figuren gehören zur Spielwelt. Trage für echte Personen nur eigene Angaben ein.</small>
        <div class="grid">${input('Name','name',p?.name,'required maxlength="28"')}${input('Rolle','role',p?.role)}</div>
        ${input('Beziehung zu dir oder anderen Figuren','relation',p?.relation)}
        ${input('Interessen','interest',p?.interest,'maxlength="120"')}
        ${homes(p?.home??0)}
        ${styleControls(style,false)}
        ${area('Dialog in der Spielwelt','dialog',p?.dialog)}
        ${input('Quest der Figur','quest',p?.quest,'maxlength="180"')}
        ${sub('Figur speichern',back)}</form>`, f=>{
          const entry={name:text(f,'name'),role:text(f,'role')||'Inselfigur',relation:text(f,'relation'),interest:text(f,'interest'),
            home:+text(f,'home'),style:readStyle(f),dialog:text(f,'dialog'),quest:text(f,'quest'),custom}
          if(!entry.name) return error(f,'Gib deiner Figur einen Namen.')
          if(!custom && (entry.name!==p.name || entry.relation)) {
            entry.custom=true
            if(entry.dialog===p.dialog) entry.dialog=''
            if(entry.quest===p.quest) entry.quest=''
          }
          if(p) Object.assign(p,entry)
          else s.people.push(entry)
          save('Figur gespeichert.',true)
          back()
        })
      showStyle(form,false)
      if(!custom) {
        const note=document.createElement('small')
        note.textContent='Bei einem neuen Namen oder einer persönlichen Beziehung werden die vorgegebenen Dialoge und Quests entfernt. Eigene Texte bleiben erhalten.'
        form.elements.namedItem('relation').parentElement.after(note)
      }
      return
    }
    view('Inselbewohner',`<div class="lqButtons">${button('+ Eigene Figur',()=>go('people','new'),false)}</div>
      ${s.people.map((p,i)=>`<div class="card">
      <div class="lqItem">${badge(p.style)}<div><b>${E(p.name)}</b> · ${E(p.role)}<div class="muted">${E([s.buildings[p.home]?.name,p.relation,p.interest].filter(Boolean).join(' · '))}</div></div></div>
      <div class="lqButtons">${button(p.dialog?'Ansprechen':'Ansehen',()=>go('npc',i),false)}${button('Bearbeiten',()=>go('people',i))}</div></div>`).join('')}`)
    return
  }
  if(page==='week') {
    const date=arg?.date??today
    const back=()=>go('week',{date})
    const dayEvents=eventsOn(s.events,date)
    const minutes=now.getHours()*60+now.getMinutes()
    if(arg?.mode==='edit') {
      const i=arg.index, old=s.events[i], e=old??arg.prefill??{}
      const form=view(old?'Termin bearbeiten':'Neuer Termin',`<form>
        ${input('Name','title',e.title,'required maxlength="90" placeholder="z. B. Orchesterprobe"')}
        ${input('Datum','date',e.date??date,'type="date" min="1900-01-01" max="2200-12-31" required')}
        <div class="grid">${input('Beginn','start',e.start??'15:00','type="time" required')}${input('Ende','end',e.end??'16:00','type="time" required')}</div>
        ${choose('Wiederholung','repeat',e.repeat??'once',[['once','Einmalig'],['weekly','Wöchentlich am selben Wochentag']])}
        <small data-day></small>
        <div class="grid">${cats(e.cat)}${homes(e.home??0)}</div>
        ${input('Farbe','color',e.color??'#338876','type="color"')}
        <details><summary>Figuren zuordnen</summary>${s.people.map((p,j)=>check(p.name,'p'+j,e.people?.includes(j))).join('')}</details>
        ${choose('Dauerquest verknüpfen','routine',e.routine,[['','Keine'],...api.dailyTemplates().map(q=>[q.id,q.title])])}
          ${area('Beschreibung','note',e.note)}
        ${old?.repeat==='weekly'?'<small>Änderungen und Löschen gelten für die ganze Serie. Verdiente XP bleiben erhalten.</small>':''}
        ${sub('Termin speichern',back)}${old?del('Termin löschen',s.events,i,back):''}</form>`, f=>{
          const entry={id:old?.id??uid(),done:old?.done??[],home:+text(f,'home'),
            people:s.people.map((_,j)=>j).filter(j=>f.elements.namedItem('p'+j).checked)}
          for(const k of ['title','date','start','end','repeat','cat','note','color','routine']) entry[k]=text(f,k)
          if(!entry.title) return error(f,'Wie heißt der Termin?')
          if(entry.start>=entry.end) return error(f,'Wähle ein Ende nach dem Beginn am selben Tag.')
          entry.day=asDay(entry.date).getDay()
          if(old) s.events[i]=entry
          else s.events.push(entry)
          save('Termin gespeichert.')
          go('week',{date:entry.date})
        })
      form.oninput=()=>{
        const val=text(form,'date')
        form.querySelector('[data-day]').textContent=val?(text(form,'repeat')==='weekly'?'Jeden '+dayText(val,{weekday:'long'})+' ab ':'')+dayText(val,{weekday:'long',day:'numeric',month:'long',year:'numeric'}):''
      }
      form.oninput()
      return
    }
    if(arg?.mode==='plan') {
      const wishes=[s.goals,...projects.filter(p=>!p.finished).map(p=>p.title)].filter(Boolean)
      view('Tagesplan',`<form>
        <b>${E(dayText(date))}</b>
        <div class="muted">${dayEvents.map(e=>E(e.start+' – '+e.end+'  '+e.title)).join('<br>')||'Du hast den Tag noch frei.'}</div>
        ${input('Worauf hast du Lust?','idea','','maxlength="90" placeholder="z. B. Lesen im Park"')}
        ${wishes.length?choose('Oder ein Ziel auswählen','goal','',[['','Zeit für mich'],...wishes.map(t=>t.slice(0,90))]):''}
        ${cats('Erholung')}
        <div class="grid">${choose('Dauer','length',30,[10,15,30,45,60,90].map(t=>[t,t+' Min.']))}
        ${choose('Pause davor und danach','rest',15,[5,15,30,45,60].map(t=>[t,t+' Min.']))}</div>
        <small>Wir suchen einen freien Zeitraum zwischen 8 und 21 Uhr. Erst wenn du den Vorschlag speicherst, erscheint er im Kalender.</small>
        ${sub('Freie Zeit finden',back)}</form>
        <div class="lqButtons">${button('Abenteuer vorschlagen',()=>go('generator'))}</div>`, f=>{
          const length=+text(f,'length'), rest=+text(f,'rest')
          let start=Math.max(480,date===today?Math.ceil(minutes/5)*5:480)
          for(const e of dayEvents) {
            if(start+length+rest<=toMin(e.start)) break
            start=Math.max(start,toMin(e.end)+rest)
          }
          if(start+length>1260) return error(f,'Mit diesen Pausen passt heute nichts mehr vor 21 Uhr. Lass den Abend einfach frei oder schau auf einen anderen Tag.')
          const cat=text(f,'cat'), home=Math.max(0,s.buildings.findIndex(b=>b.cat===cat))
          go('week',{date,mode:'edit',prefill:{title:text(f,'idea')||text(f,'goal')||'Zeit für mich',start:fromMin(start),end:fromMin(start+length),cat,home}})
        })
      return
    }
    const monday=offset(date,-((asDay(date).getDay()+6)%7))
    const jump=n=>go('week',{date:offset(date,n)})
    const strip=Array.from({length:7},(_,i)=>{
      const d=offset(monday,i), first=eventsOn(s.events,d)[0]
      const btn=button('',()=>go('week',{date:d}),date!==d,'aria-label="'+E(dayText(d))+'"')
      return btn.replace('</button>',`${['Mo','Di','Mi','Do','Fr','Sa','So'][i]}<strong>${Number(d.slice(8))}</strong><i class="lqDot" style="background:${first?(date===d?'white':safeColour(first.color)):'transparent'}"></i></button>`)
    }).join('')
    const cards=dayEvents.map(e=>{
      const done=e.done?.includes(date), ended=date<today || (date===today && toMin(e.end)<=minutes)
      const active=date===today && !ended && toMin(e.start)<=minutes
      const confirm=()=> {
        const id='event-'+e.id+'-'+date
        if(e.done?.includes(date)) return
        ;(e.done??=[]).push(date)
        const linked=api.dailyTemplates().find(q=>q.id===e.routine)
        if(linked){
          const uid=crypto.getRandomValues(new Uint32Array(4)).join('-')
          const {error,entry}=recordActivity(s,linked,{on:date,eventId:e.id,uid},grant)
          if(error){e.done.pop();api.toast(error);return}
          api.refresh()
          api.toast(entry.xp?'+'+entry.xp+' XP · '+entry.reward.bonus:'Im Verlauf gespeichert · '+entry.reason)
          back()
          return
        }
        const ok=api.award({id,title:e.title,cat:e.cat,min:toMin(e.end)-toMin(e.start),level:1})
        if(!ok && !s.history.some(h=>h.id===id)) e.done.pop()
        api.save()
        back()
      }
      return `<div class="card" style="border-left:6px solid ${safeColour(e.color)}">
        <small>${E(e.start)} – ${E(e.end)}${active?' · Jetzt':''}${e.repeat==='weekly'?' · Wöchentlich':''}</small>
        <h3>${E(e.title)}</h3><div class="muted">${E([e.cat,s.buildings[e.home]?.name,...(e.people??[]).map(i=>s.people[i]?.name)].filter(Boolean).join(' · '))}</div>
        ${e.note?'<p class="lqMemo">'+E(e.note)+'</p>':''}
        <div class="lqButtons">${done?'<span class="pill">✓ Bestätigt</span>':ended?button('Teilnahme bestätigen',confirm,false):''}
        ${button('Bearbeiten',()=>go('week',{date,mode:'edit',index:s.events.indexOf(e)}))}
        ${button('Zum Ort',()=>go('building',e.home))}</div></div>`
    }).join('')
    const dateForm=view('Wochenplan',`<div class="lqHead">
      ${button('‹',()=>jump(-7),true,'aria-label="Vorige Woche"')}
      <b>${E(dayText(date,{month:'long',year:'numeric'}))}</b>
      ${button('Heute',()=>go('week'))}${button('›',()=>jump(7),true,'aria-label="Nächste Woche"')}</div>
      <div class="lqDay">${strip}</div><form>${input(dayText(date),'date',date,'type="date" min="1900-01-01" max="2200-12-31"')}</form>
      <div class="lqButtons">${button('+ Termin',()=>go('week',{date,mode:'edit'}),false)}${date>=today?button('Tag planen',()=>go('week',{date,mode:'plan'})):''}</div>
      ${cards||'<div class="card"><b>Ein freier Tag</b><p>Genieß die Zeit oder trag einen Termin ein.</p></div>'}
      <small>Nach dem Ende eines Termins kannst du deine Teilnahme bestätigen. Auslassen kostet keine Punkte.</small>`,()=>{})
    dateForm.onchange=()=>{if(dateForm.checkValidity()&&text(dateForm,'date'))go('week',{date:text(dateForm,'date')})}
    return
  }
  if(page==='book') {
    const tabs={journal:'Erinnerungen',skills:'Fähigkeiten',projects:'Projekte',stats:'Rückblick'}
    const tab=typeof arg==='string' && Object.hasOwn(tabs,arg)?arg:arg?.tab??'journal'
    const back=()=>go('book',tab)
    const header='<div class="lqButtons">'+Object.entries(tabs).map(([k,v])=>button(v,()=>go('book',k),k!==tab)).join('')+'</div>'
    const title='Inselbuch'
    const total=(key,list)=>list.reduce((v,r)=>v+(Number(r[key])||0),0)
    const num=(value,label)=>`<div class="card"><b class="lqCount">${E(value)}</b>${E(label)}</div>`
    if(tab==='projects') {
      if(arg?.mode==='edit') {
        const i=arg.index, p=projects[i]
        view(p?'Projekt bearbeiten':'Neues Projekt',`<form>
          ${input('Projektname','title',p?.title,'maxlength="90" required')}
          ${cats(p?.cat??'Persönliche Projekte')}
          ${area('Ziel oder Idee','idea',p?.idea)}
          ${area('Schritte, einer pro Zeile','steps',p?.steps?.map(step=>step.label).join('\n'),1600)}
          ${input('Eigene Belohnung (freiwillig)','reward',p?.reward,'maxlength="120" placeholder="z. B. ein gemütlicher Filmabend"')}
          ${sub('Speichern',back)}${p?del('Projekt löschen',projects,i,back):''}</form>`, f=>{
            const labels=text(f,'steps').split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
            const entries={title:text(f,'title'),cat:text(f,'cat'),idea:text(f,'idea'),reward:text(f,'reward'),steps:labels.map((label,j)=>({label,done:!!(p?.steps[j]?.label===label&&p.steps[j].done)}))}
            if(!entries.title) return error(f,'Wie heißt dein Projekt?')
            if(p) Object.assign(p,entries)
            else projects.unshift({...entries,id:uid()})
            save('Projekt gespeichert.')
            back()
          })
        return
      }
      const items=projects.map((p,i)=>{
        const completed=p.steps.filter(step=>step.done).length
        const finish=()=>{
          if(!p.finished) {
            p.finished=today
            journal.push({date:today,title:p.title,kind:'Projekt',note:[p.idea,p.reward&&('Meine Belohnung – '+p.reward)].filter(Boolean).join('\n')})
          }
          save('Projekt im Erinnerungsbuch verewigt.')
          back()
        }
        return `<div class="card"><small>${E(p.cat)}</small><h3>${E(p.title)}</h3>
          <div class="lqMemo">${E(p.idea)}</div>
          ${p.reward?'<p><b>Meine Belohnung</b> · '+E(p.reward)+'</p>':''}
          ${p.steps.length?`<progress max="${p.steps.length}" value="${completed}"></progress><small>${completed} von ${p.steps.length} Schritten</small>`:''}
          <div class="lqStack">${p.steps.map(step=>button((step.done?'✓ ':'○ ')+step.label,()=>{step.done=!step.done;save();back()},!step.done,'aria-pressed="'+step.done+'"')).join('')}</div>
          <div class="lqButtons">${p.finished?'<span class="pill">✓ Abgeschlossen</span>':button('Projekt abschließen',finish,false)}
          ${button('Bearbeiten',()=>go('book',{tab,mode:'edit',index:i}))}</div></div>`
      }).join('')
      view(title,header+`<div class="card"><b>Meine Ziele</b><p class="lqMemo">${E(s.goals||'Was würdest du gern ausprobieren?')}</p>${button('Ziele bearbeiten',()=>go('profile'))}</div>
        <div class="lqButtons">${button('+ Projekt',()=>go('book',{tab,mode:'edit'}),false)}${button('Zeit einplanen',()=>go('week',{mode:'plan'}))}</div>${items}`)
      return
    }
    if(tab==='skills') {
      const aliases=s.skillNames??={}
      const skills=[...new Set([...categories,...Object.keys(s.skills)])].sort((a,b)=>(s.skills[b]||0)-(s.skills[a]||0))
      const rows=skills.map(cat=>{
        const xp=Math.max(0,Number(s.skills[cat])||0)
        const name=Object.hasOwn(aliases,cat)?aliases[cat]:cat
        const rename=()=>{
          const label=window.prompt('Wie soll dieser Bereich im Inselbuch heißen?',name)
          if(label===null) return
          s.skillNames={...aliases,[cat]:label.trim().slice(0,50)||cat}
          save()
          back()
        }
        const home=s.buildings.findIndex(b=>b.cat===cat)
        return `<div class="card">
          <div class="lqHead"><b>${E(name)}</b><span class="pill">Stufe ${1+Math.floor(xp/100)}</span></div>
          <progress value="${xp%100}" max="100"></progress>
          <small>${xp} XP · Noch ${100-xp%100} XP zur nächsten Stufe</small>
          <div class="lqButtons">${home>=0?button(s.buildings[home].name,()=>go('building',home)):''}${button('Umbenennen',rename)}</div>
        </div>`
      }).join('')
      view(title,header+`<small>Je 100 XP steigt die Spielstufe im jeweiligen Bereich. Sie zeigt nur deine Abenteuer auf der Insel.</small>${rows}`)
      return
    }
    if(tab==='stats') {
      const h=s.history
      const weekStart=offset(today,-6)
      const format=d=>d.length===10?d:localDate(new Date(d))
      const recent=h.filter(r=>format(r.date)>=weekStart)
      const sorted=h.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)))
      const shown=arg?.count??20
      const rows=sorted.slice(0,shown).map(r=>`<div class="card">
        <small>${E(dayText(format(r.date),{dateStyle:'medium'}))} · ${E(r.cat)}</small>
        <div class="lqHead"><b>${E(r.title)}</b><span class="pill">${E(r.xp)} XP</span></div>
        ${r.note?'<p class="lqMemo">'+E(r.note)+'</p>':''}
        <div class="lqButtons">${button('Erinnerung schreiben',()=>go('book',{tab:'journal',mode:'edit',seed:{date:format(r.date),title:r.title,note:r.note}}))}</div>
        </div>`).join('')
      view(title,header+`<div class="grid">${num(api.level(),'Spiellevel')}${num(s.xp,'XP insgesamt')}${num(h.length,'Abenteuer')}${num(journal.length,'Erinnerungen')}</div>
        <h3>In den letzten sieben Tagen</h3><p>${recent.length} Abenteuer · ${total('xp',recent)} XP</p>
        <h3>Meine Abenteuer</h3>${rows||button('Zum Questbuch',()=>go('quests'))}
        ${sorted.length>shown?button('Weitere anzeigen',()=>go('book',{tab,count:shown+20})):''}`)
      return
    }
    if(arg?.mode==='edit') {
      const i=arg.index, old=journal[i], item=old??arg.seed??{}
      let photo=safePic(item.photo||'')
      const photoHTML=()=>photo?`<img class="lqPic" alt="Dein Foto" src="${photo}">`:''
      const form=view(old?'Erinnerung bearbeiten':'Neue Erinnerung',`<form>
        ${input('Überschrift','title',item.title,'required maxlength="100" placeholder="Ein Moment, den ich behalten möchte"')}
        <div class="grid">${input('Datum','date',item.date??today,'type="date" required min="1900-01-01" max="2200-12-31"')}
        ${choose('Art','kind',item.kind,['Erlebnis','Besuch','Rezept','Buch','Gedanke','Lernerfolg','Projekt','Besonderer Tag'])}</div>
        ${area('Was möchtest du festhalten?','note',item.note,4000)}
        <div data-photo>${photoHTML()}</div>
        <label>Foto hinzufügen<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
        <small>Das Bild wird lokal verkleinert und ist im JSON-Export enthalten.</small>
        ${button('Foto entfernen',b=>{photo='';b.form.elements.namedItem('photo').value='';b.form.querySelector('[data-photo]').innerHTML=''})}
        ${sub('Eintrag speichern',back)}${old?del('Eintrag löschen',journal,i,back):''}</form>`,f=>{
          const entry={title:text(f,'title'),date:text(f,'date'),kind:text(f,'kind'),note:text(f,'note'),photo,exhibit:!!old?.exhibit}
          if(!entry.title) return error(f,'Bitte gib dem Eintrag einen Titel.')
          if(old) journal[i]=entry
          else journal.unshift(entry)
          save()
          back()
        })
      const picker=form.elements.namedItem('photo')
      picker.onchange=async()=>{
        const file=picker.files[0]
        if(!file) return
        const submit=form.querySelector('button[type="submit"]')
        submit.disabled=picker.disabled=true
        try {
          if(file.size>15e6 || !['image/png','image/jpeg','image/webp'].includes(file.type)) throw new Error()
          const bmp=await createImageBitmap(file)
          const scale=Math.min(1,640/Math.max(bmp.width,bmp.height))
          const canvas=document.createElement('canvas')
          canvas.width=Math.max(1,Math.round(bmp.width*scale))
          canvas.height=Math.max(1,Math.round(bmp.height*scale))
          canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height)
          bmp.close()
          if(file===picker.files[0]) photo=canvas.toDataURL('image/jpeg',.72)
          form.querySelector('[data-photo]').innerHTML=photoHTML()
          error(form,'')
        } catch {error(form,'Bild nicht lesbar. Wähle eine JPG-, PNG- oder WebP-Datei bis 15 MB.')}
        finally {submit.disabled=picker.disabled=false}
      }
      return
    }
    const entries=journal.map((entry,i)=>({entry,i})).sort((a,b)=>b.entry.date.localeCompare(a.entry.date))
    const rows=entries.map(({entry:m,i})=>`<article class="card">
      <small>${E(dayText(m.date,{dateStyle:'long'}))} · ${E(m.kind)}</small>
      <h3>${E(m.title)}</h3>
      ${safePic(m.photo)?'<img loading="lazy" alt="Erinnerungsfoto" class="lqPic" src="'+m.photo+'">':''}
      <p class="lqMemo">${E(m.note)}</p>
      ${button('Bearbeiten',()=>go('book',{tab,mode:'edit',index:i}))}
      ${button(m.exhibit?'Aus Ausstellung nehmen':'Im Museum ausstellen',()=>{
        if(!m.exhibit&&journal.filter(x=>x.exhibit).length>=6)return toast('Sechs Plätze belegt. Nimm zuerst ein Exponat zurück.')
        m.exhibit=!m.exhibit
        save('',true)
        back()
      })}
      </article>`).join('')
    const exportBook=()=>{
      const file=new Blob([JSON.stringify(journal,null,2)],{type:'application/json'})
      const a=document.createElement('a')
      a.href=URL.createObjectURL(file)
      a.download='LIFEQUEST-Erinnerungen-'+today+'.json'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),3000)
    }
    view(title,header+`<div class="lqButtons">${button('+ Erinnerung',()=>go('book',{tab,mode:'edit'}),false)}${journal.length?button('Buch exportieren',exportBook):''}</div>
      ${button('Museum betreten · '+journal.filter(x=>x.exhibit).length+'/6',()=>go('museum'))}
      <label>Im Buch suchen<input type="search" placeholder="Titel, Datum, Art oder Notiz" data-search></label>
      ${rows||'<div class="card"><h3>Deine erste Seite</h3><p>Welchen Moment von heute würdest du gern noch einmal erleben? Eine Zeile oder ein Foto reicht.</p></div>'}`)
    const search=document.querySelector('[data-search]')
    search.oninput=()=>{
      const query=search.value.trim().toLocaleLowerCase('de')
      document.querySelectorAll('.lqLife article').forEach((el,i)=>{
        const m=entries[i].entry
        el.hidden=![m.title,m.date,m.kind,m.note].join(' ').toLocaleLowerCase('de').includes(query)
      })
    }
    return
  }
  if(page==='settings') {
    const form=view('Einstellungen',`<form>
      <div class="grid">${choose('Wetter','weather',s.weather,['Auto','Sonne','Regen','Schnee'])}
      ${choose('Tageszeit','time',s.time,['Auto','Tag','Abend','Nacht'])}
      ${choose('Jahreszeit','season',s.season,['Auto','Frühling','Sommer','Herbst','Winter'])}
      ${choose('Grafik','quality',s.quality,['Auto',['Low','Niedrig'],['Medium','Mittel'],['High','Hoch'],'Ultra'])}</div>
      ${check('Isometrische Kamera','iso',s.iso)}
      ${choose('Kampfschwierigkeit','difficulty',String(s.rpg.difficulty),[['0.55','Ruhig'],['1','Standard'],['1.35','Fordernd']])}
      ${[['volume','Effekte'],['music','Musik'],['ambience','Atmosphäre']].map(([key,title])=>
       `<label>${title} <output>${Number(s[key])} %</output><input name="${key}" type="range" min="0" max="100" value="${Number(s[key])}"></label>`).join('')}
      ${sub('Übernehmen',api.close)}</form>
      <h3>Spielstand</h3><small data-capacity></small>
      <small>Deine Insel wird auf diesem Gerät gespeichert. Mit einem JSON-Export kannst du sie in einen anderen Browser mitnehmen. Darin stehen auch deine Notizen, Termine und Fotos.</small>
      <div class="lqButtons">${button('JSON exportieren',()=>api.download(),false)}${button('JSON importieren',()=>api.upload())}</div>
      <div class="lqButtons">${button('Sicherung anlegen',()=>api.backup())}${button('Wiederherstellen',()=>api.restore())}${button('Stand vor Import',()=>api.restore(null,'previous'))}</div>
      <h3>Personalisieren</h3><div class="lqButtons">${button('Profil',()=>go('profile'))}${button('Eigene Quest',()=>go('custom'))}${button('Figuren',()=>go('people'))}</div>`,f=>{
        for(const k of ['weather','time','season','quality']) s[k]=text(f,k)
        for(const k of ['volume','music','ambience'])s[k]=+text(f,k)
        s.rpg.difficulty=+text(f,'difficulty')
        api.sound()
        s.iso=f.elements.namedItem('iso').checked
        api.close()
        save('Einstellungen übernommen.',true)
      })
    navigator.storage?.estimate?.().then(({usage,quota})=>{
      if(quota)form.parentElement?.querySelector('[data-capacity]')?.replaceChildren('Website-Speicher · ca. '+Math.ceil(usage/1048576)+' von '+Math.floor(quota/1048576)+' MiB')
    }).catch(()=>{})
    form.oninput=e=>{if(e.target.type==='range')e.target.parentElement.querySelector('output').value=e.target.value+' %'}
  }
}
