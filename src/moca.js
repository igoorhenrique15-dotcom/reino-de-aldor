// ================= THE GUEST =================
// The boss of the beach: a blonde girl who wants her stories watched. Everything she says is in MOF. She has no card in the album. G.mo keeps what is on the screen.
SPRI.push(MOCAI);MOCAS.i=SPRI.length-1;SPR.moca=MOCAS;
const MOF={ver:'Você não vai ver meus stories?',mandar:'Enquanto você não vê meus stories, eu não vou mais mandar!',danca:'Possuído pelo poder da dança!',sol:'Olha o amanhecer!',fim:'Nossa, Andrey, só queria ver o pôr do sol juntos...'};
BOSS.moca={n:'Rainha dos Stories',s:'moca',up:2,hp:23000,r:30,spd:86,cor:'#ff8ac8',brinca:1,mv:['mo_ver','mo_mandar','mo_danca','mo_sol']};
const MO=()=>G.mo||(G.mo={});
// what both screens must see goes through here (the friend receives it as an event)
function mocaEv(k){if(NET&&NET.nw)NET.ev.push(['mo',k]);mocaFaz(k)}
function mocaFaz(k){if(CAF[k])return casDiz(k);const M=MO(),p=nMe();if(MOF[k]&&k!=='danca')M.f={t:MOF[k],l:k==='mandar'?3.6:2.8,m:k==='mandar'?3.6:2.8};
 if(k==='danca'){G.p.danca=3.4;M.d=3.4;banner(MOF.danca);sfx('evo')}else if(k==='sol'){M.s=M.sm=5.4;M.b=4.4;sfx('holy')}}
Object.assign(BM,{
 mo_ver:{tl:1.1,pre(){mocaEv('ver')},go(e){e.at=1.3;e.sk=0},dur:1.3,tick(e,dt,k){if(e.sk<3&&k>=e.sk*.36){const n=(e.rg?4:3)+(e.sk&1),a=pAng(e);for(let i=0;i<n;i++)eshot(e,a+(i-(n-1)/2)*.3,190,10,'#ff9ad8',{k:'cel'});e.sk++;sfx('zap')}}},
 mo_mandar:{tl:1.4,pre(){mocaEv('mandar')},go(e){e.at=.9;const n=e.rg?6:4,a=pAng(e);for(let i=0;i<n;i++)eshot(e,a+(i-(n-1)/2)*.6,140,10,'#ff4a8a',{k:'corac',home:1,life:4.2});sfx('dark')},dur:1.1},
 mo_danca:{tl:.6,go(e){e.sk=0;e.sa=Math.random()*6;mocaEv('danca')},dur:3.4,tick(e,dt,k){e.at=.9;if(e.sk<(e.rg?5:4)&&k>=.08+e.sk*.21){const n=9;for(let i=0;i<n;i++)eshot(e,e.sa+e.sk*.35+i/n*TAU,118,8,e.sk%2?'#7ae8ff':'#ffd84a',{k:'corac'});e.sk++}}},
 mo_sol:{tl:.7,pre(){mocaEv('sol')},go(e){const p=G.p;puff(e.x,e.y-20,'#ffd0a0',60,.5);e.jx=p.x;e.jy=p.y;e.sa=p.x>e.x?-1:1;e.sk=0;e.x=e.jx-e.sa*250;e.y=e.jy-118},dur:3.9,
  tick(e,dt,k){e.x=e.jx+e.sa*(k*500-250);e.y=e.jy-118+Math.sin(k*9)*7;e.dir=1;e.face=e.sa;e.at=.9;const p=G.p,n=e.rg?5:4;if(e.sk<n&&k>=.08+e.sk*.17){hzC(e,p.x+(p.moving?p.fx*30:0),p.y+(p.moving?p.fy*30:0),84,1.25,{col:'#ffc04a',v:'luz'});e.sk++}else if(e.sk===n&&k>.84){e.sk++;hzC(e,p.x,p.y,165,1.7,{col:'#ff9a3a',v:'luz',dmg:e.sd*1.7})}}}
});
// farewell: she sits down and watches the sun go away
const mocaDura=()=>G.mo&&G.mo.a?G.mo.a.m+.1:5.2;
function mocaFim(e){if(e.type==='casal')return casFim(e);const p=G.p;p.inv=Math.max(p.inv,1.5);const M=MO();M.b=0;p.danca=0;M.d=0;
 M.a={x:e.x,y:e.y,ph:0,l:5.4,m:5.4};M.s=M.sm=5.4;M.po=1;M.f={t:MOF.fim,l:4.9,m:4.9,a:1};
 if(!NET){G.nums.length=0;for(const q of G.enemies)if(!q.boss&&!q.prop&&!q.zz&&Math.hypot(q.x-e.x,q.y-e.y)<420){q.dead=true;puff(q.x,q.y-8,'#ffc0dc',20,.4)}}
 if(!NET&&save.cine!==false&&!p.down&&!(G.dying>0))CIN={g:G,ad:1,b:M.a,c:'#ff8ac8',full:1,l:5,m:5,k:0};}
function mocaUpd(dt){casUpd(dt);const p=G.p,M=G.mo;if(p.danca>0){p.danca-=dt;if(Math.floor(G.t*2)!==Math.floor((G.t-dt)*2))emote(p,'nota',.8)}if(!M)return;
 for(const k of['s','b','d'])if(M[k]>0)M[k]-=dt;if(!(M.s>0))M.po=0;if(M.f&&(M.f.l-=dt)<=0)M.f=null;if(M.a&&M.a.cas)casAnda(M.a,dt);else if(M.a){const a=M.a;if(!LOW&&Math.random()<dt*5)part({k:'mote',x:a.x+rnd(-24,24),y:a.y-20,vx:rnd(-8,8),vy:-34,life:1.1,max:1.1,col:'#ff9ac8',r:3.4});if((a.l-=dt)<=0){puff(a.x,a.y-14,'#ffc0dc',46,.6);M.a=null}}}
// the possessed hero answers the player only halfway
function mocaPasso(mx,my){const b=G.t*7.4;return[mx*.55+Math.sin(b)*.62,my*.55+Math.cos(b*.5)*.3]}

// ----- drawing -----
let MOCT=null;
function mocaTex(){if(MOCT)return MOCT;const px=(rows,pal)=>{const c=mkCanvas(rows[0].length,rows.length),g=c.getContext('2d');rows.forEach((r,y)=>[...r].forEach((q,x)=>{if(pal[q]){g.fillStyle=pal[q];g.fillRect(x,y,1,1)}}));return c};
 const cel=px(['.kkkkkk.','kppppppk','kpbbbbpk','kpbwwbpk','kpbrrbpk','kprrrrpk','kpbrrbpk','kpbbbbpk','kppppppk','kppwwppk','.kkkkkk.'],{k:'#2a1430',p:'#ff7ac0',b:'#c8f4ff',w:'#ffffff',r:'#ff3a6a'}),
  cor=px(['.kkk.kkk.','kwppkpppk','kwppppppk','kppppppdk','.kpppppk.','..kppdk..','...kdk...','....k....'],{k:'#4a0a24',p:'#ff4a8a',w:'#ffd0e4',d:'#c01a58'});
 const w=70,h=26,B=mkCanvas(w,h),g=B.getContext('2d'),W1=['#4a2410','#7a4018','#a85c24','#d08038','#eaa858'];for(let y=0;y<18;y++){const k=y/17,l=Math.round(2+k*k*12),r=w-3-Math.round(k*k*12);for(let x=l;x<=r;x++){const e=x===l||x===r||y===17||y===0,s=y<3?4:y%5===4?1:y<8?3:2;g.fillStyle=e?W1[0]:W1[s];g.fillRect(x,y+4,1,1)}}g.fillStyle=W1[0];for(const x of[1,w-5]){g.fillRect(x,0,4,8);g.fillStyle='#ff7ac0';g.fillRect(x+1,1,2,4);g.fillStyle=W1[0]}
 return MOCT={cel,cor,bar:B}}
function mocaTiro(q){const T=mocaTex(),c=q.k==='cel'?T.cel:T.cor,s=PX*(q.k==='cel'?1.15:1.1)*(1+Math.sin(G.t*9+q.sp)*.07);ctx.save();ctx.translate(q.x,q.y);if(q.k==='cel')ctx.rotate(Math.sin(G.t*6+q.sp)*.45);ctx.imageSmoothingEnabled=false;ctx.drawImage(c,-c.width*s/2,-c.height*s/2,c.width*s,c.height*s);ctx.restore()}
// disco lights under the dancing heroes and the river under the boat
function mocaChao(){const M=G.mo;if(!M)return;const L=[G.p];if(nOn())L.push(NET.al.p);
 if(M.d>0){const a=Math.min(1,M.d*2,(3.4-M.d)*4),C=['#ff4ab0','#4ad8ff','#ffe04a','#8aff5a'];for(const p of L)for(let i=0;i<8;i++){const an=i*TAU/8+Math.floor(G.t*4)*.39;add(1);glow(p.x+Math.cos(an)*52,p.y+14+Math.sin(an)*21,24,C[(i+Math.floor(G.t*4))%4],.6*a);add(0)}add(1);for(const p of L)glow(p.x,p.y+10,70,C[Math.floor(G.t*4)%4],.35*a);add(0)}
 const b=G.boss;if(M.b>0&&b&&b.type==='moca'&&b.mode==='act'){const y=b.y+17;ctx.save();for(let i=0;i<3;i++){ctx.fillStyle=['rgba(20,70,130,.5)','rgba(50,130,200,.5)','rgba(255,190,120,.35)'][i];ctx.beginPath();ctx.ellipse(b.x,y+i*2,(190-i*42)+Math.sin(G.t*4+i)*5,26-i*7,0,0,7);ctx.fill()}ctx.strokeStyle='rgba(235,250,255,.75)';ctx.lineWidth=1.6;for(let i=0;i<5;i++){const x=b.x-140+((i*67+G.t*46)%280);ctx.beginPath();ctx.moveTo(x-11,y-6+i*4);ctx.quadraticCurveTo(x,y-11+i*4,x+11,y-6+i*4);ctx.stroke()}ctx.restore()}}
function mocaBarco(e){const M=G.mo;if(!M||!(M.b>0)||e.mode!=='act')return;const T=mocaTex().bar,s=PX*1.75,x=snap(e.x-T.width*s/2),y=snap(e.y-9+Math.sin(G.t*4)*2);ctx.imageSmoothingEnabled=false;ctx.drawImage(T,x,y,T.width*s,T.height*s)}
function mocaNo(){const a=G.mo&&G.mo.a;if(a&&a.cas)casNo(a);else if(a)rnode(a.y,mocaAdeus,a)}
function mocaAdeus(a){const D=SPR.moca.A.d,t=a.m-a.l,f=D[Math.min(2,Math.floor(t*4))],al=Math.min(1,a.l*1.6);shadow(a.x,a.y+16,20);sprDraw('moca',null,2,f,a.x,a.y+17,false,1,al,0)}
// sunrise and sunset over the whole screen: colour first, then the disc with its rays
function mocaCeu(){const M=G.mo;if(!M||!(M.s>0))return;const po=M.po,t=M.sm-M.s,a=Math.min(1,t*1.6,M.s*1.3),k=t/M.sm,R=Math.min(W,H)*(po?.13:.1),y=po?H*(.2+k*.17):H*(.34-Math.min(1,k*1.5)*.17),x=W*(W<560||po?.5:.36);ctx.save();ctx.globalAlpha=a;const g=ctx.createLinearGradient(0,0,0,H);
 if(po){g.addColorStop(0,'rgba(74,30,110,.62)');g.addColorStop(.34,'rgba(255,92,70,.5)');g.addColorStop(.62,'rgba(255,150,90,.26)');g.addColorStop(1,'rgba(70,30,80,.34)')}else{g.addColorStop(0,'rgba(255,150,110,.4)');g.addColorStop(.4,'rgba(255,196,110,.24)');g.addColorStop(1,'rgba(255,190,120,.05)')}ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.translate(x,y);
 if(!LOW){add(1);ctx.save();ctx.rotate(G.t*.12+t*.1);for(let i=0;i<12;i++){ctx.rotate(TAU/12);const l=R*(2.7+(i&1)),q=ctx.createLinearGradient(0,0,l,0);q.addColorStop(0,'rgba(255,205,120,.26)');q.addColorStop(1,'rgba(255,160,80,0)');ctx.fillStyle=q;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(l,-R*.2);ctx.lineTo(l,R*.2);ctx.fill()}ctx.restore();add(0)}
 const h=ctx.createRadialGradient(0,0,R*.8,0,0,R*1.9);h.addColorStop(0,po?'rgba(255,140,80,.5)':'rgba(255,214,120,.5)');h.addColorStop(1,'rgba(255,140,80,0)');ctx.fillStyle=h;ctx.beginPath();ctx.arc(0,0,R*1.9,0,7);ctx.fill();
 const d=ctx.createLinearGradient(0,-R,0,R);d.addColorStop(0,po?'#ffe08a':'#fff6c8');d.addColorStop(1,po?'#ff5a4a':'#ffc04a');ctx.globalAlpha=a*.9;ctx.fillStyle=d;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();
 if(po){ctx.fillStyle='rgba(120,30,90,.5)';for(let i=0;i<4;i++)ctx.fillRect(-R,R*(.12+i*.22),R*2,2+i*1.6)}ctx.restore()}
// her speech, always inside the screen
function mocaFala(){const M=G.mo,f=M&&M.f;if(!f||f.a)return;const o=G.boss&&G.boss.type===(f.q==='eu'?'filosombra':f.q?'casal':'moca')?G.boss:null;if(!o)return;const c=cinCam()||G.p,d=SPR.moca,mx=Math.min(220,VW*2-40),a=Math.min(1,f.l*3,(f.m-f.l)*7+.1);ctx.font='800 14px Nunito,sans-serif';ctx.textAlign='center';const L=mocaLin(f.t,mx);
 const w=Math.max(...L.map(s=>ctx.measureText(s).width))+22,h=L.length*18+12,hx=o.x+(f.q==='ele'?(o.dir===1&&o.face<0?-66:66):0),x=clamp(hx,c.x-VW+w/2+8,c.x+VW-w/2-8),top=o.y+16-d.h*PX*2-12,lim=c.y-12-VH+(W<560?224:96)/Z,ab=top-h<lim,y=ab?clamp(o.y+30,lim,c.y+VH-h-130/Z):top-h;
 ctx.globalAlpha=a;ctx.fillStyle='#ffffff';ctx.strokeStyle=f.q==='ele'?'#3a9a4a':f.q==='eu'?'#8a4ae0':f.q?'#c8303a':'#d8408a';ctx.lineWidth=2.4;const tx=clamp(hx,x-w/2+16,x+w/2-16),B=ab?y+2:y+h-2,D=ab?-1:1;ctx.beginPath();ctx.moveTo(tx-7,B);ctx.lineTo(tx,B+11*D);ctx.lineTo(tx+7,B);ctx.closePath();ctx.stroke();ctx.fill();rr(x-w/2,y,w,h,11);ctx.stroke();ctx.fill();ctx.beginPath();ctx.moveTo(tx-6,B-D);ctx.lineTo(tx,B+8*D);ctx.lineTo(tx+6,B-D);ctx.fill();ctx.fillStyle='#3a1430';L.forEach((s,i)=>ctx.fillText(s,x,y+19+i*18));ctx.globalAlpha=1}
const mocaLin=(t,mx)=>{const L=[''];for(const w of t.split(' ')){const q=L[L.length-1],n=q?q+' '+w:w;if(q&&ctx.measureText(n).width>mx)L.push(w);else L[L.length-1]=n}return L};
// last words: a box with her face, on top of everything
function mocaCaixa(){const M=G.mo,f=M&&M.f;if(!f||!f.a)return;const a=Math.min(1,f.l*2.4,(f.m-f.l-.5)*3);if(a<=0)return;const w=Math.min(W-24,520),x=(W-w)/2,h=108,y=H*(W<560?.68:.7),eu=f.q==='eu',qm=eu?'filosofo_inabalavel_3':f.q?'casal_m':'moca',F=SPR[qm].F,o=f0(qm)*6,im=atlasOf(qm);ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(36,10,36,.92)';rr(x,y,w,h,16);ctx.fill();ctx.strokeStyle=eu?'#b48aff':f.q?'#6ae08a':'#ff8ac8';ctx.lineWidth=2.5;ctx.stroke();
 ctx.fillStyle='#ff9ad0';rr(x+12,y+12,84,84,12);ctx.fill();ctx.save();rr(x+12,y+12,84,84,12);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,eu?'#e8dcff':f.q?'#fff0b0':'#ffb46a');g.addColorStop(1,eu?'#5a2aa8':f.q?'#6ab88a':'#d8508a');ctx.fillStyle=g;ctx.fillRect(x+12,y+12,84,84);if(im){ctx.imageSmoothingEnabled=false;const s=3.4;ctx.drawImage(im,F[o],F[o+1],F[o+2],26,x+54-F[o+2]*s/2,y+17,F[o+2]*s,26*s)}ctx.restore();
 ctx.font='800 '+(W<560?17:19)+'px Nunito,sans-serif';ctx.textAlign='left';ctx.fillStyle='#ffffff';const n=Math.floor((f.m-f.l-.6)*26),L=mocaLin('"'+f.t+'"',w-126);let k=0;L.forEach((s,i)=>{const q=s.slice(0,Math.max(0,n-k));k+=s.length;ctx.fillText(q,x+110,y+h/2+6-(L.length-1)*12+i*24)});ctx.restore()}

// ================= THE BEACH =================
// A special place, always open: its strength is the one of the last place the player has won. It is MAPS[12], out of the journey (MORD); esp marks it.
const PRAIA=12,ESPS=[APTO,PRAIA];
MAPS.push({nome:'Praia do Pôr do Sol',song:18,esp:1,id:PRAIA,d:'Areia rosada, mar calmo e um sol que nunca acaba de se pôr. Alguém espera por você.',en:[['gosmarosa',0],['caranguejo',40],['borboleta',110],['aguaviva',190],['tartaruga',280],['sereia',380],['mariposa',480],['tubarao',590],['enguia',700]],bosses:['b_caranguejo','b_mariposa','b_sereia','b_tartaruga','b_tubarao','moca'],sec:'s_abismo'});
function praForca(ref){if(ref==null){ref=MORD[0];for(const id of MORD)if((save.dw[id]||0)>0&&MAPS[id].mult>MAPS[ref].mult)ref=id}const R=MAPS[ref]||MAPS[0],L=ESPS.filter(i=>MAPS[i]);for(const i of L){const P=MAPS[i];for(const k of['pos','lv','mult','dm','loot','bh'])P[k]=R[k];P.ref=ref;save.mapU[i]=1}}
