// ================= VILLAGE =================
// A town to walk around: the people in it open every menu. It uses the same terrain, sprites and joystick as the matches.
const TT=48;// size of a tile in world units
const XMAS=(()=>{const d=new Date(),m=d.getMonth()+1;return m===12||(m===1&&d.getDate()<7)})();
let TOWN=null;
for(const k in NPCD){const d=NPCD[k];SPRI.push(NPCI[d.i]);d.i=SPRI.length-1;SPR['npc_'+k]=d}
TER.push({base:'terra',l1:'grama',l2:'agua_grama',t1:0,t2:0,liq:'agua'});
MAPVIS.push({vig:'#0a1626',amb:'#fff6b0',sh:'rgba(18,40,30,.34)'});
DM.push({t:W_({ts00:3,ts01:3,ts02:2,ts10:3,ts13:2,ts20:2,ts22:1.4,tp10:1.4,tp13:1,tsn1:1.4,tsn3:1}),g:W_(Object.assign(seqW('gs',0,2,3),seqW('fl',0,8,1),seqW('fm',0,8,1.4),seqW('fs',0,8,2.4),{ls0:1.4,ls1:1.4,cg0:.5,cg1:.5,rc9:1})),d:W_({}),w:W_({vit0:3,vit1:3,vit2:2}),r:W_({}),s:[],nt:0,ng:13});
AMBK.push(XMAS?{n:44,c:['#ffffff','#e8f4ff'],vx:[-20,-4],vy:[22,46],s:[1,2]}:{n:22,c:['#fff8c0','#ffc8e0','#ffb0d4','#ffffff'],vx:[-14,10],vy:[8,20],s:[1,2],leaf:.5});
// ---- ground plan, in tiles (0,0 = middle of the square) ----
const T_N=-10,T_S=19,T_W=13.6,BK=1.34;// BK: buildings are drawn a bit bigger than the rest
function townLiq(i,j){const c=11+(Math.abs(i)>3?Math.sin(i*.55)*.8:0);return Math.abs(j-c)<1.05}
function townTop(i,j){for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(townLiq(i+a,j+b))return true;const ai=Math.abs(i),aj=Math.abs(j);
 if(ai<=1&&j>=T_N&&j<=T_S)return false;if(aj<=1&&ai<=12)return false;if(ai<=5&&aj<=4)return false;if(ai<=3&&j<=-8&&j>=T_N)return false;if(j===-6&&ai<=11)return false;if(j===8&&ai<=9)return false;if(i>=-9&&i<=-1&&(j===18||j===19))return false;return true}
const townPave=(x,y)=>(x>=-4&&x<4&&y>=-3&&y<3)&&!((x===-4||x===3)&&(y===-3||y===2))||(x>=-1&&x<1&&y>=-10&&y<-3);
// [sprite, x, y, {c:[half width, depth] solid part, g:[[dx,dy,radius,colour]] lights, f:flat (no shadow)}]
const WL=(...l)=>l.map(([x,y,r])=>[x*BK,y*BK,r||80,'#ffb35a']);
const TOBJ=[
 ['cs_cas',0,-10.4,{c:[4,2.6],g:WL([-20,-150,90],[20,-150,90],[-88,-110,70],[88,-110,70])}],
 ['cs_tor',-11.6,-7.1,{c:[1.3,1.2],g:[[0,-80,90,'#c08aff'],[0,-150,80,'#ffb35a']]}],['cs_cot',-7.3,-7.2,{c:[1.95,1.2],g:WL([-28,-28],[28,-28])}],['cs_ped',7,-7.2,{c:[1.95,1.2],g:WL([-26,-26],[26,-26])}],['cs_pal',11.3,-7.2,{c:[1.95,1.2],g:WL([-26,-26],[26,-26])}],
 ['cs_fer',-8.9,-1.7,{c:[2.65,1.3],g:[[60,-44,120,'#ff8a3a'],[-14,-54,70,'#ffb35a']]}],['cs_loj',7.8,-1.7,{c:[1.95,1.3],g:WL([-16,-26,80],[10,-40,70])}],['cs_poc',12.1,-1.7,{c:[1.95,1.3],g:[[-22,-34,80,'#a0c8ff'],[14,-54,70,'#ffb35a']]}],
 ['cs_cha',-8.5,6.5,{c:[1.95,1.3],g:WL([-16,-26,80],[10,-40,70])}],['cs_pou',9.3,6.8,{c:[3.3,1.4],g:WL([-52,-28],[-24,-28],[34,-28],[56,-28],[-40,-66],[44,-66])}],['cs_cel',-7.4,18,{c:[2.65,1.5],g:WL([0,-30,70])}],
 ['fonte',0,.9,{c:[.95,.8],g:[[0,-30,70,'#9fe0ff']]}],
 ...[[-4.7,-3.4],[4.7,-3.4],[-4.7,3.8],[4.7,3.8],[-1.8,-5.1],[1.8,-5.1],[-1.8,7.1],[1.8,7.1],[-1.9,14.2],[1.9,14.2],[-10.8,1.5],[10.8,1.5],[-3.3,-8.1],[3.3,-8.1]].map(([x,y])=>['poste',x,y,{c:[.18,.2],g:[[0,-74,120,'#ffd27a']],f:1}]),
 ['banco',-2.6,-2.4,{c:[.8,.25],f:1}],['banco',2.6,-2.4,{c:[.8,.25],f:1}],['banco',-3,3.1,{c:[.8,.25],f:1}],['banco',3,3.1,{c:[.8,.25],f:1}],
 ['vaso3',-1.6,-3.5,{c:[.4,.3]}],['vaso3',1.6,-3.5,{c:[.4,.3]}],['vaso1',-4.3,-9.8,{c:[.45,.3]}],['vaso1',4.3,-9.8,{c:[.45,.3]}],['vaso2',5.4,-1.5,{c:[.4,.3]}],['vaso4',-6.2,6.5,{}],['vaso5',-10.8,6.6,{}],['vaso6',5.6,7,{c:[.3,.3]}],
 ['barrim',-12.2,-1.4,{c:[.65,.4]}],['lenha2',-5.6,-1.5,{f:1}],['barrig',9.9,-1.3,{c:[.4,.3]}],['cesto',6,-1.1,{f:1}],['barrig',12.9,7,{c:[.4,.3]}],['poco',-12.2,3.2,{c:[.5,.4]}],['cald',13.5,-1.1,{c:[.4,.3],g:[[0,-8,60,'#8aff6a']]}],['est3',-13.3,-6.4,{c:[.4,.3]}],
 ['r_est',-3.4,-5.2,{c:[.4,.3]}],['r_est',3.4,-5.2,{c:[.4,.3]}],
 ['feno2',-11.2,18.2,{c:[.8,.6],f:1}],['feno2',-12.3,19,{c:[.8,.6],f:1}],['cocho',5.4,14.9,{c:[.8,.4]}],['feno',9.6,15.3,{f:1}],
 ...[4,5.55,7.1,8.65].map(x=>['cercah',x+.78,14.1,{c:[.8,.15],f:1}]),...[4,5.55,7.1,8.65].map(x=>['cercah',x+.78,18.4,{c:[.8,.15],f:1}]),...[15.1,16.2,17.3,18.3].map(y=>['cercav',10.2,y,{c:[.1,.9],f:1}]),...[15.1,18.3].map(y=>['cercav',4,y,{c:[.1,.9],f:1}]),
 ['ts10',-13,9,{c:[.4,.3]}],['tp10',-4.3,9.1,{c:[.4,.3]}],['tp13',4.4,9.3,{c:[.4,.3]}],['ts00',13.2,3.3,{c:[.4,.3]}],['ts01',-12.7,14.2,{c:[.4,.3]}],['cip0',-5.1,-9.9,{c:[.3,.3]}],['cip0',5.1,-9.9,{c:[.3,.3]}],['tp11',12.6,14.4,{c:[.4,.3]}],['tp10',-5.2,-6.9,{c:[.4,.3]}],['ts13',-12.8,5.8,{c:[.4,.3]}],['bs1',4.6,-6.9,{}],['bs0',9.2,-7.2,{}],
 ...(XMAS?[['arvnat',0,-3.6,{c:[.7,.5],g:[[0,-60,150,'#ffd27a'],[0,-118,70,'#fff0a0']]}],['pres1',-1.1,-3.1,{f:1}],['pres3',1.05,-3.2,{f:1}],['pres5',-.55,-2.85,{f:1}],['pres6',.55,-2.8,{f:1}],['pres0',1.6,-2.9,{f:1}],['pres4',-1.7,-2.9,{f:1}]]:[])
];
const TBYC=new Map();for(const o of TOBJ){const k=Math.floor(o[1]/8)+','+Math.floor((o[2]-.01)/8);(TBYC.get(k)||TBYC.set(k,[]).get(k)).push(o)}
// called by buildChunk: buildings, lights, bridge and the forest around
function townChunk(cx,cy,g,tall,gl,shd,R){const i0=cx*8,j0=cy*8,X=x=>x*TT,has=(x,y)=>x>=i0&&x<i0+8&&y>=j0&&y<j0+8;
 {const b=DECS.ponte[0],px=Math.round((-1.5-i0)*32),py=Math.round((8.35-j0)*32);if(px>-96&&px<256&&py>-b[3]&&py<256)g.drawImage(IMG.d,b[0],b[1],b[2],b[3],px,py,b[2],b[3])}
 for(const[n,x,y,o]of TBYC.get(cx+','+cy)||[]){const f=DECS[n]&&DECS[n][0];if(!f)continue;if(!o.f&&!n.startsWith('cs_'))shd((x-i0)*32,(y-j0)*32-3,Math.min(38,f[2]*.44));const big=n.startsWith('cs_'),bk=big?BK:1;tall.push({n,x:X(x),y:X(y),w:f[2]*PX*bk,h:f[3]*PX*bk,sw:/^(t[sp]|cip)/.test(n)&&f[3]>50?1:0,ph:R()*6,an:n==='arvnat'?2:n==='cald'?6:0,gl:null,big});for(const l of o.g||[])gl.push([X(x)+l[0]*PX,X(y)+l[1]*PX,l[2],l[3]])}
 // forest: dense outside the walls
 for(let q=0;q<26;q++){const x=i0+.6+R()*6.8,y=j0+.8+R()*7,out=x<-14.4||x>14.4||y<-11.8||y>22.3;if(!out||townLiq(Math.round(x),Math.round(y))||(Math.abs(x)<4.8&&y<0&&y>-19))continue;if(tall.some(t=>Math.hypot(t.x-X(x),(t.y-X(y))*1.4)<52))continue;const n=wpick(DM[TMAP].t,R()),f=DECS[n][0];shd((x-i0)*32,(y-j0)*32-2,Math.min(38,f[2]*.44));tall.push({n,x:X(x),y:X(y),w:f[2]*PX,h:f[3]*PX,sw:f[3]>50?1:0,ph:R()*6,an:0,gl:null})}}

// ---- people ----
const NPCS=[
 {id:'guarda',n:'Sir Galvão',x:-1.9,y:-8.7,ic:'x:portal',t:'O portal leva a qualquer canto do reino. Para onde vamos?',go:'maps'},
 {id:'ferreiro',n:'Mestre Bruno',x:-6.9,y:-.95,ic:'x:forja',t:'Aço bom aguenta qualquer golpe. Trouxe algo para refinar?',b:'Abrir a forja',f:()=>{fsel=[];showForge()}},
 {id:'mercadora',n:'Lia',x:7.2,y:-.95,ic:'x:ouro',t:'Tudo que é bom custa ouro, e cada melhoria vale para sempre!',b:'Ver a loja',f:()=>showShop()},
 {id:'arquimaga',n:'Selene',x:-9.9,y:-6.3,ic:'x:heroi',t:'Força, magia, equipamento... Vamos ver do que você é capaz.',b:'Cuidar do personagem',f:()=>showChar('it'),bd:()=>hOf(save.sel).pt},
 {id:'chapeleira',n:'Madame Nina',x:-7.1,y:7.2,ic:'hat:cartola',t:'Um herói sem chapéu é só uma pessoa com pressa.',b:'Experimentar chapéus',f:()=>showChar('vi'),bd:()=>hatNew()},
 {id:'capita',n:'Capitã Helena',x:7,y:7.5,ic:'x:coroa',t:'A guilda paga bem por façanhas. O que você aprontou hoje?',b:'Ver conquistas',f:()=>showAch(),bd:()=>achOpen().length},
 {id:'colecionador',n:'Seu Anselmo',x:9.2,y:-6.3,ic:'x:carta',t:'Cada monstro guarda uma carta. A minha coleção é quase tão boa quanto a sua!',b:'Abrir o álbum',f:()=>showAlbum()},
 {id:'tratador',n:'Zeca',x:3,y:15.6,ic:'pet:gosmo',t:'Os bichinhos estão soltos no cercado. Quer levar algum para a aventura?',b:'Ver os pets',f:()=>showPets()}];
// other adventurers hanging around, only for atmosphere
const FOLK=[
 {n:'Kaorin',cls:'mago',job:'arcanista',hat:'gato',x:-2.9,y:1.4,d:1,ln:['Alguém para a Cripta?','Falta um para fechar o grupo!']},
 {n:'Zé do Arco',cls:'arqueiro',job:'cacador',hat:null,x:3.1,y:1.2,d:1,f:-1,ln:['Vendo carta de Gosma!','Troco flecha por poção.']},
 {n:'Luazinha',cls:'sacerdote',job:null,hat:'aureola',x:2.2,y:-1.7,d:0,ln:['Cura de graça na praça!','Bênção para todos!']},
 {n:'Brutus',cls:'guerreiro',job:'berserker',hat:'viking',x:-4.6,y:7.3,d:0,ln:['GRRR! Digo, bom dia.','Refinei +10 e não quebrou!']},
 {n:'Folhinha',cls:'druida',job:null,hat:'broto',x:-3.2,y:15.4,d:0,ln:['Não pise nas flores.','Meu lobo só quer carinho.']},
 {n:'Trovão',cls:'bardo',job:'trovador',hat:null,x:-1.2,y:2.7,d:0,ln:['Lá, lá, lá... ♪','Uma moeda por uma canção?']},
 {n:'Sentinela',cls:'paladino',job:'cruzado',hat:null,w:[[-3.4,-.2],[-3.4,-1.7],[3.4,-1.7],[3.4,2.4],[-3.4,2.4]],ln:['Tudo tranquilo na praça.','Eu seguro, vocês batem.']},
 {n:'Morgrim',cls:'bruxo',job:'necromante',hat:'pirata',w:[[9.4,.3],[-9.6,.3]],ln:['Meus esqueletos são mansos.','Hoje tem lua cheia?']},
 {n:'Mestre Nero',cls:'filosofo',job:'inabalavel',hat:null,x:5,y:.9,d:0,ln:['A dor passou por aqui. Não achou ninguém.','Perdi tudo ontem. Dormi muito bem.','Respire. Agora bata.']}];
const TFOLK=FOLK.map((f,i)=>({D:f,x:(f.w?f.w[0][0]:f.x)*TT,y:(f.w?f.w[0][1]:f.y)*TT,mdir:f.d||0,face:f.f||1,anim:i,moving:false,wi:1,wt:i}));
function townSolid(x,y){const tx=x/TT,ty=(y+12)/TT;if(tx<-T_W||tx>T_W||ty<T_N-.15||ty>T_S)return true;if(townLiq(Math.round(tx),Math.round(ty))&&Math.abs(tx)>1.2)return true;if(Math.abs(tx)<1.6&&Math.abs(tx)>1.2&&ty>8.6&&ty<13.4)return true;
 for(const[,ox,oy,o]of TOBJ)if(o.c&&Math.abs(tx-ox)<o.c[0]+.22&&ty>oy-o.c[1]&&ty<oy+.2)return true;for(const n of NPCS)if(Math.hypot(tx-n.x,(ty-n.y-.3)*1.3)<.5)return true;return false}
const openAny=()=>!!document.querySelector('.ov.on');
function enterTown(at){G=null;hideAll();showHud(false);const c=at||[0,5.2];TOWN={x:c[0]*TT,y:c[1]*TT,mdir:at?2:0,face:1,anim:0,moving:false,t:0,near:null,chat:[],ct:2,fade:1,pets:[],pen:[]};
 const own=Object.keys(save.pt),out=[save.pet,save.pet2].filter(k=>k&&save.pt[k]);TOWN.pets=out.map((id,i)=>tPet(id,TOWN.x-30-i*24,TOWN.y+8));TOWN.pen=own.filter(k=>!out.includes(k)).slice(0,9).map((id,i)=>Object.assign(tPet(id,(5+i%3*1.6)*TT,(15.4+Math.floor(i/3)*.9)*TT),{tx:0,ty:0,wt:Math.random()*3}));
 save.town=true;persist();townHud()}
const tPet=(id,x,y)=>({id,x,y,ph:Math.random()*6,face:1,at:0,mv:false,evo:(save.pt[id].lv||1)>=PETEVO,ab:''});
function leaveTown(){TOWN=null;$('thud').style.display='none'}
function townHud(){if(!TOWN)return;$('thud').style.display='block';$('tcur').innerHTML=`<span>${img('x:ouro')}${fmtN(save.gold)}</span><span class="dust">${img('x:po')}${fmtN(save.po)}</span>`;TOWN.near=undefined;
 const own=[save.pet,save.pet2].filter(k=>k&&save.pt[k]);if(own.join()!==TOWN.pets.map(p=>p.id).join())TOWN.pets=own.map((id,i)=>tPet(id,TOWN.x-30-i*24,TOWN.y+8))}
function backTown(){hideAll();townHud()}
function talk(n){const T=TOWN;if(!T||!n)return;T.near=null;if(n.go==='maps'){$('thud').style.display='none';sfx('item');showMap();return}$('tkh').innerHTML=`<canvas data-p="npc:${n.id}" data-still="1"></canvas><div><b>${n.n}</b><small>${n.t}</small></div>`;
 $('tkb').innerHTML=`<button class="pri" id="tkgo">${n.b}</button>`;
 $('thud').style.display='none';openOv('talk');sfx('item');const go=$('tkgo');if(go)go.onclick=()=>{sfx('coin');n.f()};}
function updTown(dt){const T=TOWN;T.t+=dt;T.fade=Math.max(0,T.fade-dt*2.2);const busy=openAny();let mx=0,my=0;
 if(!busy){if(keys.w||keys.arrowup)my-=1;if(keys.s||keys.arrowdown)my+=1;if(keys.a||keys.arrowleft)mx-=1;if(keys.d||keys.arrowright)mx+=1;if(joy.on){const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.hypot(dx,dy);if(d>6){const m=Math.min(1,d/45);mx=dx/d*m;my=dy/d*m}}}
 const ml=Math.min(1,Math.hypot(mx,my));T.moving=ml>.05;if(T.moving){const l=Math.hypot(mx,my),sp=205*dt*ml,ux=mx/l,uy=my/l,nx=T.x+ux*sp,ny=T.y+uy*sp;if(!townSolid(nx,T.y))T.x=nx;if(!townSolid(T.x,ny))T.y=ny;if(Math.abs(ux)>.15)T.face=ux>0?1:-1;T.mdir=Math.abs(ux)>Math.abs(uy)*.85?1:uy>0?0:2;T.anim+=dt*13*ml}
 for(let i=0;i<T.pets.length;i++){const P=T.pets[i],q=i?T.pets[i-1]:T,dx=q.x-P.x,dy=q.y+(i?0:6)-P.y,d=Math.hypot(dx,dy);P.ph+=dt;P.mv=d>44;if(d>300){P.x=q.x-20;P.y=q.y}else if(P.mv){const s=Math.min(d-40,(120+d*1.6)*dt);P.x+=dx/d*s;P.y+=dy/d*s;if(Math.abs(dx)>4)P.face=dx>0?1:-1}}
 for(const P of T.pen){P.ph+=dt;if((P.wt-=dt)<0){P.wt=1.5+Math.random()*3.5;P.tx=(4.9+Math.random()*4.4)*TT;P.ty=(14.9+Math.random()*3)*TT}const dx=P.tx-P.x,dy=P.ty-P.y,d=Math.hypot(dx,dy);P.mv=P.tx&&d>6;if(P.mv){P.x+=dx/d*42*dt;P.y+=dy/d*42*dt;P.face=dx>0?1:-1}}
 for(const a of TFOLK){const w=a.D.w;if(!w)continue;if(a.wt>0){a.wt-=dt;a.moving=false;continue}const[wx,wy]=w[a.wi],dx=wx*TT-a.x,dy=wy*TT-a.y,d=Math.hypot(dx,dy);if(d<4){a.wi=(a.wi+1)%w.length;a.wt=1+Math.random()*2.5;continue}a.moving=true;a.x+=dx/d*70*dt;a.y+=dy/d*70*dt;a.anim+=dt*7.5;a.mdir=Math.abs(dx)>Math.abs(dy)?1:dy>0?0:2;a.face=dx>0?1:-1}
 for(const c of T.chat)c.l-=dt;T.chat=T.chat.filter(c=>c.l>0);if((T.ct-=dt)<0){T.ct=2.4+Math.random()*2.6;const l=TFOLK.filter(a=>Math.abs(a.x-T.x)<VW+30&&Math.abs(a.y-T.y)<VH&&!T.chat.some(c=>c.a===a));if(l.length){const a=pick(l);T.chat.push({a,t:pick(a.D.ln),l:3.2,m:3.2})}}
 let b=null,bd=78;if(!busy)for(const n of NPCS){const d=Math.hypot(n.x*TT-T.x,n.y*TT-T.y);if(d<bd){bd=d;b=n}}if(b!==T.near){T.near=b;const t=$('tact');t.style.display=b?'block':'none';if(b){t.innerHTML='Falar com '+b.n;t.onclick=()=>talk(b)}}}
function drawActor(n,a){const d=SPR[n];if(!d)return;const W1=d.A.w[a.mdir],fy=a.y+15,flip=a.mdir===1&&a.face<0;if(a.moving)sprDraw(n,null,0,W1[1+Math.floor(a.anim)%8],a.x,fy,flip,1,null,0);else{const up=Math.sin(performance.now()/1000*2.6+a.x)>.2?1.5:0;sprDraw(n,null,0,W1[0],a.x,fy,flip,1,null,0,-19,null);sprDraw(n,null,0,W1[0],a.x,fy-up,flip,1,null,0,null,-18)}}
function tag(t,x,y,col,sz){ctx.font=`800 ${sz||10.5}px Nunito,sans-serif`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='rgba(8,8,26,.85)';ctx.strokeText(t,x,y);ctx.fillStyle=col;ctx.fillText(t,x,y)}
function say(t,x,y,a,cx){ctx.globalAlpha=a;ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';const w=ctx.measureText(t).width+16;x=clamp(x,cx-VW+w/2+5,cx+VW-w/2-5);ctx.fillStyle='rgba(12,14,36,.8)';rr(x-w/2,y-14,w,20,8);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#fff';ctx.fillText(t,x,y);ctx.globalAlpha=1}
// colour of the sky follows the clock of the device
const SKY=[[0,'#7482cc'],[5,'#8490d2'],[6.6,'#eec6ae'],[8.5,'#f6f4f0'],[16.3,'#f8f0e2'],[18,'#f2b88c'],[19.3,'#a68ecb'],[21,'#7887d0'],[24,'#7482cc']];
function townSky(){const d=new Date(),h=TOWN.hour!=null?TOWN.hour:d.getHours()+d.getMinutes()/60;let i=0;while(i<SKY.length-2&&SKY[i+1][0]<=h)i++;return mix(SKY[i][1],SKY[i+1][1],Math.round((h-SKY[i][0])/(SKY[i+1][0]-SKY[i][0])*30)/30)}
function townLight(cx,cy){if(LOW)return;const s=.25,lw=Math.max(8,Math.ceil(W*s)),lh=Math.max(8,Math.ceil(H*s));if(!LMC||LMC.width!==lw||LMC.height!==lh){LMC=mkCanvas(lw,lh);LMG=LMC.getContext('2d')}const g=LMG,k=Z*s,T=TOWN;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;const sky=townSky(),rgb=hexRGB(sky),nk=clamp((.95-(rgb[0]*.3+rgb[1]*.59+rgb[2]*.11)/255)/.36,0,1);T.nk=nk;g.fillStyle=sky;g.fillRect(0,0,lw,lh);g.setTransform(k,0,0,k,lw/2-cx*k,lh/2-cy*k);g.globalCompositeOperation='lighter';
 const L=(x,y,r,c,a)=>{g.globalAlpha=a;g.drawImage(lightTex(c),x-r,y-r,r*2,r*2)};L(T.x,T.y-14,130,'#ffeedd',.12+.2*nk);L(0,-8.8*TT,170,'#b060ff',.3+.4*nk);for(const c of VISC)for(const q of c.gl)L(q[0],q[1],q[2]*(1+.45*nk),q[3],.08+.5*nk);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalCompositeOperation='multiply';ctx.imageSmoothingEnabled=true;ctx.drawImage(LMC,0,0,W,H);ctx.restore()}
const PORX=0,PORY=-9.1*TT;
function drawTPortal(){const t=TOWN.t,r=DECS.portal[Math.floor(t*9)%DECS.portal.length],S=qk(1.35)*PX;add(1);glow(PORX,PORY-44,100+Math.sin(t*2.4)*8,'#a04aff',.7);ell(PORX,PORY+4,.42,()=>{ringGlow(0,0,50,'#d090ff',.8,3)});add(0);ctx.imageSmoothingEnabled=false;ctx.drawImage(IMG.d,r[0],r[1],r[2],r[3],PORX-r[2]*S/2,PORY-r[3]*S,r[2]*S,r[3]*S)}
const LAMPC=['#ff5a5a','#ffd84a','#6ab8ff','#7aff8a','#ff9ae0'];
function drawTDeco(d){const T=TOWN;
 if(d.n==='arvnat'){drawDeco(d,T.y+10<d.y&&T.y>d.y-d.h+20&&Math.abs(T.x-d.x)<d.w*.5?.45:null);add(1);for(let i=0;i<20;i++){const v=((i*7)%20)/20,w=.08+v*.36,x=d.x+Math.sin(i*2.7)*d.w*w,y=d.y-d.h*(.86-v*.72);glow(x,y,8,LAMPC[i%5],.25+.6*Math.max(0,Math.sin(T.t*2.2+i*1.9)),true)}glow(d.x,d.y-d.h+16,34+Math.sin(T.t*2)*4,'#ffe27a',.7);add(0);return}
 drawDeco(d,T.y+10<d.y&&T.y>d.y-d.h+20&&Math.abs(T.x-d.x)<d.w*.5?.45:null)}
const drawNpc=n=>{shadow(n.x*TT,n.y*TT+15,16);drawActor('npc_'+n.id,n.A||(n.A={x:n.x*TT,y:n.y*TT,mdir:0,face:1,anim:0,moving:false}))};
const folkSpr=a=>{const f=a.D,n=heroSpr(f.cls,f.job);return f.hat?hatVar(n,f.hat):n};
const drawFolk=a=>{shadow(a.x,a.y+15,16);if(a.D.cls==='filosofo')filFumo(a.x,a.y+15,1,TOWN.t,1);drawActor(folkSpr(a),a)};
const drawMe=()=>{const T=TOWN;add(1);glow(T.x,T.y-4,54,CLASSES[save.sel].cor,.25);add(0);shadow(T.x,T.y+15,17);if(save.sel==='filosofo')filFumo(T.x,T.y+15,1,T.t,0);const q={x:T.x,y:T.y,ren:renDe(save.sel)};renAura(q,T.y+15,0);drawActor(heroVis(save.sel,''),T);renAura(q,T.y+15,1)};
function drawTown(dt){const T=TOWN;updTown(dt);const bx=Math.max(0,14.9*TT-VW),y0=-17.6*TT+VH,y1=21*TT-VH,cx=clamp(T.x,-bx,bx),cy=y0<y1?clamp(T.y-14,y0,y1):T.y-14;beginWorld(cx,cy);drawGround(TMAP,cx,cy);drawDecoGlows();
 RLIST.length=0;RN=0;const on=(x,y)=>Math.abs(x-cx)<VW+70&&Math.abs(y-cy)<VH+90;for(const n of NPCS)if(on(n.x*TT,n.y*TT))rnode(n.y*TT,drawNpc,n);for(const a of TFOLK)if(on(a.x,a.y))rnode(a.y,drawFolk,a);for(const P of T.pets)rnode(P.y,drawPet,P);for(const P of T.pen)if(on(P.x,P.y))rnode(P.y,drawPet,P);rnode(T.y,drawMe,null);rnode(PORY,drawTPortal,null);vilNos();
 TALL.length=0;tallNear(cx,cy,TALL);for(const d of TALL)rnode(d.y,drawTDeco,d);RLIST.sort(byY);for(const n of RLIST)n.f(n.o);
 townLight(cx,cy);vilAr();vilFogos(cx,cy,dt);updAmb(dt,cx,cy,TMAP);drawAmb(TMAP);
 for(const a of TFOLK)if(on(a.x,a.y))tag(a.D.n,a.x,a.y+29,'#d8e4ff',9.5);tag(CLASSES[save.sel].nome,T.x,T.y+30,'#9fffb0',10.5);{const t=maeTit(save.sel,maeUs(save.sel).t);if(t)tag(t,T.x,T.y+41,'#ffe08a',9.5)}
 for(const n of NPCS){const x=n.x*TT,y=n.y*TT;if(!on(x,y))continue;tag(n.n,x,y+30,'#ffe08a',11);const b=Math.sin(T.t*2.6+n.x)*2.5,q=n.bd&&n.bd()>0,iy=y-(SPR['npc_'+n.id].h*PX)-19+b;ctx.imageSmoothingEnabled=true;ctx.drawImage(icon(n.ic),x-13,iy-13,26,26);vilMarca(n,x,iy);if(q){ctx.fillStyle='#ff3a4a';ctx.beginPath();ctx.arc(x+13,iy-11,6.5,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();tag('!',x+13,iy-7,'#fff',10)}}
 for(const c of T.chat)say(c.t,c.a.x,c.a.y+15-SPR[folkSpr(c.a)].h*PX-12,Math.min(1,c.l*3,(c.m-c.l)*6),cx);
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(vigTex(TMAP),0,0,W,H);if(!openAny()){if(T.t<7){const a=Math.min(1,T.t*2,(7-T.t));ctx.globalAlpha=a;hudText(PCK?'Ande com WASD, as setas ou o mouse':'Arraste para andar',W/2,H-104,16,'#ffffff','center');hudText('Chegue perto de alguém para conversar',W/2,H-84,13,'#bfe6ff','center');ctx.globalAlpha=1}drawJoy()}
 if(T.t<3.2){const a=Math.min(1,T.t*1.6,(3.2-T.t)*1.6);ctx.globalAlpha=a;hudText('Vila de Yngvar',W/2,H*.27,34,'#ffe08a','center');ctx.globalAlpha=1}if(T.fade>0){ctx.fillStyle='rgba(6,8,22,'+T.fade+')';ctx.fillRect(0,0,W,H)}}
