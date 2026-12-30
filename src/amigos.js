// ================= FRIENDS =================
// list, requests and invitations (banco/amigos.sql). Everybody is known by the ranking name; it is asked for only while a menu is open.
let AM=null,amT=0,amTm=0,amUso=Date.now(),amPara='',amMsg='',amEr=0,amSel='',amBusy=false,amNao={};
const amOn=()=>CONTA_ON&&!!CU,amNome=()=>CT.nome||'';
function amEu(n){if(n&&CT.nome!==n){CT.nome=n;ctSave()}}
async function amVe(){if(!amOn()||amBusy)return;amBusy=true;amT=Date.now();const u=CU.id,r=await nApi('amigos_ver',{});amBusy=false;if(!CU||CU.id!==u||!r.ok||!r.j||!r.j.nome)return;AM=r.j;amEu(AM.nome);amPinta()}
// new data on the screen, without taking the field from who is typing
function amPinta(){const n=AM?AM.pedidos.length+AM.convites.length:0,b=$('bsala');let g=b.querySelector('.bdg');if(n){if(!g){g=document.createElement('span');g.className='bdg';b.appendChild(g)}g.textContent=n}else if(g)g.remove();
 const f=document.activeElement;if($('sala').classList.contains('on')&&NV==='inicio'&&!NET&&!(f&&f.tagName==='INPUT'&&$('salab').contains(f)&&f.value)&&!$('salab').querySelector('.er'))nView('inicio');amConvite()}
const amTela=()=>!document.hidden&&(!G||G.over)&&!(NET&&NET.up)&&($('menu').classList.contains('on')||$('sala').classList.contains('on'));
function amMenu(){if(!amOn())return;if(AM)amPinta();if(Date.now()-amT>20000)amVe();clearTimeout(amTm);const vai=()=>{if(!amOn())return;if(amTela()&&Date.now()-amUso<720000&&AM&&(AM.amigos.length||AM.enviados.length)&&Date.now()-amT>22000)amVe();else amConvite();amTm=setTimeout(vai,8000)};amTm=setTimeout(vai,8000)}
// invitation: a card over the menu
function amConvite(){let e=$('amconv');const c=amTela()&&!NET&&AM&&AM.convites.find(q=>amNao[q.nome]!==q.codigo);if(!c){if(e)e.className='';return}
 if(!e){e=document.createElement('div');e.id='amconv';e.setAttribute('role','alertdialog');document.body.appendChild(e);e.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const n=e._n,k=e._c;amNao[n]=k;e.className='';if(b.dataset.a==='sim')nJoin(k);else nApi('convite_recusar',{nome:n})})}
 if(e._n===c.nome&&e._c===c.codigo&&e.className)return;e._n=c.nome;e._c=c.codigo;e.innerHTML=`<p><b>${esc(c.nome)}</b> chamou você para jogar!</p><div class="row"><button data-a="nao">Agora não</button><button class="pri" data-a="sim">Entrar</button></div>`;e.className='on';sfx('evo')}
const amPl=q=>`<small>${q.on?'<i class="on">Online</i>':'<i>Fora do jogo</i>'}${q.cls&&CLASSES[q.cls]?' · '+CLASSES[q.cls].nome+' Nv '+(q.nv|0):''}</small>`;
function amHtml(){if(!amOn())return'';const M=amMsg?`<p class="ctmsg ${amEr?'er':''}">${esc(amMsg)}</p>`:'';if(!AM)return M+'<p class="sub">Carregando os amigos...</p>';
 return M+AM.pedidos.map(n=>`<div class="am-l"><span class="t"><b>${esc(n)}</b><small>quer ser seu amigo</small></span><button data-am="nao" data-q="${esc(n)}">Não</button><button class="pri" data-am="sim" data-q="${esc(n)}">Aceitar</button></div>`).join('')
  +(AM.amigos.length?AM.amigos.map(q=>`<div class="am-l${q.on?' on':''}"><button class="am-f" data-am="ver" data-q="${esc(q.nome)}" aria-expanded="${amSel===q.nome}">${img('cls:'+(CLASSES[q.cls]?q.cls:'guerreiro'))}<span class="t"><b>${esc(q.nome)}</b>${amPl(q)}</span></button><button class="${q.on?'pri':''}" data-am="chama" data-q="${esc(q.nome)}">Chamar</button>${amSel===q.nome?`<div class="am-d"><span>Semana <b>${q.sem?rkNum(q.sem):'-'}</b></span><span>Recorde <b>${q.ger?rkNum(q.ger):'-'}</b></span><span>Torre <b>${q.torre?'andar '+q.torre:'-'}</b></span><button data-am="tira" data-q="${esc(q.nome)}">Desfazer amizade</button></div>`:''}</div>`).join(''):'<p class="sub">Você ainda não tem amigos aqui. Peça o nome dele no jogo e adicione abaixo.</p>')
  +AM.enviados.map(n=>`<div class="am-l esp"><span class="t"><b>${esc(n)}</b><small>esperando aceitar</small></span><button data-am="nao" data-q="${esc(n)}">Cancelar</button></div>`).join('')
  +`<label for="amn">Adicionar amigo pelo nome</label><div class="am-a"><input id="amn" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Nome dele no jogo"><button class="pri" data-am="add">Adicionar</button></div><p class="sub">O seu nome no jogo é <b>${esc(AM.nome)}</b>. <button type="button" class="am-t" data-am="nome">Trocar</button></p>`}
const AMER={nao:'Não achei esse nome. Confira com o seu amigo: ele aparece na tela Jogar com amigo dele.',eu:'Esse é o seu próprio nome.',ja:'Vocês já são amigos.',espera:'O pedido já foi enviado. Falta ele aceitar.',cheio:'A lista de amigos está cheia.'};
function amDiz(m,er){amMsg=m||'';amEr=er?1:0;if($('sala').classList.contains('on')&&NV==='inicio')nView('inicio')}
async function amPede(n){const r=await nApi('amigo_pedir',{nome:n}),j=r.ok&&r.j;return!j?[CSEM,1]:j.ok==='amigos'?['Vocês agora são amigos!']:j.ok?['Pedido enviado para '+n+'.']:[AMER[j.erro]||CSEM,1]}
async function amCk(b){const k=b.dataset.am,q=b.dataset.q;amUso=Date.now();amMsg='';
 if(k==='ver'){amSel=amSel===q?'':q;return nView('inicio')}if(k==='nome')return showRanking(1);
 if(k==='chama'){amPara=q;return nCreate()}
 if(k==='tira'&&!b.dataset.ok){b.dataset.ok=1;b.textContent=TQ[0]+' de novo para confirmar';b.classList.add('bad');return}
 b.disabled=true;if(k==='add'){const n=$('amn').value.trim();if(n.length<3){b.disabled=false;return amDiz('Escreva o nome do seu amigo.',1)}const[m,e]=await amPede(n);amDiz(m,e);return amVe()}
 const r=await nApi('amigo_responder',{nome:q,aceita:k==='sim'});amDiz(r.ok?k==='sim'?'Você e '+q+' agora são amigos!':'':CSEM,!r.ok);amSel='';amVe()}
// the room is open: the invitation goes with its code
async function amChama(N){const q=amPara;if(!q)return;N.pa=q;const r=await nApi('amigo_chamar',{nome:q,codigo:N.cod});if(NET!==N||N.up)return;N.pe=r.ok&&r.j===true?0:1;if(NV==='espera')nView('espera')}
const amEspera=()=>{const N=NET,q=N&&N.pa;if(!q)return'';const f=AM&&AM.amigos.find(a=>a.nome===q);return N.pe===0?`<p class="ctmsg">Convite enviado para <b>${esc(q)}</b>.${f&&f.on?' Aparece na tela dele em instantes.':' Ele está fora do jogo: avise também pelo WhatsApp.'}</p>`:N.pe?'<p class="ctmsg er">O convite não foi. Mande o código abaixo.</p>':`<p class="sub">Enviando o convite para <b>${esc(q)}</b>...</p>`};
const amGrupo=()=>{const n=NET&&NET.nm;return!AM||!n||n==='Amigo'||AM.amigos.some(a=>a.nome===n)||AM.enviados.includes(n)?'':`<button data-am="addg" data-q="${esc(n)}">Adicionar ${esc(n)} aos amigos</button>`};
if(CONTA_ON){addEventListener('pointerdown',()=>{amUso=Date.now()},{passive:true});
 $('salab').addEventListener('click',async e=>{const b=e.target.closest('[data-am]');if(!b||b.disabled)return;e.stopImmediatePropagation();if(b.dataset.am==='addg'){b.disabled=true;const[m]=await amPede(b.dataset.q);ctNota(m);await amVe();if(NET&&NET.up&&!NET.run&&NV==='grupo')nView('grupo');return}amCk(b)},true);
 $('salab').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='amn'){const b=$('salab').querySelector('[data-am=add]');if(b)amCk(b)}})}

// ================= GOING BACK TO AN EARLIER PROGRESS =================
let CPS=null,CPI=null;
async function cpBusca(){CPS=null;const r=await nApi('copias_ver',{});CPS=r.ok&&Array.isArray(r.j)?r.j.filter(c=>c.dados&&typeof c.dados==='object'):{erro:1};if(CV==='copias')ctTela()}
const cpCard=(t,r,b)=>`<div class="ctc"><b>${t}</b><small>${CLASSES[r.cls]?CLASSES[r.cls].nome:'Herói'} Nv ${r.nv|0} · ${r.lug|0} ${r.lug===1?'lugar':'lugares'} · ${r.vit|0} ${r.vit===1?'vitória':'vitórias'}<br>${fmtN(+r.ouro||0)} de ouro · ${r.itens|0} itens</small>${b||''}</div>`;
Object.assign(CTV,{
 copias:['Recuperar progresso',()=>'<p class="sub">O jogo guarda uma cópia por dia jogado, as 5 últimas. Use se algo deu errado com o seu progresso.</p>'+(!CPS?'<p class="sub">Carregando...</p>':CPS.erro?'<p class="sub">Sem conexão agora.</p><button type="button" data-cp="de">Tentar de novo</button>':!CPS.length?'<p class="sub">Ainda não há cópias. A primeira aparece depois do próximo dia de jogo.</p>':cpCard('Agora',ctResumo(save))+CPS.map((c,i)=>cpCard('Cópia de '+ctQuando(Date.parse(c.em)).replace(/^em /,''),ctResumo(c.dados),`<button type="button" data-cp="${i}">Voltar para esta</button>`)).join(''))],
 copia:['Voltar para esta cópia?',()=>{const c=CPS[CPI];return cpCard('Agora',ctResumo(save))+cpCard('Fica assim',ctResumo(c.dados))+'<p class="sub">O progresso de agora também vira uma cópia. Se mudar de ideia, é só voltar para ele nesta mesma tela.</p><button class="pri" type="submit">Voltar para esta cópia</button>'}]});
async function cpVolta(){const c=CPS&&CPS[CPI];if(!c)return'Escolha a cópia de novo.';for(let i=0;CBUSY&&i<40;i++)await new Promise(f=>setTimeout(f,150));if(CT.sujo)await ctPush();if(CROW)return;if(CT.sujo)return'Sem conexão. Confira a internet e tente de novo.';
 const d=Object.assign({},save0(),c.dados),r=await nApi('copia_voltar',{copia:c.id,versao:CT.base,resumo:Object.assign(ctResumo(c.dados),{fp:ctFp(d)})});if(!r.ok)return ctErro(r);if(typeof r.j!=='number'){CPS=null;cpBusca();return'O progresso mudou em outro aparelho. Feche e abra o jogo e tente de novo.'}
 try{localStorage.removeItem(RKEY)}catch(e){}if(await ctPull(null,'Progresso recuperado.')===false)return'A cópia já vale na sua conta. Feche e abra o jogo para carregar.'}
if(CONTA_ON)$('ctb').addEventListener('click',e=>{const b=e.target.closest('[data-cp]');if(!b)return;e.stopImmediatePropagation();if(b.dataset.cp==='de'){cpBusca();return ctTela()}CPI=+b.dataset.cp;ctVai('copia')},true);
