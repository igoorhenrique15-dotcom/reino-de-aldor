// ================= THE LOCKED FLAT =================
// A flat that never ends: rooms of 16 x 11 tiles, one after the other, and every door has a chain on it. aptoSala says what each room is; the drawing of the floor, walls and furniture comes from there.
MAPS.push({nome:'Apartamento Trancado',song:20,esp:1,id:APTO,d:'Sala, quarto, cozinha, sala de novo... E todas as portas com cadeado. Tem alguém preso aqui dentro.',en:[['mosquito',0],['aranha',40],['morcego',110],['fantasma',190],['drone',280],['olho',380],['espantalho',480],['armadura',590],['vampira',700]],bosses:['b_aranha','b_mimico','b_banshee','b_cavaleiro','b_olho','casal'],sec:'s_ceifador'});
praForca();
const APW=512,APH=352,APX=-256,APY=-192;// size of a room and corner of the first one, in art pixels
function aptoSala(rx,ry){const h=hsh(rx*131+WSEED*7+5,ry*217+31),k=!rx&&!ry?'s':'sqce'[(h>>>3)%4],dl=(h>>>6)&1,v=(h>>>9)%2?'j':'q';
 const fo=dl?424:88,po=dl?88:424,c=(h>>>12)%3,I=[],R=[];// fo: middle of the wall with the furniture · po: middle of the wall with the door
 if(k==='s'){R.push(['aptap'+(h>>>15&1?3:0),fo,208]);I.push(['aptv',fo,122],['apsofb'+c,fo,276],['aplamp0',fo+(dl?70:-70),128],['applan1',fo+(dl?-64:64),126],['apsofa'+(c+1)%4,po,250],['aprel',po+56,112])}
 else if(k==='q'){R.push(['aptap1',fo,214]);I.push(['apcama'+(c&1),fo,196],['apcria',fo-52,126],['apcria',fo+52,126],['apcomo',po+(dl?-54:54),118],['apesp',po+(dl?52:-52),124],['appol0',po,262])}
 else if(k==='c'){I.push(['appia',fo-14,120],['apgela',fo+68,118],['apmesa',po,262],['aplixo',po-52,112],['applan',po+54,118],['apcab',fo+(dl?-20:20),300])}
 else{R.push(['aptap2',fo,230]);I.push(['apcab',fo-34,112],['apcab1',fo+34,112],['apescr',fo+4,236],['apcad',fo-6,262],['aplamp2',po+52,124],['applan1',po-54,124],['apsofa'+(c+1)%4,po,254])}
 return{k,po,w:dl?['d',v]:[v,'d'],I,R}}
// the nearest door, in world units
function aptoPorta(x,y){const r0=Math.floor((x/PX-APX)/APW),q0=Math.floor((y/PX-APY)/APH);let b=null,bd=1e9;for(let r=r0-1;r<=r0+1;r++)for(let q=q0-1;q<=q0+1;q++){const dx=(APX+r*APW+aptoSala(r,q).po)*PX,dy=(APY+q*APH+96)*PX,d=Math.hypot(dx-x,(dy-y)*1.3);if(d<bd){bd=d;b={x:dx,y:dy}}}return b}
const APF={s:'apma',q:'apmb',c:'apaz',e:'apmc'};
function aptoChunk(cx,cy,cn,g){const X0=cx*CPX,Y0=cy*CPX,tall=[],gl=[],r0=Math.floor((X0-APX)/APW),q0=Math.floor((Y0-APY)/APH),q1=Math.floor((Y0+CPX-1-APY)/APH),R=srand(hsh(cx*7+APTO*1001+WSEED,cy*13+5));R();R();
 const flat=(n,x,y)=>{const f=DECS[n][0];g.drawImage(IMG.d,f[0],f[1],f[2],f[3],Math.round(x-f[2]/2)-X0,Math.round(y-f[3]/2)-Y0,f[2],f[3])};
 const put=(n,x,y,s)=>{const f=DECS[n]&&DECS[n][0];if(!f)return;if(s){g.fillStyle='rgba(16,8,20,.36)';g.beginPath();g.ellipse(x-X0,y-2-Y0,Math.min(56,f[2]*.52),6,0,0,7);g.fill()}
  if(x<X0||x>=X0+CPX||y<Y0||y>=Y0+CPX)return;const q=DGLOW[n];if(q)gl.push([x*PX,y*PX+q[2]*.9,q[1],q[0]]);tall.push({n,x:x*PX,y:y*PX,w:f[2]*PX,h:f[3]*PX,sw:0,ph:R()*6,an:DANIM[n]||0,gl:q||null})};
 // floors
 if(IMG.t)for(let y=0;y<CH;y++)for(let x=0;x<CH;x++){const ax=X0+x*32,ay=Y0+y*32,S=aptoSala(Math.floor((ax-APX)/APW),Math.floor((ay-APY)/APH)),i=ax/32,j=ay/32,f=TERS[APF[S.k]].f,q=S.k==='c'?f[(i+j)&1]:f[Math.floor(R()*f.length)];g.drawImage(IMG.t,(q&15)*32,(q>>4)*32,32,32,x*32,y*32,32,32)}
 for(let q=q0-1;q<=q1+1;q++)for(let r=r0-1;r<=r0+1;r++){const ox=APX+r*APW,oy=APY+q*APH,S=aptoSala(r,q),x=ox-X0,y=oy-Y0;
  // sills between the rooms, and the shade at the foot of the walls
  g.fillStyle='#3a2226';g.fillRect(x+176,y-3,160,6);g.fillStyle='#8a5a44';g.fillRect(x+176,y-2,160,2);g.fillStyle='#3a2226';g.fillRect(x-3,y+246,6,106);g.fillStyle='#8a5a44';g.fillRect(x-2,y+246,2,106);
  for(const[a,b]of[[0,176],[336,176]]){const s=g.createLinearGradient(0,y+96,0,y+118);s.addColorStop(0,'rgba(16,8,24,.5)');s.addColorStop(1,'rgba(16,8,24,0)');g.fillStyle=s;g.fillRect(x+a,y+96,b,22)}
  {const s=g.createLinearGradient(x+7,0,x+25,0);s.addColorStop(0,'rgba(16,8,24,.42)');s.addColorStop(1,'rgba(16,8,24,0)');g.fillStyle=s;g.fillRect(x+7,y+96,18,150)}
  for(const[n,a,b]of S.R)flat(n,ox+a,oy+b);
  put('ap'+S.k+S.w[0],ox+88,oy+96);put('ap'+S.k+S.w[1],ox+424,oy+96);put('apv',ox,oy+246);for(const[n,a,b]of S.I)put(n,ox+a,oy+b,1)}
 return{c:cn,tall,gl,wat:[],x:cx*CW,y:cy*CW}}
