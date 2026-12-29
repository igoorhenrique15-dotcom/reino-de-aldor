// ================= BUILD GUIDE =================
// Teaches one build per path of each class, plus one for beginners. Only the choices live here (which cards, sets and spells);
// every number, name, effect and place shown comes from the live tables, so the guide stays right after a rebalance.
// n name · i idea · q what it is good for · f focus · cj sets [set, pieces] · ca cards in the order of SLOTS · uq mythic effects · sk spells
// pq: why it works. {c:card} {j:set} {s:spell} {b:combo} {u:mythic} {e:evolution} turn into names, and each one must be part of the build (guErros checks it)
const GUIA={
 cruzado:{n:'Bastião de Luz',i:'Fique no meio da horda: a barreira segura os golpes e, enquanto ela dura, você bate mais forte.',q:['Aguenta muito','Hordas'],f:'critico',t:1,tw:'As barreiras já seguram os golpes. Falta dano, e ele ainda dá críticos.',cj:[['juramento',6],['muralha',2]],ca:'b_shogun b_golem b_ofanim b_golemraio b_espantalho b_gigante b_serafim b_esfinge',uq:['barreira','fenix'],sk:['martelo','golpe','ira','espadas','circulo','barreira'],
  pq:['{c:b_golem} e {s:barreira} levantam barreiras. Com barreira, o {j:juramento} completo dá dano extra.','O combo {b:golens} corta o dano que você leva quando há muitos monstros em volta.','{c:b_serafim} cura sem parar e levanta você uma vez por partida.']},
 templario:{n:'Contragolpe Sagrado',i:'Cada golpe que você leva vira dano. Ande pela horda e deixe os monstros se arrependerem.',q:['Hordas','Chefes'],f:'critico',t:0,tw:'{c:b_shogun} faz os críticos explodirem: mais críticos, mais explosões.',cj:[['juramento',6],['sombras',2]],ca:'b_shogun b_morte mariposa b_lagarto b_espantalho cao orc b_farao',uq:['furia','barreira'],sk:['martelo','golpe','ira','espadas','escudo','circulo'],
  pq:['{c:b_morte} e o combo {b:vigilia} somam dano por alguns segundos depois de cada golpe recebido.','Matar levanta a barreira do {j:juramento}, e com barreira você bate ainda mais forte.','{c:b_shogun} faz os críticos explodirem em volta.']},
 arcebispo:{n:'Procissão da Luz',i:'A cura nunca para, e de vida cheia você causa mais dano. Boa para quem quer errar sem morrer.',q:['Aguenta muito','Fácil de usar'],f:'magia',t:1,tw:'Cura já sobra nesta build. O que falta é dano.',cj:[['aurora',6],['sagrado',2]],ca:'b_oni b_ente mariposa mumia b_banshee b_gigante b_farao b_loboalfa',uq:['fenix','eco'],sk:['raiosanto','aura','estrelas','orbe','luz','cura'],
  pq:['O círculo do {j:aurora} anda com você, fere e cura.','Com a vida quase cheia, {c:b_oni} aumenta todo o seu dano.','O combo {b:vela} solta pilares de luz que ferem em área e curam.']},
 exorcista:{n:'Alvorada Implacável',i:'Pilares e colunas de luz limpam a tela. Muito forte contra mortos-vivos.',q:['Hordas','Chefes'],f:'dano',t:1,tw:'Dá dano geral e ainda mais dano em chefes.',cj:[['sagrado',6],['aurora',2]],ca:'b_arcanjo guardiao b_ofanim querubim b_espantalho b_hipogrifo b_esfinge b_serafim',uq:['eco','fenix'],sk:['raiosanto','luz','aura','estrelas','anjo','cura'],
  pq:['{c:b_arcanjo} e o combo {b:alvorada} somam a chance de soltar pilares que ferem e curam.','O {j:sagrado} completo derruba 6 colunas de luz de uma vez e cura junto.','Suas magias de luz causam 50% a mais em mortos-vivos.']},
 guardiao:{n:'Alcateia da Raiz',i:'Lobos caçam por você enquanto espinhos furam quem chega perto.',q:['Hordas','Fácil de usar'],f:'magia',t:1,tw:'A casca de árvore já aguenta bem. Aumente o dano.',cj:[['raizes',6],['fera',2]],ca:'b_lobisomem b_ente cogumelo b_hidra b_espantalho b_gigante lobo b_loboalfa',uq:['matilha','fenix'],sk:['espinhos','lobos','tornado','vinhas','folhas','cogumelo'],
  pq:['{c:lobo}, {c:b_loboalfa} e o combo {b:matilha} aumentam o dano dos {s:lobos}.','{c:b_loboalfa} e o combo {b:matilha} trazem um lobo a mais, que nunca vai embora.','O {j:raizes} faz brotar espinhos em volta. {c:b_ente} revida quando você é ferido.']},
 xama:{n:'Céu Partido',i:'Raios que saltam de monstro em monstro. Quanto mais cheia a tela, melhor.',q:['Hordas','Chefes'],f:'magia',t:1,tw:'Área e dano servem para todos os raios e tornados.',cj:[['relampago',6],['raizes',2]],ca:'b_tita b_jugger b_seda b_hidra b_espantalho raiju b_esfinge b_planta',uq:['raio','eco'],sk:['espinhos','tornado','vinhas','folhas','cogumelo','lobos'],
  pq:['{c:b_tita} e o combo {b:tormenta} somam a chance de soltar um raio que salta.','No {j:relampago}, os críticos soltam mais raios e adiantam as suas recargas.','{c:b_seda} e {c:b_planta} fazem chover sobre os grupos sem você fazer nada.']},
 feiticeiro:{n:'Fornalha Viva',i:'Fogo em tudo: explode, queima e passa de um monstro para o outro. Muito dano, pouca defesa.',q:['Hordas','Chefes'],f:'dano',t:0,tw:'Bola de fogo, meteoros e auras crescem com a área.',cj:[['dragao',6],['arcano',2]],ca:'b_demonio b_jugger b_ofanim b_salamandra b_espantalho b_cao b_esfinge b_serafim',uq:['projetil','explosao'],sk:['fogo','raio','buraconegro','lancagelo','corrente','esferas'],
  pq:['{c:b_demonio} espalha parte de cada golpe para quem está perto.','{s:esferas} acerta sem parar, e a cada 25 acertos o {j:dragao} derruba meteoros.','O combo {b:forja} põe fogo nos monstros e faz alguns explodirem ao morrer.']},
 arcanista:{n:'Inverno Arcano',i:'Congela a horda e bate mais forte em quem está congelado. Fique longe: você tem pouca vida.',q:['Hordas','Chefes'],f:'magia',t:0,tw:'Recarga menor é mais magia, e o conjunto Arcano conta magias.',cj:[['arcano',6],['relampago',2]],ca:'b_dragaogelo b_gosmagelo b_bruxagelo b_hidra b_espantalho raiju b_farao b_planta',uq:['eco','gelo'],sk:['fogo','raio','buraconegro','esferas','gelo','lancagelo'],
  pq:['{c:b_bruxagelo} e o combo {b:inverno} congelam os monstros.','{c:b_dragaogelo} e {b:inverno} dão dano extra em quem está lento ou congelado.','A cada 7 magias, o {j:arcano} completo explode nos grupos e adianta as recargas.']},
 lorde:{n:'Colosso das Colinas',i:'O chão treme quando você anda e quando você apanha. Entre na horda e não saia.',q:['Aguenta muito','Hordas'],f:'critico',t:1,tw:'A onda do conjunto da Muralha fica mais forte com mais vida.',cj:[['muralha',6],['sombras',2]],ca:'b_oni b_golem mariposa b_troll b_espantalho b_gigante orc b_farao',uq:['fenix','furia'],sk:['espada','redemoinho','machado','impacto','salto','grito'],
  pq:['Ao apanhar, o {j:muralha} solta uma onda que fere e atordoa.','{c:b_golem} e o próprio {j:muralha} levantam barreiras, e com barreira você causa mais dano.','{c:b_gigante} e o combo {b:colinas} fazem o chão ferir em volta enquanto você anda.']},
 berserker:{n:'Lâmina Rubra',i:'Matar deixa você mais forte. Não pare: o bônus some se a matança parar.',q:['Hordas','Chefes'],f:'critico',t:1,tw:'Mais dano e mais críticos, que é tudo o que a build pede.',cj:[['sangue',6],['sombras',2]],ca:'b_carrasco b_jugger b_ofanim b_hidra b_sombra b_hipogrifo caveira b_esfinge',uq:['executor','explosao'],sk:['espada','estocada','cortex','redemoinho','machado','impacto'],
  pq:['Cada morte dá dano duas vezes: pelo {j:sangue} e por {c:b_sombra}.','No combo {b:carrasco}, os críticos explodem em volta.','{c:b_carrasco} mata na hora monstros comuns quase sem vida.']},
 cacador:{n:'Falcão e Matilha',i:'Seu falcão e seu lobo atacam enquanto você foge atirando.',q:['Hordas','Chefes'],f:'critico',t:1,tw:'Aumenta o dano do falcão e do lobo.',cj:[['relampago',6],['fera',2]],ca:'b_lobisomem b_dragaonegro mariposa b_hidra b_tengu raiju lobo b_loboalfa',uq:['matilha','projetil'],sk:['flecha','perfurante','espectral','ricochete','chuva','explosiva'],
  pq:['O dano de pets do {j:fera} e do combo {b:matilha} também vale para o {s:falcao}.','Os críticos soltam o raio do {j:relampago} e adiantam as recargas.','{c:b_dragaonegro} dá barreira e {c:b_tengu} dá esquiva: você tem pouca vida.']},
 patrulheiro:{n:'Olho da Tempestade',i:'Críticos o tempo todo, e cada um puxa um raio. Ande sempre e atire.',q:['Chefes','Hordas'],f:'critico',t:1,tw:'Atirar mais vezes dá mais críticos e mais raios.',cj:[['relampago',6],['cacada',2]],ca:'samurai b_morte b_olho b_hidra b_tengu b_hipogrifo b_esfinge b_serafim',uq:['projetil','eco'],sk:['flecha','perfurante','espectral','ricochete','chuva','explosiva'],
  pq:['São dois combos: {b:cacada} dá críticos e {b:vigilia} dá dano depois de cada golpe recebido.','Os críticos soltam o raio do {j:relampago} e adiantam as recargas.','{c:b_hipogrifo} dá dano extra enquanto você anda.']},
 trovador:{n:'Baile Elétrico',i:'Magias saem em dobro e os críticos soltam raios. Ritmo rápido, tela cheia de som.',q:['Hordas','Fácil de usar'],f:'magia',t:1,tw:'Dano e área valem para todas as suas notas.',cj:[['relampago',6],['harmonia',2]],ca:'b_tita b_jugger mariposa b_hidra b_mariposa b_hipogrifo kitsune b_planta',uq:['eco','projetil'],sk:['notas','acorde','tambor','balada','orbenotas','cancao'],
  pq:['O combo {b:petalas} às vezes faz a magia sair duas vezes.','Os críticos soltam o raio do {j:relampago}, e {c:b_tita} solta outros.','Com {c:b_mariposa}, cada morte aumenta o seu dano por alguns segundos.']},
 maestro:{n:'Chuva de Moedas',i:'A build de juntar ouro: as moedas que você pega viram tiros.',q:['Ouro e itens','Hordas'],f:'critico',t:0,tw:'Mais magias, mais monstros mortos, mais moedas.',cj:[['fortuna',6],['harmonia',2]],ca:'b_dragaogelo b_tartaruga b_sereia b_hidra goblin raiju b_capitao b_mimico',uq:['midas','eco'],sk:['notas','acorde','tambor','balada','orbenotas','cancao'],
  pq:['{c:b_mimico} e o {j:fortuna} fazem cair mais moedas, e cada moeda vira tiros que explodem.','{c:b_sereia} e o combo {b:maresia} encantam monstros. {c:b_dragaogelo} dá dano extra neles.','{c:b_capitao} e o combo {b:cofre} dão mais itens, ouro e cartas.']},
 necromante:{n:'Reino dos Ossos',i:'Quanto mais monstros morrem, maior o seu exército.',q:['Hordas','Fácil de usar'],f:'dano',t:0,tw:'Todo o seu exército bate mais forte.',cj:[['almas',6],['fera',2]],ca:'b_carrasco b_dragaonegro mariposa b_hidra b_espantalho b_cao b_farao b_lich',uq:['matilha','explosao'],sk:['sombra','imp','maldicao','pentagrama','tentaculos','cranios'],
  pq:['{c:b_lich} e o combo {b:ossos} fazem monstros mortos lutarem por você.','O {j:almas} solta caveiras a cada 10 mortes e levanta esqueletos.','O dano de pets do {j:fera} vale para {s:mortos}, {s:imp} e os aliados das cartas.']},
 demonologista:{n:'Praga Lenta',i:'Envenene e deixe lento: todo monstro marcado recebe mais dano.',q:['Hordas','Chefes'],f:'dano',t:0,tw:'Você já se cura muito, então pode trocar vida por dano.',cj:[['almas',6],['dragao',2]],ca:'b_cobra b_jugger b_aranha b_bruxapant b_espantalho b_hipogrifo b_esfinge b_serafim',uq:['executor','eco'],sk:['sombra','maldicao','pentagrama','tentaculos','cranios','drenar'],
  pq:['{c:b_cobra} envenena e {c:b_aranha} deixa lento.','O combo {b:ninho} e {c:b_esfinge} dão dano extra em quem está envenenado, lento ou com {s:maldicao}.','{s:drenar} e o {j:almas} completo devolvem vida, então dá para ficar perto.']},
 inabalavel:{n:'Nada me Abala',i:'Entre na horda, apanhe sem medo e devolva mais forte. Bate e aguenta na mesma medida.',q:['Hordas','Aguenta muito'],f:'dano',t:0,tw:'Você já aguenta muito, então pode pôr mais dano.',cj:[['vazio',6],['sangue',2]],ca:'b_carrasco b_jugger mariposa b_hidra b_espantalho b_hipogrifo orc b_farao',uq:['furia','fenix'],sk:['punho','ataraxia','desapego','sombrain','memento','nirvana'],
  pq:['O {j:vazio} abre 3 olhos que puxam a horda para perto, e {s:punho} acaba com ela. E você apanha 10% menos.','{s:amorfati} fica mais forte com pouca vida e ainda levanta barreira.','{s:nirvana} cura no meio da horda, e {c:b_hidra} levanta você uma vez por partida.']},
};
// first builds: cards of the first place only, and the sets that show up there
const GUCO={
 paladino:{n:'Primeiro Escudo',i:'Tudo cai no primeiro lugar. Fique perto dos monstros e deixe a barreira trabalhar.',ca:'b_orc b_golem planta b_gosma goblin b_javali orc b_abelha',cj:[['sangue',4]],sk:['martelo','golpe','ira','espadas','escudo','circulo'],
  pq:['{c:b_golem} dá uma barreira a cada 10 s.','Com a vida alta, {c:b_orc} aumenta o seu dano.','O {j:sangue} dá dano a cada morte.']},
 sacerdote:{n:'Primeira Prece',i:'Tudo cai no primeiro lugar. Ande sem parar: é andando que você bate mais.',ca:'b_orc b_golem planta b_gosma goblin b_javali orc b_abelha',cj:[['vento',4]],sk:['raiosanto','luz','aura','estrelas','anjo','cura'],
  pq:['A {s:cura} mantém a vida alta, e de vida alta {c:b_orc} dá mais dano.','{c:b_javali} dá dano enquanto você anda, e o {j:vento} solta tornados no caminho.','{c:b_golem} dá uma barreira a cada 10 s.']},
 druida:{n:'Primeira Matilha',i:'Tudo cai no primeiro lugar. Os lobos batem, você só precisa ficar vivo.',ca:'b_dragao b_golem planta b_gosma goblin b_javali lobo b_abelha',cj:[['fera',4]],f:'feras',sk:['espinhos','lobos','tornado','vinhas','folhas','cogumelo'],
  pq:['{c:lobo} e o {j:fera} aumentam o dano dos {s:lobos}.','{c:b_abelha} atira sozinha, e o dano de pets vale para ela.','{c:b_golem} dá uma barreira a cada 10 s.']},
 mago:{n:'Primeira Faísca',i:'Tudo cai no primeiro lugar. Fique longe e deixe o fogo limpar.',ca:'b_dragao b_golem planta b_gosma goblin b_javali orc b_abelha',cj:[['sangue',4]],sk:['fogo','raio','buraconegro','lancagelo','corrente','esferas'],
  pq:['Os acertos das magias podem derrubar um meteoro com {c:b_dragao}.','O {j:sangue} dá dano a cada morte, e {s:fogo} mata grupos inteiros.','{c:b_golem} e {c:b_gosma} ajudam você, que tem pouca vida.']},
 guerreiro:{n:'Primeira Batalha',i:'Tudo cai no primeiro lugar. Entre na horda, mate rápido e fique mais forte.',ca:'b_orc b_golem planta b_gosma goblin b_javali orc b_abelha',cj:[['sangue',4]],sk:['espada','redemoinho','machado','impacto','salto','grito'],
  pq:['O {j:sangue} dá dano a cada morte, e {s:redemoinho} mata muitos de uma vez.','{c:b_gosma} cura a cada 20 mortes.','{c:b_golem} dá uma barreira a cada 10 s.']},
 arqueiro:{n:'Primeira Flecha',i:'Tudo cai no primeiro lugar. Corra em círculos e atire.',ca:'b_dragao b_golem planta b_gosma goblin b_javali orc b_abelha',cj:[['vento',4]],sk:['flecha','perfurante','espectral','ricochete','chuva','explosiva'],
  pq:['Andando, {c:b_javali} dá dano e o {j:vento} solta tornados que puxam a horda.','Muitas flechas são muitos acertos: mais chance do meteoro de {c:b_dragao}.','{c:b_golem} dá uma barreira a cada 10 s.']},
 bardo:{n:'Primeira Canção',i:'Tudo cai no primeiro lugar. Dance em volta da horda, sempre andando.',ca:'b_dragao b_golem planta b_gosma goblin b_javali orc b_abelha',cj:[['vento',4]],sk:['notas','acorde','tambor','balada','orbenotas','cancao'],
  pq:['{c:b_javali} dá dano enquanto você anda, e o {j:vento} solta tornados no caminho.','{s:cancao} cura e deixa você mais rápido.','{c:b_dragao} pode derrubar um meteoro a cada acerto.']},
 bruxo:{n:'Primeiro Pacto',i:'Tudo cai no primeiro lugar. Diabretes e feras seguram a horda longe de você.',ca:'b_dragao b_golem planta b_gosma goblin b_javali lobo b_abelha',cj:[['fera',4]],sk:['sombra','imp','maldicao','pentagrama','tentaculos','drenar'],
  pq:['{c:lobo} e o {j:fera} aumentam o dano do {s:imp}.','{s:drenar} e {c:b_gosma} devolvem vida.','{c:b_golem} dá uma barreira a cada 10 s.']},
 filosofo:{n:'Primeira Lição',i:'Tudo cai no primeiro lugar. Fique calmo no meio dos monstros: ele aguenta.',ca:'b_orc b_golem planta b_gosma goblin b_javali orc b_abelha',cj:[['sangue',4]],sk:['punho','ataraxia','desapego','memento','sombrain','nirvana'],
  pq:['{s:nirvana} cura e deixa os inimigos lentos: use para ficar no meio da horda.','O {j:sangue} dá dano a cada morte.','{c:b_golem} dá uma barreira a cada 10 s.']},
};
for(const k in GUCO)GUCO[k]=Object.assign({q:['Primeira build'],f:'dano',uq:[]},GUCO[k],{pq:GUCO[k].pq.concat('{c:b_gosma}, {c:goblin} e {c:b_javali} juntas ligam o combo {b:estrada}.')});
const GUSL=Object.keys(SLOTS),guCls=j=>Object.keys(CLASSES).find(c=>CLASSES[c].jobs.includes(j));
const guDe=(cls,j)=>j==='comeco'?GUCO[cls]:GUIA[j];
const guCa=B=>{const o={};B.ca.split(' ').forEach((k,i)=>{if(CAD[k])o[GUSL[i]]=k});return o};
const guCb=B=>Object.keys(CACB).filter(id=>{const ks=B.ca.split(' ');return CACB[id].p.every(([q,l])=>ks.filter(k=>l.includes(k)).length>=q)});
// before the sets had powers there were fewer of them: then the favourite ones of the focus are shown, and the reasons that name a set are left out
const GUPW=Object.values(CONJ).some(C=>C.pw);
const guCj=B=>GUPW?B.cj.filter(x=>CONJ[x[0]]):FOCO[B.f].s.slice(0,2).map((k,i)=>[k,i?2:B.cj[0][1]]);
// strength of a set power while a card combo is on
const GUCOM=typeof cjCom==='function'?Math.round(cjCom({ca:{cb:[1]}})*100):100;
const guPq=B=>GUPW?B.pq:B.pq.filter(t=>!t.includes('{j:'));
const guEv=j=>typeof EV!=='undefined'&&EV[j]&&EV[j].f&&typeof finId==='function'?finId(j):null;
// how far in the journey the last card of the build is
const guFim=B=>Math.max(...Object.values(guCa(B)).map(k=>MAPS[caMapas(k)[0]].pos)),guFase=B=>{const p=guFim(B);return p<2?'Desde o início':p<9?'Meio do jogo':'Fim de jogo'};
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
 let its=eqItems(cls,eq);const nota=o=>eqScore(cls,o,B.f);
 // two sets: every way of sharing the 8 parts between them, keeping the best; not worth it when the hero would get much weaker
 const b=T[1],nb=b?Math.min(b[1],tem(b[0]))&~1:0;if(nb&&m){const um=(k,s,u)=>(by[caTipo(s)]||[]).filter(i=>i.cj===k&&!u.includes(i)).sort((x,y)=>eqScore(cls,{arma:y},B.f)-eqScore(cls,{arma:x},B.f))[0],P={};
  for(const k of[a[0],b[0]]){const u=[];for(const s of GUSL){const i=um(k,s,u);if(i){P[k+s]=i;u.push(i)}}}
  let best=null,bs=nota(its)*.75;for(let M=1;M<256;M++){let q=0;for(let i=0;i<8;i++)q+=M>>i&1;if(q!==nb)continue;const t={};let na=0,ok=1;GUSL.forEach((s,i)=>{if(M>>i&1){const x=P[b[0]+s];if(x)t[s]=x;else ok=0}else if(P[a[0]+s]){t[s]=P[a[0]+s];na++}else if(its[s]&&!Object.values(P).includes(its[s]))t[s]=its[s]});if(!ok||na<m)continue;const v=nota(t);if(v>bs){bs=v;best=t}}
  if(best)its=best}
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
const GUT={pq:1,ca:1,cj:1,sk:1,ev:1,como:1,todos:1};
const guNo={c:k=>caNome(k),j:k=>'conjunto '+CONJ[k].n,s:k=>SK[k].nome,b:k=>CACB[k].n,u:k=>UNIQ[k][0],e:k=>EVO[k].nome};
const guTx=t=>t.replace(/\{(\w):(\w+)\}/g,(m,a,k)=>`<b>${a==='c'?img(caIc(k)):a==='s'?img('sk:'+k):''}${guNo[a](k)}</b>`);
const guSec=(id,t,x,h)=>`<details data-gs="${id}" ${guAb[id]?'open':''}><summary>${t}${x?`<span>${x}</span>`:''}</summary><div>${guAb[id]?h():''}</div></details>`;
function guCarta(k,s,cls){const l=cardLv(k),on=caUsa(cls,k);return`<button data-cx="${k}" class="${l?on?'eq':'':'no'}" aria-label="${esc(caNome(k))}${l?'':', falta'}">${img(caIc(k))}<b>${caNome(k)}</b><span>${SLOTS[s].replace('Acessório','Acess.')}${l?'<br>Nv '+l:''}</span></button>`}
function guFalta(k){const[o,ab]=guOnde(k),q=save.cq===k;return`<div class="gfl"><button data-cx="${k}" aria-label="Ver ${esc(caNome(k))}">${img(caIc(k))}</button><div><b>${caNome(k)}</b><small>${o}${ab?'':' <i>(lugar fechado)</i>'}</small></div><button class="sm${q?' on':''}" data-gq="${k}">${q?'Caçando':'Caçar'}</button></div>`}
function guConj(k,q,n,cls){const C=CONJ[k],P=C.pw,g=eqTotals(cls).cj[k]||0,l=[[2,C.b[0][0]],[4,C.b[1][0]+(P?`. <b>${P[0]}</b>: ${P[1]}`:'')],[6,C.b[2][0]+(P?`. ${P[2]}`:'')]].filter(x=>x[0]<=q);
 const w=typeof cjFrom==='function'?cjFrom(k):null;
 return`<div class="cbx${g>=q?' on':''}" style="--c:${C.c}"><div class="t"><b>${P?img('cj:'+k):''}Conjunto ${C.n}</b><span>tem ${Math.min(n,q)} de ${q} peças${g?` · ${g} no corpo`:''}</span></div>${l.map(x=>`<small><b class="gold">${x[0]} peças</b> ${x[1]}</small>`).join('')}<p class="f">${w?`Cai mais em ${w.m.slice(0,3).join(', ')}`:'Cai de elites, chefes, mímicos e baús'}</p></div>`}
function guMagias(B,cls,j){const l=B.sk.map(id=>{const E=EVO[id];return`<div class="gmg">${img('sk:'+id)}<div><b>${SK[id].nome}</b><small>${E?`com ${PASSIVES[E.p].nome} vira <b class="gold">${E.nome}</b>`:SK[id].desc}</small></div>${E?img('ps:'+E.p):''}</div>`});
 if(j!=='comeco'&&!guEv(j)){const a=JOBS[j].arma;l.push(`<div class="gmg cam">${img('sk:'+a)}<div><b>${SK[a].nome}</b><small>vem ao virar ${JOBS[j].nome}, no nível 12</small></div></div>`)}
 const ps=[...new Set(B.sk.map(id=>EVO[id]&&EVO[id].p).filter(Boolean))];
 return`<div class="gmgs">${l.join('')}</div><p class="sub">Cabem 6 passivas. ${ps.length>6?'Escolha as 6 das magias que saírem primeiro.':'Pegue estas: '+ps.map(p=>PASSIVES[p].nome).join(', ')+'.'} A magia evolui no nível ${WMAX}, quando você já tem a passiva dela.</p>`}
// the three evolutions of the path, the talent to pick and the final spell
function guEvo(B,j){const E=EV[j],f=SK[finId(j)],P=E.pk[B.t],a=JOBS[j].arma,li=(ic,l,t,s)=>`<div class="gmg cam">${ic}<div><b>${t}</b><small>${s}</small></div><em>Nv ${l}</em></div>`;
 return`<div class="gmgs">${li(img('sk:'+a),12,JOBS[j].nome,'Nova magia: '+SK[a].nome)}${li(img('ps:'+perkIc(P[1])),EVL[0],E.n[0],`Escolha o talento <b class="gold">${P[0]}</b>: ${evTx(P[1])}. ${guTx(B.tw)}`)}${li(img('sk:'+finId(j)),EVL[1],E.n[1],`Magia final <b class="gold">${E.f[0]}</b>: ${f.desc}`)}</div>`}
function guComo(){const n=k=>Object.values(CACB).filter(C=>C.q===k).length,P=Object.values(CONJ)[0].pw;
 return`<ul class="gul"><li><b>Cartas:</b> cada uma das 8 partes do herói leva 1 carta. Ela só entra na parte certa (carta de botas vai nas botas).</li><li><b>Nível da carta:</b> ${CNEED[1]}, ${CNEED[2]} e ${CNEED[3]} cópias dão os níveis 1, 2 e 3. Nível 3 vale ${caN(CALV[3]/CALV[1])} vezes o nível 1.</li><li><b>Combos:</b> ${n(3)} pedem 3 cartas e ${n(4)} pedem 4. O bônus liga com todas equipadas e segue o nível da mais fraca. Dá para ter 2 combos juntos.</li><li><b>Conjuntos:</b> itens com o mesmo sobrenome somam bônus com 2, 4 e 6 peças.${P?' Com 4 um poder acorda, com 6 ele fica no máximo.':''} São 8 partes: dá para usar 6 e 2, ou 4 e 4.</li>${GUCOM<100?`<li><b>Os dois juntos:</b> com um combo de cartas ligado, o poder do conjunto age com ${GUCOM}% da força. Os bônus de 2, 4 e 6 peças continuam inteiros.</li>`:''}<li><b>Caçar cartas:</b> toque em Caçar. A carta escolhida cai 4 vezes mais de monstros e 1,5 vez mais de chefes. Uma por vez.</li><li><b>Achar conjuntos:</b> cada lugar tem os seus. Elites, chefes e baús deixam itens.${typeof cjForge==='function'?' A forja troca o conjunto de um item.':''}</li><li><b>Fragmentos:</b> chefes vencidos e cópias a mais viram fragmentos. Troque por 1 cópia na ficha da carta (monstro ${caPreco('gosma')}, chefe ${caPreco('b_golem')}).</li></ul>`}
function guTodos(cls){const ks=Object.keys(CARDS).filter(cardLv),L=Object.values(CACB).filter(C=>!guFil||C.cl.includes(cls)).sort((a,b)=>caVe(b,ks).n/b.q-caVe(a,ks).n/a.q);
 return`<div class="chips"><button data-gf="1" class="${guFil?'on':''}">Servem para ${CLASSES[cls].nome}</button><button data-gf="0" class="${guFil?'':'on'}">Todos (${Object.keys(CACB).length})</button></div><div class="gcbs">${L.map(C=>caCombo(C,cls)).join('')}</div>`}
function guPadrao(cls){const g=guSeg();if(g&&g.c===cls)return g.j;return Object.keys(save.cards).filter(cardLv).length>=20&&save.mapU[MORD[4]]?CLASSES[cls].jobs.slice().sort((a,b)=>guTem(cls,b).n-guTem(cls,a).n)[0]:'comeco'}
function showGuia(){const cls=save.sel,C=CLASSES[cls],jobs=['comeco'].concat(C.jobs);if(guC!==cls||!jobs.includes(guJ)){guC=cls;guJ=guPadrao(cls)}
 const j=guJ,B=guDe(cls,j),T=guTem(cls,j),cb=guCb(B),g=guSeg(),seg=g&&g.c===cls&&g.j===j,falta=GUSL.filter(s=>T.ca[s]&&!cardLv(T.ca[s])).map(s=>T.ca[s]).sort((a,b)=>(guOnde(b)[1]?1:0)-(guOnde(a)[1]?1:0)||MAPS[caMapas(a)[0]].pos-MAPS[caMapas(b)[0]].pos),pc=T.cj.reduce((a,x)=>a+Math.min(x[1],x[2]),0),pt=T.cj.reduce((a,x)=>a+x[1],0),y=$('guia').scrollTop;
 $('gcur').textContent=C.nome;
 $('gfaces').innerHTML=CK.map(k=>`<button data-gc="${k}" class="${k===cls?'on':''}" aria-label="${CLASSES[k].nome}">${img('cls:'+k)}</button>`).join('');
 $('gpath').innerHTML=jobs.map(x=>`<button data-gj="${x}" class="${x===j?'on':''}"><canvas data-still="1" data-p="hero:${cls}:${x==='comeco'?'':x}"></canvas><b>${x==='comeco'?'Começo':JOBS[x].nome}</b>${g&&g.c===cls&&g.j===x?'<i>seguindo</i>':''}</button>`).join('');
 $('gbody').innerHTML=(guMsg?`<p class="sub up" style="margin-bottom:8px">${guMsg}</p>`:'')+
  `<div class="gtop" style="--c:${C.cor}"><h2>${B.n}</h2><p>${B.i}</p><div class="gtg"><span class="k">${guFase(B)}</span>${B.q.map(x=>`<span>${x}</span>`).join('')}<span>${img(FOCO[B.f].ic)}Foco ${FOCO[B.f].n}</span></div>
  <div class="gpr"><div><small>${T.n} de ${T.ks.length} cartas</small>${pbar(T.n/T.ks.length)}</div><div><small>${pc} de ${pt} peças de conjunto</small>${pbar(pc/pt,'b')}</div></div>
  <div class="row"><button class="pri" data-gm="1">Montar esta build<small>usa só o que você já tem</small></button><button data-gs1="1" class="${seg?'on':''}">${seg?'Seguindo':'Seguir'}<small>${seg?'toque para parar':'avisa quando cair algo dela'}</small></button></div>${GUD&&GUD.cls===cls?'<button class="autob" data-gd="1">Voltar como estava antes</button>':''}</div><div class="gcols"><div>`+
  guSec('pq','Por que funciona','',()=>`<ul class="gul">${guPq(B).map(t=>`<li>${guTx(t)}</li>`).join('')}</ul>`)+
  guSec('ca','Cartas',T.n+' de '+T.ks.length,()=>`<div class="gcs">${GUSL.map(s=>T.ca[s]?guCarta(T.ca[s],s,cls):'').join('')}</div>${cb.map(id=>`<div class="cbx${caVe(CACB[id],Object.values(caLd(cls))).on?' on':''}" style="--c:${CACB[id].c}"><div class="t"><b>Combo ${CACB[id].n}</b><span>${CACB[id].p.map(([q,l])=>T.ks.filter(k=>l.includes(k)).slice(0,q).map(caNome).join(' + ')).join(' + ')} · no nível 3</span></div>${caHtm(CACB[id],3)}</div>`).join('')}${falta.length?`<h4>Faltam ${falta.length}</h4>${falta.map(guFalta).join('')}`:'<p class="sub up">Você tem todas as cartas desta build!</p>'}`)+'</div><div>'+
  guSec('cj','Itens',pc+' de '+pt+' peças',()=>T.cj.map(x=>guConj(x[0],x[1],x[2],cls)).join('')+(cb.length&&T.cj.some(x=>x[1]>3)&&GUCOM<100?`<p class="sub">Com o combo de cartas ligado, o poder do conjunto age com ${GUCOM}% da força. Os bônus de cada 2 peças continuam inteiros.</p>`:'')+(B.uq.length?`<h4>Melhores efeitos míticos</h4>${B.uq.map(u=>`<div class="guq${T.uq.includes(u)?' ok':''}"><b>${UNIQ[u][0]}</b> ${UNIQ[u][1]}${T.uq.includes(u)?' <i>você tem</i>':''}</div>`).join('')}`:''))+
  guSec('sk','Magias para pegar',B.sk.length+'',()=>guMagias(B,cls,j))+(guEv(j)?guSec('ev','Evoluções e talento','',()=>guEvo(B,j)):'')+'</div></div>'+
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
 if(D.gm){const d=guMontar(cls,guJ),T=guTem(cls,guJ),a=caAtivos(Object.values(caLd(cls))).map(x=>CACB[x[0]].n);guMsg=`Montada! Cartas da build: ${T.n} de ${T.ks.length}.${T.n<T.ks.length?' No lugar das que faltam entraram as melhores que você tem.':''}`+(a.length?` Combo ligado: ${a.join(' e ')}.`:'')+(d?` Poder ${d>0?'+':'-'}${fmtN(Math.abs(d))}.`:'')+(d<0?' Se preferir, volte como estava.':'');sfx('evo');showGuia();$('guia').scrollTop=0;return}
 if(D.gd){guDesfaz();guMsg='Pronto, voltou como estava.';sfx('item');showGuia();$('guia').scrollTop=0}});
// every build must exist in the tables, and every reason must name something that is really part of it
function guErros(){const E=[],ver=(cls,j)=>{const B=guDe(cls,j),n=cls+'/'+j;if(!B)return E.push(n+' falta');const ks=B.ca.split(' '),cb=guCb(B);
  if(ks.length!==GUSL.length)E.push(n+' cartas '+ks.length);ks.forEach((k,i)=>{if(!CAD[k])E.push(n+' carta '+k);else if(CAD[k].sl!==caTipo(GUSL[i]))E.push(n+' lugar '+k);if(BOSS[k]&&(BOSS[k].sec||BOSS[k].mega))E.push(n+' secreta '+k)});if(new Set(ks).size!==ks.length)E.push(n+' repetida');
  if(!FOCO[B.f])E.push(n+' foco');if(B.sk.length!==WCAP||!B.sk.includes(CLASSES[cls].arma)||new Set(B.sk).size!==WCAP)E.push(n+' magias');for(const s of B.sk)if(!CLASS_SK[cls].includes(s))E.push(n+' magia '+s);for(const u of B.uq)if(!UNIQ[u])E.push(n+' mitico '+u);if(GUPW)for(const x of B.cj)if(!CONJ[x[0]])E.push(n+' conjunto '+x[0]);if(j!=='comeco'&&(!B.tw||B.t!==0&&B.t!==1))E.push(n+' talento');if(B.cj.reduce((a,x)=>a+x[1],0)>8)E.push(n+' pecas');
  for(const t of B.pq.concat(B.tw||[]))for(const[,a,k]of t.matchAll(/\{(\w):(\w+)\}/g)){const ok=a==='c'?ks.includes(k):a==='j'?B.cj.some(x=>x[0]===k):a==='s'?B.sk.includes(k)||j!=='comeco'&&JOBS[j].arma===k:a==='b'?cb.includes(k):a==='u'?B.uq.includes(k):a==='e'?B.sk.includes(k):0;if(!ok)E.push(n+' motivo cita '+a+':'+k)}};
 for(const c in CLASSES)for(const j of['comeco'].concat(CLASSES[c].jobs))ver(c,j);return E}
