// ================= GUARD, RIFT, DISCARD, OATHS =================
// Guard of the boss: damage (more with critical hits, slow and stun) fills it; when it breaks, the boss stops and takes more damage
const GBRK=4;
function guardHit(e,v,k){if(!e.boss||e.brk>0||e.dead)return;e.pst=Math.min(1,(e.pst||0)+v/e.max*(e.mega?3:2.6)*(k||1)*(e.slow>0?1.4:1))}
function guardStun(e){if(COS||!e.boss||e.brk>0||(e.gsT||0)>G.t||nOn()&&!NET.host)return;e.gsT=G.t+1;e.pst=Math.min(1,(e.pst||0)+.05)}
function guardOpen(e){stAdd('guarda');e.bud=e.max*(e.mega?.03:.06);fx('ring',e.x,e.y,190,.6,'#ffe08a');fx('ring',e.x,e.y,120,.45,'#ffffff');stars(e.x,e.y-30,'#ffe08a',18,260);G.flash=Math.max(G.flash,.3);shakeIt(.4);sfx('evo');addNum(e.x,e.y-e.r*2-34,'GUARDA ROMPIDA!',true)}
// true while the boss is stopped
function guardStep(e,dt){if(e.brk>0){e.brk-=dt;e.z=Math.max(0,(e.z||0)-dt*200);if(e.brk<=0){e.brk=0;e.pst=0}return true}
 if(e.pst>=1&&e.mode!=='act'){e.brk=GBRK;e.mode='walk';e.st=GBRK+1;e.beam=0;e.imm=0;e.bur=0;guardOpen(e);return true}return false}
function drawGuard(x,y,w,b){const k=b.brk>0?b.brk/GBRK:b.pst||0;ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x,y,w,4);ctx.fillStyle=b.brk>0?(Math.floor(G.t*8)%2?'#ffffff':'#ffd24a'):'#ffd24a';ctx.fillRect(x,y,w*k,4)}

// The rift: 20 seconds before, the place where the boss will come out is marked on the ground and on the small map
const nextBossAt=()=>G.boss||modoTem('spawn')?0:G.endless?G.nextBoss:G.bossIdx<BTIMES.length?BTIMES[G.bossIdx]:0;
function riftStep(){const t=nextBossAt();if(!t||G.rift||t-G.t>20||t-G.t<=0||G.t>=MEGAT-30&&!G.mega)return;const p=G.p;for(let i=0;i<20;i++){const a=Math.random()*TAU,d=rnd(520,820),x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;if(i<19&&liqAt(x,y))continue;G.rift={x,y,t};break}banner('Uma fenda se abriu! O chefe vem em 20s');sfx('boss')}
function riftPos(){const R=G.rift;G.rift=null;return R&&nD(R.x,R.y)<1500?{x:R.x,y:R.y}:{}}
function drawRift(){const R=G.rift;if(!R)return;const k=clamp(1-(R.t-G.t)/20,0,1),r=40+k*46+Math.sin(G.t*6)*4;ctx.save();ctx.translate(R.x,R.y);ctx.scale(1,.46);ctx.rotate(G.t*.8);ctx.fillStyle='rgba(20,4,34,.85)';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.lineWidth=5;for(let i=0;i<3;i++){ctx.strokeStyle=['#ff4a3a','#c05aff','#ffd24a'][i];ctx.globalAlpha=.85-i*.2;ctx.beginPath();ctx.arc(0,0,r*(1-i*.24),i*2,i*2+4.4);ctx.stroke()}ctx.restore()}

// Better chest as time goes by: one item, one rarity step every 3 minutes
const CHW=[[55,38,7,0,0],[35,45,18,2,0],[18,45,32,5,0],[8,36,44,12,0],[0,26,50,23,1],[0,14,48,36,2]];
function chestItem(){const ni=genItem(rollRar(CHW[Math.min(CHW.length-1,Math.floor(G.t/180))]),{cls:G.p.cls});G.loot.push(ni);guAcheiItem(ni);G.toasts&&banner('Baú: '+itName(ni))}

// Oaths: one per match, a strength with a price; more of them open with victories
const OATHS={
 sangue:{n:'Juramento de Sangue',ic:'ps:forca',w:1,a:'+30% de dano',b:'-25% de vida',f(p){p.dmgMul*=1.3;p.maxHpMul*=.75}},
 colosso:{n:'Juramento do Colosso',ic:'ps:vitalidade',w:1,a:'+60% de vida',b:'-15% de velocidade',f(p){p.maxHpMul*=1.6;p.spdMul*=.85}},
 pressa:{n:'Juramento da Pressa',ic:'ps:agilidade',w:2,a:'Magias 20% mais rápidas',b:'-20% de área',f(p){p.cdMul*=.83;p.area*=.8}},
 sabio:{n:'Juramento do Sábio',ic:'x:estrela',w:3,a:'+35% de experiência',b:'-12% de dano',f(p){p.xpMul*=1.35;p.dmgMul*=.88}},
 cobica:{n:'Juramento da Cobiça',ic:'x:ouro',w:4,a:'+60% de ouro',b:'Recebe 25% mais dano',f(p){p.goldMul+=.6;p.dr=1-(1-p.dr)*1.25}},
 cacador:{n:'Juramento do Caçador',ic:'x:caveira',w:6,a:'+45% de dano em chefes e elites',b:'-15% de dano nos outros',f(p){p.bossMul*=1.45/.85;p.dmgMul*=.85}},
 matilha:{n:'Juramento da Matilha',ic:'ps:dominio',w:8,a:'+70% de dano de pets e invocações',b:'-15% de dano do herói',f(p){p.petMul*=1.7/.85;p.dmgMul*=.85}},
 vidro:{n:'Juramento de Vidro',ic:'ps:precisao',w:10,a:'+20% de crítico e +60% de dano crítico',b:'Sem regeneração e -20% de vida',f(p){p.crit+=.2;p.critD+=.6;p.regen=0;p.maxHpMul*=.8}}
};
const oathWins=()=>{let n=0;for(const k in save.dw)n+=save.dw[k]||0;return n};
const oathOn=()=>{const k=save.oath;return k&&OATHS[k]&&oathWins()>=OATHS[k].w?k:null};
function oathFx(p){const k=oathOn();if(k){p.oath=k;OATHS[k].f(p)}}
const oathBtn=()=>{const k=oathOn();return`<button class="autob oathb" id="woath">${k?img(OATHS[k].ic)+`<span><b>${OATHS[k].n}</b> · ${OATHS[k].a}</span>`:'<span>Fazer um juramento: força com um preço</span>'}</button>`};
function showOaths(){const n=oathWins(),on=oathOn();$('shb').innerHTML=`<h3>Juramentos</h3><p class="sub">Vale um por partida. Cada vitória em um lugar ou dificuldade nova abre mais. Você tem ${n}.</p>`+Object.keys(OATHS).map(k=>{const O=OATHS[k],ok=n>=O.w;return`<button class="opt${on===k?' evo':''}" data-oath="${k}" ${ok?'':'disabled'}>${img(O.ic)}<span><b>${O.n}${on===k?'<span class="tag">ATIVO</span>':''}</b><small>${ok?`<span class="up">${O.a}</span> · <span class="dn">${O.b}</span>`:'Abre com '+O.w+(O.w>1?' vitórias':' vitória')}</small></span></button>`}).join('')+`<div class="row"><button data-oath="">Sem juramento</button><button data-oathx="1">Fechar</button></div>`;$('sheet').classList.add('on')}
$('wsel').addEventListener('click',e=>{if(e.target.closest('#woath')){showOaths();e.stopImmediatePropagation()}},true);
$('shb').addEventListener('click',e=>{const b=e.target.closest('[data-oath],[data-oathx]');if(!b)return;e.stopImmediatePropagation();if(b.dataset.oath!=null){save.oath=b.dataset.oath||null;persist();sfx('evo')}$('sheet').classList.remove('on');if($('mapo').classList.contains('on'))drawMap()},true);
