// ================= MAP RULES =================
// Each place has one rule of its own, always the same in every match. Most are things on the ground, laid out by the seed of the match, so both players of a room
// have the same ones; who sets one off tells the other when it happened. The others change how the ground itself works.
// RGR[map]: n name · d what it does · k kind of thing (RGT) or g ground effect · c colour
let REGIM=null;if(typeof Image!=='undefined'){const i=new Image();i.onload=()=>{REGIM=i;for(const k in ICN)if(k.startsWith('reg:'))delete ICN[k]};i.src=REGI}
const RGR={
 0:{k:'flor',n:'Canteiros de flores',d:'Ficar em cima de um canteiro cura você. Ele murcha e depois floresce de novo.',c:'#ff9ad0'},
 1:{k:'areia',n:'Areia movediça',d:'Puxa para o meio e engole os monstros comuns. No centro, machuca você.',c:'#e8c070'},
 2:{g:'breu',n:'Escuridão',d:'Só dá para enxergar de perto. Do lado de uma tocha acesa, seu dano aumenta 25%.',c:'#ffa040'},
 3:{g:'gelo',n:'Gelo liso',d:'No gelo, você e os monstros escorregam e demoram para virar.',c:'#9fe0ff'},
 4:{k:'arma',n:'Armadilhas de caça',d:'Prendem e machucam quem pisar: você ou um monstro.',c:'#c8ccd8'},
 5:{k:'geiser',n:'Gêiseres de lava',d:'O chão brilha e explode em todos que estiverem perto.',c:'#ff7a2a'},
 6:{k:'polv',n:'Barris de pólvora',d:'Acendem quando você chega perto e explodem em todos.',c:'#ff5a3a'},
 7:{k:'gongo',n:'Gongos',d:'Encoste em um: o som atordoa a horda em volta.',c:'#ffd24a'},
 8:{k:'cogu',n:'Cogumelos inchados',d:'Estouram quando você pisa e soltam veneno em todos.',c:'#d06ae0'},
 9:{k:'estat',n:'Estátuas vivas',d:'Acordam quando você chega perto. Vencer uma rende um baú.',c:'#c8d0e0'},
 10:{g:'esteira',n:'Esteiras',d:'Carregam quem estiver em cima: você e os monstros.',c:'#ffd23a'},
 11:{k:'obel',n:'Obeliscos de luz',d:'Giram um raio que queima quem ele tocar.',c:'#ffe27a'},
 [HOSP]:{g:'apagao',n:'Luz que falha',d:'De tempos em tempos a energia cai. No escuro, os monstros correm bem mais.',c:'#8af0e0'},
 [MALL]:{g:'olhar',n:'Manequins',d:'Só andam quando você não está virado para eles. Parados, quase não levam dano.',c:'#ffb8e0'},
 [TRONO]:{k:'tudo',n:'Todas as armadilhas',d:'Armadilhas, gêiseres, barris, areia, cogumelos e obeliscos, tudo no mesmo salão.',c:'#ff6a4a'}
};
{const f=newRun;newRun=function(c){RGLZ=1;f(c)};const g=showMenu;showMenu=function(){RGLZ=1;return g.apply(this,arguments)}}
// the rule is on in the normal match and in the event of the week; the tower, the boss rush and the weekly boss have rules of their own
const rgOn=()=>!!G&&!!RGR[G.map]&&(!G.modo||G.modo.id==='evento'),rgSou=()=>!(NET&&NET.run&&!NET.host);
const rgRaw=()=>(9+MAPS[G.map].lv*2.2)*G.D.dm;
const rgFere=(k,q)=>{const p=G.p;if(p.inv>0||p.down)return;hurtPlayer(dorMin(k,rgRaw()),true);if(q&&!(G.dying>0))p.inv=Math.max(p.inv,q)};
// ground monsters that the things of the map can move or hold
const rgMob=e=>!e.dead&&!e.prop&&!e.zz&&!e.bur&&!(e.z>30);
const rgParte=(e,k)=>hitEnemy(e,e.max*(e.boss?k*.018:e.elite?k*.3:k),0,0,0,'rg');
const regSpr=(n,x,y,k,al,qx,qy)=>{const r=REGF[n];if(!r||!REGIM)return;const S=PX*(k||1),w=r[2]*S*(qx||1),h=r[3]*S*(qy||1);ctx.imageSmoothingEnabled=false;if(al!=null)ctx.globalAlpha=al;ctx.drawImage(REGIM,r[0],r[1],r[2],r[3],snap(x-w/2),snap(y-h),w,h);if(al!=null)ctx.globalAlpha=1};

// ----- where the things are -----
// RGT[kind]: s side of the square of ground that may hold one · ch chance (%) · oc room without trees around it (art pixels)
//   passo(o,S,dt,p,host) every step: S = state (undefined while untouched) · liga(o,S) when it is set off, on both devices · custo(o,S,x,y,tau) what the automatic game loses there
//   puxa(o,S,pull,life) what attracts it · chao(o,S) flat drawing · no(o,S) standing drawing · ceu(o,S) light over everything
const RGT={},RGC=new Map();let RGCK='';
function rgCel(mi,a,b){const ck=mi+'|'+WSEED;if(ck!==RGCK){RGC.clear();RGCK=ck}const k=a*4001+b;let o=RGC.get(k);if(o!==undefined)return o;o=null;const T=RGT[RGR[mi].k],h=hsh(a*928+WSEED*7+mi*3331,b*689+WSEED+17);
 if(h%100<T.ch){const S=T.s,x=Math.round((a+.18+.64*((h>>>8)%100)/100)*S),y=Math.round((b+.18+.64*((h>>>16)%100)/100)*S),i=Math.round(x/TILE),j=Math.round(y/TILE);
  let ok=Math.hypot(x,y)>250&&lmDist(mi,i,j)>6.5;if(ok&&!T.qq){const w=T.pe?1:0;for(const[u,v]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])if((terLiq(mi,i+u,j+v)?1:0)!==w)ok=false}
  if(ok)o={id:a+'_'+b,x,y,v:(h>>>4)&15}}
 if(RGC.size>1200)RGC.clear();RGC.set(k,o);return o}
function rgPerto(mi,x,y,R,f){const S=RGT[RGR[mi].k].s,a0=Math.floor((x-R)/S),a1=Math.floor((x+R)/S),b0=Math.floor((y-R)/S),b1=Math.floor((y+R)/S);for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++){const o=rgCel(mi,a,b);if(o&&Math.abs(o.x-x)<=R&&Math.abs(o.y-y)<=R)f(o)}}
// room without trees in a piece of map, and the walkways, that stay free
function rgVago(mi,cx,cy){const L=[],R=RGR[mi];if(!R||!R.k)return L;const T=RGT[R.k];rgPerto(mi,(cx+.5)*CW,(cy+.5)*CW,CW/2+T.oc*PX+30,o=>L.push([(o.x-cx*CW)/PX,(o.y-cy*CW)/PX,T.oc]));return L}
const rgSem=(mi,i,j)=>mi===10&&(av(i+.5,24)<4.2||av(j+.5,20)<3.2);
// two legs of the same wrench: what I set off, and what the friend did
function rgDispara(o,x){if(!G.rg)G.rg={};rgLiga(o,x);if(NET&&NET.run)nR(['rg',o.id,o.x,o.y,o.v,x||0])}
const rgTipo=o=>{const T=RGT[RGR[G.map].k];return T.ks?RGT[T.ks[o.v%T.ks.length]]:T};
function rgLiga(o,x){const T=rgTipo(o),S=G.rg[o.id]={t:G.t,x:x||0};if(T.liga)T.liga(o,S)}
function rgMsg(m){if(!rgOn()||!RGR[G.map].k)return;if(!G.rg)G.rg={};const S=G.rg[m[1]];if(S&&S.t!=null&&G.t-S.t<3)return;rgLiga({id:m[1],x:m[2],y:m[3],v:m[4]},m[5])}

// ----- kinds -----
const rgDist=(o,p)=>Math.hypot(o.x-p.x,o.y-p.y-8);
// flower bed: 7 s of healing, then 35 s to bloom again. Each player has the flowers for himself
RGT.flor={s:600,ch:64,oc:52,
 passo(o,S,dt,p){if(S&&S.ate>G.t||p.down||p.hp>=p.maxHp)return;if(Math.hypot(o.x-p.x,(o.y-p.y-8)*1.5)>72)return;if(!S)S=G.rg[o.id]={u:0,ate:0,q:0};S.u+=dt;if((S.q-=dt)<=0){S.q=.5;heal(p.maxHp*.022,1);glyphs(p.x,p.y-10,'petala','#ff9ad0',LOW?1:3,70);sfx('heal')}
  if(S.u>=7){S.u=0;S.ate=G.t+35;fx('ring',o.x,o.y,70,.5,'#ff9ad0');glyphs(o.x,o.y,'petala','#ffc8e4',LOW?4:12,130);sfx('leaf')}},
 puxa(o,S,pull,hp){if(hp<.72&&!(S&&S.ate>G.t))pull(o.x,o.y-8,1.5*(1-hp)+.3)},
 chao(o,S){const m=S&&S.ate>G.t,c=rgCama(o.v%3,m),w=c.width*PX,h=c.height*PX;if(!m&&!LOW){add(1);glow(o.x,o.y,92+Math.sin(G.t*2+o.v)*5,'#ff9ad0',.34);add(0)}ctx.imageSmoothingEnabled=false;ctx.drawImage(c,snap(o.x-w/2),snap(o.y-h/2-9),w,h)},
 ceu(o,S){if(S&&S.ate>G.t||LOW)return;for(let i=0;i<4;i++){const k=(G.t*.32+i*.25+o.v*.1)%1,a=i*1.9+o.v;ctx.globalAlpha=Math.sin(k*Math.PI)*.9;ctx.fillStyle=i&1?'#ffc8e4':'#fff0a8';ctx.fillRect(snap(o.x+Math.cos(a)*46+Math.sin(G.t*2+i)*7),snap(o.y+Math.sin(a)*22-k*46),PX*2,PX*2)}ctx.globalAlpha=1}};
const RGCA={};
function rgCama(v,m){const k=v+(m?'m':'');if(RGCA[k])return RGCA[k];const c=mkCanvas(112,84),g=c.getContext('2d'),R=srand(v*977+5),put=(n,x,y)=>{const f=DECS[n]&&DECS[n][0];if(f&&IMG.d)g.drawImage(IMG.d,f[0],f[1],f[2],f[3],Math.round(x-f[2]/2),Math.round(y-f[3]),f[2],f[3])};
 g.fillStyle='rgba(20,30,20,.28)';g.beginPath();g.ellipse(56,49,50,29,0,0,7);g.fill();g.fillStyle=m?'#5e4a36':'#6a4a30';g.beginPath();g.ellipse(56,47,47,26,0,0,7);g.fill();g.fillStyle=m?'#4c3c2e':'#543a28';for(let i=0;i<60;i++){const a=R()*6.28,d=Math.sqrt(R());g.fillRect(Math.round(56+Math.cos(a)*44*d),Math.round(47+Math.sin(a)*24*d),2,1)}
 for(let i=0;i<26;i++){const a=i/26*6.283,x=Math.round(56+Math.cos(a)*48),y=Math.round(47+Math.sin(a)*27);g.fillStyle='#4a4650';g.fillRect(x-3,y-2,7,5);g.fillStyle=i%3?'#a8a4b0':'#c8c4cc';g.fillRect(x-2,y-2,5,3)}
 const P=[];for(let i=0;i<46;i++){const a=R()*6.283,d=Math.sqrt(R())*.86;P.push([56+Math.cos(a)*42*d,51+Math.sin(a)*21*d,R()])}P.sort((a,b)=>a[1]-b[1]);const F=[['fl0','fm0','fs0','fl2','fs3'],['fl1','fm1','fs1','fm5','fs5'],['fl4','fm4','fs4','fm7','fs8']][v];for(const[x,y,r]of P)put(m?'gs'+Math.floor(r*6):r<.16?'gs'+Math.floor(r*37):F[Math.floor((r-.16)/.84*F.length)],x,y+3);
 if(m){const q=mkCanvas(112,84),h=q.getContext('2d');h.drawImage(c,0,0);h.globalCompositeOperation='source-atop';h.fillStyle='rgba(120,96,62,.42)';h.fillRect(0,0,112,84);return IMG.d?RGCA[k]=q:q}return IMG.d?RGCA[k]=c:c}
// quicksand
RGT.areia={s:740,ch:58,oc:88,
 passo(o,S,dt,p,host){const R=116;let dx=o.x-p.x,dy=(o.y-p.y-8)*1.6,d=Math.hypot(dx,dy)||1;if(d<R&&!p.down){const k=(34+92*(1-d/R))*dt;if(d>4){p.x+=dx/d*Math.min(d,k);p.y+=dy/d*Math.min(d,k)/1.6}if(!LOW&&Math.random()<dt*9)puff(p.x+rnd(-12,12),p.y+14,'#d8b078',9,.4);if(d<30)rgFere(.055,.8)}
  if(!host)return;if((o.n=(o.n||0)-dt)<-1)o.n=-1;near(o.x,o.y,R,e=>{if(!rgMob(e)||e.boss||e.fly)return;const x=o.x-e.x,y=(o.y-e.y)*1.6,q=Math.hypot(x,y)||1;if(q>R)return;const k=(50+130*(1-q/R))*(e.elite?.5:1)*dt;e.x+=x/q*Math.min(q,k);e.y+=y/q*Math.min(q,k)/1.6;if(q<20){if(e.elite){if(!(e.rgT>G.t)){e.rgT=G.t+.6;rgParte(e,.25)}}else if(o.n<=0){o.n=.16;puff(e.x,e.y,'#c89a5a',20,.45);hitEnemy(e,e.max*9,0,0,0,'rg')}}})},
 custo(o,S,x,y){const d=Math.hypot(o.x-x,(o.y-y-8)*1.6);return d<128?1.6+7*(1-d/128):0},
 chao(o){regSpr('areia'+Math.floor(G.t*4.5)%4,o.x,o.y+73,1)}};
// bear trap
RGT.arma={s:310,ch:58,oc:22,
 passo(o,S,dt,p,host){if(S){if(G.t-S.t>13)delete G.rg[o.id];return}if(!p.down&&Math.hypot(o.x-p.x,(o.y-p.y-12)*1.4)<23){rgDispara(o);const H=rgH();H.pr=1.05;rgFere(.07,.5);addNum(p.x,p.y-76,'Preso!',true,'hurt');vibra(60);return}
  if(!host)return;let z=null;near(o.x,o.y,20,e=>{if(!z&&rgMob(e)&&!e.fly&&Math.hypot(e.x-o.x,(e.y+e.r*.4-o.y)*1.3)<14+e.r*.35)z=e});if(z){rgDispara(o);if(z.boss)guardStun(z);else{z.x=o.x;z.y=o.y-4;stunE(z,3.2)}rgParte(z,.4)}},
 liga(o){fx('ring',o.x,o.y,34,.25,'#ffffff');sparks(o.x,o.y-6,'#e8ecf4',LOW?3:8,190);tone(1900,.05,'square',.03,500);tone(300,.14,'square',.03,90)},
 custo(o,S,x,y){if(S)return 0;const d=Math.hypot(o.x-x,(o.y-y-12)*1.3);return d<46?8*(1-d/60):0},
 chao(o,S){regSpr(S?'arm1':'arm0',o.x,o.y+13,1);if(!S&&!LOW){const k=(G.t*.7+o.v*.3)%3;if(k<.35){add(1);glow(o.x-12+k*60,o.y+3,9,'#ffffff',Math.sin(k/.35*Math.PI)*.9,true);add(0)}}}};
// lava geyser: the same rhythm for everybody, from the clock of the match
RGT.geiser={s:410,ch:62,oc:44,qq:0,
 per:o=>6.4+o.v%5,
 passo(o,S,dt,p,host){const T=RGT.geiser.per(o),q=G.t+o.v*2.3,c=Math.floor(q/T),f=q-c*T;if(!S)S=G.rg[o.id]={c,w:f>T-1.45?c:-1,t:null};if(FRA&&FRA.k>1.05){S.c=c;return}
  if(f>T-1.45&&S.w!==c){S.w=c;G.hz.push({loc:1,k:'circ',x:o.x,y:o.y,R:82,t:T-f,max:1.45,pc:.15,dmg:rgRaw(),col:'#ff6a1a',v:'fogo'})}
  if(c!==S.c){S.c=c;S.e=G.t;fx('pillar',o.x,o.y,34,.6,'#ff8a2a');if(!LOW)for(let i=0;i<9;i++)part({k:'spark',x:o.x,y:o.y-20,vx:rnd(-150,150),vy:rnd(-330,-120),life:.7,max:.7,col:i&1?'#ffd24a':'#ff6a1a',r:3});
   if(host)near(o.x,o.y,88,e=>{if(!rgMob(e)||Math.hypot(e.x-o.x,e.y-o.y)>82+e.r)return;if(!e.boss){const a=Math.atan2(e.y-o.y,e.x-o.x);e.vx+=Math.cos(a)*260;e.vy+=Math.sin(a)*260}rgParte(e,.6)})}},
 custo(o,S,x,y){return Math.hypot(o.x-x,o.y-y)<88?.7:0},
 chao(o){const T=RGT.geiser.per(o),f=(G.t+o.v*2.3)%T,q=clamp((f-(T-2.2))/2.2,0,1);regSpr('gei',o.x+(q>.3?Math.sin(G.t*60)*q*1.6:0),o.y+25,1);if(!LOW||q>0){add(1);ell(o.x,o.y,.6,()=>glow(0,0,26+q*58,'#ff6a1a',.45+q*.55,q>.5));add(0)}if(!LOW&&Math.random()<.05+q*.3&&!G.paused)part({k:'mote',x:o.x+rnd(-10,10),y:o.y-4,vx:rnd(-8,8),vy:-30-q*60,life:.9,max:.9,col:'#ffa04a',r:3})}};
// powder barrel
RGT.polv={s:500,ch:58,oc:26,
 passo(o,S,dt,p,host){if(!S){if(!p.down&&rgDist(o,p)<56)rgDispara(o);return}const a=G.t-S.t,F=S.x?.35:1.5;if(a<F){if(!LOW&&Math.random()<dt*30)part({k:'spark',x:o.x+3,y:o.y-52+a*6,vx:rnd(-50,50),vy:rnd(-90,-20),life:.3,max:.3,col:'#ffe08a',r:2});return}
  if(!S.b){S.b=1;shakeIt(.3);if(host)near(o.x,o.y,120,e=>{if(!rgMob(e))return;const d=Math.hypot(e.x-o.x,e.y-o.y)||1;if(d>114+e.r)return;if(!e.boss){e.vx+=(e.x-o.x)/d*300;e.vy+=(e.y-o.y)/d*300}rgParte(e,.85)});rgPerto(G.map,o.x,o.y,200,q=>{if(q.id!==o.id&&!G.rg[q.id]&&rgTipo(q)===RGT.polv&&rgSou())rgDispara(q,1)})}
  if(a>34)delete G.rg[o.id]},
 liga(o,S){const F=S.x?.35:1.5;G.hz.push({loc:1,k:'circ',x:o.x,y:o.y,R:114,t:F,max:1.5,pc:.14,dmg:rgRaw()*1.3,col:'#ff7a2a',v:'bomba'});tone(2400,.5,'sawtooth',.012,1500)},
 custo(o,S,x,y){return!S&&Math.hypot(o.x-x,o.y-y-8)<64?2:0},
 no(o,S){if(S&&S.b){if(G.t-S.t>30){const k=(G.t-S.t-30)/4;regSpr('polv',o.x,o.y+4,1,k)}return}const a=S?G.t-S.t:0,q=S&&Math.sin(a*a*26)>0?1.08:1;shadow(o.x,o.y,20);regSpr('polv',o.x,o.y+4,1,null,q,q);if(S){add(1);glow(o.x+2,o.y-56+a*8,15,'#ffe08a',1,true);glow(o.x,o.y-26,40*a/1.5+14,'#ff4a1a',.6);add(0)}}};
// gong
RGT.gongo={s:700,ch:64,oc:36,
 passo(o,S,dt,p){if(S){if(G.t-S.t>25)delete G.rg[o.id];return}if(!p.down&&rgDist(o,p)<54)rgDispara(o)},
 liga(o){for(const[f,v]of[[98,.09],[147,.05],[196,.045],[294,.02]])tone(f,1.9,'sine',v,f*.985);fx('ring',o.x,o.y-20,350,.75,'#ffd24a');fx('ring',o.x,o.y-20,230,.55,'#fff3c0');shakeIt(.3);if(!LOW)stars(o.x,o.y-44,'#ffe08a',12,230);
  if(rgSou())near(o.x,o.y,345,e=>{if(!rgMob(e))return;const d=Math.hypot(e.x-o.x,e.y-o.y)||1;if(d>340)return;if(e.boss){guardStun(e);return}e.vx+=(e.x-o.x)/d*190;e.vy+=(e.y-o.y)/d*190;stunE(e,e.elite?1.6:2.8)})},
 puxa(o,S,pull,hp,n){if(!S&&n>16&&Math.hypot(o.x-G.p.x,o.y-G.p.y)<300)pull(o.x,o.y-8,1.1)},
 no(o,S){const a=S?G.t-S.t:9,q=a<1.6?Math.sin(a*42)*(1.6-a)*3.4:0;shadow(o.x,o.y,44);regSpr('gongf',o.x,o.y+4,1);regSpr('gongd',o.x+q,o.y-20,1,S&&a>1.6?.62:null);if(!S&&!LOW){const k=(G.t*.5+o.v*.2)%2;if(k<.4){add(1);glow(o.x-18+k*90,o.y-52+k*20,13,'#ffffff',Math.sin(k/.4*Math.PI)*.8,true);add(0)}}}};
// puffball
RGT.cogu={s:390,ch:62,oc:26,
 passo(o,S,dt,p,host){if(!S){if(!p.down&&rgDist(o,p)<50)rgDispara(o);return}const a=G.t-S.t;if(a<.85)return;if(!S.b){S.b=1;S.q=0;S.h=0;fx('boom',o.x,o.y-16,70,.4,'#b8f03a');fx('ring',o.x,o.y,108,.5,'#c8ff5a');glyphs(o.x,o.y-20,'estrela','#d8ff6a',LOW?3:9,150);sfx('boom')}
  if(a<6.4){if((S.h-=dt)<=0&&!p.down&&Math.hypot(o.x-p.x,(o.y-p.y-8)*1.4)<104){S.h=.7;rgFere(.045,.35)}if(host&&(S.q-=dt)<=0){S.q=.5;near(o.x,o.y,112,e=>{if(!rgMob(e)||Math.hypot(e.x-o.x,(e.y-o.y)*1.4)>108+e.r)return;e.slow=Math.max(e.slow,.9);rgParte(e,.12)})}}
  if(a>27)delete G.rg[o.id]},
 liga(){tone(170,.7,'sine',.05,520)},
 custo(o,S,x,y){const a=S?G.t-S.t:-1,d=Math.hypot(o.x-x,(o.y-y-8)*1.3);if(a>6.4)return 0;return a<0?(d<62?3:0):d<118?6.5*(1-d/190):0},
 chao(o,S){const a=S?G.t-S.t:-1;if(a>.85&&a<6.6){const k=Math.min(1,(a-.85)*5,(6.6-a)*1.6);ell(o.x,o.y,.72,()=>radial(112,[[0,'rgba(70,110,10,'+.5*k+')'],[.8,'rgba(90,140,20,'+.42*k+')'],[1,'rgba(120,180,30,0)']]));if(!LOW){add(1);for(let i=0;i<7;i++){const w=i*.9+G.t*.5,r=40+(i*23+G.t*16)%56;glow(o.x+Math.cos(w)*r,o.y+Math.sin(w)*r*.66-8,38,'#a8e03a',.34*k)}add(0)}}},
 no(o,S){const a=S?G.t-S.t:-1;if(a>.85&&a<23)return;const g=a>=23?clamp((a-23)/4,.15,1):1,i=a>=0&&a<.85,q=i?1+a*.5+Math.sin(a*48)*.05:1+Math.sin(G.t*2+o.v)*.02;shadow(o.x,o.y,24*g);regSpr(i?'cogu1':'cogu0',o.x,o.y+4,g,null,q,2-q>.8?2-q+(i?a*.5:0):1);if(i){add(1);glow(o.x,o.y-26,46+a*40,'#c8ff5a',.5+a*.4);add(0)}}};
// statue
RGT.estat={s:780,ch:60,oc:30,
 passo(o,S,dt,p,host){if(!S){if(!p.down&&!G.boss&&rgDist(o,p)<104)rgDispara(o);return}if(!S.b&&G.t-S.t>1){S.b=1;shards(o.x,o.y-20,'#b8c0cc',LOW?8:26,300);puff(o.x,o.y-16,'#c8ccd8',46,.5);shakeIt(.3);sfx('boom');if(host){const e=spawnElite([o.x,o.y]);e.c=[0,.05,1.12];e.col='#c8d0e0';e.est=1;e.at=.5}}},
 liga(o){tone(90,1,'sawtooth',.05,60);shakeIt(.15)},
 no(o,S){if(S&&S.b){regSpr('estq',o.x,o.y+4,1);return}const a=S?G.t-S.t:0;shadow(o.x,o.y,26);regSpr('est'+o.v%8,o.x+(S?Math.sin(G.t*70)*2.2:0),o.y+4,1.34);const d=Math.hypot(o.x-G.p.x,o.y-G.p.y);if(S||d<230){add(1);const k=S?1:clamp((230-d)/130,0,1);glow(o.x,o.y-34,26+a*26,'#ff5a4a',k*(.45+.2*Math.sin(G.t*6)));add(0)}}};
// obelisk: one beam that goes round, from the clock of the match
RGT.obel={s:820,ch:66,oc:34,pe:1,L:292,
 ang:(o,t)=>(o.v&1?1:-1)*t*.46+o.v*1.3,
 passo(o,S,dt,p,host){const a=RGT.obel.ang(o,G.t),ux=Math.cos(a),uy=Math.sin(a),L=RGT.obel.L,rx=p.x-o.x,ry=p.y+8-o.y,t=rx*ux+ry*uy;if(t>20&&t<L&&Math.abs(rx*uy-ry*ux)<11+p.r*.5)rgFere(.1,.9);
  if(host&&(o.q=(o.q||0)-dt)<=0){o.q=.2;near(o.x+ux*L/2,o.y+uy*L/2,L/2+20,e=>{if(!rgMob(e))return;const x=e.x-o.x,y=e.y-o.y,w=x*ux+y*uy;if(w>14&&w<L+e.r&&Math.abs(x*uy-y*ux)<13+e.r)rgParte(e,.3)})}},
 custo(o,S,x,y,tau){const a=RGT.obel.ang(o,G.t+tau),rx=x-o.x,ry=y+8-o.y,t=rx*Math.cos(a)+ry*Math.sin(a),d=Math.abs(rx*Math.sin(a)-ry*Math.cos(a));return t>0&&t<RGT.obel.L+20&&d<52?12*(1-d/56):0},
 no(o){shadow(o.x,o.y,28);regSpr('obel',o.x,o.y+5,1)},
 ceu(o){const a=RGT.obel.ang(o,G.t),L=RGT.obel.L,w=.8+.2*Math.sin(G.t*9+o.v);ctx.save();ctx.translate(o.x,o.y-4);ctx.rotate(a);const g=ctx.createLinearGradient(0,0,L,0);g.addColorStop(0,'rgba(255,176,28,.62)');g.addColorStop(.8,'rgba(255,190,50,.5)');g.addColorStop(1,'rgba(255,200,80,0)');ctx.fillStyle=g;ctx.fillRect(8,-15*w,L,30*w);ctx.fillRect(8,-9*w,L,18*w);ctx.fillStyle='rgba(255,252,226,.95)';ctx.fillRect(8,-3.5*w,L*.95,7*w);ctx.restore();add(1);glow(o.x,o.y-106,38,'#ffe27a',.95,true);glow(o.x+Math.cos(a)*L*.9,o.y+Math.sin(a)*L*.9,34,'#ffe27a',.6);if(!LOW&&!G.paused&&Math.random()<.4){const r=Math.random()*L;part({k:'mote',x:o.x+Math.cos(a)*r,y:o.y+Math.sin(a)*r,vx:0,vy:-26,life:.6,max:.6,col:'#fff0b0',r:3})}add(0)}};

// the throne has a little of everything
RGT.tudo={s:430,ch:64,oc:56,ks:['arma','geiser','polv','obel','arma','cogu','geiser','areia'],
 passo(o,S,dt,p,host){rgTipo(o).passo(o,S,dt,p,host)},custo(o,S,x,y,tau){const T=rgTipo(o);return T.custo?T.custo(o,S,x,y,tau):0},chao(o,S){const T=rgTipo(o);if(T.chao)T.chao(o,S)},no(o,S){const T=rgTipo(o);if(T.no)T.no(o,S)},ceu(o,S){const T=rgTipo(o);if(T.ceu)T.ceu(o,S)}};
// ----- the ground itself -----
const rgH=()=>G.rgh||(G.rgh={gx:0,gy:0,pr:0,q:0});
// walkways of the fortress: speed of the ground under a point, left in CINX,CINY
let CINX=0,CINY=0;const CINV=92;
function rgCinta(x,y){CINX=CINY=0;const j=Math.round(y/TILE),i=Math.round(x/TILE);if(av(j,20)<3){CINX=Math.floor(j/20)&1?-CINV:CINV;return true}if(av(i,24)<4){CINY=Math.floor(i/24)&1?-CINV:CINV;return true}return false}
// the step of the hero passes here
function rgAnda(p,vx,vy,dt){if(!rgOn()){p.x+=vx*dt;p.y+=vy*dt;return}const g=RGR[G.map].g,H=rgH();if(H.pr>0){H.pr-=dt;vx=vy=0}
 if(g==='gelo'){const on=p.liq==='gelo',k=Math.min(1,dt*(on?1.55:15)),m=on?1.24:1;H.gx+=(vx*m-H.gx)*k;H.gy+=(vy*m-H.gy)*k;p.x+=H.gx*dt;p.y+=H.gy*dt;if(on&&!LOW&&Math.hypot(H.gx,H.gy)>60&&Math.random()<dt*14)part({k:'mote',x:p.x+rnd(-8,8),y:p.y+15,vx:0,vy:-10,life:.5,max:.5,col:'#e8f8ff',r:2.5});return}
 p.x+=vx*dt;p.y+=vy*dt;if(g==='esteira'&&!p.down&&rgCinta(p.x,p.y+10)){p.x+=CINX*dt;p.y+=CINY*dt}}
// the lights of the hospital: 9 s on, trembling before they go, and 5 s out
function rgLuz(t){const c=t%15;return c<8.6?1:c<10?(Math.sin(t*41)*Math.sin(t*23)>-.1?1:.3):c<14.6?0:.55}
// torches of the crypt: the same place where buildChunk puts the braziers
function rgTocha(x,y){const i0=Math.round(x/TILE),j0=Math.round(y/TILE);let b=1e9;for(let j=j0-3;j<=j0+3;j++)if(av(j,30)%10===2&&!(av(j,30)>12&&av(j,30)<18))for(let i=i0-3;i<=i0+3;i++){const a=av(i,22);if(a===7||a===14){const l=clamp(av(i,CH)*32,28,228),X=Math.floor(i/CH)*CW+l*PX,Y=j*TILE+12;b=Math.min(b,Math.hypot(X-x,Y-y))}}return b}
function rgChaoPasso(g,dt,p,host){const H=rgH();
 if(g==='apagao'){const a=rgLuz(G.t),b=a<.5;if(b&&!H.ap){H.ap=1;tone(160,.5,'sawtooth',.03,40);banner('A energia caiu!')}else if(!b&&H.ap&&a>.9){H.ap=0;sfx('zap')}RGLZ=a;G.rgE=b?1.5:1}
 else if(g==='breu'){if((H.q-=dt)<=0){H.q=.25;const on=rgTocha(p.x,p.y+8)<116;if(on&&!G.rgM&&!(H.av>G.t)){H.av=G.t+8;addNum(p.x,p.y-76,'+25% de dano',false,'gold')}G.rgM=on?1.25:0}if(G.rgM&&!LOW&&Math.random()<dt*7)flame(p.x+rnd(-12,12),p.y+rnd(-6,12),1)}
 else if(g==='esteira'){if(host)for(const e of G.enemies){if(!rgMob(e)||e.fly||!rgCinta(e.x,e.y+e.r*.4))continue;const k=(e.boss?.5:1)*dt;e.x+=CINX*k;e.y+=CINY*k}}
 else if(g==='gelo'&&host){let n=0;for(const e of G.enemies){if(!rgMob(e)||e.fly||e.boss)continue;if(((n++)+G.fr)%6===0)e.gl=liqAt(e.x,e.y+4)?1:0;const ox=e.gox,oy=e.goy;
   if(ox!=null){const vx=(e.x-ox)/dt,vy=(e.y-oy)/dt;if(Math.abs(vx)+Math.abs(vy)>1100)e.gvx=e.gvy=0;else if(e.gl){const k=Math.min(1,dt*2.2);e.gvx+=(vx*1.15-e.gvx)*k;e.gvy+=(vy*1.15-e.gvy)*k;e.x=ox+e.gvx*dt;e.y=oy+e.gvy*dt}else{e.gvx=vx;e.gvy=vy}}else e.gvx=e.gvy=0;e.gox=e.x;e.goy=e.y}}}

// ----- every step -----
function rgPasso(dt){if(G.p)pgPasso(dt);if(!rgOn())return;const R=RGR[G.map],p=G.p,host=rgSou();if(!G.rg)G.rg={};if(R.g)rgChaoPasso(R.g,dt,p,host);if(!R.k)return;const T=RGT[R.k];
 if((G.rgT=(G.rgT||0)-dt)<=0||!G.rgV){G.rgT=.3;const L=[],s=new Set();const ver=(q,w)=>rgPerto(G.map,q.x,q.y,w,o=>{if(!s.has(o.id)){s.add(o.id);L.push(o)}});ver(p,Math.max(VW,VH)+230+(T.mx||0));if(nOn()&&host)ver(NET.al.p,Math.max(NET.vw,NET.vh)+230+(T.mx||0));G.rgV=L}
 for(const o of G.rgV){T.passo(o,G.rg[o.id],dt,p,host);if(G.over||G.dying>0)return}}
{const f=killEnemy;killEnemy=(e,src)=>{const s=e.est&&!e.dead;f(e,src);if(s){G.items.push({x:e.x,y:e.y+10,k:'bau'});fx('ring',e.x,e.y,120,.5,'#ffe08a')}}}

// ----- automatic game -----
function rgCusto(x,y,tau){const T=RGT[RGR[G.map].k];let s=0;for(const o of G.rgI)s+=T.custo(o,G.rg[o.id],x,y,tau);return s}
// called once per decision: what is close, and what is worth going for. Returns whether there is something to avoid
function rgIA(pull,hp,n){if(!rgOn()||!RGR[G.map].k||!G.rgV)return false;const T=RGT[RGR[G.map].k],p=G.p;G.rgI=G.rgV.filter(o=>Math.abs(o.x-p.x)<430&&Math.abs(o.y-p.y)<430);if(T.puxa)for(const o of G.rgI)T.puxa(o,G.rg[o.id],pull,hp,n);return!!T.custo&&G.rgI.length>0}

// ----- drawing -----
const rgVe=(f,cx,cy,m)=>{if(!rgOn()||!G.rgV)return;if(!G.rg)G.rg={};m+=(RGT[RGR[G.map].k]||{}).mx||0;for(const o of G.rgV)if(Math.abs(o.x-cx)<VW+m&&Math.abs(o.y-cy)<VH+m)f(o,G.rg[o.id])};
function rgChao(cx,cy){if(!rgOn())return;const R=RGR[G.map];if(R.k){const T=RGT[R.k];if(T.chao)rgVe(T.chao,cx,cy,130);return}
 if(R.g==='esteira'){const q=G.t*CINV,pas=96,x0=Math.floor((cx-VW)/TILE)-1,x1=Math.ceil((cx+VW)/TILE)+1,y0=Math.floor((cy-VH)/TILE)-1,y1=Math.ceil((cy+VH)/TILE)+1;
  for(let j=y0;j<=y1;j++)if(av(j,20)===1){const d=Math.floor(j/20)&1?-1:1,o=((d*q%pas)+pas)%pas;for(let x=Math.floor((cx-VW)/pas-1)*pas+o;x<cx+VW+40;x+=pas)for(const k of[-44,0,44])rgSeta(x,j*TILE+k+8,d,0)}
  for(let i=x0;i<=x1;i++)if(av(i,24)===1){const d=Math.floor(i/24)&1?-1:1,o=((d*q%pas)+pas)%pas;for(let y=Math.floor((cy-VH)/pas-1)*pas+o;y<cy+VH+40;y+=pas){const b=av(Math.round(y/TILE),20);if(b<3)continue;for(const k of[-62,0,62])rgSeta((i+.5)*TILE+k,y+8,0,d)}}}}
function rgSeta(x,y,dx,dy){const r=REGF[dx?'seth':'setv'],S=PX*2,w=r[2]*S,h=r[3]*S;if(!REGIM)return;ctx.globalAlpha=.8;const f=dx<0||dy<0;if(f){ctx.save();ctx.translate(snap(x),snap(y-h/2));ctx.scale(dx<0?-1:1,dy<0?-1:1);ctx.drawImage(REGIM,r[0],r[1],r[2],r[3],-w/2,-h/2,w,h);ctx.restore()}else ctx.drawImage(REGIM,r[0],r[1],r[2],r[3],snap(x-w/2),snap(y-h),w,h);ctx.globalAlpha=1}
const rgNoD=q=>q[0](q[1],q[2]);
function rgNos(cx,cy){if(!rgOn())return;const k=RGR[G.map].k,T=k&&RGT[k];if(T&&T.no)rgVe((o,S)=>rnode(T.yy?T.yy(o):o.y,rgNoD,[T.no,o,S]),cx,cy,130)}
function rgCeu(cx,cy){if(!rgOn())return;const R=RGR[G.map],T=R.k&&RGT[R.k];if(T&&T.ceu)rgVe(T.ceu,cx,cy,330);if(R.g==='breu'||R.g==='apagao'&&RGLZ<.5)rgBreu(cx,cy)}
// darkness: with the light of the game on it comes from the ambient colour; on light graphics, from a small picture stretched over the screen. In both, eyes shine where the eye does not reach
let RGB_=null;
function rgBreu(cx,cy){const p=G.p;if(LOW){const s=.09,w=Math.ceil(W*s),h=Math.ceil(H*s);if(!RGB_||RGB_.width!==w||RGB_.height!==h)RGB_=mkCanvas(w,h);const g=RGB_.getContext('2d'),k=Z*s;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);g.fillStyle='rgba(5,3,20,.84)';g.fillRect(0,0,w,h);g.setTransform(k,0,0,k,w/2-cx*k,h/2-cy*k);g.globalCompositeOperation='destination-out';const t=glowTex('#ffffff',true),L=(x,y,r,a)=>{g.globalAlpha=a;g.drawImage(t,x-r,y-r,r*2,r*2)};L(p.x,p.y,330,1);L(p.x,p.y,230,1);if(nOn()){const q=NET.al.p;L(q.x,q.y,300,1)}for(const c of VISC)for(const q of c.gl)L(q[0],q[1],q[2]*2.4,.9);if(G.boss)L(G.boss.x,G.boss.y,G.boss.r*4,.8);for(const s_ of G.shrines)if(!s_.used)L(s_.x,s_.y,120,.8);if(G.portal&&G.portal.on&&!G.portal.used)L(G.portal.x,G.portal.y,190,.8);for(const h_ of G.hz)if(h_.k==='circ')L(h_.x,h_.y,h_.R*1.5,.7);
   ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(RGB_,0,0,W,H);ctx.restore();ctx.imageSmoothingEnabled=false}
 ctx.fillStyle='#ff4a3a';for(const e of G.enemies){if(e.dead||e.prop||e.zz||e.bur||e.boss)continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<215||!vis(e.x,e.y,20))continue;ctx.globalAlpha=Math.min(1,(d-215)/50);const y=snap(e.y-e.r*1.25-(e.z||0)-(e.fly||0)),x=snap(e.x);ctx.fillRect(x-4.5,y,3,3);ctx.fillRect(x+1.5,y,3,3)}ctx.globalAlpha=1}
AMBF[2]=()=>'#3a3566';PLL[2]=1.15;
// little marks on the small map: what helps
const RGMN=new Set(['flor','gongo','estat','bolha','ampu','portal','ovo']);
function rgMini(at,dot){if(!rgOn()||!G.rgV)return;const k=RGR[G.map].k;if(!RGMN.has(k))return;for(const o of G.rgV){const S=G.rg&&G.rg[o.id];if(S&&(k!=='flor'||S.ate>G.t))continue;const q=at(o.x,o.y);if(!q[2])dot(q,2.2,RGR[G.map].c)}}

// ----- telling the rule: map screen and the first seconds of the match -----
function rgIco(mi){const k=RGR[mi].k||RGR[mi].g;return{flor:['d','fl4',1.5],areia:['r','areia0',.28],breu:['d','braseiro',1],gelo:['t','gelo',1],arma:['r','arm0',1.05],geiser:['r','gei',.76],polv:['r','polv',.95],gongo:['r','gongd',1],cogu:['r','cogu0',1],estat:['r','est0',1.15],esteira:['r','seth',2.6],obel:['r','obel',.52],apagao:['d','hsluz',.6],olhar:['d','shman0',.95],tudo:['d','trono',.5]}[k]||RGR[mi].ic}
{const f=paintIcon;paintIcon=key=>{if(!key.startsWith('reg:'))return f(key);const mi=+key.slice(4),R=RGR[mi];if(!R)return;iconBg(R.c,true);const I=rgIco(mi);if(!I)return;ctx.imageSmoothingEnabled=false;let im,r;if(I[0]==='r'){im=REGIM;r=REGF[I[1]]}else if(I[0]==='d'){im=IMG.d;r=(DECS[I[1]]||[])[0]}else{im=IMG.t;const t=TERS[I[1]];r=t&&[(t.f[0]&15)*32,(t.f[0]>>4)*32,32,32]}if(!im||!r)return;const s=I[2];ctx.drawImage(im,r[0],r[1],r[2],r[3],24-r[2]*s/2,24-r[3]*s/2,r[2]*s,r[3]*s)}}
const rgHtml=mi=>{const R=RGR[mi];return R?`<div class="rgr" style="--c:${R.c}">${img('reg:'+mi)}<span><b>${R.n}</b><small>${R.d}</small></span></div>`:''};
drawMap=(f=>function(){f.apply(this,arguments);const h=$('wsel').querySelector('.wh');if(h&&RGR[wsel])h.insertAdjacentHTML('afterend',rgHtml(wsel))})(drawMap);
function rgHud(){if(!rgOn()||G.t>9||G.modal||G.over)return;const V=save.rgv||(save.rgv={});if(!G.rgA){if((V[G.map]||0)>=3||RESU)return void(G.rgA=2);G.rgA=1;V[G.map]=(V[G.map]||0)+1}if(G.rgA===2)return;const t=G.t-2.4;if(t<0)return;const R=RGR[G.map],a=Math.min(1,t*4,(6.5-t)*3);if(a<=0){G.rgA=2;return}
 const w=Math.min(W-24,430),x=(W-w)/2;ctx.save();ctx.font='800 13px Nunito,sans-serif';const L=mocaLin(R.d,w-74),h=34+L.length*17,y=Math.min(H*.5+62*Z,H-178-h)+(1-Math.min(1,t*4))*12;ctx.globalAlpha=a;ctx.fillStyle='rgba(12,16,44,.93)';rr(x,y,w,h,14);ctx.fill();ctx.strokeStyle=R.c;ctx.lineWidth=2;ctx.stroke();ctx.imageSmoothingEnabled=true;ctx.drawImage(icon('reg:'+G.map),x+9,y+h/2-22,44,44);hudText(R.n,x+62,y+22,15,R.c);ctx.font='800 13px Nunito,sans-serif';ctx.fillStyle='#eaf0ff';ctx.textAlign='left';L.forEach((s,i)=>ctx.fillText(s,x+62,y+40+i*17));ctx.restore()}
