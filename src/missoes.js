// ================= DAILY AND WEEKLY MISSIONS =================
// 3 missions a day + a bonus, 5 a week, a chest that fills with points and a calendar of days played.
// Drawn from the date and from what the account already did, so phone and PC show the same ones. Nothing earned is ever lost: what was done and not
// collected waits in "pend", the points and the stamps never go back to zero.
// save.mis: d day · w week (Monday) · D/W missions · b day bonus taken · r swaps used today · pts points · ch chests opened · cal{n stamps, c collected, d last day} ·
//   tc missions done · pend prizes of past days · av averages of the last matches (they set the goals and the size of the prizes)
// mission: t template · n goal · a detail (place, class...) · p progress · x kind of prize · c collected
const MISPTS={d:10,b:10,w:20},MISBAU=200,MISCAL=28;
const misHoje=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)},misSem=d=>Math.floor((d+3)/7);
const misR=s=>{let a=Math.imul(s^0x5bd1e995,2654435761)|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const misNum=n=>Math.round(n).toLocaleString('pt-BR'),misPl=(n,s,p)=>misNum(n)+' '+(n===1?s:p);
// goals always in round numbers
const misNiq=v=>{const k=v<20?1:v<100?5:v<1000?50:v<10000?100:1000;return Math.max(1,Math.round(v/k)*k)};
const MISEM=['nos','nas','na','no','no','na','na','no','no','nos','na','no'],misEm=i=>MISEM[i]+' '+MAPS[i].nome;
const MISFAM={gosma:'gosmas',abelha:'abelhas',goblin:'goblins',cogumelo:'cogumelos',lobo:'lobos',javali:'javalis',planta:'plantas carnívoras',orc:'orcs',golem:'golens',cobra:'cobras',minhoca:'vermes da areia',salamandra:'salamandras',mumia:'múmias',lagarto:'lagartos guerreiros',minotauro:'minotauros',morcego:'morcegos',zumbi:'zumbis',esqueleto:'esqueletos',fantasma:'fantasmas',esqarq:'esqueletos arqueiros',olho:'olhos voadores',vampiro:'vampiros',impazul:'diabretes de gelo',bruxagelo:'bruxas do gelo',troll:'trolls da neve',aranha:'aranhas',cogroxo:'cogumelos roxos',espantalho:'espantalhos',lobisomem:'lobisomens',imp:'diabretes',cultista:'cultistas',demonio:'demônios',caranguejo:'caranguejos',aguaviva:'águas-vivas',tartaruga:'tartarugas',pirata:'piratas afogados',sereia:'sereias',tubarao:'tubarões da areia',bucaneiro:'bucaneiros',enguia:'enguias elétricas',borboleta:'borboletas',tengu:'tengus',ninja:'ninjas',raiju:'raijus',mariposa:'mariposas lunares',samurai:'samurais',kitsune:'kitsunes',oni:'onis',sapo:'sapos gigantes',mosquito:'mosquitos vampiros',sanguessuga:'sanguessugas',sapoesp:'sapos espinhentos',lanceiro:'lanceiros do brejo',brejo:'corpos do brejo',bruxapant:'bruxas do brejo',trepadeira:'homens-raiz',vermepant:'vermes do pântano',caveira:'caveiras voadoras',espectro:'espectros',cao:'cães infernais',espada:'espadas espectrais',necro:'necromantes',armadura:'armaduras vivas',esfera:'esferas rolantes',drone:'drones',torreta:'torretas',automato:'autômatos de latão',querubim:'querubins',raioglobo:'raios globulares',harpia:'harpias',vento:'espíritos do vento',ofanim:'ofanins',anjo:'anjos guerreiros',grifo:'grifos',valquiria:'valquírias'};
const misG=ty=>KGRP[ty]||ty,misSoma=o=>{let n=0;for(const k in o||{})n+=+o[k]||0;return n},misSec=()=>{let n=0;for(const m of MAPS)if(!m.esp)n+=STB(m.sec);return n};

// ----- what the player can do -----
const MISAV={t:240,k:800,n:16,m:250,g:250,p:12};
function misP(S){const op=MORD.filter(i=>save.mapU[i]),won=op.filter(i=>(save.dw[i]||0)>0),A=Object.assign({},MISAV,S.av);return{op,won,A,wins:oathWins(),runs:save.runs||0,
 // places where the player already won, plus the newest one
 lug:[...new Set(won.concat(op.slice(-1)))],dif:Math.max(0,...Object.values(save.dw).map(v=>v||0)),pets:Object.keys(save.pt),lv:ST('maxlv')}}
// is there a card combo the player can really wear with the cards he has?
function misCombo(){const ok=C=>{const u={},go=i=>{if(i>=L.length)return true;for(const k of L[i]){if(!cardLv(k)||!CAD[k]||u['k'+k])continue;const s=CAD[k].sl;if((u[s]||0)>=(s==='acess'?2:1))continue;u[s]=(u[s]||0)+1;u['k'+k]=1;if(go(i+1))return true;u[s]--;u['k'+k]=0}return false},L=[];for(const[q,l]of C.p)for(let i=0;i<q;i++)L.push(l);return go(0)};return Object.values(CACB).some(ok)}
function misConj(){return CK_.some(c=>{const by={};for(const it of save.inv)if(canEq(it,c))(by[it.slot]=by[it.slot]||[]).push(it);const n=cjSlots(by);return Object.keys(n).some(k=>CONJ[k]&&n[k]>=4)})}
const CK_=Object.keys(CLASSES),misDe=(r,l)=>l[Math.floor(r()*l.length)];
const misBom=P=>P.A.t>=400,misChefes=P=>Math.max(1,Math.round(Math.min(P.A.t,900)/150*.8)),misRac=()=>Math.min(...Object.values(save.pt).map(x=>PETFOOD(x.lv||1)));

// ----- templates -----
// g group (a day never repeats one) · d/w used in days/weeks · ok(P) possible for this player · a(r,P,w) detail · n(P,w,a) goal
// v(m) a total that grows: what it gains counts while on(m) is true · mx(m) best value inside one match · pl the detail starts with a place
const MISMD=[
 // hunting
 {t:'matar',g:'caca',d:1,w:1,i:'x:caveira',h:'Faxina geral',n:(P,w)=>misNiq(P.A.k*(w?3:.7)),v:()=>ST('kills'),x:m=>'Mate '+misPl(m.n,'monstro','monstros')},
 {t:'fam',g:'caca',d:1,w:1,pl:1,i:m=>'mon:'+m.a[1],h:'Caçada local',a:(r,P,w)=>{const p=misDe(r,P.lug),lim=P.won.includes(p)?Math.max(300,P.A.t):260;return[p,misDe(r,MAPS[p].en.filter(e=>e[1]+(w?130:150)<=lim))[0]]},n:(P,w,a)=>{const t=MAPS[a[0]].en.find(e=>e[0]===a[1])[1];return misNiq((t<1?250:t<61?300:t<131?350:t<201?450:700)*(P.A.t<400?.7:1)*(w?4:1))},v:m=>STK(misG(m.a[1])),on:m=>G&&G.map===m.a[0],x:m=>`Mate ${misPl(m.n,MON[m.a[1]].n.toLowerCase(),MISFAM[misG(m.a[1])])} ${misEm(m.a[0])}`},
 {t:'mimico',g:'caca',d:1,w:1,i:'mon:mimico',h:'Baú com dentes',ok:P=>P.op.some(i=>MAPS[i].mimic),n:(P,w)=>w?30:5,v:()=>STK('mimico'),x:m=>'Mate '+misPl(m.n,'mímico','mímicos')+' (Cripta ou Jardins)'},
 {t:'elite',g:'caca',d:1,w:1,i:'x:estrela',h:'Caça aos fortes',n:(P,w)=>misNiq(w?clamp(P.A.t/15,25,60):clamp(P.A.t/75,2,12)),v:()=>ST('elite'),x:m=>'Derrote '+misPl(m.n,'elite','elites')},
 {t:'massacre',g:'caca',d:1,w:1,i:'x:altf',h:'Sem respirar',ok:()=>ST('combo')>=120,n:(P,w)=>misNiq(Math.min(ST('combo'),900)*(w?.8:.6)),mx:()=>G.cmbS||0,x:m=>`Mate ${misPl(m.n,'monstro','monstros')} em 10 segundos`},
 // bosses
 {t:'chefes',g:'chefe',d:1,w:1,i:'x:coroa',h:'Caça aos chefes',n:(P,w)=>w?Math.max(10,misChefes(P)*4):misChefes(P),v:TOTB,x:m=>'Derrote '+misPl(m.n,'chefe','chefes')},
 {t:'chefex',g:'chefe',d:1,w:1,pl:1,i:m=>'boss:'+m.a[1],h:'Alvo marcado',a:(r,P,w)=>{const p=misDe(r,P.lug),l=MAPS[p].bosses.filter((b,i)=>P.won.includes(p)?BTIMES[i]+60<=Math.max(360,P.A.t)&&(!w||i>1):i<2);return[p,misDe(r,l.length?l:MAPS[p].bosses.slice(0,2))]},n:(P,w)=>w?3:1,v:m=>STB(m.a[1]),x:m=>`Derrote ${m.n===1?'':m.n+' vezes '}o chefe ${BOSS[m.a[1]].n} ${misEm(m.a[0])}`},
 {t:'semdano',g:'chefe',d:1,w:1,i:'x:escudo',h:'Nem um arranhão',ok:P=>P.runs>2,n:(P,w)=>w?5:1,v:()=>ST('semdano'),x:m=>'Derrote '+misPl(m.n,'chefe','chefes')+' sem levar dano'},
 {t:'rapido',g:'chefe',d:1,w:1,i:'x:tempo',h:'Sem enrolação',ok:P=>P.wins>1,n:(P,w)=>w?15:3,v:()=>ST('rapido'),x:m=>'Derrote '+misPl(m.n,'chefe','chefes')+' em até 1 minuto cada'},
 {t:'guarda',g:'chefe',d:1,w:1,i:'x:altf',h:'Quebra-guarda',ok:P=>P.runs>1,n:(P,w)=>w?30:misBom(P)?5:2,v:()=>ST('guarda'),x:m=>`Rompa a guarda de chefes ${misPl(m.n,'vez','vezes')}`},
 {t:'secreto',g:'chefe',w:1,i:'x:portal',h:'Do outro lado',ok:P=>misSec()>0||P.wins>2,n:()=>1,v:misSec,x:m=>'Derrote '+misPl(m.n,'chefe secreto','chefes secretos')},
 // hero and build
 {t:'classe',g:'heroi',d:1,w:1,i:m=>'cls:'+m.a,h:'Troca de armas',ok:P=>P.wins>0,a:r=>misDe(r,CK_),n:(P,w)=>w?8:Math.min(3,misChefes(P)),v:TOTB,on:m=>G&&G.p.cls===m.a,x:m=>`Derrote ${misPl(m.n,'chefe','chefes')} com o ${CLASSES[m.a].nome}`},
 {t:'classev',g:'heroi',w:1,i:m=>'cls:'+m.a,h:'Prova de mestre',ok:P=>P.wins>1,a:r=>misDe(r,CK_),n:()=>1,v:m=>(save.st.vc||{})[m.a]||0,x:m=>`Vença uma partida com o ${CLASSES[m.a].nome}`},
 {t:'classes',g:'heroi',w:1,i:'x:heroi',h:'Elenco variado',ok:P=>P.runs>2,n:()=>3,fim(m){m.s=m.s||[];if(G.t>=180&&!m.s.includes(G.p.cls))m.s.push(G.p.cls);return m.s.length},x:m=>`Jogue 3 minutos com ${m.n} classes diferentes`},
 {t:'foco',g:'heroi',d:1,w:1,i:m=>FOCO[m.a].ic,h:'Outro estilo',ok:P=>P.wins>0,a:r=>misDe(r,Object.keys(FOCO)),n:(P,w)=>w?8:Math.min(3,misChefes(P)),v:TOTB,on:m=>G&&hLd(G.p.cls).foco===m.a,x:m=>`Derrote ${misPl(m.n,'chefe','chefes')} usando o foco ${FOCO[m.a].n}`},
 {t:'conj',g:'heroi',d:1,w:1,i:'x:conj',h:'Bem vestido',ok:misConj,n:(P,w)=>w?12:Math.min(3,misChefes(P)),v:TOTB,on:()=>G&&G.p.sp&&Object.keys(G.p.sp).length>0,x:m=>`Derrote ${misPl(m.n,'chefe','chefes')} com 4 peças do mesmo conjunto`},
 {t:'combo',g:'heroi',d:1,w:1,i:'x:carta',h:'Cartas na mesa',ok:misCombo,n:(P,w)=>w?12:Math.min(3,misChefes(P)),v:TOTB,on:()=>G&&G.p.ca&&G.p.ca.cb&&G.p.ca.cb.length>0,x:m=>`Derrote ${misPl(m.n,'chefe','chefes')} com um combo de cartas ativo`},
 {t:'jur',g:'heroi',d:1,w:1,i:'ps:forca',h:'Palavra dada',ok:P=>P.wins>0,n:(P,w)=>w?12:Math.min(3,misChefes(P)),v:TOTB,on:()=>G&&!!G.p.oath,x:m=>`Derrote ${misPl(m.n,'chefe','chefes')} com um juramento`},
 // power inside the match
 {t:'nivel',g:'magia',d:1,i:'x:estrela',h:'Subida rápida',n:P=>misNiq(clamp(P.A.n*.85,8,80)),mx:()=>G.modo?0:G.p.lv,x:m=>`Chegue ao nível ${m.n} numa partida`},
 {t:'tempo',g:'magia',d:1,i:'x:tempo',h:'Ainda de pé',n:P=>clamp(Math.round(P.A.t*.9/60),3,15),mx:()=>Math.floor(G.t/60),x:m=>`Sobreviva ${misPl(m.n,'minuto','minutos')} numa partida`},
 {t:'evo',g:'magia',d:1,w:1,i:'x:magia',h:'Magia madura',ok:P=>P.A.t>=480||ST('evo')>2,n:(P,w)=>w?15:P.A.t>=700?3:1,v:()=>ST('evo'),x:m=>'Evolua '+misPl(m.n,'magia','magias')+' durante as partidas'},
 {t:'ev3',g:'magia',d:1,w:1,i:'x:altt',h:'Forma final',ok:P=>P.lv>=EVL[1],n:(P,w)=>w?3:1,v:()=>misSoma(save.st.ev3),x:m=>`Chegue à evolução final ${misPl(m.n,'vez','vezes')} (nível ${EVL[1]})`},
 {t:'final',g:'magia',d:1,w:1,i:m=>'sk:'+finId(AUTOJOB[save.sel]),h:'Grande final',ok:P=>P.lv>=EVL[1]+5,n:(P,w)=>w?100:15,v:()=>ST('fincast'),x:m=>`Use a magia final ${misPl(m.n,'vez','vezes')}`},
 // exploring
 {t:'altar',g:'explora',d:1,w:1,i:'x:altar',h:'Peregrinação',n:(P,w)=>w?40:misBom(P)?8:3,v:()=>ST('altar'),x:m=>'Ative '+misPl(m.n,'altar','altares')},
 {t:'lugar',g:'explora',d:1,w:1,i:'map:0',h:'Pé na estrada',n:(P,w)=>w?40:misBom(P)?8:4,v:()=>ST('lugar'),x:m=>`Descubra ${misPl(m.n,'lugar','lugares')} pelo mapa`},
 {t:'bau',g:'explora',d:1,w:1,i:'x:bau',h:'Tampa aberta',n:(P,w)=>w?30:misBom(P)?5:1,v:()=>ST('bau'),x:m=>'Abra '+misPl(m.n,'baú','baús')},
 {t:'portal',g:'explora',d:1,w:1,i:'x:portal',h:'Presença estranha',ok:P=>P.A.t>=240&&(ST('portal')>0||P.runs>3),n:(P,w)=>w?3:1,v:()=>ST('portal'),x:m=>'Ache '+misPl(m.n,'portal secreto','portais secretos')},
 {t:'duende',g:'explora',d:1,w:1,i:'mon:duende',h:'Pega ladrão',ok:P=>ST('duende')>0||P.wins>1,n:(P,w)=>w?3:1,v:()=>ST('duende'),x:m=>'Pegue '+misPl(m.n,'Duende do Tesouro','Duendes do Tesouro')},
 // loot
 {t:'moedas',g:'tesouro',d:1,i:'x:ouro',h:'Bolso cheio',n:P=>misNiq(P.A.m*.8),mx:()=>G.gold,x:m=>`Pegue ${misPl(m.n,'moeda','moedas')} de ouro numa partida`},
 {t:'cartas',g:'tesouro',d:1,w:1,i:'x:carta',h:'Mais uma pro álbum',ok:P=>P.A.t>=360,n:(P,w)=>w?30:3,v:()=>G?G.cards.length:0,x:m=>`Ache ${misPl(m.n,'carta','cartas')} nas partidas`},
 {t:'epicos',g:'tesouro',d:1,w:1,i:'it:amuleto:2',h:'Brilho roxo',ok:P=>P.runs>0,n:(P,w)=>w?50:misBom(P)?8:2,v:()=>G?G.loot.filter(i=>i.rar>1).length:0,x:m=>`Ache ${misPl(m.n,'item épico','itens épicos')} ou melhor${m.n===1?'':'es'}`},
 {t:'lend',g:'tesouro',w:1,i:'it:espada:3',h:'Coisa de lenda',ok:P=>P.won.length>2||P.dif>1,n:()=>5,v:()=>G?G.loot.filter(i=>i.rar>2).length:0,x:m=>`Ache ${misPl(m.n,'item lendário','itens lendários')} ou melhor${m.n===1?'':'es'}`},
 // pets
 {t:'petk',g:'pet',d:1,w:1,i:()=>'pet:'+(save.pet||'lobo'),h:'Amigo valente',ok:P=>P.pets.length>0,n:(P,w)=>w?600:80,v:()=>ST('petk'),x:m=>`Seus pets matam ${misPl(m.n,'monstro','monstros')}`},
 {t:'comida',g:'pet',d:1,w:1,i:()=>'pet:'+(save.pet||'gosmo'),h:'Hora do lanche',ok:P=>P.pets.length>0&&misRac()*4<=P.A.g,n:(P,w)=>w?8:2,v:()=>ST('comida'),x:m=>`Alimente um pet ${misPl(m.n,'vez','vezes')}`},
 {t:'petnv',g:'pet',d:1,w:1,i:()=>'pet:'+(save.pet||'javali'),h:'Treino de pet',ok:P=>P.pets.length>0&&misRac()*5<=P.A.g,n:(P,w)=>w?4:1,v:()=>Object.values(save.pt).reduce((a,x)=>a+(x.lv||1),0)-Object.keys(save.pt).length,x:m=>m.n===1?'Suba 1 nível de um pet':`Suba ${m.n} níveis, somando os seus pets`},
 {t:'petevo',g:'pet',w:1,i:()=>'pet:'+(save.pet||'morcego'),h:'Cresceu!',ok:()=>Object.values(save.pt).some(x=>x.lv>4&&x.lv<PETEVO),n:()=>1,v:()=>Object.values(save.pt).filter(x=>x.lv>=PETEVO).length,x:()=>`Evolua um pet (nível ${PETEVO})`},
 // camp
 {t:'refinar',g:'oficina',d:1,w:1,i:'x:forja',h:'Martelo quente',ok:P=>P.runs>0&&save.inv.length>0,n:(P,w)=>w?15:3,v:()=>ST('refi'),x:m=>`Refine itens ${misPl(m.n,'vez','vezes')} na forja (falhar também conta)`},
 {t:'fundir',g:'oficina',d:1,w:1,i:'x:forja',h:'Três viram um',ok:P=>P.runs>1&&save.inv.length>5,n:(P,w)=>w?6:1,v:()=>ST('fusao'),x:m=>'Faça '+misPl(m.n,'fusão','fusões')+' na forja'},
 {t:'desm',g:'oficina',d:1,w:1,i:'x:po',h:'Mochila leve',ok:P=>P.runs>1&&save.inv.length>7,n:(P,w)=>w?25:5,v:()=>ST('desm'),x:m=>'Desmanche '+misPl(m.n,'item','itens')},
 {t:'encantar',g:'oficina',d:1,i:'x:po',h:'Toque de mágica',ok:P=>P.runs>1&&save.po>=40&&save.inv.some(i=>i.rar>0),n:()=>1,v:()=>ST('enc'),x:m=>'Encante '+misPl(m.n,'item','itens')},
 {t:'estudo',g:'oficina',d:1,w:1,i:'x:magia',h:'Lição de casa',ok:P=>CLASS_SK[save.sel].some(k=>{const c=msCost((save.ms[k]||0)+2);return c.ouro*3<=P.A.g&&c.po*3<=P.A.p+save.po}),n:(P,w)=>w?6:2,v:()=>misSoma(save.ms),x:m=>`Melhore magias ${misPl(m.n,'vez','vezes')} na tela do personagem`},
 {t:'loja',g:'oficina',d:1,w:1,i:'x:ouro',h:'Freguês da casa',ok:P=>Math.min(...SHOP.map(s=>s.custo((save.up[s.id]||0)+2)))*2<=P.A.g,n:(P,w)=>w?8:2,v:()=>misSoma(save.up),x:m=>'Compre '+misPl(m.n,'melhoria','melhorias')+' na loja'},
 // victories
 {t:'vencer',g:'vitoria',d:1,w:1,i:'x:coroa',h:'Dia de glória',ok:P=>P.wins>0,n:(P,w)=>w?3:1,v:()=>misSoma(save.st.vm),x:m=>'Vença '+misPl(m.n,'partida','partidas')},
 {t:'abre',g:'vitoria',w:1,i:'x:portal',h:'Novos ares',ok:P=>!P.wins&&P.op.length<12,n:()=>1,v:()=>Object.keys(save.mapU).length,x:()=>'Abra o próximo lugar do mapa (derrote o 4º chefe)'},
 {t:'vlugar',g:'vitoria',d:1,w:1,pl:1,i:m=>'map:'+m.a[0],h:'Volta triunfal',ok:P=>P.won.length>0,a:(r,P)=>[misDe(r,P.won)],n:()=>1,v:m=>(save.st.vm||{})[m.a[0]]||0,x:m=>'Vença '+misEm(m.a[0])},
 {t:'vdif',g:'vitoria',w:1,i:'x:altf',h:'Casca grossa',ok:P=>P.dif>1,n:()=>1,v:()=>misSoma(save.st.vd)-((save.st.vd||{})[0]||0),x:()=>'Vença uma partida no Difícil ou acima'},
 {t:'vjur',g:'vitoria',w:1,i:'ps:vitalidade',h:'Promessa cumprida',ok:P=>P.wins>0,n:()=>1,v:()=>misSoma(save.st.vm),on:()=>G&&!!G.p.oath,x:()=>'Vença uma partida com um juramento'},
 {t:'novo',g:'vitoria',w:1,i:'x:portal',h:'Terra nova',ok:P=>P.wins>0&&P.wins<48,n:()=>1,v:oathWins,x:()=>'Vença num lugar ou dificuldade em que nunca venceu'},
 {t:'infinito',g:'vitoria',w:1,i:'x:infinito',h:'Além do fim',ok:()=>ST('ciclo')>0,n:()=>clamp(Math.round(ST('ciclo')*.7),1,6),mx:()=>G.endless?G.cycle:0,x:m=>`Chegue ao ciclo ${m.n} do modo infinito`},
 // the other challenges, only when they exist
 {t:'corrida',g:'modo',d:1,w:1,i:()=>misIc('corrida','x:coroa'),h:'Chefes em fila',ok:P=>!!modoDe('corrida')&&P.wins>0,n:(P,w)=>w?3:1,v:()=>(save.st.modo||{}).corrida||0,x:m=>`Jogue a Corrida de Chefes ${misPl(m.n,'vez','vezes')}`},
 {t:'corridab',g:'modo',d:1,w:1,i:()=>misIc('corrida','x:coroa'),h:'Fila andando',ok:P=>!!modoDe('corrida')&&P.wins>0,n:(P,w)=>w?12:3,v:TOTB,on:()=>G&&G.modo&&G.modo.id==='corrida',x:m=>`Derrote ${misPl(m.n,'chefe','chefes')} na Corrida de Chefes`},
 {t:'torre',g:'modo',d:1,w:1,i:()=>misIc('torre','x:infinito'),h:'Mais um andar',ok:P=>!!modoDe('torre')&&P.wins>0,n:(P,w)=>w?3:1,v:()=>(save.st.modo||{}).torre||0,x:m=>`Suba a Torre ${misPl(m.n,'vez','vezes')}`},
 {t:'torrek',g:'modo',d:1,w:1,i:()=>misIc('torre','x:infinito'),h:'Escada livre',ok:P=>!!modoDe('torre')&&P.wins>0,n:(P,w)=>w?1500:300,v:()=>ST('kills'),on:()=>G&&G.modo&&G.modo.id==='torre',x:m=>`Mate ${misPl(m.n,'monstro','monstros')} na Torre`},
 {t:'renascer',g:'modo',w:1,i:()=>misIc('renascer','x:estrela'),h:'Velho e novo',ok:()=>!!modoDe('renascer')&&misRen().length>0,n:()=>8,v:TOTB,on:()=>G&&misRen().includes(G.p.cls),x:m=>`Derrote ${misPl(m.n,'chefe','chefes')} com um herói renascido`},
];
const misIc=(id,o)=>{const M=modoDe(id);return M&&M.ic||o};
// heroes already reborn, whatever the shape of save.ren: a class with a number above zero in it
const misRen=()=>{const l=new Set(),go=(o,d)=>{if(o&&typeof o==='object'&&d<4)for(const k in o){if(CLASSES[k]){const v=o[k],n=typeof v==='number'?v:v&&(v.n||v.r||v.v||0);if(n>0)l.add(k)}else go(o[k],d+1)}};go(save.ren,0);return[...l]};
const MISK={};for(const T of MISMD)MISK[T.t]=T;
const misFeita=m=>m.p>=m.n,misTx=m=>MISK[m.t].x(m),misIco=m=>{const i=MISK[m.t].i;return typeof i==='function'?i(m):i};

// ----- drawing the missions -----
const MISGD=[['caca','explora','tesouro'],['chefe','heroi','magia','modo'],null],MISGW=[['caca'],['chefe'],['vitoria'],['heroi','modo','magia'],null];
function misSorteia(r,P,w,gs,fora,L){const g0=new Set(L.map(m=>MISK[m.t].g)),t0=new Set(fora.concat(L.map(m=>m.t))),can=T=>(w?T.w:T.d)&&(!T.ok||T.ok(P));
 let c=MISMD.filter(T=>can(T)&&!t0.has(T.t)&&!g0.has(T.g)&&(!gs||gs.includes(T.g)));if(!c.length)c=MISMD.filter(T=>can(T)&&!t0.has(T.t)&&!g0.has(T.g));if(!c.length)c=MISMD.filter(T=>can(T)&&!L.some(m=>m.t===T.t));
 const g=misDe(r,[...new Set(c.map(T=>T.g))]),T=misDe(r,c.filter(T=>T.g===g)),a=T.a?T.a(r,P,w):undefined,m={t:T.t,n:T.n(P,w,a),p:0,x:Math.floor(r()*3)};if(a!==undefined)m.a=a;return m}
// one draw per position, so that a swap only changes that position
function misSet(S,w,fora){const P=misP(S),L=[],G_=w?MISGW:MISGD;G_.forEach((gs,i)=>L.push(misSorteia(misR((w?S.w*7919+500000:S.d*101)+i*17),P,w,gs,fora||[],L)));return L}
// still possible? (places can close again, templates can change between versions)
const misVale=m=>!!(m&&MISK[m.t]&&m.n>0&&(misFeita(m)||!MISK[m.t].pl||Array.isArray(m.a)&&save.mapU[m.a[0]]));

// ----- prizes: g/po = parts of an average match · fr fragments · pet snacks · it items by rarity · ovo egg -----
function misVal(k,m,S){const A=Object.assign({},MISAV,S.av),R=(g,p,o)=>{const r=Object.assign({},o);if(g)r.g=misNiq(Math.max(40,A.g*g));if(p)r.po=Math.max(3,Math.round(A.p*p));if(r.pet&&!save.pet){r.fr=(r.fr||0)+r.pet*3;delete r.pet}return r};
 if(k==='d')return R(.25,m.x===1?.5:0,m.x===0?{fr:5}:m.x===2?{pet:1}:{});if(k==='b')return R(.5,.25,{fr:5,it:{2:1}});
 if(k==='w')return R(.5,m.x===1?1.2:0,m.x===0?{fr:12}:m.x===2?{it:{3:1}}:{fr:4});
 if(k==='c'){const i=m%MISCAL+1;return i===28?R(1,1,{fr:15,ovo:1,it:{3:1}}):i===21?R(.5,1,{fr:20}):i===14?R(.3,0,{it:{3:1}}):i===7?R(.3,0,{fr:6,it:{2:1}}):[R(.2,0),R(0,.35),R(0,0,{fr:3}),R(0,0,{pet:1})][(i-1)%4]}}
function misJunta(a,b){for(const k in b)if(k==='it'){a.it=a.it||{};for(const r in b.it)a.it[r]=(a.it[r]||0)+b.it[r]}else a[k]=(a[k]||0)+b[k];return a}
const misTem=r=>!!r&&Object.keys(r).length>0;
function misOvo(s){const r=misR(s*977+13),e=[];for(const i of MORD)if(save.mapU[i])for(const b of MAPS[i].bosses.concat(STB(MAPS[i].sec)?[MAPS[i].sec]:[]))if(EGGS[b]&&!save.pt[EGGS[b]]&&!e.includes(EGGS[b]))e.push(EGGS[b]);return e.length?misDe(r,e):null}
// puts the prize in the account and returns the icons of what came
function misDa(r,S){let h='';const s=(ic,t)=>{h+=`<span>${img(ic)}${t}</span>`};
 if(r.g){save.gold+=r.g;s('x:ouro','+'+fmtN(r.g))}if(r.po){save.po+=r.po;s('x:po','+'+fmtN(r.po)+' pó')}
 let fr=r.fr||0;if(r.pet){const l=[save.pet,save.pet2].filter(k=>k&&save.pt[k]);if(l.length){let up=0;for(let i=0;i<r.pet;i++){const k=l[i%l.length];up+=petXp(k,petXpNeed(save.pt[k].lv)*.34)}s('pet:'+l[0],misPl(r.pet,'petisco','petiscos')+(up?' · subiu '+misPl(up,'nível','níveis'):''))}else fr+=r.pet*3}
 for(let i=0;i<(r.ovo||0);i++){const id=misOvo((S.ch||0)*31+i+7);if(id){gainPet(id);s('pet:'+id,PETS[id].nome+' nasceu!')}else fr+=30}
 if(fr){save.fr=(save.fr|0)+fr;s('x:carta','+'+misPl(fr,'fragmento','fragmentos'))}
 for(const q in r.it||{})for(let i=0;i<r.it[q];i++){const it=genItem(+q,{cls:save.sel});save.inv.push(it);s('it:'+it.base+':'+it.rar,esc(itName(it)))}
 return h}
const misRw=r=>{const o=[],s=(ic,t)=>o.push(`<span>${img(ic)}${t}</span>`);if(r.g)s('x:ouro',fmtN(r.g));if(r.po)s('x:po',fmtN(r.po)+' pó');if(r.fr)s('x:carta',misPl(r.fr,'fragmento','fragmentos'));if(r.pet)s('pet:'+(save.pet||'gosmo'),misPl(r.pet,'petisco','petiscos'));if(r.ovo)s('x:ovo','ovo de pet');for(const q in r.it||{})s('it:amuleto:'+q,(r.it[q]>1?r.it[q]+' itens ':'item ')+['comum','raro','épico','lendário','mítico'][q]+(r.it[q]>1?'s':''));return'<div class="mis-rw">'+o.join('')+'</div>'};

// ----- the state of today -----
// the state is only written in the save when something counts (a match, a prize...): just opening the menu on another device must not look like new progress
let MISV=null,MISO=null,MISD=0,MISB=new WeakMap(),MISM=null,MISI=null;
function misVira(o,hoje){const S=JSON.parse(JSON.stringify(o&&typeof o==='object'?o:{})),num=(k,v)=>{if(!(S[k]>=0))S[k]=v};num('pts',0);num('ch',0);num('tc',0);num('r',0);num('b',0);if(!misTem(S.pend))S.pend={};S.av=S.av||{};
 S.cal=Object.assign({n:0,c:0,d:-1},S.cal);S.D=Array.isArray(S.D)?S.D:[];S.W=Array.isArray(S.W)?S.W:[];
 // a clock a little behind (travel, time zone) keeps the day; very far behind means that the clock was wrong before
 const d=S.d>hoje&&S.d-hoje<=2?S.d:hoje,w=misSem(d),guarda=(L,k)=>{for(const m of L)if(m&&MISK[m.t]&&misFeita(m)&&!m.c)misJunta(S.pend,misVal(k,m,S))};
 if(S.d!==d){const ant=S.D.map(m=>m&&m.t);guarda(S.D,'d');if(S.D.length===3&&S.D.every(m=>m&&misFeita(m))&&!S.b)misJunta(S.pend,misVal('b',null,S));S.d=d;S.b=0;S.r=0;S.D=misSet(S,0,ant)}
 if(S.w!==w){const ant=S.W.map(m=>m&&m.t);guarda(S.W,'w');S.w=w;S.W=misSet(S,1,ant.concat(S.D.map(m=>m.t)))}
 for(const[L,wk]of[[S.D,0],[S.W,1]]){const P=misP(S),G_=wk?MISGW:MISGD;for(let i=0;i<G_.length;i++)if(!misVale(L[i])){const o=L.filter((m,j)=>j!==i&&m&&MISK[m.t]);L[i]=misSorteia(misR((wk?S.w*7919+500000:S.d*101)+i*17+9001),P,wk,G_[i],[],o)}L.length=G_.length}
 return S}
const misBoa=(S,h)=>S&&S.D&&S.W&&S.cal&&S.pend&&S.av&&(S.d===h||S.d>h&&S.d-h<=2)&&S.w===misSem(S.d)&&S.D.length===3&&S.W.length===5&&S.D.every(misVale)&&S.W.every(misVale);
function misS(novo){const J=!novo&&G&&!G.over;if(J&&save.mis&&save.mis.D)return save.mis;const h=misHoje();if(misBoa(save.mis,h))return save.mis;if(MISV&&MISO===save.mis&&MISD===h&&misBoa(MISV,h))return MISV;MISO=save.mis;MISD=h;MISV=misVira(save.mis,h);return MISV}
function misFixa(novo){const S=misS(novo);if(save.mis!==S)save.mis=S;return S}
const misTodas=S=>S.D.concat(S.W);

XI.ovo=()=>artRect(IMG.i,ICO.fx_ovo[0]);XCOL.ovo='#ffb0d8';

// ----- counting -----
// looks at every open mission: totals count by what they gained since the last look, records by the best value
function misVe(S){let mudou=0;const jogo=!!G,T0=[];for(const L of[S.D,S.W])for(const m of L){const T=MISK[m.t];if(!T||misFeita(m))continue;const o=m.p;
  if(T.v){const v=+T.v(m)||0,l=MISB.get(m);MISB.set(m,v);if(l!=null&&v>l&&(!T.on||T.on(m)))m.p+=v-l}else if(T.mx&&jogo)m.p=Math.max(m.p,Math.floor(+T.mx(m)||0));
  if(m.p>m.n)m.p=m.n;if(m.p!==o)mudou=1;if(misFeita(m)){S.pts+=L===S.D?MISPTS.d:MISPTS.w;S.tc++;T0.push(m)}}
 if(T0.length&&S.D.every(misFeita)&&T0.some(m=>S.D.includes(m)))S.pts+=MISPTS.b;return[mudou,T0]}
// in the match (about once per second)
function misTick(quieto){const S=save.mis;if(!S||!S.D||COS)return;
 // how long each boss took
 const b=TOTB();if(MISM&&MISM.n!=null&&b>MISM.n&&G.t-MISM.t<=61.2)stAdd('rapido');if(!MISM)MISM={};if(MISM.n==null||b>MISM.n||MISM.b!==G.boss){if(MISM.b!==G.boss)MISM.t=G.t;MISM.b=G.boss;MISM.n=b}
 for(const m of misVe(S)[1])if(!quieto)misAvisa(m)}
function misAvisa(m){if(G&&!G.over){G.toasts.push({h:'Missão cumprida!',t:MISK[m.t].h,ic:misIco(m),life:3.2,max:3.2});sfx('ach')}else ctNota('Missão cumprida: '+MISK[m.t].h)}
// match created or resumed: the day is fixed until it ends
function misIni(){const S=misFixa(1);MISB=new WeakMap();MISM=null;MISI=new Map(misTodas(S).map(m=>[m,m.p]))}
// in the camp: every purchase, forge or snack ends in persist()
{const salva=persist;persist=()=>{if(CTR>=0&&(!G||G.over)&&MISB){try{const S=misS(),[mudou,ok]=misVe(S);if(mudou){save.mis=S;for(const m of ok)misAvisa(m)}}catch(e){console.error(e)}}salva()}}
for(const j in EV){const id=finId(j),f=FIRE[id];FIRE[id]=w=>{const r=f(w);if(r!==false&&!COS)stAdd('fincast');return r}}
// end of the match: last look, averages, stamp of the day; returns what advanced
function misFim(ouro,po){const S=save.mis;if(!S||!S.D)return'';if(G.modo&&G.t>=60)stIn('modo',G.modo.id);
 misTick(1);for(const L of[S.D,S.W])for(const m of L){const T=MISK[m.t];if(T.fim&&!misFeita(m)){m.p=Math.min(m.n,T.fim(m));if(misFeita(m)){S.pts+=L===S.D?MISPTS.d:MISPTS.w;S.tc++}}}
 if(!G.modo&&G.t>=120){const q=Math.min(1,900/G.t),a=S.av,N={t:Math.min(900,G.t),k:G.kills*q,n:G.p.lv*q,m:G.gold*q,g:ouro*q,p:po*q};for(const k in N)a[k]=Math.round(a[k]==null||N[k]>a[k]&&(k==='g'||k==='p')?N[k]:a[k]*.7+N[k]*.3)}
 let carimbo=0;if(G.t>=60&&S.cal.d!==S.d){S.cal.n++;S.cal.d=S.d;carimbo=1}
 const L=misTodas(S).filter(m=>MISI&&MISI.has(m)&&m.p>MISI.get(m)).sort((a,b)=>misFeita(b)-misFeita(a)||b.p/b.n-a.p/a.n);MISI=null;MISB=new WeakMap();misVe(S);const n=misN(S);
 return L.length||carimbo?'<h3>Missões</h3>'+misMini(L)+(carimbo?`<p class="note mis-nt">Carimbo ${S.cal.n} no calendário${n?'. Prêmios em Desafios, Missões.':'.'}</p>`:n?'<p class="note mis-nt">Prêmios em Desafios, Missões.</p>':''):''}
const misMini=L=>L.map(m=>`<div class="mis-f${misFeita(m)?' ok':''}">${img(misIco(m))}<div><b>${misTx(m)}</b>${misFeita(m)?'':pbar(m.p/m.n)}</div><span>${misFeita(m)?'Cumprida!':fmtN(m.p)+' / '+fmtN(m.n)}</span></div>`).join('');
function misPausa(){const S=save.mis;if(!S||!S.D)return'';misTick();const a=S.D.filter(m=>!misFeita(m)),w=S.W.filter(m=>!misFeita(m)).sort((a,b)=>b.p/b.n-a.p/a.n).slice(0,2);return`<h3>Missões de hoje ${3-a.length}/3</h3>`+misMini(S.D)+(w.length?'<h3>Da semana</h3>'+misMini(w):'')}

// ----- collecting -----
const misBonus=S=>!S.b&&S.D.every(misFeita);
const misN=S=>S.D.concat(S.W).filter(m=>misFeita(m)&&!m.c).length+(misBonus(S)?1:0)+(misTem(S.pend)?1:0)+(S.cal.n-S.cal.c)+Math.floor(S.pts/MISBAU);
const misProntos=S=>misN(S)-Math.floor(S.pts/MISBAU);
function misPega(q){const S=misFixa(),r={};const um=(L,k,i)=>{const m=L[i];if(m&&misFeita(m)&&!m.c){misJunta(r,misVal(k,m,S));m.c=1}};
 if(q==='tudo'||q==='pend'){misJunta(r,S.pend);S.pend={}}if(q==='tudo'||q==='b')if(misBonus(S)){misJunta(r,misVal('b',null,S));S.b=1}
 S.D.forEach((m,i)=>{if(q==='tudo'||q==='d'+i)um(S.D,'d',i)});S.W.forEach((m,i)=>{if(q==='tudo'||q==='w'+i)um(S.W,'w',i)});
 if(q==='tudo'||q==='cal')while(S.cal.c<S.cal.n)misJunta(r,misVal('c',S.cal.c++,S));
 if(!misTem(r))return'';const h=misDa(r,S);trimInv();persist();return h}
function misTroca(k){const S=misS(),w=k[0]==='w',L=w?S.W:S.D,i=+k.slice(1);if(S.r||!L[i]||misFeita(L[i]))return false;misFixa();const o=L.filter((m,j)=>j!==i),P=misP(S);L[i]=misSorteia(misR((w?S.w*7919+500000:0)+S.d*101+i*17+4242),P,w?1:0,(w?MISGW:MISGD)[i],[L[i].t],o);S.r=1;misVe(S);persist();return true}
const misForte=()=>MORD.filter(i=>(save.dw[i]||0)>0).length>7||Object.values(save.dw).some(v=>v>2);
function misOps(S){const o=misOvo((S.ch||0)*31+7),A=Object.assign({},MISAV,S.av),q=misForte()?4:3;return[o?{ic:'pet:'+o,n:'Ovo de '+PETS[o].nome,d:PETS[o].desc,r:{ovo:1}}:save.pet?{ic:'pet:'+save.pet,n:'Banquete',d:'8 petiscos para os pets que andam com você',r:{pet:8}}:{ic:'x:carta',n:'Maço de cartas',d:'45 fragmentos para trocar por cartas',r:{fr:45}},
 {ic:'it:'+CLASSES[save.sel].af[0]+':'+q,n:'Item '+(q>3?'mítico':'lendário'),d:'Sorteado, de preferência para '+CLASSES[save.sel].nome,r:{it:{[q]:1}}},
 {ic:'x:bau',n:'Tesouro',d:'Ouro, pó mágico e fragmentos de carta',r:{g:misNiq(Math.max(200,A.g*2)),po:Math.max(15,Math.round(A.p*1.5)),fr:20}}]}
function misAbre(i){const S=misFixa();if(S.pts<MISBAU)return'';const o=misOps(S)[i];if(!o)return'';const h=misDa(o.r,S);S.pts-=MISBAU;S.ch++;trimInv();persist();return h}

// ----- screens -----
let misTrocando=0;
const misLinha=(S,m,k)=>{const ok=misFeita(m),c=m.c,w=k[0]==='w';return`<div class="mis-m${ok?c?' done':' ok':''}">${img(misIco(m))}<div class="t"><b>${MISK[m.t].h}</b><small>${misTx(m)}</small>${c?'':ok?'':`<div class="mis-pg">${pbar(m.p/m.n)}<em>${fmtN(m.p)} / ${fmtN(m.n)}</em></div>`}${c?'':misRw(misVal(w?'w':'d',m,S))}</div>${c?'<span class="mis-ck">✓</span>':ok?`<button class="pri" data-mis="${k}">Pegar</button>`:misTrocando&&!S.r?`<button class="sm" data-mist="${k}">Trocar</button>`:''}</div>`};
function misTela(ganho){const S=misS(),n=misProntos(S),nd=S.D.filter(misFeita).length,nw=S.W.filter(misFeita).length,bau=S.pts>=MISBAU,cy=Math.floor((S.cal.c<S.cal.n?S.cal.c:S.cal.n)/MISCAL)*MISCAL;if(S.r)misTrocando=0;
 let h=(ganho?`<div class="mis-gn" role="status"><b>Você ganhou</b><div class="mis-rw">${ganho}</div></div>`:'')+(n?`<button class="pri mis-tudo" data-mis="tudo">Resgatar tudo (${n})</button>`:'');
 if(misTem(S.pend))h+=`<div class="mis-m ok">${img('x:mochila')}<div class="t"><b>Guardado para você</b><small>Prêmios de missões que você já tinha cumprido</small>${misRw(S.pend)}</div><button class="pri" data-mis="pend">Pegar</button></div>`;
 h+=`<div class="mis-hd"><h3>Hoje ${nd}/3</h3>${nd<3||nw<5?S.r?'<small>troca de hoje já usada</small>':`<button class="sm${misTrocando?' on':''}" data-mistr="1">${misTrocando?'Cancelar':'Trocar uma'}</button>`:''}</div>`+(misTrocando?'<p class="sub">Escolha a missão que sai. É grátis, uma vez por dia, e vale também para as da semana.</p>':'')+S.D.map((m,i)=>misLinha(S,m,'d'+i)).join('');
 h+=`<div class="mis-m mis-b${S.b?' done':misBonus(S)?' ok':''}">${img('x:estrela')}<div class="t"><b>Bônus do dia</b><small>Cumpra as três missões</small>${S.b?'':misRw(misVal('b',null,S))}</div>${S.b?'<span class="mis-ck">✓</span>':misBonus(S)?'<button class="pri" data-mis="b">Pegar</button>':`<span class="mis-pp">${[0,1,2].map(i=>`<i class="${misFeita(S.D[i])?'on':''}"></i>`).join('')}</span>`}</div>`;
 h+=`<div class="mis-bau${bau?' ok':''}">${img('x:bau')}<div class="t"><b>Baú das missões</b>${pbar(S.pts/MISBAU,'g')}<small>${bau?'Está cheio! Escolha 1 de 3 prêmios.':`${S.pts} / ${MISBAU} pontos. Missão do dia: ${MISPTS.d}, da semana: ${MISPTS.w}. Os pontos nunca somem.`}</small></div>${bau?'<button class="pri" data-mis="bau">Abrir</button>':''}</div>`;
 h+=`<div class="mis-hd"><h3>Esta semana ${nw}/5</h3></div>`+S.W.map((m,i)=>misLinha(S,m,'w'+i)).join('');
 const nc=S.cal.n-S.cal.c;h+=`<div class="mis-hd"><h3>Calendário</h3><small>${misPl(S.cal.n,'dia jogado','dias jogados')}</small></div><p class="sub">Cada dia em que você joga vale um carimbo. Pode faltar à vontade: ele espera no mesmo lugar.</p><div class="mis-cal">`+Array.from({length:MISCAL},(_,j)=>{const i=cy+j,r=misVal('c',i,S),ic=r.ovo?'x:ovo':r.it?'it:amuleto:'+Object.keys(r.it)[0]:r.pet?'pet:'+save.pet:r.fr?'x:carta':r.po?'x:po':'x:ouro',est=i<S.cal.c?'pg':i<S.cal.n?'ok':i===S.cal.n?'px':'';return`<span class="${est}${j%7===6?' gr':''}">${img(ic)}<u>${j+1}</u></span>`}).join('')+'</div>'+(nc?`<button class="pri" data-mis="cal" style="margin-top:10px">Pegar ${misPl(nc,'carimbo','carimbos')}</button>`:'');
 mdTela('Missões',`<div class="mis">${h}</div>`,misClique,{cur:`<span class="mis-pt">${img('x:bau')}${S.pts}/${MISBAU}</span>`})}
function misClique(b){const D=b.dataset;if(D.mistr){misTrocando=misTrocando?0:1;return misTela()}
 if(D.mist){if(misTroca(D.mist))sfx('evo');misTrocando=0;return misTela()}
 if(D.mis==='bau')return misBau();if(D.misb!=null){const h=misAbre(+D.misb);if(h)sfx('evo');misTela(h);$('mdo').scrollTop=0;return}
 if(D.mis){const h=misPega(D.mis);if(h)sfx('ach');misTela(h);if(D.mis==='tudo')$('mdo').scrollTop=0}}
function misBau(){const S=misS();if(S.pts<MISBAU)return misTela();mdTela('Baú das missões','<p class="sub">Escolha um. Os pontos que sobram ficam para o próximo baú.</p>'+misOps(S).map((o,i)=>`<button class="opt evo mis-op" data-misb="${i}">${img(o.ic)}<span><b>${o.n}</b><small>${o.d}</small>${i===2?misRw(o.r):''}</span></button>`).join(''),misClique,{volta:()=>misTela()})}
MODOS.push({id:'missoes',n:'Missões',ord:0,ic:'x:estrela',d(){const S=misS();return`Hoje ${S.D.filter(misFeita).length}/3 · Semana ${S.W.filter(misFeita).length}/5 · Baú ${Math.min(100,Math.floor(S.pts/MISBAU*100))}%`},badge:()=>misN(misS())||'',abre(){misTrocando=0;misTela()}});
// slim line in the main menu
const misMenu=()=>{const S=misS();misVe(S);const f=S.D.filter(misFeita).length,n=misN(S);return`<button class="mis-ln" data-misln="1">${img('x:estrela')}<b>Missões ${f}/3</b><span class="mis-pp">${S.D.map(m=>`<i class="${misFeita(m)?'on':''}"></i>`).join('')}</span><small${n?' class="gold"':''}>${n?misPl(n,'prêmio','prêmios'):f===3?'tudo feito!':'hoje'}</small></button>`};
$('mnav').addEventListener('click',e=>{if(e.target.closest('[data-misln]')){e.stopImmediatePropagation();misTrocando=0;misTela()}});

{const g=(ouro,po,x)=>Object.assign({ouro,po},x||{});
 fam('Desafios','misd','Visita da Casa','Jogue em # dias diferentes','x:tempo',()=>save.mis&&save.mis.cal?save.mis.cal.n:0,[3,7,28,100],[g(300,15),g(1200,40,{item:2}),g(8000,200,{item:3}),g(50000,900,{item:4})]);
 fam('Desafios','misc','Pau para Toda Obra','Cumpra # missões','x:estrela',()=>save.mis&&save.mis.tc||0,[5,30,120,400],[g(300,15),g(1500,50,{item:2}),g(10000,250,{item:3}),g(60000,1000,{item:4})])}
