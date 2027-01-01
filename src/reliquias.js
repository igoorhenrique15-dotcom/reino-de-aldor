// ================= RELICS =================
// One for each last boss and for each secret boss. They are accessories, so two at most work at the same time. Never lost: a repeated one makes yours stronger.
// REL[boss]: n name · m main stat · c colour · d what it does. The power is the unique effect 'r_'+boss, so every screen that shows unique effects already shows it.
let RELIM=null;if(typeof Image!=='undefined'){const i=new Image();i.onload=()=>{RELIM=i;for(const k in ICN)if(/^(rel|it|cj):/.test(k))delete ICN[k]};i.src=RELI}
const REL={
 b_dragao:{n:'Coração do Dragão',m:'dmg',c:'#ff8a3a',d:'A cada 8 s, um sopro varre a sua frente e deixa o chão em chamas'},
 b_leviata:{n:'Concha do Leviatã',m:'area',c:'#6fc8ff',d:'A cada 12 s, uma onda atravessa a tela e arrasta a horda'},
 b_lagarto:{n:'Cetro do Imperador',m:'chefe',c:'#ffc83a',d:'A cada 45 acertos, um obelisco brota, fere e atordoa em volta'},
 b_seda:{n:'Pérola de Jade',m:'crit',c:'#6affc8',d:'Uma pérola gira em volta e solta um raio que salta em 5 inimigos a cada 1,3 s'},
 b_lich:{n:'Filactério do Lich',m:'hp',c:'#a8ffc8',d:'O golpe que mataria você não mata: cura 35% e afasta a horda. Volta a valer em 150 s'},
 b_hidra:{n:'Presa da Hidra',m:'roubo',c:'#8aff6a',d:'Seus golpes envenenam, e quem morre passa o veneno para 3 vizinhos'},
 b_dragaogelo:{n:'Escama Glacial',m:'def',c:'#9fe8ff',d:'Ao ser atingido, congela tudo em volta. Uma vez a cada 6 s'},
 b_sombra:{n:'Manto do Breu',m:'esq',c:'#b48aff',d:'A cada 11 s você vira sombra por 1,6 s: nada acerta, e quem você atravessa é cortado'},
 b_dragaonegro:{n:'Ovo da Floresta',m:'reg',c:'#6ae08a',d:'A cada 10 s nasce uma árvore de espinhos que fere em volta e cura você por perto'},
 b_titamec:{n:'Núcleo do Titã',m:'cd',c:'#ff9a4a',d:'Dois drones atiram sem parar, primeiro em chefes e elites'},
 b_demonio:{n:'Chifre do Rei Demônio',m:'critd',c:'#ff5a4a',d:'Críticos marcam com fogo. Quem morre marcado explode'},
 b_serafim:{n:'Sol do Serafim',m:'hp',c:'#ffe27a',d:'Com a vida acima de 90%: +35% de dano, e a cura que sobra vira barreira'},
 s_coelho:{n:'Pata do Coelho Rei',m:'sorte',c:'#ffffff',d:'+40% de sorte. Baús e chefes dão 1 item a mais'},
 s_abismo:{n:'Mente do Abismo',m:'cd',c:'#ff7ae0',d:'A cada 12 s, confunde os 14 monstros mais próximos: eles quase param e recebem 50% mais dano'},
 s_kraken:{n:'Olho do Kraken',m:'area',c:'#8aff4a',d:'A cada 6 s, tentáculos prendem os 2 maiores grupos'},
 s_raposa:{n:'Nove Caudas',m:'crit',c:'#ffa04a',d:'Até 9 chamas giram em volta e se atiram nos inimigos, uma por uma'},
 s_ceifador:{n:'Foice do Ceifador',m:'dmg',c:'#c8d4ff',d:'A cada 100 abates, uma foice corta a tela inteira'},
 s_rosa:{n:'Espinho da Rosa',m:'roubo',c:'#ff6a8a',d:'Cada golpe que você leva solta 12 espinhos que perseguem a horda'},
 s_yeti:{n:'Pele do Yeti',m:'arm',c:'#d8f0ff',d:'A cada 9 s, uma bola de neve rola, cresce e atropela o que encontra'},
 s_palhaco:{n:'Gorro do Palhaço',m:'sorte',c:'#ff8ae0',d:'A cada 12 s sai uma surpresa: bombas, cura, moedas, ímã ou gelo'},
 s_abobora:{n:'Lanterna do Rei Abóbora',m:'petd',c:'#ffa23a',d:'Você planta abóboras pelo caminho. Elas explodem quando alguém chega perto'},
 s_zero:{n:'Chip Zero',m:'cd',c:'#8af4ff',d:'A cada 8 magias, a última recarrega na hora'},
 s_dragao:{n:'Escama Dourada',m:'ouro',c:'#ffd84a',d:'Cada elite ou chefe vencido dá +4% de dano até o fim da partida, até +60%'},
 s_caido:{n:'Penas Negras',m:'dmg',c:'#d08aa0',d:'Abaixo de 60% da vida: +45% de dano'},
 b_medico:{n:'Bisturi do Doutor',m:'chefe',c:'#7ab4ff',d:'Cada crítico em chefe ou elite abre um corte: +2% de dano nele, até +50%'},
 s_paciente:{n:'Gaiola das Almas',m:'petd',c:'#e0b8ff',d:'Cada elite vencido vira 2 almas que lutam do seu lado por 20 s'},
 b_gerente:{n:'Cartão Sem Limite',m:'ouro',c:'#ff6a6a',d:'+45% de dano enquanto houver ouro da partida. Gasta 1% dele por segundo'},
 s_manequim:{n:'Máscara de Porcelana',m:'esq',c:'#ffe8d8',d:'18% de chance de o golpe não contar, e quem bateu vira porcelana e quebra'},
 b_vorath:{n:'Coroa de Vorath',m:'dmg',c:'#ffb03a',d:'A cada 20 s, por 5 s: +60% de dano e magias quase duas vezes mais rápidas'},
 s_fim:{n:'Semente do Fim',m:'area',c:'#c07aff',d:'Quando a horda aperta, abre um buraco negro que puxa e esmaga. Uma vez a cada 14 s'}
};
for(const k in REL)UNIQ['r_'+k]=[REL[k].n,REL[k].d];
const relOk=k=>REL[k]&&MAPS.some(m=>m.bosses[5]===k||m.sec===k),relMapa=k=>MAPS.find(m=>!m.esp&&(m.bosses[5]===k||m.sec===k)),RELK=()=>Object.keys(REL).filter(k=>relMapa(k)).sort((a,b)=>relMapa(a).pos-relMapa(b).pos||(a[0]>b[0]?1:-1)),relTem=k=>save.inv.find(i=>i.rl===k);
// how likely it is to fall: it grows with the difficulty and with each boss that gives nothing
const relCh=k=>clamp((BOSS[k].sec?.4:.3)+.15*((save.rlP||{})[k]||0)+.04*Math.min(6,G?G.dif:0),0,1)*(relTem(k)||G&&G.loot.some(i=>i.rl===k)?.5:1);
function relItem(k,tier){const B={dmg:'anel',crit:'anel',roubo:'anel',critd:'anel',cd:'anel',esq:'anel',ouro:'broche',sorte:'broche',petd:'broche',area:'broche'}[REL[k].m]||'amuleto',it=genItem(4,{base:B,tier}),t=it.tier,o=it.st,st={};
 st[REL[k].m]=rollStat(REL[k].m,4,t,true);for(const q in o)if(!(q in st)&&Object.keys(st).length<5)st[q]=q===it.mn?rollStat(q,4,t,false):o[q];while(Object.keys(st).length<5){const q=pick(Object.keys(STATS));if(!(q in st))st[q]=rollStat(q,4,t,false)}
 delete it.cj;return Object.assign(it,{nome:REL[k].n,st,mn:REL[k].m,uq:'r_'+k,rl:k,lk:1})}
// a repeated relic goes into the one you already have: level of the place when it is better, and +1
function relPega(k){const a=G.loot.find(i=>i.rl===k)||relTem(k),n=relItem(k),P=save.rlP||(save.rlP={});P[k]=0;G.flash=Math.max(G.flash,.5);sfx('evo');fx('ring',G.p.x,G.p.y,210,.8,REL[k].c);stars(G.p.x,G.p.y-20,REL[k].c,LOW?6:18,240);
 if(!a){G.loot.push(n);banner('Relíquia: '+REL[k].n+'!');return}
 if((n.tier||0)>(a.tier||0)){for(const q in a.st)a.st[q]=Math.max(a.st[q],rollStat(q,4,n.tier,q===a.mn));a.tier=n.tier;a.mp=n.mp;if(n.df)a.df=n.df}a.ref++;banner('Relíquia repetida: '+REL[k].n+' +'+a.ref)}
function relSolta(e){const k=e.type;if(!relOk(k)||G.modo&&G.modo.id!=='evento')return;const P=save.rlP||(save.rlP={});if(Math.random()<relCh(k))G.items.push({x:e.x-30,y:e.y+10,k:'rel',rl:k});else P[k]=(P[k]||0)+1}
{const f=takeItem;takeItem=it=>it.k==='rel'?relPega(it.rl):f(it)}
{const f=guardaChao;guardaChao=()=>{for(const it of G.items)if(it.k==='rel')relPega(it.rl);f()}}
{const f=killBoss;killBoss=e=>{const p=G.p;relSolta(e);if(p.rl&&p.rl.s_coelho)G.items.push({x:e.x+70,y:e.y+24,k:'equip',bo:e.type,rar:rollRar(lootW([0,20,50,26,2]))});f(e)}}
{const f=chestItem;chestItem=()=>{f();if(G.p.rl&&G.p.rl.s_coelho)f()}}
// ----- icons: the drawing on a dark plate with the colour of the relic -----
{const f=paintIcon;paintIcon=key=>{if(!key.startsWith('rel:'))return f(key);const k=key.slice(4),off=k.endsWith('?'),id=off?k.slice(0,-1):k,R=RELF[id];iconBg(off?'#5a6088':REL[id].c,true);if(!RELIM||!R)return;const s=Math.min(1.25,40/Math.max(R[2],R[3]));ctx.imageSmoothingEnabled=false;
 if(off){const c=mkCanvas(R[2],R[3]),g=c.getContext('2d');g.drawImage(RELIM,R[0],R[1],R[2],R[3],0,0,R[2],R[3]);g.globalCompositeOperation='source-in';g.fillStyle='#10142e';g.fillRect(0,0,R[2],R[3]);ctx.drawImage(c,24-R[2]*s/2,24-R[3]*s/2,R[2]*s,R[3]*s)}else{add(1);glow(24,24,23,REL[id].c,.5);add(0);ctx.drawImage(RELIM,R[0],R[1],R[2],R[3],24-R[2]*s/2,24-R[3]*s/2,R[2]*s,R[3]*s)}}}
const itemIcon=it=>icon(it.rl?'rel:'+it.rl:'it:'+it.base+':'+it.rar);
function relChao(it){const R=RELF[it.rl],c=REL[it.rl].c,x=it.x,y=it.y-10+Math.sin(G.t*3+it.x)*4,h=190;add(1);const gr=ctx.createLinearGradient(0,y-h,0,y+12);gr.addColorStop(0,rgba(c,0));gr.addColorStop(1,rgba(c,.6));ctx.fillStyle=gr;ctx.fillRect(x-13,y-h,26,h+12);glow(x,y,48,c,.9);ell(x,it.y+12,.4,()=>{ringGlow(0,0,30+Math.sin(G.t*5)*4,c,.95,3)});add(0);if(RELIM){ctx.imageSmoothingEnabled=false;ctx.drawImage(RELIM,R[0],R[1],R[2],R[3],snap(x-R[2]*PX/2),snap(y-R[3]*PX/2),R[2]*PX,R[3]*PX)}}
{const f=drawItems;drawItems=()=>{f();for(const it of G.items)if(it.k==='rel'&&vis(it.x,it.y,80))relChao(it)}}

// ================= POWERS =================
{const f=mkPlayer;mkPlayer=cls=>{const p=f(cls);let r=null;for(const k in p.uq)if(k.startsWith('r_'))(r||(r={}))[k.slice(2)]=1;p.rl=r;if(r&&r.s_coelho)p.luck*=1.4;return p}}
const rlS=()=>G.rs||(G.rs={vn:[],ab:[],av:[]}),rlD=m=>m*(48+7.8*Math.min(G.p.lv,60)),rlQ=()=>Math.sqrt(G.p.cdMul);
function rlVez(k,cd){const S=rlS();if((S['t'+k]||0)>G.t&&S['t'+k]-G.t<cd+1)return false;S['t'+k]=G.t+cd;return true}
const rlDep=(f,t)=>{if(G.later.length<90)G.later.push({t:t||.02,f})};
function rlTiros(n,m,o){const p=G.p,t=sortedTargets();if(!t.length)return false;const a0=Math.random()*TAU;for(let i=0;i<n;i++){const a=a0+i/n*TAU;proj(Object.assign({src:'rel',x:p.x,y:p.y-16,vx:Math.cos(a)*260,vy:Math.sin(a)*260,r:7,dmg:rlD(m),life:2.6,home:t[(i*2)%Math.min(t.length,14)]},o))}return true}
// every hit of the hero is multiplied here
function rlMul(e){const p=G.p,R=p.rl,S=rlS();let m=1;if(R.b_serafim&&p.hp>=p.maxHp*.9)m+=.35;if(R.s_caido&&p.hp<p.maxHp*.6)m+=.45;if(R.s_dragao)m+=Math.min(.6,(S.tr||0)*.04);if(R.b_medico&&e.cor1)m+=Math.min(.5,e.cor1*.02);if(R.b_gerente&&G.gold>=1)m+=.45;if(R.b_vorath&&S.vo>0)m+=.6;return e.mega?1+(m-1)*.5:m}
const RLX={set:1,rel:1,rg:1,uq:1,expl:1,bomba:1,barreira:1};
function rlHit(e,crit,src){if(!src||RLX[src]||CASRC[src])return;const p=G.p,R=p.rl,S=rlS();
 if(R.b_lagarto&&(S.lg=(S.lg||0)+1)>=45&&rlVez('lg',1.6)){{S.lg=0;const x=e.x,y=e.y;rlDep(()=>{const q=AR(92);fx('spike',x,y+10,0,.8,'#ffe08a',{s:4.4});fx('pillar',x,y,34,.5,'#ffc83a');fx('ring',x,y,q,.5,'#ffe08a');shards(x,y,'#ffc83a',LOW?4:9,220);hitArea(x,y,q,rlD(2.2),'rel',90,0,.9);sfx('boom')})}}
 if(R.b_hidra&&!e.dead&&!e.prop&&!(e.rv>0)&&S.vn.length<60&&Math.random()<.22){e.rv=4;S.vn.push(e)}
 if(crit&&R.b_medico&&(e.boss||e.elite))e.cor1=Math.min(25,(e.cor1||0)+1)}
function rlKill(e,src){const p=G.p,R=p.rl,S=rlS();
 if(R.b_demonio&&e.rf>G.t&&G.later.length<40){const x=e.x,y=e.y;rlDep(()=>{explodeFx('fogo',x,y,AR(64));hitArea(x,y,AR(64),rlD(.1),'rel',70)},.07)}
 if(R.b_hidra&&(e.rv>0||src&&!RLX[src]&&Math.random()<.25)){let n=0;near(e.x,e.y,130,q=>{if(n<3&&q!==e&&tgOk(q)&&!(q.rv>0)&&S.vn.length<60){q.rv=4;S.vn.push(q);n++}});puff(e.x,e.y-8,'#8aff6a',28,.4)}
 if((R.s_dragao)&&(e.elite||e.boss)){S.tr=(S.tr||0)+1;if(S.tr<=15)addNum(p.x,p.y-76,'+4% de dano',false,'gold')}
 if(R.s_paciente&&e.elite)rlDep(()=>{summon('alma',Math.min(6,G.allies.filter(a=>a.k==='alma').length+2),20,rlD(3.6)*p.petMul,'rel');sfx('dark')});
 if(R.s_ceifador&&src!=='rel'&&(S.cf=(S.cf||0)+1)>=100&&rlVez('cf',2.5)){{S.cf=0;rlDep(()=>{fx('rlfoice',p.x,p.y,Math.hypot(VW,VH),.55,'#dfe6ff');G.flash=Math.max(G.flash,.25);shakeIt(.3);sfx('dark');for(const q of sortedTargets())hitEnemy(q,q.boss||q.elite?rlD(4.5):Math.max(rlD(2),q.max*1.1/p.dmgMul),0,0,0,'rel')},.05)}}}
function rlHurt(){const p=G.p,R=p.rl;
 if(R.b_dragaogelo&&rlVez('ge',6)){const x=p.x,y=p.y;rlDep(()=>{const q=AR(170);fx('ring',x,y,q,.5,'#9fe8ff');for(let i=0;i<(LOW?6:16);i++){const a=i/16*TAU,d=q*(.35+Math.random()*.6);fx('spike',x+Math.cos(a)*d,y+Math.sin(a)*d*.8,0,.6,'#9fe8ff',{s:1.4})}hitArea(x,y,q,rlD(1.5),'rel',60,3.2,1.7);sfx('zap')})}
 if(R.s_rosa&&rlVez('ro',.9))rlDep(()=>{rlTiros(12,3,{k:'flecha',col:'#ff6a8a',pierce:1});glyphs(p.x,p.y-20,'petala','#ff6a8a',LOW?3:8,150);sfx('leaf')})}
// true when the blow does not count
function rlBloq(){const p=G.p;if(!p.rl.s_manequim||Math.random()>=.18)return false;p.inv=.35;addNum(p.x,p.y-62,'Porcelana',false,'esq');const e=nearest(p.x,p.y,130);if(e&&!e.boss&&!e.elite){shards(e.x,e.y-10,'#fff0e4',LOW?5:14,260);hitEnemy(e,e.max*3/p.dmgMul,0,0,0,'rel')}fx('ring',p.x,p.y,70,.35,'#ffe8d8');sfx('shield');return true}
// the blow that would kill
function rlSalva(){const p=G.p;if(!p.rl||!p.rl.b_lich||!rlVez('fi',150))return false;p.hp=p.maxHp*.35;p.inv=2;banner('O Filactério segurou a sua alma!');G.flash=.6;shakeIt(.5);sfx('evo');fx('ring',p.x,p.y,280,.7,'#a8ffc8');glyphs(p.x,p.y-20,'skull','#a8ffc8',LOW?3:7,120);near(p.x,p.y,260,e=>{if(tgOk(e)){const d=Math.hypot(e.x-p.x,e.y-p.y)||1;if(!e.boss){e.vx+=(e.x-p.x)/d*520;e.vy+=(e.y-p.y)/d*520}hitEnemy(e,rlD(1.5),0,0,0,'rel')}});return true}
function rlCast(w){const p=G.p,S=rlS();if(p.rl.s_zero&&(S.zc=(S.zc||0)+1)>=8){S.zc=0;w.cd=Math.min(w.cd,.08);fx('ring',p.x,p.y,52,.35,'#8af4ff');stars(p.x,p.y-24,'#c8fbff',4,140)}}
const RLSUR=[['Bombas!',p=>{const c=cjGroups(5,70);for(let i=0;i<5;i++){const q=c[i%Math.max(1,c.length)]||{x:p.x+rnd(-160,160),y:p.y+rnd(-130,130)},x=q.x+rnd(-24,24),y=q.y+rnd(-24,24);rlDep(()=>{explodeFx('fogo',x,y,AR(76));hitArea(x,y,AR(76),rlD(8),'rel',120);sfx('boom')},.1+i*.13)}}],['Cura!',p=>{heal(p.maxHp*.15,1);fx('pillar',p.x,p.y,34,.7,'#9dffb0');sfx('heal')}],['Moedas!',p=>{for(let i=0;i<12;i++)G.items.push({x:p.x+rnd(-90,90),y:p.y+rnd(-70,70),k:'moeda',v:3+Math.round(G.lv*2)});sfx('coin')}],['Ímã!',()=>{G.magT=Math.max(G.magT,4);for(const g of G.gems)g.mag=true;sfx('item')}],['Gelo!',p=>{fx('ring',p.x,p.y,Math.hypot(VW,VH),.6,'#9fe8ff');for(const e of sortedTargets()){e.slow=Math.max(e.slow,3);if(!e.boss)e.stun=Math.max(e.stun||0,1.6);if(!LOW&&Math.random()<.3)fx('spike',e.x,e.y+6,0,.6,'#9fe8ff',{s:1.2})}sfx('zap')}]];
function rlTick(dt){const p=G.p,R=p.rl,S=rlS(),q=rlQ();
 if(R.b_dragao&&(S.dr=(S.dr==null?2:S.dr)-dt)<=0){const t=nearest(p.x,p.y,360);if(!t)S.dr=.4;else{S.dr=8*q;const a=Math.atan2(t.y-p.y,t.x-p.x),x0=p.x,y0=p.y;for(let i=0;i<7;i++)rlDep(()=>{const x=x0+Math.cos(a)*(46+i*50),y=y0+Math.sin(a)*(46+i*50),r=AR(40+i*4);fxs('xboom',x,y-12,{s:r/48,life:.45,max:.45});hitArea(x,y,r,rlD(4.6),'rel',70);G.zones.push({k:'fogoP',x,y,R:r,life:2,max:2,tick:.4,tt:.3,dmg:rlD(.5),src:'rel'})},.02+i*.05);sfx('boom')}}
 if(R.b_leviata){if((S.le=(S.le==null?3:S.le)-dt)<=0){if(!sortedTargets().length)S.le=.5;else{S.le=12*q;const s=Math.random()<.5?1:-1,v=s*680,x=p.x-s*(VW+90);S.on={x,y:p.y,s,v,l:(VW*2+200)/680,id:S.oi=(S.oi||0)+1};fx('rlonda',x,p.y,VH+70,S.on.l,'#6fc8ff',{v});sfx('boss')}}
  const W=S.on;if(W){W.x+=W.v*dt;for(const e of G.enemies)if(Math.abs(e.x-W.x)<40&&Math.abs(e.y-W.y)<VH+70&&e.rlo!==W.id&&tgOk(e)){e.rlo=W.id;hitEnemy(e,rlD(4),W.s,0,420,'rel')}if((W.l-=dt)<=0)S.on=null}}
 if(R.b_seda&&(S.pe=(S.pe||0)-dt)<=0){const a=G.t*1.7;S.pe=chain(p.x+Math.cos(a)*56,p.y-20+Math.sin(a)*30,280,5,rlD(2.5),'rel','#8affd8')?1.3*q:.3}
 if(R.b_hidra&&S.vn.length){const T=(S.vt=(S.vt||0)-dt)<=0;if(T)S.vt=.5;for(const e of S.vn){e.rv-=dt;if(T&&!e.dead&&e.rv>0){hitEnemy(e,rlD(.19),0,0,0,'rel')}}S.vn=S.vn.filter(e=>!e.dead&&e.rv>0)}
 if(R.b_sombra){if(S.so>0){S.so-=dt;p.inv=Math.max(p.inv,.15);if(!LOW)part({k:'smoke',x:p.x+rnd(-12,12),y:p.y-rnd(0,40),vx:rnd(-20,20),vy:-30,life:.6,max:.6,col:'#5a2aa0',r:14});if((S.sc=(S.sc||0)-dt)<=0){S.sc=.2;hitArea(p.x,p.y,AR(66),rlD(1.8),'rel');fx('slash',p.x,p.y-10,AR(52),.18,'#b48aff',{a:Math.random()*6})}}else if((S.sb=(S.sb==null?4:S.sb)-dt)<=0){S.sb=11*q;S.so=1.6;fx('ring',p.x,p.y,80,.4,'#b48aff');sfx('dark')}}
 if(R.b_dragaonegro){if((S.at=(S.at==null?3:S.at)-dt)<=0){S.at=10*q;S.av.push({x:p.x,y:p.y-6,l:7,t:.2});if(S.av.length>3)S.av.shift();fx('rlarv',p.x,p.y-6,0,7,'#6ae08a');fx('ring',p.x,p.y,AR(120),.5,'#6ae08a');sfx('leaf')}
  for(const A of S.av){A.l-=dt;if((A.t-=dt)<=0){A.t=.7;const r=AR(120);near(A.x,A.y,r,e=>{if(tgOk(e)&&Math.random()<(LOW?.15:.4))fx('espinho',e.x,e.y+4,0,.5,'#8fe07a',{s:.95})});hitArea(A.x,A.y,r,rlD(.65),'rel',0,.8);if(Math.hypot(p.x-A.x,p.y-A.y)<r)heal(p.maxHp*.014,1)}}S.av=S.av.filter(A=>A.l>0)}
 if(R.b_titamec&&(S.dn=(S.dn||0)-dt)<=0){const L=sortedTargets();if(!L.length)S.dn=.3;else{S.dn=.55*q;S.di=(S.di||0)^1;const t=L.find(e=>e.boss)||L.find(e=>e.elite)||L[Math.floor(Math.random()*Math.min(6,L.length))],[x,y]=rlDrone(p,S.di);fx('ray',x,y,0,.18,'#ffb060',{x2:t.x,y2:t.y-t.r*.6});hitEnemy(t,rlD(2),0,0,0,'rel')}}
 if(R.b_serafim&&p.hp>=p.maxHp*.985&&(S.su=(S.su||0)-dt)<=0){S.su=2.5;const v=Math.min(p.maxHp*.22,(p.barrier||0)+p.maxHp*.055);if(v>(p.barrier||0))giveBarrier(v,8,AR(110),rlD(.3))}
 if(R.s_kraken&&(S.kr=(S.kr==null?2:S.kr)-dt)<=0){const c=cjGroups(2,84);S.kr=c.length?6*q:.5;for(const g of c){for(let i=0;i<(LOW?2:5);i++)fx('tent',g.x+Math.cos(i*1.3)*34*(i?1:0),g.y+Math.sin(i*1.3)*24*(i?1:0),40,.95,'#5a8a3a',{s:1.5});hitArea(g.x,g.y,AR(84),rlD(2.7),'rel',0,0,1.5)}if(c.length)sfx('dark')}
 if(R.s_abismo&&(S.ab2=(S.ab2==null?4:S.ab2)-dt)<=0){const L=sortedTargets().filter(e=>!e.boss).slice(0,14);S.ab2=L.length?12*q:.6;for(const e of L){e.charm=Math.max(e.charm||0,4);e.charmK=Math.max(e.charmK||0,1.5)}if(L.length){fx('ring',p.x,p.y,220,.6,'#ff7ae0');sfx('dark')}}
 if(R.s_raposa){S.fl=Math.min(9,(S.fl==null?4:S.fl)+dt/(.5*q));if(S.fl>=1&&(S.ft=(S.ft||0)-dt)<=0){const t=nearest(p.x,p.y,330);S.ft=.15;if(t){const[x,y]=rlChama(p,Math.floor(S.fl)-1),a=Math.atan2(t.y-y,t.x-x);S.fl--;proj({src:'rel',k:'ifogo',x,y,vx:Math.cos(a)*420,vy:Math.sin(a)*420,r:8,dmg:rlD(2.6),life:1.4,home:t,aoe:AR(26)})}}}
 if(R.s_yeti){if((S.ne=(S.ne==null?3:S.ne)-dt)<=0){const t=nearest(p.x,p.y,420);if(!t)S.ne=.5;else{S.ne=9*q;const a=Math.atan2(t.y-p.y,t.x-p.x);S.nv={x:p.x,y:p.y,vx:Math.cos(a)*250,vy:Math.sin(a)*250,t:0,h:new Set()};fx('rlneve',p.x,p.y,0,2.6,'#e8f6ff',{vx:S.nv.vx,vy:S.nv.vy});sfx('boom')}}
  const B=S.nv;if(B){B.t+=dt;B.x+=B.vx*dt;B.y+=B.vy*dt;const r=AR(24+B.t*26);near(B.x,B.y,r,e=>{if(tgOk(e)&&!B.h.has(e)&&Math.hypot(e.x-B.x,e.y-B.y)<r+e.r){B.h.add(e);const d=Math.hypot(B.vx,B.vy);e.slow=Math.max(e.slow,2.4);hitEnemy(e,rlD(1.4+B.t*.9),B.vx/d,B.vy/d,260,'rel')}});if(B.t>2.6){S.nv=null;fx('boom',B.x,B.y,r*1.3,.5,'#e8f6ff');shards(B.x,B.y,'#dff2ff',LOW?5:16,280);hitArea(B.x,B.y,r*1.3,rlD(2),'rel',160,2);shakeIt(.2)}}}
 if(R.s_palhaco&&(S.pa=(S.pa==null?5:S.pa)-dt)<=0){S.pa=12*q;const X=pick(RLSUR);addNum(p.x,p.y-78,X[0],true,'gold');fx('ring',p.x,p.y,64,.4,'#ff8ae0');glyphs(p.x,p.y-26,'estrela','#ffd84a',LOW?3:7,150);rlDep(()=>X[1](p))}
 if(R.s_abobora){if(p.moving&&(S.ap=(S.ap||0)-dt)<=0&&S.ab.length<6){S.ap=1.5*q;S.ab.push({x:p.x,y:p.y+6,l:14,a:.5})}for(const a of S.ab){a.l-=dt;if((a.a-=dt)<=0&&!a.x0){const e=nearest(a.x,a.y,44+AR(6));if(e||a.l<=0){a.x0=1;rlDep(()=>{explodeFx('fogo',a.x,a.y,AR(88));hitArea(a.x,a.y,AR(88),rlD(1.35),'rel',130);sfx('boom')})}}}S.ab=S.ab.filter(a=>!a.x0)}
 if(R.b_gerente&&G.gold>0)G.gold=Math.max(0,G.gold-G.gold*.01*dt);
 if(R.b_vorath){if(S.vo>0){S.vo-=dt;p.buff.tempo=Math.max(p.buff.tempo||0,.12);if(!LOW&&Math.random()<.5)flame(p.x+rnd(-16,16),p.y-rnd(10,50),1)}else if((S.vc=(S.vc==null?6:S.vc)-dt)<=0){S.vc=20;S.vo=5;fx('ring',p.x,p.y,170,.6,'#ffb03a');fx('pillar',p.x,p.y,40,.7,'#ff8a2a');shakeIt(.2);sfx('boss')}}
 if(R.s_fim&&(S.bn=(S.bn||0)-dt)<=0){S.bn=.5;let n=0;near(p.x,p.y,330,e=>{if(tgOk(e)&&!e.boss)n++});if(n>=22){const c=cjGroups(1,120);if(c.length){S.bn=14*q;G.zones.push({k:'hole',x:c[0].x,y:c[0].y,R:AR(150),life:3,max:3,tick:.25,tt:.1,dmg:rlD(2.8),pull:320,src:'rel',rot:0});sfx('boss')}}}}
const rlDrone=(p,i)=>[p.x+(i?46:-46),p.y-62+Math.sin(G.t*3+i*2)*5],rlChama=(p,i)=>{const a=G.t*2.2+i*TAU/9;return[p.x+Math.cos(a)*46,p.y-22+Math.sin(a)*24]};
// what the friend also sees
{const w=f=>function(a,b,c){return NET&&!COS?pwRun(()=>f(a,b,c)):f(a,b,c)};rlHit=w(rlHit);rlKill=w(rlKill);rlHurt=w(rlHurt);rlTick=w(rlTick);PWS.rel=1}
// ----- drawing -----
const RLFX={
 rlfoice(f,t){const a=-2.6+t*5.2,r=Math.min(f.R,430);add(1);ctx.save();ctx.translate(f.x,f.y-10);ctx.rotate(a);const g=ctx.createRadialGradient(0,0,r*.25,0,0,r);g.addColorStop(0,'rgba(200,214,255,0)');g.addColorStop(.72,'rgba(200,214,255,'+.5*(1-t)+')');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r,-1.5,.1);ctx.fill();ctx.strokeStyle=rgba('#ffffff',.9*(1-t));ctx.lineWidth=7*(1-t)+1;ctx.beginPath();ctx.arc(0,0,r*.86,-1.1,.1);ctx.stroke();ctx.restore();add(0);fxi('scythe',0,f.x+Math.cos(a+.05)*r*.5,f.y-10+Math.sin(a+.05)*r*.5,a+Math.PI*.75,7,1-t*.6)},
 rlonda(f,t){const x=f.x+f.v*(f.max-f.life),s=Math.sign(f.v),H0=f.R,a=Math.min(1,t*8,(1-t)*8);ctx.save();ctx.globalAlpha=a;const g=ctx.createLinearGradient(x-s*110,0,x+s*26,0);g.addColorStop(0,'rgba(60,140,230,0)');g.addColorStop(.6,'rgba(70,160,240,.5)');g.addColorStop(.92,'rgba(170,230,255,.85)');g.addColorStop(1,'rgba(255,255,255,.95)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-s*110,f.y-H0);for(let i=0;i<=16;i++){const y=f.y-H0+i/16*H0*2;ctx.lineTo(x+s*(10+Math.sin(y*.045+G.t*9)*11),y)}ctx.lineTo(x-s*110,f.y+H0);ctx.fill();if(!LOW){ctx.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<22;i++){const y=f.y-H0+((i*97+G.t*40)%(H0*2));ctx.fillRect(snap(x+s*(4+Math.sin(y*.045+G.t*9)*11)),snap(y),4.5,3)}}ctx.restore()},
 rlneve(f){const k=f.max-f.life,x=f.x+f.vx*k,y=f.y+f.vy*k,r=AR(24+k*26);shadow(x,y+r*.72,r);ctx.save();ctx.translate(x,y-r*.1);const g=ctx.createRadialGradient(-r*.3,-r*.4,r*.1,0,0,r);g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#dcecfa');g.addColorStop(1,'#8fb4d8');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.strokeStyle='#4a6a92';ctx.lineWidth=2;ctx.stroke();ctx.rotate(k*6);ctx.strokeStyle='rgba(120,160,200,.55)';ctx.lineWidth=2.5;for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(Math.cos(i*1.6)*r*.45,Math.sin(i*1.6)*r*.45,r*.2,i,i+2);ctx.stroke()}ctx.restore()},
 rlarv(f,t){const k=Math.min(1,t*14)*Math.min(1,(1-t)*12),r=AR(120);add(1);ell(f.x,f.y+6,.5,()=>{radial(r,[[0,rgba('#6ae08a',.05)],[.85,rgba('#6ae08a',.16*k)],[1,rgba('#d8ffb0',0)]]);ringGlow(0,0,r,'#6ae08a',.45*k,2)});add(0);if(k>.02)decSpr('mangue0',0,f.x,f.y+10,.9*k)}};
{const f=drawFX;drawFX=()=>{for(const q of G.fx){const D=RLFX[q.k];if(D)D(q,1-q.life/q.max)}f();rlVolta()}}
// pearl, drones, flames and pumpkins of the relics in use
function rlVolta(){const d=p=>{const R=p.rl;if(!R||p.down)return;
  if(R.b_seda){const a=G.t*1.7,x=p.x+Math.cos(a)*56,y=p.y-20+Math.sin(a)*30;add(1);glow(x,y,20,'#6affc8',.9,true);add(0)}
  if(R.b_titamec)for(let i=0;i<2;i++){const[x,y]=rlDrone(p,i);add(1);glow(x,y,15,'#ff9a4a',.5);add(0);sprDraw('drone',null,0,SPR.drone.A.w[1][Math.floor(G.t*9+i)%4],x,y+12,i===1,qk(.75),1,0)}
  if(R.b_vorath&&!p.al&&rlS().vo>0){add(1);glow(p.x,p.y-52,34,'#ffb03a',.9,true);add(0)}
  if(R.s_raposa){const n=p.al?5:Math.floor(rlS().fl||0);for(let i=0;i<n;i++){const[x,y]=rlChama(p,i);add(1);glow(x,y,13,'#ff8a2a',.9,true);add(0)}}};
 d(G.p);if(nOn())d(NET.al.p);const S=G.rs;if(S){for(const a of S.ab)decSpr('abob1',0,a.x,a.y+8,a.a>0?.6:.9+Math.sin(G.t*6+a.x)*.05);if(!LOW&&S.vn.length){add(1);for(const e of S.vn)if(vis(e.x,e.y,30))glow(e.x,e.y-e.r,e.r*1.1,'#8aff4a',.4);add(0)}}}
// icons next to the other effects of the match
function rlBuf(p){const S=G.rs||{};return Object.keys(p.rl).map(k=>['rel:'+k,0,k==='s_dragao'&&S.tr?'+'+Math.min(60,S.tr*4)+'%':k==='s_ceifador'?(S.cf||0)+'':k==='b_lich'&&(S.tfi||0)>G.t?Math.ceil(S.tfi-G.t)+'s':k==='b_vorath'&&S.vo>0?Math.ceil(S.vo)+'s':'relíquia'])}

// ================= COLLECTION =================
// inside the album: what each one does, who keeps it and how likely it is to fall
let albT='cartas';
const relBar=()=>`<div class="sgm" id="albt"><button data-alb="cartas" class="${albT==='cartas'?'on':''}" aria-pressed="${albT==='cartas'}">Cartas</button><button data-alb="rel" class="${albT==='rel'?'on':''}" aria-pressed="${albT==='rel'}">Relíquias</button></div>`;
function relTela(){const K=RELK(),n=K.filter(relTem).length;$('albumo').querySelector('.hd>span').textContent='Relíquias';$('acount').textContent=n+'/'+K.length;$('atot').textContent='O último chefe e o chefe secreto de cada lugar guardam uma relíquia. São acessórios: dá para usar 2. Uma repetida deixa a sua mais forte.';$('actop').innerHTML='';
 $('alist').className='relg';$('alist').innerHTML=K.map(k=>{const it=relTem(k),R=REL[k],M=relMapa(k),vi=it||STB(k)>0;return`<button class="relc${it?'':' no'}" ${it?`data-rit="${it.id}"`:'disabled'} style="--c:${R.c}">${img('rel:'+k+(it?'':'?'))}<span><b>${R.n}${it&&it.ref?' +'+it.ref:''}</b><small>${R.d}</small><em>${vi?BOSS[k].n:'Chefe ainda não derrotado'} · ${M.nome}${it?'':` · ${Math.round(relCh(k)*100)}%`}</em></span></button>`}).join('')}
caAlbum=(f=>function(){$('alist').className='album';$('albumo').querySelector('.hd>span').textContent='Álbum de cartas';if(!$('albt'))$('atot').insertAdjacentHTML('beforebegin','<div id="albtw"></div>');$('albtw').innerHTML=relBar();if(albT==='rel'){relTela();if(!$('albumo').classList.contains('on'))openOv('albumo');return}f.apply(this,arguments)})(caAlbum);
$('albumo').addEventListener('click',e=>{const a=e.target.closest('[data-alb]'),r=e.target.closest('[data-rit]');if(a){albT=a.dataset.alb;sfx('coin');$('alist').parentNode.scrollTop=0;caAlbum();e.stopImmediatePropagation()}else if(r){e.stopImmediatePropagation();showItem(+r.dataset.rit)}},true);
// the two of each place, on the map screen
const relMapaHtml=id=>{const M=MAPS[id],K=[M.bosses[5],M.sec].filter(k=>REL[k]&&!M.esp);return K.length?`<div class="relm">${K.map(k=>{const t=relTem(k);return`<span class="${t?'':'no'}" data-dica="${t?esc(REL[k].n):'Relíquia de '+esc(STB(k)?BOSS[k].n:'um chefe daqui')}">${img('rel:'+k+(t?'':'?'))}<small>${t?REL[k].n:'Relíquia: '+(STB(k)?BOSS[k].n:'?')}</small></span>`}).join('')}</div>`:''};
drawMap=(f=>function(){f.apply(this,arguments);const h=$('wsel').querySelector('.wic.bs');if(h&&save.mapU[wsel])h.insertAdjacentHTML('afterend',relMapaHtml(wsel))})(drawMap);

// ================= ENCHANTING WITH LOCKS =================
// Each bonus has a padlock. The closed ones stay; only the others are drawn again. Each lock makes it dearer.
const encT=it=>(it.tv||[]).filter(k=>k in it.st&&k!==it.mn),encN=it=>Object.keys(it.st).length,encMx=it=>Math.max(0,encN(it)-2);
const encCost=it=>Math.round((4+it.rar*5)*Math.pow(2.2,encT(it).length));
function encGo(it){const c=encCost(it);if(save.po<c||encN(it)<2)return false;save.po-=c;stAdd('enc');const n=encN(it),mn=it.mn||Object.keys(it.st)[0],T=encT(it),old=Object.keys(it.st),st={[mn]:it.st[mn]},pool=BASES[it.base].x.concat(BASES[it.base].x,Object.keys(STATS));for(const k of T)st[k]=it.st[k];let g=0;while(Object.keys(st).length<n){const k=pick(pool);if(!(k in st)&&(g++>60||!old.includes(k)||Math.random()<.35))st[k]=rollStat(k,it.rar,it.tier||0,false)}
 // the locked ones keep their place in the list
 const o={};for(const k of old)if(k in st)o[k]=st[k];for(const k in st)if(!(k in o))o[k]=st[k];it.st=o;it.mn=mn;it.tv=T;return true}
function encLock(it,k){const T=encT(it);it.tv=T.includes(k)?T.filter(q=>q!==k):T.length<encMx(it)?T.concat(k):T}
const cadeado=on=>`<svg viewBox="0 0 20 22" width="15" height="17" aria-hidden="true"><path d="${on?'M5 10V7a5 5 0 0 1 10 0v3':'M5 10V6a5 5 0 0 1 9.6-2'}" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="2.5" y="9.5" width="15" height="11" rx="2.5" fill="currentColor"/></svg>`;
