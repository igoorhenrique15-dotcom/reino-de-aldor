// ================= SECOND FORM OF THE LAST BOSSES =================
// At half of the life the last boss of each place changes: another body, another song and an attack that only he has.
// F2[type]: s/up/r = new body · a = what surrounds him · mv = attacks; the one that starts with f_ is the exclusive one.
{const i0=SPRI.length;for(const k in F2S){if(k.startsWith('f2_'))TARDE.add(i0+F2S[k].i);F2S[k].i+=i0;SPR[k]=F2S[k]}for(const u of F2I)SPRI.push(u)}
const F2={
 b_dragao:{n:'Ancião de Três Cabeças',s:'f2_dragao',up:3,r:50,spd:76,cor:'#ff5a1a',a:'fogo',mv:['f_muralha','sopro','investida3','f_muralha','chuva:fogo','anel2']},
 b_lagarto:{n:'Imperador Dourado',s:'f2_lagarto',up:3,r:54,spd:66,cor:'#ffd03a',a:'ouro',mv:['f_xadrez','pulo','pedras','f_xadrez','anel2','terremoto']},
 b_lich:{n:'Alma do Lich',s:'f2_lich',up:3,r:44,spd:70,cor:'#6affa8',fly:16,a:'alma',mv:['f_ossos','piscar','espiral','f_ossos','chuva:alma','perseguidor']},
 b_dragaogelo:{n:'Nevasca de Três Cabeças',s:'f2_dragaogelo',up:3,r:50,spd:72,cor:'#7fe4ff',a:'gelo',mv:['f_nevasca','sopro','chuva:gelo','f_nevasca','investida3','leque']},
 b_dragaonegro:{n:'Coração da Floresta',s:'f2_dragaonegro',up:3,r:50,spd:74,cor:'#9ae04a',a:'folha',mv:['f_raizes','sopro','teia','f_raizes','chuva:semente','anel2']},
 b_demonio:{n:'Senhor do Inferno',s:'f2_demonio',up:3,r:48,spd:72,cor:'#ff3a1a',a:'fogo',mv:['f_meteoro','laser','investida3','f_meteoro','cruz','manada:demonio']},
 b_leviata:{n:'Serpente do Fim do Mar',s:'f2_leviata',up:3,r:54,spd:60,cor:'#4ac8ff',a:'agua',mv:['f_maremoto','tentaculos','leque','f_maremoto','chuva:agua','anel2']},
 b_seda:{n:'Tormenta de Jade',s:'f2_seda',up:3,r:52,spd:78,cor:'#6affc8',a:'raio',mv:['f_trama','sopro','chuva:raio','f_trama','investida3','espiral']},
 b_hidra:{n:'Hidra de Dez Cabeças',s:'f2_hidra',up:3,r:54,spd:58,cor:'#6affa0',a:'veneno',mv:['f_cabecas','poca','sopro','f_cabecas','chuva:veneno','leque']},
 b_sombra:{n:'Sombra Absoluta',s:'f2_sombra',up:3,r:48,spd:66,cor:'#b46aff',a:'breu',mv:['f_eclipse','foices','piscar','f_eclipse','espiral','chuva:alma']},
 b_titamec:{n:'Núcleo em Colapso',s:'f2_titamec',up:3,r:54,spd:60,cor:'#ff8a3a',a:'metal',mv:['f_colapso','chuva:bomba','investida3','f_colapso','manada:drone','pedras']},
 b_serafim:{n:'Serafim de Seis Asas',s:'f2_serafim',up:3,r:50,spd:70,cor:'#ffe68a',fly:16,a:'luz',mv:['f_juizo','cruz','leque','f_juizo','chuva:luz','espiral']}
};
Object.assign(BOSS.mega,{s:'vorath',up:3,c:null});
// least part of the life taken by an exclusive attack, whatever the equipment of the hero
const F2P=()=>{const k=MAPS[G.map].pb||1;return Math.min(k>1?.4:.34,(.13+.035*G.dif)*k)};// pb: the ten lands
const f2Pode=()=>!(G.modo&&G.modo.id==='par');
function hzL(e,x,y,a,L,w,t,o){G.hz.push(Object.assign({k:'line',x:x-Math.cos(a)*L/2,y:y-Math.sin(a)*L/2,a,L,w,t,max:t,dmg:e.sd*1.35,pc:F2P(),col:e.col,v:'fogo'},o||{}))}
const hzF=(e,x,y,R,t,o)=>hzC(e,x,y,R,t,Object.assign({pc:F2P()*.85},o));
function hzB(e,x,y,r,R,t,o){G.hz.push(Object.assign({k:'anel',x,y,r,R,t,max:t,dmg:e.sd*1.3,pc:F2P(),col:e.col,v:'gelo'},o||{}))}
const passoDe=(p,q)=>p.moving&&!p.down?[p.fx*q,p.fy*q]:[0,0];
Object.assign(BM,{
 // walls of fire that cross the hero from every side
 f_muralha:{tl:.75,go(e){e.at=1.6;e.sk=0;e.sa=Math.random()*TAU;sfx('boss')},dur:2.5,tick(e,dt,k){const n=e.rg?6:5,p=G.p;if(e.sk<n&&k>=e.sk/n*.84){const q=passoDe(p,36);hzL(e,p.x+q[0],p.y+q[1],e.sa+e.sk*1.05,1300,24,1.05);e.sk++}}},
 // a board of stone: first one colour falls, then the other
 f_xadrez:{tl:.7,go(e){e.at=1.4;const p=G.p,g=104,x0=p.x+rnd(-24,24),y0=p.y+rnd(-24,24),n=e.rg?3:2;for(let f=0;f<n;f++)for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)if(((i+j)&1)===(f&1))hzF(e,x0+i*g,y0+j*g*.92,50,1.15+f*.95,{v:'xadrez',col:'#ffd03a'})},dur:2.3},
 // cage of bones: it closes from the outside, and the middle falls last
 f_ossos:{tl:.7,go(e){e.at=1.2;const p=G.p,x=p.x,y=p.y,b=Math.random()*TAU,o={v:'alma',gw:.5};hzB(e,x,y,185,245,1,{...o,g:b});hzB(e,x,y,112,172,1.6,{...o,g:b+2.2});hzB(e,x,y,0,104,2.45,{v:'alma'});const n=e.rg?7:5;for(let i=0;i<n;i++)eshot(e,pAng(e)+(i-(n-1)/2)*.5,140,9,'#9dffc0',{home:1,life:4.6,pc:F2P()*.5})},dur:1.9},
 // rings of ice around him: step into the one that has already broken
 f_nevasca:{tl:.8,go(e){e.at=1.6;const n=e.rg?3:2;for(let f=0;f<n;f++)for(let i=0;i<4;i++){const r=(i*2+(f&1))*82;hzB(e,e.x,e.y,r,r+80,1.15+f*.95,{v:'gelo'})}},dur:2.4},
 // roots that run after the hero
 f_raizes:{tl:.55,go(e){e.at=1.6;e.sk=0;sfx('leaf')},dur:2.5,tick(e,dt,k){const n=e.rg?5:4;if(e.sk<n&&k>=e.sk/n*.85){const p=G.p,q=passoDe(p,46),a=Math.atan2(p.y+q[1]-e.y,p.x+q[0]-e.x)+(e.sk&1?.16:-.1);for(let i=1;i<14;i++)hzF(e,e.x+Math.cos(a)*(30+i*44),e.y+Math.sin(a)*(30+i*44),33,.5+i*.07,{v:'semente'});e.sk++}}},
 // a star falls: get out of its shadow
 f_meteoro:{tl:.6,go(e){e.at=1.4;const p=G.p;e.jx=p.x;e.jy=p.y;hzC(e,p.x,p.y,205,2.2,{v:'meteoro',col:'#ff5a1a',dmg:e.sd*2,pc:F2P()*1.5});sfx('boss')},dur:2.25,tick(e,dt,k){if(e.rg&&k>.45&&e.sk!==2){e.sk=2;for(let i=0;i<7;i++){const a=i/7*TAU;hzF(e,e.jx+Math.cos(a)*275,e.jy+Math.sin(a)*255,52,1.35,{v:'fogo'})}}},end(e){e.sk=0;for(let i=0;i<18;i++)eshot(e,i/18*TAU,165,9,'#ff8a3a',{x:e.jx,y:e.jy,pc:F2P()*.5})}},
 // the sea comes from the sides; there is always one way through
 f_maremoto:{tl:.7,go(e){e.at=1.8;e.sk=0;e.sa=Math.random()<.5?1:-1;sfx('boss')},dur:2.7,tick(e,dt,k){const n=e.rg?4:3;if(e.sk<n&&k>=e.sk/n*.9){const p=G.p,s=e.sa*(e.sk&1?-1:1),g=Math.floor(rnd(-4,5));for(let i=-9;i<=9;i++){if(Math.abs(i-g)<2)continue;eshot(e,s>0?0:Math.PI,205,10,i&1?'#7fe8ff':'#3aa0ff',{x:p.x-s*440,y:p.y-12+i*38,life:5,pc:F2P()*.65})}e.sk++;sfx('zap')}}},
 // threads of lightning: first standing, then lying
 f_trama:{tl:.75,go(e){e.at=1.6;const p=G.p,g=102,n=e.rg?3:2,o=rnd(-30,30);for(let f=0;f<n;f++)for(let i=-3;i<=3;i++){const q=(i+(f>1?.5:0))*g+o;f&1?hzL(e,p.x,p.y+q*.92,0,1400,15,1+f*.85,{v:'raio'}):hzL(e,p.x+q,p.y,Math.PI/2,1100,15,1+f*.85,{v:'raio'})}},dur:2.1},
 // heads that come out of the ground all around and spit
 f_cabecas:{tl:.55,go(e){e.at=1.8;e.sk=0;const p=G.p,n=e.rg?8:6,o=Math.random()*TAU;e.hd=[];for(let i=0;i<n;i++){const a=o+i/n*TAU,x=p.x+Math.cos(a)*205,y=p.y+Math.sin(a)*185;e.hd.push(x,y);hzF(e,x,y,40,.85+i*.13,{v:'tent',col:'#7aff8a'})}},dur:2.3,tick(e,dt,k){const t=k*2.3,n=e.hd.length/2;if(e.sk<n&&t>=.95+e.sk*.13){const x=e.hd[e.sk*2],y=e.hd[e.sk*2+1],p=G.p,a=Math.atan2(p.y-12-y,p.x-x);for(let i=-1;i<=1;i++)eshot(e,a+i*.28,200,9,'#a8ff6a',{x,y:y-18,life:3.4,pc:F2P()*.55});e.sk++;sfx('dark')}}},
 // everything goes dark except one place: run to it
 f_eclipse:{tl:.6,go(e){e.at=2.4;const p=G.p,q=nOn()&&!NET.al.p.down&&!p.down?NET.al.p:p,a=Math.random()*TAU,d=rnd(120,175);G.hz.push({k:'salvo',x:(p.x+q.x)/2+Math.cos(a)*d,y:(p.y+q.y)/2+Math.sin(a)*d*.85,R:84,t:2.7,max:2.7,dmg:e.sd*2.2,pc:F2P()*1.5,col:e.col,v:'breu'});sfx('dark')},dur:2.9,tick(e,dt,k){if(e.rg&&k>.25&&e.sk!==9){e.sk=9;const a=pAng(e);for(let i=-3;i<=3;i++)eshot(e,a+i*.3,170,9,e.col)}},end(e){e.sk=0}},
 // six beams that turn one way and then the other, with bombs on top
 f_colapso:{tl:1.15,pre(e){e.da=Math.random()*TAU;e.dv=(Math.random()<.5?-1:1)*(e.rg?.5:.4);for(let i=0;i<6;i++)G.hz.push({k:'line',x:e.x,y:e.y,a:e.da+i*TAU/6,L:620,w:12,t:e.tlq,max:e.tlq,vis:1,col:e.col,own:e})},go(e){e.at=3.4;e.beam=6;e.sk=0;e.sa=0;sfx('zap');shakeIt(.3)},dur:3.5,tick(e,dt,k){if(!e.sa&&k>.5){e.sa=1;e.dv*=-1}e.da+=e.dv*dt;beamHit(e,620,12);if(e.sk<6&&k>=.06+e.sk*.14){e.sk++;const p=G.p,q=passoDe(p,30);hzF(e,p.x+q[0],p.y+q[1],48,1,{v:'bomba',col:'#ffb04a'})}},end(e){e.beam=0}},
 // columns of light that come closer, turning
 f_juizo:{tl:.75,go(e){e.at=1.9;const p=G.p,b=Math.random()*TAU,n=e.rg?33:27;for(let i=0;i<n;i++){const a=b+(i%3)*TAU/3+i*.11,R=300-Math.floor(i/3)*(e.rg?25:30);hzF(e,p.x+Math.cos(a)*R,p.y+Math.sin(a)*R*.92,43,.85+i*.062,{v:'luz',col:'#ffe68a'})}sfx('holy')},dur:2.6}
});
// ----- the change -----
const F2T=2.5,F2TR=1;// how long it takes, and when the new body appears
function f2Vira(e){const F=F2[e.type];if(!F||e.f2)return;e.f2=1;e.f2t=F2T;e.f2s=0;e.mode='walk';e.beam=0;e.bur=0;e.z=0;e.brk=0;e.pst=0;e.imm=.3;for(const q of G.eproj)q.life=Math.min(q.life,.2);G.hz.length=0;
 const t={g:G,n:F.n,s:'Segunda forma',c:F.cor,k:0};sfx('boss');shakeIt(.5);
 if(!NET&&!G.modo&&save.cine!==false&&!G.p.down&&!(G.dying>0))CIN=Object.assign(t,{b:e,full:1,f2:e,l:F2T+.1,m:F2T+.1});else CIN=Object.assign(t,{l:F2T+.5,m:F2T+.5})}
function f2Troca(e){const F=F2[e.type];e.f2s=1;e.s=F.s;e.c=F.c||null;e.up=F.up;e.r=F.r;e.fly=F.fly||0;e.col=F.cor;e.nome=F.n+(G.endless&&!e.sec?' +'+G.cycle:'');e.mv=F.mv.concat(e.mv.filter(m=>!e.def.mv.includes(m)));e.mi=0;e.sk=0;e.spd=F.spd*(e.rg?1.18:1);e.dir=0;
 G.flash=Math.max(G.flash,.85);shakeIt(1);sfx('boom');sfx('boss');fx('boom',e.x,e.y-20,210,.7,F.cor);fx('ring',e.x,e.y,330,.9,F.cor);fx('ring',e.x,e.y,200,.7,'#ffffff');stars(e.x,e.y-30,F.cor,LOW?8:22,320);shards(e.x,e.y-20,F.cor,LOW?6:16,300);vibra([40,40,120])}
// a = seconds since it started. Runs inside the camera scene, or during the fight when there is no scene
function f2Anima(e,a,dt){const F=F2[e.type],p=G.p;e.at=.6;e.flash=0;
 if(a<F2TR){e.f2w=Math.min(1,a/F2TR*.9)*(.65+.35*Math.sin(a*38));if(!LOW)for(let i=0;i<2;i++){const q=Math.random()*TAU,d=rnd(90,170);part({k:'mote',x:e.x+Math.cos(q)*d,y:e.y-30+Math.sin(q)*d*.8,vx:-Math.cos(q)*d*2,vy:-Math.sin(q)*d*1.6,life:.45,max:.45,col:F.cor,r:4})}G.shake=Math.max(G.shake,.12)}
 else{if(!e.f2s)f2Troca(e);e.f2w=Math.max(0,1-(a-F2TR)*1.7);const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;if(a<F2TR+.5&&d<190&&!p.down){p.x+=dx/d*330*dt;p.y+=dy/d*330*dt}}}
// true while he changes (who runs the monsters calls it)
function f2Passo(e,dt){if(e.f2t>0){const a=F2T-e.f2t;e.f2t-=dt;e.imm=.2;f2Anima(e,a,dt);if(e.f2t<=0){e.f2t=0;e.f2w=0;if(!e.f2s)f2Troca(e);e.imm=0;e.st=.35}return true}
 if(!e.f2&&F2[e.type]&&e.hp<=e.max*.5&&e.mode!=='act'&&f2Pode()){f2Vira(e);return true}return false}
{const f=cinTick;cinTick=dt=>{const C=CIN,e=C&&C.f2;if(e&&C.g===G&&!G.modal&&!G.over){f2Anima(e,C.m-C.l,dt);for(const q of G.fx)q.life-=dt;cLife(G.fx);for(const q of G.parts){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt}cLife(G.parts);const r=f(dt);if(!C.full||CIN!==C){if(!e.f2s)f2Troca(e);e.f2t=.01;e.f2w=0}return r}return f(dt)}}
// ----- new kinds of danger: a line that hurts, a ring (with or without a way out) and a shelter -----
const dorMin=(k,raw)=>{const p=G.p;return Math.max(raw||0,k*p.maxHp/Math.max(.04,1-p.dr)+p.armor*(1+G.lv*.35))};
const hzDor=h=>h.pc?dorMin(h.pc,h.dmg):h.dmg;
function f2Hz(h){const p=G.p,dx=p.x-h.x,dy=p.y-h.y,d=Math.hypot(dx,dy);let hit=false;
 if(h.k==='line'){const ux=Math.cos(h.a),uy=Math.sin(h.a),t=dx*ux+dy*uy;hit=t>0&&t<h.L&&Math.abs(dx*uy-dy*ux)<h.w+p.r*.4;const C=nMe();for(let q=(C.x-h.x)*ux+(C.y-h.y)*uy-560,i=0;i<(LOW?9:17);i++,q+=(LOW?140:72)){if(q<0||q>h.L)continue;const x=h.x+ux*q,y=h.y+uy*q;if(!vis(x,y,60))continue;
   if(h.v==='raio'){if(i%2)boltFx(x,y,h.col);else fx('boom',x,y,h.w*1.6,.3,h.col)}else if(h.v==='fogo'){fxs('xboom',x,y-12,{s:.75,life:.45,max:.45});if(i%2)fx('scorch',x,y,h.w*1.5,1,h.col)}else fx('boom',x,y,h.w*1.8,.35,h.col)}
  sfx(h.v==='raio'?'zap':'boom');shakeIt(.14)}
 else if(h.k==='anel'){hit=d>h.r-p.r*.3&&d<h.R+p.r*.3&&!(h.gw&&Math.abs(angd(Math.atan2(dy,dx),h.g))<h.gw);const R=(h.r+h.R)/2,n=Math.min(LOW?10:26,Math.max(6,Math.round(R/15)));for(let i=0;i<n;i++){const a=i/n*TAU+h.r;if(h.gw&&Math.abs(angd(a,h.g))<h.gw)continue;const x=h.x+Math.cos(a)*R,y=h.y+Math.sin(a)*R;if(!vis(x,y,50))continue;if(h.v==='gelo')fx('spike',x,y,0,.6,h.col,{s:1.5+Math.random()*.6});else{fx('boom',x,y,(h.R-h.r)*.5,.35,h.col);if(i%2)fx('pillar',x,y,16,.4,h.col)}}sfx('boom');shakeIt(.14)}
 else if(h.k==='salvo'){hit=d>h.R;G.flash=Math.max(G.flash,.5);fx('ring',h.x,h.y,h.R,.6,'#fff3c0');for(let i=0;i<(LOW?5:14);i++)fx('boom',p.x+rnd(-1,1)*VW,p.y+rnd(-1,1)*VH,60,.4,h.col);sfx('boom');shakeIt(.4)}
 if(hit)hurtPlayer(hzDor(h),h.pc)}
// ----- drawing -----
function f2Anel(h,k){const[HA,HB]=hzTom();const a0=h.gw?h.g+h.gw:0,a1=h.gw?h.g-h.gw+TAU:TAU;ctx.fillStyle=rgba(HA,.13+.16*k);ctx.beginPath();ctx.arc(0,0,h.R,a0,a1);if(h.r>0)ctx.arc(0,0,h.r,a1,a0,true);else if(h.gw)ctx.lineTo(0,0);ctx.closePath();ctx.fill();const q=h.r+(h.R-h.r)*k;ctx.fillStyle=rgba(HA,.2);ctx.beginPath();ctx.arc(0,0,q,a0,a1);if(h.r>0)ctx.arc(0,0,h.r,a1,a0,true);else if(h.gw)ctx.lineTo(0,0);ctx.closePath();ctx.fill();ctx.strokeStyle=rgba(HB,.5+.45*k);ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(0,0,h.R,a0,a1);ctx.stroke();if(h.r>0){ctx.beginPath();ctx.arc(0,0,h.r,a0,a1);ctx.stroke()}}
function f2Abrigo(h,k){const pu=1+Math.sin(G.t*9)*.03;ctx.fillStyle=rgba('#ffe9a0',.16+.14*k);ctx.beginPath();ctx.arc(0,0,h.R,0,7);ctx.fill();ctx.strokeStyle=rgba('#fff3c0',.95);ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(0,0,h.R*pu,0,7);ctx.stroke();ctx.strokeStyle=rgba('#ffd24a',.9);ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,h.R-7,-Math.PI/2,-Math.PI/2+TAU*(1-k));ctx.stroke()}
// over everything: the dark outside the shelter, and the falling star
function f2Ceu(){for(const h of G.hz){const k=clamp(1-h.t/h.max,0,1);if(h.k==='salvo'){const c=cinCam()||nMe(),x=c.x-VW-20,y=c.y-12-VH-20;ctx.fillStyle=rgba('#0a0218',Math.min(.66,.2+k*.5));ctx.beginPath();ctx.rect(x,y,VW*2+40,VH*2+40);ctx.arc(h.x,h.y,h.R,0,7,true);ctx.fill();add(1);ell(h.x,h.y,1,()=>ringGlow(0,0,h.R,'#ffe9a0',.8,3));add(0);tag('ABRIGO',h.x,h.y-h.R-10,'#fff3c0',14)}
  else if(h.v==='meteoro'){const q=k*k,x=h.x+210*(1-q),y=h.y-520*(1-q)-20,R=34+k*34;add(1);for(let i=1;i<=7;i++)glow(x+30*i,y-72*i*.9,R*(1.3-i*.13),'#ff5a1a',.55-i*.06);glow(x,y,R*2.1,'#ff8a3a',.9,true);add(0);fxi('rock',0,x,y,G.t*3,R/8);add(1);glow(x,y,R*1.1,'#ffb060',.5);add(0)}}}
{const f=drawSkyFX;drawSkyFX=()=>{f();f2Ceu()}}
// what surrounds him, drawn behind (0) and in front (1)
const F2A={fogo:['#ff8a2a','ember'],gelo:['#c8f6ff','mote'],folha:['#c8ff6a','mote'],alma:['#b8ffd8','mote'],ouro:['#ffe27a','star'],agua:['#9fe8ff','mote'],raio:['#d8fff0','spark'],veneno:['#b8ff5a','mote'],breu:['#7a3ad0','smoke'],metal:['#ffb04a','spark'],luz:['#fff6c8','star']};
function f2Aura(e,y){const F=F2[e.type],A=F2A[F.a],t=G.t,R=e.r*1.55;add(1);glow(e.x,y-e.r*1.1,e.r*3.1,F.cor,.42+Math.sin(t*4)*.07);ell(e.x,e.y+e.r*.55,.4,()=>{ringGlow(0,0,R,F.cor,.85,3.5);if(!LOW){ctx.rotate(t*.9);ctx.strokeStyle=rgba(A[0],.8);ctx.lineWidth=2.5;ctx.setLineDash([R*.42,R*.3]);ctx.beginPath();ctx.arc(0,0,R*1.24,0,7);ctx.stroke();ctx.setLineDash([])}});add(0);
 if(F.a==='luz'&&!LOW){add(1);ctx.save();ctx.translate(e.x,y-e.r*1.5);ctx.rotate(t*.25);for(let i=0;i<10;i++){ctx.rotate(TAU/10);const l=e.r*(3.1+(i&1)*.9),g=ctx.createLinearGradient(0,0,l,0);g.addColorStop(0,'rgba(255,240,180,.3)');g.addColorStop(1,'rgba(255,230,140,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(l,-e.r*.2);ctx.lineTo(l,e.r*.2);ctx.fill()}ctx.restore();add(0)}
 if(LOW||G.paused||Math.random()>.42)return;const a=Math.random()*TAU,x=e.x+Math.cos(a)*R*rnd(.5,1.2),yy=e.y+e.r*.4+Math.sin(a)*R*.4;
 if(A[1]==='ember')flame(x,yy,1);else if(A[1]==='spark')part({k:'spark',x:e.x+rnd(-1,1)*e.r,y:y-rnd(.2,2)*e.r,vx:rnd(-160,160),vy:rnd(-160,60),life:.35,max:.35,col:A[0],w:2.4});else if(A[1]==='smoke')part({k:'smoke',x,y:yy-e.r,vx:rnd(-14,14),vy:-40,life:.9,max:.9,col:A[0],r:16});else part({k:'mote',x,y:yy,vx:rnd(-10,10),vy:F.a==='agua'||F.a==='veneno'?-34:-62,life:1,max:1,col:A[0],r:4})}
// spirits, blades of ice and sparks that go round him
function f2Orb(e,y){const a=F2[e.type].a,t=G.t,n=a==='alma'||a==='gelo'||a==='raio'||a==='folha'?5:0;for(let i=0;i<n;i++){const q=t*1.5+i*TAU/n,x=e.x+Math.cos(q)*e.r*1.75,z=y-e.r*1.05+Math.sin(q)*e.r*.62;if(a==='alma')fxi('skull',0,x,z,Math.sin(t*3+i)*.3,1.15,.95);else if(a==='gelo')fxi('spear',0,x,z,q+Math.PI/2,1.2,.95);else{add(1);glow(x,z,a==='raio'?15:12,F2A[a][0],.9,true);add(0)}}}
