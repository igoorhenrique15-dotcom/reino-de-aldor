// ================= CLASS EVOLUTIONS: stages 2 and 3, perks and final spells =================
// p.job = line of the class · p.jt = stage (1 = level 12, 2 and 3 below) · p.pk = perk taken at stage 2
const EVL=[32,55];
// bonus of a stage or perk: d damage · v life · a armor · c cooldown · r area · g life per second · s speed · k critical · K critical damage · m summons and pets · e dodge · x damage to bosses
const EVB={d:['dmgMul','de dano'],v:['maxHpMul','de vida'],a:['armor','de armadura'],c:['cdMul','de recarga'],r:['area','de área'],g:['regen','de vida por segundo'],s:['spdMul','de velocidade'],k:['crit','de crítico'],K:['critD','de dano crítico'],m:['petMul','de invocações'],e:['esq','de esquiva'],x:['bossMul','em chefes']};
function evFx(p,o){for(const k in o)if(k==='c')p.cdMul*=1-o.c;else p[EVB[k][0]]+=o[k];if(p.esq>.6)p.esq=.6}
const evTx=o=>Object.keys(o).map(k=>(k==='c'?'-':'+')+(k==='a'||k==='g'?o[k].toLocaleString('pt-BR'):Math.round(o[k]*100)+'%')+' '+EVB[k][1]).join(', ');
const EV={
 cruzado:{n:['Baluarte Solar','Catedral Viva'],b:[{v:.2,a:2,d:.1},{d:.25,v:.2,a:2}],arma:'A cruz corta também na diagonal',pk:[['Muralha',{v:.25,a:2}],['Lança da Fé',{d:.2,k:.05}]],
  f:['Catedral de Luz','#ffe08a','ad','Uma catedral gigante nasce do chão: os sinos ferem tudo em volta e curam você']},
 templario:{n:['Espada Jurada','Senhor das Mil Lâminas'],b:[{d:.25,g:1},{d:.3,k:.05}],arma:'A onda sai em três lâminas',pk:[['Fio Sagrado',{k:.08,K:.3}],['Marcha Firme',{s:.1,c:.07}]],
  f:['Juízo das Mil Espadas','#bfe0ff','a','Espadas santas chovem do céu e uma lâmina colossal encerra o julgamento']},
 arcebispo:{n:['Voz do Firmamento','Chave do Paraíso'],b:[{g:2,v:.15,d:.15},{d:.3,g:2}],arma:'A graça deixa um círculo que cura',pk:[['Bênção Longa',{r:.15,g:2}],['Verbo Ardente',{d:.25}]],
  f:['Portões do Paraíso','#fff0b8','ad','Os portões do céu se abrem e a luz inunda o campo, ferindo e curando']},
 exorcista:{n:['Caçador de Trevas','Juiz das Correntes'],b:[{d:.25,k:.03},{d:.3,c:.05}],arma:'O campo termina em pilares de luz',pk:[['Selo Rápido',{c:.09}],['Sentença',{x:.2,d:.1}]],
  f:['Correntes do Juízo','#ffd24a','ac','Correntes de luz prendem os inimigos e explodem uma a uma']},
 guardiao:{n:['Ancião da Mata','Raiz do Mundo'],b:[{v:.2,a:1,d:.15},{d:.25,v:.2,g:2}],arma:'As raízes também racham o chão em volta',pk:[['Casca Grossa',{v:.2,a:3}],['Raiz Funda',{d:.2,K:.2}]],
  f:['Árvore do Mundo','#8dffa0','ad','A primeira árvore desperta e o gigante de madeira esmaga o campo']},
 xama:{n:['Chama-Trovões','Olho da Tormenta'],b:[{d:.25,c:.05},{d:.3,r:.1}],arma:'Os raios caem em dobro e saltam',pk:[['Vento a Favor',{s:.12,e:.04}],['Nuvem Carregada',{d:.15,r:.1}]],
  f:['Tormenta Viva','#8fdcff','a','Um furacão de nuvens cobre o céu e descarrega dezenas de raios']},
 feiticeiro:{n:['Senhor das Cinzas','Arauto do Sol Negro'],b:[{d:.25,r:.08},{d:.35}],arma:'Cai mais um meteoro, enorme',pk:[['Brasa Eterna',{r:.18}],['Pavio Curto',{c:.09}]],
  f:['Sol Negro','#ff9a3a','ac','Um sol negro puxa tudo para perto e explode em supernova']},
 arcanista:{n:['Tecelão do Éter','Relojoeiro do Infinito'],b:[{c:.07,d:.15},{d:.25,c:.07}],arma:'Mais mísseis, e eles explodem',pk:[['Mente Clara',{c:.1}],['Foco Puro',{k:.07,K:.25}]],
  f:['Relógio do Infinito','#c79aff','ac','O tempo quase para, os ponteiros cortam tudo e a meia-noite estilhaça o campo']},
 lorde:{n:['Marechal de Ferro','Rei dos Estandartes'],b:[{v:.2,a:2,d:.1},{d:.3,v:.15}],arma:'A lança volta pelo outro lado',pk:[['Estandarte Alto',{d:.15,g:2}],['Aço Dobrado',{v:.2,a:3}]],
  f:['Carga do Exército Eterno','#8fc4ff','a','Um exército espectral atravessa o campo e o rei dá o golpe final']},
 berserker:{n:['Fera Escarlate','Filho da Lua Rubra'],b:[{d:.25,s:.05},{d:.3,k:.05}],arma:'As garras alcançam mais e fazem sangrar',pk:[['Sede',{g:3,v:.1}],['Ira Cega',{d:.2,k:.05}]],
  f:['Lua de Sangue','#ff4a4a','ad','A lua fica vermelha e cortes gigantes rasgam o campo, devolvendo vida']},
 cacador:{n:['Mira Certeira','Arqueiro das Estrelas'],b:[{d:.2,k:.05},{d:.3,K:.25}],arma:'O falcão espalha penas afiadas',pk:[['Instinto',{k:.08,x:.1}],['Asas Leves',{m:.3,s:.08}]],
  f:['Constelação do Arqueiro','#a8c8ff','s','As estrelas viram um arqueiro que dispara flechas de luz']},
 patrulheiro:{n:['Passo do Vento','Asa da Aurora'],b:[{s:.08,c:.06,d:.15},{d:.3,s:.07}],arma:'A rajada sai duas vezes e perfura',pk:[['Rastro Livre',{s:.1,e:.05}],['Corda Dupla',{c:.09}]],
  f:['Fênix da Aurora','#7affc8','a','Sob a aurora, uma fênix atravessa o campo três vezes e renasce em chamas']},
 trovador:{n:['Voz do Trovão','Cantor do Dragão'],b:[{d:.25,c:.05},{d:.3,r:.08}],arma:'O solo solta cinco raios',pk:[['Afinação',{c:.09}],['Volume Máximo',{d:.12,r:.12}]],
  f:['Dragão do Trovão','#6fe0ff','a','A música vira um dragão de raios que serpenteia pelo campo']},
 maestro:{n:['Regente Dourado','Maestro das Esferas'],b:[{r:.12,d:.15,v:.1},{d:.25,r:.12}],arma:'A sinfonia fecha com um acorde em volta',pk:[['Compasso',{c:.09}],['Harmonia',{v:.15,g:3}]],
  f:['Orquestra Celestial','#ffd88a','ac','Instrumentos de luz tocam em volta e cada compasso é uma onda de dano']},
 necromante:{n:['Pastor de Ossos','Barqueiro das Almas'],b:[{m:.3,v:.1,d:.1},{m:.35,d:.2}],arma:'Mais três esqueletos no exército',pk:[['Ossos Duros',{m:.35}],['Manto Frio',{v:.2,g:2}]],
  f:['Rio das Almas','#5ff0d0','ai','Um rio de almas arrasta os inimigos até a boca da morte']},
 demonologista:{n:['Pactuário das Chamas','Senhor do Portão'],b:[{d:.25,r:.06},{d:.35}],arma:'Os meteoros deixam o chão em chamas',pk:[['Pacto Cruel',{d:.3,v:-.1}],['Fome do Abismo',{r:.15,g:1.5}]],
  f:['Portão Infernal','#ff5a2a','ac','O portão do inferno puxa os inimigos e uma mão colossal os esmaga']},
 inabalavel:{n:['Mente de Ferro','Aquele que Nada Abala'],b:[{d:.18,v:.12,a:1},{d:.25,v:.14,a:1}],arma:'O golpe volta uma segunda vez e cura',pk:[['Sangue Frio',{d:.12,k:.05}],['Pele de Pedra',{v:.15,a:2}]],
  f:['Cidadela Interior','#ff3a5a','ad','Torres negras protegem você enquanto um olho gigante varre a horda']},
};
const evAll=j=>[JOBS[j].nome].concat(EV[j].n);
const jtOf=p=>p&&p.job?p.jt||1:0;
const evTit=p=>(p.job?evAll(p.job)[jtOf(p)-1]:CLASSES[p.cls].nome)+renTx(p);
const finId=j=>'f_'+j,evCls=j=>Object.keys(CLASSES).find(c=>CLASSES[c].jobs.includes(j));
for(const j in EV){const[n,cor,tg,desc]=EV[j].f;SK[finId(j)]={nome:n,cor,tg,pw:10,desc,cd:l=>18-l*.35,fin:j}}
for(const j in EV)if(HOLYSRC[JOBS[j].arma])HOLYSRC[finId(j)]=1;SUMSRC.f_necromante=1;
// spells never come more often than this, however fast the hero is: the damage grows instead
const FINCD=11,finCdMax=(id,w,p)=>SK[id].fin?Math.max(FINCD,SK[id].cd(w.lv)*p.cdMul):Math.max(.15,SK[id].cd(w.lv)*p.cdMul);
{const g=(ouro,po,x)=>Object.assign({ouro,po},x||{});
 for(const j in EV)fam('Heróis','ev_'+j,EV[j].n[1],'Chegue à evolução final de '+JOBS[j].nome,'cls:'+evCls(j)+':'+j,()=>(save.st.ev3||{})[j]||0,[1],[g(1200,50,{item:2})]);
 fam('Heróis','ev3','Mil Destinos','Chegue à evolução final em # caminhos diferentes','x:heroi',()=>Object.keys(save.st.ev3||{}).length,[4,8,16],[g(3000,100,{item:3}),g(9000,250,{item:3}),g(50000,900,{item:4})])}

// ----- climbing the stages -----
function evCheck(){const p=G.p,s=jtOf(p),q=k=>G.queue.includes(k)||G.modal===k;if(!s)return;if(s===1&&p.lv>=renNv(p,1)&&!q('job2'))G.queue.unshift('job2');else if(s===2&&p.lv>=renNv(p,2)&&!q('job3'))G.queue.unshift('job3')}
// what does not need an answer of the player; true when the queue can go on
function evQueue(){while(G.queue.length&&!G.modal&&!G.over){const k=G.queue[0];if(k==='job3'){G.queue.shift();evUp(3)}else if(k==='job2'&&(save.auto||save.autoGame)){G.queue.shift();applyPerk(autoPerk())}else break}}
function autoPerk(){const p=G.p,F=hLd(p.cls).foco,W={dano:{d:3,c:3,k:2,K:1.2,x:1,r:1.4,m:.4},critico:{k:4,K:2.4,d:2,c:2,x:1},magia:{c:3.4,r:3,d:2.4,k:1},tanque:{v:4,a:.4,g:.35,e:3,d:1},feras:{m:4,d:1.6,v:1.4},fortuna:{d:2,c:2,s:2,k:2}}[F]||{};
 const s=EV[p.job].pk.map(k=>Object.keys(k[1]).reduce((a,b)=>a+(W[b]||.3)*k[1][b],0));return s[1]>s[0]?1:0}
const perkHtml=(k,i)=>`<button class="opt evo" data-pk="${i}">${img('ps:'+perkIc(k[1]))}<span><b>${k[0]}</b><small>${evTx(k[1])}</small></span></button>`;
const perkIc=o=>({d:'forca',v:'vitalidade',a:'armadura',c:'agilidade',r:'area',g:'regen',s:'botas',k:'precisao',K:'precisao',m:'dominio',e:'botas',x:'forca'})[Object.keys(o)[0]];
function evPanel(){const p=G.p,E=EV[p.job];$('lvlt').textContent='Segunda evolução!';$('lvls').textContent='Escolha um talento';
 $('lvlo').innerHTML=`<div class="evh"><canvas data-p="hero:${p.cls}:${p.job}_2"></canvas><span><b>${E.n[0]}</b><small>${evTx(E.b[0])}. ${SK[JOBS[p.job].arma].nome}: ${E.arma.charAt(0).toLowerCase()+E.arma.slice(1)}.</small></span></div>`+E.pk.map(perkHtml).join('')}
function applyPerk(i){const p=G.p;if(jtOf(p)!==1)return;const k=EV[p.job].pk[i]||EV[p.job].pk[0];p.pk=i;evFx(p,k[1]);evUp(2,k)}
function evUp(s,perk){const p=G.p,E=EV[p.job];if(!E||jtOf(p)!==s-1)return;p.jt=s;evFx(p,E.b[s-2]);recalcHp();if(s===3){addWeapon(finId(p.job));p.weapons[finId(p.job)].cd=3;stIn('ev3',p.job);G.toasts.push({h:'Magia final',t:E.f[0],ic:'sk:'+finId(p.job),life:5,max:5})}
 else G.toasts.push({h:'Talento',t:perk[0],ic:'ps:'+perkIc(perk[1]),life:4,max:4});
 p.inv=Math.max(p.inv,2);G.flash=Math.max(G.flash,.45);G.evB={s,t:E.n[s-2],l:3.2,m:3.2,c:CLASSES[p.cls].cor};evShow(s);near(p.x,p.y,170,e=>{if(!e.boss&&!e.prop){const d=Math.hypot(e.x-p.x,e.y-p.y)||1;e.vx+=(e.x-p.x)/d*330;e.vy+=(e.y-p.y)/d*330}});sfx('evo');shakeIt(.3);evCheck()}
function evShow(s){const p=G.p;G.fin.push({k:'_ev',s,t:0,o:-1,dur:2.5,follow:1,x:p.x,y:p.y,R:s>2?230:170,c:CLASSES[p.cls].cor,job:p.job});p.evs=s}
// the friend changed stage: the same show around them
function evAlly(){const p=G.p,s=jtOf(p);if(s>1&&(p.evs||0)<s){if(p.evs!=null)evShow(s);p.evs=s}else if(p.evs==null)p.evs=s}

// ----- the spell of the line gets stronger from stage 2 on -----
const EVA={
 cruz(w){G.later.push({t:.2,f(){const p=G.p,L=AR(150+w.lv*7);G.fin.push({k:'_xis',t:0,o:-1,dur:.55,follow:1,x:p.x,y:p.y,R:L});for(let i=0;i<4;i++)lineHit(p.x,p.y,Math.PI/4+i*Math.PI/2,L,20,42+w.lv*15,'cruz')}})},
 onda(w,n){for(const q of G.proj.slice(n)){if(q.src!=='onda')continue;const a=Math.atan2(q.vy,q.vx);for(const s of[-.42,.42])proj({src:'onda',k:'wave',x:q.x,y:q.y,vx:Math.cos(a+s)*440,vy:Math.sin(a+s)*440,r:q.r*.8,dmg:q.dmg*.45,pierce:999,life:1.05,col:'#ffd24a'})}},
 graca(w){const c=clusterPoints(1,80);if(c.length)G.later.push({t:.7,f(){G.zones.push({k:'sanct',x:c[0].x,y:c[0].y,R:AR(84),life:2.6,max:2.6,tick:.4,tt:0,dmg:9+w.lv*3.4,heal:1.5+w.lv*.2,hacc:0,src:'graca',rot:0})}})},
 exorcismo(w){G.later.push({t:2.35,f(){const p=G.p,R=AR(150+w.lv*6);for(let i=0;i<7;i++){const a=i/7*TAU;fx('pillar',p.x+Math.cos(a)*R*.8,p.y+Math.sin(a)*R*.5,22,.6,'#ffe680')}fx('ring',p.x,p.y,R*1.15,.5,'#ffe680');sfx('holy');hitArea(p.x,p.y,R*1.1,44+w.lv*15,'exorcismo',140)}})},
 urso(w){for(let i=0;i<4;i++)G.later.push({t:.8+i*1.35,f(){const p=G.p,R=AR(120+w.lv*4);fx('quake',p.x,p.y+8,R,.55,'#8fd86a',{cracks:cracksN(9)});for(let j=0;j<(LOW?3:7);j++){const a=j/7*TAU;fx('espinho',p.x+Math.cos(a)*R*.8,p.y+Math.sin(a)*R*.5,0,.55,'#8fd04a',{s:1.1})}shakeIt(.15);sfx('boom');hitArea(p.x,p.y,R,24+w.lv*8.5,'urso',160)}})},
 tempestade(w){const n=5+Math.floor(w.lv/2);for(let i=0;i<n;i++)G.later.push({t:.15+i*.19,f(){const c=clusterPoints(3,50);if(!c.length)return;const e=c[i%c.length];boltFx(e.x,e.y,'#c8f0ff',.8);hitArea(e.x,e.y,AR(48),26+w.lv*9,'tempestade',0,0,.25);if(i%3===0)chain(e.x,e.y-20,200,3,16+w.lv*6,'tempestade','#9fe0ff')}})},
 meteoro(w){const c=clusterPoints(1,110);if(c.length)G.meteors.push({x:c[0].x,y:c[0].y,t:1.15,max:1.15,R:AR(118+w.lv*4),dmg:70+w.lv*22,src:'meteoro'})},
 misseis(w,n){const L=G.proj.slice(n).filter(q=>q.src==='misseis');for(const q of L){q.aoe=AR(34);q.ex='arcano'}for(const q of L.slice(0,3))proj({src:'misseis',k:'miss',ex:'arcano',x:q.x,y:q.y,vx:-q.vx,vy:-q.vy,r:6,dmg:q.dmg*.7,life:3,home:q.home,aoe:AR(34)})},
 lanca(w){G.later.push({t:.24,f(){const p=G.p,R=AR(155+w.lv*10),a=p.castA+Math.PI;fx('sweep',p.x,p.y-10,R,.4,'#ffe08a',{a});fxs('fx6',p.x+Math.cos(a)*R*.5,p.y-10+Math.sin(a)*R*.5,{s:R/110,rot:a,life:.3,max:.3});fx('quake',p.x,p.y+6,R*.7,.45,'#ffc23a',{cracks:cracksN(6)});arcHit(R,a,1.35,34+w.lv*11,'lanca',170)}})},
 furia(w){const p=G.p,R=AR(140+w.lv*6);for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.random();fx('claw',p.x+Math.cos(a)*R*.62,p.y-8+Math.sin(a)*R*.5,R*.55,.36,'#ff2a3a',{a})}near(p.x,p.y,R,e=>{if(tgOk(e)&&Math.hypot(e.x-p.x,e.y-p.y)<R+e.r){hitEnemy(e,12+w.lv*4,0,0,40,'furia');curse(e,3,10+w.lv*4,'furia','#ff4a4a',0)}})},
 rajada(w,n){const L=G.proj.slice(n).filter(q=>q.src==='rajada').map(q=>[q.vx,q.vy,q.dmg]);for(const q of G.proj.slice(n))if(q.src==='rajada')q.pierce+=1;G.later.push({t:.16,f(){const p=G.p;for(const[vx,vy,d]of L)proj({src:'rajada',k:'starrow',x:p.x,y:p.y-14,vx:vx*1.05,vy:vy*1.05,r:5,dmg:d*.55,pierce:2,life:.95,col:'#7affc8'})}})},
 amorfati(w){G.later.push({t:.45,f(){filFati(w,.55);heal(G.p.maxHp*.03,1)}})},
 solo(){const z=G.zones[G.zones.length-1];if(z&&z.k==='solo'){z.nb=5;z.dmg*=.92}},
 sinfonia(w){G.later.push({t:1.05,f(){const p=G.p,R=AR(170+w.lv*7);fx('scream',p.x,p.y-10,R,.6,'#ffd86a');fx('ring',p.x,p.y,R*1.1,.6,'#ff9ad0');for(let i=0;i<8;i++){const a=i/8*TAU;fx('notepop',p.x+Math.cos(a)*R*.7,p.y+Math.sin(a)*R*.5,40,.45,NOTEC[i%4])}glyphs(p.x,p.y-14,'nota','#ffe9a0',8,170);sfx('nota');hitArea(p.x,p.y,R,34+w.lv*11,'sinfonia',130)}})},
 mortos(w){summon('esq',7+Math.floor(w.lv/2),15,30+w.lv*12,'mortos');const p=G.p;fx('ring',p.x,p.y,AR(150),.6,'#8fffc0');hitArea(p.x,p.y,AR(130),20+w.lv*7,'mortos',120)},
 inferno(w){for(const m of G.meteors)if(m.src==='inferno'&&!m.q){m.q=1;G.later.push({t:m.max+.03,f(){G.zones.push({k:'fogoP',x:m.x,y:m.y,R:m.R*.95,life:2.6,max:2.6,tick:.4,tt:.2,dmg:8+w.lv*3,src:'inferno'})}})}},
};
EXC.arcano=['#c27bff','#b070ff','!#e0b0ff','#f0d8ff','#8a4aff'];
for(const j in JOBS){const id=JOBS[j].arma,o=FIRE[id],f=EVA[id];if(o&&f)FIRE[id]=w=>{const n=G.proj.length,r=o(w);if(r!==false&&jtOf(G.p)>1&&G.p.job===j)f(w,n);return r}}
// the falcon drops sharp feathers on every hit
function evFalcao(F,w){if(jtOf(G.p)<2)return;const o=Math.random()*6;for(let i=0;i<7;i++){const a=o+i/7*TAU;proj({src:'falcao',k:'flecha',x:F.x,y:F.y-6,vx:Math.cos(a)*420,vy:Math.sin(a)*420,r:6,dmg:13+w.lv*5,pierce:1,life:.42,col:'#ffd890'})}fx('ring',F.x,F.y,60,.3,'#ffd890')}
