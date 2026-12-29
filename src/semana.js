// ================= EVENT AND SHOP OF THE WEEK =================
// every Monday (São Paulo time, like the database) the event changes place and rule and the shop changes its exclusive goods
const SEMN=()=>Math.floor((Math.floor((Date.now()-108e5)/864e5)+3)/7),semDt=w=>new Date((w*7-3)*864e5).toISOString().slice(0,10);
const SEMC='Selos da Semana';
// save.sem: s stamps · t stamps ever · w week of the last finished event · pl week whose place was already paid · h/p exclusive hats · b bought this week
const semS=()=>{const S=save.sem&&typeof save.sem==='object'?save.sem:save.sem={};S.s=Math.max(0,S.s|0);S.t=Math.max(S.t|0,S.s);S.n=S.n|0;S.r=S.r||0;if(!S.h||typeof S.h!=='object')S.h={};const w=SEMN();if(!S.b||S.b.w!==w)S.b={w,q:{}};return S};
const semDa=n=>{const S=semS();S.s+=n;S.t+=n;return n};
const EVR={
 mare:{n:'Maré de Monstros',ic:'mon:gosma',d:'Quase o dobro de monstros na tela, com 30% menos vida.',b(D){D.sp*=1.7},m(e){e.hp*=.7;e.max*=.7;e.xp*=.75}},
 correria:{n:'Correria',ic:'ps:botas',d:'Os monstros correm 35% mais. Você corre 15% mais e suas magias voltam 25% mais rápido.',m(e){e.spd*=1.35},i(p){p.spd*=1.15;p.cdMul*=.75}},
 gigantes:{n:'Terra de Gigantes',ic:'mon:golem',d:'Metade dos monstros, só que enormes: mais vida, mais força e muito mais experiência.',b(D){D.sp*=.55},m(e){e.hp*=2.2;e.max*=2.2;e.dmg*=1.35;e.k*=1.35;e.r=Math.round(e.r*1.25);e.xp*=1.9;e.spd*=.9}},
 vidro:{n:'Tudo de Vidro',ic:'ps:precisao',d:'Você causa 80% mais dano. Os monstros comuns batem 70% mais forte.',m(e){e.dmg*=1.7},i(p){p.dmgMul*=1.8}},
 elites:{n:'Noite das Elites',ic:'x:estrela',d:'Elites chegam três vezes mais rápido, com um poder a mais e mais itens.',b(D){D.el*=.34;D.af=Math.min(3,D.af+1)}},
 meteoros:{n:'Céu em Queda',ic:'sk:meteoro',d:'Meteoros caem sem parar onde o chão ficar vermelho. Machucam você e os monstros.',s:1},
 ouro:{n:'Febre do Ouro',ic:'x:ouro',d:'Os monstros derrubam muito mais moedas e o Duende do Tesouro aparece toda hora.',s:1},
 magia:{n:'Magia Solta',ic:'x:magia',d:'Suas magias voltam 40% mais rápido e alcançam 20% mais. Os monstros têm 40% mais vida.',m(e){e.hp*=1.4;e.max*=1.4},i(p){p.cdMul*=.6;p.area*=1.2}}
};
const EVK=Object.keys(EVR),EVCH=4,evRg=w=>EVK[w%8],evMp=w=>MORD[(w*5+3)%12];
// The place of the week is only the scenery: the level sets the strength. Levels 1 to 12 are as strong as the twelve places in Normal; from there on, the last place in Difícil, Pesadelo...
const evF=L=>{const M=MAPS[MORD[Math.min(L,11)]],D=difOf(Math.max(0,L-11));return{M,D,rec:recPow(M.id,Math.max(0,L-11))}},evNv=L=>'Nível '+(L+1);
function evBase(){const m=G.modo,F=evF(m.d),T=F.M,A=MAPS[G.map],q=T.loot/A.loot,D=Object.assign({},F.D,{n:evNv(m.d),hp:F.D.hp*T.mult/A.mult*T.bh/A.bh,dm:F.D.dm*T.dm/A.dm,loot:F.D.loot*q,gn:F.D.gn*Math.pow(q,1.2)});G.dif=Math.max(0,m.d-11);if(EVR[m.r].b)EVR[m.r].b(D);G.D=D;G.lv=T.lv+F.D.lv}
// how hard one may go: up to a little over the hero's power
function evDif(pw){let mx=0,su=0;while(mx<300&&evF(mx+1).rec<=pw*1.6)mx++;while(su<mx&&evF(su+1).rec<=pw)su++;return{mx,su}}
let evT='e',evD=null,evS=null,evMsg='',evN=0;
const evFalta=()=>{const m=Math.max(1,Math.floor(((SEMN()*7+4)*864e5+108e5-Date.now())/6e4)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?d+(d>1?' dias':' dia')+(h?' e '+h+' h':''):h?h+' h':m+' min'};
MODOS.push({id:'evento',n:'Evento da Semana',ic:'x:selo',ord:0,d:()=>{const w=SEMN();return EVR[evRg(w)].n+' em '+MAPS[evMp(w)].nome+'. Acaba em '+evFalta()},badge:()=>semS().w!==SEMN()?1:'',abre(){evT='e';evD=null;evTela();evBusca()},
 ini(){const m=G.modo;m.fw=0;m.hz=3;evBase();if(EVR[m.r].i)EVR[m.r].i(G.p);banner(EVR[m.r].n)},volta(){if(!EVR[G.modo.r])G.modo.r=EVK[0];evBase()},
 mob(e){const R=EVR[G.modo.r];if(R.m&&e.type!=='duende')R.m(e)},
 passo(dt){const m=G.modo,p=G.p;if(m.win){if((m.fw-=dt)<=0&&!G.over)endRun();return}
  if(m.r==='ouro')G.duT=Math.min(G.duT,34);
  if(m.r==='meteoros'&&(m.hz-=dt)<=0){m.hz=1.7;const dor=MAPS[G.map].dm*G.D.dm*13*forcaDm();for(let i=0;i<4;i++){const a=Math.random()*TAU,d=i?rnd(80,300):rnd(0,26),x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d*.9,T=1.2+i*.15;G.hz.push({k:'circ',x,y,R:52,t:T,max:T,dmg:dor,col:'#ff7a2a',v:'fogo'});G.later.push({t:T,f(){hitArea(x,y,70,55,'uq',90)}})}}},
 morte(e){if(G.modo.r==='ouro'&&!e.boss&&!e.prop&&Math.random()<.28&&G.items.length<90)G.items.push({x:e.x,y:e.y,k:'moeda',v:3+Math.round(G.lv*2)})},
 chefe(e){if(e.sec||e.mega)return false;banner('MVP!  '+e.nome);const m=G.modo;if(G.bossIdx>=EVCH&&!m.win){m.win=1;m.fw=3.4;G.p.inv=Math.max(G.p.inv,9);G.won=true;for(const q of G.enemies)if(!q.boss&&!q.prop){q.dead=true;puff(q.x,q.y-8,'#d8c0ff',22,.4)}sfx('ach');G.later.push({t:.9,f(){banner('Evento completo!')}})}return true},
 titulo(){return G.modo.win?'Evento completo!':G.sai||G.p.hp>0?'Evento encerrado':'Você caiu...'},
 fim(){const m=G.modo;return`<p class="sub gold">Evento da Semana: ${EVR[m.r].n}</p>`},
 denovo(m){if(m.w!==SEMN()){evT='e';evD=null;evTela();evBusca()}else evJoga(m.d)}});
function evJoga(d){const w=SEMN();modoIni('evento',{map:evMp(w),dif:0,d,w,r:evRg(w)})}
// stamps: every match of a minute or more pays, the event pays double and the first one of the week pays extra
const semSelos=p=>Math.max(1,Math.round(4*Math.log2(1+p/2e4)));
function semFim(p){const ev=G.modo&&G.modo.id==='evento',S=semS(),l=[];let n=semSelos(p)*(ev?2:1);if(ev){S.n++;S.r=Math.max(S.r,p);if(S.w!==G.modo.w){S.w=G.modo.w;n+=40;l.push('primeira do evento nesta semana')}}semDa(n);persist();return`<p class="sub sem-g">${img('x:selo')} <b>+${n} ${SEMC}</b>${l.length?'<br>'+l[0]:''}</p>`}

// ----- the shop: two hats of six, one pet of four and two everyday goods -----
const EVH={mosq:{n:'Chapéu de Mosqueteiro',st:['crit',6]},centu:{n:'Elmo do Centurião',st:['chefe',16]},capuz:{n:'Capuz do Andarilho',st:['esq',6]},comod:{n:'Chapéu do Comodoro',st:['sorte',18]},morion:{n:'Elmo do Conquistador',st:['hp',15]},alado:{n:'Elmo Alado',st:['spd',8]}};
for(const k in EVH)HATS['ev_'+k]={n:EVH[k].n,st:EVH[k].st,how:'Aparece de tempos em tempos na Loja da Semana',val:()=>((save.sem||{}).h||{})[k]?1:0,need:1};
Object.assign(PETS,{
 boreal:{nome:'Borboleta Boreal',s:'borboleta',c:[150,1.5,1.25],k:.95,cor:'#7affd8',fly:20,ab:'raio',desc:'A aurora das asas vira raios que saltam',evo:'Dá barreira para você a cada 12 s',ev:1,mul:2},
 jade:{nome:'Tartaruguinha de Jade',s:'tartaruga',c:[60,1.4,1.15],k:.8,cor:'#5affa0',ab:'nova',desc:'Bate o casco e congela tudo em volta',evo:'Você recebe 10% menos dano com ela',ev:1,mul:1.8},
 dragelo:{nome:'Dragãozinho de Gelo',s:'dragaozinho',c:[190,1.2,1.35],k:1.15,cor:'#8ae0ff',fly:12,ab:'fogo',desc:'Sopra um fogo azul na horda',evo:'O fogo azul continua queimando',ev:1,mul:2},
 estelar:{nome:'Água-viva Estelar',s:'aguaviva',c:[70,1.5,1.25],k:.85,cor:'#ff9aff',fly:18,ab:'orbe',desc:'Atira orbes de estrela que deixam lento',evo:'Atira 3 orbes de uma vez',ev:1,mul:2.2}});
const EVPT=['boreal','jade','dragelo','estelar'],SEMP={hat:150,pet:400,leg:80,po:20};
const semLoja=w=>{const k=Object.keys(EVH),i=w%3*2;return{h:[k[i],k[i+1]],p:EVPT[w%4]}};
function semShop(){const S=semS(),L=semLoja(SEMN()),b=(D,p,no)=>`<button class="${no||S.s<p?'':'pri'}" ${D} ${no||S.s<p?'disabled':''}>${no||`${p}<small>selos</small>`}</button>`,q=k=>S.b.q[k]|0;
 return`<p class="sub">Você tem <b class="gold">${fmtN(S.s)} selos</b>. A loja troca em ${evFalta()}; o que sair volta em outra semana.</p>
 <h3>Só nesta loja</h3>${L.h.map(k=>`<div class="shopi"><canvas data-p="hero:${save.sel}::ev_${k}"></canvas><div><b>${EVH[k].n}</b><small>${fmtSt(EVH[k].st[0],EVH[k].st[1])} para quem usar</small></div>${b(`data-hat="${k}"`,SEMP.hat,S.h[k]?'É seu':'')}</div>`).join('')}
 <div class="shopi"><canvas data-p="pet:${L.p}"></canvas><div><b>${PETS[L.p].nome}</b><small>${PETS[L.p].desc}</small></div>${b(`data-pet="${L.p}"`,SEMP.pet,save.pt[L.p]?'É seu':'')}</div>
 <h3>Toda semana tem</h3><div class="shopi">${img('it:'+semBase()+':3')}<div><b>Item lendário</b><small>Sorteado para ${CLASSES[save.sel].nome}. ${q('leg')?'O desta semana já foi.':'Um por semana.'}</small></div>${b('data-leg="1"',SEMP.leg,q('leg')?'Levado':'')}</div>
 <div class="shopi">${img('x:magia')}<div><b>150 de pó mágico</b><small>${3-q('po')>0?`Restam ${3-q('po')} nesta semana.`:'Acabou nesta semana.'}</small></div>${b('data-po="1"',SEMP.po,q('po')>2?'Levado':'')}</div>
 <p class="note">Toda partida de 1 minuto ou mais dá selos: quanto mais pontos, mais selos. O evento dá o dobro, a primeira partida dele na semana dá mais 40, e o seu lugar no ranking do evento paga na semana seguinte.</p>`}
const semBase=()=>CLASSES[save.sel].af.find(k=>BASES[k].s==='arma');
const semPg=l=>l<2?150:l<4?100:l<11?60:25;
function evCena(){const w=SEMN(),r=EVR[evRg(w)],mp=evMp(w),c=save.sel,pw=heroPow(c),X=evDif(pw);if(evD==null||evD>X.mx)evD=X.su;const F=evF(evD),rec=F.rec,nx=w+1,q=pw/rec;
 return`<div class="ev-c">${img(r.ic)}<div><b>${r.n}</b><small>${MAPS[mp].nome} · acaba em ${evFalta()}</small></div></div><p>${r.d}</p>
 <p class="sub">Uma partida de uns 10 minutos: derrote ${EVCH} chefes para completar. Vale a sua melhor pontuação da semana.</p>
 <div class="faces">${Object.keys(CLASSES).map(k=>`<button data-c="${k}" class="${k===c?'on':''}" aria-label="${CLASSES[k].nome}">${img('cls:'+k)}</button>`).join('')}</div>
 <div class="ev-d"><button data-df="-1" ${evD>0?'':'disabled'} aria-label="Mais fácil">−</button><div><b style="color:${F.D.c}">${evNv(evD)}</b><small>Pontos ×${(1+evD*.5).toLocaleString('pt-BR')} · poder pedido <span class="${q>=1?'up':q>=.75?'gold':'dn'}">${fmtN(rec)}</span> · o seu ${fmtN(pw)}</small></div><button data-df="1" ${evD<X.mx?'':'disabled'} aria-label="Mais difícil">+</button></div>
 <button class="pri" data-go="1">Jogar o evento</button>
 <h3>Prêmio pelo lugar na semana</h3><div class="ev-pr">${[['1º',150],['2º e 3º',100],['4º ao 10º',60],['Os outros',25]].map(x=>`<span><small>${x[0]}</small><b>${x[1]}</b></span>`).join('')}</div><p class="note">Em selos, pagos quando você abrir esta tela na semana seguinte. Semana que vem: ${EVR[evRg(nx)].n} em ${MAPS[evMp(nx)].nome}.</p>`}
function evRank(){const S=evS,l=S&&S.r;if(!rkOn())return'<p class="sub">Entre na sua conta para ver o ranking.</p>';if(!S)return'<p class="sub">Carregando...</p>';if(S.erro)return'<p class="sub">Sem conexão agora.</p><button data-de="1">Tentar de novo</button>';
 return(l.lista.length?'<div class="rk-li">'+l.lista.map(q=>rkLinha(q,1)).join('')+(l.eu&&!l.lista.some(q=>q.eu)?'<div class="rk-pt">...</div>'+rkLinha(l.eu,1):'')+'</div>':'<p class="sub">Ninguém jogou o evento desta semana ainda. O primeiro lugar está livre.</p>')+'<p class="note">Vale a melhor partida do evento. Recomeça na segunda-feira.</p>'}
function evTela(){const ms=evMsg?`<p class="sub up">${evMsg}</p>`:'';evMsg='';mdTela('Evento da Semana',`<div class="cor-tab">${[['e','Evento'],['r','Ranking'],['l','Loja']].map(([k,n])=>`<button class="sm${k===evT?' on':''}" data-tab="${k}">${n}</button>`).join('')}</div>`+ms+(evT==='e'?evCena():evT==='r'?evRank():semShop()),evCk,{cur:`<span class="cor-cur">${img('x:selo')}${fmtN(semS().s)}</span>`});if(evT==='l')bindPortraits($('mdb'))}
async function evBusca(){const n=++evN;evS=null;if(!rkOn())return;await rkManda();const r=await ctDados('POST','rpc/evento_ranking',{});if(n!==evN)return;evS=r.ok&&r.j&&r.j.lista?{r:r.j}:{erro:1};const P=evS.r&&evS.r.passada,S=semS();
 if(P&&P.lugar&&S.pl!==P.semana){S.pl=P.semana;const g=semDa(semPg(P.lugar));persist();evMsg=`Você ficou em ${P.lugar}º lugar no evento passado: +${g} selos.`;sfx('ach')}
 if($('mdo').classList.contains('on')&&$('mdb').dataset.t==='Evento da Semana'){const y=$('mdo').scrollTop;evTela();$('mdo').scrollTop=y}}
function evCk(b){const D=b.dataset,S=semS(),y=$('mdo').scrollTop,L=semLoja(SEMN()),paga=p=>{if(S.s<p)return false;S.s-=p;return true};let top=0;
 if(D.tab){evT=D.tab;sfx('coin');top=1;if(evT==='r'){evTela();evBusca();return}}else if(D.de)return evBusca();else if(D.c){save.sel=D.c;evD=null;sfx('coin')}else if(D.df){evD=Math.max(0,evD+ +D.df);sfx('coin')}else if(D.go)return ctPorta()?void 0:evJoga(evD);
 else if(D.hat){if(!L.h.includes(D.hat)||S.h[D.hat]||!paga(SEMP.hat))return;S.h[D.hat]=1;save.hats['ev_'+D.hat]=1;save.hat[save.sel]='ev_'+D.hat;evMsg=EVH[D.hat].n+' é seu, e '+CLASSES[save.sel].nome+' já está usando!';sfx('ach');top=1}
 else if(D.pet){if(D.pet!==L.p||save.pt[D.pet]||!paga(SEMP.pet))return;gainPet(D.pet);evMsg=PETS[D.pet].nome+' agora é seu! Leve na aventura pela tela de pets.';sfx('ach');top=1}
 else if(D.leg){if(S.b.q.leg||!paga(SEMP.leg))return;S.b.q.leg=1;const it=genItem(3,{cls:save.sel,tier:topLv()});save.inv.push(it);persist();sfx('evo');evTela();showItem(it.id,'Troca feita!');return}
 else if(D.po){if((S.b.q.po|0)>2||!paga(SEMP.po))return;S.b.q.po=(S.b.q.po|0)+1;save.po+=150;evMsg='+150 de pó mágico.';sfx('item')}else return;
 persist();evTela();$('mdo').scrollTop=top?0:y}
{const g=(ouro,po,x)=>Object.assign({ouro,po},x||{});fam('Desafios','sem1','Toda Segunda Tem','Jogue o Evento da Semana # vezes','x:selo',()=>(save.sem||{}).n|0,[1,10,50],[g(1500,50),g(9000,250,{item:3}),g(50000,900,{item:4})]);
 fam('Desafios','sem2','Colecionador de Selos','Junte # '+SEMC+' no total','x:selo',()=>(save.sem||{}).t|0,[100,1000,5000],[g(2000,70),g(15000,400,{item:3}),g(90000,1500,{item:4})])}
XCOL.selo='#ff6a8a';XI.selo=()=>{const T=(n,r1,r2)=>{ctx.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,r=i%2?r2:r1;ctx[i?'lineTo':'moveTo'](24+Math.cos(a)*r,24+Math.sin(a)*r)}ctx.closePath()};ctx.lineJoin='round';const g=ctx.createLinearGradient(10,8,38,40);g.addColorStop(0,'#ffb0c0');g.addColorStop(.5,'#e8305a');g.addColorStop(1,'#8a1030');
 T(14,18,15);ctx.fillStyle=g;ctx.strokeStyle='#4a0618';ctx.lineWidth=2.4;ctx.stroke();ctx.fill();ctx.beginPath();ctx.arc(24,24,11.5,0,7);ctx.strokeStyle='rgba(255,220,228,.75)';ctx.lineWidth=1.5;ctx.stroke();T(5,8.6,3.9);ctx.fillStyle='#ffe07a';ctx.strokeStyle='#6a2a06';ctx.lineWidth=1.6;ctx.stroke();ctx.fill()};
