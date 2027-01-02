// ================= EQUIPPED CARDS =================
// The album gives a small passive bonus for every card owned (cardTotals). On top of that each of the 8 parts of a hero
// holds one card, whose effect is much stronger. Everything here is data: a card = slot type + stats + special effects.
// Levels 1, 2 and 3 give 55%, 75% and 90% of the values written in the tables (CALV is the knob for the strength of all cards).
const CALV=[0,.55,.75,.9];
const CATP={arma:['Arma','Ataque: golpes mais fortes e efeitos ao acertar'],escudo:['Escudo','Proteção: bloqueio, barreira e revide'],elmo:['Cabeça','Mente: recarga, área e controle da horda'],armadura:['Armadura','Corpo: vida, cura e auras em volta'],capa:['Capa','Sombra: esquiva e efeitos ao matar'],botas:['Botas','Passo: velocidade e efeitos ao andar'],acess:['Acessório','Companhia e sorte: aliados, ouro e chefes']};
const caTipo=sl=>sl.startsWith('acess')?'acess':sl;
// stats: name · unit · group used by the build focus · rough power of one point
const CAST={dmg:['dano','%','o',1],crit:['crítico','%','k',1.2],critd:['dano crítico','%','k',.4],cd:['recarga','%','c',1.1],area:['área','%','c',.7],hp:['vida','%','d',.7],def:['defesa','%','d',.9],arm:['armadura','','d',.7],esq:['esquiva','%','d',.9],spd:['velocidade','%','d',.35],cura:['da vida por segundo','%','d',11],roubo:['roubo de vida','%','d',5],petd:['dano de pets e invocações','%','p',.35],chefe:['dano em chefes','%','o',.45],xp:['experiência','%','g',.35],ouro:['ouro','%','g',.25],sorte:['sorte','%','g',.3]};
const caN=v=>(Math.round(v*100)/100).toLocaleString('pt-BR',{maximumFractionDigits:v<10?1:0});
const caSt=(k,v)=>(k==='cd'?'-':'+')+caN(v)+CAST[k][1]+' '+CAST[k][0];
const CAV={veneno:['envenenar','#9aff4a','veneno'],fogo:['queimar','#ff8a3a','fogo'],raio:['','#8fe0ff','raios'],luz:['','#fff0a0','luz'],gelo:['','#9fe8ff','gelo'],petala:['','#ff9ad0','pétalas'],lobo:['Um lobo espiritual','cl_lobo'],esq:['Um guerreiro de ossos','cl_esq'],imp:['Um diabrete','cl_imp']};
// special effects: group · power of one point · ceiling when several add up · text
const CAEF={
 veneno:['o',.2,80,(a,v)=>`30% de chance de ${CAV[v][0]}: ${a}% do golpe por segundo, por 3 s`],
 estil:['o',.3,90,a=>`Os golpes espalham ${a}% do dano para quem está em volta`],
 raio:['o',.45,40,a=>`${a}% de chance de soltar um raio que salta em 4 monstros`],
 meteoro:['o',.7,35,a=>`${a}% de chance de derrubar um meteoro`],
 pilar:['o',.6,35,a=>`${a}% de chance de um pilar de luz que fere em área e cura 1% da vida`],
 critx:['k',.14,140,a=>`Críticos explodem em volta (força ${a}%)`],
 execut:['o',.4,60,a=>`+${a}% de dano em quem tem menos de 35% da vida`],
 inteiro:['o',.4,60,a=>`+${a}% de dano em quem está com mais de 90% da vida`],
 presa:['c',.5,30,a=>`+${a}% de dano em quem está lento, atordoado, encantado ou envenenado`],
 gigante:['o',.7,40,a=>`+${a}% de dano com a sua vida acima de 80%`],
 furia:['o',.4,50,a=>`+${a}% de dano com menos da metade da vida`],
 parado:['k',.6,40,a=>`+${a}% de dano enquanto você está parado`],
 andar:['o',.6,40,a=>`+${a}% de dano enquanto você anda`],
 frenesi:['o',.7,16,a=>`Cada morte dá +1% de dano por 5 s, até +${a}%`],
 vinga:['d',.45,45,a=>`+${a}% de dano por 4 s depois de ser ferido`],
 ceifa:['k',.6,20,a=>`Elimina na hora monstros comuns com menos de ${a}% da vida`],
 eco:['c',.8,30,a=>`${a}% de chance de a magia sair duas vezes`],
 projetil:['k',12,1,()=>'+1 projétil em todas as magias de projétil'],
 lento:['c',.15,60,a=>`${a}% de chance de deixar lento por 2,5 s`],
 gelo:['c',.35,40,a=>`${a}% de chance de congelar por 1 s`],
 tonto:['c',.45,30,a=>`${a}% de chance de atordoar por 1,2 s`],
 encanta:['c',.5,30,a=>`${a}% de chance de encantar por 3 s: o monstro não ataca e recebe +20% de dano`],
 tentac:['c',.08,260,a=>`A cada 4 s, tentáculos esmagam os grupos (força ${a}%)`],
 chuva:['c',.09,260,(a,v)=>`A cada 2,5 s, chuva de ${CAV[v][2]} sobre os monstros (força ${a}%)`],
 suga:['d',.6,30,a=>`${a}% de chance de recuperar 2% da vida`],
 colhe:['d',.8,20,a=>`A cada 20 mortes, recupera ${a}% da vida`],
 bloqueio:['d',1,30,a=>`${a}% de chance de anular um golpe`],
 casco:['d',.5,50,a=>`-${a}% de dano recebido com menos da metade da vida`],
 cerco:['d',.6,35,a=>`-1% de dano recebido por monstro em volta, até -${a}%`],
 espelho:['d',.07,320,a=>`Ao ser ferido, espinhos explodem em volta (força ${a}%)`],
 novagelo:['d',3,4,a=>`Ao ser ferido, congela tudo em volta por ${a} s (a cada 6 s)`],
 contra:['d',.07,300,a=>`Ao esquivar, contra-ataca em volta (força ${a}%)`],
 escudo:['d',.7,35,a=>`Barreira de ${a}% da vida a cada 10 s`],
 renasce:['d',14,1,()=>'Renasce uma vez por partida com 60% da vida'],
 aura:['d',.14,200,(a,v)=>`Aura de ${CAV[v][2]} fere em volta sem parar (força ${a}% por segundo)`],
 rastro:['o',.08,250,a=>`Andar deixa um rastro de fogo (força ${a}% por segundo)`],
 pisada:['d',.07,300,a=>`Andando, o chão treme a cada 3 s: fere em volta e atordoa (força ${a}%)`],
 mira:['p',.12,260,a=>`Dispara sozinho um projétil teleguiado a cada 1,2 s (força ${a}%)`],
 guarda:['p',.12,260,(a,v)=>`${CAV[v][0]} luta ao seu lado (força ${a}%)`],
 alma:['p',2,12,a=>`Monstros mortos têm ${a}% de chance de virar um guerreiro de ossos aliado por 8 s`],
 explode:['o',.6,35,a=>`Monstros mortos têm ${a}% de chance de explodir`],
 tesouro:['g',1.2,20,a=>`Monstros mortos têm ${a}% de chance de deixar moedas a mais`],
 saque:['g',.3,80,a=>`Elites e chefes têm ${a}% de chance de deixar um item a mais`],
 colec:['g',.25,150,a=>`+${a}% de chance de achar cartas`],
};
// card: slot, stats, !effects
const CATAB={
 gosma:'armadura hp9.5',abelha:'arma crit3 !veneno11veneno',cogumelo:'elmo area4.5 !lento8',goblin:'capa esq3 ouro12',javali:'botas spd4.5 !andar5',lobo:'acess petd10 crit1.5',planta:'elmo area6',orc:'acess chefe8 hp2.5',golem:'escudo def4.5',
 b_javali:'botas spd5.5 !andar11',b_gosma:'armadura hp8 !colhe5',b_abelha:'acess petd6 !mira35',b_orc:'arma dmg3 !gigante10',b_golem:'escudo def3 !escudo10',b_dragao:'arma dmg4 !meteoro10',s_coelho:'botas spd9.5 cd2.5 !eco7',
 cobra:'arma crit2.5 !veneno14veneno',minhoca:'botas spd4 esq2.5',salamandra:'arma dmg2.5 !veneno14fogo',mumia:'armadura hp5.5 def2.5',lagarto:'armadura hp4.5 dmg2.5',minotauro:'arma dmg5.5',
 b_cobra:'arma crit3 !veneno35veneno',b_salamandra:'armadura hp4.5 !aura35fogo',b_minhocao:'botas spd5.5 !pisada90',b_farao:'acess petd8 !guarda75esq',b_minotauro:'arma dmg3 !furia21',b_lagarto:'armadura hp8 dmg3 !casco11',s_kraken:'elmo area6 !tentac140',
 morcego:'capa roubo.3 spd2.5',zumbi:'armadura hp5.5 cura.15',esqueleto:'acess dmg1.5 !alma1',fantasma:'capa esq4.5',esqarq:'arma crit2.5 dmg2.5',olho:'elmo xp12 area2.5',mimico:'acess ouro15 sorte10',vampiro:'arma roubo.65 dmg2.5',
 b_morcego:'capa esq2.5 roubo.5 !colhe2.5',b_mimico:'acess sorte15 !tesouro6',b_cavaleiro:'escudo def3 !vinga14',b_olho:'elmo area4 !presa13',b_vampiro:'arma roubo.65 dmg3 !suga10',b_lich:'acess petd10 !alma3',s_ceifador:'arma crit4 critd6 !ceifa8',
 lobobranco:'arma crit2.5 !gelo5',bruxagelo:'elmo area3 !gelo5',impazul:'elmo cd2.5 spd2.5',esqgelo:'escudo def3 hp3',golemgelo:'escudo def3 !novagelo1',troll:'armadura hp4.5 cura.2',
 b_loboalfa:'acess petd10 !guarda80lobo',b_gosmagelo:'escudo def3 hp4 !novagelo1.5',b_gigante:'botas spd3 hp4 !pisada105',b_troll:'armadura cura.4 !casco19',b_bruxagelo:'elmo cd3 !gelo13',b_dragaogelo:'arma dmg3 !presa16',s_yeti:'armadura hp8 def3 !aura60gelo',
 aranha:'elmo cd1.5 !lento14',espantalho:'capa critd7 spd2.5',goblinxama:'elmo cd2.5 xp8',lobisomem:'arma dmg2.5 !furia10',cogroxo:'capa esq1.5 !explode3.5',
 b_aranha:'elmo cd3 !lento34',b_cogumelo:'capa esq3 !explode11',b_lobisomem:'arma crit3 !frenesi10',b_planta:'acess area3 !chuva65petala',b_espantalho:'capa critd7 !inteiro21',b_dragaonegro:'escudo def4 !escudo14',s_abobora:'botas spd7 area4 !rastro125fogo',
 imp:'acess petd7 dmg1.5',aranhafogo:'arma critd4.5 !veneno16fogo',morcegofogo:'capa esq1.5 dmg2.5',cultista:'elmo area2.5 dmg2.5',golemlava:'armadura hp4.5 !aura16fogo',demonio:'arma dmg4.5 roubo.25',
 b_salafogo:'arma dmg3 !estil26',b_aranhafogo:'arma critd8 !veneno50fogo',b_golemlava:'escudo def4 !espelho125',b_cultista:'elmo area4 !chuva80fogo',b_imp:'acess petd11 !guarda105imp',b_demonio:'arma dmg4 !estil40',s_dragao:'acess chefe12 ouro25 !meteoro13',
 gosmazul:'armadura hp4.5 cura.15',caranguejo:'escudo def3 !espelho35',aguaviva:'elmo cd2.5 !tonto2.5',tartaruga:'escudo def5.5',pirata:'acess ouro18 dmg1.5',sereia:'elmo area3 !encanta3.5',tubarao:'arma critd4.5 !execut10',bucaneiro:'acess chefe6 ouro12',enguia:'arma dmg2.5 !raio7',
 b_caranguejo:'escudo def3 !espelho75',b_sereia:'elmo cd2.5 !encanta10',b_tartaruga:'escudo def4.5 !casco16',b_capitao:'acess ouro25 !saque25',b_tubarao:'arma critd6 !execut21',b_leviata:'elmo area4.5 !tentac90',s_abismo:'elmo cd4 area4.5 !presa16',
 borboleta:'capa esq4',gosmarosa:'armadura cura.3 hp2.5',tengu:'botas spd4 dmg2.5',ninja:'capa esq2.5 crit1.5',raiju:'botas spd3 cd2.5',mariposa:'elmo cd4',samurai:'arma crit3 critd4.5',kitsune:'acess dmg1.5 !mira20',oni:'arma dmg4 hp3',
 b_mariposa:'capa esq3 !frenesi8',b_raiju:'arma crit2.5 !raio16',b_tengu:'capa esq6 !contra100',b_oni:'arma dmg3 !gigante11',b_shogun:'arma critd8 !critx55',b_seda:'elmo cd3 !chuva80raio',s_raposa:'acess dmg3 cd2.5 !mira90',
 sapo:'botas spd4 hp3',mosquito:'arma roubo.5 crit1.5',sanguessuga:'armadura cura.2 roubo.25',gosmaven:'arma dmg2.5 !veneno18veneno',sapoesp:'escudo def3 !espelho35',lanceiro:'arma critd10',brejo:'armadura hp9.5',bruxapant:'elmo cd2.5 !lento12',trepadeira:'escudo def3 cura.15',vermepant:'botas spd4 !pisada35',
 b_sapo:'botas spd4.5 hp4 !pisada70',b_sanguessuga:'armadura cura.3 !colhe6',b_basilisco:'elmo area4 !tonto10',b_bruxapant:'armadura hp4.5 !aura45veneno',b_ente:'escudo def4 cura.15 !espelho100',b_hidra:'armadura hp7 !renasce1',s_rosa:'armadura hp6 cura.3 !aura75veneno',
 morcegosom:'capa esq2.5 critd4.5',caveira:'acess critd4.5 petd6',espectro:'capa esq4 !contra45',cao:'botas spd4 dmg2.5',espada:'arma dmg3 critd4.5',necro:'acess petd6 !alma1.5',armadura:'escudo def4 arm3',vampira:'armadura hp4.5 roubo.4',
 b_cao:'botas spd4.5 !rastro80fogo',b_banshee:'capa esq6 !contra125',b_carrasco:'arma critd6 !ceifa6',b_morte:'escudo def4 !vinga19',b_condessa:'armadura hp4.5 roubo.5 !colhe8',b_sombra:'capa crit3 !frenesi10',s_palhaco:'acess sorte25 dmg3 !saque45',
 gosmametal:'escudo def3 arm2.5',esfera:'botas spd4.5 critd4',drone:'acess petd5 !mira22',aranhamec:'elmo cd4',torreta:'arma dmg2.5 !parado7',automato:'armadura hp4.5 arm3',golemferro:'escudo def3 !bloqueio3.5',golemraio:'elmo area2.5 !chuva30raio',
 b_esfera:'botas spd5.5 !andar14',b_aranhamec:'elmo cd3 !eco7',b_engenheiro:'acess petd6 !mira55',b_golemraio:'armadura hp4.5 !aura50raio',b_jugger:'escudo def4 !bloqueio10',b_titamec:'arma dmg3 !parado16',s_zero:'arma crit4 cd3 !projetil1',
 querubim:'armadura hp3 cura.2',raioglobo:'elmo area2.5 cd2.5',harpia:'capa esq2.5 spd4',vento:'botas spd7',ofanim:'elmo cd2.5 xp12',anjo:'arma dmg2.5 !pilar6',grifo:'botas spd4 hp4',valquiria:'arma crit2.5 dmg3',guardiao:'escudo def4.5 hp2.5',
 b_hipogrifo:'botas spd6 !andar16',b_ofanim:'elmo cd3 !chuva90luz',b_esfinge:'acess xp20 chefe6 !presa16',b_tita:'arma dmg3 !raio21',b_arcanjo:'arma dmg3 !pilar14',b_serafim:'acess cura.3 hp4.5 !renasce1',s_caido:'capa esq4.5 critd8 !frenesi14',
 mega:'acess dmg6 hp6 chefe10 !estil30'};
// ================= COMBOS =================
// p: parts [how many, any of these cards] · f: build focus · cl: classes that enjoy it most
const CACB={
 estrada:{n:'Primeira Estrada',c:'#b8e07a',p:[[1,['gosma','b_gosma']],[1,['goblin']],[1,['javali','b_javali']]],b:'hp6 xp15 ouro15',f:['fortuna','tanque'],cl:['paladino','guerreiro']},
 colinas:{n:'Fúria das Colinas',c:'#ff9a5a',p:[[1,['minotauro','oni','b_orc','b_minotauro','b_oni']],[1,['troll','lagarto','brejo','b_troll','b_lagarto']],[1,['javali','b_javali','b_gigante','b_minhocao']]],b:'dmg5.5 hp8 !pisada75',f:['dano','tanque'],cl:['guerreiro']},
 matilha:{n:'Matilha do Luar',c:'#cfe8ff',p:[[1,['lobo']],[1,['b_loboalfa']],[1,['lobobranco','lobisomem','b_lobisomem']]],b:'petd18 crit3 !guarda100lobo',f:['feras'],cl:['druida','arqueiro']},
 corte:{n:'Corte Gelatinosa',c:'#7fe06a',p:[[1,['gosma','gosmazul','gosmarosa','b_gosma']],[1,['gosmametal','b_gosmagelo']],[1,['gosmaven']]],b:'hp9.5 cura.3 !colhe4',f:['tanque'],cl:['sacerdote','bardo','paladino','filosofo']},
 raizes:{n:'Raízes do Mundo',c:'#7ac85a',p:[[1,['trepadeira','sapoesp','b_ente']],[1,['planta','cogumelo']],[1,['sanguessuga','b_sanguessuga','b_hidra']]],b:'def4.5 cura.3 !espelho100',f:['tanque'],cl:['druida']},
 ninho:{n:'Ninho de Veneno',c:'#9ad84a',p:[[1,['abelha','cobra','gosmaven','b_cobra']],[1,['aranha','bruxapant','b_aranha']],[1,['sanguessuga','b_sanguessuga','b_bruxapant','s_rosa']]],b:'crit3 !veneno30veneno !presa11',f:['critico','dano'],cl:['druida','bruxo','arqueiro']},
 maresia:{n:'Serenata da Maré',c:'#5fe0d0',p:[[1,['sereia','b_sereia']],[1,['caranguejo','tartaruga','b_caranguejo','b_tartaruga']],[1,['pirata','bucaneiro','b_capitao']]],b:'area6 cd3 !encanta8',f:['magia'],cl:['bardo']},
 vela:{n:'Vela dos Esquecidos',c:'#ffe9a0',p:[[1,['fantasma','espectro','b_banshee']],[1,['mumia','zumbi']],[1,['esqueleto','b_farao']]],b:'hp5.5 cura.3 !pilar10',f:['tanque','magia'],cl:['sacerdote']},
 ossos:{n:'Legião dos Ossos',c:'#d8f0c0',p:[[2,['esqueleto','caveira','necro','b_lich','b_farao']],[1,['esqarq','b_carrasco','s_ceifador']]],b:'petd18 !alma2',f:['feras'],cl:['bruxo']},
 rubra:{n:'Fome Rubra',c:'#ff4a6a',p:[[1,['vampiro','mosquito','b_vampiro']],[1,['morcego','b_morcego']],[1,['vampira','b_condessa']]],b:'dmg6 roubo.8 !suga8',f:['dano'],cl:['bruxo','guerreiro']},
 cacada:{n:'Olho da Caçada',c:'#ffe07a',p:[[1,['esqarq','torreta','samurai','b_titamec']],[1,['olho','b_olho']],[1,['ninja','goblin','b_tengu']]],b:'crit4 critd8 !eco6',f:['critico'],cl:['arqueiro']},
 petalas:{n:'Baile das Pétalas',c:'#ff9ad0',p:[[1,['borboleta','b_mariposa']],[1,['mariposa']],[1,['kitsune','s_raposa']]],b:'esq3 cd3 !eco6',f:['magia'],cl:['bardo','mago']},
 cofre:{n:'Cofre do Reino',c:'#ffd24a',p:[[1,['mimico','b_mimico']],[1,['pirata','bucaneiro','b_capitao']],[1,['goblin']]],b:'ouro35 sorte30 xp10 !colec50',f:['fortuna'],cl:['arqueiro','bardo']},
 inverno:{n:'Inverno sem Fim',c:'#9fe8ff',p:[[1,['bruxagelo','b_bruxagelo']],[1,['golemgelo','esqgelo','b_gosmagelo']],[1,['lobobranco','b_dragaogelo']]],b:'area5.5 !gelo8 !presa12',f:['magia'],cl:['mago']},
 golens:{n:'Muralha de Pedra Viva',c:'#9ab0c0',p:[[1,['golem','golemgelo','golemferro','b_golem','b_golemlava']],[1,['golemlava','automato','b_golemraio']],[1,['b_gigante','vermepant','b_minhocao']]],b:'def5.5 hp8 !cerco14',f:['tanque'],cl:['paladino','guerreiro']},
 vigilia:{n:'Vigília de Ferro',c:'#5ab8ff',p:[[1,['armadura','b_cavaleiro','b_morte']],[1,['samurai','espada','b_shogun']],[1,['cao','grifo','b_hipogrifo']]],b:'dmg4.5 def4 !vinga16',f:['tanque','dano'],cl:['paladino']},
 carrasco:{n:'Mão do Carrasco',c:'#ff9a9a',p:[[1,['lanceiro','b_carrasco','s_ceifador']],[1,['morcegosom','espantalho','b_sombra','b_espantalho']],[1,['caveira']]],b:'critd8 !critx40',f:['critico'],cl:['guerreiro','arqueiro']},
 tormenta:{n:'Mãe das Tormentas',c:'#8fe0ff',p:[[1,['enguia','b_raiju','b_tita']],[1,['raioglobo','golemraio','b_seda']],[1,['raiju','vento']]],b:'cd4 area4 !raio14',f:['magia'],cl:['mago','druida']},
 forja:{n:'Coração da Forja',c:'#ff7a2a',p:[[1,['salamandra','aranhafogo','b_salafogo','b_aranhafogo','b_demonio']],[1,['golemlava','b_salamandra']],[1,['b_cao','s_abobora']]],b:'dmg5.5 !veneno20fogo !explode6',f:['dano'],cl:['mago','bruxo']},
 circo:{n:'Circo do Pesadelo',c:'#ff6ad8',p:[[1,['s_palhaco']],[1,['espantalho','b_espantalho']],[1,['esfera','b_esfera']]],b:'sorte20 crit3 !tesouro6 !eco5',f:['fortuna','critico'],cl:['bardo']},
 engrenagem:{n:'Engrenagem Perfeita',c:'#ffa83a',p:[[1,['aranhamec','b_aranhamec']],[1,['drone','b_engenheiro']],[1,['automato','b_golemraio']],[1,['golemferro','gosmametal','b_jugger']]],b:'cd4.5 petd14 !mira75',f:['feras','magia'],cl:['arqueiro','bruxo']},
 alvorada:{n:'Juramento da Alvorada',c:'#ffe27a',p:[[1,['anjo','valquiria','b_arcanjo']],[1,['ofanim','b_ofanim']],[1,['guardiao']],[1,['querubim']]],b:'dmg8 cura.4 !pilar11',f:['dano','tanque'],cl:['sacerdote','paladino']},
 dragoes:{n:'Concílio dos Dragões',c:'#ffb04a',p:[[1,['b_dragao','b_dragaogelo']],[1,['b_dragaonegro']],[1,['b_seda']],[1,['s_dragao']]],b:'dmg8 area6 !meteoro11',f:['dano','magia'],cl:['mago','guerreiro']},
 segredos:{n:'Pacto dos Ocultos',c:'#d090ff',p:[[1,['s_ceifador','s_zero']],[1,['s_kraken','s_abismo']],[1,['s_yeti','s_rosa']],[1,['s_coelho','s_abobora']]],b:'dmg5 hp6 cd4.5 !eco5',f:['magia','critico'],cl:['bruxo','arqueiro','druida','filosofo']},
 fim:{n:'Véspera do Fim',c:'#b06aff',p:[[1,['mega']],[1,['b_demonio','b_arcanjo']],[1,['b_sombra','s_caido']]],b:'dmg9.5 chefe16 !execut20',f:['dano'],cl:['guerreiro','bruxo','sacerdote','filosofo']},
};
// "hp12 cura.3 !aura45fogo" -> {st:{hp:12,cura:.3},ef:[['aura',45,'fogo']]}
function caLe(s){const o={st:{},ef:[]};for(const t of s.split(' ')){const m=/^(!?)([a-z]+)([\d.]+)([a-z]*)$/.exec(t);if(!m)continue;if(m[1])o.ef.push([m[2],+m[3],m[4]]);else o.st[m[2]]=+m[3]}return o}
const CAD={};for(const k in CATAB){const i=CATAB[k].indexOf(' ');CAD[k]=Object.assign({sl:CATAB[k].slice(0,i)},caLe(CATAB[k].slice(i+1)))}
for(const id in CACB){const C=CACB[id];C.id=id;C.q=C.p.reduce((a,x)=>a+x[0],0);Object.assign(C,caLe(C.b))}
const caDe=k=>Object.values(CACB).filter(C=>C.p.some(x=>x[1].includes(k)));
// readable effect of a card or combo at a level
function caLinhas(o,lv){const L=CALV[lv||3],r=Object.keys(o.st).map(s=>caSt(s,o.st[s]*L)),e=o.ef.map(([k,a,v])=>CAEF[k][3](caN(a*L),v));return[r.join(' · ')].concat(e).filter(Boolean)}
const caIc=k=>(BOSS[k]?'boss:':'mon:')+k;
const caNome=k=>cardLv(k)||!(BOSS[k]&&(BOSS[k].sec||BOSS[k].mega))?CARDS[k][0]:'???';
// where a card drops, first places first
function caMapas(k){const r=MORD.filter(id=>{const M=MAPS[id];return k==='mega'||M.sec===k||M.bosses.includes(k)||M.en.some(e=>e[0]===k)||(k==='mimico'&&M.mimic)});return r.length?r:MORD.filter(id=>MAPS[id].sp&&MAPS[id].sp[0]===k)}// the mannequin only comes as the special creature of its place
function caOnde(k){if(k==='mega')return'chefe dos 40 minutos';const m=caMapas(k)[0],n=MAPS[m].nome;return BOSS[k]?(BOSS[k].sec?'chefe secreto · ':'chefe · ')+n:n}

// ================= LOADOUT =================
function caLd(cls){const L=hLd(cls);if(!L.ca)L.ca={};for(const s in L.ca){const k=L.ca[s];if(!SLOTS[s]||!CAD[k]||CAD[k].sl!==caTipo(s)||!cardLv(k)||(s==='acess2'&&L.ca.acess1===k))delete L.ca[s]}return L.ca}
const caUsa=(cls,k)=>{const c=caLd(cls);return Object.keys(c).find(s=>c[s]===k)};
function caPoe(cls,k,sl){const c=caLd(cls);if(!cardLv(k)||!CAD[k])return;const on=caUsa(cls,k);if(on)delete c[on];const t=CAD[k].sl;if(!sl||caTipo(sl)!==t)sl=t!=='acess'?t:!c.acess1?'acess1':!c.acess2?'acess2':caNota(c.acess1,cls)<=caNota(c.acess2,cls)?'acess1':'acess2';c[sl]=k}
// combo state for a set of cards: how many parts are done and the level of the weakest card in it
function caVe(C,ks){let n=0,lv=3;for(const[q,l]of C.p){const h=ks.filter(k=>l.includes(k)).sort((a,b)=>cardLv(b)-cardLv(a)).slice(0,q);n+=h.length;for(const k of h)lv=Math.min(lv,cardLv(k))}return{n,lv,on:n>=C.q}}
function caAtivos(ks){const o=[];for(const id in CACB){const v=caVe(CACB[id],ks);if(v.on)o.push([id,v.lv])}return o}
// everything the equipped cards give: stats, effects, variants, combos
function caSoma(sel){const ks=Object.values(sel),o={st:{},k:{},v:{},cb:caAtivos(ks)},V={},add=(d,L)=>{for(const s in d.st)o.st[s]=(o.st[s]||0)+d.st[s]*L;for(const[k,a,v]of d.ef){const x=CAEF[k][2]===1?1:a*L;o.k[k]=Math.min(CAEF[k][2],(o.k[k]||0)+x);if(v&&!(V[k]>x)){V[k]=x;o.v[k]=v}}};
 for(const k of ks)add(CAD[k],CALV[cardLv(k)]);for(const[id,l]of o.cb)add(CACB[id],CALV[l]);for(const k in o.k)o.k[k]=Math.round(o.k[k]*100)/100;return o}
// last step of mkPlayer: the bonuses multiply what the hero already has, so a card is worth the same at any strength
function caHeroi(p,cls){const o=caSoma(caLd(cls)),s=o.st,g=k=>(s[k]||0)/100;if(!Object.keys(s).length&&!Object.keys(o.k).length)return p;
 p.dmgMul*=1+g('dmg');p.critD*=1+g('critd');p.crit+=g('crit');p.cdMul*=1-Math.min(.35,g('cd'));p.area*=1+g('area');p.maxHpMul*=1+g('hp');p.dr=1-(1-p.dr)*(1-Math.min(.45,g('def')));p.armor+=s.arm||0;p.esq=Math.min(.55,p.esq+g('esq'));p.spdMul*=1+Math.min(.4,g('spd'));
 p.roubo=Math.min(8,p.roubo+(s.roubo||0));p.petMul*=1+g('petd');p.bossMul*=1+g('chefe');p.xpMul*=1+g('xp');p.goldMul+=g('ouro');p.luck*=1+g('sorte');if(o.k.projetil)p.xpj++;if(o.k.renasce)p.fenix++;
 p.ca={k:o.k,v:o.v,cb:o.cb};if(s.cura)p.ca.cura=s.cura;p.maxHp=Math.round(p.baseHp*p.maxHpMul);p.hp=p.maxHp;return p}
// rough worth of the special effects, for the power number (stats are already in the hero)
function caForca(p){if(!p.ca)return 1;let s=(p.ca.cura||0)*5;for(const k in p.ca.k)if(CAEF[k][0]!=='g')s+=p.ca.k[k]*CAEF[k][1]*.35;return 1+s/100}

// ----- choosing by itself -----
const CAGW={dano:{o:1.3,k:.85,c:.85,d:.4,p:.25,g:.03},critico:{k:2,o:.9,c:.6,d:.35,p:.2,g:.03},magia:{c:1.8,o:.85,k:.45,d:.35,p:.2,g:.03},tanque:{d:1.9,o:.5,c:.35,k:.25,p:.2,g:.03},feras:{p:3,o:.7,c:.6,d:.45,k:.3,g:.03},fortuna:{g:3,o:.6,c:.5,d:.4,k:.4,p:.2}};
function caValor(d,foco,L){const W=CAGW[foco]||CAGW.dano;let s=0;for(const k in d.st)s+=d.st[k]*CAST[k][3]*W[CAST[k][2]];for(const[k,a]of d.ef)s+=(CAEF[k][2]===1?1:a)*CAEF[k][1]*W[CAEF[k][0]];return s*L}
const caNota=(k,cls)=>caValor(CAD[k],hLd(cls).foco,CALV[cardLv(k)]);
function caMelhor(cls,foco){const own=Object.keys(CAD).filter(cardLv),nt={},by={};for(const k of own){nt[k]=caValor(CAD[k],foco,CALV[cardLv(k)]);(by[CAD[k].sl]=by[CAD[k].sl]||[]).push(k)}for(const s in by)by[s].sort((a,b)=>nt[b]-nt[a]);
 const cbv={};for(const id in CACB){const C=CACB[id];cbv[id]=caValor(C,foco,1)*(C.cl.includes(cls)?1.3:1)*(C.f.includes(foco)?1.3:.9)}
 const livre=(o,k)=>{const t=CAD[k].sl;return t!=='acess'?(o[t]?null:t):!o.acess1?'acess1':!o.acess2?'acess2':null};
 const poe=(o,C)=>{for(const[q,l]of C.p){let h=Object.values(o).filter(k=>l.includes(k)).length;for(const k of l.filter(cardLv).sort((a,b)=>nt[b]-nt[a])){if(h>=q)break;if(Object.values(o).includes(k))continue;const s=livre(o,k);if(s){o[s]=k;h++}}if(h<q)return false}return true};
 const enche=o=>{for(const s in SLOTS)if(!o[s]){const u=Object.values(o),k=(by[caTipo(s)]||[]).find(x=>!u.includes(x));if(k)o[s]=k}return o};
 const nota=o=>{const ks=Object.values(o);let s=0;for(const k of ks)s+=nt[k];for(const[id,l]of caAtivos(ks))s+=cbv[id]*CALV[l];return s};
 let best=enche({}),bs=nota(best);const ids=Object.keys(CACB).filter(id=>poe({},CACB[id]));
 for(let i=0;i<ids.length;i++)for(let j=i;j<ids.length;j++){const o={};if(!poe(o,CACB[ids[i]])||(j>i&&!poe(o,CACB[ids[j]])))continue;const n=nota(enche(o));if(n>bs+1e-6){bs=n;best=o}}
 return best}
function caMontar(cls){const L=hLd(cls);L.ca=caMelhor(cls,L.foco)}
const caCopia=cls=>Object.assign({},caLd(cls));

// ================= IN THE MATCH =================
// What a card does never starts another card effect (src 'carta'), every effect has its own pause, and nothing runs for the friend's hero (it has no p.ca).
const CASRC={carta:1,cartapet:1,uq:1};SUMSRC.cartapet=1;
for(const k of['lobo','esq','imp'])ALLY['cl_'+k]=Object.assign({},ALLY[k],{cd:ALLY[k].cd*.55,spd:ALLY[k].spd*1.3});
const caS=()=>G.cq||(G.cq={fr:0,frT:0,vt:0,kn:0,cn:0,au:0,ch:1,te:2,pi:0,ra:0,mi:0,es:3,gu:.5,ce:0,on:{}});
const caD=a=>(26+G.p.lv*3.2)*a/100;
// one effect may start again only after its pause
function caJa(k,t){const o=caS().on;if((o[k]||0)>G.t)return false;o[k]=G.t+t;return true}
function caMul(p,e){const K=p.ca.k,S=caS();let m=1;
 if(K.execut&&e.hp<e.max*.35)m+=K.execut/100;if(K.inteiro&&e.hp>e.max*.9)m+=K.inteiro/100;if(K.presa&&(e.slow>0||e.stun>0||e.charm>0||e.maldT>0))m+=K.presa/100;
 if(K.gigante&&p.hp>p.maxHp*.8)m+=K.gigante/100;if(K.furia&&p.hp<p.maxHp*.5)m+=K.furia/100;if(p.moving){if(K.andar)m+=K.andar/100}else if(K.parado)m+=K.parado/100;
 if(S.fr)m+=S.fr/100;if(S.vt>0)m+=(K.vinga||0)/100;return m}
function caAcerto(e,v,crit,src){if(CASRC[src])return;const p=G.p,K=p.ca.k,on=caS().on,T=G.t,R=Math.random,b=v/p.dmgMul/(crit?p.critD:1),x=e.x,y=e.y;
 if(K.estil&&!(on.estil>T)&&caJa('estil',.2)){let n=0;near(x,y,64,q=>{if(q===e||n>7||!tgOk(q)||Math.hypot(q.x-x,q.y-y)>64+q.r)return;n++;hitEnemy(q,b*K.estil/100,0,0,0,'carta')});if(n&&!LOW)fx('boom',x,y-4,40,.2,'#ffb070')}
 if(K.raio&&!(on.raio>T)&&R()*100<K.raio&&caJa('raio',.6))chain(x,y-20,220,4,caD(90),'carta','#8fe0ff');
 if(K.meteoro&&!(on.meteoro>T)&&R()*100<K.meteoro&&caJa('meteoro',1.3))G.meteors.push({x,y,t:.6,max:.6,R:70*p.area,dmg:caD(170),src:'carta'});
 if(K.pilar&&!(on.pilar>T)&&R()*100<K.pilar&&caJa('pilar',.9)){fx('pillar',x,y,24,.5,'#fff0a0');fxs('fx12',x,y-20,{s:.6,life:.4,max:.4,opt:1});hitArea(x,y,48*p.area,caD(115),'carta');heal(p.maxHp*.01)}
 if(crit&&K.critx&&!(on.critx>T)&&caJa('critx',.35)){fx('boom',x,y,58*p.area,.28,'#ffe07a');fxs('fx6',x,y-8,{s:.6,life:.25,max:.25,opt:1});hitArea(x,y,58*p.area,caD(K.critx),'carta')}
 if(K.suga&&!(on.suga>T)&&R()*100<K.suga&&caJa('suga',1.2)){heal(p.maxHp*.02,1);if(!LOW)fx('drain',x,y-10,0,.4,'#ff3a5a',{e})}
 if(e.dead||e.prop)return;
 if(K.ceifa&&!e.boss&&!e.elite&&e.hp<e.max*K.ceifa/100){fx('nick',x,y-8,20,.2,'#e8d0ff',{a:R()*6});hitEnemy(e,e.hp*3/p.dmgMul+9,0,0,0,'carta');return}
 if(K.veneno&&!(on.ven>T)&&R()<.3){on.ven=T+.05;if(G.cursed.length<50)curse(e,3,b*K.veneno/100,'carta',CAV[p.ca.v.veneno][1],0)}
 if(K.lento&&R()*100<K.lento)e.slow=Math.max(e.slow,2.5);
 if(K.gelo&&!(on.gelo>T)&&R()*100<K.gelo&&caJa('gelo',.12)){e.slow=Math.max(e.slow,2);stunE(e,1);fx('spike',x,y+4,0,.5,'#9fe8ff',{s:.8})}
 if(K.tonto&&!(on.tonto>T)&&R()*100<K.tonto&&caJa('tonto',.12)){stunE(e,1.2);if(!LOW)stars(x,y-16,'#ffe07a',2,60)}
 if(K.encanta&&!(on.enc>T)&&R()*100<K.encanta&&caJa('enc',.25)&&!e.boss){e.charm=3;e.charmK=Math.max(1.2,e.charmK||0);if(!LOW)glyphs(x,y-14,'coracao','#ff9ac8',2,60)}}
// src is empty when the kill came from the friend: only the own drops count then
function caMorte(e,src){const p=G.p,K=p.ca.k,S=caS(),R=Math.random;
 if((e.boss||e.elite)&&K.saque&&R()*100<K.saque)G.items.push({x:e.x-22,y:e.y+8,k:'equip',rar:rollRar(lootW(e.boss?[0,40,45,15,.8]:[60,30,9,1,.03]))});
 if(!src||e.prop)return;
 if(K.frenesi){S.fr=Math.min(K.frenesi,S.fr+1);S.frT=5}
 if(K.colhe&&++S.kn>=20){S.kn=0;heal(p.maxHp*K.colhe/100,1)}
 if(K.tesouro&&R()*100<K.tesouro)G.items.push({x:e.x-8,y:e.y,k:'moeda',v:1+Math.round(Math.random()*2+G.lv*.5)});
 if(K.alma&&R()*100<K.alma&&caJa('alma',.5)&&G.allies.filter(a=>a.k==='cl_esq').length<4)caAliado('cl_esq',8,95,e.x,e.y);
 if(K.explode&&!CASRC[src]&&R()*100<K.explode&&caJa('explode',.15)){const x=e.x,y=e.y,d=caD(75)+e.max*.08/p.dmgMul,r=62*p.area;G.later.push({t:.08,f(){explodeFx('veneno',x,y,r*.8);hitArea(x,y,r,d,'carta',60)}})}}
function caAliado(k,life,a,x,y){const D=ALLY[k];G.allies.push({k,x,y,life,max:life,dmg:caD(a),src:'cartapet',cd:.3,at:0,ph:Math.random()*6,dir:0,face:1,dT:0,rt:0,o:Math.random()*TAU,sp:.35});fx('ring',x,y,30,.4,D.col)}
// damage about to be taken -> what is left of it
function caDano(v){const p=G.p,K=p.ca.k,S=caS();
 if(K.bloqueio&&Math.random()*100<K.bloqueio){p.inv=.3;fx('bhit',p.x,p.y,34,.25,'#ffe9a0');addNum(p.x,p.y-62,'Bloqueio',false,'esq');return 0}
 if(K.casco&&p.hp<p.maxHp*.5)v*=1-K.casco/100;if(K.cerco)v*=1-Math.min(K.cerco,S.cn)/100;if(K.vinga)S.vt=4;
 if(K.espelho&&caJa('espelho',1)){const r=100*p.area;for(let i=0;i<(LOW?4:8);i++){const a=i/8*TAU;fx('espinho',p.x+Math.cos(a)*r*.6,p.y+6+Math.sin(a)*r*.4,0,.5,'#8fd04a',{s:.8})}G.later.push({t:.02,f(){hitArea(p.x,p.y,r,caD(K.espelho),'carta',150)}})}
 if(K.novagelo&&caJa('novagelo',6)){const r=130*p.area;fx('nevasca',p.x,p.y-8,r,.6,'#8fe8ff');fx('ring',p.x,p.y,r,.5,'#bff6ff');G.later.push({t:.02,f(){hitArea(p.x,p.y,r,caD(40),'carta',60,K.novagelo+1,K.novagelo)}})}
 return Math.max(1,Math.round(v))}
function caEsquiva(){const p=G.p,K=p.ca.k;if(K.contra&&caJa('contra',.5)){const r=105*p.area;fx('sweep',p.x,p.y-10,r,.3,'#d8e8ff',{a:Math.random()*6});fxs('xwave',p.x,p.y-8,{s:r/60,life:.3,max:.3,add:1,opt:1});G.later.push({t:.02,f(){hitArea(p.x,p.y,r,caD(K.contra),'carta',120)}})}}
function caTempo(dt){const p=G.p,K=p.ca.k,V=p.ca.v,S=caS();
 if(p.ca.cura&&p.hp<p.maxHp)p.hp=Math.min(p.maxHp,p.hp+p.maxHp*p.ca.cura/100*dt);
 if(S.frT>0&&(S.frT-=dt)<=0)S.fr=0;if(S.vt>0)S.vt-=dt;
 if(K.cerco&&(S.ce-=dt)<=0){S.ce=.3;let n=0;near(p.x,p.y,120,e=>{if(!e.prop&&Math.hypot(e.x-p.x,e.y-p.y)<130)n++});S.cn=n}
 if(K.aura&&(S.au-=dt)<=0){S.au=.5;const r=88*p.area,c=CAV[V.aura][1],n=LOW?1:3;for(let i=0;i<n;i++){const a=Math.random()*TAU,x=p.x+Math.cos(a)*r*.8,y=p.y+Math.sin(a)*r*.6;if(V.aura==='fogo')flame(x,y,.8,-40,.4);else part({k:'mote',x,y,vx:0,vy:-30,life:.7,max:.7,col:c,r:3.5})}fx('ring',p.x,p.y+4,r,.45,c);hitArea(p.x,p.y,r,caD(K.aura)*.5,'carta',0,V.aura==='gelo'?.7:0)}
 if(K.chuva&&(S.ch-=dt)<=0){const c=clusterPoints(4,50),v=V.chuva,d=caD(K.chuva);S.ch=c.length?2.5:.4;c.forEach((q,i)=>G.later.push({t:i*.12,f(){const r=44*p.area;if(v==='raio')boltFx(q.x,q.y,'#8fe0ff');else if(v==='luz'){fx('pillar',q.x,q.y,22,.45,'#fff0a0');sparks(q.x,q.y,'#fff3b8',5,220)}else explodeFx(v==='fogo'?'fogo':'nota',q.x,q.y,r*.9);hitArea(q.x,q.y,r,d,'carta')}}))}
 if(K.tentac&&(S.te-=dt)<=0){const c=clusterPoints(4,48);S.te=c.length?4:.4;c.forEach((q,i)=>G.smites.push({kind:'tent',src:'carta',x:q.x,y:q.y,t:.2+i*.06,max:.2+i*.06,R:48*p.area,dmg:caD(K.tentac)}))}
 if(p.moving){if(K.rastro&&(S.ra-=dt)<=0){S.ra=.4;G.zones.push({k:'fogoP',x:p.x,y:p.y+4,R:34*Math.sqrt(p.area),life:1.6,max:1.6,tick:.4,tt:.1,dmg:caD(K.rastro)*.4,src:'carta'})}
  if(K.pisada&&(S.pi-=dt)<=0){S.pi=3;const r=92*p.area;fx('quake',p.x,p.y+8,r,.5,'#ffa040',{cracks:cracksN(7)});shakeIt(.12);sfx('drum');hitArea(p.x,p.y,r,caD(K.pisada),'carta',140,0,.7)}}
 if(K.mira&&(S.mi-=dt)<=0){const t=sortedTargets();S.mi=t.length?1.2*p.petCd:.3;if(t.length){const a=Math.random()*TAU;proj({src:'cartapet',k:'miss',x:p.x,y:p.y-24,vx:Math.cos(a)*220,vy:Math.sin(a)*220,r:7,dmg:caD(K.mira),life:3,home:t[Math.floor(Math.random()*Math.min(5,t.length))]})}}
 if(K.escudo&&(S.es-=dt)<=0){S.es=10;if(!(p.barrier>0))giveBarrier(p.maxHp*K.escudo/100,8)}
 if(K.guarda&&(S.gu-=dt)<=0){S.gu=12;const k=CAV[V.guarda][1];if(!G.allies.some(a=>a.gd&&a.k===k&&(a.life=a.max=13))){caAliado(k,13,K.guarda,p.x+30,p.y+10);G.allies[G.allies.length-1].gd=1}}}
const caEco=()=>G.p.ca?(G.p.ca.k.eco||0)/100:0;
// how much more often a monster leaves its card: the card you are after and the collector effect
function caSorte(ty,e){return(save.cq===ty?(e.boss?1.5:4):1)*(1+(G.p.ca&&G.p.ca.k.colec||0)/100)}
// active combos and stacks beside the other boosts
function caHud(BF){const c=G.p.ca;if(!c)return;for(const[id]of c.cb)BF.push([caIc(CACB[id].p[0][1][0]),0,'combo']);const S=G.cq;if(S&&S.fr>0)BF.push(['ps:forca',0,'+'+Math.round(S.fr)+'%']);if(S&&S.vt>0&&c.k.vinga)BF.push(['ps:armadura',S.vt])}
function caAviso(){const c=G.p.ca;if(c&&c.cb.length)G.later.push({t:3,f(){banner('Combo: '+c.cb.map(x=>CACB[x[0]].n).join(' + '))}})}
function caPausa(){const c=G.p.ca;if(!c)return'';const T=Object.keys(c.k).map(k=>CAEF[k][3](caN(c.k[k]),c.v[k]));return'<h3>Cartas</h3>'+(c.cb.length?`<div class="cjs">${c.cb.map(([id,l])=>`<div style="color:${CACB[id].c}">Combo ${CACB[id].n} · Nv ${l}</div>`).join('')}</div>`:'')+(T.length?`<ul class="cael">${T.map(t=>`<li>${t}</li>`).join('')}</ul>`:'')}

// ================= CARD EXCHANGE =================
// spare copies (past level 3) and bosses give fragments; fragments buy the card you choose
const caVale=k=>k==='mega'?15:BOSS[k]?BOSS[k].sec?10:4:1,caPreco=k=>k==='mega'?90:BOSS[k]?BOSS[k].sec?60:25:8;
const caSobra=()=>Object.keys(CARDS).reduce((s,k)=>s+Math.max(0,(save.cards[k]||0)-6)*caVale(k),0);
function caTroca(){const v=caSobra();for(const k in CARDS)if(save.cards[k]>6)save.cards[k]=6;save.fr=(save.fr|0)+v;return v}
// monsters: the place must be open; bosses: beaten at least once
const caPode=k=>k==='mega'?(save.st.mega|0)>0:BOSS[k]?((save.st.b||{})[k]|0)>0:caMapas(k).some(m=>save.mapU[m]);
function caCompra(k){const c=caPreco(k);if((save.fr|0)<c||!caPode(k)||(save.cards[k]||0)>=6)return false;save.fr-=c;save.cards[k]=(save.cards[k]||0)+1;return true}
// end of a match: every boss beaten leaves 1 fragment, and long matches a little more
function caFim(){const v=G.bossK+Math.floor(G.kills/2000);if(!v)return'';save.fr=(save.fr|0)+v;return`<p class="sub" style="margin-top:8px">Fragmentos de carta: <b class="gold">+${v}</b>. Troque por cartas no álbum.</p>`}

// ================= SCREENS =================
let caSl='arma',caMais=0,caTd=0,caFl='',caMsg='',caKey='';
const caLvT=k=>{const l=cardLv(k),c=save.cards[k]||0;return l?'Nv '+l+(l<3?` · ${c}/${CNEED[l+1]}`:' · máximo'):'não achada'};
const caHtm=(o,lv)=>caLinhas(o,lv).map((t,i)=>`<small class="${i||!Object.keys(o.st).length?'ef':''}">${t}</small>`).join('');
function caCombo(C,cls){const ks=Object.values(caLd(cls)),v=caVe(C,ks),own=caVe(C,Object.keys(CARDS).filter(cardLv)),falta=[];
 const ic=C.p.map(([q,l])=>{const eq=l.filter(k=>ks.includes(k)),h=l.filter(k=>cardLv(k)&&!eq.includes(k)).sort((a,b)=>cardLv(b)-cardLv(a)),r=l.filter(k=>!cardLv(k)),a=eq.concat(h).slice(0,q);let s='';for(const k of a)s+=`<button data-cx="${k}" class="${eq.includes(k)?'eq':''}" aria-label="${esc(CARDS[k][0])}">${img(caIc(k))}</button>`;
  for(let i=a.length;i<q;i++){const k=r[i-a.length]||r[0];s+=`<button data-cx="${k}" class="no" aria-label="Falta ${esc(caNome(k))}">${img(caIc(k))}</button>`;const nx=r.slice().sort((a,b)=>(BOSS[a]&&BOSS[a].sec?99:0)+MAPS[caMapas(a)[0]].pos-(BOSS[b]&&BOSS[b].sec?99:0)-MAPS[caMapas(b)[0]].pos).slice(0,2);falta.push(nx.map(k=>`${caNome(k)} <i>(${caOnde(k)})</i>`).join(' ou '))}return s}).join('');
 return`<div class="cbx${v.on?' on':''}" style="--c:${C.c}"><div class="t"><b>${C.n}</b><span>${v.on?'Ativo · Nv '+v.lv:v.n+'/'+C.q+' equipadas'+(own.n>v.n?` · tem ${own.n}`:'')}</span></div><div class="i">${ic}${own.on&&!v.on?`<button class="sm pri" data-cm="${C.id}">Montar</button>`:''}</div><div class="e">${caHtm(C,v.on?v.lv:own.on?own.lv:3)}</div>${falta.map(f=>`<p>Falta ${f}</p>`).join('')}<p class="f">Bom para ${C.cl.map(c=>CLASSES[c].nome).join(', ')} · ${C.f.map(f=>FOCO[f].n).join(', ')}</p></div>`}
function caTela(cls){const c=caLd(cls),L=hLd(cls),n=Object.keys(c).length,T=caSoma(c),got=Object.keys(CARDS).filter(cardLv).length,t=caTipo(caSl),cur=c[caSl],own=Object.keys(CAD).filter(k=>CAD[k].sl===t&&cardLv(k)&&k!==cur).sort((a,b)=>caNota(b,cls)-caNota(a,cls)),tot=Object.keys(CAD).filter(k=>CAD[k].sl===t).length;
 let h=(caMsg?`<p class="sub up">${caMsg}</p>`:'')+`<p class="sub">Cada parte do herói leva uma carta, com efeito bem mais forte que o do álbum. Cartas certas juntas ativam combos. Força 100% é o dano de um golpe comum de magia.</p><button class="pri" data-cb="1">Montar as melhores cartas<small style="display:block;font-size:11.5px">para o foco ${FOCO[L.foco].n}</small></button>`;caMsg='';
 h+='<div class="csl">'+Object.keys(SLOTS).map(s=>{const k=c[s];return`<button data-cs="${s}" class="${s===caSl?'sel':''}${k?' f':''}">${k?img(caIc(k)):'<i>+</i>'}<span>${SLOTS[s].replace('Acessório','Acess.')}</span>${k?`<u>${cardLv(k)}</u>`:''}</button>`}).join('')+'</div>';
 h+=`<div class="cpk"><b>${CATP[t][0]}</b><small>${CATP[t][1]}</small>`+(cur?caLinha(cur,`<button class="sm" data-ct="${caSl}">Tirar</button>`,'eq'):'')+own.slice(0,caMais?99:4).map(k=>{const o=caUsa(cls,k);return caLinha(k,`<button class="sm pri" data-ce="${k}">${o?'Mover':'Equipar'}</button>`)}).join('')+(own.length>4&&!caMais?`<button class="sm" data-cv="1">Ver mais ${own.length-4}</button>`:'')+(own.length||cur?'':'<small>Nenhuma carta deste tipo ainda.</small>')+`<small>Você tem ${own.length+(cur?1:0)} de ${tot} cartas de ${CATP[t][0].toLowerCase()}. <button class="lk" data-ca="${t}">Ver no álbum</button></small></div>`;
 const tt=Object.keys(T.st);if(n)h+=`<h3>Com as ${n} cartas equipadas</h3><div class="tot">${tt.map(s=>`<span>${caSt(s,T.st[s])}</span>`).join('')}</div>`+(Object.keys(T.k).length?`<ul class="cael">${Object.keys(T.k).map(k=>`<li>${CAEF[k][3](caN(T.k[k]),T.v[k])}</li>`).join('')}</ul>`:'');
 const ks=Object.values(c),ow=Object.keys(CARDS).filter(cardLv),pt=C=>{const v=caVe(C,ks),o=caVe(C,ow);return(v.on?1000:0)+(o.on?300:0)+o.n/C.q*100+(C.cl.includes(cls)?40:0)+(C.f.includes(L.foco)?30:0)-MAPS[caMapas(C.p[0][1][0])[0]].pos},A=Object.values(CACB).sort((a,b)=>pt(b)-pt(a));
 h+=`<h3>Combos: ${T.cb.length} ativo${T.cb.length===1?'':'s'} de ${A.length}</h3>`+A.slice(0,caTd?99:5).map(C=>caCombo(C,cls)).join('')+(caTd?'':`<button class="sm" data-cd="1">Ver todos os combos</button>`);
 return h+`<p class="note">${got} de ${Object.keys(CARDS).length} cartas no álbum.</p>`}
const caLinha=(k,b,x)=>`<div class="clx ${x||''}"><button data-cx="${k}" aria-label="Ver ${esc(CARDS[k][0])}">${img(caIc(k))}</button><div><b>${CARDS[k][0]}</b><span class="tag">${caLvT(k)}</span>${caHtm(CAD[k],cardLv(k))}</div>${b}</div>`;
$('cbody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||ctab!=='ca')return;const D=b.dataset,cls=save.sel,c=caLd(cls);let ok=1;
 if(D.cx){e.stopImmediatePropagation();return caFicha(D.cx)}
 if(D.ca){e.stopImmediatePropagation();caFl=D.ca;return caAlbum()}
 if(D.cb){const a=heroPow(cls);caMontar(cls);const d=heroPow(cls)-a;caMsg=Object.keys(caLd(cls)).length?'Cartas montadas para '+FOCO[hLd(cls).foco].n+(d?` (${d>0?'+':'-'}${fmtN(Math.abs(d))} de poder)`:'')+'.':'Você ainda não tem cartas. Chefes deixam cartas com frequência.';sfx('evo')}
 else if(D.cs){caSl=D.cs;caMais=0}else if(D.ct){delete c[D.ct];sfx('item')}else if(D.ce){caPoe(cls,D.ce,caSl);sfx('item')}else if(D.cv)caMais=1;else if(D.cd)caTd=1;
 else if(D.cm){caUsaCombo(cls,D.cm);caMsg='Combo '+CACB[D.cm].n+' montado!';sfx('evo')}else ok=0;
 if(ok){e.stopImmediatePropagation();persist();showChar()}});
// puts a combo on, keeping whatever does not get in its way
function caUsaCombo(cls,id){const c=caLd(cls),C=CACB[id],fix=new Set();for(const[q,l]of C.p){let h=0;for(const k of l.filter(cardLv).sort((a,b)=>(caUsa(cls,b)?1:0)-(caUsa(cls,a)?1:0)||cardLv(b)-cardLv(a)||caNota(b,cls)-caNota(a,cls))){if(h>=q)break;let s=caUsa(cls,k);if(!s){const t=CAD[k].sl;s=t!=='acess'?t:!fix.has('acess1')&&(!c.acess1||fix.has('acess2')||caNota(c.acess1,cls)<=(c.acess2?caNota(c.acess2,cls):-1))?'acess1':'acess2';if(fix.has(s))continue;c[s]=k}fix.add(s);h++}}}

// ----- album -----
function caAlbum(){const keys=Object.keys(CARDS),got=keys.filter(cardLv).length,T=cardTotals(),sb=caSobra(),q=save.cq&&CARDS[save.cq]?save.cq:null;$('acount').textContent=got+'/'+keys.length;
 $('atot').innerHTML=Object.keys(T).length?'Só por ter as cartas: '+Object.keys(T).map(k=>fmtSt(k,T[k])).join(' · '):'Cartas caem raramente de monstros, mais de elites e muito de chefes. Repetidas sobem de nível (1, 3 e 6 cópias).';
 $('actop').innerHTML=`<div class="cfr"><span>${img('x:carta')}<b>${fmtN(save.fr|0)}</b> fragmentos</span><button class="sm${sb?' pri':''}" data-tr="1" ${sb?'':'disabled'}>${sb?`Trocar repetidas · +${fmtN(sb)}`:'Sem repetidas'}</button></div><p class="sub">Cópias além do nível 3 e chefes vencidos viram fragmentos. ${TQ[0]} numa carta para ver o efeito, trocar fragmentos por ela ou caçar a carta.${q?` Caçando: <b class="gold">${CARDS[q][0]}</b>.`:''}</p><div class="chips">${[['','Todas'],['on','Tenho'],['off','Faltam']].concat(Object.keys(CATP).map(t=>[t,CATP[t][0]])).map(([f,n])=>`<button data-fl="${f}" class="${caFl===f?'on':''}">${n}</button>`).join('')}</div>`;
 $('alist').innerHTML=keys.filter(k=>!caFl||(caFl==='on'?cardLv(k):caFl==='off'?!cardLv(k):CAD[k].sl===caFl)).map(k=>{const[,st,v]=CARDS[k],l=cardLv(k),D=CAD[k],cb=caDe(k),L=caLinhas(D,l||1);return`<button class="cardx${l?'':' off'}" data-cx="${k}">${img(caIc(k))}<b>${caNome(k)}</b><span class="sl_">${CATP[D.sl][0]}${save.cq===k?' · caçando':''}</span><span>${L.join('. ')}</span>${cb.length?`<span class="cb_">${cb.map(C=>C.n).join(', ')}</span>`:''}<span class="ps_">Álbum: ${fmtSt(st,+(v*(l||1)).toFixed(1))}</span><span>${caLvT(k)}</span></button>`}).join('');
 if(!$('albumo').classList.contains('on'))openOv('albumo')}
$('actop').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.tr){caTroca();persist();sfx('coin')}else{caFl=b.dataset.fl;$('alist').parentNode.scrollTop=0}caAlbum()});
$('alist').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.cx)caFicha(b.dataset.cx)});

// ----- one card -----
function caFicha(k,msg){caKey=k;const l=cardLv(k),D=CAD[k],cls=save.sel,on=l&&caUsa(cls,k),c=caPreco(k),pode=caPode(k),max=(save.cards[k]||0)>=6,fr=save.fr|0,cb=caDe(k),[,st,v]=CARDS[k];
 $('csb').innerHTML=`<div class="ish${l?'':' off'}"><img alt="" src="${icon(caIc(k)).url}"><div><b class="gold">${caNome(k)}</b><small>Carta de ${CATP[D.sl][0].toLowerCase()} · ${caLvT(k)}</small><small>Cai em: ${caOnde(k)}</small></div></div>`+(msg?`<p class="sub gold" style="margin:8px 0 0">${msg}</p>`:'')+
  '<h3>Equipada</h3><div class="cnv">'+[1,2,3].map(n=>`<div class="${n===l?'on':''}"><b>Nv ${n}<i>${CNEED[n]} cópia${n>1?'s':''}</i></b><div>${caHtm(D,n)}</div></div>`).join('')+`</div><p class="sub" style="margin:8px 0 0">No álbum, sem equipar: ${fmtSt(st,+(v*(l||1)).toFixed(1))}</p>`+(cb.length?'<h3>Combos</h3>'+cb.map(C=>`<div class="cbx" style="--c:${C.c}"><div class="t"><b>${C.n}</b><span>${C.q} cartas</span></div><div class="e">${caHtm(C,3)}</div><p>${C.p.map(([q,ks])=>(q>1?q+' de: ':'')+ks.map(x=>x===k?`<b>${caNome(x)}</b>`:caNome(x)).join(' ou ')).join(' + ')}</p></div>`).join(''):'')+
  `<div class="row"><button class="pri" data-y="eq" ${l?'':'disabled'}>${on?'Tirar':'Equipar'}<br><small>${CLASSES[cls].nome}</small></button><button data-y="cq" ${max?'disabled':''}>${save.cq===k?'Parar de caçar':'Caçar'}<br><small>${BOSS[k]?'cai 1,5x mais':'cai 4x mais'}</small></button></div><div class="row"><button data-y="fr" ${!max&&pode&&fr>=c?'':'disabled'}>${max?'Nível máximo':`Trocar ${c} fragmentos por 1 cópia`}<br><small>${max?'nada a trocar':pode?`você tem ${fmtN(fr)}`:BOSS[k]?'vença este chefe antes':'abra este lugar antes'}</small></button></div><div class="row"><button class="sm" data-y="x">Fechar</button></div>`;$('csheet').classList.add('on')}
function caFecha(){$('csheet').classList.remove('on');if($('char').classList.contains('on'))showChar();else if($('albumo').classList.contains('on'))caAlbum();else if($('guia').classList.contains('on'))showGuia()}
$('csheet').addEventListener('click',e=>{if(e.target===$('csheet'))return caFecha();const b=e.target.closest('button');if(!b||b.disabled)return;const k=caKey,cls=save.sel;
 switch(b.dataset.y){case'eq':{const on=caUsa(cls,k);if(on)delete caLd(cls)[on];else caPoe(cls,k,$('char').classList.contains('on')?caSl:null);sfx('item');persist();return caFecha()}
  case'cq':save.cq=save.cq===k?null:k;sfx('coin');persist();return caFicha(k,save.cq===k?'Esta é a carta da sua caçada. Só uma por vez.':'Caçada encerrada.');
  case'fr':if(caCompra(k)){sfx('evo');persist();caFicha(k,'Carta trocada!')}return;default:caFecha()}});
