// ================= HOSPITAL, SHOPPING MALL AND THRONE: ground =================
// Their places in the terrain tables, right before the village: HOSP 15, MALL 16, TRONO 17. The first two are made of rooms (salaChunk, in lugares.js).
let RGLZ=1;// light of the hospital: 1 on, 0 off (src/regras.js moves it)
TER.push({base:'hosa',l1:null,l2:null,t1:9,t2:9,liq:null,pf:()=>false},{base:'shpa',l1:null,l2:null,t1:9,t2:9,liq:null,pf:()=>false},
 // throne: black slabs, red carpets that cross, and lava far from them · sec: where there is never lava · nb: the carpet does not follow the shore
 {base:'obsi',l1:'tapinf',l2:'lava',t1:9,t2:.34,liq:'lava',nb:1,pg:(i,j)=>av(i,30)<5||av(j,26)<4?1:0,sec:(i,j)=>av(i+2,30)<9||av(j+2,26)<8});
MAPVIS.push({vig:'#04080e',amb:'#c8f4ee',sh:'rgba(6,12,20,.5)'},{vig:'#0c0420',amb:'#ffc8ec',sh:'rgba(20,8,40,.46)'},{vig:'#1c0206',amb:'#ffb070',sh:'rgba(14,2,6,.55)'});
DM.push({},{},{any:1,t:W_({trpil0:2,trpil1:1.2,trpil2:1.2,trest0:.9,trest1:.9,trest2:.8,trest3:.8,trest4:.6,trpon0:2,trpon1:2,trpon2:2,trbra:1.8,trban:1.2,trjau:.9,ro0:.8,ro2:.8}),g:W_({}),d:W_({trcra:1.2,ro9:2.4,ro5:1.6,ossos:.5,rv9:1.2,rv5:.8}),w:W_({}),r:W_({ro3:1,ro6:1}),s:['trono','trjau','trest1'],nt:2.2,ng:6});
LMK.push([],[],[[['trono',0,26],['trbra',-46,40],['trbra',46,40],['trban',-78,14],['trban',78,14],['trest1',-106,62],['trest3',106,62],['trcra',0,70]],[['trest0',0,10],['trpil0',-62,-4],['trpil0',62,-4],['trpil0',-62,66],['trpil0',62,66],['trbra',-32,62],['trbra',32,62]],[['trjau',-60,0],['trjau',0,-16],['trjau',60,0],['trpon0',-96,40],['trpon1',98,40],['trcra',-26,48],['trcra',34,54]],[['trpon0',-50,0],['trpon2',50,4],['trest2',0,-10],['trbra',0,56],['trban',-84,40],['trban',84,40]]]);
AMBK.push({n:30,c:['#d8ece8','#a8c4c4','#ffffff'],vx:[-5,5],vy:[-4,7],s:[1,1],tw:1},{n:30,c:['#ff9ad8','#8ae0ff','#ffe08a','#ffffff'],vx:[-6,6],vy:[-12,-3],s:[1,2],tw:1},{n:54,c:['#ffb040','#ff5a1a','#ffe08a','#8a2a2a'],vx:[-10,16],vy:[-60,-22],s:[1,2],tw:1});
MIST[HOSP]=['#8ab8b8',.1];MIST[TRONO]=['#c03a2a',.1];
AMBF.splice(HOSP,0,()=>mix('#171c34','#9fb0c6',RGLZ),()=>'#8d80b8',()=>'#b48480');PLL.splice(HOSP,0,.85,.6,.75);
DUST[MENTE]=DUST[MENTE]||'#b8a0e0';DUST[HOSP]='#b8c8c8';DUST[MALL]='#d8cce8';DUST[TRONO]='#7a5054';
Object.assign(DGLOW,{hsluz:['#fff4d0',104,-56],hsop:['#fffbe0',84,-72],hspj:['#96dcff',64,-66],hsmon:['#8affc8',30,-24],shm0:['#ff5aaa',110,-70],shm1:['#5ae678',110,-70],shm2:['#ffb046',110,-70],shm3:['#ff7850',110,-70],shm5:['#78aaff',110,-70],shm6:['#ffe06e',110,-70],shvend:['#ffe0b0',46,-40],shvend1:['#a0e0ff',46,-40],sharc0:['#50dcff',50,-38],sharc1:['#ffd250',50,-38],shtot:['#6eceff',56,-40],trbra:['#ff5a3a',70,-34],trono:['#ffa040',84,-84]});
Object.assign(DANIM,{shesc:7,trbra:8});
// ----- rooms -----
// each one says: f floor, ck checkered, w the two walls, I furniture [name,x,y of the feet], R things flat on the floor; art pixels from the corner of the room
function hospSala(rx,ry){const h=hsh(rx*151+WSEED*5+3,ry*233+17),k=!rx&&!ry?'r':'eecnrwce'[(h>>>3)%8],dl=(h>>>6)&1,fo=dl?424:88,po=dl?88:424,s=dl?-1:1,q=(h>>>9)&7,I=[],R=[],c=k==='n'?'hspm':q&1?'hspj':'hspq',w=dl?['hspd',c]:[c,'hspd'];
 if(k==='e'){I.push(['hscama',fo-56,208],['hssoro',fo-20,196],['hscamab',fo+14,208],['hssoro',fo+50,196],[q&2?'hscama':'hscamab',po+36*s,316],['hsbio2',po-32*s,250],['hsluz',po+66,142],['hsarm1',po-34,118]);R.push(['hssang'+(q&3),fo+16,258],['hsvid',po-10,292],['hsrast',256,300])}
 else if(k==='c'){I.push(['hsop',fo,232],['hstray',fo+62*s,240],['hssoro',fo-56*s,222],['hsluz',fo-62,140],['hsarm',po-44,118],['hsbio',po+56,136],['hssaco',po,300]);R.push(['hssang'+(q&3),fo+6,262],['hssang'+(q+1&3),fo-40,290],['hsralo',fo+34*s,274],['hsrast',po-20,210])}
 else if(k==='n'){I.push(['hssaco',fo-40,232],['hssaco',fo+34,232],['hsluz',po-62,140],['hsarm',po+44,118],['hstray',po-6,214],['hssaco',po+10,312]);R.push(['hsralo',fo,266],['hsralo',po-44,250],['hssang'+(q&3),po+46,232])}
 else if(k==='r'){I.push(['hsbal',fo,216],['hsmon',fo,150],['hsban',po-6,204],['hsban',po-6,300],['hsagua',po+66,136],['hslixo',fo+76*s,130],['hscade',256+60*s,318]);R.push(['hspap0',fo+40,246],['hspap2',po-50,236],['hspap3',230,214],['hssang'+(q&3),po+50,258])}
 else{I.push(['hsarm1',fo-32,118],['hsarm',fo+54,118],['hscopi',po-40,136],['hscade',po+34,214],['hscade',fo-30,288],['hsban',po+10,310],['hsluz',fo+66*s,196]);R.push(['hspap1',fo,214],['hspap2',fo+46,250],['hspap0',po-20,250],['hsvid',po+50,240],['hssang'+(q&3),240,290])}
 return{f:{e:'hosa',c:'hosc',n:'hosn',r:'hosb',w:'hosb'}[k],ck:k==='e'||k==='c',w,I,R}}
function shopSala(rx,ry){const h=hsh(rx*163+WSEED*3+11,ry*211+29),k=!rx&&!ry?'p':'lapcelpk'[(h>>>3)%8],q=(h>>>7)&7,a=(h>>>10)%7,b=(a+1+(h>>>14)%5)%7,m=(h>>>17)&1,fo=m?424:88,po=m?88:424,s=m?-1:1,I=[],R=[];
 if(k==='p')I.push(['shfonte',fo+10*s,300],['shban',po,214],['shban',po,316],['shpla1',po-64,162],['shpla1',po+66,162],['shtot',fo-66,150],['shcarr',fo+84*s,214]);
 else if(k==='l')I.push(['shman0',fo-60,196],['shman1',fo-18,190],['shman3',fo+22,196],['shman0',fo+62,204],['sharar',po-34,196],['sharar',po+44,222],['shcxa',po,306],['shman2',fo+6,304],['shpla',fo-70,300]);
 else if(k==='a')I.push(['sharc0',fo-62,176],['sharc1',fo-22,176],['sharc0',fo+18,176],['sharc1',fo+58,176],['sharc1',po-40,262],['sharc0',po,262],['sharc1',po+40,262],['shvend',po+68,150],['shpla1',fo,302]);
 else if(k==='c')I.push(['shqui',fo,228],['shqui1',po,228],['apmesa',fo-30,322],['apmesa',po+24,322],['shvend1',fo-76,146],['shpla',po+72,146]);
 else if(k==='e')I.push(['shesc',fo,262],['shtot',fo+78*s,206],['shcarr3',po-20,210],['shban',po+10,300],['shpla1',po+70,160],['shvend',po-66,150]);
 else I.push(['shvend',fo-62,158],['shvend1',fo-18,158],['shvend',fo+26,158],['shcarr3',po-24,214],['shcarr',po+50,246],['shban',fo,292],['shpla',po-66,302],['shman1',po+10,316]);
 return{f:k==='l'?(q&1?'shro':'shma'):k==='a'?'shaz':'shpa',ck:!(k==='l'&&!(q&1)),w:['shm'+a,'shm'+b],I,R}}
const SALP={[HOSP]:{s:hospSala,v:'hspv',c:['#28343a','#96aaac']},[MALL]:{s:shopSala,v:'shpv',c:['#140e22','#8070a8']}};
function salaChunk(mi,cx,cy,cn,g){const P=SALP[mi],X0=cx*CPX,Y0=cy*CPX,tall=[],gl=[],r0=Math.floor((X0-APX)/APW),q0=Math.floor((Y0-APY)/APH),q1=Math.floor((Y0+CPX-1-APY)/APH),R=srand(hsh(cx*7+mi*1001+WSEED,cy*13+5));R();R();
 const flat=(n,x,y)=>{const f=DECS[n]&&DECS[n][0];if(f)g.drawImage(IMG.d,f[0],f[1],f[2],f[3],Math.round(x-f[2]/2)-X0,Math.round(y-f[3]/2)-Y0,f[2],f[3])};
 const put=(n,x,y,s)=>{const f=DECS[n]&&DECS[n][0];if(!f)return;if(s){g.fillStyle=MAPVIS[mi].sh;g.beginPath();g.ellipse(x-X0,y-2-Y0,Math.min(56,f[2]*.5),6,0,0,7);g.fill()}
  if(x<X0||x>=X0+CPX||y<Y0||y>=Y0+CPX)return;const q=DGLOW[n];if(q)gl.push([x*PX,y*PX+q[2]*.9,q[1],q[0]]);tall.push({n,x:x*PX,y:y*PX,w:f[2]*PX,h:f[3]*PX,sw:0,ph:R()*6,an:DANIM[n]||0,gl:q||null})};
 if(IMG.t)for(let y=0;y<CH;y++)for(let x=0;x<CH;x++){const ax=X0+x*32,ay=Y0+y*32,S=P.s(Math.floor((ax-APX)/APW),Math.floor((ay-APY)/APH)),f=TERS[S.fl?S.fl(av(ax-APX,APW),av(ay-APY,APH)):S.f].f,u=Math.pow(R(),2.4),q=S.ck?f[Math.floor(u*f.length/2)*2+(ax/32+ay/32&1)]:f[Math.floor(u*f.length)];g.drawImage(IMG.t,(q&15)*32,(q>>4)*32,32,32,x*32,y*32,32,32)}
 const[c1,c2]=P.c;for(let q=q0-1;q<=q1+1;q++)for(let r=r0-1;r<=r0+1;r++){const ox=APX+r*APW,oy=APY+q*APH,S=P.s(r,q),x=ox-X0,y=oy-Y0;
  g.fillStyle=c1;g.fillRect(x+176,y-3,160,6);g.fillRect(x-3,y+246,6,106);g.fillStyle=c2;g.fillRect(x+176,y-2,160,2);g.fillRect(x-2,y+246,2,106);
  for(const[a,b]of[[0,176],[336,176]]){const s=g.createLinearGradient(0,y+96,0,y+118);s.addColorStop(0,'rgba(10,8,24,.5)');s.addColorStop(1,'rgba(10,8,24,0)');g.fillStyle=s;g.fillRect(x+a,y+96,b,22)}
  {const s=g.createLinearGradient(x+7,0,x+25,0);s.addColorStop(0,'rgba(10,8,24,.42)');s.addColorStop(1,'rgba(10,8,24,0)');g.fillStyle=s;g.fillRect(x+7,y+96,18,150)}
  for(const[n,a,b]of S.R)flat(n,ox+a,oy+b);put(S.w[0],ox+88,oy+96);put(S.w[1],ox+424,oy+96);put(P.v,ox,oy+246);for(const[n,a,b]of S.I)put(n,ox+a,oy+b,1)}
 return{c:cn,tall,gl,wat:[],x:cx*CW,y:cy*CW}}
