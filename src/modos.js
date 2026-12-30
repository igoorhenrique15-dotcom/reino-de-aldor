// ================= CHALLENGES: common base =================
// Each one lives in its own file and enters the list with: MODOS.push({id,n,d,ic,ord,badge(),abre(),...})
//   n name · d one-line description (text or function) · ic icon id · ord position · badge() number or '' · abre() opens its own screen with mdTela
// A challenge that is a kind of match also has (all optional; keep every bit of state inside G.modo, plain JSON: it goes in the saved match):
//   ini()       after the match is created            volta()   after a saved match is resumed
//   spawn(dt)   replaces all spawning of the match    chefe(e)  a boss fell: true = no usual victory/unlock
//   morte(e,src) any monster fell                     passo(dt) every step
//   fim(win)    match over, before the end screen: returns html shown on top of it      titulo() text of the end title
// Start one with modoIni(id,{map,dif,...}); it is always a solo match.
const MODOS=[];let MODP=null;
const modoDe=id=>MODOS.find(m=>m.id===id);
const modoH=(k,...a)=>{const M=G&&G.modo&&modoDe(G.modo.id);return M&&M[k]?M[k](...a):undefined};
const modoTem=k=>{const M=G&&G.modo&&modoDe(G.modo.id);return!!(M&&M[k])};
function modoIni(id,o){if(typeof NET!=='undefined'&&NET)nClose();o=Object.assign({},o);const pm=save.map,pd=save.dif;if(o.map!=null)save.map=o.map;if(o.dif!=null)save.dif=o.dif;MODP=Object.assign({id},o);save.town=false;
 // the place and the difficulty chosen in the menu stay as they were
 try{newRun(save.sel)}finally{MODP=null;save.map=pm;save.dif=pd;persist()}}
// one screen shared by all: title, html and what to do with a click (gets the button)
let mdCk=null,mdBack=null;
function mdTela(t,html,ck,o){o=o||{};mdCk=ck||null;mdBack=o.volta||showModos;$('mdt').textContent=t;$('mdc').innerHTML=o.cur||'';const was=$('mdo').classList.contains('on')&&$('mdb').dataset.t===t,y=$('mdo').scrollTop,B=$('mdb').parentNode,yb=B.scrollTop;$('mdb').dataset.t=t;$('mdb').innerHTML=html;openOv('mdo');$('mdo').scrollTop=was?y:0;B.scrollTop=was?yb:0}
$('mdb').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&mdCk)mdCk(b)});
$('mdv').onclick=()=>(mdBack||showMenu)();
const mdN=()=>MODOS.reduce((s,m)=>s+(+(m.badge&&m.badge())||0),0);
function showModos(){const L=MODOS.slice().sort((a,b)=>(a.ord||0)-(b.ord||0));
 mdTela('Desafios','<div class="mdl">'+L.map(m=>{const b=m.badge&&m.badge();return`<button class="mdi" data-md="${m.id}">${img(m.ic)}<span><b>${m.n}</b><small>${typeof m.d==='function'?m.d():m.d}</small></span>${b?`<span class="bdg">${b}</span>`:''}</button>`}).join('')+'</div>',b=>{const M=modoDe(b.dataset.md);if(M)M.abre()},{volta:showMenu})}
const mdMenu=()=>{const n=mdN();return MODOS.length?`<button class="gmn mdm" data-mdm="1">${img('x:infinito')}<span><b>Desafios</b><small>${MODOS.slice().sort((a,b)=>(a.ord||0)-(b.ord||0)).map(m=>m.n).join(' · ')}</small></span>${n?`<span class="bdg">${n}</span>`:''}</button>`:''};
$('mnav').addEventListener('click',e=>{if(e.target.closest('[data-mdm]')){e.stopImmediatePropagation();showModos()}});
