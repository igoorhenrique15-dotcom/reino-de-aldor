// ================= ARCHER: Passo de Fumaça =================
// only when the horde is close: he slips out of the circle, gets a shield, and what was chasing him is left blind in the smoke
FIRE.fumaca=w=>{const l=w.lv,p=G.p,ev=w.evo;let n=0,mx=0,my=0;near(p.x,p.y,120,e=>{if(!tgOk(e))return;const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d<120+e.r){const k=(e.boss?6:e.elite?3:1)*(1.3-d/130);n+=e.boss||e.elite?3:1;mx+=dx/d*k;my+=dy/d*k}});
 if(!COS&&n<3&&p.hp>p.maxHp*.55)return false;if(!COS&&!n)return false;// of twelve ways out, the emptiest one; when equal, the one opposite to the crowd
 let a=Math.atan2(-my,-mx),bv=1e9;for(let i=0;i<12;i++){const k=i/12*TAU+a,x=p.x+Math.cos(k)*150,y=p.y+Math.sin(k)*150;let v=i&&12-i<i?(12-i)*.2:i*.2;near(x,y,95,e=>{if(tgOk(e)&&Math.hypot(e.x-x,e.y-y)<95+e.r)v+=e.boss?8:e.elite?3:1});if(v<bv){bv=v;mx=k}}a=mx;
 G.fin.push({k:'_fum',id:'fumaca',t:0,o:-1,s:Math.random()*99,dur:3.6,x:p.x,y:p.y,a,R:AR((78+l*4)*(ev?1.5:1)),D:7+l*3.2});
 if(!COS){p.inv=Math.max(p.inv,.8);giveBarrier(p.maxHp*(.12+l*.018)*(ev?1.5:1),4,AR(90),14+l*5);if(ev)heal(p.maxHp*.1,1)}sfx('leaf')};
const fumoT=()=>ftex('fumarq',96,96,g=>{for(const[x,y,r,c]of[[48,54,40,'120,150,140'],[34,42,26,'160,190,176'],[62,40,24,'196,220,206'],[50,30,18,'226,242,232']]){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${c},.75)`);q.addColorStop(.6,`rgba(${c},.35)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(0,0,96,96)}});
FN._fum={lc:'#b8e0cc',bk:0,up(z,dt){if(z.t<.2&&!COS){const p=G.p;p.x+=Math.cos(z.a)*760*dt;p.y+=Math.sin(z.a)*760*dt}
  finEv(z,.15,3.2,.4,()=>near(z.x,z.y,z.R,e=>{if(tgOk(e)&&Math.hypot(e.x-z.x,e.y-z.y)<z.R+e.r){e.slow=Math.max(e.slow,1);if(!e.boss&&!e.elite&&Math.random()<.35)stunE(e,.35);hitEnemy(e,z.D,0,0,0,'fumaca')}}))},
 gr(z,t){flo(veilT('#5c7a6c'),z.x,z.y,z.R*1.1*eo(sg(t,0,.25)),.5*(1-sg(t,3,3.6)),0,.56)},
 md(z,t){const n=LOW?7:15,o=Math.min(1,t*8)*(1-sg(t,2.9,3.6));add(0);for(let i=0;i<n;i++){const a=i/n*TAU+h1(i,z.s)*2+t*.35*(i%2?1:-1),d=z.R*(.15+.75*h1(i,z.s+1))*eo(sg(t,0,.3)),s=z.R*(.62+.35*h1(i,z.s+2))*(1+t*.07);fim(fumoT(),z.x+Math.cos(a)*d,z.y+Math.sin(a)*d*.56-12-h1(i,z.s+3)*20-t*5,s,s,.62*o)}
  // the ghost he leaves behind, and the green trail of the leap
  if(t<.55){add(1);const L=150*eo(sg(t,0,.2)),q=1-sg(t,.2,.55);for(let i=0;i<9;i++){const u=i/8;glow(z.x+Math.cos(z.a)*L*u,z.y-14+Math.sin(z.a)*L*u,(8+14*u)*q,'#9fffd0',.5*q)}shock(z.x,z.y,'#c8ffe4',z.R*1.1,sg(t,0,.4),1,.56);add(0)}
  if(!LOW&&t<3){add(1);for(let i=0;i<5;i++){const v=(t*.8+h1(i,z.s+5))%1,a=h1(i,z.s+6)*TAU;glow(z.x+Math.cos(a)*z.R*.6,z.y+Math.sin(a)*z.R*.34-v*40,3.4*(1-v),'#d8ffe8',.8*(1-v))}add(0)}}};
FILIC.fumaca=()=>{add(0);for(const[x,y,s]of[[14,34,30],[34,35,28],[24,28,34]])icD(fumoT(),x,y,s,s);const g=ctx;g.save();g.translate(24,24);g.rotate(-.7);g.strokeStyle='#1c2a24';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(-14,0);g.lineTo(13,0);g.moveTo(5,-8);g.lineTo(14,0);g.lineTo(5,8);g.stroke();g.strokeStyle='#eafff2';g.lineWidth=2.8;g.stroke();g.restore()};
