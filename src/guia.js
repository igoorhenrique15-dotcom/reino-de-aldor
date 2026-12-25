// ================= BUILD GUIDE =================
// Teaches one build per path of each class, plus one for beginners. Only the choices live here (which cards, sets and spells);
// every number, name, effect and place shown comes from the live tables, so the guide stays right after a rebalance.
// n name · i idea · q what it is good for · f focus · cj sets [set, pieces] · ca cards in the order of SLOTS · uq mythic effects · sk spells
// pq: why it works. {c:card} {j:set} {s:spell} {b:combo} {u:mythic} {e:evolution} turn into names, and each one must be part of the build (guErros checks it)
/*TABELAS*/
const GUSL=Object.keys(SLOTS),guCls=j=>Object.keys(CLASSES).find(c=>CLASSES[c].jobs.includes(j));
const guDe=(cls,j)=>j==='comeco'?GUCO[cls]:GUIA[j];
const guCa=B=>{const o={};B.ca.split(' ').forEach((k,i)=>{if(CAD[k])o[GUSL[i]]=k});return o};
const guCb=B=>Object.keys(CACB).filter(id=>{const ks=B.ca.split(' ');return CACB[id].p.every(([q,l])=>ks.filter(k=>l.includes(k)).length>=q)});
const guCj=B=>B.cj.filter(x=>CONJ[x[0]]);
const guEv=j=>typeof EV!=='undefined'&&EV[j]&&EV[j].f&&typeof finId==='function'?finId(j):null;
const guUp=s=>s[0].toUpperCase()+s.slice(1);
// ----- what the player has -----
function guTem(cls,j){const B=guDe(cls,j),ca=guCa(B),ks=Object.values(ca),its=save.inv.filter(i=>canEq(i,cls));
 const cj=guCj(B).map(([k,q])=>{const s={};for(const i of its)if(i.cj===k)s[i.slot]=(s[i.slot]||0)+1;let n=0;for(const x in s)n+=Math.min(s[x],x==='acess'?2:1);return[k,q,n]});
 return{ca,ks,n:ks.filter(cardLv).length,cj,uq:B.uq.filter(u=>its.some(i=>i.uq===u))}}
// first place where a card can be found by this player: open places first, then the nearest closed one
function guOnde(k){if(k==='mega')return[caOnde(k),true];const m=caMapas(k),a=m.find(i=>save.mapU[i]);return[(BOSS[k]?BOSS[k].sec?'chefe secreto · ':'chefe · ':'')+MAPS[a!=null?a:m[0]].nome,a!=null]}
// ----- putting it on: only what the player owns, nothing is sold or destroyed -----
function guCartas(cls,B){const o={},alvo=guCa(B),usa=k=>Object.values(o).includes(k),old=caLd(cls);
 for(const s in alvo)if(cardLv(alvo[s]))o[s]=alvo[s];
 const livre=k=>{const t=CAD[k].sl;return t!=='acess'?(o[t]?null:t):!o.acess1?'acess1':!o.acess2?'acess2':null};
 // another card of the same combo does the job while the right one is missing
 for(const id of guCb(B))for(const[q,l]of CACB[id].p){let h=l.filter(usa).length;for(const k of l.filter(k=>cardLv(k)&&!usa(k)).sort((a,b)=>cardLv(b)-cardLv(a)||caValor(CAD[b],B.f,1)-caValor(CAD[a],B.f,1))){if(h>=q)break;const s=livre(k);if(s){o[s]=k;h++}}}
 for(const s of GUSL)if(!o[s]){const l=Object.keys(CAD).filter(k=>CAD[k].sl===caTipo(s)&&cardLv(k)&&!usa(k)).sort((a,b)=>caValor(CAD[b],B.f,CALV[cardLv(b)])-caValor(CAD[a],B.f,CALV[cardLv(a)]));const k=l[0]||(old[s]&&!usa(old[s])?old[s]:null);if(k)o[s]=k}
 return o}
function guItens(cls,B){const T=guCj(B).map(([k,q])=>[k,q]),by={};for(const i of save.inv)if(canEq(i,cls))(by[i.slot]=by[i.slot]||[]).push(i);
 const tem=k=>{let n=0;for(const s in by)n+=Math.min(by[s].filter(i=>i.cj===k).length,s==='acess'?2:1);return n};
 const a=T[0],n=a?Math.min(a[1],tem(a[0])):0,m=n>1?n&~1:0;let eq=bestEquip(cls,B.f,m&&typeof cjFind==='function'?{a:a[0],n:m}:undefined);
 const its=eqItems(cls,eq),ct=k=>Object.values(its).filter(i=>i.cj===k).length,nota=o=>eqScore(cls,o,B.f);
 // the other sets of the build enter only in parts that the first one does not need, and only if the hero does not get much weaker
 for(let j=0;j<T.length;j++){const[k,q]=T[j],alvo=Math.min(q,tem(k))&~1,t=Object.assign({},its),fixo=i=>T.some(([x,y],w)=>w!==j&&w<j&&i.cj===x&&Object.values(t).filter(z=>z.cj===x).length<=y);
  for(const s of GUSL){if(Object.values(t).filter(i=>i.cj===k).length>=alvo)break;if(t[s]&&(t[s].cj===k||fixo(t[s])))continue;const c=(by[caTipo(s)]||[]).filter(i=>i.cj===k&&!Object.values(t).includes(i)).sort((x,y)=>itPow(y,cls)-itPow(x,cls))[0];if(c)t[s]=c}
  if(Object.values(t).filter(i=>i.cj===k).length>=alvo&&ct(k)<alvo&&nota(t)>nota(its)*(j?.85:.6))Object.assign(its,t)}
 eq={};for(const s in its)eq[s]=its[s].id;return eq}
let GUD=null;// what was on before, to go back
function guMontar(cls,j){const B=guDe(cls,j),L=hLd(cls),H=hOf(cls);GUD={cls,j,foco:L.foco,eq:Object.assign({},L.eq),sk:L.sk.slice(),ca:caCopia(cls),at:Object.assign({},H.at),pt:H.pt};
 const a=heroPow(cls);L.foco=B.f;L.ca=guCartas(cls,B);L.eq=guItens(cls,B);L.sk=B.sk.slice(0,WCAP);for(const k in H.at){H.pt+=H.at[k];H.at[k]=0}autoAttr(cls);if(Object.values(eqTotals(cls).cj).some(n=>n>=6))stMax('conj6',1);persist();return heroPow(cls)-a}
function guDesfaz(){const D=GUD;if(!D)return;const L=hLd(D.cls),H=hOf(D.cls);L.foco=D.foco;L.eq=D.eq;L.sk=D.sk;L.ca=D.ca;let t=H.pt;for(const k in H.at)t+=H.at[k];for(const k in H.at){const v=Math.min(t,D.at[k]||0);H.at[k]=v;t-=v}H.pt=t;GUD=null;persist()}
// is this build on right now?
function guOn(cls,j){const B=guDe(cls,j),c=caLd(cls),v=Object.values(c);return hLd(cls).foco===B.f&&Object.values(guCa(B)).filter(cardLv).every(k=>v.includes(k))}

// ----- the followed build: save.gu = {c: class, j: path or 'comeco'} -----
const guSeg=()=>{const g=save.gu;return g&&CLASSES[g.c]&&(g.j==='comeco'||CLASSES[g.c].jobs.includes(g.j))?g:null};
function guAcheiCarta(k){const g=guSeg();if(!g||cardLv(k)||G.cards.filter(x=>x===k).length>1)return;const T=guTem(g.c,g.j);if(!T.ks.includes(k))return;const n=T.ks.filter(x=>cardLv(x)||G.cards.includes(x)).length;G.toasts.push({h:`Sua build: ${n} de ${T.ks.length} cartas`,t:CARDS[k][0],ic:caIc(k),life:4,max:4})}
function guAcheiItem(it){const g=guSeg();if(!g||!it.cj||!canEq(it,g.c))return;const x=guTem(g.c,g.j).cj.find(c=>c[0]===it.cj);if(!x)return;const l=save.inv.concat(G.loot).filter(i=>i.cj===it.cj&&canEq(i,g.c)),mx=it.slot==='acess'?2:1;if(l.filter(i=>i.slot===it.slot).length>mx)return;const s={};for(const i of l)s[i.slot]=Math.min((s[i.slot]||0)+1,i.slot==='acess'?2:1);const n=Object.values(s).reduce((a,b)=>a+b,0);if(n<=x[1])G.toasts.push({h:`Sua build: ${n} de ${x[1]} peças`,t:'Conjunto '+CONJ[it.cj].n,ic:'it:'+it.base+':'+it.rar,life:4,max:4})}

// ================= SCREEN =================
let guJ='',guC='',guFrom='',guMsg='',guFil=1,guAb={pq:1,ca:1,cj:1};
const guNo={c:k=>caNome(k),j:k=>'conjunto '+CONJ[k].n,s:k=>SK[k].nome,b:k=>CACB[k].n,u:k=>UNIQ[k][0],e:k=>EVO[k].nome};
const guTx=t=>t.replace(/\{(\w):(\w+)\}/g,(m,a,k)=>`<b>${guNo[a](k)}</b>`);
const guSec=(id,t,x,h)=>`<details data-gs="${id}" ${guAb[id]?'open':''}><summary>${t}${x?`<span>${x}</span>`:''}</summary><div>${guAb[id]?h():''}</div></details>`;
function guCarta(k,s,cls){const l=cardLv(k),on=caUsa(cls,k);return`<button data-cx="${k}" class="${l?on?'eq':'':'no'}" aria-label="${esc(caNome(k))}${l?'':', falta'}">${img(caIc(k))}<b>${caNome(k)}</b><span>${SLOTS[s].replace('Acessório','Acess.')}${l?' · Nv '+l:''}</span></button>`}
function guFalta(k){const[o,ab]=guOnde(k),q=save.cq===k;return`<div class="gfl"><button data-cx="${k}" aria-label="Ver ${esc(caNome(k))}">${img(caIc(k))}</button><div><b>${caNome(k)}</b><small>${o}${ab?'':' <i>(lugar fechado)</i>'}</small></div><button class="sm${q?' on':''}" data-gq="${k}">${q?'Caçando':'Caçar'}</button></div>`}
function guConj(k,q,n,cls){const C=CONJ[k],P=C.pw,g=eqTotals(cls).cj[k]||0,l=[[2,C.b[0][0]],[4,C.b[1][0]+(P?`. <b>${P[0]}</b>: ${P[1]}`:'')],[6,C.b[2][0]+(P?`. ${P[2]}`:'')]].filter(x=>x[0]<=q);
 const w=typeof cjFrom==='function'?cjFrom(k):null;
 return`<div class="cbx${g>=q?' on':''}" style="--c:${C.c}"><div class="t"><b>${P?img('cj:'+k):''}Conjunto ${C.n}</b><span>tem ${Math.min(n,8)} de ${q} peças${g?` · ${g} no corpo`:''}</span></div>${l.map(x=>`<small><b class="gold">${x[0]} peças</b> ${x[1]}</small>`).join('')}<p class="f">${w?`Cai mais em ${w.m.slice(0,3).join(', ')}`:'Cai de elites, chefes, mímicos e baús'}</p></div>`}
function guMagias(B,cls,j){const l=B.sk.map(id=>{const E=EVO[id];return`<div class="gmg">${img('sk:'+id)}<div><b>${SK[id].nome}</b><small>${E?`com ${PASSIVES[E.p].nome} vira <b class="gold">${E.nome}</b>`:SK[id].desc}</small></div>${E?img('ps:'+E.p):''}</div>`});
 if(j!=='comeco'){const a=JOBS[j].arma,f=guEv(j);l.push(`<div class="gmg cam">${img('sk:'+a)}<div><b>${SK[a].nome}</b><small>vem ao virar ${JOBS[j].nome}, no nível 12</small></div></div>`);if(f)l.push(`<div class="gmg cam">${img('sk:'+f)}<div><b>${SK[f].nome}</b><small>magia final, no nível ${EVL[1]}</small></div></div>`)}
 const ps=[...new Set(B.sk.map(id=>EVO[id]&&EVO[id].p).filter(Boolean))];
 return`<div class="gmgs">${l.join('')}</div><p class="sub">Cabem 6 passivas. ${ps.length>6?'Escolha as 6 das magias que saírem primeiro.':'Pegue estas: '+ps.map(p=>PASSIVES[p].nome).join(', ')+'.'} A magia evolui no nível ${WMAX}, quando você já tem a passiva dela.</p>`}
function guComo(){const n=k=>Object.values(CACB).filter(C=>C.q===k).length,P=Object.values(CONJ)[0].pw;
 return`<ul class="gul"><li><b>Cartas:</b> cada uma das 8 partes do herói leva 1 carta. Ela só entra na parte certa (carta de botas vai nas botas).</li><li><b>Nível da carta:</b> ${CNEED[1]}, ${CNEED[2]} e ${CNEED[3]} cópias dão os níveis 1, 2 e 3. Nível 3 vale ${Math.round(CALV[3]/CALV[1]*10)/10} vezes o nível 1.</li><li><b>Combos:</b> ${n(3)} pedem 3 cartas e ${n(4)} pedem 4. O bônus liga com todas equipadas e segue o nível da mais fraca. Dá para ter 2 combos juntos.</li><li><b>Conjuntos:</b> itens com o mesmo sobrenome somam bônus com 2, 4 e 6 peças.${P?' Com 4 um poder acorda, com 6 ele fica no máximo.':''} São 8 partes: dá para usar 6 e 2, ou 4 e 4.</li><li><b>Caçar cartas:</b> toque em Caçar. A carta escolhida cai 4 vezes mais de monstros e 1,5 vez mais de chefes. Uma por vez.</li><li><b>Achar conjuntos:</b> cada lugar tem os seus. Elites, chefes e baús deixam itens.${typeof cjForge==='function'?' A forja troca o conjunto de um item.':''}</li><li><b>Fragmentos:</b> chefes vencidos e cópias a mais viram fragmentos. Troque por 1 cópia na ficha da carta (monstro ${caPreco('gosma')}, chefe ${caPreco('b_golem')}).</li></ul>`}
function guTodos(cls){const ks=Object.keys(CARDS).filter(cardLv),L=Object.values(CACB).filter(C=>!guFil||C.cl.includes(cls)).sort((a,b)=>caVe(b,ks).n/b.q-caVe(a,ks).n/a.q);
 return`<div class="chips"><button data-gf="1" class="${guFil?'on':''}">Servem para ${CLASSES[cls].nome}</button><button data-gf="0" class="${guFil?'':'on'}">Todos (${Object.keys(CACB).length})</button></div><div class="gcbs">${L.map(C=>caCombo(C,cls)).join('')}</div>`}
function guPadrao(cls){const g=guSeg();if(g&&g.c===cls)return g.j;return Object.keys(save.cards).filter(cardLv).length>=20&&save.mapU[MORD[4]]?AUTOJOB[cls]:'comeco'}
function showGuia(){const cls=save.sel,C=CLASSES[cls],jobs=['comeco'].concat(C.jobs);if(guC!==cls||!jobs.includes(guJ)){guC=cls;guJ=guPadrao(cls)}
 const j=guJ,B=guDe(cls,j),T=guTem(cls,j),cb=guCb(B),g=guSeg(),seg=g&&g.c===cls&&g.j===j,falta=GUSL.filter(s=>T.ca[s]&&!cardLv(T.ca[s])).map(s=>T.ca[s]).sort((a,b)=>(guOnde(b)[1]?1:0)-(guOnde(a)[1]?1:0)||MAPS[caMapas(a)[0]].pos-MAPS[caMapas(b)[0]].pos),pc=T.cj.reduce((a,x)=>a+Math.min(x[1],x[2]),0),pt=T.cj.reduce((a,x)=>a+x[1],0),y=$('guia').scrollTop;
 $('gcur').textContent=C.nome;
 $('gfaces').innerHTML=CK.map(k=>`<button data-gc="${k}" class="${k===cls?'on':''}" aria-label="${CLASSES[k].nome}">${img('cls:'+k)}</button>`).join('');
 $('gpath').innerHTML=jobs.map(x=>`<button data-gj="${x}" class="${x===j?'on':''}"><canvas data-still="1" data-p="hero:${cls}:${x==='comeco'?'':x}"></canvas><b>${x==='comeco'?'Começo':JOBS[x].nome}</b>${g&&g.c===cls&&g.j===x?'<i>seguindo</i>':''}</button>`).join('');
 $('gbody').innerHTML=(guMsg?`<p class="sub up" style="margin-bottom:8px">${guMsg}</p>`:'')+
  `<div class="gtop" style="--c:${C.cor}"><h2>${B.n}</h2><p>${B.i}</p><div class="gtg"><span class="k">${B.d}</span>${B.q.map(x=>`<span>${x}</span>`).join('')}<span>${img(FOCO[B.f].ic)}Foco ${FOCO[B.f].n}</span></div>
  <div class="gpr"><div><small>${T.n} de ${T.ks.length} cartas</small>${pbar(T.n/T.ks.length)}</div><div><small>${pc} de ${pt} peças de conjunto</small>${pbar(pc/pt,'b')}</div></div>
  <div class="row"><button class="pri" data-gm="1">Montar esta build<small>usa só o que você já tem</small></button><button data-gs1="1" class="${seg?'on':''}">${seg?'Seguindo':'Seguir'}<small>${seg?'toque para parar':'avisa quando cair algo dela'}</small></button></div>${GUD&&GUD.cls===cls?'<button class="autob" data-gd="1">Voltar como estava antes</button>':''}</div><div class="gcols"><div>`+
  guSec('pq','Por que funciona','',()=>`<ul class="gul">${B.pq.map(t=>`<li>${guTx(t)}</li>`).join('')}</ul>`)+
  guSec('ca','Cartas',T.n+' de '+T.ks.length,()=>`<div class="gcs">${GUSL.map(s=>T.ca[s]?guCarta(T.ca[s],s,cls):'').join('')}</div>${cb.map(id=>`<div class="cbx${caVe(CACB[id],Object.values(caLd(cls))).on?' on':''}" style="--c:${CACB[id].c}"><div class="t"><b>Combo ${CACB[id].n}</b><span>${CACB[id].p.map(([q,l])=>T.ks.filter(k=>l.includes(k)).slice(0,q).map(caNome).join(' + ')).join(' + ')}</span></div>${caHtm(CACB[id],3)}</div>`).join('')}${falta.length?`<h4>Faltam ${falta.length}</h4>${falta.map(guFalta).join('')}`:'<p class="sub up">Você tem todas as cartas desta build!</p>'}`)+'</div><div>'+
  guSec('cj','Itens',pc+' de '+pt+' peças',()=>T.cj.map(x=>guConj(x[0],x[1],x[2],cls)).join('')+(B.uq.length?`<h4>Melhores efeitos míticos</h4>${B.uq.map(u=>`<div class="guq${T.uq.includes(u)?' ok':''}"><b>${UNIQ[u][0]}</b> ${UNIQ[u][1]}${T.uq.includes(u)?' <i>você tem</i>':''}</div>`).join('')}`:''))+
  guSec('sk','Magias para pegar',B.sk.length+(j==='comeco'?'':'+'+(guEv(j)?2:1)),()=>guMagias(B,cls,j))+'</div></div>'+
  guSec('como','Como funciona','',guComo)+guSec('todos','Todos os combos',Object.keys(CACB).length+'',()=>guTodos(cls));guMsg='';
 if(!$('guia').classList.contains('on'))openOv('guia');else{bindPortraits($('guia'));$('guia').scrollTop=y}}
function guAbre(from){guFrom=from||'';if(from!=='volta')guC='';showGuia();$('guia').scrollTop=0}
const guMenu=()=>`<button class="gmn" data-gu="1">${img('it:grimorio:3')}<span><b>Guia</b><small>Combos de cartas e itens para ${CLASSES[save.sel].nome}</small></span></button>`;
const guLink=t=>t==='ca'||t==='cj'||t==='bd'?`<button class="sm gulk" data-gu="1">${img('it:grimorio:3')}Ver builds prontas no Guia</button>`:'';
$('gvolta').onclick=()=>{if(guFrom==='char')showChar();else if(TOWN)backTown();else showMenu()};
for(const[id,f]of[['cbody','char'],['mnav','']])$(id).addEventListener('click',e=>{if(e.target.closest('[data-gu]')){e.stopImmediatePropagation();guAbre(f)}});
$('guia').addEventListener('toggle',e=>{const d=e.target;if(!d.dataset||!d.dataset.gs)return;const id=d.dataset.gs,o=d.open?1:0;if(!!guAb[id]===!!o)return;guAb[id]=o;if(o)showGuia()},true);
$('guia').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const D=b.dataset,cls=save.sel;
 if(D.gc){save.sel=D.gc;persist();sfx('coin');return showGuia()}
 if(D.gj){guJ=D.gj;sfx('coin');return showGuia()}
 if(D.cx)return caFicha(D.cx);
 if(D.gq){save.cq=save.cq===D.gq?null:D.gq;sfx('coin');persist();return showGuia()}
 if(D.gf){guFil=+D.gf;return showGuia()}
 if(D.gs1){const g=guSeg();if(g&&g.c===cls&&g.j===guJ){save.gu=null;guMsg='Você parou de seguir esta build.'}else{save.gu={c:cls,j:guJ};guMsg='Seguindo! Na partida, um aviso aparece quando cair uma carta ou peça nova desta build.'}sfx('coin');persist();return showGuia()}
 if(D.cm){caUsaCombo(cls,D.cm);guMsg='Combo '+CACB[D.cm].n+' montado!';sfx('evo');persist();showGuia();$('guia').scrollTop=0;return}
 if(D.gm){const d=guMontar(cls,guJ),T=guTem(cls,guJ),a=caAtivos(Object.values(caLd(cls))).map(x=>CACB[x[0]].n);guMsg=`Montada com o que você tem: ${T.n} de ${T.ks.length} cartas.`+(a.length?` Combo ligado: ${a.join(' e ')}.`:'')+(d?` Poder ${d>0?'+':'-'}${fmtN(Math.abs(d))}.`:'')+(d<0?' Se preferir, volte como estava.':'');sfx('evo');showGuia();$('guia').scrollTop=0;return}
 if(D.gd){guDesfaz();guMsg='Pronto, voltou como estava.';sfx('item');showGuia();$('guia').scrollTop=0}});
// every build must exist in the tables, and every reason must name something that is really part of it
function guErros(){const E=[],ver=(cls,j)=>{const B=guDe(cls,j),n=cls+'/'+j;if(!B)return E.push(n+' falta');const ks=B.ca.split(' '),cb=guCb(B);
  if(ks.length!==GUSL.length)E.push(n+' cartas '+ks.length);ks.forEach((k,i)=>{if(!CAD[k])E.push(n+' carta '+k);else if(CAD[k].sl!==caTipo(GUSL[i]))E.push(n+' lugar '+k);if(BOSS[k]&&(BOSS[k].sec||BOSS[k].mega))E.push(n+' secreta '+k)});if(new Set(ks).size!==ks.length)E.push(n+' repetida');
  if(!FOCO[B.f])E.push(n+' foco');if(B.sk.length!==WCAP||!B.sk.includes(CLASSES[cls].arma)||new Set(B.sk).size!==WCAP)E.push(n+' magias');for(const s of B.sk)if(!CLASS_SK[cls].includes(s))E.push(n+' magia '+s);for(const u of B.uq)if(!UNIQ[u])E.push(n+' mitico '+u);for(const x of B.cj)if(!CONJ[x[0]])E.push(n+' conjunto '+x[0]);if(B.cj.reduce((a,x)=>a+x[1],0)>8)E.push(n+' pecas');
  for(const t of B.pq)for(const[,a,k]of t.matchAll(/\{(\w):(\w+)\}/g)){const ok=a==='c'?ks.includes(k):a==='j'?B.cj.some(x=>x[0]===k):a==='s'?B.sk.includes(k)||j!=='comeco'&&JOBS[j].arma===k:a==='b'?cb.includes(k):a==='u'?B.uq.includes(k):a==='e'?B.sk.includes(k):0;if(!ok)E.push(n+' motivo cita '+a+':'+k)}};
 for(const c in CLASSES)for(const j of['comeco'].concat(CLASSES[c].jobs))ver(c,j);return E}
