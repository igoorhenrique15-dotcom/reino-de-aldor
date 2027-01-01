// ================= RULES OF THE TEN LANDS =================
// Same idea of regras.js: k = things on the ground (RGT), g = the ground itself (RGG: passo every step · puxa/custo for the automatic game · chao/nos/ceu drawing)
Object.assign(RGR,{
 [MILHO]:{g:'milho',n:'Milho alto',d:'Dentro dele os atiradores não miram em você e quem está longe se perde. Só que os monstros também se escondem ali.',c:'#ffd24a',ic:['d','mlh0',.58]},
 [MATA]:{k:'rede',n:'Redemoinhos',d:'Arremessam quem encosta. Você sai ileso; os monstros, não.',c:'#a8f0d0',ic:['d','tfred',.72]},
 [COLMEIA]:{g:'mel',n:'Mel',d:'Prende os pés. Você anda devagar, mas recupera vida. Os monstros quase não saem do lugar.',c:'#ffc23a',ic:['t','mel',1]},
 [FARAO]:{k:'ampu',n:'Ampulhetas',d:'Encoste em uma e o tempo quase para por 4 segundos, só para os monstros.',c:'#ffd86a',ic:['d','tfampu',.66]},
 [MAR]:{k:'bolha',n:'Fôlego',d:'Seu ar acaba aos poucos. Respire nas fontes de bolhas, ou você começa a perder vida.',c:'#7ae8ff',ic:['d','tfbolh',.72]},
 [CASTELO]:{k:'vitral',n:'Luz dos vitrais',d:'O sol que passa pelos vitrais queima os monstros. Dentro dele, seu dano aumenta 20%.',c:'#ff8a7a',ic:['d','csw4',.42]},
 [METRO]:{g:'trem',n:'Trens',d:'Quando a campainha tocar, saia dos trilhos. O trem atropela você e os monstros.',c:'#ffcf3a',ic:['d','estrm0',.34]},
 [NEON]:{k:'eletro',n:'Placas elétricas',d:'Piscam e depois ligam. Ligadas, dão choque em quem estiver em cima.',c:'#5af0ff',ic:['d','neger',.68]},
 [NINHO]:{k:'ovo',n:'Ovos',d:'Chocam quando você chega perto. Pise neles antes e fique com o que tem dentro.',c:'#ff9a5a',ic:['d','niovo0',1.05]},
 [ABISMO]:{k:'portal',n:'Portais gêmeos',d:'Entre em um, saia no outro, e os dois explodem. Os monstros também passam.',c:'#b48aff',ic:['d','abarc',.4]}});
// the ground attacks more, and harder, the farther the land is
{const V=[['corte','#ffd24a','semente'],['queda','#7affb0','esporo'],['queda','#ffc22a','veneno'],['misto','#ffe06a','luz'],['queda','#8aeaff','agua'],['misto','#ff5a7a','sangue'],['queda','#ffb04a','bomba'],['corte','#5af0ff','raio'],['misto','#ff7a2a','fogo'],['misto','#c88aff','alma']];TERRAS.forEach((id,i)=>PERG[id]={a:+(6-.27*i).toFixed(2),b:+(2.3-.12*i).toFixed(2),pc:+(.1+.011*i).toFixed(3),f:V[i][0],c:V[i][1],v:V[i][2]})}
PGV[MILHO-1]=PGV[MILHO-1]||'fogo';PGV.push('semente','esporo','veneno','luz','agua','sangue','bomba','raio','fogo','alma');
const RGG={};
// ----- a push that nothing stops, for the hero (whirlwind, train) -----
function terLanca(vx,vy,t,inv){const H=rgH();H.vx=vx;H.vy=vy;H.vt=t;G.p.inv=Math.max(G.p.inv,inv||0)}
{const f=rgAnda;rgAnda=(p,vx,vy,dt)=>{f(p,vx,vy,dt);const H=G&&G.rgh;if(H&&H.vt>0&&p===G.p){H.vt-=dt;p.x+=H.vx*dt;p.y+=H.vy*dt;H.vx*=Math.pow(.2,dt);H.vy*=Math.pow(.2,dt)}}}

// ----- corn -----
// how much of a monster shows: all of it out of the corn, near the hero, or right after a hit
function mlVe(e){if(e.boss||e.elite||e.fly||e.zz||e.bur||e.flash>0||!mlDentro(e.x,e.y+e.r*.5))return 1;const c=nMe(),d=Math.hypot(e.x-c.x,e.y-c.y);return clamp(1-(d-125)/60,.1,1)}
RGG.milho={// the leaves open around the hero
 chao(){const p=G.p;if(!p.mil||p.down)return;ell(p.x,p.y+16,.62,()=>radial(74,[[0,'rgba(34,18,12,.78)'],[.55,'rgba(40,22,14,.5)'],[1,'rgba(40,22,14,0)']]))},
 passo(dt,p,host){p.mil=mlDentro(p.x,p.y+10)?1:0;if(nOn()&&host){const q=NET.al.p;q.mil=mlDentro(q.x,q.y+10)?1:0}
  if(!host||(FRA&&FRA.k>1.05))return;for(const e of G.enemies){if(!rgMob(e)||e.boss)continue;const ox=e.mlx,oy=e.mly;if(ox!=null&&p.mil){const d=Math.hypot(p.x-e.x,p.y-e.y);if(d>250&&Math.abs(e.x-ox)+Math.abs(e.y-oy)<60){e.x=ox+(e.x-ox)*.5;e.y=oy+(e.y-oy)*.5}}e.mlx=e.x;e.mly=e.y}}};
// whoever stands in the corn has leaves in front of the legs
const mlFolha=(x,y)=>decSpr('mlf'+((x/40|0)&1),0,x,y,1);
{const f=drawEnemy;drawEnemy=e=>{if(!G||G.map!==MILHO||e.dead)return f(e);const a=mlVe(e);if(a<1){ctx.globalAlpha=a;f(e);ctx.globalAlpha=1;if(a<.35){const y=snap(e.y-e.r*1.25),x=snap(e.x);ctx.globalAlpha=.75;ctx.fillStyle='#ff5a3a';ctx.fillRect(x-4.5,y,3,3);ctx.fillRect(x+1.5,y,3,3);ctx.globalAlpha=1}}else f(e);if(a>.3&&!e.fly&&!e.bur&&!(e.z>6)&&mlDentro(e.x,e.y+e.r*.5))mlFolha(e.x,e.y+e.r*.55+6)}}
{const f=drawPlayer;drawPlayer=function(){f.apply(this,arguments);const p=G&&G.p;if(p&&G.map===MILHO&&!p.down&&mlDentro(p.x,p.y+10))mlFolha(p.x,p.y+23)}}

// ----- whirlwinds: they go round their own place -----
const rdP=(o,t)=>{const a=(o.v&1?1:-1)*t*.55+o.v*1.7;return[o.x+Math.cos(a)*118,o.y+Math.sin(a)*80]};
RGT.rede={s:520,ch:66,oc:0,qq:1,mx:60,yy:o=>rdP(o,G.t)[1],
 passo(o,S,dt,p,host){const[x,y]=rdP(o,G.t),H=rgH();if(!p.down&&!(H.rd>G.t)&&Math.hypot(x-p.x,(y-p.y-10)*1.3)<36){H.rd=G.t+1.7;const a=p.moving?Math.atan2(p.fy,p.fx):Math.atan2(p.y+10-y,p.x-x);terLanca(Math.cos(a)*760,Math.sin(a)*760,.42,.7);fx('ring',p.x,p.y,60,.35,'#d4f6dc');tone(260,.5,'sine',.05,760);addNum(p.x,p.y-76,'Vush!',false,'gold');if(!LOW)stars(p.x,p.y-10,'#d4f6dc',8,200)}
  if(host&&(o.q=(o.q||0)-dt)<=0){o.q=.12;near(x,y,44,e=>{if(!rgMob(e)||e.rdT>G.t||Math.hypot(e.x-x,(e.y-y)*1.2)>40+e.r)return;e.rdT=G.t+1.1;const a=Math.atan2(e.y-y,e.x-x)+(Math.random()-.5);if(!e.boss){e.vx+=Math.cos(a)*560;e.vy+=Math.sin(a)*560;if(!e.elite)stunE(e,.7)}rgParte(e,.3)})}},
 chao(o){const[x,y]=rdP(o,G.t);ell(x,y+2,.42,()=>{ctx.strokeStyle='rgba(212,246,220,.5)';ctx.lineWidth=3;for(let i=0;i<2;i++){const a=G.t*(7-i*2)+i*2;ctx.beginPath();ctx.arc(0,0,30-i*10,a,a+4);ctx.stroke()}})},
 no(o){const[x,y]=rdP(o,G.t);decSpr('tfred',Math.floor(G.t*11+o.v)%4,x+Math.sin(G.t*6+o.v)*3,y+6,1,.92);if(!LOW&&!G.paused&&Math.random()<.3)part({k:'leaf',x:x+rnd(-20,20),y:y-rnd(0,50),vx:rnd(-90,90),vy:rnd(-70,-20),life:.7,max:.7,col:'#7ad0a0',r:3})}};

// ----- honey -----
SLOWE.mel=.34;
RGG.mel={passo(dt,p){const H=rgH();if(p.liq==='mel'&&!p.down&&(H.ml=(H.ml||0)-dt)<=0){H.ml=.5;if(p.hp<p.maxHp){heal(p.maxHp*.014,1);if(!LOW)glyphs(p.x,p.y-10,'estrela','#ffd86a',2,60)}}},
 puxa(pull,hp){if(hp>.55)return false;const p=G.p;let b=null,bd=9e9;for(let i=0;i<8;i++)for(const d of[90,190,300]){const x=p.x+Math.cos(i*.785)*d,y=p.y+Math.sin(i*.785)*d;if(d<bd&&liqAt(x,y)==='mel'){bd=d;b=[x,y]}}if(b)pull(b[0],b[1],1.3*(1-hp));return false}};

// ----- hourglasses -----
RGT.ampu={s:760,ch:62,oc:34,
 passo(o,S,dt,p){if(S){if(G.t-S.t<4)G.rgTp=Math.max(G.rgTp||0,G.t+.12);else if(G.t-S.t>40)delete G.rg[o.id];return}if(!p.down&&rgDist(o,p)<50)rgDispara(o)},
 liga(o){for(const[f,v]of[[880,.05],[660,.05],[440,.05]])tone(f,1.3,'sine',v,f*.5);fx('ring',o.x,o.y-20,430,.9,'#ffe27a');fx('ring',o.x,o.y-20,260,.6,'#fff3c0');G.flash=Math.max(G.flash,.25);banner('O tempo parou!');if(!LOW)stars(o.x,o.y-44,'#ffe08a',14,240)},
 puxa(o,S,pull,hp,n){if(!S&&n>14&&Math.hypot(o.x-G.p.x,o.y-G.p.y)<340)pull(o.x,o.y-8,1.15+(hp<.5?.8:0))},
 no(o,S){const a=S?G.t-S.t:9,on=a<4;shadow(o.x,o.y,30);decSpr('tfampu',0,o.x+(on?Math.sin(G.t*50)*1.2:0),o.y+6,1,S&&!on?.5:null);if(!S||on){add(1);glow(o.x,o.y-40,(on?70:40)+Math.sin(G.t*3+o.v)*4,'#ffe27a',on?.9:.5);add(0)}},
 ceu(o,S){if(!S||G.t-S.t>4)return;const k=(G.t-S.t)/4;ctx.strokeStyle=rgba('#ffe27a',.9);ctx.lineWidth=5;ctx.beginPath();ctx.arc(o.x,o.y-118,17,-Math.PI/2,-Math.PI/2+TAU*(1-k));ctx.stroke()}};
// the clock of the monsters (hourglass, set, effect and relic): they keep a tenth of what they walk, the bosses half, and the shots in the air wait
function terFreio(dt){if(!(G.rgTp>G.t)){if(G.rgTa){G.rgTa=0;for(const e of G.enemies)e.tpx=null}return}G.rgTa=1;if(rgSou())for(const e of G.enemies){if(e.dead||e.prop||e.zz)continue;const k=e.boss?.55:.1;if(e.tpx!=null&&Math.abs(e.x-e.tpx)+Math.abs(e.y-e.tpy)<90){e.x=e.tpx+(e.x-e.tpx)*k;e.y=e.tpy+(e.y-e.tpy)*k}e.tpx=e.x;e.tpy=e.y}for(const q of G.eproj){q.x-=q.vx*dt*.88;q.y-=q.vy*dt*.88;q.life+=dt*.88}}
function terTempo(){if(!(G.rgTp>G.t))return;const c=cinCam()||nMe();ctx.fillStyle='rgba(255,206,90,.13)';ctx.fillRect(c.x-VW-20,c.y-VH-40,VW*2+40,VH*2+80)}

// ----- breath -----
const ARS=38;// seconds of air
RGT.bolha={s:540,ch:72,oc:40,
 passo(o,S,dt,p){if(p.down||Math.hypot(o.x-p.x,(o.y-p.y-8)*1.4)>70)return;const H=rgH();if(H.ar==null)H.ar=1;if(H.ar<.995){if((H.bt=(H.bt||0)-dt)<=0){H.bt=.22;tone(520+H.ar*520,.12,'sine',.035,900)}H.ar=Math.min(1,H.ar+dt*1.05);if(!LOW&&Math.random()<.5)part({k:'mote',x:p.x+rnd(-14,14),y:p.y-rnd(0,40),vx:rnd(-10,10),vy:-80,life:.7,max:.7,col:'#d8f8ff',r:4})}},
 sempre(dt,p){const H=rgH();if(H.ar==null)H.ar=1;if(p.down||FRA&&FRA.k>1.05){H.ar=Math.max(H.ar,.5);return}H.ar=Math.max(0,H.ar-dt/ARS*(G.t<3?0:p.uq&&p.uq.folego?.5:1));if(H.ar<.32&&!H.av){H.av=1;banner('O ar está acabando!');tone(300,.4,'sine',.05,180)}else if(H.ar>.6)H.av=0;
  if(H.ar<=0&&(H.af=(H.af||0)-dt)<=0){H.af=.9;const q=p.inv;p.inv=0;hurtPlayer(dorMin(.045,0),true);if(!(G.dying>0))p.inv=Math.max(p.inv,q);addNum(p.x,p.y-76,'Sem ar!',true,'hurt')}
  if((H.pt=(H.pt||0)-dt)<=0){H.pt=.4;let b=null,bd=9e9;if(H.ar<.55)rgPerto(G.map,p.x,p.y,1100,o=>{const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<bd){bd=d;b=o}});H.fo=b}},
 chao(o){if(!LOW){add(1);ell(o.x,o.y+4,.55,()=>glow(0,0,86+Math.sin(G.t*2+o.v)*5,'#5ad8ff',.42));add(0)}},
 no(o){shadow(o.x,o.y+6,40);decSpr('tfbolh',0,o.x,o.y+16,1)},
 ceu(o){const n=LOW?5:11;for(let i=0;i<n;i++){const k=(G.t*.42+i/n+o.v*.13)%1,x=o.x+Math.sin(G.t*2.4+i*2.1)*(8+k*16),y=o.y-k*128,r=2.5+((i*7)%5)*.9+k*2;ctx.globalAlpha=Math.sin(k*Math.PI)*.9;ctx.strokeStyle='#d8f8ff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();ctx.fillStyle='#ffffff';ctx.fillRect(x-r*.45,y-r*.5,1.5,1.5)}ctx.globalAlpha=1}};
// the air of the hero: bubbles over the head, and an arrow to the nearest vent when there is little left
function terAr(){const H=G.rgh,p=G.p;if(!H||H.ar==null||H.ar>.97||p.down||G.over)return;const n=8,q=H.ar*n,x0=p.x-(n-1)*4.6,y=p.y-94,low=H.ar<.32;for(let i=0;i<n;i++){const f=clamp(q-i,0,1);ctx.globalAlpha=low?.65+.35*Math.sin(G.t*9):.95;ctx.fillStyle=f>.5?low?'#ff8a8a':'#8ae8ff':'rgba(10,20,44,.7)';ctx.strokeStyle='#0a1430';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x0+i*9.2,y,3.6,0,7);ctx.fill();ctx.stroke()}ctx.globalAlpha=1;
 const o=H.fo;if(H.ar<.5&&o){const d=Math.hypot(o.x-p.x,o.y-p.y);if(d>120){const a=Math.atan2(o.y-p.y,o.x-p.x),x=p.x+Math.cos(a)*74,z=p.y-10+Math.sin(a)*62;ctx.save();ctx.translate(x,z);ctx.rotate(a);ctx.globalAlpha=.7+.3*Math.sin(G.t*6);ctx.fillStyle='#8af0ff';ctx.strokeStyle='#08263a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-7,-9);ctx.lineTo(-3,0);ctx.lineTo(-7,9);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}}}

// ----- light through the stained glass -----
const VTT=21,VTL=10,vtQ=(o,t)=>{const q=(t+o.v*2.9)%VTT;return q<VTL?Math.min(1,q*1.3,(VTL-q)*1.3):0};
RGT.vitral={s:420,ch:66,oc:0,qq:1,
 passo(o,S,dt,p,host){const k=vtQ(o,G.t);if(k<.6)return;if(!p.down&&Math.hypot(o.x-p.x,(o.y-p.y-8)*1.5)<92)G.rgL=G.t+.15;if(!host||(o.q=(o.q||0)-dt)>0)return;o.q=.4;near(o.x,o.y,100,e=>{if(!rgMob(e)||Math.hypot(e.x-o.x,(e.y-o.y)*1.5)>94+e.r*.5)return;rgParte(e,MON[e.type]&&MON[e.type].e?.26:.18);if(!LOW&&Math.random()<.4)flame(e.x+rnd(-8,8),e.y,1)})},
 sempre(){const on=G.rgL>G.t;if(on&&!G.rgM&&!(rgH().av>G.t)){rgH().av=G.t+12;addNum(G.p.x,G.p.y-76,'+20% de dano',false,'gold')}G.rgM=on?1.2:0},
 puxa(o,S,pull,hp,n){if(n>6&&vtQ(o,G.t)>.5&&vtQ(o,G.t+2)>.3&&Math.hypot(o.x-G.p.x,o.y-G.p.y)<330)pull(o.x,o.y-8,.95)},
 chao(o){const k=vtQ(o,G.t);if(k<=0)return;const C=['#ff4a5a','#ffb03a','#6a8aff','#c05aff','#ff7a4a','#5ad0ff'];add(1);ell(o.x,o.y,.66,()=>{glow(0,0,128,'#ffb090',.5*k);ctx.rotate(.3+o.v);for(let i=0;i<6;i++){ctx.fillStyle=rgba(C[(i+o.v)%6],.34*k);ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,92,i*1.047,(i+1)*1.047);ctx.closePath();ctx.fill()}ctx.strokeStyle=rgba('#fff0d8',.6*k);ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,92,0,7);ctx.stroke();ctx.beginPath();ctx.arc(0,0,40,0,7);ctx.stroke()});add(0)},
 ceu(o){const k=vtQ(o,G.t);if(k<=0)return;add(1);const g=ctx.createLinearGradient(o.x-150,o.y-330,o.x,o.y);g.addColorStop(0,'rgba(255,190,150,0)');g.addColorStop(.35,rgba('#ffc0a0',.17*k));g.addColorStop(1,rgba('#ffd8c0',.05*k));ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(o.x-176,o.y-330);ctx.lineTo(o.x-112,o.y-330);ctx.lineTo(o.x+92,o.y);ctx.lineTo(o.x-92,o.y);ctx.fill();if(!LOW)for(let i=0;i<5;i++){const q=(G.t*.14+i*.2+o.v*.07)%1;glow(o.x-70*(1-q)+Math.sin(G.t+i*2)*46,o.y-210*(1-q)-6,4,'#fff0d8',Math.sin(q*Math.PI)*.8*k,true)}add(0)}};

// ----- trains -----
const TRV=1500,TRL=300*PX*2.9,TRA=2.1,TRF=(2100*2+TRL)/TRV;// speed, length, warning and how long it takes to go by
// where the head is, t seconds after the bell
const trX=(t,T)=>T.x+T.d*(-2100+TRV*(t-TRA));
function trNovo(x,y,d){(G.trn||(G.trn=[])).push({x,y,d,t:G.t});tone(880,.16,'square',.035);tone(660,.16,'square',.035);G.later.push({t:.34,f(){tone(880,.16,'square',.035)}},{t:.68,f(){tone(880,.16,'square',.035)}});if(Math.abs(G.p.y-y)<150)addNum(G.p.x,G.p.y-80,'Trem!',true,'hurt')}
RGG.trem={passo(dt,p,host){const L=G.trn||(G.trn=[]),far=FRA&&FRA.k>1.05;if(host&&!far&&!(G.boss&&G.boss.f2t>0)&&(G.trT=(G.trT==null?14:G.trT)-dt)<=0){G.trT=rnd(8.5,12.5)-Math.min(4,G.t/300);const q=nOn()&&!NET.al.p.down&&Math.random()<.5?NET.al.p:p,y=mtTrilho(q.y+(Math.random()<.3?(Math.random()<.5?-1:1)*MTP*TILE*.5:0)),d=Math.random()<.5?1:-1;trNovo(q.x,y,d);if(NET&&NET.run)nR(['rg','trem',Math.round(q.x),Math.round(y),d,0])}
  for(const T of L){const a=G.t-T.t;if(a<TRA)continue;const h=trX(a,T),t=h-T.d*TRL,x0=Math.min(h,t),x1=Math.max(h,t);if(!T.s&&Math.abs(h-p.x)<700){T.s=1;sfx('boom');tone(110,1.6,'sawtooth',.06,70);if(Math.abs(p.y-T.y)<500)shakeIt(.45)}
   if(!p.down&&Math.abs(p.y+10-T.y)<66&&p.x>x0-20&&p.x<x1+20&&!(p.inv>0)){rgFere(.24,1.3);terLanca(T.d*520,(p.y+10<T.y?-1:1)*560,.38,1.3);vibra([60,40,90])}
   if(host&&(T.q=(T.q||0)-dt)<=0){T.q=.05;for(const e of G.enemies){if(!rgMob(e)||e.trT>G.t||Math.abs(e.y+e.r*.4-T.y)>62+e.r*.4||e.x<x0-40||e.x>x1+40)continue;e.trT=G.t+1.6;if(!e.boss){e.vx+=T.d*700;e.vy+=rnd(-260,260)}else guardStun(e);rgParte(e,e.boss?2:e.elite?1.6:9)}}}
  if(L.length&&G.t-L[0].t>TRA+TRF)L.shift()},
 puxa(){return!!(G.trn&&G.trn.length)},
 custo(x,y,tau){let s=0;for(const T of G.trn||[]){const a=G.t-T.t+tau;if(Math.abs(y+10-T.y)>92)continue;const h=trX(Math.max(a,TRA),T),t=h-T.d*TRL;if(a<TRA)s+=2+5*clamp(a/TRA,0,1);else if((x-t)*T.d>-60&&(x-h)*T.d<900)s+=9}return s},
 // the edge of the track blinks while the bell rings
 chao(cx,cy){for(const T of G.trn||[]){const a=G.t-T.t;if(a>TRA+.3||Math.abs(T.y-cy)>VH+120)continue;const on=Math.sin(a*15)>0,k=Math.min(1,a*4);ctx.fillStyle=rgba(on?'#ffcf3a':'#ff5a2a',.2*k+(on?.12:0));ctx.fillRect(cx-VW-30,T.y-78,VW*2+60,156);ctx.fillStyle=rgba('#ffe98a',on?.95:.4);for(const s of[-80,74])ctx.fillRect(cx-VW-30,T.y+s,VW*2+60,6);const q=((G.t*260*T.d)%90+90)%90;ctx.fillStyle=rgba('#fff3c0',.85*k);for(let x=Math.floor((cx-VW)/90-1)*90+q;x<cx+VW+40;x+=90){ctx.beginPath();ctx.moveTo(x+T.d*16,T.y);ctx.lineTo(x-T.d*8,T.y-15);ctx.lineTo(x-T.d*8,T.y+15);ctx.fill()}}},
 // one node for the whole train: it stands on its own rails, so who is above goes behind it and who is below in front
 nos(cx){for(const T of G.trn||[]){const a=G.t-T.t;if(a<TRA)continue;const h=trX(a,T),t=h-T.d*TRL;if(Math.min(h,t)>cx+VW+60||Math.max(h,t)<cx-VW-60)continue;rnode(T.y+56,trDes,[T,h])}},
 mapa:1};
function trDes(q){const[T,h]=q,w=300*PX,y=T.y+62;add(1);glow(h-T.d*20,T.y-10,170,'#fff0b0',.8);ell(h+T.d*120,T.y+30,.3,()=>glow(0,0,210,'#fff3c8',.6));add(0);ctx.fillStyle='rgba(6,6,14,.5)';ctx.fillRect(Math.min(h,h-T.d*TRL),y-10,TRL,16);for(let i=2;i>=0;i--){const r=DECS[i?'estrm1':'estrm0'][0],x=h-T.d*(i*w*.965+w/2),W2=r[2]*PX,H2=r[3]*PX;if(Math.abs(x-nMe().x)>VW+w)continue;ctx.imageSmoothingEnabled=false;ctx.save();ctx.translate(snap(x),snap(y-H2));if(T.d<0)ctx.scale(-1,1);ctx.drawImage(IMG.d,r[0],r[1],r[2],r[3],-W2/2,0,W2,H2);ctx.restore()}
 if(!LOW&&!G.paused)for(let i=0;i<2;i++)part({k:'spark',x:h-T.d*rnd(0,TRL),y:y-4,vx:-T.d*rnd(100,420),vy:rnd(-160,-20),life:.35,max:.35,col:'#ffd24a',w:2.4})}
{const f=rgMsg;rgMsg=m=>{if(m[1]==='trem'){if(rgOn()&&G.map===METRO)trNovo(m[2],m[3],m[4]);return}f(m)}}

// ----- electric plates -----
const ELT=6.2,elS=(o,t)=>{const q=(t+o.v*1.9)%ELT;return q<3.3?0:q<4.4?1:2};// 0 off · 1 about to come on · 2 on
RGT.eletro={s:380,ch:64,oc:56,W:76,H:62,
 passo(o,S,dt,p,host){if(elS(o,G.t)!==2)return;const T=RGT.eletro;if(!p.down&&Math.abs(p.x-o.x)<T.W+4&&Math.abs(p.y+10-o.y)<T.H+4&&!(p.inv>0)){rgFere(.1,.75);p.slowT=Math.max(p.slowT||0,.5);tone(1500,.12,'sawtooth',.03,300)}
  if(host&&(o.q=(o.q||0)-dt)<=0){o.q=.3;near(o.x,o.y,100,e=>{if(!rgMob(e)||e.fly>20||Math.abs(e.x-o.x)>T.W+e.r*.4||Math.abs(e.y+e.r*.4-o.y)>T.H+e.r*.4)return;rgParte(e,.3);if(!e.boss&&!e.elite)stunE(e,.25)})}},
 custo(o,S,x,y,tau){const T=RGT.eletro;if(Math.abs(x-o.x)>T.W+26||Math.abs(y+10-o.y)>T.H+26)return 0;const a=elS(o,G.t+tau),b=elS(o,G.t+tau+.45);return a===2?7:b===2?4.5:0},
 chao(o){const T=RGT.eletro,s=elS(o,G.t),x=snap(o.x-T.W),y=snap(o.y-T.H),w=T.W*2,h=T.H*2,q=(G.t+o.v*1.9)%ELT,bl=s===1&&Math.sin(q*26)>0;ctx.fillStyle='#120c22';ctx.fillRect(x-3,y-3,w+6,h+6);ctx.fillStyle=s===2?'#153a52':'#241a3e';ctx.fillRect(x,y,w,h);ctx.strokeStyle=s===2?'#8af8ff':bl?'#ffd84a':'#4a3a78';ctx.lineWidth=3;ctx.strokeRect(x+4.5,y+4.5,w-9,h-9);ctx.lineWidth=1.5;ctx.strokeStyle=s===2?'rgba(138,248,255,.8)':bl?'rgba(255,216,74,.7)':'rgba(106,84,168,.6)';ctx.beginPath();for(let i=1;i<4;i++){ctx.moveTo(x+w*i/4,y+6);ctx.lineTo(x+w*i/4,y+h-6);ctx.moveTo(x+6,y+h*i/4);ctx.lineTo(x+w-6,y+h*i/4)}ctx.stroke();
  for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){ctx.fillStyle=s===2?'#dffcff':bl?'#ffe98a':'#6a54a8';ctx.fillRect(x+6+a*(w-18),y+6+b*(h-18),6,6)}if(s===1&&bl){ctx.fillStyle='rgba(255,210,60,.22)';ctx.fillRect(x,y,w,h)}if(s===2){add(1);ell(o.x,o.y,.8,()=>glow(0,0,128,'#3ad8ff',.55));add(0)}},
 ceu(o){if(elS(o,G.t)!==2)return;const T=RGT.eletro;add(1);ctx.lineCap='round';for(let i=0;i<(LOW?2:4);i++){const k=Math.floor(G.t*16)+i*7+o.v*3,R=srand(k*991+i);R();let x=o.x+(R()*2-1)*T.W*.9,y=o.y+(R()*2-1)*T.H*.9;ctx.beginPath();ctx.moveTo(x,y);for(let j=0;j<4;j++){x+=(R()*2-1)*34;y+=(R()*2-1)*26-5;ctx.lineTo(x,y)}ctx.strokeStyle='rgba(90,220,255,.55)';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='#f0ffff';ctx.lineWidth=1.8;ctx.stroke()}add(0)}};

// ----- eggs -----
const OVT=2.7;
RGT.ovo={s:560,ch:62,oc:40,
 passo(o,S,dt,p,host){if(!S){if(!p.down&&rgDist(o,p)<128)rgDispara(o);return}const a=G.t-S.t;if(!S.b&&a<OVT&&!p.down&&Math.hypot(o.x-p.x,(o.y-p.y-8)*1.3)<42){rgDispara(o,1);return}
  if(!S.b&&a>=OVT){S.b=2;S.f=G.t;shards(o.x,o.y-20,'#ff9a5a',LOW?6:16,240);sfx('boom');if(host){const n=4+Math.min(3,Math.floor(G.t/300));for(let i=0;i<n;i++){const q=i/n*TAU,e=mkEnemy('filhoted',o.x+Math.cos(q)*24,o.y+Math.sin(q)*16);e.vx=Math.cos(q)*170;e.vy=Math.sin(q)*170;G.enemies.push(e)}}}
  if(S.b&&G.t-(S.f||S.t)>46)delete G.rg[o.id]},
 // x = 1: somebody stepped on them in time
 liga(o,S){if(!S.x){tone(240,.5,'triangle',.05,420);return}S.b=1;S.f=G.t;shards(o.x,o.y-14,'#ffd0a0',LOW?6:18,230);fx('ring',o.x,o.y,80,.4,'#ffe08a');sfx('coin');shakeIt(.12);for(let i=0;i<6;i++)G.items.push({x:o.x+Math.cos(i*1.05)*30,y:o.y+Math.sin(i*1.05)*18,k:'moeda',v:5+Math.round(G.lv*2.4)});const r=Math.random();if(r<.1)G.items.push({x:o.x,y:o.y,k:'bau'});else if(r<.34)G.items.push({x:o.x,y:o.y,k:'carne'});else if(r<.44)G.items.push({x:o.x,y:o.y,k:'ima'})},
 puxa(o,S,pull,hp){if(!S){if(hp>.45)pull(o.x,o.y-8,.5)}else if(!S.b&&G.t-S.t<OVT-.3)pull(o.x,o.y-8,1.9)},
 chao(o){if(!LOW){add(1);ell(o.x,o.y,.5,()=>glow(0,0,80,'#ff8a3a',.3));add(0)}},
 no(o,S){const a=S&&!S.b?G.t-S.t:0;shadow(o.x,o.y+2,50);if(S&&S.b){decSpr('ninin1',0,o.x,o.y+16,1);decSpr('nicas',0,o.x+2,o.y+6,1);return}decSpr('ninin0',0,o.x+(a?Math.sin(G.t*(30+a*18))*(1+a):0),o.y+16-(a?Math.abs(Math.sin(G.t*12))*3:0),1);if(a){const k=a/OVT;ctx.strokeStyle='rgba(10,8,20,.7)';ctx.lineWidth=7;ctx.beginPath();ctx.arc(o.x,o.y-84,12,0,7);ctx.stroke();ctx.strokeStyle=k>.6?'#ff5a3a':'#ffc83a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(o.x,o.y-84,12,-Math.PI/2,-Math.PI/2+TAU*k);ctx.stroke()}}};

// ----- twin portals -----
const PTD=430,ptB=o=>{const a=o.v/16*TAU+.2;return[o.x+Math.cos(a)*PTD,o.y+Math.sin(a)*PTD*.82]};
RGT.portal={s:800,ch:66,oc:40,mx:PTD,
 passo(o,S,dt,p,host){if(S&&G.t-S.t>6){delete G.rg[o.id];S=null}const[bx,by]=ptB(o),H=rgH();if(!p.down&&!S&&!(H.pcd>G.t))for(const q of[0,1]){const x=q?bx:o.x,y=q?by:o.y;if(Math.hypot(x-p.x,(y-p.y-10)*1.2)<36){H.pcd=G.t+2.4;const X=q?o.x:bx,Y=q?o.y:by;p.x=X+(p.fx||0)*26;p.y=Y-10+(p.fy||0)*20;p.inv=Math.max(p.inv,.9);G.flash=Math.max(G.flash,.3);rgDispara(o);break}}
  if(host&&(o.q=(o.q||0)-dt)<=0){o.q=.35;for(const q of[0,1]){const x=q?bx:o.x,y=q?by:o.y;near(x,y,30,e=>{if(!rgMob(e)||e.boss||e.ptT>G.t||Math.random()<.45||Math.hypot(e.x-x,e.y-y)>32+e.r*.3)return;e.ptT=G.t+7;puff(e.x,e.y-8,'#b48aff',22,.35);e.x=(q?o.x:bx)+rnd(-16,16);e.y=(q?o.y:by)+rnd(-10,10);puff(e.x,e.y-8,'#8ae8ff',22,.35)})}}},
 liga(o){const[bx,by]=ptB(o);for(const[x,y]of[[o.x,o.y],[bx,by]]){fx('boom',x,y-20,130,.5,'#a070ff');fx('ring',x,y-10,150,.6,'#8ae8ff');if(!LOW)stars(x,y-20,'#d0b0ff',12,260);if(rgSou())near(x,y,140,e=>{if(!rgMob(e))return;const d=Math.hypot(e.x-x,e.y-y)||1;if(d>134+e.r)return;if(!e.boss){e.vx+=(e.x-x)/d*320;e.vy+=(e.y-y)/d*320;stunE(e,e.elite?.8:1.4)}rgParte(e,.55)})}sfx('dark');tone(180,.5,'sine',.06,900);shakeIt(.25)},
 puxa(o,S,pull,hp,n){if(S||rgH().pcd>G.t||n<(hp<.5?8:16))return;const[bx,by]=ptB(o),p=G.p,a=Math.hypot(o.x-p.x,o.y-p.y),b=Math.hypot(bx-p.x,by-p.y);if(Math.min(a,b)<300)a<b?pull(o.x,o.y-8,1.3):pull(bx,by-8,1.3)},
 no(o,S){ptDes(o.x,o.y,o.v,S)},
 ceu(o,S){const[bx,by]=ptB(o);ptDes(bx,by,o.v,S);if(S||LOW)return;const q=(G.t*.35+o.v*.1)%1;add(1);for(let i=0;i<3;i++){const k=(q+i*.33)%1;glow(o.x+(bx-o.x)*k,o.y-30+(by-o.y)*k-Math.sin(k*Math.PI)*60,6,'#c8b0ff',Math.sin(k*Math.PI)*.7,true)}add(0)}};
function ptDes(x,y,v,S){if(!vis(x,y,110))return;const al=S?.3:1;shadow(x,y+4,34);add(1);glow(x,y-34,66+Math.sin(G.t*3+v)*5,'#8a5aff',.6*al);ctx.save();ctx.translate(x,y-34);ctx.scale(.74,1);for(let i=0;i<5;i++){const a=G.t*(2.4+i*.5)*(i&1?-1:1)+i*1.3+v,r=40-i*7;ctx.strokeStyle=rgba(['#8a5aff','#5ad0ff','#c89aff','#8af0ff','#ffffff'][i],.85*al);ctx.lineWidth=5-i*.6;ctx.beginPath();ctx.arc(0,0,r,a,a+4.4);ctx.stroke()}ctx.restore();glow(x,y-34,15,'#ffffff',.9*al,true);add(0)}

// ----- joining them to the rest -----
{const f=rgChaoPasso;rgChaoPasso=(g,dt,p,host)=>{const T=RGG[g];if(T)T.passo(dt,p,host);else f(g,dt,p,host)}}
{const f=rgPasso;rgPasso=dt=>{f(dt);if(!G||G.over||G.dying>0)return;terFreio(dt);if(!rgOn())return;const T=RGT[RGR[G.map].k];if(T&&T.sempre)T.sempre(dt,G.p,rgSou())}}
{const f=rgIA;rgIA=(pull,hp,n)=>{if(!rgOn())return false;const R=RGR[G.map],T=RGG[R.g];if(T)return T.puxa?T.puxa(pull,hp,n):false;const r=f(pull,hp,n);if(R.k==='bolha'){const H=rgH(),o=H.fo;if(o&&H.ar<.5)pull(o.x,o.y-8,2.2+4*(1-H.ar*2))}return r}}
{const f=rgCusto;rgCusto=(x,y,tau)=>{const T=RGG[RGR[G.map].g];return T?T.custo(x,y,tau):f(x,y,tau)}}
{const f=rgChao;rgChao=(cx,cy)=>{f(cx,cy);if(!rgOn())return;const T=RGG[RGR[G.map].g];if(T&&T.chao)T.chao(cx,cy)}}
{const f=rgNos;rgNos=(cx,cy)=>{f(cx,cy);if(!rgOn())return;const T=RGG[RGR[G.map].g];if(T&&T.nos)T.nos(cx,cy)}}
{const f=rgCeu;rgCeu=(cx,cy)=>{f(cx,cy);if(G.rgTp>G.t)terTempo();if(rgOn()&&G.map===MAR)terAr()}}
{const f=newRun;newRun=function(c){f(c);if(G&&G.p){G.p.mil=0;G.trn=[];G.rgTp=0}}}
