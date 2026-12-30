// ================= COMPUTER: mouse, keys and full screen =================
// Only with a real mouse: a card follows the pointer over items and spells, the right button equips, keys work in every screen.
const PCT=[['WASD ou setas','andar'],['Q ou espaço','golpe supremo'],['Esc ou P','pausar e voltar'],['F','tela cheia'],['G','auto jogo'],['H','escolha automática'],['V','velocidade'],['C','painel de dano'],['M','som'],['1 a 9','escolher melhoria']];
const PCB={g:'gb',h:'ab',v:'sb',c:'db',m:'mb'};
{const el=document.createElement('div');el.id='dica';el.setAttribute('role','tooltip');document.body.appendChild(el)}
const dica=$('dica');let dcK='';
function dicaPoe(k,h,x,y,acima){if(dcK!==k){dcK=k;dica.innerHTML=h;dica.classList.add('on')}const z=parseFloat(getComputedStyle(dica).zoom)||1,r=dica.getBoundingClientRect(),w=r.width,a=r.height;let X=x+18,Y=y+18;if(X+w>innerWidth-8)X=x-w-14;if(X<8)X=8;if(acima!=null)Y=acima-a-10;else if(Y+a>innerHeight-8)Y=Math.max(8,innerHeight-a-8);dica.style.left=X/z+'px';dica.style.top=Y/z+'px'}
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
  dicaTira()});
 for(const n of['mousedown','wheel','blur'])addEventListener(n,dicaTira,{passive:true});document.addEventListener('mouseleave',dicaTira);
 // right button: puts on or takes off
 $('cbody').addEventListener('contextmenu',e=>{const b=e.target.closest('[data-it]');if(!b)return;e.preventDefault();if(bolM)return;const it=findIt(+b.dataset.it),L=hLd(save.sel);if(!it)return;if(!canEq(it,save.sel)&&!Object.values(L.eq).includes(it.id))return sfx('hit');dicaTira();eqTroca(it);sfx('item');persist();showChar()});
}
// ----- keys -----
const pcTopo=()=>[...document.querySelectorAll('.ov.on')].sort((a,b)=>(+getComputedStyle(a).zIndex||0)-(+getComputedStyle(b).zIndex||0)).pop();
function pcVolta(){const o=pcTopo();if(!o||['menu','pause','lvl','win','end','torp'].includes(o.id))return false;if(o.id==='sheet'){closeSheet();return true}
 const b=o.querySelector('[data-back],#mdv,#gvolta,#salav,#ctv,#bfica')||[...o.querySelectorAll('button')].find(q=>/^(Fechar|Voltar|Cancelar)$/.test(q.textContent.trim()));if(b&&b.offsetParent){b.click();return true}return false}
addEventListener('keydown',e=>{if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target&&e.target.tagName||'')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
 if(e.key==='Escape'){dicaTira();if(pcVolta()){e.preventDefault();e.stopImmediatePropagation()}return}
 if(e.repeat)return;if(k==='f'){e.preventDefault();return pcCheia()}
 const o=pcTopo();if(o&&o.id==='char'&&/^[1-9]$/.test(k)){const b=$('ctabs').children[+k-1];if(b){b.click();e.stopImmediatePropagation()}return}
 if(G&&!G.over&&!G.modal&&!G.paused&&!o&&PCB[k])$(PCB[k]).click()},true);
// ----- full screen -----
function pcCheia(){const d=document;if(d.fullscreenElement){d.exitFullscreen();return}const r=d.documentElement.requestFullscreen;if(!r)return;Promise.resolve(r.call(d.documentElement)).then(()=>{if(navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock(['Escape']).catch(()=>{})}).catch(()=>{})}
$('bfull').onclick=pcCheia;document.addEventListener('fullscreenchange',()=>{$('bfull').textContent=document.fullscreenElement?'Sair da tela cheia':'Tela cheia (F)'});if(!document.documentElement.requestFullscreen)$('bfull').hidden=true;
for(const el of document.querySelectorAll('.teclas'))el.innerHTML=PCT.map(([a,b])=>`<span><kbd>${a}</kbd> ${b}</span>`).join('');
for(const[i,n]of[['pb','Pausar (Esc)'],['sb','Velocidade (V)'],['db','Painel de dano (C)'],['mb','Som (M)'],['ab','Escolha automática (H)'],['gb','Auto jogo (G)'],['xb','Sair e guardar tudo'],['fb','Efeitos das magias'],['ub','Golpe supremo (Q)']])$(i).title=n;
