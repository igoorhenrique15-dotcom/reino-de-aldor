// ================= PELE DE ÁRVORE =================
// The druid's form (skill id 'urso', the old bear): while p.urso>0 the hero is drawn as a living tree. The sprite comes from art/build_arvore.py.
SPRI.push(ARVI);ARVS.i=SPRI.length-1;SPR.arvore=ARVS;
const ARVM=new WeakMap(),ARVC=['#2a160c','#5a3719','#a8743a'];// ARVM: hero -> is a tree now, and since when (never saved nor sent)
function arvMuda(p){const on=p.urso>0;let s=ARVM.get(p);if(!s)ARVM.set(p,s={on,t:-9});if(s.on!==on){s.on=on;s.t=G.t;if(!p.down&&!(G.dying>0))arvEstoura(p,on)}return s}
const arvK=()=>qk(elK());// the tree is bigger than the druid
// leaves and roots burst when he changes and when he comes back
function arvEstoura(p,on){const n=LOW?6:18;for(let i=0;i<n;i++){const a=i/n*TAU,v=70+Math.random()*110;part({k:'leaf',x:p.x+Math.cos(a)*10,y:p.y-24+Math.sin(a)*22,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-50,life:.75,max:.75,col:'#8fe07a',r:3,rot:Math.random()*6,vr:rnd(-9,9)})}
 if(on){for(let i=0;i<(LOW?3:7);i++)arvRaizFx(p,i/(LOW?3:7)*TAU+.4,74,.5);if(!LOW)for(let i=0;i<6;i++)smoke(p.x+rnd(-26,26),p.y+14,'#b59a6a',9,.5)}else puff(p.x,p.y-22,'#a8f08a',40,.35)}
const arvRaizFx=(p,a,R,l)=>fx('raiz',p.x,p.y,R,l,'#7fd04a',{a,s:Math.random()<.5?1:-1});
// one tick of the roots that lash around him: the first one goes for the closest monster
function arvAcoite(p,z){const a=aimAngle(z.R,.9),n=LOW||MG?1:3;for(let i=0;i<n;i++)arvRaizFx(p,a+i*TAU/n+(i?rnd(-.4,.4):0),z.R,.42);if(!LOW)for(let i=0;i<3;i++){const b=a+rnd(-.5,.5);part({k:'leaf',x:p.x+Math.cos(b)*z.R*.7,y:p.y-8+Math.sin(b)*z.R*.5,vx:Math.cos(b)*60+rnd(-30,30),vy:rnd(-60,0),life:.6,max:.6,col:'#8fe07a',r:3,rot:Math.random()*6,vr:rnd(-8,8)})}sfx('leaf')}
// squash of the hero while he changes: grows out of the ground, comes back with a small jump
function arvForma(s){const t=G.t-s.t;if(!(t>=0)||t>=.34)return null;const k=t/.34;return s.on?{x:1.25-.25*eo(k),y:.35+.65*eb(k),w:.55*(1-k)}:{x:1+.14*(1-k),y:1-.18*(1-k),w:.7*(1-k)}}
// a root: comes out at his feet, whips sideways and goes back; drawn with square pixels like the rest of the art
function arvRaiz(f,t){const p=G.p,L=f.R*(t<.35?eo(t/.35):1-.75*sg(t,.6,1)),n=LOW?9:16,P=[],w0=f.s*(-.75+1.5*eio(Math.min(1,t*1.25)));
 for(let i=0;i<=n;i++){const u=i/n,a=f.a+w0*(.35+.65*u)-f.s*u*u*.5+Math.sin(u*7+t*9)*.05;P.push(p.x+Math.cos(a)*L*u,p.y+10+Math.sin(a)*L*u*.64-Math.sin(u*Math.PI)*16,(1-u*.78)*7.5)}
 const al=Math.min(1,(1-t)*4);ctx.globalAlpha=al;for(const[c,k,o]of[[0,1.55,0],[1,1,0],[2,.42,-1.5]]){ctx.fillStyle=ARVC[c];for(let i=0;i<=n*2;i++){const q=i>>1,e=i&1&&q<n?.5:0,j=q*3,x=P[j]+((e?P[j+3]:0)-(e?P[j]:0))*e,y=P[j+1]+((e?P[j+4]:0)-(e?P[j+1]:0))*e,s=Math.max(PX,Math.round(P[j+2]*k/PX)*PX+(c?0:PX));ctx.fillRect(snap(x-s/2),snap(y-s/2+o),s,s)}}
 for(const q of LOW?[n]:[n,Math.round(n*.66),Math.round(n*.4)]){const j=q*3,b=f.a+(q&1?1.1:-.9)*f.s;fxi('leaf',0,P[j]+Math.cos(b)*5,P[j+1]+Math.sin(b)*5-2,b+.8,q===n?.95:.7,al)}ctx.globalAlpha=1}
// roots that spread on the ground up to where the lash reaches
let ARVG=null;
function arvChaoT(){if(ARVG)return ARVG;const c=mkCanvas(192,192),g=c.getContext('2d'),S=[],rec=(x,y,a,l,w,d)=>{for(let i=0;i<l;i++){x+=Math.cos(a);y+=Math.sin(a);a+=(h1(S.length,3)-.5)*.34;if(Math.hypot(x-96,y-96)>92)return;S.push([Math.round(x),Math.round(y),Math.max(1,Math.round(w*(1-i/l*.6)))])}if(d<2){rec(x,y,a+.5,l*.55,w*.5,d+1);rec(x,y,a-.45,l*.5,w*.5,d+1)}};
 for(let i=0;i<9;i++)rec(96,96,i/9*TAU+h1(i,1)*.4,46+h1(i,2)*16,4,0);for(const[k,o,e]of[[0,1,2],[1,0,0]]){g.fillStyle=ARVC[k];for(const q of S)g.fillRect(q[0]-(q[2]+e>>1),q[1]-(q[2]+e>>1)+o,q[2]+e,q[2]+e)}
 g.fillStyle='#5fb83a';S.forEach((q,i)=>{if(i%17===0)g.fillRect(q[0]-1,q[1]-2,3,2)});g.fillStyle='#a8ec6a';S.forEach((q,i)=>{if(i%17===0)g.fillRect(q[0]-1,q[1]-2,1,1)});return ARVG=c}
function arvChao(z,a){const p=G.p,R=z.R,k=Math.min(1,(z.max-z.life)*3.2,z.life*4);if(!LOW&&k>0){const s=R*2*eo(k);ctx.globalAlpha=.5*k;ctx.imageSmoothingEnabled=false;ctx.drawImage(arvChaoT(),p.x-s/2,p.y+10-s*.31,s,s*.62);ctx.globalAlpha=1}
 add(1);ell(p.x,p.y+8,.62,()=>{ctx.strokeStyle=rgba('#8dff7a',.34*a);ctx.lineWidth=2;ctx.setLineDash([12,9]);ctx.lineDashOffset=-G.t*26;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.stroke();ctx.setLineDash([])});add(0)}
// light behind him and leaves falling from the crown
function arvLuz(p){add(1);glow(p.x,p.y-28,54+Math.sin(G.t*5)*4,'#6dff7a',.34);add(0);if(!LOW&&Math.random()<.09)part({k:'leaf',x:p.x+rnd(-26,26),y:p.y-68+rnd(-14,10),vx:rnd(-14,14),vy:rnd(16,34),life:1.3,max:1.3,col:'#8fe07a',r:3,rot:Math.random()*6,vr:rnd(-4,4)})}
