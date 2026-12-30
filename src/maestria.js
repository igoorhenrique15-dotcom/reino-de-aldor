// ================= MASTERY: each class has a level of its own =================
// save.mae = {class:{x: points, t: title in use, a: aura, c: colour of the magic}} (0 = none). Levels are always worked out from the points.
const MAEMX=30,maeNx=n=>100+n*30;
const maeDe=c=>{const M=save.mae&&save.mae[c];return M&&M.x>=0?M:{x:0,t:0,a:0,c:0}};
function maeNv(x){let n=0;while(n<MAEMX&&x>=maeNx(n)){x-=maeNx(n);n++}return[n,n<MAEMX?x:0,maeNx(n)]}
const maeL=c=>maeNv(maeDe(c).x)[0];
const MAET=[[3,'Aprendiz'],[10,'Perito'],[20,'Mestre'],[30,'Lenda']];
const MAETN={paladino:['Escudo Novo','Voz da Aurora','Muralha Viva','O Juramento'],sacerdote:['Mão Leve','Luz do Caminho','Guarda das Almas','A Graça'],druida:['Broto','Amigo das Feras','Raiz Antiga','A Floresta'],mago:['Faísca','Leitor de Astros','Senhor dos Elementos','O Arcano'],guerreiro:['Punho Firme','Quebra-Linhas','Senhor da Guerra','O Invicto'],arqueiro:['Olho Vivo','Flecha Certa','Vento Caçador','O Horizonte'],bardo:['Voz da Praça','Dedos de Ouro','Maestro das Multidões','A Canção'],bruxo:['Vela Preta','Amigo dos Mortos','Pacto Selado','A Noite Longa'],filosofo:['Aluno da Calma','Cara Fechada','Dono de Si','O Inabalável']};
const MAEA=[null,[5,'Brasas','#ff8a3a'],[9,'Runas','#7fd0ff'],[14,'Pétalas','#ff9ad8'],[19,'Raios','#c8a0ff'],[24,'Asas de Luz','#fff0a0'],[30,'Coroa do Mestre','#ffd24a']];
const MAEC=[null,[4,'Rubi',352,.95],[7,'Âmbar',38,1],[11,'Esmeralda',142,.8],[15,'Safira',214,.95],[18,'Rosa',325,.85],[22,'Ametista',276,.85],[27,'Prata',215,.12]];
const maeUs=c=>{const M=maeDe(c),n=maeNv(M.x)[0],k=(L,i)=>L[i]&&n>=L[i][0]?i:0;return{t:M.t>0&&MAET[M.t-1]&&n>=MAET[M.t-1][0]?M.t:0,a:k(MAEA,M.a),c:k(MAEC,M.c),n}};
const maeTit=(c,t)=>t>0&&MAETN[c]&&MAETN[c][t-1]||'';
// what the hero earns: +0,4% of damage and life for each level
{const f=caHeroi;caHeroi=(p,cls)=>{const n=maeL(cls);if(n){p.dmgMul*=1+n*.004;p.maxHpMul*=1+n*.004;p.maxHp=Math.round(p.baseHp*p.maxHpMul);p.hp=p.maxHp}return f(p,cls)}}
let maeG=null;
function maeFim(win){const c=G.p.cls,m=Math.min(G.t,1500)/60;maeG=null;if(G.t<45)return'';const v=Math.round((m*8+G.kills/250+Math.min(G.bossK,25)*6+(win?70:0))*(1+.25*Math.min(G.dif,6))),S=save.mae||(save.mae={}),M=S[c]||(S[c]={x:0,t:0,a:0,c:0}),n0=maeNv(M.x)[0];M.x+=v;const[n1,x,nx]=maeNv(M.x),nv=[];
 for(let i=0;i<MAET.length;i++)if(MAET[i][0]>n0&&MAET[i][0]<=n1){nv.push('Título: '+MAETN[c][i]);M.t=i+1}for(let i=1;i<MAEA.length;i++)if(MAEA[i][0]>n0&&MAEA[i][0]<=n1){nv.push('Aura: '+MAEA[i][1]);if(!M.a)M.a=i}for(let i=1;i<MAEC.length;i++)if(MAEC[i][0]>n0&&MAEC[i][0]<=n1)nv.push('Cor de magia: '+MAEC[i][1]);
 return`<div class="mae-f"><b>Maestria de ${CLASSES[c].nome} · Nv ${n1}${n1>n0?' <span class="up">subiu!</span>':''}</b>${pbar(n1<MAEMX?x/nx:1,'b')}<small>+${fmtN(v)} pontos${nv.length?' · <span class="gold">'+nv.join(' · ')+'</span>':''}</small></div>`}
// ----- the tab of the hero screen -----
let maeP=null;
function maeTela(cls){const M=maeDe(cls),[n,x,nx]=maeNv(M.x),U=maeUs(cls),ch=(k,i,on,ok,t,s,cor)=>`<button data-mae="${k}:${i}" class="${on?'on':ok?'':'lk'}" ${ok?'':'disabled'}>${cor?`<i style="background:${cor}"></i>`:''}<span>${t}<small>${ok?s||(on?'Em uso':'Usar'):'Nível '+s}</small></span></button>`;
 const px=[];for(const[l,t]of[...MAET.map((q,i)=>[q[0],'título '+MAETN[cls][i]]),...MAEA.slice(1).map(q=>[q[0],'aura '+q[1]]),...MAEC.slice(1).map(q=>[q[0],'cor '+q[1]])])if(l>n)px.push([l,t]);px.sort((a,b)=>a[0]-b[0]);
 return`<div class="mae-t"><canvas data-p="hero:${cls}:"></canvas><div><b>Nível ${n}<small> de ${MAEMX}</small></b>${U.t?`<em>${maeTit(cls,U.t)}</em>`:''}${pbar(n<MAEMX?x/nx:1,'b')}<small>${n<MAEMX?fmtN(x)+' / '+fmtN(nx)+' pontos':'Maestria completa!'}</small><small>Bônus: +${(n*.4).toLocaleString('pt-BR')}% de dano e de vida</small></div></div><p class="sub">Jogue com o ${CLASSES[cls].nome} para ganhar pontos: tempo, monstros, chefes e vitória contam.${px.length?` Próximo: <b class="gold">${px[0][1]}</b> no nível ${px[0][0]}.`:''}</p>`+
 `<h3>Título</h3><div class="mae-g">${ch('t',0,!U.t,true,'Nenhum','')}${MAET.map((q,i)=>ch('t',i+1,U.t===i+1,n>=q[0],MAETN[cls][i],n>=q[0]?'':q[0])).join('')}</div>`+
 `<h3>Aura</h3><div class="mae-g">${ch('a',0,!U.a,true,'Nenhuma','')}${MAEA.map((q,i)=>q?ch('a',i,U.a===i,n>=q[0],q[1],n>=q[0]?'':q[0],q[2]):'').join('')}</div>`+
 `<h3>Cor das magias</h3><div class="mae-g">${ch('c',0,!U.c,true,'Original','')}${MAEC.map((q,i)=>q?ch('c',i,U.c===i,n>=q[0],q[1],n>=q[0]?'':q[0],`hsl(${q[2]},${q[3]*100}%,58%)`):'').join('')}</div><p class="note">O seu amigo também vê o título, a aura e a cor na dupla.</p>`}
function maeClick(b,cls){const d=b.dataset.mae;if(!d)return false;const[k,i]=d.split(':'),S=save.mae||(save.mae={}),M=S[cls]||(S[cls]={x:0,t:0,a:0,c:0});M[k]=+i;sfx('item');persist();showChar();return true}

// ================= colour of the magic =================
// while the player's own magic is being drawn (TON), every image and colour that reaches the canvas is swapped for its dyed version; the rest of the screen is not touched
let TON=0;const MCTX=ctx,TCOL=new Map(),TIMG=new Map();
const tonDe=()=>COS?(NET&&NET.fr&&NET.fr.mc|0):maeUs(G?G.p.cls:save.sel).c;
function tonCor(s){const q=TON*1e6;let m=TCOL.get(TON);if(!m)TCOL.set(TON,m=new Map());let r=m.get(s);if(r!==undefined)return r;r=s;let R,GG,B,A=1,t;if(s[0]==='#'){const h=s.length<6?s.slice(1).replace(/./g,'$&$&'):s.slice(1);R=parseInt(h.slice(0,2),16);GG=parseInt(h.slice(2,4),16);B=parseInt(h.slice(4,6),16);if(h.length>7)A=parseInt(h.slice(6,8),16)/255}else if(t=/^rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.e-]+))?/.exec(s)){R=+t[1];GG=+t[2];B=+t[3];if(t[4]!=null)A=+t[4]}
 if(R>=0){const l=(Math.max(R,GG,B)+Math.min(R,GG,B))/510,C=MAEC[TON];r=`hsla(${C[2]},${Math.round(C[3]*100)}%,${Math.round(l*100)}%,${A})`}if(m.size>3000)m.clear();m.set(s,r);return r}
function tonImg(im){let m=TIMG.get(TON);if(!m)TIMG.set(TON,m=new WeakMap());let c=m.get(im);if(c)return c;const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w||!h)return im;const C=MAEC[TON];c=mkCanvas(w,h);const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='color';g.fillStyle=`hsl(${C[2]},${C[3]*100}%,50%)`;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(im,0,0);if(im.f)c.f=im.f;m.set(im,c);return c}
let TONOK=false;
// installed only when some hero really uses a colour: nobody else pays for it
function tonLiga(){if(TONOK||typeof CanvasRenderingContext2D==='undefined')return;const g=cv.getContext('2d'),P=CanvasRenderingContext2D.prototype;try{for(const k of['fillStyle','strokeStyle']){const d=Object.getOwnPropertyDescriptor(P,k);Object.defineProperty(g,k,{configurable:true,get(){return d.get.call(this)},set(v){d.set.call(this,TON&&typeof v==='string'?tonCor(v):v)}})}
 g.drawImage=function(im,...a){return P.drawImage.call(this,TON?tonImg(im):im,...a)};for(const k of['createLinearGradient','createRadialGradient'])g[k]=function(...a){const r=P[k].apply(this,a);if(TON){const t=TON,add=r.addColorStop;r.addColorStop=(o,c)=>{const b=TON;TON=t;const q=tonCor(c);TON=b;add.call(r,o,q)}}return r};TONOK=true}catch(e){}}
const tonif=f=>function(...a){const t=TON?0:tonDe();if(t&&!TONOK)tonLiga();if(!t||!TONOK||ctx!==MCTX)return f.apply(this,a);TON=t;try{return f.apply(this,a)}finally{TON=0}};
drawGroundFX=tonif(drawGroundFX);drawFinSky=tonif(drawFinSky);drawOrbitals=tonif(drawOrbitals);drawSpins=tonif(drawSpins);drawTornados=tonif(drawTornados);drawSolo=tonif(drawSolo);drawRings=tonif(drawRings);drawProjectiles=tonif(drawProjectiles);drawShields=tonif(drawShields);drawFalcon=tonif(drawFalcon);drawAngel=tonif(drawAngel);drawSkyFX=tonif(drawSkyFX);drawFinMid=tonif(drawFinMid);

// effects made by the monsters (f.h) keep their colours: the warnings must always look the same
{const f=drawFX,g=tonif(f);drawFX=()=>{const A=G.fx;if(TON||!tonDe()||!A.some(x=>x.h))return g();G.fx=A.filter(x=>x.h);f();G.fx=A.filter(x=>!x.h);try{g()}finally{G.fx=A}}}
{const K={chama:1,sprp:1,ember:1,mote:1,star:1,ice:1},f=drawParts,g=tonif(f);drawParts=()=>{const A=G.parts;if(TON||!tonDe())return f();G.parts=A.filter(x=>x.h||!K[x.k]);f();G.parts=A.filter(x=>!x.h&&K[x.k]);try{g()}finally{G.parts=A}}}

// ================= auras =================
const maeRuna=()=>ftex('maerun',256,256,g=>{g.translate(128,128);gl3(g,'#7fd0ff',3,q=>{for(const r of[112,96]){q.moveTo(r,0);q.arc(0,0,r,0,7)}for(let i=0;i<8;i++){const a=i/8*TAU,x=Math.cos(a)*104,y=Math.sin(a)*104;q.moveTo(x-6,y-7);q.lineTo(x+5,y+2);q.lineTo(x-3,y+7)}for(let i=0;i<3;i++){const a=i/3*TAU,b=a+TAU/3;q.moveTo(Math.cos(a)*94,Math.sin(a)*94);q.lineTo(Math.cos(b)*94,Math.sin(b)*94)}})});
const maePet=()=>ftex('maepet',24,24,g=>{const r=g.createLinearGradient(4,4,20,20);r.addColorStop(0,'#fff0f8');r.addColorStop(1,'#ff7ac0');g.fillStyle=r;g.beginPath();g.moveTo(3,12);g.quadraticCurveTo(9,1,21,6);g.quadraticCurveTo(20,19,3,12);g.fill()});
const maeAsa=()=>ftex('maeasa',120,120,g=>{const f=q=>{q.moveTo(112,96);q.bezierCurveTo(84,60,50,24,8,8);q.quadraticCurveTo(14,34,34,48);q.quadraticCurveTo(26,50,20,48);q.quadraticCurveTo(32,68,54,74);q.quadraticCurveTo(46,78,40,77);q.quadraticCurveTo(62,96,112,96)};const l=g.createLinearGradient(0,0,120,110);l.addColorStop(0,'rgba(255,240,170,.15)');l.addColorStop(1,'rgba(255,250,220,.6)');g.fillStyle=l;g.beginPath();f(g);g.fill();gl3(g,'#ffe27a',2.4,f)});
// x,y = feet · f 0 behind the hero, 1 in front
function maeDraw(a,x,y,t,f,hh){const LW=LOW||MG===2;add(1);
 if(a===1){if(!f)ell(x,y,.4,()=>glow(0,0,46,'#ff6a1a',.5));const n=LW?4:9;for(let i=0;i<n;i++){if((i%2===0)!==!f)continue;const q=(t*(.55+h1(i,3)*.35)+h1(i,1))%1,b=h1(i,2)*TAU+t*.6;glow(x+Math.cos(b)*(26-8*q),y+Math.sin(b)*9-q*52,(5.5-3*q),i%3?'#ff8a3a':'#ffe08a',1-q,true)}}
 else if(a===2){if(!f){flo(maeRuna(),x,y,40,.85+.15*Math.sin(t*3),t*.5,.42);ell(x,y,.4,()=>glow(0,0,44,'#4aa8ff',.4))}}
 else if(a===3){add(0);const n=LW?4:9;for(let i=0;i<n;i++){const b=t*1.1+i/n*TAU,z=Math.sin(b);if((z>0)!==!!f)continue;const h=16+30*h1(i,4)+Math.sin(t*2+i)*5;fim(maePet(),x+Math.cos(b)*(27+5*h1(i,5)),y+z*9-h,11,11,.95,b*1.4+i)}add(1);if(!f)ell(x,y,.4,()=>glow(0,0,42,'#ff7ac0',.38))}
 else if(a===4){if(!f)ell(x,y,.4,()=>glow(0,0,44,'#9a5aff',.5));const k=Math.floor(t*11);ctx.lineJoin='miter';for(let i=0;i<(LW?1:3);i++){if((i%2===0)!==!f)continue;const b=h1(k+i*7,6)*TAU,x1=x+Math.cos(b)*28,y1=y+Math.sin(b)*10;let X=x1,Y=y1;ctx.beginPath();ctx.moveTo(X,Y);for(let j=1;j<5;j++){X+=(h1(k+j,i+8)-.5)*18;Y-=11;ctx.lineTo(X,Y)}ctx.strokeStyle='rgba(170,120,255,.5)';ctx.lineWidth=4.5;ctx.stroke();ctx.strokeStyle='#f0e4ff';ctx.lineWidth=1.5;ctx.stroke()}}
 else if(a===5){if(!f){const w=Math.sin(t*2.2)*.09;for(const s of[-1,1]){ctx.save();ctx.translate(x+s*7,y-26);ctx.scale(s,1);ctx.rotate(-w);ctx.globalAlpha=.9;ctx.imageSmoothingEnabled=true;ctx.drawImage(maeAsa(),-62,-52,62,62);ctx.restore()}ctx.globalAlpha=1;glow(x,y-24,34,'#ffe27a',.3)}}
 else if(a===6){if(!f){flo(maeRuna(),x,y,42,.5,-t*.35,.42);ell(x,y,.4,()=>glow(0,0,50,'#ffc23a',.55));fim(rayT('#ffd24a',12),x,y-30,120,120,.32,t*.25)}else{const cy=y-(hh||62)-13+Math.sin(t*2)*2;glow(x,cy,20,'#ffd24a',.7);ctx.save();ctx.translate(x-24*.62,cy-24*.62);ctx.scale(.62,.62);add(0);crown(24,31,1);ctx.restore();add(1);for(let i=0;i<3;i++){const q=(t*.8+i/3)%1;glow(x+Math.sin(i*2.3+t)*16,cy+6-q*18,3,'#fff3b0',1-q,true)}}}
 add(0);ctx.globalAlpha=1}
const maeA=p=>p.al?(NET&&NET.fr&&NET.fr.ma|0):p.mae!=null?p.mae:maeUs(p.cls||save.sel).a;
{const f=renAura;renAura=(p,y,q)=>{const a=maeA(p);if(a){const d=SPR[p.al?nVis(p):heroVis(p.cls||save.sel,p.job,p.jt)];maeDraw(a,p.x,y,G?G.t:performance.now()/1000,q,d&&(d.top||d.h)*PX)}f(p,y,q)}}
{const f=renRetrato;renRetrato=(c,id,x,y,s,t,q)=>{const a=c.dataset.ma!=null?+c.dataset.ma:maeUs(id).a;if(a){const d=SPR[heroVis(id,'')];ctx.save();ctx.translate(x,y);ctx.scale(s/PX,s/PX);maeDraw(a,0,0,t,q,d&&(d.top||d.h)*PX);ctx.restore();ctx.globalAlpha=1}f(c,id,x,y,s,t,q)}}
