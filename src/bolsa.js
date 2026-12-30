// ================= BAG: arrows, many items at once and saved loadouts =================
// ----- better or worse than what is worn in the same place (1, -1, 0 = the same or not usable) -----
function bolSeta(it,cls,its){if(!canEq(it,cls))return 0;let c=its[it.slot];if(it.slot==='acess'){const a=its.acess1,b=its.acess2;if(a&&a.id===it.id||b&&b.id===it.id)return 0;if(!a||!b)return 1;c=itPow(a,cls)<=itPow(b,cls)?a:b}if(!c)return 1;return c.id===it.id?0:Math.sign(itPow(it,cls)-itPow(c,cls))}
// ----- marking many: null = off -----
let bolM=null,bolOk=0;
const bolIt=()=>save.inv.filter(i=>bolM&&bolM.has(i.id)),bolLivre=i=>!i.lk&&!isEq(i.id)&&!isBd(i.id);
function bolBar(){if(!bolM)return'';const L=bolIt(),D=L.filter(bolLivre),n=L.length,d=D.length;let g=0,p=0;for(const i of D){const v=desVal(i);g+=v.ouro;p+=v.po}const alto=D.filter(i=>i.rar>=3).length,pl=(k,a,b)=>fmtN(k)+' '+(k===1?a:b);
 if(bolOk&&d)return`<b>Desmanchar ${pl(d,'item','itens')}?</b><small class="dn">Não dá para desfazer.${alto?` Entre eles há ${pl(alto,'lendário ou mítico','lendários ou míticos')}.`:''}</small><div class="row"><button class="bad" data-mv="sim">Sim, desmanchar</button><button data-mv="nao">Cancelar</button></div>`;
 return`<b>${n?pl(n,'item marcado','itens marcados'):TQ[0]+' nos itens para marcar'}</b><small>${n?(d?`Desmanchar dá +${fmtN(p)} pó e +${fmtN(g)} ouro.`:'')+(n>d?` ${pl(n-d,'protegido fica','protegidos ficam')} de fora: em uso, travado ou numa montagem salva.`:''):'Use os filtros de cima e depois "Marcar a lista".'}</small><div class="row"><button class="sm" data-mv="todos">Marcar a lista</button><button class="sm" data-mv="lk" ${n?'':'disabled'}>Travar</button><button class="sm" data-mv="ul" ${L.some(i=>i.lk)?'':'disabled'}>Destravar</button></div><div class="row"><button class="bad" data-mv="des" ${d?'':'disabled'}>Desmanchar</button><button data-mv="fim">Pronto</button></div>`}
function bolPinta(){const b=$('bolbar');if(b)b.innerHTML=bolBar();for(const q of document.querySelectorAll('#cbody .ic[data-it]')){const on=bolM.has(+q.dataset.it);q.classList.toggle('mk',on);q.setAttribute('aria-pressed',on)}}
// returns true when the touch was taken care of here
function bolClick(b){const D=b.dataset,v=D.mv;
 if(bolM&&D.it&&b.classList.contains('ic')){const id=+D.it;bolM.has(id)?bolM.delete(id):bolM.add(id);bolOk=0;sfx('coin');bolPinta();return true}
 if(!v)return false;
 if(v==='ini'){bolM=new Set();bolOk=0;sfx('coin');showChar();return true}if(!bolM)return true;
 if(v==='fim'){bolM=null;bolOk=0;sfx('coin');showChar();return true}
 if(v==='todos'){const q=[...document.querySelectorAll('#cbody .ic[data-it]')].map(x=>+x.dataset.it),t=q.every(i=>bolM.has(i));for(const i of q)t?bolM.delete(i):bolM.add(i);bolOk=0;sfx('coin')}
 else if(v==='lk'||v==='ul'){const L=bolIt();for(const i of L)i.lk=v==='lk'?1:0;cmsg=`${fmtN(L.length)} ${L.length>1?'itens':'item'} ${v==='lk'?'travado':'destravado'}${L.length>1?'s':''}.`;bolM=new Set();sfx('item');persist();showChar();return true}
 else if(v==='des'){bolOk=1;sfx('coin')}else if(v==='nao'){bolOk=0;sfx('coin')}
 else if(v==='sim'&&bolOk){const L=bolIt().filter(bolLivre),s=new Set(L.map(i=>i.id));let g=0,p=0;for(const i of L){const q=desVal(i);g+=q.ouro;p+=q.po}save.inv=save.inv.filter(i=>!s.has(i.id));save.gold+=g;save.po+=p;stAdd('desm',L.length);fsel=[];bolM=new Set();bolOk=0;cmsg=`${fmtN(L.length)} ${L.length>1?'itens desmanchados':'item desmanchado'}: +${fmtN(p)} pó mágico e +${fmtN(g)} ouro.`;sfx('evo');persist();showChar();return true}
 bolPinta();return true}
// ----- loadouts: everything the hero wears, casts and trained, in 3 spaces for each class -----
const bdIts=B=>{const o={};for(const s in B.eq){const i=findIt(B.eq[s]);if(i)o[s]=i}return o};
function bdNome(cls,B){const cj=sumItems(cls,bdIts(B)).cj,k=Object.keys(cj).sort((a,b)=>cj[b]-cj[a])[0];return k&&CONJ[k]&&cj[k]>=4?cjNome(k):FOCO[B.foco]?FOCO[B.foco].n:'Montagem'}
const bdIgual=(L,B)=>Object.keys(SLOTS).every(s=>(L.eq[s]||0)===(B.eq[s]&&findIt(B.eq[s])?B.eq[s]:0))&&L.sk.length===B.sk.length&&B.sk.every(k=>L.sk.includes(k));
function bdSalva(cls,i){const L=hLd(cls),H=hOf(cls);L.b[i]={foco:L.foco,eq:Object.assign({},L.eq),sk:L.sk.slice(),at:Object.assign({},H.at),ca:caCopia(cls)};persist()}
function bdUsa(cls,i){const L=hLd(cls),H=hOf(cls),B=L.b[i];if(!B)return;L.foco=B.foco;L.eq={};for(const s in B.eq){const q=findIt(B.eq[s]);if(q&&canEq(q,cls))L.eq[s]=B.eq[s]}L.sk=B.sk.filter(id=>CLASS_SK[cls].includes(id));let tot=H.pt;for(const k in H.at)tot+=H.at[k];for(const k in H.at){const v=Math.min(tot,B.at[k]||0);H.at[k]=v;tot-=v}H.pt=tot;if(B.ca)L.ca=Object.assign({},B.ca);persist()}
// the row of the map screen: one touch changes the whole hero before the match
function bdFila(cls){const L=hLd(cls),v=L.b.findIndex(b=>!b),at=L.b.findIndex(b=>b&&bdIgual(L,b));
 return`<div class="bdf"><span>${img('cls:'+cls)}</span><div class="chips">`+L.b.map((B,i)=>B?`<button data-bdu="${i}" class="${i===at?'on':''}" aria-pressed="${i===at}">${img(FOCO[B.foco]?FOCO[B.foco].ic:'x:mochila')}${i+1}. ${bdNome(cls,B)}</button>`:'').join('')+(v>=0&&at<0?`<button data-bds="${v}">+ Salvar montagem atual</button>`:'')+'</div></div>'}
function bdClick(D){const cls=save.sel;if(D.bdu!=null){bdUsa(cls,+D.bdu);sfx('evo');return true}if(D.bds!=null){bdSalva(cls,+D.bds);sfx('item');return true}return false}
