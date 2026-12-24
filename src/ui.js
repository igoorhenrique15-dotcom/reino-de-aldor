// ================= UI =================
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function hideAll(){document.querySelectorAll('.ov').forEach(o=>o.classList.remove('on'))}
function syncBtns(){$('ab').classList.toggle('on',!!save.auto);$('gb').classList.toggle('on',!!save.autoGame);$('sb').textContent=save.spd2?'2x':'1x';$('sb').classList.toggle('on',!!save.spd2);const st=save.mute?2:save.music===false?1:0;$('mb').textContent=['♪','SFX','✕'][st];$('mb').style.fontSize=st===1?'11px':'16px';$('mb').classList.toggle('on',st===0);$('mb').setAttribute('aria-label',['Som e música','Só efeitos','Mudo'][st])}
$('sb').onclick=()=>{save.spd2=!save.spd2;persist();syncBtns()};
$('mb').onclick=()=>{const st=save.mute?2:save.music===false?1:0,n=(st+1)%3;save.mute=n===2;save.music=n===0;persist();syncBtns();if(G)banner(['Som e música','Só efeitos sonoros','Sem som'][n])};
$('db').onclick=()=>{if(!G)return;G.showDmg=!G.showDmg;$('db').classList.toggle('on',G.showDmg)};
$('gb').onclick=()=>{save.autoGame=!save.autoGame;persist();syncBtns();if(G){banner(save.autoGame?'Auto jogo ligado':'Auto jogo desligado');if(save.autoGame&&!G.modal)processQueue();if(save.autoGame&&G.modal==='job')jobCountdown()}};
$('ab').onclick=()=>{save.auto=!save.auto;persist();syncBtns();if(G){banner(save.auto?'AUTO ligado: escolhe sozinho':'AUTO desligado');if(save.auto&&!G.modal)processQueue()}};
function itHtml(it,attr,sel){const R=RARS[it.rar];return`<button class="it${sel?' sel':''}" style="border-color:${R.c};--rc:${R.c}55" ${attr||''}><img alt="" src="${itemIcon(it).url}"><span><b style="color:${R.c}">${esc(it.nome)}${it.ref?' +'+it.ref:''}</b><small>${R.n} · ${it.slot==='acess'?'Acessório':SLOTS[it.slot]}</small><small>${itLine(it)}</small></span></button>`}

// ----- level up -----
function optHtml(o,i){
 if(o.k==='cura')return`<button class="opt" data-i="${i}"><img alt="" src="${icon('x:cura').url}"><span><b>Poção</b><small>Recupera toda a vida</small></span></button>`;
 if(o.k==='ouro')return`<button class="opt" data-i="${i}"><img alt="" src="${icon('x:ouro').url}"><span><b>Saco de ouro</b><small>+25 de ouro</small></span></button>`;
 if(o.k==='evo'){const E=EVO[o.id];return`<button class="opt evo" data-i="${i}"><img alt="" src="${icon('sk:'+o.id).url}"><span><b>${E.nome}<span class="tag">EVOLUÇÃO</span></b><small>${E.desc}</small></span></button>`}
 const D=o.k==='w'?SK[o.id]:PASSIVES[o.id],ic=o.k==='w'?'sk:'+o.id:'ps:'+o.id;let hint='';
 if(o.k==='w'&&o.lv===WMAX&&EVO[o.id])hint=' · evolui com '+PASSIVES[EVO[o.id].p].nome;
 return`<button class="opt" data-i="${i}"><img alt="" src="${icon(ic).url}"><span><b>${D.nome}<span class="tag">${o.lv===1?'NOVO':'Nv '+o.lv}</span></b><small>${D.desc}${hint}</small></span></button>`}
function processQueue(){
 while((save.auto||save.autoGame)&&!G.modal&&!G.over&&G.queue.length&&G.queue[0]!=='job'){G.queue.shift();autoPick()}
 if(G.modal||G.over||!G.queue.length)return;const q=G.queue.shift();G.modal=q;const box=$('lvlo');$('lvln').textContent='Nv '+G.p.lv;
 if(q==='job'){const c=CLASSES[G.p.cls];$('lvlt').textContent='Mudança de classe!';$('lvls').textContent='Escolha sua nova classe';
  box.innerHTML=c.jobs.map(j=>`<button class="opt evo" data-j="${j}"><canvas width="104" height="104" data-h="${j}"></canvas><span><b>${JOBS[j].nome}</b><small>${JOBS[j].desc}</small></span></button>`).join('');
  box.querySelectorAll('canvas').forEach(cn=>heroPortrait(cn,G.p.cls,cn.dataset.h,1.2));if(save.autoGame)jobCountdown()}
 else{const opts=rollOptions();$('lvlt').textContent=q==='bau'?'Baú do tesouro!':'Subiu de nível!';$('lvls').textContent='Escolha uma melhoria';box.innerHTML=opts.map(optHtml).join('')+'<button class="autob" data-auto="1">AUTO: escolher sempre a melhor sozinho</button>';box._opts=opts;}
 $('lvl').classList.add('on');sfx(q==='job'?'evo':'lvl');
}
$('lvlo').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!G||!G.modal)return;const p=G.p;
 if(b.dataset.auto){save.auto=true;persist();syncBtns();$('lvl').classList.remove('on');G.modal=null;autoPick();processQueue();return}
 if(b.dataset.j)applyJob(b.dataset.j);
 else{const o=$('lvlo')._opts[+b.dataset.i];
  if(o.k==='w')addWeapon(o.id);else if(o.k==='p'){p.passives[o.id]=o.lv;PASSIVES[o.id].fx(p);recalcHp()}
  else if(o.k==='evo'){p.weapons[o.id].evo=true;banner(EVO[o.id].nome+'!');sfx('evo');G.flash=.4;G.fx.push({k:'ring',x:p.x,y:p.y,R:210,life:.7,max:.7,col:'#ffd24a'})}
  else if(o.k==='cura')p.hp=p.maxHp;else if(o.k==='ouro')G.gold+=25;}
 $('lvl').classList.remove('on');G.modal=null;processQueue();
});

function applyJob(j){const p=G.p,J=JOBS[j];p.job=j;J.fx(p);recalcHp();addWeapon(J.arma);banner('Agora você é '+J.nome+'!');G.fx.push({k:'ring',x:p.x,y:p.y,R:170,life:.7,max:.7,col:'#ffd24a'});G.flash=.4}
const AUTOJOB={espadachim:'paladino',mago:'feiticeiro',arqueiro:'patrulheiro',novico:'sacerdote',lanceiro:'dragao',duelista:'real'};
let jobTimer=null;
function jobCountdown(){if(jobTimer)clearInterval(jobTimer);let n=8;const tick=()=>{if(!G||G.modal!=='job'||!save.autoGame){clearInterval(jobTimer);jobTimer=null;if(G&&G.modal==='job')$('lvls').textContent='Escolha sua nova classe';return}
  if(n<=0){clearInterval(jobTimer);jobTimer=null;applyJob(AUTOJOB[G.p.cls]);$('lvl').classList.remove('on');G.modal=null;processQueue();return}
  $('lvls').textContent='Escolha sua nova classe · automático em '+n+'s';n--};tick();jobTimer=setInterval(tick,1000)}
// ----- menu -----
function showMenu(){
 hideAll();for(const b of['pb','sb','db','mb','ab','gb'])$(b).style.display='none';G=null;
 if(save.map>save.maxMap)save.map=0;
 $('maps').innerHTML=MAPS.map((m,i)=>`<button data-m="${i}" class="${i===save.map?'on':''}" ${i>save.maxMap?'disabled':''}>${m.nome}<small>${i>save.maxMap?'Bloqueado':i?'Dificuldade x'+m.mult:'Normal'}</small></button>`).join('');
 const cl=$('classes');cl.innerHTML=Object.entries(CLASSES).map(([k,c])=>`<button class="card solo" data-c="${k}" style="--cc:${c.cor}"><canvas width="108" height="128" data-i="${k}"></canvas><span><b>${c.nome}</b><small>${c.desc}</small><small>HP ${c.hp} · ${CLASS_SK[k].length} magias · ${BOSSES.length} chefes</small></span><i class="play">Jogar</i></button>`).join('');
 cl.querySelectorAll('canvas').forEach(c=>heroPortrait(c,c.dataset.i,null,1.25));
 $('mgold').textContent=save.gold+' de ouro';
 const nxt=save.maxMap<MAPS.length-1?' · Derrote o '+BOSSES[BUNLOCK].nome+' para liberar o próximo mapa':'';
 $('mbest').textContent='Melhor tempo: '+fmt(save.best)+(save.vit?' · Vitórias: '+save.vit:'')+nxt;
 const rs=loadRunSnap(),cb=$('bcontrun');if(rs){cb.style.display='';cb.innerHTML='Continuar partida<small>'+CLASSES[rs.p.cls].nome+' · Nv '+rs.p.lv+' · '+fmt(rs.t)+' · '+MAPS[rs.map].nome+'</small>';cb.onclick=()=>resumeRun(rs)}else cb.style.display='none';
 $('menu').classList.add('on');
}
$('maps').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;save.map=+b.dataset.m;persist();showMenu()});
$('classes').addEventListener('click',e=>{const b=e.target.closest('button');if(b)newRun(b.dataset.c)});

// ----- shop -----
function drawShop(){
 $('sgold').textContent=fmtN(save.gold)+' de ouro';
 $('shopl').innerHTML=SHOP.map(s=>{const l=save.up[s.id]||0,c=s.custo(l);return`<div class="shopi"><img alt="" src="${icon(s.ic).url}"><div><b>${s.nome}</b><span class="tag">Nv ${l}</span><small>${s.desc}</small><small class="nx">${s.val(l)} <i>→ ${s.val(l+1)}</i></small></div><button data-s="${s.id}" class="${save.gold<c?'':'pri'}" ${save.gold<c?'disabled':''}>${fmtN(c)}<small>ouro</small></button></div>`}).join('');
}
function showShop(){drawShop();hideAll();$('shop').classList.add('on')}
$('bshop').onclick=showShop;$('bshopx').onclick=showMenu;
$('shopl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const s=SHOP.find(x=>x.id===b.dataset.s),l=save.up[s.id]||0,c=s.custo(l);if(save.gold>=c){save.gold-=c;save.up[s.id]=l+1;persist();sfx('coin');drawShop()}});

// ----- equipment -----
function totalsLine(T){return Object.keys(T).map(k=>STATS[k].n+' +'+(k==='reg'?(+T[k]).toFixed(1):T[k])+STATS[k].u).join(' · ')}
function showEquip(){
 $('eslots').innerHTML=Object.entries(SLOTS).map(([sl,n])=>{const it=findIt(save.eq[sl]);if(!it)return`<div class="slot">${n}<br><small>vazio</small></div>`;const R=RARS[it.rar];return`<button class="it eqs" style="border-color:${R.c};--rc:${R.c}55" data-u="${sl}"><img alt="" src="${itemIcon(it).url}"><span><b style="color:${R.c}">${esc(it.nome)}${it.ref?' +'+it.ref:''}</b><small>${n} · toque para tirar</small></span></button>`}).join('');
 const T=eqTotals();$('etot').textContent=Object.keys(T).length?'Total: '+totalsLine(T):'Toque num item para equipar. Toque num equipado para tirar.';
 const inv=save.inv.filter(i=>!isEq(i.id)).sort((a,b)=>b.rar-a.rar||b.ref-a.ref);
 $('einv').innerHTML=inv.length?inv.map(i=>itHtml(i,'data-e="'+i.id+'"')).join(''):'<p class="note">Sem itens. Derrote elites (brilho dourado) e chefes para conseguir equipamentos.</p>';
 hideAll();$('equip').classList.add('on');
}
$('equip').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.u){delete save.eq[b.dataset.u];persist();showEquip()}
 else if(b.dataset.e){const it=findIt(+b.dataset.e);let sl=it.slot;if(sl==='acess')sl=!save.eq.acess1?'acess1':!save.eq.acess2?'acess2':'acess1';save.eq[sl]=it.id;persist();sfx('item');showEquip()}});
$('bequip').onclick=showEquip;$('bequipx').onclick=showMenu;

// ----- forge -----
let ftab='ref',fsel=[];
function showForge(msg){
 $('fgold').textContent=save.gold+' de ouro';document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===ftab));
 let items=save.inv.slice().sort((a,b)=>b.rar-a.rar||b.ref-a.ref),help='',go='Selecione',ok=false;
 if(ftab==='ref'){help='Refino: +10% em todos os atributos por nível (máx. +10). Se falhar, você perde só o ouro.';items=items.filter(i=>i.ref<10);
  const it=findIt(fsel[0]);if(it){const c=20*(it.ref+1)*(it.rar+1);go=`Refinar +${it.ref+1} · ${c} ouro · ${REFCH[it.ref]}%`;ok=save.gold>=c}}
 else if(ftab==='fun'){help='Fusão: 3 itens da mesma raridade (não equipados) viram 1 da raridade acima.';items=items.filter(i=>i.rar<3&&!isEq(i.id));
  const sel=fsel.map(findIt).filter(Boolean);go=`Fundir (${sel.length}/3)`;ok=sel.length===3&&sel.every(i=>i.rar===sel[0].rar)}
 else{help='Desmanchar: transforma itens não equipados em ouro.';items=items.filter(i=>!isEq(i.id));
  const sel=fsel.map(findIt).filter(Boolean),v=sel.reduce((a,i)=>a+RARS[i.rar].des*(1+i.ref),0);go=sel.length?`Desmanchar ${sel.length} · +${v} ouro`:'Selecione';ok=sel.length>0}
 $('fhelp').textContent=msg||help;
 $('flist').innerHTML=items.length?items.map(i=>itHtml(i,'data-f="'+i.id+'"',fsel.includes(i.id))).join(''):'<p class="note">Nenhum item disponível aqui.</p>';
 $('fgo').textContent=go;$('fgo').disabled=!ok;hideAll();$('forge').classList.add('on');
}
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){ftab=b.dataset.t;fsel=[];showForge()}});
$('flist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.f)return;const id=+b.dataset.f;
 if(ftab==='ref')fsel=[id];else if(fsel.includes(id))fsel=fsel.filter(x=>x!==id);else if(ftab!=='fun'||fsel.length<3)fsel.push(id);showForge()});
$('fgo').onclick=()=>{
 if(ftab==='ref'){const it=findIt(fsel[0]);if(!it)return;const c=20*(it.ref+1)*(it.rar+1);if(save.gold<c)return;save.gold-=c;let m;
  if(Math.random()*100<REFCH[it.ref]){it.ref++;m='Sucesso! '+it.nome+' agora é +'+it.ref;sfx('item')}else{m='Falhou... o item continua +'+it.ref;sfx('hurt')}persist();if(it.ref>=10)fsel=[];showForge(m);return}
 if(ftab==='fun'){const r=findIt(fsel[0]).rar;save.inv=save.inv.filter(i=>!fsel.includes(i.id));const ni=genItem(r+1);save.inv.push(ni);fsel=[];persist();sfx('evo');showForge('Você forjou: '+ni.nome+' ('+RARS[ni.rar].n+')');return}
 const sel=fsel.map(findIt).filter(Boolean),v=sel.reduce((a,i)=>a+RARS[i.rar].des*(1+i.ref),0);save.gold+=v;save.inv=save.inv.filter(i=>!fsel.includes(i.id));fsel=[];persist();sfx('coin');showForge('+'+v+' de ouro');};
$('bforge').onclick=()=>{fsel=[];showForge()};$('bforgex').onclick=showMenu;

// ----- album -----
function showAlbum(){
 const keys=Object.keys(CARDS),got=keys.filter(k=>cardLv(k)).length;$('acount').textContent=got+'/'+keys.length;
 const T=cardTotals();$('atot').textContent=Object.keys(T).length?'Bônus do álbum: '+totalsLine(T):'Cartas caem raramente de monstros, mais de elites e muito de chefes. Cartas repetidas sobem de nível (1, 3 e 6 cópias).';
 $('alist').innerHTML=keys.map(k=>{const[n,st,v]=CARDS[k],l=cardLv(k),c=save.cards[k]||0;return`<div class="cardx${l?'':' off'}"><canvas width="120" height="120" data-k="${k}"></canvas><b>${l?n:'???'}</b><span>${STATS[st].n} +${v*(l||1)}${STATS[st].u}</span><span>${l?'Nv '+l+(l<3?' · '+c+'/'+CNEED[l+1]:' · MAX'):'não encontrada'}</span></div>`}).join('');
 $('alist').querySelectorAll('canvas').forEach(c=>monPortrait(c,c.dataset.k,c.dataset.k==='rei'?'#7fe06a':c.dataset.k==='drag'?'#e0483a':null));
 hideAll();$('albumo').classList.add('on');
}
$('balbum').onclick=showAlbum;$('balbumx').onclick=showMenu;

// ----- pets -----
function showPets(){
 $('pgold').textContent=save.gold+' de ouro';
 $('plist').innerHTML=Object.entries(PETS).map(([k,P])=>{const own=save.pets[k],on=save.pet===k;return`<div class="pet"><canvas width="104" height="104" data-k="${k}"></canvas><div><b>${P.nome}</b><small>${P.desc}</small></div>${own?`<button data-pe="${k}" class="${on?'on':''}">${on?'Com você':'Levar'}</button>`:`<button data-pb="${k}" class="pri" ${save.gold<P.custo?'disabled':''}>${P.custo} ouro</button>`}</div>`}).join('');
 $('plist').querySelectorAll('canvas').forEach(c=>monPortrait(c,'p_'+c.dataset.k,null));
 hideAll();$('petso').classList.add('on');
}
$('plist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.pb){const P=PETS[b.dataset.pb];if(save.gold>=P.custo){save.gold-=P.custo;save.pets[b.dataset.pb]=true;save.pet=b.dataset.pb;persist();sfx('item')}}
 else if(b.dataset.pe){save.pet=save.pet===b.dataset.pe?null:b.dataset.pe;persist()}showPets()});
$('bpets').onclick=showPets;$('bpetsx').onclick=showMenu;

// ----- pause / end -----
function buildHtml(){const p=G.p;return'<div class="build">'+Object.entries(p.weapons).map(([k,w])=>`<span><img alt="" src="${icon('sk:'+k).url}">${wName(k)} ${w.evo?'★':w.lv}</span>`).join('')+Object.entries(p.passives).map(([k,l])=>`<span><img alt="" src="${icon('ps:'+k).url}">${PASSIVES[k].nome} ${l}</span>`).join('')+'</div>'}
function dmgHtml(){const ent=Object.entries(G.dmgBy).sort((a,b)=>b[1]-a[1]);if(!ent.length)return'';const mx=ent[0][1];
 return'<h3>Dano por habilidade</h3>'+ent.map(([k,v])=>`<div class="dl"><span>${wName(k)}</span><span>${fmtN(v)} · ${fmtN(v/Math.max(1,G.t))}/s</span></div><div class="bar"><i style="width:${v/mx*100}%;background:${wCol(k)}"></i></div>`).join('')}
function statusHtml(){const p=G.p,rows=[['Dano',Math.round(p.dmgMul*100)+'%'],['Recarga',Math.round(p.cdMul*100)+'%'],['Crítico',Math.round(p.crit*100)+'%'],['Velocidade',Math.round(p.spd*p.spdMul)],['Dano crítico',Math.round((p.critD||2)*100)+'%'],['Armadura',p.armor],['Defesa',Math.round((p.dr||0)*100)+'%'],['Regeneração',p.regen.toFixed(1)+'/s'],['Coleta',Math.round(p.magMul*100)+'%'],['Experiência',Math.round(p.xpMul*100)+'%']];
 return'<h3>Status</h3><div class="grid tight">'+rows.map(r=>`<div class="stat"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')+'</div>'}
function togglePause(){
 if(!G||G.over||G.modal)return;G.paused=!G.paused;
 if(G.paused){const p=G.p;storeRun();$('bgfx').textContent='Gráficos: '+(LOW?'leves':'completos');$('pinfo').innerHTML=`<div class="stat"><span>Mapa</span><b>${MAPS[G.map].nome}</b></div><div class="stat"><span>Tempo</span><b>${fmt(G.t)}</b></div><div class="stat"><span>Vida</span><b>${Math.ceil(p.hp)}/${p.maxHp}</b></div>`+statusHtml()+'<h3>Habilidades</h3>'+buildHtml()+dmgHtml();$('pause').classList.add('on')}
 else $('pause').classList.remove('on');
}
$('pb').onclick=togglePause;$('bres').onclick=togglePause;
$('bgfx').onclick=()=>{LOW=!LOW;save.lowfx=LOW;persist();$('bgfx').textContent='Gráficos: '+(LOW?'leves':'completos')};
$('bquit').onclick=()=>{$('pause').classList.remove('on');G.paused=false;endRun()};
$('bcont').onclick=()=>{$('win').classList.remove('on');G.endless=true;G.nextBoss=G.t+60;G.modal=null;banner('Modo infinito!')};
$('bstop').onclick=()=>{$('win').classList.remove('on');G.modal=null;endRun()};
function endRun(){
 if(!G||G.over)return;G.over=true;clearRun();const win=G.won,M=MAPS[G.map];
 const earned=Math.round((G.gold+Math.floor(G.kills/40))*(1+upv('ouro')+G.p.goldMul)*(win?1.5:1)*(1+(M.loot-1)*.5));
 for(const it of G.loot)save.inv.push(it);for(const c of G.cards)save.cards[c]=(save.cards[c]||0)+1;save.gold+=earned;save.best=Math.max(save.best,G.t);if(win)save.vit++;persist();
 $('endt').textContent=win?(G.endless?'Fim do modo infinito':'Vitória!'):'Você caiu...';
 $('endi').innerHTML=`<div class="stat"><span>Mapa</span><b>${M.nome}</b></div><div class="stat"><span>Tempo</span><b>${fmt(G.t)}</b></div><div class="stat"><span>Nível</span><b>${G.p.lv}</b></div><div class="stat"><span>Abates</span><b>${G.kills}</b></div><div class="stat"><span>Ouro ganho</span><b class="gold">+${earned}</b></div>`+
  (G.cards.length?'<h3>Cartas</h3><div class="build">'+G.cards.map(c=>'<span>Carta '+CARDS[c][0]+'</span>').join('')+'</div>':'')+(G.loot.length?'<h3>Itens encontrados</h3>'+G.loot.map(i=>itHtml(i)).join(''):'')+dmgHtml()+'<h3>Habilidades</h3>'+buildHtml();
 $('lvl').classList.remove('on');for(const b of['pb','sb','db','mb','ab','gb'])$(b).style.display='none';$('end').classList.add('on');
}
$('bmenu').onclick=showMenu;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.over){storeRun();if(!G.paused&&!G.modal)togglePause()}});
addEventListener('pagehide',()=>{if(G&&!G.over)storeRun()});

// ================= LOOP =================
let last=performance.now(),storeT=0;const FT={acc:0,n:0,bad:0};
function loop(now){const raw=(now-last)/1000,dt=Math.min(.05,raw);last=now;
 if(G&&!G.paused&&!G.modal&&!G.over){update(dt);if(save.spd2&&!G.modal&&!G.over)update(dt);
  if(raw<.2){FT.acc+=raw;FT.n++;FT.q=(FT.q||0)+raw;FT.qn=(FT.qn||0)+1;if(FT.qn>=30){const qa=FT.q/FT.qn;FT.q=0;FT.qn=0;if(qa>1/48)PQ=Math.max(.3,PQ-.12);else if(qa<1/57)PQ=Math.min(1,PQ+.04)}if(FT.n>=90){const avg=FT.acc/FT.n;FT.acc=0;FT.n=0;if(avg>1/34){if(++FT.bad>=3&&!LOW){LOW=true;save.lowfx=true;persist();banner('Modo leve ativado')}}else FT.bad=0}}
  if((storeT+=raw)>4){storeT=0;storeRun()}}
 render(dt);requestAnimationFrame(loop)}
resize();showMenu();
{const hot=window.claude&&window.claude.hot;try{if(hot&&hot.snapshot)hot.snapshot(()=>({run:snapRun()}));if(hot&&hot.ready)hot.ready(d=>{if(d&&d.run&&d.run.v===1&&!G)resumeRun(d.run)})}catch(e){}}
if(document.fonts&&document.fonts.load)document.fonts.load('20px "Lilita One"').then(()=>{if(!G)showMenu()}).catch(()=>{});
if(typeof Image!=='undefined')rbsLoad(()=>{if(!G)showMenu()});
requestAnimationFrame(loop);
