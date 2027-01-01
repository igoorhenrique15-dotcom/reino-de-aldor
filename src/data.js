// ================= DATA: camp shop =================
// Permanent upgrades have no maximum level: the price grows exponentially while the bonus grows
// linearly. Speed, crit, cooldown and defence approach a ceiling so the game stays playable.
const soft=(l,top,half)=>top*l/(l+half),pc=v=>(v*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
const UPV={hp:l=>l*.1,dmg:l=>l*.06,xp:l=>l*.08,ouro:l=>l*.15,critd:l=>l*.1,reg:l=>l*.4,cd:l=>soft(l,.5,24),def:l=>soft(l,.75,30),crit:l=>soft(l,.6,29),spd:l=>soft(l,.6,9),ima:l=>l*.2,sorte:l=>l*.06,chefe:l=>l*.08,rev:l=>l,area:l=>soft(l,.8,26),pet:l=>l*.1};
const SHOP=[
 {id:'hp',ic:'ps:vitalidade',nome:'Vigor',desc:'Vida máxima',base:120,g:1.2},
 {id:'dmg',ic:'ps:forca',nome:'Poder',desc:'Dano de todas as magias',base:150,g:1.2},
 {id:'xp',ic:'ps:sorte',nome:'Sabedoria',desc:'Experiência ganha',base:170,g:1.22},
 {id:'ouro',ic:'x:ouro',nome:'Ganância',desc:'Ouro ganho',base:150,g:1.24},
 {id:'critd',ic:'sk:estocada',nome:'Golpe Letal',desc:'Dano crítico',base:200,g:1.2},
 {id:'crit',ic:'ps:precisao',nome:'Precisão',desc:'Chance de crítico',base:200,g:1.22},
 {id:'chefe',ic:'sk:cortex',nome:'Caçador de Chefes',desc:'Dano contra chefes e elites',base:220,g:1.2},
 {id:'cd',ic:'ps:agilidade',nome:'Destreza',desc:'Recarga das magias',neg:1,base:250,g:1.24},
 {id:'area',ic:'ps:area',nome:'Amplitude',desc:'Tamanho das magias',base:250,g:1.24},
 {id:'pet',ic:'ps:dominio',nome:'Laço Animal',desc:'Dano de pets e invocações',base:170,g:1.2},
 {id:'def',ic:'ps:armadura',nome:'Couraça',desc:'Dano recebido',neg:1,base:200,g:1.22},
 {id:'reg',ic:'ps:regen',nome:'Regeneração',desc:'Vida por segundo',fmt:v=>v.toLocaleString('pt-BR',{maximumFractionDigits:1}),base:170,g:1.22},
 {id:'spd',ic:'ps:botas',nome:'Leveza',desc:'Velocidade',base:120,g:1.3},
 {id:'ima',ic:'ps:ima',nome:'Ímã',desc:'Alcance de coleta',base:100,g:1.25},
 {id:'sorte',ic:'sk:estrelas',nome:'Fortuna',desc:'Sorte para itens raros',base:250,g:1.24},
 {id:'rev',ic:'x:cura',nome:'Segunda Chance',desc:'Renascer com 50% da vida',fmt:v=>v+'x',base:750,g:3},
];
for(const s of SHOP){s.custo=l=>{const v=s.base*Math.pow(s.g,l),k=v>=1e4?100:v>=1e3?10:5;return Math.round(v/k)*k};s.val=l=>l?(s.neg?'-':'+')+(s.fmt||pc)(UPV[s.id](l)):(s.fmt?s.fmt(0):'0%')}
const upv=id=>UPV[id](save.up[id]||0);

// ================= CLASSES =================
// pref: distance the auto game keeps from the nearest enemy; mel: fights inside the crowd
const CLASSES={
 paladino:{nome:'Paladino',hp:155,spd:150,arma:'martelo',armor:3,regen:.4,pref:58,mel:1,desc:'Martelos sagrados, escudo e luz',tipo:'Tanque sagrado',jobs:['cruzado','templario'],cor:'#5a9bff',af:['maca','espada','escudo']},
 sacerdote:{nome:'Sacerdote',hp:127,spd:150,arma:'raiosanto',armor:1,regen:1,pref:120,desc:'Raios de luz, anjo e curas',tipo:'Cura e luz',jobs:['arcebispo','exorcista'],cor:'#ffd86a',af:['cajado','maca']},
 druida:{nome:'Druida',hp:130,spd:154,arma:'espinhos',armor:1,regen:.6,pref:105,desc:'Espinhos, lobos e forças da natureza',tipo:'Natureza e feras',jobs:['guardiao','xama'],cor:'#5fd86a',af:['cajado']},
 mago:{nome:'Mago',hp:128,spd:146,arma:'fogo',armor:0,pref:150,manto:.2,desc:'Fogo, gelo e raio, com um manto de mana que protege a cada 8 s',tipo:'Dano em área',jobs:['feiticeiro','arcanista'],cor:'#6fa8ff',af:['cajado','grimorio']},
 guerreiro:{nome:'Guerreiro',hp:165,spd:154,arma:'espada',armor:2,pref:50,mel:1,desc:'Espada, machado e força bruta',tipo:'Corpo a corpo',jobs:['lorde','berserker'],cor:'#ff6a5a',af:['espada','machado','escudo']},
 arqueiro:{nome:'Arqueiro',hp:138,spd:168,arma:'flecha',armor:0,pref:150,esq:.22,desc:'Flechas e armadilhas, e esquiva de 22% dos golpes',tipo:'Distância e crítico',jobs:['cacador','patrulheiro'],cor:'#8fe06a',af:['arco','adaga']},
 bardo:{nome:'Bardo',hp:122,spd:162,arma:'notas',armor:0,regen:.5,pref:110,desc:'Notas cortantes e canções de poder',tipo:'Suporte e controle',jobs:['trovador','maestro'],cor:'#ff9ad0',af:['alaude','adaga']},
 bruxo:{nome:'Bruxo',hp:109,spd:148,arma:'sombra',armor:0,pref:135,desc:'Maldições, caveiras e demônios',tipo:'Maldição e invocação',jobs:['necromante','demonologista'],cor:'#b46bff',af:['foice','grimorio','cajado']},
 filosofo:{nome:'Filósofo',hp:136,spd:156,arma:'punho',armor:1,regen:.4,pref:62,mel:1,desc:'Punhos de sombra e uma mente que nada abala',tipo:'Dano e resistência',jobs:['inabalavel'],cor:'#d8405e',af:['maca','grimorio']},
};
const CLASS_SK={
 paladino:['martelo','escudo','golpe','circulo','ira','espadas','barreira','laminas'],
 sacerdote:['raiosanto','aura','orbe','luz','cura','anjo','estrelas','purificar'],
 druida:['espinhos','lobos','enxame','tornado','vinhas','lua','folhas','cogumelo'],
 mago:['fogo','esferas','raio','gelo','lancagelo','anelfogo','buraconegro','corrente'],
 guerreiro:['espada','estocada','impacto','redemoinho','machado','cortex','salto','grito'],
 arqueiro:['flecha','chuva','perfurante','armadilha','explosiva','espectral','ricochete','estrelar','fumaca'],
 bardo:['notas','acorde','cancao','tambor','orbenotas','dissonancia','balada','serenata'],
 bruxo:['sombra','maldicao','cranios','drenar','imp','nuvem','pentagrama','tentaculos'],
 filosofo:['punho','desapego','sombrain','ataraxia','retorno','memento','imperm','nirvana'],
};
const JOBS={
 cruzado:{nome:'Cruzado',desc:'+35% vida e +2 armadura. Nova magia: Cruz Sagrada',fx:p=>{p.maxHpMul+=.35;p.armor+=2},arma:'cruz'},
 templario:{nome:'Templário',desc:'+25% dano e +1 vida/s. Nova magia: Onda Sagrada',fx:p=>{p.dmgMul+=.25;p.regen+=1},arma:'onda'},
 arcebispo:{nome:'Arcebispo',desc:'+2 vida/s e +30% vida. Nova magia: Graça Divina',fx:p=>{p.regen+=2;p.maxHpMul+=.3},arma:'graca'},
 exorcista:{nome:'Exorcista',desc:'+30% dano. Nova magia: Exorcismo',fx:p=>{p.dmgMul+=.3},arma:'exorcismo'},
 guardiao:{nome:'Guardião da Mata',desc:'+40% vida e +1 armadura. Nova magia: Pele de Árvore',fx:p=>{p.maxHpMul+=.4;p.armor+=1},arma:'urso'},
 xama:{nome:'Xamã',desc:'+25% dano e -8% recarga. Nova magia: Tempestade',fx:p=>{p.dmgMul+=.25;p.cdMul*=.92},arma:'tempestade'},
 feiticeiro:{nome:'Feiticeiro',desc:'+30% dano. Nova magia: Chuva de Meteoros',fx:p=>{p.dmgMul+=.3},arma:'meteoro'},
 arcanista:{nome:'Arcanista',desc:'-15% recarga. Nova magia: Mísseis Arcanos',fx:p=>{p.cdMul*=.85},arma:'misseis'},
 lorde:{nome:'Lorde da Guerra',desc:'+40% vida e +2 armadura. Nova magia: Brandir Lança',fx:p=>{p.maxHpMul+=.4;p.armor+=2},arma:'lanca'},
 berserker:{nome:'Berserker',desc:'+35% dano e +10% velocidade. Nova magia: Fúria Selvagem',fx:p=>{p.dmgMul+=.35;p.spdMul+=.1},arma:'furia'},
 cacador:{nome:'Caçador',desc:'+25% dano. Nova magia: Falcão',fx:p=>{p.dmgMul+=.25},arma:'falcao'},
 patrulheiro:{nome:'Patrulheiro',desc:'+15% velocidade e -10% recarga. Nova magia: Rajada',fx:p=>{p.spdMul+=.15;p.cdMul*=.9},arma:'rajada'},
 trovador:{nome:'Trovador',desc:'+20% dano e -8% recarga. Nova magia: Solo Elétrico',fx:p=>{p.dmgMul+=.2;p.cdMul*=.92},arma:'solo'},
 maestro:{nome:'Maestro',desc:'+25% área e +15% vida. Nova magia: Sinfonia',fx:p=>{p.area+=.25;p.maxHpMul+=.15},arma:'sinfonia'},
 necromante:{nome:'Necromante',desc:'+40% dano de invocações e +15% vida. Nova magia: Exército dos Mortos',fx:p=>{p.petMul+=.4;p.maxHpMul+=.15},arma:'mortos'},
 demonologista:{nome:'Demonologista',desc:'+30% dano. Nova magia: Chuva Infernal',fx:p=>{p.dmgMul+=.3},arma:'inferno'},
 inabalavel:{nome:'Inabalável',desc:'+18% dano, +15% vida e +1 armadura. Nova magia: Amor Fati',fx:p=>{p.dmgMul+=.18;p.maxHpMul+=.15;p.armor+=1},arma:'amorfati'},
};
const AUTOJOB={paladino:'templario',sacerdote:'exorcista',druida:'guardiao',mago:'feiticeiro',guerreiro:'berserker',arqueiro:'cacador',bardo:'trovador',bruxo:'demonologista',filosofo:'inabalavel'};
const WMAX=8,WCAP=6;
// tg: a=area s=alvo d=defesa/cura c=controle i=invocação  ·  pw: rating used by "equipar melhores"
const SK={
 // guerreiro
 espada:{nome:'Corte Crescente',cor:'#ff8a6a',tg:'a',pw:9,desc:'Golpe em arco à frente (nv 4: atrás também)',cd:l=>.95-l*.045},
 estocada:{nome:'Estocada Relâmpago',cor:'#ffd84a',tg:'s',pw:7,desc:'Lança de luz que atravessa em linha reta',cd:l=>1.3-l*.05},
 impacto:{nome:'Impacto Sísmico',cor:'#ffa040',tg:'ac',pw:7,desc:'Golpe no chão que empurra todos em volta',cd:l=>2.4-l*.1},
 redemoinho:{nome:'Redemoinho de Aço',cor:'#9fd0ff',tg:'a',pw:9,desc:'Gira a espada e corta tudo em volta várias vezes',cd:l=>3.8-l*.16},
 machado:{nome:'Machado Voador',cor:'#ffb36a',tg:'a',pw:8,desc:'Machados giratórios que vão e voltam',cd:l=>2.3-l*.09},
 cortex:{nome:'Corte em X',cor:'#ffe0a0',tg:'s',pw:7,desc:'Corte cruzado devastador no inimigo mais forte',cd:l=>2.4-l*.1},
 salto:{nome:'Salto Esmagador',cor:'#ffb347',tg:'ac',pw:7,desc:'Uma lâmina gigante despenca no maior grupo e atordoa',cd:l=>4.2-l*.18},
 grito:{nome:'Grito de Guerra',cor:'#ff7a5a',tg:'cd',pw:6,desc:'Atordoa em volta e dá fúria: +30% de dano',cd:l=>9-l*.4},
 lanca:{nome:'Brandir Lança',cor:'#ffc23a',tg:'a',pw:8,desc:'Varredura gigante em cone à frente',cd:l=>2.2-l*.08},
 furia:{nome:'Fúria Selvagem',cor:'#ff4a3a',tg:'a',pw:8,desc:'Garras de fúria rasgam tudo em volta',cd:l=>2.2-l*.09},
 // paladino
 martelo:{nome:'Martelo da Justiça',cor:'#ffc86a',tg:'a',pw:9,desc:'Martelos sagrados voam para fora e voltam',cd:l=>2.3-l*.1},
 escudo:{nome:'Escudo Sagrado',cor:'#ffd86a',tg:'sc',pw:8,desc:'Escudo que ricocheteia entre inimigos e volta',cd:l=>2.1-l*.08},
 golpe:{nome:'Golpe Sagrado',cor:'#fff0a0',tg:'a',pw:8,desc:'Golpe de luz em cone que explode e queima mortos-vivos',cd:l=>1.5-l*.06},
 circulo:{nome:'Círculo de Cura',cor:'#8dffb4',tg:'ad',pw:7,desc:'Círculo sagrado no chão: cura você e queima inimigos',cd:l=>6.4-l*.25},
 ira:{nome:'Ira Divina',cor:'#fff0a0',tg:'a',pw:8,desc:'Pilares de luz caem sobre os grupos de inimigos',cd:l=>3.2-l*.13},
 espadas:{nome:'Espadas Celestiais',cor:'#bfe8ff',tg:'a',pw:8,desc:'Espadas de luz caem do céu nos grupos de inimigos',cd:l=>2.9-l*.12},
 barreira:{nome:'Barreira Sagrada',cor:'#bfe8ff',tg:'d',pw:6,desc:'Bolha que absorve dano e explode empurrando tudo',cd:l=>9-l*.4},
 laminas:{nome:'Lâminas de Luz',cor:'#9fd6ff',tg:'a',pw:7,desc:'Espadas de luz giram ao seu redor',cd:()=>0,loop:true},
 cruz:{nome:'Cruz Sagrada',cor:'#ffe680',tg:'a',pw:8,desc:'Explosão em cruz de luz ao seu redor',cd:l=>2.6-l*.1},
 onda:{nome:'Onda Sagrada',cor:'#ffd24a',tg:'a',pw:8,desc:'Lâmina de luz dourada que avança atravessando tudo',cd:l=>2.2-l*.09},
 // sacerdote
 raiosanto:{nome:'Raio Santo',cor:'#fff3b0',tg:'s',pw:9,desc:'Raios de luz rápidos nos inimigos mais próximos',cd:l=>.8-l*.035},
 aura:{nome:'Aura Sagrada',cor:'#ffd84a',tg:'a',pw:8,desc:'Dano contínuo ao seu redor',cd:()=>.5},
 orbe:{nome:'Orbes de Luz',cor:'#fff0a0',tg:'a',pw:7,desc:'Orbes de luz giram ao seu redor',cd:()=>0,loop:true},
 luz:{nome:'Luz Divina',cor:'#fff3b8',tg:'s',pw:9,desc:'Pilar de luz no inimigo mais forte',cd:l=>1.5-l*.07},
 cura:{nome:'Cura',cor:'#6dff8e',tg:'d',pw:6,desc:'Cura você e fere inimigos em volta',cd:l=>5-l*.25},
 anjo:{nome:'Anjo Guardião',cor:'#fff3b0',tg:'si',pw:8,desc:'Um anjo voa com você e dispara raios de luz',cd:l=>1.1-l*.05,loop:true},
 estrelas:{nome:'Chuva de Estrelas',cor:'#ffd8f0',tg:'a',pw:8,desc:'Estrelas cadentes caem sobre os grupos',cd:l=>2.8-l*.12},
 purificar:{nome:'Purificar',cor:'#e8ffff',tg:'cd',pw:6,desc:'Onda de luz que apaga projéteis inimigos e empurra',cd:l=>5.5-l*.24},
 graca:{nome:'Graça Divina',cor:'#ffe9a0',tg:'ad',pw:9,desc:'Chuva de pilares de luz que cura você a cada acerto',cd:l=>5-l*.2},
 exorcismo:{nome:'Exorcismo',cor:'#ffe680',tg:'a',pw:9,desc:'Campo sagrado que queima inimigos',cd:l=>6-l*.3},
 // druida
 espinhos:{nome:'Espinhos',cor:'#8fd04a',tg:'a',pw:9,desc:'Raízes afiadas brotam em linha e furam tudo',cd:l=>1.15-l*.05},
 lobos:{nome:'Lobos Espirituais',cor:'#8fe8ff',tg:'i',pw:9,desc:'Invoca lobos que caçam os inimigos',cd:l=>7-l*.3},
 enxame:{nome:'Enxame de Abelhas',cor:'#ffd23f',tg:'s',pw:8,desc:'Abelhas furiosas perseguem os inimigos',cd:l=>1.9-l*.08},
 tornado:{nome:'Tornado',cor:'#c8ffd0',tg:'ac',pw:8,desc:'Tornado que avança, puxa e corta os inimigos',cd:l=>4.4-l*.18},
 vinhas:{nome:'Vinhas Prendedoras',cor:'#4fc06a',tg:'ac',pw:7,desc:'Vinhas nascem no chão, prendem e ferem',cd:l=>4.6-l*.2},
 lua:{nome:'Raio Lunar',cor:'#bfd8ff',tg:'s',pw:8,desc:'Feixe da lua que persegue os inimigos',cd:l=>4.4-l*.18},
 folhas:{nome:'Folhas Cortantes',cor:'#8fe07a',tg:'a',pw:7,desc:'Folhas afiadas giram ao seu redor',cd:()=>0,loop:true},
 cogumelo:{nome:'Cogumelos Explosivos',cor:'#ff8a7a',tg:'a',pw:7,desc:'Cogumelos que explodem em esporos venenosos',cd:l=>1.9-l*.08},
 urso:{nome:'Pele de Árvore',cor:'#a8a04a',tg:'ad',pw:9,desc:'A casca cobre o corpo: raízes açoitam em volta, muito menos dano recebido e cura leve',cd:l=>11-l*.5},
 tempestade:{nome:'Tempestade',cor:'#9fe0ff',tg:'a',pw:9,desc:'Raios caem sem parar em volta de você',cd:l=>3-l*.12},
 // mago
 fogo:{nome:'Bola de Fogo',cor:'#ff7a2e',tg:'a',pw:9,desc:'Projétil que explode em área',cd:l=>1.3-l*.06},
 esferas:{nome:'Esferas Flamejantes',cor:'#ffa53a',tg:'a',pw:7,desc:'Bolas de fogo giram ao seu redor',cd:()=>0,loop:true},
 raio:{nome:'Raio',cor:'#7fc8ff',tg:'a',pw:8,desc:'Raios caem em inimigos na tela',cd:l=>1.8-l*.1},
 gelo:{nome:'Nova Glacial',cor:'#5fe6ff',tg:'ac',pw:7,desc:'Vórtice de gelo que fere e congela',cd:l=>2.8-l*.12},
 lancagelo:{nome:'Lança de Gelo',cor:'#8fe8ff',tg:'sc',pw:8,desc:'Lança de gelo que atravessa, congela e cria cristais',cd:l=>1.7-l*.07},
 anelfogo:{nome:'Anel de Fogo',cor:'#ff8a3a',tg:'a',pw:7,desc:'Anel de chamas que se espalha a partir de você',cd:l=>3.4-l*.14},
 buraconegro:{nome:'Buraco Negro',cor:'#a06aff',tg:'ac',pw:8,desc:'Vórtice que puxa os inimigos e explode',cd:l=>6.5-l*.28},
 corrente:{nome:'Corrente de Raios',cor:'#9fd8ff',tg:'s',pw:8,desc:'Raio que salta de inimigo em inimigo',cd:l=>2-l*.08},
 meteoro:{nome:'Chuva de Meteoros',cor:'#ff5a2e',tg:'a',pw:10,desc:'Meteoros caem sobre os inimigos',cd:l=>3-l*.15},
 misseis:{nome:'Mísseis Arcanos',cor:'#c27bff',tg:'s',pw:9,desc:'Mísseis de energia teleguiados',cd:l=>1.2-l*.05},
 // arqueiro
 flecha:{nome:'Flechas',cor:'#7fe85a',tg:'s',pw:9,desc:'Flechas rápidas que perfuram',cd:l=>.85-l*.04},
 chuva:{nome:'Chuva de Flechas',cor:'#b4ff6a',tg:'a',pw:8,desc:'Flechas caem do céu numa área',cd:l=>2.6-l*.12},
 perfurante:{nome:'Flecha Perfurante',cor:'#5affc8',tg:'s',pw:8,desc:'Flecha gigante que atravessa tudo',cd:l=>2-l*.08},
 armadilha:{nome:'Runa Explosiva',cor:'#dcff4a',tg:'ac',pw:6,desc:'Runas no chão explodem quando pisadas',cd:l=>1.8-l*.08},
 explosiva:{nome:'Flecha Explosiva',cor:'#ff9a3a',tg:'a',pw:8,desc:'Flecha de fogo que explode em área',cd:l=>1.9-l*.08},
 fumaca:{nome:'Passo de Fumaça',cor:'#a8c8b8',tg:'dc',pw:8,desc:'Cercado, você salta para longe com um escudo e deixa fumaça que cega e fere',cd:l=>8.4-l*.5},
 espectral:{nome:'Flechas Espectrais',cor:'#7fffe8',tg:'s',pw:8,desc:'Flechas fantasmas que perseguem os inimigos',cd:l=>1.6-l*.06},
 ricochete:{nome:'Flecha Ricochete',cor:'#ffe07a',tg:'s',pw:8,desc:'Flecha que salta de inimigo em inimigo',cd:l=>1.7-l*.07},
 estrelar:{nome:'Disparo Estelar',cor:'#c8a8ff',tg:'a',pw:7,desc:'Flechas de energia em todas as direções',cd:l=>2.8-l*.12},
 falcao:{nome:'Falcão',cor:'#ffc46a',tg:'si',pw:8,desc:'Seu falcão mergulha nos inimigos',cd:l=>1.4-l*.06,loop:true},
 rajada:{nome:'Rajada',cor:'#9cff5a',tg:'a',pw:9,desc:'Leque de flechas à frente',cd:l=>1.6-l*.06},
 // bardo
 notas:{nome:'Notas Cortantes',cor:'#ff9ad0',tg:'s',pw:9,desc:'Notas musicais que saltam entre os inimigos',cd:l=>.95-l*.04},
 acorde:{nome:'Acorde Potente',cor:'#ffb0e0',tg:'ac',pw:8,desc:'Ondas de som em cone que empurram tudo',cd:l=>1.9-l*.08},
 cancao:{nome:'Canção Heroica',cor:'#ffe07a',tg:'d',pw:7,desc:'Canção que cura, acelera e aumenta seu dano',cd:l=>9-l*.35},
 tambor:{nome:'Tambor de Guerra',cor:'#ff8a5a',tg:'a',pw:8,desc:'Três batidas que fazem o chão tremer',cd:l=>3.6-l*.15},
 orbenotas:{nome:'Ciranda de Notas',cor:'#c8a0ff',tg:'a',pw:7,desc:'Notas coloridas giram ao seu redor',cd:()=>0,loop:true},
 dissonancia:{nome:'Dissonância',cor:'#d070ff',tg:'c',pw:6,desc:'Grito agudo que atordoa todos em volta',cd:l=>5.6-l*.24},
 balada:{nome:'Balada Flamejante',cor:'#ff8a3a',tg:'a',pw:8,desc:'Notas de fogo que perseguem e explodem',cd:l=>2.2-l*.09},
 serenata:{nome:'Serenata',cor:'#ff7ab8',tg:'c',pw:6,desc:'Encanta inimigos: param de atacar e recebem mais dano',cd:l=>7-l*.3},
 solo:{nome:'Solo Elétrico',cor:'#7fe0ff',tg:'a',pw:9,desc:'Raios saem do alaúde e varrem tudo em volta',cd:l=>3.8-l*.16},
 sinfonia:{nome:'Sinfonia',cor:'#ffd0f0',tg:'a',pw:9,desc:'Chuva de notas gigantes sobre os grupos',cd:l=>3-l*.12},
 // bruxo
 sombra:{nome:'Seta Sombria',cor:'#b46bff',tg:'a',pw:9,desc:'Orbe de sombra que atravessa e explode no fim',cd:l=>1.15-l*.05},
 maldicao:{nome:'Maldição',cor:'#8aff6a',tg:'a',pw:8,desc:'Amaldiçoa inimigos: dano por segundo que passa adiante ao morrerem',cd:l=>2.4-l*.1},
 cranios:{nome:'Caveiras Flamejantes',cor:'#6affb0',tg:'s',pw:8,desc:'Caveiras de fogo verde perseguem os inimigos',cd:l=>1.8-l*.07},
 drenar:{nome:'Drenar Vida',cor:'#ff4a6a',tg:'sd',pw:8,desc:'Suga a vida dos inimigos próximos e cura você',cd:l=>2.2-l*.09},
 imp:{nome:'Invocar Diabrete',cor:'#ff6a4a',tg:'i',pw:8,desc:'Diabretes voadores atiram bolas de fogo',cd:l=>9-l*.35},
 nuvem:{nome:'Névoa Venenosa',cor:'#9ad84a',tg:'ac',pw:7,desc:'Nuvem tóxica que corrói quem entra',cd:l=>4-l*.17},
 pentagrama:{nome:'Pentagrama',cor:'#ff3a5a',tg:'a',pw:8,desc:'Círculo demoníaco que prende e explode',cd:l=>4.2-l*.18},
 tentaculos:{nome:'Tentáculos do Abismo',cor:'#7a5aff',tg:'ac',pw:8,desc:'Tentáculos saem do chão e esmagam os inimigos',cd:l=>3.2-l*.13},
 mortos:{nome:'Exército dos Mortos',cor:'#d8f0c0',tg:'i',pw:10,desc:'Esqueletos guerreiros lutam por você',cd:l=>9-l*.35},
 inferno:{nome:'Chuva Infernal',cor:'#9aff4a',tg:'a',pw:10,desc:'Meteoros de fogo profano caem sobre os inimigos',cd:l=>3.1-l*.15},
 // filosofo
 punho:{nome:'Punho Estoico',cor:'#e0405e',tg:'a',pw:9,desc:'Estoicismo: três socos de sombra à frente, sem perder a calma',cd:l=>1.05-l*.05},
 desapego:{nome:'Desapego',cor:'#c8c0e8',tg:'s',pw:8,desc:'Budismo: corte negro em linha, que acaba de vez com quem está fraco',cd:l=>1.8-l*.075},
 sombrain:{nome:'Sombra Interior',cor:'#8a5aff',tg:'ac',pw:8,desc:'Jung: encare a própria sombra. Ela segura os inimigos e explode',cd:l=>4.6-l*.2},
 ataraxia:{nome:'Ataraxia',cor:'#a070ff',tg:'a',pw:7,desc:'Epicuro: a paz da mente vira esferas negras que giram em volta',cd:()=>0,loop:true},
 retorno:{nome:'Eterno Retorno',cor:'#ff4a70',tg:'a',pw:8,desc:'Nietzsche: a serpente negra vai, volta e vai de novo',cd:l=>3.2-l*.13},
 memento:{nome:'Memento Mori',cor:'#ff7a5a',tg:'a',pw:8,desc:'Quem aceita a morte não tem medo: caveiras gigantes caem do céu',cd:l=>3.2-l*.14},
 imperm:{nome:'Impermanência',cor:'#b04aff',tg:'ac',pw:8,desc:'Isso também passa: um vazio puxa os inimigos e some com eles',cd:l=>4.2-l*.18},
 nirvana:{nome:'Nirvana',cor:'#ff8ac0',tg:'d',pw:7,desc:'O fim do sofrimento: uma lótus negra cura você e deixa os inimigos lentos',cd:l=>9-l*.4},
 amorfati:{nome:'Amor Fati',cor:'#ff3a5a',tg:'ad',pw:10,desc:'A dor vira força: quanto menos vida, maior o golpe. E ganha barreira',cd:l=>4-l*.17},
};
const EVO={
 espada:{p:'forca',nome:'Lâmina Suprema',desc:'Golpes em 4 direções, +60% dano'},estocada:{p:'agilidade',nome:'Estocada Tripla',desc:'3 lanças de luz em leque'},impacto:{p:'armadura',nome:'Terremoto',desc:'Área 50% maior e atordoa'},redemoinho:{p:'botas',nome:'Tornado de Aço',desc:'Área 25% maior, gira mais tempo, +30% dano'},
 machado:{p:'forca',nome:'Machados do Titã',desc:'+2 machados, +40% dano'},cortex:{p:'precisao',nome:'Execução Dupla',desc:'Atinge 2 alvos, +50% dano'},salto:{p:'vitalidade',nome:'Queda do Colosso',desc:'+2 quedas, +40% dano'},grito:{p:'vitalidade',nome:'Brado Heroico',desc:'Fúria dura mais e dá +50% de dano'},
 martelo:{p:'forca',nome:'Martelo Trovejante',desc:'+2 martelos, +30% dano'},escudo:{p:'armadura',nome:'Égide',desc:'2 escudos, +2 ricochetes, atordoa mais'},golpe:{p:'area',nome:'Golpe do Alvorecer',desc:'Cone maior, explosão em cadeia, +40% dano'},circulo:{p:'regen',nome:'Graça Eterna',desc:'Círculo 35% maior e cura dobrada'},
 ira:{p:'sorte',nome:'Fúria Celestial',desc:'+3 pilares, +40% dano'},espadas:{p:'agilidade',nome:'Julgamento das Espadas',desc:'+3 espadas, +30% dano'},barreira:{p:'armadura',nome:'Fortaleza Divina',desc:'Barreira dobrada e onda maior'},laminas:{p:'vitalidade',nome:'Coroa de Lâminas',desc:'+3 lâminas, +40% dano'},
 raiosanto:{p:'agilidade',nome:'Raio do Serafim',desc:'+2 raios que atravessam, +30% dano'},aura:{p:'regen',nome:'Santuário',desc:'Área 40% maior e cura ao causar dano'},orbe:{p:'ima',nome:'Constelação',desc:'+2 orbes, +50% dano'},luz:{p:'forca',nome:'Julgamento',desc:'3 pilares de luz, +30% dano'},
 cura:{p:'vitalidade',nome:'Bênção Divina',desc:'Cura dobrada, área 40% maior'},anjo:{p:'dominio',nome:'Arcanjo',desc:'Dispara 2 raios, +40% dano'},estrelas:{p:'ima',nome:'Chuva Cósmica',desc:'+3 estrelas, +30% dano'},purificar:{p:'area',nome:'Luz Absoluta',desc:'Onda maior, atordoa e dá barreira'},
 espinhos:{p:'forca',nome:'Floresta de Espinhos',desc:'3 linhas de espinhos, +30% dano'},lobos:{p:'dominio',nome:'Matilha Ancestral',desc:'+2 lobos, +40% dano'},enxame:{p:'agilidade',nome:'Colmeia Furiosa',desc:'+4 abelhas, +30% dano'},tornado:{p:'botas',nome:'Furacão',desc:'Maior, dura mais, +40% dano'},
 vinhas:{p:'area',nome:'Selva Viva',desc:'2 jardins de vinhas, +40% dano'},lua:{p:'regen',nome:'Lua Cheia',desc:'2 feixes que também curam você'},folhas:{p:'vitalidade',nome:'Vendaval de Folhas',desc:'+3 folhas, +40% dano'},cogumelo:{p:'sorte',nome:'Bosque Tóxico',desc:'Dobro de cogumelos, esporos maiores'},
 fogo:{p:'agilidade',nome:'Chama Infernal',desc:'+2 projéteis, explosão 60% maior'},esferas:{p:'ima',nome:'Anel Solar',desc:'+2 esferas, +50% dano'},raio:{p:'sorte',nome:'Tempestade Celeste',desc:'+3 raios, +30% dano'},gelo:{p:'armadura',nome:'Nevasca',desc:'Área 50% maior, congela mais'},
 lancagelo:{p:'precisao',nome:'Lança Glacial',desc:'3 lanças, +3 perfurações'},anelfogo:{p:'vitalidade',nome:'Inferno',desc:'2 anéis seguidos, +40% dano'},buraconegro:{p:'area',nome:'Singularidade',desc:'Maior, puxa mais forte, +50% dano'},corrente:{p:'sorte',nome:'Tempestade Elétrica',desc:'+4 saltos, +30% dano'},
 flecha:{p:'botas',nome:'Disparo Múltiplo',desc:'+3 flechas, +3 perfurações'},chuva:{p:'sorte',nome:'Tempestade de Flechas',desc:'Área 50% maior e dura mais'},perfurante:{p:'forca',nome:'Flecha Celestial',desc:'3 flechas, +60% dano'},armadilha:{p:'area',nome:'Campo Minado',desc:'Dobro de runas, explosão maior'},
 explosiva:{p:'forca',nome:'Flecha Incendiária',desc:'Explosão 50% maior, +40% dano'},espectral:{p:'agilidade',nome:'Revoada Fantasma',desc:'+3 flechas, +30% dano'},ricochete:{p:'precisao',nome:'Ricochete Infinito',desc:'2 flechas, +4 saltos, +30% dano'},fumaca:{p:'armadura',nome:'Sumir no Vento',desc:'Cura 10% da vida, fumaça e escudo 50% maiores'},estrelar:{p:'ima',nome:'Supernova',desc:'Dobro de flechas, +30% dano'},
 notas:{p:'agilidade',nome:'Escala Mortal',desc:'+2 notas, +3 saltos, +30% dano'},acorde:{p:'forca',nome:'Acorde Final',desc:'Cone maior e mais uma onda, +40% dano'},cancao:{p:'regen',nome:'Hino da Vitória',desc:'Cura dobrada e +25% de dano a mais'},tambor:{p:'vitalidade',nome:'Trovão Tribal',desc:'5 batidas e área maior'},
 orbenotas:{p:'ima',nome:'Orquestra',desc:'+3 notas, +40% dano'},dissonancia:{p:'area',nome:'Grito do Abismo',desc:'Área 40% maior, atordoa mais, +60% dano'},balada:{p:'sorte',nome:'Rapsódia em Chamas',desc:'+3 notas, explosão maior'},serenata:{p:'precisao',nome:'Canto da Sereia',desc:'Dura mais e os encantados recebem +60% de dano'},
 sombra:{p:'area',nome:'Orbe do Vazio',desc:'+1 orbe, explosão 60% maior, +30% dano'},maldicao:{p:'sorte',nome:'Praga Negra',desc:'O dobro de alvos e +50% dano'},cranios:{p:'agilidade',nome:'Legião de Caveiras',desc:'+3 caveiras, +30% dano'},drenar:{p:'regen',nome:'Banquete Vampírico',desc:'+3 alvos e cura dobrada'},
 imp:{p:'dominio',nome:'Diabretes do Inferno',desc:'+2 diabretes, +40% dano'},nuvem:{p:'vitalidade',nome:'Peste',desc:'Nuvem 40% maior, dura mais, +40% dano'},pentagrama:{p:'forca',nome:'Selo do Inferno',desc:'2 selos, explosão 40% maior'},tentaculos:{p:'armadura',nome:'Kraken Desperto',desc:'+3 tentáculos, +40% dano'},
 punho:{p:'forca',nome:'Mil Punhos',desc:'5 socos, +35% dano, e o último joga longe'},desapego:{p:'precisao',nome:'Corte do Apego',desc:'3 cortes, e acaba com quem tem menos de 30% da vida'},sombrain:{p:'area',nome:'Eu Sombrio',desc:'2 sombras, explosão 30% maior, +30% dano'},ataraxia:{p:'ima',nome:'Mente Vazia',desc:'+3 esferas, +40% dano'},
 retorno:{p:'agilidade',nome:'Uróboro',desc:'2 serpentes, +30% dano'},memento:{p:'sorte',nome:'Dança da Morte',desc:'+2 caveiras e a última é gigante, +30% dano'},imperm:{p:'vitalidade',nome:'Tudo Passa',desc:'Maior, puxa mais forte e cura você, +30% dano'},nirvana:{p:'regen',nome:'Iluminação Negra',desc:'Cura dobrada e lótus 35% maior'},
};
const HOLYSRC={raiosanto:1,golpe:1,purificar:1,graca:1,onda:1,anjo:1,estrelas:1,barreira:1,escudo:1,circulo:1,ira:1,espadas:1,martelo:1,cruz:1,luz:1,exorcismo:1,aura:1,laminas:1,orbe:1};
const SUMSRC={lobos:1,imp:1,mortos:1,anjo:1,falcao:1,enxame:1,pet:1};
const PASSIVES={
 forca:{nome:'Força',cor:'#ff5a4a',desc:'+10% dano',max:5,fx:p=>p.dmgMul+=.1},
 agilidade:{nome:'Agilidade',cor:'#2fd6b8',desc:'-7% recarga das magias',max:5,fx:p=>p.cdMul*=.93},
 vitalidade:{nome:'Vitalidade',cor:'#ff5a8a',desc:'+15% vida máxima',max:5,fx:p=>p.maxHpMul+=.15},
 area:{nome:'Amplitude',cor:'#7f9bff',desc:'+8% tamanho das magias',max:5,fx:p=>p.area+=.08},
 precisao:{nome:'Precisão',cor:'#ff9a3a',desc:'+5% de chance de crítico',max:5,fx:p=>p.crit+=.05},
 botas:{nome:'Botas Ligeiras',cor:'#c88a52',desc:'+8% velocidade',max:5,fx:p=>p.spdMul+=.08},
 ima:{nome:'Ímã',cor:'#ff4a4a',desc:'+30% alcance de coleta',max:5,fx:p=>p.magMul+=.3},
 regen:{nome:'Regeneração',cor:'#4fd65a',desc:'+0,5 vida por segundo',max:5,fx:p=>p.regen+=.5},
 armadura:{nome:'Armadura',cor:'#8a9ab8',desc:'-1 de dano recebido',max:5,fx:p=>p.armor+=1},
 sorte:{nome:'Sabedoria',cor:'#f2b830',desc:'+20% experiência',max:5,fx:p=>p.xpMul+=.2},
 dominio:{nome:'Domínio',cor:'#b07aff',desc:'+15% dano de pets e invocações',max:5,fx:p=>p.petMul+=.15},
};

// ================= MONSTERS =================
// s: sprite · c: colour variant (hue shift, saturation, lightness) · b: behaviour · e: undead · fly: hovers
const MON={
 gosma:{n:'Gosma',s:'gosma',c:[-60,1.1,1],hp:12,spd:62,dmg:8,r:12,xp:1,b:'hop'},
 abelha:{n:'Abelha',s:'abelha',hp:9,spd:104,dmg:6,r:10,xp:1,b:'fly',fly:14},
 cogumelo:{n:'Cogumelo',s:'cogumelo',hp:42,spd:46,dmg:12,r:15,xp:3,b:'spore'},
 goblin:{n:'Goblin',s:'goblin',hp:34,spd:84,dmg:11,r:12,xp:2,b:'lunge'},
 javali:{n:'Javali',s:'javali',hp:62,spd:78,dmg:14,r:16,xp:4,b:'charge'},
 lobo:{n:'Lobo',s:'lobo',hp:52,spd:104,dmg:12,r:13,xp:4,b:'lunge'},
 planta:{n:'Planta Carnívora',s:'planta',k:.72,hp:78,spd:34,dmg:13,r:16,xp:5,b:'shoot',shot:'semente'},
 orc:{n:'Orc',s:'orc',hp:150,spd:60,dmg:18,r:15,xp:8},
 golem:{n:'Golem',s:'golem',hp:290,spd:42,dmg:20,r:20,xp:12,b:'slam'},
 cobra:{n:'Cobra',s:'cobra',hp:20,spd:90,dmg:8,r:11,xp:1,b:'weave'},
 minhoca:{n:'Verme da Areia',s:'minhoca',hp:26,spd:58,dmg:10,r:11,xp:2,b:'burrow'},
 salamandra:{n:'Salamandra',s:'salamandra',hp:55,spd:58,dmg:13,r:15,xp:3,b:'shoot',shot:'brasa'},
 mumia:{n:'Múmia',s:'mumia',hp:88,spd:56,dmg:15,r:13,xp:5,e:1},
 lagarto:{n:'Lagarto Guerreiro',s:'lagarto',hp:120,spd:66,dmg:16,r:16,xp:7,b:'lunge'},
 minotauro:{n:'Minotauro',s:'minotauro',hp:230,spd:64,dmg:22,r:16,xp:11,b:'charge'},
 morcego:{n:'Morcego',s:'morcego',hp:10,spd:112,dmg:6,r:10,xp:1,b:'fly',fly:20},
 esqueleto:{n:'Esqueleto',s:'esqueleto',hp:62,spd:66,dmg:13,r:13,xp:4,e:1},
 esqarq:{n:'Esqueleto Arqueiro',s:'esqarq',hp:44,spd:56,dmg:11,r:13,xp:5,b:'shoot',shot:'flecha',e:1},
 zumbi:{n:'Zumbi',s:'zumbi',hp:72,spd:44,dmg:14,r:13,xp:3,e:1},
 fantasma:{n:'Fantasma',s:'fantasma',hp:50,spd:80,dmg:12,r:14,xp:3,b:'ghost',fly:12,e:1},
 olho:{n:'Olho Voador',s:'olho',hp:46,spd:62,dmg:12,r:13,xp:5,b:'shoot',shot:'olhar',fly:16},
 mimico:{n:'Mímico',s:'mimico',hp:150,spd:104,dmg:20,r:15,xp:14,b:'mimic'},
 vampiro:{n:'Vampiro',s:'vampiro',hp:170,spd:86,dmg:18,r:13,xp:10,b:'blink',e:1},
 lobobranco:{n:'Lobo Branco',s:'lobo',c:[200,.35,1.9],hp:58,spd:106,dmg:13,r:13,xp:4,b:'lunge'},
 bruxagelo:{n:'Bruxa do Gelo',s:'bruxagelo',hp:72,spd:58,dmg:13,r:13,xp:7,b:'shoot',shot:'gelo'},
 impazul:{n:'Diabrete de Gelo',s:'imp',c:[210,1,1.25],hp:58,spd:86,dmg:13,r:14,xp:4,b:'fly',fly:12},
 esqgelo:{n:'Esqueleto Congelado',s:'esqueleto',c:[200,.9,1],hp:92,spd:64,dmg:16,r:13,xp:5,e:1},
 golemgelo:{n:'Golem de Gelo',s:'golem',c:[-10,1.6,1.25],hp:310,spd:42,dmg:21,r:20,xp:12,b:'slam'},
 troll:{n:'Troll da Neve',s:'troll',hp:210,spd:58,dmg:20,r:16,xp:10,b:'charge'},
 aranha:{n:'Aranha',s:'aranha',hp:24,spd:92,dmg:9,r:13,xp:2,b:'lunge'},
 espantalho:{n:'Espantalho',s:'espantalho',hp:82,spd:62,dmg:15,r:13,xp:5,b:'lunge'},
 goblinxama:{n:'Goblin Xamã',s:'goblinxama',hp:62,spd:54,dmg:12,r:13,xp:7,b:'shoot',shot:'feitico'},
 lobisomem:{n:'Lobisomem',s:'lobisomem',hp:160,spd:94,dmg:18,r:14,xp:9,b:'lunge'},
 cogroxo:{n:'Cogumelo Roxo',s:'cogumelo',c:[-80,1,1],hp:60,spd:46,dmg:14,r:15,xp:4,b:'spore'},
 imp:{n:'Diabrete',s:'imp',hp:66,spd:88,dmg:14,r:14,xp:4,b:'fly',fly:12},
 aranhafogo:{n:'Aranha de Fogo',s:'aranha',c:[-120,3.4,1.5],hp:34,spd:94,dmg:11,r:13,xp:2,b:'lunge'},
 morcegofogo:{n:'Morcego de Fogo',s:'morcego',c:[100,1.7,1.1],hp:16,spd:114,dmg:8,r:10,xp:1,b:'fly',fly:20},
 cultista:{n:'Cultista',s:'cultista',hp:76,spd:58,dmg:14,r:13,xp:7,b:'shoot',shot:'fogo'},
 golemlava:{n:'Golem de Lava',s:'golem',c:[170,2.6,1.05],hp:340,spd:44,dmg:23,r:20,xp:13,b:'slam'},
 demonio:{n:'Demônio',s:'demonio',hp:260,spd:76,dmg:22,r:16,xp:12,b:'charge'},
 duende:{n:'Duende do Tesouro',s:'goblin',c:[-45,1.6,1.15],hp:260,spd:150,dmg:0,r:13,xp:30,b:'flee'},
 // Costa dos Naufrágios
 gosmazul:{n:'Gosma Marinha',s:'gosmazul',hp:13,spd:64,dmg:8,r:12,xp:1,b:'hop'},
 caranguejo:{n:'Caranguejo',s:'caranguejo',hp:26,spd:78,dmg:9,r:14,xp:1,b:'weave'},
 aguaviva:{n:'Água-viva',s:'aguaviva',hp:24,spd:70,dmg:10,r:11,xp:2,b:'fly',fly:16},
 tartaruga:{n:'Tartaruga',s:'tartaruga',hp:98,spd:42,dmg:12,r:15,xp:4,b:'charge'},
 pirata:{n:'Pirata Afogado',s:'pirata',hp:80,spd:72,dmg:14,r:13,xp:4,b:'lunge',e:1},
 sereia:{n:'Sereia',s:'sereia',hp:70,spd:60,dmg:12,r:15,xp:6,b:'shoot',shot:'bolha'},
 tubarao:{n:'Tubarão da Areia',s:'tubarao',hp:140,spd:80,dmg:18,r:17,xp:8,b:'burrow'},
 bucaneiro:{n:'Bucaneiro',s:'bucaneiro',hp:98,spd:58,dmg:14,r:13,xp:7,b:'shoot',shot:'flecha'},
 enguia:{n:'Enguia Elétrica',s:'enguia',hp:170,spd:88,dmg:18,r:15,xp:9,b:'shoot',shot:'eletrico'},
 // Vale das Cerejeiras
 borboleta:{n:'Borboleta',s:'borboleta',hp:10,spd:102,dmg:6,r:11,xp:1,b:'fly',fly:20},
 gosmarosa:{n:'Gosma de Pétala',s:'gosma',c:[-168,1.2,1.32],hp:20,spd:66,dmg:9,r:12,xp:1,b:'hop'},
 tengu:{n:'Tengu',s:'tengu',hp:72,spd:88,dmg:13,r:15,xp:4,b:'lunge'},
 ninja:{n:'Ninja',s:'ninja',hp:70,spd:100,dmg:14,r:13,xp:5,b:'blink'},
 raiju:{n:'Raiju',s:'raiju',hp:88,spd:114,dmg:14,r:14,xp:5,b:'lunge'},
 mariposa:{n:'Mariposa Lunar',s:'mariposa',hp:76,spd:64,dmg:13,r:14,xp:6,b:'shoot',shot:'petala',fly:20},
 samurai:{n:'Samurai',s:'samurai',hp:160,spd:72,dmg:18,r:14,xp:9,b:'charge'},
 kitsune:{n:'Kitsune',s:'kitsune',hp:110,spd:66,dmg:15,r:13,xp:9,b:'shoot',shot:'fatuo'},
 oni:{n:'Oni',s:'oni',hp:290,spd:62,dmg:22,r:17,xp:12,b:'slam'},
 // Pântano Sombrio
 sapo:{n:'Sapo Gigante',s:'sapo',hp:22,spd:70,dmg:9,r:13,xp:1,b:'hop'},
 mosquito:{n:'Mosquito Vampiro',s:'mosquito',hp:14,spd:112,dmg:7,r:11,xp:1,b:'fly',fly:18},
 sanguessuga:{n:'Sanguessuga',s:'sanguessuga',hp:44,spd:62,dmg:11,r:13,xp:3,b:'weave'},
 gosmaven:{n:'Gosma Venenosa',s:'gosmaven',hp:62,spd:60,dmg:12,r:13,xp:3,b:'spore'},
 sapoesp:{n:'Sapo Espinhento',s:'sapoesp',hp:84,spd:58,dmg:13,r:14,xp:5,b:'shoot',shot:'espinho'},
 lanceiro:{n:'Lanceiro do Brejo',s:'lanceiro',hp:118,spd:80,dmg:16,r:14,xp:7,b:'lunge'},
 brejo:{n:'Corpo do Brejo',s:'brejo',hp:210,spd:46,dmg:19,r:16,xp:8,e:1},
 bruxapant:{n:'Bruxa do Brejo',s:'bruxapant',hp:104,spd:56,dmg:15,r:13,xp:9,b:'shoot',shot:'feitico'},
 trepadeira:{n:'Homem-Raiz',s:'trepadeira',hp:190,spd:84,dmg:19,r:15,xp:10,b:'charge'},
 vermepant:{n:'Verme do Pântano',s:'vermepant',hp:250,spd:60,dmg:21,r:15,xp:11,b:'burrow'},
 // Jardins do Castelo
 morcegosom:{n:'Morcego das Sombras',s:'morcegosom',hp:15,spd:114,dmg:8,r:11,xp:1,b:'fly',fly:22},
 caveira:{n:'Caveira Voadora',s:'caveira',hp:28,spd:92,dmg:10,r:12,xp:2,b:'ghost',fly:16,e:1},
 espectro:{n:'Espectro',s:'espectro',hp:70,spd:74,dmg:13,r:13,xp:4,b:'ghost',fly:8,e:1},
 cao:{n:'Cão Infernal',s:'cao',hp:92,spd:112,dmg:15,r:15,xp:5,b:'lunge'},
 espada:{n:'Espada Espectral',s:'espada',hp:80,spd:106,dmg:16,r:13,xp:6,b:'charge',fly:18},
 necro:{n:'Necromante',s:'necro',hp:104,spd:54,dmg:15,r:13,xp:9,b:'shoot',shot:'alma',e:1},
 armadura:{n:'Armadura Viva',s:'armadura',hp:250,spd:60,dmg:20,r:15,xp:11,b:'slam'},
 vampira:{n:'Dama Vampira',s:'vampira',hp:190,spd:90,dmg:20,r:13,xp:11,b:'blink',e:1},
 // Fortaleza de Engrenagens
 gosmametal:{n:'Gosma de Metal',s:'gosmametal',hp:30,spd:58,dmg:10,r:13,xp:1,b:'hop'},
 esfera:{n:'Esfera Rolante',s:'esfera',hp:36,spd:86,dmg:12,r:12,xp:2,b:'charge'},
 drone:{n:'Drone',s:'drone',hp:48,spd:78,dmg:12,r:12,xp:4,b:'shoot',shot:'laser',fly:26},
 aranhamec:{n:'Aranha de Aço',s:'aranhamec',hp:80,spd:100,dmg:14,r:13,xp:4,b:'lunge'},
 torreta:{n:'Torreta',s:'torreta',hp:140,spd:26,dmg:15,r:15,xp:7,b:'shoot',shot:'laser'},
 automato:{n:'Autômato de Latão',s:'automato',hp:180,spd:70,dmg:18,r:14,xp:8,b:'charge'},
 golemferro:{n:'Golem de Ferro',s:'golemferro',hp:340,spd:46,dmg:23,r:19,xp:13,b:'slam'},
 golemraio:{n:'Golem Voltaico',s:'golemraio',hp:270,spd:78,dmg:21,r:16,xp:13,b:'shoot',shot:'eletrico'},
 // Templo Celestial
 querubim:{n:'Querubim',s:'querubim',hp:30,spd:92,dmg:10,r:13,xp:1,b:'fly',fly:18},
 raioglobo:{n:'Raio Globular',s:'raioglobo',k:.75,hp:34,spd:108,dmg:12,r:11,xp:2,b:'fly',fly:14},
 harpia:{n:'Harpia',s:'harpia',hp:78,spd:104,dmg:14,r:15,xp:4,b:'lunge',fly:14},
 vento:{n:'Espírito do Vento',s:'vento',hp:92,spd:86,dmg:14,r:14,xp:5,b:'ghost',fly:10},
 ofanim:{n:'Ofanim',s:'ofanim',hp:110,spd:66,dmg:15,r:14,xp:8,b:'shoot',shot:'luz',fly:18},
 anjo:{n:'Anjo Guerreiro',s:'anjo',hp:170,spd:84,dmg:19,r:14,xp:9,b:'lunge'},
 grifo:{n:'Grifo',s:'grifo',hp:240,spd:88,dmg:21,r:18,xp:11,b:'charge'},
 valquiria:{n:'Valquíria',s:'valquiria',hp:250,spd:92,dmg:22,r:14,xp:13,b:'charge'},
 guardiao:{n:'Guardião de Mármore',s:'guardiao',hp:380,spd:46,dmg:24,r:19,xp:14,b:'slam'},
};
// ================= BOSSES =================
// up: how many times the art is doubled · mv: attack list (see bossAI)
const BOSS={
 b_javali:{n:'Javali Alfa',s:'b_javali',hp:1600,r:30,spd:92,cor:'#c88a4a',mv:['investida','manada:javali']},
 b_gosma:{n:'Rei Gosma',s:'b_gosma',c:[-60,1.1,1],hp:3300,r:38,spd:60,cor:'#7fe06a',coroa:1,mv:['pulo','anel','manada:gosma']},
 b_abelha:{n:'Rainha das Abelhas',s:'abelha',up:3,hp:4300,r:30,spd:96,cor:'#ffd23f',fly:26,mv:['leque','manada:abelha','investida']},
 b_orc:{n:'Chefe Orc',s:'b_orc',up:2,hp:7200,r:30,spd:74,cor:'#5fae4a',mv:['pulo','investida','manada:orc']},
 b_golem:{n:'Colosso de Pedra',s:'golem',up:2,hp:9500,r:40,spd:46,cor:'#9ab0c0',mv:['terremoto','pedras','anel']},
 b_dragao:{n:'Dragão Ancião',s:'dragao',c:[-42,1.15,.92],hp:21000,r:46,spd:64,cor:'#ff5a2a',mv:['sopro','anel2','chuva:fogo','investida']},
 b_cobra:{n:'Serpente Imperial',s:'b_cobra',hp:1900,r:30,spd:88,cor:'#e0405a',mv:['leque','manada:cobra']},
 b_salamandra:{n:'Rei Salamandra',s:'b_salamandra',hp:3600,r:36,spd:66,cor:'#ff8a3a',mv:['sopro','investida','anel']},
 b_minhocao:{n:'Verme Colossal',s:'minhocao',up:2,hp:5200,r:34,spd:70,cor:'#d8a070',mv:['enterrar','leque','manada:minhoca']},
 b_farao:{n:'Faraó Amaldiçoado',s:'b_farao',up:2,hp:8200,r:28,spd:62,cor:'#ffd24a',e:1,mv:['espiral','manada:mumia','piscar']},
 b_minotauro:{n:'Minotauro Dourado',s:'b_minotauro',up:2,hp:11500,r:32,spd:80,cor:'#ffb03a',mv:['investida','pulo','terremoto']},
 b_lagarto:{n:'Imperador Lagarto',s:'b_gigante',c:[-70,1.1,1],hp:21000,r:44,spd:56,cor:'#6fd86a',mv:['pulo','anel2','manada:lagarto','pedras']},
 b_morcego:{n:'Morcegão Sangrento',s:'morcego',c:[70,1.3,.9],up:3,hp:2100,r:28,spd:104,cor:'#ff4a6a',fly:30,mv:['investida','manada:morcego','leque']},
 b_mimico:{n:'Mímico Real',s:'b_mimico',hp:3900,r:36,spd:84,cor:'#ffb03a',mv:['pulo','moedas','investida']},
 b_cavaleiro:{n:'Cavaleiro Sombrio',s:'b_cavaleiro',up:2,hp:6400,r:28,spd:78,cor:'#a050ff',e:1,mv:['investida','espiral','pulo']},
 b_olho:{n:'Olho Ancestral',s:'olho',c:[-100,1,1],up:3,hp:9000,r:34,spd:56,cor:'#d070ff',fly:26,mv:['laser','perseguidor','piscar']},
 b_vampiro:{n:'Conde Vampiro',s:'b_vampiro',up:2,hp:12500,r:28,spd:82,cor:'#ff2a4a',e:1,mv:['piscar','leque','manada:morcego','perseguidor']},
 b_lich:{n:'Lich Rei',s:'b_lich',up:2,hp:21500,r:30,spd:56,cor:'#7dff9a',e:1,mv:['perseguidor','manada:esqueleto','piscar','chuva:alma','espiral']},
 b_loboalfa:{n:'Lobo Alfa do Norte',s:'lobo',c:[200,.4,1.8],up:2,hp:2300,r:30,spd:112,cor:'#cfe8ff',mv:['investida3','manada:lobobranco']},
 b_gosmagelo:{n:'Rei Gosma Glacial',s:'b_gosma',c:[20,1,1.2],hp:4200,r:38,spd:60,cor:'#7fd8ff',coroa:1,mv:['pulo','anel','chuva:gelo']},
 b_gigante:{n:'Gigante de Gelo',s:'b_gigante',hp:7000,r:44,spd:54,cor:'#7fc8ff',mv:['pulo','pedras','terremoto']},
 b_troll:{n:'Rei Troll',s:'troll',c:[0,1.5,.85],up:2,hp:9800,r:32,spd:66,cor:'#7fa8d8',mv:['terremoto','investida','manada:troll']},
 b_bruxagelo:{n:'Rainha Glacial',s:'b_bruxagelo',up:2,hp:13500,r:28,spd:60,cor:'#9fe8ff',mv:['chuva:gelo','leque','piscar','espiral']},
 b_dragaogelo:{n:'Dragão Glacial',s:'dragao',c:[150,1.1,1.1],hp:24000,r:46,spd:64,cor:'#7fe0ff',mv:['sopro','chuva:gelo','anel2','investida']},
 b_aranha:{n:'Rainha Aranha',s:'aranha',c:[250,2.4,1.1],up:3,hp:2500,r:36,spd:84,cor:'#c070ff',mv:['teia','manada:aranha','leque']},
 b_cogumelo:{n:'Rei Cogumelo',s:'b_cogumelo',hp:4400,r:38,spd:50,cor:'#ff6a6a',mv:['chuva:esporo','anel','manada:cogroxo']},
 b_lobisomem:{n:'Lobisomem Alfa',s:'b_lobisomem',up:2,hp:7400,r:30,spd:104,cor:'#8a9ad8',mv:['investida3','manada:lobo','pulo']},
 b_planta:{n:'Flor Devoradora',s:'planta',up:2,hp:10200,r:36,spd:38,cor:'#ffc24a',mv:['chuva:semente','leque','manada:aranha','teia']},
 b_espantalho:{n:'Espantalho Maldito',s:'espantalho',c:[-15,1.2,.85],up:2,hp:14000,r:28,spd:76,cor:'#ff8a2a',mv:['piscar','investida','chuva:fogo','manada:espantalho']},
 b_dragaonegro:{n:'Dragão da Floresta',s:'dragao',c:[50,1.05,.85],hp:25500,r:46,spd:66,cor:'#7fe06a',mv:['sopro','chuva:semente','anel2','investida']},
 b_salafogo:{n:'Salamandra Vulcânica',s:'b_salamandra',c:[-18,1.3,.9],hp:2900,r:36,spd:72,cor:'#ff4a1a',mv:['sopro','investida']},
 b_aranhafogo:{n:'Viúva Incandescente',s:'aranha',c:[-120,3.6,1.5],up:3,hp:5000,r:36,spd:90,cor:'#ff6a2a',mv:['teia','chuva:fogo','manada:aranhafogo']},
 b_golemlava:{n:'Titã de Lava',s:'golem',c:[170,2.8,1.1],up:2,hp:8800,r:40,spd:50,cor:'#ff7a2a',mv:['terremoto','pedras','chuva:fogo']},
 b_cultista:{n:'Sumo Cultista',s:'b_cultista',up:2,hp:11000,r:28,spd:58,cor:'#ff3a4a',mv:['perseguidor','piscar','manada:cultista','espiral']},
 b_imp:{n:'Imperador Diabrete',s:'imp',c:[0,1.1,1],up:2,hp:15500,r:34,spd:90,cor:'#ff3a2a',fly:18,mv:['investida3','leque','chuva:fogo','manada:imp']},
 b_demonio:{n:'Rei Demônio',s:'b_demonio',up:2,hp:29000,r:36,spd:72,cor:'#ff2a1a',mv:['laser','chuva:fogo','investida','anel2','manada:demonio']},
 // secret bosses: found through a hidden portal in each map
 s_coelho:{n:'Coelho Rei Assassino',s:'b_coelho',up:2,hp:15000,r:26,spd:120,cor:'#ffffff',sec:1,mv:['investida3','pulo','leque','manada:lobobranco']},
 s_kraken:{n:'Kraken das Dunas',s:'b_kraken',hp:20000,r:46,spd:50,cor:'#8aff4a',sec:1,mv:['tentaculos','espiral','anel2','enterrar']},
 s_ceifador:{n:'O Ceifador',s:'b_ceifador',up:2,hp:24000,r:28,spd:86,cor:'#a0b0ff',e:1,sec:1,fly:10,mv:['piscar','foices','chuva:alma','investida']},
 s_yeti:{n:'Yeti Ancestral',s:'b_yeti',hp:28000,r:46,spd:66,cor:'#bfe8ff',sec:1,mv:['pulo','pedras','chuva:gelo','terremoto']},
 s_abobora:{n:'Rei Abóbora',s:'abobora',up:3,hp:30000,r:42,spd:74,cor:'#ff9a2a',sec:1,mv:['pulo','chuva:fogo','manada:espantalho','anel2','espiral']},
 s_dragao:{n:'Dragão Dourado',s:'dragao',hp:42000,r:46,spd:78,cor:'#ffe04a',sec:1,mv:['sopro','laser','chuva:fogo','investida3','anel2']},
 // Costa dos Naufrágios
 b_caranguejo:{n:'Caranguejo-Rei',s:'caranguejo',up:3,hp:1750,r:36,spd:84,cor:'#ff7a5a',mv:['investida','leque','manada:caranguejo']},
 b_sereia:{n:'Rainha das Sereias',s:'b_sereia',up:3,hp:3400,r:34,spd:62,cor:'#5fe0d0',mv:['chuva:agua','leque','onda','manada:sereia']},
 b_tartaruga:{n:'Tartaruga Ancestral',s:'b_tartaruga',up:3,hp:4900,r:42,spd:46,cor:'#c8a04a',mv:['pulo','terremoto','investida','pedras']},
 b_capitao:{n:'Capitão Caveira',s:'b_capitao',up:2,hp:7600,r:28,spd:82,cor:'#ffd24a',e:1,mv:['investida3','moedas','manada:pirata','chuva:bomba']},
 b_tubarao:{n:'Tubarão Branco',s:'b_tubarao',up:3,hp:10200,r:38,spd:92,cor:'#7fb8ff',mv:['enterrar','investida3','onda']},
 b_leviata:{n:'Leviatã',s:'b_leviata',up:2,hp:21500,r:52,spd:54,cor:'#4ae0d8',mv:['onda','sopro','tentaculos','anel2','chuva:agua']},
 // Vale das Cerejeiras
 b_mariposa:{n:'Rainha Mariposa',s:'mariposa',up:3,hp:1950,r:34,spd:86,cor:'#ff7af0',fly:28,mv:['leque','manada:borboleta','chuva:petala']},
 b_raiju:{n:'Raiju do Trovão',s:'raiju',up:3,hp:3700,r:36,spd:112,cor:'#6fe8ff',mv:['investida3','chuva:raio','anel']},
 b_tengu:{n:'Mestre Tengu',s:'b_tengu',up:3,hp:5400,r:32,spd:86,cor:'#ff8a5a',mv:['piscar','leque','onda','manada:tengu']},
 b_oni:{n:'Rei Oni',s:'b_oni',up:2,hp:8200,r:32,spd:74,cor:'#7fb0ff',mv:['terremoto','investida','pulo','manada:oni']},
 b_shogun:{n:'Xogum Imortal',s:'b_shogun',up:2,hp:11200,r:30,spd:86,cor:'#ff5a3a',e:1,mv:['investida3','cruz','manada:samurai','piscar']},
 b_seda:{n:'Dragão de Jade',s:'b_seda',c:[-70,.9,1.05],up:3,hp:22500,r:50,spd:70,cor:'#7affc0',fly:22,mv:['chuva:raio','espiral','sopro','onda','anel2']},
 // Pântano Sombrio
 b_sapo:{n:'Sapo-Rei',s:'sapo',up:3,hp:2150,r:36,spd:66,cor:'#8aff5a',coroa:1,mv:['pulo','anel','manada:sapo']},
 b_sanguessuga:{n:'Mãe Sanguessuga',s:'sanguessuga',up:3,hp:4000,r:34,spd:70,cor:'#ff6a7a',mv:['enterrar','manada:sanguessuga','leque']},
 b_basilisco:{n:'Basilisco',s:'b_basilisco',up:3,hp:5800,r:36,spd:76,cor:'#ffe05a',mv:['laser','investida','poca']},
 b_bruxapant:{n:'Mãe das Bruxas',s:'b_bruxapant',up:2,hp:8800,r:28,spd:60,cor:'#a8ff5a',mv:['perseguidor','poca','piscar','manada:bruxapant']},
 b_ente:{n:'Ente Corrompido',s:'b_ente',up:3,hp:12400,r:42,spd:48,cor:'#7ac85a',mv:['terremoto','chuva:semente','teia','manada:trepadeira']},
 b_hidra:{n:'Hidra do Pântano',s:'b_hidra',up:3,hp:23500,r:52,spd:52,cor:'#5affa0',mv:['leque','sopro','poca','espiral','chuva:veneno']},
 // Jardins do Castelo
 b_cao:{n:'Cérbero',s:'b_cao',up:3,hp:2350,r:36,spd:114,cor:'#ff5a2a',mv:['investida3','sopro','manada:cao']},
 b_banshee:{n:'Banshee',s:'b_banshee',up:3,hp:4400,r:32,spd:74,cor:'#a88aff',e:1,fly:16,mv:['anel','perseguidor','piscar']},
 b_carrasco:{n:'O Carrasco',s:'b_carrasco',up:3,hp:6900,r:36,spd:80,cor:'#ff9a9a',fly:14,mv:['foices','investida','espiral']},
 b_morte:{n:'Cavaleiro da Morte',s:'b_morte',up:2,hp:9400,r:30,spd:82,cor:'#5ab8ff',e:1,mv:['investida3','cruz','manada:armadura','pulo']},
 b_condessa:{n:'Condessa Sangrenta',s:'b_condessa',up:2,hp:14200,r:28,spd:84,cor:'#ff3a5a',e:1,fly:10,mv:['piscar','leque','manada:morcegosom','chuva:sangue','perseguidor']},
 b_sombra:{n:'Lorde das Sombras',s:'b_sombra',up:2,hp:25000,r:42,spd:60,cor:'#9a5aff',e:1,mv:['foices','cruz','chuva:alma','piscar','anel2']},
 // Fortaleza de Engrenagens
 b_esfera:{n:'Demolidora',s:'esfera',c:[150,3,1],up:3,hp:2800,r:34,spd:90,cor:'#ff8a6a',mv:['investida3','pulo','anel']},
 b_aranhamec:{n:'Matriarca de Aço',s:'aranhamec',c:[30,2.4,1],up:3,hp:4900,r:34,spd:92,cor:'#ffc05a',mv:['teia','manada:aranhamec','laser']},
 b_engenheiro:{n:'Engenheiro Maluco',s:'b_engenheiro',up:2,hp:8000,r:28,spd:80,cor:'#ffa83a',mv:['chuva:bomba','manada:torreta','moedas','pulo']},
 b_golemraio:{n:'Tempestade Viva',s:'b_golemraio',up:3,hp:10600,r:34,spd:76,cor:'#7af0ff',mv:['chuva:raio','cruz','investida','anel']},
 b_jugger:{n:'Destruidor',s:'b_jugger',up:3,hp:15800,r:42,spd:70,cor:'#9ac0a8',mv:['terremoto','investida3','pulo','pedras']},
 b_titamec:{n:'Titã Mecânico',s:'b_titamec',up:2,hp:27500,r:52,spd:52,cor:'#ff5a4a',mv:['laser','chuva:bomba','cruz','manada:drone','anel2']},
 // Templo Celestial
 b_hipogrifo:{n:'Hipogrifo Solar',s:'b_hipogrifo',up:3,hp:3100,r:38,spd:104,cor:'#ffb04a',mv:['investida3','chuva:fogo','leque']},
 b_ofanim:{n:'Grande Ofanim',s:'ofanim',up:3,hp:5300,r:36,spd:60,cor:'#ffe88a',fly:22,mv:['espiral','cruz','anel']},
 b_esfinge:{n:'Esfinge',s:'b_esfinge',up:3,hp:8600,r:40,spd:68,cor:'#e0c8ff',mv:['perseguidor','laser','pulo','manada:harpia']},
 b_tita:{n:'Titã dos Raios',s:'b_tita',up:3,hp:11800,r:40,spd:64,cor:'#9ad8ff',mv:['chuva:raio','terremoto','pedras','onda']},
 b_arcanjo:{n:'Arcanjo',s:'b_arcanjo',up:2,hp:17000,r:30,spd:92,cor:'#ffe27a',mv:['investida3','chuva:luz','piscar','cruz']},
 b_serafim:{n:'Serafim Supremo',s:'b_serafim',up:3,hp:31000,r:46,spd:64,cor:'#fff0a0',fly:18,mv:['cruz','chuva:luz','espiral','laser','manada:anjo','anel2']},
 s_abismo:{n:'Mente do Abismo',s:'s_abismo',up:2,hp:17500,r:46,spd:46,cor:'#ff5af0',sec:1,mv:['tentaculos','laser','perseguidor','espiral','onda']},
 s_raposa:{n:'Raposa de Nove Caudas',s:'s_raposa',up:2,hp:22000,r:34,spd:88,cor:'#ffb06a',sec:1,mv:['piscar','perseguidor','chuva:petala','espiral','investida3']},
 s_rosa:{n:'Rosa Sangrenta',s:'s_rosa',up:3,hp:26000,r:44,spd:40,cor:'#ff4a6a',sec:1,mv:['tentaculos','chuva:petala','teia','anel2','poca']},
 s_palhaco:{n:'Palhaço do Pesadelo',s:'s_palhaco',up:3,hp:29000,r:32,spd:104,cor:'#ff6ad8',sec:1,mv:['pulo','moedas','piscar','espiral','chuva:bomba']},
 s_zero:{n:'Unidade Zero',s:'s_zero',up:3,hp:36000,r:30,spd:98,cor:'#ff8af0',sec:1,mv:['cruz','investida3','laser','piscar','anel2']},
 s_caido:{n:'Anjo Caído',s:'s_caido',up:2,hp:46000,r:32,spd:96,cor:'#ff4a4a',sec:1,mv:['cruz','foices','chuva:sangue','investida3','espiral']},
 // appears at 40 minutes, in every place
 mega:{n:'Vorath, o Fim dos Reinos',s:'b_sombra',up:3,e:1,hp:60000,r:70,spd:84,cor:'#b06aff',mega:1,mv:['cruz','chuva:raio','investida3','espiral','sopro','perseguidor','laser','onda','manada:demonio','chuva:sangue','anel2','pulo']},
};
const MEGAT=2400,BTIMES=[150,300,450,600,750,900],BUNLOCK=3;
// ================= MAPS =================
// en: [monster, second it starts appearing]
// ids never change (old saves use them); the journey order and the strength of each map come from MORD
const MAPS=[
 {nome:'Campos de Yngvar',song:0,d:'Colinas verdes na porta da vila. O começo de toda lenda.',en:[['gosma',0],['abelha',40],['goblin',90],['cogumelo',150],['lobo',240],['javali',340],['planta',430],['orc',540],['golem',690]],bosses:['b_javali','b_gosma','b_abelha','b_orc','b_golem','b_dragao'],sec:'s_coelho'},
 {nome:'Dunas de Sarum',song:1,d:'Areia, oásis e tumbas de um império esquecido.',en:[['cobra',0],['minhoca',40],['abelha',90],['salamandra',150],['mumia',240],['lagarto',360],['golem',500],['minotauro',640]],bosses:['b_cobra','b_salamandra','b_minhocao','b_farao','b_minotauro','b_lagarto'],sec:'s_kraken',tint:{golem:[-160,1.6,1],abelha:null}},
 {nome:'Cripta Esquecida',song:2,d:'Corredores de pedra onde os baús às vezes mordem.',en:[['morcego',0],['zumbi',40],['esqueleto',110],['fantasma',190],['esqarq',280],['olho',380],['mumia',480],['vampiro',620]],bosses:['b_morcego','b_mimico','b_cavaleiro','b_olho','b_vampiro','b_lich'],sec:'s_ceifador',mimic:1},
 {nome:'Pico Congelado',song:3,d:'Neve sem fim e lagos de gelo que escondem gigantes.',en:[['gosma',0],['morcego',40],['lobobranco',110],['impazul',200],['bruxagelo',300],['esqgelo',390],['troll',520],['golemgelo',650]],bosses:['b_loboalfa','b_gosmagelo','b_gigante','b_troll','b_bruxagelo','b_dragaogelo'],sec:'s_yeti',tint:{gosma:[20,1,1.2],morcego:[-60,1,1.3]}},
 {nome:'Bosque Rubro',song:4,d:'O outono nunca termina e as árvores observam.',en:[['aranha',0],['morcego',40],['cogroxo',100],['espantalho',180],['goblinxama',280],['lobo',360],['fantasma',450],['lobisomem',560],['orc',680]],bosses:['b_aranha','b_cogumelo','b_lobisomem','b_planta','b_espantalho','b_dragaonegro'],sec:'s_abobora'},
 {nome:'Fenda Vulcânica',song:5,d:'Rios de lava guardados pelo Rei Demônio.',en:[['morcegofogo',0],['aranhafogo',40],['gosma',100],['imp',180],['cultista',280],['salamandra',360],['demonio',500],['golemlava',640]],bosses:['b_salafogo','b_aranhafogo','b_golemlava','b_cultista','b_imp','b_demonio'],sec:'s_dragao',tint:{gosma:[170,1.4,1],salamandra:[-14,1.3,.9]}},
 {nome:'Costa dos Naufrágios',song:9,d:'Praias claras, corais e os piratas que nunca foram embora.',en:[['gosmazul',0],['caranguejo',40],['aguaviva',100],['tartaruga',170],['pirata',250],['sereia',340],['tubarao',440],['bucaneiro',550],['enguia',680]],bosses:['b_caranguejo','b_sereia','b_tartaruga','b_capitao','b_tubarao','b_leviata'],sec:'s_abismo'},
 {nome:'Vale das Cerejeiras',song:10,d:'Pétalas ao vento, lanternas acesas e lâminas afiadas.',en:[['borboleta',0],['gosmarosa',40],['tengu',110],['ninja',200],['raiju',290],['mariposa',380],['samurai',480],['kitsune',580],['oni',690]],bosses:['b_mariposa','b_raiju','b_tengu','b_oni','b_shogun','b_seda'],sec:'s_raposa'},
 {nome:'Pântano Sombrio',song:11,d:'Água parada, cogumelos que brilham e bruxas com fome.',en:[['sapo',0],['mosquito',40],['sanguessuga',100],['gosmaven',180],['sapoesp',270],['lanceiro',360],['brejo',450],['bruxapant',540],['trepadeira',620],['vermepant',710]],bosses:['b_sapo','b_sanguessuga','b_basilisco','b_bruxapant','b_ente','b_hidra'],sec:'s_rosa'},
 {nome:'Jardins do Castelo',song:12,d:'Lápides, lampiões e uma festa de mil anos no salão.',en:[['morcegosom',0],['caveira',40],['espectro',120],['cao',200],['espada',290],['necro',380],['armadura',490],['vampira',610]],bosses:['b_cao','b_banshee','b_carrasco','b_morte','b_condessa','b_sombra'],sec:'s_palhaco',mimic:1},
 {nome:'Fortaleza de Engrenagens',song:13,d:'Vapor, ácido e máquinas que aprenderam a odiar.',en:[['gosmametal',0],['esfera',40],['drone',110],['aranhamec',190],['torreta',280],['automato',370],['golemferro',490],['golemraio',620]],bosses:['b_esfera','b_aranhamec','b_engenheiro','b_golemraio','b_jugger','b_titamec'],sec:'s_zero'},
 {nome:'Templo Celestial',song:14,d:'Mármore e ouro acima das nuvens. Os anjos não querem visitas.',en:[['querubim',0],['raioglobo',40],['harpia',110],['vento',200],['ofanim',290],['anjo',380],['grifo',480],['valquiria',580],['guardiao',690]],bosses:['b_hipogrifo','b_ofanim','b_esfinge','b_tita','b_arcanjo','b_serafim'],sec:'s_caido'},
];
const MORD=[0,6,1,7,2,8,3,9,4,10,5,11];
// measured with whole campaigns played by the auto game: a hero gets about ten times stronger after the first run, then a little less each time
{const mu=[1,7,20,60,150,320,640,1200,2100,3500,5600,8800],dm=[1,4,9,15,27,42,60,85,115,150,190,240],lo=[1,1.3,1.6,2,2.4,2.8,3.2,3.6,4,4.5,5,5.6];MORD.forEach((id,i)=>Object.assign(MAPS[id],{id,pos:i,lv:i/2,mult:mu[i],dm:dm[i],loot:lo[i],bh:1.5+i*.16}))}
// ================= DIFFICULTY =================
// hp/dm: monsters · loot: item quality · gn: gold, dust, hero and pet experience · lv: extra item level · el: time between elites · af: powers of each elite
const DIFS=[
 {n:'Normal',c:'#7dff9a',hp:1,dm:1,loot:1,gn:1,lv:0,el:1,af:0,sp:1,d:'A aventura como ela é.'},
 {n:'Difícil',c:'#ffd84a',hp:2.3,dm:1.55,loot:1.45,gn:1.5,lv:1,el:.8,af:1,sp:1.12,d:'Elites ganham um poder e as hordas crescem.'},
 {n:'Pesadelo',c:'#ff9a3a',hp:5.5,dm:2.4,loot:2.1,gn:2.2,lv:2.2,el:.68,af:2,sp:1.22,d:'Elites com dois poderes. Chefes aprendem um ataque novo.'},
 {n:'Inferno',c:'#ff4a4a',hp:14,dm:3.8,loot:3,gn:3.2,lv:3.6,el:.58,af:2,sp:1.32,d:'Chefes chegam com guarda-costas e entram em fúria mais cedo.'}];
const DTOR=4;// from here on: Tormento 1, 2, 3... without end
function difOf(n){if(n<DTOR)return DIFS[Math.max(0,n)];const k=n-DTOR;return{n:'Tormento '+(k+1),c:'#c86aff',hp:34*Math.pow(1.75,k),dm:5.6*Math.pow(1.25,k),loot:4*Math.pow(1.2,k),gn:4.5*Math.pow(1.25,k),lv:5.2+k,el:.5,af:3,sp:1.4,d:'Elites com três poderes. Cada nível é mais forte que o anterior, sem fim.'}}
// powers of the elites from Difícil on
const POD={veloz:['Veloz','#7fe6ff'],blindado:['Blindado','#b8c8dc'],explosivo:['Explosivo','#ff8a3a'],regen:['Regenerador','#7dff7a'],gelido:['Gélido','#a8f0ff'],invocador:['Invocador','#c08aff'],atirador:['Atirador','#ffd84a'],gigante:['Gigante','#ff7a8a']};

// ================= ITEMS =================
const SLOTS={arma:'Arma',escudo:'Escudo',elmo:'Cabeça',armadura:'Armadura',capa:'Capa',botas:'Botas',acess1:'Acessório 1',acess2:'Acessório 2'};
const ISLOTS=['arma','escudo','elmo','armadura','capa','botas','acess'];
const RARS=[{n:'Comum',c:'#b8c0d0',k:1,l:1,des:5,po:1},{n:'Raro',c:'#4f9bff',k:1.6,l:2,des:15,po:3},{n:'Épico',c:'#b45cff',k:2.4,l:3,des:40,po:8},{n:'Lendário',c:'#ffa21a',k:3.5,l:4,des:100,po:20},{n:'Mítico',c:'#ff4a6a',k:5,l:5,des:260,po:55}];
const STATS={dmg:{n:'Dano',u:'%',b:5},cd:{n:'Recarga',u:'%',b:2.6,neg:1},hp:{n:'Vida',u:'%',b:7},spd:{n:'Velocidade',u:'%',b:2.6},crit:{n:'Crítico',u:'%',b:2.2},critd:{n:'Dano crítico',u:'%',b:8},area:{n:'Área',u:'%',b:3},arm:{n:'Armadura',u:'',b:1},def:{n:'Defesa',u:'%',b:1.6},esq:{n:'Esquiva',u:'%',b:1.4},reg:{n:'Regeneração',u:'/s',b:.3},roubo:{n:'Roubo de vida',u:'%',b:.25},petd:{n:'Dano de pets',u:'%',b:9},chefe:{n:'Dano em chefes',u:'%',b:6},ouro:{n:'Ouro',u:'%',b:6},xp:{n:'Experiência',u:'%',b:5},sorte:{n:'Sorte',u:'%',b:5},ima:{n:'Coleta',u:'%',b:10}};
const DEC1={reg:1,roubo:2};
// base items: s slot · m main stat · x likely extra stats · n names by rarity
const BASES={
 espada:{s:'arma',m:'dmg',x:['crit','critd','cd'],n:['Espada Curta','Espada Longa','Montante Real','Lâmina Flamejante','Excelsa de Yngvar']},
 machado:{s:'arma',m:'dmg',x:['critd','hp','roubo'],n:['Machadinha','Machado de Aço','Machado Rúnico','Machado da Ruína','Ira do Titã']},
 maca:{s:'arma',m:'dmg',x:['hp','chefe','reg'],n:['Maça','Maça de Aço','Maça Real','Maça do Alvorecer','Maça Primordial']},
 cajado:{s:'arma',m:'dmg',x:['area','cd','reg'],n:['Bordão','Cajado Dourado','Cajado de Rubi','Cajado Elemental','Cajado da Árvore-Mãe']},
 grimorio:{s:'arma',m:'cd',x:['dmg','area','petd'],n:['Livro Velho','Tomo Azul','Grimório Púrpura','Códice Carmesim','Livro dos Mortos']},
 arco:{s:'arma',m:'dmg',x:['crit','spd','critd'],n:['Arco Curto','Arco Longo','Arco Composto','Arco Solar','Arco da Tempestade']},
 adaga:{s:'arma',m:'crit',x:['cd','critd','spd'],n:['Adaga','Adaga Élfica','Faca Espinhosa','Presa Rubra','Colmilho do Caos']},
 foice:{s:'arma',m:'dmg',x:['roubo','petd','critd'],n:['Foice','Foice Azul','Foice Escarlate','Foice das Maldições','Ceifadora de Almas']},
 alaude:{s:'arma',m:'cd',x:['dmg','area','petd'],n:['Alaúde','Alaúde de Mogno','Alaúde Ametista','Alaúde Dourado','Alaúde do Coração']},
 escudo:{s:'escudo',m:'def',x:['arm','hp','chefe'],n:['Broquel','Escudo de Aço','Escudo Imperial','Égide Solar','Escudo do Herói']},
 elmo:{s:'elmo',m:'arm',x:['hp','def','dmg'],n:['Elmo','Elmo Alado','Elmo de Cavaleiro','Elmo de Plumas','Coroa de Guerra']},
 chapeu:{s:'elmo',m:'cd',x:['area','xp','petd'],n:['Gorro','Chapéu de Mago','Chapéu Azul','Chapéu Estrelado','Chapéu do Arquimago']},
 cota:{s:'armadura',m:'hp',x:['arm','def','reg'],n:['Cota de Malha','Escamas','Armadura de Placas','Armadura do Dragão','Couraça Escarlate']},
 manto:{s:'armadura',m:'area',x:['cd','dmg','hp'],n:['Túnica','Túnica Azul','Manto Escarlate','Manto Estelar','Manto da Loucura']},
 couro:{s:'armadura',m:'hp',x:['esq','spd','crit'],n:['Gibão de Couro','Couro Rebitado','Pele de Serpente','Pele Mística','Pele das Sombras']},
 capa:{s:'capa',m:'esq',x:['spd','def','sorte'],n:['Capa de Couro','Capa Cinza','Capa Azul','Capa Púrpura','Capa da Aurora']},
 botas:{s:'botas',m:'spd',x:['esq','hp','ima'],n:['Botas Gastas','Botas Forradas','Botas Reforçadas','Botas do Vento','Botas de Hermes']},
 anel:{s:'acess',m:null,x:['dmg','crit','roubo','critd','petd'],n:['Anel de Prata','Anel de Rubi','Anel de Safira','Anel das Sombras','Anel Solar']},
 amuleto:{s:'acess',m:null,x:['hp','reg','xp','cd','chefe'],n:['Amuleto de Osso','Amuleto de Cristal','Amuleto Celta','Amuleto Místico','Asas do Ar']},
 broche:{s:'acess',m:null,x:['ouro','sorte','ima','xp','petd'],n:['Broche','Broche do Olho','Broche Solar','Rosto Dourado','Broche Protetor']},
};
// sets: bonuses with 2, 4 and 6 equipped pieces. With 4 the power (pw) wakes up, with 6 it reaches its strongest form
// ic: art of the icon · cls: made for this class (power 25% stronger) · pw: name, what it does with 4, what changes with 6
const CONJ={
 dragao:{n:'do Dragão',c:'#ff6a3a',ic:'sk_meteoro',b:[['+15% dano',{dmg:15}],['+50% dano crítico',{critd:50}],['+30% dano',{dmg:30}]],pw:['Sopro do Dragão','A cada 25 acertos cai um meteoro na horda','São 3 meteoros e o chão pega fogo']},
 muralha:{n:'da Muralha',c:'#9ab8ff',ic:'ps_armadura',b:[['+25% vida',{hp:25}],['+12% defesa',{def:12}],['Barreira automática a cada 10 s',{uq:'barreira'}]],pw:['Muro Vivo','Ao ser atingido, solta uma onda que fere, empurra e atordoa','A onda dobra de força. Com barreira: +25% de dano']},
 vento:{n:'do Vento',c:'#7fffd0',ic:'sk_tornado',b:[['+10% velocidade',{spd:10}],['-12% recarga',{cd:12}],['+15% esquiva',{esq:15}]],pw:['Passo do Vendaval','Andando, solta um tornado a cada 3 s que puxa a horda','São 3 tornados de cada vez']},
 arcano:{n:'Arcano',c:'#c08aff',ic:'sk_misseis',b:[['+12% área',{area:12}],['+20% dano',{dmg:20}],['20% de chance de repetir a magia',{uq:'eco'}]],pw:['Sobrecarga','A cada 10 magias, 3 explosões arcanas nos maiores grupos','A cada 7 magias, e adianta 1 s de todas as recargas']},
 sombras:{n:'das Sombras',c:'#a07aff',ic:'adaga',b:[['+6% crítico',{crit:6}],['+1,5% roubo de vida',{roubo:1.5}],['+50% de dano em inimigos feridos',{uq:'executor'}]],pw:['Lâminas do Breu','Críticos lançam 3 sombras que caçam inimigos','São 5 sombras. Inimigos comuns com menos de 12% da vida morrem na hora']},
 sagrado:{n:'Sagrado',c:'#ffe27a',ic:'sk_raiosanto',b:[['+1,5 vida por segundo',{reg:1.5}],['+20% vida e +10% dano',{hp:20,dmg:10}],['Renasce uma vez por partida',{uq:'fenix'}]],pw:['Julgamento','A cada 5 s, colunas de luz caem em 3 grupos e curam 3% da vida','São 6 colunas e a cura dobra']},
 fortuna:{n:'da Fortuna',c:'#ffd24a',ic:'fx_coin',b:[['+30% ouro',{ouro:30}],['+30% experiência',{xp:30}],['+60% sorte e 3 vezes mais moedas',{sorte:60,uq:'midas'}]],pw:['Moeda Atirada','Cada moeda que você pega vira 2 tiros que explodem','São 4 tiros. Sem moedas por 3 s, eles saem sozinhos']},
 fera:{n:'da Fera',c:'#ffa06a',ic:'sk_lobos',b:[['+35% dano de pets',{petd:35}],['+15% vida e +10% dano',{hp:15,dmg:10}],['Pets e invocações atacam 40% mais rápido',{uq:'matilha'}]],pw:['Matilha Fantasma','2 feras fantasmas lutam ao seu lado','São 4 feras com mordida muito mais forte']},
 // made for one class (anyone can wear them)
 juramento:{n:'do Juramento',c:'#5a9bff',ic:'sk_barreira',cls:'paladino',b:[['+20% vida',{hp:20}],['+15% dano e +4 armadura',{dmg:15,arm:4}],['+15% defesa',{def:15}]],pw:['Escudo de Sangue','A cada 20 mortes, explode em luz e ganha barreira de 8% da vida','A cada 12 mortes, barreira de 14%. Com barreira: +30% de dano']},
 aurora:{n:'da Aurora',c:'#ffe9a0',ic:'sk_circulo',cls:'sacerdote',b:[['+2 vida por segundo',{reg:2}],['+15% área e +10% dano',{area:15,dmg:10}],['+20% vida e -10% recarga',{hp:20,cd:10}]],pw:['Solo Sagrado','A cada 7 s nasce um círculo de luz que fere e cura','O círculo anda com você e nunca se apaga']},
 raizes:{n:'das Raízes',c:'#5fd86a',ic:'sk_espinhos',cls:'druida',b:[['+15% área',{area:15}],['+15% dano e +15% vida',{dmg:15,hp:15}],['+25% dano de pets e +10% defesa',{petd:25,def:10}]],pw:['Terra Viva','Espinhos brotam em volta de você. Parado, brotam 2 vezes mais rápido','Alcance maior, e os espinhos prendem os inimigos']},
 relampago:{n:'do Relâmpago',c:'#6fc8ff',ic:'sk_corrente',cls:'mago',b:[['+6% crítico',{crit:6}],['+15% dano e +10% área',{dmg:15,area:10}],['-8% recarga',{cd:8}]],pw:['Corrente Viva','Críticos soltam um raio que salta em 4 inimigos','Salta em 9, e cada raio adianta as recargas em 0,2 s']},
 sangue:{n:'do Sangue',c:'#ff4a4a',ic:'sk_furia',cls:'guerreiro',b:[['+15% vida',{hp:15}],['+15% dano e +1% roubo de vida',{dmg:15,roubo:1}],['+40% dano crítico',{critd:40}]],pw:['Sede de Sangue','Cada morte dá +1% de dano, até 25%. Some se você parar de matar','Até 45%. Cheia, solta um golpe giratório a cada 1,5 s']},
 cacada:{n:'da Caçada',c:'#8fe06a',ic:'sk_flecha',cls:'arqueiro',b:[['+6% crítico',{crit:6}],['+15% dano e +8% velocidade',{dmg:15,spd:8}],['+40% dano crítico',{critd:40}]],pw:['Flechas Vivas','A cada 12 acertos, 4 flechas perseguem inimigos','São 8 flechas. +25% de dano em elites e chefes']},
 harmonia:{n:'da Harmonia',c:'#ff9ad0',ic:'sk_notas',cls:'bardo',b:[['-8% recarga',{cd:8}],['+15% área e +10% dano',{area:15,dmg:10}],['+10% velocidade e +10% esquiva',{spd:10,esq:10}]],pw:['Refrão','A cada 6 magias, uma onda de som fere e atordoa em volta','A cada 4 magias, e a onda dá +20% de dano por 4 s']},
 almas:{n:'das Almas',c:'#b46bff',ic:'sk_cranios',cls:'bruxo',b:[['+25% dano de pets',{petd:25}],['+20% dano',{dmg:20}],['+1,5% roubo de vida e +15% área',{roubo:1.5,area:15}]],pw:['Colheita','A cada 10 mortes, 3 caveiras perseguem a horda','São 6 caveiras, e cada colheita levanta um esqueleto (até 3)']}, vazio:{n:'do Vazio',c:'#ff4a72',ic:'olho',cls:'filosofo',b:[['+15% vida',{hp:15}],['+15% dano e +8% defesa',{dmg:15,def:8}],['-10% recarga e +15% área',{cd:10,area:15}]],pw:['Olho do Vazio','A cada 6 s um olho negro se abre no maior grupo: puxa, fere e cura 3% da vida','São 3 olhos de cada vez, e você recebe 10% menos dano']},
};
// where each set shows up more often: 3 per place (order of MAPS). Bosses follow the same order; secret bosses always drop one of the three
const CJMAP=[['fera','sangue','vento'],['fortuna','cacada','relampago'],['sombras','almas','sagrado'],['muralha','relampago','juramento'],['raizes','cacada','arcano'],['dragao','sangue','vazio'],['aurora','fortuna','harmonia'],['harmonia','sombras','vento'],['raizes','almas','fera'],['vazio','juramento','arcano'],['relampago','muralha','dragao'],['sagrado','aurora','juramento'],['harmonia','fortuna','aurora'],['fortuna','sombras','vazio'],['sombras','vazio','almas']];
// unique effects of mythic items
const UNIQ={
 explosao:['Detonação','Inimigos mortos têm 15% de chance de explodir'],barreira:['Guarda Eterna','Ganha uma barreira de 15% da vida a cada 10 s'],eco:['Eco','20% de chance de a magia disparar duas vezes'],executor:['Executor','+50% de dano em inimigos com menos de 35% da vida'],
 fenix:['Fênix','Renasce uma vez por partida com 60% da vida'],matilha:['Matilha','Pets e invocações atacam 40% mais rápido'],raio:['Tempestuoso','Um raio cai num inimigo a cada 2 s'],gelo:['Toque Gelado','10% de chance de congelar ao acertar'],projetil:['Mestre de Armas','+1 projétil em todas as magias de projétil'],furia:['Fúria Final','Abaixo de 40% da vida: +60% de dano'],midas:['Toque de Midas','Inimigos soltam 3 vezes mais moedas'],
};
const UQK=Object.keys(UNIQ);// the ones any mythic item may bring (the relics add their own to UNIQ)
const REFCH=[100,100,90,80,70,60,50,40,30,25];
// build focus: weight of each stat (per base unit), favourite sets and spell tags
const FOCO={
 dano:{n:'Dano',d:'Máximo de dano e chefes',ic:'ps:forca',w:{dmg:1.3,critd:.7,crit:.8,cd:.8,area:.6,chefe:.7,roubo:.35,hp:.3,def:.2,arm:.2,petd:.15},s:['dragao','arcano','sangue','relampago'],tg:{a:1.2,s:1.1}},
 critico:{n:'Crítico',d:'Críticos rápidos e fortes',ic:'ps:precisao',w:{crit:1.5,critd:1.4,dmg:.9,cd:.7,spd:.3,roubo:.5,esq:.3,hp:.2},s:['sombras','relampago','cacada','dragao'],tg:{s:1.5,a:1}},
 magia:{n:'Magia',d:'Recarga baixa e área enorme',ic:'ps:area',w:{cd:1.5,area:1.4,dmg:.9,hp:.3,reg:.2,crit:.3},s:['arcano','harmonia','relampago','vento','aurora'],tg:{a:1.6,c:1}},
 tanque:{n:'Tanque',d:'Aguenta tudo no meio da horda',ic:'ps:armadura',w:{hp:1.4,def:1.4,arm:1.2,reg:1,esq:.9,roubo:.8,dmg:.35,cd:.3},s:['muralha','juramento','sagrado','aurora','raizes','vazio'],tg:{d:2.2,a:1,c:1}},
 feras:{n:'Invocador',d:'Pets e invocações lutam por você',ic:'ps:dominio',w:{petd:1.7,cd:.8,dmg:.7,hp:.5,area:.3},s:['fera','almas','raizes'],tg:{i:3,a:1}},
 fortuna:{n:'Fortuna',d:'Mais ouro, experiência e itens raros',ic:'x:ouro',w:{ouro:1.3,sorte:1.4,xp:1.2,ima:.5,dmg:.6,spd:.4,hp:.3},s:['fortuna'],tg:{a:1.3,s:1}},
};

// ================= PETS =================
// ab: what it does · ovo: only comes from eggs
const PETS={
 gosmo:{nome:'Gosminho',s:'gosma',c:[-190,1.2,1.25],cor:'#ff9ed0',ab:'coleta',desc:'Puxa cristais e moedas num raio grande',evo:'Também dispara cristais nos inimigos',custo:350},
 javali:{nome:'Javalizinho',s:'javali',k:.66,cor:'#c88a4a',ab:'investida',desc:'Investe contra os inimigos e empurra',evo:'A investida atordoa e atravessa',custo:650},
 morcego:{nome:'Morceguinho',s:'morcego',cor:'#b48aff',fly:22,ab:'vampiro',desc:'Morde inimigos e devolve vida para você',evo:'Cura também a cada 6 inimigos mortos',custo:550},
 cogumelo:{nome:'Cogumelito',s:'cogumelo',k:.7,cor:'#ff8a7a',ab:'esporos',desc:'Solta nuvens de esporos venenosos',evo:'Os esporos também curam você',custo:900},
 lobo:{nome:'Lobinho',s:'lobo',c:[200,.35,1.7],k:.72,cor:'#cfe8ff',ab:'mordida',desc:'Morde rápido o inimigo mais próximo',evo:'Uiva: +20% de dano para você por 5 s',custo:1400},
 aranha:{nome:'Aranhinha',s:'aranha',c:[250,2.2,1.2],k:.8,cor:'#c070ff',ab:'teia',desc:'Lança teias que prendem os grupos',evo:'A teia envenena quem fica preso',custo:2200},
 fantasma:{nome:'Fantasminha',s:'fantasma',k:.72,cor:'#d8ffb0',fly:16,ab:'orbe',desc:'Atira orbes gelados que deixam lento',evo:'Atira 3 orbes de uma vez',ovo:1},
 cobra:{nome:'Cobrinha',s:'cobra',k:.8,cor:'#ff6a7a',ab:'veneno',desc:'Cospe veneno que corrói por segundos',evo:'O veneno se espalha para quem está perto',ovo:1},
 dragao:{nome:'Dragãozinho',s:'dragaozinho',k:1,cor:'#ff7a3a',fly:12,ab:'fogo',desc:'Cospe um cone de fogo na horda',evo:'O fogo deixa os inimigos queimando',ovo:1},
 fatuo:{nome:'Fogo-Fátuo',s:'fogofatuo',cor:'#d08aff',fly:18,ab:'raio',desc:'Raios saltam entre os inimigos',evo:'Dá barreira para você a cada 12 s',ovo:1},
 imp:{nome:'Diabinho',s:'imp',k:.72,cor:'#ff5a3a',fly:14,ab:'bolafogo',desc:'Atira bolas de fogo que explodem',evo:'Atira 2 bolas maiores',ovo:1},
 mimico:{nome:'Mimiquinho',s:'mimico',k:.72,cor:'#ffc24a',ab:'tesouro',desc:'Acha moedas e às vezes um item',evo:'Acha itens com o dobro de frequência',ovo:1},
 coelho:{nome:'Coelhinho Real',s:'b_coelho',k:.72,cor:'#ffffff',ab:'corte',desc:'Pequeno, fofo e corta tudo em volta',evo:'Faz cada corte acertar duas vezes',ovo:1,sec:1},
 kraken:{nome:'Polvinho',s:'b_kraken',k:.42,cor:'#8aff4a',ab:'tentaculo',desc:'Tentáculos brotam sob os inimigos',evo:'Mais dois tentáculos por ataque',ovo:1,sec:1},
 ceifador:{nome:'Ceifadorzinho',s:'b_ceifador',k:.72,cor:'#a0b0ff',fly:8,ab:'foice',desc:'Foices giratórias que atravessam a horda',evo:'Elimina na hora inimigos comuns muito feridos',ovo:1,sec:1},
 yeti:{nome:'Yetizinho',s:'b_yeti',k:.44,cor:'#bfe8ff',ab:'nova',desc:'Nova de gelo que congela em volta',evo:'Você recebe 10% menos dano com ele',ovo:1,sec:1},
 abobora:{nome:'Aboborinha',s:'abobora',k:.8,cor:'#ff9a2a',ab:'bomba',desc:'Joga bombas de abóbora na horda',evo:'As bombas deixam fogo no chão',ovo:1,sec:1},
 dragaoouro:{nome:'Dragãozinho Dourado',s:'dragaozinho',c:[48,1.4,1.5],k:1.25,cor:'#ffe04a',fly:12,ab:'fogo',desc:'Fogo dourado duas vezes mais forte',evo:'Também dá +25% de ouro',ovo:1,sec:1,mul:2},
 siri:{nome:'Sirizinho',s:'caranguejo',k:.75,cor:'#ff8a6a',ab:'corte',desc:'Tesouradas rápidas em tudo que chega perto',evo:'Faz cada corte acertar duas vezes',ovo:1,mul:.8},
 raijuzinho:{nome:'Raijuzinho',s:'raiju',k:.85,cor:'#6fe8ff',ab:'raio',desc:'Late trovões que saltam entre os inimigos',evo:'Dá barreira para você a cada 12 s',ovo:1,mul:1.3},
 sapinho:{nome:'Sapinho',s:'sapo',k:.72,cor:'#8aff5a',ab:'veneno',desc:'Língua venenosa que corrói por segundos',evo:'O veneno se espalha para quem está perto',ovo:1,mul:1.4},
 caveirinha:{nome:'Caveirinha',s:'caveira',k:.82,cor:'#e8e8ff',fly:14,ab:'vampiro',desc:'Morde inimigos e devolve vida para você',evo:'Cura também a cada 6 inimigos mortos',ovo:1,mul:1.6},
 dronezinho:{nome:'Dronezinho',s:'drone',k:.85,cor:'#8ab0d8',fly:22,ab:'bolafogo',desc:'Lança foguetes que explodem',evo:'Atira 2 foguetes maiores',ovo:1,mul:1.5},
 grifinho:{nome:'Grifinho',s:'grifo',k:.62,cor:'#ffc88a',ab:'investida',desc:'Investe do alto e empurra a horda',evo:'A investida atordoa e atravessa',ovo:1,mul:2},
 olhinho:{nome:'Olhinho do Abismo',s:'s_abismo',k:.5,cor:'#ff5af0',fly:8,ab:'tentaculo',desc:'Tentáculos do fundo do mar brotam sob os inimigos',evo:'Mais dois tentáculos por ataque',ovo:1,sec:1,mul:1.4},
 raposinha:{nome:'Raposinha de Nove Caudas',s:'s_raposa',k:.72,cor:'#ffb06a',ab:'bolafogo',desc:'Fogo de raposa que explode na horda',evo:'Atira 2 chamas maiores',ovo:1,sec:1,mul:1.9},
 rosinha:{nome:'Rosinha',s:'s_rosa',k:.9,cor:'#ff4a6a',ab:'esporos',desc:'Perfume venenoso que toma a tela',evo:'O perfume também cura você',ovo:1,sec:1,mul:1.9},
 palhacinho:{nome:'Palhacinho',s:'s_palhaco',k:1,cor:'#ff6ad8',ab:'bomba',desc:'Bombas de confete. São bombas mesmo',evo:'As bombas deixam fogo no chão',ovo:1,sec:1,mul:1.7},
 robozinho:{nome:'Robozinho Zero',s:'s_zero',k:1,cor:'#ff8af0',ab:'raio',desc:'Descarga elétrica com mira perfeita',evo:'Dá barreira para você a cada 12 s',ovo:1,sec:1,mul:2},
 anjinho:{nome:'Anjinho Rebelde',s:'s_caido',k:.72,cor:'#ff6a6a',fly:6,ab:'foice',desc:'Lâminas vermelhas que atravessam a horda',evo:'Elimina na hora inimigos comuns muito feridos',ovo:1,sec:1,mul:2.1},
};
const PETEVO=10,PETMAX2=25;
const petXpNeed=l=>Math.round(40*Math.pow(1.17,l-1)+l*20);
const PETFOOD=l=>Math.round((60+l*l*7)/5)*5;
const PETOLD={gosmo:'gosmo',lobinho:'javali',morceguinho:'morcego'};
// which eggs each boss may drop
const EGGS={b_dragao:'dragao',b_minhocao:'cobra',b_cobra:'cobra',b_lagarto:'cobra',b_morcego:'fantasma',b_lich:'fantasma',b_mimico:'mimico',b_olho:'fatuo',b_dragaogelo:'dragao',b_aranha:'fatuo',b_dragaonegro:'dragao',b_espantalho:'fatuo',b_imp:'imp',b_demonio:'imp',b_cultista:'imp',
 s_coelho:'coelho',s_kraken:'kraken',s_ceifador:'ceifador',s_yeti:'yeti',s_abobora:'abobora',s_dragao:'dragaoouro',
 b_caranguejo:'siri',b_tartaruga:'siri',b_raiju:'raijuzinho',b_seda:'raijuzinho',b_sapo:'sapinho',b_hidra:'sapinho',b_banshee:'caveirinha',b_sombra:'caveirinha',b_engenheiro:'dronezinho',b_titamec:'dronezinho',b_hipogrifo:'grifinho',b_serafim:'grifinho',
 s_abismo:'olhinho',s_raposa:'raposinha',s_rosa:'rosinha',s_palhaco:'palhacinho',s_zero:'robozinho',s_caido:'anjinho'};

// ================= CARDS =================
const CARDS={};
{const S=[['hp',3],['spd',2],['crit',1],['dmg',3],['arm',1],['reg',.2],['cd',1],['ima',8],['critd',5],['area',2],['esq',1],['xp',4],['petd',5],['ouro',5]];let i=0;
 for(const k in MON)if(k!=='duende'){const[a,v]=S[i++%S.length];CARDS[k]=[MON[k].n,a,v]}
 const B=[['spd',3],['xp',8],['dmg',6],['hp',8],['arm',2],['dmg',8],['crit',3],['cd',3],['critd',15],['area',5],['roubo',.4],['petd',15]];i=0;
 for(const k in BOSS){const[a,v]=B[i++%B.length];CARDS[k]=[BOSS[k].n,a,BOSS[k].sec?+(v*2).toFixed(1):v]}}
const CNEED=[0,1,3,6];
const CARDOLD={gota:'gosma',abelha:'morcego',lobo:'javali',esqueleto:'lagarto',escorpiao:'cobra',cacto:'salamandra',mumia:'mimico',alfa:'b_javali',rei:'b_gosma',colo:'b_golem',cav:'b_cavaleiro',lich:'b_olho',drag:'b_dragao'};

// ================= ACHIEVEMENTS =================
// each family has growing goals; rw = reward per goal
const ST=k=>save.st[k]||0,STK=k=>(save.st.k||{})[k]||0,STB=k=>(save.st.b||{})[k]||0;
const TOTB=()=>Object.values(save.st.b||{}).reduce((a,b)=>a+b,0);
const ACH=[];
function fam(cat,id,nome,desc,ic,val,goals,rw){goals.forEach((g,i)=>ACH.push({id:id+i,cat,nome:nome+(goals.length>1?' '+['I','II','III','IV','V','VI','VII','VIII'][i]:''),desc:(g===1?desc.replace(/# (chefe|elite|vez|pet|magia|altar|baú|monstro|carta|classe)(es|s)?( diferentes)?/,'1 $1').replace('# vezes','1 vez').replace('# portais secretos','1 portal secreto').replace('# Duendes','1 Duende'):desc).replace('#',g.toLocaleString('pt-BR')),ic,val,need:g,rw:rw[i],prev:i?id+(i-1):null}))}
{const g=(ouro,po,x)=>Object.assign({ouro,po},x||{});
 fam('Caçada','kill','Exterminador','Mate # monstros','x:caveira',()=>ST('kills'),[100,1000,10000,50000,250000,1000000,5000000],[g(100,5),g(300,10),g(900,25),g(2500,60,{item:2}),g(8000,150,{item:3}),g(25000,400,{item:3}),g(90000,1200,{item:4})]);
 fam('Caçada','elite','Caça-Elites','Derrote # elites','x:estrela',()=>ST('elite'),[10,100,500,2500],[g(200,8),g(900,30),g(3000,90,{item:2}),g(12000,250,{item:3})]);
 fam('Caçada','boss','Matador de Chefes','Derrote # chefes','x:coroa',TOTB,[1,10,50,200,1000],[g(200,10),g(900,40,{item:1}),g(3500,120,{item:2}),g(12000,350,{item:3}),g(50000,1000,{item:4})]);
 for(const[k,n,t]of[['gosma','Limpador de Gosma',[200,2000,20000]],['goblin','Terror dos Goblins',[200,2000]],['lobo','Domador de Lobos',[200,2000]],['esqueleto','Quebra-Ossos',[300,3000]],['aranha','Inseticida',[300,3000]],['morcego','Caçador Noturno',[300,3000]],['golem','Quebra-Pedras',[50,500]],['demonio','Flagelo dos Demônios',[50,500]],['mimico','Isso Não Era um Baú',[5,50]],['vampiro','Estaca no Coração',[50,500]],['pirata','Terror dos Sete Mares',[200,2000]],['samurai','Mil Duelos',[100,1000]],['sapo','Engoli Muitos Sapos',[200,2000]],['armadura','Lata Velha',[100,1000]],['drone','Derruba-Drones',[200,2000]],['anjo','Sem Vaga no Céu',[100,1000]]])
  fam('Caçada','m_'+k,n,'Mate # '+({gosma:'gosmas',goblin:'goblins',lobo:'lobos',esqueleto:'esqueletos',aranha:'aranhas',morcego:'morcegos',golem:'golems',demonio:'demônios',mimico:'mímicos',vampiro:'vampiros',pirata:'piratas afogados',samurai:'samurais',sapo:'sapos gigantes',armadura:'armaduras vivas',drone:'drones',anjo:'anjos guerreiros'})[k],'mon:'+k,()=>STK(k),t,t.map((_,i)=>g(150*Math.pow(4,i),8*Math.pow(3,i))));
 for(const[k,n]of[['s_coelho','Não Era um Coelhinho'],['s_kraken','Sushi Gigante'],['s_ceifador','Enganei a Morte'],['s_yeti','Pé-Grande Existe'],['s_abobora','Doces ou Travessuras'],['s_dragao','Escamas de Ouro'],['s_abismo','Encarei o Abismo'],['s_raposa','Contei as Nove Caudas'],['s_rosa','Nem Tudo São Flores'],['s_palhaco','Fim do Espetáculo'],['s_zero','Desligar da Tomada'],['s_caido','Queda Livre']])
  fam('Segredos',k,n,'Ache o portal secreto e derrote: '+BOSS[k].n,'boss:'+k,()=>STB(k),[1],[g(1500,60,{item:3})]);
 fam('Segredos','portal','Explorador do Oculto','Encontre # portais secretos','x:portal',()=>ST('portal'),[1,5,20],[g(300,15),g(1500,50),g(6000,150,{item:3})]);
 fam('Segredos','duende','Pega Ladrão','Pegue # Duendes do Tesouro','mon:duende',()=>ST('duende'),[1,10,50],[g(300,10),g(1500,40),g(7000,150,{item:3})]);
 fam('Segredos','altar','Peregrino','Ative # altares','x:altar',()=>ST('altar'),[5,50,250],[g(150,8),g(900,30),g(4000,100)]);
 fam('Segredos','lugar','Viajante','Descubra # lugares nos mapas','map:0',()=>ST('lugar'),[5,40,150],[g(200,10),g(1200,40),g(6000,140,{item:3})]);
 fam('Jornada','tempo','Sobrevivente','Sobreviva # minutos numa partida','x:tempo',()=>Math.floor(save.best/60),[5,10,15,20,30,45],[g(100,5),g(300,12),g(900,30),g(2000,60,{item:2}),g(6000,160,{item:3}),g(20000,400,{item:4})]);
 fam('Jornada','nivel','Lenda Viva','Chegue ao nível # numa partida','x:estrela',()=>ST('maxlv'),[20,50,80,120,200],[g(150,6),g(500,20),g(1500,50),g(4000,120,{item:3}),g(15000,300,{item:4})]);
 fam('Jornada','vit','Campeão de Yngvar','Vença # vezes','x:coroa',()=>save.vit||0,[1,5,25,100],[g(500,25,{item:2}),g(2000,70),g(8000,200,{item:3}),g(40000,700,{item:4})]);
 MAPS.forEach((m,i)=>fam('Jornada','map'+i,'Conquistador: '+m.nome,'Vença em '+m.nome,'map:'+i,()=>(save.st.vm||{})[i]||0,[1],[g(Math.round(600*(m.lv+1)/10)*10,Math.round(25*(m.lv+1)),{item:m.lv>2?3:2})]));
 const VD=n=>Object.values(save.dw||{}).filter(v=>v>n).length;
 fam('Jornada','reino','Dono do Reino','Vença em # lugares diferentes','x:portal',()=>MAPS.filter((m,i)=>(save.st.vm||{})[i]>0).length,[3,6,12],[g(1200,50,{item:2}),g(6000,180,{item:3}),g(40000,900,{item:4})]);
 fam('Jornada','dif1','Casca Grossa','Vença em # lugares no Difícil','x:escudo',()=>VD(1),[1,6,12],[g(1500,60,{item:3}),g(9000,250,{item:3}),g(45000,900,{item:4})]);
 fam('Jornada','dif2','Não Durmo Mais','Vença em # lugares no Pesadelo','x:caveira',()=>VD(2),[1,6,12],[g(4000,150,{item:3}),g(25000,600,{item:4}),g(120000,2500,{item:4})]);
 fam('Jornada','dif3','Mais Quente que o Inferno','Vença em # lugares no Inferno','x:altf',()=>VD(3),[1,6,12],[g(12000,400,{item:4}),g(70000,1500,{item:4}),g(300000,6000,{item:4})]);
 fam('Jornada','torm','Rei do Tormento','Vença no Tormento #','x:infinito',()=>ST('torm'),[1,3,6,10],[g(30000,900,{item:4}),g(90000,2200,{item:4}),g(300000,6000,{item:4}),g(1000000,20000,{item:4})]);
 for(const c in CLASSES)fam('Heróis','c_'+c,'Mestre '+CLASSES[c].nome,'Vença # vez com '+CLASSES[c].nome,'cls:'+c,()=>(save.st.vc||{})[c]||0,[1],[g(800,40,{item:2})]);
 fam('Heróis','heroi','Veterano','Tenha um herói no nível #','x:heroi',()=>Math.max(renMx(),...Object.values(save.hero).map(h=>h.lv||1)),[5,15,30,60],[g(300,15),g(1500,50),g(6000,150,{item:3}),g(25000,500,{item:4})]);
 fam('Heróis','todos','Elenco Completo','Jogue com # classes diferentes','x:heroi',()=>Object.keys(save.st.pc||{}).length,[3,8],[g(300,15),g(2500,80,{item:3})]);
 fam('Heróis','evo','Mestre das Magias','Evolua # magias','x:magia',()=>ST('evo'),[1,10,50,250],[g(200,10),g(800,30),g(3000,90),g(12000,300,{item:3})]);
 fam('Heróis','comp','Arsenal Completo','Evolua 5 magias na mesma partida','x:magia',()=>ST('evomax')>=5?1:0,[1],[g(2500,90,{item:3})]);
 fam('Tesouro','ouro','Magnata','Junte # de ouro no total','x:ouro',()=>ST('ouro'),[1000,10000,100000,1000000],[g(200,8),g(1000,25),g(5000,90,{item:2}),g(30000,400,{item:4})]);
 fam('Tesouro','bau','Caçador de Baús','Abra # baús','x:bau',()=>ST('bau'),[5,50,250],[g(150,6),g(900,25),g(5000,100,{item:3})]);
 fam('Tesouro','ref','Ferreiro','Refine um item até +#','x:forja',()=>Math.max(0,...save.inv.map(i=>i.ref||0)),[5,10,15],[g(400,20),g(2500,80),g(12000,300,{item:4})]);
 fam('Tesouro','mit','Item Mítico','Tenha # item mítico','it:espada:4',()=>save.inv.filter(i=>i.rar===4).length,[1,5],[g(1500,60),g(9000,250)]);
 fam('Tesouro','conj','Conjunto Completo','Equipe 6 peças do mesmo conjunto','x:conj',()=>ST('conj6'),[1],[g(3000,120,{item:3})]);
 fam('Tesouro','carta','Colecionador','Descubra # cartas','x:carta',()=>Object.keys(CARDS).filter(k=>save.cards[k]>0).length,[5,20,50,80,140],[g(300,15),g(1500,50),g(8000,200,{item:3}),g(30000,600,{item:4}),g(120000,2500,{item:4})]);
 fam('Pets','pet','Melhor Amigo','Tenha # pets','pet:lobo',()=>Object.keys(save.pt).length,[1,3,8,18,30],[g(150,8),g(600,25),g(4000,120),g(20000,500,{item:4}),g(100000,2200,{item:4})]);
 fam('Pets','petlv','Treinador','Tenha um pet no nível #','pet:javali',()=>Math.max(0,...Object.values(save.pt).map(x=>x.lv||1)),[10,25,50],[g(500,25),g(3000,90),g(15000,350,{item:3})]);
 fam('Pets','petk','Dupla Imbatível','Seus pets matam # monstros','pet:dragao',()=>ST('petk'),[100,2000,20000],[g(200,8),g(1500,45),g(8000,180,{item:3})]);
 fam('Desafios','mega','O Fim do Fim','Derrote # vez Vorath, o chefe dos 40 minutos','boss:mega',()=>ST('mega'),[1,5,25],[g(40000,1200,{item:4}),g(150000,3500,{item:4}),g(600000,9000,{item:4})]);
 fam('Desafios','semdano','Intocável','Derrote um chefe sem levar dano','x:escudo',()=>ST('semdano'),[1,10],[g(800,30),g(5000,150,{item:3})]);
 fam('Desafios','perto','Por um Fio','Derrote um chefe com menos de 10% da vida','x:cura',()=>ST('perto'),[1],[g(800,30)]);
 fam('Desafios','combo','Massacre','Mate # monstros em 10 segundos','x:caveira',()=>ST('combo'),[100,300,600],[g(300,12),g(1500,45),g(6000,150,{item:3})]);
 fam('Desafios','inf','Além do Fim','Chegue ao ciclo # no modo infinito','x:infinito',()=>ST('ciclo'),[1,5,15],[g(600,25),g(4000,120,{item:3}),g(20000,500,{item:4})]);
}
const ACHCATS=['Caçada','Segredos','Jornada','Heróis','Tesouro','Pets','Desafios'];

// ================= HATS =================
// worn over any hero: look + a small bonus; each one has its own way to unlock
const VC=c=>(save.st.vc||{})[c]||0,VM=i=>(save.st.vm||{})[i]||0;
const HATS={
 natal:{n:'Gorro de Natal',st:['ouro',10],how:'Presente de fim de ano',val:()=>1,need:1},
 laco:{n:'Laço Vermelho',st:['sorte',8],how:'Jogue 1 partida',val:()=>save.runs||0,need:1},
 broto:{n:'Brotinho',st:['reg',.6],how:'Sobreviva 5 minutos numa partida',val:()=>Math.floor((save.best||0)/60),need:5},
 bandana:{n:'Bandana Pirata',st:['spd',4],how:'Derrote 10 elites',val:()=>ST('elite'),need:10},
 gato:{n:'Orelhas de Gato',st:['esq',3],how:'Tenha 1 pet',val:()=>Object.keys(save.pt).length,need:1},
 gosma:{n:'Gosminha na Cabeça',st:['ima',25],how:'Mate 500 gosmas',val:()=>STK('gosma'),need:500},
 cogumelo:{n:'Chapéu de Cogumelo',st:['reg',1],how:'Mate 500 cogumelos',val:()=>STK('cogumelo'),need:500},
 flores:{n:'Coroa de Flores',st:['xp',8],how:'Vença em Campos de Yngvar',val:()=>VM(0),need:1},
 palha:{n:'Chapéu de Palha',st:['hp',8],how:'Vença em Dunas de Sarum',val:()=>VM(1),need:1},
 mascara:{n:'Máscara Misteriosa',st:['esq',4],how:'Vença na Cripta Esquecida',val:()=>VM(2),need:1,over:1},
 elfo:{n:'Gorro de Duende',st:['spd',5],how:'Vença no Pico Congelado',val:()=>VM(3),need:1},
 lobo:{n:'Orelhas de Lobo',st:['petd',20],how:'Vença no Bosque Rubro',val:()=>VM(4),need:1},
 demonio:{n:'Chifres de Demônio',st:['critd',20],how:'Vença na Fenda Vulcânica',val:()=>VM(5),need:1},
 coelho:{n:'Orelhas de Coelho',st:['spd',6],how:'Derrote o chefe secreto de Campos de Yngvar',val:()=>STB('s_coelho'),need:1},
 almirante:{n:'Chapéu de Almirante',st:['area',6],how:'Derrote o chefe secreto de Dunas de Sarum',val:()=>STB('s_kraken'),need:1},
 celeste:{n:'Chapéu Celeste',st:['cd',4],how:'Derrote o chefe secreto da Cripta Esquecida',val:()=>STB('s_ceifador'),need:1},
 viking:{n:'Elmo Viking',st:['hp',12],how:'Derrote o chefe secreto do Pico Congelado',val:()=>STB('s_yeti'),need:1},
 abobora:{n:'Cabeça de Abóbora',st:['dmg',6],how:'Derrote o chefe secreto do Bosque Rubro',val:()=>STB('s_abobora'),need:1},
 elmo:{n:'Elmo Dourado',st:['def',5],how:'Derrote o chefe secreto da Fenda Vulcânica',val:()=>STB('s_dragao'),need:1},
 oculos:{n:'Óculos Escuros',st:['crit',4],how:'Derrote um chefe sem levar dano',val:()=>ST('semdano'),need:1,over:1},
 chifrudo:{n:'Elmo Chifrudo',st:['arm',6],how:'Derrote 50 chefes',val:()=>TOTB(),need:50},
 aureola:{n:'Auréola',st:['reg',2],how:'Vença com o Sacerdote',val:()=>VC('sacerdote'),need:1},
 bruxa:{n:'Chapéu de Bruxa',st:['area',5],how:'Vença com o Bruxo',val:()=>VC('bruxo'),need:1},
 retorcida:{n:'Coroa Retorcida',st:['def',5],how:'Vença com o Filósofo',val:()=>VC('filosofo'),need:1},
 asas:{n:'Asas de Valquíria',st:['dmg',5],how:'Vença com o Paladino',val:()=>VC('paladino'),need:1},
 tiara:{n:'Tiara de Prata',st:['cd',3],how:'Evolua 10 magias',val:()=>ST('evo'),need:10},
 ovo:{n:'Casca de Ovo',st:['petd',15],how:'Tenha 3 pets',val:()=>Object.keys(save.pt).length,need:3},
 passaro:{n:'Passarinho',st:['xp',12],how:'Tenha 8 pets',val:()=>Object.keys(save.pt).length,need:8},
 pirata:{n:'Chapéu de Capitão',st:['ouro',20],how:'Abra 50 baús',val:()=>ST('bau'),need:50},
 coco:{n:'Chapéu-Coco',st:['chefe',8],how:'Junte 10.000 de ouro no total',val:()=>ST('ouro'),need:10000},
 cartola:{n:'Cartola',st:['sorte',15],how:'Junte 100.000 de ouro no total',val:()=>ST('ouro'),need:100000},
 coroa:{n:'Coroa Real',st:['dmg',10],how:'Vença em 6 lugares diferentes',val:()=>MAPS.filter((m,i)=>VM(i)).length,need:6},
 estrela:{n:'Estrela-do-Mar',st:['sorte',12],how:'Vença na Costa dos Naufrágios',val:()=>VM(6),need:1},
 cerejeira:{n:'Flor de Cerejeira',st:['esq',5],how:'Vença no Vale das Cerejeiras',val:()=>VM(7),need:1},
 sapinho:{n:'Sapinho na Cabeça',st:['reg',2.2],how:'Vença no Pântano Sombrio',val:()=>VM(8),need:1},
 cavaleiro:{n:'Elmo do Cavaleiro',st:['arm',8],how:'Vença nos Jardins do Castelo',val:()=>VM(9),need:1},
 engenheiro:{n:'Óculos de Engenheiro',st:['cd',5],how:'Vença na Fortaleza de Engrenagens',val:()=>VM(10),need:1},
 sol:{n:'Coroa Solar',st:['dmg',12],how:'Vença no Templo Celestial',val:()=>VM(11),need:1},
 polvo:{n:'Polvinho Abraçado',st:['petd',28],how:'Derrote o chefe secreto da Costa dos Naufrágios',val:()=>STB('s_abismo'),need:1},
 raposa:{n:'Orelhas de Raposa',st:['crit',5],how:'Derrote o chefe secreto do Vale das Cerejeiras',val:()=>STB('s_raposa'),need:1},
 rosa:{n:'Rosa Sangrenta',st:['roubo',.8],how:'Derrote o chefe secreto do Pântano Sombrio',val:()=>STB('s_rosa'),need:1},
 bobo:{n:'Chapéu de Bobo da Corte',st:['ouro',35],how:'Derrote o chefe secreto dos Jardins do Castelo',val:()=>STB('s_palhaco'),need:1},
 antena:{n:'Tiara Holográfica',st:['xp',20],how:'Derrote o chefe secreto da Fortaleza de Engrenagens',val:()=>STB('s_zero'),need:1},
 trevas:{n:'Auréola Sombria',st:['critd',40],how:'Derrote o chefe secreto do Templo Celestial',val:()=>STB('s_caido'),need:1},
 inferno:{n:'Chamas do Inferno',st:['dmg',16],how:'Vença em qualquer lugar no Inferno',val:()=>Object.values(save.dw||{}).some(v=>v>3)?1:0,need:1},
 tormento:{n:'Coroa do Tormento',st:['chefe',25],how:'Vença em qualquer lugar no Tormento',val:()=>ST('torm'),need:1}
};
