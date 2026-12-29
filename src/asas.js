// ================= WINGS THAT BEAT =================
// the wings of the evolved heroes are separate parts of their sheet: two more poses (half closed, closed) are folded from them and kept as the sprites 'name~1' and 'name~2'
// p: parts with wings · y: first row of the part that moves (a halo drawn in the same part stays still)
const ASA={arqueiro_cacador_3:{p:[1,82,42,46]},arqueiro_patrulheiro_3:{p:[2,43]},bardo_trovador_3:{p:[0,25]},bruxo_demonologista_2:{p:[0,57,30,32]},bruxo_demonologista_3:{p:[0,65,38,40]},bruxo_necromante_3:{p:[0,85,48,51]},druida_guardiao_3:{p:[0,63,30]},druida_xama_3:{p:[0,57,30,32]},mago_arcanista_3:{p:[1,43]},mago_feiticeiro_3:{p:[0,102,57,62]},paladino_cruzado_3:{p:[1,69,35,39]},paladino_templario_3:{p:[0,35],y:24},sacerdote_arcebispo_2:{p:[0,54,27,29]},sacerdote_arcebispo_3:{p:[1,55,28,30]},sacerdote_exorcista_3:{p:[1,59,32,34]}};
const ASQ=[1,.87,.73],ASD=[0,2,4];
// one part with the columns away from the shoulders (x=0 is the middle of the body) pulled in and lowered
function asaPart(im,R,q,x0,ps,lado,y0){const sx=R[q],sy=R[q+1],w=R[q+2],h=R[q+3],c=mkCanvas(w,h+ASD[ps]),g=c.getContext('2d'),J=lado?5:9;g.imageSmoothingEnabled=false;
 let far=1;for(let x=0;x<w;x++)far=Math.max(far,Math.abs(x+x0)-J);
 for(let x=0;x<w;x++){const X=x+x0,a=Math.abs(X);if(a<=J||lado&&X>0){g.drawImage(im,sx+x,sy,1,h,x,0,1,h);continue}
  // which column of the open wing falls here
  const o=J+(a-J)/ASQ[ps];if(o-J>far+.5){if(y0)g.drawImage(im,sx+x,sy,1,y0,x,0,1,y0);continue}const u=Math.round((X<0?-o:o)-x0);if(u<0||u>=w)continue;const d=Math.round(ASD[ps]*Math.min(1,(o-J)/far));
  if(y0){g.drawImage(im,sx+x,sy,1,y0,x,0,1,y0);g.drawImage(im,sx+u,sy+y0,1,h-y0,x,y0+d,1,h-y0)}else g.drawImage(im,sx+u,sy,1,h,x,d,1,h)}
 return c}
function asaMk(d,A,ps,bare){const im=SIMG[d.pi];if(!im||!im.width)return null;const P={},S=new Set(A.p),R=d.r;const lado=new Set();for(const an of['w','t'])for(const f of d.A[an][1])lado.add(f);
 return evoMk(d,bare,(p,f,x)=>{if(!S.has(p))return null;const l=lado.has(f),x0=x+d.F[f*6+4],k=p+'|'+x0+'|'+l;return P[k]||(P[k]=asaPart(im,R,p*4,x0,ps,l,A.y||0))})}
for(const k in ASA){const d=SPR[k];if(!d||!d.r)continue;for(const ps of[1,2]){const id='evo:'+k+'~'+ps,D={h:d.h,w:d.w,A:d.A,F:d.F,hp:d.hp,bare:()=>asaMk(d,ASA[k],ps,true)};
 Object.defineProperty(D,'i',{get(){if(!SIMG[id]){const c=asaMk(d,ASA[k],ps);if(c){SIMG[id]=c;EVQ.push(id);if(EVQ.length>14)delete SIMG[EVQ.shift()]}}return id}});SPR[k+'~'+ps]=D}}
// open for a while, a quick beat down and up; quicker while walking. A new pose waits for its turn, so that only one sheet is built per frame
const ASS=[0,0,0,1,2,2,1,0],ASB={t:0};
function asaN(n,p){if(!ASA[n]||LOW||save.asa===false||G&&G.dying>0||p.down)return n;const ps=ASS[Math.floor(G.t*(p.moving?9.5:6.5)+(p.al?3:0))%8];if(!ps)return n;const m=n+'~'+ps,h=p.al?p.hat:hatOf(p.cls),id=h&&HATS[h]?m+'@'+h:'evo:'+m;if(!SIMG[id]){if(ASB.t===G.t||performance.now()-(ASB.n||0)<250)return n;ASB.t=G.t;ASB.n=performance.now()}return m}
