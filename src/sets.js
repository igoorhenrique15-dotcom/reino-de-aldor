// ================= SETS: powers, drops, forge and screen =================
// p.sp = {set: 1 (4 pieces) | 2 (6 pieces)} is plain data and travels to the friend, who only sees the aura.
// Timers and counters live in G.cs, on the device of the hero. Everything the powers hit has the source 'set', which never wakes a power again.
const CJV=[0,.15,.32];// how much a power is worth next to the rest of the equipment
// with a card combo running the power acts at 60%, so that both together stay strong without multiplying out of control
const cjCom=p=>p.ca&&p.ca.cb&&p.ca.cb.length?.6:1;
const cjLv=n=>n>=6?2:n>=4?1:0;
function cjPow(cj){let o=null;for(const k in cj)if(CONJ[k]&&cjLv(cj[k]))(o||(o={}))[k]=cjLv(cj[k]);return o}
function cjPowK(p){let v=0;for(const k in p.sp||{})v+=CJV[p.sp[k]]*(CONJ[k].cls===p.cls?1.15:1)*cjCom(p);return v}
function cjWorth(cls,cj,foco){let v=0;for(const k in cj){const l=cjLv(cj[k]);if(l)v+=CJV[l]*(CONJ[k].cls===cls?1.25:1)*(FOCO[foco].s.includes(k)?1.2:.8)}return v}

// ----- choosing equipment -----
const cjN=(its,k)=>{let n=0;for(const s in its)if(its[s].cj===k)n++;return n};
const cjLess=(its,m)=>cjN(its,m.a)<m.n;
// start = {a: main set, n: pieces wanted, b: second set}
function cjFind(c,l,its){const A=l.find(i=>i.cj===c.a);if(A&&cjN(its,c.a)<c.n)return A;return(c.b&&l.find(i=>i.cj===c.b))||A}
function cjSlots(by){const o={};for(const s in by){const t={};for(const i of by[s])if(i.cj)t[i.cj]=(t[i.cj]||0)+1;for(const k in t)o[k]=(o[k]||0)+Math.min(t[k],s==='acess'?2:1)}return o}
// every set, and every pair of sets (6+2, 4+4), tried quickly; only the best ones are refined
function cjStarts(cls,foco,by,must){const n=cjSlots(by),K=Object.keys(n).filter(k=>CONJ[k]&&n[k]>=2),L=[];
 for(const a of must?[must.a]:K)for(const q of must?[must.n]:n[a]>=6?[6,4]:[Math.min(4,n[a])])for(const b of[null].concat(K))if(b!==a)L.push({a,n:q,b});
 for(const c of L){const its={},us=new Set();for(const sl in SLOTS){const l=(by[sl.startsWith('acess')?'acess':sl]||[]).filter(i=>!us.has(i.id)),it=cjFind(c,l,its)||l[0];if(it){its[sl]=it;us.add(it.id)}}c.s=eqScore(cls,its,foco)}
 L.sort((x,y)=>y.s-x.s);L.length=Math.min(L.length,must?4:7);return must?L:[null].concat(L)}
function cjBuild(cls,k){const by={};for(const it of save.inv)if(canEq(it,cls))(by[it.slot]=by[it.slot]||[]).push(it);const n=cjSlots(by)[k]||0;if(!n)return 0;const L=hLd(cls),q=Math.min(6,n);L.eq=bestEquip(cls,L.foco,{a:k,n:q>1?q&~1:1});const g=eqTotals(cls).cj[k]||0;if(g>=6)stMax('conj6',1);persist();return g}

// ----- where they come from -----
function cjBoss(b){for(let i=0;i<MAPS.length;i++){if(MAPS[i].sec===b)return{l:CJMAP[i],s:1};const j=MAPS[i].bosses.indexOf(b);if(j>=0)return{l:[CJMAP[i][j%3]],s:0}}return null}
function cjRoll(o){const own=o.cls&&Object.keys(CONJ).find(k=>CONJ[k].cls===o.cls);
 if(o.bo){if(BOSS[o.bo].mega&&own)return own;const B=cjBoss(o.bo);if(B&&(B.s||Math.random()<.5))return pick(B.l)}
 if(G&&Math.random()<.4)return pick(CJMAP[G.map]);
 return Object.keys(CONJ)[rollRar(Object.values(CONJ).map(C=>!C.cls?1:C.cls===o.cls?2.5:.5))]}
function cjFrom(k){const m=[],b=[];MAPS.forEach((M,i)=>{const j=CJMAP[i].indexOf(k);if(j<0)return;m.push(M);b.push(M.bosses[j+3])});m.sort((a,c)=>a.pos-c.pos);return{m:m.map(M=>M.nome),b:b.map(x=>BOSS[x].n)}}
function cjWhere(k){const F=cjFrom(k);return`<small>${CONJ[k].ter?'Só cai nas dez terras além do Trono. ':''}Cai mais em: ${F.m.join(', ')}. Chefes: ${F.b.join(', ')}.</small>`}
// the forge only makes a set of the far lands after the hero finds its first piece there
const cjTem=k=>!CONJ[k]||!CONJ[k].ter||save.inv.some(i=>i.cj===k);

// ================= POWERS =================
const cjS=()=>G.cs||(G.cs={hd:0,hc:0,cc:0,hm:0,ju:0,al:0,fu:0,fuT:0,ve:0,rz:0});
const cjD=(k,m)=>{const p=G.p;return m*cjCom(p)*(16+2.6*Math.min(p.lv,60))*(CONJ[k].cls===p.cls?1.25:1)};
// one use at a time: every power has its own rest, shorter for heroes with fast spells
function cjRdy(k,cd){const S=cjS(),p=G.p;if((S['t'+k]||0)>G.t&&S['t'+k]-G.t<30)return false;S['t'+k]=G.t+cd*Math.sqrt(p.cdMul);return true}
function cjLater(f,t){if(G.later.length<60)G.later.push({t:t||.02,f})}
function cjGroups(n,R){const a=G.p.castA,c=clusterPoints(n,R);G.p.castA=a;return c}
function cjShots(k,n,m,o){const p=G.p,t=sortedTargets();if(!t.length)return false;const a0=Math.random()*TAU;for(let i=0;i<n;i++){const a=a0+i/n*TAU;proj(Object.assign({src:'set',x:p.x,y:p.y-16,vx:Math.cos(a)*260,vy:Math.sin(a)*260,r:7,dmg:cjD(k,m),life:2.6,home:t[(i*2)%Math.min(t.length,14)]},o))}return true}
// against the boss of the 40 minutes the powers count half: it must fall to a strong hero, not to one lucky set
function cjMul(e,src){const s=G.p.sp,S=cjS();let m=1;if(s.sangue)m+=S.fu*.01;if(G.p.barrier>0){if(s.muralha>1)m+=.25;if(s.juramento>1)m+=.3}if(s.cacada>1&&(e.boss||e.elite))m+=.25;return e.mega?(1+(m-1)*.5*cjCom(G.p))*(src==='set'?.5:1):1+(m-1)*cjCom(G.p)}
function cjHit(e,crit,src){if(!src||src==='set'||src==='rel'||src==='rg'||src==='uq'||src==='expl'||src==='bomba'||src==='barreira'||CASRC[src])return;const p=G.p,s=p.sp,S=cjS();
 if(s.dragao&&++S.hd>=25&&cjRdy('dragao',1.5)){S.hd=0;const l=s.dragao;cjLater(()=>{const n=l>1?3:1,t=cjGroups(n,64);for(let i=0;i<n&&t.length;i++){const q=t[i%t.length],x=q.x+rnd(-14,14),y=q.y+rnd(-14,14),T=.55+i*.12,R=AR(66);G.meteors.push({x,y,t:T,max:T,R,dmg:cjD('dragao',l>1?.85:1.5),src:'set'});if(l>1)cjLater(()=>G.zones.push({k:'fogoP',x,y,R:R*.85,life:2,max:2,tick:.4,tt:.2,dmg:cjD('dragao',.15),src:'set'}),T+.05)}})}
 if(s.cacada&&++S.hc>=12&&cjRdy('cacada',1)){S.hc=0;const l=s.cacada;cjLater(()=>{cjShots('cacada',l>1?8:4,l>1?2.6:2.2,{k:'flecha',pierce:2,col:'#c8ff6a'});sfx('leaf')})}
 if(crit){if(s.relampago&&cjRdy('relampago',.45)){const l=s.relampago,x=e.x,y=e.y-20;cjLater(()=>{chain(x,y,200,l>1?9:4,cjD('relampago',l>1?4.2:3.2),'set','#6fc8ff');if(l>1)for(const id in p.weapons)if(!SK[id].fin)p.weapons[id].cd-=.2})}
  if(s.sombras&&cjRdy('sombras',.9)){const l=s.sombras;cjLater(()=>{cjShots('sombras',l>1?5:3,l>1?3.2:2.8,{k:'sombra',r:9,pierce:3,col:'#a07aff'});sfx('dark')})}}
 if(s.sombras>1&&!e.dead&&!e.boss&&!e.elite&&!e.prop&&e.hp<e.max*.12){fx('nick',e.x,e.y-8,22,.25,'#c8a0ff',{a:Math.random()*6});hitEnemy(e,e.max*.2/p.dmgMul,0,0,0,'set')}}
function cjKill(e,src){const p=G.p,s=p.sp,S=cjS();if(s.sangue){S.fu=Math.min(s.sangue>1?45:25,S.fu+1);S.fuT=4}if(src==='set'||src==='rel'||src==='rg'||CASRC[src])return;
 if(s.juramento&&++S.ju>=(s.juramento>1?12:20)&&cjRdy('juramento',3)){S.ju=0;const l=s.juramento;giveBarrier(p.maxHp*(l>1?.14:.08),4,AR(110),cjD('juramento',1));cjLater(()=>{const R=AR(l>1?150:125);fx('ring',p.x,p.y,R,.45,'#cfe0ff');fx('boom',p.x,p.y,R*.45,.35,'#fff0b0');stars(p.x,p.y-10,'#fff3c0',5,190);hitArea(p.x,p.y,R,cjD('juramento',l>1?3.4:2.6),'set',160);sfx('holy')})}
 if(s.almas&&++S.al>=10&&cjRdy('almas',1.3)){S.al=0;const l=s.almas;cjLater(()=>{cjShots('almas',l>1?6:3,l>1?3:2.8,{k:'skull',ex:'skull',r:9,aoe:AR(38),life:3});if(l>1)summon('alma',Math.min(3,G.allies.filter(a=>a.k==='alma').length+1),16,cjD('almas',1.4)*p.petMul,'set');sfx('dark')})}}
function cjHurt(){const p=G.p,s=p.sp;if(s.muralha&&cjRdy('muralha',1.6)){const l=s.muralha,R=AR(l>1?165:135),x=p.x,y=p.y;cjLater(()=>{fx('ring',x,y,R,.45,'#9ab8ff');fx('boom',x,y,R*.4,.3,'#c8d8ff');shards(x,y,'#b8c8e8',LOW?4:9,240);shakeIt(.12);sfx('boom');hitArea(x,y,R,cjD('muralha',l>1?3.2:1.7)*Math.sqrt(clamp(p.maxHp/p.baseHp,1,6)),'set',260,0,.7)})}}
function cjCast(){const p=G.p,s=p.sp,S=cjS();
 if(s.arcano&&++S.cc>=(s.arcano>1?7:10)&&cjRdy('arcano',1)){S.cc=0;const l=s.arcano;cjLater(()=>{const R=AR(74);for(const q of cjGroups(3,74)){fx('boom',q.x,q.y,R,.4,'#c08aff');fxs('fx1',q.x,q.y,{s:R/46,life:.4,max:.4,tint:'#c08aff'});stars(q.x,q.y-6,'#e8d0ff',5,170);hitArea(q.x,q.y,R,cjD('arcano',l>1?.85:1.1),'set',90)}fx('ring',p.x,p.y,60,.4,'#c08aff');sfx('zap');if(l>1)for(const id in p.weapons)if(!SK[id].fin)p.weapons[id].cd-=1})}
 if(s.harmonia&&++S.hm>=(s.harmonia>1?4:6)&&cjRdy('harmonia',1.2)){S.hm=0;const l=s.harmonia;cjLater(()=>{const R=AR(l>1?185:160);fx('ring',p.x,p.y,R,.55,'#ff9ad0');fx('ring',p.x,p.y,R*.65,.45,'#ffe07a');glyphs(p.x,p.y-20,'nota','#ffc0e4',LOW?2:5,150);hitArea(p.x,p.y,R,cjD('harmonia',l>1?.7:.75),'set',110,0,.6);sfx('nota');if(l>1){p.songK=p.song>0?Math.max(1.2,p.songK||0):1.2;p.song=Math.max(p.song||0,4)}})}}
function cjCoin(){const S=cjS(),s=G.p.sp;if(s.fortuna){S.mo=Math.min(3,(S.mo||0)+1);S.moT=3}}
function cjTick(dt){const p=G.p,s=p.sp,S=cjS(),q=Math.sqrt(p.cdMul);
 if(s.sangue){if((S.fuT-=dt)<=0)S.fu=Math.max(0,S.fu-dt*9);if(s.sangue>1&&S.fu>=44&&cjRdy('sangue',1.5)){const R=AR(125);S.gi=(S.gi||0)+2.4;fx('slash',p.x,p.y-6,R,.28,'#ff5a4a',{a:S.gi});fx('ring',p.x,p.y,R,.3,'#ff5a4a');sfx('shield');hitArea(p.x,p.y,R,cjD('sangue',2.6),'set',150)}}
 if(s.vento&&p.moving&&(S.ve+=dt)>=3*q){S.ve=0;const l=s.vento,a0=Math.atan2(p.fy,p.fx);for(let i=0;i<(l>1?3:1);i++){const a=a0+i*TAU/3;G.zones.push({k:'tornado',x:p.x,y:p.y,vx:Math.cos(a)*150,vy:Math.sin(a)*150,R:AR(60),life:2.3,max:2.3,tick:.23,tt:0,dmg:cjD('vento',l>1?1:1.05),pull:150,src:'set',rot:0})}sfx('leaf')}
 if(s.sagrado&&(S.sg=(S.sg==null?2:S.sg)-dt)<=0){const l=s.sagrado,c=cjGroups(l>1?6:3,62),R=AR(66);S.sg=c.length?5*q:.5;for(const g of c){fx('smite',g.x,g.y,R,.55,'#ffd86a');stars(g.x,g.y-6,'#fff3b0',3,130);hitArea(g.x,g.y,R,cjD('sagrado',l>1?2:2.4),'set',60)}if(c.length){heal(p.maxHp*(l>1?.06:.03),1);sfx('holy')}}
 if(s.aurora>1){let Z=S.zs;if(!Z||!G.zones.includes(Z)){Z=S.zs={k:'sanct',follow:true,x:p.x,y:p.y,R:0,life:3,max:3.2,tick:.5,tt:.1,hacc:0,src:'set',rot:0};G.zones.push(Z)}Z.life=3;Z.R=AR(128);Z.dmg=cjD('aurora',.9);Z.heal=p.maxHp*.006}
 else if(s.aurora&&(S.au=(S.au==null?1:S.au)-dt)<=0){S.au=7*q;const R=AR(118);G.zones.push({k:'sanct',x:p.x,y:p.y,R,life:4.5,max:4.5,tick:.5,tt:.1,dmg:cjD('aurora',.6),heal:p.maxHp*.006,hacc:0,src:'set',rot:Math.random()*6});fx('ring',p.x,p.y,R,.5,'#ffe9a0');sfx('heal')}
 if(s.vazio&&(S.ab=(S.ab==null?2:S.ab)-dt)<=0){const l=s.vazio,c=cjGroups(l>1?3:1,90),R=AR(l>1?86:96);S.ab=c.length?6*q:.5;for(const g of c){fx('olho',g.x,g.y,R,1.6,'#ff2e4e');for(let i=1;i<5;i++)cjLater(()=>{near(g.x,g.y,R*1.2,e=>{if(!tgOk(e)||e.boss)return;const dx=g.x-e.x,dy=g.y-e.y,d=Math.hypot(dx,dy);if(d>16&&d<R*1.2){const m=Math.min(d-10,e.elite?9:20);e.x+=dx/d*m;e.y+=dy/d*m}});hitArea(g.x,g.y,R,cjD('vazio',l>1?.7:.85),'set')},.2+i*.24);cjLater(()=>{hitArea(g.x,g.y,R*1.1,cjD('vazio',l>1?2:2.4),'set',130);sfx('boom')},1.42)}if(c.length){heal(p.maxHp*.03,1);sfx('dark')}}
 if(s.raizes&&(S.rz+=dt*(p.moving?1:2))>=1.7*q){S.rz=0;const l=s.raizes,R=AR(l>1?135:105),L=[];near(p.x,p.y,R,e=>{if(tgOk(e)&&Math.hypot(e.x-p.x,e.y-p.y)<R+e.r)L.push(e)});if(L.length){for(let i=0;i<Math.min(L.length,LOW?4:8);i++){const e=L[Math.floor(Math.random()*L.length)];fx('espinho',e.x,e.y+4,0,.5,'#8fe07a',{s:.95})}fx('ring',p.x,p.y,R,.35,'#5fd86a');hitArea(p.x,p.y,R,cjD('raizes',l>1?2.4:2),'set',0,1,l>1?.6:0);sfx('leaf')}}
 if(s.fortuna){if(s.fortuna>1&&!S.mo&&(S.moT=(S.moT==null?3:S.moT)-dt)<=0)S.mo=1,S.moT=3;if(S.mo>0&&cjRdy('fortuna',.45)){S.mo--;const l=s.fortuna;cjShots('fortuna',l>1?4:2,3,{k:'moeda',ex:'fogo',aoe:AR(56),life:2.2,col:'#ffd24a'})}}
 if(s.fera&&(S.fe=(S.fe||0)-dt)<=0){S.fe=1;summon('fera',s.fera>1?4:2,4,cjD('fera',s.fera>1?1.5:1)*p.petMul,'set')}}
Object.assign(ALLY,{fera:{s:'lobo',c:[20,1.5,1.35],k:1,spd:250,cd:.6,reach:24,r:12,col:'#ffb07a'},alma:{s:'esqueleto',c:[270,1.6,1.1],k:1,spd:165,cd:.75,reach:24,r:12,col:'#c890ff'}});
const cjDmgName=()=>{const k=Object.keys(G&&G.p.sp||{});return k.length===1?CONJ[k[0]].pw[0]:'Poder dos conjuntos'};
// match screen: one icon per power, with its charge when it has one
function cjBuf(p){const S=G.cs||{},o=[];for(const k in p.sp)o.push(['cj:'+k,0,k==='sangue'&&S.fu>=1?'+'+Math.round(S.fu*cjCom(p))+'%':p.sp[k]>1?'6 pç':'4 pç']);return o}
function cjAura(p,fy){for(const k in p.sp)if(p.sp[k]>1){add(1);ctx.save();ctx.translate(p.x,fy);ctx.scale(1,.36);ringGlow(0,0,22+Math.sin(G.t*3)*1.5,CONJ[k].c,.55,2);ctx.restore();add(0);return}}

// ================= SCREENS =================
function cjTiers(k,n){const C=CONJ[k],P=C.pw,on=v=>n>=v?'up':'off';return`<div style="color:${C.c}">Conjunto ${C.n} (${n} equipada${n===1?'':'s'})</div><div class="${on(2)}">2 peças: ${C.b[0][0]}</div><div class="${on(4)}">4 peças: ${C.b[1][0]}<br>${P[0]}: ${P[1]}</div><div class="${on(6)}">6 peças: ${C.b[2][0]}<br>${P[0]} mais forte: ${P[2]}</div>${C.cls?`<small>Feito para ${CLASSES[C.cls].nome}: nas mãos dessa classe o poder é 25% mais forte.</small>`:''}`}
let cjSel='';
function cjTab(cls){const its=eqItems(cls),eq=eqTotals(cls).cj,ids=new Set(Object.values(its).map(i=>i.id)),own={};
 for(const it of save.inv)if(it.cj&&CONJ[it.cj]&&canEq(it,cls)){const o=own[it.cj]||(own[it.cj]={});(o[it.slot]||(o[it.slot]=[])).push(it)}
 const row={};for(const k in CONJ){const o=own[k]||{};for(const s in o)o[s].sort((a,b)=>(ids.has(b.id)?1:0)-(ids.has(a.id)?1:0)||itPow(b,cls)-itPow(a,cls));row[k]=Object.keys(SLOTS).map(s=>s==='acess1'?(o.acess||[])[0]:s==='acess2'?(o.acess||[])[1]:(o[s]||[])[0])}
 const cnt=k=>row[k].filter(Boolean).length,K=Object.keys(CONJ).sort((a,b)=>cjLv(eq[b]||0)-cjLv(eq[a]||0)||(CONJ[b].cls===cls?1:0)-(CONJ[a].cls===cls?1:0)||cnt(b)-cnt(a)),act=K.filter(k=>cjLv(eq[k]||0));
 return`<p class="sub">${act.length?'Poder ligado: '+act.map(k=>`<b style="color:${CONJ[k].c}">${CONJ[k].pw[0]}</b>`).join(' e ')+'.':'Nenhum poder ligado ainda.'} Com 4 peças iguais o poder acorda, com 6 fica no máximo. Dá para usar 6 e 2, ou 4 e 4. Com um combo de cartas ativo, o poder age com 60% da força.</p>`+K.map(k=>{const C=CONJ[k],n=eq[k]||0,c=cnt(k),op=cjSel===k,L=cjLv(n);
  return`<div class="cjc${L?' lig':''}" style="--c:${C.c}"><button class="cjh" data-cj="${k}" aria-expanded="${op}">${img('cj:'+k)}<span><b>${C.n[0].toUpperCase()+C.n.slice(1)}${C.cls?`<span class="tag">${CLASSES[C.cls].nome}</span>`:''}</b><small>${C.pw[0]}: ${C.pw[1]}</small></span><em class="${L?'ok':''}">${c}/8</em></button>`+
   (c||op?`<div class="cjp">${Object.keys(SLOTS).map((s,i)=>{const it=row[k][i];return it?`<button data-it="${it.id}" class="${ids.has(it.id)?'us':''}"><img alt="${esc(itName(it))}" src="${itemIcon(it).url}"></button>`:`<span title="${SLOTS[s]}">${({arma:'arma',escudo:'escu',elmo:'elmo',armadura:'arm.',capa:'capa',botas:'bota'})[s]||'aces'}</span>`}).join('')}</div>`:'')+
   (op?`<div class="cjd"><div class="cjs">${cjTiers(k,n)}${cjWhere(k)}</div><button class="pri" data-cjm="${k}" ${c?'':'disabled'}>${c?'Montar este conjunto':'Você ainda não tem peças'}</button>${cjTem(k)?`<button class="sm" data-cjf="${k}" style="margin-top:7px">Transformar um item na forja</button>`:'<p class="note">A forja aprende este conjunto quando você acha a primeira peça.</p>'}</div>`:'')+'</div>'}).join('')}
// ----- the bag separated by set: one section for each, the ones in use first -----
let cjBg='';const CJBMAX=24,cjNome=k=>{const n=CONJ[k].n;return n[0].toUpperCase()+n.slice(1)};
const cjBagSeg=()=>`<div class="sgm"><button data-gr="0" class="${save.bagCj?'':'on'}" aria-pressed="${!save.bagCj}">Todos juntos</button><button data-gr="1" class="${save.bagCj?'on':''}" aria-pressed="${!!save.bagCj}">Por conjunto</button></div>`;
function cjBag(cls,inv,on,eq,its){const so=Object.keys(SLOTS).map(s=>s.startsWith('acess')?'acess':s),by={},tem={},sl={};
 for(const i of save.inv){const k=CONJ[i.cj]?i.cj:'-';tem[k]=(tem[k]||0)+1;if(k!=='-'&&canEq(i,cls))((sl[k]||(sl[k]={}))[i.slot]||(sl[k][i.slot]=[])).push(i)}
 for(const i of inv)(by[CONJ[i.cj]?i.cj:'-']||(by[CONJ[i.cj]?i.cj:'-']=[])).push(i);
 const pc=k=>Object.keys(sl[k]||{}).reduce((n,s)=>n+Math.min(sl[k][s].length,s==='acess'?2:1),0),K=Object.keys(tem).filter(k=>k!=='-').sort((a,b)=>(eq[b]||0)-(eq[a]||0)||(CONJ[b].cls===cls?1:0)-(CONJ[a].cls===cls?1:0)||pc(b)-pc(a)||tem[b]-tem[a]);
 if(cjBg&&!tem[cjBg])cjBg='';if(tem['-'])K.push('-');if(!K.length)return'';
 const chip=(k,t)=>`<button data-cg="${k}" class="${cjBg===k?'on':''}">${t}</button>`,V=K.filter(k=>(!cjBg||cjBg===k)&&(by[k]||cjBg===k));
 return'<div class="chips" id="cgrp">'+chip('','Todos')+K.map(k=>chip(k,k==='-'?`Sem conjunto <small>${tem[k]}</small>`:img('cj:'+k)+cjNome(k)+` <small>${tem[k]}</small>`)).join('')+'</div>'+(V.length?V.map(k=>{const L=(by[k]||[]).sort((a,b)=>(canEq(b,cls)?1:0)-(canEq(a,cls)?1:0)||so.indexOf(a.slot)-so.indexOf(b.slot)||itPow(b,cls)-itPow(a,cls)),C=CONJ[k],n=pc(k),e=eq[k]||0,mx=cjBg?160:CJBMAX;
  return`<section class="cjb" style="--c:${C?C.c:'#6a78b8'}"><div class="cjbh">${C?img('cj:'+k):''}<span><b>${C?cjNome(k):'Sem conjunto'}</b><small>${C?`${n} de 8 partes${e?` · <i>${e}&nbsp;em&nbsp;uso</i>`:''}${cjLv(e)?' · <i>poder&nbsp;ligado</i>':''}`:'não ativam bônus de conjunto'}</small></span>${C&&n?`<button class="sm pri" data-cjm="${k}" aria-label="Equipar conjunto ${C.n}">Equipar</button>`:''}</div>`+
   (L.length?'<div class="inv">'+L.slice(0,mx).map(i=>cell(i,{at:'data-it="'+i.id+'"',eq:on.has(i.id),no:!canEq(i,cls),s:bolSeta(i,cls,its),mk:bolM&&bolM.has(i.id)})).join('')+'</div>'+(L.length>mx&&!cjBg?`<button class="sm" data-cg="${k}" style="margin-top:7px">Ver os ${L.length}</button>`:''):'<p class="note">Nenhuma peça deste tipo.</p>')+'</section>'}).join(''):'<p class="note">Sem itens aqui.</p>')+'<p class="note">Equipar veste até 6 peças do conjunto e completa com os seus melhores itens. Seta verde: melhor que o item em uso. Vermelha: pior.</p>'}
function cjClick(D,cls){
 if(D.gr!=null){save.bagCj=+D.gr;cjBg='';sfx('coin');persist();showChar();return true}
 if(D.cg!=null){cjBg=D.cg;sfx('coin');showChar();return true}
 if(D.cj){cjSel=cjSel===D.cj?'':D.cj;sfx('coin');showChar();return true}
 if(D.cjm){const a=heroPow(cls),n=cjBuild(cls,D.cjm),d=heroPow(cls)-a;sfx('evo');cmsg=`Conjunto ${CONJ[D.cjm].n}: ${n} peça${n===1?'':'s'}`+(d?` (${d>0?'+':'-'}${fmtN(Math.abs(d))} de poder)`:'')+(n>=6?'. Poder no máximo!':n>=4?'. Poder ligado!':`. ${n===3?'Falta 1':'Faltam '+(4-n)} para ligar o poder.`);showChar();$('char').scrollTop=0;return true}
 if(D.cjf){cjTo=D.cjf;ftab='cj';fsel=[];showForge();return true}
 return false}
// ----- forge -----
let cjTo='?';
const cjCost=(it,k)=>{const t=it.tier||0,r=it.rar;return k==='?'?{po:Math.round((3+r*5)*(1+t*.15)),ouro:Math.round(40*(r+1)*(r+1)*(1+t*.4)/5)*5}:{po:Math.round([0,8,25,60,150][r]*(1+t*.2)),ouro:Math.round([0,150,600,2000,6000][r]*(1+t*.4)/5)*5}};
const cjBtn=it=>it.rar&&!it.rl?`<button class="sm" data-x="cj">${it.cj?'Trocar conjunto':'Dar um conjunto'}</button>`:'';
function cjForge(it){const F={help:'Escolha um item e o conjunto que ele vai ganhar. Os bônus, o refino e a raridade continuam iguais. Comuns não aceitam conjunto.',items:save.inv.filter(i=>i.rar>0&&!i.rl).sort(invSort),go:'Selecione',ok:false,s2:''};
 if(!cjTem(cjTo))cjTo='?';F.q='<div class="cjq">'+['?'].concat(Object.keys(CONJ).filter(cjTem)).map(k=>`<button data-cj="${k}" class="${cjTo===k?'on':''}">${k==='?'?img('ps:sorte')+'Sortear (barato)':img('cj:'+k)+CONJ[k].n}</button>`).join('')+'</div>';
 if(it&&it.rar){const c=cjCost(it,cjTo),same=it.cj===cjTo;F.go=same?'Já é deste conjunto':(cjTo==='?'?'Sortear outro':'Virar peça '+CONJ[cjTo].n)+` · ${fmtN(c.ouro)} ouro e ${c.po} pó`;F.ok=!same&&save.gold>=c.ouro&&save.po>=c.po;F.s2=itName(it)+' · '+(it.cj?CONJ[it.cj].pw[0]:'sem conjunto')+(same||F.ok?'':' · falta '+(save.gold<c.ouro?'ouro':'pó'))}
 if(it)F.items=[it].concat(F.items.filter(i=>i!==it));return F}
function cjPick(D){if(!D.cj)return false;cjTo=D.cj;const y=document.querySelector('.cjq').scrollTop;showForge();document.querySelector('.cjq').scrollTop=y;return true}
function cjGo(it){const c=cjCost(it,cjTo);if(!it.rar||it.rl||it.cj===cjTo||!cjTem(cjTo)||save.gold<c.ouro||save.po<c.po)return;save.gold-=c.ouro;save.po-=c.po;let k=cjTo;if(k==='?'){const old=it.cj;for(let i=0;i<20&&(k==='?'||k===old);i++)k=cjRoll({cls:save.sel})}it.cj=k;stMax('conj6',Object.values(eqTotals(save.sel).cj).some(n=>n>=6)?1:0);persist();sfx('evo');showForge('Pronto: '+itName(it)+'!')}
