// ================= COMPUTER: mouse, keys and full screen =================
// Only with a real mouse: a card follows the pointer over items and spells, the right button equips, keys work in every screen.
const PCF=[['WASD ou setas','andar'],['Espaço','golpe supremo'],['Esc','pausar e voltar'],['1 a 9','escolher melhoria']],PCT=[['sup','golpe supremo'],['pause','pausar'],['full','tela cheia'],['gb','auto jogo'],['ab','escolha automática'],['sb','velocidade'],['db','painel de dano'],['mb','som']];
const PCB=['gb','ab','sb','db','mb'];let kbPede='';
{const el=document.createElement('div');el.id='dica';el.setAttribute('role','tooltip');document.body.appendChild(el)}
const dica=$('dica');let dcK='';
function dicaPoe(k,h,x,y,acima){if(dg&&dg.on)return;if(dcK!==k){dcK=k;dica.innerHTML=h;dica.classList.add('on')}const z=parseFloat(getComputedStyle(dica).zoom)||1,r=dica.getBoundingClientRect(),w=r.width,a=r.height;let X=x+18,Y=y+18;if(X+w>innerWidth-8)X=x-w-14;if(X<8)X=8;if(acima!=null)Y=acima-a-10;else if(Y+a>innerHeight-8)Y=Math.max(8,innerHeight-a-8);dica.style.left=X/z+'px';dica.style.top=Y/z+'px'}
function dicaTira(){if(dcK){dcK='';dica.classList.remove('on')}}
// ----- item: what it gives, and what changes against the one in use -----
function itAtual(it,cls){const L=hLd(cls);if(Object.values(L.eq).includes(it.id))return null;const E=eqItems(cls);if(it.slot!=='acess')return E[it.slot]||null;const a=E.acess1,b=E.acess2;return!a||!b?null:itPow(a,cls)<=itPow(b,cls)?a:b}
function dicaItem(it,mao){const cls=save.sel,on=Object.values(hLd(cls).eq).includes(it.id),cur=itAtual(it,cls),R=RARS[it.rar],can=canEq(it,cls),nb=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:2}),d=cur?itPow(it,cls)-itPow(cur,cls):0;
 const ks=Object.keys(it.st).concat(cur&&can?Object.keys(cur.st).filter(k=>!(k in it.st)):[]);
 return`<div class="dc-t"><img alt="" src="${itemIcon(it).url}"><div><b style="color:${R.c}">${esc(itName(it))}</b><small>${R.n} · ${it.slot==='acess'?'Acessório':SLOTS[it.slot]}${on?' · em uso':''}</small><small>Poder ${itPow(it,cls)}${cur&&can?` <span class="${d>=0?'up':'dn'}">(${d>=0?'+':''}${d})</span>`:''}</small></div></div>`+
 ks.map(k=>{const v=k in it.st?itVal(it,k):0,c=cur&&can&&k in cur.st?itVal(cur,k):0,x=v-c,S=STATS[k];return`<div class="dc-l${v?'':' off'}"><span>${S.n}</span><b>${v?(S.neg?'-':'+')+nb(v)+S.u:'0'}</b>${cur&&can?`<i class="${x>0?'up':x<0?'dn':''}">${x>0?'▲ ':x<0?'▼ ':''}${x?nb(Math.abs(x))+S.u:'='}</i>`:'<i></i>'}</div>`}).join('')+
 (it.uq?`<p class="gold">${UNIQ[it.uq][0]}: ${UNIQ[it.uq][1]}</p>`:'')+(it.cj?`<p style="color:${CONJ[it.cj].c}">Conjunto ${CONJ[it.cj].n}</p>`:'')+(can?'':`<p class="dn">${CLASSES[cls].nome} não usa esta arma.</p>`)+
 (cur&&can?`<p class="q">Comparado com ${esc(itName(cur))}</p>`:'')+(mao?`<p class="q">Clique: opções${can?' · Botão direito: '+(on?'tirar':'equipar'):''}</p>`:'')}
function dicaMagia(id){const w=G.p.weapons[id],S=SK[id];if(!w||!S)return'';return`<div class="dc-t">${img('sk:'+id)}<div><b style="color:${S.cor}">${S.nome}</b><small>${w.evo?'Evoluída':w.lv>=WMAX?'Nível máximo':'Nível '+w.lv+' de '+WMAX}</small></div></div><p>${S.desc}</p>${!w.evo&&EVO[id]?`<p class="q">Evolui com ${PASSIVES[EVO[id].p].nome}</p>`:''}`}
if(PCK){
 document.addEventListener('mousemove',e=>{const t=e.target,b=t.closest&&t.closest('[data-it],#flist [data-f]');
  if(b){const it=findIt(+(b.dataset.it||b.dataset.f));if(it)return dicaPoe('it'+it.id+'.'+it.ref+save.sel,dicaItem(it,!!b.dataset.it&&!!b.closest('#cbody')&&!bolM),e.clientX,e.clientY)}
  if(t===cv&&G&&!G.over&&!G.modal&&HUDW.length){const k=UIK,x=e.clientX/k,y=e.clientY/k,w=HUDW.find(q=>x>=q[1]&&x<=q[1]+q[3]&&y>=q[2]&&y<=q[2]+q[3]);if(w){const w2=G.p.weapons[w[0]];if(w2)return dicaPoe('sk'+w[0]+w2.lv+!!w2.evo,dicaMagia(w[0]),e.clientX,e.clientY,(w[2]-8)*k)}}
  if(!(pcOn()&&t.closest&&t.closest('[data-dica]')))dicaTira()});
 for(const n of['mousedown','wheel','blur'])addEventListener(n,dicaTira,{passive:true});document.addEventListener('mouseleave',dicaTira);
 // right button: puts on or takes off
 $('cbody').addEventListener('contextmenu',e=>{const b=e.target.closest('[data-it]');if(!b)return;e.preventDefault();if(bolM)return;const it=findIt(+b.dataset.it),L=hLd(save.sel);if(!it)return;if(!canEq(it,save.sel)&&!Object.values(L.eq).includes(it.id))return sfx('hit');dicaTira();eqTroca(it);sfx('item');persist();showChar()});
}
// ----- keys -----
const pcTopo=()=>[...document.querySelectorAll('.ov.on')].sort((a,b)=>(+getComputedStyle(a).zIndex||0)-(+getComputedStyle(b).zIndex||0)).pop();
function pcVolta(){const o=pcTopo();if(!o||['menu','pause','lvl','win','end','torp'].includes(o.id))return false;if(o.id==='sheet'){closeSheet();return true}if(o.id==='sala'&&$('salav').textContent==='Sair do grupo')return false;
 const b=o.querySelector('[data-back],#mdv,#gvolta,#salav,#ctv,#bfica')||[...o.querySelectorAll('button')].find(q=>/^(Fechar|Voltar|Cancelar)$/.test(q.textContent.trim()));if(b&&b.style.display!=='none'&&!b.hidden&&b.parentElement.style.display!=='none'){b.click();return true}return false}
addEventListener('keydown',e=>{if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target&&e.target.tagName||'')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(kbPede){e.preventDefault();e.stopImmediatePropagation();return kbTroca(k)}
 if(e.key==='Escape'){dicaTira();if(pcVolta()){e.preventDefault();e.stopImmediatePropagation()}return}
 if(e.repeat)return;if(k===kb('full')){e.preventDefault();return pcCheia()}
 const o=pcTopo();if(o&&o.id==='char'&&/^[1-9]$/.test(k)){const b=$('ctabs').children[+k-1];if(b){b.click();e.stopImmediatePropagation()}return}
 if(o&&o.id==='lvl'&&!o.classList.contains('mp')&&/^arrow(left|right)$/.test(k)){const L=[...$('lvlo').querySelectorAll('.opt')],i=L.indexOf(document.activeElement),n=L.length;if(n){L[i<0?0:(i+(k==='arrowright'?1:n-1))%n].focus();e.preventDefault();e.stopImmediatePropagation()}return}
 const bt=PCB.find(a=>kb(a)===k);if(G&&!G.over&&!G.modal&&!G.paused&&!o&&bt)$(bt).click()},true);
// ----- full screen -----
function pcCheia(){const d=document;if(d.fullscreenElement){d.exitFullscreen();return}const r=d.documentElement.requestFullscreen;if(!r)return;Promise.resolve(r.call(d.documentElement)).then(()=>{if(navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock(['Escape']).catch(()=>{})}).catch(()=>{})}
$('bfull').onclick=pcCheia;document.addEventListener('fullscreenchange',()=>{$('bfull').textContent=document.fullscreenElement?'Sair da tela cheia':'Tela cheia ('+kb('full').toUpperCase()+')'});if(!document.documentElement.requestFullscreen)$('bfull').hidden=true;
// list of keys: the ones in a button can be changed
function teclas(){const m=k=>k.toUpperCase();for(const el of document.querySelectorAll('.teclas'))el.innerHTML='<b>Teclas</b><small>'+(kbPede?'Aperte a nova tecla. Esc cancela.':'Clique em uma para trocar.')+'</small><div>'+PCT.map(([a,t])=>`<button class="kbt${kbPede===a?' pede':''}" data-kb="${a}"><kbd>${kbPede===a?'...':m(kb(a))}</kbd>${t}</button>`).join('')+PCF.map(([a,t])=>`<span class="kbt"><kbd>${a}</kbd>${t}</span>`).join('')+'</div>'+(save.kb?'<button class="kbt kbz" data-kb="">Voltar às teclas originais</button>':'');
 for(const[i,t,a]of[['pb','Pausar','Esc'],['sb','Velocidade'],['db','Painel de dano'],['mb','Som'],['ab','Escolha automática'],['gb','Auto jogo'],['ub','Golpe supremo',m(kb('sup'))]])$(i).dataset.dica=t+'|'+(a||m(kb(i)));$('ub').dataset.k=m(kb('sup'));if(!document.fullscreenElement)$('bfull').textContent='Tela cheia ('+m(kb('full'))+')'}
function kbTroca(k){const a=kbPede;if(k==='escape'){kbPede='';return teclas()}if(!/^[a-zç]$/.test(k)||'wasd'.includes(k)){sfx('hurt');for(const s of document.querySelectorAll('.teclas small'))s.textContent='Essa tecla não dá. Use uma letra que não seja W, A, S ou D.';return}
 const N={};for(const[q]of PCT)N[q]=kb(q);const d=Object.keys(N).find(q=>q!==a&&N[q]===k);if(d)N[d]=N[a];N[a]=k;save.kb=Object.keys(N).every(q=>N[q]===KBD[q])?undefined:N;kbPede='';persist();sfx('coin');teclas()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-kb]');if(!b){if(kbPede){kbPede='';teclas()}return}b.blur();if(!b.dataset.kb){delete save.kb;kbPede='';persist()}else kbPede=kbPede===b.dataset.kb?'':b.dataset.kb;sfx('coin');teclas()});
// ----- finishing touches: one look for every panel on a computer -----
const pcOn=()=>document.documentElement.classList.contains('tpc');
// close button in the corner instead of a wide "Voltar" at the bottom
for(const id of['shop','char','forge','albumo','guia','petso','acho','credo','opto','mdo','mapo','sala','conta']){const b=document.createElement('button');b.className='pcx';b.textContent='✕';b.setAttribute('aria-label','Voltar');b.dataset.dica='Voltar|Esc';b.onclick=()=>pcVolta();$(id).querySelector('.box').appendChild(b)}
// a panel that has just opened comes in softly; one that is only redrawn stays still
{let antes=new Set(),calmo=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(typeof MutationObserver==='function')new MutationObserver(()=>{const ag=new Set([...document.querySelectorAll('.ov.on')].map(o=>o.id));if(pcOn()&&!calmo)for(const id of ag)if(!antes.has(id)&&id!=='menu'){const b=$(id).querySelector('.box');if(b&&b.animate)b.animate(id==='mapo'?[{opacity:.2},{opacity:1}]:[{opacity:0,transform:'translateY(10px) scale(.985)'},{opacity:1,transform:'none'}],{duration:170,easing:'cubic-bezier(.2,.8,.3,1)'})}
  if(ag.size!==antes.size||[...ag].some(i=>!antes.has(i)))dicaTira();antes=ag}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']})}
// character: the nine heroes in the header and a drawing on each tab
const PCTAB={it:'x:mochila',sk:'x:magia',ca:'x:carta',cj:'x:conj',at:'ps:forca',bd:'x:forja',vi:'x:heroi',ev:'x:estrela',ma:'x:trofeu'};
showChar=(f=>function(){f.apply(this,arguments);if(!pcOn())return;const c=save.sel,i0=CK.indexOf(c),C=CLASSES[c];
 $('chd').innerHTML=`<span class="pc-n" style="color:${C.cor}">${C.nome}${renEst(c)} <span class="tag">Nv ${hOf(c).lv}</span></span><span class="pc-f">${CK.map((k,i)=>`<button data-h="${i-i0}" class="${k===c?'on':''}" data-dica="${CLASSES[k].nome}, nível ${hOf(k).lv}" aria-label="${CLASSES[k].nome}">${img('cls:'+k)}</button>`).join('')}</span>`;
 for(const b of $('ctabs').children)b.insertAdjacentHTML('afterbegin',img(PCTAB[b.dataset.t]))})(showChar);
// map: a large picture of the chosen place
drawMap=(f=>function(){f.apply(this,arguments);if(!pcOn())return;const w=$('wsel'),h=w.querySelector('.wh');if(!h)return;if(wsel===MENTE&&!save.mapU[wsel])return;
 h.classList.add('capa');h.classList.toggle('lk',!save.mapU[wsel]);h.insertAdjacentHTML('afterbegin',`<canvas data-sc="${wsel}" width="640" height="230"></canvas>`);bindScenes(h);for(const g of w.querySelectorAll('.wic img')){g.dataset.dica=g.alt;g.removeAttribute('title')}})(drawMap);
$('wlist').addEventListener('dblclick',e=>{const b=e.target.closest('[data-w]'),p=$('wplay');if(pcOn()&&b&&p&&+b.dataset.w===wsel)p.click()});
// supreme blow: right after the last spell, however many there are
{let ux=-1;hudIn=(f=>function(){f.apply(this,arguments);if(!pcOn()||!HUDW.length)return;const l=HUDW[HUDW.length-1],x=Math.round(l[1]+l[3]+24);if(x!==ux){ux=x;$('ub').style.setProperty('--ubx',x+'px')}})(hudIn)}
// small labels: the name of the button and its key
for(const[i,n]of[['xb','Sair e guardar tudo'],['fb','Efeitos das magias']]){$(i).removeAttribute('title');$(i).dataset.dica=n}
teclas();
if(PCK){
 document.addEventListener('mousemove',e=>{const b=e.target.closest&&e.target.closest('[data-dica]');if(!b||!pcOn())return;const[t,k]=b.dataset.dica.split('|'),r=b.getBoundingClientRect();dicaPoe('q'+b.dataset.dica,`<span class="dc-p">${esc(t)}${k?` <kbd>${k}</kbd>`:''}</span>`,e.clientX,e.clientY,r.top>70?r.top:null)});
 // the pointer leaves the way while playing
 let mp=0;const some=()=>{cv.style.cursor=G&&!G.over&&!G.modal&&!G.paused&&performance.now()-mp>2200?'none':''};addEventListener('mousemove',()=>{mp=performance.now();if(cv.style.cursor)cv.style.cursor=''},{passive:true});setInterval(some,600);
 // Enter: the main button of the screen
 addEventListener('keydown',e=>{if(e.key!=='Enter'||e.repeat||!pcOn())return;const a=document.activeElement;if(a&&a!==document.body&&a!==cv)return;const o=pcTopo(),b=o&&$({menu:'bplay',mapo:'wplay',pause:'bres',end:'bagain'}[o.id]||'');if(b&&b.offsetParent&&!b.disabled){e.preventDefault();b.click()}});
 // pointer drawn for the game
 const seta=(a,b)=>{const c=mkCanvas(32,32),g=c.getContext('2d');g.lineJoin='round';g.beginPath();g.moveTo(3,3);g.lineTo(3,23);g.lineTo(8.5,18.5);g.lineTo(12,26.5);g.lineTo(16.5,24.5);g.lineTo(13,17);g.lineTo(20,16.5);g.closePath();g.lineWidth=4.5;g.strokeStyle='#0a0e28';g.stroke();const q=g.createLinearGradient(3,3,14,24);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fill();g.lineWidth=1.2;g.strokeStyle='rgba(255,255,255,.65)';g.stroke();return`url(${c.toDataURL()}) 3 3,`};
 try{const s=document.documentElement.style;s.setProperty('--cu1',seta('#ffffff','#9fb4ff')+'default');s.setProperty('--cu2',seta('#fff6c8','#f0a020')+'pointer')}catch(e){}
}
