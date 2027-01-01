// ================= AWAY: the match goes on with the browser closed or the screen locked =================
// Nothing runs in a closed page, so the moment of leaving is kept and, on the way back, the same engine plays all the time that went by,
// as fast as the device allows, with the automatic game, until it reaches the present or the hero falls. A tab left open behind others keeps playing little by little.
// FRA = {g: match,t0: real moment of leaving (ms),v: seconds already played,ini: how things were,mostra: panel open,volta: came from a closed page}
let FRA=null;
const FORA_CANSA=2400,FORA_MIN=8;
const foraLig=()=>save.fora!==0;
const foraPode=()=>!!G&&!G.over&&!G.paused&&!G.co&&!NET&&G.modal!=='win'&&foraLig();
// past 40 minutes away the monsters hit harder every minute: the match always comes to an end
const foraForca=()=>FRA&&FRA.v>FORA_CANSA?Math.pow(1.09,(FRA.v-FORA_CANSA)/60):1;
const foraTx=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+' h '+(m<10?'0':'')+m+' min':m?m+' min'+(m<10&&s%60?' '+s%60+' s':''):s+' s'};
const foraHora=ms=>{const d=new Date(ms),z=n=>(n<10?'0':'')+n;return z(d.getHours())+':'+z(d.getMinutes())+(new Date().toDateString()===d.toDateString()?'':' de '+z(d.getDate())+'/'+z(d.getMonth()+1))};
{const f=hurtPlayer;hurtPlayer=(v,c)=>f(FRQ?v*foraForca():v,c);const s=sfx;sfx=k=>{if(!FRQ)s(k)};const b=vibra;vibra=m=>{if(!FRQ)b(m)}}
// the player's own choice of automatic game comes back afterwards, even if the page dies in the middle
function foraMao(liga){if(liga){if(!save.foraA)save.foraA=[save.auto?1:0,save.autoGame?1:0];save.auto=save.autoGame=true}else if(save.foraA){save.auto=!!save.foraA[0];save.autoGame=!!save.foraA[1];delete save.foraA}}
if(save.foraA)foraMao(false);
{const f=snapRun;snapRun=function(){const s=f();if(s){s.pz=G.paused&&!FRA||G.modal==='win'?1:0;s.fz=FRA?Math.min(Date.now(),FRA.t0+FRA.v*1000):Date.now()}return s}}
function foraSai(){if(FRA){storeRun();return true}if(!foraPode())return false;for(const k in keys)keys[k]=false;joy.on=false;foraIni(Date.now());storeRun();return true}
function foraIni(t0){const p=G.p;FRA={g:G,t0,v:0,mostra:false,ini:{lv:p.lv,k:G.kills,b:G.bossK,o:G.gold,i:G.loot.length,c:G.cards.length+G.eggs.length,t:G.t}}}
// whatever is waiting for an answer is answered by the automatic game
function foraEscolhe(){const m=G.modal;if(m==='win'){$('bcont').onclick();return}if(m==='torre'){torToca(G.modo.bl>0?torMelhor(G.modo.of):'');return}
 $('lvl').classList.remove('on');G.modal=null;if(m==='cor'){corAbre();return processQueue()}if(m==='job')applyJob(AUTOJOB[G.p.cls]);else if(m==='job2')applyPerk(autoPerk());else if(m==='lv'||m==='bau')autoPick();processQueue()}
// One step of the replay; says how much time of the match went by. While the hero wipes out everything that comes, the clock of the match runs up to
// FORA_K times faster than the fight (hordes, elites and bosses arrive sooner, so nobody is skipped); as soon as it gets tight, or a boss shows up, it is one to one.
const FORA_K=12;
function foraPasso(F){let q=0;while(!G.over&&cinTick(.05)&&q++<400);update(.05);if(G.over||G.modal||G.dying>0||G.modo&&G.modo.id!=='evento'){F.k=1;return .05}
 const p=G.p,h=(p.hp+Math.max(0,p.barrier||0))/p.maxHp,n=G.enemies.length;let k=F.k||1;if(G.boss||p.down||h<.6||n>150)k=1;else if(h<.8||n>90)k=Math.max(1,k*.8);else k=Math.min(FORA_K,k*1.2);F.k=k;if(k<1.05)return .05;
 const x=.05*(k-1);G.t+=x;if(save.autoGame)G.aT=(G.aT||0)+x;spawnTick(x);return .05*k}
// ----- the jump: what makes coming back instantaneous -----
// The first moments away are really fought. From there on the match advances by pieces: everything that would arrive in each piece arrives, is defeated and pays out by
// the same functions of the game (experience, gold, drops, bosses, elites). Measured in full replays: while a hit takes less than a third of the life nobody falls;
// above that the chance of falling grows with the hit, and it is drawn here minute by minute and boss by boss.
const FORA_REAL=220,FORA_SALTO=4;
const foraGolpe=d=>{const p=G.p;return Math.max(0,(d*foraForca()-p.armor*(1+G.lv*.35))*(1-p.dr))/(p.maxHp*(p.barrier>0?1.15:1))};
function foraCai(ch){const p=G.p;if(Math.random()>=ch)return false;if(p.fenix>0){p.fenix--;return false}if(p.revives>0){p.revives--;return false}
 for(let i=0;i<30&&!G.over&&!(G.dying>0);i++){p.fenix=p.revives=p.barrier=p.inv=0;p.hp=Math.min(p.hp,1);hurtPlayer(1e12)}for(let i=0;i<400&&!G.over;i++)update(.05);return true}
function foraJunta(){let x=0;for(const g of G.gems)if(!g.got){g.got=true;x+=g.v}G.gems.length=0;const L=G.items;G.items=[];for(const it of L){if(it.got||it.k==='bomba'||it.k==='ima')continue;it.got=true;takeItem(it)}if(x)gainXp(x)}
// an ordinary monster, without the show: the same counts, chances and rewards of killEnemy
function foraMata(L,C){const p=G.p,K={},xt=1+G.t/900,lk=.00025*Math.min(3,p.luck),mo=p.uq.midas?.12:.04,sorte=v=>Math.floor(v)+(Math.random()<v%1?1:0);let n=0,x=0;
 for(const e of L){if(e.dead||e.prop||e.zz||e.elite||e.boss||e.type==='duende'||e.type==='mimico')continue;e.dead=true;C[e.type]=(C[e.type]||0)+1}
 let gp=0;for(const ty in C){const q=C[ty],e=mkEnemy(ty,0,0),g=KGRP[ty]||ty;gp=Math.max(gp,foraGolpe(e.dmg*(1+G.t/1000)));n+=q;K[g]=(K[g]||0)+q;x+=q*Math.max(1,Math.round(e.xp*xt));if(CARDS[ty])for(let i=sorte(q*lk*caSorte(ty,e));i>0;i--)takeItem({k:'card',ct:ty})}
 if(n){G.gold+=sorte(n*mo*2);G.kills+=n;stAdd('kills',n);for(const g in K)stIn('k',g,K[g]);supMais(n*.5);gainXp(x)}return gp}
function foraSalto(x){const p=G.p,b=G.boss;G.salto=1;G.t+=x;if(save.autoGame)G.aT=(G.aT||0)+x;FRS={};const C=FRS;try{spawnTick(x)}finally{FRS=null}G.eproj.length=G.hz.length=0;
 const n=G.boss,L=G.enemies;let f=0,fb=0;if(n){fb=foraGolpe(n.dmg);if(foraCai(Math.min(.6,(n.mega?.22:.06)*Math.max(0,fb-.5))))return x}
 f=foraMata(L,C);for(let i=0;i<L.length;i++){const e=L[i];if(e.dead||e.prop||e.zz)continue;killEnemy(e,'');if(G.over)return x}
 {const Q=G.later;G.later=[];for(const q of Q)if(!q.dead){q.f();if(G.over)return x}while(G.modal&&!G.over)foraEscolhe()}
 G.boss=null;cDead(L);foraJunta();p.hp=p.maxHp;supMais(x*.5);if((G.achT-=x)<=0){G.achT=6;achTick();misTick()}
 if(duro()){const r=pgRitmo(f);if(r>.6&&foraCai(1-Math.exp(-x/60*.5*(r-.6))))return x}
 if(f>.35)foraCai(1-Math.exp(-x/60*.055*Math.min(3,(f-.35)/.65)));return x}
// plays for at most ms milliseconds; true when there is nothing left to play
function foraAnda(ms){const F=FRA;if(!F)return true;if(F.g!==G||G.over){FRA=null;foraMao(false);return true}
 F.at=0;const lim=performance.now()+ms,alvo=(Date.now()-F.t0)/1000,L=LOW,M=MG,k=save.spd2?2:1,ci=save.cine;let n=0;FRQ=true;foraMao(true);LOW=true;MG=2;save.cine=false;
 try{while(F.v<alvo&&!G.over){if(G.modal){foraEscolhe();if(++n>4000)break;continue}++n;const pula=!document.hidden&&(F.real||0)>FORA_REAL&&(!G.modo||G.modo.id==='evento')&&!(G.dying>0)&&!G.p.down&&alvo-F.v>3;
   if(pula){const z=Math.min(FORA_SALTO,(alvo-F.v-2)*k);F.pulou=1;F.v+=foraSalto(z)/k;if((n&3)===0&&performance.now()>lim)break}
   else{const a=(n&7)===0||!F.at?performance.now():0;F.v+=foraPasso(F)/k;if(a){if(F.at)F.real=(F.real||0)+Math.min(50,a-F.at);F.at=a;if(a>lim)break}}}F.at=0}
 catch(e){if(ERRN++<5)console.error(e);F.err=(F.err||0)+1;F.v+=.05}
 finally{FRQ=false;LOW=L;MG=M;save.cine=ci;foraMao(false);if(ci===undefined)delete save.cine}
 if(!G.over&&performance.now()-(F.sv||F.r0||0)>4000){F.sv=performance.now();storeRun()}
 if(G.over||F.err>200){foraFim();return true}return F.v>=alvo}
function foraLimpa(){G.parts.length=0;G.nums.length=0;G.fx.length=0;G.toasts.length=0;G.banner=null;G.autoMsg=null;G.shake=G.flash=G.hurt=0}
const foraGanhos=F=>{const p=G.p,I=F.ini,L=[['Tempo',fmt(G.t-I.t)],['Níveis','+'+(p.lv-I.lv)],['Abates','+'+fmtN(G.kills-I.k)],['Chefes','+'+(G.bossK-I.b)],['Ouro','+'+fmtN(Math.max(0,G.gold-I.o))],['Itens','+'+(G.loot.length-I.i)]];return'<div class="grid tight">'+L.map(q=>`<div class="stat"><span>${q[0]}</span><b class="gold">${q[1]}</b></div>`).join('')+'</div>'};
// ----- coming back -----
function foraVolta(){if(!FRA||FRA.mostra)return;if(FRA.g!==G||G.over){FRA=null;return}last=performance.now();const falta=(Date.now()-FRA.t0)/1000-FRA.v;FRA.fora=(Date.now()-FRA.t0)/1000;
 if(FRA.fora<FORA_MIN&&!FRA.volta){while(!foraAnda(400)&&falta<FORA_MIN);if(FRA){FRA=null;G.p.inv=Math.max(G.p.inv,1.2);foraLimpa();storeRun()}return}
 FRA.mostra=true;FRA.r0=performance.now();FRA.v0=FRA.v;
 // almost always everything fits here, before anything is drawn. The panel is for the tower and the boss rush, which are really fought to the end
 if(foraAnda(1500)){if(FRA)foraVivo();return}foraPinta();$('fora').classList.add('on')}
function foraPinta(){const F=FRA,al=(Date.now()-F.t0)/1000,k=Math.min(1,F.v/Math.max(.1,al)),rit=(F.v-F.v0)/Math.max(.2,(performance.now()-F.r0)/1000),fal=(al-F.v)/Math.max(.5,rit-1);
 $('forat').textContent='A partida continuou';$('forai').innerHTML=`<p class="sub">Você ficou fora ${foraTx(al)}. Jogando esse tempo agora...</p><div class="fora-b"><i style="width:${(k*100).toFixed(1)}%"></i><b>${foraTx(F.v)} de ${foraTx(al)}</b></div><p class="note">${performance.now()-F.r0<1500?'&nbsp;':'Falta no máximo '+foraTx(Math.max(1,fal))+(fal>60?'. Pode ser menos, se o herói cair antes.':'')}${F.v>FORA_CANSA?'<br>Mais de 40 minutos fora: os monstros batem mais forte a cada minuto.':''}</p><div class="fora-v"><span>Vida</span><div class="fora-b hp"><i style="width:${clamp(G.p.hp/G.p.maxHp*100,0,100).toFixed(0)}%"></i></div></div>`+foraGanhos(F);
 if(!F.bt){F.bt=1;$('forab').innerHTML='<button data-fo="para">Parar aqui e assumir</button>'}}
function foraVivo(){const F=FRA,p=G.p;FRA=null;foraLimpa();$('fora').classList.remove('on');last=performance.now();p.inv=Math.max(p.inv,2.5);if(F.pulou)p.hp=p.maxHp;storeRun();
 // no question asked: the match is already going on, with the gains in a strip that leaves by itself
 const I=F.ini,e=$('foraf'),q=(v,t)=>v>0?`<span><b>+${fmtN(v)}</b> ${t}</span>`:'';e.innerHTML=`<b>${foraTx(F.fora)} fora</b>`+q(p.lv-I.lv,'níveis')+q(G.kills-I.k,'abates')+q(G.bossK-I.b,'chefes')+q(Math.round(G.gold-I.o),'ouro')+q(G.loot.length-I.i,'itens');e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(foraFT);foraFT=setTimeout(()=>e.classList.remove('on'),7000);processQueue()}
let foraFT=0;
// the hero fell while away: the usual end screen, with when it happened
function foraFim(){const F=FRA;FRA=null;$('fora').classList.remove('on');if(!F)return;if(!G.over){foraLimpa();return}const q=document.createElement('p');q.className='sub fora-f';q.innerHTML=`Enquanto você estava fora, o herói lutou mais <b>${foraTx(F.v)}</b> e a partida acabou às <b>${foraHora(F.t0+F.v*1000)}</b>.${F.v>FORA_CANSA?' Depois de 40 minutos fora, os monstros batem mais forte a cada minuto.':''}`;$('endi').prepend(q);if(document.hidden){FTIT=document.title;document.title='Fim da partida · '+FTIT}}
let FTIT='';
$('forab').addEventListener('click',e=>{const b=e.target.closest('[data-fo]');if(!b)return;const a=b.dataset.fo;if(a==='para'){if(FRA){FRA.fora=(Date.now()-FRA.t0)/1000;foraVivo()}return}$('fora').classList.remove('on');last=performance.now();if(a==='sai')sairJogo();else{G.paused=false;storeRun();banner('Partida retomada!');processQueue()}});
// Esc, P and the exit button wait while the panel is open
{const f=togglePause;togglePause=()=>{if($('fora').classList.contains('on')){const b=$('forab').querySelector('[data-fo=vai]');if(b)b.click();return}f()};const s=sairPede;sairPede=()=>{if(!$('fora').classList.contains('on'))s()}}
// one step of the panel per frame; the fight is drawn now and then behind it, without the spells so that nothing flashes
function foraQuadro(){if(!FRA||!FRA.mostra)return false;if(foraAnda(85)){if(FRA)foraVivo();return false}const n=performance.now();if(!(n-FRA.pt<160)){FRA.pt=n;foraPinta()}if(!(n-FRA.pr<1100)){FRA.pr=n;const M=MG,L=LOW,X=G.fx;MG=2;LOW=true;G.fx=[];G.nums.length=0;try{render(0)}finally{MG=M;LOW=L;G.fx=X}}return false}
setInterval(()=>{if(document.hidden&&FRA)foraAnda(350)},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(FTIT){document.title=FTIT;FTIT=''}foraVolta()});addEventListener('pageshow',()=>{if(!document.hidden)foraVolta()});
// a match found on opening the game: when it was not paused, it goes on from the moment it was left
function foraRetoma(s){resumeRun(s);if(!foraLig()||s.pz||!s.fz||s.winModal||!G||G.over)return false;const d=(Date.now()-s.fz)/1000;if(!(d>1))return false;foraIni(s.fz);FRA.volta=1;foraVolta();return true}
function foraAbre(){if(G||ctTrava())return;const s=loadRunSnap();if(s&&!s.pz&&s.fz&&!s.winModal&&foraLig())foraRetoma(s)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-op=fora]');if(!b)return;save.fora=save.fora===0?1:0;persist();optPinta();sfx('coin')});
