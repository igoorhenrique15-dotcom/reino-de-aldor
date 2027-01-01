// ================= ENGINE: helpers =================
const pick=a=>a[Math.floor(Math.random()*a.length)],rnd=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const angd=(a,b)=>{const d=(a-b)%TAU;return d>Math.PI?d-TAU:d<-Math.PI?d+TAU:d};
function hsh(x,y){let h=(x*73856093)^(y*19349663);h=Math.imul(h^(h>>>13),1274126177);return(h^(h>>>16))>>>0}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function stAdd(k,n){save.st[k]=(save.st[k]||0)+(n==null?1:n)}
function stMax(k,v){if(v>(save.st[k]||0))save.st[k]=v}
function stIn(g,k,n){const o=save.st[g]||(save.st[g]={});o[k]=(o[k]||0)+(n==null?1:n)}

// ================= WORLD: terrain (pure math, shared by drawing and rules) =================
const TILE=48;// one 32px tile in world units
function vnoise(x,y,s){const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=hsh(x0+s*131,y0-s*57),b=hsh(x0+1+s*131,y0-s*57),c=hsh(x0+s*131,y0+1-s*57),d=hsh(x0+1+s*131,y0+1-s*57);
 return((a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v)/2147483648-1}
// l1/l2: overlay terrains · t1/t2: noise thresholds · liq: what the second layer does when stepped on
const TER=[
 {base:'terra',l1:'grama',l2:'agua_grama',t1:-.42,t2:.5,liq:'agua'},
 {base:'areia',l1:'duna',l2:'oasis',t1:.12,t2:.62,liq:'agua'},
 {base:'laje',l1:null,l2:'tapete',t1:9,t2:9,liq:null},
 {base:'pedragelo',l1:'neve',l2:'gelo',t1:-.38,t2:.3,liq:'gelo'},
 {base:'terra',l1:'gramao',l2:'agua_gramao',t1:-.3,t2:.56,liq:'agua'},
 {base:'rocha',l1:null,l2:'lava',t1:9,t2:.36,liq:'lava'},
 // coast: sand, turquoise shallows and (l3) deep blue further in
 {base:'praia',l1:'dunap',l2:'mar',l3:'fundo',t1:-.1,t2:.3,t3:.66,liq:'agua'},
 {base:'terra',l1:'gramap',l2:'agua_gramap',t1:-.5,t2:.56,liq:'agua'},
 {base:'lama',l1:'gramab',l2:'agua_b',t1:-.12,t2:.34,liq:'lodo'},
 // castle gardens: cobbled avenues crossing the grass
 {base:'calc',l1:'gramac',l2:'agua_c',t1:-.72,t2:.66,liq:'agua',pg:(i,j)=>av(i,26)<4||av(j,24)<4?-1:0},
 // fortress: metal floor, walkways with warning stripes, acid pits
 {base:'metal',l1:'grade',l2:'acido',t1:9,t2:.5,liq:'acido',pg:(i,j)=>av(i,24)<4||av(j,20)<3?1:0},
 // temple: open sky, clouds, and marble squares joined by bridges
 {base:'ceu',l1:'nuvem',l2:'marmore',t1:-.42,t2:9,liq:null,flo:1,pf:(i,j)=>{const a=av(i+9,30),b=av(j+8,26);return(a<19&&b<16&&!((a<3||a>15)&&(b<3||b>12)))||(a>=19&&b>5&&b<10)||(b>=16&&a>7&&a<11)}},
 // beach at sunset
 {base:'praia',l1:'dunap',l2:'mar',l3:'fundo',t1:-.1,t2:.2,t3:.56,liq:'agua'},
 // locked flat: only floor (src/apto.js lays out the rooms)
 {base:'apma',l1:null,l2:null,t1:9,t2:9,liq:null,pf:()=>false}];
function av(v,n){return((v%n)+n)%n}
const HOT={lava:1,acido:1},SLOWL={agua:.86,lodo:.76},SLOWE={};// SLOWE: how much a liquid holds a monster, when it is not the usual
let MODREF;const APTO=13,MENTE=14,HOSP=15,MALL=16,TRONO=17,MILHO=18,MATA=19,COLMEIA=20,FARAO=21,MAR=22,CASTELO=23,METRO=24,NEON=25,NINHO=26,ABISMO=27,TMAP=28,SALAS=new Set([APTO,HOSP,MALL]);// TMAP: index of the village in the terrain tables · SALAS: places made of rooms
let WSEED=0;
// landmarks: houses, towers, ruins and camps, always the same place for the same world
const lmOf=(mi,cx,cy)=>{if(SALAS.has(mi)||mi>=TMAP||Math.abs(cx)+Math.abs(cy)<2)return -1;const h=hsh(cx*53+mi*977+WSEED*3,cy*71+11);return h%13===0?(h>>>8)%LMK[mi].length:-1};
const lmDist=(mi,i,j)=>{const cx=Math.floor(i/8),cy=Math.floor(j/8);return lmOf(mi,cx,cy)<0?99:Math.hypot(i-cx*8-4,(j-cy*8-4.6)*1.1)};
function terLiq(mi,i,j){if(mi===TMAP)return townLiq(i,j);const T=TER[mi];if(T.pf)return T.pf(i,j)||lmDist(mi,i,j)<4.6;if(mi===2){const a=((i%22)+22)%22,b=((j%30)+30)%30;return(a>8&&a<13)||(b>13&&b<17)}
 const r=Math.hypot(i,j);if(r<7||lmDist(mi,i,j)<4.7)return false;if(T.pg&&T.pg(i,j)<0||T.sec&&T.sec(i,j))return false;return liqN(mi,i,j)>T.t2+(r<11?.35:0)}
const liqN=(mi,i,j)=>vnoise((i+WSEED)*.1,j*.1,mi*3+7)+.4*vnoise((i+WSEED)*.23,j*.23,mi*3+8);
// deep water: only where everything around is water already
function terDeep(mi,i,j){const T=TER[mi];if(!T.l3||liqN(mi,i,j)<=T.t3)return false;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(!terLiq(mi,i+a,j+b))return false;return true}
function terTop(mi,i,j){if(mi===TMAP)return townTop(i,j);const T=TER[mi];if(!T.l1)return false;const g=T.pg?T.pg(i,j):0;if(g<0)return false;if(g>0)return true;if(T.nb===1)return false;if(lmDist(mi,i,j)<2.7)return !!T.flo;if(!T.nb)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(terLiq(mi,i+a,j+b))return true;
 return vnoise((i+WSEED)*.12,j*.12,mi*3+1)+.45*vnoise((i+WSEED)*.31,j*.31,mi*3+2)>T.t1}
const curMap=()=>G?G.map:TOWN?TMAP:save.map||0;
function liqAt(x,y){const mi=curMap(),T=TER[mi];if(!T.liq)return null;return terLiq(mi,Math.round(x/TILE),Math.round(y/TILE))?T.liq:null}

// ================= HEROES: attributes, level, loadout =================
const ATTR={for:['FOR','Força','+2% de dano'],agi:['AGI','Agilidade','+0,4% velocidade, +0,3% recarga e +0,2% esquiva'],vit:['VIT','Vitalidade','+2% de vida e +0,06 de vida por segundo'],int:['INT','Inteligência','+0,8% de área e +0,5% de recarga'],des:['DES','Destreza','+0,5% de crítico e +1% de dano em chefes'],sor:['SOR','Sorte','+3% de dano crítico, +1% de sorte e de ouro']};
const FAT={dano:{for:4,des:1,vit:1},critico:{des:3,sor:2,for:2},magia:{int:3,for:3,vit:1},tanque:{vit:4,for:1,agi:1},feras:{for:3,int:2,vit:1},fortuna:{sor:3,for:2,agi:1}};
function hOf(cls){return save.hero[cls]||(save.hero[cls]={lv:1,xp:0,pt:0,at:{for:0,agi:0,vit:0,int:0,des:0,sor:0}})}
const hNeed=l=>Math.round(90+l*70+l*l*7);
function heroXp(cls,v){const H=hOf(cls);let up=0;H.xp+=renXp(cls,v);while(H.xp>=hNeed(H.lv)){H.xp-=hNeed(H.lv);H.lv++;H.pt+=3;up++}return up}
function autoAttr(cls){const H=hOf(cls),W=FAT[hLd(cls).foco]||FAT.dano,k=Object.keys(W),tot=k.reduce((a,b)=>a+W[b],0);let n=0;while(H.pt>0){let b=k[0],bs=-1e9;const sum=k.reduce((a,x)=>a+H.at[x],0)+1;for(const x of k){const s=W[x]/tot*sum-H.at[x];if(s>bs){bs=s;b=x}}H.at[b]++;H.pt--;n++}return n}
function hLd(cls){let L=save.ld[cls];if(!L)L=save.ld[cls]={eq:{},sk:null,foco:'dano',b:[null,null,null]};if(!L.b)L.b=[null,null,null];if(!FOCO[L.foco])L.foco='dano';if(!L.sk||!L.sk.length)L.sk=bestSpells(cls,L.foco);return L}
function msDmg(id){return 1+(save.ms[id]||0)*.06}
const msCost=l=>({po:2+l*2,ouro:Math.round(40*Math.pow(1.16,l)/5)*5});
function spellScore(cls,id,foco){const F=FOCO[foco],S=SK[id];let k=0;for(const t of S.tg)k=Math.max(k,F.tg[t]||.85);return S.pw*k*(1+(save.ms[id]||0)*.05)+(id===CLASSES[cls].arma?99:0)}
function bestSpells(cls,foco){const all=CLASS_SK[cls].slice().sort((a,b)=>spellScore(cls,b,foco)-spellScore(cls,a,foco)),out=all.slice(0,WCAP);
 if(foco!=='critico'&&!out.some(id=>SK[id].tg.includes('d'))){const d=all.slice(WCAP).find(id=>SK[id].tg.includes('d'));if(d)out[WCAP-1]=d}return out}

// ================= ITEMS =================
const SLOWST={cd:1,crit:1,esq:1,def:1,roubo:1,spd:1,area:1};
const rdec=(v,k)=>{const d=DEC1[k];return d?Math.round(v*10**d)/10**d:Math.max(1,Math.round(v))};
function rollStat(k,rar,tier,main){return rdec(STATS[k].b*RARS[rar].k*(1+tier*(SLOWST[k]?.1:.35))*rnd(.8,1.2)*(main?1.6:1),k)}
// each class only carries its own kinds of weapon
const canEq=(it,cls)=>it.slot!=='arma'||CLASSES[cls].af.includes(it.base);
const topLv=()=>Math.max(...MAPS.map(m=>save.mapU[m.id]?m.lv+difOf(Math.max(0,(save.dw[m.id]||0)-1)).lv*.8:0));
const itFrom=it=>MAPS[it.mp!=null?it.mp:Math.min(5,Math.round(it.tier||0))].nome+(it.df?' · '+difOf(it.df).n:'');
function genItem(rar,o){o=o||{};const tier=o.tier!=null?o.tier:G?G.lv:topLv();let base=o.base;
 if(!base){const slot=o.slot||pick(ISLOTS),c=Object.keys(BASES).filter(k=>BASES[k].s===slot),af=o.cls?c.filter(k=>CLASSES[o.cls].af.includes(k)):[];base=af.length&&Math.random()<(slot==='arma'?.85:.65)?pick(af):pick(c)}
 const B=BASES[base],R=RARS[rar],st={},main=B.m||pick(B.x),lines=[main],pool=B.x.concat(B.x,Object.keys(STATS));
 while(lines.length<R.l){const k=pick(pool);if(!lines.includes(k))lines.push(k)}
 for(const k of lines)st[k]=rollStat(k,rar,tier,k===main);
 const it={id:save.nid++,base,slot:B.s,rar,tier,nome:B.n[rar],st,mn:main,ref:0};
 if(Math.random()<[0,.35,.65,1,1][rar])it.cj=o.cj||cjRoll(o);
 if(rar===4)it.uq=pick(UQK);it.mp=G?G.map:save.map||0;if(G&&G.dif)it.df=G.dif;
 return it}
function rollRar(w){let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){if((r-=w[i])<0)return i}return 0}
function lootW(b){const L=MAPS[G.map].loot*G.D.loot*(G.endless?1.5:1)*G.p.luck;return[b[0]/L,b[1],b[2]*L,b[3]*L*Math.sqrt(L),(b[4]||0)*L*L]}
function itVal(it,k){return rdec(it.st[k]*(1+it.ref*.1),k)}
const fmtSt=(k,v)=>STATS[k].n+(STATS[k].neg?' -':' +')+(DEC1[k]?(+v).toLocaleString('pt-BR',{maximumFractionDigits:DEC1[k]}):Math.round(v))+STATS[k].u;
function itLine(it){return Object.keys(it.st).map(k=>fmtSt(k,itVal(it,k))).join(' · ')}
function itName(it){return it.nome+(it.cj?' '+CONJ[it.cj].n:'')+(it.ref?' +'+it.ref:'')}
function itPow(it,cls){let s=0;for(const k in it.st)s+=itVal(it,k)/STATS[k].b;return Math.round(s*10*(cls&&CLASSES[cls].af.includes(it.base)?1.3:1)+(it.uq?30:0)+(it.cj?6:0))}
function findIt(id){return save.inv.find(i=>i.id===id)}
// in a saved loadout of any class: never offered to be destroyed, melted or sold
function isBd(id){for(const c in save.ld)for(const b of save.ld[c].b||[])if(b&&b.eq)for(const s in b.eq)if(b.eq[s]===id)return true;return false}
function isEq(id){for(const c in save.ld)for(const s in save.ld[c].eq)if(save.ld[c].eq[s]===id)return true;return false}
function eqItems(cls,eq){const o={};eq=eq||hLd(cls).eq;for(const sl in SLOTS){const it=eq[sl]&&findIt(eq[sl]);if(it)o[sl]=it}return o}
function sumItems(cls,its){const T={},uq={},cj={};
 for(const sl in its){const it=its[sl],k=CLASSES[cls].af.includes(it.base)?1.3:1;for(const s in it.st)T[s]=(T[s]||0)+itVal(it,s)*k;if(it.uq)uq[it.uq]=1;if(it.cj)cj[it.cj]=(cj[it.cj]||0)+1}
 for(const c in cj)CONJ[c].b.forEach((b,i)=>{if(cj[c]>=(i+1)*2)for(const s in b[1])if(s==='uq')uq[b[1].uq]=1;else T[s]=(T[s]||0)+b[1][s]});return{T,uq,cj}}
function eqTotals(cls){const S=sumItems(cls,eqItems(cls)),h=HATS[hatOf(cls)];if(h)S.T[h.st[0]]=(S.T[h.st[0]]||0)+h.st[1];return S}
// hats: 1 = just unlocked, 2 = already seen
const hatOf=cls=>{const h=save.hat[cls];return h&&HATS[h]&&save.hats[h]?h:null};
function hatTick(){const l=[];for(const k in HATS)if(!save.hats[k]&&HATS[k].val()>=HATS[k].need){save.hats[k]=1;l.push(k)}return l}
const STCAP={cd:60,esq:50,def:65,roubo:6};
function eqScore(cls,its,foco){const S=sumItems(cls,its),W=FOCO[foco].w;let s=0;for(const k in S.T)s+=Math.min(S.T[k],STCAP[k]||1e9)/STATS[k].b*(W[k]||.06);let rl=0;for(const u in S.uq){s+=7;if(u[1]==='_')rl++}return s*(1+cjWorth(cls,S.cj,foco)+rl*.11)}
// best set of items for a class: best piece per slot, then every set as a starting point, then hill climbing
function bestEquip(cls,foco,must){const by={};for(const it of save.inv)if(canEq(it,cls))(by[it.slot]=by[it.slot]||[]).push(it);const one=it=>eqScore(cls,{arma:it},foco);for(const s in by)by[s]=by[s].map(it=>[it,one(it)+(it.cj?.8:0)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
 const slotOf=sl=>sl.startsWith('acess')?'acess':sl;let best={},bs=-1;
 for(const c of cjStarts(cls,foco,by,must)){const its={},used=new Set();for(const sl in SLOTS){const l=(by[slotOf(sl)]||[]).filter(i=>!used.has(i.id));const it=(c&&cjFind(c,l,its))||l[0];if(it){its[sl]=it;used.add(it.id)}}
  let sc=eqScore(cls,its,foco);for(let r=0;r<3;r++){let ch=false;for(const sl in its){const l=(by[slotOf(sl)]||[]).slice(0,26);for(const it of l){if(it===its[sl]||Object.values(its).includes(it))continue;const o=its[sl];its[sl]=it;const n=must&&cjLess(its,must)?-1:eqScore(cls,its,foco);if(n>sc+1e-6){sc=n;ch=true}else its[sl]=o}}if(!ch)break}
  if(sc>bs){bs=sc;best=its}}
 const eq={};for(const sl in best)eq[sl]=best[sl].id;return eq}
function equipBest(cls,what){const L=hLd(cls);if(what!=='sk')L.eq=bestEquip(cls,L.foco);if(what!=='it')L.sk=bestSpells(cls,L.foco);if(!what){autoAttr(cls);renAuto(cls);bestPets();caMontar(cls)}stMax('conj6',Object.values(eqTotals(cls).cj).some(n=>n>=6)?1:0);persist()}
function bestPets(){const o=Object.keys(save.pt).sort((a,b)=>petRate(b)-petRate(a));save.pet=o[0]||null;save.pet2=petSlots()>1?o[1]||null:null}
function petRate(id){const P=PETS[id];return(save.pt[id].lv||1)*3+(P.sec?16:P.ovo?8:0)+(P.ab==='coleta'?4:0)}
function petSlots(){return Object.keys(save.pt).length>=4?2:1}
function petXp(id,v){const P=save.pt[id];if(!P)return 0;let up=0;P.xp=(P.xp||0)+v;while(P.xp>=petXpNeed(P.lv)){P.xp-=petXpNeed(P.lv);P.lv++;up++}return up}
function gainPet(id){if(save.pt[id]){petXp(id,petXpNeed(save.pt[id].lv)*.6);save.po+=10;return false}save.pt[id]={lv:1,xp:0};if(!save.pet)save.pet=id;else if(!save.pet2&&petSlots()>1)save.pet2=id;return true}

// ================= SAVE MIGRATION (old 6-class version) =================
if(OLDSAVE){const o=OLDSAVE,mb=it=>it.slot==='arma'?({'Lâmina':'espada',Cajado:'cajado',Arco:'arco'}[(it.nome||'').split(' ')[0]]||'maca'):it.slot==='armadura'?(/Manto/.test(it.nome)?'manto':'cota'):it.slot==='elmo'?(/Elmo/.test(it.nome)?'elmo':'chapeu'):/Amuleto/.test(it.nome)?'amuleto':/Broche/.test(it.nome)?'broche':'anel';
 save.inv=(o.inv||[]).map(it=>{const b=it.base||mb(it),st={};for(const k in it.st||{})if(STATS[k])st[k]=it.st[k];return{id:it.id,base:b,slot:BASES[b].s,rar:it.rar||0,tier:it.tier||0,nome:BASES[b].n[it.rar||0],st,mn:Object.keys(st)[0],ref:it.ref||0}});
 const cd={};for(const k in o.cards||{}){const n=CARDOLD[k]||(CARDS[k]?k:null);if(n)cd[n]=Math.max(cd[n]||0,o.cards[k])}save.cards=cd;
 for(const k in o.pets||{})if(PETOLD[k])save.pt[PETOLD[k]]={lv:3,xp:0};save.pet=PETOLD[o.pet]||null;save.v=2;try{localStorage.removeItem('aldor_run_v1')}catch(e){}save.st.kills=save.st.kills||0;
 if(save.inv.length)for(const c in CLASSES)hLd(c).eq=bestEquip(c,'dano');persist()}
for(const c in save.hero){const h=save.hero[c];if(!CLASSES[c]||!h){delete save.hero[c];continue}h.lv=Math.max(1,h.lv|0);h.xp=+h.xp||0;h.pt=Math.max(0,h.pt|0);h.at=h.at||{};for(const k in ATTR)h.at[k]=Math.max(0,h.at[k]|0)}
for(const k of['pet','pet2'])if(save[k]&&!save.pt[save[k]])save[k]=null;
if(!CLASSES[save.sel])save.sel='guerreiro';
// maps open one by one along MORD; saves from the 6-map version keep what they had, plus the new maps in between
if(!save.mapU[0]){const mx=clamp(save.maxMap|0,0,5);for(const id of MORD)if(MAPS[id].pos<=MAPS[mx].pos)save.mapU[id]=1;for(const id in save.st.vm||{})if(save.st.vm[id]>0)save.dw[id]=Math.max(1,save.dw[id]||0)}
if(!(save.map>=0&&save.map<TMAP)||!save.mapU[save.map])save.map=0;
let difMax=id=>save.dw[id]||0;// hardest difficulty open in a map: winning one opens the next
function fixDif(){save.dif=clamp(save.dif|0,0,difMax(save.map))}// first called by boot: what is open also depends on the power of the hero
for(const c in save.ld){if(!CLASSES[c])continue;const L=save.ld[c];for(const b of[L].concat(L.b||[])){const it=b&&b.eq&&save.inv.find(i=>i.id===b.eq.arma);if(it&&!canEq(it,c)){delete b.eq.arma;let w=null,bp=-1;for(const i of save.inv)if(i.slot==='arma'&&canEq(i,c)){const v=itPow(i,c);if(v>bp){bp=v;w=i}}if(w)b.eq.arma=w.id}}}

// ================= CARDS =================
function cardLv(k){const n=save.cards[k]||0;return n>=6?3:n>=3?2:n>=1?1:0}
function cardTotals(){const t={};for(const k in CARDS){const l=cardLv(k);if(l){const[,st,v]=CARDS[k];t[st]=(t[st]||0)+v*l}}return t}

// ================= ACHIEVEMENTS =================
function achDone(a){return a.val()>=a.need}
function achOpen(){return ACH.filter(a=>!save.ach[a.id]&&achDone(a))}
function achClaim(a){if(save.ach[a.id]||!achDone(a))return null;save.ach[a.id]=1;save.gold+=a.rw.ouro||0;save.po+=a.rw.po||0;let it=null;if(a.rw.item!=null){it=genItem(a.rw.item,{cls:save.sel});save.inv.push(it)}return it}
function achTick(){if(!G)return;for(const a of ACH){if(save.ach[a.id]||G.ach[a.id])continue;if(achDone(a)){G.ach[a.id]=1;G.toasts.push({t:a.nome,ic:a.ic,life:4,max:4});sfx('ach')}}for(const k of hatTick()){G.toasts.push({h:'Chapéu novo!',t:HATS[k].n,ic:'hat:'+k,life:4,max:4});sfx('ach')}}

// ================= RUN =================
let G=null;
// all permanent bonuses of a class turned into run stats (also used by the character screen)
function mkPlayer(cls){
 const c=CLASSES[cls],H=hOf(cls),A=H.at,E=eqTotals(cls),T=E.T,CT=cardTotals();for(const k in CT)T[k]=(T[k]||0)+CT[k];const g=k=>T[k]||0;
 const p={x:0,y:0,r:13,cls,job:null,baseHp:c.hp*(1+upv('hp')),maxHpMul:1+g('hp')/100+A.vit*.02+(H.lv-1)*.01,maxHp:0,hp:0,
  spd:c.spd,spdMul:1+upv('spd')+Math.min(60,g('spd'))/100+A.agi*.004,dmgMul:1+upv('dmg')+g('dmg')/100+A.for*.02+(H.lv-1)*.01,
  cdMul:(1-upv('cd'))*(1-Math.min(60,g('cd'))/100)*(1-soft(A.agi*.3+A.int*.5,35,60)/100),magMul:1+upv('ima')+g('ima')/100,xpMul:1+upv('xp')+g('xp')/100,
  regen:(c.regen||0)+upv('reg')+g('reg')+A.vit*.06,armor:c.armor+g('arm'),crit:.08+upv('crit')+g('crit')/100+A.des*.005,critD:2+upv('critd')+g('critd')/100+A.sor*.03,
  dr:1-(1-upv('def'))*(1-Math.min(65,g('def'))/100),bossMul:1+upv('chefe')+g('chefe')/100+A.des*.01,goldMul:g('ouro')/100+A.sor*.01,luck:1+upv('sorte')+g('sorte')/100+A.sor*.01,
  area:1+upv('area')+Math.min(120,g('area'))/100+soft(A.int*.8,60,60)/100,petMul:1+upv('pet')+g('petd')/100,esq:Math.min(.5,(c.esq||0)+(g('esq')+A.agi*.2)/100),roubo:Math.min(6,g('roubo')),uq:E.uq,
  inv:0,disc:2,ban:{},fx:0,fy:1,face:1,dir:0,lv:1,xp:0,next:5,weapons:{},passives:{},revives:save.up.rev||0,fenix:E.uq.fenix?1:0,reroll:3,moving:false,anim:0,cast:0,castA:Math.PI/2,ut:0,slowT:0,buff:{}};
 p.sp=cjPow(E.cj);oathFx(p);p.xpj=E.uq.projetil?1:0;p.petCd=E.uq.matilha?1/1.4:1;p.maxHp=Math.round(p.baseHp*p.maxHpMul);p.hp=p.maxHp;
 return renHeroi(caHeroi(p,cls),cls)}
let RESU=0;
function newRun(cls){hash.clear();save.sel=cls;const c=CLASSES[cls],p=mkPlayer(cls);
 const duo=NET&&NET.run&&NET.cfg;WSEED=duo?duo.seed:Math.floor(Math.random()*4000)*9;
 praForca(typeof NET!=='undefined'&&NET&&NET.run&&NET.cfg?NET.cfg.rf:MODREF);MODREF=undefined;fixDif();const gm=duo?duo.map:save.map,gd=duo?duo.dif:save.dif;G={map:gm,dif:gd,D:difOf(gd),lv:MAPS[gm].lv+difOf(gd).lv,co:duo?1:0,seed:WSEED,p,t:0,fn:0,enemies:[],proj:[],eproj:[],gems:[],items:[],fx:[],nums:[],lm:{},emo:[],sayT:0,emoH:0,emoP:9,idT:0,parts:[],zones:[],ez:[],hz:[],traps:[],meteors:[],shields:[],smites:[],rings:[],allies:[],cursed:[],corpses:[],shrines:[],later:[],angel:null,falcon:null,orbA:{},ms:{},fin:[],evB:null,
  kills:0,gold:0,spawnAcc:0,bossIdx:0,boss:null,bossK:0,over:false,paused:false,modal:null,queue:[],eliteT:45,pets:[],cards:[],eggs:[],evo:0,ls:0,cmb:[0],cmbT:0,cmbS:0,propT:3,shT:3,shN:0,duT:110,mimT:25,achT:1,toasts:[],ach:{},
  hint:save.runs<3?8:0,modo:MODP,magT:0,hurt:0,shake:0,flash:0,banner:null,swarm:60,dmgBy:{},loot:[],showDmg:false,endless:false,won:false,nextBoss:0,cycle:0,portal:null,petK:0};
 for(const id in SK)G.ms[id]=msDmg(id);for(const a of ACH)if(!save.ach[a.id]&&achDone(a))G.ach[a.id]=1;
 for(const id of[save.pet,save.pet2])if(id&&save.pt[id]&&G.pets.length<petSlots())G.pets.push(mkPet(id,G.pets.length));
 {const a=Math.random()*TAU,d=rnd(1250,1800);G.portal={x:Math.cos(a)*d,y:Math.sin(a)*d,on:false,used:false,k:0}}
 addWeapon(c.arma);save.runs=(save.runs||0)+1;stIn('pc',cls);persist();if(!duo)clearRun();
 hideAll();showHud(true);AIP=[0,0];$('db').classList.remove('on');banner(MAPS[G.map].nome+(G.dif?' · '+G.D.n:''));
 misIni();caAviso();if(G.modo&&!RESU)modoH('ini');if(!RESU)renInicio();
}
function mkPet(id,i){const P=PETS[id],S=save.pt[id];return{id,i,lv:S.lv,evo:S.lv>=PETEVO,ab:P.ab,x:G.p.x-30-i*26,y:G.p.y+10,ph:Math.random()*6,cd:1,face:1,at:0,k:0,kt:0}}
function recalcHp(){const p=G.p,o=p.maxHp;p.maxHp=Math.round(p.baseHp*p.maxHpMul);p.hp=Math.min(p.maxHp,p.hp+Math.max(0,p.maxHp-o))}
function addWeapon(id){const p=G.p;if(p.weapons[id])p.weapons[id].lv=Math.min(WMAX,p.weapons[id].lv+1);else p.weapons[id]={lv:1,cd:.3,cdMax:1,evo:false}}
function banner(t){if(COS)return;if(NET&&NET.nw)NET.ev.push(['bn',t]);G.banner={t,life:2.6,max:2.6}}
function wName(id){if(id==='uniao')return'Ataque em dupla';if(id==='pet')return G&&G.pets.length?G.pets.map(P=>PETS[P.id].nome).join(' e '):'Pet';if(id==='uq')return'Efeito de item';if(id==='expl')return'Detonação';if(id==='bomba')return'Bomba sagrada';if(id==='set')return cjDmgName();if(id==='rel')return'Relíquias';if(id==='rg')return'Coisas do lugar';if(id==='og')return'Origens';if(CASRC[id])return id==='carta'?'Cartas':'Aliados das cartas';const w=G&&G.p.weapons[id];return w&&w.evo&&EVO[id]?EVO[id].nome:SK[id]?SK[id].nome:id}
function wCol(id){return SK[id]?SK[id].cor:id==='uq'||id==='expl'||id==='bomba'?'#ffa21a':'#d0a070'}
function heal(v,show){if(COS)return nShareHeal(v);const p=G.p;if(v<=0||p.hp>=p.maxHp||p.down)return;p.hp=Math.min(p.maxHp,p.hp+v);if(show)addNum(p.x,p.y-62,'+'+Math.round(v),false,'heal')}

// ================= PERFORMANCE =================
let PQM=1;// the most effects the player wants
let PQ=1;// adaptive effects quality 0.3..1 (lowered automatically when frames drop)
function cDead(a){let j=0;for(let i=0;i<a.length;i++){const x=a[i];if(!x.dead)a[j++]=x}a.length=j}
function cLife(a){let j=0;for(let i=0;i<a.length;i++){const x=a[i];if(x.life>0)a[j++]=x}a.length=j}
function cGot(a){let j=0;for(let i=0;i<a.length;i++){const x=a[i];if(!x.got)a[j++]=x}a.length=j}
// ================= SPATIAL HASH =================
const CELL=64,hash=new Map(),HUSO=[];
function buildHash(){for(const a of HUSO)a.length=0;HUSO.length=0;if(hash.size>3000)hash.clear();for(const e of G.enemies){if(e.dead)continue;const k=Math.floor(e.x/CELL)*100003+Math.floor(e.y/CELL);let a=hash.get(k);if(!a){a=[];hash.set(k,a)}if(!a.length)HUSO.push(a);a.push(e)}}
function near(x,y,r,cb){const m=r+52,x0=Math.floor((x-m)/CELL),x1=Math.floor((x+m)/CELL),y0=Math.floor((y-m)/CELL),y1=Math.floor((y+m)/CELL);
 for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++){const a=hash.get(cx*100003+cy);if(a)for(let i=0;i<a.length;i++){const e=a[i];if(!e.dead)cb(e)}}}
function inView(e){const p=G.p;return Math.abs(e.x-p.x)<VW+20&&Math.abs(e.y-p.y)<VH+20}
const tgOk=e=>!e.dead&&!e.prop&&!e.zz&&!(e.imm>0);
let STC=null,STT=-1;
function sortedTargets(){if(STT===G.t&&STC)return STC.filter(e=>!e.dead);const p=G.p,o=[];for(const e of G.enemies)if(tgOk(e)&&inView(e)){e.dq=(e.x-p.x)**2+(e.y-p.y)**2;o.push(e)}o.sort((a,b)=>a.dq-b.dq);STT=G.t;STC=o;return o.slice()}
function nearest(x,y,R,hit){let b=null,bd=R*R;near(x,y,R,e=>{if(!tgOk(e)||(hit&&hit.has(e)))return;const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;b=e}});return b}
function aimAngle(R,arc){const p=G.p;R=R||400;arc=arc||.6;const c=[];let pu=FRQ&&G.enemies.length>140?4:1,pn=0;near(p.x,p.y,R,e=>{if(pu>1&&!e.boss&&++pn%pu)return;if(!tgOk(e))return;const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);if(d<R+e.r)c.push([Math.atan2(dy,dx),d,e])});let ba;
 if(!c.length){let best=null,bd=1e12;for(const e of G.enemies){if(!tgOk(e))continue;const d=(e.x-p.x)**2+(e.y-p.y)**2;if(d<bd){bd=d;best=e}}ba=best&&bd<R*R*2.3?Math.atan2(best.y-p.y,best.x-p.x):Math.atan2(p.fy,p.fx)}
 else{const cand=c.length>20?c.slice().sort((a,b)=>a[1]-b[1]).slice(0,12):c;let bs=-1;ba=cand[0][0];
  for(const[a]of cand){let s=0;for(const[b,d,e]of c)if(Math.abs(angd(b,a))<arc)s+=(e.boss?5:e.elite?2.5:1)*(1.7-d/R);if(s>bs){bs=s;ba=a}}}
 p.castA=ba;return ba}
function clusterPoints(n,rad){const pool=[];for(const e of G.enemies)if(tgOk(e)&&inView(e))pool.push(e);if(!pool.length)return[];
 const S=pool.length>48?shuffle(pool).slice(0,48):pool,r2=rad*rad;
 const sc=S.map(e=>{let k=0;near(e.x,e.y,rad,o=>{if(!o.prop&&(o.x-e.x)**2+(o.y-e.y)**2<r2)k+=o.boss?8:o.elite?3:1});return{x:e.x,y:e.y,k,e}}).sort((a,b)=>b.k-a.k);
 const out=[],m2=(rad*1.3)**2;for(const s of sc){if(out.length>=n)break;if(out.every(o=>(o.x-s.x)**2+(o.y-s.y)**2>m2))out.push(s)}
 for(let i=0;out.length<n&&i<sc.length;i++)if(!out.includes(sc[i]))out.push(sc[i]);const p=G.p;if(out.length)p.castA=Math.atan2(out[0].y-p.y,out[0].x-p.x);return out}

// ================= EFFECT HELPERS =================
// damage numbers jump in an arc; words and heals just rise
function addNum(x,y,v,crit,kind){if(FRQ)return;if(COS)return;if(G.nums.length>70)G.nums.shift();const j=typeof v==='number'&&kind!=='heal'&&kind!=='gold',b=crit&&j&&(G.bst=(G.bst||0)+1)%3===1;G.nums.push({x:x+(Math.random()-.5)*14,y,v,crit,kind,b,vx:j?(Math.random()<.5?-1:1)*(14+Math.random()*34):0,vy:j?-165-Math.random()*45:-62-Math.random()*20,g:j?430:0,life:.86,max:.86})}
// little balloons over heroes, pets and monsters
function emote(o,k,l){if(FRQ)return;if(COS)return;if(NET&&NET.nw&&o&&o.nid)NET.ev.push(['em',o.nid,k,l]);const E=G.emo;if(!o||E.length>5||E.some(e=>e.o===o))return;E.push({o,k,l:l||1.7,m:l||1.7})}
// big spells: the name over the head and a magic circle under the feet
function castShow(id){const p=G.p,S=SK[id],cd=S.cd(1);if(cd>=2.8&&!(G.sayT>0)){G.sayT=3;p.say={t:S.nome+'!',l:1.15,m:1.15,c:S.cor}}if(cd>=2.7&&p.cls!=='guerreiro'&&p.cls!=='arqueiro'){p.circ=.7;p.circC=S.cor}}
function updMood(dt){const p=G.p;mocaUpd(dt);G.sayT-=dt;if(p.say&&(p.say.l-=dt)<=0)p.say=null;if(p.circ>0)p.circ-=dt;for(const e of G.emo)e.l-=dt;if(G.emo.length)G.emo=G.emo.filter(e=>e.l>0&&!e.o.dead);
 G.emoH-=dt;if(p.hp<p.maxHp*.3&&G.emoH<=0){G.emoH=8;emote(p,'gota')}if(!p.moving){if((G.idT+=dt)>7){G.idT=-14;emote(p,'pontos',2.4)}}else G.idT=0;
 if((G.emoP-=dt)<=0){G.emoP=11+Math.random()*12;const P=G.pets[Math.floor(Math.random()*G.pets.length)];if(P)emote(P,['nota','coracao','riso'][Math.floor(Math.random()*3)])}}
function part(o){if(FRQ)return;if(MG===2)return;const p=nMe();if(Math.abs(o.x-p.x)>VW+90||Math.abs(o.y-p.y)>VH+110)return;const cap=Math.max(100,(LOW?150:460)*PQ);if(G.parts.length>=cap){if(Math.random()<.6)return;G.parts.splice(0,G.parts.length-cap+24)}if(HOSTM)o.h=1;G.parts.push(o)}
function sparks(x,y,col,n,sp,dir){if(FRQ)return;if(LOW)n=Math.ceil(n/2);for(let i=0;i<n;i++){const a=dir!=null?dir+(Math.random()-.5)*1.5:Math.random()*TAU,s=(sp||220)*(.4+Math.random()*.8);part({k:'spark',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.32,max:.32,col,w:2})}}
function shards(x,y,col,n,sp){if(FRQ)return;for(let i=0;i<n;i++){const a=Math.random()*TAU,s=(sp||130)*(.4+Math.random()*.9);part({k:'shard',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.55,max:.55,col,r:2+Math.random()*3,rot:Math.random()*6,vr:(Math.random()-.5)*14})}}
function puff(x,y,col,r,life){if(FRQ)return;part({k:'puff',x,y,vx:0,vy:0,life:life||.35,max:life||.35,col,r})}
function smoke(x,y,col,r,life){part({k:'smoke',x,y,vx:(Math.random()-.5)*24,vy:-14-Math.random()*20,life:life||.6,max:life||.6,col,r})}
function stars(x,y,col,n,sp){if(FRQ)return;if(LOW)n=Math.ceil(n/2);for(let i=0;i<n;i++){const a=Math.random()*TAU,s=(sp||90)*(.3+Math.random()*.8);part({k:'star',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,life:.45,max:.45,col,r:3+Math.random()*3})}}
function motes(x,y,R,col,n){for(let i=0;i<n;i++){const a=Math.random()*TAU,d=Math.sqrt(Math.random())*R;part({k:'mote',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d*.6,vx:(Math.random()-.5)*10,vy:-30-Math.random()*40,life:.9,max:.9,col,r:3+Math.random()*2})}}
function embers(x,y,R,n,c1,c2){for(let i=0;i<n;i++)part({k:'ember',x:x+(Math.random()-.5)*R,y:y+(Math.random()-.5)*R*.5,vx:(Math.random()-.5)*60,vy:-50-Math.random()*80,life:.7,max:.7,col:Math.random()<.5?(c1||'#ffb347'):(c2||'#ff6a1a'),r:2.5+Math.random()*2})}
function glyphs(x,y,k,col,n,sp){if(LOW)n=Math.ceil(n/2);for(let i=0;i<n;i++){const a=Math.random()*TAU,s=(sp||60)*(.4+Math.random()*.8);part({k,x:x+Math.cos(a)*8,y:y+Math.sin(a)*8,vx:Math.cos(a)*s,vy:Math.sin(a)*s-34,life:.8,max:.8,col,r:5+Math.random()*3,rot:(Math.random()-.5)*.8,vr:(Math.random()-.5)*3,g:Math.floor(Math.random()*3)})}}
const FL=['xflame1','xflame2','xflame3'];
function sprp(n,x,y,o){if(FRQ)return;if(LOW&&!(o&&o.must))return;part(Object.assign({k:'sprp',n,x,y,vx:0,vy:0,life:.4,max:.4,s:1,rot:0},o||{}))}
function flame(x,y,s,vy,life,tint){if(FRQ)return;sprp(FL[Math.floor(Math.random()*3)],x,y,{vx:(Math.random()-.5)*30,vy:vy==null?-40-Math.random()*40:vy,life:life||.38,max:life||.38,s:s||.8,loop:1,tint})}
function fxs(n,x,y,o){if(FRQ)return;if(LOW&&o&&o.opt)return;const f=Object.assign({k:'spr',n,x,y,s:1,rot:0,life:.4,max:.4,al:n==='xwave'?.45:1},o||{});if(PW)f._pw=1;if(n==='fx12'&&!f.tint){f.tint='!#ffdc82';f.add=1;f.al=.7}G.fx.push(f)}
let PW=0;// 1 while a set or card power is acting (see dupla.js)
let HOSTM=0;// 1 while the monsters act: what they draw is theirs
function fx(k,x,y,R,life,col,o){if(FRQ)return;const f=Object.assign({k,x,y,R,life,max:life,col},o||{});if(HOSTM)f.h=1;if(PW)f._pw=1;G.fx.push(f);if(NET&&NET.nw&&!COS&&!f.e)NET.ev.push(['fx',Object.assign({},f)])}
function shakeIt(v){if(FRQ)return;if(NET&&NET.nw&&!COS)NET.ev.push(['sh',v]);G.shake=Math.max(G.shake,v)}
function cracksN(n){const c=[];for(let i=0;i<n;i++)c.push(Math.random()*TAU);return c}

// ================= COMBAT =================
// late-game class balance: fades in between levels 10 and 45
const LATEK=.9,CLK={paladino:1.1,sacerdote:.85,druida:.95,mago:3.2,guerreiro:2,arqueiro:4.6,bardo:1.35,bruxo:.95,filosofo:1.04},CLB={paladino:1.1,sacerdote:1.45,druida:2,mago:1.5,guerreiro:2,arqueiro:1.6,bardo:1.5,bruxo:1.3,filosofo:1.35},// second list: against bosses, where there is no crowd to hit
 // spells also grow against the crowd in the long matches, so that they lead the damage and not the effects of the items
 clK=(p,b)=>(1+(((b?CLB:CLK)[p.cls]||1)-1)*clamp((p.lv-10)/35,0,1))*(b?1:1+LATEK*clamp((p.lv-30)/60,0,1));
// 'expl' (item effect Detonação) is a share of the life of the enemy that died: no critical, no bonus on top
function hitEnemy(e,d,kx,ky,kb,src){const ex=src==='expl'||src==='supremo'||src==='rg';
 if(COS){if(!e.dead&&!e.prop&&!e.zz&&!(e.imm>0)){e.flash=.06;if(kb&&NET.host&&!e.boss){const m=e.elite?.4:e.r>17?.55:1;e.vx+=kx*kb*m;e.vy+=ky*kb*m}}return 0}
 if(e.dead||e.imm>0)return 0;const p=G.p;
 if(e.prop){if((e.ph2||0)>G.t)return 0;e.ph2=G.t+.12;e.hp--;e.flash=.08;if(e.hp<=0){nKilled(e);breakProp(e)}return 0}
 if(e.zz)wakeMimic(e);const d0=d;d*=clK(p,e.boss);
 const holy=HOLYSRC[src]&&e.und;if(holy)d*=1.5;if(p.rage>0)d*=p.rageK||1.3;if(p.song>0)d*=p.songK||1.2;if(p.buff.forca>0)d*=1.5;if(p.bk)d*=1+p.bk*.1;if(G.rgM)d*=G.rgM;if(G.ogM)d*=G.ogM;if(e.boss||e.elite)d*=p.bossMul;if(G.ms[src])d*=G.ms[src];if(SUMSRC[src])d*=p.petMul;
 if(e.arm)d*=e.arm;if(e.charm>0)d*=e.charmK||1.3;if(p.uq.executor&&e.hp<e.max*.35)d*=1.5;if(p.uq.furia&&p.hp<p.maxHp*.4)d*=1.6;
 if(p.elo)d*=eloD(p,e);if(p.ca)d*=caMul(p,e);if(p.sp)d*=cjMul(e,src);if(p.rl)d*=rlMul(e);if(p.tu)d*=tuMul(e);
 const crit=!ex&&Math.random()<p.crit+(p.buff.furia>0?.25:0)+(p.elo==='arqueiro'?.12:0);let v=ex?Math.max(1,Math.round(d0)):Math.max(1,Math.round(d*p.dmgMul*(crit?p.critD+Math.max(0,p.crit-1):1)));
 if(e.boss){if(e.brk>0)v=Math.round(v*1.5);const over=v-e.bud;if(over>0){let lk=over*(e.mega?.004:.015);if(!e.mega){if(G.t>(e.lkT||-1)+.5){e.lkT=G.t;e.lk=e.max*(e.f2?.005:.01)}lk=Math.min(lk,e.lk);e.lk-=lk}v=Math.max(1,Math.round(Math.max(0,e.bud)+lk))}e.bud=Math.max(0,e.bud-v)}
 if(src){const re=Math.min(v,Math.max(0,e.hp));G.dmgBy[src]=(G.dmgBy[src]||0)+re;if(p.roubo&&src!=='rg')G.ls+=re*p.roubo/100}
 e.hp-=v;const nx=nOn()&&!NET.host;if(nx)nHit(e,v);else if(e.boss)guardHit(e,v,crit?1.5:1);e.flash=.07;e.sq=.12;if(kb&&!nx&&!e.boss){const m=e.elite?.4:e.r>17?.55:1;e.vx+=kx*kb*m;e.vy+=ky*kb*m}
 if(p.uq.gelo&&Math.random()<.1)e.slow=Math.max(e.slow,1.5);
 if(crit||Math.random()<.55)addNum(e.x,e.y-e.r*1.6-10-(e.z||0),v,crit,holy?'holy':null);
 if(Math.random()<(LOW?.15:.35))sparks(e.x,e.y-8,crit?'#ffd24a':'#fff2c8',crit?4:2,220,(kx||ky)?Math.atan2(ky,kx):null);if(crit&&!LOW&&Math.random()<.25)fxs('fx3',e.x,e.y-8,{s:.3,rot:Math.random()*6,life:.2,max:.2});
 sfx('hit');if(crit&&p.rl&&p.rl.b_demonio)e.rf=G.t+4;if(e.hp<=0){const q=PW;PW=0;killEnemy(e,src);PW=q}
 if(p.sp)cjHit(e,crit,src);if(p.rl)rlHit(e,crit,src);if(p.tu)tuHit(e,crit,src);if(p.ca&&src&&src!=='set'&&src!=='rel'&&src!=='rg'&&src!=='og')caAcerto(e,v,crit,src);if(p.og)ogBate(e,v,crit,src);
 return v}
function corpse(e){const cap=LOW?16:Math.round(60*PQ);if(G.corpses.length>=cap)G.corpses.shift();G.corpses.push({s:e.s,c:e.c,k:e.k,el:e.elite,up:e.up,x:e.x,y:e.y,z:e.z||0,dir:e.dir,face:e.face,vx:clamp(e.vx,-160,160),vy:clamp(e.vy,-160,160),r:e.r,life:e.boss?1.6:.85,max:e.boss?1.6:.85})}
function killEnemy(e,src){
 const p=G.p;e.dead=true;nKilled(e);const nx=nOn()&&!NET.host;G.kills++;stAdd('kills');G.cmb[0]++;const ty=e.type;
 if(!e.boss)stIn('k',KGRP[ty]||ty);
 if(src==='pet'){G.petK++;stAdd('petk')}
 for(const P of G.pets)if(P.ab==='vampiro'&&P.evo&&++P.kt>=6){P.kt=0;heal(2+P.lv*.1)}
 {const ch=(e.boss?.4:e.elite?.06:.00025)*Math.min(3,p.luck)*caSorte(ty,e);if(CARDS[ty]&&Math.random()<ch)G.items.push({x:e.x+10,y:e.y-10,k:'card',ct:ty})}
 if(p.ca)caMorte(e,src);if(G.modo)modoH('morte',e,src);
 if(e.pod&&e.pod.includes('explosivo')&&!nx)G.hz.push({k:'circ',x:e.x,y:e.y,R:82,t:.85,max:.85,dmg:e.dmg*1.25,col:POD.explosivo[1],v:'bomba'});
 const col=e.col||'#fff';if(!(e.def&&e.def.brinca))corpse(e);shards(e.x,e.y-6,col,e.boss?30:e.elite?12:3,e.boss?260:140);puff(e.x,e.y-6,col,e.r*2.2,.3);
 if(Math.random()<.45)part({k:'soul',x:e.x,y:e.y-8,vx:0,vy:-40,life:.6,max:.6,col:'#bfe6ff',r:6});
 if(e.maldT>0)curseJump(e);if(p.sp&&src)cjKill(e,src);if(p.rl)rlKill(e,src);if(p.tu)tuKill(e,src);if(p.og)ogMata(e,src);
 if(e.boss)return killBoss(e);
 dropGem(e.x,e.y,Math.max(1,Math.round(e.xp*(1+G.t/900))));
 if(p.uq.explosao&&Math.random()<(src==='expl'?.08:.15)&&G.later.length<24){const R=62*p.area,D=18+e.max*.1;G.later.push({t:.08,f(){fx('boom',e.x,e.y,R,.35,'#ffb04a');fxs('xboom',e.x,e.y-8,{s:R/60,life:.4,max:.4});hitArea(e.x,e.y,R,D,'expl',60)}})}
 if(e.b==='spore'&&!nx&&G.ez.length<9&&Math.random()<.3)G.ez.push({k:'esporo',x:e.x,y:e.y,R:44,life:3,max:3,tt:.4,dmg:e.dmg*.45});
 if(ty==='duende'){stAdd('duende');banner('Tesouro do duende!');for(let i=0;i<16;i++)G.items.push({x:e.x+rnd(-60,60),y:e.y+rnd(-46,46),k:'moeda',v:4+Math.round(G.lv*3)});G.items.push({x:e.x,y:e.y,k:'equip',rar:rollRar(lootW([0,55,34,10,.6]))});sfx('evo');return}
 if(ty==='mimico'){for(let i=0;i<5;i++)G.items.push({x:e.x+rnd(-30,30),y:e.y+rnd(-24,24),k:'moeda',v:3+Math.round(G.lv)});if(Math.random()<.35)G.items.push({x:e.x,y:e.y,k:'equip',rar:rollRar(lootW([40,40,16,3,.2]))})}
 if(e.elite){stAdd('elite');G.items.push({x:e.x,y:e.y,k:'equip',rar:rollRar(lootW([60,30,9,1,.03]))});G.items.push({x:e.x+14,y:e.y,k:'moeda',v:5});fx('boom',e.x,e.y,70,.4,'#ffd24a')}
 const r=Math.random();
 if(r<(p.uq.midas?.12:.04))G.items.push({x:e.x,y:e.y,k:'moeda',v:1+Math.floor(Math.random()*3)});
 else if(r>.992)G.items.push({x:e.x,y:e.y,k:'carne'});
 else if(r>.9912)G.items.push({x:e.x,y:e.y,k:'ima'});
}
function killBoss(e){const p=G.p;const br=e.def&&e.def.brinca;if(br)mocaFim(e);
 shakeIt(.7);G.flash=.6;sfx('boom');G.bossK++;stIn('b',e.type);G.items.push({x:e.x,y:e.y,k:'bau'});for(const q of G.eproj)q.life=Math.min(q.life,.25);G.hz.length=0;
 const n=e.sec?4:G.endless?3:2;for(let i=0;i<n;i++)G.items.push({x:e.x+(i-1)*34,y:e.y+28,k:'equip',bo:e.type,rar:e.sec?rollRar(lootW([0,0,45,45,6])):rollRar(lootW([0,40,45,15,.8]))});
 for(let i=0;i<(e.sec?24:12);i++)G.items.push({x:e.x+rnd(-60,60),y:e.y+rnd(-55,55),k:'moeda',v:5+Math.round(G.lv*2)});
 const eg=EGGS[e.type];if(eg&&Math.random()<(e.sec||e.type==='filosombra'?(save.pt[eg]?.4:1):.14*Math.min(2.5,p.luck)))G.items.push({x:e.x,y:e.y-26,k:'ovo',pet:eg});
 fx('boom',e.x,e.y,170,.7,'#ffe28a');fx('ring',e.x,e.y,240,.8,'#fff3c0');sparks(e.x,e.y,'#ffd24a',30,420);
 if(e.clean){stAdd('semdano');}if(p.hp<p.maxHp*.1)stAdd('perto');
 if(e.mega){stAdd('mega');for(let i=0;i<8;i++)G.items.push({x:e.x+Math.cos(i*.785)*60,y:e.y+Math.sin(i*.785)*46,k:'equip',bo:e.type,rar:rollRar(lootW([0,0,15,60,25]))});for(let i=0;i<40;i++)G.items.push({x:e.x+rnd(-120,120),y:e.y+rnd(-100,100),k:'moeda',v:30+Math.round(G.lv*12)});G.flash=1;fx('boom',e.x,e.y,320,1,'#c890ff');G.nextBoss=Math.max(G.nextBoss,G.t+90)}
 {const n=e.mega?5:1;p.bk=(p.bk||0)+n;if(!p.down){p.maxHpMul+=.1*n;recalcHp();heal(p.maxHp*.2,1)}else p.maxHpMul+=.1*n;{const f=()=>gainXp(p.next*(e.sec?2.6:1.6)/p.xpMul/(p.buff.sabio>0?1.6:1));if(br)G.later.push({t:!NET&&!(CIN&&CIN.ad)?mocaDura():.3,f});else f()};G.later.push({t:2.2,f(){banner('Força do chefe: +'+p.bk*10+'% de dano e vida · Perigo '+G.bossK)}})}
 G.boss=null;if(modoH('chefe',e))return;banner((e.mega?'O FIM CAIU!  ':e.sec?'Chefe secreto!  ':'MVP!  ')+e.nome);
 if(e.fin&&!G.won){G.won=true;stIn('vm',G.map);stIn('vc',p.cls);stIn('vd',Math.min(4,G.dif));if(G.dif>=DTOR)stMax('torm',G.dif-DTOR+1);if((save.dw[G.map]||0)<G.dif+1){save.dw[G.map]=G.dif+1;G.newDif=G.dif+1;persist()}G.later.push({t:br&&!(CIN&&CIN.ad)?mocaDura()+.2:1.3,f(){if(!G.over&&!G.noWin){if(G.modal){$('lvl').classList.remove('on');G.queue.unshift(G.modal)}G.modal='win';$('bcont').style.display=nOn()&&!NET.host?'none':'';$('win').classList.add('on');nPauseState()}}})}
 if(e.bi===BUNLOCK&&!e.sec&&!G.endless&&!MAPS[G.map].esp){const nx=MORD[MAPS[G.map].pos+1];if(nx!=null&&!save.mapU[nx]){save.mapU[nx]=1;save.mapN=G.newMap=nx;persist();G.later.push({t:2.7,f(){banner('Lugar novo: '+MAPS[nx].nome+'!')}})}}}
function dropGem(x,y,v){if(G.gems.length>170){let b=G.gems[0],bd=1e12;for(let i=0;i<12;i++){const g=G.gems[Math.floor(Math.random()*G.gems.length)],d=(g.x-x)**2+(g.y-y)**2;if(d<bd){bd=d;b=g}}b.v+=v;return}G.gems.push({x,y,v,mag:false,tw:Math.random()*6})}
function hurtPlayer(raw,certo){
 const p=G.p;if(COS||p.al||p.down||p.inv>0||G.over||G.dying>0)return;
 if(!certo&&p.esq>0&&Math.random()<p.esq){p.inv=.3;addNum(p.x,p.y-62,'Esquiva',false,'esq');if(p.ca)caEsquiva();return}
 if(p.og&&ogApara())return;
 let v=Math.max(1,Math.round((raw-p.armor*(1+G.lv*.35))*(1-p.dr)*(p.sp&&p.sp.vazio>1?.9:1)*(p.urso>0?.55:1)*(p.elo==='paladino'?.85:p.elo==='filosofo'?.92:1)*(G.pets.some(P=>P.ab==='nova'&&P.evo)?.9:1)));
 if(G.modo&&G.modo.id==='corrida')v=corTeto(v);else if((!G.modo||G.modo.id==='evento')&&!G.endless&&G.dif<2)v=Math.min(v,Math.ceil(p.maxHp*.65));
 if(p.ca&&!(v=caDano(v)))return;if(p.rl&&!certo&&rlBloq())return;if(p.sp)cjHurt();if(p.rl)rlHurt();if(p.tu)tuHurt();
 if(p.barrier>0){const ab=Math.min(p.barrier,certo&&pMin()>0?v*.5:v);p.barrier-=ab;v-=ab;fx('bhit',p.x,p.y,34,.25,'#cfeeff');if(p.barrier<=0)barrierPop();if(v<=0){p.inv=.3;return}}
 p.hp-=v;p.inv=.45;p.hitT=.18;G.hurt=.25;shakeIt(.15);if(G.boss)G.boss.clean=false;addNum(p.x,p.y-62,v,false,'hurt');sfx('hurt');if(v>p.maxHp*.14)vibra(v>p.maxHp*.3?70:35);
 if(p.hp<=0&&!rlSalva()){
  if(p.fenix>0||p.revives>0){const f=p.fenix>0;if(f)p.fenix--;else p.revives--;p.hp=p.maxHp*(f?.6:.5);p.inv=2.5;banner(f?'Renascido como fênix!':'Segunda chance!');G.flash=.5;
   near(p.x,p.y,260,e=>{if(!e.boss&&!e.prop)hitEnemy(e,99999/p.dmgMul,0,0,0,null)});fx('ring',p.x,p.y,260,.5,f?'#ffb04a':'#ffffff')}
  else if(NET&&nDown())return;
  else{p.hp=0;p.inv=9;if(NET&&NET.run){p.fell=1;nR(['x'])}G.dying=1.2;G.shake=.5;sfx('boom')}}
}
function giveBarrier(v,t,R,D){const p=G.p;p.barrier=Math.max(p.barrier||0,v);p.barMax=p.barrier;p.barT=Math.max(p.barT||0,t||5);p.barR=R||p.barR||110;p.barD=D||p.barD||20;fx('ring',p.x,p.y,60,.4,'#bfe8ff')}
function barrierPop(){const p=G.p,R=p.barR||120;p.barrier=0;p.barT=0;fx('ring',p.x,p.y,R,.5,'#bfe8ff');fx('boom',p.x,p.y,R*.35,.3,'#9fd8ff');stars(p.x,p.y-10,'#e8f6ff',5,160);fxs('fx12',p.x,p.y-24,{s:.9,life:.45,max:.45,tint:'#9fd8ff'});sfx('holy');
 near(p.x,p.y,R,e=>{const d=Math.hypot(e.x-p.x,e.y-p.y)||1;if(d<R+e.r)hitEnemy(e,p.barD||30,(e.x-p.x)/d,(e.y-p.y)/d,240,'barreira')})}
function lineHit(x,y,a,L,w,dmg,src,kb,f){const ux=Math.cos(a),uy=Math.sin(a);near(x+ux*L/2,y+uy*L/2,L/2+24,e=>{const rx=e.x-x,ry=e.y-y,t=rx*ux+ry*uy;if(t<-e.r||t>L+e.r)return;if(Math.abs(rx*uy-ry*ux)<w+e.r){hitEnemy(e,dmg,ux,uy,kb||0,src);if(f)f(e)}})}
function arcHit(R,a,arc,dmg,src,kb,f){const p=G.p;near(p.x,p.y,R,e=>{const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d>R+e.r)return;if(Math.abs(angd(Math.atan2(dy,dx),a))<arc||d<e.r+p.r+10){hitEnemy(e,dmg,dx/d,dy/d,kb||0,src);if(f)f(e)}})}
function proj(o){if(G.proj.length>320)return;G.proj.push(Object.assign({hit:new Set(),pierce:0,aoe:0,life:2,trail:[]},o))}
function hitArea(x,y,R,dmg,src,kb,slow,stun){near(x,y,R,e=>{const d=Math.hypot(e.x-x,e.y-y)||1;if(d<R+e.r){if(slow)e.slow=Math.max(e.slow,slow);hitEnemy(e,dmg,(e.x-x)/d,(e.y-y)/d,kb||0,src);if(stun&&!e.boss&&!e.dead&&!e.prop)e.stun=Math.max(e.stun||0,stun)}})}
function stunE(e,s){if(e.boss)guardStun(e);if(!e.boss&&!e.dead&&!e.prop)e.stun=Math.max(e.stun||0,s)}

// ================= SPAWN =================
function ringPos(extra){if(nOn())return nRing(extra);const p=G.p,a=Math.random()*TAU,d=Math.hypot(VW,VH)+44+(extra||0);return[p.x+Math.cos(a)*d,p.y+Math.sin(a)*d]}
let mapTint=ty=>{const t=MAPS[G.map].tint;return t&&ty in t?t[ty]:MON[ty].c||null};
// kinds of monster that count together for achievements
const KGRP={gosmazul:'gosma',gosmarosa:'gosma',gosmaven:'gosma',gosmametal:'gosma',morcegosom:'morcego',morcegofogo:'morcego',aranhamec:'aranha',aranhafogo:'aranha',golemgelo:'golem',golemlava:'golem',golemferro:'golem',golemraio:'golem',guardiao:'golem',lobobranco:'lobo',esqgelo:'esqueleto',goblinxama:'goblin',vampira:'vampiro'};
const MCOLS={gosma:'#7fe06a',abelha:'#ffd23f',cogumelo:'#ff5a4a',goblin:'#7fa84a',javali:'#c88a4a',lobo:'#a9acb8',planta:'#ffb84a',orc:'#6a9a4a',golem:'#9aa6b0',cobra:'#d05a6a',minhoca:'#e0a878',salamandra:'#ff8a3a',mumia:'#e8dcb8',lagarto:'#7fc06a',minotauro:'#a8744a',morcego:'#9a6ad8',esqueleto:'#e8e4d8',esqarq:'#e8e4d8',zumbi:'#7fa06a',fantasma:'#d8f0d0',olho:'#d04a4a',mimico:'#c88a3a',vampiro:'#c02a3a',bruxagelo:'#9fe0ff',imp:'#d04a3a',troll:'#7fa8c8',aranha:'#8a6a9a',espantalho:'#e0a840',goblinxama:'#7fa84a',lobisomem:'#8a7a6a',cultista:'#a02a3a',demonio:'#d03a2a',gosmazul:'#4a90e0',caranguejo:'#d06a4a',aguaviva:'#5ae0ff',tartaruga:'#a8a030',pirata:'#b0a890',sereia:'#4ac07a',tubarao:'#7a9ac8',bucaneiro:'#a06a40',enguia:'#6af0ff',borboleta:'#c06aff',tengu:'#8a7ab8',ninja:'#5a5a6a',raiju:'#4ac8e8',mariposa:'#ff5af0',samurai:'#c86a40',kitsune:'#ff9a3a',oni:'#d8503a',sapo:'#4ac84a',mosquito:'#c04a5a',sanguessuga:'#b05a5a',gosmaven:'#a0d040',sapoesp:'#d0a840',lanceiro:'#4a8a4a',brejo:'#6a7a3a',bruxapant:'#6a9a4a',trepadeira:'#9a9a6a',vermepant:'#a8c050',morcegosom:'#5a4a80',caveira:'#e8e8e8',espectro:'#d8d8f0',cao:'#c03a20',espada:'#6af0d8',necro:'#6a5ac8',armadura:'#a0a8b8',vampira:'#c02a4a',gosmametal:'#b0b0c0',esfera:'#a8b0c0',drone:'#6a7080',aranhamec:'#a0a8b8',torreta:'#5a6070',automato:'#d0a860',golemferro:'#909098',golemraio:'#7af0ff',querubim:'#ffffff',raioglobo:'#5a7aff',harpia:'#b08a50',vento:'#a8d8d8',ofanim:'#ffd86a',anjo:'#ffffff',grifo:'#d8a060',valquiria:'#e8e8ff',guardiao:'#d8d8f0'};
// The places are fair and the match is what gets harder: every 5 minutes (FTEMPO) the monsters gain life, damage and experience, and it goes on in the endless mode.
// The damage grows more in the first six places, that are light, than in the last ones. Bosses gain only the damage.
const FTEMPO=300,FPASSO={hp:.12,dm:[.45,.1],xp:.25},forcaN=()=>G.modo&&G.modo.id!=='evento'?0:Math.floor(G.t/FTEMPO);
const forcaDm=()=>1+forcaN()*FPASSO.dm[(G.modo?Math.min(11,G.modo.d):MAPS[G.map].pos)<6?0:1]*Math.max(.3,1-G.dif*.35),forcaHp=()=>1+forcaN()*FPASSO.hp,forcaXp=()=>1+forcaN()*FPASSO.xp,pct=v=>'+'+Math.round((v-1)*100)+'%';
function forcaTick(){const n=forcaN();if(n===(G.fn||0))return;const up=n>(G.fn||0)&&G.fn!=null;G.fn=n;if(!up||RESU)return;banner('Monstros mais fortes! Vida '+pct(forcaHp())+' · Dano '+pct(forcaDm())+' · XP '+pct(forcaXp()));sfx('boss');shakeIt(.25)}
function mkEnemy(ty,x,y){const B=MON[ty],M=MAPS[G.map],k=forcaHp()*(1+G.t/260+(G.t/650)**2)*(1+(M.mult*G.D.hp-1)*Math.min(1,.35+G.t/600))*(G.endless?1+G.cycle*.6:1)*(nOn()?1.5:1)*(1+.25*G.bossK),e={type:ty,s:B.s,c:mapTint(ty),k:B.k||1,b:B.b||'',x,y,hp:B.hp*k,max:B.hp*k,spd:B.spd*(.9+Math.random()*.2),dmg:B.dmg*M.dm*G.D.dm*(1+.16*G.bossK)*forcaDm(),r:B.r,xp:B.xp*(1+.2*Math.min(4,G.dif))*forcaXp(),col:MCOLS[B.s]||'#fff',und:B.e||0,fly:B.fly||0,z:0,vx:0,vy:0,flash:0,slow:0,ph:Math.random()*6,at:0,sq:0,dir:0,face:1,dT:0,bt:Math.random()*2.5,bm:0};
 if(G.modo)modoH('mob',e);return e}
function avail(){return MAPS[G.map].en.filter(d=>G.t>=d[1])}
// sp of a place: [monster that is always there, from which second, how often]
function spawnEnemy(){const Q=MAPS[G.map].sp,k=Q&&G.t>=Q[1]&&Math.random()<Q[2]?Q[0]:pick(avail().slice(-3))[0];if(FRS){FRS[k]=(FRS[k]||0)+1;return}const [x,y]=ringPos();G.enemies.push(mkEnemy(k,x,y))}
function spawnElite(at){const pool=avail().slice(-2),[x,y]=at||ringPos(),e=mkEnemy(pick(pool)[0],x,y);e.elite=true;e.hp*=8;e.max*=8;e.r=Math.round(e.r*1.4);e.xp*=8;e.spd*=.9;e.dmg*=1.5;
 if(G.D.af){e.pod=shuffle(podK()).slice(0,G.D.af);e.pt=2+Math.random()*3;for(const q of e.pod){if(q==='veloz')e.spd*=1.45;else if(q==='blindado')e.arm=.55;else if(q==='gigante'){e.k*=1.3;e.r=Math.round(e.r*1.25);e.hp*=1.7;e.max*=1.7;e.dmg*=1.2}}}
 G.enemies.push(e);return e}
// powers that act over time
function podTick(e,dt,d){const p=G.p;if((e.pt-=dt)>0&&!e.pod.includes('regen')&&!e.pod.includes('gelido'))return;
 for(const q of e.pod){if(q==='regen')e.hp=Math.min(e.max,e.hp+e.max*.016*dt);else if(q==='gelido'){if(d<112)p.slowT=Math.max(p.slowT,.2)}
  else if(e.pt<=0){if(q==='invocador'){for(let i=0;i<3;i++){const a=Math.random()*TAU,m=mkEnemy(pick(avail().slice(-4))[0],e.x+Math.cos(a)*(e.r+26),e.y+Math.sin(a)*(e.r+22));m.vx=Math.cos(a)*130;m.vy=Math.sin(a)*130;G.enemies.push(m)}fx('ring',e.x,e.y,70,.4,POD.invocador[1])}
   else if(q==='carrasco')carMarca(e,d);
   else if(q==='atirador'&&d<460){const o=Math.random()*6;for(let i=0;i<8;i++)eshot(e,o+i/8*TAU,150,7,POD.atirador[1]);e.at=.4}}}
 if(e.pt<=0)e.pt=4+Math.random()*1.6}
// from Pesadelo on a boss brings one move it does not normally have
const XMV=['anel2','cruz','onda','chuva:raio','espiral','poca','laser','perseguidor'];
function spawnBoss(key,bi,hpMul,o){vibra([70,60,120]);const B=BOSS[key],[x,y]=o&&o.x!=null?[o.x,o.y]:ringPos(-20),M=MAPS[G.map].mult*G.D.hp*MAPS[G.map].bh,hp=B.hp*M*hpMul*(nOn()?1.5:1),tier=B.mega?8:B.sec?5.5:bi,mf=(B.mega?5:forcaDm())*MAPS[G.map].dm*G.D.dm*(G.endless?1+G.cycle*.28:1),mv=G.dif>1?B.mv.concat(pick(XMV.filter(m=>!B.mv.includes(m)))):B.mv;
 G.boss={boss:true,type:key,def:B,mv,rgA:G.dif>2?.5:.35,bi,tier,sec:B.sec||0,fin:o&&o.fin,nome:B.n+(G.endless&&!B.sec&&!B.mega?' +'+G.cycle:''),s:B.s,c:B.c||null,k:1,up:B.up||0,x,y,hp,max:hp,spd:B.spd,r:B.r,col:B.cor,dmg:(16+tier*8)*mf,sd:(11+tier*5.5)*mf,und:B.e||0,fly:B.fly||0,z:0,vx:0,vy:0,flash:0,slow:0,ph:0,at:0,sq:0,dir:0,face:1,dT:0,mode:'walk',st:2.2,mi:0,clean:true,bud:hp*(B.mega?.01:.04)};if(B.mega){G.boss.mega=1;G.boss.rgA=.5;G.boss.bi=9}
 G.enemies.push(G.boss);if(G.dif>2)for(let i=0;i<2;i++){const g=spawnElite([x+(i?80:-80),y+30]);g.guard=1}if(o&&o.nome)G.boss.nome=o.nome;bossEntra(G.boss);if(B.mega){G.flash=.8;shakeIt(1);fx('ring',x,y,420,1.1,B.cor)}sfx('boss');shakeIt(.4);emote(G.p,'excl')}
function breakProp(e){e.dead=true;shards(e.x,e.y-10,'#a8744a',9,190);puff(e.x,e.y-8,'#d8b080',26,.35);sfx('hit');const r=Math.random();
 if(r<.5)for(let i=0;i<3;i++)G.items.push({x:e.x+rnd(-18,18),y:e.y+rnd(-12,12),k:'moeda',v:2+Math.round(G.lv)});else if(r<.8)G.items.push({x:e.x,y:e.y,k:'carne'});else if(r<.87)G.items.push({x:e.x,y:e.y,k:'ima'});else if(r<.9)G.items.push({x:e.x,y:e.y,k:'bomba'});else for(let i=0;i<4;i++)dropGem(e.x+rnd(-20,20),e.y+rnd(-14,14),4+Math.floor(G.t/90))}
function wakeMimic(e){if(!e.zz)return;e.zz=0;e.bm=0;e.at=.4;fx('ring',e.x,e.y,60,.35,'#ff5a4a');shards(e.x,e.y-8,'#c88a3a',6,160);banner('Era um mímico!');sfx('hurt');if(nOn()&&!NET.host)nR(['y',e.nid])}
for(const[a,b]of[['al_furia','al_forca'],['al_vento','al_tempo'],['al_sabio','al_arcano']])DECS[a]=DECS[b];
const BUFT={forca:45,tempo:40,furia:45,vento:45,sabio:60};
const ALTARS=['al_forca','al_ouro','al_vida','al_tempo','al_escudo','al_arcano','al_furia','al_vento','al_sabio'],ALTN={al_furia:['Altar da Fúria','+25% de crítico','#ff4a8a'],al_vento:['Altar do Vento','+30% de velocidade','#7affc8'],al_sabio:['Altar do Sábio','+60% de experiência','#8ac8ff'],al_forca:['Altar da Força','+50% de dano','#ff6a4a'],al_ouro:['Altar da Fortuna','Chuva de moedas','#ffd24a'],al_vida:['Altar da Vida','Cura completa','#7dff9a'],al_tempo:['Altar do Tempo','Magias muito mais rápidas','#c8a0ff'],al_escudo:['Altar do Escudo','Barreira gigante','#9fd8ff'],al_arcano:['Altar Arcano','Puxa todos os cristais','#6f9bff']};
function useShrine(s){const p=G.p,[n,d,c]=ALTN[s.k];s.used=true;s.life=1.2;stAdd('altar');banner(n+': '+d);sfx('evo');G.flash=Math.max(G.flash,.25);fx('ring',s.x,s.y,150,.7,c);fx('pillar',s.x,s.y,40,.8,c);stars(s.x,s.y-20,c,14,190);
 const bt=s.k.slice(3);if(BUFT[bt])p.buff[bt]=BUFT[bt];else if(s.k==='al_ouro'){for(let i=0;i<14;i++)G.items.push({x:s.x+rnd(-90,90),y:s.y+rnd(-70,70),k:'moeda',v:3+Math.round(G.lv*2)})}else if(s.k==='al_vida')heal(p.maxHp,1);
 else if(s.k==='al_escudo')giveBarrier(p.maxHp*.6,14,150,40);else for(const g of G.gems)g.mag=true}
// finding a landmark: a little reward waits in front of it
function lmTick(){const p=G.p,cx=Math.floor(p.x/384),cy=Math.floor(p.y/384);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=(cx+a)+','+(cy+b);if(G.lm[k]||lmOf(G.map,cx+a,cy+b)<0)continue;G.lm[k]=1;const n=G.lmN=(G.lmN||0)+1,x=(cx+a)*384+192,y=(cy+b)*384+292;stAdd('lugar');if(n%4===2)G.items.push({x,y,k:'bau'});else{for(let i=0;i<7;i++)G.items.push({x:x+Math.cos(i*.9)*30,y:y+Math.sin(i*.9)*17,k:'moeda',v:4+Math.round(G.lv*2)});G.items.push({x,y,k:n%3===0?'ima':'carne'})}}}
function spawnTick(dt){
 if(G.p.ren)renPasso();if(G.p.og)ogPasso(dt);
 if((G.lmT=(G.lmT||0)-dt)<=0){G.lmT=.6;lmTick()}
 if(modoTem('passo'))modoH('passo',dt);if(modoTem('spawn'))return void modoH('spawn',dt);
 if(NET&&NET.run&&!NET.host)return nWorldStep(dt);const duo=nOn();if(duo)NET.nw=1;
 const t=G.t,p=G.p,M=MAPS[G.map],cap=Math.min(duo?520:620,(20+t*.75)*G.D.sp*(duo?1.25:1)),soon=!G.endless&&G.bossIdx<BTIMES.length&&BTIMES[G.bossIdx]-t<10;
 G.spawnAcc+=dt*(1.8+Math.min(t,1200)/26)*(G.boss?.6:1)*G.D.sp*(duo?1.3:1)*(1+Math.min(.5,.04*G.bossK));while(G.spawnAcc>=1){G.spawnAcc--;if(G.enemies.length<cap)spawnEnemy()}
 G.eliteT-=dt;if(G.eliteT<=0){G.eliteT=((G.endless?28:42)+Math.random()*16)*G.D.el;spawnElite()}
 G.swarm-=dt;if((G.boss||soon)&&G.swarm<8)G.swarm=8;
 if(G.swarm<=0){G.swarm=45;const R=Math.hypot(VW,VH)+30,ty=M.en[t>200?1:0][0],n=Math.round((34+Math.min(t,900)/30)*G.D.sp);for(let i=0;i<n;i++){const a=i/n*TAU;G.enemies.push(mkEnemy(ty,p.x+Math.cos(a)*R,p.y+Math.sin(a)*R))}banner('Uma horda se aproxima!')}
 // breakable barrels, sleeping mimics, altars, treasure goblin
 G.propT-=dt;if(G.propT<=0){G.propT=5;let n=0;for(const e of G.enemies)if(e.prop){if(nD(e.x,e.y)>1100)e.dead=true;else n++}
  if(n<6){const[x,y]=ringPos(rnd(0,160));if(!liqAt(x,y))G.enemies.push({prop:1,type:'barril',dn:Math.random()<.3?'barris':'barril',x,y,hp:2,max:2,r:13,spd:0,dmg:0,vx:0,vy:0,flash:0,slow:0,ph:0,z:0,sq:0})}}
 if(M.mimic){G.mimT-=dt;if(G.mimT<=0){G.mimT=34;const[x,y]=ringPos(40),e=mkEnemy('mimico',x,y);e.zz=1;G.enemies.push(e)}}
 G.shT-=dt;if(G.shT<=0){G.shT=G.shN<3?.1:40;G.shN=(G.shN||0)+1;G.shrines=G.shrines.filter(s=>!s.used&&nD(s.x,s.y)<2300);if(G.shrines.length<5){for(let k=0;k<8;k++){const a=Math.random()*TAU,d=rnd(480,1150),x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;if(liqAt(x,y)||G.shrines.some(s=>Math.hypot(s.x-x,s.y-y)<420))continue;G.shrines.push({k:pick(ALTARS.filter(k=>!G.shrines.some(s=>s.k===k))),x,y,ch:0,life:9});break}}}
 if(duo)NET.nw=0;nShrines(dt);if(duo)NET.nw=1;
 G.duT-=dt;if(G.duT<=0){G.duT=rnd(130,190);if(!G.boss){const a=Math.random()*TAU,d=Math.min(VW,VH)*.85,e=mkEnemy('duende',p.x+Math.cos(a)*d,p.y+Math.sin(a)*d);e.life=17;G.enemies.push(e);banner('Um Duende do Tesouro!');sfx('item')}}
 // hidden portal to the secret boss
 const Q=G.portal;if(Q&&!Q.used){if(!Q.on&&t>120){Q.on=true;banner('Uma presença estranha despertou...');emote(p,'quest',2.2);sfx('boss')}
  const d=nD(Q.x,Q.y);if(Q.on&&!Q.seen&&d<230){Q.seen=true;stAdd('portal');banner('Portal secreto encontrado!');sfx('evo')}
  if(Q.on&&d<46){if(G.boss||soon)Q.wait=1;else{Q.wait=0;Q.k+=dt;if(Math.random()<.5)part({k:'mote',x:Q.x+rnd(-50,50),y:Q.y+rnd(-30,30),vx:0,vy:-60,life:.8,max:.8,col:'#c890ff',r:4});if(Q.k>=1.7){Q.used=true;Q.cl=2;fx('boom',Q.x,Q.y-30,150,.7,'#c070ff');fx('ring',Q.x,Q.y-30,230,.8,'#e0b0ff');G.flash=.6;const a=Math.random()*TAU;spawnBoss(M.sec,5,1+G.bossK*.05,{x:Q.x+Math.cos(a)*180,y:Q.y+Math.sin(a)*150})}}}else Q.k=Math.max(0,Q.k-dt)}
 riftStep();forcaTick();
 if(t>=MEGAT-30&&!G.megaW){G.megaW=1;banner('O chão treme... algo enorme se aproxima');sfx('boss');shakeIt(.6)}
 if(t>=MEGAT&&!G.mega){if(!G.boss){G.mega=1;spawnBoss('mega',9,270*(1.5+Math.max(9,G.cycle)),{})}}
 else if(!G.endless){if(G.bossIdx<BTIMES.length&&!G.boss&&t>=BTIMES[G.bossIdx]){const i=G.bossIdx++;spawnBoss(M.bosses[i],i,1,Object.assign({fin:i===BTIMES.length-1},riftPos()))}}
 else if(!G.boss&&t>=G.nextBoss){G.cycle++;stMax('ciclo',G.cycle);const i=(G.cycle-1)%6;spawnBoss(M.bosses[i],i,1.5+G.cycle);G.nextBoss=t+120}
 if(duo)NET.nw=0}

// ================= ENEMY BEHAVIOUR =================
function eshot(e,a,sp,r,col,o){if(G.eproj.length>260)return;G.eproj.push(Object.assign({x:e.x,y:e.y-(e.z||0)-(e.fly||0)*.6-e.r*.4,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:r||7,dmg:e.sd||e.dmg*.8,life:5,col,sp:Math.random()*6},o||{}))}
const SHOT={semente:['#c8ff6a',170,6],brasa:['#ff8a2a',190,7],flecha:['#ffffff',260,5],olhar:['#ff5ad0',165,7],gelo:['#7fe6ff',175,7],feitico:['#a0ff5a',170,7],fogo:['#ff5a2a',185,7],bolha:['#8ae0ff',165,8],eletrico:['#8af0ff',215,7],petala:['#ff9ad8',170,7],fatuo:['#7ab8ff',175,8],espinho:['#e8ff8a',220,6],alma:['#b08aff',170,7],laser:['#ff5a6a',300,5],luz:['#ffe890',195,7]};
function faceTo(e,dx,dy,dt){e.dT-=dt;if(e.dT<=0){e.dT=.18;if(Math.abs(dx)>Math.abs(dy)*.8){e.dir=1;e.face=dx>0?1:-1}else e.dir=dy>0?0:2;if(dx)e.face=dx>0?1:-1}}
function moveEnemy(e,dt,dx,dy,d,damp){
 const p=G.p,sl=e.slow>0?.45:1;let s=e.spd*sl*(e.liq&&!e.fly?SLOWE[e.liq]||.8:1)*(G.rgE||1),ux=dx/d,uy=dy/d,lx=0,ly=0;if(e.charm>0){e.charm-=dt;s*=.2}
 switch(e.b){
  case'hop':{e.bt+=dt*sl;const c=e.bt%.82;if(c<.46){s*=1.85;e.z=Math.sin(c/.46*Math.PI)*13}else{s=0;e.z=0}break}
  case'fly':lx=Math.sin(e.ph*3.1)*46;break;
  case'weave':lx=Math.sin(e.ph*4.4)*70;break;
  case'ghost':s*=.65+.7*Math.abs(Math.sin(e.ph*.9));break;
  case'lunge':e.bt-=dt;if(e.bm===2){s=e.spd*3.3*sl;ux=e.lx;uy=e.ly;if(e.bt<=0){e.bm=0;e.bt=rnd(2.2,3.4)}}else if(e.bm===1){s=0;if(e.bt<=0){e.bm=2;e.bt=.24;e.at=.34;e.lx=ux;e.ly=uy}}else if(e.bt<=0&&d<118&&d>34){e.bm=1;e.bt=.34}break;
  case'charge':e.bt-=dt;if(e.bm===2){s=e.spd*3.8*sl;ux=e.lx;uy=e.ly;if(Math.random()<.4)puff(e.x,e.y+4,'#c8b0a0',11,.3);if(e.bt<=0){e.bm=0;e.bt=rnd(3.4,5)}}else if(e.bm===1){s=-20;if(e.bt<=0){e.bm=2;e.bt=.62;e.at=.5;e.lx=ux;e.ly=uy}}else if(e.bt<=0&&d<250&&d>70){e.bm=1;e.bt=.6}break;
  case'shoot':{e.bt-=dt;if(p.mil&&d>90){s*=.7;e.bt=Math.max(e.bt,.7);break}if(d<150)s*=-.6;else if(d<215)s*=.05;if(e.bt<=0){e.bt=rnd(2.8,4.4);if(d<430&&G.eproj.length<70&&!(e.charm>0)){const S=SHOT[MON[e.type].shot];e.at=.42;eshot(e,Math.atan2(dy,dx),S[1],S[2],S[0],{k:MON[e.type].shot})}}break}
  case'slam':e.bt-=dt;if(e.bm===1){s=0;if(e.bt<=0){e.bm=0;e.bt=rnd(3.5,5)}}else if(e.bt<=0&&d<92){e.bm=1;e.bt=.8;e.at=.8;G.hz.push({k:'circ',x:e.x+ux*26,y:e.y+uy*26,R:64,t:.72,max:.72,dmg:e.dmg*1.15,col:'#ffb04a',v:'quake'})}break;
  case'burrow':e.bt-=dt;if(e.bur){s*=1.9;if(Math.random()<.3)puff(e.x,e.y+4,'#d8b080',9,.35);if(e.bt<=0||d<54){e.bur=0;e.bt=rnd(2.6,4);shards(e.x,e.y,'#c89a5a',4,140)}}else{if(e.bt<=0&&d>120){e.bur=1;e.bt=2.4}}break;
  case'blink':e.bt-=dt;if(e.bt<=0){e.bt=rnd(3.6,5.5);if(d>130&&d<420){puff(e.x,e.y-10,'#c02a4a',26,.35);const a=Math.random()*TAU;e.x=p.x+Math.cos(a)*105;e.y=p.y+Math.sin(a)*105;puff(e.x,e.y-10,'#c02a4a',26,.35);e.bt=rnd(3.6,5.5);e.at=.3}}break;
  // dolls of the mall: they stand still, hard as stone, while the hero faces them
  case'manequim':{const o=(e.x-p.x)*p.fx+(e.y-p.y)*p.fy>d*.3&&d<440;e.ol=o?1:0;if(o){s=0;e.arm=.3;e.ph-=dt}else{e.arm=0;s*=1.75}break}
  case'mimic':e.bt+=dt*2;e.z=Math.abs(Math.sin(e.bt*4))*7;break;
  case'flee':{e.life-=dt;if(e.life<=0){e.dead=true;puff(e.x,e.y-8,'#ffd24a',30,.4);banner('O duende fugiu!');return}const w=d<330?-1:.35;ux=ux*w;uy=uy*w;lx=Math.sin(e.ph*2.3)*60;if(d>560)s=0;if((e.bt-=dt)<=0){e.bt=1.1;G.items.push({x:e.x,y:e.y,k:'moeda',v:2+Math.round(G.lv)})}break}
 }
 e.x+=(ux*s-uy*lx+e.vx)*dt;e.y+=(uy*s+ux*lx+e.vy)*dt;e.vx*=damp;e.vy*=damp;faceTo(e,e.b==='flee'?-dx:dx,e.b==='flee'?-dy:dy,dt)}

// ================= BOSS MOVES =================
const RAINV={fogo:['#ff6a2a','fogo'],gelo:['#7fe0ff','gelo'],alma:['#7dff9a','alma'],esporo:['#ff8ac0','esporo'],semente:['#a0e05a','semente'],agua:['#6fd8ff','agua'],raio:['#9ff0ff','raio'],petala:['#ff9ad0','petala'],veneno:['#9aff4a','veneno'],luz:['#fff0a0','luz'],bomba:['#ffb04a','bomba'],sangue:['#ff4a6a','sangue']};
// one or more beams turning around the boss
function beamHit(e,L,w){const p=G.p,rx=p.x-e.x,ry=p.y-e.y;for(let i=0;i<e.beam;i++){const a=e.da+i*TAU/e.beam,ux=Math.cos(a),uy=Math.sin(a),t=rx*ux+ry*uy;if(t>0&&t<L&&Math.abs(rx*uy-ry*ux)<w+p.r*.6){hurtPlayer(e.sd*1.5);return}}}
function hzC(e,x,y,R,t,o){G.hz.push(Object.assign({k:'circ',x,y,R,t,max:t,dmg:e.sd*1.25,col:e.col,v:'quake'},o||{}))}
const pAng=e=>Math.atan2(G.p.y-e.y,G.p.x-e.x);
const BM={
 investida:{tl:.8,pre(e){e.da=pAng(e);G.hz.push({k:'line',x:e.x,y:e.y,a:e.da,L:350,w:e.r*.8+10,t:e.tlq,max:e.tlq,vis:1,col:'#ff4a3a'})},go(e){e.at=.7},dur:.68,tick(e,dt){e.x+=Math.cos(e.da)*500*dt;e.y+=Math.sin(e.da)*500*dt;if(Math.random()<.7)puff(e.x,e.y+e.r*.3,'#d8c0a8',16,.4)}},
 investida3:{rep:2,tl:.5,pre(e){BM.investida.pre(e)},go(e){e.at=.6},dur:.52,tick(e,dt){BM.investida.tick(e,dt)}},
 manada:{tl:.6,go(e,arg){const n=4+Math.min(5,Math.round(e.tier))+(e.rg?2:0);for(let i=0;i<n;i++){const a=i/n*TAU,q=mkEnemy(arg,e.x+Math.cos(a)*(e.r+44),e.y+Math.sin(a)*(e.r+44));q.vx=Math.cos(a)*160;q.vy=Math.sin(a)*160;G.enemies.push(q)}fx('ring',e.x,e.y,120,.45,e.col);sfx('boss')},dur:.3},
 pulo:{tl:.35,go(e){const p=G.p;e.jx=e.x;e.jy=e.y;e.tx=p.x+(p.moving?p.fx*60:0);e.ty=p.y+(p.moving?p.fy*60:0);hzC(e,e.tx,e.ty,e.r+50,.95,{dmg:e.dmg*1.15})},dur:.95,tick(e,dt,k){e.z=Math.sin(k*Math.PI)*170;e.imm=e.z>30?.1:0;e.x=e.jx+(e.tx-e.jx)*k;e.y=e.jy+(e.ty-e.jy)*k},end(e){e.z=0;shakeIt(.4);sfx('boom');if(e.tier>=1||e.rg){const n=e.rg?14:10,o=Math.random()*6;for(let i=0;i<n;i++)eshot(e,o+i/n*TAU,150,7,e.col)}}},
 anel:{tl:.45,go(e){e.at=.5;const n=11+Math.round(e.tier)+(e.rg?4:0),o=Math.random()*6.3;for(let i=0;i<n;i++)eshot(e,o+i/n*TAU,145,7,e.col)},dur:.25},
 anel2:{tl:.5,go(e){e.at=.9;e.sk=0},dur:1,tick(e,dt,k){if(e.sk<3&&k>e.sk*.4){const n=16+(e.rg?4:0);for(let i=0;i<n;i++)eshot(e,e.sk*.2+i/n*TAU,150+e.sk*12,7,e.sk%2?'#ffffff':e.col);e.sk++;sfx('zap')}}},
 leque:{tl:.4,go(e){e.at=.7;e.sk=0},dur:.7,tick(e,dt,k){if(e.sk<2&&k>=e.sk*.5){const n=3+Math.floor(e.tier/2)+(e.rg?2:0),a=pAng(e);for(let i=-n;i<=n;i++)if((i+n)%2===0||n<5)eshot(e,a+i*.17,225-Math.abs(i)*7,8,e.col);e.sk++}}},
 terremoto:{tl:.2,go(e){e.at=1;hzC(e,e.x,e.y,150,.9,{dmg:e.dmg});if(e.rg)hzC(e,G.p.x,G.p.y,80,1.15)},dur:1,tick(e){},end(e){shakeIt(.45);if(e.tier>2)for(let i=0;i<14;i++)eshot(e,i/14*TAU,115,9,'#ffb060',{k:'pedra'})}},
 pedras:{tl:.4,go(e){e.at=.9;e.sk=0},dur:.9,tick(e,dt,k){if(e.sk<(e.rg?3:2)&&k>=e.sk*.35){const a=pAng(e);for(let i=-1;i<=1;i++)eshot(e,a+i*.24,230,13,'#d8b890',{k:'pedra'});e.sk++;sfx('boom')}}},
 sopro:{tl:.7,pre(e){e.da=pAng(e);G.hz.push({k:'cone',x:e.x,y:e.y,a:e.da,L:260,arc:.42,t:e.tlq,max:e.tlq,vis:1,col:e.col})},go(e){e.at=1.3;e.sk=0;sfx('boom')},dur:1.25,tick(e,dt){e.da+=clamp(angd(pAng(e),e.da),-.7*dt,.7*dt);e.sk+=dt;while(e.sk>.04){e.sk-=.04;eshot(e,e.da+rnd(-.36,.36),rnd(230,310),8,e.col,{k:'chama',life:.95})}}},
 chuva:{tl:.35,go(e,arg){e.at=.6;const[c,v]=RAINV[arg],n=8+Math.round(e.tier)+(e.rg?5:0),p=G.p;for(let i=0;i<n;i++){const a=Math.random()*TAU,d=i?rnd(40,230):0;hzC(e,p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*.9,46,1+i*.09,{col:c,v})}},dur:.6},
 enterrar:{tl:.4,go(e){e.bur=1;e.sk=0},dur:2.3,tick(e,dt,k){e.imm=.1;const p=G.p,d=Math.hypot(p.x-e.x,p.y-e.y)||1;if(k<.72){e.x+=(p.x-e.x)/d*Math.min(d,215*dt);e.y+=(p.y-e.y)/d*Math.min(d,215*dt);if(Math.random()<.8)puff(e.x+rnd(-20,20),e.y+rnd(-8,8),'#d8b080',15,.4)}else if(!e.sk){e.sk=1;hzC(e,e.x,e.y,e.r+52,.62,{dmg:e.dmg*1.1})}},end(e){e.bur=0;e.imm=0;shakeIt(.4);sfx('boom');shards(e.x,e.y,'#c89a5a',14,260);for(let i=0;i<10;i++)eshot(e,i/10*TAU,150,8,'#d8b080',{k:'pedra'})}},
 espiral:{tl:.45,go(e){e.at=1.9;e.sk=0;e.sa=Math.random()*6},dur:1.9,tick(e,dt){e.sk+=dt;while(e.sk>.09){e.sk-=.09;e.sa+=.42;const n=e.rg?3:2;for(let i=0;i<n;i++)eshot(e,e.sa+i/n*TAU,150,7,e.col)}}},
 piscar:{tl:.35,go(e){const p=G.p,a=Math.random()*TAU;puff(e.x,e.y-20,e.col,60,.5);fx('ring',e.x,e.y,60,.35,e.col);e.x=p.x+Math.cos(a)*180;e.y=p.y+Math.sin(a)*165;puff(e.x,e.y-20,e.col,60,.5);fx('ring',e.x,e.y,80,.45,e.col);e.at=.5;sfx('dark');e.sk=0},dur:.7,tick(e,dt,k){if(!e.sk&&k>.55){e.sk=1;const a=pAng(e),n=e.rg?3:2;for(let i=-n;i<=n;i++)eshot(e,a+i*.24,205,8,e.col)}}},
 moedas:{tl:.45,go(e){e.at=1;e.sk=0},dur:1,tick(e,dt){e.sk+=dt;while(e.sk>.055){e.sk-=.055;eshot(e,Math.random()*TAU,rnd(130,240),7,'#ffd24a',{k:'moeda'})}}},
 laser:{tl:.95,pre(e){e.da=pAng(e);G.hz.push({k:'line',x:e.x,y:e.y,a:e.da,L:720,w:15,t:e.tlq,max:e.tlq,vis:1,col:e.col,own:e})},go(e){e.at=.9;e.beam=1;sfx('zap');shakeIt(.2)},dur:.9,tick(e,dt){e.da+=clamp(angd(pAng(e),e.da),-.42*dt,.42*dt);beamHit(e,720,15)},end(e){e.beam=0}},
 cruz:{tl:1.05,pre(e){e.da=Math.random()*TAU;e.dv=(Math.random()<.5?-1:1)*(e.rg?.58:.45);for(let i=0;i<4;i++)G.hz.push({k:'line',x:e.x,y:e.y,a:e.da+i*TAU/4,L:620,w:12,t:e.tlq,max:e.tlq,vis:1,col:e.col,own:e})},go(e){e.at=2.4;e.beam=4;sfx('zap');shakeIt(.25)},dur:2.4,tick(e,dt){e.da+=e.dv*dt;beamHit(e,620,12)},end(e){e.beam=0}},
 onda:{tl:.55,go(e){e.at=.8;e.sk=0},dur:1.15,tick(e,dt,k){const n=e.rg?3:2;if(e.sk<n&&k>=e.sk*.4){const a=pAng(e),ux=Math.cos(a),uy=Math.sin(a),g=2+Math.floor(Math.random()*9);for(let i=0;i<13;i++){if(Math.abs(i-g)<2)continue;const o=(i-6)*36;eshot(e,a,165,8,e.col,{x:e.x-uy*o+ux*30,y:e.y+ux*o+uy*30,life:4.2})}e.sk++;sfx('zap')}}},
 poca:{tl:.4,go(e){e.at=.6;const p=G.p,n=e.rg?6:4;for(let i=0;i<n;i++){const a=Math.random()*TAU,d=i?rnd(70,190):0;hzC(e,p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*.9,50,.95+i*.09,{col:RAINV.veneno[0],v:'poca'})}},dur:.5},
 perseguidor:{tl:.45,go(e){e.at=.6;const n=4+(e.rg?3:0),a=pAng(e);for(let i=0;i<n;i++)eshot(e,a+(i-(n-1)/2)*.55,150,8,e.col,{home:1,life:4.4})},dur:.4},
 teia:{tl:.4,go(e){e.at=.6;const a=pAng(e);for(let i=-1;i<=1;i++)eshot(e,a+i*.3,210,9,'#f0f0ff',{k:'teia',web:1});for(let i=0;i<2;i++)G.ez.push({k:'teia',x:G.p.x+rnd(-110,110),y:G.p.y+rnd(-90,90),R:52,life:6,max:6,tt:0,dmg:0})},dur:.4},
 tentaculos:{tl:.4,go(e){e.at=1;const p=G.p,n=e.rg?9:7;hzC(e,p.x,p.y,44,.95,{v:'tent'});for(let i=0;i<n;i++){const a=i/n*TAU;hzC(e,p.x+Math.cos(a)*98,p.y+Math.sin(a)*88,42,1.25+i*.05,{v:'tent'})}},dur:.8},
 foices:{tl:.45,go(e){e.at=.8;const a=pAng(e),n=e.rg?3:2;for(let i=0;i<n;i++)eshot(e,a+(i-(n-1)/2)*.55,330,17,e.col,{k:'foice',boo:e,age:0,life:3.4})},dur:.6},
};
// Vorath grows furious when the fight drags on
function megaRage(e,dt){e.age=(e.age||0)+dt;const n=Math.floor((e.age-150)/30);if(n<=(e.fur||0))return;e.fur=n;e.dmg*=1.22;e.sd*=1.22;banner(n===1?'Vorath está furioso!':'A fúria de Vorath cresce!');G.flash=Math.max(G.flash,.3);shakeIt(.5);fx('ring',e.x,e.y,260,.8,'#ff4a3a');sfx('boss')}
function bossAI(e,dt,dx,dy,d){const p=G.p;if(guardStep(e,dt)){e.bud=Math.min(e.max*(e.mega?.03:.12),e.bud+e.max*(e.mega?.02:.045)*dt);return}
 if(e.mega)megaRage(e,dt);if(f2Passo(e,dt))return;
 if(!e.rg&&e.hp<e.max*e.rgA){e.rg=true;e.spd*=1.18;banner(e.nome+' entrou em fúria!');emote(e,'raiva',2.2);fx('ring',e.x,e.y,150,.6,'#ff4a3a');shakeIt(.3)}
 if(e.imm>0)e.imm-=dt;e.st-=dt;e.bud=Math.min(e.max*(e.mega?.02:.07),e.bud+e.max*(e.def.brinca?.0135:e.mega?.011*(nOn()?.6:1):e.f2?.015:e.fin||e.bi===5&&!e.sec?.021:.025)*dt);
 if(e.mode==='walk'){const s=e.spd*(e.slow>0?.75:1);if(d>e.r+p.r-6){e.x+=dx/d*s*dt;e.y+=dy/d*s*dt}faceTo(e,dx,dy,dt);
  if(e.st<=0&&d<560){const mv=e.mv[e.mi%e.mv.length].split(':');e.mi++;const M=BM[mv[0]];e.m=mv[0];e.arg=mv[1];e.rep=M.rep||0;e.tlq=M.tl*(e.rg?.82:1);e.mode='tele';e.st=e.tlq;if(M.pre)M.pre(e)}}
 else{const M=BM[e.m];if(e.mode==='tele'){faceTo(e,dx,dy,dt);if(e.st<=0){e.mode='act';e.st=e.dur=M.dur;M.go(e,e.arg)}}
  else{if(M.tick)M.tick(e,dt,clamp(1-e.st/e.dur,0,1));if(e.st<=0){if(M.end)M.end(e);if(e.rep>0){e.rep--;e.tlq=M.tl*.75;e.mode='tele';e.st=e.tlq;if(M.pre)M.pre(e)}else{e.mode='walk';e.imm=0;e.z=0;e.st=((e.mega?(e.rg?.6:1):e.rg?1:1.7)+Math.random()*.6-Math.min(.5,e.tier*.08))*dRest()}}}}
}
function updHazards(dt){const p=G.p;
 for(const h of G.hz){h.t-=dt;if(h.own&&!h.own.dead){h.x=h.own.x;h.y=h.own.y}if(h.t>0)continue;h.dead=true;if(h.vis)continue;if(h.k!=='circ'){f2Hz(h);if(G.over||G.dying>0)return;continue}
  if(Math.hypot(p.x-h.x,p.y-h.y)<h.R+p.r*.4)hurtPlayer(hzDor(h),h.pc);
  if(h.v==='quake'){fx('quake',h.x,h.y+4,h.R,.5,'#ffa040',{cracks:cracksN(7)});shards(h.x,h.y,'#c9a06a',6,190);shakeIt(.12);sfx('boom')}
  else if(h.v==='xadrez'){fx('spike',h.x,h.y+8,0,.55,'#ffe08a',{s:2.6});fx('boom',h.x,h.y,h.R*.8,.3,h.col);sfx('boom')}
  else if(h.v==='meteoro'){explodeFx('fogo',h.x,h.y,h.R*1.1);fx('quake',h.x,h.y+4,h.R,.9,h.col,{cracks:cracksN(11)});fx('scorch',h.x,h.y,h.R,1.8,h.col);shards(h.x,h.y,'#c8703a',LOW?8:22,380);G.flash=Math.max(G.flash,.45);shakeIt(.7);sfx('boom')}
  else if(h.v==='fogo'){fxs('xboom',h.x,h.y-12,{s:h.R/52,life:.45,max:.45});fx('boom',h.x,h.y,h.R,.4,h.col);fx('scorch',h.x,h.y,h.R*.8,1.1,h.col);for(let i=0;i<3;i++)flame(h.x+rnd(-20,20),h.y+rnd(-10,10),1);sfx('boom')}
  else if(h.v==='gelo'){for(let i=0;i<4;i++)fx('spike',h.x+rnd(-24,24),h.y+rnd(-14,14),0,.6,h.col,{s:1+Math.random()*.6});fxs('fx14',h.x,h.y-8,{s:.55,life:.35,max:.35,opt:1});fx('boom',h.x,h.y,h.R*.7,.3,h.col)}
  else if(h.v==='tent'){fx('tent',h.x,h.y,h.R,.75,h.col,{s:1.5});shards(h.x,h.y,'#5a3a8a',4,150);sfx('dark')}
  else if(h.v==='raio'){boltFx(h.x,h.y,h.col);fx('scorch',h.x,h.y,h.R*.7,.8,h.col)}
  else if(h.v==='bomba'){explodeFx('fogo',h.x,h.y,h.R*1.05);fx('scorch',h.x,h.y,h.R*.8,1.1,h.col);shakeIt(.1)}
  else if(h.v==='agua'){fx('boom',h.x,h.y,h.R*.8,.35,h.col);for(let i=0;i<3;i++)fx('ripple',h.x+rnd(-18,18),h.y+rnd(-10,10),30,.6,'#dff4ff');sparks(h.x,h.y-6,'#c8f2ff',LOW?3:8,210)}
  else if(h.v==='petala'||h.v==='sangue'){fx('boom',h.x,h.y,h.R,.4,h.col);fxs('xwave',h.x,h.y,{s:h.R/60,life:.4,max:.4,add:1,tint:'!'+h.col});sparks(h.x,h.y-6,h.col,LOW?2:6,170)}
  else if(h.v==='luz'){fx('pillar',h.x,h.y,30,.5,h.col);fx('boom',h.x,h.y,h.R,.35,h.col);fxs('fx12',h.x,h.y-18,{s:.7,life:.4,max:.4});sfx('holy')}
  else if(h.v==='veneno'||h.v==='poca'){fx('boom',h.x,h.y,h.R,.4,h.col);if(G.ez.length<16)G.ez.push({loc:1,k:'veneno',col:h.col,x:h.x,y:h.y,R:h.R*.86,life:h.v==='poca'?4.6:2.6,max:h.v==='poca'?4.6:2.6,tt:.5,dmg:h.dmg*.4})}
  else if(h.v==='esporo'){fx('boom',h.x,h.y,h.R,.4,h.col);if(G.ez.length<12)G.ez.push({loc:1,k:'esporo',x:h.x,y:h.y,R:h.R*.8,life:2.4,max:2.4,tt:.5,dmg:h.dmg*.4})}
  else if(h.v==='semente'){for(let i=0;i<3;i++)fx('espinho',h.x+rnd(-20,20),h.y+rnd(-12,12),0,.6,h.col,{s:1.1});fx('boom',h.x,h.y,h.R*.7,.3,h.col)}
  else{fxs('fx9',h.x,h.y-10,{s:.8,life:.4,max:.4,tint:h.col,opt:1});fx('boom',h.x,h.y,h.R,.4,h.col);fx('pillar',h.x,h.y,20,.4,h.col)}}
 cDead(G.hz);
 for(const z of G.ez){z.life-=dt;const ins=Math.hypot(p.x-z.x,p.y-z.y)<z.R;if(z.k==='teia'){if(ins)p.slowT=Math.max(p.slowT,.25)}else{z.tt-=dt;if(ins&&z.tt<=0){z.tt=.6;hurtPlayer(z.dmg)}if(!LOW&&Math.random()<.25)part({k:'mote',x:z.x+rnd(-1,1)*z.R*.8,y:z.y+rnd(-.5,.5)*z.R,vx:0,vy:-18,life:.8,max:.8,col:z.col||'#ff9ad0',r:3})}}cLife(G.ez)}

// ================= PETS =================
function updPets(dt){const p=G.p;for(const P of G.pets){const D=PETS[P.id],tx=p.x-(34+P.i*24)*p.face,ty=p.y+8-P.i*14,dx=tx-P.x,dy=ty-P.y,d=Math.hypot(dx,dy);P.ph+=dt;P.at=Math.max(0,P.at-dt);P.cd-=dt;
  if(P.act){P.act(P,dt)}else if(d>460){P.x=tx;P.y=ty}else{const m=Math.min(1,dt*4.5);P.x+=dx*m;P.y+=dy*m;P.mv=d>10;if(Math.abs(dx)>3)P.face=dx>0?1:-1}
  if(P.cd<=0){const r=PAB[P.ab](P,(9+P.lv*2.6)*(1+p.lv*.025)*(D.mul||1));P.cd=(r||.3)*p.petCd}}}

// ================= AUTO GAME (AI) =================
const AID=[];for(let i=0;i<16;i++){const a=i/16*TAU;AID.push([Math.cos(a),Math.sin(a)])}
let AIP=[0,0];
function aiMove(dt){const p=G.p,sp=p.spd*p.spdMul,hpF=p.hp/p.maxHp,C=CLASSES[p.cls],mel=!!C.mel,pref=C.pref;
 const th=[];near(p.x,p.y,300,e=>{if(!e.prop&&!e.zz&&e.b!=='flee'&&Math.abs(e.x-p.x)<300&&Math.abs(e.y-p.y)<300)th.push(e)});
 const bl=[];for(const q of G.eproj)if(Math.abs(q.x-p.x)<260&&Math.abs(q.y-p.y)<260)bl.push(q);
 const B=G.boss,hzs=G.hz.filter(h=>h.L>700?h.t<1.15:Math.abs(h.x-p.x)<(h.R>200?h.R+220:420)&&Math.abs(h.y-p.y)<(h.R>200?h.R+220:420)&&h.t<(h.k==='salvo'||h.R>150?2.6:1.15)),lava=HOT[TER[G.map].liq];
 const wr=p.weapons;let rng=0;if(wr.aura)rng=auraR(wr.aura);if(wr.espada)rng=Math.max(rng,95*p.area);if(wr.golpe)rng=Math.max(rng,95*p.area);
 const crowd=mel?0:.2,engW=hpF>.35?1:.3;let rgc=false;
 const D=(x,y,tau)=>{let s=0,eng=0;
  for(const e of th){let ex=e.x,ey=e.y;if(!e.boss&&!(e.stun>0)){const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1,v=Math.min(d,e.spd*(e.slow>0?.45:1)*tau);ex+=dx/d*v;ey+=dy/d*v}
   const cd=Math.hypot(x-ex,y-ey),d=cd-e.r-p.r,w=e.boss?4:e.elite?2.2:1,safe=e.boss?84:e.elite?52:mel?28:34;
   if(d<safe){const k=1-Math.max(0,d)/safe;s+=w*k*k*5}else if(mel||rng){if(rng&&cd<rng+e.r-4)eng+=e.boss?.25:.09}else if(d<150)s+=w*crowd*(150-d)/(150-safe)}
  for(const q of bl){const bx=q.x+q.vx*tau,by=q.y+q.vy*tau,d=Math.hypot(x-bx,y-by)-q.r-p.r;if(d<26){const k=1-Math.max(0,d)/26;s+=7*k*k}}
  for(const h of hzs){if(h.k==='circ'){const d=Math.hypot(x-h.x,y-h.y)-h.R-p.r;if(d<12)s+=9*(1-clamp(d,-40,12)/60)+(h.R>150?Math.max(0,-d)*.05:0)}else if(h.k==='anel'){const dx=x-h.x,dy=y-h.y,d=Math.hypot(dx,dy);if(d>h.r-p.r&&d<h.R+p.r&&!(h.gw&&Math.abs(angd(Math.atan2(dy,dx),h.g))<h.gw*.8))s+=(5+5*Math.min(d-h.r+p.r,h.R+p.r-d)/(h.R-h.r))*(h.t<.9?1:.35)}else if(h.k==='salvo'){const d=Math.hypot(x-h.x,y-h.y)-h.R+18;if(d>0)s+=6+d*.05}else{const rx=x-h.x,ry=y-h.y,ux=Math.cos(h.a),uy=Math.sin(h.a),t=rx*ux+ry*uy;if(t>-30&&t<h.L+20){const pd=Math.abs(rx*uy-ry*ux),w=(h.k==='cone'?Math.max(20,t*Math.tan(h.arc)):h.w)+p.r+12;if(pd<w)s+=13*(1-pd/w*.8)}}}
  for(const z of G.ez){const d=Math.hypot(x-z.x,y-z.y);if(d<z.R+10)s+=1.6}
  if(B&&B.beam)for(let i=0;i<B.beam;i++){const an=B.da+(B.beam>1?B.dv*tau:0)+i*TAU/B.beam,rx=x-B.x,ry=y-B.y,ux=Math.cos(an),uy=Math.sin(an),t=rx*ux+ry*uy,pd=Math.abs(rx*uy-ry*ux);if(t>0&&pd<60)s+=14*(1-pd/60)}
  if(lava&&liqAt(x,y))s+=2.4;if(rgc)s+=rgCusto(x,y,tau);
  return s-Math.min(.9,eng)*engW};
 let ix=0,iy=0;const pull=(x,y,w)=>{const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy)||1;ix+=dx/d*w;iy+=dy/d*w};rgc=rgIA(pull,hpF,th.length);
 for(const it of G.items){const d=Math.hypot(it.x-p.x,it.y-p.y);if(d>440)continue;const v=it.k==='bau'||it.k==='ovo'?5:it.k==='equip'||it.k==='card'?3:it.k==='ima'?4:it.k==='carne'?(hpF<.8?4*(1-hpF)+.4:.05):.7;pull(it.x,it.y,v*70/(d+70))}
 if(G.magT<=0){let n=0;for(const g of G.gems){if(g.mag)continue;const d=Math.hypot(g.x-p.x,g.y-p.y);if(d>380)continue;pull(g.x,g.y,Math.min(2.5,1+g.v*.08)*45/(d+45)*.55);if(++n>90)break}}
 for(const s of G.shrines)if(!s.used){const d=Math.hypot(s.x-p.x,s.y-p.y);if(d<680&&!(B&&d>260))pull(s.x,s.y+14,d<44?1.1:.75)}
 if(G.modo)modoH('ia',pull,hpF);
 {const Q=G.portal;if(Q&&Q.on&&!Q.used&&!B&&G.t>620&&hpF>.7&&(G.endless||G.bossIdx>=BTIMES.length||BTIMES[G.bossIdx]-G.t>45))pull(Q.x,Q.y,Math.hypot(Q.x-p.x,Q.y-p.y)<50?1.4:1)}
 // stay close enough to the boss for the spells to reach it: melee heroes go for it, the others keep their distance
 if(B&&!B.zz){const d=Math.hypot(B.x-p.x,B.y-p.y),want=B.r+(mel?66:pref+80);if(d>want&&hpF>(mel?.42:.3))pull(B.x,B.y,Math.min(1.15,.25+(d-want)/230))}
 let nd=1e9,ne=null;for(const e of th){const d=Math.hypot(e.x-p.x,e.y-p.y)-e.r;if(d<nd){nd=d;ne=e}}
 if(ne){if(hpF>.4&&!B&&nd>pref+30)pull(ne.x,ne.y,.3)}
 else{let b=null,bd=1e12;for(const e of G.enemies){if(!tgOk(e))continue;const d=(e.x-p.x)**2+(e.y-p.y)**2;if(d<bd){bd=d;b=e}}if(b)pull(b.x,b.y,.25)}
 if(nOn()){const q=NET.al.p,d=Math.hypot(q.x-p.x,q.y-p.y);if(q.down){if(d>40)pull(q.x,q.y,2.4)}else if(d>240)pull(q.x,q.y,Math.min(1.6,(d-240)/200))}
 const il=Math.hypot(ix,iy);if(il>1.3){ix*=1.3/il;iy*=1.3/il}
 const L1=sp*.25,L2=sp*.55,K=1+(1-hpF)*.8;let best=AID[0],bs=-1e9;
 for(const u of AID){const s=ix*u[0]+iy*u[1]+.3*(AIP[0]*u[0]+AIP[1]*u[1])-K*(D(p.x+u[0]*L1,p.y+u[1]*L1,.25)+.6*D(p.x+u[0]*L2,p.y+u[1]*L2,.55));if(s>bs){bs=s;best=u}}
 if(il<.12){const st=-K*(D(p.x,p.y,.25)+.6*D(p.x,p.y,.55))-.04;if(st>=bs){AIP=[AIP[0]*.7,AIP[1]*.7];return[0,0]}}
 const k=Math.min(1,dt*12);AIP=[AIP[0]+(best[0]-AIP[0])*k,AIP[1]+(best[1]-AIP[1])*k];const l=Math.hypot(AIP[0],AIP[1])||1;return[AIP[0]/l,AIP[1]/l]}

// ================= LEVEL UP =================
function skillPool(){const p=G.p,sk=hLd(p.cls).sk;return(sk.includes(CLASSES[p.cls].arma)?sk:[CLASSES[p.cls].arma].concat(sk)).concat(p.job?[JOBS[p.job].arma]:[],p.jt>2?[finId(p.job)]:[])}
function rollOptions(){
 const p=G.p,o=[],wo=Object.keys(p.weapons),po=Object.keys(p.passives),ev=[];
 for(const id of wo){const w=p.weapons[id];if(EVO[id]&&w.lv>=WMAX&&!w.evo&&p.passives[EVO[id].p])ev.push({k:'evo',id})}
 for(const id of skillPool()){const w=p.weapons[id];if(w){if(w.lv<WMAX){o.push({k:'w',id,lv:w.lv+1});o.push({k:'w',id,lv:w.lv+1})}}else if(wo.length<WCAP+(p.job?1:0)+(p.jt>2?1:0))o.push({k:'w',id,lv:1})}
 const need=new Set();for(const id of wo)if(EVO[id]&&!p.weapons[id].evo)need.add(EVO[id].p);
 for(const id in PASSIVES){const l=p.passives[id]||0;if(l){if(l<PASSIVES[id].max)o.push({k:'p',id,lv:l+1})}else if(po.length<6){o.push({k:'p',id,lv:1});if(need.has(id))o.push({k:'p',id,lv:1})}}
 const seen=new Set(),out=ev.slice(0,1);for(const x of shuffle(o)){if(out.length>=3)break;const key=x.k+x.id;if(!seen.has(key)&&!(p.ban&&p.ban[key])){seen.add(key);out.push(x)}}
 if(!out.length)return[{k:'cura'},{k:'ouro'}];return out;
}
function scoreOpt(o){const p=G.p;if(o.k==='evo')return 1000;const F=FOCO[hLd(p.cls).foco];
 if(o.k==='w'){const w=p.weapons[o.id];let s=w?50+w.lv*3:62;let k=0;for(const t of SK[o.id].tg)k=Math.max(k,F.tg[t]||.85);s+=(k-1)*14;if(o.id===CLASSES[p.cls].arma)s+=6;if(p.job&&JOBS[p.job].arma===o.id)s+=6;return s+Math.random()*3}
 if(o.k==='p'){let s=({vitalidade:52,forca:50,agilidade:48,area:44,precisao:40,armadura:43,regen:40,sorte:30,ima:26,botas:27,dominio:18}[o.id]||10)-(o.lv-1)*2;
  if(o.id==='vitalidade'&&p.maxHp<170)s+=15;if(o.id==='armadura'&&p.armor<2)s+=8;if(o.id==='dominio')for(const id in p.weapons)if(SUMSRC[id])s+=16;
  if(!p.passives[o.id]){let nd=0;for(const id in p.weapons)if(EVO[id]&&EVO[id].p===o.id)nd++;s+=nd*7}
  for(const id in p.weapons){const E=EVO[id];if(E&&E.p===o.id&&p.weapons[id].lv>=5&&!p.passives[o.id])s+=30}return s+Math.random()*3}
 return o.k==='cura'?(p.hp<p.maxHp*.5?50:5):4}
function applyOpt(o){const p=G.p;
 if(o.k==='w')addWeapon(o.id);else if(o.k==='p'){p.passives[o.id]=o.lv;PASSIVES[o.id].fx(p);recalcHp()}
 else if(o.k==='evo'){p.weapons[o.id].evo=true;G.evo++;stAdd('evo');stMax('evomax',G.evo);banner(EVO[o.id].nome+'!');sfx('evo');G.flash=.4;fx('ring',p.x,p.y,210,.7,'#ffd24a');stars(p.x,p.y-20,'#ffe9a0',16,220)}
 else if(o.k==='cura')p.hp=p.maxHp;else if(o.k==='ouro')G.gold+=25}
function optName(o){return o.k==='evo'?EVO[o.id].nome:o.k==='w'?SK[o.id].nome+' '+o.lv:o.k==='p'?PASSIVES[o.id].nome+' '+o.lv:o.k==='cura'?'Poção':'Ouro'}
function autoPick(){const opts=rollOptions();let best=opts[0],bs=-1;for(const o of opts){const s=scoreOpt(o);if(s>bs){bs=s;best=o}}applyOpt(best);if(best.k!=='evo'){G.autoMsg={t:'+ '+optName(best),life:1.6}}sfx('lvl');return best}
function gainXp(v){const p=G.p;p.xp+=v*p.xpMul*(p.buff.sabio>0?1.6:1);while(p.xp>=p.next){p.xp-=p.next;p.lv++;p.next=Math.floor(6+p.lv*5+Math.pow(p.lv,1.9));fx('lvlup',p.x,p.y,0,1.2,'#ffe28a');if(p.lv%5===0)emote(p,'riso');stMax('maxlv',p.lv);if(p.lv===renNv(p,0)&&!p.job)G.queue.push('job');G.queue.push('lv')}evCheck();processQueue()}

// ================= INPUT =================
const keys={};
addEventListener('keydown',e=>{if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target&&e.target.tagName||''))return;keys[e.key.toLowerCase()]=true;if(G&&(G.modal==='lv'||G.modal==='bau'||G.modal==='job'||G.modal==='job2')&&/^[1-9]$/.test(e.key)&&$('lvl').classList.contains('on')){const b=$('lvlo').querySelectorAll('.opt')[+e.key-1];if(b&&!b.disabled)b.click();return}if((e.key==='Escape'||e.key.toLowerCase()===kb('pause'))&&G&&!G.over)togglePause()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
let joy={on:false,id:null,ox:0,oy:0,x:0,y:0};
cv.addEventListener('pointerdown',e=>{if(joy.on)return;joy={on:true,id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(joy.on&&e.pointerId===joy.id){joy.x=e.clientX;joy.y=e.clientY;const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.hypot(dx,dy);if(d>70){joy.ox=joy.x-dx/d*70;joy.oy=joy.y-dy/d*70}}});
const jend=e=>{if(e.pointerId===joy.id)joy.on=false};cv.addEventListener('pointerup',jend);cv.addEventListener('pointercancel',jend);

// ================= UPDATE =================
function update(dt){
 const p=G.p;if(G.dying>0){G.dying-=dt;for(const f of G.fx)f.life-=dt;for(const q of G.parts){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt}cLife(G.fx);cLife(G.parts);G.shake=Math.max(0,G.shake-dt);G.hurt=Math.max(0,G.hurt-dt);if(G.dying<=0)endRun();return}
 G.t+=dt;if(save.autoGame)G.aT=(G.aT||0)+dt;let mx=0,my=0;
 if(keys.w||keys.arrowup)my-=1;if(keys.s||keys.arrowdown)my+=1;if(keys.a||keys.arrowleft)mx-=1;if(keys.d||keys.arrowright)mx+=1;
 if(joy.on){const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.hypot(dx,dy);if(d>6){const m=Math.min(1,d/45);mx=dx/d*m;my=dy/d*m}}
 buildHash();
 if(save.autoGame&&!joy.on&&!mx&&!my){const m=aiMove(dt);mx=m[0];my=m[1]}
 if(p.down)mx=my=0;let ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml;ml=1}
 if(p.danca>0&&!p.down){const m=mocaPasso(mx,my);mx=m[0];my=m[1];ml=Math.max(.1,Math.hypot(mx,my));if(ml>1){mx/=ml;my/=ml;ml=1}}
 p.liq=liqAt(p.x,p.y+6);p.moving=ml>.05;
 const sp=p.spd*p.spdMul*(p.slowT>0?.55:1)*(SLOWL[p.liq]||1)*(p.song>0?1.15:1)*(p.urso>0?1.05:1)*(p.buff.vento>0?1.3:1)*(p.elo==='druida'?1.12:1);
 if(p.moving){p.fx=mx/ml;p.fy=my/ml;if(Math.abs(mx)>.15)p.face=mx>0?1:-1;p.anim+=dt*sp*ml/15;p.mdir=Math.abs(p.fx)>Math.abs(p.fy)*.85?1:p.fy>0?0:2;if(SLOWL[p.liq]&&Math.random()<dt*7)fx('ripple',p.x,p.y+10,18,.6,p.liq==='lodo'?'#b8d88a':'#dff4ff');else if(!LOW&&Math.random()<dt*5)part({k:'smoke',x:p.x-p.fx*8,y:p.y+14,vx:-p.fx*20,vy:-8,life:.4,max:.4,col:DUST[G.map],r:5})}
 rgAnda(p,mx*sp,my*sp,dt);
 if(HOT[p.liq]&&(p.lvT=(p.lvT||0)-dt)<=0){p.lvT=.5;if(p.inv<=0){hurtPlayer((6+MAPS[G.map].lv*2)*G.D.dm+p.armor*(1+G.lv*.35));if(p.liq==='lava')flame(p.x,p.y+6,1);else puff(p.x,p.y+4,'#9aff5a',22,.4)}}
 for(const k of['inv','cast','hitT','slowT'])if(p[k]>0)p[k]=Math.max(0,p[k]-dt);for(const k of['rage','song','urso'])if(p[k]>0)p[k]-=dt;for(const k in p.buff)if(p.buff[k]>0)p.buff[k]-=dt;
 if(G.hint>0)G.hint=p.moving?Math.min(G.hint,.5)-dt:G.hint-dt;G.hurt=Math.max(0,G.hurt-dt);G.shake=Math.max(0,G.shake-dt);G.flash=Math.max(0,G.flash-dt*2);
 if(p.regen>0&&!p.down)p.hp=Math.min(p.maxHp,p.hp+p.regen*dt);
 if(p.urso>0&&!p.down)p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.006*dt);// Pele de Árvore
 if(G.ls>0&&!p.down){const h=Math.min(G.ls,p.maxHp*.06*dt);G.ls=Math.min(G.ls-h,p.maxHp*.15);p.hp=Math.min(p.maxHp,p.hp+h)}
 const mt=CLASSES[p.cls].manto;if(mt&&!p.down&&(p.mt=(p.mt==null?4:p.mt)-dt)<=0){p.mt=8;if(!(p.barrier>p.maxHp*mt))giveBarrier(p.maxHp*mt,6,AR(110),20+p.lv*5)}// Manto de Mana, the protection of the mage
 if(p.ca&&!p.down)caTempo(dt);
 // unique item effects on a timer
 if((p.uq.barreira||p.uq.raio)&&!p.down){p.ut+=dt;if(p.uq.raio&&(p.ur=(p.ur||0)-dt)<=0){p.ur=2;const t=sortedTargets();if(t.length){const e=t[Math.floor(Math.random()*Math.min(12,t.length))];boltFx(e.x,e.y,'#ffe27a');hitArea(e.x,e.y,40*p.area,(30+p.lv*3),'uq')}}if(p.uq.barreira&&p.ut>=10){p.ut=0;if(!(p.barrier>0))giveBarrier(p.maxHp*.15,8)}}
 const cs=(p.buff.tempo>0?1.8:1)*eloCd(p);
 if(!p.down)for(const id in p.weapons){const w=p.weapons[id];if(!FIRE[id])continue;w.cd-=dt*cs;if(w.cd<=0){if(FIRE[id](w)===false)w.cd=.2;else{p.cast=.3;p.castC=SK[id].cor;castShow(id);w.cdMax=finCdMax(id,w,p);w.cd=w.cdMax;if(p.sp)cjCast();if(p.rl)rlCast(w);if(!SK[id].fin&&Math.random()<(p.uq.eco?.2:0)+caEco())G.later.push({t:.16,f(){FIRE[id](w)}})}}}
 for(const L of G.later){L.t-=dt;if(L.t<=0){L.dead=true;if(L.pw&&NET)pwRun(L.f);else L.f()}}cDead(G.later);if(G.over)return;
 if(NET&&NET.run){nTick(dt);if(!G||G.over||G.dying>0)return}
 if(!p.down){updOrbs(dt);updFalcon(dt);updAngel(dt)}updShields(dt);updSmites(dt);updRings(dt);updFin(dt);updAllies(dt);updPets(dt);updCurse(dt);if(p.sp&&!p.down)cjTick(dt);if(p.rl&&!p.down)rlTick(dt);if(p.tu&&!p.down)tuTick(dt);
 if(p.barT>0){p.barT-=dt;if(p.barT<=0&&p.barrier>0)barrierPop()}
 spawnTick(dt);
 if((G.cmbT+=dt)>=1){G.cmbT=0;let s=0;for(const v of G.cmb)s+=v;if(s>99)stMax('combo',s);G.cmb.unshift(0);if(G.cmb.length>10)G.cmb.length=10;G.cmbS=s}
 if((G.achT-=dt)<=0){G.achT=1.2;achTick();misTick()}for(const t of G.toasts){t.life-=dt;break}if(G.toasts.length&&G.toasts[0].life<=0)G.toasts.shift();
 const far=Math.hypot(VW,VH)*1.7,damp=Math.pow(.004,dt),lq=TER[G.map].liq;let li=0;
 const nh=nHost()&&nOn();if(NET&&NET.run&&!NET.host){nEnemies(dt);if(G.over||G.dying>0)return}else for(const e of G.enemies){
  if(e.dead)continue;e.flash-=dt;if(e.prop){e.x+=e.vx*dt;continue}if(e.sq>0)e.sq-=dt;if(e.at>0)e.at-=dt;if(e.slow>0)e.slow-=dt;e.ph+=dt*(e.slow>0?.5:1);
  const tg=nh?nTgt(e):e.alv||p;let dx=tg.x-e.x,dy=tg.y-e.y,d=Math.hypot(dx,dy)||1;
  if(SLOWL[lq]&&((li++)+G.fr)%6===0)e.liq=d<VH+90?liqAt(e.x,e.y+4):null;
  HOSTM=1;if(nh){NET.nw=1;G.p=tg}try{
  if(e.zz){if(d<96)wakeMimic(e);else if(d>1400)e.dead=true;continue}
  if(e.pod&&!(e.stun>0))podTick(e,dt,d);
  if(e.boss)bossAI(e,dt,dx,dy,d);
  else if(e.stun>0){e.stun-=dt;e.z=0;e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=damp;e.vy*=damp;continue}
  else{moveEnemy(e,dt,dx,dy,d,damp);if(d>far){G.p=p;const[x,y]=ringPos();e.x=x;e.y=y}}
  }finally{HOSTM=0;if(nh){NET.nw=0;G.p=p}}
  if(tg!==p){dx=p.x-e.x;dy=p.y-e.y;d=Math.hypot(dx,dy)||1}if(p.down)continue;
  if(d<e.r+p.r-2&&!e.bur&&!(e.z>30)){if(e.boss){if(p.inv<=0){hurtPlayer(e.f2?dorMin(F2P(),e.dmg):e.dmg);e.at=Math.max(e.at,.35);if(!(G.dying>0)){p.inv=Math.max(p.inv,.9);p.x+=dx/d*64;p.y+=dy/d*64}}}else if(e.dmg&&!(e.charm>0)){if(p.inv<=0)e.at=Math.max(e.at,.3);hurtPlayer(e.dmg*(1+G.t/1000))}if(G.over||G.dying>0)return}
 }
 G.fr=(G.fr||0)+1;
 for(const a of HUSO){if(a.length<2)continue;const n=Math.min(a.length,14);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const A=a[i],B=a[j];if(A.b==='ghost'&&B.b!=='ghost')continue;const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||.1,m=A.r+B.r;
   if(d<m){const push=(m-d)/2,ux=dx/d,uy=dy/d;if(!A.boss&&!A.prop){A.x-=ux*push;A.y-=uy*push}if(!B.boss&&!B.prop){B.x+=ux*push;B.y+=uy*push}}}}
 updProj(dt);updZones(dt);HOSTM=1;try{updHazards(dt)}finally{HOSTM=0}if(G.over||G.dying>0)return;rgPasso(dt);if(G.over||G.dying>0)return;
 // gems and items
 const mag=70*p.magMul;if(G.magT>0)G.magT=Math.max(0,G.magT-dt);
 for(const g of G.gems){const dx=p.x-g.x,dy=p.y-g.y,d=Math.hypot(dx,dy)||1;if(d<mag||G.magT>0)g.mag=true;if(g.mag){const s=Math.max(380,d*5);g.x+=dx/d*s*dt;g.y+=dy/d*s*dt}if(d<p.r+8){g.got=true;sfx('gem');gainXp(g.v)}}
 for(const it of G.items){const dx=p.x-it.x,dy=p.y-it.y,d=Math.hypot(dx,dy)||1;
  if(d<mag*.8||(G.magT>0&&it.k!=='bau')||it.mag){const s=Math.max(300,d*4);it.x+=dx/d*s*dt;it.y+=dy/d*s*dt}
  if(d<p.r+12){it.got=true;takeItem(it)}}
 for(const f of G.fx)f.life-=dt;for(const c of G.corpses){c.life-=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vx*=damp;c.vy*=damp;c.z=Math.max(0,c.z-160*dt)}
 for(const n of G.nums){n.life-=dt;n.x+=n.vx*dt;n.y+=n.vy*dt;if(n.g)n.vy+=n.g*dt;else n.vy*=Math.pow(.05,dt)}updMood(dt);
 for(const q of G.parts){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.k==='spark'||q.k==='shard'||q.k==='star'||q.k==='ice'){q.vx*=.9;q.vy*=.9}if(q.vr)q.rot+=q.vr*dt}
 if(G.banner&&(G.banner.life-=dt)<=0)G.banner=null;if(G.evB&&(G.evB.l-=dt)<=0)G.evB=null;if(G.autoMsg&&(G.autoMsg.life-=dt)<=0)G.autoMsg=null;if(G.portal&&G.portal.cl>0)G.portal.cl-=dt;
 cDead(G.enemies);cGot(G.gems);cGot(G.items);cLife(G.fx);cLife(G.nums);cLife(G.parts);cLife(G.corpses);
}
const DUST=['#b8a888','#f0d0a0','#8a86a8','#f4faff','#c8a070','#6a5a5a','#f8e8c0','#e8c8c0','#6a6a4a','#8a84a8','#7a8498','#ffffff','#ffd8b8','#d8c0b0'];
function takeItem(it){const p=G.p;
 if(it.k==='moeda'){if(p.sp)cjCoin();G.gold+=it.v;addNum(p.x,p.y-62,'+'+it.v,false,'gold');sfx('coin')}
 else if(it.k==='carne')heal(p.maxHp*.3,1);
 else if(it.k==='ima'){G.magT=60;for(const g of G.gems)g.mag=true;banner('Ímã ativo por 1 minuto!');sfx('item')}
 else if(it.k==='bomba'){G.flash=.5;shakeIt(.4);sfx('boom');fx('ring',p.x,p.y,420,.6,'#ffd24a');banner('Bomba sagrada!');for(const e of G.enemies)if(!e.dead&&!e.prop&&inView(e))hitEnemy(e,e.boss?60:e.max*1.2/p.dmgMul,0,0,0,'bomba')}
 else if(it.k==='card'){G.cards.push(it.ct);guAcheiCarta(it.ct);banner('Carta '+CARDS[it.ct][0]+'!');sfx('evo')}
 else if(it.k==='ovo'){G.eggs.push(it.pet);banner('Ovo de '+PETS[it.pet].nome+'!');sfx('evo')}
 else if(it.k==='equip'){const ni=genItem(it.rar,{cls:p.cls,bo:it.bo});G.loot.push(ni);guAcheiItem(ni);banner(RARS[it.rar].n+': '+itName(ni));sfx('item')}
 else if(it.k==='bau'){heal(p.maxHp*.3);stAdd('bau');chestItem();G.queue.push('bau');processQueue()}}

// ================= RUN SAVE / RESUME =================
const RKEY='aldor_run_v2';
function snapRun(){if(!G||G.over||G.co)return null;const b=G.boss;
 return{v:2,modo:G.modo||undefined,ref:MAPS[G.map].ref,fn:G.fn,aT:Math.round(G.aT||0),map:G.map,dif:G.dif,seed:G.seed,t:G.t,kills:G.kills,gold:G.gold,bossIdx:b&&!b.sec&&!G.endless?b.bi:G.bossIdx,endless:G.endless,won:G.won,cycle:b&&!b.sec&&G.endless?G.cycle-1:G.cycle,nextBoss:b&&G.endless?G.t+5:G.nextBoss,bossK:G.bossK,evo:G.evo,petK:G.petK,mega:G.mega&&!(b&&b.mega)?1:0,
  portal:Object.assign({},G.portal,b&&b.sec?{used:false,k:0}:{}),eliteT:G.eliteT,swarm:G.swarm,dmgBy:G.dmgBy,loot:G.loot,cards:G.cards,eggs:G.eggs,queue:G.queue.concat(G.modal&&G.modal!=='win'?[G.modal]:[]),winModal:G.modal==='win',p:JSON.parse(JSON.stringify(G.p)),nid:save.nid}}
function storeRun(){try{const s=snapRun();if(s){save.best=Math.max(save.best||0,G.t);localStorage.setItem(RKEY,JSON.stringify(s));persist()}}catch(e){}}
function clearRun(){try{localStorage.removeItem(RKEY)}catch(e){}}
function loadRunSnap(){try{const s=JSON.parse(localStorage.getItem(RKEY));return s&&s.v===2&&s.p&&CLASSES[s.p.cls]&&MAPS[s.map]&&Object.keys(s.p.weapons).every(k=>SK[k])?s:null}catch(e){return null}}
function resumeRun(s){MODREF=s.ref;const pm=save.map,pd=save.dif;save.map=s.map;save.dif=s.dif|0;RESU=1;MODP=s.modo&&modoDe(s.modo.id)?s.modo:null;try{newRun(s.p.cls)}finally{RESU=0;MODP=null}G.dif=s.dif|0;G.D=difOf(G.dif);G.lv=MAPS[s.map].lv+G.D.lv;save.map=pm;save.dif=pd;save.runs--;save.nid=Math.max(save.nid,s.nid||0);WSEED=s.seed||WSEED;
 Object.assign(G.p,s.p);G.p.inv=1.5;G.p.moving=false;for(const id in G.p.weapons)G.p.weapons[id].cd=.5;
 Object.assign(G,{seed:WSEED,fn:s.fn!=null?s.fn:Math.floor(s.t/FTEMPO),aT:s.aT||0,t:s.t,kills:s.kills,gold:s.gold,bossIdx:s.bossIdx,endless:s.endless,won:s.won,cycle:s.cycle,nextBoss:s.nextBoss,mega:s.mega||0,megaW:s.mega||0,bossK:s.bossK||0,evo:s.evo||0,petK:s.petK||0,portal:s.portal||G.portal,eliteT:s.eliteT,swarm:Math.max(s.swarm,10),dmgBy:s.dmgBy||{},loot:s.loot||[],cards:s.cards||[],eggs:s.eggs||[],queue:s.queue||[],hint:0});
 G.pets.forEach((P,i)=>{P.x=G.p.x-30-i*20;P.y=G.p.y+10});
 modoH('volta');banner('Partida retomada!');storeRun();if(s.winModal){G.modal='win';$('win').classList.add('on')}else processQueue()}
