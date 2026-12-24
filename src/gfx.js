// ================= GFX: utils =================
const OUT='#1a1230';
function hexRGB(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255]}
const RGBC={};
function rgba(h,a){let c=RGBC[h];if(!c)c=RGBC[h]=hexRGB(h);return'rgba('+c[0]+','+c[1]+','+c[2]+','+(a<0?0:a>1?1:a)+')'}
function mix(h1,h2,t){const a=hexRGB(h1),b=hexRGB(h2);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function lighten(h,t){return mix(h,'#ffffff',t)}
function darken(h,t){return mix(h,'#000000',t)}
function srand(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function hsh(x,y){let h=(x*73856093)^(y*19349663);h=Math.imul(h^(h>>>13),1274126177);return(h^(h>>>16))>>>0}
function add(on){ctx.globalCompositeOperation=on?'lighter':'source-over'}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function mkCanvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
const GLOWC={};
function glowTex(col,core){const k=col+(core?'1':'0');let c=GLOWC[k];if(c)return c;c=mkCanvas(64,64);const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
 if(core){gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.16,rgba(col,1));gr.addColorStop(.42,rgba(col,.38));gr.addColorStop(1,rgba(col,0))}
 else{gr.addColorStop(0,rgba(col,.7));gr.addColorStop(.45,rgba(col,.25));gr.addColorStop(1,rgba(col,0))}
 g.fillStyle=gr;g.fillRect(0,0,64,64);return GLOWC[k]=c}
function glow(x,y,r,col,a,core){if(r<=0||a<=0)return;ctx.imageSmoothingEnabled=true;ctx.globalAlpha=a>1?1:a;ctx.drawImage(glowTex(col,core),x-r,y-r,r*2,r*2);ctx.globalAlpha=1}
function ringGlow(x,y,R,col,a,w){if(R<=0||a<=0)return;for(const[c,lw,al]of[[col,w*2.2,.22],[col,w,.6],['#ffffff',Math.max(1,w*.3),.95]]){ctx.strokeStyle=rgba(c,al*a);ctx.lineWidth=lw;ctx.beginPath();ctx.arc(x,y,R,0,6.2832);ctx.stroke()}}
let SHADOW=null;
function shadowTex(){if(SHADOW)return SHADOW;const c=mkCanvas(64,32),g=c.getContext('2d'),gr=g.createRadialGradient(32,16,0,32,16,32);gr.addColorStop(0,'rgba(5,5,20,.55)');gr.addColorStop(.6,'rgba(5,5,20,.3)');gr.addColorStop(1,'rgba(5,5,20,0)');g.setTransform(1,0,0,.5,0,0);g.fillStyle=gr;g.fillRect(0,0,64,64);return SHADOW=c}
function shadow(x,y,w){ctx.imageSmoothingEnabled=true;ctx.drawImage(shadowTex(),x-w,y-w*.45,w*2,w*.9)}

// ================= MAPS: ground, deco, ambience =================
const MAPVIS=[
 {g0:'#25493f',g1:'#336b5a',g2:'#183129',amb:'#d8ff7a',vig:'#03100c',fog:'#2a6a5a'},
 {g0:'#5a3c27',g1:'#80583a',g2:'#3a2414',amb:'#ffb35a',vig:'#140803',fog:'#7a4a2a'},
 {g0:'#322d4e',g1:'#474074',g2:'#1d1934',amb:'#c08bff',vig:'#06041a',fog:'#4a3a8a'},
 {g0:'#a9c2da',g1:'#cfe0f0',g2:'#8aa6c6',amb:'#ffffff',vig:'#0a1830',fog:'#a0c8e8'}];
const GROUND=[],GPAT=[];
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function groundTex(mi){if(GROUND[mi])return GROUND[mi];const V=MAPVIS[mi],S=256,c=mkCanvas(S,S),g=c.getContext('2d'),R=srand(mi*91+5);
 const f=new Float32Array(S*S),bl=[];for(let i=0;i<46;i++)bl.push([R()*S,R()*S,18+R()*46,(R()<.5?-1:1)*(.5+R()*.6)]);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){let v=0;for(const b of bl){let dx=Math.abs(x-b[0]),dy=Math.abs(y-b[1]);if(dx>S/2)dx=S-dx;if(dy>S/2)dy=S-dy;const d2=(dx*dx+dy*dy)/(b[2]*b[2]);if(d2<1)v+=b[3]*(1-d2)*(1-d2)}f[y*S+x]=v}
 const cols=[hexRGB(V.g2),hexRGB(V.g0),hexRGB(V.g1)],img=g.createImageData(S,S),d=img.data;
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const t=f[y*S+x]*.62+(BAYER[(x&3)+(y&3)*4]/16-.5)*.22,l=t<-.25?0:t>.25?2:1,q=cols[l],i=(y*S+x)*4;d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}
 g.putImageData(img,0,0);const P=(x,y,col)=>{g.fillStyle=col;g.fillRect(((x%S)+S)%S,((y%S)+S)%S,1,1)};
 if(mi===0){const gl=['#3f8f66','#58b07a','#2a6a4c'];for(let i=0;i<240;i++){const x=Math.floor(R()*S),y=Math.floor(R()*S),c2=gl[Math.floor(R()*3)];P(x,y,c2);P(x-1,y-1,c2);P(x+1,y-1,c2);if(R()<.5)P(x,y-2,c2)}
  for(let i=0;i<26;i++){const x=Math.floor(R()*S),y=Math.floor(R()*S),c2=['#fff6a0','#ffb3e0','#c8f0ff','#ffffff'][Math.floor(R()*4)];P(x,y,c2);if(R()<.4){P(x+1,y,c2);P(x,y+1,'#2a6a4c')}}
  for(let i=0;i<40;i++){const x=Math.floor(R()*S),y=Math.floor(R()*S);P(x,y,'#7f8a8a');P(x+1,y,'#5f6a6a');P(x,y-1,'#a9b2b2')}}
 else if(mi===1){for(let i=0;i<90;i++){const x=Math.floor(R()*S),y=Math.floor(R()*S),w=8+Math.floor(R()*16);for(let k=0;k<w;k++){const yy=y-Math.round(Math.sin(k/w*Math.PI)*2);P(x+k,yy,'#8a6440');P(x+k,yy+1,'#2e1d10')}}
  for(let i=0;i<110;i++){const x=Math.floor(R()*S),y=Math.floor(R()*S);P(x,y,R()<.5?'#2a170a':'#a07a48')}}
 else if(mi===3){for(let i=0;i<70;i++){let x=Math.floor(R()*S),y=Math.floor(R()*S);const L=6+Math.floor(R()*10);for(let k=0;k<L;k++){P(x,y,'#e8f6ff');P(x,y+1,'#7f9cc0');x++;if(R()<.35)y+=R()<.5?1:-1}}
  for(let i=0;i<160;i++){const x=Math.floor(R()*S),y=Math.floor(R()*S);P(x,y,'#ffffff');if(R()<.3){P(x+1,y,'#dff2ff');P(x,y+1,'#dff2ff')}}
  for(let i=0;i<34;i++){const x=Math.floor(R()*S),y=Math.floor(R()*S);P(x,y,'#5a7090');P(x+1,y,'#6f86a6');P(x,y-1,'#ffffff')}}
 else{const T=16;g.fillStyle='#100d1e';for(let y=0;y<S;y+=T){const off=((y/T)%2)?T/2:0;g.fillRect(0,y,S,1);for(let x=0;x<S;x+=T)g.fillRect((x+off)%S,y,1,T)}
  g.fillStyle='rgba(140,128,210,.35)';for(let y=0;y<S;y+=T){const off=((y/T)%2)?T/2:0;g.fillRect(0,y+1,S,1);for(let x=0;x<S;x+=T)g.fillRect((x+off+1)%S,y+1,1,T-1)}
  for(let i=0;i<40;i++){let x=Math.floor(R()*S),y=Math.floor(R()*S);for(let k=0;k<6;k++){P(x,y,'#0c0a18');x+=R()<.5?1:0;y+=R()<.5?1:-1;x+=R()<.3?1:0}}
  for(let i=0;i<60;i++){const x=Math.floor(R()*S),y=Math.floor(R()*S);P(x,y,'#6a4ab0');if(R()<.5)P(x+1,y,'#4a3a80')}}
 return GROUND[mi]=c}
function groundPat(mi){if(!GPAT[mi]){const p=cv.getContext('2d').createPattern(groundTex(mi),'repeat');try{p.setTransform(new DOMMatrix().scale(2))}catch(e){}GPAT[mi]=p}return GPAT[mi]}

function sfill(col,y0,y1,ol){const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,lighten(col,.3));g.addColorStop(1,darken(col,.35));ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=ol||darken(col,.7);ctx.stroke()}
const DECODEF=[
 [ // campos
  {w:110,h:120,ax:55,ay:112,tall:1,draw(){ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(-5,-34);ctx.lineTo(5,-34);ctx.lineTo(8,0);ctx.closePath();sfill('#5a3a24',-34,0);
    for(const[x,y,r,c]of[[-22,-44,24,'#1f5a46'],[22,-46,24,'#1f5a46'],[0,-66,30,'#266a52'],[-12,-58,20,'#2f7a5e'],[14,-62,18,'#2f7a5e']]){ctx.beginPath();ctx.arc(x,y,r,0,7);const g=ctx.createRadialGradient(x-r*.4,y-r*.5,2,x,y,r);g.addColorStop(0,lighten(c,.35));g.addColorStop(1,darken(c,.35));ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#0c241b';ctx.stroke()}
    ctx.strokeStyle='rgba(180,255,200,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-66,26,Math.PI*1.1,Math.PI*1.5);ctx.stroke()}},
  {w:54,h:34,ax:27,ay:30,draw(){for(const[x,y,r]of[[-10,-8,11],[10,-8,11],[0,-15,12]]){ctx.beginPath();ctx.arc(x,y,r,0,7);sfill('#2f7a5a',y-r,y+r,'#0c241b')}ctx.fillStyle='#ff6a8a';for(const[x,y]of[[-6,-12],[7,-6],[2,-19]]){ctx.beginPath();ctx.arc(x,y,2.2,0,7);ctx.fill()}},glow:[[-6,-12,7,'#ff6a8a'],[7,-6,7,'#ff6a8a']]},
  {w:36,h:24,ax:18,ay:20,draw(){ctx.beginPath();ctx.ellipse(0,-7,14,9,0,0,7);sfill('#6a7a8a',-16,2,'#1a2030');ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.ellipse(-4,-11,5,3,0,0,7);ctx.fill()}},
  {w:40,h:30,ax:20,ay:26,draw(){for(const[x,h,s]of[[-8,12,7],[4,16,9],[13,9,5]]){ctx.beginPath();ctx.rect(x-1.6,-h,3.2,h);sfill('#e8ecd8',-h,0,'#3a3a30');ctx.beginPath();ctx.ellipse(x,-h,s,s*.6,0,Math.PI,0);ctx.closePath();sfill('#4ff0e0',-h-s,-h,'#0a4a4a')}},glow:[[-8,-14,12,'#4ff0e0'],[4,-19,15,'#4ff0e0'],[13,-11,9,'#4ff0e0']]},
  {w:30,h:16,ax:15,ay:10,draw(){for(let i=0;i<6;i++){const a=i*1.2;ctx.fillStyle=['#fff6a0','#ffb3e0','#c8f0ff'][i%3];ctx.beginPath();ctx.arc(Math.cos(a)*10,Math.sin(a)*4-4,2.4,0,7);ctx.fill()}},glow:[[0,-4,14,'#fff6a0']]},
 ],
 [ // dunas
  {w:50,h:64,ax:25,ay:60,tall:1,draw(){ctx.beginPath();ctx.roundRect(-7,-56,14,58,7);sfill('#4f9a52',-56,0,'#143a18');ctx.beginPath();ctx.roundRect(-20,-38,10,20,5);sfill('#4f9a52',-38,-18,'#143a18');ctx.beginPath();ctx.roundRect(10,-46,10,20,5);sfill('#4f9a52',-46,-26,'#143a18');ctx.fillStyle='#ff8ac8';ctx.beginPath();ctx.arc(0,-56,4,0,7);ctx.fill()}},
  {w:44,h:28,ax:22,ay:24,draw(){ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(-14,-14);ctx.lineTo(2,-20);ctx.lineTo(16,-10);ctx.lineTo(18,0);ctx.closePath();sfill('#a8764a',-20,0,'#3a200c');ctx.strokeStyle='rgba(255,220,160,.3)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-13,-13);ctx.lineTo(1,-18);ctx.stroke()}},
  {w:40,h:20,ax:20,ay:14,draw(){ctx.beginPath();ctx.ellipse(-2,-4,11,3.5,.25,0,7);sfill('#f4ead0',-8,0,'#4a3a20');ctx.beginPath();ctx.arc(10,-6,5.5,0,7);sfill('#f4ead0',-12,0,'#4a3a20');ctx.fillStyle='#2a1a0a';ctx.beginPath();ctx.arc(8.5,-7,1.4,0,7);ctx.arc(12,-7,1.4,0,7);ctx.fill()}},
  {w:30,h:40,ax:15,ay:36,draw(){for(const[x,h,w]of[[-6,24,6],[3,32,7],[9,18,5]]){ctx.beginPath();ctx.moveTo(x-w,0);ctx.lineTo(x,-h);ctx.lineTo(x+w,0);ctx.closePath();const g=ctx.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,'#ffcf6a');g.addColorStop(.5,'#fff3c0');g.addColorStop(1,'#d08a2a');ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='#5a3000';ctx.stroke()}},glow:[[2,-16,30,'#ffb347']]},
 ],
 [ // cripta (index 2)
  {w:36,h:46,ax:18,ay:42,draw(){ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(-12,-26);ctx.arc(0,-26,12,Math.PI,0);ctx.lineTo(12,0);ctx.closePath();sfill('#7a7898',-38,0,'#14122a');ctx.strokeStyle='#3a3858';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(0,-30);ctx.lineTo(0,-12);ctx.moveTo(-6,-24);ctx.lineTo(6,-24);ctx.stroke()}},
  {w:40,h:74,ax:20,ay:70,tall:1,draw(){ctx.beginPath();ctx.rect(-11,-60,22,60);sfill('#6a6888',-60,0,'#14122a');ctx.beginPath();ctx.rect(-15,-66,30,8);sfill('#8a88a8',-66,-58,'#14122a');ctx.beginPath();ctx.rect(-15,-4,30,6);sfill('#5a5878',-4,2,'#14122a');ctx.strokeStyle='rgba(20,18,40,.6)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-4,-58);ctx.lineTo(-4,-4);ctx.moveTo(4,-58);ctx.lineTo(4,-4);ctx.stroke()}},
  {w:30,h:30,ax:15,ay:26,draw(){for(const[x,h]of[[-7,12],[1,18],[8,9]]){ctx.beginPath();ctx.rect(x-2.4,-h,4.8,h);sfill('#f4ecd8',-h,0,'#3a3020');ctx.fillStyle='#ffd86a';ctx.beginPath();ctx.ellipse(x,-h-4,2.2,4,0,0,7);ctx.fill()}},glow:[[-7,-16,14,'#ffb347',1],[1,-22,16,'#ffb347',1],[8,-13,12,'#ffb347',1]]},
  {w:34,h:44,ax:17,ay:40,draw(){for(const[x,h,w]of[[-7,26,6],[3,36,8],[10,20,5]]){ctx.beginPath();ctx.moveTo(x-w,0);ctx.lineTo(x,-h);ctx.lineTo(x+w,0);ctx.closePath();const g=ctx.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,'#b47bff');g.addColorStop(.5,'#f0dcff');g.addColorStop(1,'#6a3ac0');ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='#2a1050';ctx.stroke()}},glow:[[2,-18,34,'#b47bff']]},
  {w:36,h:24,ax:18,ay:20,draw(){for(const[x,y]of[[-8,-5],[8,-5],[0,-12]]){ctx.beginPath();ctx.arc(x,y,6.5,0,7);sfill('#efe8d8',y-7,y+7,'#3a3020');ctx.fillStyle='#2a1d3a';ctx.beginPath();ctx.arc(x-2,y-1,1.5,0,7);ctx.arc(x+2,y-1,1.5,0,7);ctx.fill()}}},
 ],
 [ // pico congelado
  {w:70,h:110,ax:35,ay:104,tall:1,draw(){ctx.beginPath();ctx.rect(-5,-22,10,22);sfill('#5a3a24',-22,0);
    for(const[y,w,h]of[[-18,32,30],[-40,26,28],[-60,19,26],[-78,12,22]]){ctx.beginPath();ctx.moveTo(-w,y);ctx.lineTo(0,y-h);ctx.lineTo(w,y);ctx.closePath();sfill('#1f5a4a',y-h,y,'#0a2420');ctx.beginPath();ctx.moveTo(-w*.8,y-h*.35);ctx.lineTo(0,y-h);ctx.lineTo(w*.7,y-h*.4);ctx.quadraticCurveTo(w*.2,y-h*.25,-w*.8,y-h*.35);ctx.fillStyle='#f4fbff';ctx.fill()}}},
  {w:40,h:50,ax:20,ay:46,draw(){for(const[x,h,w]of[[-8,30,6],[3,42,8],[11,22,5]]){ctx.beginPath();ctx.moveTo(x-w,0);ctx.lineTo(x,-h);ctx.lineTo(x+w,0);ctx.closePath();const gg=ctx.createLinearGradient(x-w,0,x+w,-h);gg.addColorStop(0,'#3aa0d8');gg.addColorStop(1,'#e8fbff');ctx.fillStyle=gg;ctx.fill();ctx.strokeStyle='#123a5a';ctx.lineWidth=2;ctx.stroke()}},glow:[[3,-24,18,'#7fe6ff']]},
  {w:44,h:28,ax:22,ay:24,draw(){ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(-14,-14);ctx.lineTo(2,-20);ctx.lineTo(16,-10);ctx.lineTo(18,0);ctx.closePath();sfill('#6a7a96',-20,0,'#1a2438');ctx.beginPath();ctx.moveTo(-14,-14);ctx.lineTo(2,-20);ctx.lineTo(16,-10);ctx.quadraticCurveTo(2,-12,-14,-14);ctx.fillStyle='#f4fbff';ctx.fill()}},
  {w:46,h:22,ax:23,ay:16,draw(){ctx.beginPath();ctx.ellipse(0,-5,20,7,0,0,7);const gg=ctx.createLinearGradient(0,-12,0,2);gg.addColorStop(0,'#cfeeff');gg.addColorStop(1,'#6fa8d0');ctx.fillStyle=gg;ctx.fill();ctx.strokeStyle='#2a4a6a';ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-10,-7);ctx.lineTo(-2,-4);ctx.moveTo(4,-8);ctx.lineTo(10,-5);ctx.stroke()}},
  {w:34,h:22,ax:17,ay:18,draw(){for(const[x,y,r]of[[-7,-6,8],[6,-6,9],[0,-11,8]]){ctx.beginPath();ctx.arc(x,y,r,0,7);sfill('#eaf6ff',y-r,y+r,'#5a7898')}}},
 ]];
const DECOC={};
function decoTex(mi,i){const k=mi+'_'+i;let d=DECOC[k];if(d)return d;const D=DECODEF[mi][i],sc=.5,c=mkCanvas(D.w*sc,D.h*sc),g=c.getContext('2d');g.scale(sc,sc);g.translate(D.ax,D.ay);const prev=ctx;swapCtx(g);try{D.draw()}finally{swapCtx(prev)}
 try{const id=g.getImageData(0,0,c.width,c.height),q=id.data;for(let i=0;i<q.length;i+=4){if(q[i+3]<110)q[i+3]=0;else{const a=q[i+3]/255;q[i]=Math.min(255,q[i]/a);q[i+1]=Math.min(255,q[i+1]/a);q[i+2]=Math.min(255,q[i+2]/a);q[i+3]=255}}g.putImageData(id,0,0)}catch(e){}
 d={c,D};DECOC[k]=d;return d}
function decoAt(mi,gx,gy){const h=hsh(gx,gy);if(h%3)return null;const list=DECODEF[mi],i=(h>>>7)%list.length;return{x:gx*120+(h>>>4)%80+20,y:gy*120+(h>>>12)%80+20,i,h}}

let AMB=[];
function updAmb(dt,cx,cy,mi){const n=mi===3?60:30;if(AMB.length!==n||AMB.mi!==mi){AMB=[];AMB.mi=mi;for(let i=0;i<n;i++)AMB.push({x:cx+(Math.random()-.5)*VW*2,y:cy+(Math.random()-.5)*VH*2,vx:(Math.random()-.5)*14+(mi===3?-10:0),vy:mi===3?22+Math.random()*26:-6-Math.random()*14,ph:Math.random()*6})}
 for(const a of AMB){a.x+=a.vx*dt+Math.sin(a.ph)*8*dt;a.y+=a.vy*dt;a.ph+=dt*1.5;if(a.x<cx-VW-30)a.x+=VW*2+60;if(a.x>cx+VW+30)a.x-=VW*2+60;if(a.y<cy-VH-30)a.y+=VH*2+60;if(a.y>cy+VH+30)a.y-=VH*2+60}}
function drawAmb(mi){if(LOW)return;add(1);const col=MAPVIS[mi].amb;for(const a of AMB){const tw=.45+Math.sin(a.ph*2.3)*.35;glow(a.x,a.y,7,col,tw,true)}add(0)}
let VIG=[];
function vigTex(mi){const vk=mi+(LOW?'L':'');if(VIG[vk]&&VIG[vk].W===W&&VIG[vk].H===H)return VIG[vk];const c=mkCanvas(Math.ceil(W/2),Math.ceil(H/2)),g=c.getContext('2d'),r=Math.hypot(W,H)/4,gr=g.createRadialGradient(W/4,H/4,r*.45,W/4,H/4,r*1.05);gr.addColorStop(0,rgba(MAPVIS[mi].vig,0));gr.addColorStop(1,rgba(MAPVIS[mi].vig,LOW?.62:.46));g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);c.W=W;c.H=H;return VIG[vk]=c}

// ================= SPRITES (pixel art) =================
function shadeFill(col,r,ox,oy,ol){ox=ox||0;oy=oy||0;const gr=ctx.createRadialGradient(ox-r*.35,oy-r*.45,r*.05,ox,oy,r*1.25);gr.addColorStop(0,lighten(col,.55));gr.addColorStop(.45,col);gr.addColorStop(1,darken(col,.45));ctx.fillStyle=gr;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=ol||darken(col,.72);ctx.stroke()}
function glowEye(x,y,s,col){const gr=ctx.createRadialGradient(x,y,0,x,y,s*3.2);gr.addColorStop(0,rgba(col,.95));gr.addColorStop(1,rgba(col,0));ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,s*3.2,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,s*.75,0,7);ctx.fill()}
const SPRC={};
function slotPal(col){return{'1':lighten(col,.45),'2':col,'3':darken(col,.42)}}
function bake(name,fr,ov){const key=name+'|'+fr+'|'+(ov||'');let c=SPRC[key];if(c)return c;const d=SPRD[name];if(!d)return null;const rows=d.f[fr%d.f.length].split('|').map(r=>r.indexOf('~')<0?r:r.replace(/(.)~(.)/g,(m,ch,n)=>ch.repeat(parseInt(n,36)))),h=rows.length,w=rows[0].length;
 const pal=Object.assign({},PPAL,d.p,ov?slotPal(ov):null);c=mkCanvas(w,h);const g=c.getContext('2d'),img=g.createImageData(w,h);
 for(let y=0;y<h;y++){const r=rows[y];for(let x=0;x<w;x++){const ch=r[x];if(ch==='.')continue;const col=pal[ch];if(!col)continue;const q=hexRGB(col),i=(y*w+x)*4;img.data[i]=q[0];img.data[i+1]=q[1];img.data[i+2]=q[2];img.data[i+3]=255}}
 g.putImageData(img,0,0);const wc=mkCanvas(w,h),wg=wc.getContext('2d');wg.drawImage(c,0,0);wg.globalCompositeOperation='source-in';wg.fillStyle='#fff';wg.fillRect(0,0,w,h);c.white=wc;SPRC[key]=c;return c}
function snap(v){const k=DPR*Z;return Math.round(v*k)/k}
function blit(c,x,y,S,flip,alpha,white){if(!c)return;const w=c.width*S,h=c.height*S,lx=snap(x-w/2),ty=snap(y-h);ctx.imageSmoothingEnabled=false;if(alpha!=null)ctx.globalAlpha=alpha;
 if(flip){ctx.save();ctx.translate(lx+w,ty);ctx.scale(-1,1);ctx.drawImage(c,0,0,w,h);if(white){ctx.globalAlpha=white;ctx.drawImage(c.white,0,0,w,h)}ctx.restore()}
 else{ctx.drawImage(c,lx,ty,w,h);if(white){ctx.globalAlpha=white;ctx.drawImage(c.white,lx,ty,w,h)}}ctx.globalAlpha=1}
const BGLOW={rei:'#7fff6a',cav:'#a050ff',drag:'#ff5a2a',alfa:'#8ab0ff',colo:'#ff8a3a',lich:'#9a6aff'};
const MANIM={alfa:2.6,colo:1.1,lich:1.3,gota:1.6,abelha:5,cogumelo:2,lobo:3,esqueleto:2.4,golem:1.4,escorpiao:3,cacto:1.6,mumia:2,morcego:4,fantasma:1.4,rei:1.2,cav:1.2,drag:1.6};
const FLIP={alfa:1,lobo:1,escorpiao:1,abelha:1,mumia:1};
const SLOTMON={gota:1,golem:1,escorpiao:1,morcego:1};
function monFrame(k,ph){return Math.floor(ph*(MANIM[k]||2)*2)%2}
// ================= CC0 sprites: "RPG Battle System" by Pixel-boy / Sparklin Labs =================
let RBSI=null;const RBC={};
function rbsLoad(cb){const im=new Image();let done=false;const fin=()=>{if(done)return;done=true;cb()};im.onload=()=>{RBSI=im;fin()};im.onerror=fin;setTimeout(fin,5000);im.src=RBS_IMG}
function rbsFr(name,i,tint){const d=RBS[name];if(!d||!RBSI)return null;const k=name+'|'+i+'|'+(tint||'');let c=RBC[k];if(c)return c;const f=d.f[i%d.f.length];c=mkCanvas(f[2],f[3]);const g=c.getContext('2d');g.drawImage(RBSI,f[0],f[1],f[2],f[3],0,0,f[2],f[3]);
 if(tint){if(tint[0]==='!'){g.globalCompositeOperation='source-atop';g.fillStyle=tint.slice(1);g.fillRect(0,0,f[2],f[3])}else{g.globalCompositeOperation='color';g.fillStyle=tint;g.fillRect(0,0,f[2],f[3]);g.globalCompositeOperation='destination-in';g.drawImage(RBSI,f[0],f[1],f[2],f[3],0,0,f[2],f[3])}}
 const w=mkCanvas(f[2],f[3]),wg=w.getContext('2d');wg.drawImage(c,0,0);wg.globalCompositeOperation='source-in';wg.fillStyle='#fff';wg.fillRect(0,0,f[2],f[3]);c.white=w;c.f=f;RBC[k]=c;return c}
function rbsDraw(name,i,x,y,s,flip,alpha,white,tint){const c=rbsFr(name,i,tint);if(!c)return false;const f=c.f,w=f[2]*s,h=f[3]*s,dx=f[4]*s,dy=f[5]*s;
 ctx.imageSmoothingEnabled=s*DPR*Z<2.4;if(alpha!=null)ctx.globalAlpha=alpha;
 if(flip){ctx.save();ctx.translate(x,y);ctx.scale(-1,1);ctx.drawImage(c,dx,dy,w,h);if(white){ctx.globalAlpha=white;ctx.drawImage(c.white,dx,dy,w,h)}ctx.restore()}
 else{ctx.drawImage(c,x+dx,y+dy,w,h);if(white){ctx.globalAlpha=white;ctx.drawImage(c.white,x+dx,y+dy,w,h)}}ctx.globalAlpha=1;return true}
const RMAP={gota:['slime',.47],abelha:['bat',.32,'#ffd23f'],cogumelo:['mushroom',.38],lobo:['boar',.3],esqueleto:['reptile',.28,'#ded6c4'],golem:['giant',.24],escorpiao:['snake',.5],cacto:['dino',.4,'#5ab85a'],mumia:['mimic',.38],morcego:['bat',.32,'#9a6ad8'],fantasma:['ghost',.48],
 alfa:['boar',.62],rei:['slime',1.3,'#7fe06a'],colo:['giant',.44],cav:['reptile',.66,'#7a62c8'],lich:['ghost',1.25,'#b47bff'],drag:['dragon',.7],
 p_gosmo:['slime',.28,'#ff9ed0'],p_lobinho:['boar',.2],p_morceguinho:['bat',.22,'#b48aff']};
const RTINT={gota:1,golem:1,escorpiao:1,morcego:1};
function mobDraw(k,x,y,ph,col,face,sc,white,alpha){const M=RMAP[k];if(!M||!RBSI||!RBS[M[0]])return false;const d=RBS[M[0]],fr=Math.floor(ph*8)%d.n,tint=(RTINT[k]&&col)?col:(M[2]||null);
 return rbsDraw(M[0],fr,x,y,M[1]*(sc||1),face!==d.face,alpha,white,tint)}
function crown(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(-16,-14);ctx.lineTo(-7,-6);ctx.lineTo(0,-17);ctx.lineTo(7,-6);ctx.lineTo(16,-14);ctx.lineTo(14,0);ctx.closePath();gfl('#fff2a0','#e0a020',-17,0);ctx.fillStyle='#ff4a6a';ctx.beginPath();ctx.arc(0,-5,2.6,0,7);ctx.fill();ctx.restore()}
function drawEnemy(e){const k=e.boss?e.kind:e.type,S=e.boss||e.elite?3:2,useR=RMAP[k]&&RBSI,c=useR?null:bake(k,monFrame(k,e.ph),SLOTMON[k]&&e.col?e.col:null),flip=FLIP[k]&&G&&G.p.x<e.x;
 if(e.elite){add(1);glow(e.x,e.y,e.r*2.4,'#ffb21a',.45+Math.sin(G.t*6)*.12);add(0)}
 if(e.boss){add(1);glow(e.x,e.y,e.r*2.6,BGLOW[e.kind]||'#7fff6a',.35);add(0)}
 if(useR){mobDraw(k,e.x,e.y+e.r*.95,e.ph,e.col,G.p.x<e.x?-1:1,e.elite?1.5:1,e.flash>0?(e.boss?.15:.55):0);if(k==='rei'){const d=RBS.slime;crown(e.x+4,e.y+e.r*.95-d.h*1.3+8,1.15)}}
 else blit(c,e.x,e.y+e.r,S,flip,null,e.flash>0?(e.boss?.15:.55):0);
 if(e.stun>0&&!e.boss){add(1);for(let i=0;i<3;i++){const an=G.t*7+i*2.094;glow(e.x+Math.cos(an)*e.r*.9,e.y-e.r*1.5-6+Math.sin(an)*e.r*.3,5,'#ffe27a',.95,true)}add(0)}
 if(e.slow>0||(e.boss&&e.mode==='tele')){add(1);if(e.slow>0)glow(e.x,e.y,e.r*1.4,'#5fd8ff',.45);if(e.boss&&e.mode==='tele')ringGlow(e.x,e.y,e.r+12,'#ff3a3a',.6+Math.sin(G.t*30)*.4,4);add(0)}
 if(e.elite){const w=e.r*2.2,y=e.y-e.r*1.5-14;ctx.fillStyle='rgba(10,8,25,.8)';ctx.fillRect(e.x-w/2-1,y-1,w+2,6);const g=ctx.createLinearGradient(0,y,0,y+4);g.addColorStop(0,'#ffe08a');g.addColorStop(1,'#e07a10');ctx.fillStyle=g;ctx.fillRect(e.x-w/2,y,w*Math.max(0,e.hp/e.max),4)}}

// ================= HERO =================
const HEROH=64,CASTCOL={lanceiro:['#7fe8d8',16],duelista:['#ffd0e0',14],mago:['#7fd4ff',18],espadachim:['#cfe6ff',16],arqueiro:['#8cff5a',16],novico:['#ffd24a',18]},FDY=[0,1,0,-1,0,-1,0];
function heroKey(cls,job){return 'h_'+cls+(job?'_'+job:'')}
function heroSprite(cls,job,fr){return bake(heroKey(cls,job),fr)}
function drawPlayer(){const p=G.p,col=CLASSES[p.cls].cor,fr=p.cast>0?6:p.moving?2+Math.floor(p.anim/(Math.PI/2))%4:Math.floor(G.t*1.8)%2,bob=FDY[fr]*2;add(1);glow(p.x,p.y+2,54,col,.35);add(0);shadow(p.x,p.y+15,17);
 if(p.rage>0){const ra=Math.min(1,p.rage*2);add(1);glow(p.x,p.y-10,44+Math.sin(G.t*14)*4,'#ff5a2a',.55*ra);ctx.save();ctx.translate(p.x,p.y+12);ctx.scale(1,.35);ringGlow(0,0,24+Math.sin(G.t*9)*3,'#ff8a4a',ra,3);ctx.restore();add(0);if(!LOW&&Math.random()<.35)part({k:'ember',x:p.x+(Math.random()-.5)*26,y:p.y+(Math.random()-.5)*20,vx:(Math.random()-.5)*20,vy:-60-Math.random()*40,life:.5,max:.5,col:'#ff7a3a',r:2.6})}
 const blink=p.inv>0&&Math.floor(p.inv*20)%2,hk=heroKey(p.cls,p.job),hd=RBSI&&RBS[hk];
 if(hd){const sc=HEROH/hd.h,hf=p.cast>0&&hd.c>=0?hd.c:Math.floor(G.t*(p.moving?11:6))%hd.n,hb=p.moving?-Math.abs(Math.sin(p.anim*.5))*3:0;rbsDraw(hk,hf,p.x,p.y+16+hb,sc,(p.face>0?1:-1)!==hd.face,blink?.45:null,0,null)}
 else blit(heroSprite(p.cls,p.job,fr),p.x,p.y+18,2,p.face<0,blink?.45:null);
 if(p.barrier>0){const k=Math.max(.35,p.barrier/(p.barMax||1)),R=36;add(1);const gr=ctx.createRadialGradient(p.x,p.y-14,R*.55,p.x,p.y-14,R);gr.addColorStop(0,'rgba(160,220,255,0)');gr.addColorStop(.85,rgba('#9fd8ff',.22*k));gr.addColorStop(1,rgba('#ffffff',.6*k));ctx.fillStyle=gr;ctx.beginPath();ctx.arc(p.x,p.y-14,R,0,7);ctx.fill();
  ctx.strokeStyle=rgba('#e8f6ff',.55*k);ctx.lineWidth=1.4;ctx.beginPath();for(let i=0;i<6;i++){const an=G.t*.8+i*Math.PI/3;ctx.lineTo(p.x+Math.cos(an)*R*.8,p.y-14+Math.sin(an)*R*.8)}ctx.closePath();ctx.stroke();glow(p.x-12,p.y-30,9,'#ffffff',.6*k,true);add(0)}
 if(!hd&&p.cls==='novico'&&p.job!=='sacerdote'){add(1);ctx.save();ctx.translate(p.x-2*p.face,p.y-45+bob);ctx.scale(1,.32);ringGlow(0,0,11,'#ffd24a',1,2.6);ctx.restore();add(0)}
 if(p.cast>0){const c=CASTCOL[p.cls],k=p.cast/.22;add(1);glow(p.x+24*p.face,p.y-24,c[1]*(1.3-k*.3),c[0],k*.8,true);add(0)}
 const w=40,y=p.y+22,f=Math.max(0,p.hp/p.maxHp);ctx.fillStyle='rgba(8,8,24,.85)';rr(p.x-w/2-1.5,y-1.5,w+3,7,3.5);ctx.fill();const g=ctx.createLinearGradient(0,y,0,y+4);g.addColorStop(0,f>.35?'#8dff7a':'#ff9a8a');g.addColorStop(1,f>.35?'#21b84a':'#d0281a');ctx.fillStyle=g;rr(p.x-w/2,y,w*f,4,2);ctx.fill()}
function drawPet(){const P=G.pet;if(!P)return;const fr=Math.floor(P.ph*4)%2;shadow(P.x,P.y+8,9);if(mobDraw('p_'+P.id,P.x,P.y+9+(P.id==='morceguinho'?-8+Math.sin(P.ph*5)*2:0),P.ph,null,(P.face||1),1,0,null)){add(1);glow(P.x,P.y-16,6,'#ffe27a',.9,true);add(0);return}blit(bake('p_'+P.id,fr),P.x,P.y+9+(P.id==='morceguinho'?-8+Math.sin(P.ph*5)*2:0),2,(P.face||1)<0);add(1);glow(P.x,P.y-16,6,'#ffe27a',.9,true);add(0)}
function drawFalcon(){const F=G.falcon;if(!F)return;add(1);glow(F.x,F.y,26,'#ffc46a',.45);add(0);blit(bake('falcao',Math.floor(G.t*8)%2),F.x,F.y+10,2,Math.cos(F.a)<0)}

// ================= WORLD FX =================
function drawGroundFX(){const p=G.p;
 const aw=p.weapons.aura;if(aw){const R=(60+aw.lv*9)*(aw.evo?1.4:1);add(1);const gr=ctx.createRadialGradient(p.x,p.y,R*.15,p.x,p.y,R);gr.addColorStop(0,'rgba(255,230,140,0)');gr.addColorStop(.75,'rgba(255,214,90,'+(.12+Math.sin(G.t*4)*.04)+')');gr.addColorStop(1,'rgba(255,240,170,.45)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(p.x,p.y,R,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,226,122,.55)';ctx.lineWidth=2;ctx.setLineDash([10,8]);ctx.lineDashOffset=-G.t*30;ctx.beginPath();ctx.arc(p.x,p.y,R*.86,0,7);ctx.stroke();ctx.setLineDash([]);add(0)}
 for(const z of G.zones){if(z.k==='spin'||z.k==='tornado')continue;const a=Math.min(1,z.life/.25)*Math.min(1,(z.max-z.life)/.15+.3);
  if(z.k==='hole'){const R=z.R,pu=1+Math.sin(G.t*8)*.05;if(RBSI&&RBS.xbubble){const cb=rbsFr('xbubble',0,null),fb=cb.f,sb=R*.62/30*pu;ctx.save();ctx.translate(z.x,z.y-R*.1);ctx.globalAlpha=.75*a;ctx.imageSmoothingEnabled=true;ctx.drawImage(cb,fb[4]*sb,fb[5]*sb,fb[2]*sb,fb[3]*sb);ctx.restore();ctx.globalAlpha=1;
   const cw=rbsFr('xwave',Math.floor(G.t*6)%RBS.xwave.n,'!#b080ff'),fw=cw.f,sw=R/60;ctx.save();ctx.translate(z.x,z.y);ctx.rotate(-G.t*2);ctx.globalAlpha=.6*a;add(1);ctx.imageSmoothingEnabled=true;ctx.drawImage(cw,fw[4]*sw,fw[5]*sw,fw[2]*sw,fw[3]*sw);add(0);ctx.restore();ctx.globalAlpha=1}
   ctx.save();ctx.translate(z.x,z.y);ctx.scale(1,.6);add(1);glow(0,0,R*1.5,'#8a4aff',.45*a);ctx.rotate(z.rot);for(let k=0;k<3;k++){ctx.strokeStyle=rgba(k===1?'#ffffff':k?'#ff8af0':'#b47bff',(k===1?.7:.85)*a);ctx.lineWidth=k===1?2:6;for(let i=0;i<3;i++){const s0=i*2.094+k*.5;ctx.beginPath();ctx.arc(0,0,R*(.45+k*.2)*pu,s0,s0+1.7);ctx.stroke()}}add(0);
   const g2=ctx.createRadialGradient(0,0,0,0,0,R*.42);g2.addColorStop(0,'rgba(0,0,0,'+(.95*a)+')');g2.addColorStop(.7,'rgba(20,0,40,'+(.85*a)+')');g2.addColorStop(1,'rgba(60,20,120,0)');ctx.fillStyle=g2;ctx.beginPath();ctx.arc(0,0,R*.42,0,7);ctx.fill();add(1);ringGlow(0,0,R*.3,'#e0c0ff',a,2);add(0);ctx.restore();continue}
  add(1);
  if(z.k==='sanct'){const pu=.85+Math.sin(G.t*5)*.15,R=z.R,ro=z.rot+G.t*.6;ctx.save();ctx.translate(z.x,z.y);ctx.scale(1,.55);
   const gr=ctx.createRadialGradient(0,0,0,0,0,R);gr.addColorStop(0,rgba('#fff8d0',.3*a));gr.addColorStop(.7,rgba('#9dffb8',.15*a*pu));gr.addColorStop(1,rgba('#ffe680',.42*a));ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();
   ringGlow(0,0,R,'#ffe680',a*.9,3);ctx.rotate(ro);ctx.strokeStyle=rgba('#fff6c8',.75*a);ctx.lineWidth=2;ctx.setLineDash([6,10]);ctx.beginPath();ctx.arc(0,0,R*.8,0,7);ctx.stroke();ctx.setLineDash([]);
   for(let i=0;i<8;i++){const an=i*Math.PI/4,x=Math.cos(an)*R*.9,y=Math.sin(an)*R*.9;ctx.fillStyle=rgba('#ffffff',.9*a);ctx.fillRect(x-1.5,y-6,3,12);ctx.fillRect(x-5,y-2,10,3)}
   ctx.rotate(-ro);const L=R*.55;ctx.fillStyle=rgba('#fffbe0',.4*a*pu);ctx.fillRect(-L,-5,L*2,10);ctx.fillRect(-5,-L,10,L*2);ctx.restore()}
  else if(z.k==='rain'){ctx.save();ctx.translate(z.x,z.y);ctx.scale(1,.6);const gr=ctx.createRadialGradient(0,0,0,0,0,z.R);gr.addColorStop(0,'rgba(200,255,106,.05)');gr.addColorStop(1,'rgba(200,255,106,.28)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,z.R,0,7);ctx.fill();ctx.strokeStyle=rgba('#c8ff6a',.7*a);ctx.lineWidth=2;ctx.setLineDash([8,6]);ctx.lineDashOffset=G.t*40;ctx.beginPath();ctx.arc(0,0,z.R,0,7);ctx.stroke();ctx.setLineDash([]);ctx.restore()}
  else{ctx.save();ctx.translate(z.x,z.y);ctx.scale(1,.55);glow(0,0,z.R*1.1,'#ffd24a',.35*a);ctx.rotate(G.t*.8);ctx.strokeStyle=rgba('#ffe680',.8*a);ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,z.R,0,7);ctx.stroke();ctx.beginPath();ctx.arc(0,0,z.R*.78,0,7);ctx.stroke();
   for(let i=0;i<8;i++){const an=i*Math.PI/4,x=Math.cos(an)*z.R*.89,y=Math.sin(an)*z.R*.89;ctx.fillStyle=rgba('#fff6c8',a);ctx.fillRect(x-2,y-7,4,14);ctx.fillRect(x-6,y-3,12,4)}ctx.restore()}
  add(0)}
 for(const t of G.traps){const on=t.arm<=0,pulse=.6+Math.sin(t.ph*6)*.3;add(1);ctx.save();ctx.translate(t.x,t.y);ctx.scale(1,.6);glow(0,0,26,'#dcff4a',(on?.5:.25)*pulse);ctx.rotate(t.ph);ctx.strokeStyle=rgba('#efff8a',on?.95:.5);ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,15,0,7);ctx.stroke();
  for(const off of[-Math.PI/2,Math.PI/2]){ctx.beginPath();for(let i=0;i<3;i++){const an=off+i*2.094;ctx.lineTo(Math.cos(an)*12,Math.sin(an)*12)}ctx.closePath();ctx.stroke()}ctx.restore();add(0)}
 for(const m of G.meteors){const k=1-m.t/m.max;add(1);ctx.save();ctx.translate(m.x,m.y);ctx.scale(1,.5);glow(0,0,m.R*(.4+.6*k),'#ff3a1a',.35+.4*k);ctx.strokeStyle=rgba('#ff6a3a',.5+.5*k);ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,m.R*.9,0,7);ctx.stroke();ctx.restore();add(0)}
 for(const f of G.fx)if(f.k==='scorch'){const a=f.life/f.max;ctx.save();ctx.translate(f.x,f.y);ctx.scale(1,.5);const gr=ctx.createRadialGradient(0,0,0,0,0,f.R);gr.addColorStop(0,rgba('#1a0a04',.55*a));gr.addColorStop(.7,rgba('#2a1206',.3*a));gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,f.R,0,7);ctx.fill();add(1);ringGlow(0,0,f.R*.72,'#ff6a2a',a*.55,3);glow(0,0,f.R*.6,'#ff5a1a',.35*a);add(0);ctx.restore()}
 for(const s of G.smites){if(s.kind==='spear'){const k=1-s.t/s.max,yy=s.y-320*(1-k*k);add(1);ctx.save();ctx.translate(s.x,s.y);ctx.scale(1,.45);ringGlow(0,0,s.R*(1.2-.3*k),'#ffb347',.3+.6*k,3);glow(0,0,s.R*.8,'#ff8a2a',.2+.3*k);ctx.restore();glow(s.x,yy-30,40,'#ffd08a',.7,true);add(0);
   ctx.save();ctx.translate(s.x,yy);ctx.beginPath();ctx.rect(-3,-90,6,80);gfl('#e8c890','#8a5a20',-90,-10);ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(10,-14);ctx.lineTo(4,-12);ctx.lineTo(4,-20);ctx.lineTo(-4,-20);ctx.lineTo(-4,-12);ctx.lineTo(-10,-14);ctx.closePath();gfl('#ffffff','#7fd0e0',-20,8);ctx.restore();continue}
  if(s.kind==='ghostblade'){const k=1-s.t/s.max;add(1);glow(s.x,s.y-60*(1-k),18,'#d8a0ff',.8,true);ctx.strokeStyle=rgba('#f0d8ff',.9);ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(s.x,s.y-60*(1-k)-24);ctx.lineTo(s.x,s.y-60*(1-k)+8);ctx.stroke();add(0);continue}
  if(s.kind==='star'){const k=1-s.t/s.max,C=['#ffd86a','#ff8ad8','#8fe8ff'][s.hue||0],sx=s.x+180*(1-k),sy=s.y-300*(1-k);add(1);ctx.save();ctx.translate(s.x,s.y);ctx.scale(1,.45);ringGlow(0,0,s.R*(1.1-.3*k),C,.3+.6*k,2);ctx.restore();for(let i=1;i<=6;i++){const kk=i/6;glow(sx+30*kk,sy-50*kk,14*(1-kk)+4,C,.6*(1-kk))}glow(sx,sy,22,C,1,true);ctx.fillStyle='#ffffff';ctx.beginPath();for(let i=0;i<10;i++){const an=G.t*6+i*Math.PI/5,rr=i%2?3.5:9;ctx.lineTo(sx+Math.cos(an)*rr,sy+Math.sin(an)*rr)}ctx.fill();add(0);continue}
  if(s.kind==='sword'){const k=1-s.t/s.max,yy=s.y-250*(1-k);add(1);ctx.save();ctx.translate(s.x,s.y);ctx.scale(1,.45);ringGlow(0,0,s.R*(1.1-.3*k),'#bfe8ff',.3+.6*k,2);ctx.restore();glow(s.x,yy-8,26,'#9fd6ff',.8,true);add(0);gSword(s.x,yy-14,Math.PI,.85,'#ffffff','#8fc8ff');continue}
  const k=1-s.t/s.max;add(1);ctx.save();ctx.translate(s.x,s.y);ctx.scale(1,.45);glow(0,0,s.R*(.5+.6*k),'#ffd24a',.2+.4*k);ringGlow(0,0,s.R*(1.2-.25*k),'#ffe680',.35+.6*k,2.5);ctx.restore();
  const h=380,gr=ctx.createLinearGradient(0,s.y-h,0,s.y);gr.addColorStop(0,rgba('#fff6c8',0));gr.addColorStop(1,rgba('#fff6c8',.55*k));ctx.fillStyle=gr;const w=2+5*k;ctx.fillRect(s.x-w,s.y-h,w*2,h);add(0)}
}
function drawShields(){if(!G.shields.length)return;const s0=bake('holyshield',0),s1=bake('holyshield',1);
 add(1);for(const s of G.shields){const tr=s.tr,n=tr.length/2;for(let i=0;i<n;i++){const k=(i+1)/n;glow(tr[i*2],tr[i*2+1],16*k,'#ffd86a',.55*k)}glow(s.x,s.y,30,'#ffe9a0',.9,true)}add(0);
 for(const s of G.shields){const c=Math.cos(s.a);blit(Math.abs(c)<.38?s1:s0,s.x,s.y+13,2,c<0)}}
function drawProjectiles(){add(1);const hm=[];
 for(const q of G.proj){const tr=q.trail,n=tr.length/2;
  if(q.k==='icelance'){const s=Math.hypot(q.vx,q.vy)||1,ux=q.vx/s,uy=q.vy/s;for(let i=0;i<n;i++){const k=(i+1)/n;glow(tr[i*2],tr[i*2+1],10*k,'#8fe8ff',.45*k)}glow(q.x,q.y,26,'#8fe8ff',.8,true);hm.push(q);continue}
  if(q.k==='ghost'){for(let i=0;i<n;i++){const k=(i+1)/n;glow(tr[i*2],tr[i*2+1],11*k,'#5fffe0',.5*k)}glow(q.x,q.y,18,'#bffff4',.9,true)}
  if(q.k==='lbolt'){const s=Math.hypot(q.vx,q.vy)||1,ux=q.vx/s,uy=q.vy/s;ctx.lineCap='round';for(const[c,lw,al]of[['#ffe27a',10,.3],['#fff3b0',4.5,.8],['#ffffff',1.8,1]]){ctx.strokeStyle=rgba(c,al);ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(q.x-ux*34,q.y-uy*34);ctx.lineTo(q.x,q.y);ctx.stroke()}ctx.lineCap='butt';glow(q.x,q.y,20,'#fff0a0',1,true);continue}
  if(q.k==='wave'){glow(q.x,q.y,46,'#ffd86a',.55,true);hm.push(q);continue}
  if(q.k==='hammer'){for(let i=LOW?n-3:0;i<n;i++){if(i<0)continue;const k=(i+1)/n;glow(tr[i*2],tr[i*2+1],15*k,'#ffc86a',.5*k)}glow(q.x,q.y,26,'#ffe2a0',.75,true);hm.push(q);continue}
  if(q.k==='fogo'){for(let i=LOW?n-2:0;i<n;i++){if(i<0)continue;const k=(i+1)/n;glow(tr[i*2],tr[i*2+1],q.r*2.4*k,i%2?'#ff4a1a':'#ff8a2a',.55*k)}glow(q.x,q.y,q.r*5,'#ff7a2a',.85,true);glow(q.x,q.y,q.r*2.2,'#fff3c0',.9,true);hm.push(q)}
  else if(q.k==='miss'){for(let i=0;i<n;i++){const k=(i+1)/n;glow(tr[i*2],tr[i*2+1],10*k,i%2?'#ff8af0':'#b56bff',.6*k)}glow(q.x,q.y,18,'#c98bff',1,true);const sp=G.t*9+q.x*.05,r=9;ctx.fillStyle='#ffffff';ctx.beginPath();for(let i=0;i<8;i++){const a=sp+i*Math.PI/4,rr=i%2?r*.32:r;ctx.lineTo(q.x+Math.cos(a)*rr,q.y+Math.sin(a)*rr)}ctx.fill()}
  else{const big=q.k==='big',s=Math.hypot(q.vx,q.vy)||1,ux=q.vx/s,uy=q.vy/s,L=big?110:46,col=q.col||'#8cff5a';
   const g=ctx.createLinearGradient(q.x-ux*L,q.y-uy*L,q.x,q.y);g.addColorStop(0,rgba(col,0));g.addColorStop(1,rgba(col,.9));ctx.strokeStyle=g;ctx.lineCap='round';ctx.lineWidth=big?12:5;ctx.beginPath();ctx.moveTo(q.x-ux*L,q.y-uy*L);ctx.lineTo(q.x,q.y);ctx.stroke();
   ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=big?3.5:1.6;ctx.beginPath();ctx.moveTo(q.x-ux*L*.6,q.y-uy*L*.6);ctx.lineTo(q.x,q.y);ctx.stroke();ctx.lineCap='butt';
   ctx.fillStyle='#ffffff';ctx.beginPath();const hs=big?14:7;ctx.moveTo(q.x+ux*hs,q.y+uy*hs);ctx.lineTo(q.x-uy*hs*.45,q.y+ux*hs*.45);ctx.lineTo(q.x+uy*hs*.45,q.y-ux*hs*.45);ctx.fill();glow(q.x,q.y,big?34:14,col,.9,true);
   if(big&&Math.random()<.5)part({k:'spark',x:q.x,y:q.y,vx:-uy*120*(Math.random()-.5)*2,vy:ux*120*(Math.random()-.5)*2,life:.3,max:.3,col,w:2})}}
 for(const q of G.eproj){glow(q.x,q.y,q.r*3,q.col||'#b03cff',.95,true)}
 add(0);for(const q of hm){if(q.k==='wave'){const c=RBSI&&rbsFr('fx4',2,'#ffd24a');if(c){const f=c.f;ctx.save();ctx.translate(q.x,q.y);ctx.rotate(Math.atan2(q.vy,q.vx));ctx.imageSmoothingEnabled=true;ctx.drawImage(c,f[4]*.55,f[5]*.55,f[2]*.55,f[3]*.55);ctx.restore()}continue}
  if(q.k==='fogo'&&RBSI&&RBS.fx9){const c=rbsFr('fx9',Math.floor(G.t*14+q.x*.01)%RBS.fx9.n,null),f=c.f,sc=q.r/8.5;ctx.save();ctx.translate(q.x,q.y);ctx.rotate(Math.atan2(q.vy,q.vx));ctx.imageSmoothingEnabled=true;ctx.drawImage(c,f[4]*sc,f[5]*sc,f[2]*sc,f[3]*sc);ctx.restore();continue}
  if(q.k==='hammer')gHammer(q.x,q.y,q.spin,.78);else if(q.k==='icelance')gIceLance(q.x,q.y,Math.atan2(q.vy,q.vx));else if(q.k==='fogo')gFireball(q.x,q.y,Math.atan2(q.vy,q.vx),q.r)}}
function gIceLance(x,y,a){ctx.save();ctx.translate(x,y);ctx.rotate(a);const g=ctx.createLinearGradient(-30,0,14,0);g.addColorStop(0,'rgba(120,220,255,0)');g.addColorStop(.5,'#9fe8ff');g.addColorStop(1,'#ffffff');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(2,-5);ctx.lineTo(-30,-2);ctx.lineTo(-30,2);ctx.lineTo(2,5);ctx.closePath();ctx.fill();
 ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(4,-2);ctx.lineTo(-14,0);ctx.lineTo(4,2);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(200,245,255,.9)';for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(-12,s*8);ctx.lineTo(-9,0);ctx.fill()}ctx.restore()}
function gFireball(x,y,a,r){const fl=Math.sin(G.t*40+x)*.15;ctx.save();ctx.translate(x,y);ctx.rotate(a);add(1);
 for(const[c,sc,al]of[['#ff3a10',1.25,.75],['#ff8a2a',1,.9],['#ffd36a',.7,1],['#fffbe0',.42,1]]){const R=r*sc*(1+fl);ctx.fillStyle=rgba(c,al);ctx.beginPath();ctx.arc(0,0,R,-Math.PI/2,Math.PI/2);ctx.quadraticCurveTo(-R*2.6,R*.4,-R*3.4*(1+fl),0);ctx.quadraticCurveTo(-R*2.6,-R*.4,0,-R);ctx.fill()}add(0);ctx.restore()}
function drawRings(){for(const r of G.rings){if(r.d>0)continue;const a=Math.min(1,(r.Rm-r.R)/40),R=r.R;add(1);ctx.save();ctx.translate(r.x,r.y);ctx.scale(1,.62);ringGlow(0,0,R,'#ff7a2a',a,7);glow(0,0,R*1.1,'#ff5a1a',.12*a);
  const n=Math.max(8,Math.floor(R/14));for(let i=0;i<n;i++){const an=i/n*6.283+R*.01,fx=Math.cos(an)*R,fy=Math.sin(an)*R,h=(10+Math.sin(G.t*25+i*1.7)*4)*a;ctx.save();ctx.translate(fx,fy);ctx.scale(1,1/.62);
   ctx.fillStyle=rgba('#ff8a2a',.85*a);ctx.beginPath();ctx.moveTo(-4,0);ctx.quadraticCurveTo(-3,-h*.6,0,-h);ctx.quadraticCurveTo(3,-h*.6,4,0);ctx.fill();ctx.fillStyle=rgba('#fff3b0',.9*a);ctx.beginPath();ctx.moveTo(-2,0);ctx.quadraticCurveTo(0,-h*.55,2,0);ctx.fill();ctx.restore()}
  ctx.restore();add(0)}}
function drawAngel(){const A=G.angel;if(!A||!G.p.weapons.anjo)return;const fl=Math.sin(A.t*10),ev=G.p.weapons.anjo.evo;add(1);glow(A.x,A.y,ev?42:34,'#fff0a0',.7+A.fl*1.5,true);
 for(const s of[-1,1]){ctx.save();ctx.translate(A.x+s*3,A.y);ctx.scale(s,1);ctx.rotate(-.25+fl*.35);const g=ctx.createLinearGradient(0,0,20,0);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,230,150,.15)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-2);ctx.quadraticCurveTo(10,-16,22,-12);ctx.quadraticCurveTo(16,-6,20,-3);ctx.quadraticCurveTo(12,0,16,4);ctx.quadraticCurveTo(8,4,0,3);ctx.closePath();ctx.fill();ctx.restore()}
 add(0);ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(A.x,A.y-2,5.5,0,7);ctx.fill();ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.moveTo(A.x-5,A.y+2);ctx.lineTo(A.x+5,A.y+2);ctx.lineTo(A.x+3,A.y+12);ctx.lineTo(A.x-3,A.y+12);ctx.closePath();ctx.fill();
 add(1);ctx.save();ctx.translate(A.x,A.y-11);ctx.scale(1,.35);ringGlow(0,0,7,'#ffd24a',1,2);ctx.restore();glow(A.x,A.y,12,'#ffffff',.9,true);add(0)}
function drawTornados(){for(const z of G.zones){if(z.k!=='tornado')continue;const a=Math.min(1,z.life/.3)*Math.min(1,(z.max-z.life)/.15+.2),R=z.R;add(1);glow(z.x,z.y-R*.4,R*1.3,'#bfffd0',.3*a);
  for(let i=0;i<7;i++){const k=i/6,yy=z.y-k*R*1.7,rr=R*(.3+k*.75),ph=z.rot*(1.2+k)+i;ctx.strokeStyle=rgba(i%2?'#e8fff0':'#9fffc0',(.75-k*.25)*a);ctx.lineWidth=3.2-k;ctx.beginPath();ctx.ellipse(z.x+Math.sin(ph*.6)*4*k,yy,rr,rr*.32,0,ph,ph+4.2);ctx.stroke()}
  ctx.save();ctx.translate(z.x,z.y);ctx.scale(1,.4);ringGlow(0,0,R*.5,'#c8ffd0',a*.6,2);ctx.restore();add(0)}}
function drawSpins(){const p=G.p;for(const z of G.zones){if(z.k!=='spin')continue;const t=1-z.life/z.max,a=Math.min(1,z.life/.15)*Math.min(1,(z.max-z.life)/.08),R=z.R,ro=z.a+t*z.max*17;add(1);
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(1,.62);glow(0,0,R*1.05,'#7fc0ff',.28*a);ctx.lineCap='round';
  for(let i=0;i<3;i++){const s0=ro+i*2.094;for(const[c,lw,al]of[['#7fc0ff',14,.25],['#bfe2ff',6,.7],['#ffffff',2.2,1]]){ctx.strokeStyle=rgba(c,al*a);ctx.lineWidth=lw;ctx.beginPath();ctx.arc(0,0,R*.86,s0,s0+1.25);ctx.stroke()}const ex=Math.cos(s0+1.25)*R*.86,ey=Math.sin(s0+1.25)*R*.86;glow(ex,ey,16,'#dff0ff',a,true)}
  ctx.lineCap='butt';ctx.restore();add(0)}}
function drawOrbitals(){const p=G.p;add(1);
 for(const id in ORB){const o=orbInfo(id);if(!o)continue;const base=G.orbA[id]||0;
  for(let i=0;i<o.n;i++){const a=base+i*Math.PI*2/o.n,x=p.x+Math.cos(a)*o.R,y=p.y+Math.sin(a)*o.R;
   if(id==='laminas'){for(let k=3;k>=0;k--){const aa=a-k*.12,xx=p.x+Math.cos(aa)*o.R,yy=p.y+Math.sin(aa)*o.R,al=k?.22/k:1;ctx.save();ctx.translate(xx,yy);ctx.rotate(aa+Math.PI);ctx.globalAlpha=al;
     const g=ctx.createLinearGradient(0,-14,0,14);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#5aa8ff');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(4,-4);ctx.lineTo(2.2,12);ctx.lineTo(-2.2,12);ctx.lineTo(-4,-4);ctx.closePath();ctx.fill();ctx.restore()}ctx.globalAlpha=1;glow(x,y,22,'#7fc0ff',.55)}
   else if(id==='petalas'){for(let k=2;k>=0;k--){const aa=a-k*.14,xx=p.x+Math.cos(aa)*o.R,yy=p.y+Math.sin(aa)*o.R;ctx.save();ctx.translate(xx,yy);ctx.rotate(aa*2+G.t*6);ctx.globalAlpha=k?.35/k:1;const gp=ctx.createLinearGradient(-9,0,9,0);gp.addColorStop(0,'#ffffff');gp.addColorStop(1,'#ff5a8a');ctx.fillStyle=gp;ctx.beginPath();ctx.ellipse(0,0,10,5,0,0,7);ctx.fill();ctx.restore()}ctx.globalAlpha=1;glow(x,y,18,'#ff8ab0',.55)}
   else if(id==='esferas'){if(RBSI&&RBS.xflame2){add(0);const c=rbsFr('xflame2',Math.floor(G.t*14+i*1.3)%3,null),fr=c.f;ctx.save();ctx.translate(x,y-4);ctx.scale(1.15,1.15);ctx.imageSmoothingEnabled=true;ctx.drawImage(c,fr[4],fr[5],fr[2],fr[3]);ctx.restore();add(1)}for(let k=1;k<=4;k++){const aa=a-k*.13;glow(p.x+Math.cos(aa)*o.R,p.y+Math.sin(aa)*o.R,15-k*2.4,k%2?'#ff5a1a':'#ffa040',.55-k*.1)}glow(x,y,26,'#ff7a2a',.95,true);glow(x,y,10,'#fff3c0',.9);ctx.strokeStyle=rgba('#ffb347',.85);ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,15,a*3+G.t*6,a*3+G.t*6+2.2);ctx.stroke();ctx.strokeStyle=rgba('#ffe08a',.6);ctx.beginPath();ctx.arc(x,y,19,a*3-G.t*5,a*3-G.t*5+1.6);ctx.stroke();if(Math.random()<.15)part({k:'dot',x,y,vx:(Math.random()-.5)*30,vy:-20,life:.4,max:.4,col:'#ff9a3a',r:5})}
   else{glow(x,y,22,'#ffe680',.85,true);ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x-6,y);ctx.lineTo(x+6,y);ctx.moveTo(x,y-6);ctx.lineTo(x,y+6);ctx.stroke()}}}
 add(0)}
function drawFX(){const p=G.p;
 for(const f of G.fx){const t=1-f.life/f.max,a=f.life/f.max;
  switch(f.k){
   case'slash':{add(1);const R=f.R*(.85+.15*t);ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.beginPath();ctx.arc(0,0,R,-1.3,1.3);ctx.arc(-R*.22,0,R*.82,1.15,-1.15,true);ctx.closePath();
    const gr=ctx.createRadialGradient(0,0,R*.45,0,0,R);gr.addColorStop(0,rgba(f.col,0));gr.addColorStop(.72,rgba(f.col,.6*a));gr.addColorStop(1,rgba('#ffffff',.95*a));ctx.fillStyle=gr;ctx.fill();ctx.strokeStyle=rgba('#ffffff',a);ctx.lineWidth=3*a+.5;ctx.beginPath();ctx.arc(0,0,R,-1.2,1.2);ctx.stroke();ctx.restore();add(0);break}
   case'quake':{const R=f.R*(.2+.8*Math.sqrt(t));ctx.strokeStyle=rgba('#1a0e04',.55*a);ctx.lineWidth=2.5;ctx.beginPath();for(const c of f.cracks){ctx.moveTo(f.x,f.y);ctx.lineTo(f.x+Math.cos(c)*f.R*.75,f.y+Math.sin(c)*f.R*.42)}ctx.stroke();
    add(1);ctx.save();ctx.translate(f.x,f.y);ctx.scale(1,.55);ringGlow(0,0,R,'#ffa040',a,10);glow(0,0,f.R*.8,'#ff8a2a',.45*a);ctx.restore();add(0);break}
   case'lance':{add(1);const L=f.L*Math.min(1,t*4),ux=Math.cos(f.a),uy=Math.sin(f.a),w=16*a+2;ctx.lineCap='round';for(const[c,lw,al]of[[f.col,w*1.9,.22],[f.col,w,.65],['#ffffff',w*.35,1]]){ctx.strokeStyle=rgba(c,al*a);ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x+ux*L,f.y+uy*L);ctx.stroke()}ctx.lineCap='butt';glow(f.x+ux*L,f.y+uy*L,28*a+6,f.col,a,true);add(0);break}
   case'sweep':{add(1);ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);const R=f.R*(.7+.3*t);ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R,-1.3,1.3);ctx.closePath();const gr=ctx.createRadialGradient(0,0,R*.3,0,0,R);gr.addColorStop(0,rgba(f.col,0));gr.addColorStop(.85,rgba(f.col,.5*a));gr.addColorStop(1,rgba('#ffffff',.9*a));ctx.fillStyle=gr;ctx.fill();ctx.restore();add(0);break}
   case'cross':{add(1);const L=f.L*Math.min(1,t*3),w=28*(1-t*.5);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const gr=ctx.createLinearGradient(f.x,f.y,f.x+dx*L,f.y+dy*L);gr.addColorStop(0,rgba('#ffffff',a));gr.addColorStop(.6,rgba(f.col,.7*a));gr.addColorStop(1,rgba(f.col,0));ctx.fillStyle=gr;if(dx)ctx.fillRect(f.x,f.y-w/2,dx*L,w);else ctx.fillRect(f.x-w/2,f.y,w,dy*L)}glow(f.x,f.y,70,f.col,a,true);add(0);break}
   case'boom':{add(1);if(t<.35)glow(f.x,f.y,f.R*(.45+t),'#ffffff',(1-t/.35)*.85,true);glow(f.x,f.y,f.R*(.7+.6*t),f.col,a*.95,true);ringGlow(f.x,f.y,f.R*(.4+.8*t),f.col,a,6*a+1);add(0);break}
   case'ring':{add(1);ringGlow(f.x,f.y,f.R*(1-a*.6),f.col,a,6);add(0);break}
   case'vortex':{add(1);const R=f.R*(.35+.65*(1-(1-t)*(1-t))),rot=f.rot+t*5;glow(f.x,f.y,R*1.05,f.col,.4*a);ctx.lineCap='round';
    for(let k=0;k<3;k++){const rr2=R*(.72+k*.13);for(let i=0;i<4;i++){const s=rot*(k%2?-1:1)+i*Math.PI/2+k*.4;ctx.strokeStyle=rgba(k===1?'#ffffff':f.col,(k===1?.85:.6)*a);ctx.lineWidth=(k===1?3:8)*a+1;ctx.beginPath();ctx.arc(f.x,f.y,rr2,s,s+1.05);ctx.stroke()}}ctx.lineCap='butt';add(0);break}
   case'bolt':{add(1);const pts=[];let x=f.x,y=f.y-320;pts.push(x,y);for(let i=1;i<=8;i++){y+=40;x=f.x+(i<8?Math.sin(f.seed+i*2.3)*16+(Math.random()-.5)*10:0);pts.push(x,y)}
    const br=[];for(const bi of[3,5]){const bx=pts[bi*2],by=pts[bi*2+1],dr=Math.sin(f.seed*7+bi)>0?1:-1;br.push([bx,by,bx+dr*(16+Math.random()*12),by+22,bx+dr*(28+Math.random()*10),by+40])}
    for(const[c,lw,al]of[[f.col,14,.22],[f.col,5,.75],['#ffffff',2,1]]){ctx.strokeStyle=rgba(c,al*a);ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);for(const b of br){ctx.moveTo(b[0],b[1]);ctx.lineTo(b[2],b[3]);ctx.lineTo(b[4],b[5])}ctx.stroke()}
    glow(f.x,f.y,46*a+12,f.col,a,true);ctx.save();ctx.translate(f.x,f.y);ctx.scale(1,.45);ringGlow(0,0,18+t*34,'#bfe6ff',a,3);ctx.restore();add(0);break}
   case'spr':{const d=RBSI&&RBS[f.n];if(!d)break;const i=Math.min(d.n-1,Math.floor(t*d.n)),c=rbsFr(f.n,i,f.tint||null);if(!c)break;const fr=c.f;ctx.save();ctx.translate(f.x,f.y);if(f.rot)ctx.rotate(f.rot);ctx.scale(f.flip?-f.s:f.s,f.s);ctx.imageSmoothingEnabled=f.s*DPR*Z<2.4;ctx.globalAlpha=Math.min(1,a*2.2);if(f.add)add(1);ctx.drawImage(c,fr[4],fr[5],fr[2],fr[3]);if(f.add)add(0);ctx.restore();ctx.globalAlpha=1;break}
   case'chain':{add(1);const P=f.pts;for(const[c,lw,al]of[['#7fc8ff',12,.25],['#bfe6ff',4.5,.8],['#ffffff',1.8,1]]){ctx.strokeStyle=rgba(c,al*a);ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(P[0],P[1]);for(let i=2;i<P.length;i+=2){const x0=P[i-2],y0=P[i-1],x1=P[i],y1=P[i+1];for(let s=1;s<=4;s++){const k=s/4,j=s<4?(Math.random()-.5)*16:0;ctx.lineTo(x0+(x1-x0)*k+j,y0+(y1-y0)*k+j)}}ctx.stroke()}for(let i=2;i<P.length;i+=2)glow(P[i],P[i+1],24*a+6,'#bfe6ff',a,true);add(0);break}
   case'starhit':{const C=['#ffd86a','#ff8ad8','#8fe8ff'][f.hue||0];add(1);glow(f.x,f.y,f.R*1.2,C,a,true);ctx.save();ctx.translate(f.x,f.y);ctx.scale(1,.5);ringGlow(0,0,f.R*(.3+t*.9),C,a,4);ctx.restore();ctx.save();ctx.translate(f.x,f.y);ctx.rotate(t*2);ctx.fillStyle=rgba('#ffffff',a);ctx.beginPath();const r=f.R*.5*(1-t*.4);for(let i=0;i<10;i++){const an=i*Math.PI/5,rr=i%2?r*.38:r;ctx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}ctx.fill();ctx.restore();add(0);break}
   case'bhit':{add(1);ringGlow(p.x,p.y-8,34+t*14,'#cfeeff',a,3);add(0);break}
   case'swordhit':{add(1);glow(f.x,f.y,f.R*1.1,'#9fd6ff',a,true);ctx.save();ctx.translate(f.x,f.y);ctx.scale(1,.45);ringGlow(0,0,f.R*(.4+t*.8),'#dff4ff',a,4);ctx.restore();add(0);ctx.globalAlpha=Math.min(1,a*1.6);gSword(f.x,f.y-16,Math.PI,.85,'#ffffff','#8fc8ff');ctx.globalAlpha=1;break}
   case'roar':{add(1);for(let i=0;i<3;i++){const tt=Math.min(1,t*1.3+i*.12);ctx.save();ctx.translate(f.x,f.y);ctx.scale(1,.6);ringGlow(0,0,f.R*tt,i?'#ffb070':'#ff6a4a',a*(1-i*.25),6-i*1.5);ctx.restore()}glow(f.x,f.y,f.R*.5*(1-t),'#ff8a5a',a*.6,true);add(0);break}
   case'shieldhit':{add(1);glow(f.x,f.y,40*(1-t*.3),'#ffe27a',a,true);const L=14+t*22;ctx.strokeStyle=rgba('#ffffff',a);ctx.lineWidth=2.5*a+.5;ctx.beginPath();ctx.moveTo(f.x-L,f.y);ctx.lineTo(f.x+L,f.y);ctx.moveTo(f.x,f.y-L);ctx.lineTo(f.x,f.y+L);ctx.stroke();ringGlow(f.x,f.y,10+t*26,'#ffd24a',a,3);add(0);break}
   case'smite':{add(1);const w=(9+f.R*.12)*(1-t*.55),h=520,aa=a*a,gr=ctx.createLinearGradient(0,f.y-h,0,f.y);gr.addColorStop(0,rgba('#fff3b0',0));gr.addColorStop(.6,rgba('#ffd86a',.32*aa));gr.addColorStop(1,rgba('#ffffff',.8*aa));ctx.fillStyle=gr;ctx.fillRect(f.x-w,f.y-h,w*2,h);ctx.fillStyle=rgba('#ffffff',.55*aa);ctx.fillRect(f.x-w*.25,f.y-h*.8,w*.5,h*.8);
    ctx.save();ctx.translate(f.x,f.y);ctx.scale(1,.42);glow(0,0,f.R*1.3,'#ffd24a',.8*a,true);ringGlow(0,0,f.R*(.45+t*.8),'#fff0a0',a,5);ctx.rotate(t*.8);ctx.fillStyle=rgba('#fffbe0',.4*a);
    for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(f.R*(1+t*.6),0);ctx.lineTo(0,4);ctx.fill()}ctx.restore();
    const L=f.R*(1+t*.7);ctx.strokeStyle=rgba('#ffffff',a);ctx.lineWidth=3*a+1;ctx.beginPath();ctx.moveTo(f.x-L,f.y);ctx.lineTo(f.x+L,f.y);ctx.stroke();add(0);break}
   case'spike':{const g0=Math.min(1,t*6),h=22*f.s*g0,w=7*f.s;ctx.save();ctx.translate(f.x,f.y);ctx.globalAlpha=Math.min(1,a*1.6);
    const gr=ctx.createLinearGradient(0,-h,0,0);gr.addColorStop(0,'#ffffff');gr.addColorStop(.5,'#bff4ff');gr.addColorStop(1,'#3aa6d8');ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(0,-h);ctx.lineTo(w*.55,0);ctx.lineTo(-w*.55,0);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(-w*.95,0);ctx.lineTo(-w*.5,-h*.55);ctx.lineTo(-w*.1,0);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(w*.95,0);ctx.lineTo(w*.5,-h*.5);ctx.lineTo(w*.1,0);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-h);ctx.lineTo(0,-1);ctx.stroke();ctx.restore();ctx.globalAlpha=1;add(1);glow(f.x,f.y-h*.4,16*f.s,'#7fe6ff',a*.7);add(0);break}
   case'pillar':{add(1);const w=24*(1-t*.4),h=440,gr=ctx.createLinearGradient(0,f.y-h,0,f.y);gr.addColorStop(0,rgba(f.col,0));gr.addColorStop(.7,rgba(f.col,.55*a));gr.addColorStop(1,rgba('#ffffff',.95*a));ctx.fillStyle=gr;ctx.fillRect(f.x-w,f.y-h,w*2,h);ctx.fillStyle=rgba('#ffffff',.85*a);ctx.fillRect(f.x-w*.25,f.y-h,w*.5,h);
    ctx.save();ctx.translate(f.x,f.y);ctx.scale(1,.4);glow(0,0,70,f.col,a,true);ctx.restore();add(0);break}
   case'heal':{add(1);ctx.save();ctx.translate(f.x,f.y);ctx.scale(1,.6);ringGlow(0,0,f.R*(.3+.7*t),f.col,a,7);glow(0,0,f.R*.7,f.col,.35*a);ctx.restore();add(0);break}
   case'fist':{add(1);glow(f.x,f.y,30*(1-t*.3),f.col,a,true);ctx.strokeStyle=rgba('#ffffff',a);ctx.lineWidth=2.5;ctx.beginPath();for(let i=0;i<6;i++){const an=f.a+i*1.047,r1=10+t*16,r2=r1+10;ctx.moveTo(f.x+Math.cos(an)*r1,f.y+Math.sin(an)*r1);ctx.lineTo(f.x+Math.cos(an)*r2,f.y+Math.sin(an)*r2)}ctx.stroke();add(0);break}
   case'fall':{add(1);const k=Math.min(1,t*1.25),x1=f.x-24*(1-k),y1=f.y-110*(1-k);ctx.strokeStyle=rgba(f.col,.95);ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(x1-8,y1-34);ctx.lineTo(x1,y1);ctx.stroke();if(k>=1)glow(f.x,f.y,14,f.col,a*1.5,true);add(0);break}
   case'lvlup':{add(1);const h=180,w=28,gr=ctx.createLinearGradient(0,p.y-h,0,p.y+12);gr.addColorStop(0,'rgba(255,226,138,0)');gr.addColorStop(1,rgba('#ffe28a',.55*a));ctx.fillStyle=gr;ctx.fillRect(p.x-w,p.y-h,w*2,h+12);
    ctx.save();ctx.translate(p.x,p.y+12);ctx.scale(1,.35);ringGlow(0,0,30+t*50,'#ffd24a',a,5);ctx.restore();for(let i=0;i<6;i++){const yy=p.y+10-((t*170+i*30)%170);glow(p.x+Math.sin(i*2+t*10)*18,yy,7,'#fff3b0',a,true)}add(0);
    ctx.font='22px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle=rgba('#5a2c00',a);const ty=p.y-68-t*18;ctx.strokeText('LEVEL UP!',p.x,ty);ctx.fillStyle=rgba('#ffe27a',a);ctx.fillText('LEVEL UP!',p.x,ty);break}
  }}
 for(const m of G.meteors){const k=1-m.t/m.max,mx=m.x+160*(1-k),my=m.y-260*(1-k);add(1);for(let i=1;i<=6;i++){const kk=i/6;glow(mx+40*kk*1.2,my-65*kk*1.2,22*(1-kk)+6,'#ff6a1a',.6*(1-kk))}glow(mx,my,30,'#ff8a3d',1,true);add(0);
  if(RBSI&&RBS.fx9){const c=rbsFr('fx9',Math.floor(G.t*14)%RBS.fx9.n,null),f=c.f;ctx.save();ctx.translate(mx,my);ctx.rotate(Math.atan2(260,-160));ctx.imageSmoothingEnabled=true;ctx.drawImage(c,f[4]*.9,f[5]*.9,f[2]*.9,f[3]*.9);ctx.restore()}else{ctx.beginPath();ctx.arc(mx,my,9,0,7);shadeFill('#6a3a2a',9,mx,my)}}
}
function drawParts(){
 for(const q of G.parts){q.vis=vis(q.x,q.y,40);if(!q.vis)continue;const a=q.life/q.max;
  if(q.k==='sprp'){const d=RBSI&&RBS[q.n];if(d){const i=q.loop?Math.floor(G.t*14+q.x*.3)%d.n:Math.min(d.n-1,Math.floor((1-a)*d.n)),c=rbsFr(q.n,i,q.tint||null);if(c){const fr=c.f,sc=q.s*(.6+a*.4);ctx.imageSmoothingEnabled=sc*DPR*Z<2.4;ctx.globalAlpha=Math.min(1,a*2);if(q.add)add(1);
   if(q.rot){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.scale(sc,sc);ctx.drawImage(c,fr[4],fr[5],fr[2],fr[3]);ctx.restore()}else ctx.drawImage(c,q.x+fr[4]*sc,q.y+fr[5]*sc,fr[2]*sc,fr[3]*sc);
   if(q.add)add(0);ctx.globalAlpha=1}}continue}
  if(q.k==='shard'){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.globalAlpha=Math.min(1,a*1.5);ctx.fillStyle=q.col;ctx.beginPath();ctx.moveTo(0,-q.r);ctx.lineTo(q.r*.8,q.r*.6);ctx.lineTo(-q.r*.8,q.r*.6);ctx.closePath();ctx.fill();ctx.restore()}}
 ctx.globalAlpha=1;add(1);
 for(const q of G.parts){if(!q.vis)continue;const a=q.life/q.max;
  if(q.k==='spark'){ctx.globalAlpha=a;ctx.strokeStyle=q.col;ctx.lineWidth=q.w;ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(q.x-q.vx*.045,q.y-q.vy*.045);ctx.stroke();ctx.globalAlpha=1}
  else if(q.k==='puff')glow(q.x,q.y,q.r*(1+(1-a)*.6),q.col,a*.7);
  else if(q.k==='dot')glow(q.x,q.y,q.r,q.col,a,true);
  else if(q.k==='soul')glow(q.x,q.y,q.r*2,q.col,a*.8,true);
  else if(q.k==='ice'){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.fillStyle=rgba('#dffaff',a);ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(2,0);ctx.lineTo(0,6);ctx.lineTo(-2,0);ctx.closePath();ctx.fill();ctx.restore();glow(q.x,q.y,8,'#5fe6ff',a*.6)}
  else if(q.k==='star'){const r=q.r*(.4+a*.8);ctx.fillStyle=rgba(q.col,a);ctx.beginPath();ctx.moveTo(q.x,q.y-r*1.7);ctx.lineTo(q.x+r*.35,q.y-r*.35);ctx.lineTo(q.x+r*1.7,q.y);ctx.lineTo(q.x+r*.35,q.y+r*.35);ctx.lineTo(q.x,q.y+r*1.7);ctx.lineTo(q.x-r*.35,q.y+r*.35);ctx.lineTo(q.x-r*1.7,q.y);ctx.lineTo(q.x-r*.35,q.y-r*.35);ctx.closePath();ctx.fill();glow(q.x,q.y,r*3,q.col,a*.6)}
  else if(q.k==='mote'){const tw=.6+.4*Math.sin((q.life*9+q.x)*1.7);glow(q.x,q.y,q.r*2.2,q.col,a*tw,true)}
  else if(q.k==='ember')glow(q.x,q.y,q.r*2,q.col,a,true);
  else if(q.k==='leaf'){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.fillStyle=rgba(q.col,a);ctx.beginPath();ctx.ellipse(0,0,q.r*1.6,q.r*.7,0,0,7);ctx.fill();ctx.restore()}
  else if(q.k==='plus'){ctx.fillStyle=rgba(q.col,a);ctx.fillRect(q.x-1.6,q.y-q.r,3.2,q.r*2);ctx.fillRect(q.x-q.r,q.y-1.6,q.r*2,3.2);glow(q.x,q.y,10,q.col,a*.5)}}
 add(0)}
function drawGems(){const g0=bake('gem0',0),g1=bake('gem1',0),g2=bake('gem2',0);if(!LOW){add(1);for(const g of G.gems){g.vis=vis(g.x,g.y,30);if(!g.vis)continue;glow(g.x,g.y,12,g.v>=20?'#ff4a8a':g.v>=5?'#4fff9a':'#4fd8ff',.5)}add(0)}
 for(const g of G.gems){if(LOW)g.vis=vis(g.x,g.y,30);if(g.vis)blit(g.v>=20?g2:g.v>=5?g1:g0,g.x,g.y+8,2)}
 add(1);ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=1.2;ctx.beginPath();for(const g of G.gems){g.tw+=.016;if(Math.sin(g.tw*3)>.97){ctx.moveTo(g.x-6,g.y-3);ctx.lineTo(g.x+6,g.y-3);ctx.moveTo(g.x,g.y-9);ctx.lineTo(g.x,g.y+3)}}ctx.stroke();add(0)}
function drawItems(){for(const it of G.items){const bob=Math.sin(G.t*4+it.x)*2,x=it.x,y=it.y+bob;
  if(it.k==='equip'||it.k==='card'||it.k==='bau'){const c=it.k==='equip'?RARS[it.rar].c:'#ffd24a';add(1);const gr=ctx.createLinearGradient(0,y-90,0,y);gr.addColorStop(0,rgba(c,0));gr.addColorStop(1,rgba(c,.45));ctx.fillStyle=gr;ctx.fillRect(x-7,y-90,14,90);glow(x,y,26,c,.7);add(0)}
  else{add(1);glow(x,y,14,it.k==='moeda'?'#ffd24a':it.k==='ima'?'#ff5a5a':'#ff9a6a',.5);add(0)}
  const spr=it.k==='moeda'?bake('coin',0):it.k==='carne'?bake('meat',0):it.k==='ima'?bake('magnet',0):it.k==='equip'?bake('crystal',0,RARS[it.rar].c):it.k==='card'?bake('card',0):bake('chest',0);
  blit(spr,x,y+spr.height,2)}}
function drawNums(){ctx.textAlign='center';ctx.lineJoin='round';
 for(const n of G.nums){const age=n.max-n.life,pop=age<.1?1.6-age*6:1,a=Math.min(1,n.life*3),crit=n.crit,sz=(crit?27:19)*pop;
  const kind=n.kind,fill=kind==='heal'?'#9dff9a':kind==='gold'?'#ffe066':kind==='hurt'?'#ff6a5a':crit?'#ffb02e':kind==='holy'?'#fff6a8':'#fff1c9',stroke=kind==='heal'?'#0d4a1c':kind==='hurt'?'#4a0606':crit?'#5a1400':kind==='holy'?'#6a4a00':'#3a1d0b';
  ctx.globalAlpha=a;ctx.font=sz.toFixed(1)+'px "Lilita One",sans-serif';ctx.lineWidth=crit?5:4;ctx.strokeStyle=stroke;const tx=crit?n.v+'!':n.v;ctx.strokeText(tx,n.x,n.y);ctx.fillStyle=fill;ctx.fillText(tx,n.x,n.y)}
 ctx.globalAlpha=1}

// ================= LIGHTING =================
const AMBL=['#b6bbd2','#cbbba8','#736d98','#a9b6d6'];
const LTC={};
function lightTex(col){let c=LTC[col];if(c)return c;c=mkCanvas(64,64);const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,rgba(col,1));gr.addColorStop(.45,rgba(col,.5));gr.addColorStop(1,rgba(col,0));g.fillStyle=gr;g.fillRect(0,0,64,64);return LTC[col]=c}
let LMC=null,LMG=null;
function lightPass(cx,cy,glows){if(LOW)return;const s=.25,lw=Math.max(8,Math.ceil(W*s)),lh=Math.max(8,Math.ceil(H*s));
 if(!LMC||LMC.width!==lw||LMC.height!==lh){LMC=mkCanvas(lw,lh);LMG=LMC.getContext('2d')}
 const g=LMG,k=Z*s;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle=AMBL[G.map]||AMBL[0];g.fillRect(0,0,lw,lh);
 g.setTransform(k,0,0,k,lw/2-cx*k,lh/2-cy*k);g.globalCompositeOperation='lighter';g.imageSmoothingEnabled=true;
 const vx=VW+60,vy=VH+60,p=G.p;
 const L=(x,y,r,col,a)=>{if(a<=.01||Math.abs(x-cx)>vx+r||Math.abs(y-cy)>vy+r)return;g.globalAlpha=a>1?1:a;g.drawImage(lightTex(col),x-r,y-r,r*2,r*2)};
 L(p.x,p.y-8,190,'#ffeedd',.75);L(p.x,p.y-8,90,CLASSES[p.cls].cor,.3);
 if(G.pet)L(G.pet.x,G.pet.y,55,'#ffe9a8',.3);if(G.falcon)L(G.falcon.x,G.falcon.y,50,'#ffc46a',.35);
 for(const q of G.proj){if(q.k==='wave')L(q.x,q.y,90,'#ffd24a',.8);else if(q.k==='icelance')L(q.x,q.y,70,'#8fe8ff',.7);else if(q.k==='hammer')L(q.x,q.y,70,'#ffc86a',.7);else if(q.k==='fogo')L(q.x,q.y,95,'#ff8a3d',.85);else if(q.k==='miss')L(q.x,q.y,55,'#c98bff',.7);else L(q.x,q.y,q.k==='big'?85:42,q.col||'#8cff5a',q.k==='big'?.8:.45)}
 for(const q of G.eproj)L(q.x,q.y,40,q.col||'#b03cff',.5);
 for(const id in ORB){const o=orbInfo(id);if(!o)continue;const col=id==='laminas'?'#9fd6ff':id==='esferas'?'#ff8a2a':'#ffe680',base=G.orbA[id]||0;for(let i=0;i<o.n;i++){const an=base+i*Math.PI*2/o.n;L(p.x+Math.cos(an)*o.R,p.y+Math.sin(an)*o.R,60,col,.55)}}
 for(const s of G.shields)L(s.x,s.y,75,'#ffd86a',.8);for(const r of G.rings)if(r.d<=0)L(r.x,r.y,r.R*1.25,'#ff7a2a',.55);if(G.angel&&p.weapons.anjo)L(G.angel.x,G.angel.y,80,'#fff0b0',.6);if(p.barrier>0)L(p.x,p.y,90,'#9fd8ff',.4);
 for(const s of G.smites)L(s.x,s.y,s.R*1.4,s.kind==='sword'?'#9fd6ff':'#ffd24a',.25+.5*(1-s.t/s.max));if(p.rage>0)L(p.x,p.y,120,'#ff6a3a',.5);
 for(const z of G.zones){const a=Math.min(1,z.life/.25);L(z.k==='spin'?p.x:z.x,z.k==='spin'?p.y:z.y,z.R*1.35,z.k==='rain'?'#c8ff6a':z.k==='sanct'?'#d8ffd0':z.k==='spin'?'#9fd0ff':z.k==='hole'?'#a06aff':z.k==='tornado'?'#c8ffd0':'#ffd24a',(z.k==='rain'?.35:.6)*a)}
 const aw=p.weapons.aura;if(aw)L(p.x,p.y,(60+aw.lv*9)*(aw.evo?1.4:1)*1.3,'#ffd24a',.5);
 for(const t of G.traps)L(t.x,t.y,46,'#dcff4a',t.arm<=0?.45:.2);
 for(const m of G.meteors)L(m.x,m.y,m.R*1.5,'#ff5a2a',.2+.5*(1-m.t/m.max));
 for(const f of G.fx){const a=f.life/f.max;switch(f.k){
  case'boom':L(f.x,f.y,f.R*2.2,f.col,a);break;case'pillar':L(f.x,f.y,150,f.col,a);break;case'smite':L(f.x,f.y,f.R*2.6,'#ffe27a',a*1.2);break;
  case'bolt':L(f.x,f.y,150,'#bfe6ff',a*1.2);break;case'slash':L(f.x+Math.cos(f.a)*f.R*.6,f.y+Math.sin(f.a)*f.R*.6,f.R*1.2,f.col,.7*a);break;
  case'quake':L(f.x,f.y,f.R*1.5,'#ffa040',.6*a);break;case'lance':L(f.x+Math.cos(f.a)*f.L*.5,f.y+Math.sin(f.a)*f.L*.5,f.L*.8,f.col,.6*a);break;
  case'sweep':L(f.x,f.y,f.R*1.2,f.col,.6*a);break;case'cross':L(f.x,f.y,f.L*1.1,f.col,.8*a);break;case'vortex':L(f.x,f.y,f.R*1.4,f.col,.7*a);break;
  case'heal':L(f.x,f.y,f.R*1.3,f.col,.6*a);break;case'fist':L(f.x,f.y,55,f.col,.6*a);break;case'lvlup':L(p.x,p.y,240,'#ffe28a',a);break;
  case'ring':L(f.x,f.y,f.R*1.1,f.col,.45*a);break;case'shieldhit':L(f.x,f.y,80,'#ffe27a',a);break;case'swordhit':L(f.x,f.y,f.R*2,'#9fd6ff',a);break;case'spr':L(f.x,f.y,70*f.s,'#fff0c0',.5*a);break;case'roar':L(f.x,f.y,f.R*1.2,'#ff7a4a',.7*a);break;case'chain':for(let i=2;i<f.pts.length;i+=2)L(f.pts[i],f.pts[i+1],80,'#bfe6ff',a);break;case'starhit':L(f.x,f.y,f.R*2,['#ffd86a','#ff8ad8','#8fe8ff'][f.hue||0],a);break;case'spike':L(f.x,f.y,50,'#7fe6ff',.5*a);break;case'scorch':L(f.x,f.y,f.R*1.2,'#ff6a2a',.45*a);break}}
 let fl=0;for(const q of G.parts){if(q.k==='sprp'&&q.n[1]==='f'&&++fl<40)L(q.x,q.y,40,'#ff8a3a',.25*(q.life/q.max))}
 let gn=0;for(const gm of G.gems){if(++gn>160)break;L(gm.x,gm.y,24,gm.v>=20?'#ff4a8a':gm.v>=5?'#4fff9a':'#4fd8ff',.3)}
 for(const it of G.items){const big=it.k==='equip'||it.k==='card'||it.k==='bau';L(it.x,it.y,big?70:26,it.k==='equip'?RARS[it.rar].c:it.k==='ima'?'#ff5a5a':'#ffd24a',big?.6:.3)}
 for(const[d,T]of glows)for(const gg of T.D.glow)L(d.x+gg[0],d.y+gg[1],gg[2]*2.4,gg[3],.55);
 for(const e of G.enemies){if(e.boss)L(e.x,e.y,e.r*3,e.mode==='tele'?'#ff3a3a':BGLOW[e.kind]||'#7fff6a',.5);else if(e.elite)L(e.x,e.y,e.r*2.6,'#ffb21a',.35)}
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalCompositeOperation='multiply';ctx.imageSmoothingEnabled=true;ctx.drawImage(LMC,0,0,W,H);ctx.restore()}

// ================= RENDER =================
let demo={t:0,mobs:[],x:0,y:0};
function renderWorld(mi,cx,cy,dt){
 ctx.setTransform(DPR*Z,0,0,DPR*Z,Math.round(W*DPR/2),Math.round(H*DPR/2));
 if(G&&G.shake>0)ctx.translate(snap((Math.random()-.5)*G.shake*22),snap((Math.random()-.5)*G.shake*22));
 cx=snap(cx);cy=snap(cy);ctx.translate(-cx,-cy);ctx.imageSmoothingEnabled=false;
 ctx.fillStyle=groundPat(mi);ctx.fillRect(cx-VW-4,cy-VH-4,VW*2+8,VH*2+8);
 const S=120,x0=Math.floor((cx-VW)/S)-1,x1=Math.floor((cx+VW)/S)+1,y0=Math.floor((cy-VH)/S)-1,y1=Math.floor((cy+VH+80)/S)+1,tall=[],glows=[];
 for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){const d=decoAt(mi,gx,gy);if(!d)continue;const T=decoTex(mi,d.i);if(T.D.glow)glows.push([d,T]);if(T.D.tall)tall.push({y:d.y,deco:d,T});else{ctx.imageSmoothingEnabled=false;ctx.drawImage(T.c,snap(d.x-T.D.ax),snap(d.y-T.D.ay),T.D.w,T.D.h)}}
 return{tall,glows};
}
function drawDecoGlows(glows){if(LOW)return;add(1);const tt=performance.now()/1000;for(const[d,T]of glows)for(const g of T.D.glow){const fl=g[4]?.75+Math.sin(tt*9+d.h)*.25:.7+Math.sin(tt*2+d.h)*.2;glow(d.x+g[0],d.y+g[1],g[2],g[3],fl)}add(0)}
const RLIST=[],RLP=[],RL_PL={y:0,pl:1},RL_PET={y:0,pet:1},byY=(a,b)=>a.y-b.y;
function vis(x,y,m){const p=G.p;return Math.abs(x-p.x)<VW+m&&Math.abs(y-p.y)<VH+m}
function render(dt){
 ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 if(!G){renderDemo(dt);return}
 const p=G.p,mi=G.map;
 const {tall,glows}=renderWorld(mi,p.x,p.y,dt);
 drawDecoGlows(glows);
 drawGroundFX();
 drawItems();drawGems();
 const list=RLIST;list.length=0;let rn=0;const cxm=VW+70,cym=VH+90;
 for(const e of G.enemies){if(e.dead||Math.abs(e.x-p.x)>cxm+e.r||Math.abs(e.y-p.y)>cym+e.r)continue;shadow(e.x,e.y+e.r*.85,e.r*1.05);const o=RLP[rn]||(RLP[rn]={y:0,e:null,pl:0,pet:0});rn++;o.y=e.y;o.e=e;list.push(o)}
 list.push(RL_PL);RL_PL.y=p.y;if(G.pet){RL_PET.y=G.pet.y;list.push(RL_PET)}for(const t of tall)list.push(t);list.sort(byY);
 for(const o of list){if(o.e)drawEnemy(o.e);else if(o.pl)drawPlayer();else if(o.pet)drawPet();else{const D=o.T.D,dx=o.deco.x,dy=o.deco.y,hide=p.y<dy&&p.y>dy-D.ay-10&&Math.abs(p.x-dx)<D.w*.55;if(hide)ctx.globalAlpha=.38;ctx.imageSmoothingEnabled=false;ctx.drawImage(o.T.c,snap(dx-D.ax),snap(dy-D.ay),D.w,D.h);ctx.globalAlpha=1}}
 lightPass(p.x,p.y,glows);
 drawOrbitals();drawSpins();drawTornados();drawRings();drawProjectiles();drawShields();drawFalcon();drawAngel();drawFX();drawParts();
 updAmb(G.paused||G.modal?0:dt,p.x,p.y,mi);drawAmb(mi);
 drawNums();
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.imageSmoothingEnabled=true;
 ctx.drawImage(vigTex(mi),0,0,W,H);
 if(G.flash>0){add(1);ctx.fillStyle=rgba('#fff3c0',G.flash*.5);ctx.fillRect(0,0,W,H);add(0)}
 if(G.hurt>0){const gr=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.hypot(W,H)/2);gr.addColorStop(0,'rgba(255,0,0,0)');gr.addColorStop(1,'rgba(255,20,20,'+G.hurt*1.4+')');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H)}
 hud();
}
function renderDemo(dt){
 demo.t+=dt;const mi=save.map||0,cx=demo.t*22,cy=demo.t*9;
 const {tall,glows}=renderWorld(mi,cx,cy,dt);drawDecoGlows(glows);
 if(!demo.mobs.length)for(let i=0;i<12;i++)demo.mobs.push({x:(Math.random()-.5)*VW*2,y:(Math.random()-.5)*VH*2,type:['gota','cogumelo','gota','abelha','fantasma','lobo'][i%6],r:12,ph:Math.random()*6,col:['#7fe06a','#ffc84a','#ff9ed0','#7fd4ff'][i%4],vx:(Math.random()-.5)*30});
 const list=[];for(const m of demo.mobs){m.ph+=dt;m.x+=(m.vx+22)*dt;m.y+=9*dt;if(m.x-cx>VW+40)m.x-=VW*2+80;if(m.x-cx<-VW-40)m.x+=VW*2+80;if(m.y-cy>VH+40)m.y-=VH*2+80;list.push({y:m.y,m})}
 for(const t of tall)list.push(t);list.sort((a,b)=>a.y-b.y);
 for(const o of list){if(o.m){const m=o.m;shadow(m.x,m.y+m.r*.85,m.r);(mobDraw(m.type,m.x,m.y+m.r,m.ph,m.col,m.vx<-22?-1:1)||blit(bake(m.type,monFrame(m.type,m.ph),m.type==='gota'?m.col:null),m.x,m.y+m.r,2,FLIP[m.type]&&m.vx<-22))}else{ctx.imageSmoothingEnabled=false;ctx.drawImage(o.T.c,snap(o.deco.x-o.T.D.ax),snap(o.deco.y-o.T.D.ay),o.T.D.w,o.T.D.h)}}
 updAmb(dt,cx,cy,mi);drawAmb(mi);
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(vigTex(mi),0,0,W,H);
}

// ================= HUD =================
function fmtN(v){return v>=1e15?v.toExponential(1).replace('e+','e'):v>=1e12?(v/1e12).toFixed(1)+'T':v>=1e9?(v/1e9).toFixed(1)+'B':v>=1e6?(v/1e6).toFixed(1)+'M':v>=1e4?(v/1e3).toFixed(0)+'k':v>=1e3?(v/1e3).toFixed(1)+'k':Math.round(v)+''}
function fmt(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function gloss(x,y,w,h,f,c1,c2,txt){const r=h/2;ctx.fillStyle='rgba(6,8,24,.85)';rr(x-2,y-2,w+4,h+4,r+2);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=1;ctx.stroke();
 if(f>0){const fw=Math.max(h,w*Math.min(1,f)),g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;rr(x,y,fw,h,r);ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';rr(x+3,y+1.5,Math.max(0,fw-6),h*.32,h*.16);ctx.fill()}
 if(txt){ctx.font=Math.round(h*.78)+'px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.lineJoin='round';ctx.strokeText(txt,x+w/2,y+h*.8);ctx.fillStyle='#fff';ctx.fillText(txt,x+w/2,y+h*.8)}}
function hudText(t,x,y,sz,col,align){ctx.font=sz+'px "Lilita One",sans-serif';ctx.textAlign=align||'left';ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='rgba(5,5,20,.85)';ctx.strokeText(t,x,y);ctx.fillStyle=col||'#fff';ctx.fillText(t,x,y)}
function skull(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#f4f0e6';ctx.strokeStyle='#1a1230';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,-2,8,Math.PI*.85,Math.PI*2.15);ctx.lineTo(4,6);ctx.lineTo(-4,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#1a1230';ctx.beginPath();ctx.arc(-3.2,-1.5,2.3,0,7);ctx.arc(3.2,-1.5,2.3,0,7);ctx.fill();ctx.restore()}
function coin(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,7);const g=ctx.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);g.addColorStop(0,'#fff6c0');g.addColorStop(.6,'#ffd24a');g.addColorStop(1,'#b87a0a');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#5a3a00';ctx.lineWidth=1.4;ctx.stroke()}
function hud(){
 const p=G.p,T=10,cls=CLASSES[p.cls];
 const bx=48,bw=W-bx-12;gloss(bx,T+3,bw,15,p.xp/p.next,'#7ff0ff','#1e7ae0');
 ctx.save();ctx.translate(28,T+11);ctx.rotate(Math.PI/4);const dg=ctx.createLinearGradient(-15,-15,15,15);dg.addColorStop(0,'#9fd8ff');dg.addColorStop(1,'#1e4aa0');ctx.fillStyle=dg;rr(-15,-15,30,30,5);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#ffe08a';ctx.stroke();ctx.restore();hudText(p.lv+'',28,T+18,19,'#ffffff','center');
 const hw=Math.min(190,W*.46);gloss(bx,T+26,hw,12,p.hp/p.maxHp,p.hp/p.maxHp>.35?'#9dff7a':'#ff9a8a',p.hp/p.maxHp>.35?'#17a84a':'#c41a10',Math.ceil(p.hp)+' / '+p.maxHp);
 hudText((G.endless?'∞ ':'')+fmt(G.t),bx,T+60,18,'#ffffff');
 if(G.magT>0){const mg=bake('magnet',0);blit(mg,bx+8,T+152,2);ctx.imageSmoothingEnabled=true;hudText(Math.ceil(G.magT)+'s',bx+22,T+148,16,G.magT<10&&Math.floor(G.t*4)%2?'#ff8a8a':'#ffd0d0')}
 if(G.autoMsg){const a=Math.min(1,G.autoMsg.life*2);ctx.globalAlpha=a;hudText(G.autoMsg.t,W/2,H-82-(1.6-G.autoMsg.life)*14,15,'#bfe6ff','center');ctx.globalAlpha=1}
 hudText(p.job?JOBS[p.job].nome:cls.nome,bx+(G.endless?70:52),T+60,13,cls.cor);
 skull(W-22,T+33,1);hudText(G.kills+'',W-36,T+39,17,'#ffffff','right');
 coin(W-22,T+54,7);hudText(G.gold+'',W-36,T+60,17,'#ffe066','right');
 if(G.showDmg){const ent=Object.entries(G.dmgBy).sort((a,b)=>b[1]-a[1]),pw=184,px=W-pw-10,py=T+128;ctx.fillStyle='rgba(10,12,34,.82)';rr(px,py,pw,30+Math.max(1,ent.length)*28,12);ctx.fill();ctx.strokeStyle='rgba(255,210,110,.6)';ctx.lineWidth=1.5;ctx.stroke();
  hudText('Dano · DPS',px+10,py+20,14,'#ffd36b');let yy=py+28;
  for(const[k,v]of ent){ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='left';ctx.fillStyle='#e8ecff';ctx.fillText(wName(k),px+10,yy+10);ctx.textAlign='right';ctx.fillText(fmtN(v)+' · '+fmtN(v/Math.max(1,G.t))+'/s',px+pw-10,yy+10);
   ctx.fillStyle='rgba(255,255,255,.1)';rr(px+10,yy+14,pw-20,6,3);ctx.fill();ctx.fillStyle=wCol(k);rr(px+10,yy+14,(pw-20)*v/ent[0][1],6,3);ctx.fill();yy+=28}}
 const ws=Object.keys(p.weapons),sz=44,gap=7,tot=ws.length*(sz+gap)-gap,hx=(W-tot)/2,hy=H-sz-16;
 ws.forEach((id,i)=>{const w=p.weapons[id],x=hx+i*(sz+gap);if(w.evo){add(1);glow(x+sz/2,hy+sz/2,sz*.9,'#ffd24a',.6);add(0)}ctx.drawImage(icon('sk:'+id),x,hy,sz,sz);
  if(w.cdMax>.35&&w.cd>0){const f=Math.min(1,w.cd/w.cdMax);ctx.save();rr(x+2,hy+2,sz-4,sz-4,9);ctx.clip();ctx.fillStyle='rgba(5,5,20,.6)';ctx.beginPath();ctx.moveTo(x+sz/2,hy+sz/2);ctx.arc(x+sz/2,hy+sz/2,sz,-Math.PI/2,-Math.PI/2+f*6.283);ctx.closePath();ctx.fill();ctx.restore()}
  hudText(w.evo?'★':w.lv>=WMAX?'MAX':w.lv+'',x+sz-4,hy+sz-4,w.lv>=WMAX&&!w.evo?11:13,w.evo?'#ffd24a':'#ffffff','right')});
 if(G.boss){const b=G.boss,ww=Math.min(W-30,400),x=(W-ww)/2,y=hy-40;ctx.fillStyle='rgba(10,6,20,.85)';rr(x-4,y-20,ww+8,38,10);ctx.fill();ctx.strokeStyle='rgba(255,90,70,.7)';ctx.lineWidth=1.5;ctx.stroke();
  skull(x+10,y-7,.8);hudText(b.nome,x+24,y-2,14,'#ffb0a0');gloss(x+4,y+4,ww-8,9,b.hp/b.max,'#ff8a6a','#b0160a')}
 if(G.banner){const B=G.banner,age=B.max-B.life,s=age<.18?.6+age*2.2:1,a=Math.min(1,B.life*2);ctx.save();ctx.globalAlpha=a;ctx.translate(W/2,H*.37);ctx.scale(s,s);ctx.font='30px "Lilita One",sans-serif';ctx.textAlign='center';ctx.lineJoin='round';
  ctx.lineWidth=7;ctx.strokeStyle='#2a1400';ctx.strokeText(B.t,0,0);const g=ctx.createLinearGradient(0,-24,0,4);g.addColorStop(0,'#fffbe0');g.addColorStop(.5,'#ffd36b');g.addColorStop(1,'#ff9a1a');ctx.fillStyle=g;ctx.shadowColor='rgba(255,180,60,.8)';ctx.shadowBlur=18;ctx.fillText(B.t,0,0);ctx.restore()}
 if(G.hint>0){const a=Math.min(1,G.hint),y=H*.7,x=W/2+Math.sin(G.t*3)*26;ctx.globalAlpha=a;ctx.fillStyle='rgba(8,10,30,.55)';rr(W/2-130,y-58,260,84,18);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(W/2,y-18,22,0,7);ctx.stroke();
  const g=ctx.createRadialGradient(x-4,y-22,2,x,y-18,13);g.addColorStop(0,'#ffffff');g.addColorStop(1,'rgba(170,200,255,.6)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y-18,12,0,7);ctx.fill();hudText('Arraste o dedo para andar',W/2,y+18,16,'#ffe9a8','center');ctx.globalAlpha=1}
 if(joy.on){ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=2.5;ctx.fillStyle='rgba(120,160,255,.12)';ctx.beginPath();ctx.arc(joy.ox,joy.oy,56,0,7);ctx.fill();ctx.stroke();const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.hypot(dx,dy),k=d>45?45/d:1;const g=ctx.createRadialGradient(joy.ox+dx*k-6,joy.oy+dy*k-6,2,joy.ox+dx*k,joy.oy+dy*k,24);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(150,180,255,.35)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(joy.ox+dx*k,joy.oy+dy*k,24,0,7);ctx.fill()}
}

// ================= ICONS =================
function gfl(c1,c2,y0,y1){const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=OUT;ctx.stroke()}
function gSword(x,y,ang,s,c1,c2){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(3.6,-13);ctx.lineTo(3.6,5);ctx.lineTo(-3.6,5);ctx.lineTo(-3.6,-13);ctx.closePath();gfl(c1||'#ffffff',c2||'#8aa6d0',-19,5);ctx.beginPath();ctx.roundRect(-9,5,18,3.8,1.5);gfl('#ffe7a0','#c88a1a',5,9);ctx.beginPath();ctx.rect(-1.9,8.8,3.8,7);gfl('#b07a4a','#5a3a1a',8,16);ctx.beginPath();ctx.arc(0,17.6,2.8,0,7);gfl('#ffe7a0','#c88a1a',15,20);ctx.restore()}
function gArrow(x,y,ang,s,col){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(s,s);ctx.lineWidth=3.6;ctx.strokeStyle=OUT;ctx.beginPath();ctx.moveTo(-17,0);ctx.lineTo(10,0);ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#ecc890';ctx.stroke();ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(8,-6);ctx.lineTo(8,6);ctx.closePath();gfl('#ffffff',col||'#9ad0ff',-6,6);ctx.beginPath();ctx.moveTo(-15,0);ctx.lineTo(-21,-6);ctx.lineTo(-11,-1);ctx.lineTo(-11,1);ctx.lineTo(-21,6);ctx.closePath();gfl('#ffffff',col||'#ff8a8a',-6,6);ctx.restore()}
function gFlame(x,y,s,c1,c2){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(0,-17);ctx.bezierCurveTo(8,-8,12,0,10,6);ctx.bezierCurveTo(8,13,-8,13,-10,6);ctx.bezierCurveTo(-12,-1,-5,-4,-3,-10);ctx.bezierCurveTo(-1,-6,2,-5,0,-17);ctx.closePath();gfl(c1||'#fff2a0',c2||'#ff4a1a',-17,13);ctx.beginPath();ctx.moveTo(0,-4);ctx.bezierCurveTo(5,1,6,5,4,8);ctx.bezierCurveTo(2,11,-3,11,-4,8);ctx.bezierCurveTo(-5,4,-2,2,0,-4);ctx.closePath();ctx.fillStyle='#fffbe0';ctx.fill();ctx.restore()}
function gBolt(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(3,-19);ctx.lineTo(-9,2);ctx.lineTo(-1,2);ctx.lineTo(-4,19);ctx.lineTo(9,-3);ctx.lineTo(1,-3);ctx.closePath();gfl('#ffffff','#5fb0ff',-19,19);ctx.restore()}
function gSnow(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineCap='round';for(const[lw,c]of[[5.5,OUT],[2.8,'#e6fbff']]){ctx.lineWidth=lw;ctx.strokeStyle=c;ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3,cx2=Math.cos(a),sy=Math.sin(a);ctx.moveTo(0,0);ctx.lineTo(cx2*16,sy*16);ctx.moveTo(cx2*9,sy*9);ctx.lineTo(cx2*9+Math.cos(a+.8)*5,sy*9+Math.sin(a+.8)*5);ctx.moveTo(cx2*9,sy*9);ctx.lineTo(cx2*9+Math.cos(a-.8)*5,sy*9+Math.sin(a-.8)*5)}ctx.stroke()}ctx.restore()}
function gOrb(x,y,r,col){ctx.beginPath();ctx.arc(x,y,r,0,7);const g=ctx.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.5,col);g.addColorStop(1,darken(col,.5));ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=OUT;ctx.stroke()}
function gStar(x,y,r,n,col){ctx.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,r2=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*r2,y+Math.sin(a)*r2)}ctx.closePath();gfl('#ffffff',col,y-r,y+r)}
function gHeart(x,y,s,col){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(0,14);ctx.bezierCurveTo(-18,2,-14,-14,0,-6);ctx.bezierCurveTo(14,-14,18,2,0,14);ctx.closePath();gfl(lighten(col,.45),darken(col,.25),-14,14);ctx.restore()}
function gHammer(x,y,ang,s){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(s,s);ctx.beginPath();ctx.rect(-2.2,-5,4.4,23);gfl('#d0a060','#6a4a20',-5,18);ctx.beginPath();ctx.roundRect(-12,-15,24,12,3);gfl('#fff2b8','#c88a1a',-15,-3);ctx.fillStyle='#ffffff';ctx.fillRect(-1.6,-13.5,3.2,9);ctx.fillRect(-4.5,-11,9,3.2);ctx.restore()}
function gShield(x,y,s,col){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(14,-11);ctx.quadraticCurveTo(14,8,0,18);ctx.quadraticCurveTo(-14,8,-14,-11);ctx.closePath();gfl(lighten(col,.45),darken(col,.35),-17,18);ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(0,11);ctx.moveTo(-7,-3);ctx.lineTo(7,-3);ctx.strokeStyle='#ffe28a';ctx.lineWidth=2.6;ctx.stroke();ctx.restore()}
function gCross(x,y,s,col){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(-4,-18);ctx.lineTo(4,-18);ctx.lineTo(4,-6);ctx.lineTo(14,-6);ctx.lineTo(14,2);ctx.lineTo(4,2);ctx.lineTo(4,18);ctx.lineTo(-4,18);ctx.lineTo(-4,2);ctx.lineTo(-14,2);ctx.lineTo(-14,-6);ctx.lineTo(-4,-6);ctx.closePath();gfl('#ffffff',col||'#ffd24a',-18,18);ctx.restore()}
function gFist(x,y,s,col){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.roundRect(-11,-10,21,18,5);gfl(lighten(col,.45),darken(col,.2),-10,8);ctx.strokeStyle=OUT;ctx.lineWidth=1.4;ctx.beginPath();for(const xx of[-6,-1,4]){ctx.moveTo(xx,-10);ctx.lineTo(xx,-3)}ctx.stroke();ctx.beginPath();ctx.roundRect(-15,-3,7,10,3);gfl(lighten(col,.35),darken(col,.25),-3,7);ctx.beginPath();ctx.rect(-6,8,13,9);gfl(darken(col,.1),darken(col,.45),8,17);ctx.restore()}
function gBird(x,y,s,col){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(-19,-6);ctx.quadraticCurveTo(-8,-15,0,-3);ctx.quadraticCurveTo(8,-15,19,-6);ctx.quadraticCurveTo(8,-3,4,3);ctx.lineTo(0,13);ctx.lineTo(-4,3);ctx.quadraticCurveTo(-8,-3,-19,-6);ctx.closePath();gfl(lighten(col,.4),darken(col,.35),-15,13);ctx.fillStyle='#ffd24a';ctx.beginPath();ctx.moveTo(-2,-2);ctx.lineTo(0,3);ctx.lineTo(2,-2);ctx.fill();ctx.restore()}
function gRune(x,y,r,col){ctx.strokeStyle=col;ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();for(const off of[-Math.PI/2,Math.PI/2]){ctx.beginPath();for(let i=0;i<3;i++){const a=off+i*2.094;ctx.lineTo(x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8)}ctx.closePath();ctx.stroke()}}
function gSun(x,y,r,col){ctx.strokeStyle=lighten(col,.3);ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.moveTo(x+Math.cos(a)*(r+3),y+Math.sin(a)*(r+3));ctx.lineTo(x+Math.cos(a)*(r+8),y+Math.sin(a)*(r+8))}ctx.stroke();ctx.lineCap='butt';gOrb(x,y,r,col)}
function gBoot(x,y,s,col){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(-8,-16);ctx.lineTo(4,-16);ctx.lineTo(4,4);ctx.lineTo(15,8);ctx.quadraticCurveTo(17,14,12,15);ctx.lineTo(-8,15);ctx.closePath();gfl(lighten(col,.35),darken(col,.35),-16,15);ctx.fillStyle='#ffd24a';ctx.fillRect(-8,-12,12,3);ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-12,-9);ctx.lineTo(-19,-6);ctx.moveTo(-12,-1);ctx.lineTo(-19,2);ctx.stroke();ctx.restore()}
function gMagnet(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineWidth=13;ctx.strokeStyle=OUT;ctx.beginPath();ctx.arc(0,-1,10,Math.PI,0);ctx.lineTo(10,12);ctx.moveTo(-10,-1);ctx.lineTo(-10,12);ctx.stroke();ctx.lineWidth=9;ctx.strokeStyle='#ff4a4a';ctx.stroke();ctx.fillStyle='#e8eef8';ctx.fillRect(-14.5,8,9,6);ctx.fillRect(5.5,8,9,6);ctx.restore()}
function gLeaf(x,y,s,col,ang){ctx.save();ctx.translate(x,y);ctx.rotate(ang||0);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(-12,14);ctx.quadraticCurveTo(-14,-12,14,-14);ctx.quadraticCurveTo(12,12,-12,14);ctx.closePath();gfl(lighten(col,.45),darken(col,.3),-14,14);ctx.strokeStyle='#f0fff0';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-10,12);ctx.lineTo(9,-9);ctx.stroke();ctx.restore()}
function gBook(x,y,s,col){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.roundRect(-13,-15,26,30,3);gfl(lighten(col,.3),darken(col,.4),-15,15);ctx.fillStyle='#f6ecd0';ctx.fillRect(-10,-12,3,24);gStar(3,0,7,4,'#ffffff');ctx.restore()}
function gPlus(x,y,s,col){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(-5,-15);ctx.lineTo(5,-15);ctx.lineTo(5,-5);ctx.lineTo(15,-5);ctx.lineTo(15,5);ctx.lineTo(5,5);ctx.lineTo(5,15);ctx.lineTo(-5,15);ctx.lineTo(-5,5);ctx.lineTo(-15,5);ctx.lineTo(-15,-5);ctx.lineTo(-5,-5);ctx.closePath();gfl(lighten(col,.5),darken(col,.25),-15,15);ctx.restore()}
const SKG={
 espada:()=>gSword(24,25,-.75,1),
 laminas:()=>{for(const a of[-1.15,-.75,-.35])gSword(24,28,a,.7,'#f0faff','#5aa8ff')},
 impacto:()=>{gStar(24,26,17,8,'#ffa040');ctx.strokeStyle=OUT;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(24,26);ctx.lineTo(16,36);ctx.moveTo(24,26);ctx.lineTo(33,33);ctx.stroke()},
 estocada:()=>{ctx.save();ctx.translate(24,24);ctx.rotate(-.75);ctx.beginPath();ctx.rect(-2,-6,4,26);gfl('#c89a5a','#6a4a20',-6,20);ctx.beginPath();ctx.moveTo(0,-21);ctx.lineTo(6,-8);ctx.lineTo(0,-5);ctx.lineTo(-6,-8);ctx.closePath();gfl('#ffffff','#ffd24a',-21,-5);ctx.restore()},
 lanca:()=>{ctx.strokeStyle='#ffe08a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(24,30,15,-2.6,-.5);ctx.stroke();SKG.estocada()},
 cruz:()=>gCross(24,24,1,'#ffd24a'),
 fogo:()=>gFlame(24,25,1),
 esferas:()=>{for(let i=0;i<3;i++){const a=i*2.094-Math.PI/2;gOrb(24+Math.cos(a)*10,25+Math.sin(a)*10,6.5,'#ff8a2a')}ctx.strokeStyle='#ffe08a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(24,25,15,0,4.5);ctx.stroke()},
 raio:()=>gBolt(24,24,1),
 gelo:()=>gSnow(24,24,1),
 meteoro:()=>{gFlame(30,18,.75,'#ffe08a','#ff4a1a');gOrb(20,29,9,'#8a4a2a')},
 misseis:()=>{gStar(16,18,8,4,'#c98bff');gStar(31,22,7,4,'#c98bff');gStar(22,34,7,4,'#c98bff')},
 flecha:()=>gArrow(24,24,-.75,1,'#8cff5a'),
 chuva:()=>{for(const x of[14,24,34])gArrow(x,24,Math.PI/2,.55,'#b4ff6a')},
 perfurante:()=>{ctx.strokeStyle='#5affc8';ctx.lineWidth=2;ctx.beginPath();for(const y of[16,32]){ctx.moveTo(6,y);ctx.lineTo(18,y)}ctx.stroke();gArrow(26,24,0,1.05,'#5affc8')},
 armadilha:()=>gRune(24,24,15,'#e8ff6a'),
 falcao:()=>gBird(24,25,1,'#c08a4a'),
 rajada:()=>{for(const a of[-1.25,-.75,-.25])gArrow(24,28,a,.62,'#c8ff6a')},
 aura:()=>gSun(24,24,10,'#ffd24a'),
 orbe:()=>{gOrb(17,20,8,'#fff0a0');gOrb(31,29,8,'#fff0a0')},
 luz:()=>{const g=ctx.createLinearGradient(0,4,0,44);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,246,200,1)');ctx.fillStyle=g;ctx.fillRect(18,4,12,36);gStar(24,34,9,4,'#ffe680')},
 cura:()=>gPlus(24,24,1,'#6dff8e'),
 exorcismo:()=>{ctx.strokeStyle='#ffe680';ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(24,24,16,0,7);ctx.stroke();gCross(24,24,.65,'#ffe680')},
 lancada:()=>{ctx.save();ctx.translate(24,24);ctx.rotate(-.75);ctx.beginPath();ctx.rect(-2,-4,4,26);gfl('#e8c890','#8a5a20',-4,22);ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(7,-8);ctx.lineTo(0,-4);ctx.lineTo(-7,-8);ctx.closePath();gfl('#ffffff','#7fe8d8',-22,-4);ctx.restore()},
 giro:()=>{ctx.strokeStyle='#bff4ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(24,24,17,.3,5.6);ctx.stroke();SKG.lancada()},
 dardos:()=>{for(const[x,y]of[[14,30],[24,24],[34,18]]){ctx.save();ctx.translate(x,y);ctx.rotate(-.75);ctx.beginPath();ctx.rect(-1.5,-2,3,16);gfl('#e8c890','#8a5a20',-2,14);ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(4,-3);ctx.lineTo(-4,-3);ctx.closePath();gfl('#ffffff','#c0c8d8',-11,-3);ctx.restore()}},
 salto:()=>{gStar(24,36,10,8,'#ffb347');ctx.save();ctx.translate(24,18);ctx.beginPath();ctx.rect(-2.2,-16,4.4,20);gfl('#e8c890','#8a5a20',-16,4);ctx.beginPath();ctx.moveTo(0,14);ctx.lineTo(7,2);ctx.lineTo(-7,2);ctx.closePath();gfl('#ffffff','#7fd0e0',2,14);ctx.restore()},
 trovao:()=>{gBolt(18,24,.8);gBolt(32,22,.65)},
 sopro:()=>{gFlame(30,24,.9,'#fff2a0','#ff4a1a');gFlame(16,28,.6,'#ffe08a','#ff6a1a')},
 furia:()=>{ctx.strokeStyle='#ff6a5a';ctx.lineWidth=4;ctx.lineCap='round';for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(12+i*9,8);ctx.quadraticCurveTo(18+i*9,24,10+i*9,40);ctx.stroke()}ctx.strokeStyle='#ffffff';ctx.lineWidth=1.4;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(12+i*9,8);ctx.quadraticCurveTo(18+i*9,24,10+i*9,40);ctx.stroke()}ctx.lineCap='butt'},
 florete:()=>{ctx.save();ctx.translate(24,24);ctx.rotate(-.75);ctx.strokeStyle='#ffffff';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(0,-21);ctx.lineTo(0,10);ctx.stroke();ctx.beginPath();ctx.arc(0,12,6,Math.PI,0);ctx.strokeStyle='#ffd24a';ctx.lineWidth=2.6;ctx.stroke();ctx.beginPath();ctx.rect(-1.6,12,3.2,7);gfl('#c89a5a','#6a4a20',12,19);ctx.restore()},
 rajadaesp:()=>{ctx.strokeStyle='#ffd0e0';ctx.lineWidth=2.2;ctx.lineCap='round';for(const a of[-1.2,-.85,-.5,-.15]){ctx.beginPath();ctx.moveTo(8,40);ctx.lineTo(8+Math.cos(a)*34,40+Math.sin(a)*34);ctx.stroke()}ctx.lineCap='butt';gStar(36,12,5,4,'#ffffff')},
 cortex:()=>{ctx.lineCap='round';for(const[c,w]of[['#ffb347',7],['#ffffff',2.6]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(8,8);ctx.lineTo(40,40);ctx.moveTo(40,8);ctx.lineTo(8,40);ctx.stroke()}ctx.lineCap='butt'},
 fantasmas:()=>{for(const[x,a]of[[14,.2],[24,0],[34,-.2]]){ctx.save();ctx.translate(x,24);ctx.rotate(a);ctx.globalAlpha=.85;ctx.strokeStyle='#e8c8ff';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(0,10);ctx.stroke();ctx.beginPath();ctx.arc(0,12,5,Math.PI,0);ctx.stroke();ctx.restore()}ctx.globalAlpha=1},
 petalas:()=>{for(let i=0;i<5;i++){const a=i*1.256;ctx.save();ctx.translate(24+Math.cos(a)*11,24+Math.sin(a)*11);ctx.rotate(a);ctx.beginPath();ctx.ellipse(0,0,8,4,0,0,7);gfl('#ffffff','#ff5a8a',-4,4);ctx.restore()}gOrb(24,24,4,'#ffd24a')},
 mil:()=>{ctx.strokeStyle='#fff0f6';ctx.lineWidth=1.8;for(let i=0;i<9;i++){const a=-.9+i*.1,r=20+(i%3)*6;ctx.beginPath();ctx.moveTo(8,40);ctx.lineTo(8+Math.cos(a)*r*1.4,40+Math.sin(a)*r*1.4);ctx.stroke()}gStar(38,12,6,4,'#ffd0e0')},
 onda:()=>{ctx.lineCap='round';for(const[c,w]of[['#ffb020',9],['#fff2b0',4]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(14,24,20,-1.1,1.1);ctx.stroke()}ctx.lineCap='butt';gStar(36,24,6,4,'#ffffff')},
 lancagelo:()=>{ctx.save();ctx.translate(24,24);ctx.rotate(-.75);ctx.beginPath();ctx.moveTo(19,0);ctx.lineTo(4,-6);ctx.lineTo(-20,-2.5);ctx.lineTo(-20,2.5);ctx.lineTo(4,6);ctx.closePath();gfl('#ffffff','#5fc8f0',-6,6);ctx.restore();gSnow(12,36,.35)},
 anelfogo:()=>{ctx.save();ctx.translate(24,27);ctx.scale(1,.55);ctx.strokeStyle='#ff7a2a';ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.stroke();ctx.strokeStyle='#ffe08a';ctx.lineWidth=2.5;ctx.stroke();ctx.restore();for(const x of[10,24,38])gFlame(x,x===24?19:24,.42,'#fff2a0','#ff4a1a')},
 buraconegro:()=>{ctx.strokeStyle='#d8a8ff';ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(24,24,8+i*5,i*2,i*2+3.4);ctx.stroke()}ctx.fillStyle='#0a0414';ctx.beginPath();ctx.arc(24,24,7,0,7);ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5;ctx.stroke()},
 corrente:()=>{ctx.strokeStyle='#bfe6ff';ctx.lineWidth=3.5;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(6,12);ctx.lineTo(16,22);ctx.lineTo(12,26);ctx.lineTo(26,30);ctx.lineTo(22,34);ctx.lineTo(40,38);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=1.4;ctx.stroke();for(const[x,y]of[[6,12],[26,30],[40,38]])gOrb(x,y,4,'#7fc8ff')},
 explosiva:()=>{gStar(33,15,10,8,'#ff8a2a');gArrow(20,28,-.75,.85,'#ffb347')},
 espectral:()=>{for(const[x,y,a]of[[14,32,-1],[24,22,-.8],[34,30,-.6]])gArrow(x,y,a,.58,'#7fffe8')},
 tornado:()=>{ctx.strokeStyle='#e8fff0';ctx.lineCap='round';for(let i=0;i<5;i++){ctx.lineWidth=3.4-i*.4;ctx.beginPath();ctx.ellipse(24+i*1.2,38-i*7,5+i*3.6,2+i,0,0,5.2);ctx.stroke()}ctx.lineCap='butt';gLeaf(36,14,.32,'#8fe07a',.6)},
 anjo:()=>{for(const s of[-1,1]){ctx.save();ctx.translate(24,24);ctx.scale(s,1);ctx.beginPath();ctx.moveTo(2,0);ctx.quadraticCurveTo(12,-16,21,-10);ctx.quadraticCurveTo(15,-4,19,0);ctx.quadraticCurveTo(11,4,14,8);ctx.quadraticCurveTo(6,6,2,4);ctx.closePath();gfl('#ffffff','#e8d08a',-16,8);ctx.restore()}gOrb(24,23,6,'#fff6c0');ctx.strokeStyle='#ffd24a';ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(24,12,7,2.4,0,0,7);ctx.stroke()},
 estrelas:()=>{ctx.strokeStyle='rgba(255,230,250,.8)';ctx.lineWidth=2.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(40,6);ctx.lineTo(28,20);ctx.moveTo(26,4);ctx.lineTo(16,16);ctx.stroke();ctx.lineCap='butt';gStar(26,24,10,5,'#ffd86a');gStar(14,34,6,5,'#ff8ad8');gStar(36,34,5,5,'#8fe8ff')},
 barreira:()=>{ctx.beginPath();ctx.arc(24,24,17,0,7);const g=ctx.createRadialGradient(20,18,2,24,24,18);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.7,'rgba(150,215,255,.45)');g.addColorStop(1,'rgba(200,235,255,.95)');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.stroke();gCross(24,25,.45,'#ffd24a')},
 redemoinho:()=>{ctx.strokeStyle='#cfe8ff';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(24,24,18,.4,5.2);ctx.stroke();for(let i=0;i<3;i++){const a=i*2.094-.4;gSword(24+Math.cos(a)*8,24+Math.sin(a)*8,a+Math.PI/2+.6,.5,'#f0faff','#5aa8ff')}},
 espadas:()=>{for(const[x,y]of[[12,18],[24,28],[36,16]])gSword(x,y,Math.PI,.55,'#ffffff','#9fd6ff');gStar(24,40,5,4,'#dff4ff')},
 martelo:()=>gHammer(24,27,-.6,1),
 grito:()=>{ctx.strokeStyle='#ffd0a0';ctx.lineWidth=3;ctx.lineCap='round';for(const r of[9,15,21]){ctx.beginPath();ctx.arc(13,24,r,-.75,.75);ctx.stroke()}ctx.lineCap='butt';gStar(12,24,9,5,'#ff7a5a')},
 escudo:()=>{ctx.strokeStyle='#fff3c0';ctx.lineWidth=2.2;ctx.lineCap='round';ctx.beginPath();for(const y of[15,24,33]){ctx.moveTo(4,y);ctx.lineTo(12,y)}ctx.stroke();ctx.lineCap='butt';gShield(28,24,.95,'#4f86e6')},
 circulo:()=>{ctx.save();ctx.translate(24,31);ctx.scale(1,.42);ctx.strokeStyle='#fff6b0';ctx.lineWidth=4.5;ctx.beginPath();ctx.arc(0,0,19,0,7);ctx.stroke();ctx.strokeStyle='#ffd24a';ctx.lineWidth=2;ctx.stroke();ctx.restore();gPlus(24,20,.62,'#6dff8e')},
 ira:()=>{const g=ctx.createLinearGradient(0,2,0,40);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,240,170,1)');ctx.fillStyle=g;ctx.fillRect(17,2,14,34);gStar(24,34,11,4,'#ffd24a');gStar(11,13,5,4,'#fff3b0');gStar(37,17,4,4,'#fff3b0')},
 chi:()=>{ctx.strokeStyle='#ffe0a0';ctx.lineWidth=2;ctx.beginPath();for(const y of[18,24,30]){ctx.moveTo(5,y);ctx.lineTo(13,y)}ctx.stroke();gFist(27,24,.95,'#ffb07a')},
};
const PSG={forca:()=>gFist(24,24,1,'#ff8a7a'),agilidade:()=>gLeaf(24,24,1,'#5ff0d0',.4),vitalidade:()=>gHeart(24,25,1,'#ff5a8a'),botas:()=>gBoot(24,24,1,'#c88a52'),ima:()=>gMagnet(24,24,1),regen:()=>{gLeaf(22,25,.9,'#5fdc5a');gPlus(34,15,.38,'#ffffff')},armadura:()=>gShield(24,24,1,'#9aaccc'),sorte:()=>gBook(24,24,1,'#f2b830')};
const ITG={
 Lâmina:()=>gSword(24,25,-.75,1),
 Cajado:()=>{ctx.save();ctx.translate(24,24);ctx.rotate(-.7);ctx.beginPath();ctx.rect(-2,-10,4,30);gfl('#c08a4a','#5a3a1a',-10,20);ctx.restore();gOrb(31,16,7,'#7fd4ff')},
 Arco:()=>{ctx.strokeStyle=OUT;ctx.lineWidth=5.5;ctx.beginPath();ctx.arc(14,24,17,-1.2,1.2);ctx.stroke();ctx.strokeStyle='#d8a050';ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(20.2,8);ctx.lineTo(20.2,40);ctx.stroke();gArrow(28,24,0,.55)},
 Maça:()=>{ctx.save();ctx.translate(24,24);ctx.rotate(-.7);ctx.beginPath();ctx.rect(-2,-2,4,22);gfl('#c08a4a','#5a3a1a',-2,20);ctx.restore();gStar(30,17,10,8,'#c0c8d8');gOrb(30,17,5,'#e0e6f0')},
 Cota:()=>{ctx.beginPath();ctx.moveTo(10,10);ctx.lineTo(18,7);ctx.lineTo(24,11);ctx.lineTo(30,7);ctx.lineTo(38,10);ctx.lineTo(36,22);ctx.lineTo(33,22);ctx.lineTo(33,40);ctx.lineTo(15,40);ctx.lineTo(15,22);ctx.lineTo(12,22);ctx.closePath();gfl('#e8eef8','#7a8aa8',7,40);ctx.strokeStyle='rgba(30,30,60,.35)';ctx.lineWidth=1;for(let y=16;y<40;y+=4){ctx.beginPath();ctx.moveTo(15,y);ctx.lineTo(33,y);ctx.stroke()}},
 Manto:()=>{ctx.beginPath();ctx.moveTo(16,8);ctx.lineTo(32,8);ctx.quadraticCurveTo(38,26,40,40);ctx.lineTo(8,40);ctx.quadraticCurveTo(10,26,16,8);ctx.closePath();gfl('#c84ae0','#4a1a6a',8,40);gOrb(24,11,4,'#ffd24a')},
 Couraça:()=>{ctx.beginPath();ctx.moveTo(14,12);ctx.lineTo(34,12);ctx.lineTo(33,38);ctx.quadraticCurveTo(24,42,15,38);ctx.closePath();gfl('#ffe7a0','#b07a1a',12,40);for(const x of[10,38]){ctx.beginPath();ctx.ellipse(x,14,6,5,0,0,7);gfl('#fff2c0','#c08a2a',9,19)}ctx.strokeStyle='#7a4a00';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(24,14);ctx.lineTo(24,38);ctx.stroke()},
 Elmo:()=>{ctx.beginPath();ctx.arc(24,26,15,Math.PI,0);ctx.lineTo(39,34);ctx.lineTo(9,34);ctx.closePath();gfl('#f0f4fa','#7a8aa8',11,34);ctx.fillStyle=OUT;ctx.fillRect(13,24,22,4);ctx.beginPath();ctx.moveTo(24,11);ctx.quadraticCurveTo(14,2,8,10);ctx.quadraticCurveTo(15,8,22,14);ctx.closePath();gfl('#ff8a7a','#c02a1a',3,14)},
 Capuz:()=>{ctx.beginPath();ctx.moveTo(24,6);ctx.quadraticCurveTo(42,12,40,40);ctx.lineTo(8,40);ctx.quadraticCurveTo(6,12,24,6);ctx.closePath();gfl('#5aa85a','#1f4a22',6,40);ctx.beginPath();ctx.ellipse(24,28,9,10,0,0,7);ctx.fillStyle='#1a1230';ctx.fill();glowEye(20,28,1.4,'#ffe28a');glowEye(28,28,1.4,'#ffe28a')},
 Tiara:()=>{ctx.beginPath();ctx.moveTo(8,32);ctx.lineTo(12,18);ctx.lineTo(18,26);ctx.lineTo(24,12);ctx.lineTo(30,26);ctx.lineTo(36,18);ctx.lineTo(40,32);ctx.closePath();gfl('#fff3b0','#c8860e',12,32);gOrb(24,26,4,'#ff4a8a')},
 Anel:()=>{ctx.lineWidth=7;ctx.strokeStyle=OUT;ctx.beginPath();ctx.ellipse(24,29,12,10,0,0,7);ctx.stroke();ctx.lineWidth=4.5;ctx.strokeStyle='#ffd24a';ctx.stroke();ctx.beginPath();ctx.moveTo(24,8);ctx.lineTo(31,15);ctx.lineTo(24,22);ctx.lineTo(17,15);ctx.closePath();gfl('#ffffff','#4fd0ff',8,22)},
 Amuleto:()=>{ctx.strokeStyle='#ffd24a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(24,8,14,.3,Math.PI-.3);ctx.stroke();ctx.beginPath();ctx.moveTo(24,20);ctx.lineTo(33,29);ctx.lineTo(24,41);ctx.lineTo(15,29);ctx.closePath();gfl('#ffffff','#ff4a6a',20,41)},
 Broche:()=>{gStar(24,24,17,6,'#ffd24a');gOrb(24,24,6,'#6aff9a')},
};
const ICN={};
function iconBg(col,dark){rr(2,2,44,44,11);const gr=ctx.createRadialGradient(17,13,2,24,24,34);if(dark){gr.addColorStop(0,'#3a4680');gr.addColorStop(.6,'#1c2350');gr.addColorStop(1,'#0e1230')}else{gr.addColorStop(0,lighten(col,.15));gr.addColorStop(.6,darken(col,.35));gr.addColorStop(1,darken(col,.78))}ctx.fillStyle=gr;ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=dark?col:lighten(col,.35);ctx.stroke();
 ctx.save();rr(4,4,40,20,9);ctx.clip();const gl=ctx.createLinearGradient(0,4,0,24);gl.addColorStop(0,'rgba(255,255,255,.3)');gl.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=gl;ctx.fillRect(4,4,40,20);ctx.restore()}
function paintIcon(key){const[kind,id,ex]=key.split(':');ctx.lineJoin='round';
 const gw=(col,f)=>{ctx.save();ctx.shadowColor=lighten(col,.3);ctx.shadowBlur=8;f();ctx.restore()};
 if(kind==='sk'){iconBg(SK[id].cor);gw(SK[id].cor,SKG[id])}
 else if(kind==='ps'){iconBg(PASSIVES[id].cor);gw(PASSIVES[id].cor,PSG[id])}
 else if(kind==='it'){const c=RARS[+ex||0].c;iconBg(c,true);gw(c,ITG[id]||ITG.Anel)}
 else if(kind==='x'){if(id==='cura'){iconBg('#ff5a8a');gw('#ff5a8a',()=>gHeart(24,25,1,'#ff5a8a'))}else if(id==='ouro'){iconBg('#f2b830');gw('#f2b830',()=>{coin(19,28,9);coin(30,20,9)})}else{iconBg('#4f86e6');gw('#ffd24a',()=>gStar(24,24,17,5,'#ffd24a'))}}}
function icon(key){let c=ICN[key];if(c)return c;c=mkCanvas(96,96);const g=c.getContext('2d');g.scale(2,2);const prev=ctx;swapCtx(g);try{paintIcon(key)}catch(e){console.warn(e)}finally{swapCtx(prev)}try{c.url=c.toDataURL()}catch(e){c.url=''}ICN[key]=c;return c}
function itemIcon(it){return icon('it:'+it.nome.split(' ')[0]+':'+it.rar)}
function fitCanvas(c){const dp=devicePixelRatio||1,w=Math.round((c.clientWidth||c.width/2)*dp),h=Math.round((c.clientHeight||c.height/2)*dp);if(w>0&&h>0&&(c.width!==w||c.height!==h)){c.width=w;c.height=h}}
function heroPortrait(c,cls,job){fitCanvas(c);const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
 const gr=g.createRadialGradient(c.width/2,c.height*.6,2,c.width/2,c.height*.6,c.width*.5);gr.addColorStop(0,rgba(CLASSES[cls].cor,.55));gr.addColorStop(1,rgba(CLASSES[cls].cor,0));g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);
 const hk=heroKey(cls,job),d=RBS[hk];if(!d||!RBSI)return;const fc=rbsFr(hk,0,null),f=fc.f,k=Math.min((c.width-4)/f[2],(c.height-4)/f[3]);g.imageSmoothingEnabled=k<2.4;g.save();g.translate(c.width/2,0);g.scale(-1,1);g.drawImage(fc,-f[2]*k/2,(c.height-f[3]*k)/2,f[2]*k,f[3]*k);g.restore()}
function monPortrait(c,kind,col){fitCanvas(c);const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);const M=RMAP[kind];
 if(M&&RBSI&&RBS[M[0]]){const fc=rbsFr(M[0],0,(RTINT[kind]&&col)?col:(M[2]||null)),f=fc.f,k=Math.min((c.width-8)/f[2],(c.height-8)/f[3]);g.imageSmoothingEnabled=k<2.4;g.drawImage(fc,(c.width-f[2]*k)/2,(c.height-f[3]*k)/2,f[2]*k,f[3]*k);return}
 const sp=bake(kind,0,SLOTMON[kind]&&col?col:null);if(!sp)return;const k=Math.max(1,Math.floor(Math.min((c.width-8)/sp.width,(c.height-8)/sp.height)));g.imageSmoothingEnabled=false;g.drawImage(sp,Math.round((c.width-sp.width*k)/2),Math.round((c.height-sp.height*k)/2),sp.width*k,sp.height*k)}
function gfxResize(){VIG=[]}
