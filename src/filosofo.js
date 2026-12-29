// ================= THE PHILOSOPHER =================
// Bald, strong, tattooed and calm in the middle of the horde. Every spell is an idea about not being shaken; one single path, half damage and half resistance.
// Here are the rules of his spells; the drawings (FN) are in filofx.js.
{const i0=SPRI.length;for(const u of FILOI)SPRI.push(u);for(const k in FILOS){FILOS[k].i+=i0;SPR[k]=FILOS[k]}}
const filFin=o=>{G.fin.push(Object.assign({t:0,o:-1,s:Math.random()*99},o))};
Object.assign(FIRE,{
 punho(w){const l=w.lv,p=G.p,ev=w.evo,R=AR(98+l*7),a=aimAngle(R,.85),n=ev?5:3,d=(10+l*4)*(ev?1.35:1);p.castA=a;for(let i=0;i<n;i++)G.later.push({t:.01+i*.1,f(){const u=i===n-1,k=a+(u?0:i%2?.2:-.2);filFin({k:'_pun',dur:.28,x:p.x,y:p.y-12,a:k,R:R*(u?1.12:1),big:u});arcHit(R*(u?1.12:1),a,.85,d*(u?1.35:1),'punho',u?ev?300:170:50);sfx(u?'boom':'hit')}})},
 desapego(w){const l=w.lv,p=G.p,ev=w.evo,L=AR(250+l*13),a=aimAngle(L,.25),n=(ev?3:1)+XP(),lim=ev?.3:.2;p.castA=a;for(let i=0;i<n;i++){const k=a+(i-(n-1)/2)*.42;filFin({k:'_des',dur:.42,x:p.x,y:p.y-10,a:k,R:L});
  lineHit(p.x,p.y,k,L,17,(34+l*12)*(ev?1.2:1),'desapego',70,e=>{if(!e.dead&&!e.boss&&!COS&&e.hp<e.max*(e.elite?.1:lim)){hitEnemy(e,(e.hp*1.3+5)/p.dmgMul,0,0,0,'desapego');puff(e.x,e.y-10,'#1a0a22',30,.4)}})}sfx('shield');sfx('dark')},
 sombrain(w){const l=w.lv,ev=w.evo,c=clusterPoints(ev?2:1,95);if(!c.length)return false;for(const q of c)filFin({k:'_som',id:'sombrain',dur:2.25,x:q.x,y:q.y,R:AR(78+l*4),d:5+l*2,D:(54+l*18)*(ev?1.3:1),K:ev?1.3:1});sfx('dark')},
 retorno(w){const l=w.lv,p=G.p,ev=w.evo,L=AR(185+l*9),a=aimAngle(L,.4);p.castA=a;for(let i=0;i<(ev?2:1)+XP();i++)filFin({k:'_ret',id:'retorno',dur:2.5,x:p.x,y:p.y,a:a+i*Math.PI,R:L,r:AR(33),D:(13+l*4.9)*(ev?1.3:1)});sfx('dark')},
 memento(w){const l=w.lv,ev=w.evo,n=2+Math.floor(l/3)+(ev?2:0)+XP(),c=clusterPoints(n,62);if(!c.length)return false;for(let i=0;i<n;i++){const q=c[i%c.length],g=ev&&i===n-1,dl=i*.15;filFin({k:'_mem',id:'memento',dl,dur:dl+1.15,x:q.x+rnd(-8,8),y:q.y+rnd(-8,8),R:AR((58+l*3)*(g?1.55:1)),D:(36+l*12)*(ev?1.3:1)*(g?1.5:1),g})}sfx('dark')},
 imperm(w){const l=w.lv,ev=w.evo,c=clusterPoints(1,100);if(!c.length)return false;filFin({k:'_imp',id:'imperm',dur:2.1,x:c[0].x,y:c[0].y,R:AR((90+l*5)*(ev?1.25:1)),d:6+l*2.4,D:(60+l*20)*(ev?1.3:1),pu:ev?200:135,hl:ev?.04:0});sfx('dark')},
 nirvana(w){const l=w.lv,p=G.p,ev=w.evo;filFin({k:'_nir',id:'nirvana',dur:4.7,x:p.x,y:p.y,R:AR((102+l*6)*(ev?1.35:1)),h:(1.4+l*.4+p.maxHp*.0022)*(ev?2:1),D:6+l*2.3});sfx('heal')},
 amorfati(w){filFati(w,1);const p=G.p;giveBarrier(p.maxHp*.035+6+w.lv*3,4,AR(120),16+w.lv*6)}
});
function filFati(w,k){const l=w.lv,p=G.p,m=1-clamp(p.hp/p.maxHp,0,1),R=AR(150+l*6)*(k<1?1.15:1),D=(46+l*15)*(1+m*1.1)*k;filFin({k:'_amo',dur:.8,x:p.x,y:p.y,R,m});shakeIt(.2);sfx('boom');hitArea(p.x,p.y,R,D,'amorfati',190,0,.25)}
// the tattoos and the anger do not stop at the drawing: black smoke burns around him all the time
function filFumo(x,y,s,t,st){const T=ftex('filfumo',64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(6,2,12,.95)');r.addColorStop(.5,'rgba(10,3,18,.6)');r.addColorStop(1,'rgba(14,4,24,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}),n=LOW?9:15+st*4,H=(74+st*12)*s,B=(25+st*3)*s;add(0);fim(T,x,y-32*s,(96+st*12)*s,(118+st*14)*s,.5);
 for(let i=0;i<n;i++){const v=.7+h1(i,3)*.6,q=(t*v+h1(i,7))%1,a=i/n*TAU+h1(i,5),w=(17+st*2.5)*s*(1-q*.7),X=x+Math.cos(a)*B*(1-q*.35)+Math.sin(t*4+i*2)*6*s*q,Y=y-3*s+Math.sin(a)*B*.3-q*H*(.75+h1(i,9)*.5);fim(T,X,Y,w*2,w*2.7,(.8+st*.05)*Math.min(1,q*5)*(1-q*.85))}
 // tongues of black fire with a thin edge of blood
 const m=LOW?5:7+st;for(let i=0;i<m;i++){const u=i/(m-1)*2-1,f=t*(3.2+h1(i,2)*2)+i*1.9,X=x+u*(27+st*2)*s,Y=y-(1-u*u)*5*s,h=(44+34*(1-u*u)+st*7+Math.sin(f)*12+Math.sin(f*2.3)*6)*s,w=(9+st)*s,tx=X+u*7*s+Math.sin(f*1.3)*8*s;ctx.globalAlpha=.78;ctx.fillStyle='#08030e';ctx.beginPath();ctx.moveTo(X*.8+x*.2,Y+7*s);ctx.bezierCurveTo(X-w*2.1,Y-2*s,X-w*1.1+Math.sin(f)*5*s,Y-h*.55,tx,Y-h);ctx.bezierCurveTo(X+w*.9+Math.sin(f)*5*s,Y-h*.6,X+w*2.1,Y-2*s,X*.8+x*.2,Y+7*s);ctx.fill();ctx.globalAlpha=.3+st*.17;ctx.strokeStyle=st>1?'#ff2e4e':'#7a1236';ctx.lineWidth=1.3*s;ctx.stroke()}ctx.globalAlpha=1;
 if(st>0&&!LOW){add(1);for(let i=0;i<st+1;i++){const q=(t*.9+i/(st+1))%1;glow(x+Math.sin(t*3+i*2.4)*B*.9,y-q*H*1.1,(6-q*3)*s,'#ff2848',.6*(1-q))}add(0)}}
