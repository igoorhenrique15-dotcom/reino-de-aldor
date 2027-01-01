// ================= GFX: utils =================
const OUT='#1a1230';
function hexRGB(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255]}
const RGBC={};
function rgba(h,a){let c=RGBC[h];if(!c)c=RGBC[h]=hexRGB(h);return'rgba('+c[0]+','+c[1]+','+c[2]+','+(a<0?0:a>1?1:a)+')'}
function mix(h1,h2,t){const a=hexRGB(h1),b=hexRGB(h2);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function lighten(h,t){return mix(h,'#ffffff',t)}
function darken(h,t){return mix(h,'#000000',t)}
// the same hue with full colour, so that light effects also show on snow, sand and marble
const VIVC={};function vivid(h){if(VIVC[h])return VIVC[h];const n=parseInt(h.slice(1),16),c=[n>>16,n>>8&255,n&255],m=Math.min(...c)*.8,q=c.map(v=>v-m),k=255/Math.max(1,...q);return VIVC[h]='#'+q.map(v=>Math.round(v*k).toString(16).padStart(2,'0')).join('')}
function srand(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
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
function gfl(c1,c2,y0,y1){const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=OUT;ctx.stroke()}
let SHADOW=null;
function shadowTex(){if(SHADOW)return SHADOW;const c=mkCanvas(64,32),g=c.getContext('2d'),gr=g.createRadialGradient(32,16,0,32,16,32);gr.addColorStop(0,'rgba(5,5,20,.55)');gr.addColorStop(.6,'rgba(5,5,20,.3)');gr.addColorStop(1,'rgba(5,5,20,0)');g.setTransform(1,0,0,.5,0,0);g.fillStyle=gr;g.fillRect(0,0,64,64);return SHADOW=c}
function shadow(x,y,w){ctx.imageSmoothingEnabled=true;ctx.drawImage(shadowTex(),x-w,y-w*.45,w*2,w*.9)}
// ================= ART: images, colour variants, upscaled bosses =================
const PX=1.5;// one art pixel in world units (the zoom keeps it a whole number of device pixels)
const IMG={},SIMG=[];let ARTOK=false;
const SPRC={};
function slotPal(col){return{'1':lighten(col,.45),'2':col,'3':darken(col,.42)}}
function bake(name,fr,ov){const key=name+'|'+fr+'|'+(ov||'');let c=SPRC[key];if(c)return c;const d=SPRD[name];if(!d)return null;const rows=d.f[fr%d.f.length].split('|').map(r=>r.indexOf('~')<0?r:r.replace(/(.)~(.)/g,(m,ch,n)=>ch.repeat(parseInt(n,36)))),h=rows.length,w=rows[0].length;
 const pal=Object.assign({},PPAL,d.p,ov?slotPal(ov):null);c=mkCanvas(w,h);const g=c.getContext('2d'),img=g.createImageData(w,h);
 for(let y=0;y<h;y++){const r=rows[y];for(let x=0;x<w;x++){const ch=r[x];if(ch==='.')continue;const col=pal[ch];if(!col)continue;const q=hexRGB(col),i=(y*w+x)*4;img.data[i]=q[0];img.data[i+1]=q[1];img.data[i+2]=q[2];img.data[i+3]=255}}
 g.putImageData(img,0,0);const wc=mkCanvas(w,h),wg=wc.getContext('2d');wg.drawImage(c,0,0);wg.globalCompositeOperation='source-in';wg.fillStyle='#fff';wg.fillRect(0,0,w,h);c.white=wc;SPRC[key]=c;return c}
const SK_=()=>Math.max(1,Math.round(PX*DPR*Z));
function snap(v){const k=DPR*Z;return Math.round(v*k)/k}
function blit(c,x,y,S,flip,alpha,white){if(!c)return;const w=c.width*S,h=c.height*S,lx=snap(x-w/2),ty=snap(y-h);ctx.imageSmoothingEnabled=false;if(alpha!=null)ctx.globalAlpha=alpha;
 if(flip){ctx.save();ctx.translate(lx+w,ty);ctx.scale(-1,1);ctx.drawImage(c,0,0,w,h);if(white){ctx.globalAlpha=white;ctx.drawImage(c.white,0,0,w,h)}ctx.restore()}
 else{ctx.drawImage(c,lx,ty,w,h);if(white){ctx.globalAlpha=white;ctx.drawImage(c.white,lx,ty,w,h)}}ctx.globalAlpha=1}
let RBSI=null;const RBC={};
function rbsFr(name,i,tint){const d=RBS[name];const SRC=d&&d.si!=null?SIMG[d.si]:RBSI;if(!d||!SRC)return null;const nf=d.f.length;i=((Math.floor(i)||0)%nf+nf)%nf;const k=name+'|'+i+'|'+(tint||'');let c=RBC[k];if(c)return c;const f=d.f[i%d.f.length];c=mkCanvas(f[2],f[3]);const g=c.getContext('2d');g.drawImage(SRC,f[0],f[1],f[2],f[3],0,0,f[2],f[3]);
 if(tint){if(tint[0]==='!'){g.globalCompositeOperation='source-atop';g.fillStyle=tint.slice(1);g.fillRect(0,0,f[2],f[3])}else{g.globalCompositeOperation='color';g.fillStyle=tint;g.fillRect(0,0,f[2],f[3]);g.globalCompositeOperation='destination-in';g.drawImage(SRC,f[0],f[1],f[2],f[3],0,0,f[2],f[3])}}
 const w=mkCanvas(f[2],f[3]),wg=w.getContext('2d');wg.drawImage(c,0,0);wg.globalCompositeOperation='source-in';wg.fillStyle='#fff';wg.fillRect(0,0,f[2],f[3]);c.white=w;c.f=f;RBC[k]=c;return c}
function crown(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(-16,-14);ctx.lineTo(-7,-6);ctx.lineTo(0,-17);ctx.lineTo(7,-6);ctx.lineTo(16,-14);ctx.lineTo(14,0);ctx.closePath();gfl('#fff2a0','#e0a020',-17,0);ctx.fillStyle='#ff4a6a';ctx.beginPath();ctx.arc(0,-5,2.6,0,7);ctx.fill();ctx.restore()}
// The drawings of the evolutions (EVI0 on) come after the game has opened. A file that fails is asked for again; if it still does not come, falha() tells the player.
const EVI0=()=>SPRI.indexOf(SPRI2[0]),TARDE=new Set();// TARDE: other drawings that may come after the game has opened
function pegaArte(k,u,ok,ruim,n){const im=new Image();im.onload=()=>{if(typeof k==='number')SIMG[k]=im;else IMG[k]=im;ok()};im.onerror=()=>{if((n||0)<3)setTimeout(()=>pegaArte(k,u,ok,ruim,(n||0)+1),600*((n||0)+1));else ruim()};im.src=u}
function loadArt(prog,cb,falha){const e0=EVI0(),e1=e0+SPRI2.length,L=SPRI.map((u,i)=>[i,u]),jobs=[['t',TERI],['d',DECI],['i',ICI],['r',RBS_IMG],['h',HATI]].concat(L.filter(q=>(q[0]<e0||q[0]>=e1)&&!TARDE.has(q[0]))),later=L.filter(q=>TARDE.has(q[0])).concat(L.slice(e0,e1));let n=0,bad=0;
 const step=()=>{n++;prog(n/jobs.length);if(n>=jobs.length){if(bad)return falha&&falha();RBSI=IMG.r||null;ARTOK=true;cb();depois(0);depois(0);depois(0)}};
 const depois=()=>{const q=later.shift();if(q)pegaArte(q[0],q[1],depois,depois)};for(const[k,u]of jobs)pegaArte(k,u,step,()=>{bad++;step()})}
// hue shift + saturation + light, one lookup per distinct colour
function recolor(d,c,w){if(c[0]==='s')return sombrear(d,c,w);const M=new Map(),[dh,sm,lm]=c;for(let i=0;i<d.length;i+=4){if(d[i+3]<8)continue;const key=d[i]<<16|d[i+1]<<8|d[i+2];let v=M.get(key);if(v===undefined){
  const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),D=mx-mn;let h=0,l=(mx+mn)/2,s=0;if(D>0){s=l>.5?D/(2-mx-mn):D/(mx+mn);h=(mx===r?(g-b)/D+(g<b?6:0):mx===g?(b-r)/D+2:(r-g)/D+4)*60}
  h+=dh;s=Math.min(1,s*sm);l=Math.min(1,l*lm);const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=((t%360)+360)%360;return t<60?p+(q-p)*t/60:t<180?q:t<240?p+(q-p)*(240-t)/60:p};
  v=Math.round(f(h+120)*255)<<16|Math.round(f(h)*255)<<8|Math.round(f(h-120)*255);M.set(key,v)}d[i]=v>>16;d[i+1]=v>>8&255;d[i+2]=v&255}}
// shadow look: everything goes from dark indigo to lilac; what is bright red stays alight
function sombrear(d,c,w){const L=w*4,N=d.length,E=[];for(let i=0;i<N;i+=4)if(d[i+3]>7&&(!(d[i-1]>7)||!(d[i+7]>7)||!(d[i+3-L]>7)||!(d[i+3+L]>7)))E.push(i);const M=new Map(),K=c[1];for(let i=0;i<d.length;i+=4){if(d[i+3]<8)continue;const key=d[i]<<16|d[i+1]<<8|d[i+2];let v=M.get(key);if(v===undefined){const r=d[i],g=d[i+1],b=d[i+2],l=(r*.3+g*.55+b*.15)/255,q=Math.min(1,Math.pow(l,.85)*K);if(c[2]&&r>150&&r>g*1.9&&r>b*1.5)v=c[2]>=1?0xfff0ff:0xff7ac0;else v=Math.round(14+q*180)<<16|Math.round(6+q*140)<<8|Math.round(34+q*216);M.set(key,v)}d[i]=v>>16;d[i+1]=v>>8&255;d[i+2]=v&255}for(const i of E){d[i]=186;d[i+1]=140;d[i+2]=255}}
// Scale2x / Scale3x: bigger bosses without blur
function epx(src,w,h,n){const S=new Uint32Array(src.data.buffer),O=new Uint32Array(w*h*n*n),W2=w*n,g=(x,y)=>x<0||y<0||x>=w||y>=h?0:S[y*w+x];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const E=S[y*w+x],B=g(x,y-1),D=g(x-1,y),F=g(x+1,y),H=g(x,y+1),o=y*n*W2+x*n;
  if(n===2){let a=E,b=E,c=E,d=E;if(B!==H&&D!==F){if(D===B)a=D;if(B===F)b=F;if(D===H)c=D;if(H===F)d=F}O[o]=a;O[o+1]=b;O[o+W2]=c;O[o+W2+1]=d}
  else{for(let j=0;j<3;j++)for(let i=0;i<3;i++)O[o+j*W2+i]=E;if(B!==H&&D!==F&&E){const A=g(x-1,y-1),C=g(x+1,y-1),G2=g(x-1,y+1),I=g(x+1,y+1);if(D===B)O[o]=D;if((D===B&&E!==C)||(B===F&&E!==A))O[o+1]=B;if(B===F)O[o+2]=F;if((D===B&&E!==G2)||(D===H&&E!==A))O[o+W2]=D;if((B===F&&E!==I)||(H===F&&E!==C))O[o+W2+2]=F;if(D===H)O[o+2*W2]=D;if((D===H&&E!==I)||(H===F&&E!==G2))O[o+2*W2+1]=H;if(H===F)O[o+2*W2+2]=F}}}
 return new ImageData(new Uint8ClampedArray(O.buffer),W2,h*n)}
const SATL=new Map(),BIGQ=[];
function atlasOf(n,c,up){const d=SPR[n],im=d&&SIMG[d.i];if(!im)return null;if(!c&&!up)return im;const k=n+'|'+(c||'')+'|'+(up||0);let a=SATL.get(k);if(a)return a;const w=im.width,h=im.height;a=mkCanvas(w,h);let g=a.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
 let id=g.getImageData(0,0,w,h);if(c)recolor(id.data,c,w);if(up>=2){const e=epx(id,w,h,up);a=mkCanvas(e.width,e.height);a.getContext('2d').putImageData(e,0,0);BIGQ.push(k);if(BIGQ.length>4)SATL.delete(BIGQ.shift())}else g.putImageData(id,0,0);SATL.set(k,a);return a}
const qk=k=>{const K=SK_();return Math.max(1,Math.round(k*K))/K};// scale that keeps whole device pixels
// x,y = feet position · y0/y1 = rows to draw (art pixels from the feet) · qx,qy = squash
function sprDraw(n,c,up,fi,x,y,flip,k,al,fl,y0,y1,qx,qy){const d=SPR[n],im=atlasOf(n,c,up);if(!im)return;const F=d.F,o=fi*6,U=up||1,S=PX*U*(k||1);let sx=F[o],sy=F[o+1],w=F[o+2],h=F[o+3],ox=F[o+4],oy=F[o+5];if(w===undefined)return;
 if(y0!=null&&oy<y0){const q=y0-oy;if(q>=h)return;sy+=q;h-=q;oy=y0}if(y1!=null&&oy+h>y1){h=y1-oy;if(h<=0)return}
 const dw=w*S*(qx||1),dh=h*S*(qy||1),dy=snap(y+oy*S*(qy||1));ctx.imageSmoothingEnabled=false;if(al!=null)ctx.globalAlpha=al;
 if(flip){const X=snap(x),dx=ox*S*(qx||1);ctx.translate(X,0);ctx.scale(-1,1);ctx.drawImage(im,sx*U,sy*U,w*U,h*U,dx,dy,dw,dh);if(fl){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fl;ctx.drawImage(im,sx*U,sy*U,w*U,h*U,dx,dy,dw,dh);ctx.globalCompositeOperation='source-over'}ctx.scale(-1,1);ctx.translate(-X,0)}
 else{const dx=snap(x+ox*S*(qx||1));ctx.drawImage(im,sx*U,sy*U,w*U,h*U,dx,dy,dw,dh);if(fl){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fl;ctx.drawImage(im,sx*U,sy*U,w*U,h*U,dx,dy,dw,dh);ctx.globalCompositeOperation='source-over'}}
 ctx.globalAlpha=1}
// small effect sprites from the icon atlas, centred and rotated
function fxi(n,i,x,y,rot,s,al,flip){const l=ICO['fx_'+n],r=l&&l[(i||0)%l.length];if(!r||!IMG.i)return;ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);const S=PX*(s||1);ctx.scale(flip?-S:S,S);ctx.imageSmoothingEnabled=false;if(al!=null)ctx.globalAlpha=al;ctx.drawImage(IMG.i,r[0],r[1],r[2],r[3],-r[2]/2,-r[3]/2,r[2],r[3]);ctx.restore()}
function decSpr(n,fr,x,y,k,al){const l=DECS[n],r=l&&l[(fr||0)%l.length];if(!r||!IMG.d)return;const S=PX*(k||1);ctx.imageSmoothingEnabled=false;if(al!=null)ctx.globalAlpha=al;ctx.drawImage(IMG.d,r[0],r[1],r[2],r[3],snap(x-r[2]*S/2),snap(y-r[3]*S),r[2]*S,r[3]*S);if(al!=null)ctx.globalAlpha=1}

// ================= MAPS: ground chunks, decoration, weather =================
const MAPVIS=[{vig:'#06140c',amb:'#fff6b0',sh:'rgba(18,40,30,.34)'},{vig:'#1c0e04',amb:'#ffe0a0',sh:'rgba(90,50,20,.32)'},{vig:'#05031a',amb:'#c08bff',sh:'rgba(6,4,24,.5)'},{vig:'#0a1c38',amb:'#ffffff',sh:'rgba(40,70,120,.3)'},{vig:'#1a0806',amb:'#ffb060',sh:'rgba(50,24,20,.36)'},{vig:'#160404',amb:'#ff8a3a',sh:'rgba(10,2,4,.5)'},
 {vig:'#06304a',amb:'#fff6d0',sh:'rgba(110,84,50,.32)'},{vig:'#2a0e24',amb:'#ffe0f0',sh:'rgba(24,44,30,.34)'},{vig:'#030a06',amb:'#c8ff9a',sh:'rgba(4,10,8,.5)'},{vig:'#05041a',amb:'#a0b0ff',sh:'rgba(4,4,20,.5)'},{vig:'#060a12',amb:'#ffc890',sh:'rgba(4,6,14,.5)'},{vig:'#24407c',amb:'#ffffff',sh:'rgba(80,108,176,.34)'},{vig:'#4a1236',amb:'#ffd0a0',sh:'rgba(110,50,70,.34)'},{vig:'#120a18',amb:'#ffd8a0',sh:'rgba(20,10,24,.4)'}];
const W_=(o)=>{const l=[];for(const k in o)l.push([k,o[k]]);l.t=l.reduce((a,b)=>a+b[1],0);return l};
const wpick=(l,r)=>{let v=r*l.t;for(const[k,w]of l)if((v-=w)<0)return k;return l[0][0]};
const seqW=(p,a,b,w,o)=>{o=o||{};for(let i=a;i<=b;i++)o[p+i]=w;return o};
// any: trees also grow on the bare ground · t2: things that stand on the second layer when it is a floor
// t trees · g small things on the top terrain · d on bare ground · w on water · r big rocks · s rare set pieces · nt/ng: how many
const DM=[
 {t:W_({ts00:3,ts01:3,ts02:2,ts10:3,ts13:2,ts20:1,ts22:1,tp10:1.6,tp11:1.2,tp13:1,cip0:2,cip1:2}),g:W_(Object.assign(seqW('gs',0,5,3),seqW('fl',0,8,1.1),seqW('fm',0,8,1.4),seqW('fs',0,8,2),{bs0:2,bs1:1.6,ls0:1.6,ls1:1.6,ls2:1.4,ls3:1.4,cg0:.7,cg1:.7,rc5:1,rc9:2,rc4:.8,toco:.5})),d:W_({rc9:3,rc5:2,rc4:1,gs0:2,gs1:2,cg4:1,rc8:.6}),w:W_({vit0:3,vit1:3,vit2:2}),r:W_({rc1:1,rc2:1,rc0:.5,rc3:1,rc6:1,rc7:1}),s:['poco','fonte'],nt:2.3,ng:15},
 {t:W_({palma:5,cacto:4,seca:1}),g:W_({ra5:1,ra9:3,ra4:1,go0:1}),d:W_({ra9:4,ra5:2,ra4:1.4,ra8:1,go0:1.6,go1:1.6,go3:1.2,cacto:1.2,col6:.3}),w:W_({vit0:1,vit1:1}),r:W_({ra1:1,ra2:1,ra0:.6,ra3:1,ra6:1,ra7:1}),s:['col1','col2','col3','col5','sarc','est3','poco'],nt:1.8,ng:8},
 {t:W_({cristal:2,est0:1,est1:1,est2:1,est4:1,est6:1,est7:1,sarc:2,col1:1.4,col3:1.4,col5:1.4,barris:1}),g:W_({}),d:W_({rg9:4,rg5:2,rg4:1.4,cg6:1.4,cg7:1.2,cg8:1.4,cg11:1.2,col4:1,col6:1}),w:W_({}),r:W_({rg3:1,rg8:1}),s:['est5','est3'],nt:1.5,ng:6},
 {t:W_({twn0:4,twn1:3,twn3:2,tw00:1,tw01:1,tw02:1}),g:W_(Object.assign(seqW('gw',0,5,2),{bw0:2,bw1:2,rg9:1.6,rg5:1,cg2:.5,cg5:.6})),d:W_({rg9:3,rg5:2,rg4:1.2,gw0:1.5}),w:W_({}),r:W_({rg0:.6,rg1:1,rg2:1,rg3:1,rg6:1,rg7:1}),s:['cristal','cristal','est1'],nt:2.1,ng:10},
 {t:W_({to00:3,to01:3,to02:2,to10:3,to11:2,to13:1.6,to20:2,to22:1.4,ton1:.7,salgueiro:1.2,coggig:1}),g:W_(Object.assign(seqW('go',0,5,3),seqW('cg',0,14,1),{bo0:2,bo1:2,lo0:2,lo1:2,lo2:2,lo3:2,rc9:1.6,rc5:1,toco:.9})),d:W_(Object.assign(seqW('cg',0,5,1.2),{rc9:3,rc5:2,go0:2,go1:2,lo2:1.4})),w:W_({vit0:2,vit1:2}),r:W_({rc1:1,rc2:1,rc3:1,rc6:1,rv2:.6}),s:['poco','est4','fogueira'],nt:2.4,ng:15},
 {t:W_({seca:3,ro0:2,ro1:2,ro2:2,est5:.6,braseiro:1}),g:W_({}),d:W_({ro9:4,ro5:3,ro4:2,ro8:1.2,rv9:1}),w:W_({}),r:W_({ro3:1,ro6:1,ro7:1}),s:['est5','est1','cristal','col3'],nt:1.9,ng:8},
 {any:1,t:W_({palma:3,palma1:4,sam0:1.2,sam1:1,barris:.7,caixa0:.6,guarda:.4,bandp:.3,ancora:.5,barco:.4}),g:W_({concha0:2,concha1:2,concha2:1.4,estrela0:1.4,estrela1:1.4,ra9:2,ra5:1,gs0:.8,gs1:.8}),d:W_({concha0:1.6,concha1:2,estrela0:1.2,estrela1:1.4,ra9:3,ra5:1.6,ra4:1}),w:W_({coral0:2,coral1:2,coral2:2}),r:W_({ra1:1,ra2:1,ra3:1,ra6:1,ra7:1}),s:['barco','ancora','bandp','barris'],nt:1.8,ng:9},
 {t:W_({tq10:3,tq11:2.4,tq13:3.2,tp10:1.4,cerej:1.4,bambu0:1.5,bambu1:1.5,bambu2:1.2,tp00:.8,tp02:.6,lant:.6}),g:W_(Object.assign(seqW('gp',0,5,2.4),seqW('petala',0,2,5),{fl1:1.6,fm1:1.6,fs1:2,fl0:1,fm0:1,fs0:1.4,fs4:1,lp0:1.2,lp1:1.2,lp2:1,lp3:1,bp0:1.4,bp1:1.4,rg9:1,rg5:.6})),d:W_({rg9:3,rg5:1.6,rg4:1,petala0:3,petala1:3,gp0:1.4}),w:W_({vit0:3,vit1:3,vit2:2,petala1:2}),r:W_({rg1:1,rg2:1,rg3:1,rg6:1,rg7:1}),s:['lant','lobop0','tori','lampv','nobori'],nt:2.4,ng:17},
 {t:W_({salgb:3,mangue0:2.4,mangue1:2.4,mangue2:2.4,retor:1.6,tb0:1,tb2:1,seca:1,coggig:.8,totem:.35}),g:W_(Object.assign(seqW('gb',0,5,2.6),{lb0:1.6,lb1:1.6,lb2:1.4,lb3:1.4,cgv0:1.3,cgv1:1.3,cgv2:1.3,cg6:.7,cg11:.7,junco0:1.6,junco1:1.4,toco:.6,rc9:1,olhos:.5})),d:W_({rc9:2.4,rc5:1.4,rc4:.7,cgv0:.9,cgv2:.9,junco0:1.4,gb0:1.8,gb1:1.4,ossos:.15}),w:W_({vitb0:3,vitb1:3,vitb2:2,junco0:.7}),r:W_({rc1:1,rc2:1,rc3:1,rc6:1}),s:['totem','cald','est3','sarc'],nt:2.5,ng:15},
 {t:W_({secan:2.4,retorn:2,pinn:1.8,pinn3:1.3,lapide0:2,lapide1:2,lapide2:1.4,lapide3:1.2,lapide4:1.6,estb0:.35,abob1:.6,caixao:.3}),g:W_(Object.assign(seqW('gn',0,5,2.6),{ln0:1.4,ln1:1.4,ln2:1.2,ln3:1.2,abob0:.6,rg9:1,rg5:.6,cg8:.8,cg6:.8,ossos:.15})),d:W_({rg9:1.4,rg5:.6,gn0:.6}),w:W_({}),r:W_({rg0:.7,rg1:1,rg2:1}),s:['arcog','estb0','lobop1','fonte','estb1'],nt:2.3,ng:12},
 {any:1,t:W_({engre0:1.4,engre1:1.4,engre2:1,tesla:1.4,cano0:1.4,cano1:1.4,barrilt:1,barrilo:1,barrilf:.9,caixa0:1,caixa1:1,caixa3:.8,antena:.7,tanque:.6,carv0:.5,carv2:.7,painel:.5,reator:.5,bigorna:.3}),g:W_({oleo1:1,paraf0:2,paraf1:2}),d:W_({oleo0:1.4,oleo1:1.4,paraf0:2,paraf1:2}),w:W_({}),r:W_({carv1:1,carv0:1}),s:['tanque','reator','tesla','engre2'],nt:2.7,ng:4},
 {t:W_({nuvem0:2,nuvem1:1.6,nuvem2:1.3,to20:1.5,to21:1,to22:1.2,cristo:1,cristal:.7,estb0:.4}),t2:W_({pilc0:1.6,pilc1:1.2,pilc2:1.2,pilf0:.7,pilf1:.8,esto0:.9,esto1:.5,esto2:.6,anfo0:1,anfo2:1,vaso1:1,vaso2:1,vaso3:1,harpa:.7,fonte:.4}),g:W_({nuvem3:2,fl0:.8,fs0:1,fs5:.8}),d:W_({nuvem3:3,nuvem1:1.6}),w:W_({}),r:W_({}),s:['portalc','fonte','esto0','arcoc'],nt:2.1,ng:6},
 {any:1,t:W_({palma:4,palma1:4.4,cerej:.9,sam0:.8,sam1:.8,barco:.5,barris:.3}),g:W_({concha0:2.4,concha1:2.4,concha2:2,estrela0:2,estrela1:2,fs1:1.2,fl1:1,gs0:.8,gs1:.8}),d:W_({concha0:2,concha1:2.4,estrela0:1.8,estrela1:1.8,ra9:2}),w:W_({coral0:2.4,coral1:2.4,coral2:2.4}),r:W_({ra1:1,ra2:.8,ra3:.8}),s:['barco','fogueira','barco'],nt:1.9,ng:10},{}];
// landmarks: [sprite, dx, dy] in art pixels from the middle of the piece of map
const LMK=[
 [[['cs_ver',0,34],['feno2',-84,66],['cocho',74,66],['barrig',-66,36],['cercah',-96,96],['cercah',96,96]],[['cs_cot',0,30],['vaso1',-70,36],['vaso1',70,36],['banco',-26,62],['poste',84,58]],[['tw_dru',0,36],['est0',-58,48],['est0',58,48],['fogueira',0,84]],[['fogueira',0,24],['lenha2',-46,34],['barrim',60,8],['toco',-42,-6],['toco',44,48],['r_est',-78,-22]]],
 [[['cs_vil',0,30],['palma',-96,44],['palma',98,30],['barrim',66,58],['cesto',-62,54]],[['r_pil',-72,-8],['r_pil',-28,-30],['r_pil',28,-30],['r_pil',72,-8],['sarc',0,4],['col4',-50,54],['col6',52,58],['braseiro',-26,32],['braseiro',26,32]],[['ca_des',0,40],['braseiro',-54,68],['braseiro',54,68]]],
 [[['est4',0,-12],['braseiro',-46,0],['braseiro',46,0],['sarc',-74,36],['sarc',74,36],['ossos',0,46],['esq',-32,54]],[['cristal',0,0],['cristal',-30,20],['cristal',34,16],['col1',-74,10],['col3',74,10],['ossos',22,52]]],
 [[['cs_nev',0,30],['lenha2',-76,42],['fogueira',68,62],['twn0',-98,6],['barrig',72,28]],[['tw_gel',0,36],['cristal',-52,52],['cristal',52,52]],[['ca_gel',0,40],['cristal',-60,68],['cristal',60,68]]],
 [[['cs_pal',0,30],['cald',66,56],['coggig',-80,42],['lenha2',-64,64],['est4',88,18]],[['cs_pou',0,34],['poste',-92,60],['poste',92,60],['barrim',62,62]],[['cs_tor',0,36],['est4',-56,50],['est4',56,50],['ossos',2,78]]],
 [[['ca_esc',0,40],['braseiro',-58,68],['braseiro',58,68],['ossos',0,88]],[['tw_esc',0,36],['est5',-54,46],['est5',54,46],['ossos',32,74]],[['ossos',-22,10],['esq',32,0],['ossos',42,48],['braseiro',-64,-10],['braseiro',64,-10],['col3',-54,48]]],
 [[['ca_nav',0,38],['barrim',-96,72],['caixa0',88,74],['ancora',54,92]],[['tw_far',0,36],['palma1',-72,26],['palma',66,46],['barco',60,78],['ra1',-46,66]],[['cs_pal',0,30],['guarda',-72,66],['guarda',74,70],['barris',-66,28],['caixa1',62,34],['palma1',-100,8],['palma1',100,4]],[['fogueira',0,30],['bandp',-46,8],['bandp',50,6],['caixa0',-62,44],['caixa3',64,42],['barrim',0,-22],['esq',30,62]]],
 [[['ca_pag',0,40],['lant',-84,62],['lant',84,62],['tq10',-104,8],['tq13',104,6]],[['tori',0,-24],['tori',0,40],['lampv',-70,44],['lampv',72,44],['lobop0',-44,72],['lobop0',44,72]],[['bambu0',-72,0],['bambu2',72,-2],['tq11',0,-8],['lant',-34,38],['lant',34,38],['banco',0,58]],[['nobori',-64,30],['nobori',-32,18],['nobori',32,18],['nobori',64,30],['fogueira',0,46],['caixa1',-90,54]]],
 [[['cs_bru',0,30],['cald',66,60],['totem',-70,52],['totem',94,30],['coggig',-90,22]],[['estb1',0,2],['totem',-54,10],['totem',54,10],['braseiro',-32,46],['braseiro',32,46],['ossos',0,62]],[['barco',0,34],['junco1',-42,38],['junco0',46,36],['mangue1',-80,8],['mangue0',82,14],['esq',26,58]]],
 [[['ca_esc',0,40],['poste',-66,70],['poste',66,70],['lapide0',-96,84],['lapide1',96,84]],[['cs_mau',0,32],['lapide0',-78,26],['lapide3',78,28],['lapide1',-54,76],['lapide4',54,76],['candel',-28,62],['candel',28,62],['secan',-102,-6]],[['lapide0',-60,-10],['lapide1',-20,-14],['lapide4',20,-12],['lapide2',60,-8],['lapide3',-60,36],['lapide0',-20,32],['caixao',20,38],['lapide1',60,36],['poste',0,68],['retorn',98,8]],[['arcog',0,22],['candel',-60,30],['candel',60,30],['relog',-32,-8],['relog',32,-8],['estb0',0,70]]],
 [[['tw_rel',0,38],['engre2',-70,54],['engre0',66,58],['cano0',-98,30],['tesla',98,34]],[['cs_cal',0,32],['carv0',-82,66],['cano1',76,64],['barrilf',-84,28],['barrilt',84,26]],[['forja',0,22],['bigorna',-62,52],['carv2',74,40],['caixa0',-86,22],['barrilf',48,62]],[['tesla',-58,0],['tesla',58,0],['tesla',-58,64],['tesla',58,64],['reator',0,30],['painel',0,72]]],
 [[['ca_tem',0,42],['esto0',-92,82],['esto0',92,82]],[['arcoc',0,20],['portalc',0,14],['pilc0',-70,20],['pilc0',70,20],['fonte',0,92],['vaso2',-46,60],['vaso2',46,60]],[['esto0',0,0],['pilc2',-62,-6],['pilc2',62,-6],['harpa',-36,46],['anfo0',36,48],['vaso3',-78,54],['vaso3',78,54]]],
 [[['tw_far',0,36],['palma1',-72,26],['palma',66,46],['barco',60,78]],[['cs_pal',0,30],['palma1',-100,8],['palma1',100,4],['fogueira',70,70],['barco',-72,74]],[['fogueira',0,34],['palma',-66,10],['palma1',66,6],['barco',0,82]]],[]];
const BIGS=/^(cs|tw|ca)_/;
const DGLOW={poste:['#ffd27a',80,-74],cald:['#8aff6a',44,-8],braseiro:['#ffa040',62,-34],cristal:['#6fd8ff',52,-14],fogueira:['#ff9a3a',72,-10],cg6:['#7f8aff',26,-6],cg7:['#ff9a5a',22,-6],cg8:['#7f9aff',24,-6],cg11:['#a08aff',22,-6],portal:['#c070ff',110,-44],est5:['#ff5a3a',34,-18],lampv:['#ff8a5a',80,-28],lant:['#ffd27a',62,-32],cgv0:['#6affd8',34,-6],cgv1:['#c8ff6a',34,-6],cgv2:['#7ac8ff',34,-6],candel:['#ffc46a',72,-54],abob1:['#ff9a3a',42,-10],tesla:['#7adfff',86,-68],barrilf:['#ff8a3a',62,-24],barrilt:['#b8ff4a',32,-12],tanque:['#7aff8a',56,-34],reator:['#7ae6ff',52,-16],forja:['#ff7a2a',120,-34],painel:['#7affb0',36,-12],cristo:['#ffe27a',56,-14],esto0:['#ffd86a',46,-34],portalc:['#7ae6ff',110,-40],olhos:['#ffd84a',18,-2],totem:['#7aff6a',28,-48],aplamp0:['#ffd27a',86,-58],aplamp1:['#ffc46a',86,-58],aplamp2:['#ffe09a',80,-44],apcria:['#ffd27a',66,-46],aptv:['#7ab4ff',84,-66]};
const LIQGL={lava:'#ff6a1a',acido:'#2f8f2a'};// ground that shines
const DANIM={cald:6,braseiro:8,cristal:5,fogueira:10,portal:9,engre0:8,engre1:10,engre2:6,tesla:12,forja:5,portalc:9,aptv:9};
const CH=8,CPX=256,CW=CH*TILE;let CHK=new Map(),CHT=0;
function chunk(mi,cx,cy){const k=mi+','+WSEED+','+cx+','+cy;let c=CHK.get(k);if(!c){c=buildChunk(mi,cx,cy);CHK.set(k,c);if(CHK.size>42){let o=null,ok;for(const[q,v]of CHK)if(!o||v.u<o.u){o=v;ok=q}CHK.delete(ok)}}c.u=++CHT;return c}
function buildChunk(mi,cx,cy){const T=TER[mi],V=MAPVIS[mi],D=DM[mi],cn=mkCanvas(CPX,CPX),g=cn.getContext('2d'),i0=cx*CH,j0=cy*CH,N=CH+1,lq=new Uint8Array(N*N),tp=new Uint8Array(N*N),dp=T.l3?new Uint8Array(N*N):null,tall=[],gl=[],wat=[];g.imageSmoothingEnabled=false;
 if(mi===APTO)return aptoChunk(cx,cy,cn,g);if(SALAS.has(mi))return salaChunk(mi,cx,cy,cn,g);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){lq[j*N+i]=terLiq(mi,i0+i,j0+j)?1:0;tp[j*N+i]=terTop(mi,i0+i,j0+j)?1:0;if(dp)dp[j*N+i]=terDeep(mi,i0+i,j0+j)?1:0}
 const R=srand(hsh(cx*7+mi*1001+WSEED,cy*13+5));for(let i=0;i<4;i++)R();
 const put=(q,x,y)=>{if(q>=0)g.drawImage(IMG.t,(q&15)*32,(q>>4)*32,32,32,x*32,y*32,32,32)},full=(s,r)=>{const f=TERS[s].f;return f[Math.floor((r<.8?r/.8*.5:.5+(r-.8)*2.5)*f.length)]},mk=(a,x,y)=>a[y*N+x]|a[y*N+x+1]<<1|a[(y+1)*N+x]<<2|a[(y+1)*N+x+1]<<3;
 if(mi===MENTE)menVazio(g,cx,cy);
 if(IMG.t)for(let y=0;y<CH;y++)for(let x=0;x<CH;x++){const a=T.l1?mk(tp,x,y):0,b=mk(lq,x,y);
  if(a!==15&&mi!==MENTE){let s=T.base;if(mi===2&&vnoise((i0+x)*.16,(j0+y)*.16,31)>.18)s='lajeb';put(full(s,R()),x,y)}
  if(a)put(a===15?full(T.l1,R()):TERS[T.l1].m[a],x,y);
  if(b){put(b===15?full(T.l2,R()):TERS[T.l2].m[b],x,y);if(b===15&&T.liq&&R()<.5)wat.push([(i0+x+R())*TILE,(j0+y+R())*TILE,R()*9])}
  if(dp){const d=mk(dp,x,y);if(d)put(d===15?full(T.l3,R()):TERS[T.l3].m[d],x,y)}
  if(mi===TMAP&&townPave(i0+x,j0+y))put(full((i0+x+j0+y)%7===0?'pracab':'praca',R()),x,y)}
 if(mi===MENTE)menPiso(g,cx,cy);if(mi===MILHO&&IMG.d)milhoPlanta(g,cx,cy);
 const vt=(x,y)=>{const i=Math.round(x/32),j=Math.round(y/32),k=Math.max(0,Math.min(CH,j))*N+Math.max(0,Math.min(CH,i));return lq[k]?2:tp[k]?1:0};
 const spr=(n,x,y)=>{const f=DECS[n]&&DECS[n][0];if(!f||!IMG.d)return;x=Math.round(Math.max(f[2]/2+1,Math.min(CPX-f[2]/2-1,x)));y=Math.round(Math.max(f[3]+1,Math.min(CPX-1,y)));g.drawImage(IMG.d,f[0],f[1],f[2],f[3],x-Math.round(f[2]/2),y-f[3],f[2],f[3]);const G_=DGLOW[n];if(G_)gl.push([cx*CW+x*PX,cy*CW+y*PX+G_[2]*.6,G_[1],G_[0]])};
 const shd=(x,y,w)=>{g.fillStyle=V.sh;g.beginPath();g.ellipse(x,y,w,w*.36,0,0,7);g.fill()};
 const addT=(n,x,y,o)=>{const f=DECS[n]&&DECS[n][0];if(!f)return;x=Math.max(28,Math.min(CPX-28,x));shd(x,y-2,Math.min(38,f[2]*.44));const q=DGLOW[n];if(q)gl.push([cx*CW+x*PX,cy*CW+y*PX+q[2]*(n==='poste'?1.4:.8),q[1],q[0]]);tall.push(Object.assign({n,x:cx*CW+x*PX,y:cy*CW+y*PX,w:f[2]*PX,h:f[3]*PX,sw:/^(t[spoqb]\d|bam|cer|man|sal|pal|cog)/.test(n)&&f[3]>50?1:0,ph:R()*6,an:DANIM[n]||0,gl:DGLOW[n]||null},o||{}))};
 const near0=Math.hypot(i0+4,j0+4)<6,lm=lmOf(mi,cx,cy);
 if(lm>=0)for(const[n,dx,dy]of LMK[mi][lm]){const f=DECS[n]&&DECS[n][0];if(!f)continue;const x=128+dx,y=147+dy,big=BIGS.test(n),k=big?1.34:1;if(!big)shd(x,y-2,Math.min(30,f[2]*.44));tall.push({n,x:cx*CW+x*PX,y:cy*CW+y*PX,w:f[2]*PX*k,h:f[3]*PX*k,sw:0,ph:R()*6,an:DANIM[n]||0,gl:DGLOW[n]||null,big});if(big){gl.push([cx*CW+x*PX,cy*CW+(y-30)*PX,105,'#ffb35a']);if(f[3]>120)gl.push([cx*CW+x*PX,cy*CW+(y-f[3]*.8)*PX,80,'#ffb35a'])}else if(DGLOW[n])gl.push([cx*CW+x*PX,cy*CW+y*PX+DGLOW[n][2]*(n==='poste'?1.4:.6),DGLOW[n][1],DGLOW[n][0]])}
 // crypt: pillars and braziers in rows along the carpets
 if(mi===2)for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){const a=(((i0+i)%22)+22)%22,b=(((j0+j)%30)+30)%30;if((a===7||a===14)&&b%5===2&&!(b>12&&b<18))addT(b%10===2?'braseiro':'pil'+(hsh(i0+i,j0+j)%2+(cx&1?2:0)),i*32,j*32+8);else if((b===12||b===18)&&a%6===1&&!(a>7&&a<14))addT('pil'+(hsh(i0+i,j0+j)%4),i*32,j*32+8)}
 // castle: lamp posts along the avenues
 if(mi===9)for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){const a=av(i0+i,26),b=av(j0+j,24);if((a===25||a===4)&&b%6===1&&b>5&&b<22)addT(b%12===1?'poste':hsh(i0+i,j0+j)%3?'candel':'estb0',i*32,j*32+8);else if((b===23||b===4)&&a%5===2&&a>5&&a<24)addT(a%2?'poste':'ferro',i*32,j*32+8)}
 if(T.fila)for(let j=0;j<CH;j++)for(let i=0;i<CH;i++)T.fila(i0+i,j0+j,hsh(i0+i,j0+j),n=>lmDist(mi,i0+i,j0+j)>5&&addT(n,i*32,j*32+8));
 const oc=rgVago(mi,cx,cy);const free=(x,y,r)=>{for(const o of oc)if(Math.hypot(o[0]-x,(o[1]-y)*1.5)<r+o[2])return false;return true};
 const forest=vnoise((i0+WSEED)*.045,j0*.045,mi*3+60),nt=Math.round(D.nt*(.55+forest*.9)+R()*.9);
 for(let i=lm<0?0:nt,q=0;i<nt&&q<30;q++){const x=36+R()*(CPX-72),y=40+R()*(CPX-52);const v0=vt(x,y);if((v0===2&&!D.t2)||(T.s0&&v0===1)||(mi!==1&&mi!==2&&mi!==5&&!D.any&&v0<1)||(near0&&Math.hypot(x+cx*CPX,y+cy*CPX)<150)||!free(x,y,mi===1||mi===2?34:46))continue;if(rgSem(mi,i0+x/32,j0+y/32))continue;if(mi===2){const a=(((i0+x/32)%22)+22)%22;if(a>6&&a<15)continue}const n=wpick(v0===2&&D.t2?D.t2:D.t,R());oc.push([x,y,20]);addT(n,x,y);i++}
 if(lm<0&&D.r.length&&R()<.42){const x=40+R()*170,y=60+R()*180;if(vt(x,y)!==2&&!(T.s0&&vt(x,y)===1)&&free(x,y,40)&&!near0){oc.push([x,y,26]);const n=wpick(D.r,R());addT(n,x,y)}}
 if(lm<0&&D.s.length&&hsh(cx*31+WSEED,cy*17+mi)%19===0&&!near0){const n=D.s[hsh(cx,cy)%D.s.length],x=128,y=140;if(vt(x,y)!==2&&!(T.s0&&vt(x,y)===1)&&free(x,y,30)&&DECS[n])addT(n,x,y)}
 for(let i=0;i<D.ng;i++){const x=6+R()*(CPX-12),y=12+R()*(CPX-14),v=vt(x,y);let l=v===2?D.w:v===1?D.g:D.d;if(!l.length)continue;if(v===2&&R()<.55)continue;const cl=vnoise((x/32+i0+WSEED)*.4,(y/32+j0)*.4,mi+90);if(v===1&&cl<-.35)continue;spr(wpick(l,R()),x,y)}
 if(mi===TMAP)townChunk(cx,cy,g,tall,gl,shd,R);
 // reeds along the shore
 if(mi===0||mi===4||mi===1||mi===TMAP||mi===7||mi===8)for(let y=0;y<CH;y++)for(let x=0;x<CH;x++){const b=mk(lq,x,y);if(b&&b!==15&&R()<.3)spr((R()<.5?'jun0':'jun1').replace('jun',mi===8?'junb':'jun'),x*32+16+R()*8,y*32+26)}
 if(LIQGL[T.liq])for(let j=0;j<CH;j+=2)for(let i=0;i<CH;i+=2)if(lq[j*N+i])gl.push([(i0+i)*TILE,(j0+j)*TILE,120,LIQGL[T.liq],1]);
 return{c:cn,tall,gl,wat,x:cx*CW,y:cy*CW}}
const VISC=[];
function drawGround(mi,cx,cy){VISC.length=0;ctx.imageSmoothingEnabled=false;const mg=SALAS.has(mi)?60:8,x0=Math.floor((cx-VW-mg)/CW),x1=Math.floor((cx+VW+mg)/CW),y0=Math.floor((cy-VH-8)/CW),y1=Math.floor((cy+VH+8)/CW);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=chunk(mi,x,y);VISC.push(c);ctx.drawImage(c.c,snap(c.x),snap(c.y),CW,CW)}
 if(mi===MENTE)menOlhos(cx,cy);
 // sparkles on water, bubbles on lava
 if(!LOW){const t=performance.now()/1000,lv=LIQGL[TER[mi].liq];for(const c of VISC)for(const w of c.wat){const k=(t*(lv?.5:.7)+w[2])%3;if(k<1){const a=Math.sin(k*Math.PI);if(lv){add(1);glow(w[0],w[1],16+k*14,TER[mi].liq==='acido'?'#d8ff7a':'#ffb040',a*.5);add(0)}else{ctx.fillStyle='rgba(235,250,255,'+(a*.6)+')';ctx.fillRect(snap(w[0]-4.5),snap(w[1]),9,1.5);ctx.fillRect(snap(w[0]+1.5),snap(w[1]+4.5),6,1.5)}}}}}
function tallNear(cx,cy,out){const X=VW+80,Y=VH+10;for(const c of VISC)for(const d of c.tall)if(Math.abs(d.x-cx)<X+(d.w>200?80:0)&&d.y>cy-Y&&d.y-d.h<cy+Y)out.push(d);
 // trees whose base sits just below the screen still show their crown
 const y1=Math.floor((cy+VH+8)/CW)+1,x0=Math.floor((cx-VW-8)/CW),x1=Math.floor((cx+VW+8)/CW);for(let x=x0;x<=x1;x++){const c=chunk(curMap(),x,y1);for(const d of c.tall)if(Math.abs(d.x-cx)<X+(d.w>200?80:0)&&d.y-d.h<cy+VH)out.push(d)}}
function drawDeco(d,al){const l=DECS[d.n];if(!l||!IMG.d)return;if(d.big){ctx.fillStyle='rgba(12,26,24,.3)';ctx.beginPath();ctx.ellipse(d.x+d.w*.03,d.y-5,d.w*.53,17,0,0,7);ctx.fill()}const t=performance.now()/1000,r=l[d.an?Math.floor(t*d.an+d.ph)%l.length:0],x=snap(d.x-d.w/2),y=snap(d.y-d.h);ctx.imageSmoothingEnabled=false;if(al!=null)ctx.globalAlpha=al;
 if(d.sw&&!LOW){const s=Math.sin(t*1.15+d.ph+d.x*.01),o1=s>.45?PX:s<-.45?-PX:0,o2=s>.8?PX:s<-.8?-PX:0,h1=Math.floor(r[3]*.34),h2=Math.floor(r[3]*.3),h3=r[3]-h1-h2;ctx.drawImage(IMG.d,r[0],r[1],r[2],h1,x+o1,y,d.w,h1*PX);ctx.drawImage(IMG.d,r[0],r[1]+h1,r[2],h2,x+o2,y+h1*PX,d.w,h2*PX);ctx.drawImage(IMG.d,r[0],r[1]+h1+h2,r[2],h3,x,y+(h1+h2)*PX,d.w,h3*PX)}
 else if(d.big){const k=qk(1.34)*PX;ctx.drawImage(IMG.d,r[0],r[1],r[2],r[3],snap(d.x-r[2]*k/2),snap(d.y-r[3]*k),r[2]*k,r[3]*k)}else ctx.drawImage(IMG.d,r[0],r[1],r[2],r[3],x,y,r[2]*PX,r[3]*PX);if(al!=null)ctx.globalAlpha=1}
function drawDecoGlows(){if(LOW)return;const t=performance.now()/1000;add(1);for(const c of VISC){for(const q of c.gl)glow(q[0],q[1],q[2]*(q[4]?1.1:1),q[3],((q[4]?.32:.4)+Math.sin(t*2+q[0])*.08)*RGLZ)}add(0)}
// weather: drawn as square pixels so it matches the art
let AMB=[];
const AMBK=[{n:26,c:['#fff8c0','#ffffff','#ffc8e0','#ffb0d4'],vx:[-14,10],vy:[8,20],s:[1,2],leaf:.35},{n:34,c:['#ffe8b8','#f8d898'],vx:[90,170],vy:[4,16],s:[3,9],line:1},{n:26,c:['#c89aff','#8a7aff','#e0d0ff'],vx:[-6,6],vy:[-16,-5],s:[1,2],tw:1},{n:88,c:['#ffffff','#e4f2ff','#cfe6ff'],vx:[-34,-8],vy:[34,78],s:[1,3]},{n:34,c:['#ff8a3a','#e0482a','#ffc040','#c83a1a'],vx:[-36,-8],vy:[22,46],s:[2,3],leaf:1},{n:46,c:['#ffb040','#ff6a1a','#ffe08a','#5a4a4a'],vx:[-10,18],vy:[-58,-20],s:[1,2],tw:1},
 {n:24,c:['#ffffff','#e8fbff'],vx:[50,110],vy:[-4,8],s:[3,7],line:1},{n:64,c:['#ffc8dc','#ff9ec0','#ffe4ee','#ffb0cc'],vx:[-48,-14],vy:[22,46],s:[1,2],leaf:1},{n:36,c:['#c8ff6a','#8affc0','#e8ff9a'],vx:[-8,8],vy:[-10,6],s:[1,2],tw:1},{n:34,c:['#a8b4ff','#d8d8ff','#9a8ae8'],vx:[4,16],vy:[-10,2],s:[1,2],tw:1},{n:42,c:['#ffb050','#ffe08a','#8ab0c8','#ff7a2a'],vx:[-8,8],vy:[-52,-18],s:[1,2],tw:1},{n:40,c:['#fff6c8','#ffffff','#ffe27a'],vx:[-12,10],vy:[-16,6],s:[1,2],tw:1},{n:34,c:['#ffd8a0','#ffb0c0','#fff0c8'],vx:[-8,14],vy:[-14,-3],s:[1,2],tw:1},{n:16,c:['#ffe8c0','#d8c8d8'],vx:[-5,5],vy:[-7,4],s:[1,1],tw:1}];
// slow banks of mist over the darker maps
const MIST={2:['#8a7ad8',.1],8:['#a8d890',.13],9:['#a0a8e8',.15],11:['#ffffff',.16]};
function drawMist(mi,cx,cy){const M=MIST[mi];if(!M||LOW)return;const t=performance.now()/1000,tx=glowTex(M[0]);ctx.imageSmoothingEnabled=true;for(let i=0;i<7;i++){const w=VW*2+700,h=VH*2+420,x=cx-VW-350+(((i*271+t*(9+i*2.3)-cx)%w)+w)%w,y=cy-VH-210+(((i*193+Math.sin(t*.12+i)*40-cy)%h)+h)%h,r=230+i%3*70;ctx.globalAlpha=M[1]*(.75+.25*Math.sin(t*.4+i*1.7));ctx.drawImage(tx,x-r,y-r*.42,r*2,r*.84)}ctx.globalAlpha=1}
function updAmb(dt,cx,cy,mi){const K=AMBK[mi],n=LOW?Math.ceil(K.n*.3):K.n;if(AMB.length!==n||AMB.mi!==mi){AMB=[];AMB.mi=mi;for(let i=0;i<n;i++)AMB.push({x:cx+rnd(-1,1)*VW,y:cy+rnd(-1,1)*VH,vx:rnd(...K.vx),vy:rnd(...K.vy),ph:Math.random()*6,s:Math.round(rnd(...K.s)),c:pick(K.c),lf:Math.random()<(K.leaf||0)})}
 for(const a of AMB){a.ph+=dt*2;a.x+=(a.vx+(K.line?0:Math.sin(a.ph)*14))*dt;a.y+=a.vy*dt;const w=VW*2+60,h=VH*2+60;if(a.x<cx-VW-30)a.x+=w;if(a.x>cx+VW+30)a.x-=w;if(a.y<cy-VH-30)a.y+=h;if(a.y>cy+VH+30)a.y-=h}}
function drawAmb(mi){const K=AMBK[mi];for(const a of AMB){const x=snap(a.x),y=snap(a.y),s=a.s*PX;ctx.globalAlpha=K.tw?.5+.45*Math.sin(a.ph*1.7):K.line?.3:.85;ctx.fillStyle=a.c;if(K.chu){ctx.globalAlpha=.42;for(let i=0;i<a.s;i++)ctx.fillRect(snap(a.x-i*PX*.5),snap(a.y+i*PX*2),PX,PX*2)}else if(K.line)ctx.fillRect(x,y,s*PX*1.6,PX);else if(a.lf){const f=Math.sin(a.ph*1.6);ctx.fillRect(x,y,s+(f>0?PX:0),PX);ctx.fillRect(x+(f>0?PX:0),y+PX,s,PX)}else ctx.fillRect(x,y,s,s);if(K.tw&&!LOW&&a.s>1){add(1);glow(a.x,a.y,8,a.c,.5);add(0)}}ctx.globalAlpha=1}
let VIG=[];
// the edges of the screen take the colour of the harder difficulties
function vigTex(mi,df){df=df>1?Math.min(DTOR,df):0;const vk=mi+(LOW?'L':'')+'/'+df;if(VIG[vk]&&VIG[vk].W===W&&VIG[vk].H===H)return VIG[vk];const c=mkCanvas(Math.ceil(W/2),Math.ceil(H/2)),g=c.getContext('2d'),r=Math.hypot(W,H)/4,gr=g.createRadialGradient(W/4,H/4,r*.45,W/4,H/4,r*1.05);gr.addColorStop(0,rgba(MAPVIS[mi].vig,0));gr.addColorStop(1,rgba(MAPVIS[mi].vig,LOW?.62:.5));g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);if(df){const k=difOf(df).c,g2=g.createRadialGradient(W/4,H/4,r*.66,W/4,H/4,r*1.08);g2.addColorStop(0,rgba(k,0));g2.addColorStop(1,rgba(k,[0,0,.2,.34,.4][df]));g.fillStyle=g2;g.fillRect(0,0,c.width,c.height)}c.W=W;c.H=H;return VIG[vk]=c}
function gfxResize(){VIG=[]}

// ================= MONSTERS =================
const vis=(x,y,m)=>{const p=!COS&&cinCam()||nMe();return Math.abs(x-p.x)<VW+m&&Math.abs(y-p.y)<VH+m};
const elK=()=>{const K=SK_();return(K+Math.max(1,Math.round(K/3)))/K};
function mobFrame(e,d){const A=d.A,dir=d.side?1:e.dir;if(A.t&&e.at>0){const l=A.t[dir];if(l&&l.length)return l[e.at>.45?Math.floor(e.ph*9)%l.length:Math.min(l.length-1,Math.floor((1-e.at/.45)*l.length))]}
 if(A.h&&e.stun>0)return A.h[0];const w=A.w[dir],n=w.length,f=n>7?Math.max(5,e.spd/8.5):n>4?8:6;return w[Math.floor(e.ph*f)%n]}
function drawEnemy(e){const p=G.p;if(e.dead&&(e.type==='casal'||e.type==='filosombra'))return;
 if(e.prop){decSpr(e.dn,0,e.x+(e.flash>0?Math.sin(G.t*90)*2:0),e.y+10,1);return}
 if(e.zz){decSpr('bau',0,e.x,e.y+10,1);if(Math.sin(G.t*3+e.x)>.94){add(1);glow(e.x+6,e.y-16,12,'#fff0a0',.9,true);add(0)}return}
 const d=SPR[e.s];if(!d)return;const k=e.boss?1:e.elite?qk((e.k||1)*elK()):e.k&&e.k!==1?qk(e.k):1,fy=e.y+e.r*.55,hv=e.fly?e.fly+Math.sin(e.ph*4)*3:0,z=(e.z||0)+hv,flip=e.face<0&&(d.side||e.dir===1);
 if(e.bur){ctx.fillStyle='rgba(120,80,40,.55)';ctx.beginPath();ctx.ellipse(e.x,fy,e.r*1.1,e.r*.42,0,0,7);ctx.fill();for(let i=0;i<4;i++){const a=i*1.57+G.t*2;decSpr('ra9',0,e.x+Math.cos(a)*e.r*.8,fy+Math.sin(a)*e.r*.3+4,1)}return}
 if(e.boss){if(e.f2s)f2Aura(e,fy-z);else{add(1);glow(e.x,fy-20,e.r*2.5,e.col,.3+Math.sin(G.t*3)*.05);add(0)}}else if(e.elite){const pc=e.pod?POD[e.pod[0]][1]:'#ffb21a';if(e.pod&&e.pod.includes('gelido')){add(1);ell(e.x,fy,.6,()=>{radial(112,[[0,'rgba(150,230,255,.04)'],[.85,'rgba(150,230,255,.12)'],[1,'rgba(210,248,255,.32)']])});add(0)}add(1);glow(e.x,fy-10,e.r*2.3,pc,.42+Math.sin(G.t*6)*.12);ctx.save();ctx.translate(e.x,fy);ctx.scale(1,.36);ringGlow(0,0,e.r*1.35,e.pod?pc:'#ffd24a',.8,2.5);ctx.restore();add(0)}
 let qx=1,qy=1;if(e.sq>0&&!e.boss){const s=e.sq/.12;qx=1+.16*s;qy=1-.16*s}else if(e.b==='hop'&&e.z<=0&&!e.stun){qx=1.1;qy=.88}else if(e.bm===1&&(e.b==='lunge'||e.b==='charge')){qx=1.1;qy=.9}
 const tele=e.bm===1&&(e.b==='lunge'||e.b==='charge'||e.b==='slam')||(e.boss&&e.mode==='tele'),sx=tele?Math.sin(G.t*60)*1.5:0,wet=e.liq&&!e.fly&&z<2;
 sprDraw(e.type==='casal'&&casVoa()?'casal_f':e.s,e.c,e.up,mobFrame(e,d),e.x+sx,fy-z+(wet?5:0),flip,k,e.b==='ghost'?.72:null,e.f2w>0?e.f2w:e.flash>0?(e.boss?.3:.75):tele?.22+.22*Math.sin(G.t*28):0,null,wet?-5:null,qx,qy);
 if(e.f2s)f2Orb(e,fy-z);if(e.type==='moca')mocaBarco(e);else if(e.type==='filosombra')euIcone(e);else if(e.type==='casal')casRoda(e);
 if(wet&&!LOW){ctx.strokeStyle='rgba(230,248,255,.55)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(e.x,fy+1,e.r*.9+Math.sin(e.ph*5)*1.5,e.r*.32,0,0,7);ctx.stroke()}
 if(e.type==='b_gosma'||e.type==='b_gosmagelo')crown(e.x+(flip?-6:6),fy-z-d.h*PX*qy+8,1.1);
 const top=fy-z-d.h*PX*(e.up||1)*k;
 if(e.stun>0&&!e.boss){add(1);for(let i=0;i<3;i++){const an=G.t*7+i*2.094;glow(e.x+Math.cos(an)*e.r*.9,top-4+Math.sin(an)*e.r*.3,5,'#ffe27a',.95,true)}add(0)}
 if(e.slow>0&&e.b!=='ghost'){add(1);glow(e.x,fy-e.r,e.r*1.3,'#5fd8ff',.34);add(0)}
 if(e.charm>0){const b=Math.sin(G.t*5+e.x)*2;fxi('coracao',0,e.x,top-6+b,0,1)}
 if(e.maldT>0&&e.maldS==='maldicao')fxi('skull',0,e.x,top-9+Math.sin(G.t*4+e.x)*2,0,.5,.9);else if(e.maldT>0&&!LOW){add(1);glow(e.x,fy-e.r,e.r,e.maldC,.35);add(0)}
 if(tele&&!e.boss){ctx.fillStyle='#ff4a3a';ctx.fillRect(snap(e.x-1.5),snap(top-15),3,7.5);ctx.fillRect(snap(e.x-1.5),snap(top-5),3,3)}
 if(e.elite){const w=e.r*2.2,y=top-9;ctx.fillStyle='rgba(10,8,25,.85)';ctx.fillRect(snap(e.x-w/2)-1.5,y-1.5,w+3,6);ctx.fillStyle='#ffb21a';ctx.fillRect(snap(e.x-w/2),y,w*Math.max(0,e.hp/e.max),3);if(e.pod)e.pod.forEach((q,i)=>tag(POD[q][0],e.x,y-6-i*11,POD[q][1],10))}}
function drawCorpse(c){const d=SPR[c.s];if(!d)return;const A=d.A,t=1-c.life/c.max,k=c.el?qk((c.k||1)*elK()):c.k&&c.k!==1?qk(c.k):1,fy=c.y+c.r*.55-c.z,al=t>.55?Math.max(0,1-(t-.55)/.45):1;
 if(A.d&&A.d.length)sprDraw(c.s,c.c,c.up,A.d[Math.min(A.d.length-1,Math.floor(t*1.9*A.d.length))],c.x,fy,c.face<0,k,al,t<.12?.7:0);
 else{const f=A.h?A.h[Math.min(A.h.length-1,Math.floor(t*4))]:A.w[d.side?1:c.dir][0],q=Math.min(1,t*2.6);sprDraw(c.s,c.c,c.up,f,c.x,fy,c.face<0&&(d.side||c.dir===1),k,al*(1-q*.35),t<.12?.8:0,null,null,1+q*.45,1-q*.72)}}

// ================= HERO, PETS, ALLIES =================
// jt = stage of the evolution (also written at the end of job, as in 'lorde_3'); a missing drawing falls back to the stage below
const heroSpr=(cls,job,jt)=>{if(job&&!jt){const m=/^(.*)_([123])$/.exec(job);if(m){job=m[1];jt=+m[2]}}const k=cls+'_'+job;for(let s=jt|0;s>1;s--){const d=SPR[k+'_'+s];if(d&&(d.pi==null||SIMG[d.pi]))return k+'_'+s}return SPR[k]?k:cls};
// hero wearing a hat: the class hat is taken off with the "bare head" patches and the new one follows the head in every frame
const HATVQ=[];
function hatVar(n,h){const key=n+'@'+h;if(SPR[key])return key;const d=SPR[n],im=d.bare&&!HATS[h].over?d.bare():SIMG[d.i],P=HATD.p[n]||d.hp,H=HATD.h[h],R=HATD.r;if(!im||!IMG.h||!P||!H)return n;
 const F=d.F,N=F.length/6,Q=!HATS[h].over&&P.q,part=(f,side)=>H[side*3+P.f[f*3]]||0;let x0=0,y0=0,x1=1,y1=1;const grow=(x,y,w,hh)=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+w);y1=Math.max(y1,y+hh)};
 for(let f=0;f<N;f++){const o=f*6;grow(F[o+4],F[o+5],F[o+2],F[o+3]);for(let s=0;s<2;s++){const b=part(f,s);if(b)grow(b[1]+P.f[f*3+1],b[2]+P.f[f*3+2],R[b[0]*4+2],R[b[0]*4+3])}if(Q&&Q[f])grow(Q[f][1],Q[f][2],R[Q[f][0]*4+2],R[Q[f][0]*4+3])}
 const cw=x1-x0,ch=y1-y0,cols=Math.max(1,Math.floor(1000/(cw+2))),c=mkCanvas(cols*(cw+2),Math.ceil(N/cols)*(ch+2)),g=c.getContext('2d'),F2=[];g.imageSmoothingEnabled=false;
 const put=(q,x,y)=>{const r=q*4;g.drawImage(IMG.h,R[r],R[r+1],R[r+2],R[r+3],x,y,R[r+2],R[r+3])};
 for(let f=0;f<N;f++){const o=f*6,X=f%cols*(cw+2),Y=Math.floor(f/cols)*(ch+2),ax=X-x0,ay=Y-y0,dx=P.f[f*3+1],dy=P.f[f*3+2];g.drawImage(im,F[o],F[o+1],F[o+2],F[o+3],ax+F[o+4],ay+F[o+5],F[o+2],F[o+3]);
  const q=Q&&Q[f];if(q){g.clearRect(ax+q[1],ay+q[2],R[q[0]*4+2],R[q[0]*4+3]);put(q[0],ax+q[1],ay+q[2])}
  const bk=part(f,1),fr=part(f,0);if(bk){g.globalCompositeOperation='destination-over';put(bk[0],ax+bk[1]+dx,ay+bk[2]+dy);g.globalCompositeOperation='source-over'}if(fr)put(fr[0],ax+fr[1]+dx,ay+fr[2]+dy);F2.push(X,Y,cw,ch,x0,y0)}
 SPR[key]={i:key,h:d.h,w:d.w,A:d.A,F:F2,top:-y0};SIMG[key]=c;HATVQ.push(key);if(HATVQ.length>12){const k=HATVQ.shift();delete SPR[k];delete SIMG[k]}return key}
const nVis=p=>{const n=asaN(heroSpr(p.cls,p.job,p.jt),p);return p.hat&&HATS[p.hat]?hatVar(n,p.hat):n};
const heroVis=(cls,job,jt,p)=>{const s=heroSpr(cls,job,jt),n=p?asaN(s,p):s,h=hatOf(cls);return h?hatVar(n,h):n};
function drawPlayer(){const p=G.p,col=CLASSES[p.cls].cor,tr=arvMuda(p),n=tr.on?'arvore':p.al?nVis(p):heroVis(p.cls,p.job,p.jt,p),d=SPR[n],fy=p.y+15,wet=!!SLOWL[p.liq],fo=arvForma(tr);
 add(1);glow(p.x,p.y-4,58,col,.3);add(0);if(!wet)shadow(p.x,fy,17);if(!wet&&!p.down)drawEvAura(p,fy);if(!p.down&&!(G.dying>0))renAura(p,fy,0);if(p.cls==='filosofo'&&!p.down)filFumo(p.x,fy,1,G.t,jtOf(p));
 if(G.dying>0||p.down){const A=d.A.d,t=p.down?1:1-G.dying/1.2;sprDraw(n,null,0,A[Math.min(A.length-1,Math.floor(t*1.6*A.length))],p.x,fy,p.face<0,tr.on?arvK():1,null,0);return}
 if(p.sp)cjAura(p,fy);
 if(p.circ>0&&!wet){const k=p.circ/.7,a=Math.min(1,k*3,(1-k)*7);ctx.save();ctx.translate(p.x,fy);ctx.scale(1,.42);ctx.rotate(G.t*2.2);ctx.imageSmoothingEnabled=true;const R=56*(1.12-.12*Math.min(1,(1-k)*5)),q=runeTex(p.circC);ctx.globalAlpha=a*.85;ctx.drawImage(q,-R,-R,R*2,R*2);add(1);ctx.globalAlpha=a*.6;ctx.drawImage(q,-R,-R,R*2,R*2);ctx.globalAlpha=1;add(0);ctx.restore()}
 if(p.rage>0){const ra=Math.min(1,p.rage*2);add(1);glow(p.x,p.y-22,46+Math.sin(G.t*14)*4,'#ff5a2a',.5*ra);ctx.save();ctx.translate(p.x,fy);ctx.scale(1,.35);ringGlow(0,0,24+Math.sin(G.t*9)*3,'#ff8a4a',ra,3);ctx.restore();add(0);if(!LOW&&Math.random()<.35)part({k:'ember',x:p.x+rnd(-13,13),y:p.y+rnd(-10,10),vx:rnd(-10,10),vy:-60-Math.random()*40,life:.5,max:.5,col:'#ff7a3a',r:2.6})}
 if(p.song>0){const a=Math.min(1,p.song);add(1);ctx.save();ctx.translate(p.x,fy);ctx.scale(1,.36);ringGlow(0,0,28+Math.sin(G.t*6)*3,'#ffe07a',a*.9,3);ctx.restore();add(0);for(let i=0;i<3;i++){const an=G.t*2.4+i*2.094;fxi('nota',i,p.x+Math.cos(an)*30,p.y-26+Math.sin(an)*10,Math.sin(G.t*4+i)*.3,.9,a)}}
 if(tr.on)arvLuz(p);
 for(const k in p.buff)if(p.buff[k]>0){const c=k==='forca'?'#ff6a4a':'#c8a0ff';add(1);ctx.save();ctx.translate(p.x,fy);ctx.scale(1,.36);ringGlow(0,0,34,c,.8*Math.min(1,p.buff[k]),2.5);ctx.restore();add(0)}
 const cast=p.cast>0,dir=cast?(Math.abs(Math.cos(p.castA))>Math.abs(Math.sin(p.castA))*.85?1:Math.sin(p.castA)>0?0:2):(p.mdir||0),flip=dir===1&&(cast?Math.cos(p.castA)<0:p.face<0),A=d.A,W1=A.w[dir],T1=A.t[dir],wf=p.moving?1+Math.floor(p.anim)%8:0,al=p.inv>0&&G.t>1&&Math.floor(p.inv*20)%2?.5:null,fl=p.hitT>0?.7:fo?fo.w:0,y=fy+(wet?7:0)-(p.moving||wet?0:Math.sin(G.t*2.6)>.2?1.5:0),cut=wet?-6:null,ub=tr.on?arvK():1;
 if(fo){ctx.save();ctx.translate(p.x,fy);ctx.scale(fo.x,fo.y);ctx.translate(-p.x,-fy)}
 if(!p.moving&&!cast){sprDraw(n,null,0,W1[0],p.x,fy+(wet?7:0),flip,ub,al,fl,-19,cut);sprDraw(n,null,0,W1[0],p.x,y,flip,ub,al,fl,null,-18)}
 else if(cast){const tf=T1[Math.min(T1.length-1,Math.floor((1-p.cast/.3)*T1.length))];if(p.moving){sprDraw(n,null,0,W1[wf],p.x,y,flip,ub,al,fl,-19,cut);sprDraw(n,null,0,tf,p.x,y,flip,ub,al,fl,null,-19)}else sprDraw(n,null,0,tf,p.x,fy+(wet?7:0),flip,ub,al,fl,null,cut)}
 else sprDraw(n,null,0,W1[wf],p.x,y,flip,ub,al,fl,null,cut);
 if(fo)ctx.restore();
 if(wet){ctx.strokeStyle='rgba(235,250,255,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(p.x,fy-1,15+Math.sin(G.t*5)*1.5,5,0,0,7);ctx.stroke()}
 if(cast){const k=p.cast/.3,x=p.x+Math.cos(p.castA)*20,yy=p.y-22+Math.sin(p.castA)*14;add(1);glow(x,yy,16*(1.3-k*.3),p.castC||col,k*.85,true);add(0)}
 if(p.slowT>0)fxi('web',0,p.x,fy-6,0,.55,.8);
 if(p.barrier>0){const k=Math.max(.35,p.barrier/(p.barMax||1)),R=42,cy=p.y-22;add(1);const gr=ctx.createRadialGradient(p.x,cy,R*.55,p.x,cy,R);gr.addColorStop(0,'rgba(160,220,255,0)');gr.addColorStop(.85,rgba('#9fd8ff',.2*k));gr.addColorStop(1,rgba('#ffffff',.55*k));ctx.fillStyle=gr;ctx.beginPath();ctx.arc(p.x,cy,R,0,7);ctx.fill();ctx.strokeStyle=rgba('#e8f6ff',.5*k);ctx.lineWidth=1.4;ctx.beginPath();for(let i=0;i<6;i++){const an=G.t*.8+i*Math.PI/3;ctx.lineTo(p.x+Math.cos(an)*R*.8,cy+Math.sin(an)*R*.8)}ctx.closePath();ctx.stroke();glow(p.x-14,cy-18,9,'#ffffff',.6*k,true);add(0)}
 renAura(p,fy,1);const w=42,by=fy+6,f=Math.max(0,p.hp/p.maxHp);ctx.fillStyle='rgba(8,8,24,.88)';ctx.fillRect(snap(p.x-w/2)-1.5,snap(by)-1.5,w+3,6);ctx.fillStyle=f>.35?'#3fd65a':'#f0412e';ctx.fillRect(snap(p.x-w/2),snap(by),w*f,3);ctx.fillStyle=f>.35?'#a8ff9a':'#ffb0a0';ctx.fillRect(snap(p.x-w/2),snap(by),w*f,1.5)}
function drawPet(P){const D=PETS[P.id],d=SPR[D.s];if(!d)return;const fl=D.fly?D.fly+Math.sin(P.ph*4)*3:0,k=qk((D.k||1)*(P.evo?1.12:1)),A=d.A,dir=1,l=P.at>0&&A.t&&A.t[dir].length?A.t[dir]:P.mv||!A.i?A.w[dir]:A.i,f=l[Math.floor(P.ph*8)%l.length],hop=(D.s==='gosma'||D.s==='abobora'||D.s==='b_kraken')&&P.mv?Math.abs(Math.sin(P.ph*7))*7:0;
 shadow(P.x,P.y+9,d.w*PX*k*.42);if(P.evo){add(1);glow(P.x,P.y-8-fl,24,D.cor,.42);add(0)}sprDraw(D.s,D.c||null,0,f,P.x,P.y+10-fl-hop,P.face<0,k,null,0)}
function drawAlly(a){const D=ALLY[a.k],d=SPR[D.s],k=D.k!==1?qk(D.k):1,fl=D.fly?D.fly+Math.sin(a.ph*4)*3:0,A=d.A,dir=a.dir,l=a.at>0&&A.t?A.t[dir]:A.w[dir],f=a.at>0&&A.t?l[Math.min(l.length-1,Math.floor((1-a.at/.3)*l.length))]:a.mv?l[Math.floor(a.ph*9)%l.length]:l[0],al=Math.min(.86,a.life,1.1-(a.sp>0?a.sp*2.6:0));
 shadow(a.x,a.y+7,11);add(1);glow(a.x,a.y-10-fl,26,D.col,.34);add(0);sprDraw(D.s,D.c,0,f,a.x,a.y+8-fl,dir===1&&a.face<0,k,Math.max(.05,al),.18)}
