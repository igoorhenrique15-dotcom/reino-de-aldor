// ================= UI =================
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function hideAll(){document.querySelectorAll('.ov').forEach(o=>o.classList.remove('on'))}
// on a computer the start screen is made smaller until all of it shows
function menuCabe(){const m=$('menu');if(!m||!m.classList.contains('on'))return;const w=m.querySelector('.mwrap');w.style.zoom='';if(!(W>=820&&H>=440&&W/H>=1.1))return;const k=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k'))||1,alt=()=>Math.max(...[w,...w.children].map(e=>e.getBoundingClientRect().height));let z=k;for(let i=0;i<5&&z>.6;i++){const h=alt();if(h<=H-22)break;z=Math.max(.6,Math.min(z-.01,Math.floor(z*(H-22)/h*100)/100));w.style.zoom=z}}
function openOv(id){hideAll();const o=$(id);o.classList.add('on');const bd=o.querySelector('.box>.bd');if(bd&&id!=='mdo')bd.scrollTop=0;bindPortraits(o);if(id==='menu'){menuCabe();setTimeout(menuCabe,60)}}
// what the player has to spend; stays in sight while the screen scrolls
const carteira=()=>`<div class="cart"><span class="g">${img('x:ouro')}<b>${fmtN(save.gold)}</b> ouro</span><span class="p">${img('x:magia')}<b>${fmtN(save.po)}</b> pó</span></div>`;
const money=()=>fmtN(save.gold)+' ouro · '+fmtN(save.po)+' pó';
const pbar=(v,c)=>`<div class="bar ${c||''}"><i style="width:${Math.max(0,Math.min(100,v*100))}%"></i></div>`;
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>TOWN?backTown():showMenu());
$('tmenu').onclick=()=>showMenu();
function syncBtns(){$('ab').classList.toggle('on',!!save.auto);$('gb').classList.toggle('on',!!save.autoGame);$('sb').textContent=save.spd2?'2x':'1x';$('sb').classList.toggle('on',!!save.spd2);const st=save.mute?2:save.music===false?1:0;$('mb').textContent=['♪','SFX','✕'][st];$('mb').style.fontSize=st===1?'11px':'16px';$('mb').classList.toggle('on',st===0);$('mb').setAttribute('aria-label',['Som e música','Só efeitos','Mudo'][st]);$('fb').dataset.m=MG;$('fb').classList.toggle('on',MG===0);$('fb').setAttribute('aria-label','Magias '+['completas','leves','escondidas'][MG])}
$('sb').onclick=()=>{save.spd2=!save.spd2;persist();syncBtns()};
$('mb').onclick=()=>{const st=save.mute?2:save.music===false?1:0,n=(st+1)%3;save.mute=n===2;save.music=n===0;persist();syncBtns();if(G)banner(['Som e música','Só efeitos sonoros','Sem som'][n])};
$('db').onclick=()=>{if(!G)return;G.showDmg=!G.showDmg;$('db').classList.toggle('on',G.showDmg)};
$('gb').onclick=()=>{save.autoGame=!save.autoGame;persist();syncBtns();if(G){banner(save.autoGame?'Auto jogo ligado':'Auto jogo desligado');if(save.autoGame&&!G.modal)processQueue();if(save.autoGame&&G.modal==='job')jobCountdown()}};
$('ab').onclick=()=>{save.auto=!save.auto;persist();syncBtns();if(G){banner(save.auto?'AUTO ligado: escolhe sozinho':'AUTO desligado');if(save.auto&&!G.modal)processQueue()}};

// ----- level up -----
function optHtml(o,i){
 if(o.k==='cura')return`<button class="opt" data-i="${i}">${img('x:cura')}<span><b>Poção</b><small>Recupera toda a vida</small></span></button>`;
 if(o.k==='ouro')return`<button class="opt" data-i="${i}">${img('x:ouro')}<span><b>Saco de ouro</b><small>+25 de ouro</small></span></button>`;
 if(o.k==='evo'){const E=EVO[o.id];return`<button class="opt evo" data-i="${i}">${img('sk:'+o.id)}<span><b>${E.nome}<span class="tag">EVOLUÇÃO</span></b><small>${E.desc}</small></span></button>`}
 const D=o.k==='w'?SK[o.id]:PASSIVES[o.id];let hint='';
 if(o.k==='w'&&o.lv>=WMAX-2&&EVO[o.id])hint=' · evolui com '+PASSIVES[EVO[o.id].p].nome;
 if(o.k==='p'){const e=Object.keys(G.p.weapons).filter(id=>EVO[id]&&EVO[id].p===o.id&&!G.p.weapons[id].evo);if(e.length)hint=' · evolui '+e.map(id=>SK[id].nome).join(' e ')}
 return`<button class="opt" data-i="${i}">${img((o.k==='w'?'sk:':'ps:')+o.id)}<span><b>${D.nome}<span class="tag">${o.lv===1?'NOVO':'Nv '+o.lv}</span></b><small>${D.desc}${hint}</small></span></button>`}
function drawOpts(){const opts=rollOptions(),box=$('lvlo');box.innerHTML=opts.map(optHtml).join('')+`<div class="row" style="margin-top:0"><button class="autob" data-re="1" ${G.p.reroll>0?'':'disabled'}>Trocar opções (${G.p.reroll})</button><button class="autob" data-auto="1">AUTO: escolher sozinho</button></div>`+(G.p.disc>0?`<button class="autob" data-ds="1" style="margin-top:6px">Descartar uma opção (${G.p.disc})</button>`:'');box._opts=opts;box._ds=0}
function processQueue(){
 evQueue();while((save.auto||save.autoGame)&&!G.modal&&!G.over&&G.queue.length&&G.queue[0]!=='job'){G.queue.shift();autoPick();evQueue()}
 if(G.modal||G.over||!G.queue.length)return;const q=G.queue.shift();G.modal=q;$('lvln').textContent='Nv '+G.p.lv;
 if(q==='job'){const c=CLASSES[G.p.cls];$('lvlt').textContent='Mudança de classe!';$('lvls').textContent=jobTxt();$('lvlo').innerHTML=c.jobs.map(j=>`<button class="opt evo" data-j="${j}"><canvas data-p="hero:${G.p.cls}:${j}"></canvas><span><b>${JOBS[j].nome}</b><small>${JOBS[j].desc}</small></span></button>`).join('')}
 else if(q==='job2')evPanel();
 else{$('lvlt').textContent=q==='bau'?'Baú do tesouro!':'Subiu de nível!';$('lvls').textContent='Escolha uma melhoria';drawOpts()}
 $('lvl').classList.toggle('pc',PCK);$('lvl').classList.toggle('mp',!!(NET&&NET.run));if(NET&&NET.run){NET.pick=q==='job'||q==='job2'?12:9;NET.pickS=-1}$('lvl').classList.add('on');bindPortraits($('lvl'));sfx(q==='job'||q==='job2'?'evo':'lvl');if(q==='job'&&save.autoGame&&!(NET&&NET.run))jobCountdown();
}
$('lvlo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||!G||!G.modal)return;
 if(b.dataset.ds){const L=$('lvlo');L._ds=L._ds?0:1;b.textContent=L._ds?TQ[0]+' na opção que não quer mais ver':'Descartar uma opção ('+G.p.disc+')';b.classList.toggle('on',!!L._ds);return}
 if($('lvlo')._ds&&b.dataset.i!=null){const o=$('lvlo')._opts[+b.dataset.i];if(o&&o.id&&o.k!=='evo'){(G.p.ban=G.p.ban||{})[o.k+o.id]=1;G.p.disc--;sfx('coin');drawOpts()}return}
 if(b.dataset.re){G.p.reroll--;sfx('coin');drawOpts();return}
 if(b.dataset.auto){save.auto=true;persist();syncBtns();$('lvl').classList.remove('on');G.modal=null;autoPick();processQueue();return}
 if(b.dataset.j)applyJob(b.dataset.j);else if(b.dataset.pk)applyPerk(+b.dataset.pk);else applyOpt($('lvlo')._opts[+b.dataset.i]);
 $('lvl').classList.remove('on');G.modal=null;processQueue()});
function applyJob(j){const p=G.p,J=JOBS[j];p.job=j;p.jt=1;J.fx(p);recalcHp();addWeapon(J.arma);banner('Agora você é '+J.nome+'!');fx('ring',p.x,p.y,170,.7,'#ffd24a');fx('pillar',p.x,p.y,34,.9,'#ffe9a0');stars(p.x,p.y-20,'#ffe9a0',16,220);G.flash=.4;evCheck()}
let jobTimer=null;
const jobTxt=()=>CLASSES[G.p.cls].jobs.length>1?'Escolha sua nova classe':'Ele só conhece um caminho';
function jobCountdown(){if(jobTimer)clearInterval(jobTimer);let n=6;const tick=()=>{if(!G||G.modal!=='job'||!save.autoGame){clearInterval(jobTimer);jobTimer=null;if(G&&G.modal==='job')$('lvls').textContent=jobTxt();return}
  if(n<=0){clearInterval(jobTimer);jobTimer=null;applyJob(AUTOJOB[G.p.cls]);$('lvl').classList.remove('on');G.modal=null;processQueue();return}
  $('lvls').textContent=jobTxt()+' · automático em '+n+'s';n--};tick();jobTimer=setInterval(tick,1000)}

// ----- menu -----
const CK=Object.keys(CLASSES);
function heroPow(cls){const p=mkPlayer(cls),H=Math.min(1,p.crit);let ms=0;for(const id of hLd(cls).sk)ms+=msDmg(id)-1;
 // damage and toughness count together, in the same measure used for the power each place asks (recPow)
 const A=caForca(p)*renForca(p)*(1+cjPowK(p)+(p.rl?Object.keys(p.rl).length*.1:0))*(1+Object.keys(p.uq).length*.03)*p.dmgMul*(1+ms/6)/p.cdMul*(1+H*(p.critD-1))*Math.pow(p.area,.8),R=p.maxHp/(1-p.dr)/(1-p.esq)*(1+p.roubo*.04)*(1+Math.min(.5,p.regen*30/p.maxHp))*(FOLEGO[cls]||1);return Math.round(8.6*Math.pow(A,.62)*Math.sqrt(R))}
// how much each class holds in the middle of the horde beyond its numbers: own healing, barriers and distance. Measured in simulated matches
const FOLEGO={paladino:1.2,sacerdote:1.1,druida:1,mago:.6,guerreiro:1.2,arqueiro:.62,bardo:1.2,bruxo:1.35,filosofo:1.25};
function showMenu(){G=null;showHud(false);leaveTown();if(hatTick().length)persist();const cls=save.sel,C=CLASSES[cls],H=hOf(cls);
 $('mcur').innerHTML=ctBotao()+`<span>${img('x:ouro')}${fmtN(save.gold)}</span><span class="dust">${img('x:po')}${fmtN(save.po)}</span>`;ctPill();
 $('mhero').dataset.p='hero:'+cls+':';$('hname').style.setProperty('--cc',C.cor);$('hname').innerHTML=`<b>${C.nome}${renEst(cls)}</b>${maeUs(cls).t?`<em class="mae-n">${maeTit(cls,maeUs(cls).t)}</em>`:''}<small>${C.tipo} · ${C.desc}</small>`;
 $('faces').innerHTML=CK.map(k=>`<button data-c="${k}" class="${k===cls?'on':''}" aria-label="${CLASSES[k].nome}">${img('cls:'+k)}</button>`).join('');
 $('hlv').innerHTML=`<b>Nv ${H.lv}</b>${pbar(H.xp/hNeed(H.lv),'b')}<span>Poder</span><b>${fmtN(heroPow(cls))}</b>${H.pt?`<span class="up">+${H.pt} pontos</span>`:''}`;
 $('maps').innerHTML=mapCard(save.map,{at:'data-m',on:0,sub:`<i style="color:${difOf(save.dif).c}">${difOf(save.dif).n}</i> · ${save.mapN!=null&&save.mapU[save.mapN]?`<b class="gold">Lugar novo: ${MAPS[save.mapN].nome}</b>`:TQ[1]+' para trocar'}`});bindScenes($('maps'));
 const n=achOpen().length;$('mnav').innerHTML=guMenu()+misMenu()+rkMenu()+mdMenu()+[['char','cls:'+cls,'Personagem',H.pt||hatNew()],['shop','x:ouro','Loja'],['forge','x:forja','Forja'],['petso',save.pet?'pet:'+save.pet:'pet:gosmo','Pets'],['acho','x:coroa','Conquistas',n],['albumo','x:carta','Álbum']].map(([k,ic,t,b])=>`<button data-o="${k}">${img(ic)}${t}${b?`<span class="bdg">${b}</span>`:''}</button>`).join('');
 const lk=MORD.find(id=>!save.mapU[id]),nx=lk!=null?`Próximo lugar: ${MAPS[lk].nome}`:'Todos os lugares abertos';$('mbest').textContent='Melhor tempo: '+fmt(save.best)+(save.vit?' · Vitórias: '+save.vit:'')+' · '+nx;
 {const n=vilProntos();$('btown').innerHTML='Passear na Vila de Yngvar'+(n?`<span class="bdg">${n}</span>`:'')+`<small>${n?(n>1?n+' pedidos prontos para entregar':'um pedido pronto para entregar'):'pedidos dos moradores, loja, forja e pets'}</small>`}
 const rs=loadRunSnap(),cb=$('bcontrun');if(rs){cb.style.display='';cb.innerHTML='Continuar partida<small>'+evTit(rs.p)+' · Nv '+rs.p.lv+' · '+fmt(rs.t)+' · '+MAPS[rs.map].nome+(rs.dif?' · '+difOf(rs.dif).n:'')+'</small>';cb.onclick=()=>foraRetoma(rs)}else cb.style.display='none';
 const y=$('menu').scrollTop;$('bsala').style.display=nBotao();openOv('menu');$('menu').scrollTop=y;ctPorta();nInvite();amMenu()}
$('bplay').onclick=()=>{if(NET)nClose();save.town=false;newRun(save.sel)};$('btown').onclick=()=>enterTown();
$('maps').addEventListener('click',e=>{if(e.target.closest('button'))showMap()});
const selHero=k=>{save.sel=k;persist();sfx('coin');showMenu()};
$('faces').addEventListener('click',e=>{const b=e.target.closest('button');if(b)selHero(b.dataset.c)});
document.querySelectorAll('.stage .arr').forEach(b=>b.onclick=()=>selHero(CK[(CK.indexOf(save.sel)+ +b.dataset.h+CK.length)%CK.length]));
$('mnav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)({char:showChar,shop:showShop,forge:()=>{fsel=[];showForge()},petso:showPets,acho:showAch,albumo:showAlbum})[b.dataset.o]()});
$('bcred').onclick=()=>{$('credt').innerHTML=CREDT;openOv('credo')};
const CREDT=`<p><b>Heróis e monstros em estilo LPC</b> (CC-BY-SA 3.0, OGA-BY 3.0, GPL 3.0 e compatíveis): Universal LPC Spritesheet Character Generator e Liberated Pixel Cup. Autores: ${LPCA}.</p><p><b>Criaturas</b>: Charles Sanchez (CharlesGabriel) e Stephen Challener (Redshrike), estas encomendadas por William Thompson (William.Thompsonj).</p><p><b>Terrenos, árvores e construções</b> (OGA-BY 3.0 e CC-BY-SA 3.0): LPC Revised e Liberated Pixel Cup, de Lanea Zimmerman (Sharm), Eliza Wyatt (DeathsDarling), Hyptosis, bluecarrot16 e YuriNikolai.</p><p><b>Ícones, itens, efeitos e muitos monstros e chefes</b> (CC0): Dungeon Crawl Stone Soup. <b>Casas, castelos, deserto, adereços e pets</b> (CC0): RPG Pixel Pack, de Jaineil Rana (JaKing). <b>Chefes, monstros e explosões</b> (CC0): Superpowers Asset Packs, de Pixel-boy e Sparklin Labs.</p><p>Os desenhos foram recortados, recoloridos e misturados para este jogo. As artes LPC, incluindo as misturas feitas aqui, seguem a licença CC-BY-SA 3.0. A lista completa, arquivo por arquivo, está em CREDITS.csv, junto do código do jogo.</p><p>Reino de Yngvar é um jogo original de fã, sem ligação com nenhuma outra marca.</p>`;

// ----- shop -----
function drawShop(){$('sgold').textContent='';$('scart').innerHTML=carteira();
 $('shopl').innerHTML=SHOP.map(s=>{const l=save.up[s.id]||0,c=s.custo(l);return`<div class="shopi">${img(s.ic)}<div><b>${s.nome}</b><span class="tag">Nv ${l}</span><small>${s.desc}</small><small class="nx">${s.val(l)} <i>→ ${s.val(l+1)}</i></small></div><button data-s="${s.id}" class="${save.gold<c?'':'pri'}" ${save.gold<c?'disabled':''}>${fmtN(c)}<small>ouro</small></button></div>`}).join('')}
// buys the best value for the gold until nothing worthwhile is affordable
const SHOPW={dmg:3,hp:2.2,cd:2,def:2,chefe:1.6,area:1.4,crit:1.3,critd:1.3,ouro:1.2,reg:1.1,xp:1,rev:1,pet:.9,sorte:.7,spd:.5,ima:.25};
function autoShop(){const n={};for(let g=0;g<2000;g++){let b=null,bv=1e99;for(const s of SHOP){const c=s.custo(save.up[s.id]||0),v=c/(SHOPW[s.id]||.5);if(c<=save.gold&&v<bv){bv=v;b=s}}if(!b)break;save.gold-=b.custo(save.up[b.id]||0);save.up[b.id]=(save.up[b.id]||0)+1;n[b.id]=(n[b.id]||0)+1}return n}
const SHOPM='Melhorias permanentes para todas as classes. Sem nível máximo: quanto mais alto, mais caro.';
function showShop(){drawShop();$('shopm').textContent=SHOPM;openOv('shop')}
$('bspend').onclick=()=>{const n=autoShop(),k=Object.keys(n).sort((a,b)=>n[b]-n[a]);if(!k.length){$('shopm').textContent='Falta ouro para a próxima melhoria.';return}persist();sfx('evo');drawShop();$('shopm').innerHTML='<b class="gold">Comprado:</b> '+k.map(i=>SHOP.find(s=>s.id===i).nome+' +'+n[i]).join(' · ')};
$('shopl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const s=SHOP.find(x=>x.id===b.dataset.s),l=save.up[s.id]||0,c=s.custo(l);if(save.gold>=c){save.gold-=c;save.up[s.id]=l+1;persist();sfx('coin');drawShop()}});

// ----- character -----
let hsel=null,ctab='it',cflt='',cmsg='';
const SLOTR=['arma','escudo','acess1','acess2'],SLOTL=['elmo','armadura','capa','botas'];
const cell=(it,o)=>{o=o||{};return`<button class="ic${o.sel?' sel':''}${o.mk?' mk':''}${o.no?' no':''}" ${o.at}><img alt="${esc(itName(it))}" src="${itemIcon(it).url}">${it.ref?`<i>+${it.ref}</i>`:''}${o.eq?'<u>E</u>':o.s?`<s class="${o.s>0?'mais':'menos'}"></s>`:''}${it.lk?'<u class="lk">T</u>':''}${it.cj?`<em style="background:${CONJ[it.cj].c}"></em>`:''}</button>`};
const invSort=(a,b)=>b.rar-a.rar||itPow(b)-itPow(a);
function totHtml(T){const k=Object.keys(T).filter(s=>STATS[s]);return k.length?'<div class="tot">'+k.sort((a,b)=>Object.keys(STATS).indexOf(a)-Object.keys(STATS).indexOf(b)).map(s=>`<span>${fmtSt(s,Math.min(T[s],STCAP[s]||1e9))}</span>`).join('')+'</div>':''}
function cjHtml(cj,uq){let h='';for(const c in cj)if(cj[c]>=2)h+=cjTiers(c,cj[c]);for(const u in uq||{})h+=`<div class="gold">${UNIQ[u][0]}: ${UNIQ[u][1]}</div>`;return h?'<div class="cjs">'+h+'</div>':''}
const hatNew=()=>Object.values(save.hats).filter(v=>v===1).length;
function showChar(t){const cr0=t?0:$('cbody').scrollTop;if(t){ctab=t;hsel=null;bolM=null}hatTick();const cls=save.sel,C=CLASSES[cls],L=hLd(cls),H=hOf(cls),y=$('char').scrollTop;
 $('chd').innerHTML=`<button class="sm" style="width:44px" data-h="-1">‹</button><span style="text-align:center;flex:1;color:${C.cor}">${C.nome}${renEst(cls)} <span class="tag">Nv ${H.lv}</span></span><button class="sm" style="width:44px" data-h="1">›</button>`;
 $('cfoco').innerHTML=Object.keys(FOCO).map(k=>`<button data-f="${k}" class="${L.foco===k?'on':''}">${img(FOCO[k].ic)}${FOCO[k].n}</button>`).join('');
 document.querySelectorAll('#ctabs button').forEach(b=>{b.classList.toggle('on',b.dataset.t===ctab);b.innerHTML=({it:'Itens',sk:'Magias',ca:'Cartas',cj:'Conjuntos',at:'Atributos',bd:'Builds',vi:'Visual',ev:'Evolução',ma:'Maestria'})[b.dataset.t]+(b.dataset.t==='at'&&H.pt?`<span class="bdg">${H.pt}</span>`:b.dataset.t==='vi'&&hatNew()?`<span class="bdg">${hatNew()}</span>`:'')});
 const msg=cmsg?`<p class="sub up">${cmsg}</p>`:'';cmsg='';let h='';const cr=['cflt','cgrp'].map(i=>$(i)?$(i).scrollLeft:0);
 if(ctab==='it'){const its=eqItems(cls),E=eqTotals(cls),sl=k=>{const it=its[k];return it?`<button class="sl f" data-it="${it.id}"><img alt="${esc(itName(it))}" src="${itemIcon(it).url}">${it.ref?`<i>+${it.ref}</i>`:''}</button>`:`<button class="sl" data-fl="${k.startsWith('acess')?'acess':k}">${SLOTS[k].replace(' 1','').replace(' 2','')}</button>`};
  h+='<div class="itg"><div><div class="doll">'+`<div class="mid"><canvas data-p="hero:${cls}:"></canvas><div class="pw">Poder ${fmtN(heroPow(cls))}</div><button class="sm" data-t="vi" style="margin-top:6px">Trocar chapéu</button></div>`+SLOTL.map((k,i)=>`<div style="grid-column:1;grid-row:${i+1}">${sl(k)}</div>`).join('')+SLOTR.map((k,i)=>`<div style="grid-column:3;grid-row:${i+1}">${sl(k)}</div>`).join('')+'</div>'+totHtml(E.T)+cjHtml(E.cj,E.uq)+'</div><div>';
  h+=`<div class="row bol-r"><button data-mv="${bolM?'fim':'ini'}" class="${bolM?'on':''}">Marcar vários<small>travar, desmanchar</small></button><button class="li-b" data-li="1">Destruir por raridade<small>muitos de uma vez</small></button></div>`;
  const inv=save.inv.filter(i=>!cflt||i.slot===cflt).sort(invSort),on=new Set(Object.values(L.eq));
  h+='<div class="chips" id="cflt">'+[['','Tudo'],['arma','Armas'],['escudo','Escudos'],['elmo','Cabeça'],['armadura','Armaduras'],['capa','Capas'],['botas','Botas'],['acess','Acessórios']].map(([k,n])=>`<button data-fl="${k}" class="${cflt===k?'on':''}">${n}</button>`).join('')+'</div>';
  h+=cjBagSeg()+(save.bagCj&&save.inv.length?cjBag(cls,inv,on,E.cj,its):inv.length?'<div class="inv">'+inv.slice(0,140).map(i=>cell(i,{at:'data-it="'+i.id+'"',eq:on.has(i.id),no:!canEq(i,cls),s:bolSeta(i,cls,its),mk:bolM&&bolM.has(i.id)})).join('')+'</div><p class="note">Seta verde: melhor que o item em uso. Vermelha: pior. '+TQ[0]+' num item para equipar, refinar ou encantar. As armas apagadas são de outras classes.</p>':'<p class="note">Sem itens aqui. Elites (brilho dourado), chefes, mímicos e o duende deixam equipamentos.</p>');if(bolM)h+=`<div id="bolbar">${bolBar()}</div>`;h+='</div></div>'}
 else if(ctab==='cj')h+=cjTab(cls);
 else if(ctab==='sk'){const J=C.jobs,n=L.sk.length;h+=supCard(cls)+`<p class="sub">Magias equipadas: <b class="gold">${n}/${WCAP}</b>. Só as equipadas aparecem na partida. Melhorar uma magia aumenta o dano dela para sempre.</p><button id="bbsk" class="sm" style="margin-bottom:6px">Escolher as melhores magias</button>`;
  h+='<div class="g2">'+CLASS_SK[cls].concat(J.map(j=>JOBS[j].arma)).map(id=>{const S=SK[id],jb=J.find(j=>JOBS[j].arma===id),on=L.sk.includes(id),st=id===C.arma,l=save.ms[id]||0,c=msCost(l),ok=save.gold>=c.ouro&&save.po>=c.po;return`<div class="shopi">${img('sk:'+id)}<div><b>${S.nome}</b>${l?`<span class="tag">+${l*6}%</span>`:''}<small>${S.desc}</small>${jb?`<small class="gold">Vem com ${JOBS[jb].nome} no nível 12</small>`:EVO[id]?`<small>Evolui com ${PASSIVES[EVO[id].p].nome}</small>`:''}</div><div class="col">${jb?'':`<button data-eqs="${id}" class="${on?'on':''}" ${st||(!on&&n>=WCAP)?'disabled':''}>${st?'Inicial':on?'Equipada':'Equipar'}</button>`}<button data-ms="${id}" ${ok?'':'disabled'}>${fmtN(c.ouro)} ouro<br>${c.po} pó</button></div></div>`}).join('')+'</div>'}
 else if(ctab==='ca')h+=caTela(cls);
 else if(ctab==='at'){const p=mkPlayer(cls);h+=renAt(cls)+`<p class="sub">Nível ${H.lv} · ${fmtN(H.xp)}/${fmtN(hNeed(H.lv))} de experiência. Cada nível dá 3 pontos, +1% de dano e +1% de vida.</p>${pbar(H.xp/hNeed(H.lv),'b')}<p class="gold" style="font:18px 'Lilita One',sans-serif;margin:4px 0">Pontos livres: ${H.pt}</p>`;
  h+='<div class="g2">'+Object.keys(ATTR).map(k=>`<div class="att"><b>${ATTR[k][0]}</b><small>${ATTR[k][1]}<br>${ATTR[k][2]}</small><em>${H.at[k]}</em><button data-at="${k}" class="${H.pt?'pri':''}" ${H.pt?'':'disabled'}>+</button></div>`).join('')+'</div>'+`<div class="row"><button class="sm" id="batt" ${H.pt?'':'disabled'}>Distribuir sozinho</button><button class="sm" id="brst">Zerar pontos</button></div><h3>Status em jogo</h3>`+statGrid(p)}
 else if(ctab==='ev')h+=evTab(cls);
 else if(ctab==='ma')h+=maeTela(cls);
 else if(ctab==='vi'){const cur=hatOf(cls),s=hsel===null?cur||'':hsel,S=HATS[s],ok=!s||save.hats[s],v=S?Math.min(S.need,S.val()):0,A=Object.keys(HATS).sort((a,b)=>(save.hats[b]?1:0)-(save.hats[a]?1:0)),n=A.filter(k=>save.hats[k]).length;
  h+=`<div class="hsel"><canvas data-p="hero:${cls}::${s}"></canvas><div><b>${S?S.n:'Visual da classe'}</b>${S?`<small class="${ok?'up':''}">${fmtSt(S.st[0],S.st[1])} para quem usar</small>`:'<small>O chapéu original do personagem, sem bônus</small>'}${ok?`<small>${(cur||'')===s?'Em uso':''}</small>`:`<small>${S.how}</small>${S.need>1?pbar(v/S.need,'b')+`<small>${fmtN(v)} / ${fmtN(S.need)}</small>`:''}`}</div></div><p class="sub">Chapéus: <b class="gold">${n}/${A.length}</b>. ${TQ[0]} para usar. Cada personagem guarda o seu.</p>`;
  h+='<div class="hats">'+[''].concat(A).map(k=>`<button data-hat="${k}" class="${save.hats[k]||!k?'':'lk'}${k===s?' sel':''}">${img(k?'hat:'+k:'cls:'+cls)}<span>${k?HATS[k].n:'Original'}</span>${save.hats[k]===1?'<span class="bdg">novo</span>':''}</button>`).join('')+'</div>';for(const k in save.hats)save.hats[k]=2;persist()}
 else{h+=`<p class="sub">Escolha um estilo: o jogo monta itens, magias, cartas e atributos para ele. Ou salve a montagem atual num espaço.</p><div class="g2">`+Object.keys(FOCO).map(k=>`<div class="bcard">${img(FOCO[k].ic)}<div><b>${FOCO[k].n}</b><small>${FOCO[k].d}</small></div><button data-bf="${k}" class="${L.foco===k?'on':''}">${L.foco===k?'Em uso':'Montar'}</button></div>`).join('')+'</div><h3>Minhas builds</h3>'+L.b.map((b,i)=>`<div class="bcard">${img(b?FOCO[b.foco].ic:'x:mochila')}<div><b>${b?'Build '+(i+1)+': '+FOCO[b.foco].n:'Espaço '+(i+1)}</b><small>${b?Object.values(b.eq).filter(findIt).length+' itens · '+(b.ca?Object.keys(b.ca).length+' cartas · ':'')+b.sk.map(id=>SK[id].nome).slice(0,3).join(', ')+'...':'vazio'}</small></div><button class="sm" data-bs="${i}">Salvar</button>${b?`<button class="sm pri" data-bu="${i}">Usar</button>`:''}</div>`).join('')}
 $('cbody').innerHTML=(ctab==='it'||ctab==='sk'||ctab==='ev'?carteira():'')+msg+guLink(ctab)+h;['cflt','cgrp'].forEach((i,n)=>{if($(i))$(i).scrollLeft=cr[n]});if(!$('char').classList.contains('on'))openOv('char');else{bindPortraits($('char'));$('char').scrollTop=y}$('cbody').scrollTop=cr0}
function statGrid(p){const r=[['Vida',fmtN(p.maxHp)],['Dano',Math.round(p.dmgMul*100)+'%'],['Recarga',Math.round(p.cdMul*100)+'%'],['Área',Math.round(p.area*100)+'%'],['Crítico',Math.round(p.crit*100)+'%'],['Dano crítico',Math.round(p.critD*100)+'%'],['Armadura',Math.round(p.armor)],['Defesa',Math.round(p.dr*100)+'%'],['Esquiva',Math.round(p.esq*100)+'%'],['Regeneração',p.regen.toFixed(1)+'/s'],['Roubo de vida',p.roubo.toFixed(1)+'%'],['Velocidade',Math.round(p.spd*p.spdMul)],['Pets e invocações',Math.round(p.petMul*100)+'%'],['Dano em chefes',Math.round(p.bossMul*100)+'%'],['Sorte',Math.round(p.luck*100)+'%'],['Experiência',Math.round(p.xpMul*100)+'%'],['Coleta',Math.round(p.magMul*100)+'%'],['Ouro',Math.round((1+upv('ouro')+p.goldMul)*100)+'%']];return'<div class="grid tight">'+r.map(x=>`<div class="stat"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')+'</div>'}
$('chd').addEventListener('click',e=>{const b=e.target.closest('button');if(b){save.sel=CK[(CK.indexOf(save.sel)+ +b.dataset.h+CK.length)%CK.length];persist();showChar()}});
$('ctabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)showChar(b.dataset.t)});
$('cfoco').addEventListener('click',e=>{const b=e.target.closest('button');if(b){hLd(save.sel).foco=b.dataset.f;persist();cmsg='Foco: '+FOCO[b.dataset.f].d+'. '+TQ[0]+' em "Equipar tudo sozinho" para montar.';showChar()}});
$('bauto').onclick=()=>{const c=save.sel,a=heroPow(c);equipBest(c);const d=heroPow(c)-a;sfx('evo');cmsg='Pronto! Montado para '+FOCO[hLd(c).foco].n+(d?' ('+(d>0?'+':'')+fmtN(d).replace('-','-')+' de poder)':'')+'.';showChar()};
$('cbody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const D=b.dataset,cls=save.sel,L=hLd(cls),H=hOf(cls);
 if(bolClick(b)||cjClick(D,cls)||maeClick(b,cls))return;if(D.it)return showItem(+D.it);if(D.t)return showChar(D.t);
 if(D.hat!=null){hsel=D.hat;if(!D.hat||save.hats[D.hat]){if(D.hat)save.hat[cls]=D.hat;else delete save.hat[cls];sfx('item')}else sfx('hit');persist();return showChar()}if(D.fl!=null){cflt=D.fl;return showChar()}if(D.li)return liAbre(()=>showChar('it'));
 if(D.eqs){const i=L.sk.indexOf(D.eqs);if(i>=0)L.sk.splice(i,1);else if(L.sk.length<WCAP)L.sk.push(D.eqs);sfx('item')}
 else if(D.ms){const l=save.ms[D.ms]||0,c=msCost(l);if(save.gold<c.ouro||save.po<c.po)return;save.gold-=c.ouro;save.po-=c.po;save.ms[D.ms]=l+1;sfx('lvl')}
 else if(b.id==='bbsk'){L.sk=bestSpells(cls,L.foco);cmsg='Magias escolhidas para '+FOCO[L.foco].n+'.';sfx('evo')}
 else if(D.at){if(H.pt>0){H.at[D.at]++;H.pt--;sfx('gem')}}
 else if(b.id==='batt'){autoAttr(cls);sfx('lvl')}
 else if(b.id==='brst'){for(const k in H.at){H.pt+=H.at[k];H.at[k]=0}sfx('coin')}
 else if(D.bf){L.foco=D.bf;for(const k in H.at){H.pt+=H.at[k];H.at[k]=0}equipBest(cls);cmsg='Build de '+FOCO[D.bf].n+' montada!';sfx('evo')}
 else if(D.bs){bdSalva(cls,+D.bs);cmsg='Montagem salva no espaço '+(+D.bs+1)+'. Troque com um '+TQ[1]+' na tela do mapa.';sfx('item')}
 else if(D.bu){bdUsa(cls,+D.bu);cmsg='Usando a montagem '+(+D.bu+1)+'.';sfx('evo')}
 persist();showChar()});

// ----- item sheet -----
let shId=0,shMsg='',shFrom='char';
const refCost=it=>Math.round(20*(it.ref+1)*(it.rar+1)*(1+(it.tier||0)*.3)*(it.ref>9?Math.pow(1.25,it.ref-9):1)/5)*5,refCh=it=>it.ref<REFCH.length?REFCH[it.ref]:Math.max(12,25-(it.ref-9)*3);
// one refine attempt, the same for every button: null without gold, otherwise true or false (who calls it saves the game)
function refTenta(it){const c=refCost(it);if(save.gold<c)return null;save.gold-=c;stAdd('refi');if(Math.random()*100>=refCh(it))return false;it.ref++;return true}
const refRot=it=>`Refinar +${it.ref+1} · ${fmtN(refCost(it))} ouro · ${refCh(it)}%`,refSel=it=>itName(it)+' · '+itLine(it);
const desVal=it=>({ouro:Math.round(RARS[it.rar].des*(1+it.ref)*(1+(it.tier||0)*.4)),po:Math.round(RARS[it.rar].po*(1+it.ref*.25)*(1+(it.tier||0)*.2))});
function showItem(id,msg){const it=findIt(id);if(!it){$('sheet').classList.remove('on');return}shId=id;const cls=save.sel,L=hLd(cls),R=it.rl?{n:'Relíquia',c:REL[it.rl].c}:RARS[it.rar],on=Object.keys(L.eq).find(s=>L.eq[s]===id),its=eqItems(cls),cur=on?null:its[it.slot==='acess'?(its.acess1&&its.acess2?(itPow(its.acess1,cls)<=itPow(its.acess2,cls)?'acess1':'acess2'):'')||'':it.slot],af=CLASSES[cls].af.includes(it.base),can=canEq(it,cls),d=cur?itPow(it,cls)-itPow(cur,cls):0,oth=!on&&isEq(id),bd=isBd(id);
 const c=refCost(it),dv=desVal(it),S=sumItems(cls,its);
 $('shb').innerHTML=carteira()+`<div class="ish"><img alt="" src="${itemIcon(it).url}"><div><b style="color:${R.c}">${esc(itName(it))}</b><small>${R.n} · ${it.slot==='acess'?'Acessório':SLOTS[it.slot]} · ${itFrom(it)}</small><small>Poder ${itPow(it,cls)}${cur&&can?` <span class="${d>=0?'up':'dn'}">(${d>=0?'+':''}${d} que o atual)</span>`:''}${af?` <span class="up">· combina com ${CLASSES[cls].nome} (+30%)</span>`:''}</small>${can?'':`<small class="dn">${CLASSES[cls].nome} não usa esta arma. Serve para: ${CK.filter(k=>canEq(it,k)).map(k=>CLASSES[k].nome).join(', ')}</small>`}</div></div>`+(msg?`<p class="sub gold" style="margin:8px 0 0">${msg}</p>`:'')+
  '<div class="stl">'+Object.keys(it.st).map(k=>`<div>${k===it.mn||encMx(it)<1?'':`<button class="tv${encT(it).includes(k)?' on':''}" data-x="tv" data-k="${k}" aria-pressed="${encT(it).includes(k)}" aria-label="Travar ${STATS[k].n}">${cadeado(encT(it).includes(k))}</button>`}<span>${STATS[k].n}${k===it.mn?' ★':''}</span><span>${STATS[k].neg?'-':'+'}${itVal(it,k).toLocaleString('pt-BR')}${STATS[k].u}</span></div>`).join('')+'</div>'+(it.uq?`<p class="sub gold" style="margin:4px 0">${UNIQ[it.uq][0]}: ${UNIQ[it.uq][1]}</p>`:'')+(it.cj?'<div class="cjs">'+cjTiers(it.cj,S.cj[it.cj]||0)+cjWhere(it.cj)+'</div>':'')+
  `<div class="row"><button class="pri" data-x="eq" ${can||on?'':'disabled'}>${on?'Tirar':'Equipar'}</button><button data-x="ref" ${save.gold>=c?'':'disabled'}>Refinar +${it.ref+1}<br><small>${fmtN(c)} ouro · ${refCh(it)}%</small></button></div>
  <div class="row"><button class="sm" data-x="enc" ${save.po>=encCost(it)&&Object.keys(it.st).length>1?'':'disabled'}>Encantar<br><small>${encT(it).length?'troca os outros':'troca os bônus'} · ${fmtN(encCost(it))} pó</small></button><button class="sm" data-x="lk">${it.lk?'Destravar':'Travar'}</button><button class="sm bad" data-x="des" ${it.lk||on||oth||bd?'disabled':''}>Desmanchar<br><small>+${dv.po} pó, +${dv.ouro} ouro</small></button></div>${oth?'<p class="note">Em uso por outra classe.</p>':bd?'<p class="note">Faz parte de uma montagem salva.</p>':''}<div class="row">${cjBtn(it)}<button class="sm" data-x="x">Fechar</button></div>`;$('sheet').classList.add('on')}
function eqTroca(it){const L=hLd(save.sel),on=Object.keys(L.eq).find(s=>L.eq[s]===it.id);if(on)delete L.eq[on];else{let sl=it.slot;if(sl==='acess'){const a=findIt(L.eq.acess1),c=findIt(L.eq.acess2);sl=!a?'acess1':!c?'acess2':itPow(a,save.sel)<=itPow(c,save.sel)?'acess1':'acess2'}L.eq[sl]=it.id;stMax('conj6',Object.values(eqTotals(save.sel).cj).some(n=>n>=6)?1:0)}}
function closeSheet(){$('sheet').classList.remove('on');if($('char').classList.contains('on'))showChar();else if($('forge').classList.contains('on'))showForge()}
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))return closeSheet();const b=e.target.closest('button');if(!b||b.disabled)return;const it=findIt(shId),L=hLd(save.sel);if(!it)return closeSheet();
 switch(b.dataset.x){
  case'eq':{eqTroca(it);sfx('item');persist();closeSheet();break}
  case'ref':{const r=refTenta(it);if(r===null)return;let m;if(r){m='Sucesso! Agora é +'+it.ref;sfx('evo')}else{m='Falhou. O item continua igual.';sfx('hurt')}persist();showItem(it.id,m);break}
  case'enc':{const T=encT(it).length;if(!encGo(it))return;sfx('evo');persist();showItem(it.id,T?'Trocados os que estavam abertos!':'Bônus trocados! Feche o cadeado de um bônus para ele ficar.');break}
  case'tv':{const T=encT(it).length;encLock(it,b.dataset.k);if(encT(it).length===T){showItem(it.id,'Pelo menos um bônus precisa ficar aberto.');break}persist();sfx('coin');showItem(it.id);break}
  case'cj':closeSheet();fsel=[it.id];ftab='cj';showForge();break;
  case'lk':it.lk=it.lk?0:1;persist();sfx('coin');showItem(it.id);break;
  case'des':{const v=desVal(it);save.gold+=v.ouro;save.po+=v.po;save.inv=save.inv.filter(i=>i!==it);stAdd('desm');persist();sfx('coin');closeSheet();break}
  default:closeSheet()}});

// ----- forge -----
let ftab='ref',fsel=[];
function showForge(msg){document.querySelectorAll('#ftabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===ftab));
 let items=save.inv.slice().sort(invSort),help='',go='Selecione',ok=false,q='',s2='';const sel=fsel.map(findIt).filter(Boolean);
 if(ftab==='ref'){help='Refinar dá +10% em todos os atributos por nível, sem limite. Se falhar, você perde só o ouro.';const it=sel[0];if(it){go=refRot(it);ok=save.gold>=refCost(it);s2=refSel(it)}}
 else if(ftab==='fun'){help='Três itens da mesma raridade viram um da raridade acima. Se forem do mesmo tipo, o resultado também será.';items=items.filter(i=>i.rar<4&&!isEq(i.id)&&!isBd(i.id)&&!i.lk&&(!sel.length||i.rar===sel[0].rar));go=`Fundir (${sel.length}/3)`;ok=sel.length===3;q='<button data-q="auto">Fundir todos os comuns e raros</button>'}
 else{help='Desmanchar transforma itens em pó mágico e ouro. O pó melhora magias e encanta itens.';items=items.filter(i=>!isEq(i.id)&&!isBd(i.id)&&!i.lk).reverse();let g=0,p=0;for(const i of sel){const v=desVal(i);g+=v.ouro;p+=v.po}go=sel.length?`Desmanchar ${sel.length} · +${fmtN(p)} pó, +${fmtN(g)} ouro`:'Selecione';ok=sel.length>0;q=[0,1,2].map(r=>`<button data-q="${r}">Marcar ${['comuns','raros','épicos'][r]}</button>`).join('')+'<button data-q="n">Limpar</button><button data-q="li" class="pri">Em massa...</button>'}
 if(ftab==='cj'){const F=cjForge(sel[0]);help=F.help;items=F.items;go=F.go;ok=F.ok;q=F.q;s2=F.s2}
 $('fhelp').textContent=msg||help;$('fquick').innerHTML=q;$('fcart').innerHTML=carteira();$('fsel').textContent=s2;
 $('flist').innerHTML=items.length?items.slice(0,200).map(i=>cell(i,{at:'data-f="'+i.id+'"',sel:fsel.includes(i.id),eq:isEq(i.id)})).join(''):'<p class="note" style="grid-column:1/-1">Nenhum item disponível aqui.</p>';
 $('fgo').textContent=go;$('fgo').disabled=!ok;if(!$('forge').classList.contains('on'))openOv('forge')}
function fuse(a){const r=a[0].rar,sl=a.every(i=>i.slot===a[0].slot)?a[0].slot:null,cj=a.every(i=>i.cj&&i.cj===a[0].cj)?a[0].cj:null,tier=Math.max(...a.map(i=>i.tier||0));save.inv=save.inv.filter(i=>!a.includes(i));const ni=genItem(r+1,{slot:sl,cj,tier,cls:save.sel,ter:a.every(i=>BASES[i.base]&&BASES[i.base].ter)?1:0});save.inv.push(ni);stAdd('fusao');return ni}
$('ftabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){ftab=b.dataset.t;fsel=[];showForge()}});
$('fquick').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset.q;if(cjPick(b.dataset))return;if(q==='auto'){let n=0;for(let r=0;r<2;r++)for(;;){const l=save.inv.filter(i=>i.rar===r&&!isEq(i.id)&&!isBd(i.id)&&!i.lk);if(l.length<3)break;l.sort((a,b)=>itPow(a)-itPow(b));fuse(l.slice(0,3));n++}persist();fsel=[];sfx(n?'evo':'hurt');showForge(n?n+' fusões feitas!':'Faltam itens: são 3 da mesma raridade.');return}
 if(q==='li')return liAbre(()=>{ftab='des';showForge()});if(q==='n')fsel=[];else fsel=[...new Set(fsel.concat(save.inv.filter(i=>i.rar===+q&&!isEq(i.id)&&!i.lk).map(i=>i.id)))];showForge()});
$('flist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.f)return;const id=+b.dataset.f;if(ftab==='ref'||ftab==='cj')fsel=[id];else if(fsel.includes(id))fsel=fsel.filter(x=>x!==id);else if(ftab!=='fun'||fsel.length<3)fsel.push(id);showForge()});
$('fgo').onclick=()=>{const sel=fsel.map(findIt).filter(Boolean);if(!sel.length)return;
 if(ftab==='cj')return cjGo(sel[0]);
 if(ftab==='ref'){const it=sel[0],r=refTenta(it);if(r===null)return;let m;if(r){m='Sucesso! '+itName(it);sfx('evo')}else{m='Falhou... o item continua +'+it.ref;sfx('hurt')}persist();showForge(m);return}
 if(ftab==='fun'){if(sel.length<3)return;const ni=fuse(sel);fsel=[];persist();sfx('evo');showForge('Você forjou: '+itName(ni)+' ('+RARS[ni.rar].n+')');showItem(ni.id,'Item novo!');return}
 let g=0,p=0;for(const i of sel){const v=desVal(i);g+=v.ouro;p+=v.po}save.gold+=g;save.po+=p;save.inv=save.inv.filter(i=>!fsel.includes(i.id));stAdd('desm',sel.length);fsel=[];persist();sfx('coin');showForge('+'+fmtN(p)+' pó e +'+fmtN(g)+' de ouro')};

// ----- album -----
function showAlbum(){caAlbum()}

// ----- pets -----
function showPets(){$('pgold').textContent='';$('pcart').innerHTML=carteira();const n=Object.keys(save.pt).length,sl=petSlots();
 $('phelp').textContent='Pets lutam ao seu lado, ganham experiência nas partidas e evoluem no nível '+PETEVO+'. '+(sl>1?'Você pode levar 2 de uma vez.':'Tenha 4 pets para levar 2 de uma vez.')+' Os ovos caem de chefes.';
 const from=id=>Object.keys(EGGS).filter(b=>EGGS[b]===id).map(b=>BOSS[b].sec?'chefe secreto de '+MAPS.find(m=>m.sec===b).nome:BOSS[b].n);
 $('plist').innerHTML=Object.entries(PETS).map(([k,P])=>{const S=save.pt[k],on=save.pet===k||save.pet2===k,f=S&&PETFOOD(S.lv);
  return S?`<div class="petc${on?' on':''}"><canvas data-p="pet:${k}"></canvas><b>${P.nome}</b><span class="gold">Nv ${S.lv}${S.lv>=PETEVO?' · evoluído':''}</span>${pbar(S.xp/petXpNeed(S.lv),'g')}<p>${P.desc}${S.lv>=PETEVO?'. '+P.evo:'<br><i style="opacity:.6">Nv '+PETEVO+': '+P.evo+'</i>'}</p><div class="row"><button data-pe="${k}" class="${on?'on':''}">${on?'Com você':'Levar'}</button><button data-pf="${k}" ${save.gold<f?'disabled':''}>Alimentar<br>${fmtN(f)}</button></div></div>`
   :`<div class="petc"><canvas data-p="pet:${k}" data-dark="1" data-still="1"></canvas><b>${P.ovo?(P.sec?'???':P.nome):P.nome}</b><p>${P.ev?'Aparece de tempos em tempos na Loja da Semana':P.ovo?'Ovo cai de: '+from(k).slice(0,2).join(' ou '):P.desc}</p>${P.custo?`<button data-pb="${k}" class="pri" ${save.gold<P.custo?'disabled':''}>${fmtN(P.custo)} ouro</button>`:''}</div>`}).join('');openOv('petso')}
$('plist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const D=b.dataset,y=$('petso').scrollTop;
 if(D.pb){const P=PETS[D.pb];if(save.gold<P.custo)return;save.gold-=P.custo;gainPet(D.pb);sfx('evo')}
 else if(D.pf){const S=save.pt[D.pf],c=PETFOOD(S.lv);if(save.gold<c)return;save.gold-=c;stAdd('comida');const up=petXp(D.pf,Math.max(20,petXpNeed(S.lv)*.34));sfx(up?'lvl':'heal')}
 else if(D.pe){const k=D.pe;if(save.pet===k){save.pet=save.pet2;save.pet2=null}else if(save.pet2===k)save.pet2=null;else if(!save.pet)save.pet=k;else if(petSlots()>1&&!save.pet2)save.pet2=k;else if(petSlots()>1){save.pet=save.pet2;save.pet2=k}else save.pet=k;sfx('item')}
 persist();showPets();$('petso').scrollTop=y});

// ----- achievements -----
let acat='';
const rwTxt=r=>[r.ouro?fmtN(r.ouro)+' ouro':'',r.po?r.po+' pó':'',r.item!=null?'item '+RARS[r.item].n.toLowerCase():''].filter(Boolean).join('<br>');
function showAch(msg){const open=achOpen(),done=Object.keys(save.ach).length;$('achc').textContent=done+'/'+ACH.length;$('achall').textContent=typeof msg==='string'?msg:open.length?'Resgatar tudo ('+open.length+')':'Nada para resgatar ainda';$('achall').disabled=!open.length;
 if(!acat)acat=open.length?open[0].cat:ACHCATS[0];$('achcat').innerHTML=ACHCATS.map(c=>{const n=open.filter(a=>a.cat===c).length;return`<button data-c="${c}" class="${c===acat?'on':''}">${c}${n?' ('+n+')':''}</button>`}).join('');
 const L=ACH.filter(a=>a.cat===acat&&(!a.prev||save.ach[a.prev])),key=a=>save.ach[a.id]?2:achDone(a)?0:1;L.sort((a,b)=>key(a)-key(b));
 $('achl').innerHTML=L.map(a=>{const v=a.val(),c=save.ach[a.id],ok=achDone(a),sec=a.cat==='Segredos'&&a.ic.startsWith('boss:')&&!ok;return`<div class="achi${c?' done':''}">${img(sec?'x:portal':a.ic)}<div class="t"><b>${a.nome}</b><small>${a.desc}</small>${c?'':pbar(v/a.need,ok?'g':'')+`<small>${fmtN(Math.min(v,a.need))} / ${fmtN(a.need)}</small>`}</div>${c?'<span class="rw">Resgatada</span>':ok?`<button class="pri" data-a="${a.id}">Resgatar<br><small>${rwTxt(a.rw)}</small></button>`:`<span class="rw">${rwTxt(a.rw)}</span>`}</div>`}).join('');
 const y=$('acho').scrollTop,was=$('acho').classList.contains('on');if(!was)openOv('acho');else $('acho').scrollTop=y}
$('achcat').addEventListener('click',e=>{const b=e.target.closest('button');if(b){acat=b.dataset.c;showAch()}});
$('achl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=ACH.find(x=>x.id===b.dataset.a),it=achClaim(a);persist();sfx('ach');showAch();if(it)showItem(it.id,'Prêmio da conquista!')});
$('achall').onclick=()=>{let n=0,it=0;for(let k=0;k<9;k++){const l=achOpen();if(!l.length)break;for(const a of l){if(achClaim(a))it++;n++}}if(!n)return;persist();sfx('evo');showAch(n+' resgatadas'+(it?' · '+it+' itens na mochila':'')+'!')};

// ----- pause / end -----
function buildHtml(){const p=G.p;return'<div class="build">'+Object.entries(p.weapons).map(([k,w])=>`<span>${img('sk:'+k)}${wName(k)} ${w.evo?'★':w.lv}</span>`).join('')+Object.entries(p.passives).map(([k,l])=>`<span>${img('ps:'+k)}${PASSIVES[k].nome} ${l}</span>`).join('')+'</div>'}
function dmgHtml(){const ent=Object.entries(G.dmgBy).sort((a,b)=>b[1]-a[1]);if(!ent.length)return'';const mx=ent[0][1];return'<h3>Dano por habilidade</h3>'+ent.map(([k,v])=>`<div class="dl"><span>${wName(k)}</span><span>${fmtN(v)} · ${fmtN(v/Math.max(1,G.t))}/s</span></div><div class="bar"><i style="width:${v/mx*100}%;background:${wCol(k)}"></i></div>`).join('')}
function togglePause(){if(!G||G.over||G.modal||G.dying>0)return;G.paused=!G.paused;
 if(G.paused){const p=G.p;storeRun();gfxTx();$('pinfo').innerHTML=`${modoH('pausa')||''}<div class="stat"><span>Mapa</span><b>${MAPS[G.map].nome}</b></div><div class="stat"><span>Dificuldade</span><b style="color:${G.D.c}">${G.D.n}</b></div><div class="stat"><span>Tempo</span><b>${fmt(G.t)}</b></div>${forcaN()?`<div class="stat"><span>Força dos monstros</span><b>vida ${pct(forcaHp())} · dano ${pct(forcaDm())} · XP ${pct(forcaXp())}</b></div>`:''}<div class="stat"><span>Vida</span><b>${Math.ceil(p.hp)}/${p.maxHp}</b></div>${misPausa()}<h3>Magias</h3>${buildHtml()}${caPausa()}<h3>Status</h3>${statGrid(p)}${dmgHtml()}`;$('pause').classList.add('on')}
 else{$('pause').classList.remove('on');$('sair').classList.remove('on')}}
$('pb').onclick=$('bres').onclick=()=>togglePause();
const MGN=['completas','leves','escondidas'],gfxTx=()=>{$('bgfx').textContent='Gráficos: '+(save.lowfx?'leves':'completos');optPinta();$('bcine').textContent='Entrada do chefe: '+(save.cine===false?'só o nome':'câmera')};$('bcine').onclick=()=>{save.cine=save.cine===false;persist();gfxTx()};
function setMg(v,auto){MG=v;save.mg=v;if(!auto)save.mgm=1;setGfx();FT.bad=0;if(v||!auto&&save.fxn<2)save.fxn=v?2-v:4;optFx();persist();syncBtns();gfxTx()}
$('bgfx').onclick=()=>{save.lowfx=!save.lowfx;setGfx();persist();gfxTx()};
$('fb').onclick=()=>{setMg((MG+1)%3);if(G)banner('Magias '+MGN[MG])};
// Leaving keeps everything, in every kind of match: points, gold, items, cards and eggs, also the ones still on the ground
function guardaChao(){for(const it of G.items){if(it.k==='moeda')G.gold+=it.v;else if(it.k==='card')G.cards.push(it.ct);else if(it.k==='ovo')G.eggs.push(it.pet);else if(it.k==='equip')G.loot.push(genItem(it.rar,{cls:G.p.cls,bo:it.bo}));else if(it.k==='bau')chestItem()}G.items.length=0}
function sairJogo(){if(!G||G.over)return;for(const k of['pause','sair','win'])$(k).classList.remove('on');G.paused=false;G.modal=null;G.sai=1;if(NET&&NET.run){nR(['bye']);nClose0(NET)}endRun()}
function sairPede(){if(!G||G.over||G.modal||G.dying>0)return;if(!G.paused){G.paused=true;storeRun()}$('pause').classList.remove('on');const m=G.modo,ev=m&&m.id==='evento',n=k=>G.items.filter(i=>i.k===k).length,L=[];
 if(!m||ev)L.push(['Pontos',G.t<60?'só depois de 1 minuto':rkNum(rkPts(rkDe(!!G.won),ev).p)],['Ouro','+'+fmtN(fimGanho(!!G.won,MAPS[G.map],G.items.reduce((s,i)=>s+(i.k==='moeda'?i.v:0),0)).gold)]);else L.push([m.id==='corrida'?'Chefes derrotados':'Andares vencidos',m.id==='corrida'?m.k-m.i0:m.sb|0]);
 const it=G.loot.length+n('equip'),c=G.cards.length+n('card'),o=G.eggs.length+n('ovo');L.push(['Itens',it]);if(c)L.push(['Cartas',c]);if(o)L.push(['Ovos',o]);
 $('sairi').innerHTML=L.map(q=>`<div class="stat"><span>${q[0]}</span><b class="gold">${q[1]}</b></div>`).join('')+(NET&&NET.run?`<p class="note">${esc(NET.nm||'Seu amigo')} continua a partida sozinho.</p>`:'');$('sair').classList.add('on')}
$('bquit').onclick=$('xb').onclick=sairPede;$('bsai').onclick=sairJogo;$('bfica').onclick=()=>{if(G&&G.paused)togglePause()};
$('bcont').onclick=()=>{$('win').classList.remove('on');G.endless=true;G.nextBoss=G.t+60;G.modal=null;banner('Modo infinito!');if(NET&&NET.run)nR(['go']);processQueue()};
$('bstop').onclick=()=>{$('win').classList.remove('on');G.modal=null;G.sai=1;if(NET&&NET.run)nR(['fim']);endRun()};
function trimInv(){let v=null;if(save.inv.length<=260)return v;const l=save.inv.filter(i=>!i.lk&&!isEq(i.id)&&!isBd(i.id)&&i.rar<3).sort((a,b)=>a.rar-b.rar||itPow(a)-itPow(b)),out=new Set(l.slice(0,save.inv.length-240));v={n:out.size,po:0,ouro:0};for(const i of out){const d=desVal(i);v.po+=d.po;v.ouro+=d.ouro}save.inv=save.inv.filter(i=>!out.has(i));save.po+=v.po;save.gold+=v.ouro;return v}
function fimGanho(win,M,mais){const p=G.p;const gold=Math.round((G.gold+(mais||0)+Math.floor(G.kills/40))*(1+upv('ouro')+p.goldMul+(G.pets.some(P=>P.id==='dragaoouro'&&P.evo)?.25:0))*(win?1.5:1)*Math.pow(M.loot,1.2)*G.D.gn),po=Math.round((G.kills/350+G.bossK*3)*(1+M.lv*.3)*G.D.gn),hx=Math.round((G.kills*.15+G.t*.5+G.bossK*40)*(1+M.lv*.5)*G.D.gn);return{gold,po,hx}}
function endRun(){
 if(!G||G.over)return;if(G.sai||G.modo&&G.modo.win)guardaChao();G.over=true;G.dying=0;if(!G.co)clearRun();nEndRun();const win=G.won,M=modoH('mapa')||MAPS[G.map],p=G.p,cls=p.cls;
 const{gold,po,hx}=fimGanho(win,M);
 for(const it of G.loot)save.inv.push(it);for(const c of G.cards)save.cards[c]=(save.cards[c]||0)+1;const eggs=G.eggs.map(id=>[id,gainPet(id)]),cfr=caFim();save.gold+=gold;save.po+=po;stAdd('ouro',gold);save.best=Math.max(save.best,G.t);if(win)save.vit=(save.vit||0)+1;
 const mif=misFim(gold,po),mef=maeFim(win)+menFim(win);
 const h0=hOf(cls).lv,up=heroXp(cls,hx),H=hOf(cls),pl=G.pets.map(P=>{const v=Math.round((G.kills*.05+G.petK*.12+G.bossK*18)*(1+M.lv*.4)*G.D.gn),u=petXp(P.id,v);return`<div class="stat"><span>${PETS[P.id].nome}</span><b>+${fmtN(v)} exp${u?' · <span class="up">Nv '+save.pt[P.id].lv+'</span>':''}</b></div>`}).join(''),tr=trimInv(),na=achOpen().length;persist();
 const mfim=modoH('fim',win)||'',mtit=modoH('titulo');$('endt').textContent=mtit||(G.endless?'Fim do modo infinito':win?'Vitória!':G.sai?'Partida encerrada':'Você caiu...');
 $('endi').innerHTML=mfim+rkFim(win)+mef+(G.sai?'<p class="sub up">Tudo o que você ganhou nesta partida foi guardado.</p>':'')+(G.newMap!=null?`<p class="sub gold">Lugar novo aberto: ${MAPS[G.newMap].nome}!</p>`:'')+(G.newDif!=null?`<p class="sub" style="color:${difOf(G.newDif).c}">${difOf(G.newDif).n} liberado em ${M.nome}!${G.pulou>1?` Foi com folga: você pulou ${G.pulou} dificuldades de uma vez.`:''}</p>`:'')+`<p class="sub">${M.nome} · <b style="color:${G.D.c}">${G.D.n}</b></p><div class="grid tight"><div class="stat"><span>Tempo</span><b>${fmt(G.t)}</b></div><div class="stat"><span>Nível</span><b>${p.lv}</b></div><div class="stat"><span>Abates</span><b>${fmtN(G.kills)}</b></div><div class="stat"><span>Chefes</span><b>${G.bossK}</b></div><div class="stat"><span>Ouro</span><b class="gold">+${fmtN(gold)}</b></div><div class="stat"><span>Pó mágico</span><b style="color:#c8f0ff">+${fmtN(po)}</b></div></div><h3>${CLASSES[cls].nome}${renEst(cls)}: Nv ${H.lv}${up?` <span class="up">subiu ${up}! +${up*3} pontos</span>`:''}</h3>${pbar(H.xp/hNeed(H.lv),'b')}${renFim(cls)}${pl}`+mif+
  (na?`<p class="sub gold" style="margin-top:10px">${na} conquista${na>1?'s':''} para resgatar no menu!</p>`:'')+(eggs.length?'<h3>Ovos</h3><div class="build">'+eggs.map(([id,n])=>`<span>${img('pet:'+id)}${PETS[id].nome}${n?' nasceu!':' ganhou experiência'}</span>`).join('')+'</div>':'')+(G.cards.length?'<h3>Cartas</h3><div class="build">'+G.cards.map(c=>`<span>${img((BOSS[c]?'boss:':'mon:')+c)}${CARDS[c][0]}</span>`).join('')+'</div>':'')+cfr+(G.loot.length?'<h3>Itens encontrados ('+G.loot.length+')</h3><div class="inv">'+G.loot.slice().sort(invSort).map(i=>findIt(i.id)?cell(i,{at:'data-it="'+i.id+'"'}):'').join('')+'</div>':'')+(tr?`<p class="note">Mochila cheia: ${tr.n} itens fracos viraram ${fmtN(tr.po)} pó.</p>`:'')+dmgHtml()+'<h3>Magias</h3>'+buildHtml();
 $('bagain').textContent=NET&&NET.up?'Voltar ao grupo':'Jogar de novo';$('bemap').innerHTML='Mapa do Reino'+(save.mapN!=null?'<span class="bdg">novo</span>':'');$('bendc').textContent='Equipar melhores';$('bmenu').textContent=save.town?'Voltar à vila':'Menu';$('lvl').classList.remove('on');$('win').classList.remove('on');showHud(false);$('end').classList.add('on')}
$('endi').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.it)showItem(+b.dataset.it)});
$('bendc').onclick=()=>{const c=save.sel,a=heroPow(c);equipBest(c);const d=heroPow(c)-a;sfx('evo');$('bendc').textContent=d>0?'Equipado! +'+fmtN(d)+' de poder':'Já está com os melhores'};
$('bagain').onclick=()=>{if(NET&&NET.up)return nView('grupo');if(!ctPorta()){const m=G&&G.modo,M=m&&modoDe(m.id);if(M)return M.denovo?M.denovo(m):M.abre();newRun(save.sel)}};const leaveEnd=()=>save.town?enterTown([0,-6.4]):showMenu();$('bmenu').onclick=leaveEnd;$('bemap').onclick=()=>{leaveEnd();showMap()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.over){if(foraSai())return;storeRun();if(!G.paused&&!G.modal)togglePause()}});
addEventListener('pagehide',()=>{if(G&&!G.over&&!foraSai())storeRun()});

// ================= LOOP =================
let last=performance.now(),storeT=0;const FT={acc:0,n:0,bad:0};
// one bad frame must never freeze the game: note it, clean the canvas and go on
let ERRN=0;
function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000,dt=Math.min(.05,raw);last=now;try{
 const fq=FRA?foraQuadro():true;if(!FRA&&G&&!G.paused&&!G.over&&(!G.modal||NET&&NET.run&&G.modal!=='win')&&!nHalt()&&!cinTick(dt)){update(dt);if(save.spd2&&!NET&&G&&!G.modal&&!G.over&&!cinStop())update(dt);
  if(raw<.2){FT.acc+=raw;FT.n++;FT.q=(FT.q||0)+raw;FT.qn=(FT.qn||0)+1;if(FT.qn>=30){const qa=FT.q/FT.qn;FT.q=0;FT.qn=0;if(qa>1/48)PQ=Math.max(.3,PQ-.12);else if(qa<1/57)PQ=Math.min(PQM,PQ+.04)}if(FT.n>=90){const avg=FT.acc/FT.n;FT.acc=0;FT.n=0;if(avg>1/34){if(++FT.bad>=3){FT.bad=0;if(!save.lowfx){save.lowfx=true;setGfx();persist();banner('Modo leve ativado')}else if(!MG&&!save.mgm){setMg(1,1);banner('Magias leves ativadas')}}}else FT.bad=0}}
  if((storeT+=raw)>4){storeT=0;storeRun()}}
 if(fq)render(dt);if(NET)nPauseState();if(!G||G.modal)drawPortraits(now/1000);}catch(e){if(ERRN++<5)console.error(e);try{if(ctx.reset)ctx.reset()}catch(_){}}}
resize();
function boot(){const l=$('load');if(l)l.remove();fixDif();torArte();showMenu();ctInicio();foraAbre();const hot=window.claude&&window.claude.hot;try{if(hot&&hot.snapshot)hot.snapshot(()=>({run:snapRun()}));if(hot&&hot.ready)hot.ready(d=>{if(d&&d.run&&d.run.v===2&&!G)resumeRun(d.run)})}catch(e){}}
if(document.fonts&&document.fonts.load)document.fonts.load('20px "Lilita One"').catch(()=>{});
if(typeof Image!=='undefined')loadArt(k=>{const b=$('loadb');if(b)b.style.width=Math.round(k*100)+'%'},boot,()=>{const l=$('load');if(l){l.insertAdjacentHTML('beforeend','<p style="margin:14px 0 8px;font-weight:800">A internet falhou no meio do caminho.</p><button id="lrep" style="width:240px">Tentar de novo</button>');$('lrep').onclick=()=>location.reload()}});else boot();
requestAnimationFrame(loop);
