import * as T from 'three';

const pi = Math.PI, both = [-1, 1];
const ivory = '#fff2d4', cream = '#ffe1a7', oak = '#995939', dark = '#633f36',
  honey = '#d98b4a', brass = '#ffc556', glass = '#77cbdb', pine = '#277860',
  slate = '#455469', stone = '#b7a795', white = '#fffaf0', leaf = '#73b74e';
const geos = new Map(), paints = new Map();
function shape(key, make) {
  if (!geos.has(key)) geos.set(key,make());
  return geos.get(key);
}
function shade(c, l) {return '#' + new T.Color(c).offsetHSL(0,0,l).getHexString()}
function group(p,x=0,y=0,z=0,turn=0) {
  const g = new T.Group();
  g.position.set(x,y,z); g.rotation.y=turn; p.add(g); return g;
}
function mesh(p,geom,c,x,y,z,a=1,b=1,d=1) {
  if (!paints.has(c)) paints.set(c,new T.MeshStandardMaterial({color:c,roughness:.86}));
  const m = new T.Mesh(geom,paints.get(c));
  m.position.set(x,y,z); m.scale.set(a,b,d);
  m.castShadow=m.receiveShadow=true; p.add(m); return m;
}
function box(p,c,x,y,z,w,h,d,angle=0) {
  const m=mesh(p,shape('box',()=>new T.BoxGeometry()),c,x,y,z,w,h,d);
  m.rotation.z=angle; return m;
}
function ball(p,c,x,y,z,w,h=w,d=w,n=10) {
  return mesh(p,shape('s'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.65))),c,x,y,z,w,h,d);
}
function cyl(p,c,x,y,z,rt,h,rb=rt,n=12) {
  const ratio=rt/rb;
  return mesh(p,shape('c'+n+'/'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n)),c,x,y,z,rb,h,rb);
}
function disc(p,c,x,y,z,r,d=.05,n=20) {
  const o=cyl(p,c,x,y,z,r,d,r,n); o.rotation.x=pi/2; return o;
}
function ring(p,c,x,y,z,r,t,n=20,arc=pi*2) {
  return mesh(p,shape('r'+n+'/'+t/r+'/'+arc,()=>new T.TorusGeometry(1,t/r,6,n,arc)),c,x,y,z,r,r,r);
}
function bar(p,c,x1,y1,x2,y2,z,w,d=w) {
  return box(p,c,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(y2-y1,x2-x1),w,d,Math.atan2(y2-y1,x2-x1));
}
function arch(p,c,x,b,z,w,h,d) {
  box(p,c,x,b+(h-w*.5)/2,z,w,h-w*.5,d);
  disc(p,c,x,b+h-w*.5,z,w/2,d-.002);
}
function door(p,x,y,z,c=greenDoor) {
  const g=group(p,x,y,z);
  arch(g,dark,0,0,.03,1.02,1.67,.16);
  arch(g,honey,0,0,.1,.91,1.61,.12);
  arch(g,c,0,0,.15,.8,1.55,.09);
  for(let i=-1;i<2;i++) box(g,shade(c,-.065),i*.19,.48,.2,.018,.92,.014);
  disc(g,brass,0,1.19,.205,.226);
  disc(g,glass,0,1.19,.23,.186);
  for (const s of both) box(g,ivory,0,1.19,.264,.355,.029,.03,s*.78);
  ball(g,brass,.267,.67,.242,.067);
  box(g,stone,0,-.05,.17,1.24,.13,.52);
}
const greenDoor='#238673';
function flowers(p,x,y,z,w=1) {
  box(p,oak,x,y,z,w,.16,.22);
  box(p,honey,x,y+.066,z,w+.055,.072,.264);
  for (let i=0;i<5;i++) {
    let a=x+(i-2)*w*.19,b=y+.174+.035*Math.sin(i*2);
    ball(p,i%2?leaf:pine,a,b,z,.14,.12,.13,6);
    ball(p,['#f57671',ivory,'#ffb233','#fe7da0',ivory][i],a,b+.069,z+.07,.077,.081,.072,7);
  }
}
function win(p,x,y,z,w=.82,h=.91,planter=false,frame=oak,panes=glass) {
  box(p,frame,x,y,z+.04,w+.145,h+.14,.12);
  box(p,ivory,x,y,z+.092,w+.05,h+.05,.073);
  box(p,panes,x,y,z+.13,w-.055,h-.055,.035);
  box(p,white,x,y,z+.16,.048,h,.05);
  box(p,white,x,y+.08*h,z+.16,w,.05,.05);
  box(p,honey,x,y-h/2-.068,z+.099,w+.23,.098,.25);
  if(planter) flowers(p,x,y-h/2-.09,z+.204,w+.18);
}
function oculus(p,x,y,z,r,frame=oak) {
  disc(p,frame,x,y,z,r,.13);
  disc(p,ivory,x,y,z+.07,r*.84,.058);
  disc(p,glass,x,y,z+.106,r*.71,.032);
  for (const a of [0,pi/2]) box(p,ivory,x,y,z+.13,r*1.48,r*.12,.028,a);
}
function triangle(p,c,x,y,z,w,h,d) {
  const m=mesh(p,shape('tri',()=>new T.CylinderGeometry(1,1,1,3,1,false,pi)),c,x,y+h/3,z,w/Math.sqrt(3),d,h*2/3);
  m.rotation.x=pi/2; return m;
}
// Tile courses overlap towards the ridge. The local gable faces +Z.
function roof(p,x,y,z,w,h,d,c,wall=ivory,turn=0,rows=5) {
  const g=group(p,x,y,z,turn), len=Math.hypot(w/2,h), ang=Math.atan2(h,w/2);
  triangle(g,wall,0,0,0,w,h,d);
  box(g,oak,0,0,0,w+.18,.135,d+.22);
  for(const s of both) {
    const r=group(g,s*w/4,h*.5,0); r.rotation.z=-s*ang;
    box(r,dark,0,.015,0,len+.33,.128,d+.47);
    for(let i=0;i<rows;i++){
      const step=(len+.24)/rows;
      box(r,shade(c,[0,.025,-.012,.013][i%4]),s*(i-(rows-1)*.5)*step,.135,0,
          step+.038,.155,d+.5,-s*.079);
    }
    for(const k of both) {
      box(r,honey,0,.012,k*(d/2+.24),len+.35,.15,.085);
      box(r,ivory,0,.082,k*(d/2+.283),len+.34,.061,.042);
    }
  }
  const ridge=cyl(g,shade(c,.045),0,h+.164,0,.147,d+.63,.147,10);
  ridge.rotation.x=pi/2;
  return g;
}
function shell(p,w,h,d,c=ivory,z=0) {
  box(p,c,0,h/2+.04,z,w,h-.08,d);
  box(p,stone,0,.135,z,w+.12,.27,d+.13);
  box(p,shade(stone,.09),0,.268,z,w+.17,.085,d+.18);
  box(p,oak,0,h-.077,z,w+.092,.16,d+.085);
}
function chimney(p,x,y,z) {
  box(p,'#c57250',x,y-.62,z,.45,1.24,.42);
  for(const s of both) box(p,cream,x,y-.34+s*.24,z,.48,.08,.45);
  box(p,dark,x,y,z,.57,.15,.51);
  box(p,'#43353a',x,y+.078,z,.34,.02,.28);
}
function flag(p,x,y,z,c) {
  cyl(p,oak,x,y+.51,z,.032,1.04);
  ball(p,brass,x,y+1.05,z,.07);
  box(p,c,x+.25,y+.8,z,.48,.32,.055);
  box(p,ivory,x+.24,y+.8,z+.04,.155,.155,.02,.785);
}
function shrub(p,x,z,c=leaf,r=.34) {
  cyl(p,'#c7724d',x,.175,z,r*.71,.33,r*.55,9);
  cyl(p,'#e39768',x,.315,z,r*.8,.086,r*.8,9);
  ball(p,c,x,.5,z,r,r*1.08,r,9);
  for(const s of both) ball(p,shade(c,.08),x+s*r*.47,.55,z+r*.39,r*.52,r*.61,r*.53,7);
}
function cottage(p,L,c) {
  const H=L>=4?3.57:2.12;
  shell(p,3.98,H,2.61,ivory,-.1);
  for(const s of both) {
    for (const z of [-1.4,1.19]) box(p,oak,s*1.958,H/2,z,.135,H,.146);
    const side=group(p,s*1.99,0,-.1,s*pi/2);
    for(const x of [-.61,.61]) {
      win(side,x,1.21,0,.697,.854,L>=3&&x>0);
      if(L>=4) win(side,x,2.83,0,.68,.78);
    }
    oculus(side,0,H+.529,.036,.347);
    for(const k of both) bar(side,oak,k*1.16,H,k*.53,H+.64,.048,.095);
  }
  roof(p,0,H,-.1,2.7,1.31,4.03,c,cream,pi/2,6);
  chimney(p,1.34,H+1.57,-.61);
  if (L>=4) {
    box(p,honey,0,2.066,-.1,4.124,.142,2.747);
    for (const x of [-1.28,0,1.28]) win(p,x,2.82,1.206,.815,.751,true);
  }
  const entry=group(p,-.758,0,1.351);
  box(entry,cream,0,1.014,-.035,1.54,2.018,.476);
  for(const s of both) box(entry,oak,s*.72,1.011,.2,.13,2.017,.13);
  roof(entry,0,1.953,-.37,1.683,.844,1.176,c,ivory,0,4);
  oculus(entry,0,2.237,.236,.227);
  door(entry,0,.14,.209);
  win(p,.967,1.212,1.207,1.132,1.001,true);
  for(const s of both) {
    const x=.967+s*.767;
    box(p,greenDoor,x,1.22,1.346,.208,1.032,.073);
    for(let i=-2;i<=2;i++)box(p,'#4ba190',x,1.22+i*.177,1.393,.205,.069,.032);
  }
  shrub(p,-1.93,1.483);
  if(L>=2) {
    box(p,cream,1,H+.57,.728,1,1,.684);
    roof(p,1,H+.93,.618,1.024,.482,.913,c,ivory,0,3);
    win(p,1,H+.694,1.074,.527,.495);
  }
  if(L>=3) {
    shrub(p,1.924,1.485,pine,.355);
    for(const x of [-1.5,-.02]) {
      box(p,dark,x,1.604,1.692,.105,.36,.158);
      box(p,'#ffd472',x,1.53,1.768,.139,.223,.126);
      cyl(p,dark,x,1.689,1.768,.055,.091,.146,4);
    }
  }
  if(L>=5) {
    flag(p,-1.61,H+1.48,0,greenDoor);
    for (const x of [-1.31,0,1.31]) {
      box(p,oak,x,3.528,1.235,.097,.326,.128);
      ball(p,brass,x,3.485,1.322,.088);
    }
    for(let i=0;i<8;i++)ball(p,i%2?leaf:pine,1.91+.077*Math.sin(i),1+i*.265,1.3,.172,.208,.124,7);
  }
}
function sides(p,L,d=1.28) {
  for(const s of both) {
    const side=group(p,2*s,0,0,s*pi/2);
    for (const x of [-.61,.61]) win(side,x,1.31,0,.736,1.13,L>=4);
    if(L>=2)shrub(p,s*1.72,d+.25);
  }
}
function academy(p,L,c) {
  shell(p,4,2.48,2.5,'#f5bb78'); sides(p,L);
  roof(p,0,2.42,0,2.51,.94,4,c,cream,pi/2);
  for (const s of both) {
    win(p,s*1.309,1.375,1.25,.875,1.236,L>=3);
    box(p,ivory,s*1.937,1.351,1.254,.166,2.171,.16);
    if(L>=3) {
      box(p,cream,s*1.36,2.92,.516,.682,.658,.79);
      roof(p,s*1.36,3.126,.52,.79,.417,.83,c,ivory,0,3);
      win(p,s*1.36,2.951,.912,.418,.427);
    }
  }
  const y=3.721+(L>=4?.616:0);
  box(p,ivory,0,y/2,.878,1.432,y,1.219);
  door(p,0,.13,1.49,slate);
  for(const s of both)box(p,'#c78150',.648*s,y/2,1.498,.121,y,.084);
  box(p,honey,0,1.94,1.486,1.61,.14,.334);
  if(L>=4)for(let i=-1;i<=1;i++)arch(p,slate,i*.302,2.205,1.488,.199,.614,.153);
  for(const [color,r,z] of [[dark,.592,1.528],[brass,.517,1.586],[white,.464,1.64]])disc(p,color,0,y-.8,z,r,.092);
  for(let i=0;i<12;i++)box(p,dark,.392*Math.sin(i*pi/6),y-.8+.392*Math.cos(i*pi/6),1.697,.036,.082,.022,-i*pi/6);
  bar(p,dark,0,y-.8,.256,y-.593,1.718,.047);
  bar(p,dark,0,y-.8,-.138,y-.611,1.719,.062);
  ball(p,brass,0,y-.8,1.738,.066);
  box(p,oak,0,y,.878,1.661,.19,1.572);
  cyl(p,c,0,y+.444,.878,.16,.925,1.189,4).rotation.y=pi/4;
  ball(p,brass,0,y+.943,.878,.157);
  if(L>=5)flag(p,0,y+.958,.878,'#e25346');
}
function museum(p,L,c) {
  shell(p,4,2.49,2.084,'#eed5b3',-.297); sides(p,L,1.37);
  for(let i=0;i<3;i++)box(p,i%2?stone:'#dfc5a4',0,.064+i*.113,1.158-i*.107,4.382-i*.142,.134,1.321);
  door(p,0,.376,.758,oak);
  for(const s of both) {
    win(p,s*1.237,1.424,.754,.74,1.106,false,slate);
    for(const x of [.735,1.687]){
      cyl(p,white,s*x,1.426,1.245,.149,2.035,.188);
      for (const y of [.435,2.327]) {
        box(p,ivory,s*x,y,1.245,.482,.191,.48);
        cyl(p,brass,s*x,y<1?.582:2.182,1.245,.222,.081);
      }
    }
    if (L>=3) {
      box(p,stone,s*2.016,.498,.944,.477,.763,.483);
      ball(p,ivory,s*2.016,1.079,.944,.272,.344,.261);
      ring(p,brass,s*2.016,1.161,.944,.346,.044).rotation.x=.632;
    }
  }
  box(p,ivory,0,2.521,.085,4.3,.28,3.025);
  roof(p,0,2.651,.054,4.264,.857,3.106,c,cream,0,4);
  disc(p,brass,0,2.963,1.628,.312);
  disc(p,c,0,2.963,1.669,.226);
  box(p,white,0,2.963,1.702,.221,.221,.05,.785);
  if (L>=4) {
    cyl(p,ivory,0,3.349,-.397,.924,.756);
    ball(p,c,0,3.682,-.397,.974,.824,.974,16);
    cyl(p,brass,0,3.682,-.397,1.017,.099);
    if(L>=5) {
      cyl(p,cream,0,4.554,-.397,.258,.395);
      cyl(p,c,0,4.923,-.397,.03,.416,.387);
      ball(p,brass,0,5.156,-.397,.089);
    }
  }
}
function cafe(p,L,c) {
  const h=L>=4?3.47:2.304;
  shell(p,4,h,2.42,'#ffcaad'); sides(p,L);
  roof(p,0,h,0,2.508,.815,4,c,ivory,pi/2);
  door(p,-1.074,.136,1.212,pine);
  for (const x of [.237,1.24]) win(p,x,1.236,1.21,.819,1.09,L>=2,dark,'#ffcc6d');
  for(let i=0;i<13;i++){
    const x=(i-6)*.308, color=i%2?white:c;
    box(p,color,x,2.023,1.488,.309,.115,.777).rotation.x=.392;
    box(p,color,x,1.821,1.824,.311,.197,.082);
    disc(p,color,x,1.727,1.824,.155,.088,12);
  }
  const cup=group(p,0,h+.89,0);
  cyl(cup,white,0,0,0,.736,.122);
  cyl(cup,ivory,0,.378,0,.568,.679,.38,16);
  cyl(cup,dark,0,.729,0,.484,.01,.484,16);
  ring(cup,ivory,.551,.435,0,.26,.079);
  if (L>=3) {
    for(const s of both) {
      box(cup,c,s*.084,.402,.493,.159,.266,.046,-s*.784);
      ball(cup,c,s*.093,.477,.511,.11,.096,.031);
    }
  }
  if(L>=4)for(let i=-1;i<=1;i++)win(p,i*1.24,2.819,1.21,.766,.672,L>=5);
  if(L>=5) for(const s of both)flag(p,s*1.562,h+.868,0,c);
}
function workshop(p,L,c) {
  shell(p,4,2.356,2.45,'#d78962'); sides(p,L);
  roof(p,0,2.328,0,4.074,1.177,2.562,c,'#fed295');
  for(const x of [-1.423,1.423])win(p,x,1.36,1.23,.668,.944,false,slate);
  box(p,slate,0,1.036,1.271,1.96,2.059,.217);
  for(let i=0;i<8;i++)box(p,i%2?honey:'#c48248',(i-3.5)*.216,.972,1.39,.214,1.821,.098);
  for(const s of both) {
    bar(p,oak,.059*s,.242,.81*s,1.687,1.465,.113);
    for(const y of [.19,1.77])box(p,oak,.44*s,y,1.459,.846,.138,.081);
    ball(p,brass,.145*s,1,1.5,.059);
  }
  const gear=group(p,0,2.792,1.468);
  for(let i=0;i<5;i++) box(gear,slate,0,0,0,1.146,.168,.126,i*pi/5);
  disc(gear,slate,0,0,0,.458,.171); disc(gear,brass,0,0,.095,.329); disc(gear,dark,0,0,.13,.166);
  for(let i=0;i<(L>=3?2:1);i++) {
    const x=1.606-i*.553,h=3.683+i*.541;
    cyl(p,slate,x,h-.722,-.72,.174,1.527,.226);
    cyl(p,brass,x,h,-.72,.261,.146);
    cyl(p,dark,x,h+.078,-.72,.15,.027);
  }
  if (L>=4) {
    const fan=group(p,-1.21,3.69,-.47);
    cyl(fan,oak,0,-.483,0,.09,1.374,.14);
    for (let i=0;i<(L===5?6:3);i++) {
      const blade=group(fan); blade.rotation.z=i*pi*2/(L===5?6:3)+.146;
      box(blade,ivory,0,.408,.144,.186,.765,.092);
      box(blade,c,0,.69,.147,.194,.096,.105);
    }
    ball(fan,brass,0,0,.146,.204);
  }
}
function music(p,L,c) {
  shell(p,4,2.82,2.545,'#e5bfda'); sides(p,L);
  for(const s of both) {
    for(const x of [.936,1.546]) {
      arch(p,ivory,x*s,.432,1.317,.574,1.973,.142);
      arch(p,slate,x*s,.544,1.392,.419,1.75,.074);
      box(p,brass,x*s,1.474,1.446,.038,1.462,.061);
    }
    cyl(p,c,1.542*s,2.894,0,.752,.288,.752,12);
    if(L>=3)ball(p,c,1.542*s,2.991,0,.707,.719,.711);
    if(L>=4)cyl(p,brass,1.542*s,3.89,0,.022,.582,.091);
  }
  box(p,c,0,2.812,0,4.33,.293,2.921);
  cyl(p,ivory,0,2.975,0,1.319,.572,1.319,18);
  ball(p,c,0,3.236,0,1.32,L>=5?1.324:.805,1.32,20);
  door(p,0,.147,1.272,slate);
  box(p,c,0,1.998,1.511,1.633,.239,.707);
  for(let i=-3;i<=3;i++)ball(p,'#ffed93',i*.223,1.992,1.867,.055);
  disc(p,brass,0,2.963,1.47,.819,.127); disc(p,slate,0,2.963,1.551,.718,.125);
  for(const s of both) {
    box(p,brass,.088+s*.25,3.03+s*.099,1.636,.083,.695,.093);
    ball(p,brass,-.032+s*.25,2.681+s*.099,1.656,.166,.123,.082);
  }
  box(p,brass,.092,3.318,1.643,.597,.153,.11,.364);
  if(L>=5)flag(p,0,4.419,0,c);
}
function sport(p,L,c) {
  shell(p,4,2.187,2.554,'#b3dad6'); sides(p,L);
  box(p,c,0,2.217,0,4.299,.272,2.871);
  for(let i=-3;i<=3;i++) {
    const g=group(p,i*.569,2.327,0);
    ball(g,i%2?c:shade(c,.062),0,0,0,.411,.652,1.414,14);
  }
  for (const s of both) {
    win(p,s*1.268,1.226,1.279,.945,1.04,false,slate);
    box(p,ivory,s*1.878,1.097,1.29,.157,2.19,.151);
    if(L>=3)flag(p,s*1.424,2.838,0,'#ff6d43');
    if(L>=4) {
      cyl(p,slate,s*1.869,2.923,-1.128,.061,1.654);
      box(p,slate,s*1.869,3.759,-1.132,.861,.409,.164);
      for(let i=-1;i<=1;i++)disc(p,'#fff09f',s*1.869+i*.272,3.759,-1.027,.109,.089);
    }
  }
  door(p,0,.128,1.281,c);
  box(p,ivory,0,2.685,1.469,1.282,.849,.149);
  box(p,'#f06a3f',0,2.685,1.547,.617,.476,.031);
  box(p,white,0,2.685,1.569,.495,.361,.034);
  ring(p,'#e55b36',0,2.474,1.73,.168,.029).rotation.x=pi/2;
  cyl(p,ivory,0,2.366,1.736,.148,.204,.097);
  if(L>=5) {
    ball(p,'#ff8b38',0,3.39,-.147,.721,.721,.721,16);
    for(let i=0;i<3;i++)ring(p,dark,0,3.39,-.147,.722,.027,24).rotation.set(i*pi/3,pi/2,0,'ZXY');
  }
}
function park(p,L,c) {
  const tree=(x,z,h,blossom)=>{
    const g=group(p,x,0,z); g.scale.setScalar(h);
    cyl(g,oak,0,1.012,0,.117,2.025,.254,9);
    for (const s of both)bar(g,oak,0,1.132,s*.493,1.921,0,.161);
    const col=blossom?'#ff98af':'#6ebc54';
    for(let i=0;i<5;i++){
      const a=i*pi*.4;
      ball(g,shade(col,.029*(i-2)),Math.cos(a)*.496,2.161+.154*Math.cos(a*2),Math.sin(a)*.455,.578,.674,.556,9);
    }
    ball(g,shade(col,.075),0,2.814,0,.742,.746,.687,9);
    for(let i=0;i<7;i++)ball(g,blossom?ivory:'#ff634e',.773*Math.cos(i*1.6),2.22+.444*Math.sin(i*2.39),.789*Math.sin(i*1.6),.102);
  };
  tree(-1.164,-.594,1.075,L>=4);
  tree(1.608,-.96,.622,false);
  const g=group(p,.647,0,.043,pi/8);
  cyl(g,stone,0,.137,0,1.347,.274,1.364,8);
  cyl(g,honey,0,.296,0,1.336,.099,1.355,8);
  for(let i=0;i<8;i++){
    const a=pi*i/4, x=Math.sin(a)*1.138,z=Math.cos(a)*1.138;
    cyl(g,ivory,x,1.217,z,.074,1.855,.086,8);
    for(const y of [.465,2.018])cyl(g,oak,x,y,z,.114,.24,.121,8);
    if(L>=3&&i!==7) {
      const f=group(g,0,0,0,a+pi/8);
      box(f,ivory,0,.871,1.054,.899,.079,.087);
      for (const k of [-1,0,1])box(f,honey,k*.203,.622,1.054,.062,.568,.069);
    }
  }
  cyl(g,oak,0,2.123,0,1.444,.168,1.431,8);
  cyl(g,c,0,2.56,0,.165,.81,1.514,8);
  cyl(g,shade(c,.049),0,2.771,0,.148,.482,.996,8);
  ball(g,brass,0,3.073,0,.141);
  if(L>=5)flag(g,0,3.139,0,'#ff8368');
  for(let i=0;i<2;i++)box(p,stone,.647,.229-i*.108,1.406+.224*i,1.197,.141,.32);
  if(L>=2) {
    flowers(p,-1.301,.165,1.273,1.686);
    for(const x of [-1.926,-.741])shrub(p,x,.618,pine);
  }
}
function harbor(p,L,c) {
  for(let i=0;i<12;i++)box(p,i%2?honey:'#c27d49',0,.129,(i-5.5)*.291,4.545,.217,.279);
  for(const s of both)for(const k of both) {
    cyl(p,oak,s*2.103,.344,k*1.489,.143,.688);
    cyl(p,cream,s*2.103,.525,k*1.489,.156,.085);
  }
  const h=L>=4?4.443:3.64;
  const tower=group(p,-1.127,.24,-.283);
  for(let i=0;i<5;i++)cyl(tower,i%2?c:white,0,h*(i+.5)/5,0,.982-.078*(i+1),h/5,.982-.078*i,16);
  const entry=group(tower,0,0,.811); entry.scale.setScalar(.78);
  door(entry,0,.081,0,slate);
  for(let i=0;i<3;i++){
    const f=group(tower,0,0,0,[.61,-.44,.199][i]);
    oculus(f,0,h*(.466+i*.199),.791-i*.078,.182,slate);
  }
  cyl(tower,slate,0,h,0,.984,.189,.787,16);
  cyl(tower,'#ffde87',0,h+.467,0,.538,.841,.538,12);
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    cyl(tower,slate,.556*Math.sin(a),h+.464,.556*Math.cos(a),.046,.843);
    cyl(tower,slate,.93*Math.sin(a),h+.29,.93*Math.cos(a),.032,.421);
  }
  ring(tower,slate,0,h+.502,0,.93,.039,16).rotation.x=pi/2;
  cyl(tower,c,0,h+1.141,0,.066,.562,.83);
  ball(tower,brass,0,h+1.436,0,.108);
  if(L>=3)flag(tower,0,h+1.476,0,c);
  const boat=group(p,1.155,.262,.245,-.198);
  cyl(boat,c,0,.336,0,1.049,.498,.729,10).scale.z=.56;
  cyl(boat,ivory,0,.583,0,1.087,.127,1.067,10).scale.z=.594;
  cyl(boat,oak,0,1.281,0,.055,2.024);
  for(const s of both)triangle(boat,s>0?ivory:'#ffd375',s*.39,.746,0,.699,1.12+s*.214,.099);
  if(L>=2)for(const x of [-.547,0,.547])disc(boat,brass,x,.394,.508-.22*x*x,.093,.106);
  if(L>=5)flag(boat,0,2.19,0,c);
}
const builders=[cottage,academy,museum,cafe,workshop,music,sport,park,harbor];
export function building(index,level=1,color='#db5540') {
  const root=new T.Group();
  builders[index](root,Math.min(5,Math.max(1,level)),color);
  // Leave the entire doorstep inside the lot when the building rotates.
  root.scale.set(index===2?.99:1,1,index===0?.95:.97);
  return root;
}

// Bake the rigid pieces of each limb into one draw call, retaining its pivot.
const outfitMaterial = new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
function bake(g) {
  const parts=g.children.filter(m=>m.isMesh);
  let count=0,n=0;
  for(const m of parts) {
    count+=m.geometry.attributes.position.count;
    n+=m.geometry.index.count;
  }
  const pos=new Float32Array(count*3),norm=new Float32Array(count*3),
    color=new Float32Array(count*3),idx=new Uint16Array(n);
  const v=new T.Vector3(),mat=new T.Matrix3();
  let offset=0,j=0;
  for(const m of parts) {
    m.updateMatrix(); mat.getNormalMatrix(m.matrix);
    const {position,normal}=m.geometry.attributes;
    for(let i=0;i<position.count;i++){
      const k=(i+offset)*3;
      v.fromBufferAttribute(position,i).applyMatrix4(m.matrix).toArray(pos,k);
      v.fromBufferAttribute(normal,i).applyNormalMatrix(mat).toArray(norm,k);
      m.material.color.toArray(color,k);
    }
    for(const i of m.geometry.index.array) idx[j++]=offset+i;
    offset+=position.count; g.remove(m);
  }
  const geom=new T.BufferGeometry();
  for(const [name,data] of [['position',pos],['normal',norm],['color',color]])geom.setAttribute(name,new T.BufferAttribute(data,3));
  geom.setIndex(new T.BufferAttribute(idx,1));
  const o=new T.Mesh(geom,outfitMaterial);
  o.castShadow=o.receiveShadow=true; g.add(o);
}
function hairstyle(g,hair,cut,hat,shirt) {
  const hi=shade(hair,.068),lo=shade(hair,-.046);
  ball(g,lo,0,.065,-.055,.389,.361,.351,18);
  ball(g,hair,0,.211,-.001,.358,.206,.344,18);
  for(const s of both){
    ball(g,hair,s*.318,.104,.038,.071,.168,.184,11).rotation.z=s*.147;
    if(cut===2){
      ball(g,hair,s*.314,-.038,-.046,.117,.301,.238,13).rotation.z=.099*s;
      ball(g,hi,s*.339,-.115,.102,.056,.204,.091,10).rotation.z=.116*s;
    }
    if(cut===3) {
      for(let i=0;i<4;i++) {
        const x=s*(.355+Math.sin(.743*i)*.102);
        ball(g,i%2?hi:hair,x,-.004-i*.118,-.076+.037*(i%2),.118-.009*i,.119,.133-.011*i,10).rotation.z=-.341*s;
      }
      ball(g,shirt,s*.412,-.438,-.059,.083,.061,.084);
      ball(g,hair,s*.438,-.521,-.052,.078,.099,.085).rotation.z=s*.404;
    }
    if(cut===1)for(let i=0;i<6;i++) {
      const a=i*.554;
      ball(g,i%2?hair:hi,s*.332*Math.sin(a),.131+.031*Math.cos(a*4),-.262*Math.cos(a),.106,.129,.126);
    }
  }
  if(cut===2)ball(g,hair,0,-.041,-.204,.399,.314,.215,14);
  if(cut===1) {
    for(let i=-3;i<=3;i++) {
      const x=.091*i;
      ball(g,i%2?hi:hair,x,.221+.032*Math.sin(i*7),.289-1.42*x*x,.114,.122,.11,11);
      ball(g,hair,x,.313-.009*i*i,.131,.126,.118,.128,10);
    }
  } else {
    for (let i=-2;i<=2;i++) {
      const x=i*.117;
      ball(g,i===-1?hi:hair,x,.238-.018*i*i+.017*Math.sin(i*3),.279-1.348*x*x,
        .13,.135+(i===0?.016:0),.095,13).rotation.z=i<1?-.675:.512;
    }
    if(!hat&&cut===0) {
      ball(g,hi,.034,.369,.084,.069,.113,.082).rotation.z=-1.047;
      ball(g,hair,-.077,.363,.075,.062,.105,.07).rotation.z=.626;
    }
  }
  if(hat===1) {
    ball(g,shirt,0,.258,0,.414,.241,.414,18);
    ball(g,shade(shirt,-.061),0,.237,.248,.412,.043,.341,18);
    ball(g,shade(shirt,.097),0,.494,0,.048,.026,.048);
    disc(g,ivory,0,.339,.391,.078,.034);
    box(g,brass,0,.341,.421,.077,.077,.02,.785);
  } else if(hat===2) {
    ball(g,shirt,0,.244,0,.422,.287,.417,18);
    cyl(g,shade(shirt,.077),0,.219,0,.433,.117,.44,24);
    for(let i=0;i<22;i++){
      const a=i*pi/11;
      cyl(g,shade(shirt,.048),Math.cos(a)*.433,.219,Math.sin(a)*.433,.014,.1,.014,6);
    }
    ball(g,ivory,0,.556,0,.096);
    box(g,ivory,.136,.213,.418,.078,.073,.038).rotation.y=.313;
  } else if(hat===3) {
    cyl(g,'#d99643',0,.24,0,.606,.059,.601,24);
    cyl(g,'#f8cb74',0,.265,0,.59,.041,.59,24);
    cyl(g,'#ffd77b',0,.374,0,.297,.233,.397,22);
    cyl(g,shirt,0,.324,0,.376,.087,.407,22);
    for(let i=0;i<5;i++)ball(g,white,.299+.045*Math.cos(i*1.257),.351+.045*Math.sin(i*1.257),.265,.042);
    ball(g,brass,.299,.351,.298,.035);
  }
}
export function person(style={}) {
  const {hair='#603833',skin='#ffbe86',shirt='#1e9b91',pants='#3b5779',shoes='#885140',
    cut=0,hat=0,bag=false,glasses=false}=style;
  const root=new T.Group(), body=group(root),head=group(body,0,1.213),eyes=group(head,0,-.036);
  const ink='#352730',sole='#fff3d4',highlight=shade(shirt,.111),legs=[],arms=[];
  ball(head,skin,0,-.002,0,.363,.357,.333,24);
  const blush='#'+new T.Color(skin).lerp(new T.Color('#ea6354'),.466).getHexString();
  for(const s of both) {
    ball(head,skin,.348*s,-.056,0,.072,.089,.073);
    ball(head,blush,.366*s,-.055,.045,.04,.055,.029);
    ball(head,blush,.196*s,-.109,.259,.065,.028,.023,12).rotation.y=.622*s;
    ball(eyes,ink,.122*s,0,.311,.038,.059,.023,12);
    ball(eyes,white,.122*s-.008,.021,.332,.013,.017,.007);
    ball(head,shade(hair,-.091),s*.13,.051,.306,.054,.013,.011).rotation.z=.09*s;
    if(glasses) {
      ring(head,slate,.137*s,-.044,.351,.105,.013);
      box(head,slate,.294*s,-.035,.199,.021,.02,.326).rotation.y=-s*.328;
    }
  }
  if(glasses)box(head,slate,0,-.036,.351,.085,.023,.023);
  ball(head,shade(skin,-.048),0,-.08,.32,.022,.021,.02);
  ring(head,ink,0,-.119,.309,.056,.009,14,2.067).rotation.z=pi*1.5-2.067/2;
  hairstyle(head,hair,+cut,+hat,shirt);
  cyl(body,skin,0,.919,0,.101,.194,.101);
  cyl(body,shirt,0,.688,0,.177,.418,.22,18).scale.z=.163;
  ball(body,shirt,0,.852,0,.215,.099,.163,16);
  cyl(body,highlight,0,.49,0,.221,.042,.225,18).scale.z=.171;
  cyl(body,highlight,0,.915,0,.139,.058,.164,18);
  ball(body,pants,0,.456,0,.206,.086,.153,12);
  box(body,ivory,0,.766,.16,.107,.107,.023,.785);
  box(body,brass,0,.766,.178,.061,.061,.021,.785);
  if(bag){
    ball(body,oak,0,.675,-.189,.23,.26,.153,14);
    ball(body,honey,0,.67,-.239,.211,.206,.146,14);
    ball(body,dark,0,.6,-.342,.166,.11,.07);
    box(body,brass,0,.63,-.411,.056,.071,.015);
  }
  for(let i=0;i<2;i++) {
    const s=both[i], leg=group(body,.108*s,.448,0),arm=group(body,.21*s,.846,0);
    legs.push(leg); arms.push(arm);
    if(bag) {
      ball(body,oak,.151*s,.753,.1,.033,.195,.037).rotation.z=.04*s;
      box(body,brass,.151*s,.708,.146,.069,.045,.019);
      ball(body,oak,.146*s,.871,-.032,.04,.069,.146);
    }
    cyl(leg,pants,0,-.145,0,.105,.309,.087);
    cyl(leg,shade(pants,.074),0,-.275,0,.106,.064,.104);
    cyl(leg,sole,0,-.322,0,.071,.061);
    ball(leg,shoes,0,-.364,.036,.105,.078,.157,12);
    ball(leg,sole,0,-.416,.041,.109,.032,.16,12);
    for (let j=0;j<2;j++)box(leg,sole,0,-.302-.016*j,.111+.031*j,.086,.014,.017);
    ball(arm,shirt,0,-.049,0,.097,.119,.102,12);
    cyl(arm,skin,0,-.216,0,.076,.212,.064);
    cyl(arm,highlight,0,-.132,0,.088,.048,.093);
    if(i===1)cyl(arm,dark,0,-.276,0,.077,.039);
    ball(arm,skin,0,-.344,.011,.078,.091,.081,12);
    ball(arm,skin,-s*.049,-.338,.065,.039,.045,.047);
    bake(leg); bake(arm);
  }
  bake(eyes); bake(head); bake(body);
  Object.assign(root.userData,{body,head,legs,arms})
  root.userData.animate=(t=0,speed=0,sitting=false,wave=false)=>{
    const v=sitting?0:Math.min(1,Math.max(0,speed));
    const step=Math.sin(t*10.86), breath=Math.sin(t*2.824);
    body.position.y=(sitting?-.019:Math.abs(step)*v*.048)+.006*(breath+1);
    body.rotation.y=step*.084*v;
    head.rotation.z=breath*.024+v*step*.033+(wave?.106:0);
    head.rotation.x=v*.088+.024*Math.sin(t*2.87);
    eyes.scale.y=1-.943*Math.pow(Math.max(0,Math.sin(t*1.57)),145);
    for(let i=0;i<2;i++) {
      const s=both[i],w=wave&&i===0;
      legs[i].rotation.x=sitting?-1.248:s*.635*step*v;
      arms[i].rotation.x=w?-.153:sitting?-.862:-s*.639*step*v;
      arms[i].rotation.z=w?-2.284+.315*Math.sin(t*10):s*(.212+.047*breath+v*.083);
    }
  };
  root.userData.animate();
  return root;
}
