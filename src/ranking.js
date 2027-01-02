// ================= RANKING OF MATCH POINTS =================
// the same sum is done by the database (banco/ranking.sql), which has the last word; keep both equal
let rkS=null,rkV={sem:true,cls:null},rkN=0,rkEnv=false;
const RKQ='yngvar_pontos';
// what each place is worth, by its position; from the 15th on it follows the strength the place asks for
const RKM=[283,288,293,299,304,310,315,320,326,331],rkMul=q=>q>=15?RKM[Math.min(q,24)-15]:100+15*q;
function rkPts(d,ev){const b=[['Abates',d.abates*10],['Chefes',d.chefes*2500],['Tempo',d.tempo*8],['Nível',d.nivel*150]],x=[];let p=b.reduce((s,q)=>s+q[1],0);const mul=(k,t)=>{p=Math.floor(p*k/100);if(k>100)x.push([t,k/100])};
 mul(d.venceu?125:100,'vitória');if(!ev)mul(rkMul(MAPS[d.mapa].esp?d.ref|0:MAPS[d.mapa].pos),MAPS[d.mapa].nome);mul(100+50*d.dif,ev?evNv(d.dif):difOf(d.dif).n);mul(!ev&&d.jura?110:100,'juramento');return{p,b,x}}
const rkNum=n=>Math.round(n).toLocaleString('pt-BR'),rkX=n=>'×'+n.toLocaleString('pt-BR');
const rkLe=()=>{try{const l=JSON.parse(localStorage.getItem(RKQ)||'[]');return Array.isArray(l)?l:[]}catch(e){return[]}},rkGrava=l=>{try{localStorage.setItem(RKQ,JSON.stringify(l.slice(-12)))}catch(e){}};
const rkOn=()=>CONTA_ON&&!!CU;
// end of a match: points on the screen at once, place in the ranking when the account answers (a match without connection waits in line)
const rkDe=win=>({cls:G.p.cls,mapa:G.map,dif:G.modo?G.modo.d|0:G.dif,abates:Math.floor(G.kills),chefes:G.bossK|0,tempo:Math.floor(G.t),nivel:G.p.lv,venceu:!!win,dupla:!!G.co,auto:(G.aT||0)>G.t*.5,jura:!!G.p.oath,ref:MAPS[G.map].pos});
function rkFim(win){const ev=!!G.modo&&G.modo.id==='evento';if(G.modo&&!ev)return'';const d=rkDe(win),r=rkPts(d,ev);if(ev)d.semana=semDt(G.modo.w);
 let sl='',s='Partidas com menos de 1 minuto não contam.';const id=++rkN;if(d.tempo>=60){sl=semFim(r.p);if(rkOn()){s='Enviando para o ranking...';const l=rkLe();l.push({u:CU.id,d,ev:ev?1:0,id:Date.now()+'-'+id});rkGrava(l);rkManda(l[l.length-1].id)}else s='Entre na sua conta para aparecer no ranking.'}
 return`<button class="rk-fim" data-rk="${ev?2:1}"><small>Pontuação</small><b>${rkNum(r.p)}</b><span class="rk-de">${r.b.map(q=>`${q[0]} ${rkNum(q[1])}`).join(' · ')}</span>${r.x.length?`<span class="rk-x">${r.x.map(q=>`${q[0]} ${rkX(q[1])}`).join(' · ')}</span>`:''}<i id="rkpos">${s}</i></button>${sl}`}
async function rkManda(meu){if(rkEnv||!rkOn())return;rkEnv=true;try{for(let g=0;g<12;g++){const q=rkLe().find(x=>x.u===CU.id);if(!q)break;const r=await ctDados('POST',q.ev===2?'rpc/par_pontuar':q.ev?'rpc/evento_pontuar':'rpc/pontuar',{d:q.d}),e=q.id===meu&&$('rkpos');
   if(!r.ok&&(r.st===0||r.st===401||r.st===429||r.st>=500||r.st===404)){if(e||$('rkpos')&&meu)$('rkpos').textContent='Sem conexão agora. Vai para o ranking depois.';break}
   rkGrava(rkLe().filter(x=>x.id!==q.id));rkS=null;const j=r.ok&&r.j;if(!e)continue;
   if(!j||j.erro){e.textContent='Esta partida não entrou no ranking.';continue}
   e.innerHTML=(j.recorde?'<em>Novo recorde!</em> ':'')+(q.ev===2?`${j.semana}º lugar no Chefe da Semana`:q.ev?`${j.semana}º lugar no evento da semana`:`${j.semana}º lugar na semana · ${j.geral}º no geral`)}}finally{rkEnv=false}if(rkOn()&&meu){const n=rkLe().filter(x=>x.u===CU.id);if(n.length&&n[n.length-1].id!==meu)rkManda(n[n.length-1].id)}}
$('endi').addEventListener('click',e=>{const B=e.target.closest('[data-rk]');if(B){e.stopImmediatePropagation();if(!ctPorta()){if(B.dataset.rk==='2'){evT='r';evTela();evBusca()}else showRanking()}}});

const rkLinha=(q,o)=>`<div class="rk-l${q.eu?' eu':''}${q.lugar<4?' p'+q.lugar:''}"><b class="n">${q.lugar}º</b>${img('cls:'+q.cls)}<span class="t"><b>${esc(q.nome)}</b><small>${o?`<i style="color:${evF(q.dif).D.c}">${evNv(q.dif)}</i>`:`${MAPS[q.mapa]?MAPS[q.mapa].nome:''} · <i style="color:${difOf(q.dif).c}">${difOf(q.dif).n}</i>`}</small><small>Nv ${q.nivel} · ${fmt(q.tempo)} · ${fmtN(q.abates)} abates${q.dupla?' · <em>dupla</em>':''}${q.auto?' · <em>auto jogo</em>':''}</small></span><b class="v">${rkNum(q.pts)}</b></div>`;
function rkHtml(){const S=rkS,V=rkV,l=S&&S.r;let c='';
 if(!rkOn())c='<p class="sub">Entre na sua conta para ver o ranking.</p>';
 else if(!S)c='<p class="sub">Carregando...</p>';
 else if(S.erro)c='<p class="sub">Sem conexão agora.</p><button data-r="de">Tentar de novo</button>';
 else if(!l.lista.length)c=`<p class="sub">${V.cls?'Ninguém jogou de '+CLASSES[V.cls].nome+(V.sem?' nesta semana':'')+' ainda.':V.sem?'Ninguém pontuou nesta semana ainda.':'Ninguém pontuou ainda.'} Termine uma partida para abrir a lista.</p>`;
 else c='<div class="rk-li">'+l.lista.map(q=>rkLinha(q)).join('')+(l.eu&&!l.lista.some(q=>q.eu)?'<div class="rk-pt">...</div>'+rkLinha(l.eu):'')+'</div>';
 const nm=l&&l.nome?(V.ed?`<div class="rk-ed"><input id="rknm" maxlength="16" autocomplete="off" aria-label="Seu nome no ranking" value="${esc(V.txt!=null?V.txt:l.nome)}"><button class="pri" data-r="ok">Salvar</button><button data-r="nao">Cancelar</button></div>${V.er?`<p class="rk-er">${V.er}</p>`:''}`:`<div class="rk-nm"><span>Seu nome aqui: <b>${esc(l.nome)}</b></span><button data-r="nome">Trocar</button></div>`):'';
 return`<div class="tabs rk-tb"><button data-r="sem" class="${V.sem?'on':''}">Semana</button><button data-r="ger" class="${V.sem?'':'on'}">Geral</button></div>
 <div class="rk-cl"><button data-r="cl" class="${V.cls?'':'on'}">Todas</button>${CK.map(k=>`<button data-r="cl" data-k="${k}" class="${V.cls===k?'on':''}" aria-label="${CLASSES[k].nome}">${img('cls:'+k)}</button>`).join('')}</div>${nm}${c}
 <p class="note">Vale a sua melhor partida, sozinho ou em dupla. ${V.sem?'A semana recomeça na segunda-feira. ':''}Lugar e dificuldade maiores multiplicam os pontos. Corrida de Chefes e Torre têm recordes próprios.</p>`}
function rkTela(){if($('mdo').classList.contains('on')&&$('mdb').dataset.t==='Ranking'||rkV.abre){rkV.abre=0;mdTela('Ranking',rkHtml(),rkCk,{volta:()=>{rkV.ed=0;showMenu()}})}}
async function rkBusca(){const k=(rkV.sem?1:0)+'|'+(rkV.cls||''),n=++rkN;rkS=null;rkTela();if(!rkOn())return;await rkManda();const r=await ctDados('POST','rpc/ranking',{semanal:rkV.sem,classe:rkV.cls});if(n!==rkN||k!==(rkV.sem?1:0)+'|'+(rkV.cls||''))return;rkS=r.ok&&r.j&&r.j.lista?{r:r.j}:{erro:1};if(rkS.r&&rkS.r.nome)amEu(rkS.r.nome);if(rkV.ab2&&rkS.r&&rkS.r.nome){rkV.ab2=0;rkV.ed=1;rkV.txt=null;rkV.er=''}rkTela()}
function showRanking(ed){rkV.abre=1;rkV.ed=0;rkV.ab2=ed===1;rkBusca()}
async function rkCk(b){const r=b.dataset.r;if(r==='sem'||r==='ger'){rkV.sem=r==='sem';rkV.ed=0;return rkBusca()}if(r==='cl'){rkV.cls=b.dataset.k||null;rkV.ed=0;return rkBusca()}if(r==='de')return rkBusca();
 if(r==='nome'){rkV.ed=1;rkV.er='';rkV.txt=null;rkTela();const i=$('rknm');if(i){i.focus();i.select()}return}if(r==='nao'){rkV.ed=0;return rkTela()}
 if(r==='ok'){const t=$('rknm').value.trim();rkV.txt=t;if(rkS&&rkS.r&&t===rkS.r.nome){rkV.ed=0;return rkTela()}b.disabled=true;const q=await ctDados('POST','rpc/ranking_nome',{novo:t});
  if(q.ok&&q.j&&q.j.nome){rkV.ed=0;amEu(q.j.nome);amT=0;return rkBusca()}rkV.er=q.ok&&q.j&&q.j.erro==='existe'?'Esse nome já é de outro jogador.':q.ok&&q.j&&q.j.erro==='formato'?'Use de 3 a 16 letras ou números. Pode ter espaço, ponto, traço e _ no meio.':'Sem conexão agora. Tente de novo.';rkTela()}}
XCOL.trofeu='#ffd84a';XI.trofeu=()=>{const g=ctx.createLinearGradient(12,0,36,0);g.addColorStop(0,'#fff0a8');g.addColorStop(.45,'#ffc53a');g.addColorStop(1,'#b86a10');ctx.lineJoin='round';ctx.strokeStyle='#5a3206';ctx.lineWidth=5.5;ctx.beginPath();ctx.arc(14,16,5.5,1.2,4.9);ctx.moveTo(35.6,11);ctx.arc(34,16,5.5,-1.8,1.9);ctx.stroke();ctx.strokeStyle='#ffc53a';ctx.lineWidth=2.6;ctx.stroke();
 ctx.fillStyle=g;ctx.strokeStyle='#5a3206';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(14,8);ctx.lineTo(34,8);ctx.bezierCurveTo(34,20,31,26,26,28);ctx.lineTo(26,33);ctx.lineTo(32,36);ctx.lineTo(32,40);ctx.lineTo(16,40);ctx.lineTo(16,36);ctx.lineTo(22,33);ctx.lineTo(22,28);ctx.bezierCurveTo(17,26,14,20,14,8);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillRect(18,11,2.6,10)};
const rkMenu=()=>CONTA_ON?`<button class="mis-ln rk-ln" data-rkm="1">${img('x:trofeu')}<b>Ranking</b><small>pontos da semana</small></button>`:'';
$('mnav').addEventListener('click',e=>{if(e.target.closest('[data-rkm]')){e.stopImmediatePropagation();showRanking()}});
