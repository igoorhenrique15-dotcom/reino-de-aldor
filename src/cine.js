// ================= ENTRANCE OF THE BOSSES =================
// playing alone the game holds its breath for a moment while the camera goes to the boss; in the trials and in a pair only the name crosses the screen
let CIN=null;
function bossEntra(b){if(COS)return;const B=b.def,sub=B.sub||(B.mega?'O fim da noite chegou':B.sec?'Chefe secreto':G.modo?'Chefe':G.endless?'Chefe · Ciclo '+G.cycle:'Chefe '+Math.min(6,b.bi+1)+' de 6');
 if(NET&&NET.nw)NET.ev.push(['be',b.type,b.nome,sub]);cinAbre(b.type,b.nome,sub);
 if(!NET&&!G.modo&&save.cine!==false&&!(G.p.down)&&!(G.dying>0)){CIN.b=b;CIN.full=1;CIN.l=CIN.m=B.mega?2.9:1.9}}
function cinAbre(type,nome,sub){const B=BOSS[type];if(!B)return;const l=B.mega?3.4:2.4;CIN={g:G,n:nome,s:sub,c:B.cor,mega:B.mega,sec:B.sec,l,m:l,k:0}}
const cinStop=()=>!!(CIN&&CIN.full&&CIN.g===G&&!G.paused);
// true while the match has to wait
function cinTick(dt){const C=CIN;if(!C)return false;if(C.g!==G||G.over){CIN=null;return false}if(G.modal)return false;C.l-=dt;if(!C.full){if(C.l<=0)CIN=null;return false}
 const a=C.m-C.l,ease=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t)};C.k=ease(a/.42)*ease(C.l/.4);const b=C.b;b.ph+=dt*2.2;if(C.ad){mocaUpd(dt);for(const f of G.fx)f.life-=dt;cLife(G.fx)}G.p.inv=Math.max(G.p.inv,1.2);G.shake=Math.max(0,G.shake-dt*2);if(C.mega&&a>.4&&!C.r){C.r=1;shakeIt(.9);sfx('boss')}if(G.flash>0)G.flash-=dt*2.2;
 if(C.l<=0){C.full=0;C.l=C.m=.5;C.fim=1}return true}
function cinPula(){const C=CIN;if(C&&C.full&&C.m-C.l>.3&&C.l>.4)C.l=.4}
addEventListener('pointerdown',cinPula);addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'||e.key==='Escape')cinPula()});
// where the camera looks (null = the hero)
const CAMP={x:0,y:0};function cinCam(){const C=CIN;if(!C||!C.full||C.g!==G||!C.b)return null;const p=G.p,k=C.k;CAMP.x=p.x+(C.b.x-p.x)*k;CAMP.y=p.y+(C.b.y-18-p.y)*k;return CAMP}
function cinHud(){const C=CIN;if(!C||C.g!==G||C.fim)return;const a=C.m-C.l,en=Math.min(1,a/.22),sa=Math.min(1,C.l/.3),al=Math.min(en,sa),q=1-Math.pow(1-en,3),bh=C.full?Math.round(Math.min(H*.12,90)*Math.min(1,a/.3)*Math.min(1,C.l/.3)):0;
 ctx.save();if(bh){ctx.fillStyle='#05040c';ctx.fillRect(0,0,W,bh);ctx.fillRect(0,H-bh,W,bh);ctx.fillStyle=C.c;ctx.globalAlpha=.85;ctx.fillRect(0,bh-2,W,2);ctx.fillRect(0,H-bh,W,2);ctx.globalAlpha=1}if(C.ad)return void ctx.restore();
 const y=C.full?H*(W<560?.7:.74):Math.max(190,H*.33),hh=C.mega?46:37;ctx.globalAlpha=al;ctx.translate(W/2,y);
 const g=ctx.createLinearGradient(-W/2,0,W/2,0);g.addColorStop(0,'rgba(6,4,16,0)');g.addColorStop(.22,'rgba(6,4,16,.86)');g.addColorStop(.78,'rgba(6,4,16,.86)');g.addColorStop(1,'rgba(6,4,16,0)');ctx.fillStyle=g;ctx.fillRect(-W/2,-hh,W,hh*2);
 const l=ctx.createLinearGradient(-W/2*q,0,W/2*q,0);l.addColorStop(0,rgba(C.c,0));l.addColorStop(.5,C.c);l.addColorStop(1,rgba(C.c,0));ctx.fillStyle=l;ctx.fillRect(-W/2*q,-hh,W*q,2);ctx.fillRect(-W/2*q,hh-2,W*q,2);
 ctx.textAlign='center';ctx.lineJoin='round';ctx.font='800 13px Nunito,sans-serif';ctx.lineWidth=4;ctx.strokeStyle='rgba(6,4,16,.9)';const ty=-hh+19;ctx.strokeText(C.s,0,ty);ctx.fillStyle=lighten(C.c,.45);ctx.fillText(C.s,0,ty);
 const fz=C.mega?46:36;ctx.font=fz+'px "Lilita One",sans-serif';const tw=ctx.measureText(C.n).width,f=Math.min(1,(W-34)/Math.max(1,tw))*(1+.5*(1-q));ctx.translate(0,hh-15);ctx.scale(f,f);ctx.lineWidth=8;ctx.strokeStyle='#160a08';ctx.strokeText(C.n,0,0);const t=ctx.createLinearGradient(0,-fz*.8,0,4);t.addColorStop(0,'#ffffff');t.addColorStop(.45,lighten(C.c,.55));t.addColorStop(1,C.c);ctx.fillStyle=t;ctx.fillText(C.n,0,0);
 ctx.restore()}
