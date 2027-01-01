// ================= COMPUTER: cards of the level up, items side by side, dragging and the forge bench =================
var dg=null;
// ----- level up: three cards, with how far each one goes -----
drawOpts=(f=>function(){f.apply(this,arguments);if(!pcOn()||NET&&NET.run)return;const O=$('lvlo')._opts||[];for(const b of $('lvlo').querySelectorAll('.opt[data-i]')){const o=O[+b.dataset.i];if(!o)continue;const w=o.k==='w',mx=w?WMAX:o.k==='p'?PASSIVES[o.id].max:0,c=o.k==='evo'?'#ffd24a':w?SK[o.id].cor:o.k==='p'?'#8fb4ff':'#8dff9a';b.style.setProperty('--oc',c);b.style.setProperty('--oi',b.dataset.i);
 b.insertAdjacentHTML('beforeend',`<em class="op-t">${o.k==='evo'?'Evolução':w?'Magia':o.k==='p'?'Passiva':'Bônus'}</em>`+(mx?`<em class="op-n">${Array.from({length:mx},(_,i)=>`<i class="${i<o.lv-1?'on':i===o.lv-1?'nv':''}"></i>`).join('')}</em>`:''))}})(drawOpts);
// ----- item sheet: this one and the one in use, in the same table -----
showItem=(f=>function(id){f.apply(this,arguments);if(!pcOn())return;const it=findIt(id),cls=save.sel;if(!it)return;{const L=[...$('shb').querySelectorAll(':scope>.stl~.sub.gold,:scope>.stl~.cjs')];if(L.length){const d=document.createElement('div');d.className='lado';L[0].before(d);d.append(...L)}}const cur=canEq(it,cls)?itAtual(it,cls):null,t=$('shb').querySelector('.stl');if(!cur||!t)return;
 const nb=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:2}),ks=[...new Set(Object.keys(it.st).concat(Object.keys(cur.st)))],P=itPow(it,cls),Q=itPow(cur,cls),v=(a,k)=>k in a.st?(STATS[k].neg?'-':'+')+nb(itVal(a,k))+STATS[k].u:'–',s=(x,u)=>`<i class="${x>0?'up':x<0?'dn':''}">${x?(x>0?'▲ ':'▼ ')+nb(Math.abs(x))+u:'='}</i>`,im=a=>`<img alt="" src="${itemIcon(a).url}" style="border-color:${RARS[a.rar].c}">`;
 t.className='cmp';t.innerHTML=`<div class="cm-h"><span>Comparar</span><b>${im(it)}Este</b><i>Muda</i><b>${im(cur)}Em uso</b></div><div class="cm-p"><span>Poder</span><b>${P}</b>${s(P-Q,'')}<b>${Q}</b></div>`+ks.map(k=>{const x=(k in it.st?itVal(it,k):0)-(k in cur.st?itVal(cur,k):0);return`<div><span>${k in it.st&&k!==it.mn&&encMx(it)>0?`<button class="tv${encT(it).includes(k)?' on':''}" data-x="tv" data-k="${k}" aria-pressed="${encT(it).includes(k)}" aria-label="Travar ${STATS[k].n}">${cadeado(encT(it).includes(k))}</button>`:''}${STATS[k].n}</span><b>${v(it,k)}</b>${s(Math.round(x*100)/100,STATS[k].u)}<b>${v(cur,k)}</b></div>`}).join('')+`<p>Em uso: <b style="color:${RARS[cur.rar].c}">${esc(itName(cur))}</b>${cur.uq?`<br>${UNIQ[cur.uq][0]}: ${UNIQ[cur.uq][1]}`:''}${cur.cj&&cur.cj!==it.cj?`<br><span style="color:${CONJ[cur.cj].c}">Conjunto ${CONJ[cur.cj].n}</span>`:''}</p>`})(showItem);
// ----- forge bench -----
{const m=document.createElement('div');m.id='fmesa';$('flist').parentNode.before(m)}
// each bonus of the item, now and after the next refine
const mesaRef=a=>{const nb=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:2});return Object.keys(a.st).map(k=>{const S=STATS[k],q=S.neg?'-':'+';return`<span>${S.n} ${q}${nb(itVal(a,k))}${S.u} <u>→ ${q}${nb(rdec(a.st[k]*(1+(a.ref+1)*.1),k))}${S.u}</u></span>`}).join('')};
showForge=(f=>function(){f.apply(this,arguments);const m=$('fmesa');if(!pcOn()){m.innerHTML='';return}const sel=fsel.map(findIt).filter(Boolean),nb=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:2}),sl=(it,t)=>it?`<button class="fm-s f" data-f="${it.id}" style="--rc:${RARS[it.rar].c}"><img alt="${esc(itName(it))}" src="${itemIcon(it).url}">${it.ref?`<i>+${it.ref}</i>`:''}</button>`:`<span class="fm-s">${t||'+'}</span>`;let h='';
 const a=sel[0];
 if(ftab==='ref')h=sl(a)+(a?`<div class="fm-i"><b style="color:${RARS[a.rar].c}">${esc(itName(a))}</b><p>${mesaRef(a)}</p></div>`:'<div class="fm-i"><b>Bancada</b><p>Arraste um item até aqui, ou clique nele, para ver como fica depois de refinar.</p></div>');
 else if(ftab==='fun'){const R=a&&RARS[a.rar+1];h=sl(sel[0])+sl(sel[1])+sl(sel[2])+`<em>→</em><span class="fm-s" style="--rc:${R?R.c:'#5466b8'};color:${R?R.c:'inherit'}">?</span><div class="fm-i"><b>${R?'Vira 1 item '+R.n.toLowerCase():'Bancada'}</b><p>${a?(sel.length<3?`Faltam ${3-sel.length} da mesma raridade.`:sel.every(i=>i.slot===a.slot)?'Os três são do mesmo tipo: o novo também será.':'Tipos diferentes: o novo sai de um tipo sorteado.'):'Arraste 3 itens da mesma raridade até aqui.'}</p></div>`}
 else if(ftab==='des')h=`<div class="fm-m">${sel.slice(-7).map(i=>sl(i)).join('')||sl()}</div><div class="fm-i"><b>${sel.length?sel.length+(sel.length>1?' itens marcados':' item marcado'):'Bancada'}</b><p>${sel.length?'Clique em um deles para tirar da lista.':'Arraste até aqui o que quer desmanchar.'}</p></div>`;
 else h=sl(a)+`<div class="fm-i"><b>${a?esc(itName(a)):'Bancada'}</b><p>${a?esc($('fsel').textContent.replace(itName(a),'').replace(/^ · /,'')||itLine(a)):'Arraste até aqui o item que vai mudar de conjunto.'}</p></div>`;
 m.className='t-'+ftab;m.innerHTML=h})(showForge);
$('fmesa').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;fsel=fsel.filter(x=>x!==+b.dataset.f);sfx('coin');showForge()});
// ----- dragging with the mouse -----
showChar=(f=>function(){f.apply(this,arguments);if(ctab==='it')document.querySelectorAll('#cbody .doll>div:not(.mid)>.sl').forEach((b,i)=>{b.dataset.slot=SLOTL.concat(SLOTR)[i]})})(showChar);
{let fim=-1e9;const H=document.documentElement;
 const para=()=>{if(!dg)return;if(dg.g)dg.g.remove();for(const e of document.querySelectorAll('.alvo,.alvo-on'))e.classList.remove('alvo','alvo-on');H.classList.remove('arrasta');dg=null};
 // where this item may be dropped, among what is under the pointer
 const alvos=()=>{const it=findIt(dg.id);if(!it)return[];if(dg.de==='bolsa')return canEq(it,save.sel)?[...document.querySelectorAll('#cbody [data-slot]')].filter(b=>it.slot==='acess'?/^acess/.test(b.dataset.slot):b.dataset.slot===it.slot):[];
  if(dg.de==='corpo')return[document.querySelector('#cbody .itg>div:last-child')].concat(it.slot==='acess'?[...document.querySelectorAll('#cbody [data-slot^=acess]')].filter(b=>+b.dataset.it!==it.id):[]).filter(Boolean);
  return dg.de==='lista'?[$('fmesa')]:[$('flist').parentNode]};
 const sob=(x,y)=>{const e=document.elementFromPoint(x,y);if(!e)return null;const A=dg.A.find(a=>a.contains(e));if(A)return A;return dg.de==='bolsa'&&dg.A.length&&e.closest('.doll')?dg.A[0]:null};
 const solta=a=>{const it=findIt(dg.id);if(!it)return;if(dg.de==='lista'){if(ftab==='ref'||ftab==='cj')fsel=[it.id];else if(!fsel.includes(it.id)&&(ftab!=='fun'||fsel.length<3))fsel.push(it.id);sfx('item');return showForge()}
  if(dg.de==='mesa'){fsel=fsel.filter(x=>x!==it.id);sfx('coin');return showForge()}
  const L=hLd(save.sel),de=Object.keys(L.eq).find(s=>L.eq[s]===it.id),s=a.dataset.slot;
  if(!s){delete L.eq[de]}else if(it.slot==='acess'&&de){const o=L.eq[s];L.eq[s]=it.id;if(de!==s){if(o)L.eq[de]=o;else delete L.eq[de]}}else if(it.slot==='acess'&&!dg.certo)eqTroca(it);else L.eq[s]=it.id;
  stMax('conj6',Object.values(eqTotals(save.sel).cj).some(n=>n>=6)?1:0);sfx('item');persist();showChar()};
 document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button||!pcOn()||bolM)return;const b=e.target.closest('#cbody .ic[data-it],#cbody .sl[data-it],#flist [data-f],#fmesa [data-f]');if(!b)return;para();dg={b,id:+(b.dataset.it||b.dataset.f),x:e.clientX,y:e.clientY,on:false,de:b.closest('.sl')?'corpo':b.closest('#fmesa')?'mesa':b.closest('#flist')?'lista':'bolsa'}});
 document.addEventListener('pointermove',e=>{if(!dg)return;if(!(e.buttons&1))return para();if(!dg.on){if(Math.hypot(e.clientX-dg.x,e.clientY-dg.y)<7)return;dicaTira();dg.on=true;dg.A=alvos();const g=dg.g=document.createElement('img');g.id='fantasma';g.alt='';g.src=itemIcon(findIt(dg.id)).url;document.body.appendChild(g);H.classList.add('arrasta');for(const a of dg.A)a.classList.add('alvo')}
  dg.g.style.transform=`translate(${e.clientX-30}px,${e.clientY-30}px)`;const a=sob(e.clientX,e.clientY);for(const q of dg.A)q.classList.toggle('alvo-on',q===a)});
 document.addEventListener('pointerup',e=>{if(!dg)return;if(dg.on){fim=performance.now();const a=sob(e.clientX,e.clientY);if(a){const q=document.elementFromPoint(e.clientX,e.clientY);dg.certo=!!(q&&a.contains(q)&&a.dataset.slot);solta(a)}else sfx('hit')}para()});
 document.addEventListener('pointercancel',para);addEventListener('blur',para);
 document.addEventListener('click',e=>{if(performance.now()-fim<80){e.stopPropagation();e.preventDefault()}},true);
 document.addEventListener('dragstart',e=>{if(pcOn()&&e.target.closest&&e.target.closest('button,#fmesa'))e.preventDefault()});
}
// ----- account and rooms: the corner button only when leaving does nothing else -----
const soX=(o,b)=>$(o).classList.toggle('so-x',/^Voltar/.test($(b).textContent)&&$(b).parentElement.style.display!=='none');
ctTela=(f=>function(){f.apply(this,arguments);soX('conta','ctv')})(ctTela);
nView=(f=>function(){f.apply(this,arguments);soX('sala','salav')})(nView);
