// ================= RENDER =================
const RLIST=[],RLP=[],byY=(a,b)=>a.y-b.y;let RN=0;
const rnode=(y,f,o)=>{const n=RLP[RN]||(RLP[RN]={});RN++;n.y=y;n.f=f;n.o=o;RLIST.push(n)};
function beginWorld(cx,cy){ctx.setTransform(DPR*Z,0,0,DPR*Z,Math.round(W*DPR/2),Math.round(H*DPR/2));if(G&&G.shake>0&&!G.paused)ctx.translate(snap((Math.random()-.5)*G.shake*22),snap((Math.random()-.5)*G.shake*22));ctx.translate(-snap(cx),-snap(cy));ctx.imageSmoothingEnabled=false}
const TALL=[];
function drawTall(d){const p=G&&G.p,b=G&&G.boss;let al=null;if(p){if(p.y+10<d.y&&p.y>d.y-d.h&&Math.abs(p.x-d.x)<d.w*.55)al=.36;else if(b&&b.y<d.y&&b.y>d.y-d.h&&Math.abs(b.x-d.x)<d.w*.5)al=.5}drawDeco(d,al)}
// takes the player's magic out of what is drawn in this frame; returns how to put it back

function mgLess(l,max){if(l.length<=max)return l;const o=[];for(const q of l){if(q.mgr==null)Object.defineProperty(q,'mgr',{value:Math.random()});if(q.mgr<max/l.length)o.push(q)}return o}
function mgHide(){const S={},put=(k,v)=>{S[k]=G[k];G[k]=v};
 if(MG===1){put('fx',mgLess(G.fx,12));put('proj',mgLess(G.proj,22));put('smites',mgLess(G.smites,5));put('meteors',mgLess(G.meteors,4));put('zones',mgLess(G.zones,4));put('parts',mgLess(G.parts,40))}
 else{for(const k of['fx','proj','smites','meteors','zones','traps','rings','shields','parts'])put(k,[]);put('fin',G.fin.filter(z=>z.k==='_ev'));put('angel',null);put('falcon',null)}
 return()=>{for(const k in S)G[k]=S[k]}}
const mgOff=()=>MG===2;
function render(dt){if(!G||!MG||!ARTOK)return render0(dt);const back=mgHide();try{render0(dt)}finally{back()}}
function render0(dt){
 ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 if(!ARTOK){ctx.fillStyle='#0b0e24';ctx.fillRect(0,0,cv.width,cv.height);return}
 if(!G){if(TOWN)drawTown(dt);else renderDemo(dt);return}
 const p=G.p,mi=G.map;let cam=cinCam()||p;if(!(Math.abs(cam.x)+Math.abs(cam.y)<1e9)){if(!(Math.abs(p.x)+Math.abs(p.y)<1e9))p.x=p.y=0;cam=p}// a position that is not a number would never finish drawing the ground
 const cx=cam.x,cy=cam.y-12;beginWorld(cx,cy);drawGround(mi,cx,cy);drawDecoGlows();rgChao(cx,cy);drawRift();if(G.modo)modoH('chao');if(!mgOff())nDrawGround();mocaChao();drawGroundFX();drawItems();drawGems();
 for(const c of G.corpses)if(vis(c.x,c.y,90))drawCorpse(c);
 RLIST.length=0;RN=0;const mx=VW+70,my=VH+90;
 for(const e of G.enemies){if(e.dead||Math.abs(e.x-cx)>mx+e.r||Math.abs(e.y-cam.y)>my+e.r)continue;if(!e.bur&&!(e.liq&&!e.fly))shadow(e.x,e.y+e.r*.55,e.r*(e.boss?1.3:1.05)*(e.z>40?.7:1));rnode(e.y,drawEnemy,e)}
 rnode(p.y,drawPlayer,null);for(const P of G.pets)rnode(P.y,drawPet,P);for(const a of G.allies)rnode(a.y,drawAlly,a);finNodes();nNodes();mocaNo();for(const s of G.shrines)rnode(s.y,drawShrine,s);if(G.portal&&G.portal.on)rnode(G.portal.y,drawPortal,null);
 rgNos(cx,cy);TALL.length=0;tallNear(cx,cy,TALL);for(const d of TALL)rnode(d.y,drawTall,d);RLIST.sort(byY);for(const n of RLIST)n.f(n.o);
 lightPass(cx,cy);rgCeu(cx,cy);if(G.modo)modoH('ceu');
 if(!mgOff())nDrawSky();drawFinSky();if(!mgOff()&&!(G.dying>0)&&!p.down){drawOrbitals()}drawSpins();drawTornados();drawSolo();drawRings();drawProjectiles();drawShields();drawFalcon();drawAngel();drawSkyFX();drawFX();drawParts();drawEnemyShots();
 updAmb(G.paused||G.modal?0:dt,cx,cy,mi);drawMist(mi,cx,cy);drawAmb(mi);drawNums();drawMood();nTags();
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.imageSmoothingEnabled=true;mocaCeu();if(G.mo&&G.mo.f&&!G.mo.f.a){const sk=G.shake;G.shake=0;beginWorld(cx,cy);mocaFala();G.shake=sk;ctx.setTransform(DPR,0,0,DPR,0,0)}ctx.drawImage(vigTex(mi,G.dif),0,0,W,H);
 if(G.flash>0){add(1);ctx.fillStyle=rgba('#fff3c0',G.flash*.5);ctx.fillRect(0,0,W,H);add(0)}
 if(G.hurt>0||p.hp<p.maxHp*.25){const a=Math.max(G.hurt*1.4,p.hp<p.maxHp*.25?.18+Math.sin(G.t*6)*.08:0),gr=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.hypot(W,H)/2);gr.addColorStop(0,'rgba(255,0,0,0)');gr.addColorStop(1,'rgba(255,20,20,'+a+')');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H)}
 if(!(CIN&&CIN.full&&CIN.g===G&&CIN.m-CIN.l>.1&&CIN.l>.12))hud();if(G.modo)modoH('hud');cinHud();mocaCaixa();rgHud()}
// menu background: the chosen map scrolling by, with its monsters
let demo={t:0,mobs:[],mi:-1};
function renderDemo(dt){demo.t+=dt;const mi=save.map||0,cx=demo.t*20+400,cy=demo.t*8+300;beginWorld(cx,cy);drawGround(mi,cx,cy);drawDecoGlows();
 if(demo.mi!==mi){demo.mi=mi;demo.mobs=[];const en=MAPS[mi].en;for(let i=0;i<11;i++){const ty=en[i%en.length][0],B=MON[ty],t=MAPS[mi].tint;demo.mobs.push({type:ty,s:B.s,c:t&&ty in t?t[ty]:B.c||null,k:B.k||1,b:B.b||'',x:cx+rnd(-1,1)*VW,y:cy+rnd(-1,1)*VH,r:B.r,ph:Math.random()*6,fly:B.fly||0,z:0,vx:rnd(12,44),vy:rnd(-8,20),dir:1,face:1,spd:B.spd,at:0,flash:0,slow:0})}}
 RLIST.length=0;RN=0;for(const m of demo.mobs){m.ph+=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.x-cx>VW+60)m.x-=VW*2+120;if(m.x-cx<-VW-60)m.x+=VW*2+120;if(m.y-cy>VH+70)m.y-=VH*2+140;if(m.y-cy<-VH-70)m.y+=VH*2+140;if(m.b==='hop')m.z=Math.max(0,Math.sin(m.ph*7))*12;shadow(m.x,m.y+m.r*.55,m.r);rnode(m.y,demoMob,m)}
 TALL.length=0;tallNear(cx,cy,TALL);for(const d of TALL)rnode(d.y,drawDecoD,d);RLIST.sort(byY);for(const n of RLIST)n.f(n.o);updAmb(dt,cx,cy,mi);drawMist(mi,cx,cy);drawAmb(mi);ctx.setTransform(DPR,0,0,DPR,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(vigTex(mi),0,0,W,H)}
const drawDecoD=d=>drawDeco(d,null);
function demoMob(m){const d=SPR[m.s];if(d)sprDraw(m.s,m.c,0,mobFrame(m,d),m.x,m.y+m.r*.55-m.z-(m.fly?m.fly+Math.sin(m.ph*4)*3:0),false,m.k!==1?qk(m.k):1,null,0)}

// ================= HUD =================
function fmtN(v){return v>=1e15?v.toExponential(1).replace('e+','e'):v>=1e12?(v/1e12).toFixed(1)+'T':v>=1e9?(v/1e9).toFixed(1)+'B':v>=1e6?(v/1e6).toFixed(1)+'M':v>=1e4?(v/1e3).toFixed(0)+'k':v>=1e3?(v/1e3).toFixed(1)+'k':Math.round(v)+''}
function fmt(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function gloss(x,y,w,h,f,c1,c2,txt){const r=h/2;ctx.fillStyle='rgba(6,8,24,.85)';rr(x-2,y-2,w+4,h+4,r+2);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=1;ctx.stroke();
 if(f>0){const fw=Math.max(h,w*Math.min(1,f)),g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;rr(x,y,fw,h,r);ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';rr(x+3,y+1.5,Math.max(0,fw-6),h*.32,h*.16);ctx.fill()}
 if(txt){ctx.font=Math.round(h*.78)+'px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.lineJoin='round';ctx.strokeText(txt,x+w/2,y+h*.8);ctx.fillStyle='#fff';ctx.fillText(txt,x+w/2,y+h*.8)}}
function hudText(t,x,y,sz,col,align){ctx.font=sz+'px "Lilita One",sans-serif';ctx.textAlign=align||'left';ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='rgba(5,5,20,.85)';ctx.strokeText(t,x,y);ctx.fillStyle=col||'#fff';ctx.fillText(t,x,y)}
function skull(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#f4f0e6';ctx.strokeStyle='#1a1230';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,-2,8,Math.PI*.85,Math.PI*2.15);ctx.lineTo(4,6);ctx.lineTo(-4,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#1a1230';ctx.beginPath();ctx.arc(-3.2,-1.5,2.3,0,7);ctx.arc(3.2,-1.5,2.3,0,7);ctx.fill();ctx.restore()}
function coin(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,7);const g=ctx.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);g.addColorStop(0,'#fff6c0');g.addColorStop(.6,'#ffd24a');g.addColorStop(1,'#b87a0a');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#5a3a00';ctx.lineWidth=1.4;ctx.stroke()}
const HUDB=['pb','sb','db','mb','ab','gb','fb','xb'];
function showHud(on){for(const b of HUDB)$(b).style.display=on?'block':'none';if(on)syncBtns()}
function edgeArrow(wx,wy,col,ic,lab){const p=G.p,x=(wx-p.x)*Z,y=(wy-p.y+12)*Z,d=Math.hypot(x,y),hx=W/2-30,ty=-(H/2-150),by=H/2-120;if(Math.abs(x)<hx&&y>ty-10&&y<by+10)return;const k=Math.min(hx/Math.max(1,Math.abs(x)),y<0?ty/y:by/Math.max(1,y)),ax=W/2+x*k,ay=H/2+y*k,a=Math.atan2(y,x),pu=1+Math.sin(G.t*5)*.08;
 add(1);glow(ax,ay,30*pu,col,.7);add(0);ctx.save();ctx.translate(ax,ay);ctx.rotate(a);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(25*pu,0);ctx.lineTo(13,-8);ctx.lineTo(13,8);ctx.fill();ctx.restore();ctx.fillStyle='rgba(10,10,30,.85)';ctx.beginPath();ctx.arc(ax,ay,15,0,7);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke();ic(ax,ay);if(lab)hudText(lab+Math.round(d/Z/10)+'m',ax,ay+30,11,col,'center')}
const BUFI={forca:'x:altf',tempo:'x:altt',furia:'ps:precisao',vento:'ps:botas',sabio:'x:estrela'},MMR=1650;let MMS=88,HUDW=[];
// small map: hero in the middle, altars, boss, elites, portal and the friend; what is far away stays on the border
function miniMap(x,y){const p=G.p,S=MMS,c=S/2,k=(c-7)/MMR;ctx.save();ctx.fillStyle='rgba(10,14,40,.62)';rr(x,y,S,S,12);ctx.fill();ctx.strokeStyle='rgba(255,215,120,.75)';ctx.lineWidth=2;ctx.stroke();rr(x,y,S,S,12);ctx.clip();
 ctx.strokeStyle='rgba(255,255,255,.1)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x+c,y+c,c*.5,0,7);ctx.arc(x+c,y+c,c*.95,0,7);ctx.stroke();
 const at=(wx,wy)=>{let a=(wx-p.x)*k,b=(wy-p.y)*k,m=Math.max(Math.abs(a),Math.abs(b))/(c-8),o=m>1;if(o){a/=m;b/=m}return[x+c+a,y+c+b,o]},dot=(q,r,col)=>{ctx.fillStyle='rgba(6,8,24,.9)';ctx.beginPath();ctx.arc(q[0],q[1],r+1.3,0,7);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.fill()};
 rgMini(at,dot);for(const e of G.enemies)if(!e.dead&&(e.elite||e.type==='duende')){const q=at(e.x,e.y);if(!q[2])dot(q,2,e.elite?'#ff9a3a':'#ffe24a')}
 for(const s of G.shrines)if(!s.used){const q=at(s.x,s.y),r=DECS[s.k][0];dot(q,6,ALTN[s.k][2]);ctx.imageSmoothingEnabled=true;ctx.drawImage(IMG.d,r[0],r[1],r[2],r[3],q[0]-5,q[1]-6,10,11)}
 const Q=G.portal;if(Q&&Q.on&&!Q.used){const q=at(Q.x,Q.y);dot(q,5.5,'#b060ff');hudText('?',q[0],q[1]+4,11,'#ffffff','center')}
 if(nOn()){const q=NET.al.p;dot(at(q.x,q.y),4,q.down?'#ff5a4a':'#5fe0ff')}
 const R=G.rift;if(R){const q=at(R.x,R.y);dot(q,6+Math.sin(G.t*8)*1.5,'#ff3a2a');hudText(Math.max(0,Math.ceil(R.t-G.t))+'',q[0],q[1]+4,10,'#ffffff','center')}
 const b=G.boss;if(b&&!b.dead){const q=at(b.x,b.y),u=1+Math.sin(G.t*7)*.14;dot(q,8*u,b.mega?'#c05aff':'#ff3a2a');skull(q[0],q[1],.62*u)}
 dot([x+c,y+c],3.6,'#ffffff');ctx.restore()}
// on big screens the match information grows too
// on light graphics the panel (bars, icons, small map) is redrawn on every third frame only; the stick follows the finger on all of them
let HUC=null,HUN=0,HUG=null;
function hud(){if(LOW){if(!HUC||HUC.width!==cv.width||HUC.height!==cv.height){HUC=mkCanvas(cv.width,cv.height);HUN=0}
  if(HUN--<=0||HUG!==G){HUN=2;HUG=G;const m=ctx,g=HUC.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,HUC.width,HUC.height);g.setTransform(DPR,0,0,DPR,0,0);swapCtx(g);try{hudAll()}finally{swapCtx(m)}}
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.imageSmoothingEnabled=false;ctx.drawImage(HUC,0,0);ctx.setTransform(DPR,0,0,DPR,0,0);ctx.imageSmoothingEnabled=true}
 else{HUC=null;hudAll()}drawJoy()}
function hudAll(){const k=UIK,w=W,h=H,z=Z;if(k!==1){ctx.save();ctx.scale(k,k);W/=k;H/=k;Z/=k}try{hudIn()}finally{if(k!==1){W=w;H=h;Z=z;ctx.restore()}}}
function hudIn(){const pc=PCK&&W>=820;MMS=pc?150:88;const MO=pc?16:0;const p=G.p,T=10,Y=nOn()?42:0,cls=CLASSES[p.cls],bx=48,bw=W-bx-12;
 for(const s of G.shrines)if(!s.used&&Math.hypot(s.x-p.x,s.y-p.y)<620)edgeArrow(s.x,s.y,ALTN[s.k][2],(x,y)=>{const r=DECS[s.k][0];ctx.imageSmoothingEnabled=true;ctx.drawImage(IMG.d,r[0],r[1],r[2],r[3],x-9,y-10,18,20)});
 const Q=G.portal;if(Q&&Q.on&&!Q.used)edgeArrow(Q.x,Q.y,'#d090ff',(x,y)=>hudText('?',x,y+7,20,'#f0d0ff','center'),'');
 gloss(bx,T+3,bw,15,p.xp/p.next,'#7ff0ff','#1e7ae0');ctx.save();ctx.translate(28,T+11);ctx.rotate(Math.PI/4);const dg=ctx.createLinearGradient(-15,-15,15,15);dg.addColorStop(0,'#9fd8ff');dg.addColorStop(1,'#1e4aa0');ctx.fillStyle=dg;rr(-15,-15,30,30,5);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#ffe08a';ctx.stroke();ctx.restore();hudText(p.lv+'',28,T+18,p.lv>99?15:19,'#ffffff','center');
 const hw=Math.min(pc?300:190,W*.46),hh=pc?16:12,lo=p.hp/p.maxHp<=.35;gloss(bx,T+26,hw,hh,p.hp/p.maxHp,lo?'#ff9a8a':'#9dff7a',lo?'#c41a10':'#17a84a',fmtN(Math.ceil(p.hp))+' / '+fmtN(p.maxHp));if(p.barrier>0){ctx.fillStyle='rgba(160,220,255,.75)';rr(bx,T+24+hh,hw*Math.min(1,p.barrier/p.maxHp),3,1.5);ctx.fill()}
 hudText((G.endless?'∞ ':'')+(modoH('relogio')||fmt(G.t)),bx,T+60,18,'#ffffff');{const cn=evTit(p),cx=bx+(G.endless?70:52);hudText(cn,cx,T+60,13,cls.cor);if(G.dif)hudText(G.D.n,cx+ctx.measureText(cn).width+9,T+60,13,G.D.c)}
 skull(W-22,T+33,1);hudText(fmtN(G.kills),W-36,T+39,17,'#ffffff','right');coin(W-22,T+54,7);hudText(fmtN(G.gold),W-36,T+60,17,'#ffe066','right');
 // active boosts
 const BF=[];if(p.bk)BF.push(['x:coroa',0,'+'+p.bk*10+'%']);if(G.bossK)BF.push(['x:caveira',0,G.bossK+'']);if(G.magT>0)BF.push(['ps:ima',G.magT]);if(p.rage>0)BF.push(['sk:grito',p.rage]);if(p.song>.35)BF.push(['sk:cancao',p.song]);if(p.urso>0)BF.push(['sk:urso',p.urso]);if(p.barrier>0&&p.barT>0)BF.push(['sk:barreira',p.barT]);for(const k in BUFI)if(p.buff[k]>0)BF.push([BUFI[k],p.buff[k]]);if(p.elo)BF.push(['cls:'+p.elo,0,'elo']);
 caHud(BF);if(p.sp)BF.unshift(...cjBuf(p));if(p.rl)BF.unshift(...rlBuf(p));
 // first row beside the buttons, the others below them
 const n1=Math.max(0,Math.min(9,Math.floor((W-(pc?410:312))/33))),n2=Math.max(1,Math.min(9,Math.floor((W-MMS-74)/33))),bq=i=>i<n1?[i,0]:[(i-n1)%n2,1+Math.floor((i-n1)/n2)];BF.forEach(([ic,t,tx],i)=>{const[bx_,by_]=bq(i),x=12+bx_*33,y=by_?T+114+(by_-1)*40:T+68;ctx.imageSmoothingEnabled=true;ctx.drawImage(icon(ic),x,y,26,26);hudText(tx||Math.ceil(t)+'',x+13,y+36,11,tx?'#ffe08a':t<4&&Math.floor(G.t*4)%2?'#ff8a8a':'#ffffff','center')});let BY=T+116+(BF.length>n1?bq(BF.length-1)[1]*40:0);if(G.modo)BY+=modoH('hud',BY)||0;
 miniMap(W-MMS-10,T+116+MO);
 if(G.autoMsg){const a=Math.min(1,G.autoMsg.life*2);ctx.globalAlpha=a;hudText(G.autoMsg.t,W/2,H-82-(1.6-G.autoMsg.life)*14,15,'#bfe6ff','center');ctx.globalAlpha=1}
 if(G.cmbS>=100)hudText('x'+G.cmbS+' em 10s',W-12,T+148+MMS+MO,14,'#ffb04a','right');
 if(G.showDmg){const ent=Object.entries(G.dmgBy).sort((a,b)=>b[1]-a[1]).slice(0,9),pw=190,px=W-pw-10,py=T+144+MMS+MO;ctx.fillStyle='rgba(10,12,34,.82)';rr(px,py,pw,30+Math.max(1,ent.length)*28,12);ctx.fill();ctx.strokeStyle='rgba(255,210,110,.6)';ctx.lineWidth=1.5;ctx.stroke();hudText('Dano · DPS',px+10,py+20,14,'#ffd36b');let yy=py+28;
  for(const[k,v]of ent){ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';ctx.fillStyle='#e8ecff';ctx.fillText(wName(k),px+10,yy+10,100);ctx.textAlign='right';ctx.fillText(fmtN(v)+' · '+fmtN(v/Math.max(1,G.t))+'/s',px+pw-10,yy+10);ctx.fillStyle='rgba(255,255,255,.1)';rr(px+10,yy+14,pw-20,6,3);ctx.fill();ctx.fillStyle=wCol(k);rr(px+10,yy+14,(pw-20)*v/ent[0][1],6,3);ctx.fill();yy+=28}}
 const ws=Object.keys(p.weapons),n=ws.length,sz=Math.min(pc?56:46,Math.floor((W-16-(n-1)*6)/n)),gap=6,hx=(W-n*(sz+gap)+gap)/2,hy=H-sz-16;if(pc&&n){ctx.fillStyle='rgba(8,10,30,.62)';rr(hx-9,hy-8,n*(sz+gap)-gap+18,sz+16,16);ctx.fill();ctx.strokeStyle='rgba(120,140,220,.5)';ctx.lineWidth=2;ctx.stroke()}HUDW=ws.map((id,i)=>[id,hx+i*(sz+gap),hy,sz]);
 ws.forEach((id,i)=>{const w=p.weapons[id],x=hx+i*(sz+gap);if(w.evo){add(1);glow(x+sz/2,hy+sz/2,sz*.9,'#ffd24a',.6);add(0)}ctx.imageSmoothingEnabled=true;ctx.drawImage(icon('sk:'+id),x,hy,sz,sz);
  if(w.cdMax>.35&&w.cd>0){const f=Math.min(1,w.cd/w.cdMax);ctx.save();rr(x+2,hy+2,sz-4,sz-4,9);ctx.clip();ctx.fillStyle='rgba(5,5,20,.6)';ctx.beginPath();ctx.moveTo(x+sz/2,hy+sz/2);ctx.arc(x+sz/2,hy+sz/2,sz,-Math.PI/2,-Math.PI/2+f*6.283);ctx.closePath();ctx.fill();ctx.restore()}
  hudText(w.evo?'★':w.lv>=WMAX?'MAX':w.lv+'',x+sz-4,hy+sz-4,w.lv>=WMAX&&!w.evo?11:13,w.evo?'#ffd24a':'#ffffff','right')});
 if(G.boss){const b=G.boss,ww=Math.min(W-30,400),x=(W-ww)/2,y=hy-40;ctx.fillStyle=b.sec?'rgba(26,6,40,.88)':'rgba(10,6,20,.85)';rr(x-4,y-20,ww+8,38,10);ctx.fill();ctx.strokeStyle=b.sec?'rgba(210,140,255,.9)':'rgba(255,90,70,.7)';ctx.lineWidth=1.5;ctx.stroke();skull(x+10,y-7,.8);hudText(b.nome,x+24,y-2,14,b.sec?'#e8c0ff':'#ffb0a0');hudText(Math.ceil(b.hp/b.max*100)+'%',x+ww-2,y-2,13,'#ffffff','right');gloss(x+4,y+4,ww-8,9,b.hp/b.max,b.sec?'#e0a0ff':b.rg?'#ffd06a':'#ff8a6a',b.sec?'#7a1ab0':b.rg?'#d04a0a':'#b0160a');if(F2[b.type]&&!b.f2&&f2Pode()){const q=x+ww/2;ctx.fillStyle='#160a20';ctx.beginPath();ctx.moveTo(q,y);ctx.lineTo(q+7,y+8.5);ctx.lineTo(q,y+17);ctx.lineTo(q-7,y+8.5);ctx.fill();ctx.fillStyle=F2[b.type].cor;ctx.beginPath();ctx.moveTo(q,y+3);ctx.lineTo(q+4.5,y+8.5);ctx.lineTo(q,y+14);ctx.lineTo(q-4.5,y+8.5);ctx.fill()}drawGuard(x+4,y+15,ww-8,b)}
 else{const t=nextBossAt();if(t>G.t)hudText('Chefe em '+Math.floor((t-G.t)/60)+':'+String(Math.floor((t-G.t)%60)).padStart(2,'0'),W-10,T+116+MMS+MO+15,12,t-G.t<20?'#ff9a8a':'#dfe6ff','right')}
 if(Q&&Q.on&&!Q.used&&Math.hypot(Q.x-p.x,Q.y-p.y)<60)hudText(Q.wait?'Derrote o chefe primeiro':'Fique aqui para invocar',W/2,H*.62,16,'#e8c0ff','center');
 if(G.toasts.length){const t=G.toasts[0],k=Math.min(1,(t.max-t.life)*5,t.life*3),w=Math.min(W-24-(W<560?MMS+10:0),300),x=W<560?12:(W-w)/2,y=Math.max(T+(W<560?164:116),BY)+Y-(1-k)*20;ctx.globalAlpha=k;ctx.fillStyle='rgba(40,28,8,.94)';rr(x,y,w,52,14);ctx.fill();ctx.strokeStyle='#ffd86a';ctx.lineWidth=2;ctx.stroke();ctx.imageSmoothingEnabled=true;ctx.drawImage(icon(t.ic),x+7,y+6,40,40);hudText(t.h||'Conquista!',x+56,y+21,13,'#ffd86a');ctx.font='16px "Lilita One",sans-serif';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText(t.t,x+56,y+41,w-66);ctx.globalAlpha=1}
 evHud();if(G.banner&&!(G.mo&&G.mo.f&&G.mo.f.a)){const B=G.banner,age=B.max-B.life,s=age<.18?.6+age*2.2:1,a=Math.min(1,B.life*2);ctx.save();ctx.globalAlpha=a;ctx.translate(W/2,G.evB?Math.max(286,H*.3+60):Math.max(158,H*.35,G.toasts.length&&W<560?Math.max(T+164,BY)+Y+84:0));ctx.font='28px "Lilita One",sans-serif';const tw=ctx.measureText(B.t).width,fs=Math.min(1,(W-24)/Math.max(1,tw));ctx.scale(s*fs,s*fs);ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=7;ctx.strokeStyle='#2a1400';ctx.strokeText(B.t,0,0);const g=ctx.createLinearGradient(0,-24,0,4);g.addColorStop(0,'#fffbe0');g.addColorStop(.5,'#ffd36b');g.addColorStop(1,'#ff9a1a');ctx.fillStyle=g;ctx.fillText(B.t,0,0);ctx.restore()}
 if(G.hint>0){const a=Math.min(1,G.hint),y=H*.7,x=W/2+Math.sin(G.t*3)*26;ctx.globalAlpha=a;ctx.fillStyle='rgba(8,10,30,.55)';rr(W/2-130,y-58,260,84,18);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(W/2,y-18,22,0,7);ctx.stroke();ctx.fillStyle='#dfe8ff';ctx.beginPath();ctx.arc(x,y-18,12,0,7);ctx.fill();hudText(PCK?'Ande com WASD ou as setas':'Arraste o dedo para andar',W/2,y+18,16,'#ffe9a8','center');ctx.globalAlpha=1}
 nHud(BY)
}

function drawJoy(){if(joy.on){ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=2.5;ctx.fillStyle='rgba(120,160,255,.12)';ctx.beginPath();ctx.arc(joy.ox,joy.oy,56,0,7);ctx.fill();ctx.stroke();const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.hypot(dx,dy),k=d>45?45/d:1;ctx.fillStyle='rgba(210,224,255,.6)';ctx.beginPath();ctx.arc(joy.ox+dx*k,joy.oy+dy*k,24,0,7);ctx.fill()}}

// ================= ICONS AND PORTRAITS =================
const ICN={};
function iconBg(col,dark){rr(1,1,46,46,11);const g=ctx.createRadialGradient(17,13,2,24,24,36);if(dark){g.addColorStop(0,mix(col,'#1a1f44',.62));g.addColorStop(1,'#0b0e26')}else{g.addColorStop(0,mix(col,'#ffffff',.12));g.addColorStop(.55,mix(col,'#141838',.62));g.addColorStop(1,'#0c0f28')}ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=dark?col:lighten(col,.25);ctx.stroke()}
function artRect(im,r,box){if(!im||!r)return;box=box||43;const s=Math.min(4/3,box/Math.max(r[2],r[3])),w=r[2]*s,h=r[3]*s;ctx.imageSmoothingEnabled=false;ctx.drawImage(im,r[0],r[1],r[2],r[3],24-w/2,24-h/2,w,h)}
function sprFit(n,c,fi,cx,by,bw,bh,flip){const d=SPR[n],im=atlasOf(n,c,0);if(!d||!im)return;const o=fi*6,F=d.F,s=Math.min(bw/F[o+2],bh/F[o+3]);ctx.imageSmoothingEnabled=false;ctx.save();ctx.translate(cx,by);if(flip)ctx.scale(-1,1);ctx.drawImage(im,F[o],F[o+1],F[o+2],F[o+3],-F[o+2]*s/2,-F[o+3]*s,F[o+2]*s,F[o+3]*s);ctx.restore()}
const f0=n=>{const d=SPR[n];return d.side?d.A.w[1][0]:d.A.w[0][0]};
const XI={caveira:()=>artRect(IMG.i,ICO.fx_skull[0]),estrela:()=>artRect(IMG.i,ICO.sk_estrelas[0]),coroa:()=>crown(24,33,1.05),portal:()=>artRect(IMG.d,DECS.portal[0]),altar:()=>artRect(IMG.d,DECS.al_arcano[0]),altf:()=>artRect(IMG.d,DECS.al_forca[0]),altt:()=>artRect(IMG.d,DECS.al_tempo[0]),tempo:()=>{ctx.fillStyle='#f4e8c8';ctx.strokeStyle='#5a3a10';ctx.lineWidth=2;ctx.beginPath();ctx.arc(24,25,14,0,7);ctx.fill();ctx.stroke();ctx.strokeStyle='#c0392b';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(24,16);ctx.lineTo(24,25);ctx.lineTo(31,29);ctx.stroke()},heroi:()=>sprFit('guerreiro_lorde',null,f0('guerreiro_lorde'),24,45,40,40),magia:()=>artRect(IMG.i,ICO.sk_misseis[0]),ouro:()=>artRect(IMG.i,ICO.x[0]),bau:()=>artRect(IMG.d,DECS.bau[0]),forja:()=>artRect(IMG.i,ICO.sk_martelo[0]),conj:()=>artRect(IMG.i,ICO.cota[3]),carta:()=>{const c=bake('card',0);ctx.imageSmoothingEnabled=false;const s=34/c.height;ctx.drawImage(c,24-c.width*s/2,7,c.width*s,34)},escudo:()=>artRect(IMG.i,ICO.escudo[2]),cura:()=>artRect(IMG.i,ICO.x[1]),po:()=>artRect(IMG.i,ICO.fx_frost[1],30),mochila:()=>artRect(IMG.i,ICO.couro[1]),infinito:()=>{ctx.font='38px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffe27a';ctx.fillText('∞',24,37)}};
const XCOL={caveira:'#8a94c8',estrela:'#ffd24a',coroa:'#ffd24a',portal:'#b060ff',altar:'#6f9bff',altf:'#ff6a4a',altt:'#c8a0ff',tempo:'#ff9a5a',heroi:'#5a9bff',magia:'#c27bff',ouro:'#ffc23a',bau:'#c88a4a',forja:'#ff9a4a',conj:'#ffa21a',carta:'#ffd86a',escudo:'#7fb0ff',cura:'#ff5a8a',po:'#7fe0ff',mochila:'#c88a52',infinito:'#8a6aff'};
function paintIcon(key){const[kind,id,ex]=key.split(':');
 if(kind==='sk'){iconBg(SK[id].cor);if(SK[id].fin)finIcon(SK[id].fin);else if(FILIC[id])FILIC[id]();else if(ICO['sk_'+id])artRect(IMG.i,ICO['sk_'+id][0]);else{const c=bake('falcao',0),s=40/c.width;ctx.imageSmoothingEnabled=false;ctx.drawImage(c,4,24-c.height*s/2,40,c.height*s)}}
 else if(kind==='ps'){iconBg(PASSIVES[id].cor);artRect(IMG.i,ICO['ps_'+id][0],38)}
 else if(kind==='cj'){iconBg(CONJ[id].c);if(CONJ[id].ic==='olho')filOlhoIc();else artRect(IMG.i,ICO[CONJ[id].ic][CONJ[id].ic==='adaga'?3:0],38)}
 else if(kind==='it'){iconBg(RARS[+ex||0].c,true);artRect(IMG.i,ICO[id][+ex||0])}
 else if(kind==='mon'){const B=MON[id];iconBg(MCOLS[B.s]||'#8a94c8',true);sprFit(B.s,B.c||null,f0(B.s),24,45,42,41)}
 else if(kind==='boss'){const B=BOSS[id];iconBg(B.cor,true);sprFit(B.s,B.c||null,f0(B.s),24,45,43,42)}
 else if(kind==='pet'){const B=PETS[id];iconBg(B.cor,true);sprFit(B.s,B.c||null,f0(B.s),24,44,40,38)}
 else if(kind==='hat'){iconBg('#7f9cff',true);const q=HATD.h[id],a=q&&(q[0]||q[1]||q[2]),b=q&&q[3]&&q[3]!==a?q[3]:0,R=HATD.r;if(a&&IMG.h){const l=[b,a].filter(Boolean),x0=Math.min(...l.map(v=>v[1])),y0=Math.min(...l.map(v=>v[2])),x1=Math.max(...l.map(v=>v[1]+R[v[0]*4+2])),y1=Math.max(...l.map(v=>v[2]+R[v[0]*4+3])),s=Math.min(1.5,38/Math.max(x1-x0,y1-y0));ctx.imageSmoothingEnabled=false;for(const v of l){const r=v[0]*4;ctx.drawImage(IMG.h,R[r],R[r+1],R[r+2],R[r+3],24+(v[1]-(x0+x1)/2)*s,24+(v[2]-(y0+y1)/2)*s,R[r+2]*s,R[r+3]*s)}}}
 else if(kind==='cls'){iconBg(CLASSES[id].cor);const n=heroSpr(id,ex);ctx.save();rr(3,3,42,42,9);ctx.clip();const d=SPR[n],im=SIMG[d.i],o=d.A.w[0][0]*6,F=d.F;if(im){const s=2,y0=-53,y1=-30,a=Math.max(y0,F[o+5]),h=Math.min(y1,F[o+5]+F[o+3])-a;ctx.imageSmoothingEnabled=false;ctx.drawImage(im,F[o],F[o+1]+a-F[o+5],F[o+2],h,24+F[o+4]*s,2+(a-y0)*s,F[o+2]*s,h*s)}ctx.restore()}
 else if(kind==='map'){const i=+id,T=TER[i],s=TERS[T.l1||T.base].f[0],vul=i===5,l=['ts00','palma','cristal','twn0','to00','braseiro','tw_far','tori','mangue0','lapide1','engre0','arcoc','barco','apsofa0','relog','hssoro','shfonte','trono','mlesp0','mtcar','cmpar1','pianu','mrcor2','csfon','espil2','nebar','ninin0','abarc'][i];iconBg('#8aa0d8',true);ctx.save();rr(3,3,42,42,9);ctx.clip();ctx.imageSmoothingEnabled=false;if(IMG.t){for(let y=0;y<2;y++)for(let x=0;x<2;x++)ctx.drawImage(IMG.t,(s&15)*32,(s>>4)*32,32,32,3+x*21,3+y*21,21,21);if(T.l2){const q=TERS[T.l2].m[8]>=0?TERS[T.l2].m[8]:TERS[T.l2].f[0];if(vul)for(let c=0;c<4;c++)ctx.drawImage(IMG.t,(q&15)*32,(q>>4)*32,32,32,3+(c&1)*21,3+(c>>1)*21,21,21);else ctx.drawImage(IMG.t,(q&15)*32,(q>>4)*32,32,32,24,24,21,21)}}const r=DECS[l][0],k=Math.min(34/r[2],38/r[3]);if(IMG.d)ctx.drawImage(IMG.d,r[0],r[1],r[2],r[3],20-r[2]*k/2,42-r[3]*k,r[2]*k,r[3]*k);ctx.restore()}
 else{iconBg(XCOL[id]||'#8a94c8',true);if(XI[id])XI[id]()}}
function icon(key){let c=ICN[key];if(c)return c;c=mkCanvas(144,144);const g=c.getContext('2d');g.scale(3,3);const prev=ctx;swapCtx(g);try{paintIcon(key)}catch(e){}finally{swapCtx(prev)}if(ARTOK)ICN[key]=c;let u=null;Object.defineProperty(c,'url',{get(){return u||(u=c.toDataURL())}});return c}
const img=(key,cls)=>`<img alt="" ${cls?`class="${cls}"`:''} src="${icon(key).url}">`;
function fitCanvas(c){const dp=Math.min(3,devicePixelRatio||1),w=Math.round((c.clientWidth||c.width)*dp),h=Math.round((c.clientHeight||c.height)*dp);if(c.width!==w||c.height!==h){c.width=w;c.height=h}}
// animated portraits on the menus: every <canvas data-p="hero:cls:job | pet:id | boss:key | mon:key">
let PORT=[];
function bindPortraits(root){PORT=PORT.filter(c=>c.isConnected&&!root.contains(c));root.querySelectorAll('canvas[data-p]').forEach(c=>PORT.push(c));drawPortraits(performance.now()/1000,true)}
function drawPortraits(t,all){for(const c of PORT){if(!c.isConnected||!c.offsetParent)continue;if(!all&&c.dataset.still)continue;fitCanvas(c);const g=c.getContext('2d'),[k,id,ex,ht]=c.dataset.p.split(':'),w=c.width,h=c.height,prev=ctx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);swapCtx(g);try{
  const hero=k==='hero',D=hero?null:k==='pet'?PETS[id]:k==='boss'?BOSS[id]:k==='npc'?{s:'npc_'+id,cor:'#7f9cff'}:MON[id],n=hero?ht===undefined?heroVis(id,ex):ht?hatVar(heroSpr(id,ex),ht):heroSpr(id,ex):D.s,d=SPR[n];if(!d)continue;const col=hero?CLASSES[id].cor:D.cor||MCOLS[D.s]||'#8a94c8';
  g.save();g.translate(w/2,h*.56);g.scale(Math.min(w*.5,h*.62),h*.44);const gr=g.createRadialGradient(0,.25,.02,0,0,1);gr.addColorStop(0,rgba(col,hero?.62:.42));gr.addColorStop(.55,rgba(col,hero?.22:.15));gr.addColorStop(1,rgba(col,0));g.fillStyle=gr;g.fillRect(-1,-1,2,2);g.restore();g.fillStyle='rgba(4,5,20,.45)';g.beginPath();g.ellipse(w/2,h*.9,w*.2,h*.045,0,0,7);g.fill();
  const A=d.A,ph=t%6,dir=d.side?1:hero&&ph>4.6?1:0,wl=A.w[dir],off=c.dataset.dark?1:0;let f;if(hero){const T1=A.t[0];f=ph<3?wl[1+Math.floor(t*8)%8]:ph<3.7?T1[Math.min(T1.length-1,Math.floor((ph-3)/.7*T1.length))]:ph>4.6?A.w[1][1+Math.floor(t*9)%8]:wl[0]}else f=wl[Math.floor(t*7)%wl.length];
  const im=atlasOf(n,hero?null:D.c||null,0);if(!im)continue;const o=f*6,F=d.F,s=Math.max(1,Math.floor(Math.min(w*.92/(hero?44:Math.max(d.w,30)),h*.88/(hero?(d.top>66?68:62):d.h)))),fly=D&&D.fly?Math.round(Math.sin(t*4)*2+3)*s:0;g.imageSmoothingEnabled=false;if(hero)renRetrato(c,id,w/2,h*.92,s,t,0);if(hero&&id==='filosofo')filFumo(w/2,h*.92,s*.8,t,+(/_([123])$/.exec(ex||'')||[0,ex?1:0])[1]);g.imageSmoothingEnabled=false;g.drawImage(off?sombraDe(im,F,o):im,off?0:F[o],off?0:F[o+1],F[o+2],F[o+3],Math.round(w/2)+F[o+4]*s,Math.round(h*.92)+F[o+5]*s-fly,F[o+2]*s,F[o+3]*s);if(hero)renRetrato(c,id,w/2,h*.92,s,t,1)}finally{swapCtx(prev)}}}
// one frame painted black, for what was not found yet
let SOMB=null;function sombraDe(im,F,o){const c=SOMB||(SOMB=mkCanvas(1,1)),w=F[o+2],h=F[o+3];c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(im,F[o],F[o+1],w,h,0,0,w,h);g.globalCompositeOperation='source-in';g.fillStyle='#000';g.fillRect(0,0,w,h);return c}
