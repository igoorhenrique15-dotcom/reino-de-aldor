// ================= DANGER: what makes the last places hard =================
// It holds in the three last places, always, everywhere from Tormento 1 on, and in the endless part of any match after PGF seconds, growing with time.
// A strong hero clears the horde before it arrives, so there the danger comes to him:
//  any hit takes at least a part of the life · the announced attacks of a boss catch whoever stayed inside, with no luck and no armour · the ground itself attacks, more and
//  more often · every elite is an executioner too, and marks the ground under the hero · the bosses rest less between two attacks.
const PGF=1500,pMinDe=(id,d)=>Math.max(MAPS[id].pmin||0,d>=DTOR?Math.min(.05,.014+.009*(d-DTOR)):0),pgFim=()=>G.endless?Math.max(0,G.t-PGF):0;
const pMin=()=>!G||G.modo&&G.modo.id!=='evento'?0:Math.min(.11,pMinDe(G.map,G.dif)+Math.min(.06,pgFim()/300*.006)),duro=()=>pMin()>0;
// G.dor: how many lives were lost so far in the match · G.mnv: the least life he had, 0 when he had to come back
{const f=hurtPlayer;hurtPlayer=(v,c)=>{const k=pMin(),p=G.p,h=p.hp,r=p.revives+p.fenix;f(k&&!c&&v>0?Math.max(v,dorMin(k*(G.boss?1.5:1),v)):v,c);if(G.p===p&&!COS){const u=p.revives+p.fenix<r,q=u?1+h/p.maxHp:(h-p.hp)/p.maxHp;if(q>0){G.dor=(G.dor||0)+q;G.mnv=Math.min(G.mnv==null?1:G.mnv,u?0:Math.max(0,p.hp)/p.maxHp)}}}}
// ----- bosses -----
const pBoss=()=>F2P()*.62,dRest=()=>duro()?.66:1;
{const f=hzC;hzC=(e,x,y,R,t,o)=>f(e,x,y,R,t,e.boss&&duro()&&!(o&&o.pc)?Object.assign({},o,{pc:pBoss()}):o)}
{const f=beamHit;beamHit=(e,L,w)=>{if(!e.boss||!duro())return f(e,L,w);const s=e.sd;e.sd=dorMin(pBoss(),s*1.5)/1.5;try{f(e,L,w)}finally{e.sd=s}}}
// ----- elites -----
POD.carrasco=['Carrasco','#ff5468'];
const podK=()=>Object.keys(POD).filter(k=>k!=='carrasco');
{const f=spawnElite;spawnElite=at=>{const e=f(at);if(e&&duro()){e.pod=(e.pod||[]).concat('carrasco');e.pt=.9+Math.random()*1.4}return e}}
// two marks: one on the hero, the other where he is going
function carMarca(e,d){if(d>640)return;const q=passoDe(G.p,62),o={pc:.07+.012*Math.min(8,G.dif),v:'sangue',col:POD.carrasco[1]},E={sd:rgRaw(),col:o.col};e.at=.5;hzC(E,G.p.x,G.p.y,54,.95,o);hzC(E,G.p.x+(q[0]||rnd(-70,70)),G.p.y+(q[1]||rnd(-60,60)),54,1.3,o)}
// ----- the ground -----
// a/b: seconds between two attacks at the start and at 15 minutes · pc: part of the life · f: how it comes (corte lines, queda things that fall one after the other, misto both)
const PERG={[HOSP]:{a:6,b:2.3,pc:.1,f:'corte',c:'#9ff4ff',v:'bisturi'},[MALL]:{a:5.6,b:2.1,pc:.11,f:'queda',c:'#ff9ae0',v:'luz'},[TRONO]:{a:5.2,b:1.9,pc:.12,f:'misto',c:'#ff6a1a',v:'fogo'}};
const PGV=['semente','fogo','alma','gelo','semente','fogo','agua','petala','veneno','sangue','bomba','luz','agua','sangue','alma'];
let pgN=-1,pgD=-1,pgP=null;
function pgDe(){if(G.modo&&G.modo.id!=='evento')return null;if(pgN===G.map&&pgD===G.dif)return pgP;pgN=G.map;pgD=G.dif;const P=PERG[G.map],k=G.dif-DTOR;
 if(P)return pgP=Object.assign({},P,{pc:Math.min(.2,P.pc*(1+.07*G.dif))});const r=RAINV[PGV[G.map]]||RAINV.fogo;return pgP={so:k<0,a:k<0?8.5:Math.max(5,9-k*.6),b:k<0?3.6:Math.max(2.2,4.4-k*.35),pc:k<0?.07:Math.min(.18,.085+.014*k),f:k>1?'misto':'queda',c:r[0],v:r[1]}}
// 0 at the start, 1 at 15 minutes, 1.35 from 20 on; where only the endless part attacks it starts counting there
const pgK=P=>P.so?Math.min(1.35,pgFim()/1200):Math.min(1.35,G.t/900);
function pgPasso(dt){const P=pgDe(),p=G.p,b=G.boss;G.luta=(G.luta||0)+dt;if(!P||p.down||G.t<22||P.so&&!pgFim()||FRA&&FRA.k>1.05||b&&b.f2t>0)return;if(P.so&&!G.pgAv){G.pgAv=1;G.pgT=4;banner('O próprio lugar começou a atacar!');sfx('boss')}if((G.pgT=(G.pgT==null?2:G.pgT)-dt)>0)return;
 const k=pgK(P),z=pgFim(),E={sd:rgRaw(),col:P.c,x:p.x,y:p.y},o={loc:1,pc:Math.min(.34,P.pc*(1+z/2400)),v:P.v,col:P.c};G.pgT=Math.max(1.3,(P.a+(P.b-P.a)*Math.min(1,k))/(1+z/3600))*rnd(.8,1.2)*(b?1.35:1);
 const f=P.f==='misto'?(Math.random()<.5?'corte':'queda'):P.f,q=passoDe(p,34);
 if(f==='corte'){const n=1+Math.floor(k*2.6+Math.random()*.9),a=Math.random()*TAU,m=Math.floor(Math.random()*n);for(let i=0;i<n;i++){const s=(i-m)*96+rnd(-16,16);hzL(E,p.x+q[0]-Math.sin(a)*s,p.y+q[1]+Math.cos(a)*s,a,1300,17,1.05,o)}if(k>.5&&Math.random()<.5)hzL(E,p.x+q[0],p.y+q[1],a+Math.PI/2,1300,17,1.45,o)}
 else{const n=2+Math.floor(k*3+Math.random());for(let i=0;i<n;i++)G.later.push({t:.02+i*.36,f(){const p=G.p;if(p.down||G.over)return;const q=passoDe(p,i?44:18);hzC(E,p.x+q[0]+rnd(-14,14),p.y+q[1]+rnd(-12,12),60+k*12,1,o)}})}}
// ----- horde and lives -----
const revMax=id=>MAPS[id]&&MAPS[id].rev;
const pgD0=()=>{const M=MAPS[G.map];if(M.hor&&(!G.modo||G.modo.id==='evento')&&!G.D.pg)G.D=Object.assign({},G.D,{pg:1,sp:G.D.sp*M.hor,el:G.D.el*.82})};
let PGS=null;// the saved match being opened
{const f=newRun;newRun=function(c){f(c);const p=G&&G.p,m=revMax(G.map);if(!p)return;if(PGS){G.dor=PGS.dor||0;G.luta=PGS.luta||0;G.mnv=PGS.mnv;G.salto=PGS.mnv==null&&PGS.dor!==0||PGS.salto?1:0}pgD0();if(RESU||!m||G.modo&&G.modo.id!=='evento')return;p.revives=Math.min(p.revives,Math.max(0,m-(p.fenix?1:0)))}}
{const f=resumeRun;resumeRun=function(s){PGS=s;try{return f(s)}finally{PGS=null;if(G)pgD0()}}}
{const f=snapRun;snapRun=function(){const s=f();if(s){s.dor=+(G.dor||0).toFixed(2);s.luta=Math.round(G.luta||0);if(G.mnv!=null)s.mnv=+G.mnv.toFixed(3);if(G.salto)s.salto=1}return s}}
{const f=mkEnemy;mkEnemy=(ty,x,y)=>{const e=f(ty,x,y),v=MAPS[G.map].vel;if(v&&!G.modo)e.spd*=v;return e}}
// ----- steps of the ladder -----
// Winning opens the next difficulty. Whoever wins with life to spare opens up to four at once, and everything whose recommended power the hero already has is open too.
const facilN=()=>{const m=G.mnv==null?1:G.mnv;return G.salto||G.modo?1:m>.6?4:m>.38?3:m>.18?2:1};
{const f=killEnemy;killEnemy=function(e){const w=G.won,r=f.apply(this,arguments);if(G&&G.won&&!w&&e&&e.fin){const n=facilN(),q=G.dif+n;if(n>1&&(save.dw[G.map]||0)<q){save.dw[G.map]=q;G.newDif=q;G.pulou=n;persist()}}return r}}
let DPK='',DPV={};
function difPoder(id){const pw=heroPow(save.sel),k=save.sel+'|'+Math.round(pw);if(k!==DPK){DPK=k;DPV={}}if(DPV[id]==null){let d=0;while(d<60&&recPow(id,d+1)<=pw)d++;DPV[id]=d}return DPV[id]}
{const f=difMax;difMax=id=>{const a=f(id);if(!MAPS[id]||MAPS[id].esp&&!a)return a;try{return Math.max(a,difPoder(id))}catch(e){return a}}}
// How many lives a minute this hero loses here, for the quick count of the away mode: what he lost while really fighting, and it grows with the time since then.
const pgRitmo=f=>{const L=G.luta||0,r=L>90?(G.dor||0)/L*60:.22+f*2;return r*(1+Math.max(0,G.t-L)/900)};
// ----- the card of the place says it -----
const pgHtml=(id,d)=>{const k=pMinDe(id,d),m=revMax(id);if(!k)return'';return`<div class="rgr pgr" style="--c:#ff7a8a">${img('x:caveira')}<span><b>Lugar perigoso</b><small>Cada golpe tira no mínimo ${String(+(k*100).toFixed(1)).replace('.',',')}% da vida. O chão e as elites atacam onde você pisa.${m?` Só dá para renascer ${m} vezes.`:''}</small></span></div>`};
drawMap=(f=>function(){f.apply(this,arguments);const h=$('wsel').querySelector('.dfi');if(h)h.insertAdjacentHTML('beforebegin',pgHtml(wsel,wdif));const n=$('wsel').querySelector('.pgn');if(n)n.textContent=`Vença aqui para abrir ${difOf(difMax(wsel)+1).n}. Vencer com folga abre até 4 de uma vez.`})(drawMap);
