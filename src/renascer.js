// ================= REBIRTH =================
// save.ren = {class:{n: stars (rebirths), mx: highest level given up, t:{talent: level}, o:{origin: level}, st: attribute points given}} (origens.js). The free points are always worked out from n and t.
// Hooks are function declarations on purpose: files loaded before this one may name them.
const RNP=5,RNLV=45;// points per star · level of the first rebirth
const RNT=[[1,'Renascido','#ffd24a'],[3,'Veterano dos Astros','#8fdcff'],[5,'Lenda Estelar','#ffb84a'],[10,'Imortal de Yngvar','#e0b0ff'],[15,'Arauto das Eras','#6fffc8'],[25,'Semideus de Yngvar','#ff8a4a'],[40,'Origem de Tudo','#f4f0ff']];
const RNB={a:['Ataque','#ff7a5a','ps:forca'],d:['Defesa','#6fb4ff','ps:armadura'],f:['Fortuna','#ffd24a','x:ouro']};
const rnP=v=>(v*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
const rnFio=l=>.25*Math.log(1+l*.12),rnCou=l=>.3*Math.log(1+l*.12),rnOur=l=>.5*Math.log(1+l*.12);
// b branch · m levels (0 = no end) · c points per level · g points needed in the branch before it opens · v what a level gives
const RNK={
 fio:{b:'a',n:'Fio da Estrela',ic:'ps:forca',m:0,c:1,g:0,v:l=>'+'+rnP(rnFio(l))+' de dano'},
 arsenal:{b:'a',n:'Arsenal Desperto',ic:'x:magia',m:2,c:2,g:1,v:l=>'Começa a partida com '+(l+1)+' magias'},
 cedo:{b:'a',n:'Despertar Cedo',ic:'x:heroi',m:2,c:2,g:1,v:l=>'Evolui nos níveis '+rnLvs(l).join(', ').replace(/, (\d+)$/,' e $1')},
 pronto:{b:'a',n:'Fôlego de Caça',ic:'x:caveira',m:2,c:2,g:3,v:l=>'Chefe perto: todas as magias ficam prontas, até a final'+(l>1?'. De novo ao romper a guarda':'')},
 couro:{b:'d',n:'Coração Antigo',ic:'ps:vitalidade',m:0,c:1,g:0,v:l=>'+'+rnP(rnCou(l))+' de vida'},
 pele:{b:'d',n:'Pele Celeste',ic:'ps:armadura',m:5,c:1,g:1,v:l=>'-'+l*2+'% de dano recebido'},
 escudo:{b:'d',n:'Muralha do Duelo',ic:'x:escudo',m:2,c:2,g:3,v:l=>'Chefe perto: barreira de '+(l*15+5)+'% da vida por 12s'},
 nova:{b:'d',n:'Segunda Aurora',ic:'x:cura',m:2,c:3,g:5,v:l=>'Levanta mais 1 vez por partida'+(l>1?', e sempre volta com uma barreira':'')},
 ouro:{b:'f',n:'Bolso Sem Fundo',ic:'x:ouro',m:0,c:1,g:0,v:l=>'+'+rnP(rnOur(l))+' de ouro'},
 olho:{b:'f',n:'Olho Treinado',ic:'ps:precisao',m:3,c:1,g:1,v:l=>'+'+l+' para trocar e +'+l+' para descartar opções'},
 largada:{b:'f',n:'Boa Largada',ic:'ps:botas',m:2,c:2,g:1,v:l=>'Começa a partida no nível '+(l*2+1)},
 sorte:{b:'f',n:'Estrela da Sorte',ic:'x:estrela',m:5,c:1,g:3,v:l=>'+'+l*4+'% de sorte e de experiência'},
};
const RN0={n:0,mx:0,t:{}};
function renLimpa(){const S=save.ren;if(!S)return;for(const c in S){const R=S[c];if(!CLASSES[c]||!R||!(R.n>0)){delete S[c];continue}R.n=Math.floor(R.n);R.mx=Math.max(1,R.mx|0);const t={};for(const k in R.t||{})if(RNK[k]&&R.t[k]>0)t[k]=Math.min(RNK[k].m||1e6,Math.floor(R.t[k]));R.t=t;if(rnGasto(R)>R.n*RNP)R.t={}}}
const rnGasto=(R,b)=>{let s=0;for(const k in R.t)if(!b||RNK[k].b===b)s+=R.t[k]*RNK[k].c;return s};
function renDe(cls){const R=save.ren&&save.ren[cls];return R&&R.t?R:RN0}
function renTot(){let n=0;for(const c in save.ren||{})n+=save.ren[c].n;return n}
const rnLivre=cls=>{const R=renDe(cls);return R.n*RNP-rnGasto(R)};
const rnMin=n=>Math.min(100,RNLV+n*5);// level asked for the next rebirth
const rnPode=cls=>!!save.hero[cls]&&save.hero[cls].lv>=rnMin(renDe(cls).n);
const rnA=n=>.3*Math.log(1+n*.3),rnTd=n=>.1*Math.log(1+n*.1);// damage and life: of the class · of the whole account
const rnTier=n=>{let i=0;for(const t of RNT)if(n>=t[0])i++;return i};
const rnTit=n=>{const i=rnTier(n);return i?RNT[i-1][1]:''};
// stars beside the class name (menus) and as plain text (match)
function renEst(cls){const n=renDe(cls).n;return n?`<span class="ren-st" title="${rnTit(n)}">${n<6?'★'.repeat(n):'★'+n}</span>`:''}
function renTx(p){const n=p.ren&&p.ren.n;return n?' ★'+n:''}
function renMx(){let m=0;for(const c in save.ren||{})m=Math.max(m,save.ren[c].mx||0);return m}

// ----- what the stars do -----
// levels of the three evolutions
function rnLvs(l){return[12-l*2,EVL[0]-l*4,EVL[1]-l*7]}
function renNv(p,i){return rnLvs(p.ren&&p.ren.t.cedo||0)[i]}
function renLvs(cls){return rnLvs(renDe(cls).t.cedo||0)}
// last step of mkPlayer: like the cards, everything multiplies what the hero already has
function renHeroi(p,cls){const N=renTot();if(!N)return p;const R=renDe(cls),t=k=>R.t[k]||0,a=(1+rnA(R.n))*(1+rnTd(N));
 p.dmgMul*=a*(1+rnFio(t('fio')));p.maxHpMul*=a*(1+rnCou(t('couro')));p.dr=1-(1-p.dr)*(1-t('pele')*.02);p.goldMul+=(1+upv('ouro')+p.goldMul)*rnOur(t('ouro'));
 p.luck*=1+t('sorte')*.04;p.xpMul*=1+t('sorte')*.04;p.reroll+=t('olho');p.disc+=t('olho');p.revives+=t('nova')?1:0;
 if(R.n)p.ren={n:R.n,t:Object.assign({},R.t)};p.maxHp=Math.round(p.baseHp*p.maxHpMul);p.hp=p.maxHp;return p}
// rough worth of the talents that are not plain numbers, for the power
function renForca(p){const t=p.ren&&p.ren.t;return t?1+((t.arsenal||0)*1.5+(t.cedo||0)*1.5+(t.pronto||0)*1.5+(t.escudo||0)*1.2+(t.nova||0)*2.5+(t.largada||0)+(t.olho||0)*.5)/100:1}
// experience of the hero: three times faster until the level given up, then a little more for each star
function renXp(cls,v){const R=renDe(cls),H=hOf(cls);if(!R.n)return v;const k=1+Math.min(1.5,R.n*.15);let q=-H.xp;for(let l=H.lv;l<R.mx;l++)q+=hNeed(l);if(q<=0)return v*k;return v*3<=q?v*3:q+(v-q/3)*k}
// a new match (never when it is resumed)
function renInicio(){const p=G.p,t=p.ren&&p.ren.t;if(!t)return;
 if(t.arsenal){const F=hLd(p.cls).foco;for(const id of skillPool().filter(k=>!p.weapons[k]).sort((a,b)=>spellScore(p.cls,b,F)-spellScore(p.cls,a,F)).slice(0,Math.min(t.arsenal,WCAP-Object.keys(p.weapons).length)))addWeapon(id)}
 // a challenge that sets the level of the hero by itself keeps it
 if(p.lv===1&&!G.modal&&!G.queue.length)for(let i=0;i<(t.largada||0)*2;i++)gainXp((p.next-p.xp)/p.xpMul+1e-6)}
// every step: the boss talents and the barrier after falling
function renPasso(){const p=G.p,t=p.ren.t,b=G.boss,rv=p.revives+p.fenix;
 if(t.nova>1&&G.rnV>rv&&!p.down)giveBarrier(p.maxHp*.5,8);G.rnV=rv;if(!b||b.dead||b.zz||p.down)return;
 if(!b.rnO&&inView(b)&&Math.hypot(b.x-p.x,b.y-p.y)<330){b.rnO=1;if(t.escudo)giveBarrier(Math.max(p.barrier||0,p.maxHp*(t.escudo*.15+.05)),12);if(t.pronto)rnPronto()}
 if(t.pronto>1){if(b.brk>0){if(!b.rnK){b.rnK=1;rnPronto()}}else b.rnK=0}}
function rnPronto(){const p=G.p;for(const k in p.weapons)p.weapons[k].cd=0;fx('ring',p.x,p.y,120,.5,'#ffe08a');addNum(p.x,p.y-74,'Magias prontas!',false)}

// ----- points -----
const rnAbre=(R,k)=>rnGasto(R,RNK[k].b)>=RNK[k].g;
const rnDa=(cls,k)=>{const R=renDe(cls),K=RNK[k],l=R.t[k]||0;return R.n>0&&rnLivre(cls)>=K.c&&(!K.m||l<K.m)&&rnAbre(R,k)};
// value of the next level per point, by the style of play
const RNW={dano:{a:1.1,d:.75,f:.6},critico:{a:1.15,d:.7,f:.6},magia:{a:1.1,d:.75,f:.65},tanque:{a:.7,d:1.4,f:.5},feras:{a:1,d:.85,f:.6},fortuna:{a:.75,d:.6,f:2}};
const rnVale=(k,l)=>({fio:()=>(rnFio(l+1)-rnFio(l))*100,arsenal:()=>2.3-l*.8,cedo:()=>2.4-l*.7,pronto:()=>2.2-l*.8,couro:()=>(rnCou(l+1)-rnCou(l))*80,pele:()=>2.1,escudo:()=>1.8-l*.4,nova:()=>1.9-l*.7,ouro:()=>(rnOur(l+1)-rnOur(l))*42,olho:()=>1.3,largada:()=>1.5,sorte:()=>1.4})[k]();
function renAuto(cls){const R=renDe(cls),W=RNW[hLd(cls).foco]||RNW.dano;let n=0;for(;n<20000;n++){let b=null,bv=0;for(const k in RNK)if(rnDa(cls,k)){const v=rnVale(k,R.t[k]||0)*W[RNK[k].b];if(v>bv){bv=v;b=k}}if(!b)break;R.t[b]=(R.t[b]||0)+1}return n}
// follows the prices of the shop, so it stays the same effort at any moment of the game
const rnPreco=()=>{const v=SHOP.find(s=>s.id==='dmg').custo(save.up.dmg||0)*.5;return Math.round(Math.min(1e9,Math.max(300,v))/10)*10};

// ----- being reborn -----
// power of the class as it would be, without changing anything
function rnProva(cls,f){const H=save.hero[cls],S=save.ren;save.hero[cls]=JSON.parse(JSON.stringify(H));save.ren=JSON.parse(JSON.stringify(S||{}));try{f(save.hero[cls]);return heroPow(cls)}finally{save.hero[cls]=H;if(S)save.ren=S;else delete save.ren}}
const rnMais=cls=>{const S=save.ren||(save.ren={}),R=S[cls]||(S[cls]={n:0,mx:1,t:{}});R.n++;R.mx=Math.max(R.mx,hOf(cls).lv);return R};
const rnZera=(H,n)=>{H.lv=1;H.xp=0;H.pt=rnSt(n||0);for(const k in H.at)H.at[k]=0};// the points of the stars stay
function renFaz(cls){if(!rnPode(cls))return false;hatTick();const H=hOf(cls),R=rnMais(cls);rnZera(H,R.n);R.st=rnSt(R.n);persist();return true}

// ----- screens -----
let rnC=null,rnV=null,rnM='';
const rnProntas=()=>Object.keys(CLASSES).filter(rnPode);
function showRen(cls,volta){if(cls)rnC=cls;if(volta!==undefined)rnV=volta;if(!CLASSES[rnC])rnC=save.sel;const c=rnC,C=CLASSES[c],R=renDe(c),H=hOf(c),n=R.n,q=rnMin(n),ok=rnPode(c),N=renTot(),lv=rnLivre(c),pr=rnPreco(),gs=rnGasto(R),tr=rnTier(n);
 let h='<div class="ren-f">'+Object.keys(CLASSES).map(k=>{const s=renDe(k).n;return`<button data-rc="${k}" class="${k===c?'on':''}" aria-label="${CLASSES[k].nome}">${img('cls:'+k)}<i>${s?'★'+s:'Nv '+(save.hero[k]?save.hero[k].lv:1)}</i>${rnPode(k)?'<span class="bdg">!</span>':''}</button>`}).join('')+'</div>';
 h+=(rnM?`<p class="ren-m">${rnM}</p>`:'')+`<div class="ren-t" style="--c:${tr?RNT[tr-1][2]:C.cor}"><canvas data-p="hero:${c}:"></canvas><div><b>${C.nome}</b><span class="ren-st">${n?n<11?'★'.repeat(n):'★ '+n:'☆'}</span><small>${n?rnTit(n):'Ainda não renasceu'}</small>${pbar(H.lv/q,ok?'g':'b')}<small>${ok?'<span class="up">Pronto para renascer</span>':`Nível ${H.lv} de ${q} para renascer`}</small></div></div>`;
 h+=`<button class="pri ren-go" data-rg="1" ${ok?'':'disabled'}>${ok?'Ver como fica se renascer':'Renasce no nível '+q}</button>`;
 h+=`<div class="ren-b"><p><span>${C.nome}</span><b>+${rnP(rnA(n))} de dano e vida</b></p><p><span>Todas as classes · ★${N} na conta</span><b>+${rnP(rnTd(N))} de dano e vida</b></p><p><span>Pontos de status que não se perdem</span><b>+${fmtN(rnSt(n))}</b></p>${n?`<p><span>Experiência do herói</span><b>${H.lv<R.mx?'3x até o nível '+R.mx:'+'+Math.round(Math.min(1.5,n*.15)*100)+'%'}</b></p>`:''}</div>`;
 h+=ogHtml(c);
 h+=`<h3>Talentos ${n?`<span class="ren-pt">${lv} ${lv===1?'ponto livre':'pontos livres'}</span>`:''}</h3>${n?'':`<p class="sub">Cada renascimento dá ${RNP} pontos para gastar aqui.</p>`}<div class="ren-w">`;
 for(const b in RNB){const B=RNB[b],g=rnGasto(R,b);h+=`<section style="--c:${B[1]}"><h4>${img(B[2])}${B[0]}<i>${g}</i></h4>`;
  for(const k in RNK){const K=RNK[k];if(K.b!==b)continue;const l=R.t[k]||0,mx=K.m&&l>=K.m,ab=rnAbre(R,k),da=rnDa(c,k);
   h+=`<div class="ren-k${l?' on':''}${ab?'':' lk'}">${img(K.ic)}<div><b>${K.n}<em>${l}${K.m?'/'+K.m:''}</em></b><small>${l?K.v(l):K.v(1)}</small>${l&&!mx?`<small class="nx">Próximo: ${K.v(l+1)}</small>`:''}${ab?'':`<small class="dn">Abre com ${K.g} ${K.g>1?'pontos':'ponto'} em ${B[0]}</small>`}</div>${mx?'<span class="ren-mx">Máximo</span>':`<button data-rk="${k}" class="${da?'pri':''}" ${da?'':'disabled'} aria-label="Melhorar ${K.n}">+<small>${K.c} pt</small></button>`}</div>`}
  h+='</section>'}
 h+=`</div><div class="row"><button class="sm" data-ra="1" ${ogLivre(c)>0||Object.keys(RNK).some(k=>rnDa(c,k))?'':'disabled'}>Distribuir sozinho</button><button class="sm" data-rz="1" ${(gs||ogSoma(ogDe(c)))&&save.gold>=pr?'':'disabled'}>Devolver tudo<br><small>${fmtN(pr)} ouro</small></button></div>`;
 h+='<h3>Enfeites</h3><div class="ren-e">'+RNT.map(([k,t],i)=>`<div class="${n>=k?'on':''}"><canvas data-p="hero:${c}:" data-rn="${k}"></canvas><b>${k} ${k>1?'estrelas':'estrela'}</b><small>${t}</small></div>`).join('')+'</div><p class="note">O enfeite aparece no herói dentro da partida, na vila e para o seu amigo.</p>';rnM='';
 mdTela('Renascer',h,rnClique,{volta:rnV||showModos,cur:N?'★ '+N:''})}
function rnClique(b){const D=b.dataset,c=rnC,R=renDe(c);
 if(D.rc){sfx('coin');return showRen(D.rc)}
 if(D.rg)return showRenConf();
 if(D.ro){const w=ogPw(ogDe(c)[D.ro]||0);if(!ogDa(c,D.ro))return;const l=ogDe(c)[D.ro],O=ORG[D.ro];rnM=ogPw(l)>w?`Poder desperto: ${O.pw[0]}! ${O.pw[ogPw(l)]}.`:`Origem de ${O.n}, nível ${l}: ${O.d(l)}.`;sfx(ogPw(l)>w?'evo':'gem')}
 else if(D.rk){if(!rnDa(c,D.rk))return;R.t[D.rk]=(R.t[D.rk]||0)+1;sfx('gem')}
 else if(D.ra){const a=heroPow(c),n=renAuto(c)+ogAuto(c);rnM=n?'Pontos e origens no estilo '+FOCO[hLd(c).foco].n+'. Poder +'+fmtN(Math.max(0,heroPow(c)-a))+'.':'';sfx('evo')}
 else if(D.rz){const p=rnPreco();if(save.gold<p||!rnGasto(R)&&!ogSoma(ogDe(c)))return;save.gold-=p;R.t={};R.o={};rnM='Pontos e origens devolvidos. Escolha de novo.';sfx('coin')}
 else return;
 persist();showRen()}
function showRenConf(){const c=rnC;if(!rnPode(c))return showRen();const C=CLASSES[c],H=hOf(c),R=renDe(c),n=R.n,N=renTot(),pt=Object.values(H.at).reduce((a,b)=>a+b,0)+H.pt;
 const p0=heroPow(c),p1=rnProva(c,h=>{rnMais(c);rnZera(h,n+1);autoAttr(c);renAuto(c);ogAuto(c)}),p2=rnProva(c,h=>{rnMais(c);h.pt+=rnSt(n+1)-rnSt(n);autoAttr(c);renAuto(c);ogAuto(c)}),pc=v=>(v>=p0?'+':'-')+Math.abs(Math.round((v/p0-1)*100))+'%',nt=RNT.find(t=>t[0]===n+1);
 mdTela('Renascer?',`<div class="ren-t" style="--c:${C.cor}"><canvas data-p="hero:${c}:" data-rn="${n+1}"></canvas><div><b>${C.nome}</b><span class="ren-st">★ ${n} → ★ ${n+1}</span><small>${nt?'Novo título: '+nt[1]:rnTit(n+1)}</small></div></div>
 <div class="ren-p"><div><small>Poder agora</small><b>${fmtN(p0)}</b><i>Nível ${H.lv}</i></div><div class="dn"><small>Logo depois</small><b>${fmtN(p1)}</b><i>Nível 1 · ${pc(p1)}</i></div><div class="up"><small>De volta ao nível</small><b>${fmtN(p2)}</b><i>Nível ${H.lv} · ${pc(p2)}</i></div></div>
 <div class="ren-l r"><h4>Volta ao começo</h4><p>Nível do ${C.nome}: ${H.lv} → 1</p><p>${fmtN(pt)} pontos de status → ${fmtN(rnSt(n+1))}</p></div>
 <div class="ren-l k"><h4>Fica como está</h4><p>Itens, cartas e conjuntos · Loja e magias · Pets · Lugares e dificuldades · Ouro e pó · As outras classes${n?' · Talentos e origens':''}</p></div>
 <div class="ren-l g"><h4>Você ganha</h4><p>★ ${C.nome}: +${rnP(rnA(n))} → <b>+${rnP(rnA(n+1))}</b> de dano e vida</p><p>★ Todas as classes: +${rnP(rnTd(N))} → <b>+${rnP(rnTd(N+1))}</b> de dano e vida</p><p><b>1 origem</b> para escolher entre 8, que multiplica os status</p><p><b>+${rnSt(n+1)-rnSt(n)} pontos de status</b> que não se perdem mais</p><p><b>${RNP} pontos</b> de talento</p><p>Experiência do herói: <b>3x</b> até voltar ao nível ${Math.max(R.mx,H.lv)}</p>${nt?'<p>Um enfeite novo no herói</p>':''}</div>
 <div class="row"><button class="pri" data-rs="1">Renascer agora</button><button data-rn="1">Ainda não</button></div><p class="note">Não dá para desfazer. O próximo renascimento será no nível ${rnMin(n+1)}. O poder mostrado já conta pontos, talentos e origens distribuídos sozinhos.</p>`,
 b=>{if(b.dataset.rs){if(renFaz(c)){rnM=C.nome+' renasceu! Escolha uma origem e gaste os '+rnLivre(c)+' pontos de talento.';sfx('evo');showRen();$('mdo').scrollTop=0;$('mdb').parentNode.scrollTop=0;const t=$('mdb').querySelector('.ren-t');if(t)t.classList.add('nova')}}else showRen()},{volta:()=>showRen()})}
// shortcut in the character screen, and the line at the end of a match
function renAt(cls){const ok=rnPode(cls),R=renDe(cls),l=rnLivre(cls),o=ogLivre(cls),q=rnMin(R.n);return`<button class="ren-a${ok?' ok':''}" data-ren="1">${img('x:estrela')}<span><b>Renascer ${renEst(cls)}</b><small>${ok?'Pronto! Veja o que muda':o>0?o+(o>1?' origens':' origem')+' para escolher':l?l+(l>1?' pontos':' ponto')+' de talento para gastar':'No nível '+q+' o herói recomeça mais forte'}</small></span>${ok||l||o>0?'<span class="bdg">!</span>':''}</button>`}
function renFim(cls){return rnPode(cls)?`<p class="sub gold">${CLASSES[cls].nome} já pode renascer: veja em Desafios!</p>`:''}
$('cbody').addEventListener('click',e=>{if(e.target.closest('[data-ren]')){e.stopImmediatePropagation();showRen(save.sel,()=>showChar('at'))}});
MODOS.push({id:'renascer',n:'Renascer',ic:'sk:anjo',ord:1,d:()=>{const l=rnProntas();return l.length?(l.length>1?l.length+' classes prontas':CLASSES[l[0]].nome+' está pronto')+' para recomeçar mais forte':'Volte ao nível 1 e fique mais forte para sempre'},badge:()=>Object.keys(CLASSES).filter(c=>rnPode(c)||rnLivre(c)>0||ogLivre(c)>0).length||'',abre(){const l=rnProntas();showRen(l.length&&!l.includes(save.sel)?l[0]:save.sel,null)}});

// ----- achievements -----
{const g=(ouro,po,item)=>({ouro,po,item}),V=()=>Object.values(save.ren||{});
 fam('Heróis','ren','Nova Aurora','Renasça # vezes','x:estrela',renTot,[1,5,15,40],[g(60000,1500,3),g(250000,4000,4),g(1000000,12000,4),g(5000000,40000,4)]);
 fam('Heróis','renc','Coração Eterno','Junte # estrelas em uma só classe','x:infinito',()=>Math.max(0,...V().map(r=>r.n)),[3,5,10],[g(150000,3000,4),g(500000,8000,4),g(3000000,25000,4)]);
 fam('Heróis','rend','Céu Estrelado','Renasça com # classes diferentes','x:heroi',()=>V().length,[2,4,8],[g(150000,3000,4),g(600000,9000,4),g(4000000,30000,4)])}

// ----- the ornament: 1 star floating by the shoulder · 3 stars and a mark on the floor · golden wings · great wings and a crown of light ·
// the same in the colours of the aurora · two pairs of wings of fire · two pairs of white wings, seven stars and two crowns -----
const RNW2={4:['#d8b4ff'],5:['#6fffc8'],6:['#ffb03a','#ff5a3a'],7:['#ffffff','#b8d8ff']};
const rnStar=c=>ftex('rnS'+c,40,40,g=>{g.translate(20,20);const p=(r,k)=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*k:r;g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}g.closePath()};g.lineJoin='round';p(17,.5);g.fillStyle='#5a2c00';g.strokeStyle='#5a2c00';g.lineWidth=4;g.stroke();const r=g.createLinearGradient(0,-16,0,14);r.addColorStop(0,'#ffffff');r.addColorStop(.45,c);r.addColorStop(1,darken(c,.25));p(16,.5);g.fillStyle=r;g.fill()});
const rnWing=(c,n)=>ftex('rnW'+c+n,128,128,g=>{const P=t=>{const u=1-t;return[u*u*8+2*u*t*14+t*t*60,u*u*88+2*u*t*26+t*t*24]},F=(x,y,a,L,w,c1,c2)=>{g.save();g.translate(x,y);g.rotate(a);const q=g.createLinearGradient(0,0,L,0);q.addColorStop(0,c1);q.addColorStop(1,c2);g.fillStyle=q;g.strokeStyle=darken(c,.5);g.lineWidth=1.8;g.beginPath();g.moveTo(0,-w*.5);g.quadraticCurveTo(L*.7,-w,L,0);g.quadraticCurveTo(L*.75,w*.9,0,w*.5);g.closePath();g.fill();g.stroke();g.restore()};
 for(let i=0;i<=n;i++){const t=i/n,[x,y]=P(t);F(x,y,1.45-t*1.75,40+t*26,8,darken(c,.12),lighten(c,.45))}
 for(let i=0;i<=n;i++){const t=i/n,[x,y]=P(t);F(x,y,1.35-t*1.65,22+t*15,7,c,'#ffffff')}
 g.lineCap='round';for(const[k,w]of[[darken(c,.5),10],[lighten(c,.55),6.5]]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();for(let i=0;i<=12;i++){const q=P(i/12);g[i?'lineTo':'moveTo'](q[0],q[1])}g.stroke()}});
const rnHalo=c=>ftex('rnH'+c,96,48,g=>{g.translate(48,30);g.scale(1,.36);for(const[q,w,a]of[[c,13,.28],[c,7,.95],['#ffffff',2.4,1]]){g.strokeStyle=rgba(q,a);g.lineWidth=w;g.beginPath();g.arc(0,0,32,0,7);g.stroke()}g.fillStyle='#ffffff';for(let i=0;i<5;i++){const x=-32+i*16,y=-Math.sqrt(Math.max(0,1024-x*x))*.2;g.beginPath();g.moveTo(x-4,y);g.lineTo(x,y-(i===2?46:30));g.lineTo(x+4,y);g.fill()}});
const rnFloor=c=>circT('rn'+c,c,g=>{cir(g,226);poly(g,5,226,2);cir(g,86)});
// drawn around the feet at 0,0 · f = 1 in front of the hero
function renOrn(n,T,f,hh,big,mx,oc){const t=rnTier(n);if(!t)return;const c=RNT[t-1][2],so=MG===2;
 if(!f){if(t>1&&!so){add(1);flo(rnFloor(c),0,0,t>2?31:27,t>2?.5:.42,-T*.5,.38);add(0)}
  if(t>2&&!so){const W2=RNW2[t]||['#ffc44a'],S=Math.min(mx||99,(t>5?76:t>3?68:56)*(big?1.36:1)),k=.93+Math.sin(T*2.4)*.07;ctx.imageSmoothingEnabled=true;ctx.globalAlpha=t>3?.95:.9;for(let q=W2.length-1;q>=0;q--){const w=rnWing(W2[q],t>3?8:6),z=q?S*.82:S;for(const s of[1,-1]){ctx.save();ctx.translate(s*4,q?-16:-24);ctx.scale(s*(q?.93+Math.sin(T*2.4-.9)*.09:k),1);if(q)ctx.rotate(.62);ctx.drawImage(w,-z*.0625,-z*.69,z,z);ctx.restore()}}ctx.globalAlpha=1;if(!LOW){add(1);glow(0,-28,t>3?52:40,c,.32);add(0)}}}
 else if(t>3&&!so){ctx.imageSmoothingEnabled=true;ctx.drawImage(rnHalo(t===5?'#8fffd8':t===6?'#ff9a4a':'#ffd86a'),-16,-(hh||66)-13+Math.sin(T*2)*1.5,32,16);if(t>6)ctx.drawImage(rnHalo('#bfe0ff'),-11,-(hh||66)-21+Math.sin(T*2+.6)*1.5,22,11)}
 if(t<2){if(f){const x=24*(big?1.4:1),y=-50+Math.sin(T*2.2)*3,s=13;if(!LOW&&!so){add(1);glow(x,y,13,c,.6+Math.sin(T*3)*.2);add(0)}ctx.imageSmoothingEnabled=true;ctx.drawImage(rnStar(oc||c),x-s/2,y-s/2,s,s)}return}
 const m=t>6?7:t>3?5:3,im=rnStar(oc||(t===2?'#9fe4ff':t>3?'#f0c8ff':'#ffd24a')),R=28*(big?1.25:1);for(let i=0;i<m;i++){const a=T*1.5+i*TAU/m,z=Math.sin(a);if((z>0)!==!!f)continue;const x=Math.cos(a)*R,y=-20+z*8,s=12+z*2;if(!LOW&&!so){add(1);glow(x,y,s*1.1,c,.6);add(0)}ctx.imageSmoothingEnabled=true;ctx.drawImage(im,x-s/2,y-s/2,s,s)}}
function renAura(p,y,f){const n=p.ren&&p.ren.n;if(!n)return;const T=G?G.t:performance.now()/1000;const ar=p.urso>0,d=f&&n>9?SPR[ar?'arvore':p.al?nVis(p):heroVis(p.cls||save.sel,p.job,p.jt)]:null;ctx.save();ctx.translate(p.x,y);renOrn(n,T,f,d&&(d.top||d.h)*PX*(ar?arvK():1),p.jt>2,0,p.ren.c);ctx.restore();ctx.globalAlpha=1}
// the same on the portraits of the menus: s = device pixels per art pixel
function renRetrato(c,id,x,y,s,t,f){const n=c.dataset.rn!=null?+c.dataset.rn:renDe(id).n;if(!n)return;ctx.save();ctx.translate(x,y);ctx.scale(s/PX,s/PX);const d=SPR[heroVis(id,'')];const oc=ogMaior(renDe(id).o);renOrn(n,t,f,d&&(d.top||d.h)*PX,0,x/(s/PX)-4,oc&&ORG[oc].c);ctx.restore();ctx.globalAlpha=1}
renLimpa();
