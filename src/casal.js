// ================= THE COUPLE =================
// Boss of the locked flat: she holds him by the collar and uses him as a weapon; each hit makes him drop coins. When she falls he thanks the player and walks out of the door. Not in the album.
{const i0=SPRI.length;for(const u of CASALI)SPRI.push(u);for(const k in CASALS){CASALS[k].i+=i0;SPR[k]=CASALS[k]}}
const CAFE=['Pode me bater! Vou colocar mais dinheiro no poke, que se lasque!','Bate mais! Dinheiro é para colocar no poke!','Que se lasque! Vou colocar mais!','Ai! Lá se foi o aluguel... tudo no poke!'];
// q: who speaks
const CAF={c0:{q:'ele',t:CAFE[0]},c1:{q:'ele',t:CAFE[1]},c2:{q:'ele',t:CAFE[2]},c3:{q:'ele',t:CAFE[3]},cgira:{q:'ela',t:'Daqui ninguém sai!'},cjoga:{q:'ela',t:'Pega ele!'},cfim:{q:'ele',t:'Obrigado, você é um amigo! Agora estou livre!'}};
BOSS.casal={n:'Casal do Apartamento',s:'casal',up:2,hp:23000,r:32,spd:84,cor:'#ff5a6a',brinca:1,mv:['ca_gira','moedas','ca_joga','investida']};
const casVoa=()=>G.eproj.some(q=>q.k==='moco');
function casDiz(k){const f=CAF[k],l=k==='c0'?4.2:f.q==='ela'?1.9:3.2;MO().f={t:f.t,q:f.q,l,m:l}}
Object.assign(BM,{
 ca_gira:{tl:.9,pre(){mocaEv('cgira')},go(e){e.sk=0;e.gi=0;sfx('zap')},dur:2.6,tick(e,dt,k){const p=G.p,a=Math.atan2(p.y-e.y,p.x-e.x),v=e.rg?178:150;e.x+=Math.cos(a)*v*dt;e.y+=Math.sin(a)*v*dt;e.gi+=dt*15;const f=Math.floor(e.gi)&3;e.dir=[0,1,2,1][f];e.face=f===3?-1:1;
  if(k>=e.sk*.15&&e.sk<6){e.sk++;hzC(e,e.x,e.y,96,.42,{own:e,col:'#ff5a6a',v:'luz'});for(let i=0;i<(e.rg?5:3);i++)eshot(e,Math.random()*TAU,rnd(150,230),7,'#ffd24a',{k:'moeda'})}},end(e){e.dir=0}},
 ca_joga:{tl:.8,pre(){mocaEv('cjoga')},go(e){e.at=.6;eshot(e,pAng(e),e.rg?430:380,26,'#8aff9a',{k:'moco',boo:e,age:0,life:4,dmg:(e.sd||e.dmg)*1.25});sfx('dark')},dur:2.2}
});
// his money and his words follow the life of the boss, so that both players see them
function casUpd(){const b=G.boss,M=b&&b.type==='casal'?MO():null;if(!M||b.hp<=0||b.dead)return;const k=b.hp/b.max;if(M.cb!==b){M.cb=b;M.c1=M.c2=k;M.cn=0}
 if(k<=M.c1-.03){M.c1=k;const n=3+Math.floor(Math.random()*3),x=b.x+(b.face<0?-60:60);for(let i=0;i<n;i++)if(G.items.length<160)G.items.push({x:x+rnd(-34,34),y:b.y+rnd(0,42),k:'moeda',v:4+Math.round(G.lv*1.5)});sfx('coin');sparks(x,b.y-30,'#ffd24a',6,180)}
 if(k<=M.c2-(M.cn?.17:.05)&&!(M.f&&M.f.l>.3)&&k>.04){M.c2=k;casDiz('c'+M.cn++%4)}}
// ----- the end: she falls, he thanks and leaves -----
function casFim(e){const p=G.p,M=MO(),s=e.face<0?-1:1,x=e.x+s*66,y=e.y,D=G.map===APTO?aptoPorta(x,y):{x:x+170,y:y-70},d=Math.hypot(D.x-x,D.y+10-y),w=clamp(d/190,.8,3.2);p.inv=Math.max(p.inv,1.5);
 M.a={cas:1,x,y,x0:x,y0:y,hx:e.x,hy:e.y,s,D,w,ph:0,l:4.3+w,m:4.3+w,dir:0,face:1};M.f=Object.assign({l:3.5,m:3.5,a:1},CAF.cfim);
 if(!NET){G.nums.length=0;G.eproj.length=0;for(const q of G.enemies)if(!q.boss&&!q.prop&&!q.zz&&Math.hypot(q.x-e.x,q.y-e.y)<460){q.dead=true;puff(q.x,q.y-8,'#e8d8c0',20,.4)}}
 if(!NET&&save.cine!==false&&!p.down&&!(G.dying>0))CIN={g:G,ad:1,b:M.a,c:'#6ae08a',full:1,l:M.a.m-.2,m:M.a.m-.2,k:0}}
function casAnda(a,dt){const t=a.m-(a.l-=dt),k=clamp((t-3)/a.w,0,1),D=a.D,dx=D.x-a.x0,dy=D.y+10-a.y0;if(a.l<=0){G.mo.a=null;return}a.t=t;
 a.and=t>3&&t<3+a.w+.7;if(a.and){a.ph+=dt;if(k<1){a.x=a.x0+dx*k;a.y=a.y0+dy*k;a.dir=Math.abs(dx)>Math.abs(dy)*.9?1:dy<0?2:0;a.face=dx<0?-1:1}else{a.dir=2;a.y=D.y+10-(t-3-a.w)*34}}else if(t>3){a.dir=2;a.fora=1}
 const ab=t-(3+a.w-.75);a.pf=ab<0?0:Math.min(4,1+Math.floor(ab*6));if(ab>=0&&!a.som){a.som=1;sfx('coin');shards(D.x,D.y-40,'#ffd24a',6,150)}if(ab>.34&&!a.luz){a.luz=1;sfx('holy')}}
function casNo(a){rnode(a.hy,casCai,a);if(!a.fora)rnode(Math.max(a.y,a.t>3+a.w?a.D.y+1:0),casVai,a);if(a.t>2)rnode(a.D.y+.5,casPorta,a)}
function casCai(a){const D=SPR.casal.A.d,f=D[Math.min(D.length-1,Math.floor(a.t*7))],al=Math.min(1,a.l*1.6);shadow(a.hx,a.hy+16,34);sprDraw('casal',null,2,f,a.hx,a.hy+17,false,1,al,0)}
function casVai(a){const d=SPR.casal_m,w=d.A.w[a.dir],f=a.and?w[1+Math.floor(a.ph*11)%(w.length-1)]:w[0],q=a.t-3-a.w,al=q>0?Math.max(0,1-q*1.5):1,pulo=a.t<.35?Math.sin(a.t/.35*Math.PI)*22:!a.and&&a.t>.6&&a.t<2.6?Math.abs(Math.sin(a.t*7))*7:0;shadow(a.x,a.y+16,22);sprDraw('casal_m',null,2,f,a.x,a.y+17-pulo,a.dir===1&&a.face<0,1-.4*clamp((a.t-3-a.w*.55)/(a.w*.45),0,1),al,0)}
function casPorta(a){const D=a.D,f=a.pf|0,r=DECS.aporta[f],w=r[2]*PX,h=r[3]*PX;ctx.imageSmoothingEnabled=false;ctx.drawImage(IMG.d,r[0],r[1],r[2],r[3],snap(D.x-w/2),snap(D.y-h),w,h);if(f>1){add(1);glow(D.x,D.y-44,40+f*22,'#ffe6a0',.2*f);glow(D.x,D.y+14,70+f*14,'#ffd88a',.1*f);add(0)}}
// he goes round with her, and he flies
function casRoda(e){if(e.m!=='ca_gira'||e.mode!=='act')return;ctx.save();ctx.translate(e.x,e.y+8);ctx.scale(1,.42);ctx.lineCap='round';for(let i=0;i<3;i++){const a=e.gi*1.57+i*2.1;ctx.strokeStyle='rgba(255,'+(150+i*40)+',150,'+(.65-i*.15)+')';ctx.lineWidth=9-i*2;ctx.beginPath();ctx.arc(0,0,88+i*8,a,a+1.3);ctx.stroke()}ctx.restore()}
function casTiro(q){const f=SPR.casal_m.A.w[0][2];shadow(q.x,q.y+46,24);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(G.t*13);sprDraw('casal_m',null,2,f,0,48,false,1,1,0);ctx.restore()}
