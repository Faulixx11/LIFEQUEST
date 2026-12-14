import test from 'node:test'
import assert from 'node:assert/strict'
import {surveys,initSurveys,surveyMoveAllowed,surveyAction,surveyAvailable,surveyPage} from '../src/field-surveys.js'
import {initGrand,grandPage} from '../src/grand.js'
const fresh=()=>{const s={xp:0,boss:true,journey:{coast:{won:true},peak:{won:true},eldoria:{}},rpg:{treasure:0,essence:0}};initGrand(s);return s}
function route(id){
 const m=surveys[id].map.join(''),queue=[[m.indexOf('S')]]
 while(queue.length){const p=queue.shift();if(m[p.at(-1)]==='E')return p
  for(let n=0;n<16;n++)if(surveyMoveAllowed(id,p,n))queue.push([...p,n])}
 assert.fail('No route '+id)
}
test('Every map is solvable; save/reload and reset preserve one-time reward',()=>{
 for(const id of Object.keys(surveys)){
  let s=fresh(),p=route(id);assert.ok(p.length>3)
  assert.equal(surveyAction(s,id,'claim'),false)
  for(const n of p.slice(1)){assert.ok(surveyAction(s,id,'move',n));s=JSON.parse(JSON.stringify(s));initGrand(s)}
  assert.ok(surveyAction(s,id,'claim'));assert.equal(s.xp,surveys[id].xp)
  assert.equal(s.rpg.treasure,surveys[id].points);assert.equal(s.rpg.essence,surveys[id].essence)
  assert.equal(surveyAction(s,id,'claim'),false)
  assert.ok(surveyAction(s,id,'reset'));for(const n of p.slice(1))assert.ok(surveyAction(s,id,'move',n))
  assert.equal(surveyAction(s,id,'claim'),false)
  assert.equal(s.xp,surveys[id].xp)
 }
})
test('Gate, invalid moves, overflow and corrupt routes are rejected',()=>{
 const s=fresh();s.boss=false;assert.equal(surveyAvailable(s,'coast'),false)
 assert.equal(surveyAction(s,'coast','move',1),false)
 assert.equal(surveyAction(s,'green','move',15),false)
 const p=route('green');for(const n of p.slice(1))assert.ok(surveyAction(s,'green','move',n))
 s.xp=Number.MAX_SAFE_INTEGER;const before=structuredClone(s)
 assert.equal(surveyAction(s,'green','claim'),false);assert.deepEqual(s,before)
 assert.ok(surveyAction(s,'green','undo'));s.grand.surveys.green.path.push(99)
 assert.throws(()=>initSurveys(s))
})
test('Existing page dispatcher exposes a working map control',()=>{
 const s=fresh(),buttons=[];let html=''
 const api={s,nav:()=>'',row:(...a)=>a.join(''),card:a=>a,panel:(_,h)=>html=h,btn:(label,fn)=>{buttons.push({label,fn});return label},save(){},go(){},toast(){}}
 assert.ok(grandPage('fieldwork','green',api));assert.match(html,/Moosstein/)
 const control=buttons.find(b=>b.label.includes('Feld 2'));assert.ok(control);control.fn()
 assert.deepEqual(s.grand.surveys.green.path,[0,1])
})
