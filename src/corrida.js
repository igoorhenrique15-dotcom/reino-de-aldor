// ================= CORRIDA DE CHEFES (boss rush) =================
// One boss after another, without the horde. The hero gets a whole build at the start; between two bosses there is a short
// rest, two levels and a blessing. The clock only runs while a boss is alive. Every bit of state is in G.modo:
//   r rush · k bosses beaten · i0 first boss (endless) · t clock · f phase · w wait · q falls · rv revives left · op blessings on offer
//   ms spells made stronger · bar shield at the start of a fight · sd seed (endless) · fim result already paid
// pw = power that gives a fair fight, measured with the auto game · tp = seconds for 2 and 3 stars
// Strength: s = position in the journey of the places (0 = first place, 11 = last; it goes on past the last one)
const CORR={
 bronze:{n:'Bronze',c:'#e8a066',L:50,s:[2.4,4.4],pw:1800,b:['b_gosma','b_caranguejo','b_salamandra','b_golem','b_tubarao','b_lagarto'],tp:[200,150],v:1,fv:3,pr:30,it:2,ab:()=>corVit()>0,abt:'Vença em qualquer lugar para abrir'},
 prata:{n:'Prata',c:'#cfdcf0',L:52,s:[5.8,8.1],pw:8000,b:['b_raiju','b_mimico','b_basilisco','b_gigante','b_shogun','b_vampiro','b_hidra','b_dragaogelo'],tp:[300,225],v:1.5,fv:5,pr:50,it:3,ab:()=>corRec('bronze').v>0,abt:'Termine a Corrida Bronze para abrir'},
 ouro:{n:'Ouro',c:'#ffd24a',L:54,s:[10.5,13.2],pw:45000,b:['b_cao','b_cogumelo','b_aranhamec','b_golemlava','b_esfinge','b_espantalho','b_condessa','b_jugger','b_demonio','b_serafim'],tp:[400,285],v:2,fv:8,pr:80,it:3,ab:()=>corRec('prata').v>0,abt:'Termine a Corrida Prata para abrir'},
 diamante:{n:'Diamante',c:'#8ff0ff',L:58,s:[15,19],pw:230000,x:1,b:['b_dragao','b_leviata','b_farao','b_seda','b_lich','b_ente','b_bruxagelo','b_sombra','b_dragaonegro','b_titamec','b_imp','b_arcanjo'],tp:[520,390],v:2.5,fv:12,pr:120,it:4,ab:()=>corRec('ouro').v>0,abt:'Termine a Corrida Ouro para abrir'},
 fim:{n:'Sem fim',c:'#c88aff',L:50,s:[1,0],pw:2500,v:1,ab:()=>corRec('prata').v>0,abt:'Termine a Corrida Prata para abrir'}};
const CORB=Object.keys(CORR).filter(k=>CORR[k].b),CORV=8,CORM='Medalhas de Caçador';
const corS=()=>{const S=save.corr||(save.corr={});for(const k of['r','h'])if(!S[k]||typeof S[k]!=='object')S[k]={};S.m=Math.max(0,S.m|0);S.tot=Math.max(S.tot|0,S.m);return S};
const corRec=r=>{const R=((save.corr||{}).r||{})[r]||{};return{v:R.v|0,s:R.s|0,q:R.q|0,n:R.n|0,b:R.b||{},vc:R.vc||{}}};
const corVit=()=>Object.values(save.dw||{}).filter(v=>v>0).length;
// where each boss lives and its position there (secret ones count as the sixth)
const CORO={};MAPS.forEach((M,i)=>{M.bosses.forEach((b,j)=>{CORO[b]=[i,j]});CORO[M.sec]=[i,5]});CORO.mega=[9,9];
const corInt=(k,s)=>{const L=MORD.map(i=>MAPS[i][k]),a=clamp(Math.floor(s),0,10),f=clamp(s,0,11)-a;return L[a]*Math.pow(L[a+1]/L[a],f)};
const corMul=s=>corInt('mult',s)*(1.5+.16*Math.min(s,11))*Math.pow(1.42,Math.max(0,s-11)),corDm=s=>corInt('dm',s)*Math.pow(1.12,Math.max(0,s-11)),corLoot=s=>corInt('loot',s)*Math.pow(1.05,Math.max(0,s-11));
const corPos=(r,i)=>r==='fim'?1+i*.3+i*i*.012:CORR[r].s[0]+(CORR[r].s[1]-CORR[r].s[0])*i/(CORR[r].b.length-1);
// endless: laps of 8 bosses: one of each strength, then a secret one, then another secret or, on every second lap, Vorath
function corChave(m,i){if(m.r!=='fim')return CORR[m.r].b[i];const v=Math.floor(i/CORV),j=i%CORV,P=MAPS.filter(M=>!M.esp).map((M,q)=>[hsh(m.sd+q*7919,(v>>1)*31+5),q]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 if(j<6)return MAPS[P[j+(v%2)*6]].bosses[j];if(j===7&&v%2)return'mega';return MAPS[P[(v%2)*2+j-6]].sec}
const corTot=m=>m.r==='fim'?0:CORR[m.r].b.length;
const corHP=15000;
function corForca(m){const i=m.k,k=corChave(m,i),B=BOSS[k],s=corPos(m.r,i),n=m.r==='fim'?i%CORV:i,bi=CORO[k][1],av=[2250,4150,5800,8900,12600,24500][Math.min(5,bi)];
 return{k,s,bi,mega:!!B.mega,hp:corHP*(m.r==='fim'?1:1.3)*(1+.09*n)*corMul(s)*clamp(B.mega?2.6:B.sec?1.2:B.hp/av,.85,2.6),t:Math.min(6,2.6+n*.3),dm:corDm(s)*(B.mega?1.25:1),mul:corMul(s)}}
// no single blow takes a whole life here: 60% of it at most, more when the boss loses its patience
const corTeto=v=>Math.min(v,Math.ceil(G.p.maxHp*Math.min(1.2,.6+.15*(G.modo.fr||0)+(G.modo.r==='fim'?.02*G.modo.k:0))));
const corPod=r=>CORR[r].pw;
const corTp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const corEst=(r,t)=>{const T=CORR[r].tp;return!T?0:t<=T[1]?3:t<=T[0]?2:1};

// ----- blessings between two bosses -----
const corFrc=()=>{const p=G.p;let b=null,v=-1;for(const id in p.weapons){const d=G.dmgBy[id]||0;if(d>v&&!SUMSRC[id]){v=d;b=id}}return b||CLASSES[p.cls].arma};
const CORD={
 vida:{n:'Descanso',ic:'x:cura',t:()=>'Cura toda a vida e dá +10% de vida',f(p){p.maxHpMul+=.1;recalcHp();p.hp=p.maxHp},w:p=>p.hp<p.maxHp*.5?9:2},
 forca:{n:'Lâmina Afiada',ic:'ps:forca',t:()=>'+15% de dano',f(p){p.dmgMul*=1.15},w:()=>5},
 faro:{n:'Faro de Caçador',ic:'x:caveira',t:()=>'+18% de dano em chefes',f(p){p.bossMul*=1.18},w:()=>5.5},
 pressa:{n:'Mãos Rápidas',ic:'ps:agilidade',t:()=>'Magias recarregam 9% mais rápido',f(p){p.cdMul*=.91},w:()=>4.5},
 magia:{n:'Magia em Alta',ic:()=>'sk:'+corFrc(),t:()=>SK[corFrc()].nome+' causa +35% de dano',f(p,m){const k=corFrc();(m.ms=m.ms||{})[k]=(m.ms[k]||1)*1.35;G.ms[k]=(G.ms[k]||1)*1.35},w:()=>4.6},
 crit:{n:'Olho Certeiro',ic:'ps:precisao',t:()=>'+7% de crítico e +25% de dano crítico',f(p){p.crit+=.07;p.critD+=.25},w:()=>4.4},
 escudo:{n:'Guarda do Caçador',ic:'x:escudo',t:m=>'Começa cada luta com uma barreira de '+(m.bar+1)*20+'% da vida',f(p,m){m.bar++},w:p=>p.hp<p.maxHp*.7?5:3.5},
 pele:{n:'Pele Dura',ic:'ps:armadura',t:()=>'Recebe 8% menos dano',f(p){p.dr=1-(1-p.dr)*.92},w:()=>3.6},
 folego:{n:'Segundo Fôlego',ic:'ps:regen',t:()=>'Recupera mais 0,5% da vida por segundo',f(p){p.regen+=p.maxHp*.005},w:()=>3.4},
 estudo:{n:'Estudo Rápido',ic:'x:estrela',t:()=>'Sobe 3 níveis agora',f(){corNivel(3)},w:()=>4.8},
 feras:{n:'Fúria da Matilha',ic:'ps:dominio',t:()=>'+30% de dano de pets e invocações',f(p){p.petMul*=1.3},ok:p=>G.pets.length>0||Object.keys(p.weapons).some(k=>SUMSRC[k]),w:p=>Object.keys(p.weapons).some(k=>SUMSRC[k])?4.7:2},
 pacto:{n:'Pacto de Risco',ic:'x:altf',t:()=>'+30% de dano, mas -12% de vida',f(p){p.dmgMul*=1.3;p.maxHpMul*=.88;recalcHp();p.hp=Math.min(p.hp,p.maxHp)},w:p=>p.hp>p.maxHp*.8?4:1},
 chance:{n:'Segunda Chance',ic:'ps:vitalidade',t:()=>'Você pode cair mais uma vez',f(p,m){p.revives++;m.rv++;m.ch=1},ok:(p,m)=>!m.ch,rar:.35,w:()=>6}};
function corSorteia(){const p=G.p,m=G.modo,o=[];for(const k of shuffle(Object.keys(CORD))){const D=CORD[k];if(D.ok&&!D.ok(p,m)||D.rar&&Math.random()>D.rar)continue;o.push(k);if(o.length>2)break}
 // someone who is badly hurt always gets the chance to rest
 if(p.hp<p.maxHp*.4&&!o.includes('vida'))o[2]='vida';return o}
const corIc=D=>typeof D.ic==='function'?D.ic():D.ic;
function corBencao(k){const m=G.modo,p=G.p,D=CORD[k];if(!D)return;D.f(p,m);G.toasts.push({h:'Bênção',t:D.n,ic:corIc(D),life:2.4,max:2.4});sfx('evo');fx('ring',p.x,p.y,150,.6,'#ffe08a');m.op=null;corMuda()}
function corAbre(){const m=G.modo,p=G.p;if(!m.op)m.op=corSorteia();
 if(save.auto||save.autoGame){let b=m.op[0],s=-1;for(const k of m.op){const v=CORD[k].w(p)+Math.random()*2;if(v>s){s=v;b=k}}return corBencao(b)}
 const nx=corChave(m,m.k),B=BOSS[nx],T=corTot(m);G.modal='cor';$('lvlt').textContent='Escolha uma bênção';$('lvln').textContent=corTp(m.t);$('lvls').textContent='Vale até o fim da corrida. A luta começa logo depois.';
 $('lvlo').innerHTML=`<div class="cor-px"><canvas data-p="boss:${nx}"></canvas><span><small>Próximo · Chefe ${m.k+1}${T?' de '+T:''}</small><b>${B.n}</b><small>${MAPS[CORO[nx][0]].nome}</small></span></div>`+m.op.map((k,i)=>{const D=CORD[k];return`<button class="opt" data-cor="${k}">${img(corIc(D))}<span><b>${D.n}</b><small>${D.t(m)}</small></span></button>`}).join('');
 $('lvl').classList.toggle('pc',PCK);$('lvl').classList.remove('mp');$('lvl').classList.add('on');bindPortraits($('lvl'));sfx('lvl')}
function corEscolhe(k){$('lvl').classList.remove('on');G.modal=null;corBencao(k);processQueue()}
$('lvlo').addEventListener('click',e=>{if(!G||G.modal!=='cor')return;e.stopImmediatePropagation();const b=e.target.closest('[data-cor]');if(b)corEscolhe(b.dataset.cor)},true);
addEventListener('keydown',e=>{if(G&&G.modal==='cor'&&/^[1-3]$/.test(e.key)&&G.modo&&G.modo.op&&G.modo.op[+e.key-1])corEscolhe(G.modo.op[+e.key-1])});

// ----- the match -----
function corNivel(n){const p=G.p;for(let i=0;i<n;i++)gainXp((p.next-p.xp)/p.xpMul/(p.buff.sabio>0?1.6:1)+.001)}
// the whole build at once: the same choices of the AUTO button, following the focus; the last ones are left to the player
function corMonta(){const p=G.p,m=G.modo,L=CORR[m.r].L+Math.min(16,m.i0),ev=save.st.evo,em=save.st.evomax;const mu=save.mute;save.mute=true;
 try{for(let i=1;i<L-5;i++){const o=rollOptions();let b=o[0],s=-1;for(const x of o){const v=scoreOpt(x);if(v>s){s=v;b=x}}applyOpt(b)}}finally{save.mute=mu}
 // these evolutions were a gift: they do not count for the achievements
 if(ev==null)delete save.st.evo;else save.st.evo=ev;if(em==null)delete save.st.evomax;else save.st.evomax=em;G.evo=0;
 p.lv=L;p.xp=0;p.next=Math.floor(6+L*5+Math.pow(L,1.9));G.gold=0;G.flash=.5;
 if(m.i0){p.bk=m.i0;p.maxHpMul+=.1*m.i0}p.maxHpMul*=Math.pow(165/CLASSES[p.cls].hp,.8);/* alone against bosses the frail classes get closer to the others */recalcHp();p.hp=p.maxHp;m.rv=p.revives+p.fenix;m.f='pausa';m.w=3;
 banner('Montagem pronta: nível '+L);fx('ring',p.x,p.y,190,.7,'#ffe08a');evCheck();for(let i=0;i<5;i++)G.queue.push('lv');corLugar();processQueue()}
// the place of the next boss, the strength of the items and the mark where it will come out
function corLugar(){const m=G.modo,F=corForca(m);G.map=F.mega?G.map:CORO[F.k][0];G.lv=Math.min(F.s,11)/2+Math.max(0,F.s-11)*.35;corMarca()}
function corMarca(){const p=G.p,m=G.modo;let x=p.x,y=p.y-250;for(let i=0;i<12;i++){const a=-Math.PI/2+(i%2?1:-1)*i*.26,X=p.x+Math.cos(a)*260,Y=p.y+Math.sin(a)*230;if(!liqAt(X,Y)){x=X;y=Y;break}}G.rift={x,y,t:G.t+m.w}}
function corMuda(){const m=G.modo,p=G.p,a=G.map;for(const k of['ez','hz','eproj','corpses','gems'])G[k].length=0;for(const e of G.enemies)if(!e.boss)e.dead=true;
 m.f='pausa';m.w=3.2;const F=corForca(m);if(!F.mega&&CORO[F.k][0]!==a){const dx=-p.x,dy=-p.y;p.x=p.y=0;for(const o of G.pets.concat(G.allies)){o.x+=dx;o.y+=dy}for(const k of['proj','zones','traps','fx','parts','nums'])G[k].length=0;G.flash=Math.max(G.flash,.8);sfx('holy')}
 corLugar();banner((F.mega?'':MAPS[G.map].nome+': ')+BOSS[F.k].n)}
function corVem(){const m=G.modo,F=corForca(m),R=G.rift||{x:G.p.x,y:G.p.y-240};G.rift=null;spawnBoss(F.k,Math.min(5,F.bi),1,{x:R.x,y:R.y});const e=G.boss;
 e.hp=e.max=F.hp;e.bud=F.hp*(F.mega?.01:.04);e.dmg=(16+F.t*8)*F.dm;e.sd=(11+F.t*5.5)*F.dm;e.fin=0;if(CORR[m.r].x||m.r==='fim'&&m.k>=CORV*2){e.rgA=.5;if(!F.mega)e.mv=BOSS[F.k].mv.concat(pick(XMV.filter(v=>!e.mv.includes(v))))}
 if(F.mega){e.x=G.p.x;e.y=G.p.y-300}m.f='luta';m.fr=0;m.ag=0;G.eliteT=1e9;if(m.bar)giveBarrier(G.p.maxHp*.2*m.bar,30)}
// few drops: per minute about the same as in a normal match (killBoss leaves chest, 2 or more items, coins, card and egg)
function corEspolio(e){const p=G.p,m=G.modo,F=corForca(m),L=corLoot(F.s)*p.luck,I=G.items,cd=I.find(i=>i.k==='card'&&i.ct===e.type),ov=I.find(i=>i.k==='ovo');I.length=0;const put=o=>I.push(Object.assign({x:e.x+rnd(-40,40),y:e.y+rnd(-30,30),mag:true},o));
 put({k:'equip',bo:e.type,rar:rollRar([0,40/L,45,15*L*.6,.8*L*Math.sqrt(L)*.35])});for(let i=0;i<12;i++)put({k:'moeda',v:5+Math.round(G.lv*2)});
 if(cd&&!e.mega&&Math.random()<.3)put({k:'card',ct:cd.ct});if(ov&&!e.sec&&Math.random()<.3)put({k:'ovo',pet:ov.pet})}
const corMapa=()=>{const m=G.modo,a=m.i0,s=corPos(m.r,Math.max(a,(a+m.k)/2));return{nome:'Corrida '+CORR[m.r].n,lv:Math.min(5.5,s/2),loot:Math.min(6,corLoot(s))}};
// medals of the match; the first time something is done pays much more
function corPremio(m,win){const S=corS(),R=S.r[m.r]||(S.r[m.r]={}),D=CORR[m.r],n=m.k-m.i0,L=[],cls=G.p.cls,add=(t,v)=>{v=Math.floor(v);if(v>0)L.push([t,v])};let it=null;
 if(m.r==='fim'){let v=0;for(let i=m.i0;i<m.k;i++)v+=1+Math.floor(i/CORV)*.5+(corChave(m,i)==='mega'?6:0);add(n+(n===1?' chefe':' chefes'),v);if(m.k>(R.n|0)&&n>0){add('Novo recorde',m.k-(R.n|0));m.nr=1;R.nb=cls}}
 else{add(n+(n===1?' chefe':' chefes'),n*D.v);if(win){const e=corEst(m.r,m.t),b=R.b||(R.b={}),t=Math.round(m.t*10)/10,ti=CORB.indexOf(m.r)+1;m.e=e;add('Corrida completa',D.fv);
  if(!R.v){add('Primeira vez',D.pr);it=genItem(D.it,{cls,tier:G.lv})}if(e>(R.s|0)&&e>1){add(e+' estrelas',(e-Math.max(1,R.s|0))*5*ti);}R.s=Math.max(R.s|0,e);
  if(!m.q){if(!R.q)add('Sem cair',8*ti);R.q=1}R.v=(R.v|0)+1;(R.vc=R.vc||{})[cls]=1;if(!b[cls]||t<b[cls]){m.nr=b[cls]?1:2;b[cls]=t}}}
 R.n=Math.max(R.n|0,m.k);const tot=L.reduce((a,x)=>a+x[1],0);S.m+=tot;S.tot+=tot;if(it){save.inv.push(it);m.it=it.id}persist();return{L,tot,it}}
const corStar=(n,g)=>`<span class="cor-st${g?' g':''}">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}">★</i>`).join('')}</span>`;
MODOS.push({id:'corrida',n:'Corrida de Chefes',ic:'x:cor_ouro',ord:2,d:()=>corVit()?'Um chefe atrás do outro, contra o relógio':'Vença em qualquer lugar para abrir',badge:()=>corVit()&&!corRec('bronze').n?1:'',abre(){corTab='c';corSel='';corTela()},
 ini(){const m=G.modo;Object.assign(m,{k:m.i0|0,i0:m.i0|0,t:0,f:'job',w:0,q:0,rv:0,bar:0,sd:Math.floor(Math.random()*1e6)});G.hint=0;G.lmT=1e9;G.map=m.r==='fim'?G.map:CORO[corChave(m,m.k)][0];G.queue=['job'];processQueue()},
 volta(){const m=G.modo;G.queue=G.queue.filter(q=>q!=='cor');G.lmT=1e9;for(const k in m.ms||{})G.ms[k]=(G.ms[k]||1)*m.ms[k];G.boss=null;if(m.f==='luta'){m.f='pausa';m.w=2.5}if(m.f==='saque')m.w=.3;if(m.f==='pausa'){m.w=Math.max(m.w,2.5);corLugar()}},
 spawn(dt){const m=G.modo,p=G.p,b=G.boss;G.lmT=1e9;
  for(const e of G.enemies)if(!e.boss&&!e.prop&&!e.cz){e.cz=1;const F=corForca(m),M=MON[e.type];e.hp=e.max=M.hp*5*F.mul/1.6;e.dmg=M.dmg*F.dm*1.2;e.xp=0}
  const v=p.revives+p.fenix;if(m.f!=='job'){if(v<m.rv)m.q+=m.rv-v;m.rv=v}
  if(m.f==='job'){if(p.job)return corMonta();if(!G.modal&&!G.queue.includes('job')){G.queue.unshift('job');processQueue()}return}
  if(m.f==='pausa'){if((m.w-=dt)<=0)corVem();return}
  if(m.f==='saque'){if((m.w-=dt)<=0)corAbre();return}
  if(m.f==='fim'){if((m.w-=dt)<=0)endRun();return}
  if(m.f==='luta'){if(!b||b.dead){m.f='pausa';m.w=2;corLugar();return}m.t+=dt;m.ag+=dt;
   // nobody runs away forever: the boss comes closer, and after a while it gets furious
   const d=Math.hypot(b.x-p.x,b.y-p.y);if(d>640&&b.mode==='walk'){const a=Math.atan2(b.y-p.y,b.x-p.x);b.x=p.x+Math.cos(a)*330;b.y=p.y+Math.sin(a)*330;puff(b.x,b.y-20,b.col,60,.5);fx('ring',b.x,b.y,90,.45,b.col)}
   if(!b.mega){const n=Math.floor((m.ag-60)/14);if(n>=0&&n+1>m.fr){m.fr=n+1;b.dmg*=1.3;b.sd*=1.3;banner(m.fr===1?b.nome+' perdeu a paciência!':'O chefe bate cada vez mais forte!');fx('ring',b.x,b.y,170,.6,'#ff4a3a');sfx('boss')}}}},
 chefe(e){const m=G.modo,p=G.p;G.later.pop();corEspolio(e);m.k++;G.bossK=0;G.nextBoss=0;
  // secret bosses and Vorath still have to be found in the places: they do not open hats and achievements from here
  if(e.sec||e.mega){const b=save.st.b;if(--b[e.type]<=0)delete b[e.type]}if(e.mega){save.st.mega--;corS().vo=(corS().vo|0)+1;p.bk-=3;p.maxHpMul-=.3;recalcHp()}
  if(m.r!=='fim'&&m.k>=corTot(m)){m.f='fim';m.w=2.6;m.win=1;G.queue=[];if(G.modal){G.modal=null;$('lvl').classList.remove('on')}p.inv=9;for(const q of G.enemies)if(!q.boss)q.dead=true;banner('Corrida '+CORR[m.r].n+' completa!');sfx('ach');return true}
  m.f='saque';m.w=1.4;for(const q of G.enemies)if(!q.boss&&!q.prop){q.dead=true;puff(q.x,q.y-8,'#d8c0ff',22,.4)}
  banner(e.nome+' caiu!');corNivel(1);return true},
 mapa(){const M=corMapa();G.bossK=Math.floor((G.modo.k-G.modo.i0)*.34);return M},
 relogio:()=>corTp(G.modo.t),
 hud:corHud,
 fim(){const m=G.modo;if(m.fim)return'';m.fim=1;const win=!!m.win,P=corPremio(m,win),T=corTot(m),n=m.k-m.i0,D=CORR[m.r];G.bossK=n;G.t=Math.max(m.t,.1);
  return`<div class="cor-fim" style="--c:${D.c}"><img alt="" src="${icon('x:cor_'+m.r).url}"><div><b>Corrida ${D.n}</b>${win?corStar(m.e,1):`<small>${T?`Chefe ${m.k+1} de ${T}`:`Parou no chefe ${m.k+1}`}</small>`}<em>${corTp(m.t)}${m.nr?`<i>${m.nr===2||m.r==='fim'?'Recorde!':'Novo recorde!'}</i>`:''}</em>${win?`<small>${m.q?'Caiu '+m.q+(m.q>1?' vezes':' vez'):'Sem cair'}</small>`:''}</div></div>
  <h3>${CORM}: <span class="gold">+${P.tot}</span></h3><div class="cor-pl">${P.L.map(x=>`<div class="stat"><span>${x[0]}</span><b class="gold">+${x[1]}</b></div>`).join('')||'<p class="sub">Derrote o primeiro chefe para ganhar medalhas.</p>'}</div>${P.it?`<div class="cor-it"><button class="ic" data-it="${P.it.id}"><img alt="" src="${itemIcon(P.it).url}"></button><span>Prêmio da primeira vez<br><b>${itName(P.it)}</b></span></div>`:''}`},
 titulo(){const m=G.modo;return m.win?'Corrida completa!':G.p.hp>0?'Corrida encerrada':m.r==='fim'?'Fim da corrida':'Você caiu...'},
 denovo:m=>corJoga(m.r,m.i0)});
function corJoga(r,i0){if(!CORR[r].ab())return;const k=r==='fim'?'':CORR[r].b[0];modoIni('corrida',{map:k?CORO[k][0]:0,dif:0,r,i0:i0|0})}

// ----- panel on the screen: which boss, the clock and who comes next -----
function corHud(){const m=G.modo;if(m.f==='job'||m.f==='fim'&&G.over)return;const n=Object.keys(G.p.weapons).length,sz=Math.min(46,Math.floor((W-16-(n-1)*6)/n)),hy=H-sz-16,ww=Math.min(W-30,400),x=(W-ww)/2,h=40,y=hy-66-h,T=corTot(m),D=CORR[m.r],lu=m.f==='luta',i=Math.min(m.k+(lu?1:0),T?T-1:1e9),nx=m.f==='fim'||T&&lu&&m.k>=T-1?null:corChave(m,i);
 ctx.fillStyle='rgba(12,14,38,.86)';rr(x-4,y,ww+8,h,11);ctx.fill();ctx.strokeStyle=D.c;ctx.globalAlpha=.8;ctx.lineWidth=1.5;ctx.stroke();ctx.globalAlpha=1;
 const k=Math.min(m.k+1,T||1e9);hudText('Chefe '+k+(T?' de '+T:''),x+6,y+17,14,D.c);hudText(m.r==='fim'?'Volta '+(Math.floor(m.k/CORV)+1):D.n,x+6,y+33,12,'#cdd6fa');
 hudText(corTp(m.t),W/2,y+30,28,lu?'#ffffff':'#ffe08a','center');ctx.imageSmoothingEnabled=true;
 if(nx){ctx.drawImage(icon('boss:'+nx),x+ww-34,y+3,34,34);hudText(lu?'Depois':'Agora',x+ww-39,y+17,12,'#cdd6fa','right');if(!lu&&m.w>0)hudText(m.f==='pausa'?Math.ceil(m.w)+'':'',x+ww-39,y+34,15,'#ffe08a','right')}
 else if(lu)hudText('Último!',x+ww-2,y+26,15,'#ff9a8a','right')}

// ----- art: icons of the medals and hats of the shop -----
function corMed(c){const f=(x,y,w,h,k)=>{ctx.fillStyle=k;ctx.fillRect(x,y,w,h)};ctx.lineJoin='round';ctx.strokeStyle='#1a1030';ctx.lineWidth=2;
 for(const[a,b]of[[[13,5,22,5,28,24,20,26],'#d23a4a'],[[35,5,26,5,20,24,28,26],'#3a62d2']]){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[2],a[3]);ctx.lineTo(a[4],a[5]);ctx.lineTo(a[6],a[7]);ctx.closePath();ctx.fillStyle=b;ctx.fill();ctx.stroke()}
 ctx.beginPath();ctx.arc(24,30,12.5,0,7);const g=ctx.createLinearGradient(14,18,34,43);g.addColorStop(0,lighten(c,.55));g.addColorStop(.5,c);g.addColorStop(1,darken(c,.4));ctx.fillStyle=g;ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(24,30,9.3,0,7);ctx.strokeStyle=darken(c,.35);ctx.lineWidth=1.3;ctx.stroke();
 skull(24,31,.78);f(18,21,3,2,'rgba(255,255,255,.75)')}
for(const r in CORR){XI['cor_'+r]=()=>corMed(CORR[r].c);XCOL['cor_'+r]=CORR[r].c}
const CORSK=['..kk...........','.kPk...........','.kPpk..........','kPppk..........','kPppk..........','kPpppk.........','kpPppqk....kkkk','.kpPppqkkkkbbbb','.kqpPppqkbbbbbb','..kqpppkbbbbbbb','..kkqqkbbbbbbbb','....kkkbbbbbbbb','......kbmbbbbbb','......kmmbbbbbm','......kmkkkkbbm','......kkeeekkbb','......kkeEekkbd','......kmkeekbdk','......kmmkkbbdk','......kdmmmbmmb','.......kkdmkbkb','.........kkkdkd'],
 CORPA={k:'#1a1028',b:'#f2ead8',m:'#c4b2a6',d:'#8a7488',p:'#7a44d0',P:'#c09aff',q:'#3c1c74',e:'#ff4ae0',E:'#ffe0ff'},
 CORRA={elmo:['chifrudo',['#14060c','#4a0e1a','#96202c','#e0483a','#ffb060','#fff0c0']],coroa:['coroa',['#0e1838','#2a4a90','#4aa0e0','#8fe8ff','#e0fbff','#ffffff']]};
// the three hats go to the end of the hat sheet the first time somebody looks at one of them
let corAtl=0;function corArte(){if(corAtl||!IMG.h||!IMG.h.width)return corAtl;const a=IMG.h,w=a.width,h=a.height,c=mkCanvas(w,h+64),g=c.getContext('2d',{willReadFrequently:true}),R=HATD.r;if(!g||!g.getImageData)return 0;g.imageSmoothingEnabled=false;g.drawImage(a,0,0);let X=0;const add=(W,H)=>{const q=R.length/4;R.push(X,h+1,W,H);X+=W+2;return q};corAtl={};
 for(const k in CORRA){const[b,P]=CORRA[k],pal=P.map(hexRGB);corAtl[k]=HATD.h[b].slice(0,3).map(q=>{const r=q[0]*4,W=R[r+2],H=R[r+3],x=X,i=add(W,H);g.drawImage(a,R[r],R[r+1],W,H,x,h+1,W,H);const D=g.getImageData(x,h+1,W,H),d=D.data;let mx=1;for(let j=0;j<d.length;j+=4)if(d[j+3]>8)mx=Math.max(mx,d[j]*.4+d[j+1]*.45+d[j+2]*.15);
   for(let j=0;j<d.length;j+=4)if(d[j+3]>8){const l=(d[j]*.4+d[j+1]*.45+d[j+2]*.15)/mx,v=pal[Math.min(5,Math.floor(Math.pow(l,.8)*5.99))];d[j]=v[0];d[j+1]=v[1];d[j+2]=v[2]}g.putImageData(D,x,h+1);return[i,q[1],q[2]]})}
 corAtl.cranio=[0,0,1].map(cs=>{const x=X,i=add(30,CORSK.length);CORSK.forEach((l,y)=>{for(let j=0;j<30;j++){let ch=l[j<15?j:29-j];if(cs&&(ch==='e'||ch==='E'))ch='m';if(CORPA[ch]){g.fillStyle=CORPA[ch];g.fillRect(x+j,h+1+y,1,1)}}});return[i,-15,-66]});
 IMG.h=c;return corAtl}
const CORH={elmo:{n:'Elmo do Caçador',st:['chefe',14],p:150},coroa:{n:'Coroa de Diamante',st:['critd',30],p:280},cranio:{n:'Crânio de Vorath',st:['dmg',14],p:450}};
for(const k in CORH){const H=CORH[k];Object.defineProperty(HATD.h,'cor_'+k,{enumerable:true,get(){const A=corArte();return A?A[k]:undefined}});HATS['cor_'+k]={n:H.n,st:H.st,how:'Troque por '+H.p+' '+CORM+' na Corrida de Chefes',val:()=>((save.corr||{}).h||{})[k]?1:0,need:1}}

// ----- achievements -----
{const g=(ouro,po,x)=>Object.assign({ouro,po},x||{}),n=f=>CORB.filter(r=>f(corRec(r))).length,vt=()=>CORB.reduce((s,r)=>s+corRec(r).v,0);
 fam('Desafios','corv','Fila de Chefes','Termine corridas de chefes # vezes','x:cor_bronze',vt,[1,10,50],[g(800,30),g(6000,150,{item:3}),g(40000,700,{item:4})]);
 fam('Desafios','cort','Pódio Completo','Termine # corridas de metais diferentes','x:cor_ouro',()=>n(R=>R.v>0),[2,3,4],[g(3000,90),g(12000,300,{item:3}),g(50000,900,{item:4})]);
 fam('Desafios','corq','De Pé até o Fim','Termine sem cair nenhuma vez: # de 4 corridas','x:escudo',()=>n(R=>R.q>0),[1,4],[g(1500,60),g(40000,800,{item:4})]);
 fam('Desafios','core','Contra o Relógio','Ganhe 3 estrelas: # de 4 corridas','x:tempo',()=>n(R=>R.s>2),[1,4],[g(4000,120,{item:3}),g(60000,1200,{item:4})]);
 fam('Desafios','corf','Quem Vem Agora?','Chegue a # chefes derrotados na Corrida Sem fim','x:cor_fim',()=>corRec('fim').n,[8,16,32,64],[g(3000,90),g(9000,250,{item:3}),g(40000,800,{item:4}),g(200000,4000,{item:4})]);
 fam('Desafios','corw','Ele de Novo?','Derrote Vorath na Corrida Sem fim','boss:mega',()=>(save.corr||{}).vo|0,[1],[g(15000,400,{item:4})]);
 fam('Desafios','corc','Todos na Pista','Termine corridas com # classes diferentes','x:heroi',()=>{const s={};for(const r of CORB)Object.assign(s,corRec(r).vc);return Object.keys(s).length},[3,8],[g(5000,150,{item:3}),g(40000,800,{item:4})]);
 fam('Desafios','corj','Peito Cheio','Junte # '+CORM+' no total','x:cor_prata',()=>(save.corr||{}).tot|0,[100,1000],[g(3000,90),g(40000,700,{item:4})])}

// ----- screens: rushes, exchange and records -----
let corTab='c',corSel='',corMsg='',corSl='arma',corCj='';
const corCur=()=>`<span class="cor-cur">${img('x:cor_ouro')}${fmtN(corS().m)}</span>`;
function corTela(){if(!CORR[corSel]){corSel='bronze';for(const r of CORB)if(CORR[r].ab())corSel=r}
 const tb=`<div class="cor-tab">${[['c','Corridas'],['t','Trocas'],['r','Recordes']].map(([k,n])=>`<button class="sm${k===corTab?' on':''}" data-tab="${k}">${n}</button>`).join('')}</div>`,ms=corMsg?`<p class="sub up">${corMsg}</p>`:'';corMsg='';
 mdTela('Corrida de Chefes',tb+ms+(corTab==='c'?corPista():corTab==='t'?corTroca():corMarcas()),corClica,{cur:corCur()});if(corTab==='c')bindPortraits($('mdb'))}
function corPista(){const cls=save.sel,pw=heroPow(cls);
 return`<div class="faces">${Object.keys(CLASSES).map(k=>`<button data-c="${k}" class="${k===cls?'on':''}" aria-label="${CLASSES[k].nome}">${img('cls:'+k)}</button>`).join('')}</div><p class="sub">${CLASSES[cls].nome} · Poder <b class="gold">${fmtN(pw)}</b>. Você já começa com a montagem quase completa e escolhe uma bênção depois de cada chefe.</p>`+
 Object.keys(CORR).map(r=>{const D=CORR[r],ok=D.ab(),R=corRec(r),op=r===corSel,t=R.b[cls],q=pw/corPod(r);
  return`<div class="cor-c${op?' op':''}${ok?'':' lk'}" style="--c:${D.c}"><button class="cor-h" data-r="${r}" aria-expanded="${op}">${img('x:cor_'+r)}<span><b>${D.n}</b><small>${!ok?D.abt:r==='fim'?(R.n?`Recorde: ${R.n} chefes`:'Até onde você chega?'):`${D.b.length} chefes`+(t?` · seu tempo ${corTp(t)}`:R.v?'':' · ainda não vencida')}</small></span>${r==='fim'?'':`<em>${corStar(R.s)}${R.q?'<u>Sem cair</u>':''}</em>`}</button>`+
  (op?`<div class="cor-d">${r==='fim'?`<p>Todos os chefes, um atrás do outro, até você cair. Cada volta tem 8 chefes, com secretos no fim. A cada duas voltas, Vorath.</p>`:`<div class="cor-bs">${D.b.map(k=>`<img alt="${esc(BOSS[k].n)}" title="${esc(BOSS[k].n)}" src="${iconUrl('boss:'+k)}">`).join('')}</div><div class="cor-al"><span>${corStar(1)}terminar</span><span>${corStar(2)}até ${corTp(D.tp[0])}</span><span>${corStar(3)}até ${corTp(D.tp[1])}</span></div>`}
  <p>${r==='fim'?'Cada chefe vale medalhas, e os de voltas mais altas valem mais.':R.v?`Prêmio: <b class="gold">${Math.floor(D.b.length*D.v)+D.fv} medalhas</b>${R.s<3?', mais por estrela nova':''}${R.q?'':', mais se não cair'}.`:`Primeira vez: <b class="gold">${D.pr+Math.floor(D.b.length*D.v)+D.fv} medalhas</b> e um item ${RARS[D.it].n.toLowerCase()}.`}</p>
  <div class="cor-go"><div class="${q>=1?'up':q>=.6?'gold':'dn'}"><small>Poder recomendado</small>${fmtN(corPod(r))}</div><button class="pri" data-go="${r}" ${ok?'':'disabled'}>${ok?'Correr':'Fechada'}</button></div>${ok&&r==='fim'&&R.n>=CORV*2?`<button class="sm" data-go="fim" data-i="${corIni(R.n)}" style="margin-top:8px">Começar no chefe ${corIni(R.n)+1}, já fortalecido</button>`:''}</div>`:'')+'</div>'}).join('')}
const corIni=n=>Math.floor(n*.6/CORV)*CORV;
const CORP={ovo:60,sec:180,fr:15,frn:12,leg:80,mit:320},CORSL={arma:'Arma',escudo:'Escudo',elmo:'Cabeça',armadura:'Armadura',capa:'Capa',botas:'Botas',acess:'Acessório'};
function corTroca(){const S=corS(),b=(D,p,t,no)=>`<button class="${no||S.m<p?'':'pri'}" ${D} ${no||S.m<p?'disabled':''}>${no||`${p}<small>${t||'medalhas'}</small>`}</button>`,cj=CONJ[corCj]&&!CONJ[corCj].ter?corCj:corCj=FOCO[hLd(save.sel).foco].s[0];
 return`<h3>Item do seu jeito</h3><p class="sub">Você escolhe a parte e o conjunto. O item vem para ${CLASSES[save.sel].nome}, com a força do seu melhor lugar.</p>
 <div class="chips cor-ch">${Object.keys(CORSL).map(k=>`<button data-sl="${k}" class="${k===corSl?'on':''}">${CORSL[k]}</button>`).join('')}</div>
 <div class="cor-cj">${Object.keys(CONJ).filter(k=>!CONJ[k].ter).map(k=>`<button data-cj="${k}" class="${k===cj?'on':''}" aria-label="Conjunto ${CONJ[k].n}">${img('cj:'+k)}</button>`).join('')}</div>
 <p class="sub"><b style="color:${CONJ[cj].c}">Conjunto ${CONJ[cj].n}</b> · ${CONJ[cj].pw[0]}: ${CONJ[cj].pw[1]}</p>
 <div class="shopi">${img('it:'+corBase()+':3')}<div><b>Lendário</b><small>${CORSL[corSl]} ${CONJ[cj].n}</small></div>${b('data-it="3"',CORP.leg)}</div>
 <div class="shopi">${img('it:'+corBase()+':4')}<div><b>Mítico</b><small>${CORSL[corSl]} ${CONJ[cj].n}, com efeito único</small></div>${b('data-it="4"',CORP.mit)}</div>
 <h3>Fragmentos de carta</h3><div class="shopi">${img('x:carta')}<div><b>${CORP.frn} fragmentos</b><small>Você tem ${fmtN(save.fr|0)}. Troque por cartas no álbum.</small></div>${b('data-fr="1"',CORP.fr)}</div>
 <h3>Chapéus de campeão</h3>${Object.keys(CORH).map(k=>{const H=CORH[k];return`<div class="shopi"><canvas data-p="hero:${save.sel}::cor_${k}"></canvas><div><b>${H.n}</b><small>${fmtSt(H.st[0],H.st[1])} para quem usar</small></div>${b(`data-hat="${k}"`,H.p,'',S.h[k]?'É seu':'')}</div>`}).join('')}
 <h3>Ovos de pet</h3><p class="sub">Só os pets que nascem de ovo.</p>${Object.keys(PETS).filter(k=>PETS[k].ovo).sort((a,c)=>(save.pt[a]?1:0)-(save.pt[c]?1:0)||(PETS[a].sec|0)-(PETS[c].sec|0)).map(k=>`<div class="shopi">${img('pet:'+k)}<div><b>${PETS[k].nome}</b><small>${PETS[k].desc}</small></div>${b(`data-ovo="${k}"`,PETS[k].sec?CORP.sec:CORP.ovo,'',save.pt[k]?'É seu':'')}</div>`).join('')}`}
const corBas=()=>{const c=Object.keys(BASES).filter(k=>BASES[k].s===corSl&&!BASES[k].ter),A=c.filter(k=>CLASSES[save.sel].af.includes(k));return A.length?A:c},corBase=()=>corSl==='arma'?corBas()[0]:Object.keys(BASES).find(k=>BASES[k].s===corSl);
function corMarcas(){const S=corS(),V=corRec('fim');return`<p class="sub">Melhor tempo de cada classe. Só conta o tempo de luta: a pausa entre os chefes é de graça.</p><div class="cor-rt"><table><tr><th></th>${CORB.map(r=>`<th>${img('x:cor_'+r)}<small>${CORR[r].n}</small></th>`).join('')}</tr>${Object.keys(CLASSES).map(c=>`<tr class="${c===save.sel?'on':''}"><td>${img('cls:'+c)}</td>${CORB.map(r=>{const t=corRec(r).b[c],best=Math.min(...Object.values(corRec(r).b));return`<td>${t?`<b class="${t<=best?'gold':''}">${corTp(t)}</b>${corStar(corEst(r,t))}`:'<i>-</i>'}</td>`}).join('')}</tr>`).join('')}</table></div>
 <div class="stat"><span>Corridas completas</span><b>${CORB.reduce((s,r)=>s+corRec(r).v,0)}</b></div><div class="stat"><span>Recorde na Sem fim</span><b>${V.n?V.n+' chefes':'-'}</b></div><div class="stat"><span>Vorath derrotado na corrida</span><b>${S.vo|0}</b></div><div class="stat"><span>Medalhas ganhas até hoje</span><b class="gold">${fmtN(S.tot)}</b></div>`}
function corClica(b){const D=b.dataset,S=corS(),y=$('mdo').scrollTop;let top=0;
 const paga=p=>{if(S.m<p)return false;S.m-=p;return true};
 if(D.tab){corTab=D.tab;sfx('coin');top=1}else if(D.c){save.sel=D.c;persist();sfx('coin')}else if(D.r){corSel=corSel===D.r?'-':D.r;sfx('coin')}
 else if(D.go)return corJoga(D.go,+D.i||0);
 else if(D.sl){corSl=D.sl;sfx('coin')}else if(D.cj){corCj=D.cj;sfx('coin')}
 else if(D.it){const r=+D.it;if(r!==3&&r!==4||!paga(r===4?CORP.mit:CORP.leg))return;const it=genItem(r,{base:pick(corBas()),cls:save.sel,tier:topLv(),cj:corCj});it.cj=corCj;save.inv.push(it);persist();sfx('evo');corTela();showItem(it.id,'Troca feita!');return}
 else if(D.fr){if(!paga(CORP.fr))return;save.fr=(save.fr|0)+CORP.frn;corMsg='+'+CORP.frn+' fragmentos de carta.';sfx('item')}
 else if(D.hat){if(S.h[D.hat]||!CORH[D.hat]||!paga(CORH[D.hat].p))return;S.h[D.hat]=1;save.hats['cor_'+D.hat]=1;save.hat[save.sel]='cor_'+D.hat;corMsg=CORH[D.hat].n+' é seu, e '+CLASSES[save.sel].nome+' já está usando!';sfx('ach');top=1}
 else if(D.ovo){const P=PETS[D.ovo];if(!P||!P.ovo||save.pt[D.ovo]||!paga(P.sec?CORP.sec:CORP.ovo))return;gainPet(D.ovo);corMsg=P.nome+' nasceu! Leve na aventura pela tela de pets.';sfx('ach');top=1}
 else return;persist();if(corSel==='-'){const s=corSel;corSel='fim';corSel=s}corTela();$('mdo').scrollTop=top?0:y}
