// ================= CORE =================
const cv=document.getElementById('c'),$=id=>document.getElementById(id);
let ctx=cv.getContext('2d');
function swapCtx(g){ctx=g}
let W=360,H=640,DPR=1,Z=1,VW=180,VH=320;
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cv.style.width=W+'px';cv.style.height=H+'px';{const zi=Math.max(.85,Math.min(1.3,Math.min(W,H)/400)),kk=2*DPR;Z=Math.max(.5,Math.round(zi*kk)/kk)}VW=W/2/Z;VH=H/2/Z;gfxResize()}
addEventListener('resize',resize);

// ================= SAVE =================
const SKEY='aldor_save_v1';
let save={gold:0,up:{hp:0,dmg:0,spd:0,ima:0,ouro:0,rev:0,xp:0,critd:0,crit:0,chefe:0,cd:0,def:0,reg:0,sorte:0},best:0,vit:0,inv:[],eq:{},nid:1,spd2:false,mute:false,maxMap:0,map:0,cards:{},pets:{},pet:null,music:true,lowfx:false,runs:0,auto:false,autoGame:false};
try{const s=JSON.parse(localStorage.getItem(SKEY));if(s){save=Object.assign(save,s);save.up=Object.assign({hp:0,dmg:0,spd:0,ima:0,ouro:0,rev:0,xp:0,critd:0,crit:0,chefe:0,cd:0,def:0,reg:0,sorte:0},s.up||{});save.inv=s.inv||[];save.eq=s.eq||{};save.cards=s.cards||{};save.pets=s.pets||{};}}catch(e){}
function persist(){try{localStorage.setItem(SKEY,JSON.stringify(save))}catch(e){}}

// ================= SOUND =================
let AC=null;
function ac(){if(AC===null){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){AC=false}}return AC}
document.addEventListener('pointerdown',()=>{const a=ac();if(a&&a.state==='suspended')a.resume().catch(()=>{});musStart()},true);
// ================= MUSIC =================
const MUS={timer:null,next:0,step:0,bus:null,mode:0,noise:null};
const SONGS=[
 {bpm:92,ch:[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]],lead:'triangle'},
 {bpm:86,ch:[[62,65,69,72],[60,64,67,70],[58,62,65,69],[57,61,64,67]],lead:'triangle'},
 {bpm:78,ch:[[57,60,64,67],[53,57,60,64],[50,53,57,60],[52,56,59,62]],lead:'sine'},
 {bpm:84,ch:[[64,67,71,74],[60,64,67,71],[62,65,69,72],[59,62,66,69]],lead:'sine'},
 {bpm:132,ch:[[57,60,64],[57,60,64],[53,57,60],[55,59,62]],lead:'square',drums:1}];
const ARP=[0,1,2,3,2,1,2,3];
function nt(type,midi,t,dur,vol){const a=AC,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=440*Math.pow(2,(midi-69)/12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(MUS.bus);o.start(t);o.stop(t+dur+.05)}
function hat(t,vol,dur){const a=AC;if(!MUS.noise){const b=a.createBuffer(1,Math.floor(a.sampleRate*.2),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;MUS.noise=b}const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=MUS.noise;f.type='highpass';f.frequency.value=6000;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(MUS.bus);s.start(t);s.stop(t+dur)}
function kick(t){const a=AC,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.18);g.gain.setValueAtTime(.45,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(MUS.bus);o.start(t);o.stop(t+.25)}
function musNote(step,t){const S=SONGS[MUS.mode],bar=Math.floor(step/8)%S.ch.length,i=step%8,ch=S.ch[bar],e=60/S.bpm/2;
 nt(S.lead,ch[ARP[i]%ch.length]+12,t,e*1.6,S.drums?.03:.05);
 if(i===0||i===4)nt('triangle',ch[0]-24,t,e*3.5,.15);
 if(i===0)for(const m of ch)nt('sine',m,t,e*8,.03);
 if(S.drums){if(i%4===0)kick(t);hat(t,i%2?.05:.025,.05)}else if(i%2===1)hat(t,.008,.03)}
function musTick(){const a=AC;if(!a||!MUS.bus)return;const want=!save.mute&&save.music!==false&&!document.hidden;MUS.bus.gain.setTargetAtTime(want?.35:0,a.currentTime,.25);
 if(!want||a.state!=='running'){MUS.next=a.currentTime+.05;return}if(MUS.next<a.currentTime)MUS.next=a.currentTime+.05;
 while(MUS.next<a.currentTime+.35){if(MUS.step%8===0){const m=G&&!G.over?(G.boss?4:MAPS[G.map].song):(MAPS[save.map||0].song);if(m!==MUS.mode){MUS.mode=m;MUS.step=0}}musNote(MUS.step,MUS.next);MUS.next+=60/SONGS[MUS.mode].bpm/2;MUS.step++}}
function musStart(){const a=ac();if(!a||MUS.timer)return;try{MUS.bus=a.createGain();MUS.bus.gain.value=0;const comp=a.createDynamicsCompressor();MUS.bus.connect(comp);comp.connect(a.destination);MUS.next=a.currentTime+.1;MUS.timer=setInterval(musTick,100)}catch(e){}}
let LOW=!!save.lowfx;
function tone(f,d,type,vol,slide){const a=ac();if(!a||save.mute)return;try{const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const sfxT={},SFXGAP={hit:70,gem:45,coin:60,boom:90,zap:90,holy:110,shield:100,heal:400};
function sfx(k){const n=performance.now();if(sfxT[k]&&n-sfxT[k]<(SFXGAP[k]||0))return;sfxT[k]=n;
 if(k==='hit')tone(240+Math.random()*80,.05,'square',.018,120);
 else if(k==='gem')tone(900+Math.random()*300,.05,'sine',.022);
 else if(k==='coin')tone(1300,.07,'square',.022,1800);
 else if(k==='boom')tone(120,.25,'sawtooth',.04,40);
 else if(k==='zap')tone(1400,.12,'sawtooth',.025,300);
 else if(k==='lvl')[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.16,'triangle',.06),i*70));
 else if(k==='hurt')tone(170,.16,'sawtooth',.05,80);
 else if(k==='boss')tone(110,.7,'sawtooth',.07,50);
 else if(k==='item')[660,880,1320].forEach((f,i)=>setTimeout(()=>tone(f,.12,'triangle',.06),i*80));
 else if(k==='evo')[392,523,659,784,1046,1318].forEach((f,i)=>setTimeout(()=>tone(f,.18,'triangle',.06),i*60));
 else if(k==='holy')[880,1175,1568].forEach((f,i)=>setTimeout(()=>tone(f,.2,'sine',.03),i*35));
 else if(k==='shield')tone(330,.14,'triangle',.035,820);
 else if(k==='heal')[523,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.2,'sine',.026),i*60));
}

// ================= DATA =================
// Permanent upgrades have no maximum level: the price grows exponentially while the bonus grows
// linearly. Speed, crit, cooldown and defence approach a ceiling so the game stays playable.
const soft=(l,top,half)=>top*l/(l+half),pc=v=>(v*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
const UPV={hp:l=>l*.1,dmg:l=>l*.06,xp:l=>l*.08,ouro:l=>l*.15,critd:l=>l*.1,reg:l=>l*.4,cd:l=>soft(l,.5,24),def:l=>soft(l,.75,30),crit:l=>soft(l,.6,29),spd:l=>soft(l,.6,9),ima:l=>l*.2,sorte:l=>l*.06,chefe:l=>l*.08,rev:l=>l};
const SHOP=[
 {id:'hp',ic:'ps:vitalidade',nome:'Vigor',desc:'Vida máxima',base:50,g:1.2},
 {id:'dmg',ic:'ps:forca',nome:'Poder',desc:'Dano de todas as magias',base:60,g:1.2},
 {id:'xp',ic:'ps:sorte',nome:'Sabedoria',desc:'Experiência ganha',base:70,g:1.22},
 {id:'ouro',ic:'x:ouro',nome:'Ganância',desc:'Ouro ganho',base:60,g:1.24},
 {id:'critd',ic:'sk:estocada',nome:'Golpe Letal',desc:'Dano crítico',base:80,g:1.2},
 {id:'crit',ic:'sk:florete',nome:'Precisão',desc:'Chance de crítico',base:80,g:1.22},
 {id:'chefe',ic:'sk:espadas',nome:'Caçador de Chefes',desc:'Dano contra chefes e elites',base:90,g:1.2},
 {id:'cd',ic:'ps:agilidade',nome:'Destreza',desc:'Recarga das magias',neg:1,base:100,g:1.24},
 {id:'def',ic:'ps:armadura',nome:'Couraça',desc:'Dano recebido',neg:1,base:80,g:1.22},
 {id:'reg',ic:'ps:regen',nome:'Regeneração',desc:'Vida por segundo',fmt:v=>v.toLocaleString('pt-BR',{maximumFractionDigits:1}),base:70,g:1.22},
 {id:'spd',ic:'ps:botas',nome:'Leveza',desc:'Velocidade',base:50,g:1.3},
 {id:'ima',ic:'ps:ima',nome:'Ímã',desc:'Alcance de coleta',base:40,g:1.25},
 {id:'sorte',ic:'sk:estrelas',nome:'Fortuna',desc:'Sorte para itens raros',base:100,g:1.24},
 {id:'rev',ic:'x:cura',nome:'Segunda Chance',desc:'Renascer com 50% da vida',fmt:v=>v+'x',base:300,g:3},
];
for(const s of SHOP){s.custo=l=>{const v=s.base*Math.pow(s.g,l),k=v>=1e4?100:v>=1e3?10:5;return Math.round(v/k)*k};s.val=l=>l?(s.neg?'-':'+')+(s.fmt||pc)(UPV[s.id](l)):(s.fmt?s.fmt(0):'0%')}
const upv=id=>UPV[id](save.up[id]||0);
const CLASSES={
 espadachim:{nome:'Guerreiro',hp:160,spd:152,arma:'espada',armor:2,desc:'Espada, escudo e magias sagradas',jobs:['cavaleiro','paladino'],cor:'#5a9bff'},
 mago:{nome:'Mago',hp:90,spd:145,arma:'fogo',armor:0,desc:'Fogo, gelo, raio e arcano',jobs:['feiticeiro','arcanista'],cor:'#b47bff'},
 arqueiro:{nome:'Arqueiro',hp:115,spd:168,arma:'flecha',armor:0,desc:'Flechas, vento e armadilhas',jobs:['cacador','patrulheiro'],cor:'#6fe07a'},
 novico:{nome:'Noviço',hp:125,spd:150,arma:'aura',armor:1,regen:.8,desc:'Luz sagrada, anjo e cura',jobs:['sacerdote','monge'],cor:'#ffd34a'},
 lanceiro:{nome:'Lanceiro',hp:145,spd:155,arma:'lancada',armor:2,desc:'Lança, dardos e salto do dragão',jobs:['dragao','berserker'],cor:'#4fd0c0'},
 duelista:{nome:'Duelista',hp:120,spd:172,arma:'florete',armor:1,desc:'Estocadas rápidas e lâminas elegantes',jobs:['mestre','real'],cor:'#ff7aa0'},
};
const CLASS_SK={espadachim:['espada','laminas','impacto','estocada','escudo','circulo','ira','redemoinho','espadas','martelo','grito'],mago:['fogo','esferas','raio','gelo','lancagelo','anelfogo','buraconegro','corrente'],arqueiro:['flecha','chuva','perfurante','armadilha','explosiva','espectral','tornado'],novico:['aura','orbe','luz','cura','anjo','estrelas','barreira'],lanceiro:['lancada','giro','dardos','salto','trovao'],duelista:['florete','rajadaesp','cortex','fantasmas','petalas']};
const JOBS={
 cavaleiro:{nome:'Cavaleiro',desc:'+40% vida e +2 armadura. Nova habilidade: Brandir Lança',fx:p=>{p.maxHpMul+=.4;p.armor+=2},arma:'lanca'},
 paladino:{nome:'Paladino',desc:'+20% dano e +1 vida/s. Nova habilidade: Cruz Sagrada',fx:p=>{p.dmgMul+=.2;p.regen+=1},arma:'cruz'},
 feiticeiro:{nome:'Feiticeiro',desc:'+30% dano. Nova habilidade: Chuva de Meteoros',fx:p=>{p.dmgMul+=.3},arma:'meteoro'},
 arcanista:{nome:'Arcanista',desc:'-15% recarga. Nova habilidade: Mísseis Arcanos',fx:p=>{p.cdMul*=.85},arma:'misseis'},
 cacador:{nome:'Caçador',desc:'+20% dano. Nova habilidade: Falcão',fx:p=>{p.dmgMul+=.2},arma:'falcao'},
 patrulheiro:{nome:'Patrulheiro',desc:'+15% velocidade e -10% recarga. Nova habilidade: Rajada',fx:p=>{p.spdMul+=.15;p.cdMul*=.9},arma:'rajada'},
 sacerdote:{nome:'Sacerdote',desc:'+2 vida/s e +30% vida. Nova habilidade: Exorcismo',fx:p=>{p.regen+=2;p.maxHpMul+=.3},arma:'exorcismo'},
 dragao:{nome:'Cavaleiro Dragão',desc:'+30% vida e +20% dano. Nova habilidade: Sopro do Dragão',fx:p=>{p.maxHpMul+=.3;p.dmgMul+=.2},arma:'sopro'},
 berserker:{nome:'Berserker',desc:'+35% dano e +10% velocidade. Nova habilidade: Fúria Selvagem',fx:p=>{p.dmgMul+=.35;p.spdMul+=.1},arma:'furia'},
 mestre:{nome:'Mestre Esgrimista',desc:'+15% crítico e -10% recarga. Nova habilidade: Mil Estocadas',fx:p=>{p.crit+=.15;p.cdMul*=.9},arma:'mil'},
 real:{nome:'Lâmina Real',desc:'+25% dano e +20% vida. Nova habilidade: Onda Real',fx:p=>{p.dmgMul+=.25;p.maxHpMul+=.2},arma:'onda'},
 monge:{nome:'Monge',desc:'+25% dano e +10% velocidade. Nova habilidade: Punhos de Chi',fx:p=>{p.dmgMul+=.25;p.spdMul+=.1},arma:'chi'},
};
const WMAX=8;
const SK={
 espada:{nome:'Corte Crescente',cor:'#6fb0ff',desc:'Golpe em arco à frente (nv 4: atrás também)',cd:l=>.95-l*.045},
 laminas:{nome:'Lâminas Espectrais',cor:'#9fd6ff',desc:'Espadas fantasmas giram ao seu redor',cd:()=>0,loop:true},
 impacto:{nome:'Impacto Sísmico',cor:'#ffa040',desc:'Golpe no chão que empurra todos em volta',cd:l=>2.4-l*.1},
 estocada:{nome:'Estocada Relâmpago',cor:'#ffd84a',desc:'Lança de luz que atravessa em linha reta',cd:l=>1.3-l*.05},
 lanca:{nome:'Brandir Lança',cor:'#ffc23a',desc:'Varredura gigante em cone à frente',cd:l=>2.2-l*.08},
 cruz:{nome:'Cruz Sagrada',cor:'#ffe680',desc:'Explosão em cruz de luz ao seu redor',cd:l=>2.6-l*.1},
 fogo:{nome:'Bola de Fogo',cor:'#ff7a2e',desc:'Projétil que explode em área',cd:l=>1.3-l*.06},
 esferas:{nome:'Esferas Flamejantes',cor:'#ffa53a',desc:'Bolas de fogo giram ao seu redor',cd:()=>0,loop:true},
 raio:{nome:'Raio',cor:'#7fc8ff',desc:'Raios caem em inimigos na tela',cd:l=>1.8-l*.1},
 gelo:{nome:'Nova Glacial',cor:'#5fe6ff',desc:'Vórtice de gelo que fere e congela',cd:l=>2.8-l*.12},
 meteoro:{nome:'Chuva de Meteoros',cor:'#ff5a2e',desc:'Meteoros caem sobre os inimigos',cd:l=>3-l*.15},
 misseis:{nome:'Mísseis Arcanos',cor:'#c27bff',desc:'Mísseis de energia teleguiados',cd:l=>1.2-l*.05},
 flecha:{nome:'Flechas',cor:'#7fe85a',desc:'Flechas rápidas que perfuram',cd:l=>.85-l*.04},
 chuva:{nome:'Chuva de Flechas',cor:'#b4ff6a',desc:'Flechas caem do céu numa área',cd:l=>2.6-l*.12},
 perfurante:{nome:'Flecha Perfurante',cor:'#5affc8',desc:'Flecha gigante que atravessa tudo',cd:l=>2-l*.08},
 armadilha:{nome:'Runa Explosiva',cor:'#dcff4a',desc:'Runas no chão explodem quando pisadas',cd:l=>1.8-l*.08},
 falcao:{nome:'Falcão',cor:'#ffc46a',desc:'Seu falcão mergulha nos inimigos',cd:l=>1.4-l*.06,loop:true},
 rajada:{nome:'Rajada',cor:'#9cff5a',desc:'Leque de flechas à frente',cd:l=>1.6-l*.06},
 aura:{nome:'Aura Sagrada',cor:'#ffd84a',desc:'Dano contínuo ao seu redor',cd:()=>.5},
 orbe:{nome:'Orbes de Luz',cor:'#fff0a0',desc:'Orbes de luz giram ao seu redor',cd:()=>0,loop:true},
 luz:{nome:'Luz Divina',cor:'#fff3b8',desc:'Pilar de luz no inimigo mais forte',cd:l=>1.5-l*.07},
 cura:{nome:'Cura',cor:'#6dff8e',desc:'Cura você e fere inimigos em volta',cd:l=>5-l*.25},
 exorcismo:{nome:'Exorcismo',cor:'#ffe680',desc:'Campo sagrado que queima inimigos',cd:l=>6-l*.3},
 chi:{nome:'Punhos de Chi',cor:'#ff9a3a',desc:'Socos rápidos nos inimigos próximos',cd:l=>.38-l*.012},
 escudo:{nome:'Escudo Sagrado',cor:'#ffd86a',desc:'Arremessa um escudo que ricocheteia entre inimigos e volta',cd:l=>2.1-l*.08},
 circulo:{nome:'Círculo de Cura',cor:'#8dffb4',desc:'Círculo sagrado no chão: cura você e queima inimigos',cd:l=>6.4-l*.25},
 ira:{nome:'Ira Divina',cor:'#fff0a0',desc:'Pilares de luz caem sobre os grupos de inimigos',cd:l=>3.2-l*.13},
 redemoinho:{nome:'Redemoinho de Aço',cor:'#9fd0ff',desc:'Gira a espada e corta tudo em volta várias vezes',cd:l=>3.8-l*.16},
 espadas:{nome:'Espadas Celestiais',cor:'#bfe8ff',desc:'Espadas de luz caem do céu nos grupos de inimigos',cd:l=>2.9-l*.12},
 martelo:{nome:'Martelo da Justiça',cor:'#ffc86a',desc:'Martelos sagrados voam para fora e voltam',cd:l=>2.6-l*.1},
 grito:{nome:'Grito de Guerra',cor:'#ff7a5a',desc:'Onda que atordoa em volta e dá fúria: +30% de dano',cd:l=>9-l*.4},
 lancada:{nome:'Lançada',cor:'#7fe8d8',desc:'Estocada longa que atravessa a fila de inimigos (nv 4: frente e trás)',cd:l=>1.05-l*.05},
 giro:{nome:'Giro de Lança',cor:'#bff4ff',desc:'Gira a lança e acerta tudo em volta',cd:l=>2.6-l*.11},
 dardos:{nome:'Dardos',cor:'#e0c890',desc:'Arremessa dardos que atravessam inimigos',cd:l=>1.5-l*.06},
 salto:{nome:'Salto do Dragão',cor:'#ffb347',desc:'Uma lança gigante despenca no maior grupo e atordoa',cd:l=>4.2-l*.18},
 trovao:{nome:'Lanças Trovejantes',cor:'#bfe6ff',desc:'Raios caem sobre os grupos perto de você',cd:l=>3-l*.12},
 sopro:{nome:'Sopro do Dragão',cor:'#ff7a2e',desc:'Cone de fogo à frente',cd:l=>2.6-l*.1},
 furia:{nome:'Fúria Selvagem',cor:'#ff4a3a',desc:'Garras de fúria rasgam tudo em volta',cd:l=>2.2-l*.09},
 florete:{nome:'Estocada Rápida',cor:'#ffd0e0',desc:'Estocadas velozes no inimigo mais próximo',cd:l=>.5-l*.02},
 rajadaesp:{nome:'Rajada de Estocadas',cor:'#ff9ac0',desc:'Sequência de estocadas em leque',cd:l=>1.9-l*.08},
 cortex:{nome:'Corte em X',cor:'#ffe0a0',desc:'Corte cruzado devastador no inimigo mais forte',cd:l=>2.4-l*.1},
 fantasmas:{nome:'Lâminas Fantasmas',cor:'#e0b0ff',desc:'Floretes espectrais atacam inimigos pela tela',cd:l=>1.6-l*.06},
 petalas:{nome:'Tempestade de Pétalas',cor:'#ff8ab0',desc:'Pétalas cortantes giram ao seu redor',cd:()=>0,loop:true},
 mil:{nome:'Mil Estocadas',cor:'#ffe8f0',desc:'Explosão de estocadas à frente',cd:l=>2.8-l*.12},
 onda:{nome:'Onda Real',cor:'#ffd24a',desc:'Lâmina de luz dourada que avança atravessando tudo',cd:l=>2.2-l*.09},
 lancagelo:{nome:'Lança de Gelo',cor:'#8fe8ff',desc:'Lança de gelo que atravessa, congela e cria cristais',cd:l=>1.7-l*.07},
 anelfogo:{nome:'Anel de Fogo',cor:'#ff8a3a',desc:'Anel de chamas que se espalha a partir de você',cd:l=>3.4-l*.14},
 buraconegro:{nome:'Buraco Negro',cor:'#a06aff',desc:'Vórtice que puxa os inimigos e explode',cd:l=>6.5-l*.28},
 corrente:{nome:'Corrente de Raios',cor:'#9fd8ff',desc:'Raio que salta de inimigo em inimigo',cd:l=>2-l*.08},
 explosiva:{nome:'Flecha Explosiva',cor:'#ff9a3a',desc:'Flecha de fogo que explode em área',cd:l=>1.9-l*.08},
 espectral:{nome:'Flechas Espectrais',cor:'#7fffe8',desc:'Flechas fantasmas que perseguem os inimigos',cd:l=>1.6-l*.06},
 tornado:{nome:'Tornado',cor:'#c8ffd0',desc:'Tornado que avança, puxa e corta os inimigos',cd:l=>4.4-l*.18},
 anjo:{nome:'Anjo Guardião',cor:'#fff3b0',desc:'Um anjo voa com você e dispara raios de luz',cd:l=>1.1-l*.05,loop:true},
 estrelas:{nome:'Chuva de Estrelas',cor:'#ffd8f0',desc:'Estrelas cadentes caem sobre os grupos',cd:l=>2.8-l*.12},
 barreira:{nome:'Barreira Sagrada',cor:'#bfe8ff',desc:'Bolha que absorve dano e explode empurrando tudo',cd:l=>9-l*.4},
};
const EVO={espada:{p:'forca',nome:'Lâmina Sagrada',desc:'Golpes em 4 direções, +60% dano'},laminas:{p:'vitalidade',nome:'Tempestade de Lâminas',desc:'+3 lâminas, +40% dano'},
 impacto:{p:'armadura',nome:'Terremoto',desc:'Área 50% maior e atordoa'},estocada:{p:'agilidade',nome:'Estocada Tripla',desc:'3 lanças de luz em leque'},
 fogo:{p:'agilidade',nome:'Chama Infernal',desc:'+2 projéteis, explosão 60% maior'},esferas:{p:'ima',nome:'Anel Solar',desc:'+2 esferas, +50% dano'},
 raio:{p:'sorte',nome:'Tempestade',desc:'+3 raios, +30% dano'},gelo:{p:'armadura',nome:'Nevasca',desc:'Área 50% maior, congela mais'},
 flecha:{p:'botas',nome:'Disparo Múltiplo',desc:'+3 flechas, +3 perfurações'},chuva:{p:'sorte',nome:'Tempestade de Flechas',desc:'Área 50% maior e dura mais'},
 perfurante:{p:'forca',nome:'Flecha Celestial',desc:'3 flechas, +60% dano'},armadilha:{p:'ima',nome:'Campo Minado',desc:'Dobro de runas, explosão maior'},
 aura:{p:'regen',nome:'Santuário',desc:'Área 40% maior e cura ao causar dano'},orbe:{p:'ima',nome:'Constelação',desc:'+2 orbes, +50% dano'},
 luz:{p:'forca',nome:'Julgamento',desc:'3 pilares de luz, +30% dano'},cura:{p:'vitalidade',nome:'Bênção Divina',desc:'Cura dobrada, área 40% maior'},
 escudo:{p:'armadura',nome:'Égide',desc:'2 escudos, +2 ricochetes, atordoa mais'},circulo:{p:'regen',nome:'Graça Divina',desc:'Círculo 35% maior e cura dobrada'},ira:{p:'sorte',nome:'Fúria Celestial',desc:'+3 pilares, +40% dano'},
 lancada:{p:'forca',nome:'Lança Celeste',desc:'Mais longa, 3 direções, +60% dano'},giro:{p:'armadura',nome:'Ciclone de Lanças',desc:'Área 40% maior, +60% dano'},dardos:{p:'agilidade',nome:'Chuva de Dardos',desc:'+3 dardos, +3 perfurações'},salto:{p:'vitalidade',nome:'Queda do Dragão',desc:'+2 quedas, +40% dano'},trovao:{p:'sorte',nome:'Tempestade de Lanças',desc:'+3 raios, +30% dano'},
 florete:{p:'agilidade',nome:'Florete Relâmpago',desc:'Ataca 2 inimigos, +40% dano'},rajadaesp:{p:'forca',nome:'Rajada Fatal',desc:'+4 estocadas, +30% dano'},cortex:{p:'sorte',nome:'Corte Duplo',desc:'Atinge 2 alvos, +50% dano'},fantasmas:{p:'ima',nome:'Legião de Lâminas',desc:'+3 lâminas, +30% dano'},petalas:{p:'vitalidade',nome:'Jardim de Rosas',desc:'+3 pétalas, +40% dano'},
 lancagelo:{p:'agilidade',nome:'Lança Glacial',desc:'3 lanças, +3 perfurações'},anelfogo:{p:'vitalidade',nome:'Inferno',desc:'2 anéis seguidos, +40% dano'},buraconegro:{p:'ima',nome:'Singularidade',desc:'Maior, puxa mais forte, +50% dano'},corrente:{p:'sorte',nome:'Tempestade Elétrica',desc:'+4 saltos, +30% dano'},
 explosiva:{p:'forca',nome:'Flecha Incendiária',desc:'Explosão 50% maior, +40% dano'},espectral:{p:'agilidade',nome:'Revoada Fantasma',desc:'+3 flechas, +30% dano'},tornado:{p:'botas',nome:'Furacão',desc:'Maior, dura mais, +40% dano'},
 anjo:{p:'sorte',nome:'Arcanjo',desc:'Dispara 2 raios, +40% dano'},estrelas:{p:'ima',nome:'Chuva Cósmica',desc:'+3 estrelas, +30% dano'},barreira:{p:'armadura',nome:'Fortaleza Divina',desc:'Barreira dobrada e onda maior'},
 redemoinho:{p:'botas',nome:'Tornado de Aço',desc:'Área 25% maior, gira mais tempo, +30% dano'},espadas:{p:'agilidade',nome:'Julgamento das Espadas',desc:'+3 espadas, +30% dano'},martelo:{p:'forca',nome:'Martelo Trovejante',desc:'+2 martelos, +30% dano'},grito:{p:'vitalidade',nome:'Brado Heroico',desc:'Fúria dura mais e dá +50% de dano'}};
const HOLYSRC={onda:1,anjo:1,estrelas:1,barreira:1,escudo:1,circulo:1,ira:1,espadas:1,martelo:1,cruz:1,luz:1,exorcismo:1,aura:1},UNDEAD={esqueleto:1,mumia:1,fantasma:1,cav:1};
const PASSIVES={
 forca:{nome:'Força',cor:'#ff5a4a',desc:'+10% dano',max:5,fx:p=>p.dmgMul+=.1},
 agilidade:{nome:'Agilidade',cor:'#2fd6b8',desc:'-7% recarga das habilidades',max:5,fx:p=>p.cdMul*=.93},
 vitalidade:{nome:'Vitalidade',cor:'#ff5a8a',desc:'+15% vida máxima',max:5,fx:p=>p.maxHpMul+=.15},
 botas:{nome:'Botas Ligeiras',cor:'#c88a52',desc:'+8% velocidade',max:5,fx:p=>p.spdMul+=.08},
 ima:{nome:'Ímã',cor:'#ff4a4a',desc:'+30% alcance de coleta',max:5,fx:p=>p.magMul+=.3},
 regen:{nome:'Regeneração',cor:'#4fd65a',desc:'+0,5 vida por segundo',max:5,fx:p=>p.regen+=.5},
 armadura:{nome:'Armadura',cor:'#8a9ab8',desc:'-1 de dano recebido',max:5,fx:p=>p.armor+=1},
 sorte:{nome:'Sabedoria',cor:'#f2b830',desc:'+20% experiência',max:5,fx:p=>p.xpMul+=.2},
};
const MAPS=[
 {nome:'Campos de Aldor',song:0,mult:1,loot:1,en:[['gota',0,'#7fe06a'],['abelha',40],['cogumelo',110],['lobo',230],['esqueleto',400],['golem',660,'#9a958a']]},
 {nome:'Dunas de Sarum',song:1,mult:1.4,loot:1.6,en:[['gota',0,'#ffc84a'],['escorpiao',40],['cacto',110],['mumia',230],['morcego',320,'#b0703a'],['golem',620,'#c8a868']]},
 {nome:'Cripta Esquecida',song:2,mult:1.9,loot:2.4,en:[['morcego',0],['esqueleto',40],['fantasma',110],['mumia',230],['golem',480,'#7d80a0'],['escorpiao',560,'#7a3ab0']]},
 {nome:'Pico Congelado',song:3,mult:2.5,loot:3.2,en:[['gota',0,'#9fe8ff'],['morcego',40,'#8fc8ff'],['lobo',110],['fantasma',230],['golem',400,'#9fd0ee'],['esqueleto',520]]}
];
const EBASE={gota:{hp:12,spd:55,dmg:8,r:12,xp:1},abelha:{hp:9,spd:108,dmg:6,r:10,xp:1},cogumelo:{hp:42,spd:46,dmg:12,r:14,xp:3},lobo:{hp:60,spd:92,dmg:14,r:14,xp:4},
 esqueleto:{hp:85,spd:70,dmg:16,r:14,xp:5},golem:{hp:290,spd:42,dmg:20,r:22,xp:12},escorpiao:{hp:20,spd:90,dmg:8,r:12,xp:1},cacto:{hp:55,spd:40,dmg:13,r:15,xp:3},
 mumia:{hp:80,spd:62,dmg:15,r:14,xp:5},morcego:{hp:10,spd:110,dmg:6,r:10,xp:1},fantasma:{hp:50,spd:84,dmg:12,r:14,xp:3}};
const MCOL={alfa:'#56618a',colo:'#7f766a',lich:'#7c58b0',gota:'#7fe06a',abelha:'#ffd23f',cogumelo:'#ff5a4a',lobo:'#a9acb8',esqueleto:'#efe8d8',golem:'#9a958a',escorpiao:'#d0603a',cacto:'#5ab85a',mumia:'#efe2c2',morcego:'#8a5ac8',fantasma:'#bfe8ff',rei:'#7fe06a',cav:'#6a4ab0',drag:'#e0483a'};
const BOSSES=[{nome:'Javali Alfa',hp:1600,col:'#8a5a30',r:34,spd:92,kind:'alfa',t:150,tier:-.5},
 {nome:'Rei Gosma',hp:3500,col:'#7fe06a',r:44,spd:62,kind:'rei',t:300,tier:0},
 {nome:'Colosso de Pedra',hp:7000,col:'#7f766a',r:46,spd:48,kind:'colo',t:450,tier:.5},
 {nome:'Cavaleiro Sombrio',hp:11000,col:'#3b3552',r:40,spd:72,kind:'cav',t:600,tier:1},
 {nome:'Olho Ancestral',hp:17000,col:'#4c2c74',r:40,spd:58,kind:'lich',t:750,tier:1.5},
 {nome:'Dragão Ancião',hp:26000,col:'#e0483a',r:50,spd:66,kind:'drag',t:900,tier:2}];
const BFINAL=BOSSES.length-1,BUNLOCK=3;

// ================= ITEMS =================
const SLOTS={arma:'Arma',armadura:'Armadura',elmo:'Elmo',acess1:'Acessório 1',acess2:'Acessório 2'};
const RARS=[{n:'Comum',c:'#b8c0d0',k:1,l:1,suf:'',des:5},{n:'Raro',c:'#4f9bff',k:1.6,l:2,suf:' Reforçado',des:15},{n:'Épico',c:'#b45cff',k:2.4,l:3,suf:' Rúnico',des:40},{n:'Lendário',c:'#ffa21a',k:3.5,l:4,suf:' de Aldor',des:100}];
const STATS={dmg:{n:'Dano',u:'%',b:5},cd:{n:'Recarga',u:'%',b:3},hp:{n:'Vida',u:'%',b:7},spd:{n:'Velocidade',u:'%',b:3},crit:{n:'Crítico',u:'%',b:2.5},arm:{n:'Armadura',u:'',b:1},reg:{n:'Regeneração',u:'/s',b:.3},ouro:{n:'Ouro',u:'%',b:6},xp:{n:'Experiência',u:'%',b:5},ima:{n:'Coleta',u:'%',b:10}};
const ISLOT={arma:{main:'dmg',nomes:['Lâmina','Cajado','Arco','Maça']},armadura:{main:'hp',nomes:['Cota','Manto','Couraça']},elmo:{main:'arm',nomes:['Elmo','Capuz','Tiara']},acess:{main:null,nomes:['Anel','Amuleto','Broche']}};
const REFCH=[100,100,90,80,70,60,50,40,30,20];
const pick=a=>a[Math.floor(Math.random()*a.length)];
function genItem(rar,slot){
 slot=slot||pick(['arma','armadura','elmo','acess']);const S=ISLOT[slot],R=RARS[rar],st={},keys=Object.keys(STATS);
 const main=S.main||pick(keys),lines=[main];while(lines.length<R.l){const k=pick(keys);if(!lines.includes(k))lines.push(k)}
 for(const k of lines){const v=STATS[k].b*R.k*(.8+Math.random()*.4)*(k===main?1.5:1);st[k]=k==='reg'?Math.round(v*10)/10:Math.max(1,Math.round(v))}
 return{id:save.nid++,slot,rar,nome:pick(S.nomes)+R.suf,st,ref:0};
}
function rollRar(w){let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){if((r-=w[i])<0)return i}return 0}
function lootW(base){const L=MAPS[G.map].loot*(G.endless?1.5:1)*(1+upv('sorte'));return[base[0]/L,base[1],base[2]*L,base[3]*L*L]}
function itVal(it,k){const v=it.st[k]*(1+it.ref*.1);return k==='reg'?Math.round(v*10)/10:Math.round(v)}
function itLine(it){return Object.keys(it.st).map(k=>STATS[k].n+' +'+itVal(it,k)+STATS[k].u).join(' · ')}
function findIt(id){return save.inv.find(i=>i.id===id)}
function eqTotals(){const t={};for(const sl in SLOTS){const it=findIt(save.eq[sl]);if(it)for(const k in it.st)t[k]=(t[k]||0)+itVal(it,k)}return t}
function isEq(id){return Object.values(save.eq).includes(id)}

// ================= CARDS & PETS =================
const CARDS={gota:['Gosma','hp',3],abelha:['Morcego Dourado','spd',2],cogumelo:['Cogumelo','reg',.2],lobo:['Javali','crit',1],esqueleto:['Lagarto Guerreiro','dmg',3],golem:['Ciclope','arm',1],
 escorpiao:['Serpente','crit',1],cacto:['Salamandra','arm',1],mumia:['Mímico','hp',4],morcego:['Morcego','ima',8],fantasma:['Olho Fantasma','cd',2],alfa:['Javali Alfa','spd',3],rei:['Rei Gosma','xp',8],colo:['Colosso de Pedra','arm',2],cav:['Cavaleiro Sombrio','dmg',6],lich:['Olho Ancestral','cd',3],drag:['Dragão Ancião','dmg',8]};
const CNEED=[0,1,3,6];
function cardLv(k){const n=save.cards[k]||0;return n>=6?3:n>=3?2:n>=1?1:0}
function cardTotals(){const t={};for(const k in CARDS){const l=cardLv(k);if(l){const[,st,v]=CARDS[k];t[st]=(t[st]||0)+v*l}}return t}
const PETS={gosmo:{nome:'Gosminho',desc:'Puxa cristais e moedas num raio grande ao redor dele',custo:350,type:'gota',col:'#ff9ed0'},
 lobinho:{nome:'Javalizinho',desc:'Ataca o inimigo mais próximo; o dano cresce com seu nível',custo:650,type:'lobo'},
 morceguinho:{nome:'Morceguinho',desc:'Cura 1 de vida a cada inimigo abatido perto de você',custo:550,type:'morcego',col:'#9a6ad8'}};

// ================= RUN =================
let G=null;
function newRun(cls){
 const c=CLASSES[cls];hash.clear();
 const p={x:0,y:0,r:13,cls,job:null,baseHp:c.hp*(1+upv('hp')),maxHpMul:1,maxHp:0,hp:0,
  spd:c.spd,spdMul:1+upv('spd'),dmgMul:1+upv('dmg'),cdMul:1-upv('cd'),magMul:1+upv('ima'),xpMul:1+upv('xp'),regen:(c.regen||0)+upv('reg'),armor:c.armor,crit:.08+upv('crit'),critD:2+upv('critd'),dr:upv('def'),bossMul:1+upv('chefe'),goldMul:0,
  inv:0,fx:1,fy:0,face:1,lv:1,xp:0,next:5,weapons:{},passives:{},revives:save.up.rev,moving:false,anim:0};
 const T=eqTotals(),CT=cardTotals();for(const k in CT)T[k]=(T[k]||0)+CT[k];
 p.dmgMul+=(T.dmg||0)/100;p.cdMul*=1-Math.min(60,T.cd||0)/100;p.maxHpMul+=(T.hp||0)/100;p.spdMul+=(T.spd||0)/100;p.crit+=(T.crit||0)/100;p.armor+=T.arm||0;p.regen+=T.reg||0;p.xpMul+=(T.xp||0)/100;p.magMul+=(T.ima||0)/100;p.goldMul=(T.ouro||0)/100;
 p.maxHp=Math.round(p.baseHp*p.maxHpMul);p.hp=p.maxHp;
 G={map:save.map,p,t:0,enemies:[],proj:[],eproj:[],gems:[],items:[],fx:[],nums:[],parts:[],zones:[],traps:[],meteors:[],shields:[],smites:[],rings:[],angel:null,falcon:null,orbA:{},
  kills:0,gold:0,spawnAcc:0,bossIdx:0,boss:null,over:false,paused:false,modal:null,queue:[],eliteT:45,
  pet:save.pet&&save.pets[save.pet]?{id:save.pet,x:-30,y:10,ph:0,cd:0,face:1}:null,cards:[],
  hint:save.runs<3?8:0,magT:0,hurt:0,shake:0,flash:0,banner:null,swarm:60,dmgBy:{},loot:[],showDmg:false,endless:false,won:false,nextBoss:0,cycle:0};
 addWeapon(c.arma);save.runs=(save.runs||0)+1;persist();clearRun();
 hideAll();for(const b of['pb','sb','db','mb','ab','gb'])$(b).style.display='block';syncBtns();AIP=[0,0];$('db').classList.remove('on');
 banner(MAPS[G.map].nome);
}
function recalcHp(){const p=G.p,o=p.maxHp;p.maxHp=Math.round(p.baseHp*p.maxHpMul);p.hp=Math.min(p.maxHp,p.hp+Math.max(0,p.maxHp-o))}
function addWeapon(id){const p=G.p;if(p.weapons[id])p.weapons[id].lv=Math.min(WMAX,p.weapons[id].lv+1);else p.weapons[id]={lv:1,cd:.3,cdMax:1,evo:false}}
function banner(t){G.banner={t,life:2.6,max:2.6}}
function wName(id){if(id==='pet')return G&&G.pet?PETS[G.pet.id].nome:'Pet';const w=G&&G.p.weapons[id];return w&&w.evo?EVO[id].nome:SK[id].nome}
function wCol(id){return SK[id]?SK[id].cor:'#d0a070'}

// ================= PERFORMANCE =================
let PQ=1;// adaptive effects quality 0.3..1 (lowered automatically when frames drop)
function cDead(a){let j=0;for(let i=0;i<a.length;i++){const x=a[i];if(!x.dead)a[j++]=x}a.length=j}
function cLife(a){let j=0;for(let i=0;i<a.length;i++){const x=a[i];if(x.life>0)a[j++]=x}a.length=j}
function cGot(a){let j=0;for(let i=0;i<a.length;i++){const x=a[i];if(!x.got)a[j++]=x}a.length=j}
// ================= SPATIAL HASH =================
const CELL=64,hash=new Map();
function buildHash(){if(hash.size>3000)hash.clear();else for(const a of hash.values())a.length=0;for(const e of G.enemies){if(e.dead)continue;const k=Math.floor(e.x/CELL)*100003+Math.floor(e.y/CELL);let a=hash.get(k);if(!a){a=[];hash.set(k,a)}a.push(e)}}
function near(x,y,r,cb){const m=r+52,x0=Math.floor((x-m)/CELL),x1=Math.floor((x+m)/CELL),y0=Math.floor((y-m)/CELL),y1=Math.floor((y+m)/CELL);
 for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++){const a=hash.get(cx*100003+cy);if(a)for(const e of a)if(!e.dead)cb(e)}}
function inView(e){const p=G.p;return Math.abs(e.x-p.x)<VW+20&&Math.abs(e.y-p.y)<VH+20}
function sortedTargets(){const p=G.p;return G.enemies.filter(e=>!e.dead&&inView(e)).map(e=>[e,(e.x-p.x)**2+(e.y-p.y)**2]).sort((a,b)=>a[1]-b[1]).map(a=>a[0])}
function aimAngle(R,arc){const p=G.p;R=R||400;arc=arc||.6;const c=[];near(p.x,p.y,R,e=>{const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);if(d<R+e.r)c.push([Math.atan2(dy,dx),d,e])});
 if(!c.length){let best=null,bd=1e12;for(const e of G.enemies){if(e.dead)continue;const d=(e.x-p.x)**2+(e.y-p.y)**2;if(d<bd){bd=d;best=e}}return best&&bd<R*R*2.3?Math.atan2(best.y-p.y,best.x-p.x):Math.atan2(p.fy,p.fx)}
 const cand=c.length>20?c.slice().sort((a,b)=>a[1]-b[1]).slice(0,12):c;let ba=cand[0][0],bs=-1;
 for(const[a]of cand){let s=0;for(const[b,d,e]of c){let da=b-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<arc)s+=(e.boss?5:e.elite?2.5:1)*(1.7-d/R)}if(s>bs){bs=s;ba=a}}return ba}
function clusterPoints(n,rad){const pool=[];for(const e of G.enemies)if(!e.dead&&inView(e))pool.push(e);if(!pool.length)return[];
 const S=pool.length>48?shuffle(pool).slice(0,48):pool,r2=rad*rad;
 const sc=S.map(e=>{let k=0;near(e.x,e.y,rad,o=>{if((o.x-e.x)**2+(o.y-e.y)**2<r2)k+=o.boss?8:o.elite?3:1});return{x:e.x,y:e.y,k,e}}).sort((a,b)=>b.k-a.k);
 const out=[],m2=(rad*1.3)**2;for(const s of sc){if(out.length>=n)break;if(out.every(o=>(o.x-s.x)**2+(o.y-s.y)**2>m2))out.push(s)}
 for(let i=0;out.length<n&&i<sc.length;i++)if(!out.includes(sc[i]))out.push(sc[i]);return out}

// ================= COMBAT =================
function addNum(x,y,v,crit,kind){if(G.nums.length>70)G.nums.shift();G.nums.push({x:x+(Math.random()-.5)*16,y,v,crit,kind,vy:-70-Math.random()*30,life:.9,max:.9})}
function part(o){const p=G.p;if(Math.abs(o.x-p.x)>VW+90||Math.abs(o.y-p.y)>VH+110)return;const cap=Math.max(100,(LOW?150:440)*PQ);if(G.parts.length>=cap){if(Math.random()<.6)return;G.parts.splice(0,G.parts.length-cap+24)}G.parts.push(o)}
function sparks(x,y,col,n,sp,dir){if(LOW)n=Math.ceil(n/2);for(let i=0;i<n;i++){const a=dir!=null?dir+(Math.random()-.5)*1.5:Math.random()*6.283,s=(sp||220)*(.4+Math.random()*.8);part({k:'spark',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.32,max:.32,col,w:2})}}
function shards(x,y,col,n,sp){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(sp||130)*(.4+Math.random()*.9);part({k:'shard',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.55,max:.55,col,r:2+Math.random()*3,rot:Math.random()*6,vr:(Math.random()-.5)*14})}}
function puff(x,y,col,r,life){part({k:'puff',x,y,vx:0,vy:0,life:life||.35,max:life||.35,col,r})}
function stars(x,y,col,n,sp){if(LOW)n=Math.ceil(n/2);for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(sp||90)*(.3+Math.random()*.8);part({k:'star',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,life:.45,max:.45,col,r:3+Math.random()*3})}}
function motes(x,y,R,col,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*R;part({k:'mote',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d*.6,vx:(Math.random()-.5)*10,vy:-30-Math.random()*40,life:.9,max:.9,col,r:3+Math.random()*2})}}
function hitEnemy(e,d,kx,ky,kb,src){
 if(e.dead)return;const holy=HOLYSRC[src]&&UNDEAD[e.boss?e.kind:e.type];if(holy)d*=1.5;if(G.p.rage>0)d*=G.p.rageK||1.3;if(e.boss||e.elite)d*=G.p.bossMul||1;const crit=Math.random()<G.p.crit,v=Math.max(1,Math.round(d*G.p.dmgMul*(crit?G.p.critD||2:1)));
 if(src)G.dmgBy[src]=(G.dmgBy[src]||0)+Math.min(v,Math.max(0,e.hp));
 e.hp-=v;e.flash=.06;if(kb&&!e.boss){const m=e.elite?.4:1;e.vx+=kx*kb*m;e.vy+=ky*kb*m}
 if(crit||Math.random()<.55)addNum(e.x,e.y-e.r-8,v,crit,holy?'holy':null);
 if(Math.random()<(LOW?.15:.35))sparks(e.x,e.y,crit?'#ffd24a':'#fff2c8',crit?4:2,220,(kx||ky)?Math.atan2(ky,kx):null);if(crit&&!LOW&&Math.random()<.25)fxs('fx3',e.x,e.y-4,{s:.3,rot:Math.random()*6,life:.2,max:.2});
 sfx('hit');
 if(e.hp<=0)killEnemy(e);
}
function killEnemy(e){
 e.dead=true;G.kills++;
 {const ck=e.boss?e.kind:e.type,ch=e.boss?.4:e.elite?.06:.00025;if(CARDS[ck]&&Math.random()<ch)G.items.push({x:e.x+10,y:e.y-10,k:'card',ct:ck})}
 if(G.pet&&G.pet.id==='morceguinho'&&Math.hypot(e.x-G.p.x,e.y-G.p.y)<220)G.p.hp=Math.min(G.p.maxHp,G.p.hp+1);
 const col=e.col||MCOL[e.boss?e.kind:e.type]||'#fff';
 shards(e.x,e.y,col,e.boss?30:e.elite?12:4,e.boss?260:140);puff(e.x,e.y,col,e.r*2.4,.3);
 if(Math.random()<.5)part({k:'soul',x:e.x,y:e.y,vx:0,vy:-40,life:.6,max:.6,col:'#bfe6ff',r:6});
 if(e.boss){
  G.shake=.7;G.flash=.6;sfx('boom');G.items.push({x:e.x,y:e.y,k:'bau'});
  const n=G.endless?3:2;for(let i=0;i<n;i++)G.items.push({x:e.x+(i-1)*34,y:e.y+28,k:'equip',rar:rollRar(lootW([0,40,45,15]))});
  for(let i=0;i<12;i++)G.items.push({x:e.x+(Math.random()-.5)*110,y:e.y+(Math.random()-.5)*110,k:'moeda',v:5});
  G.fx.push({k:'boom',x:e.x,y:e.y,R:160,life:.7,max:.7,col:'#ffe28a'});sparks(e.x,e.y,'#ffd24a',30,420);
  G.boss=null;banner('MVP!  '+e.nome);
  if(e.bi===BFINAL&&!G.won){G.won=true;setTimeout(()=>{if(G&&!G.over){G.modal='win';$('win').classList.add('on')}},1300)}
  if(e.bi===BUNLOCK&&!G.endless&&save.maxMap<G.map+1&&G.map<MAPS.length-1){save.maxMap=G.map+1;persist();setTimeout(()=>G&&banner('Novo mapa liberado!'),2700)}
  return;
 }
 dropGem(e.x,e.y,Math.max(1,Math.round(e.xp*(1+G.t/900))));
 if(e.elite){G.items.push({x:e.x,y:e.y,k:'equip',rar:rollRar(lootW([60,30,9,1]))});G.items.push({x:e.x+14,y:e.y,k:'moeda',v:5});G.fx.push({k:'boom',x:e.x,y:e.y,R:70,life:.4,max:.4,col:'#ffd24a'})}
 const r=Math.random();
 if(r<.04)G.items.push({x:e.x,y:e.y,k:'moeda',v:1+Math.floor(Math.random()*3)});
 else if(r<.048)G.items.push({x:e.x,y:e.y,k:'carne'});
 else if(r<.0488)G.items.push({x:e.x,y:e.y,k:'ima'});
}
function dropGem(x,y,v){if(G.gems.length>170){let b=G.gems[0],bd=1e12;for(let i=0;i<12;i++){const g=G.gems[Math.floor(Math.random()*G.gems.length)],d=(g.x-x)**2+(g.y-y)**2;if(d<bd){bd=d;b=g}}b.v+=v;return}G.gems.push({x,y,v,mag:false,tw:Math.random()*6})}
function hurtPlayer(raw){
 const p=G.p;if(p.inv>0||G.over)return;let v=Math.max(1,Math.round((raw-p.armor)*(1-(p.dr||0))));
 if(p.barrier>0){const ab=Math.min(p.barrier,v);p.barrier-=ab;v-=ab;G.fx.push({k:'bhit',x:p.x,y:p.y,life:.25,max:.25});if(p.barrier<=0)barrierPop();if(v<=0){p.inv=.3;return}}
 p.hp-=v;p.inv=.45;G.hurt=.25;G.shake=Math.max(G.shake,.15);addNum(p.x,p.y-48,v,false,'hurt');sfx('hurt');
 if(p.hp<=0){
  if(p.revives>0){p.revives--;p.hp=p.maxHp*.5;p.inv=2.5;banner('Segunda chance!');G.flash=.5;
   near(p.x,p.y,260,e=>{if(!e.boss)hitEnemy(e,9999/G.p.dmgMul,0,0,0,null)});G.fx.push({k:'ring',x:p.x,y:p.y,R:260,life:.5,max:.5,col:'#ffffff'});}
  else endRun();
 }
}
function barrierPop(){const p=G.p;p.barrier=0;p.barT=0;G.fx.push({k:'ring',x:p.x,y:p.y,R:p.barR||120,life:.5,max:.5,col:'#bfe8ff'});G.fx.push({k:'boom',x:p.x,y:p.y,R:(p.barR||120)*.35,life:.3,max:.3,col:'#9fd8ff'});stars(p.x,p.y,'#e8f6ff',5,160);fxs('fx12',p.x,p.y-24,{s:.9,life:.45,max:.45,tint:'#9fd8ff'});sfx('holy');
 near(p.x,p.y,p.barR||120,e=>{const d=Math.hypot(e.x-p.x,e.y-p.y)||1;if(d<(p.barR||120)+e.r)hitEnemy(e,p.barD||30,(e.x-p.x)/d,(e.y-p.y)/d,240,'barreira')})}
const FL=['xflame1','xflame2','xflame3'];
function sprp(n,x,y,o){if(LOW&&!(o&&o.must))return;part(Object.assign({k:'sprp',n,x,y,vx:0,vy:0,life:.4,max:.4,s:1,rot:0},o||{}))}
function flame(x,y,s,vy,life){sprp(FL[Math.floor(Math.random()*3)],x,y,{vx:(Math.random()-.5)*30,vy:vy==null?-40-Math.random()*40:vy,life:life||.38,max:life||.38,s:s||.8,loop:1})}
function fxs(n,x,y,o){if(LOW&&o&&o.opt)return;G.fx.push(Object.assign({k:'spr',n,x,y,s:1,rot:0,life:.4,max:.4},o||{}))}
function lineHit(x,y,a,L,w,dmg,src,kb){const ux=Math.cos(a),uy=Math.sin(a);near(x+ux*L/2,y+uy*L/2,L/2+24,e=>{const rx=e.x-x,ry=e.y-y,t=rx*ux+ry*uy;if(t<-e.r||t>L+e.r)return;if(Math.abs(rx*uy-ry*ux)<w+e.r)hitEnemy(e,dmg,ux,uy,kb||0,src)})}
function proj(o){G.proj.push(Object.assign({hit:new Set(),pierce:0,aoe:0,life:2,trail:[]},o))}
function hitArea(x,y,R,dmg,src,kb,slow){near(x,y,R,e=>{const d=Math.hypot(e.x-x,e.y-y)||1;if(d<R+e.r){if(slow)e.slow=Math.max(e.slow,slow);hitEnemy(e,dmg,(e.x-x)/d,(e.y-y)/d,kb||0,src)}})}

// ================= SKILLS =================
const FIRE={
 espada(w){const l=w.lv,p=G.p,ev=w.evo,R=(88+l*8)*(ev?1.2:1),dmg=(26+l*10)*(ev?1.6:1),a0=aimAngle(R,1.2);
  const dirs=ev?[0,1,2,3].map(i=>a0+i*Math.PI/2):l>=4?[a0,a0+Math.PI]:[a0];
  for(const a of dirs){G.fx.push({k:'slash',x:p.x,y:p.y,a,R,life:.24,max:.24,col:ev?'#ffd24a':'#7fc0ff'});fxs('fx4',p.x+Math.cos(a)*R*.45,p.y-4+Math.sin(a)*R*.45,{s:R/80,rot:a,life:.24,max:.24,opt:1});if(!LOW)for(let i=0;i<2;i++){const aa=a+(Math.random()-.5)*2.2;stars(p.x+Math.cos(aa)*R*.85,p.y+Math.sin(aa)*R*.85,ev?'#fff0a0':'#dff0ff',1,50)}
   near(p.x,p.y,R,e=>{const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d>R+e.r)return;let da=Math.atan2(dy,dx)-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<1.35||d<e.r+p.r+14)hitEnemy(e,dmg,dx/d,dy/d,140,'espada')})}},
 impacto(w){const l=w.lv,p=G.p,ev=w.evo,R=(85+l*8)*(ev?1.5:1);const cracks=[];for(let i=0;i<9;i++)cracks.push(Math.random()*6.283);
  G.fx.push({k:'quake',x:p.x,y:p.y+8,R,life:.55,max:.55,cracks});fxs('fx8',p.x,p.y-20,{s:R/120,life:.5,max:.5});fxs('fx13',p.x,p.y+4,{s:R/90,life:.45,max:.45,opt:1});G.shake=Math.max(G.shake,.22);shards(p.x,p.y+8,'#c9a06a',10,260);sfx('boom');
  hitArea(p.x,p.y,R,24+l*9,'impacto',220,ev?1.2:0)},
 estocada(w){const l=w.lv,p=G.p,ev=w.evo,L=130+l*12,dmg=32+l*12,a0=aimAngle(L,.22),dirs=ev?[a0-.38,a0,a0+.38]:[a0];
  for(const a of dirs){const ux=Math.cos(a),uy=Math.sin(a);G.fx.push({k:'lance',x:p.x,y:p.y,a,L,life:.26,max:.26,col:'#ffd84a'});fxs('fx5',p.x+ux*L*.6,p.y+uy*L*.6,{s:L/150,rot:a+.6,life:.22,max:.22,opt:1});
   near(p.x+ux*L/2,p.y+uy*L/2,L/2+20,e=>{const rx=e.x-p.x,ry=e.y-p.y,t=rx*ux+ry*uy;if(t<-e.r||t>L+e.r)return;if(Math.abs(rx*uy-ry*ux)<14+e.r)hitEnemy(e,dmg,ux,uy,120,'estocada')})}},
 lanca(w){const l=w.lv,p=G.p,R=140+l*10,a0=aimAngle(R,1.2);G.fx.push({k:'sweep',x:p.x,y:p.y,a:a0,R,life:.38,max:.38,col:'#ffc23a'});fxs('fx6',p.x+Math.cos(a0)*R*.5,p.y+Math.sin(a0)*R*.5,{s:R/110,rot:a0,life:.3,max:.3});
  near(p.x,p.y,R,e=>{const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d>R+e.r)return;let da=Math.atan2(dy,dx)-a0;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<1.3)hitEnemy(e,45+l*15,dx/d,dy/d,160,'lanca')})},
 cruz(w){const l=w.lv,p=G.p,L=160+l*8;G.fx.push({k:'cross',x:p.x,y:p.y,L,life:.5,max:.5,col:'#ffe680'});fxs('fx12',p.x,p.y-14,{s:1.1,life:.45,max:.45});
  near(p.x,p.y,L,e=>{const ax=Math.abs(e.x-p.x),ay=Math.abs(e.y-p.y);if((ax<24+e.r&&ay<L)||(ay<24+e.r&&ax<L))hitEnemy(e,55+l*18,0,0,0,'cruz')})},
 fogo(w){const l=w.lv,p=G.p,t=sortedTargets();if(!t.length)return false;const ev=w.evo,n=1+Math.floor(l/3)+(ev?2:0);
  for(let i=0;i<n;i++){const e=t[i%t.length],d=Math.hypot(e.x-p.x,e.y-p.y)||1;proj({src:'fogo',k:'fogo',x:p.x,y:p.y,vx:(e.x-p.x)/d*340,vy:(e.y-p.y)/d*340,r:ev?11:8,dmg:(22+l*8)*(ev?1.3:1),aoe:(45+l*5)*(ev?1.6:1),life:2.5})}},
 raio(w){const l=w.lv,ev=w.evo,n=1+Math.floor(l/2)+(ev?3:0),t=clusterPoints(n,42);if(!t.length)return false;sfx('zap');
  for(let i=0;i<n;i++){const e=t[i%t.length];G.fx.push({k:'bolt',x:e.x,y:e.y,life:.26,max:.26,seed:Math.random()*99,col:'#7fc8ff'});fxs('fx2',e.x-6,e.y-38,{s:.75,life:.25,max:.25});fxs('xflash',e.x,e.y,{s:1.3,life:.22,max:.22,add:1,tint:'!#cfeeff'});fxs('xring',e.x,e.y,{s:1.4,life:.32,max:.32,add:1,tint:'!#7fc8ff',opt:1});
   hitArea(e.x,e.y,36,(32+l*11)*(ev?1.3:1),'raio');sparks(e.x,e.y,'#bfe6ff',5,260)}},
 gelo(w){const l=w.lv,p=G.p,ev=w.evo,R=(110+l*10)*(ev?1.5:1);G.fx.push({k:'vortex',x:p.x,y:p.y,R,life:.6,max:.6,col:'#5fe6ff',rot:Math.random()*6});fxs('fx14',p.x,p.y-10,{s:R/85,life:.5,max:.5});fxs('xdiamond',p.x,p.y,{s:R/20,life:.55,max:.55,add:1});fxs('xwave',p.x,p.y,{s:R/55,life:.5,max:.5,add:1,tint:'!#8fe8ff',opt:1});if(!LOW)for(let i=0;i<14;i++){const an=Math.random()*6.283,dd=Math.random()*R;part({k:'mote',x:p.x+Math.cos(an)*dd,y:p.y+Math.sin(an)*dd*.7,vx:Math.cos(an)*40,vy:-20-Math.random()*30,life:.8,max:.8,col:Math.random()<.5?'#ffffff':'#9fe8ff',r:3})}
  for(let i=0;i<(LOW?8:20);i++){const a=Math.random()*6.283;part({k:'ice',x:p.x+Math.cos(a)*R*.5,y:p.y+Math.sin(a)*R*.5,vx:Math.cos(a)*180,vy:Math.sin(a)*180,life:.5,max:.5,col:'#bff6ff',r:3,rot:a,vr:6})}
  hitArea(p.x,p.y,R,(22+l*9)*(ev?1.5:1),'gelo',90,ev?3.5:2);const ns=LOW?3:ev?10:7;for(let i=0;i<ns;i++){const an=Math.random()*6.283,d=R*(.25+Math.random()*.65);G.fx.push({k:'spike',x:p.x+Math.cos(an)*d,y:p.y+Math.sin(an)*d*.7,s:.7+Math.random()*.6,life:.75,max:.75})}},
 meteoro(w){const l=w.lv,n=2+Math.floor(l/3),t=clusterPoints(n,64);if(!t.length)return false;
  for(let i=0;i<n;i++){const e=t[i%t.length];G.meteors.push({x:e.x+(Math.random()-.5)*40,y:e.y+(Math.random()-.5)*40,t:.75+i*.12,max:.75+i*.12,R:70+l*4,dmg:60+l*20})}},
 misseis(w){const l=w.lv,p=G.p,t=sortedTargets();if(!t.length)return false;const n=2+Math.floor(l/2);
  for(let i=0;i<n;i++){const a=Math.random()*6.283;proj({src:'misseis',k:'miss',x:p.x,y:p.y,vx:Math.cos(a)*200,vy:Math.sin(a)*200,r:6,dmg:20+l*8,life:3,home:t[i%t.length]})}},
 flecha(w){const l=w.lv,p=G.p,a=aimAngle(520,.18),ev=w.evo,n=1+Math.floor(l/2)+(ev?3:0);
  for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*.14;proj({src:'flecha',k:'flecha',x:p.x,y:p.y,vx:Math.cos(aa)*580,vy:Math.sin(aa)*580,r:5,dmg:14+l*5,pierce:1+Math.floor(l/2)+(ev?3:0),life:1.3,col:'#8cff5a'})}},
 chuva(w){const l=w.lv,t=clusterPoints(1,72);if(!t.length)return false;const e=t[0],ev=w.evo;
  G.zones.push({k:'rain',x:e.x,y:e.y,R:(60+l*5)*(ev?1.5:1),life:ev?2:1.2,max:ev?2:1.2,tick:.15,tt:0,dmg:6+l*3,src:'chuva'})},
 perfurante(w){const l=w.lv,p=G.p,a=aimAngle(720,.12),ev=w.evo,dirs=ev?[a-.2,a,a+.2]:[a];
  for(const aa of dirs)proj({src:'perfurante',k:'big',x:p.x,y:p.y,vx:Math.cos(aa)*720,vy:Math.sin(aa)*720,r:12,dmg:(45+l*16)*(ev?1.6:1),pierce:999,life:1.4,col:'#5affc8'})},
 armadilha(w){const l=w.lv,p=G.p,ev=w.evo,mx=(2+Math.floor(l/2))*(ev?2:1);if(G.traps.length>=mx)G.traps.shift();G.traps.push({x:p.x,y:p.y+6,R:(60+l*6)*(ev?1.3:1),dmg:40+l*14,arm:.4,ph:Math.random()*6})},
 rajada(w){const l=w.lv,p=G.p,a=aimAngle(400,.9),n=5+l;for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*(2/(n-1));proj({src:'rajada',k:'flecha',x:p.x,y:p.y,vx:Math.cos(aa)*540,vy:Math.sin(aa)*540,r:5,dmg:12+l*5,pierce:1,life:.9,col:'#c8ff6a'})}},
 aura(w){const l=w.lv,p=G.p,ev=w.evo,R=(60+l*9)*(ev?1.4:1);let hit=0;near(p.x,p.y,R,e=>{if(Math.hypot(e.x-p.x,e.y-p.y)<R+e.r){hit++;hitEnemy(e,(9+l*5)*(ev?1.3:1),0,0,0,'aura')}});
  if(ev&&hit)p.hp=Math.min(p.maxHp,p.hp+Math.min(4,hit*.5))},
 luz(w){const l=w.lv,t=sortedTargets();if(!t.length)return false;const ev=w.evo,by=t.slice(0,30).sort((a,b)=>b.hp-a.hp),n=ev?3:1;sfx('zap');
  for(let i=0;i<Math.min(n,by.length);i++){const e=by[i];G.fx.push({k:'pillar',x:e.x,y:e.y,life:.55,max:.55,col:'#fff0a0'});fxs('fx12',e.x,e.y-22,{s:.7,life:.5,max:.5});if(!LOW)motes(e.x,e.y,30,'#fff3b8',3);hitArea(e.x,e.y,46,(60+l*22)*(ev?1.3:1),'luz');sparks(e.x,e.y,'#fff3b8',8,260)}},
 cura(w){const l=w.lv,p=G.p,ev=w.evo,R=(110+l*8)*(ev?1.4:1),h=(8+l*3)*(ev?2:1);p.hp=Math.min(p.maxHp,p.hp+h);addNum(p.x,p.y-50,'+'+Math.round(h),false,'heal');
  G.fx.push({k:'heal',x:p.x,y:p.y,R,life:.7,max:.7,col:'#6dff8e'});fxs('fx7',p.x,p.y-30,{s:.9,life:.6,max:.6});for(let i=0;i<10;i++){const a=Math.random()*6.283,d=Math.random()*R*.7;part({k:'plus',x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,vx:0,vy:-60,life:.8,max:.8,col:'#9dffb0',r:4})}
  hitArea(p.x,p.y,R,12+l*5,'cura')},
 exorcismo(w){const l=w.lv;G.zones.push({k:'holy',follow:true,x:G.p.x,y:G.p.y,R:150+l*6,life:2.5,max:2.5,tick:.3,tt:0,dmg:12+l*5,src:'exorcismo'})},
 escudo(w){const l=w.lv,p=G.p,ev=w.evo,t=sortedTargets();if(!t.length||Math.hypot(t[0].x-p.x,t[0].y-p.y)>430)return false;sfx('shield');
  for(let i=0;i<(ev?2:1);i++){const e=t[Math.min(i*4,t.length-1)];G.shields.push({x:p.x,y:p.y-12,tg:e,b:3+Math.floor(l/2)+(ev?2:0),dmg:(30+l*11)*(ev?1.25:1),st:ev?.85:.45,hit:new Set(),ret:false,a:Math.random()*6,life:5,tr:[]})}},
 circulo(w){const l=w.lv,p=G.p,ev=w.evo,R=(95+l*7)*(ev?1.35:1);G.zones.push({k:'sanct',x:p.x,y:p.y,R,life:3.4,max:3.4,tick:.5,tt:.15,dmg:8+l*3,heal:(1+l*.4)*(ev?2:1),hacc:0,src:'circulo',rot:Math.random()*6});
  G.fx.push({k:'ring',x:p.x,y:p.y,R:R*1.05,life:.5,max:.5,col:'#bfffcf'});sfx('heal')},
 ira(w){const l=w.lv,ev=w.evo,n=2+Math.floor(l/3)+(ev?3:0),pts=clusterPoints(n,72);if(!pts.length)return false;
  pts.forEach((c,i)=>G.smites.push({x:c.x+(Math.random()-.5)*10,y:c.y+(Math.random()-.5)*10,t:.42+i*.08,max:.42+i*.08,R:(55+l*3)*(ev?1.15:1),dmg:(40+l*15)*(ev?1.4:1)}))},
 lancada(w){const l=w.lv,p=G.p,ev=w.evo,L=(170+l*12)*(ev?1.25:1),dmg=(30+l*11)*(ev?1.6:1),a0=aimAngle(L,.2),dirs=ev?[a0,a0-.4,a0+.4,a0+Math.PI]:l>=4?[a0,a0+Math.PI]:[a0];
  for(const a of dirs){G.fx.push({k:'lance',x:p.x,y:p.y-6,a,L,life:.24,max:.24,col:'#7fe8d8'});fxs('fx5',p.x+Math.cos(a)*L*.55,p.y-6+Math.sin(a)*L*.55,{s:L/150,rot:a+.6,life:.22,max:.22,opt:1});lineHit(p.x,p.y,a,L,16,dmg,'lancada',130)}},
 giro(w){const l=w.lv,p=G.p,ev=w.evo,R=(95+l*8)*(ev?1.4:1);G.fx.push({k:'quake',x:p.x,y:p.y+6,R,life:.4,max:.4,cracks:[]});fxs('fx4',p.x,p.y-6,{s:R/70,rot:0,life:.3,max:.3});fxs('fx4',p.x,p.y-6,{s:R/70,rot:Math.PI,life:.3,max:.3,opt:1});sfx('shield');
  hitArea(p.x,p.y,R,(24+l*9)*(ev?1.6:1),'giro',170)},
 dardos(w){const l=w.lv,p=G.p,ev=w.evo,a=aimAngle(560,.25),n=3+Math.floor(l/3)+(ev?3:0);
  for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*.15;proj({src:'dardos',k:'dart',x:p.x,y:p.y-10,vx:Math.cos(aa)*620,vy:Math.sin(aa)*620,r:6,dmg:20+l*7,pierce:2+Math.floor(l/3)+(ev?3:0),life:1.1,col:'#ffe2a8'})}},
 salto(w){const l=w.lv,ev=w.evo,pts=clusterPoints(ev?3:1,85);if(!pts.length)return false;
  pts.forEach((c,i)=>G.smites.push({kind:'spear',src:'salto',x:c.x,y:c.y,t:.55+i*.15,max:.55+i*.15,R:70+l*4,dmg:(60+l*20)*(ev?1.4:1)}))},
 trovao(w){const l=w.lv,ev=w.evo,n=2+Math.floor(l/3)+(ev?3:0),t=clusterPoints(n,46);if(!t.length)return false;sfx('zap');
  for(let i=0;i<n;i++){const e=t[i%t.length];G.fx.push({k:'bolt',x:e.x,y:e.y,life:.26,max:.26,seed:Math.random()*99,col:'#9fe0ff'});fxs('fx2',e.x-6,e.y-34,{s:.6,life:.25,max:.25});hitArea(e.x,e.y,46,(30+l*11)*(ev?1.3:1),'trovao');sparks(e.x,e.y,'#cfeeff',4,260)}},
 sopro(w){const l=w.lv,p=G.p,R=150+l*8,a0=aimAngle(R,.5),dmg=30+l*11;sfx('boom');
  near(p.x,p.y,R,e=>{const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d>R+e.r)return;let da=Math.atan2(dy,dx)-a0;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<.5)hitEnemy(e,dmg,dx/d,dy/d,90,'sopro')});
  for(let i=0;i<(LOW?8:22);i++){const aa=a0+(Math.random()-.5)*.9,sp=260+Math.random()*260;part({k:'ember',x:p.x+Math.cos(aa)*14,y:p.y-8+Math.sin(aa)*14,vx:Math.cos(aa)*sp,vy:Math.sin(aa)*sp,life:.45,max:.45,col:Math.random()<.5?'#ffb347':'#ff5a1a',r:4+Math.random()*3})}
  for(let k=1;k<=3;k++)fxs('fx11',p.x+Math.cos(a0)*R*k/3.4,p.y-14+Math.sin(a0)*R*k/3.4,{s:.35+k*.12,life:.35,max:.35})},
 furia(w){const l=w.lv,p=G.p,R=90+l*5,t=[];near(p.x,p.y,R,e=>{if(Math.hypot(e.x-p.x,e.y-p.y)<R+e.r)t.push(e)});if(!t.length)return false;
  for(const e of t)hitEnemy(e,22+l*8,(e.x-p.x)/(Math.hypot(e.x-p.x,e.y-p.y)||1),(e.y-p.y)/(Math.hypot(e.x-p.x,e.y-p.y)||1),120,'furia');for(const e of t.slice(0,4))fxs('fx10',e.x,e.y-6,{s:.45,rot:Math.random()*.6-.3,life:.25,max:.25});sfx('hit')},
 florete(w){const l=w.lv,p=G.p,ev=w.evo,t=[];near(p.x,p.y,150,e=>{const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<150+e.r)t.push([e,d])});if(!t.length)return false;t.sort((a,b)=>a[1]-b[1]);
  for(const[e]of t.slice(0,ev?2:1)){const a=Math.atan2(e.y-p.y,e.x-p.x),d=Math.hypot(e.x-p.x,e.y-p.y);G.fx.push({k:'lance',x:p.x,y:p.y-8,a,L:d,life:.14,max:.14,col:'#ffd0e0'});fxs('fx5',e.x,e.y,{s:.32,rot:a+.6,life:.16,max:.16,opt:1});hitEnemy(e,(16+l*6)*(ev?1.4:1),Math.cos(a),Math.sin(a),70,'florete')}},
 rajadaesp(w){const l=w.lv,p=G.p,ev=w.evo,n=5+Math.floor(l/2)+(ev?4:0),a0=aimAngle(200,.6),L=120+l*6,dmg=(14+l*5)*(ev?1.3:1);
  for(let i=0;i<n;i++){const a=a0+(Math.random()-.5)*1;G.fx.push({k:'lance',x:p.x,y:p.y-8,a,L:L*(.8+Math.random()*.3),life:.18,max:.18,col:'#ff9ac0'});lineHit(p.x,p.y,a,L,10,dmg,'rajadaesp',50)}fxs('fx10',p.x+Math.cos(a0)*60,p.y-8+Math.sin(a0)*60,{s:.6,rot:a0,life:.25,max:.25});sfx('hit')},
 cortex(w){const l=w.lv,p=G.p,ev=w.evo,t=sortedTargets().slice(0,24).filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<330).sort((a,b)=>b.hp-a.hp);if(!t.length)return false;
  for(const e of t.slice(0,ev?2:1)){fxs('fx6',e.x,e.y-6,{s:.85,life:.32,max:.32});hitArea(e.x,e.y,58,(50+l*18)*(ev?1.5:1),'cortex',150);sparks(e.x,e.y,'#ffe0a0',8,280)}sfx('hit')},
 fantasmas(w){const l=w.lv,ev=w.evo,n=2+Math.floor(l/3)+(ev?3:0),t=sortedTargets();if(!t.length)return false;
  for(let i=0;i<n;i++){const e=t[Math.floor(Math.random()*Math.min(t.length,14))];G.smites.push({kind:'ghostblade',src:'fantasmas',x:e.x,y:e.y,t:.22+i*.07,max:.22+i*.07,R:34,dmg:(22+l*8)*(ev?1.3:1)})}},
 mil(w){const l=w.lv,p=G.p,a0=aimAngle(220,.4),L=150+l*6,dmg=10+l*4;for(let i=0;i<12+l;i++){const a=a0+(Math.random()-.5)*.7;G.fx.push({k:'lance',x:p.x,y:p.y-8,a,L:L*(.7+Math.random()*.4),life:.2,max:.2,col:'#fff0f6'});lineHit(p.x,p.y,a,L,9,dmg,'mil',30)}
  for(let k=1;k<=3;k++)fxs('fx5',p.x+Math.cos(a0)*L*k/3.5,p.y-8+Math.sin(a0)*L*k/3.5,{s:.45,rot:a0+.6+k,life:.2,max:.2});sfx('hit')},
 onda(w){const l=w.lv,p=G.p,a=aimAngle(500,.4);proj({src:'onda',k:'wave',x:p.x,y:p.y-10,vx:Math.cos(a)*440,vy:Math.sin(a)*440,r:28,dmg:40+l*15,pierce:999,life:1.2,col:'#ffd24a'});sfx('holy')},
 lancagelo(w){const l=w.lv,p=G.p,ev=w.evo,a=aimAngle(560,.15),dirs=ev?[a-.22,a,a+.22]:[a];sfx('zap');
  for(const aa of dirs)proj({src:'lancagelo',k:'icelance',x:p.x,y:p.y-10,vx:Math.cos(aa)*540,vy:Math.sin(aa)*540,r:9,dmg:(30+l*11)*(ev?1.2:1),pierce:2+Math.floor(l/3)+(ev?3:0),life:1.4,slow:1.6})},
 anelfogo(w){const l=w.lv,p=G.p,ev=w.evo,Rm=(150+l*10)*(ev?1.15:1),dmg=(24+l*9)*(ev?1.4:1);G.rings.push({x:p.x,y:p.y,R:12,Rm,sp:330,dmg,hit:new Set(),src:'anelfogo',d:0});if(ev)G.rings.push({x:p.x,y:p.y,R:12,Rm,sp:330,dmg,hit:new Set(),src:'anelfogo',d:.3});sfx('boom')},
 buraconegro(w){const l=w.lv,ev=w.evo,c=clusterPoints(1,95);if(!c.length)return false;const R=(80+l*6)*(ev?1.3:1);G.zones.push({k:'hole',x:c[0].x,y:c[0].y,R,life:2.4,max:2.4,tick:.25,tt:.1,dmg:(8+l*3)*(ev?1.5:1),pull:ev?250:170,src:'buraconegro',rot:0});sfx('zap')},
 corrente(w){const l=w.lv,p=G.p,ev=w.evo,n=3+Math.floor(l/2)+(ev?4:0);let cur=null,bd=380*380;near(p.x,p.y,380,e=>{const d=(e.x-p.x)**2+(e.y-p.y)**2;if(d<bd){bd=d;cur=e}});if(!cur)return false;
  const pts=[p.x,p.y-24],hit=new Set();let dmg=(26+l*9)*(ev?1.3:1);sfx('zap');
  for(let i=0;i<n&&cur;i++){hit.add(cur);pts.push(cur.x,cur.y-cur.r*.3);fxs('fx2',cur.x-4,cur.y-24,{s:.42,life:.22,max:.22,opt:1});fxs('xspark',cur.x,cur.y,{s:1,life:.3,max:.3,add:1,tint:'!#bfe6ff'});sparks(cur.x,cur.y,'#cfeeff',4,240);hitEnemy(cur,dmg,0,0,0,'corrente');dmg*=.93;let nx=null,nd=175*175;near(cur.x,cur.y,175,e=>{if(hit.has(e))return;const d=(e.x-cur.x)**2+(e.y-cur.y)**2;if(d<nd){nd=d;nx=e}});cur=nx}
  G.fx.push({k:'chain',pts,life:.32,max:.32})},
 explosiva(w){const l=w.lv,p=G.p,ev=w.evo,a=aimAngle(520,.3);proj({src:'explosiva',k:'farrow',x:p.x,y:p.y-6,vx:Math.cos(a)*520,vy:Math.sin(a)*520,r:7,dmg:(28+l*10)*(ev?1.4:1),aoe:(48+l*4)*(ev?1.5:1),life:1.3,col:'#ffa040'})},
 espectral(w){const l=w.lv,p=G.p,ev=w.evo,t=sortedTargets();if(!t.length)return false;const n=2+Math.floor(l/3)+(ev?3:0);
  for(let i=0;i<n;i++){const a=-Math.PI/2+(i-(n-1)/2)*.5+(Math.random()-.5)*.3;proj({src:'espectral',k:'ghost',x:p.x,y:p.y-14,vx:Math.cos(a)*260,vy:Math.sin(a)*260,r:6,dmg:(18+l*7)*(ev?1.3:1),life:2.6,home:t[i%Math.min(t.length,6)],col:'#7fffe8'})}},
 tornado(w){const l=w.lv,p=G.p,ev=w.evo,a=aimAngle(400,.5);G.zones.push({k:'tornado',x:p.x,y:p.y,vx:Math.cos(a)*130,vy:Math.sin(a)*130,R:(48+l*3)*(ev?1.3:1),life:ev?3.4:2.5,max:ev?3.4:2.5,tick:.18,tt:0,dmg:(7+l*3)*(ev?1.4:1),pull:140,src:'tornado',rot:0});sfx('shield')},
 estrelas(w){const l=w.lv,ev=w.evo,n=3+Math.floor(l/2)+(ev?3:0),pts=clusterPoints(n,60);if(!pts.length)return false;
  pts.forEach((c,i)=>G.smites.push({kind:'star',src:'estrelas',x:c.x+(Math.random()-.5)*12,y:c.y+(Math.random()-.5)*12,t:.42+i*.07,max:.42+i*.07,R:48+l*2,dmg:(32+l*11)*(ev?1.3:1),hue:i%3}))},
 barreira(w){const l=w.lv,p=G.p,ev=w.evo;p.barrier=(30+l*9)*(ev?2:1);p.barMax=p.barrier;p.barT=5;p.barR=(110+l*6)*(ev?1.3:1);p.barD=25+l*9;G.fx.push({k:'ring',x:p.x,y:p.y,R:60,life:.4,max:.4,col:'#bfe8ff'});sfx('heal')},
 redemoinho(w){const l=w.lv,p=G.p,ev=w.evo;G.zones.push({k:'spin',follow:true,x:p.x,y:p.y,R:(72+l*6)*(ev?1.25:1),life:ev?1.4:.95,max:ev?1.4:.95,tick:.12,tt:0,dmg:(13+l*5)*(ev?1.3:1),kb:90,src:'redemoinho',a:Math.random()*6});sfx('shield')},
 espadas(w){const l=w.lv,ev=w.evo,n=3+Math.floor(l/2)+(ev?3:0),pts=clusterPoints(n,56);if(!pts.length)return false;
  pts.forEach((c,i)=>G.smites.push({kind:'sword',src:'espadas',x:c.x+(Math.random()-.5)*14,y:c.y+(Math.random()-.5)*14,t:.34+i*.06,max:.34+i*.06,R:42+l*2,dmg:(30+l*11)*(ev?1.3:1)}))},
 martelo(w){const l=w.lv,p=G.p,ev=w.evo,n=2+Math.floor(l/3)+(ev?2:0),a0=aimAngle(300,.8);
  for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*(2*Math.PI/Math.max(3,n));proj({src:'martelo',k:'hammer',x:p.x,y:p.y-8,vx:Math.cos(a)*430,vy:Math.sin(a)*430,r:15,dmg:(36+l*13)*(ev?1.3:1),pierce:999,life:3.2,age:0,out:.48,spin:Math.random()*6})}sfx('shield')},
 grito(w){const l=w.lv,p=G.p,ev=w.evo,R=130+l*8;p.rage=ev?6:4;p.rageK=ev?1.5:1.3;G.fx.push({k:'roar',x:p.x,y:p.y,R,life:.6,max:.6});fxs('fx13',p.x,p.y,{s:R/90,life:.5,max:.5});G.shake=Math.max(G.shake,.25);sfx('boom');
  near(p.x,p.y,R,e=>{const d=Math.hypot(e.x-p.x,e.y-p.y)||1;if(d<R+e.r){hitEnemy(e,20+l*8,(e.x-p.x)/d,(e.y-p.y)/d,260,'grito');if(!e.boss&&!e.dead)e.stun=Math.max(e.stun||0,ev?1.6:1)}})},
 chi(w){const l=w.lv,p=G.p,R=70+l*4,t=[];near(p.x,p.y,R,e=>{const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<R+e.r)t.push([e,d])});if(!t.length)return false;t.sort((a,b)=>a[1]-b[1]);
  for(const[e]of t.slice(0,2)){if(!LOW)stars(e.x,e.y,'#ffd08a',1,90);fxs('fx10',e.x,e.y-6,{s:.4,rot:Math.random()*.8-.4,life:.2,max:.2,opt:1});G.fx.push({k:'fist',x:e.x,y:e.y,life:.2,max:.2,col:'#ff9a3a',a:Math.random()*6});const d=Math.hypot(e.x-p.x,e.y-p.y)||1;hitEnemy(e,15+l*6,(e.x-p.x)/d,(e.y-p.y)/d,80,'chi')}},
};
const ORB={petalas:l=>({n:Math.min(7,3+Math.floor(l/2)),R:72+l*5,dmg:12+l*5,spd:3.8}),laminas:l=>({n:Math.min(6,2+Math.floor(l/2)),R:84+l*6,dmg:16+l*7,spd:3.4}),esferas:l=>({n:Math.min(5,2+Math.floor(l/2)),R:92+l*6,dmg:18+l*7,spd:2.5}),orbe:l=>({n:Math.min(5,2+Math.floor(l/2)),R:88+l*6,dmg:16+l*7,spd:3}),};
function orbInfo(id){const w=G.p.weapons[id];if(!w)return null;const o=ORB[id](w.lv);if(w.evo){o.n+=id==='laminas'||id==='petalas'?3:2;o.dmg*=id==='laminas'?1.4:id==='petalas'?1.4:1.5;o.R+=15}return o}
function updOrbs(dt){const p=G.p;for(const id in ORB){const o=orbInfo(id);if(!o)continue;G.orbA[id]=(G.orbA[id]||0)+dt*o.spd;const key='oc_'+id;
 for(let i=0;i<o.n;i++){const a=G.orbA[id]+i*Math.PI*2/o.n,x=p.x+Math.cos(a)*o.R,y=p.y+Math.sin(a)*o.R;
  if(id==='esferas'&&Math.random()<.35)flame(x,y,.55,-25,.28);
  near(x,y,16,e=>{if((e[key]||0)<=G.t&&Math.hypot(e.x-x,e.y-y)<16+e.r){e[key]=G.t+.4;const d=Math.hypot(e.x-p.x,e.y-p.y)||1;hitEnemy(e,o.dmg,(e.x-p.x)/d,(e.y-p.y)/d,110,id);if(id==='esferas')sparks(x,y,'#ffb347',3,200)}})}}}
function updFalcon(dt){const w=G.p.weapons.falcao;if(!w)return;const p=G.p;let F=G.falcon;if(!F)F=G.falcon={x:p.x,y:p.y-60,mode:'fly',t:0,cd:1,a:0};F.t+=dt;
 if(F.mode==='fly'){const a=F.t*2.2,tx=p.x+Math.cos(a)*55,ty=p.y-46+Math.sin(a)*18;F.a=Math.atan2(ty-F.y,tx-F.x);F.x+=(tx-F.x)*Math.min(1,dt*4);F.y+=(ty-F.y)*Math.min(1,dt*4);F.cd-=dt;
  if(F.cd<=0){const t=sortedTargets();if(t.length){F.tg=t[Math.floor(Math.random()*Math.min(8,t.length))];F.mode='dive'}else F.cd=.3}}
 else{const e=F.tg;if(!e||e.dead){F.mode='fly';F.cd=.2;return}const dx=e.x-F.x,dy=e.y-F.y,d=Math.hypot(dx,dy)||1,s=640*dt;F.a=Math.atan2(dy,dx);
  if(d<s+e.r){F.x=e.x;F.y=e.y;F.mode='fly';F.cd=Math.max(.3,SK.falcao.cd(w.lv)*p.cdMul);w.cdMax=F.cd;G.fx.push({k:'boom',x:e.x,y:e.y,R:36,life:.25,max:.25,col:'#ffc46a'});sparks(e.x,e.y,'#ffe0a0',6,240);hitArea(e.x,e.y,40,42+w.lv*16,'falcao',100)}
  else{F.x+=dx/d*s;F.y+=dy/d*s}}
 w.cd=F.mode==='fly'?Math.max(0,F.cd):0}

// ================= HOLY: SHIELDS & SMITES =================
function shieldNext(s){let best=null,bd=240*240;near(s.x,s.y,240,e=>{if(s.hit.has(e))return;const d=(e.x-s.x)**2+(e.y-s.y)**2;if(d<bd){bd=d;best=e}});return best}
function updShields(dt){const p=G.p;
 for(const s of G.shields){s.life-=dt;s.a+=dt*16;s.tr.push(s.x,s.y);if(s.tr.length>16)s.tr.splice(0,2);
  if(!s.ret){let e=s.tg;if(!e||e.dead){e=s.tg=shieldNext(s);if(!e){s.ret=true;continue}}
   const dx=e.x-s.x,dy=e.y-s.y,d=Math.hypot(dx,dy)||1,sp=600*dt;
   if(d<sp+e.r){s.x=e.x;s.y=e.y;s.hit.add(e);hitEnemy(e,s.dmg,dx/d,dy/d,170,'escudo');if(!e.boss&&!e.dead)e.stun=Math.max(e.stun||0,s.st);
    G.fx.push({k:'shieldhit',x:e.x,y:e.y,life:.32,max:.32});fxs('fx6',e.x,e.y-4,{s:.38,life:.22,max:.22,opt:1});sparks(e.x,e.y,'#ffe08a',5,260);stars(e.x,e.y,'#fff3b0',2,80);
    if(--s.b>0)s.tg=shieldNext(s);else s.tg=null;if(!s.tg)s.ret=true}
   else{s.x+=dx/d*sp;s.y+=dy/d*sp}}
  else{const dx=p.x-s.x,dy=p.y-12-s.y,d=Math.hypot(dx,dy)||1,sp=720*dt;if(d<sp+12){s.life=0;continue}s.x+=dx/d*sp;s.y+=dy/d*sp;
   near(s.x,s.y,16,e=>{if(!s.hit.has(e)&&Math.hypot(e.x-s.x,e.y-s.y)<16+e.r){s.hit.add(e);hitEnemy(e,s.dmg*.5,dx/d,dy/d,100,'escudo')}})}}
 G.shields=G.shields.filter(s=>s.life>0)}
function updSmites(dt){for(const s of G.smites){s.t-=dt;if(s.t>0)continue;s.dead=true;const sw=s.kind==='sword'||s.kind==='star'||s.kind==='ghostblade';if(s.kind==='star')fxs('fx1',s.x,s.y,{s:s.R/50,life:.4,max:.4,tint:['#ffd86a','#ff8ad8','#8fe8ff'][s.hue||0]});else if(s.kind==='sword')fxs('fx5',s.x,s.y-6,{s:.5,rot:-.9,life:.22,max:.22,opt:1});else if(!s.kind)fxs('fx12',s.x,s.y-20,{s:s.R/60,life:.45,max:.45});if(s.kind==='spear'){fxs('fx8',s.x,s.y-30,{s:s.R/100,life:.55,max:.55});fxs('fx13',s.x,s.y,{s:s.R/80,life:.5,max:.5,opt:1});G.shake=Math.max(G.shake,.25);sfx('boom');near(s.x,s.y,s.R,e=>{const d=Math.hypot(e.x-s.x,e.y-s.y)||1;if(d<s.R+e.r){hitEnemy(e,s.dmg,(e.x-s.x)/d,(e.y-s.y)/d,200,s.src);if(!e.boss&&!e.dead)e.stun=Math.max(e.stun||0,.6)}});continue}
  if(s.kind==='ghostblade'){fxs('fx3',s.x,s.y-6,{s:.42,rot:Math.random()*.8-.4,life:.25,max:.25,tint:'#d8a0ff'});near(s.x,s.y,s.R,e=>{if(Math.hypot(e.x-s.x,e.y-s.y)<s.R+e.r)hitEnemy(e,s.dmg,0,0,40,s.src)});continue}
  G.fx.push({k:s.kind==='star'?'starhit':sw?'swordhit':'smite',x:s.x,y:s.y,R:s.R,hue:s.hue||0,life:sw?.45:.5,max:sw?.45:.5});G.shake=Math.max(G.shake,sw?.06:.12);sparks(s.x,s.y,sw?'#cfeeff':'#ffe08a',sw?6:9,300);stars(s.x,s.y,'#fff6c8',sw?2:5,150);sfx(sw?'hit':'holy');
  near(s.x,s.y,s.R,e=>{const d=Math.hypot(e.x-s.x,e.y-s.y)||1;if(d<s.R+e.r){hitEnemy(e,s.dmg,(e.x-s.x)/d,(e.y-s.y)/d,sw?80:120,s.src||'ira');if(!sw&&!e.boss&&!e.dead)e.stun=Math.max(e.stun||0,.3)}})}
 G.smites=G.smites.filter(s=>!s.dead)}

// ================= AUTO GAME (AI) =================
const AID=[];for(let i=0;i<16;i++){const a=i/16*Math.PI*2;AID.push([Math.cos(a),Math.sin(a)])}
let AIP=[0,0];
function aiMove(dt){const p=G.p,sp=p.spd*p.spdMul,hpF=p.hp/p.maxHp,cls=p.cls,ranged=cls==='mago'||cls==='arqueiro';
 const th=[];near(p.x,p.y,300,e=>{if(Math.abs(e.x-p.x)<300&&Math.abs(e.y-p.y)<300)th.push(e)});
 const bl=[];for(const q of G.eproj)if(Math.abs(q.x-p.x)<260&&Math.abs(q.y-p.y)<260)bl.push(q);
 const B=G.boss;let dl=null;
 if(B&&(B.mode==='tele'||B.mode==='dash')){let ux,uy,len;if(B.mode==='dash'){ux=B.dvx;uy=B.dvy;len=Math.hypot(ux,uy)*Math.max(.05,B.st)+30}else{ux=p.x-B.x;uy=p.y-B.y;len=(360+(BOSSES[B.bi].tier||0)*40)*.55+60}const l=Math.hypot(ux,uy)||1;dl=[B.x,B.y,ux/l,uy/l,len,B.r+p.r+24]}
 const wr=p.weapons,mel=!ranged;let rng=0;if(wr.aura)rng=(60+wr.aura.lv*9)*(wr.aura.evo?1.4:1);if(wr.espada)rng=Math.max(rng,(88+wr.espada.lv*8)*(wr.espada.evo?1.2:1)*.85);if(wr.chi)rng=Math.max(rng,70+wr.chi.lv*4);if(wr.lancada)rng=Math.max(rng,(170+wr.lancada.lv*12)*.6);if(wr.florete)rng=Math.max(rng,140);
 const crowd=ranged?.2:0,engW=hpF>.35?1:.3;
 const D=(x,y,tau)=>{let s=0,eng=0;
  for(const e of th){let ex=e.x,ey=e.y;if(!e.boss&&!(e.stun>0)){const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1,v=Math.min(d,e.spd*(e.slow>0?.45:1)*tau);ex+=dx/d*v;ey+=dy/d*v}
   const cd=Math.hypot(x-ex,y-ey),d=cd-e.r-p.r,w=e.boss?4:e.elite?2.2:1,safe=e.boss?84:e.elite?52:mel?28:34;
   if(d<safe){const k=1-Math.max(0,d)/safe;s+=w*k*k*5}else if(mel){if(rng&&cd<rng+e.r-4)eng+=e.boss?.25:.09}else if(d<150)s+=w*crowd*(150-d)/(150-safe)}
  for(const q of bl){const bx=q.x+q.vx*tau,by=q.y+q.vy*tau,d=Math.hypot(x-bx,y-by)-q.r-p.r;if(d<26){const k=1-Math.max(0,d)/26;s+=7*k*k}}
  if(dl){const rx=x-dl[0],ry=y-dl[1],t=rx*dl[2]+ry*dl[3];if(t>-dl[5]&&t<dl[4]+dl[5]){const pd=Math.abs(rx*dl[3]-ry*dl[2]);if(pd<dl[5])s+=14*(1-pd/dl[5])}}
  return s-Math.min(.9,eng)*engW};
 let ix=0,iy=0;const pull=(x,y,w)=>{const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy)||1;ix+=dx/d*w;iy+=dy/d*w};
 for(const it of G.items){const d=Math.hypot(it.x-p.x,it.y-p.y);if(d>440)continue;const v=it.k==='bau'?5:it.k==='equip'||it.k==='card'?3:it.k==='ima'?4:it.k==='carne'?(hpF<.8?4*(1-hpF)+.4:.05):.7;pull(it.x,it.y,v*70/(d+70))}
 if(G.magT<=0){let n=0;for(const g of G.gems){if(g.mag)continue;const d=Math.hypot(g.x-p.x,g.y-p.y);if(d>380)continue;pull(g.x,g.y,Math.min(2.5,1+g.v*.08)*45/(d+45)*.55);if(++n>90)break}}
 let nd=1e9,ne=null;for(const e of th){const d=Math.hypot(e.x-p.x,e.y-p.y)-e.r;if(d<nd){nd=d;ne=e}}
 const pref=ranged?150:cls==='novico'?62:50;
 if(ne){if(hpF>.4&&!B&&nd>pref+30)pull(ne.x,ne.y,.3)}
 else{let b=null,bd=1e12;for(const e of G.enemies){if(e.dead)continue;const d=(e.x-p.x)**2+(e.y-p.y)**2;if(d<bd){bd=d;b=e}}if(b)pull(b.x,b.y,.25)}
 const il=Math.hypot(ix,iy);if(il>1.3){ix*=1.3/il;iy*=1.3/il}
 const L1=sp*.25,L2=sp*.55,K=1+(1-hpF)*.8;let best=AID[0],bs=-1e9;
 for(const u of AID){const s=ix*u[0]+iy*u[1]+.3*(AIP[0]*u[0]+AIP[1]*u[1])-K*(D(p.x+u[0]*L1,p.y+u[1]*L1,.25)+.6*D(p.x+u[0]*L2,p.y+u[1]*L2,.55));if(s>bs){bs=s;best=u}}
 if(il<.12){const st=-K*(D(p.x,p.y,.25)+.6*D(p.x,p.y,.55))-.04;if(st>=bs){AIP=[AIP[0]*.7,AIP[1]*.7];return[0,0]}}
 const k=Math.min(1,dt*12);AIP=[AIP[0]+(best[0]-AIP[0])*k,AIP[1]+(best[1]-AIP[1])*k];const l=Math.hypot(AIP[0],AIP[1])||1;return[AIP[0]/l,AIP[1]/l]}

// ================= ANGEL (novice) =================
function updAngel(dt){const w=G.p.weapons.anjo;if(!w)return;const p=G.p;let A=G.angel;if(!A)A=G.angel={x:p.x,y:p.y-60,t:0,cd:.8,fl:0};A.t+=dt;
 const tx=p.x-26*p.face,ty=p.y-58+Math.sin(A.t*2.4)*5;A.x+=(tx-A.x)*Math.min(1,dt*5);A.y+=(ty-A.y)*Math.min(1,dt*5);A.cd-=dt;A.fl=Math.max(0,A.fl-dt);
 if(A.cd<=0){const t=sortedTargets();if(t.length&&Math.hypot(t[0].x-A.x,t[0].y-A.y)<520){const n=w.evo?2:1;for(let i=0;i<n;i++){const e=t[Math.min(i,t.length-1)],a=Math.atan2(e.y-A.y,e.x-A.x);proj({src:'anjo',k:'lbolt',x:A.x,y:A.y,vx:Math.cos(a)*620,vy:Math.sin(a)*620,r:7,dmg:(20+w.lv*8)*(w.evo?1.4:1),pierce:1,life:1.2,col:'#fff3b0'})}A.fl=.2;A.cd=Math.max(.25,SK.anjo.cd(w.lv)*p.cdMul);w.cdMax=A.cd}else A.cd=.2}
 w.cd=Math.max(0,A.cd)}
function updRings(dt){for(const r of G.rings){if(r.d>0){r.d-=dt;continue}r.R+=r.sp*dt;
  near(r.x,r.y,r.R+20,e=>{if(r.hit.has(e))return;const d=Math.hypot(e.x-r.x,e.y-r.y);if(Math.abs(d-r.R)<20+e.r){r.hit.add(e);if(Math.random()<.35)fxs('fx11',e.x,e.y-14,{s:.3,life:.3,max:.3,opt:1});hitEnemy(e,r.dmg,(e.x-r.x)/(d||1),(e.y-r.y)/(d||1),120,r.src);if(!LOW&&Math.random()<.4)part({k:'ember',x:e.x,y:e.y,vx:(Math.random()-.5)*40,vy:-50,life:.5,max:.5,col:'#ffb347',r:3})}});
  for(let i=0;i<(LOW?1:4);i++){const a=Math.random()*6.283;flame(r.x+Math.cos(a)*r.R,r.y+Math.sin(a)*r.R*.62+4,.8+Math.random()*.5,-30-Math.random()*30,.32)}
  if(!LOW&&Math.random()<.9){const a=Math.random()*6.283;part({k:'ember',x:r.x+Math.cos(a)*r.R,y:r.y+Math.sin(a)*r.R,vx:Math.cos(a)*30,vy:-40-Math.random()*40,life:.45,max:.45,col:Math.random()<.5?'#ffb347':'#ff6a1a',r:3})}}
 G.rings=G.rings.filter(r=>r.R<r.Rm)}

// ================= PET =================
function updPet(dt){const P=G.pet;if(!P)return;const p=G.p,tx=p.x-34*p.face,ty=p.y+8,dx=tx-P.x,dy=ty-P.y,d=Math.hypot(dx,dy);
 if(d>400){P.x=tx;P.y=ty}else{P.x+=dx*Math.min(1,dt*5);P.y+=dy*Math.min(1,dt*5)}P.ph+=dt;P.face=dx>1?1:dx<-1?-1:(P.face||1);
 if(P.id==='gosmo'){for(const g of G.gems)if(!g.mag&&Math.hypot(g.x-P.x,g.y-P.y)<150)g.mag=true;for(const it of G.items)if(it.k==='moeda'&&Math.hypot(it.x-P.x,it.y-P.y)<150){it.x+=(p.x-it.x)*.08;it.y+=(p.y-it.y)*.08}}
 else if(P.id==='lobinho'){P.cd-=dt;if(P.cd<=0){let best=null,bd=110;near(P.x,P.y,110,e=>{const dd=Math.hypot(e.x-P.x,e.y-P.y);if(dd<bd){bd=dd;best=e}});
  if(best){P.cd=.9;P.x+=(best.x-P.x)*.5;P.y+=(best.y-P.y)*.5;sparks(best.x,best.y,'#ffffff',3,180);hitEnemy(best,(5+p.lv*1.5)/p.dmgMul*Math.min(2,p.dmgMul),0,0,0,'pet')}else P.cd=.2}}}

// ================= SPAWN =================
function ringPos(extra){const p=G.p,a=Math.random()*Math.PI*2,d=Math.hypot(VW,VH)+40+(extra||0);return[p.x+Math.cos(a)*d,p.y+Math.sin(a)*d]}
function mkEnemy(def,x,y){const[type,,col]=def,B=EBASE[type],M=MAPS[G.map],k=(1+G.t/260+(G.t/650)**2)*(1+(M.mult-1)*Math.min(1,.35+G.t/600))*(G.endless?1+G.cycle*.6:1);
 return{type,x,y,hp:B.hp*k,max:B.hp*k,spd:B.spd*(.9+Math.random()*.2),dmg:B.dmg*(1+(M.mult-1)*.4),r:B.r,xp:B.xp,col:col||null,vx:0,vy:0,flash:0,slow:0,ph:Math.random()*6}}
function spawnEnemy(){const av=MAPS[G.map].en.filter(d=>G.t>=d[1]),pool=av.slice(-3),[x,y]=ringPos();G.enemies.push(mkEnemy(pick(pool),x,y))}
function spawnElite(){const av=MAPS[G.map].en.filter(d=>G.t>=d[1]),[x,y]=ringPos(),e=mkEnemy(pick(av.slice(-2)),x,y);e.elite=true;e.hp*=8;e.max*=8;e.r=Math.round(e.r*1.6);e.xp*=8;e.spd*=.9;e.dmg*=1.5;G.enemies.push(e)}
function spawnBoss(bi,hpMul){const B=BOSSES[bi],[x,y]=ringPos(-20),hp=B.hp*MAPS[G.map].mult*hpMul;
 G.boss={boss:true,bi,tier:B.tier,nome:B.nome+(G.endless?' +'+G.cycle:''),kind:B.kind,x,y,hp,max:hp,spd:B.spd,r:B.r,col:B.col,dmg:Math.max(14,22+B.tier*10)*(1+(MAPS[G.map].mult-1)*.5)*(G.endless?1+G.cycle*.3:1),vx:0,vy:0,flash:0,slow:0,ph:0,mode:'walk',st:3,shoot:2};
 G.enemies.push(G.boss);banner(G.boss.nome+' apareceu!');sfx('boss');G.shake=.4}
function spawnTick(dt){
 const t=G.t,cap=Math.min(560,20+t*.75);
 G.spawnAcc+=dt*(1.8+Math.min(t,1200)/26)*(G.boss?.6:1);
 while(G.spawnAcc>=1){G.spawnAcc--;if(G.enemies.length<cap)spawnEnemy()}
 G.eliteT-=dt;if(G.eliteT<=0){G.eliteT=(G.endless?28:42)+Math.random()*16;spawnElite()}
 G.swarm-=dt;if((G.boss||(!G.endless&&G.bossIdx<BOSSES.length&&BOSSES[G.bossIdx].t-G.t<10))&&G.swarm<8)G.swarm=8;
 if(G.swarm<=0){G.swarm=45;const p=G.p,R=Math.hypot(VW,VH)+30,def=MAPS[G.map].en[t>200?1:0],n=Math.round(34+Math.min(t,900)/30);
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2;G.enemies.push(mkEnemy(def,p.x+Math.cos(a)*R,p.y+Math.sin(a)*R))}banner('Uma horda se aproxima!')}
 if(!G.endless){if(G.bossIdx<BOSSES.length&&!G.boss&&G.t>=BOSSES[G.bossIdx].t){spawnBoss(G.bossIdx,1);G.bossIdx++}}
 else if(!G.boss&&G.t>=G.nextBoss){G.cycle++;spawnBoss((G.cycle-1)%BOSSES.length,1.5+G.cycle);G.nextBoss=G.t+120}
}
function bossAI(e,dt,dx,dy,d){
 e.st-=dt;
 if(e.mode==='dash'){e.x+=e.dvx*dt;e.y+=e.dvy*dt;if(Math.random()<.5)puff(e.x,e.y+e.r*.6,'#c8b0a0',14,.4);if(e.st<=0){e.mode='walk';e.st=e.kind==='alfa'?1.7:3}}
 else if(e.mode==='tele'){if(e.st<=0){e.mode='dash';e.st=.55;const ds=360+e.tier*40;e.dvx=dx/d*ds;e.dvy=dy/d*ds}}
 else{const s=e.spd*(e.slow>0?.7:1);e.x+=dx/d*s*dt;e.y+=dy/d*s*dt;e.shoot-=dt;
  const bd=Math.max(10,14+e.tier*7)*(1+(MAPS[G.map].mult-1)*.4)*(G.endless?1+G.cycle*.25:1),shot=(a,sp,r,col)=>G.eproj.push({x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:r||7,dmg:bd,life:5,col});
  if(e.kind==='rei'){
   if(e.shoot<=0){e.shoot=2.8;const n=12,off=Math.random()*6.3;for(let i=0;i<n;i++)shot(off+i/n*Math.PI*2,150,7,'#9bff6b')}
   e.sum=(e.sum??5)-dt;if(e.sum<=0){e.sum=7;for(let i=0;i<6;i++){const a=i/6*Math.PI*2;G.enemies.push(mkEnemy(['gota',0,'#a6f08a'],e.x+Math.cos(a)*60,e.y+Math.sin(a)*60))}G.fx.push({k:'ring',x:e.x,y:e.y,R:90,life:.4,max:.4,col:'#9bff6b'})}}
  else if(e.kind==='alfa'){
   if(e.shoot<=0){e.shoot=6;for(let i=0;i<4;i++){const a=i/4*Math.PI*2;G.enemies.push(mkEnemy(['lobo',0],e.x+Math.cos(a)*70,e.y+Math.sin(a)*70))}G.fx.push({k:'ring',x:e.x,y:e.y,R:110,life:.45,max:.45,col:'#9ab0ff'});banner('O Javali Alfa chamou a manada!')}}
  else if(e.kind==='colo'){
   if(e.shoot<=0){e.shoot=3.1;e.alt=!e.alt;if(e.alt){const n=16,off=Math.random()*6.3;for(let i=0;i<n;i++)shot(off+i/n*Math.PI*2,115,10,'#ffa04a');G.shake=Math.max(G.shake,.3);G.fx.push({k:'quake',x:e.x,y:e.y+20,R:120,life:.55,max:.55,cracks:[0,1,2,3,4,5,6].map(i=>i*.9+Math.random()*.4)})}
    else{const a0=Math.atan2(dy,dx);for(let i=-1;i<=1;i++)shot(a0+i*.22,235,12,'#c8a070')}}}
  else if(e.kind==='lich'){
   if(e.shoot<=0){e.shoot=2.6;e.alt=!e.alt;if(e.alt){for(let i=0;i<5;i++){const a=Math.atan2(dy,dx)+(i-2)*.5;G.eproj.push({x:e.x,y:e.y,vx:Math.cos(a)*150,vy:Math.sin(a)*150,r:8,dmg:bd,life:4.5,col:'#7dff9a',home:1})}}
    else{for(let i=0;i<6;i++){const a=i/6*Math.PI*2;G.enemies.push(mkEnemy(['esqueleto',0],G.p.x+Math.cos(a)*170,G.p.y+Math.sin(a)*170))}G.fx.push({k:'ring',x:G.p.x,y:G.p.y,R:175,life:.5,max:.5,col:'#a67dff'})}}}
  else if(e.kind==='cav'){
   if(e.spiral>0){e.spiral-=dt;e.sp2=(e.sp2||0)-dt;if(e.sp2<=0){e.sp2=.1;e.sa=(e.sa||0)+.5;shot(e.sa,150,6,'#c58cff');shot(e.sa+Math.PI,150,6,'#c58cff')}}
   else if(e.shoot<=0){e.shoot=3.4;e.spiral=1.6}}
  else{
   if(e.shoot<=0){e.shoot=1.9;e.alt=!e.alt;const a0=Math.atan2(dy,dx);
    if(e.alt){for(let i=-4;i<=4;i++)shot(a0+i*.11,230-Math.abs(i)*8,8,'#ff7a2e')}
    else{const n=24,off=Math.random()*6.3;for(let i=0;i<n;i++)shot(off+i/n*Math.PI*2,140,7,'#ffb347')}}}
  if(e.kind==='lich'){if(e.st<=0){e.st=6;puff(e.x,e.y,'#a67dff',50,.5);const a=Math.random()*6.283;e.x=G.p.x+Math.cos(a)*230;e.y=G.p.y+Math.sin(a)*230;puff(e.x,e.y,'#a67dff',50,.5);G.fx.push({k:'ring',x:e.x,y:e.y,R:70,life:.4,max:.4,col:'#a67dff'})}}
  else if(e.st<=0&&d<520){e.mode='tele';e.st=e.kind==='alfa'?.6:.95}}
}

// ================= LEVEL UP =================
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function skillPool(){const p=G.p;return CLASS_SK[p.cls].concat(p.job?[JOBS[p.job].arma]:[])}
function rollOptions(){
 const p=G.p,o=[],wo=Object.keys(p.weapons),po=Object.keys(p.passives),ev=[];
 for(const id of wo){const w=p.weapons[id];if(EVO[id]&&w.lv>=WMAX&&!w.evo&&p.passives[EVO[id].p])ev.push({k:'evo',id})}
 for(const id of skillPool()){const w=p.weapons[id];if(w){if(w.lv<WMAX){o.push({k:'w',id,lv:w.lv+1});o.push({k:'w',id,lv:w.lv+1})}}else if(wo.length<6)o.push({k:'w',id,lv:1})}
 for(const id in PASSIVES){const l=p.passives[id]||0;if(l){if(l<PASSIVES[id].max)o.push({k:'p',id,lv:l+1})}else if(po.length<5)o.push({k:'p',id,lv:1})}
 const seen=new Set(),out=ev.slice(0,1);for(const x of shuffle(o)){if(out.length>=3)break;const key=x.k+x.id;if(!seen.has(key)){seen.add(key);out.push(x)}}
 if(!out.length)return[{k:'cura'},{k:'ouro'}];return out;
}
function scoreOpt(o){const p=G.p;if(o.k==='evo')return 1000;
 if(o.k==='w'){const w=p.weapons[o.id];let s=w?50+w.lv*3:(Object.keys(p.weapons).length<6?62:20);if(o.id===CLASSES[p.cls].arma)s+=6;if(p.job&&JOBS[p.job].arma===o.id)s+=6;return s+Math.random()*3}
 if(o.k==='p'){let s=({vitalidade:52,forca:50,agilidade:48,armadura:45,regen:40,sorte:30,ima:28,botas:26}[o.id]||10)-(o.lv-1)*2;
  if(o.id==='vitalidade'&&p.maxHp<170)s+=15;if(o.id==='armadura'&&p.armor<2)s+=8;
  for(const id in p.weapons){const E=EVO[id];if(E&&E.p===o.id&&p.weapons[id].lv>=5)s+=30}return s+Math.random()*3}
 return o.k==='cura'?(p.hp<p.maxHp*.5?50:5):4}
function applyOpt(o){const p=G.p;
 if(o.k==='w')addWeapon(o.id);else if(o.k==='p'){p.passives[o.id]=o.lv;PASSIVES[o.id].fx(p);recalcHp()}
 else if(o.k==='evo'){p.weapons[o.id].evo=true;banner(EVO[o.id].nome+'!');sfx('evo');G.flash=.4;G.fx.push({k:'ring',x:p.x,y:p.y,R:210,life:.7,max:.7,col:'#ffd24a'})}
 else if(o.k==='cura')p.hp=p.maxHp;else if(o.k==='ouro')G.gold+=25}
function optName(o){return o.k==='evo'?EVO[o.id].nome:o.k==='w'?SK[o.id].nome+' '+o.lv:o.k==='p'?PASSIVES[o.id].nome+' '+o.lv:o.k==='cura'?'Poção':'Ouro'}
function autoPick(){const opts=rollOptions();let best=opts[0],bs=-1;for(const o of opts){const s=scoreOpt(o);if(s>bs){bs=s;best=o}}applyOpt(best);if(best.k!=='evo'){G.autoMsg={t:'+ '+optName(best),life:1.6}}sfx('lvl');return best}
function gainXp(v){const p=G.p;p.xp+=v*p.xpMul;while(p.xp>=p.next){p.xp-=p.next;p.lv++;p.next=Math.floor(6+p.lv*5+Math.pow(p.lv,1.9));G.fx.push({k:'lvlup',x:p.x,y:p.y,life:1.2,max:1.2});if(p.lv===12&&!p.job)G.queue.push('job');G.queue.push('lv')}processQueue()}

// ================= INPUT =================
const keys={};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if((e.key==='Escape'||e.key==='p')&&G&&!G.over)togglePause()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
let joy={on:false,id:null,ox:0,oy:0,x:0,y:0};
cv.addEventListener('pointerdown',e=>{if(joy.on)return;joy={on:true,id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(joy.on&&e.pointerId===joy.id){joy.x=e.clientX;joy.y=e.clientY;const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.hypot(dx,dy);if(d>70){joy.ox=joy.x-dx/d*70;joy.oy=joy.y-dy/d*70}}});
const jend=e=>{if(e.pointerId===joy.id)joy.on=false};cv.addEventListener('pointerup',jend);cv.addEventListener('pointercancel',jend);

// ================= UPDATE =================
function update(dt){
 const p=G.p;G.t+=dt;
 let mx=0,my=0;
 if(keys.w||keys.arrowup)my-=1;if(keys.s||keys.arrowdown)my+=1;if(keys.a||keys.arrowleft)mx-=1;if(keys.d||keys.arrowright)mx+=1;
 if(joy.on){const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.hypot(dx,dy);if(d>6){const m=Math.min(1,d/45);mx=dx/d*m;my=dy/d*m}}
 if(save.autoGame&&!joy.on&&!mx&&!my){const m=aiMove(dt);mx=m[0];my=m[1]}
 let ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml;ml=1}
 p.moving=ml>.05;if(p.moving){p.fx=mx/ml;p.fy=my/ml;if(Math.abs(mx)>.15)p.face=mx>0?1:-1;p.anim+=dt*12}
 const sp=p.spd*p.spdMul;p.x+=mx*sp*dt;p.y+=my*sp*dt;
 p.inv=Math.max(0,p.inv-dt);p.cast=Math.max(0,(p.cast||0)-dt);if(p.rage>0)p.rage-=dt;if(G.hint>0)G.hint=p.moving?Math.min(G.hint,.5)-dt:G.hint-dt;G.hurt=Math.max(0,G.hurt-dt);G.shake=Math.max(0,G.shake-dt);G.flash=Math.max(0,G.flash-dt*2);
 if(p.regen>0)p.hp=Math.min(p.maxHp,p.hp+p.regen*dt);
 buildHash();
 for(const id in p.weapons){const w=p.weapons[id];if(!FIRE[id])continue;w.cd-=dt;if(w.cd<=0){if(FIRE[id](w)===false)w.cd=.2;else{p.cast=.22;w.cdMax=Math.max(.15,SK[id].cd(w.lv)*p.cdMul);w.cd=w.cdMax}}}
 updOrbs(dt);updFalcon(dt);updShields(dt);updSmites(dt);updAngel(dt);updRings(dt);updPet(dt);
 if(p.barT>0){p.barT-=dt;if(p.barT<=0&&p.barrier>0)barrierPop()}
 spawnTick(dt);
 const far=Math.hypot(VW,VH)*1.7,damp=Math.pow(.004,dt);
 for(const e of G.enemies){
  if(e.dead)continue;e.flash-=dt;if(e.slow>0)e.slow-=dt;e.ph+=dt;
  const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;
  if(e.boss)bossAI(e,dt,dx,dy,d);
  else if(e.stun>0){e.stun-=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=damp;e.vy*=damp;continue}
  else{const s=e.spd*(e.slow>0?.45:1);e.x+=(dx/d*s+e.vx)*dt;e.y+=(dy/d*s+e.vy)*dt;e.vx*=damp;e.vy*=damp;if(d>far){const[x,y]=ringPos();e.x=x;e.y=y}}
  if(d<e.r+p.r-2){if(e.boss){if(p.inv<=0){hurtPlayer(e.dmg);p.inv=1;p.x+=dx/d*70;p.y+=dy/d*70;if(e.mode==='dash'){e.mode='walk';e.st=3}}}else hurtPlayer(e.dmg*(1+G.t/1000))}
 }
 for(const a of hash.values()){if(a.length<2)continue;const n=Math.min(a.length,14);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const A=a[i],B=a[j],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||.1,m=A.r+B.r;
   if(d<m){const push=(m-d)/2,ux=dx/d,uy=dy/d;if(!A.boss){A.x-=ux*push;A.y-=uy*push}if(!B.boss){B.x+=ux*push;B.y+=uy*push}}}}
 for(const q of G.proj){
  if(q.home){if(q.home.dead){let b=null,bd=1e12;for(const e of G.enemies){if(e.dead)continue;const d=(e.x-q.x)**2+(e.y-q.y)**2;if(d<bd){bd=d;b=e}}q.home=b}
   if(q.home){const ta=Math.atan2(q.home.y-q.y,q.home.x-q.x),ca=Math.atan2(q.vy,q.vx);let da=Math.atan2(Math.sin(ta-ca),Math.cos(ta-ca));const na=ca+Math.max(-7*dt,Math.min(7*dt,da)),sp=Math.min(460,Math.hypot(q.vx,q.vy)+500*dt);q.vx=Math.cos(na)*sp;q.vy=Math.sin(na)*sp}}
  if(q.k==='hammer'){q.age+=dt;q.spin+=dt*14;if(q.age>q.out){if(!q.back){q.back=1;q.hit=new Set()}const dx=p.x-q.x,dy=p.y-8-q.y,d=Math.hypot(dx,dy)||1;q.vx+=dx/d*1500*dt;q.vy+=dy/d*1500*dt;const sp=Math.hypot(q.vx,q.vy);if(sp>560){q.vx*=560/sp;q.vy*=560/sp}if(d<22&&q.age>q.out+.15)q.life=0}else{q.vx*=Math.pow(.25,dt);q.vy*=Math.pow(.25,dt)}}
  q.trail.push(q.x,q.y);if(q.trail.length>16)q.trail.splice(0,2);
  q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;if(q.life<=0)continue;
  if(q.k==='icelance'&&!LOW&&Math.random()<.5)part({k:'mote',x:q.x,y:q.y,vx:(Math.random()-.5)*40,vy:(Math.random()-.5)*40,life:.5,max:.5,col:'#dff8ff',r:2.5});
  if(q.k==='icelance'&&!LOW&&Math.random()<.9)part({k:'ice',x:q.x,y:q.y,vx:(Math.random()-.5)*50,vy:(Math.random()-.5)*50,life:.4,max:.4,col:'#bff6ff',r:3,rot:Math.random()*6,vr:6});
  if(q.k==='fogo'&&Math.random()<.7)flame(q.x-q.vx*.03+(Math.random()-.5)*8,q.y-q.vy*.03+(Math.random()-.5)*8,.45+Math.random()*.4*(q.r/8),-30-Math.random()*30,.3);
  if(q.k==='miss'&&!LOW&&Math.random()<.5)part({k:'mote',x:q.x,y:q.y,vx:(Math.random()-.5)*30,vy:(Math.random()-.5)*30,life:.4,max:.4,col:Math.random()<.5?'#e0b0ff':'#ff9af0',r:3});
  if((q.k==='fogo'||q.k==='farrow')&&!LOW&&Math.random()<.45)part({k:'ember',x:q.x+(Math.random()-.5)*8,y:q.y+(Math.random()-.5)*8,vx:(Math.random()-.5)*40,vy:-30-Math.random()*40,life:.45,max:.45,col:Math.random()<.5?'#ffb347':'#ff6a1a',r:2.5+Math.random()*2});
  near(q.x,q.y,q.r,e=>{if(q.life<=0||q.hit.has(e))return;if(Math.hypot(e.x-q.x,e.y-q.y)<q.r+e.r){q.hit.add(e);
   if(q.aoe){G.fx.push({k:'boom',x:q.x,y:q.y,R:q.aoe,life:.35,max:.35,col:'#ff8a3d'});fxs('xboom',q.x,q.y-q.aoe*.15,{s:q.aoe/60,life:.45,max:.45});fxs('fx1',q.x,q.y,{s:q.aoe/48,life:.4,max:.4,opt:1});fxs('xwave',q.x,q.y,{s:q.aoe/58,life:.4,max:.4,add:1,tint:'!#ffb050',opt:1});for(let i=0;i<(LOW?2:6);i++)flame(q.x+(Math.random()-.5)*q.aoe,q.y+(Math.random()-.5)*q.aoe*.6,.7+Math.random()*.5,-50-Math.random()*50,.45);sparks(q.x,q.y,'#ffb347',6,240);for(let i=0;i<(LOW?2:5);i++){const an=Math.random()*6.283,dd=Math.random()*q.aoe*.5;puff(q.x+Math.cos(an)*dd,q.y+Math.sin(an)*dd,i%2?'#ff6a1a':'#ffb347',q.aoe*.45,.45)}sfx('boom');hitArea(q.x,q.y,q.aoe,q.dmg,q.src);q.life=0}
   else{const s=Math.hypot(q.vx,q.vy)||1;hitEnemy(e,q.dmg,q.vx/s,q.vy/s,90,q.src);if(q.slow)e.slow=Math.max(e.slow,q.slow);if(q.k==='icelance'){G.fx.push({k:'spike',x:e.x,y:e.y+e.r*.5,s:.9,life:.6,max:.6});fxs('fx14',e.x,e.y-4,{s:.35,life:.3,max:.3,opt:1});fxs('xdiamond',e.x,e.y,{s:1.1,life:.3,max:.3,add:1});shards(e.x,e.y,'#dffaff',3,140)}else if(q.k==='lbolt'){stars(e.x,e.y,'#fff6c8',1,80)}else if(q.k==='miss'){fxs('xspark',e.x,e.y,{s:.9,life:.3,max:.3,add:1,tint:'!#e0a8ff',opt:1});stars(e.x,e.y,'#f0d0ff',2,90)}else if(q.k==='ghost')sparks(e.x,e.y,'#bffff4',3,180);if(--q.pierce<0)q.life=0}}});
 }
 for(const q of G.eproj){if(q.home&&q.life>1.5){const ta=Math.atan2(p.y-q.y,p.x-q.x),ca=Math.atan2(q.vy,q.vx),da=Math.atan2(Math.sin(ta-ca),Math.cos(ta-ca)),na=ca+Math.max(-1.9*dt,Math.min(1.9*dt,da)),sp=Math.hypot(q.vx,q.vy);q.vx=Math.cos(na)*sp;q.vy=Math.sin(na)*sp}q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;if(Math.hypot(q.x-p.x,q.y-p.y)<q.r+p.r-3&&p.inv<=0){hurtPlayer(q.dmg);q.life=0}}
 for(const z of G.zones){z.life-=dt;if(z.follow){z.x=p.x;z.y=p.y}if(z.vx){z.x+=z.vx*dt;z.y+=z.vy*dt}if(z.pull){const PR=z.R*1.5;z.rot+=dt*(z.k==='hole'?3:9);near(z.x,z.y,PR,e=>{if(e.boss)return;const dx=z.x-e.x,dy=z.y-e.y,d=Math.hypot(dx,dy)||1;if(d<PR&&d>6){const f=z.pull*dt*(.35+(1-d/PR));e.x+=dx/d*f;e.y+=dy/d*f}})}
  if(z.k==='hole'&&z.life<=0&&!z.done){z.done=1;G.fx.push({k:'boom',x:z.x,y:z.y,R:z.R*1.1,life:.5,max:.5,col:'#b47bff'});fxs('fx1',z.x,z.y,{s:z.R/45,life:.45,max:.45,tint:'#b47bff'});fxs('xboom',z.x,z.y-10,{s:z.R/55,life:.5,max:.5,tint:'#a060ff'});fxs('xwave',z.x,z.y,{s:z.R/40,life:.5,max:.5,add:1,tint:'!#c890ff'});stars(z.x,z.y,'#e0c8ff',6,200);G.shake=Math.max(G.shake,.15);sfx('boom');hitArea(z.x,z.y,z.R*.9,z.dmg*5,z.src,200)}
  if(z.k==='tornado'&&!LOW&&Math.random()<.5)part({k:'leaf',x:z.x+(Math.random()-.5)*z.R,y:z.y-Math.random()*z.R,vx:(Math.random()-.5)*120,vy:-40-Math.random()*60,life:.6,max:.6,col:Math.random()<.5?'#8fe07a':'#e8fff0',r:3,rot:Math.random()*6,vr:(Math.random()-.5)*16});
  if(z.k==='hole'&&!LOW)for(let hh=0;hh<2;hh++){const a=Math.random()*6.283,d=z.R*(1+Math.random()*.5);part({k:'mote',x:z.x+Math.cos(a)*d,y:z.y+Math.sin(a)*d*.6,vx:-Math.cos(a)*d*1.6,vy:-Math.sin(a)*d*1.0,life:.55,max:.55,col:Math.random()<.5?'#d8b8ff':'#8a5aff',r:2.5})}
  z.tt-=dt;if(z.tt<=0){z.tt=z.tick;hitArea(z.x,z.y,z.R,z.dmg,z.src,z.kb||0);
   if(z.heal&&Math.hypot(p.x-z.x,p.y-z.y)<z.R+6&&p.hp<p.maxHp){const h=Math.min(z.heal,p.maxHp-p.hp);p.hp+=h;z.hacc+=h;if(z.hacc>=4){addNum(p.x,p.y-52,'+'+Math.round(z.hacc),false,'heal');z.hacc=0}for(let i=0;i<2;i++)part({k:'plus',x:p.x+(Math.random()-.5)*30,y:p.y-10+(Math.random()-.5)*20,vx:0,vy:-55,life:.7,max:.7,col:'#9dffb0',r:3.5})}}
  if(z.k==='sanct'&&Math.random()<(LOW?.3:.75))motes(z.x,z.y,z.R*.95,Math.random()<.5?'#fff3b0':'#b8ffcc',1);
  if(z.k==='rain'){for(let i=0;i<2;i++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*z.R;G.fx.push({k:'fall',x:z.x+Math.cos(a)*d,y:z.y+Math.sin(a)*d,life:.22,max:.22,col:'#c8ff6a'})}}}
 for(const t of G.traps){t.arm-=dt;t.ph+=dt;if(t.arm>0)continue;let trig=false;near(t.x,t.y,26,e=>{if(!trig&&Math.hypot(e.x-t.x,e.y-t.y)<18+e.r)trig=true});
  if(trig){t.dead=true;G.fx.push({k:'boom',x:t.x,y:t.y,R:t.R,life:.4,max:.4,col:'#dcff4a'});sparks(t.x,t.y,'#f0ff8a',10,300);sfx('boom');hitArea(t.x,t.y,t.R,t.dmg,'armadilha',60,1.5)}}
 for(const m of G.meteors){m.t-=dt;if(m.t>0&&Math.random()<.8){const k=1-m.t/m.max;flame(m.x+160*(1-k)+(Math.random()-.5)*10,m.y-260*(1-k)+(Math.random()-.5)*10,.7+Math.random()*.5,-20,.35)}if(m.t<=0){fxs('xboom',m.x,m.y-m.R*.25,{s:m.R/56,life:.5,max:.5});fxs('xwave',m.x,m.y,{s:m.R/50,life:.45,max:.45,add:1,tint:'!#ff9040',opt:1});m.dead=true;G.fx.push({k:'boom',x:m.x,y:m.y,R:m.R,life:.5,max:.5,col:'#ff6a2e'});G.fx.push({k:'scorch',x:m.x,y:m.y,R:m.R*.85,life:1.5,max:1.5});fxs('fx1',m.x,m.y-6,{s:m.R/42,life:.45,max:.45});fxs('fx13',m.x,m.y,{s:m.R/80,life:.5,max:.5,opt:1});for(let i=0;i<(LOW?2:6);i++)part({k:'ember',x:m.x+(Math.random()-.5)*m.R,y:m.y+(Math.random()-.5)*m.R*.5,vx:(Math.random()-.5)*60,vy:-60-Math.random()*80,life:.8,max:.8,col:'#ffb347',r:3});G.shake=Math.max(G.shake,.15);sparks(m.x,m.y,'#ffb347',12,300);shards(m.x,m.y,'#6a3a2a',6,200);sfx('boom');hitArea(m.x,m.y,m.R,m.dmg,'meteoro')}}
 const mag=70*p.magMul;if(G.magT>0)G.magT=Math.max(0,G.magT-dt);
 for(const g of G.gems){const dx=p.x-g.x,dy=p.y-g.y,d=Math.hypot(dx,dy)||1;if(d<mag||G.magT>0)g.mag=true;
  if(g.mag){const s=Math.max(380,d*5);g.x+=dx/d*s*dt;g.y+=dy/d*s*dt}if(d<p.r+8){g.got=true;sfx('gem');gainXp(g.v)}}
 for(const it of G.items){const dx=p.x-it.x,dy=p.y-it.y,d=Math.hypot(dx,dy)||1;
  if(d<mag*.8||(G.magT>0&&it.k!=='bau')){const sp=Math.max(300,d*4);it.x+=dx/d*sp*dt;it.y+=dy/d*sp*dt}
  if(d<p.r+12){it.got=true;
   if(it.k==='moeda'){G.gold+=it.v;addNum(p.x,p.y-48,'+'+it.v,false,'gold');sfx('coin')}
   else if(it.k==='carne'){const h=Math.round(p.maxHp*.3);p.hp=Math.min(p.maxHp,p.hp+h);addNum(p.x,p.y-48,'+'+h,false,'heal')}
   else if(it.k==='ima'){G.magT=60;for(const g of G.gems)g.mag=true;banner('Ímã ativo por 1 minuto!');sfx('item')}
   else if(it.k==='card'){G.cards.push(it.ct);banner('Carta '+CARDS[it.ct][0]+'!');sfx('evo')}
   else if(it.k==='equip'){const ni=genItem(it.rar);G.loot.push(ni);banner(RARS[it.rar].n+': '+ni.nome);sfx('item')}
   else if(it.k==='bau'){p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.3);G.queue.push('bau');processQueue()}}}
 for(const f of G.fx)f.life-=dt;
 for(const n of G.nums){n.life-=dt;n.y+=n.vy*dt;n.vy*=Math.pow(.05,dt)}
 for(const q of G.parts){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.k!=='soul'&&q.k!=='plus'&&q.k!=='mote'&&q.k!=='leaf'){q.vx*=.9;q.vy*=.9}if(q.vr)q.rot+=q.vr*dt}
 if(G.banner&&(G.banner.life-=dt)<=0)G.banner=null;if(G.autoMsg&&(G.autoMsg.life-=dt)<=0)G.autoMsg=null;
 cDead(G.enemies);cLife(G.proj);cLife(G.eproj);cLife(G.zones);cDead(G.traps);cDead(G.meteors);
 cGot(G.gems);cGot(G.items);cLife(G.fx);cLife(G.nums);cLife(G.parts);
}

// ================= RUN SAVE / RESUME =================
const RKEY='aldor_run_v1';
function snapRun(){if(!G||G.over)return null;const p=G.p,bossAlive=!!G.boss;
 return{v:1,map:G.map,t:G.t,kills:G.kills,gold:G.gold,bossIdx:bossAlive&&!G.endless?G.boss.bi:G.bossIdx,endless:G.endless,won:G.won,cycle:bossAlive&&G.endless?G.cycle-1:G.cycle,nextBoss:bossAlive&&G.endless?G.t+5:G.nextBoss,
  eliteT:G.eliteT,swarm:G.swarm,dmgBy:G.dmgBy,loot:G.loot,cards:G.cards,queue:G.queue.concat(G.modal&&G.modal!=='win'?[G.modal]:[]),winModal:G.modal==='win',p:JSON.parse(JSON.stringify(p)),pet:G.pet?G.pet.id:null,nid:save.nid}}
function storeRun(){try{const s=snapRun();if(s)localStorage.setItem(RKEY,JSON.stringify(s))}catch(e){}}
function clearRun(){try{localStorage.removeItem(RKEY)}catch(e){}}
function loadRunSnap(){try{const s=JSON.parse(localStorage.getItem(RKEY));return s&&s.v===1&&s.p&&CLASSES[s.p.cls]?s:null}catch(e){return null}}
function resumeRun(s){const pm=save.map;save.map=s.map;newRun(s.p.cls);save.map=pm;save.nid=Math.max(save.nid,s.nid||0);
 Object.assign(G.p,s.p);G.p.inv=1.5;G.p.moving=false;for(const id in G.p.weapons)G.p.weapons[id].cd=.5;
 Object.assign(G,{t:s.t,kills:s.kills,gold:s.gold,bossIdx:s.bossIdx,endless:s.endless,won:s.won,cycle:s.cycle,nextBoss:s.nextBoss,eliteT:s.eliteT,swarm:Math.max(s.swarm,10),dmgBy:s.dmgBy||{},loot:s.loot||[],cards:s.cards||[],queue:s.queue||[],hint:0});
 G.pet=s.pet&&save.pets[s.pet]?{id:s.pet,x:G.p.x-30,y:G.p.y+10,ph:0,cd:0,face:1}:null;
 banner('Partida retomada!');storeRun();if(s.winModal){G.modal='win';$('win').classList.add('on')}else processQueue()}
