// ================= ORIGINS: the new rebirths =================
// Every star lets the hero choose how he is born again: save.ren[class].o = {origin: level}. The free choices are always the stars minus the levels spent.
// Each level multiplies a status for good. With 3 levels of the same origin a power wakes up, with 6 it reaches its strongest form.
// Every star also leaves points of attribute that no later rebirth takes away: 15 the first time, 5 more at each one (save.ren[class].st = how many were already given).
const OG1=3,OG2=6;
const ORG={
 fogo:{n:'Fogo',c:'#ff7a3a',ic:'sk:meteoro',d:l=>`+${l*5}% de dano`,f(p,l){p.dmgMul*=1+l*.05},
  pw:['Brasa Viva','Inimigos mortos têm 12% de chance de explodir em chamas','25% de chance, e a explosão fica maior']},
 terra:{n:'Terra',c:'#d8a05a',ic:'ps:armadura',d:l=>`+${l*5}% de vida e -${Math.min(15,l)}% de dano recebido`,f(p,l){p.maxHpMul*=1+l*.05;p.dr=1-(1-p.dr)*(1-Math.min(15,l)*.01)},
  pw:['Casca de Pedra','A cada 12 s, um golpe não tira nada de você','A cada 7 s, e a casca explode em volta']},
 trovao:{n:'Trovão',c:'#6fc8ff',ic:'sk:corrente',d:l=>`+${l*6}% no dano dos críticos e +${l}% de crítico`,f(p,l){p.critD*=1+l*.06;p.crit+=l*.01},
  pw:['Descarga','Críticos soltam um raio que salta em 3 inimigos','O raio salta em 7 inimigos']},
 gelo:{n:'Gelo',c:'#a8f0ff',ic:'sk:gelo',d:l=>`-${ogP((1-Math.pow(.985,l))*100)}% de recarga e +${Math.min(30,l*3)}% de área`,f(p,l){p.cdMul*=Math.pow(.985,l);p.area*=1+Math.min(30,l*3)/100},
  pw:['Ar Gelado','Inimigos perto de você ficam lentos','Alcance maior, e alguns congelam']},
 vento:{n:'Vento',c:'#7fffd0',ic:'sk:tornado',d:l=>`+${Math.min(20,l*2)}% de velocidade e +${l*3}% de dano`,f(p,l){p.spdMul*=1+Math.min(20,l*2)/100;p.dmgMul*=1+l*.03},
  pw:['Embalo','Depois de 2 s andando sem parar: +15% de dano','+30% de dano']},
 luz:{n:'Luz',c:'#ffe9a0',ic:'sk:circulo',d:l=>`+${l*3}% de vida e +${l*10}% de vida por segundo`,f(p,l){p.maxHpMul*=1+l*.03;p.regen*=1+l*.1},
  pw:['Fonte de Luz','A cada 40 mortes, cura 4% da vida','A cada 25 mortes, cura 6%']},
 sombra:{n:'Sombras',c:'#b48aff',ic:'sk:cranios',d:l=>`+${l*6}% de dano em elites e chefes`,f(p,l){p.bossMul*=1+l*.06},
  pw:['Ceifa','Inimigos comuns com menos de 10% da vida morrem na hora','Menos de 18%, e elites com menos de 8%']},
 estrela:{n:'Estrelas',c:'#ffd24a',ic:'x:estrela',d:l=>`+${l*6}% de ouro e experiência e +${l*4}% de sorte`,f(p,l){p.goldMul+=(1+upv('ouro')+p.goldMul)*l*.06;p.xpMul*=1+l*.06;p.luck*=1+l*.04},
  pw:['Chuva de Estrelas','A cada 20 s, 3 estrelas caem na horda e deixam ouro','A cada 12 s, 6 estrelas']},
};
const ogP=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:1});
const rnSt=n=>15*n+5*n*(n-1)/2;// attribute points that stay, after n stars
const ogDe=cls=>renDe(cls).o||{},ogSoma=o=>{let s=0;for(const k in o)s+=o[k];return s},ogLivre=cls=>renDe(cls).n-ogSoma(ogDe(cls)),ogPw=l=>l>=OG2?2:l>=OG1?1:0;
const ogMaior=o=>{let b=null;for(const k in o||{})if(ORG[k]&&(!b||o[k]>o[b]))b=k;return b};
function ogDa(cls,k){const R=renDe(cls);if(!ORG[k]||ogLivre(cls)<1)return false;(R.o||(R.o={}))[k]=(R.o[k]||0)+1;return true}
// what the style of play asks for, in order: the first two up to the strongest power, then the one that is behind
const OGF={dano:['fogo','sombra','trovao'],critico:['trovao','fogo','sombra'],magia:['gelo','fogo','sombra'],tanque:['terra','luz','fogo'],feras:['fogo','gelo','terra'],fortuna:['estrela','vento','fogo']};
function ogAuto(cls){const F=OGF[hLd(cls).foco]||OGF.dano,o=()=>ogDe(cls);let n=0;while(ogLivre(cls)>0&&n<2000){const k=F.slice(0,2).find(k=>(o()[k]||0)<OG2)||F.slice().sort((a,b)=>(o()[a]||0)-(o()[b]||0))[0];if(!ogDa(cls,k))break;n++}return n}
// points already owed to who was reborn before this existed; runs once, and the save remembers how many were given
function ogPaga(cls,R){const t=rnSt(R.n);if((R.st||0)<t){hOf(cls).pt+=t-(R.st||0);R.st=t}}
{const f=renLimpa;renLimpa=function(){f();const S=save.ren||{};for(const c in S){const R=S[c],o={};for(const k in R.o||{})if(ORG[k]&&R.o[k]>0)o[k]=Math.floor(R.o[k]);R.o=ogSoma(o)>R.n?{}:o;ogPaga(c,R)}}}
{const f=renHeroi;renHeroi=function(p,cls){f(p,cls);const o=ogDe(cls);let a=0;for(const k in o)if(o[k]>0){ORG[k].f(p,o[k]);a=1}if(a){p.og={};for(const k in o){const w=ogPw(o[k]);if(w)p.og[k]=w}if(!Object.keys(p.og).length)p.og=null;const m=ogMaior(o);if(p.ren)p.ren.c=ORG[m].c;p.maxHp=Math.round(p.baseHp*p.maxHpMul);p.hp=p.maxHp}return p}}
{const f=renForca;renForca=function(p){let s=0;for(const k in p.og||{})s+=p.og[k]*.025;return f(p)*(1+s)}}

// ----- the powers -----
const ogD=k=>(22+G.p.lv*2.6)*k;
function ogMata(e,src){const o=G.p.og;if(o.luz&&(G.ogK=(G.ogK|0)+1)>=(o.luz>1?25:40)){G.ogK=0;heal(G.p.maxHp*(o.luz>1?.06:.04),1);fx('ring',G.p.x,G.p.y,46,.4,ORG.luz.c)}
 if(o.fogo&&src!=='og'&&Math.random()<(o.fogo>1?.25:.12)&&G.later.length<24){const x=e.x,y=e.y,R=Math.min(150,(o.fogo>1?76:56)*G.p.area);G.later.push({t:.06,f(){explodeFx('fogo',x,y,R*.9);hitArea(x,y,R,ogD(o.fogo>1?2:1.4),'og',50)}})}}
function ogBate(e,v,crit,src){const o=G.p.og;
 if(o.trovao&&crit&&src!=='og'&&!((G.ogR||0)>G.t)){G.ogR=G.t+.45;const x=e.x,y=e.y;G.later.push({t:.01,f(){chain(x,y-10,200,o.trovao>1?7:3,ogD(1.5),'og',ORG.trovao.c)}})}
 if(o.sombra&&!e.dead&&!e.boss&&!e.prop&&src!=='og'&&e.hp>0&&e.hp<e.max*(e.elite?o.sombra>1?.08:0:o.sombra>1?.18:.1)){fx('nick',e.x,e.y-8,22,.25,ORG.sombra.c,{a:Math.random()*6});hitEnemy(e,e.hp*1.5/Math.max(1e-6,G.p.dmgMul*(e.elite?G.p.bossMul:1)),0,0,0,'og')}}
// true when the stone shell takes the whole blow
function ogApara(){const p=G.p,l=p.og.terra;if(!l||(G.ogP||0)>G.t)return false;G.ogP=G.t+(l>1?7:12);p.inv=.4;addNum(p.x,p.y-62,'Casca!',false,'esq');fx('ring',p.x,p.y,40,.35,ORG.terra.c);shards(p.x,p.y-14,'#c89058',LOW?5:11,170);sfx('boom');
 if(l>1)G.later.push({t:.02,f(){const R=AR(125);fx('boom',p.x,p.y,R*.7,.35,'#e0b070');shakeIt(.12);hitArea(p.x,p.y,R,ogD(5),'og',240,0,.6)}});return true}
function ogPasso(dt){const p=G.p,o=p.og;if(p.down)return;
 if(o.vento){G.ogV=p.moving?(G.ogV||0)+dt:0;const on=G.ogV>2;if(on&&!G.ogVn){fx('ring',p.x,p.y+10,34,.4,ORG.vento.c)}G.ogVn=on;G.ogM=on?(o.vento>1?1.3:1.15):1;if(on&&!LOW&&Math.random()<dt*5)puff(p.x-p.fx*10,p.y+12-p.fy*6,ORG.vento.c,8,.3)}
 if(o.gelo&&(G.ogG=(G.ogG||0)-dt)<=0){G.ogG=.4;const R=o.gelo>1?185:130;near(p.x,p.y,R,e=>{if(e.dead||e.prop||e.boss||Math.hypot(e.x-p.x,e.y-p.y)>R)return;e.slow=Math.max(e.slow||0,.55);if(o.gelo>1&&!e.elite&&Math.random()<.05)stunE(e,.9)});if((G.ogGi=(G.ogGi|0)+1)%5===0)fx('ring',p.x,p.y+6,R,.6,ORG.gelo.c)}
 if(o.estrela&&(G.ogS=(G.ogS==null?8:G.ogS)-dt)<=0){G.ogS=o.estrela>1?12:20;const n=o.estrela>1?6:3,t=clusterPoints(n,70);for(let i=0;i<n&&t.length;i++){const q=t[i%t.length],x=q.x+rnd(-24,24),y=q.y+rnd(-18,18),T=.5+i*.14;G.meteors.push({x,y,t:T,max:T,R:AR(62),dmg:ogD(4),src:'og',col:ORG.estrela.c});G.later.push({t:T+.05,f(){if(G.items.length<150)for(let j=0;j<2;j++)G.items.push({x:x+rnd(-18,18),y:y+rnd(-12,12),k:'moeda',v:3+Math.round(G.lv*1.2)})}})}}}

// ----- screen: one card per origin -----
const ogIco=k=>img(ORG[k].ic);
function ogCarta(cls,k,da){const O=ORG[k],l=ogDe(cls)[k]||0,w=ogPw(l);return`<div class="og-k${l?' on':''}" style="--c:${O.c}"><div class="og-h">${ogIco(k)}<b>${O.n}<em>${l||''}</em></b>${da?`<button class="pri" data-ro="${k}" aria-label="Escolher ${O.n}">+1</button>`:''}</div>
 <p>${O.d(l||1)}${l&&da?`<i>Próximo: ${O.d(l+1)}</i>`:''}</p><p class="og-p${w?' on':''}"><b>${O.pw[0]}</b> <span class="${w===1?'at':''}">${OG1}: ${O.pw[1]}</span> <span class="${w===2?'at':''}">${OG2}: ${O.pw[2]}</span></p></div>`}
function ogHtml(cls){const R=renDe(cls),l=ogLivre(cls);return`<h3>Origens ${l>0?`<span class="ren-pt">${l} para escolher</span>`:''}</h3><p class="sub">Cada renascimento dá 1 origem. Ela multiplica o status para sempre, e com ${OG1} e ${OG2} níveis da mesma origem desperta um poder.</p>${R.n?'':'<p class="sub gold">A primeira vem quando o herói renascer.</p>'}<div class="og-g">${Object.keys(ORG).map(k=>ogCarta(cls,k,l>0)).join('')}</div>`}

// ----- achievements -----
{const g=(ouro,po,item)=>({ouro,po,item}),V=()=>Object.values(save.ren||{});
 fam('Heróis','ogn','Origem Desperta','Chegue ao nível # em uma origem','x:magia',()=>Math.max(0,...V().map(r=>Math.max(0,...Object.values(r.o||{})))),[3,6,12],[g(200000,4000,4),g(800000,12000,4),g(6000000,45000,4)]);
 fam('Heróis','ogt','Filho de Tudo','Tenha # origens diferentes em uma só classe','x:portal',()=>Math.max(0,...V().map(r=>Object.keys(r.o||{}).length)),[4,8],[g(600000,9000,4),g(5000000,40000,4)]);
 fam('Heróis','rene','Além da Imortalidade','Junte # estrelas em uma só classe','x:infinito',()=>Math.max(0,...V().map(r=>r.n)),[15,25,40],[g(8000000,60000,4),g(30000000,150000,4),g(120000000,400000,4)])}
renLimpa();
