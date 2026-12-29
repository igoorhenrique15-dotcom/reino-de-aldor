// ================= ENDLESS TOWER: "Torre Sem Topo" =================
// One climb = many short floors in the same match: levels, spells and blessings stay from floor to floor.
// A camp every 5 floors lets the next climb start there, with a hero already built for that height.
// Everything about a floor (place, goal, rules, monsters, boss) comes from its number: it is the same for everybody.
// State of a climb (G.modo): f floor · i first floor · st painel|luta|limpo · ob goal · n/N progress · t time on the floor · bn blessings {id:n} · bl blessings still to pick
//   of offers · br spots {x,y,k,on} · cr crystal · ln light blades · nv levels waiting · sb floors won · pr prizes won
// save.torre: r best floor · c best by class · s best streak · p floors with the first prize taken · d/n day and floors won on it · ob climbs
const tSav=()=>{const t=save.torre&&typeof save.torre==='object'?save.torre:save.torre={};t.r=t.r|0;t.s=t.s|0;t.p=t.p|0;t.c=t.c||{};return t};
const tR=()=>(save.torre&&save.torre.r)|0;
const tRnd=(f,k)=>hsh(f*7919+k*31+17,k*104729+f*13+5)/4294967296,tPick=(f,k,l)=>l[Math.min(l.length-1,Math.floor(tRnd(f,k)*l.length))];
const tMix=(f,k,l)=>l.map((v,i)=>[tRnd(f,k+i*7),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);

// ----- strength of a floor: the first of the 60 floors follow the 12 places (5 floors each), from there on it grows for ever -----
const TORH=[.62,1,7,20,60,150,320,640,1200,2100,3500,5600,8800],TORDM=[.8,1.15,4,9,15,27,42,60,85,115,150,190,240];
const tInt=(A,f,g)=>{if(f>=60)return Math.min(1e200,A[12]*Math.pow(g,f-60));const q=f<5?(f-1)/4:f/5,i=Math.floor(q),k=q-i;return A[i]*Math.pow(A[i+1]/A[i],k)};
const torH=f=>tInt(TORH,f,1.15),torDm=f=>tInt(TORDM,f,1.057);
const torSet=f=>Math.floor((f-1)/5),torMapa=f=>{const s=torSet(f);return s<12?MORD[s]:MORD[Math.floor(tRnd(s,900)*12)]};
const torAlem=f=>Math.max(1,torH(f)/8800);// how far above the last place
// loot stays up to two places behind the strength of the floor: heroes climb further here than in a whole normal match
const torLv=f=>Math.max(0,Math.min(5.5,torSet(f)/2)-Math.min(1,(f-1)/20))+(f>60?.85*Math.log(torAlem(f))/Math.log(1.75):0);
// power of the heroes that stopped around each floor in the simulations (floors 1, 5, 10... 60)
const TORP=[40,60,85,110,250,500,1400,3400,7000,14e3,28e3,6e4,11e4],torPod=f=>{const v=tInt(TORP,f,1.1),k=Math.pow(10,Math.max(1,Math.floor(Math.log10(v))-1));return Math.round(v/k)*k};
const TORK=f=>(1+Math.min(f,5)*.3+clamp(f-5,0,20)*.42)*Math.pow(1.047,clamp(f-12,0,48)),TORF=f=>(1+clamp(f-5,0,20)*.04)*Math.pow(1.014,clamp(f-12,0,48));// monsters of a normal match also get stronger with time
// what G.D holds in a climb, so that every formula of the game sees the strength of the floor
const torD=f=>{const M=MAPS[torMapa(f)],k=torAlem(f),L=f>60?5.6/M.loot:1;return{n:'Andar '+f,c:'#9fd0ff',hp:torH(f)/M.mult,dm:torDm(f)/M.dm,loot:.8*L*Math.min(1e6,Math.pow(k,.33)),gn:Math.pow(L,1.2)*Math.min(1e5,Math.pow(k,.42)),lv:torLv(f)-M.lv,el:1,af:f<15?0:f<30?1:f<60?2:3,sp:1,d:''}};
const torXp=f=>600+220*Math.min(f,200),torMobHp=f=>26+Math.min(f,40)*2.3;

// ----- goals -----
const TORO={
 caca:{n:'Caçada',ic:'x:caveira',t:n=>`Derrote ${n} monstros`},
 resiste:{n:'Resistência',ic:'x:tempo',t:n=>`Fique de pé por ${n} segundos`},
 elite:{n:'Esquadrão',ic:'x:estrela',t:n=>`Derrote os ${n} elites do esquadrão`},
 altar:{n:'Braseiros',ic:'x:brasa',t:n=>`Acenda ${n} braseiros: fique dentro do círculo`},
 coleta:{n:'Estilhaços',ic:'x:po',t:n=>`Junte ${n} estilhaços de estrela`},
 guarda:{n:'Coração da Torre',ic:'x:escudo',t:n=>`Proteja o cristal por ${n} segundos`},
 chefe:{n:'Chefe',ic:'x:coroa',t:()=>'Derrote o chefe do andar'},
 grande:{n:'Grande Andar',ic:'x:coroa',t:()=>'Derrote os dois chefes'}
};
const torOb=f=>f%10===0?'grande':f%5===0?'chefe':f<5?['caca','resiste','altar','elite'][f-1]:tMix(torSet(f),50,['caca','resiste','elite','altar','coleta','guarda'])[(f-1)%5];
const torTaxa=f=>Math.min(5.2,2.3+f*.075);
const torN=(f,ob)=>{const R=torRegras(f),h=R.includes('horda')?1.4:R.includes('gigantes')?.6:1;return ob==='caca'?Math.round(torTaxa(f)*30*h/5)*5:ob==='resiste'?50:ob==='elite'?Math.round((5+Math.min(4,Math.floor(f/10)))*(R.includes('dupla')?1.5:1)):ob==='altar'?(f<10?3:4):ob==='coleta'?14:ob==='guarda'?45:ob==='chefe'?1:2};
const torTx=f=>{const o=torOb(f);return TORO[o].t(torN(f,o))};
const torBoss=(f,i)=>{const L=MAPS[torMapa(f)].bosses;return f%10?L[1+Math.floor(tRnd(f,70)*3)]:i?L[5]:L[3+Math.floor(tRnd(f,71)*2)]};
const torMons=f=>{const E=MAPS[torMapa(f)].en.map(e=>e[0]),a=Math.min(E.length-3,(f-1)%5+(f>5?1:0));return E.slice(a,a+3)};

// ----- rules of the floor -----
const TORR={
 rapidos:{n:'Pés Ligeiros',ic:'ps:botas',d:'Monstros 30% mais rápidos'},
 bombas:{n:'Pavio Aceso',ic:'sk:explosiva',d:'Alguns monstros explodem ao cair'},
 semcura:{n:'Ferida Aberta',ic:'sk:drenar',d:'Nada cura você neste andar'},
 escuro:{n:'Breu',ic:'sk:sombra',d:'Só se enxerga o que está perto'},
 dupla:{n:'Em Dobro',ic:'x:estrela',d:'Mais elites, sempre em dupla'},
 chefao:{n:'Golpe Secreto',ic:'x:magia',d:'O chefe aprende um ataque a mais',so:'b'},
 meteoros:{n:'Céu em Queda',ic:'sk:meteoro',d:'Meteoros caem onde o chão ficar vermelho'},
 casca:{n:'Casca Grossa',ic:'ps:armadura',d:'Monstros com 45% mais vida e 15% mais lentos'},
 horda:{n:'Casa Cheia',ic:'mon:gosma',d:'Muito mais monstros, um pouco mais fracos'},
 vidas:{n:'Duas Vidas',ic:'mon:esqueleto',d:'Um em cada quatro monstros se levanta de novo'},
 ventania:{n:'Ventania',ic:'sk:tornado',d:'O vento empurra você e muda de lado'},
 laminas:{n:'Lâminas de Luz',ic:'sk:laminas',d:'Linhas de luz cortam o andar depois do aviso'},
 sombra:{n:'A Sombra',ic:'mon:espectro',d:'Um vulto que não morre segue você'},
 vidro:{n:'Vidro',ic:'ps:precisao',d:'Você e os monstros causam 40% mais dano'},
 gigantes:{n:'Gigantes',ic:'mon:golem',d:'Poucos monstros, enormes e resistentes'},
 ouro:{n:'Andar Dourado',ic:'x:ouro',d:'Monstros derrubam muito mais moedas',bom:1},
 mare:{n:'Maré Arcana',ic:'x:altt',d:'Suas magias voltam bem mais rápido',bom:1}
};
const TORX=[['horda','gigantes'],['casca','rapidos'],['escuro','sombra'],['casca','gigantes']],TORRC={};
function torRegras(f){if(TORRC[f])return TORRC[f];const boss=f%5===0,n=f<3?0:f<16?1:f<36?2:f<61?3:4,o=[];
 if(f>2&&tRnd(f,300)<.13)o.push('ouro');else if(f>5&&tRnd(f,301)<.12)o.push('mare');let c=0;
 for(const k of tMix(f,310,Object.keys(TORR))){if(c>=n)break;const R=TORR[k];if(R.bom||R.so==='b'&&!boss||f<8&&(k==='semcura'||k==='sombra'||k==='escuro')||boss&&(k==='horda'||k==='gigantes'||k==='vidas')||k==='dupla'&&boss&&f%10||TORX.some(x=>x.includes(k)&&x.some(y=>y!==k&&o.includes(y))))continue;o.push(k);c++}
 return TORRC[f]=o}

// ----- blessings: one after each floor; strength counts on top of what the hero already has -----
const tLin=(p,k,v,n)=>{p[k]*=(1+v*n)/(1+v*(n-1))};
const TORB={
 forca:{n:'Punho de Pedra',ic:'ps:forca',d:'+12% de dano',mx:12,w:3,f:(p,n)=>tLin(p,'dmgMul',.12,n)},
 vida:{n:'Fôlego de Gigante',ic:'ps:vitalidade',d:'+15% de vida',mx:12,w:2.4,f(p,n){tLin(p,'maxHpMul',.15,n);recalcHp()}},
 pressa:{n:'Mãos Leves',ic:'ps:agilidade',d:'Magias 6% mais rápidas',mx:6,w:2.8,f(p){p.cdMul*=.94}},
 area:{n:'Eco Amplo',ic:'ps:area',d:'+8% de área',mx:6,w:1.7,f(p){p.area*=1.08}},
 critico:{n:'Olho de Coruja',ic:'ps:precisao',d:'+6% de crítico',mx:5,w:2,f(p){p.crit+=.06}},
 letal:{n:'Fio Gelado',ic:'sk:estocada',d:'+15% no dano dos críticos',mx:6,w:1.6,f:(p,n)=>tLin(p,'critD',.15,n)},
 passos:{n:'Pés de Nuvem',ic:'ps:botas',d:'+6% de velocidade',mx:4,w:.8,f(p){p.spdMul*=1.06}},
 couraca:{n:'Pele de Bronze',ic:'ps:armadura',d:'Recebe 7% menos dano',mx:6,w:2,f(p){p.dr=1-(1-p.dr)*.93}},
 fonte:{n:'Fonte Mansa',ic:'ps:regen',d:'+0,5% da vida por segundo',mx:5,w:1.5,f(p){p.regen+=p.maxHp*.005}},
 cacador:{n:'Quebra-Coroas',ic:'x:coroa',d:'+18% em chefes e elites',mx:8,w:1.5,f:(p,n)=>tLin(p,'bossMul',.18,n)},
 feras:{n:'Matilha da Torre',ic:'ps:dominio',d:'+25% de pets e invocações',mx:6,w:.7,f:(p,n)=>tLin(p,'petMul',.25,n)},
 saber:{n:'Livro Aberto',ic:'ps:sorte',d:'+20% de experiência',mx:4,w:1,f:(p,n)=>tLin(p,'xpMul',.2,n)},
 sorte:{n:'Bolso Fundo',ic:'x:ouro',d:'+20% de ouro e +10% de sorte',mx:4,w:.6,f(p){p.goldMul+=.2;p.luck*=1.1}},
 folego:{n:'Banquete',ic:'x:cura',d:'Cura tudo agora e cura mais ao vencer cada andar',mx:2,w:1.2,f(p){p.hp=p.maxHp}},
 escudo:{n:'Porta de Ferro',ic:'x:escudo',d:'Começa cada andar com uma barreira de 30% da vida',mx:3,w:1.3},
 sino:{n:'Sino de Guerra',ic:'x:sino',d:'A cada 25 abates, uma onda fere tudo em volta',mx:3,w:1.4},
 volta:{n:'Última Corda',ic:'sk:cura',d:'+1 segunda chance',mx:2,w:2.6,ra:1,f(p){p.revives++}}
};
function torBen(id){const m=G.modo,n=m.bn[id]=(m.bn[id]||0)+1;if(TORB[id].f)TORB[id].f(G.p,n)}
const torLivres=()=>Object.keys(TORB).filter(k=>(G.modo.bn[k]||0)<TORB[k].mx);
function torOferta(){const L=shuffle(torLivres()),o=[];for(const k of L){if(o.length>=3)break;if(TORB[k].ra&&Math.random()<.6)continue;o.push(k)}return o}
function torMelhor(l){const F=hLd(G.p.cls).foco,W={critico:{critico:2,letal:2},magia:{area:2,pressa:1},tanque:{vida:2,couraca:2,fonte:1},feras:{feras:4},fortuna:{sorte:2,saber:1}}[F]||{},p=G.p,low=p.hp<p.maxHp*.45;let b=l[0],s=-1;for(const k of l){const v=TORB[k].w+(W[k]||0)+(low&&k==='folego'?4:0)-(G.modo.bn[k]||0)*.12+Math.random()*.4;if(v>s){s=v;b=k}}return b}

// ----- camps -----
// where a climb may start: after every 5 floors won; whoever already won a place in the normal game starts at its height
const torPorta=()=>{let q=0;for(const i in save.dw)if(save.dw[i]>0&&MAPS[i])q=Math.max(q,MAPS[i].pos);return Math.min(56,q*5+1)};
const torMax=()=>Math.max(Math.floor(tR()/5)*5+1,torPorta());
function torSubir(f){f=clamp(f|0||1,1,torMax());const c=modoDe('torre').camp;c.f=f;modoIni('torre',{map:torMapa(f),dif:0,f,i:f,bn:{},bl:0,sb:0,pr:[],n:0,N:0})}
// levels: the hero of a camp has the experience of whoever climbed all the floors below
function torNiveis(lim){const m=G.modo,p=G.p;let n=0;while(m.nv>0&&p.lv<lim){if(m.nv<p.next&&m.nv!==Infinity){p.xp=m.nv;m.nv=0;break}m.nv-=p.next;p.lv++;p.next=Math.floor(6+p.lv*5+Math.pow(p.lv,1.9));n++}return n}
function torQuieto(f){const st=JSON.stringify(save.st),mu=save.mute;save.mute=true;try{f()}finally{save.mute=mu;save.st=JSON.parse(st);G.evo=0;G.banner=null;G.autoMsg=null}}
function torPronto(){const m=G.modo,p=G.p,n=torNiveis(600),mao=save.auto||save.autoGame?0:Math.min(3,n);torQuieto(()=>{for(let i=0;i<n-mao;i++)autoPick()});for(let i=0;i<mao;i++)G.queue.push('lv');m.nv=0;recalcHp();p.hp=p.maxHp;
 torQuieto(()=>{evCheck();evQueue()});const lim=()=>{G.fin=G.fin.filter(z=>z.k!=='_ev');G.evB=null;G.toasts.length=0};lim();processQueue();if(!G.modal)lim();p.inv=2.5}

// ----- a floor -----
function torAndar(){const m=G.modo,f=m.f,p=G.p,mp=torMapa(f);
 if(G.map!==mp||m.sm!==torSet(f)){G.map=mp;m.sm=torSet(f);G.seed=WSEED=(torSet(f)*37%4000)*9;p.x=p.y=0;G.lm={};G.corpses=[];G.items=[];G.gems=[];G.parts=[];G.fx=[];for(const k of['zones','traps','meteors','smites','rings','cursed','proj'])G[k]=[];for(const P of G.pets.concat(G.allies)){P.x=rnd(-50,50);P.y=rnd(20,50)}for(const k of['falcon','angel'])if(G[k]&&G[k].x!=null){G[k].x=0;G[k].y=-40}G.portal.on=false}
 torForca();torLimpa();m.st='luta';m.ob=torOb(f);m.N=torN(f,m.ob);m.n=0;m.t=0;m.el=0;m.br=[];m.cr=null;m.ln=[];m.vt=0;m.hz=2;m.ex=0;m.ac=torTaxa(f)*4;m.hl=null;
 if(m.ob==='altar')for(let i=0;i<m.N;i++)torPonto(i?m.br[i-1]:p,i?620:380);if(m.ob==='coleta')for(let i=0;i<3;i++)torPonto(p,rnd(300,560));
 if(m.ob==='guarda'){m.cr={x:p.x,y:p.y-70,hp:100}}
 if(m.bn.escudo)giveBarrier(p.maxHp*.3*m.bn.escudo,25);p.inv=Math.max(p.inv,1.2);banner('Andar '+f+': '+TORO[m.ob].n)}
function torForca(){const f=G.modo.f;G.dif=0;G.D=torD(f);G.lv=torLv(f)}
function torLimpa(){for(const e of G.enemies)if(!e.dead){e.dead=true;if(!e.prop&&inView(e))puff(e.x,e.y-8,'#cfe0ff',e.r*1.6,.4)}G.enemies=[];G.boss=null;for(const k of['eproj','hz','ez'])G[k].length=0;G.rift=null;hash.clear()}
function torPonto(o,d){const m=G.modo;for(let i=0;i<24;i++){const a=Math.random()*TAU,x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d;if(i<23&&(liqAt(x,y)||m.br.some(b=>!b.on&&Math.hypot(b.x-x,b.y-y)<170)))continue;m.br.push({x,y,k:0});return}}
const torTem=k=>torRegras(G.modo.f).includes(k);
// every monster made in the climb gets the strength of the floor here (the clock of the match does not count)
function torMob(e){const m=G.modo,f=m.f,B=MON[e.type],R=torRegras(f),L=torMons(f),av=k=>L.reduce((s,t)=>s+MON[t][k],0)/L.length;if(e.type==='duende'){e.hp=e.max=torMobHp(f)*3*torH(f)*TORK(f);return}
 let h=torMobHp(f)*Math.pow(B.hp/av('hp'),.6)*torH(f)*TORK(f),d=(8.5+Math.min(f,30)*.32)*(B.dmg/av('dmg'))*torDm(f)*TORF(f),x=torXp(f)*.95/(torTaxa(f)*36);
 if(R.includes('rapidos'))e.spd*=1.3;if(R.includes('casca')){h*=1.45;e.spd*=.85}if(R.includes('horda')){h*=.78;d*=.9;x*=.7}if(R.includes('vidro')){h/=1.4;d*=1.4}
 if(R.includes('gigantes')){h*=2.3;d*=1.2;x*=1.7;e.r=Math.round(e.r*1.35);e.k=(e.k||1)*1.35}
 e.hp=e.max=h;e.dmg=d/(1+G.t/1000);e.xp=x/(1+G.t/900)}
function torNasce(o){const[x,y]=ringPos(rnd(0,60)),e=mkEnemy(pick(torMons(G.modo.f)),x,y);if(o)e.alv=o;G.enemies.push(e);return e}
function torElite(at){const f=G.modo.f,ty=torMons(f),e=spawnElite(at),n=mkEnemy(ty[1+Math.floor(Math.random()*2)],e.x,e.y);
 // same powers, but a monster of this floor
 for(const k of['type','s','c','b','col','und','fly'])e[k]=n[k];e.k=n.k;e.r=Math.round(n.r*1.4*(e.pod&&e.pod.includes('gigante')?1.25:1));e.hp=e.max=n.hp*(f<8?6:9)*(e.pod&&e.pod.includes('gigante')?1.7:1);e.dmg=n.dmg*1.35;e.xp=n.xp*5;e.spd=n.spd*.92*(e.pod&&e.pod.includes('veloz')?1.35:1);return e}
function torChefe(){const m=G.modo,f=m.f,k=torBoss(f,m.n),[x,y]=ringPos(-30);spawnBoss(k,Math.min(5,1+f/12),1,{x,y});const b=G.boss,big=f%10===0,R=torRegras(f);
 b.hp=b.max=4300*(1+Math.min(f,60)/60)*torH(f)*Math.pow(TORK(f),.7)*(big?m.n?1.05:.75:1)*(R.includes('casca')?1.3:1)/(R.includes('vidro')?1.4:1);b.bud=b.hp*.04;const q=R.includes('vidro')?1.4:1;b.dmg*=.85*q*TORF(f);b.sd*=.85*q*TORF(f);if(R.includes('rapidos'))b.spd*=1.2;
 if(R.includes('chefao')){const l=XMV.filter(v=>!b.mv.includes(v));b.mv=b.mv.slice();b.mv.splice(1,0,tPick(f,72,l))}if(f>45)b.rgA=.5;if(big&&m.n)for(let i=0;i<(R.includes('dupla')?4:2);i++)torElite([x+(i%2?90:-90),y+30+i*14])}

// one step of the climb (takes the place of the usual spawning)
function torPasso(dt){const m=G.modo,p=G.p;
 if(m.st==='limpo'){m.t+=dt;p.inv=Math.max(p.inv,.3);G.enemies.length=0;for(const g of G.gems)g.mag=true;for(const i of G.items)i.mag=true;if(m.t>1.2&&(!G.gems.length&&!G.items.length||m.t>3.4)&&!G.queue.length&&!(G.dying>0))torPainel(1);return}
 if(m.st!=='luta')return;
 if(m.nv!=null&&m.nv>0){if(p.job||p.lv<12&&m.nv<p.next)torPronto();else if(!G.queue.includes('job')){G.queue.push('job');processQueue()}return}
 const f=m.f,R=torRegras(f),ob=m.ob;m.t+=dt;
 // monsters
 const teto=Math.min(LOW?130:170,44+f*3)*(R.includes('horda')?1.4:R.includes('gigantes')?.5:1),boss=ob==='chefe'||ob==='grande',tx=torTaxa(f)*(R.includes('horda')?1.45:R.includes('gigantes')?.5:1)*(boss?.45:ob==='elite'?.55:ob==='caca'?1.35:ob==='guarda'?.75:1);
 m.ac+=tx*dt;while(m.ac>=1){m.ac--;if(G.enemies.length<teto)torNasce(ob==='guarda'&&Math.random()<.4?m.cr:null)}
 if(!boss&&ob!=='elite'&&f>2&&!m.el&&m.t>14){m.el=1;for(let i=0;i<(R.includes('dupla')?4:1);i++)torElite()}
 // rules
 if(R.includes('semcura')){const rv=p.revives+p.fenix;if(m.hl==null||rv!==m.rv)m.hl=p.hp;if(p.hp>m.hl)p.hp=m.hl;m.hl=p.hp;m.rv=rv}
 if(R.includes('mare'))p.buff.tempo=Math.max(p.buff.tempo||0,.5);
 if(R.includes('ventania')){const a=torVento();p.x+=a[0]*40*dt;p.y+=a[1]*40*dt}
 const dor=torDm(f)*TORF(f)*13;m.hz-=dt;
 if(m.hz<=0){m.hz=1.5;if(R.includes('meteoros'))for(let i=0;i<3;i++){const a=Math.random()*TAU,d=i?rnd(70,260):rnd(0,30);G.hz.push({k:'circ',x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d*.9,R:50,t:1.15+i*.15,max:1.15+i*.15,dmg:dor,col:'#ff7a2a',v:'fogo'})}
  if(R.includes('laminas')&&(m.lz=!m.lz)){const a=Math.random()*Math.PI,L=1100,x=p.x+rnd(-30,30)-Math.cos(a)*L/2,y=p.y+rnd(-30,30)-Math.sin(a)*L/2;G.hz.push({k:'line',x,y,a,L,w:14,t:1.15,max:1.15,vis:1,col:'#ffe27a'});m.ln.push({x,y,a,L,t:1.15})}}
 for(const l of m.ln){const o=l.t;l.t-=dt;if(o>0&&l.t<=0){const rx=p.x-l.x,ry=p.y-l.y;if(Math.abs(rx*Math.sin(l.a)-ry*Math.cos(l.a))<14+p.r*.6)hurtPlayer(dor);sfx('zap')}}m.ln=m.ln.filter(l=>l.t>-.25);
 if(R.includes('sombra')&&m.t>3&&!G.enemies.some(e=>e.vulto)){const[x,y]=ringPos(),e=mkEnemy('espectro',x,y);e.vulto=1;e.imm=1e9;e.hp=e.max=1e9;e.spd=66;e.k=1.5;e.r=17;e.b='ghost';e.dmg*=1.25;G.enemies.push(e)}
 if(R.includes('ouro')&&!m.ex&&m.t>8){m.ex=1;const a=Math.random()*TAU,e=mkEnemy('duende',p.x+Math.cos(a)*220,p.y+Math.sin(a)*220);e.life=22;G.enemies.push(e);banner('Um Duende do Tesouro!')}
 if(G.over||G.dying>0)return;
 // goal
 if(ob==='resiste')m.n=Math.min(m.N,m.t);
 else if(ob==='elite'){const viv=G.enemies.filter(e=>e.esq&&!e.dead).length,fal=m.N-m.n-viv;if(fal>0&&(viv<1||m.t<2&&viv<Math.ceil(m.N/3))){const q=Math.min(fal,Math.ceil(m.N/3));for(let i=0;i<q;i++)torElite().esq=1;banner(m.t<2?'O esquadrão chegou!':'Reforço do esquadrão!');sfx('boss')}}
 else if(ob==='altar'||ob==='coleta')for(const b of m.br){if(b.on)continue;const d=Math.hypot(b.x-p.x,b.y-p.y);
  if(ob==='coleta'){if(d<34){b.on=1;m.n++;fx('ring',b.x,b.y,60,.4,'#bfe8ff');stars(b.x,b.y-10,'#e8f8ff',10,170);sfx('item');m.br=m.br.filter(q=>q!==b);if(m.n+m.br.length<m.N)torPonto(p,rnd(340,600));break}}
  else if(d<72){b.k+=dt/3.2;if(b.k>=1){b.k=1;b.on=1;m.n++;fx('ring',b.x,b.y,170,.7,'#ffb04a');fx('pillar',b.x,b.y,38,.8,'#ffd98a');sfx('evo');hitArea(b.x,b.y,170,40+p.lv*4,'uq',220);banner('Braseiro aceso! '+m.n+' de '+m.N)}}else b.k=Math.max(0,b.k-dt*.1)}
 else if(ob==='guarda'){const c=m.cr;m.n=Math.min(m.N,m.t);let q=0;for(const e of G.enemies)if(!e.dead&&!e.vulto&&!e.prop&&Math.hypot(e.x-c.x,e.y-c.y)<e.r+34){q+=e.elite?4:1;if(e.at<=0)e.at=.35}if(q){c.hp-=Math.min(14,q)*.42*dt;c.fl=.15;if(c.hp<=0){c.hp=0;torPerde('O cristal se partiu!')}}else if(c.fl>0)c.fl-=dt}
 else if(boss&&!G.boss&&m.n<m.N&&m.t>(m.bt||0)+1.2)torChefe();
 if(m.st==='luta'&&m.n>=m.N&&!G.over&&!(G.dying>0))torVence()}
function torPerde(t){banner(t);G.modo.ca=t;G.dying=1.4;G.shake=.5;G.p.inv=9;sfx('boom')}
const torVento=()=>{const m=G.modo,k=Math.floor(m.t/8),a=tRnd(m.f,400+k)*TAU,s=Math.min(1,(m.t%8)/1.2);return[Math.cos(a)*s,Math.sin(a)*s]};
function torMorte(e){const m=G.modo,p=G.p;if(m.st!=='luta')return;const f=m.f;
 if(m.ob==='caca'&&!e.boss)m.n++;else if(m.ob==='elite'&&e.esq)m.n++;
 if(!e.boss&&!e.elite){if(torTem('bombas')&&Math.random()<.22&&G.hz.length<14)G.hz.push({k:'circ',x:e.x,y:e.y,R:62,t:.95,max:.95,dmg:e.dmg*1.2,col:'#ff8a3a',v:'bomba'});
  if(torTem('vidas')&&!e.re&&Math.random()<.25){const x=e.x,y=e.y,ty=e.type;G.later.push({t:.9,f(){if(!G.modo||G.modo.st!=='luta'||!MON[ty])return;const q=mkEnemy(ty,x,y);q.re=1;q.hp*=.5;q.max*=.5;fx('ring',x,y,30,.35,'#9affc0');G.enemies.push(q)}})}
  if(torTem('ouro')&&Math.random()<.3&&G.items.length<70)G.items.push({x:e.x,y:e.y,k:'moeda',v:3+Math.round(G.lv*2)})}
 if(m.bn.sino&&(m.sk=(m.sk||0)+1)>=25&&!m.si){m.sk=0;m.si=1;G.later.push({t:.05,f(){m.si=0;const q=G.p,r=190*Math.min(1.6,q.area);fx('ring',q.x,q.y,r,.55,'#ffd98a');fx('ring',q.x,q.y,r*.6,.4,'#ffffff');sfx('holy');hitArea(q.x,q.y,r,(34+q.lv*4)*m.bn.sino,'uq',200)}})}}

// ----- floor won: records and prizes -----
const torOuro=f=>{const v=Math.min(1e15,200*Math.pow(torH(f)/.62,.42)),k=v>=1e4?100:10;return Math.round(v/k)*k},torHoje=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
// first prize of a floor: gold and dust always; fragments every 5; items and eggs at the milestones
function torPremio(f){const o={ouro:torOuro(f),po:Math.round(4+Math.min(f,120)*.8+Math.min(1e6,Math.pow(torAlem(f),.3))*2)};if(f%5===0)o.fr=2+Math.min(8,Math.floor(f/10));if(f===10)o.it=[3];if(f%25===0){o.it=f===25?[3]:f===100?[4,4]:[4];o.po*=4;o.ouro*=3}if(f===25||f===75||f>100&&f%50===0)o.ovo=f===25?1:2;return o}
const torDia=f=>({ouro:Math.round(torOuro(f)*.9/10)*10,po:6+Math.round(Math.min(f,120)*.5),fr:2});
const torOvo=q=>{const l=Object.keys(PETS).filter(k=>PETS[k].ovo&&!!PETS[k].sec===(q>1)),n=l.filter(k=>!save.pt[k]);return pick(n.length?n:l)};
function torDa(P,out){save.gold+=P.ouro||0;save.po+=P.po||0;if(P.fr)save.fr=(save.fr|0)+P.fr;for(const r of P.it||[]){const it=genItem(r,{cls:G.p.cls});save.inv.push(it);guAcheiItem(it);out.push(['it:'+it.base+':'+it.rar,RARS[it.rar].n+': '+itName(it)])}if(P.ovo){const id=torOvo(P.ovo),novo=gainPet(id);out.push(['pet:'+id,PETS[id].nome+(novo?' nasceu!':' ganhou experiência')])}}
function torVence(){const m=G.modo,f=m.f,p=G.p,T=tSav(),P={ouro:0,po:0,fr:0},ex=[];m.st='limpo';m.t=0;torLimpa();sfx('evo');G.flash=.45;fx('ring',p.x,p.y,300,.8,'#ffe08a');fx('pillar',p.x,p.y,42,1,'#fff0b0');banner('Andar '+f+' vencido!');
 const lvAnt=G.lv;m.sb++;m.rec=f>T.r?1:0;T.r=Math.max(T.r,f);T.c[p.cls]=Math.max(T.c[p.cls]|0,f);T.s=Math.max(T.s,m.sb);
 for(let g=T.p+1,k=0;g<=f&&k<400;g++,k++){const q=torPremio(g);G.lv=torLv(g);torDa(q,ex);P.ouro+=q.ouro;P.po+=q.po;P.fr+=q.fr||0;m.np=(m.np||0)+1}T.p=Math.max(T.p,f);G.lv=lvAnt;
 const h=torHoje();if(T.d!==h){T.d=h;T.n=0}T.n++;let dia=0;if(T.n===3){const q=torDia(f);torDa(q,ex);P.ouro+=q.ouro;P.po+=q.po;P.fr+=q.fr;dia=1}
 m.go=(m.go||0)+P.ouro;m.gp=(m.gp||0)+P.po;m.gf=(m.gf||0)+P.fr;for(const q of ex)if(m.pr.length<12)m.pr.push(q);m.ga={ouro:P.ouro,po:P.po,fr:P.fr,ex:ex.slice(0,6),dia};
 p.hp=Math.min(p.maxHp,p.hp+p.maxHp*(.3+.3*(m.bn.folego||0)));m.of=null;persist();storeRun()}

// ----- the window between floors -----
let torTm=null;
const tIc=(ic,n)=>`<span class="tor-c">${img(ic)}${n}</span>`;
const torGan=P=>[P.ouro?tIc('x:ouro','+'+fmtN(P.ouro)):'',P.po?tIc('x:po','+'+fmtN(P.po)):'',P.fr?tIc('x:carta','+'+P.fr):''].join('');
const torRegHtml=f=>{const R=torRegras(f);return R.length?R.map(k=>`<div class="tor-r${TORR[k].bom?' bom':''}">${img(TORR[k].ic)}<span><b>${TORR[k].n}</b><small>${TORR[k].d}</small></span></div>`).join(''):'<p class="tor-n">Sem regra especial.</p>'};
const torInfo=f=>`<div class="tor-ob">${img(f%5?TORO[torOb(f)].ic:'boss:'+torBoss(f,f%10?0:1))}<span><b>${TORO[torOb(f)].n}</b><small>${torTx(f)}</small></span></div>${torRegHtml(f)}`;
function torPainel(prox){const m=G.modo;if(prox){m.f++;m.bl=1;torForca()}m.st='painel';G.modal='torre';if(m.bl>0&&!(m.of&&m.of.length))m.of=torOferta();storeRun();torDesenha();$('torp').classList.add('on');$('torp').scrollTop=0;torConta()}
function torDesenha(){const m=G.modo,A=m.ga,f=m.f,ini=m.sb===0;$('tort').textContent=ini?'Andar '+f:'Andar '+(f-1)+' vencido!';$('torl').textContent=ini?MAPS[torMapa(f)].nome:m.rec?'Novo recorde':'Subida: '+m.sb;
 $('torb').innerHTML=(A&&!ini?(A.ouro||A.ex.length?`<div class="tor-g">${torGan(A)}</div>${A.dia?'<p class="tor-n up">Prêmio do dia recebido!</p>':''}${A.ex.map(q=>`<div class="tor-x">${img(q[0])}<b>${esc(q[1])}</b></div>`).join('')}`:''):'')
 +`${ini?'':`<h3 class="tor-h">Próximo: andar ${f}<small>${MAPS[torMapa(f)].nome}</small></h3>`}<h4 class="tor-h4">Objetivo e regras do andar</h4>${torInfo(f)}`
 +(m.bl>0?`<h3 class="tor-h">Escolha uma bênção${m.bl>1?`<small>faltam ${m.bl}</small>`:''}</h3>${m.of.map(k=>`<button class="opt" data-tb="${k}">${img(TORB[k].ic)}<span><b>${TORB[k].n}<span class="tag">${m.bn[k]?'Nv '+(m.bn[k]+1):'NOVA'}</span></b><small>${TORB[k].d}</small></span></button>`).join('')}`:`<button class="pri big tor-go" data-tb="">Começar</button>`)
 +`<p class="tor-n" id="torct"></p><div class="row"><button class="sm" data-tq="1">${ini?'Sair e guardar tudo':'Descer com os prêmios'}</button></div>`}
function torToca(k){const m=G.modo;if(!m||m.st!=='painel')return;if(k&&TORB[k]&&m.bl>0){torBen(k);m.bl--;m.of=null;sfx('evo');if(m.bl>0){m.of=torOferta();if(!m.of.length)m.bl=0}if(m.bl>0){torDesenha();storeRun();torConta();return}}
 clearInterval(torTm);torTm=null;$('torp').classList.remove('on');G.modal=null;m.ga=null;torAndar();storeRun();processQueue()}
// with the automatic modes on, the window answers by itself after some seconds
function torConta(){clearInterval(torTm);torTm=null;if(!save.autoGame&&!save.auto)return;let n=8;const tick=()=>{if(!G||G.modal!=='torre'){clearInterval(torTm);torTm=null;return}if(!save.autoGame&&!save.auto){clearInterval(torTm);torTm=null;$('torct').textContent='';return}if(document.hidden)return;if(n<=0){torToca(G.modo.bl>0?torMelhor(G.modo.of):'');return}$('torct').textContent='Automático em '+n+'s';n--};torTm=setInterval(tick,1000);tick()}
$('torb').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!G||G.modal!=='torre')return;if(b.dataset.tq){clearInterval(torTm);torTm=null;$('torp').classList.remove('on');G.modal=null;G.modo.sai=1;G.sai=1;endRun();return}torToca(b.dataset.tb)});

// ----- drawing in the match -----
function torChao(){const m=G.modo,T=G.t;if(m.st!=='luta')return;
 for(const b of m.br){if(!vis(b.x,b.y,110))continue;const at=m.ob==='altar',c=at?b.on?'#ffb04a':'#8fd0ff':'#bfe8ff';if(at){ctx.save();ctx.translate(b.x,b.y);ctx.scale(1,.62);ctx.fillStyle=rgba(c,.12);ctx.beginPath();ctx.arc(0,0,72,0,7);ctx.fill();ringGlow(0,0,72,c,.7,3);if(!b.on&&b.k>0){ctx.strokeStyle='#ffd24a';ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,72,-Math.PI/2,-Math.PI/2+TAU*b.k);ctx.stroke()}ctx.restore();decSpr('braseiro',0,b.x,b.y+8,1);
   if(b.on){add(1);glow(b.x,b.y-52,42+Math.sin(T*9)*4,'#ff9a3a',.8,true);add(0)}else{add(1);glow(b.x,b.y-52,20,'#6fa8ff',.5);add(0)}}
  else{const y=b.y-16+Math.sin(T*3+b.x)*5;ctx.fillStyle='rgba(8,10,30,.35)';ctx.beginPath();ctx.ellipse(b.x,b.y+6,13,5,0,0,7);ctx.fill();add(1);glow(b.x,y,38,'#8fdcff',.75);add(0);torEstrela(b.x,y,15,T)}}
 const c=m.cr;if(c&&vis(c.x,c.y,120)){const y=c.y-34+Math.sin(T*2)*3,h=c.hp/100,k=h>.5?'#7fe8ff':h>.25?'#ffd24a':'#ff6a5a';ctx.save();ctx.translate(c.x,c.y+6);ctx.scale(1,.5);ringGlow(0,0,40,k,.7,3);ctx.restore();add(1);glow(c.x,y,60,k,.55+.1*Math.sin(T*4));add(0);torCristal(c.x+(c.fl>0?Math.sin(T*70)*2:0),y,26,k,c.fl>0);ctx.fillStyle='rgba(6,8,24,.85)';ctx.fillRect(c.x-32,c.y+16,64,8);ctx.fillStyle=k;ctx.fillRect(c.x-31,c.y+17,62*h,6)}
 for(const e of G.enemies)if(e.vulto&&vis(e.x,e.y,60)){ctx.save();ctx.translate(e.x,e.y+8);ctx.scale(1,.45);ringGlow(0,0,30+Math.sin(T*6)*3,'#c05aff',.9,3);ctx.restore()}}
function torEstrela(x,y,r,t){ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*1.6)*.25);ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,q=i%2?r*.42:r;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q)}ctx.closePath();ctx.fillStyle='#e8f8ff';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#2a5a9a';ctx.stroke();ctx.fillStyle='#8fd8ff';ctx.beginPath();ctx.arc(0,0,r*.26,0,7);ctx.fill();ctx.restore()}
function torCristal(x,y,s,c,w){ctx.save();ctx.translate(x,y);const P=[[0,-1.25],[.62,-.5],[.62,.45],[0,1.1],[-.62,.45],[-.62,-.5]],q=(a,f)=>{ctx.beginPath();for(const i of a)ctx.lineTo(P[i]?P[i][0]*s:0,P[i]?P[i][1]*s:-.35*s);ctx.closePath();ctx.fillStyle=f;ctx.fill()};q([0,1,9],lighten(c,.5));q([0,9,5],'#ffffff');q([5,9,3,4],lighten(c,.25));q([9,1,2,3],darken(c,.28));ctx.beginPath();for(const v of P)ctx.lineTo(v[0]*s,v[1]*s);ctx.closePath();if(w){ctx.fillStyle='rgba(255,80,60,.45)';ctx.fill()}ctx.lineWidth=2.5;ctx.strokeStyle='#10203a';ctx.stroke();ctx.restore()}
// darkness, blades and wind; warnings and enemy shots always stay above the darkness, in every graphics mode
function torCeu(){const m=G.modo,p=G.p;if(m.st!=='luta')return;const R=torRegras(m.f);
 if(R.includes('escuro')){const g=ctx.createRadialGradient(p.x,p.y-10,90,p.x,p.y-10,250);g.addColorStop(0,'rgba(3,4,18,0)');g.addColorStop(.55,'rgba(3,4,18,.55)');g.addColorStop(1,'rgba(3,4,18,.93)');ctx.fillStyle=g;ctx.fillRect(p.x-VW-60,p.y-VH-90,VW*2+120,VH*2+180);
  for(const h of G.hz)if(h.k==='circ'){ctx.strokeStyle='rgba(255,110,90,.9)';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(h.x,h.y,h.R,h.R*.92,0,0,7);ctx.stroke()}
  for(const e of G.enemies)if(!e.dead&&(e.boss||e.elite||e.vulto)&&vis(e.x,e.y,40)){ctx.fillStyle=e.boss?'#ff5a4a':'#ffb04a';for(const s of[-5,5]){ctx.beginPath();ctx.arc(e.x+s,e.y-e.r*.9,2.6,0,7);ctx.fill()}}}
 for(const l of m.ln){const ux=Math.cos(l.a),uy=Math.sin(l.a),ln=(w,c)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(l.x,l.y);ctx.lineTo(l.x+ux*l.L,l.y+uy*l.L);ctx.stroke()};if(l.t>0){ln(2,'rgba(255,120,90,'+(.5+.4*(1-l.t/1.15))+')')}else{const k=1+l.t/.25;ln(34*k,'rgba(255,214,110,.45)');ln(18*k,'rgba(255,244,200,.9)')}}
 if(R.includes('ventania')){const[a,b]=torVento();ctx.strokeStyle='rgba(225,240,255,.4)';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<14;i++){const s=((G.t*300+i*173)%700)-350,o=((i*97)%560)-280,x=p.x+a*s-b*o,y=p.y+b*s+a*o;ctx.moveTo(x,y);ctx.lineTo(x-a*34,y-b*34)}ctx.stroke()}}
// goal and progress: under the boosts on phones, between the bars and the numbers on wide screens. Returns the height used on the left
let torHy=[0,0,null];// the panel does not jump each time a boost ends
function torHud(BY){const m=G.modo,f=m.f,O=TORO[m.ob];if(!O||m.st==='painel')return 0;
 if(m.st==='luta'){if(m.ob==='altar'||m.ob==='coleta')for(const b of m.br)if(!b.on)edgeArrow(b.x,b.y,m.ob==='altar'?'#ffb04a':'#8fdcff',(x,y)=>m.ob==='altar'?ctx.drawImage(icon('x:brasa'),x-11,y-11,22,22):torEstrela(x,y,11,0));if(m.cr)edgeArrow(m.cr.x,m.cr.y,'#7fe8ff',(x,y)=>torCristal(x,y,9,'#7fe8ff'));if(m.ob==='elite')for(const e of G.enemies)if(e.esq&&!e.dead)edgeArrow(e.x,e.y,'#ff9a3a',(x,y)=>skull(x,y,.8));if(G.boss&&!G.boss.dead)edgeArrow(G.boss.x,G.boss.y,'#ff4a3a',(x,y)=>skull(x,y,.9))}
 const wide=W>=780;if(BY>=torHy[0]||torHy[2]!==G){torHy=[BY,G.t,G]}else if(G.t-torHy[1]>4)torHy=[BY,G.t,G];const by=torHy[0],R=torRegras(f),h=42,w=wide?Math.min(330,W-570):Math.min(236,W-166),x=wide?(250+W-300-w)/2+6:12,y=wide?40:Math.max(by+2,180),done=m.st==='limpo';
 ctx.fillStyle='rgba(12,16,46,.8)';rr(x,y,w,h,10);ctx.fill();ctx.strokeStyle=done?'#7dff9a':'rgba(255,215,120,.8)';ctx.lineWidth=1.5;ctx.stroke();
 hudText('Andar '+f,x+8,y+17,14,'#ffe08a');const aw=ctx.measureText('Andar '+f).width,is=16,rx=x+w-7-R.length*(is+2),nw=rx-(x+aw+20);if(nw>34){ctx.font='13px "Lilita One",sans-serif';const cabe=ctx.measureText(O.n).width<=nw;if(cabe)hudText(O.n,x+aw+15,y+17,13,'#ffffff')}
 ctx.imageSmoothingEnabled=true;R.forEach((k,i)=>ctx.drawImage(icon(TORR[k].ic),rx+i*(is+2),y+4,is,is));
 let v=m.n/Math.max(1,m.N),s=Math.floor(m.n)+' / '+m.N;if(done){v=1;s='Vencido!'}else if(m.ob==='resiste'||m.ob==='guarda')s=Math.ceil(m.N-m.n)+'s'+(m.cr?' · cristal '+Math.ceil(m.cr.hp)+'%':'');else if(m.ob==='chefe'||m.ob==='grande'){if(G.boss){v=1-G.boss.hp/G.boss.max;if(m.N>1)v=(m.n+v)/2}s=m.N>1?'Chefe '+Math.min(2,m.n+1)+' de 2':'Derrote o chefe'}
 gloss(x+8,y+25,w-16,11,v,done?'#b0ffb8':'#ffe08a',done?'#1fa84a':'#d8891a',s);return wide?0:y-BY+h+6}
// the automatic hero knows the goals
function torIa(pull,hp){const m=G.modo,p=G.p;if(m.st!=='luta')return;if(m.ob==='altar'||m.ob==='coleta'){let b=null,d=1e9;for(const q of m.br)if(!q.on){const e=Math.hypot(q.x-p.x,q.y-p.y)-q.k*300;if(e<d){d=e;b=q}}if(b&&hp>.25){const e=Math.hypot(b.x-p.x,b.y-p.y);pull(b.x,b.y,m.ob==='altar'&&e<26?1:6)}}
 else if(m.cr){const d=Math.hypot(m.cr.x-p.x,m.cr.y-p.y);if(d>CLASSES[p.cls].pref+70)pull(m.cr.x,m.cr.y,d>260&&hp>.4?3:.9)}
 else if(m.ob==='elite'&&hp>.4){let b=null,d=1e9;for(const e of G.enemies)if(e.esq&&!e.dead){const q=Math.hypot(e.x-p.x,e.y-p.y);if(q<d){d=q;b=e}}if(b&&d>CLASSES[p.cls].pref+60)pull(b.x,b.y,.9)}}
const torPausa=()=>{const m=G.modo;return`<h3>Andar ${m.f}</h3>${torInfo(m.f)}${Object.keys(m.bn).length?'<h3>Bênçãos</h3><div class="build">'+Object.keys(m.bn).map(k=>`<span>${img(TORB[k].ic)}${TORB[k].n} ${m.bn[k]}</span>`).join('')+'</div>':''}`};

// ----- the tower screen -----
const TORT=[[0,'Visitante'],[5,'Primeiros Degraus'],[15,'Escalador'],[30,'Cabeça nas Nuvens'],[60,'Acima das Nuvens'],[100,'Vizinho das Estrelas'],[200,'Lenda Sem Topo']],torTit=r=>TORT.filter(t=>r>=t[0]).pop()[1];
const TORC=['#8a9a7a','#6a9aa8','#b89a68','#b88a9a','#7a789a','#6a8a6a','#90b0cc','#8080a0','#a87858','#8a8a90','#a05a4a','#c8b890'];
const torCor=f=>TORC[MAPS[torMapa(f)].pos];
const TRW=40;let torSel=0,torDe=0;
const torJan=()=>{const r=tR(),lo=Math.max(1,Math.min(r,torMax())-7),a=Math.max(r,torMax());return[lo,Math.max(lo+15,a+8)]};
// the tower itself: every floor is drawn with the stone of its place; lit windows = floors already won
function torDesTorre(cv2){const[lo,hi]=torJan(),n=hi-lo+1,w=cv2.clientWidth||340,h=n*TRW+(lo===1?34:0)+8,dp=Math.min(2,devicePixelRatio||1);cv2.style.height=h+'px';cv2.width=Math.round(w*dp);cv2.height=Math.round(h*dp);const g=cv2.getContext('2d'),prev=ctx;swapCtx(g);try{
 g.setTransform(dp,0,0,dp,0,0);const alt=Math.min(1,hi/90),sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,mix('#1a2a66','#05041a',alt));sky.addColorStop(1,mix('#6a86c8','#1a1440',Math.min(1,lo/80)));g.fillStyle=sky;g.fillRect(0,0,w,h);
 const q=(i,k)=>tRnd(i+lo,k);for(let i=0;i<n*4;i++){g.globalAlpha=(.25+q(i,1)*.6)*(1-.6*(q(i,3)));g.fillStyle='#ffffff';const s=q(i,4)<.15?2:1;g.fillRect(Math.floor(q(i,2)*w),Math.floor(q(i,3)*h),s,s)}g.globalAlpha=1;
 for(let i=0;i<Math.ceil(n/3);i++){const x=q(i,11)*w,y=(i+.5)*h/Math.ceil(n/3);g.fillStyle='rgba(220,230,255,.10)';for(let j=0;j<4;j++){g.beginPath();g.ellipse(x+(j-1.5)*26,y+(j%2)*6,30,11,0,0,7);g.fill()}}
 const cx=w/2,tw=Math.min(150,w*.4),r=tR(),fy=f=>(hi-f)*TRW+4;
 if(lo===1){g.fillStyle='#2c4a34';g.beginPath();g.ellipse(cx,h+20,w*.62,58,0,0,7);g.fill();g.fillStyle='#3a6244';g.beginPath();g.ellipse(cx,h+28,w*.5,56,0,0,7);g.fill()}
 for(let f=lo;f<=hi;f++){const y=fy(f),c0=torCor(f),won=f<=r,c=won?c0:mix(c0,'#1a1c38',.48),big=f%5===0,ww=tw+(big?16:0)+(f===1?10:0),x=cx-ww/2,gr=g.createLinearGradient(x,0,x+ww,0);gr.addColorStop(0,darken(c,.45));gr.addColorStop(.28,lighten(c,.12));gr.addColorStop(.62,c);gr.addColorStop(1,darken(c,.55));g.fillStyle=gr;g.fillRect(x,y,ww,TRW);
  // bricks
  g.strokeStyle='rgba(10,10,30,.28)';g.lineWidth=1;g.beginPath();for(let j=1;j<4;j++){g.moveTo(x,y+j*10+.5);g.lineTo(x+ww,y+j*10+.5)}for(let j=0;j<4;j++)for(let k=0;k<5;k++){const bx=x+((k+(j%2?.5:0))/4.5)*ww;if(bx>x+2&&bx<x+ww-2){g.moveTo(Math.round(bx)+.5,y+j*10);g.lineTo(Math.round(bx)+.5,y+j*10+10)}}g.stroke();
  for(let j=0;j<3;j++){g.fillStyle=rgba(tRnd(f,60+j)<.5?'#ffffff':'#000000',.07);g.fillRect(x+Math.floor(tRnd(f,63+j)*(ww-22)),y+Math.floor(tRnd(f,66+j)*3)*10+1,20,9)}
  // cornice, camp balcony, battlements
  g.fillStyle=darken(c,.3);g.fillRect(x-4,y+TRW-5,ww+8,5);g.fillStyle=lighten(c,.3);g.fillRect(x-4,y+TRW-5,ww+8,1.5);
  if(big){const gold=f%10===0;g.fillStyle=gold?'#d8a02a':darken(c,.15);g.fillRect(x-9,y-1,ww+18,6);g.fillStyle=gold?'#fff0a8':lighten(c,.45);g.fillRect(x-9,y-1,ww+18,1.8);for(let j=0;j<6;j++){g.fillStyle=gold?'#e8b840':c;g.fillRect(x-9+j*(ww+9)/5.4,y-8,9,8);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x-9+j*(ww+9)/5.4,y-8,9,1.5)}
   const fx0=x-9,co=won?'#ff5a4a':'#6a6a8a';g.strokeStyle='#3a2a1a';g.lineWidth=2.5;g.beginPath();g.moveTo(fx0,y);g.lineTo(fx0,y-22);g.stroke();g.fillStyle=co;g.beginPath();g.moveTo(fx0-1,y-22);g.lineTo(fx0-19,y-17);g.lineTo(fx0-1,y-11);g.fill()}
  // windows
  const win=(wx,s)=>{const wy=y+9;if(won){add(1);glow(wx,wy+9,18*s,'#ffb04a',.55);add(0)}g.fillStyle='#14102a';g.beginPath();g.arc(wx,wy+6*s,6*s+1.5,Math.PI,0);g.lineTo(wx+6*s+1.5,wy+20);g.lineTo(wx-6*s-1.5,wy+20);g.fill();g.fillStyle=won?'#ffd98a':'#2a2c50';g.beginPath();g.arc(wx,wy+6*s,6*s-.5,Math.PI,0);g.lineTo(wx+6*s-.5,wy+19);g.lineTo(wx-6*s+.5,wy+19);g.fill();g.fillStyle='#14102a';g.fillRect(wx-.7,wy,1.4,20)};
  if(big){g.imageSmoothingEnabled=true;g.globalAlpha=won?1:.8;g.drawImage(icon('boss:'+torBoss(f,f%10?0:1)),cx-14,y+6,28,28);g.globalAlpha=1;win(x+18,.85);win(x+ww-18,.85)}else if(f===1){g.fillStyle='#1a0e08';g.beginPath();g.arc(cx,y+18,12,Math.PI,0);g.lineTo(cx+12,y+36);g.lineTo(cx-12,y+36);g.fill();g.fillStyle=won?'#8a5a2a':'#5a3a1a';g.beginPath();g.arc(cx,y+18,10,Math.PI,0);g.lineTo(cx+10,y+36);g.lineTo(cx-10,y+36);g.fill();g.fillStyle='#ffd24a';g.fillRect(cx+4,y+25,2.5,2.5)}else{const v=tRnd(f,80);if(v<.5){win(cx-24,.9);win(cx+24,.9)}else win(cx,1.1)}
  if(f===torSel){g.strokeStyle='#ffe08a';g.lineWidth=2.5;g.strokeRect(x-2,y+1,ww+4,TRW-3)}
  // number, camp, goal and prize
  hudText(f+'',10,y+27,f===r+1?20:16,f===r+1?'#ffe08a':won?'#cfe8ff':'#8a94c0');if(f%5===1&&f>1&&f<=torMax())torTenda(cx-ww/2-19,y+TRW-4);
  g.imageSmoothingEnabled=true;const P=torPremio(f),ic=P.it?'it:elmo:'+Math.max(...P.it):P.ovo?'x:estrela':P.fr?'x:carta':0;let ix=w-30;g.globalAlpha=f<=((save.torre||{}).p|0)?.35:1;if(ic){g.drawImage(icon(ic),ix,y+8,25,25);ix-=26}if(P.ovo){torOvinho(ix+13,y+21);ix-=26}g.globalAlpha=1;
  if(f===r&&r>0){hudText('Recorde',w-12-(ic?28:0),y+26,13,'#ffe08a','right')}}
 // hero on the next floor
 const f=r+1;if(f>=lo&&f<=hi){const y=fy(f);g.imageSmoothingEnabled=true;add(1);glow(cx+tw/2+20,y+22,26,'#ffd24a',.6);add(0);g.drawImage(icon('cls:'+save.sel),cx+tw/2+6,y+7,28,28)}
 }finally{swapCtx(prev)}}
function torTenda(x,y){ctx.fillStyle='#e8a04a';ctx.beginPath();ctx.moveTo(x,y-18);ctx.lineTo(x+12,y);ctx.lineTo(x-12,y);ctx.fill();ctx.fillStyle='#a85a1a';ctx.beginPath();ctx.moveTo(x,y-18);ctx.lineTo(x+12,y);ctx.lineTo(x+3,y);ctx.fill();ctx.fillStyle='#3a1a08';ctx.beginPath();ctx.moveTo(x-1,y-11);ctx.lineTo(x+3,y);ctx.lineTo(x-5,y);ctx.fill()}
function torOvinho(x,y){ctx.fillStyle='#fff4dc';ctx.strokeStyle='#5a3a1a';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,8,10.5,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#ff8a5a';for(const[a,b]of[[-3,-3],[3,1],[-2,5]]){ctx.beginPath();ctx.arc(x+a,y+b,1.9,0,7);ctx.fill()}}
const torSalvo=()=>{const s=loadRunSnap();return s&&s.modo&&s.modo.id==='torre'?s:null};
const torCamps=()=>{const m=torMax(),l=[1];for(let f=Math.max(6,m-15);f<=m;f+=5)l.push(f);return l};
const torPTx=P=>torGan(P)+(P.it||[]).map(r=>tIc('it:elmo:'+r,'Item '+RARS[r].n.toLowerCase())).join('')+(P.ovo?tIc('pet:gosmo','Ovo de pet'):'');
function torTela(){const T=tSav(),mx=torMax(),L=torCamps(),r=T.r;if(!L.includes(torDe))torDe=mx;if(!torSel)torSel=r+1;const s=torSalvo(),f=torSel,pw=heroPow(save.sel),dia=T.d===torHoje()?Math.min(3,T.n|0):0,prox=[10,25,50,75,100].find(v=>v>r)||Math.ceil((r+1)/25)*25,D=torDia(Math.max(1,r));
 const y0=$('torv')?$('torv').scrollTop:null;
 mdTela('Torre Sem Topo',`<p class="sub">Andares curtos, cada um com objetivo e regras próprios. Vença, escolha uma bênção e continue subindo. A cada 5 andares há um acampamento para começar dali.</p>
 ${s?`<button class="pri cont" data-tc="1">Continuar a subida<small>Andar ${s.modo.f} · ${evTit(s.p)} · Nv ${s.p.lv}</small></button>`:''}
 <div class="tor-top"><div><small>Recorde</small><b>${r||'-'}</b></div><div><small>Maior subida</small><b>${T.s||'-'}</b></div><div class="g"><small>Título</small><b>${torTit(r)}</b></div></div>
 <div class="tor-v" id="torv"><canvas id="torc" aria-label="Desenho da torre: toque num andar para ver o objetivo e as regras"></canvas></div>
 ${L.length>1?`<h3>Começar do andar</h3><div class="tor-de">${L.map(v=>`<button class="${v===torDe?'on':''}" data-td="${v}">${v}</button>`).join('')}</div>`:'<div style="height:10px"></div>'}
 ${torDe>1?`<p class="tor-n">O herói começa no nível ${torNvIni(torDe)}, com ${torBenIni(torDe)} bênçãos prontas e 2 para escolher.</p>`:''}
 <button class="pri big" data-ts="1">Subir do andar ${torDe}</button>${s?'<p class="tor-n">Uma subida nova apaga a que está guardada.</p>':''}
 <div class="tor-card"><div class="tor-ch"><button class="sm" data-tf="-1" ${f<2?'disabled':''} aria-label="Andar de baixo">‹</button><b>Andar ${f}<small>${MAPS[torMapa(f)].nome}</small><small>Poder sugerido: ${fmtN(torPod(f))}</small></b><button class="sm" data-tf="1" aria-label="Andar de cima">›</button></div>${torInfo(f)}<div class="tor-g">${f<=T.p?'<span class="tor-c ok">Prêmio já recebido</span>':torPTx(torPremio(f))}</div></div>
 <h3>Quem sobe</h3><div class="faces">${CK.map(k=>`<button data-tk="${k}" class="${k===save.sel?'on':''}" aria-label="${CLASSES[k].nome}">${img('cls:'+k)}</button>`).join('')}</div><p class="tor-n">${CLASSES[save.sel].nome} · poder ${fmtN(pw)} · recorde ${T.c[save.sel]||'nenhum'}</p>
 <h3>Prêmios</h3><div class="tor-ob">${img('x:bau')}<span><b>Prêmio do dia · ${dia}/3</b><small>${dia>=3?'Recebido hoje. Amanhã tem outro.':'Vença 3 andares hoje, de qualquer altura'}</small><em>${torGan(D)}</em></span></div>
 <div class="tor-ob">${img('x:coroa')}<span><b>Próximo marco: andar ${prox}</b><small>${prox===25?'Também libera o chapéu Sino de Bronze':prox===100?'Também libera a Coroa Sem Topo':'Vale na primeira vez que vencer o andar'}</small><em>${torPTx(torPremio(prox))}</em></span></div>
 <h3>Recorde por classe</h3><div class="grid tight">${CK.map(k=>`<div class="stat"><span>${CLASSES[k].nome}</span><b>${T.c[k]||'-'}</b></div>`).join('')}</div><p class="note">Cada andar é igual para todo mundo: compare com seus amigos.</p>`,torClique,{cur:r?'Andar '+r:''});
 const c=$('torc'),v=$('torv');if(c){torDesTorre(c);const[lo,hi]=torJan();v.scrollTop=y0!=null?y0:Math.max(0,(hi-Math.max(r+1,lo))*TRW-v.clientHeight*.55);c.onclick=e=>{const q=c.getBoundingClientRect(),n=hi-Math.floor((e.clientY-q.top-4)/TRW);if(n>=lo&&n<=hi){torSel=n;sfx('coin');torTela()}}}}
const torXpAte=f=>{let x=0;for(let i=1;i<f;i++)x+=torXp(i);return x},torBenIni=f=>f<2?0:Math.min(34,Math.round((f-1)*.6));
function torNvIni(f){let x=torXpAte(f)*mkPlayer(save.sel).xpMul,l=1;while(l<600){const n=l===1?5:Math.floor(6+l*5+Math.pow(l,1.9));if(x<n)break;x-=n;l++}return l}
function torClique(b){const D=b.dataset;if(D.tc){const s=torSalvo();if(s)resumeRun(s);return}if(D.ts){sfx('evo');torSubir(torDe);return}if(D.td)torDe=+D.td;else if(D.tk){save.sel=D.tk;persist()}else if(D.tf)torSel=Math.max(1,torSel+ +D.tf);else return;sfx('coin');torTela()}

MODOS.push({id:'torre',n:'Torre Sem Topo',ord:3,ic:'x:torre',camp:{},d:()=>tR()?'Recorde: andar '+tR()+'. Até onde você sobe?':'Andares curtos, regras diferentes e nenhum teto',
 badge(){const T=save.torre;return T&&T.r&&!(T.d===torHoje()&&T.n>=3)?1:''},
 abre(){torSel=0;torDe=0;torTela()},
 ini(){const m=G.modo,p=G.p,f=m.f;tSav().ob=(tSav().ob|0)+1;torForca();G.portal.on=false;
  if(f>1){const k=Math.floor((f-1)/5)+Math.floor((f-1)/10);p.bk=k;p.maxHpMul+=.1*k;m.nv=torXpAte(f)*p.xpMul;torQuieto(()=>{const n=torNiveis(12);for(let i=0;i<n;i++)autoPick();for(let i=0,b=torBenIni(f);i<b;i++){const l=torOferta();if(l.length)torBen(torMelhor(l))}});recalcHp();p.hp=p.maxHp;m.bl=2}
  torPainel()},
 volta(){const m=G.modo;G.queue=G.queue.filter(k=>k!=='torre');torForca();G.portal.on=false;m.ln=m.ln||[];if(m.st==='painel')torPainel();else if(m.st==='limpo')m.t=1;else{G.p.inv=2.5;m.hl=null;m.t=Math.max(m.t,2.1);m.bt=m.t}},
 spawn:torPasso,mob:torMob,morte:torMorte,chao:torChao,ceu:torCeu,hud:torHud,ia:torIa,pausa:torPausa,
 chefe(){const m=G.modo;m.n++;m.bt=m.t;banner(m.n<m.N?'Falta um!':'Chefe vencido!');return true},
 mapa:()=>Object.assign({},MAPS[G.map],{nome:'Torre Sem Topo'}),
 fim(){const m=G.modo,T=tSav();clearInterval(torTm);torTm=null;$('torp').classList.remove('on');return`<div class="tor-fim"><b>${m.sb?m.sb+(m.sb>1?' andares vencidos':' andar vencido'):'Nenhum andar vencido'}</b><small>${m.ca?m.ca+' ':''}${m.sai?'Você desceu antes do andar '+m.f:G.sai?'Você desceu no andar '+m.f:'A subida parou no andar '+m.f}. Recorde: ${T.r||'nenhum'}.</small>${m.go?`<div class="tor-g">${torGan({ouro:m.go,po:m.gp,fr:m.gf})}</div>`:''}${(m.pr||[]).map(q=>`<div class="tor-x">${img(q[0])}<b>${esc(q[1])}</b></div>`).join('')}</div>`},
 titulo(){const m=G.modo;return m.sai||G.sai||m.sb?'Fim da subida':'Você caiu...'},
 denovo(m){torSubir(Math.floor((m.f-1)/5)*5+1)}
});

// ----- achievements and hats -----
{const g=(ouro,po,x)=>Object.assign({ouro,po},x||{}),C=()=>Object.values((save.torre||{}).c||{});
 fam('Desafios','torre','Sem Olhar para Baixo','Vença o andar # da Torre Sem Topo','x:torre',tR,[5,15,30,60,100],[g(500,20),g(2500,70,{item:2}),g(9000,200,{item:3}),g(40000,700,{item:3}),g(200000,2500,{item:4})]);
 fam('Desafios','torres','Um Fôlego Só','Vença # andares na mesma subida da torre','x:torre',()=>((save.torre||{}).s)|0,[5,15,30],[g(600,25),g(5000,120,{item:2}),g(20000,350,{item:3})]);
 fam('Desafios','torrec','Elenco de Alpinistas','Vença o andar 10 da torre com # classes','x:torre',()=>C().filter(v=>v>=10).length,[3,8],[g(4000,120,{item:2}),g(20000,400,{item:3})])}
HATS.torsino={n:'Sino de Bronze',st:['hp',14],how:'Vença o andar 25 da Torre Sem Topo',val:tR,need:25};
HATS.tortopo={n:'Coroa Sem Topo',st:['chefe',20],how:'Vença o andar 100 da Torre Sem Topo',val:tR,need:100};
// own icons
XCOL.torre='#8fb8ff';XI.torre=()=>{const b=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};b(15,14,18,29,'#8a94b8');b(15,14,5,29,'#b8c4e4');b(28,14,5,29,'#5a6488');b(12,9,24,6,'#a8b2d4');for(const x of[12,19,26,32])b(x,5,4,5,'#a8b2d4');b(12,14,24,1.5,'#3a4468');b(15,24,18,1.5,'#4a5478');b(15,34,18,1.5,'#4a5478');for(const y of[17,27])b(22,y,4,6,'#ffd86a');b(21,36,6,7,'#3a2410');b(23,1,1.5,6,'#e8e0c8');b(24,1,6,3.5,'#ff5a4a')};
XCOL.brasa='#ff9a3a';XI.brasa=()=>{add(1);glow(24,14,17,'#ff9a3a',.9,true);add(0);{const r=DECS.braseiro[0];artRect(IMG.d,[r[0],r[1],r[2],Math.round(r[3]*.55)],40)}};
XCOL.sino='#ffb84a';XI.sino=()=>{const g=ctx.createLinearGradient(12,0,36,0);g.addColorStop(0,'#fff0a8');g.addColorStop(.5,'#e8a83a');g.addColorStop(1,'#8a5a10');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(20,10);ctx.quadraticCurveTo(24,5,28,10);ctx.quadraticCurveTo(34,14,34,28);ctx.lineTo(39,35);ctx.lineTo(9,35);ctx.lineTo(14,28);ctx.quadraticCurveTo(14,14,20,10);ctx.fill();ctx.strokeStyle='#4a2a08';ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(24,38,4,0,7);ctx.fillStyle='#8a5a10';ctx.fill();ctx.stroke()};
// the two hats are drawn here, pixel by pixel, on the sheet of the hats
function torArte(){if(!IMG.h||HATD.h.torsino)return;const S=IMG.h,sh=mkCanvas(Math.max(120,S.width),S.height+40),g=sh.getContext('2d'),Y=S.height+2;g.drawImage(S,0,0);const px=(x,y,c)=>{g.fillStyle=c;g.fillRect(x,Y+y,1,1)};
 // bronze bell: half width of each row
 const bw=[2,3,3,2,4,6,7,8,8,9,9,9,10,10,10,10,11,12,13,13];bw.forEach((w,y)=>{for(let i=-w;i<w;i++){const e=i===-w||i===w-1||y===0||y===19||y===3&&Math.abs(i+.5)>1,k=(i+w)/(2*w);let c=k<.16?'#c88a2e':k<.36?'#ffe49a':k<.62?'#e8ae48':k<.84?'#b87a26':'#8a5418';if(y===9||y===15)c=k<.36?'#c88a2e':'#7a4814';if(y===16)c=k<.4?'#fff0b8':'#d89a38';px(13+i,y,e?'#3a200a':c)}});
 // topless crown: a little ring of battlements with a floating star
 const X=30;for(let x=0;x<24;x++)for(let y=11;y<22;y++){const m=y<16&&x%6>3;if(m)continue;const e=x===0||x===23||y===21||y===11||y<16&&(x%6===0||x%6===3)||y===16&&x%6>3,k=x/24;px(X+x,y,e?'#1a2048':y===18||y===19?(x%6===2||x%6===3?'#7af0ff':'#ffd86a'):k<.3?'#e8f0ff':k<.65?'#a8b8e8':'#6a78b8')}
 const st=['....w....','....w....','...wyw...','.wwyyyww.','...yyy...','...w.w...'];st.forEach((r,y)=>{for(let i=0;i<9;i++)if(r[i]!=='.')px(X+8+i,y+2,r[i]==='w'?'#fff8d0':'#ffd24a')});
 const n=HATD.r.length/4;HATD.r.push(0,Y,26,20,X,Y,24,22);const t=(i,x,y)=>[[i,x,y],[i,x,y],[i,x,y]];HATD.h.torsino=t(n,-13,-53);HATD.h.tortopo=t(n+1,-12,-62);IMG.h=sh}
