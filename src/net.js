// ================= PLAYING TOGETHER (2 players) =================
// Each device runs its own hero, spells, drops and rewards, so moving never waits for the network.
// Who created the room also runs the monsters; the friend receives them and sends back the damage done.
// The friend's spells are replayed here only as a show (COS), from the friend's hero, weapons and pets.
let NET=null;
var COS=false;
const NWF=['p','proj','eproj','hz','ez','fx','zones','traps','meteors','shields','smites','rings','fin','allies','cursed','angel','falcon','orbA','pets','later','dmgBy','ms','ls','sayT','autoMsg','flash','shake','hurt','queue','magT','gold','gems','items','loot','boss','kills','petK','dying'];
const nOn=()=>!!(NET&&NET.run&&NET.al);
const nHost=()=>!!(NET&&NET.run&&NET.host);
const nMe=()=>COS?NET.al.p:G.p;
function nSwap(){const A=NET.al,b=A.boss;if(!COS)A.boss=G.boss;for(const k of NWF){const t=G[k];G[k]=A[k];A[k]=t}COS=!COS;STT=-1;if(!COS)A.boss=null}
function nCos(f){nSwap();try{f()}finally{nSwap()}}
const nD=(x,y)=>{let d=Math.hypot(x-G.p.x,y-G.p.y);if(nOn()&&!NET.al.p.down)d=Math.min(d,Math.hypot(x-NET.al.p.x,y-NET.al.p.y));return d};
// who a monster goes after: the closest hero still standing
function nTgt(e){const p=G.p,q=NET.al.p;if(q.down)return p;if(p.down)return q;const a=(e.x-p.x)**2+(e.y-p.y)**2,b=(e.x-q.x)**2+(e.y-q.y)**2;if(e.ntg===1?b<a*1.3:b<a*.77){e.ntg=1;return q}e.ntg=0;return p}
// new monsters come from outside of both screens
function nRing(extra){const p=G.p,q=NET.al.p;let x,y;for(let i=0;i<8;i++){const o=(p.down||(!q.down&&Math.random()<.5))?q:p,a=Math.random()*TAU,d=Math.hypot(Math.max(VW,NET.vw),Math.max(VH,NET.vh))+44+(extra||0);x=o.x+Math.cos(a)*d;y=o.y+Math.sin(a)*d;if((Math.abs(x-p.x)>VW+30||Math.abs(y-p.y)>VH+40)&&(Math.abs(x-q.x)>NET.vw+30||Math.abs(y-q.y)>NET.vh+40))break}return[x,y]}

// ----- messages -----
const nR=m=>{const c=NET&&NET.r;if(c&&c.readyState==='open')try{c.send(JSON.stringify(m))}catch(e){}};
const nU=m=>{const c=NET&&NET.u;if(c&&c.readyState==='open'&&c.bufferedAmount<60000)try{c.send(typeof m==='string'||m instanceof ArrayBuffer?m:JSON.stringify(m))}catch(e){}};
const nr1=v=>Math.round(v*10)/10,nr2=v=>Math.round(v*100)/100;
const NVOL=new Set(['x','y','say','circ','cast','hitT','inv','hp','moving','anim','barrier','xp','ca','elo']);
function nSheet(){const p=G.p,o={};for(const k in p)if(!NVOL.has(k))o[k]=p[k];o.hat=hatOf(p.cls);const w={};for(const k in p.weapons)w[k]={lv:p.weapons[k].lv,evo:p.weapons[k].evo?1:0};o.weapons=w;o.next=0;o.fx=0;o.fy=1;delete o.anim;delete o.ut;delete o.ur;delete o.castA;delete o.fx;delete o.fy;delete o.face;delete o.mdir;delete o.liq;delete o.lvT;delete o.rev;delete o.slowT;delete o.barT;for(const k of['rage','song','urso'])delete o[k];const b={};for(const k in p.buff)if(p.buff[k]>0)b[k]=1;o.buff=b;return{p:o,pets:G.pets.map(P=>({id:P.id,i:P.i,lv:P.lv,evo:P.evo}))}}
function nWorld(){return{p:null,proj:[],eproj:[],hz:[],ez:[],fx:[],zones:[],traps:[],meteors:[],shields:[],smites:[],rings:[],fin:[],allies:[],cursed:[],angel:null,falcon:null,orbA:{},pets:[],later:[],dmgBy:{},ms:{},ls:0,sayT:0,autoMsg:null,flash:0,shake:0,hurt:0,queue:[],magT:0,gold:0,gems:[],items:[],loot:[],boss:null,kills:0,petK:0,dying:0}}
function nGotSheet(s){const p0=G.p;let A=NET.al;const first=!A;if(first){A=nWorld();A.p={x:p0.x+(NET.host?60:-60),y:p0.y,fx:0,fy:1,face:1,dir:0,moving:false,anim:0,cast:0,castA:1.57,ut:0,slowT:0,inv:0,hp:1,xp:0,hitT:0,barrier:0,down:0};A.p.tx=A.p.x;A.p.ty=A.p.y}
 const p=A.p,W=p.weapons||{};Object.assign(p,s.p);for(const k in p.weapons)p.weapons[k]=Object.assign({cd:.3,cdMax:1},W[k],p.weapons[k]);for(const k in p.buff)p.buff[k]=9999;p.al=1;if(!p.uq)p.uq={};
 A.pets=s.pets.map(P=>{const o=A.pets.find(q=>q.id===P.id);return Object.assign(o||{ab:PETS[P.id].ab,x:p.x-30,y:p.y+10,ph:Math.random()*6,cd:1,face:1,at:0,k:0,kt:0},P)});
 NET.al=A;if(first){NET.nm=NET.nm||'Amigo';banner(NET.nm+' entrou na partida!');sfx('evo')}}

// ----- monsters: from who runs them to the friend -----
const NSKIP={def:1,tg:1,nid:1,ntg:1,lx:1,ly:1};
function nPack(e){const o={};for(const k in e){if(NSKIP[k]||k.startsWith('oc_'))continue;const v=e[k];if(v===0||v===null||v===undefined||v===false)continue;if(typeof v==='object'&&!Array.isArray(v))continue;o[k]=typeof v==='number'?nr2(v):v}return o}
const nRef=e=>e&&e.nid||0;
function nShot(q){const o={};for(const k in q)if(k!=='_n'&&k!=='boo'&&k!=='own'&&q[k]!==undefined)o[k]=typeof q[k]==='number'?nr2(q[k]):q[k];if(q.boo)o.boo=nRef(q.boo);if(q.own)o.own=nRef(q.own);return o}
function nSendWorld(){const N=NET,ne=[];
 for(const e of G.enemies)if(!e.nid&&!e.dead){N.id=N.id%65000+1;e.nid=N.id;N.ids.set(e.nid,e);ne.push([e.nid,nPack(e)])}
 for(let i=0;i<ne.length;i+=30)nR(['e',ne.slice(i,i+30)]);
 const go=[];for(const[id,e]of N.ids)if(e.dead){go.push(id,e.kd?1:0,Math.round(e.x),Math.round(e.y));N.ids.delete(id)}if(go.length)nR(['d',go]);
 for(const[k,L]of[['q',G.eproj],['t',G.hz],['g',G.ez],['s',G.shrines]]){const o=[];for(const q of L)if(!q._n&&!q.loc){q._n=1;o.push(nShot(q))}for(let i=0;i<o.length;i+=40)nR([k,o.slice(i,i+40)])}
 if(N.ev.length){nR(['v',N.ev]);N.ev=[]}
 const b=G.boss;if(b&&b.nid&&!b.dead)nU(['b',nr2(G.t),b.nid,nr1(b.x),nr1(b.y),nr1(b.z||0),Math.ceil(b.hp),nr2(b.at),b.mode,b.bur?1:0,b.beam||0,nr2(b.da||0),nr2(b.dv||0),b.rg?1:0,nr2(b.imm||0),b.dir,b.face,nr1(b.r),nr2(b.pst||0),nr2(b.brk||0),b.fur||0,b.f2||0]);
 if((N.k2=!N.k2)){// positions of the crowd, 10 times per second
  const L=G.enemies.filter(e=>e.nid&&!e.dead&&!e.boss&&!e.prop),ox=N.al.p.x,oy=N.al.p.y;
  for(let i=0;i<L.length;i+=95){const n=Math.min(95,L.length-i),B=new DataView(new ArrayBuffer(14+n*11));B.setUint8(0,1);B.setUint8(1,n);B.setFloat32(2,G.t);B.setFloat32(6,ox);B.setFloat32(10,oy);
   for(let j=0;j<n;j++){const e=L[i+j],o=14+j*11;B.setUint16(o,e.nid);B.setInt16(o+2,clamp(Math.round((e.x-ox)*4),-32700,32700));B.setInt16(o+4,clamp(Math.round((e.y-oy)*4),-32700,32700));B.setUint8(o+6,clamp(Math.round((e.z||0)*2),0,255));B.setUint8(o+7,clamp(Math.ceil(e.hp/e.max*255),1,255));
    B.setUint16(o+8,(e.at>0?1:0)|(e.bm&3)<<1|(e.bur?8:0)|(e.zz?16:0)|(e.slow>0?32:0)|(e.stun>0?64:0)|(e.face<0?128:0)|(e.dir&3)<<8|(e.charm>0?1024:0));B.setUint8(o+10,0)}
   nU(B.buffer)}}
 if((N.k3=(N.k3||0)+1)%16===1){const Q=G.portal;nR(['w',{t:nr2(G.t),bi:G.bossIdx,en:G.endless?1:0,cy:G.cycle,nb:G.nextBoss,mg:G.mega||0,rf:G.rift?{x:Math.round(G.rift.x),y:Math.round(G.rift.y),t:G.rift.t}:0,q:Q&&{x:Q.x,y:Q.y,on:Q.on,used:Q.used,k:nr2(Q.k||0),cl:Q.cl||0,wait:Q.wait||0}}])}}
function nEnemyNew(id,o){if(NET.ids.has(id)||NET.gone.has(id))return;const e=Object.assign({x:0,y:0,hp:1,max:1,z:0,vx:0,vy:0,flash:0,slow:0,at:0,sq:0,dir:0,face:1,dT:0,bt:0,bm:0,ph:0,und:0,fly:0,c:null,b:'',dmg:0,spd:0},o);e.nid=id;e.tx=e.x;e.ty=e.y;e.ux=e.uy=0;e.nt=G.t;
 if(e.boss){e.def=BOSS[e.type];e.mode=e.mode||'walk';e.st=e.st||2;e.mi=e.mi||0;e.bi=e.bi||0;e.tier=e.tier||0;e.sec=e.sec||0;e.rgA=e.rgA||.35;e.clean=true;e.bud=e.max*(e.mega?.008:.03);G.boss=e}
 NET.ids.set(id,e);G.enemies.push(e)}
function nSnap(buf){const B=new DataView(buf);if(B.byteLength<14||B.getUint8(0)!==1)return;const n=B.getUint8(1),t=B.getFloat32(2),ox=B.getFloat32(6),oy=B.getFloat32(10);if(B.byteLength<14+n*11)return;nTime(t);
 for(let j=0;j<n;j++){const o=14+j*11,e=NET.ids.get(B.getUint16(o));if(!e||e.dead||t<=(e.nt0||0))continue;const x=ox+B.getInt16(o+2)/4,y=oy+B.getInt16(o+4)/4,dt=t-(e.nt0||t-.1),f=B.getUint16(o+8);
  if(dt>.02&&dt<.6){e.ux=(x-e.tx0)/dt;e.uy=(y-e.ty0)/dt;const s=Math.hypot(e.ux,e.uy);if(!(s<700))e.ux=e.uy=0}else e.ux=e.uy=0;e.nt0=t;e.tx=e.tx0=x;e.ty=e.ty0=y;e.tz=B.getUint8(o+6)/2;const h=B.getUint8(o+7)/255*e.max;e.hp=e.pod&&e.pod.includes('regen')?h:Math.min(e.hp,h);
  if(f&1){if(!(e.at>0))e.at=.35}e.bm=f>>1&3;e.bur=f&8?1:0;if(e.zz&&!(f&16)){e.zz=0;fx('ring',e.x,e.y,60,.35,'#ff5a4a')}if(f&32)e.slow=Math.max(e.slow,.2);if(f&64)e.stun=Math.max(e.stun||0,.2);if(f&1024)e.charm=.25;e.face=f&128?-1:1;e.dir=f>>8&3}}
function nTime(t){const d=t-G.t;if(Math.abs(d)>1.2)G.t=t;else G.t+=d*.05}
function nBossMsg(m){const[,t,id,x,y,z,hp,at,mode,bur,beam,da,dv,rg,imm,dir,face,,pst,brk,fur,f2]=m,e=NET.ids.get(id);if(!e||e.dead||t<=(e.nt0||0))return;nTime(t);if(f2&&!e.f2)f2Vira(e);e.pst=pst||0;if(brk>0&&!(e.brk>0))guardOpen(e);e.brk=brk||0;if((fur|0)>(e.fur||0)){const q=Math.pow(1.22,fur-(e.fur||0));e.fur=fur;e.dmg*=q;e.sd*=q}const dt=t-(e.nt0||t-.05);if(dt>.01&&dt<.5&&Math.hypot(x-e.tx0,y-e.ty0)<120){e.ux=(x-e.tx0)/dt;e.uy=(y-e.ty0)/dt}else{e.ux=e.uy=0;if(Math.hypot(x-e.x,y-e.y)>150){e.x=x;e.y=y}}e.nt0=t;e.tx=e.tx0=x;e.ty=e.ty0=y;e.tz=z;e.hp=Math.min(e.max,Math.max(1,hp));e.at=at;e.mode=mode;e.bur=bur;if(beam&&!e.beam)e.da=da;e.beam=beam;e.nda=da;e.dv=dv;e.rg=!!rg;e.imm=imm;e.dir=dir;e.face=face}
function nEv(v){for(const a of v){if(a[0]==='bn')banner(a[1]);else if(a[0]==='mo')mocaFaz(a[1]);else if(a[0]==='be')cinAbre(a[1],a[2],a[3]);else if(a[0]==='fx')G.fx.push(a[1]);else if(a[0]==='sh')shakeIt(a[1]);else if(a[0]==='sx')sfx(a[1]);else if(a[0]==='em'){const e=NET.ids.get(a[1]);if(e)emote(e,a[2],a[3])}}}
// the friend's side of the monsters: follow the positions received, hurt only the own hero
function nEnemies(dt){const p=G.p,lq=TER[G.map].liq;let li=0;
 for(const e of G.enemies){if(e.dead)continue;e.flash-=dt;if(e.prop){e.x+=e.vx*dt;continue}if(e.sq>0)e.sq-=dt;if(e.at>0)e.at-=dt;if(e.slow>0)e.slow-=dt;if(e.stun>0)e.stun-=dt;if(e.charm>0)e.charm-=dt;if(e.imm>0)e.imm-=dt;e.ph+=dt*(e.slow>0?.5:1);
  const st=e.stun>0&&!e.boss;if(!st){e.tx+=e.ux*dt;e.ty+=e.uy*dt}const k=Math.min(1,dt*13);if(Math.abs(e.tx-e.x)+Math.abs(e.ty-e.y)>260){e.x=e.tx;e.y=e.ty}else{e.x+=(e.tx-e.x)*k;e.y+=(e.ty-e.y)*k}if(e.tz!=null)e.z+=(e.tz-e.z)*Math.min(1,dt*18);
  const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;if(SLOWL[lq]&&((li++)+G.fr)%6===0)e.liq=d<VH+90?liqAt(e.x,e.y+4):null;if(e.zz)continue;
  if(e.boss){if(e.f2t>0)f2Passo(e,dt);e.bud=Math.min(e.max*(e.mega?.015:.045),e.bud+e.max*(e.mega?.0066:e.f2?.0155:.026)*dt);if(e.beam){e.da+=e.beam>1?e.dv*dt:0;e.da+=angd(e.nda,e.da)*Math.min(1,dt*10);beamHit(e,e.beam>1?620:720,e.beam>1?12:15)}}
  else if(e.pod&&e.pod.includes('gelido')&&d<112)p.slowT=Math.max(p.slowT,.2);
  if(nTouch(e,dx,dy,d))return}}
function nTouch(e,dx,dy,d){const p=G.p;if(p.down||!(d<e.r+p.r-2)||e.bur||e.z>30||e.stun>0&&!e.boss)return false;
 if(e.boss){if(p.inv<=0){hurtPlayer(e.f2?dorMin(F2P(),e.dmg):e.dmg);if(!(G.dying>0)&&!p.down){p.inv=Math.max(p.inv,.9);p.x+=dx/d*64;p.y+=dy/d*64}}}else if(e.dmg&&!(e.charm>0))hurtPlayer(e.dmg*(1+G.t/1000));return G.over||G.dying>0}
// damage done here to a monster that runs on the other device
function nHit(e,v){NET.dq.set(e.nid,(NET.dq.get(e.nid)||0)+v);if(e.boss&&e.hp<1)e.hp=1}
function nKilled(e){e.kd=1;if(nOn()&&!NET.host&&e.nid){if(!e.boss)NET.kq.push(e.nid);NET.ids.delete(e.nid);NET.gone.add(e.nid);if(NET.gone.size>4000)NET.gone=new Set([...NET.gone].slice(2000))}}
function nFlush(){if(NET.dq.size){const o=[];for(const[id,v]of NET.dq)if(!NET.gone.has(id))o.push(id,Math.round(v));NET.dq.clear();if(o.length)nR(['h',o])}if(NET.kq.length){nR(['k',NET.kq]);NET.kq=[]}}

// ----- the friend's hero -----
function nAlly(dt){const A=NET.al,q=A.p;q.tx+=(q.mvx||0)*dt;q.ty+=(q.mvy||0)*dt;const far=Math.hypot(q.tx-q.x,q.ty-q.y)>260,k=far?1:Math.min(1,dt*11);q.x+=(q.tx-q.x)*k;q.y+=(q.ty-q.y)*k;if(q.moving)q.anim+=dt*q.spd*q.spdMul/15;
 nCos(()=>{const p=G.p;evAlly();for(const k of['cast','hitT','rage','song','urso','circ','barT'])if(p[k]>0)p[k]=Math.max(0,p[k]-dt);G.sayT-=dt;if(p.say&&(p.say.l-=dt)<=0)p.say=null;
  if(!p.down){const cs=p.buff.tempo>0?1.8:1;for(const id in p.weapons){const w=p.weapons[id];if(!FIRE[id])continue;w.cd-=dt*cs;if(w.cd<=0){if(FIRE[id](w)===false)w.cd=.2;else{p.cast=.3;p.castC=SK[id].cor;castShow(id);w.cd=w.cdMax=finCdMax(id,w,p)}}}
   updOrbs(dt);updFalcon(dt);updAngel(dt)}
  for(const L of G.later){L.t-=dt;if(L.t<=0){L.dead=true;L.f()}}cDead(G.later);updShields(dt);updSmites(dt);updRings(dt);updFin(dt);updAllies(dt);updPets(dt);updProj(dt);updZones(dt);G.gems.length=G.items.length=0;for(const f of G.fx)f.life-=dt;cLife(G.fx)});
 const p=G.p;if(q.song>0&&!p.down&&Math.hypot(p.x-q.x,p.y-q.y)<270){p.song=Math.max(p.song||0,.3);p.songK=Math.max(1.15,p.songK||0)}}
// healing spells of the friend also reach who is close
function nShareHeal(v){const m=NET.al.p,q=G.p;if(m.down||!(v>0)||Math.hypot(m.x-q.x,m.y-q.y)>240)return;const h=Math.min(v*.6,m.maxHp-m.hp);if(h>0){m.hp+=h;NET.hac=(NET.hac||0)+h}}
function nMsgP(m){const A=NET.al;if(!A)return;const[,s,x,y,mvx,mvy,fx_,fy_,face,mdir,mv,hp,mh,bar,down,rev,vw,vh,liq,inv]=m;if(s<=(NET.ps||0)&&NET.ps-s<5000)return;NET.ps=s;const p=A.p;if(hp<p.hp-1&&!down)p.hitT=.18;Object.assign(p,{tx:x,ty:y,mvx,mvy,fx:fx_,fy:fy_,face,mdir,moving:!!mv,hp,maxHp:mh,barrier:bar,rev,liq:liq||null,inv});if(bar>0&&!(p.barMax>=bar))p.barMax=bar;NET.vw=vw;NET.vh=vh;
 if(down&&!p.down){if(!G.over)banner(NET.nm+' caiu! Fique perto para reviver');sfx('hurt')}else if(!down&&p.down){banner(NET.nm+' voltou!');sfx('evo')}p.down=down}
function nSendP(){const p=G.p,s=p.spd*p.spdMul*(p.slowT>0?.55:1)*(SLOWL[p.liq]||1)*(p.buff.vento>0?1.3:1),m=p.moving&&!p.down;nU(['p',NET.seq=(NET.seq||0)+1,nr1(p.x),nr1(p.y),m?nr1(p.fx*s):0,m?nr1(p.fy*s):0,nr2(p.fx),nr2(p.fy),p.face,p.mdir||0,m?1:0,Math.ceil(p.hp),p.maxHp,Math.round(p.barrier||0),p.down?1:0,nr2(p.rev||0),Math.round(VW),Math.round(VH),p.liq||0,p.inv>0?nr2(p.inv):0])}

// ----- falling and coming back -----
function nDown(){const p=G.p;if(!nOn()||NET.al.p.down)return false;p.down=1;p.hp=0;p.rev=0;p.inv=.5;p.barrier=0;p.moving=false;G.shake=.4;sfx('boom');banner('Você caiu! '+NET.nm+' pode reviver você');nSendP();return true}
function nRevive(dt){const p=G.p,q=NET&&NET.al&&NET.al.p;if(!p.down)return;p.hp=0;
 if(!q||q.down){G.dying=1.2;p.down=0;p.fell=1;nSendP2();sfx('boom');return}
 if(Math.hypot(q.x-p.x,q.y-p.y)<78){p.rev=(p.rev||0)+dt/3.5;if(Math.random()<.4)part({k:'plus',x:p.x+rnd(-16,16),y:p.y-10,vx:0,vy:-55,life:.7,max:.7,col:'#9dffb0',r:3.5})}else p.rev=Math.max(0,(p.rev||0)-dt/9);
 if(p.rev>=1){p.down=0;p.rev=0;p.hp=p.maxHp*.45;p.inv=2.5;banner('De volta à luta!');fx('ring',p.x,p.y,170,.6,'#9dffb0');fx('pillar',p.x,p.y,34,.8,'#c8ffd8');sfx('evo');nSendP()}}
const nSendP2=()=>nR(['x']);

// ----- every frame of a match together -----
function nTick(dt){const p=G.p;NET.al&&nAlly(dt);eloTick(dt);if(NET.hac>=3){addNum(p.x,p.y-62,'+'+Math.round(NET.hac),false,'heal');NET.hac=0}
 nRevive(dt);if(!NET)return;
 if(NET.pick>0&&G.modal){p.inv=Math.max(p.inv,.2);NET.pick-=dt;const s=Math.ceil(NET.pick);if(s!==NET.pickS){NET.pickS=s;$('lvls').textContent=(G.modal==='job'?jobTxt():G.modal==='job2'?'Escolha um talento':'Escolha uma melhoria')+' · '+s+'s'}if(NET.pick<=0)nAutoPick()}
 if((NET.a1=(NET.a1||0)-dt)<=0){NET.a1=.05;if(!NET.host)nFlush();else if(NET.al)nSendWorld()}
 if((NET.a4=(NET.a4||0)-dt)<=0){NET.a4=.1;if(NET.al)pwSend()}
 if((NET.a2=(NET.a2||0)-dt)<=0){NET.a2=.066;nSendP()}
 if((NET.a3=(NET.a3||0)-dt)<=0){NET.a3=.5;const s=JSON.stringify(nSheet());if(s!==NET.sh){NET.sh=s;nR(['c',JSON.parse(s)])}}}
function nAutoPick(){NET.pick=0;const k=G.modal;if(k==='job')applyJob(AUTOJOB[G.p.cls]);else if(k==='job2')applyPerk(autoPerk());else{const o=$('lvlo')._opts||rollOptions();let b=o[0],bs=-1;for(const x of o){const s=scoreOpt(x);if(s>bs){bs=s;b=x}}applyOpt(b)}$('lvl').classList.remove('on');G.modal=null;processQueue()}
// what the friend also needs from the world step: landmarks are local, altars come from the room owner
function nWorldStep(dt){const p=G.p,Q=G.portal;nShrines(dt);if(Q&&Q.on&&!Q.used&&!Q.seen&&Math.hypot(Q.x-p.x,Q.y-p.y)<230){Q.seen=true;stAdd('portal');banner('Portal secreto encontrado!');sfx('evo')}
 G.shrines=G.shrines.filter(s=>!(s.used&&s.life<0)&&Math.hypot(s.x-p.x,s.y-p.y)<2600)}
function nShrines(dt){const p=G.p;for(const s of G.shrines){if(s.used){s.life-=dt;continue}const d=Math.hypot(s.x-p.x,s.y+14-p.y);if(d<40&&!p.down){s.ch=(s.ch||0)+dt;if(s.ch>=.9)useShrine(s)}else s.ch=Math.max(0,(s.ch||0)-dt)}}

// ----- drawing the friend -----
function nDrawGround(){if(nOn()){eloDraw();nCos(drawGroundFX)}}
function nNodes(){if(!nOn())return;const A=NET.al;rnode(A.p.y,nDrawHero,null);for(const P of A.pets)rnode(P.y,drawPet,P);for(const a of A.allies)rnode(a.y,drawAlly,a);if(!mgOff())for(const z of A.fin)if(FN[z.k].md)rnode(z.y-(FN[z.k].bk||18),nFinNode,z)}
function nDrawHero(){nCos(drawPlayer)}
function nDrawSky(){if(nOn())nCos(()=>{const p=G.p;drawFinSky();if(!p.down)drawOrbitals();drawSpins();drawTornados();drawSolo();drawRings();drawProjectiles();drawShields();drawFalcon();drawAngel();drawSkyFX();drawFX()})}
function nTags(){if(!nOn())return;const q=NET.al.p,p=G.p;tag(NET.nm,q.x,q.y+34,'#9fe8ff',11);{const t=NET.fr&&maeTit(q.cls,NET.fr.mt|0);if(t)tag(t,q.x,q.y+44,'#ffe08a',9)}
 for(const h of[p,q])if(h.down){const y=h.y+15;ctx.save();ctx.translate(h.x,y);ctx.scale(1,.42);ctx.lineWidth=5;ctx.strokeStyle='rgba(10,20,20,.6)';ctx.beginPath();ctx.arc(0,0,78,0,7);ctx.stroke();ctx.strokeStyle='#7dff9a';ctx.beginPath();ctx.arc(0,0,78,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,h.rev||0));ctx.stroke();ctx.strokeStyle='rgba(125,255,154,.45)';ctx.lineWidth=2;ctx.setLineDash([8,8]);ctx.beginPath();ctx.arc(0,0,78,0,7);ctx.stroke();ctx.setLineDash([]);ctx.restore()}}
function nHud(BY){if(!NET||!NET.run)return;if(!NET.al){hudText('Esperando '+(NET.nm||'seu amigo')+'...',W/2,H*.3,16,'#bfe6ff','center');return}
 const q=NET.al.p,x=12,y=BY||126,w=Math.min(150,W*.36),lo=q.hp/q.maxHp<=.35;ctx.imageSmoothingEnabled=true;ctx.drawImage(icon('cls:'+q.cls),x,y,28,28);hudText(NET.nm,x+34,y+12,12,'#9fe8ff');gloss(x+34,y+17,w-34,8,q.down?0:q.hp/q.maxHp,lo?'#ff9a8a':'#9dff7a',lo?'#c41a10':'#17a84a');hudText('Nv '+q.lv,x+w+6,y+26,11,'#ffffff');eloHud(x+34,y+27,w-34);
 edgeArrow(q.x,q.y,q.down?'#ff6a5a':'#7fe0ff',(ax,ay)=>{ctx.imageSmoothingEnabled=true;ctx.drawImage(icon('cls:'+q.cls),ax-11,ay-11,22,22)},'');
 if(G.p.down)hudText('Espere '+NET.nm+' chegar perto',W/2,H*.62,16,'#c8ffd8','center');
 if(NET.pz&&!G.paused)hudText(NET.nm+' pausou a partida',W/2,H*.45,20,'#ffe9a8','center');else if(NET.lag>2.5)hudText('Conexão instável...',W/2,H*.45,17,'#ffc08a','center')}

// ----- starting, pausing, ending -----
let nHalt=()=>!!(NET&&NET.run&&(NET.pz||(!NET.host&&NET.al&&NET.lag>2.5)));
function nPauseState(){if(!NET||!NET.run)return;const v=(G&&G.paused)||document.hidden||(G&&G.modal==='win')?1:0;if(v!==NET.mz){NET.mz=v;nR(['z',v])}}
function nStart(cfg){NET.cfg=cfg;Object.assign(NET,{run:true,al:null,ids:new Map(),gone:NET.gone||new Set(),dq:new Map(),kq:[],ev:[],pz:0,mz:0,sh:'',ps:0,seq:0,vw:VW,vh:VH,pick:0,lag:0,hac:0,un:0,eb:0,uo:false,ut:0});newRun(save.sel);G.co=1;G.p.x=NET.host?-30:30;if(!NET.host)G.enemies.length=0;NET.sh=JSON.stringify(nSheet());nR(['c',JSON.parse(NET.sh)])}
// the connection is over: who stays goes on alone, with the monsters that are already there
function nSolo(){if(!NET)return;const nm=NET.nm||'Seu amigo',run=NET.run,h=NET.host;nClose();if(run&&G&&!G.over){for(const e of G.enemies){delete e.ntg;if(!h){e.vx=e.vy=0;e.bm=0;e.bt=1+Math.random()*2;if(e.boss&&e.mode!=='walk'){e.mode='walk';e.st=1.5;e.beam=0;e.imm=0;e.bur=0;e.z=0}}}G.eliteT=Math.max(G.eliteT,12);G.swarm=Math.max(G.swarm,15);if(!h&&G.modal==='win'&&$('bcont'))$('bcont').style.display='';$('lvl').classList.remove('mp');banner(nm+' saiu. A partida continua!')}
 else if($('sala').classList.contains('on'))nView('inicio',nm+' saiu da sala.',1)}
function nClose(){const N=NET;NET=null;COS=false;if(!N)return;clearInterval(N.iv);clearTimeout(N.to);N.dead=true;for(const c of[N.r,N.u])try{c&&c.close()}catch(e){}try{N.pc&&N.pc.close()}catch(e){}if(N.host&&N.cod)nApi('sala_fechar',{codigo:N.cod})}
function nEndRun(){if(!NET||!NET.run)return;NET.run=false;NET.al=null;COS=false;$('lvl').classList.remove('mp')}
function nMsg(d){const N=NET;if(!N)return;N.last=performance.now();N.lag=0;if(typeof d!=='string'){if(nOn()&&!N.host&&G&&!G.over)nSnap(d);return}
 let m;try{m=JSON.parse(d)}catch(e){return}const k=m[0];
 if(k==='i'){N.nm=String(m[1].nm||'Amigo').slice(0,16);N.fr=m[1];for(const k of['mt','ma','mc'])N.fr[k]=clamp(N.fr[k]|0,0,(k==='mt'?MAET.length:k==='ma'?MAEA.length-1:MAEC.length-1));nLobby();return}if(k==='l'){N.lb=m[1];nLobby();return}if(k==='o')return;
 if(k==='start'){if(!N.host&&MAPS[m[1].map]&&!(G&&!G.over)){hideAll();nStart(m[1])}return}
 if(k==='bye'){nSolo();return}
 if(!N.run||!G||G.over)return;
 if(k==='c'){nGotSheet(m[1]);return}if(k==='rg'){rgMsg(m);return}if(k==='z'){N.pz=m[1];return}
 if(k==='fim'){G.modal=null;$('win').classList.remove('on');G.sai=1;endRun();return}
 if(k==='x'){if(G.p.down){G.p.down=0;G.dying=1.2}return}
 if(k==='go'){G.endless=true;G.nextBoss=G.t+60;if(G.modal==='win'){$('win').classList.remove('on');G.modal=null;processQueue()}G.noWin=1;banner('Modo infinito!');return}
 if(!N.al)return;if(k==='p')return nMsgP(m);if(k==='f')return pwGet(m[1]);if(k==='un')return eloAtaque(+m[1]||0,+m[2]||0);
 if(N.host){if(k==='h'){const L=m[1];for(let i=0;i<L.length;i+=2){const e=N.ids.get(L[i]),v=+L[i+1];if(!e||e.dead||!(v>0))continue;e.hp-=v;e.flash=.07;if(e.boss)guardHit(e,v,1);if(e.hp<=0)killEnemy(e,null)}}
  else if(k==='k'){for(const id of m[1]){const e=N.ids.get(id);if(!e||e.dead)continue;if(e.prop)breakProp(e);else if(!e.boss)killEnemy(e,null)}}
  else if(k==='y'){const e=N.ids.get(m[1]);if(e&&e.zz)wakeMimic(e)}return}
 if(k==='e'){for(const[id,o]of m[1])nEnemyNew(id,o)}
 else if(k==='d'){const L=m[1];for(let i=0;i<L.length;i+=4){const e=N.ids.get(L[i]);N.ids.delete(L[i]);if(!e||e.dead)continue;if(L[i+1]){if(!e.boss&&Math.hypot(e.x-L[i+2],e.y-L[i+3])>90){e.x=L[i+2];e.y=L[i+3]}if(e.prop)breakProp(e);else killEnemy(e,null)}else e.dead=true}}
 else if(k==='q'){for(const o of m[1]){if(o.boo){o.boo=N.ids.get(o.boo);if(!o.boo)continue}G.eproj.push(o)}}
 else if(k==='g')G.ez.push(...m[1]);else if(k==='s')G.shrines.push(...m[1].map(s=>Object.assign({ch:0,life:9},s)));
 else if(k==='t'){for(const o of m[1]){if(o.own)o.own=N.ids.get(o.own);G.hz.push(o)}}
 else if(k==='v')nEv(m[1]);else if(k==='b')nBossMsg(m);
 else if(k==='w'){const s=m[1];G.bossIdx=s.bi;G.endless=!!s.en;G.cycle=s.cy;G.nextBoss=s.nb;G.mega=G.megaW=s.mg;G.rift=s.rf||null;nTime(s.t);if(s.q&&G.portal){const n=G.portal.seen;Object.assign(G.portal,s.q,{seen:n})}}}

// ----- room: code, link and direct connection between the two devices -----
const NICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
const NSALA='aldor_sala';
async function nApi(f,b){return ctDados('POST','rpc/'+f,b)}
function nPeer(host){const pc=new RTCPeerConnection({iceServers:NICE});const N={pc,host,run:false,id:0,gone:new Set(),nm:'',lag:0};
 const on=c=>{c.binaryType='arraybuffer';c.onmessage=e=>{if(NET===N)nMsg(e.data)};c.onclose=()=>{if(NET===N&&N.up)nSolo()};c.onopen=()=>{if(N.r&&N.u&&N.r.readyState==='open'&&N.u.readyState==='open')nUp(N)}};
 if(host){N.r=pc.createDataChannel('r');N.u=pc.createDataChannel('u',{ordered:false,maxRetransmits:0});on(N.r);on(N.u)}else pc.ondatachannel=e=>{N[e.channel.label]=e.channel;on(e.channel);if(e.channel.readyState==='open')e.channel.onopen()};
 pc.onconnectionstatechange=()=>{if(NET!==N)return;const s=pc.connectionState;if(s==='failed'){if(N.up)nSolo();else nFail()}};return N}
const nIce=pc=>new Promise(f=>{if(pc.iceGatheringState==='complete')return f();const t=setTimeout(f,3500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);f()}})});
function nUp(N){if(N.up||NET!==N)return;N.up=true;clearTimeout(N.to);clearInterval(N.iv);N.last=performance.now();if(N.host&&N.cod){nApi('sala_fechar',{codigo:N.cod});N.cod=''}
 N.iv=setInterval(()=>{if(NET!==N){clearInterval(N.iv);return}nR(['o']);nPauseState();N.lag=(performance.now()-N.last)/1000;if(N.lag>14&&!(N.run&&N.pz&&N.lag<300))nSolo()},700);sfx('evo');nHello();nView('grupo')}
const nHello=()=>{if(!amNome())amVe().then(()=>{if(amNome()&&NET&&NET.up)nHello()});nR(['i',{nm:amNome()||'Amigo',cls:save.sel,lv:hOf(save.sel).lv,hat:hatOf(save.sel),pow:heroPow(save.sel),mt:maeUs(save.sel).t,ma:maeUs(save.sel).a,mc:maeUs(save.sel).c}])};
let nCfg=()=>({map:save.map,dif:save.dif});
function nFail(){nClose();nView('inicio','Os dois aparelhos não conseguiram se conectar. Isso acontece em algumas redes de celular: tente com um dos dois no Wi-Fi.',1)}
async function nCreate(){if(!window.RTCPeerConnection)return nView('inicio','Este navegador não permite jogar em dupla.',1);nClose();const N=NET=nPeer(true);nView('criando');
 try{await N.pc.setLocalDescription(await N.pc.createOffer());await nIce(N.pc);if(NET!==N)return;const r=await nApi('sala_abrir',{oferta:N.pc.localDescription.sdp});if(NET!==N)return;if(!r.ok||typeof r.j!=='string'){nClose();return nView('inicio',r.st===0?CSEM:'Não deu para criar a sala agora. Tente de novo em alguns minutos.',1)}
  N.cod=r.j;N.t0=Date.now();N.pa=amPara;nView('espera');amChama(N);amPara='';const ver=async()=>{if(NET!==N||N.up||!N.cod)return;if(Date.now()-N.t0>18*60000){nClose();return nView('inicio','A sala venceu. Crie outra.',1)}
   const v=await nApi('sala_ver',{codigo:N.cod});if(NET!==N||N.up)return;const a=v.ok&&v.j&&v.j.resposta;if(a){nView('ligando');N.to=setTimeout(()=>{if(NET===N&&!N.up)nFail()},25000);try{await N.pc.setRemoteDescription({type:'answer',sdp:a})}catch(e){nFail()}return}setTimeout(ver,Date.now()-N.t0<120000?1500:3000)};setTimeout(ver,1500)}
 catch(e){console.error(e);if(NET===N){nClose();nView('inicio','Não deu para criar a sala agora. Tente de novo.',1)}}}
const CSEM='Sem conexão. Confira a internet e tente de novo.',NERR={nao:'Não achei essa sala. Confira o código ou peça outro.',cheia:'Essa sala já está cheia.',muitas:'Muitas tentativas. Espere 10 minutos e tente de novo.',propria:'Essa sala é da sua própria conta. O seu amigo entra com a conta dele.'};
async function nJoin(cod){cod=String(cod||'').replace(/\D/g,'');if(cod.length!==4)return nView('inicio','O código tem 4 números.',1);if(!window.RTCPeerConnection)return nView('inicio','Este navegador não permite jogar em dupla.',1);nClose();const N=NET=nPeer(false);nView('ligando');
 try{const r=await nApi('sala_entrar',{codigo:cod});if(NET!==N)return;if(!r.ok||!r.j||!r.j.oferta){nClose();return nView('inicio',r.st===0?CSEM:NERR[r.j&&r.j.erro]||'Não deu para entrar agora. Tente de novo.',1)}
  await N.pc.setRemoteDescription({type:'offer',sdp:r.j.oferta});await N.pc.setLocalDescription(await N.pc.createAnswer());await nIce(N.pc);if(NET!==N)return;const q=await nApi('sala_responder',{codigo:cod,resposta:N.pc.localDescription.sdp});if(NET!==N)return;if(!q.ok||q.j!==true){nClose();return nView('inicio',NERR.cheia,1)}
  N.to=setTimeout(()=>{if(NET===N&&!N.up)nFail()},25000)}catch(e){console.error(e);if(NET===N){nClose();nView('inicio','Não deu para entrar agora. Tente de novo.',1)}}}
let NV='inicio';
const nLink=()=>location.origin+'/?sala='+NET.cod;
const nCard=(o,n)=>`<div class="scard"><canvas data-p="hero:${o.cls}:"></canvas><b>${esc(n)}</b>${maeTit(o.cls,o.mt|0)?`<em class="mae-n">${maeTit(o.cls,o.mt|0)}</em>`:''}<small>${CLASSES[o.cls]?CLASSES[o.cls].nome:''} Nv ${o.lv|0}<br>Poder ${fmtN(+o.pow||0)}</small></div>`;
const NVW={
 inicio:['Jogar com amigo',()=>'<p class="sub">Dois jogadores na mesma partida, cada um no seu aparelho e com a sua conta.</p>'+amHtml()+'<hr><button data-n="criar">Criar sala com código</button><label for="scod">Já tem um código? Digite os 4 números</label><input id="scod" maxlength="4" inputmode="numeric" autocomplete="off" spellcheck="false" placeholder="0000"><button data-n="entrar">Entrar na sala</button>'],
 criando:['Criando a sala',()=>'<p class="sub">Um instante...</p>'],
 espera:['Sala criada',()=>amEspera()+`<p class="sub">O seu amigo abre o jogo, toca em <b>Jogar com amigo</b> e digita este código:</p><div class="scod">${NET.cod}</div><button class="pri" data-n="cod">Copiar código</button><div class="row" style="margin-top:0"><button data-n="copia">Copiar link</button><button data-n="zap">WhatsApp</button></div><p class="sub">Esperando o seu amigo entrar... Deixe esta tela aberta. A sala vale por 20 minutos.</p>`],
 ligando:['Conectando',()=>'<p class="sub">Ligando os dois aparelhos...</p>'],
 grupo:['Grupo',()=>{const f=NET.fr||{cls:save.sel,lv:1},L=NET.host?nCfg():NET.lb||{map:0,dif:0},D=difOf(L.dif|0);return`<div class="sduo">${nCard({cls:save.sel,lv:hOf(save.sel).lv,pow:heroPow(save.sel),mt:maeUs(save.sel).t},'Você')}${nCard(f,NET.nm||'Amigo')}</div><div class="sfaces">${CK.map(k=>`<button data-k="${k}" class="${k===save.sel?'on':''}" aria-label="${CLASSES[k].nome}">${img('cls:'+k)}</button>`).join('')}</div>`+(NET.host?`<label>Lugar</label><div class="spick"><button data-m="-1" aria-label="Lugar anterior">‹</button><b>${MAPS[L.map].nome}</b><button data-m="1" aria-label="Próximo lugar">›</button></div><label>Dificuldade</label><div class="spick"><button data-d="-1" aria-label="Mais fácil">‹</button><b style="color:${D.c}">${D.n}</b><button data-d="1" aria-label="Mais difícil">›</button></div><button class="pri" data-n="comeca">Começar a partida</button>`:`<p class="sub">${MAPS[L.map].nome} · <b style="color:${D.c}">${D.n}</b></p><p class="sub"><b>${esc(NET.nm||'Seu amigo')}</b> escolhe o lugar e começa a partida.</p>`)+eloInfo(save.sel,f.cls)+amGrupo()}]
};
function nView(v,msg,er){NV=v;const V=NVW[v];$('salat').textContent=V[0];$('salab').innerHTML='<div class="ctf">'+(msg?`<p class="ctmsg ${er?'er':''}" role="${er?'alert':'status'}">${esc(msg)}</p>`:'')+V[1]()+'</div>';$('salav').textContent=v==='inicio'?'Voltar':v==='grupo'?'Sair do grupo':'Cancelar';if(G&&!G.over)return;if(!$('sala').classList.contains('on')){if(TOWN)leaveTown();openOv('sala')}else bindPortraits($('sala'))}
function nLobby(){if(NET&&NET.up&&!NET.run&&NV==='grupo'&&$('sala').classList.contains('on'))nView('grupo');if(NET&&NET.host&&NET.up)nR(['l',nCfg()])}
function nOpen(){amMsg='';amSel='';if(NET&&NET.up)nView('grupo');else{nView('inicio');amMenu()}}
const nBotao=()=>CONTA_ON?'':'none';
if(CONTA_ON){
 $('bsala').onclick=nOpen;
 $('salav').onclick=()=>{if(NET){nR(['bye']);const N=NET;setTimeout(()=>{if(NET===N||!NET)try{N.pc.close()}catch(e){}},300);nClose0(N)}if(NV==='inicio')showMenu();else nView('inicio')};
 $('salab').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const D=b.dataset;
  if(D.n==='criar'){amPara='';nCreate()}else if(D.n==='entrar')nJoin($('scod').value);
  else if(D.n==='zap'){const t='Bora jogar Reino de Yngvar comigo? O código da sala é '+NET.cod+' ou entra direto: '+nLink();if(navigator.share&&/Android|iPhone|iPad/.test(navigator.userAgent)){try{await navigator.share({text:t});return}catch(x){if(x&&x.name==='AbortError')return}}window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener')}
  else if(D.n==='cod'){try{await navigator.clipboard.writeText(NET.cod);ctNota('Código copiado!')}catch(x){ctNota('Código: '+NET.cod)}}
  else if(D.n==='copia'){try{await navigator.clipboard.writeText(nLink());ctNota('Link copiado!')}catch(x){ctNota(nLink())}}
  else if(D.k){save.sel=D.k;persist();sfx('coin');nHello();nView('grupo')}
  else if(D.m){const L=MORD.filter(id=>save.mapU[id]).concat(ESPS.filter(id=>save.mapU[id])),i=(L.indexOf(save.map)+ +D.m+L.length)%L.length;save.map=L[i];fixDif();persist();sfx('coin');nView('grupo');nLobby()}
  else if(D.d){save.dif=(save.dif|0)+ +D.d;fixDif();persist();sfx('coin');nView('grupo');nLobby()}
  else if(D.n==='comeca'&&NET&&NET.up){const c={map:save.map,dif:save.dif,rf:(praForca(),MAPS[PRAIA].ref),seed:Math.floor(Math.random()*4000)*9};nR(['start',c]);hideAll();nStart(c)}});
 $('salab').addEventListener('input',e=>{if(e.target.id==='scod'){const v=e.target.value=e.target.value.replace(/\D/g,'').slice(0,4);if(v.length===4)nJoin(v)}});
 $('salab').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='scod')nJoin(e.target.value)});
 document.addEventListener('visibilitychange',nPauseState);
 addEventListener('pagehide',()=>{if(NET&&NET.up)nR(['bye'])});
 // came from an invitation: the code waits until the player is signed in
 try{const q=new URLSearchParams(location.search).get('sala');if(q){sessionStorage.setItem(NSALA,q.slice(0,8));history.replaceState(null,'',location.pathname)}}catch(e){}
}
function nClose0(N){const keep=N.pc;N.pc=null;const r=N.r,u=N.u;N.r=N.u=null;nClose();setTimeout(()=>{for(const c of[r,u])try{c&&c.close()}catch(e){}try{keep&&keep.close()}catch(e){}},400)}
function nInvite(){if(!CONTA_ON||!CU||NET||(G&&!G.over))return;try{const q=sessionStorage.getItem(NSALA);if(!q)return;sessionStorage.removeItem(NSALA);nJoin(q)}catch(e){}}
