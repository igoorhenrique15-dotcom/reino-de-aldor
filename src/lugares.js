// ================= HOSPITAL, SHOPPING MALL AND THRONE: monsters, bosses and the places themselves =================
// The end of the journey, and the hardest part of it. What is different there, besides the numbers (perigo.js): pmin (least part of the life that any hit takes),
// rev (how many times the hero may come back in a match), vel (pace of the monsters), hor (size of the hordes) and rec (the recommended power counts all that).
{const i0=SPRI.length;for(const k in LUGS){if(k.startsWith('f2_'))TARDE.add(i0+LUGS[k].i);LUGS[k].i+=i0;SPR[k]=LUGS[k]}for(const u of LUGI)SPRI.push(u)}
const LUGM={
 ratolab:{n:'Cobaia Fugitiva',s:'ratolab',hp:34,spd:112,dmg:11,r:11,xp:1,b:'weave'},
 paciente:{n:'Paciente Esquecido',s:'paciente',hp:64,spd:74,dmg:14,r:13,xp:2,b:'',e:1},
 rastejante:{n:'Rastejante',s:'rastejante',hp:74,spd:100,dmg:14,r:12,xp:3,b:'lunge',e:1},
 cadeira:{n:'Cadeira Vazia',s:'cadeira',hp:118,spd:86,dmg:18,r:15,xp:5,b:'charge'},
 enfermeira:{n:'Enfermeira da Noite',s:'enfermeira',hp:136,spd:72,dmg:17,r:13,xp:7,b:'shoot',shot:'seringa',e:1},
 almap:{n:'Alma em Espera',s:'almap',hp:150,spd:92,dmg:18,r:14,xp:7,b:'ghost',fly:14,e:1},
 massa:{n:'Massa Viva',s:'massa',k:1.3,hp:340,spd:50,dmg:24,r:18,xp:12,b:'slam',e:1},
 residente:{n:'Residente',s:'residente',hp:230,spd:100,dmg:21,r:13,xp:11,b:'blink',e:1},
 acougue:{n:'Enfermeiro da Ala 7',s:'acougue',k:1.25,hp:430,spd:66,dmg:27,r:18,xp:15,b:'charge',e:1},
 presente:{n:'Presente Faminto',s:'presente',hp:38,spd:74,dmg:12,r:13,xp:1,b:'hop'},
 ursinho:{n:'Ursinho de Pelúcia',s:'ursinho',hp:66,spd:106,dmg:14,r:14,xp:2,b:'lunge'},
 consumidor:{n:'Cliente Fiel',s:'consumidor',hp:86,spd:90,dmg:15,r:13,xp:3,b:'weave',e:1},
 carrinho:{n:'Carrinho Desgovernado',s:'carrinho',hp:126,spd:92,dmg:19,r:14,xp:5,b:'charge'},
 manequim:{n:'Manequim',s:'manequim',hp:150,spd:96,dmg:22,r:13,xp:7,b:'manequim'},
 seguranca:{n:'Vigia Noturno',s:'seguranca',hp:210,spd:96,dmg:21,r:14,xp:9,b:'lunge'},
 palhacob:{n:'Animador de Festa',s:'palhacob',hp:240,spd:104,dmg:22,r:15,xp:11,b:'blink'},
 cameraz:{n:'Câmera de Segurança',s:'cameraz',hp:190,spd:70,dmg:21,r:16,xp:11,b:'shoot',shot:'laser',fly:22},
 noiva:{n:'Noiva da Vitrine',s:'noiva',hp:300,spd:82,dmg:25,r:14,xp:14,b:'shoot',shot:'veu'},
 diabrete:{n:'Diabrete de Cinza',s:'diabrete',hp:42,spd:118,dmg:13,r:12,xp:1,b:'weave'},
 diabov:{n:'Diabo Vermelho',s:'diabov',hp:96,spd:102,dmg:17,r:14,xp:3,b:'lunge'},
 fumaca:{n:'Demônio de Fumaça',s:'fumaca',hp:128,spd:92,dmg:18,r:16,xp:5,b:'ghost'},
 ferainf:{n:'Fera do Inferno',s:'ferainf',hp:190,spd:96,dmg:21,r:16,xp:7,b:'charge'},
 sugador:{n:'Sugador de Mentes',s:'sugador',hp:180,spd:72,dmg:20,r:15,xp:9,b:'shoot',shot:'mente'},
 eletrico:{n:'Demônio Elétrico',s:'eletrico',hp:230,spd:104,dmg:22,r:15,xp:11,b:'blink'},
 ferrugem:{n:'Diabo de Ferrugem',s:'ferrugem',hp:330,spd:84,dmg:25,r:15,xp:13,b:'charge'},
 devorador:{n:'Devorador de Almas',s:'devorador',hp:320,spd:88,dmg:26,r:17,xp:14,b:'ghost'},
 atormentador:{n:'Atormentador',s:'atormentador',hp:460,spd:62,dmg:30,r:17,xp:17,b:'slam'}
};
const LUGB={
 b_rato:{n:'Cobaia Número Um',s:'ratolab',c:[0,1.5,.92],up:3,hp:3300,r:36,spd:112,cor:'#ffb0c0',mv:['investida3','manada:ratolab','pulo','anel']},
 b_enfermeira:{n:'Enfermeira-Chefe',s:'b_enfermeira',up:2,hp:5600,r:30,spd:84,cor:'#a8fff0',e:1,mv:['leque','perseguidor','manada:enfermeira','chuva:veneno']},
 b_anestesista:{n:'O Anestesista',s:'b_anestesista',up:2,hp:9000,r:30,spd:72,cor:'#5ad8e0',mv:['poca','espiral','teia','sopro']},
 b_massa:{n:'Carniceiro do Necrotério',s:'b_massa',up:3,hp:12600,r:38,spd:82,cor:'#9adc6a',e:1,mv:['investida3','terremoto','manada:rastejante','enterrar']},
 b_acougue:{n:'Porteiro da Ala 7',s:'acougue',c:[0,.75,.8],up:2,hp:16800,r:40,spd:76,cor:'#e06a5a',e:1,mv:['foices','investida3','pulo','pedras']},
 b_medico:{n:'Doutor Bisturi',s:'b_medico',up:2,hp:33000,r:34,spd:84,cor:'#7ab4ff',mv:['foices','laser','piscar','chuva:sangue','leque','manada:paciente']},
 s_paciente:{n:'Paciente Zero',s:'s_paciente',up:3,hp:50000,r:38,spd:98,cor:'#8affd8',sec:1,e:1,mv:['piscar','tentaculos','investida3','poca','espiral']},
 b_palhaco2:{n:'Rei da Recreação',s:'b_palhaco2',up:3,hp:3600,r:34,spd:104,cor:'#ffe04a',mv:['pulo','moedas','piscar','manada:presente']},
 b_ursao:{n:'Urso Cor-de-Rosa',s:'b_ursao',up:3,hp:6200,r:44,spd:88,cor:'#ff9ad0',mv:['investida3','terremoto','manada:ursinho','pulo']},
 b_caixa:{n:'Oferta Relâmpago',s:'presente',c:[150,1.4,1.2],up:3,hp:9800,r:40,spd:80,cor:'#ffb43a',mv:['pulo','chuva:bomba','moedas','anel2']},
 b_seguranca:{n:'Chefe da Segurança',s:'b_seguranca',up:2,hp:13600,r:32,spd:92,cor:'#6a9aff',mv:['laser','investida3','manada:seguranca','cruz']},
 b_noiva:{n:'A Noiva que Esperou',s:'b_noiva',up:2,hp:18200,r:30,spd:86,cor:'#ffd0e4',e:1,mv:['perseguidor','chuva:petala','piscar','onda','manada:noiva']},
 b_gerente:{n:'O Gerente',s:'b_gerente',up:2,hp:35500,r:34,spd:82,cor:'#ff6a6a',mv:['moedas','investida3','laser','manada:manequim','leque','chuva:bomba']},
 s_manequim:{n:'O Primeiro Manequim',s:'s_manequim',up:3,hp:54000,r:40,spd:96,cor:'#ffe0a0',sec:1,mv:['piscar','cruz','manada:manequim','investida3','espiral']},
 b_capitaofogo:{n:'Capitão das Chamas',s:'b_capitaofogo',up:3,hp:4200,r:40,spd:98,cor:'#ff5a2a',fly:10,mv:['investida3','sopro','chuva:fogo']},
 b_guardiao:{n:'Guardião do Portão',s:'b_guardiao',up:3,hp:7200,r:38,spd:92,cor:'#5ae0d8',fly:14,mv:['cruz','piscar','leque','chuva:raio']},
 b_raksha:{n:'Mestre das Ilusões',s:'b_raksha',up:3,hp:11200,r:36,spd:96,cor:'#6ab4ff',mv:['piscar','perseguidor','espiral','manada:eletrico']},
 b_geryon:{n:'Porteiro do Abismo',s:'b_geryon',up:3,hp:15400,r:42,spd:76,cor:'#c8a06a',mv:['tentaculos','sopro','investida3','poca']},
 b_ferro:{n:'Senhor de Ferro',s:'b_ferro',up:3,hp:20500,r:46,spd:70,cor:'#b0b8c8',mv:['terremoto','laser','foices','pedras','manada:ferrugem']},
 b_vorath:{n:'Vorath, o Primeiro Rei',s:'vorath',up:2,hp:40000,r:48,spd:84,cor:'#ff8a2a',mv:['cruz','investida3','chuva:fogo','foices','f_meteoro','anel2']},
 s_fim:{n:'O Fim de Tudo',s:'s_fim',up:3,hp:60000,r:46,spd:90,cor:'#e8e0ff',sec:1,fly:10,mv:['espiral','f_eclipse','cruz','piscar','chuva:alma','anel2']}
};
Object.assign(MON,LUGM);Object.assign(BOSS,LUGB);
Object.assign(SHOT,{seringa:['#a8fff0',250,5],veu:['#ffe4f4',185,9],mente:['#d08aff',175,9]});
Object.assign(MCOLS,{ratolab:'#f0c0c8',paciente:'#b8d8f0',rastejante:'#c85a5a',cadeira:'#98a0b0',enfermeira:'#e8f0f4',almap:'#8affd0',massa:'#d84a4a',residente:'#a8d8e0',acougue:'#a8b898',presente:'#5aa85a',ursinho:'#a8744a',consumidor:'#c84a4a',carrinho:'#a8b0c8',manequim:'#f0e6e6',seguranca:'#5a7ad8',palhacob:'#5ad85a',cameraz:'#b0b8c8',noiva:'#f8f4fa',diabrete:'#b0b4c0',diabov:'#e04a3a',fumaca:'#a8a8b0',ferainf:'#c02a2a',sugador:'#c890d8',eletrico:'#4a90e0',ferrugem:'#b0603a',devorador:'#8a6ab8',atormentador:'#e0b03a'});
Object.assign(KGRP,{cadeira:'cadeira'});
// the same order of bonuses of the old cards goes on
{const S=[['hp',3],['spd',2],['crit',1],['dmg',3],['arm',1],['reg',.2],['cd',1],['ima',8],['critd',5],['area',2],['esq',1],['xp',4],['petd',5],['ouro',5]];let i=3;for(const k in LUGM){const[a,v]=S[i++%S.length];CARDS[k]=[LUGM[k].n,a,v]}
 const B=[['spd',3],['xp',8],['dmg',6],['hp',8],['arm',2],['dmg',8],['crit',3],['cd',3],['critd',15],['area',5],['roubo',.4],['petd',15]];i=2;for(const k in LUGB){const[a,v]=B[i++%B.length];CARDS[k]=[LUGB[k].n,a,LUGB[k].sec?+(v*2).toFixed(1):v]}}
const LUGC={
 ratolab:'botas spd4.5 crit1.5',paciente:'armadura hp9.5',rastejante:'capa esq2.5 !veneno14veneno',cadeira:'botas spd4 !andar6',enfermeira:'armadura cura.25 !suga5',almap:'capa esq4 !contra45',massa:'armadura hp6 !espelho40',residente:'arma crit3 critd5',acougue:'arma dmg4.5 !furia10',
 b_rato:'botas spd6 !andar15',b_enfermeira:'armadura cura.35 !colhe7',b_anestesista:'elmo cd3 !tonto12',b_massa:'armadura hp9 !aura50veneno',b_acougue:'arma dmg4 !ceifa7',b_medico:'arma critd9 !critx60',s_paciente:'acess petd16 dmg3 !alma4',
 presente:'acess sorte12 ouro10',ursinho:'acess petd9 !mira20',consumidor:'acess ouro20 xp6',carrinho:'botas spd4.5 !pisada40',manequim:'escudo def4 !bloqueio4',seguranca:'escudo def3 !vinga9',palhacob:'capa esq3 !explode5',cameraz:'elmo area3 !eco4',noiva:'elmo cd3 !encanta4',
 b_palhaco2:'acess sorte20 !tesouro8',b_ursao:'armadura hp9 !cerco14',b_caixa:'acess ouro28 !saque28',b_seguranca:'escudo def4.5 !bloqueio11',b_noiva:'elmo cd3.5 !encanta12',b_gerente:'acess chefe10 ouro20 !execut18',s_manequim:'capa esq6 critd8 !contra140',
 diabrete:'botas spd4.5 dmg2',diabov:'arma dmg4 crit1.5',fumaca:'capa esq4 spd2.5',ferainf:'arma dmg3 !frenesi5',sugador:'elmo xp14 cd2',eletrico:'elmo area3 !raio8',ferrugem:'escudo def4.5 arm3',devorador:'armadura hp5 roubo.45',atormentador:'arma critd9 !tonto4',
 b_capitaofogo:'arma dmg4 !meteoro11',b_guardiao:'escudo def5 !escudo16',b_raksha:'capa esq4 !eco9',b_geryon:'botas spd5.5 !pisada115',b_ferro:'escudo def5 arm4 !casco20',b_vorath:'arma dmg5.5 !estil46',s_fim:'elmo cd4.5 area5 dmg3 !eco8'};
for(const k in LUGC){CATAB[k]=LUGC[k];const i=LUGC[k].indexOf(' ');CAD[k]=Object.assign({sl:LUGC[k].slice(0,i)},caLe(LUGC[k].slice(i+1)))}
for(const[id,C]of Object.entries({
 plantao:{n:'Plantão da Madrugada',c:'#8affe0',p:[[1,['enfermeira','b_enfermeira']],[1,['residente','b_medico','b_anestesista']],[1,['paciente','s_paciente','acougue','b_acougue']]],b:'hp9 cura.4 !suga9',f:['tanque','magia'],cl:['sacerdote','paladino','druida']},
 liquida:{n:'Liquidação da Meia-Noite',c:'#ffb0dc',p:[[1,['manequim','s_manequim']],[1,['presente','b_caixa','ursinho','b_ursao']],[1,['carrinho','consumidor','b_gerente']]],b:'ouro40 sorte30 dmg4 !saque20',f:['fortuna','critico'],cl:['bardo','arqueiro']},
 corte666:{n:'Corte do Primeiro Rei',c:'#ff6a3a',p:[[1,['b_vorath','s_fim']],[1,['devorador','atormentador','ferainf']],[1,['diabov','ferrugem','b_capitaofogo','b_ferro']]],b:'dmg9 critd10 !estil30',f:['dano','critico'],cl:['guerreiro','bruxo','mago','filosofo']}})){C.id=id;C.q=C.p.reduce((a,x)=>a+x[0],0);CACB[id]=Object.assign(C,caLe(C.b))}
// ----- songs -----
const SONGL=SONGS.length;SONGS.push(
 {bpm:74,ch:[[50,53,57,61],[49,53,56,60],[48,51,55,59],[49,52,56,61]],lead:'sine',w:'triangle',a:[0,3,1,3,2,3,1,3],m:'3-------4-3-----2-------3-2-----1-------2-----3-4-----3-2-------'},
 {bpm:96,ch:[[60,64,68,71],[58,62,65,69],[56,60,63,67],[55,59,62,65]],lead:'triangle',w:'sine',a:[0,2,3,0,2,3,1,3],m:'4-3-2---3-2-1---2---3---4-------5-4-3---4-3-2---1---2---3-------'},
 {bpm:118,ch:[[45,48,52,57],[41,45,48,53],[43,46,50,55],[40,44,47,52]],lead:'sawtooth',w:'sawtooth',drums:1,a:[0,0,2,0,3,0,2,1],m:'4---4---5---4---3---3---4-------5---5---6---5---4---3---2-------'});
// ----- the places -----
MAPS[HOSP]={nome:'Hospital Abandonado',song:SONGL,d:'A energia falha, as macas andam sozinhas e o plantão nunca acabou.',en:[['ratolab',0],['paciente',40],['rastejante',110],['cadeira',190],['enfermeira',280],['almap',370],['massa',470],['residente',580],['acougue',700]],bosses:['b_rato','b_enfermeira','b_anestesista','b_massa','b_acougue','b_medico'],sec:'s_paciente',pmin:.03,rec:1.75,rev:3,vel:1.1,hor:1.12};
MAPS[MALL]={nome:'Shopping à Meia-Noite',song:SONGL+1,d:'As lojas fecharam, as luzes ficaram acesas e os manequins mudam de lugar quando você vira.',en:[['presente',0],['ursinho',40],['consumidor',110],['carrinho',190],['seguranca',290],['palhacob',390],['cameraz',500],['noiva',620]],sp:['manequim',45,.3],bosses:['b_palhaco2','b_ursao','b_caixa','b_seguranca','b_noiva','b_gerente'],sec:'s_manequim',pmin:.036,rec:1.75,rev:3,vel:1.14,hor:1.16};
MAPS[TRONO]={nome:'Trono de Vorath',song:SONGL+2,d:'O salão do primeiro rei. Todas as armadilhas dos outros reinos nasceram aqui.',en:[['diabrete',0],['diabov',40],['fumaca',110],['ferainf',200],['sugador',290],['eletrico',390],['ferrugem',490],['devorador',600],['atormentador',710]],bosses:['b_capitaofogo','b_guardiao','b_raksha','b_geryon','b_ferro','b_vorath'],sec:'s_fim',pmin:.044,rec:1.75,rev:3,vel:1.18,hor:1.2};
MORD.push(HOSP,MALL,TRONO);{const mu=[21000,52000,130000],dm=[350,590,980],lo=[6.3,7,7.8];[HOSP,MALL,TRONO].forEach((id,i)=>Object.assign(MAPS[id],{id,pos:12+i,lv:6+i/2,mult:mu[i],dm:dm[i],loot:lo[i],bh:3.42+i*.16}))}
CJMAP[HOSP]=['almas','sagrado','vazio'];CJMAP[MALL]=['fortuna','sombras','cacada'];CJMAP[TRONO]=['dragao','sangue','juramento'];
// who had already won the Temple finds the road open
if((save.dw[11]||0)>0&&!save.mapU[HOSP]){save.mapU[HOSP]=1;save.mapN=HOSP}
{const f=mkEnemy;mkEnemy=(ty,x,y)=>{const e=f(ty,x,y);if(ty==='manequim'&&Math.random()<.5)e.s='manequimh';return e}}
// ----- second forms and the attack that only each one has -----
Object.assign(F2,{
 b_medico:{n:'Doutor de Mil Braços',s:'f2_medico',up:2,r:48,spd:66,cor:'#ff5a7a',a:'alma',mv:['f_bisturi','tentaculos','leque','f_bisturi','chuva:sangue','investida3']},
 b_gerente:{n:'O Dono de Tudo',s:'f2_gerente',up:2,r:44,spd:76,cor:'#ffb02a',a:'ouro',mv:['f_liquida','moedas','cruz','f_liquida','chuva:fogo','anel2']},
 b_vorath:{n:'Vorath sem a Coroa',s:'f2_vorath',up:2,r:58,spd:86,cor:'#ff4a1a',a:'fogo',mv:['f_coroa','f_meteoro','cruz','f_coroa','investida3','f_eclipse']}});
Object.assign(BM,{
 // cuts side by side, each set in another direction: stand between two of them, then move again
 f_bisturi:{tl:.7,go(e){e.at=1.8;e.sk=0;e.sa=Math.random()*TAU;sfx('boss')},dur:2.9,tick(e,dt,k){const n=e.rg?5:4;if(e.sk<n&&k>=e.sk/n*.82){const p=G.p,q=passoDe(p,30),a=e.sa+e.sk*.79,o=rnd(-30,30);for(let i=-3;i<=3;i++){const s=i*88+o;hzL(e,p.x+q[0]-Math.sin(a)*s,p.y+q[1]+Math.cos(a)*s,a,1300,14,1,{v:'bisturi',col:'#ff6a8a'})}e.sk++;sfx('zap')}}},
 // whole aisles fall at once; one stays standing, and it is never the same one twice
 f_liquida:{tl:.8,go(e){e.at=2;e.sk=0;e.lg=9;sfx('boss')},dur:3.3,tick(e,dt,k){const n=e.rg?4:3;if(e.sk<n&&k>=e.sk/n*.86){const p=G.p,v=e.sk&1;let g;do g=Math.floor(rnd(-1,2));while(g===e.lg);e.lg=g;for(let i=-5;i<=5;i++)if(i!==g)hzL(e,p.x+(v?0:i*112),p.y+(v?i*104:0),v?0:Math.PI/2,1300,50,1.3,{v:'bomba',col:'#ffb02a'});for(let i=0;i<7;i++)eshot(e,Math.random()*TAU,rnd(150,230),7,'#ffd24a',{k:'moeda'});e.sk++;sfx('coin')}}},
 // the points of the crown: rays that cross over the hero, then the gaps between them, then the ring
 f_coroa:{tl:.75,go(e){e.at=2;e.sk=0;const p=G.p;e.jx=p.x;e.jy=p.y;e.sa=Math.random()*TAU;const n=5,W=(f,t,w)=>{for(let i=0;i<n;i++)hzL(e,e.jx,e.jy,e.sa+(i+f*.5)*Math.PI/n,1400,w,t,{v:'fogo',col:'#ffb03a'})};W(0,1.05,19);W(1,1.95,19);hzB(e,e.jx,e.jy,0,118,2.05,{v:'fogo',col:'#ff5a1a'});if(e.rg){W(0,2.85,19);hzB(e,e.jx,e.jy,150,320,2.9,{v:'fogo',col:'#ff5a1a',gw:.55,g:Math.random()*TAU})}},dur:2.6}
});
// ----- prizes -----
Object.assign(PETS,{
 cobaia:{nome:'Cobaia',s:'ratolab',k:.9,cor:'#ffb0c0',ab:'coleta',desc:'Fugiu do laboratório e traz cristais e moedas de longe',evo:PETS.gosmo.evo,ovo:1,mul:1.6},
 pelucia:{nome:'Ursinho',s:'ursinho',k:.62,cor:'#c88a5a',ab:'investida',desc:'Fofo até alguém chegar perto de você',evo:PETS.javali.evo,ovo:1,mul:1.9},
 cinzinha:{nome:'Cinzinha',s:'diabrete',k:.72,cor:'#b8bccc',ab:'bolafogo',desc:'Um diabrete que trocou de lado e atira fogo',evo:PETS.imp.evo,ovo:1,mul:2.2}});
Object.assign(EGGS,{b_rato:'cobaia',b_medico:'cobaia',b_ursao:'pelucia',b_gerente:'pelucia',b_capitaofogo:'cinzinha',b_vorath:'cinzinha'});
{const g=(ouro,po,x)=>Object.assign({ouro,po},x||{}),vm=i=>(save.st.vm||{})[i]||0;
 for(const i of[HOSP,MALL,TRONO])fam('Jornada','map'+i,'Conquistador: '+MAPS[i].nome,'Vença em '+MAPS[i].nome,'map:'+i,()=>vm(i),[1],[g(8000*(i-13),300*(i-13),{item:4})]);
 for(const[k,n]of[['s_paciente','Alta Médica'],['s_manequim','Quebra-Cabeça de Porcelana'],['s_fim','Depois do Fim']])fam('Segredos',k,n,'Ache o portal secreto e derrote: '+BOSS[k].n,'boss:'+k,()=>STB(k),[1],[g(12000,400,{item:4})]);
 fam('Caçada','m_manequim','Não Pisque','Mate # manequins','mon:manequim',()=>STK('manequim'),[50,500],[g(2500,90,{item:3}),g(20000,500,{item:4})])}
