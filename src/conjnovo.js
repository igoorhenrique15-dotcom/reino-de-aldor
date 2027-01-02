// ================= NEW SETS, ITEMS, MYTHIC EFFECTS AND RELICS OF THE TEN LANDS =================
// They fall only there. ter = 1 marks them everywhere; the icons live in the relic picture (art/build_rel.py, it_kind + rarity).
const terLa=()=>!!G&&TERRAS.includes(G.map);
// ----- kinds of item: what comes with the main bonus is always attack, and every number is 12% higher -----
Object.assign(BASES,{
 lanca:{s:'arma',m:'dmg',x:['critd','chefe','spd'],n:['Lança de Madeira','Lança Azul','Lança Florida','Lança de Cristal','Tridente das Marés']},
 besta:{s:'arma',m:'dmg',x:['critd','chefe','area'],n:['Besta Simples','Besta de Bronze','Besta de Mitril','Besta do Vigia','Besta do Inferno']},
 orbe:{s:'arma',m:'dmg',x:['area','cd','critd'],n:['Orbe de Vidro','Orbe do Mar','Orbe Pulsante','Orbe do Breu','Orbe do Cosmos']},
 cetro:{s:'arma',m:'dmg',x:['petd','area','reg'],n:['Cetro de Cobre','Cetro do Bosque','Cetro Azul','Cetro da Lua','Cetro da Caveira']},
 trompa:{s:'arma',m:'dmg',x:['area','cd','spd'],n:['Trompa de Osso','Trompa do Mar','Trompa de Guerra','Trompa do Sol','Trompa do Fim']},
 coroa:{s:'elmo',m:'dmg',x:['chefe','crit','critd'],n:['Coroa de Prata','Coroa de Jade','Coroa Rubra','Coroa do Sol','Coroa das Dez Terras']},
 escama:{s:'armadura',m:'hp',x:['dmg','def','critd'],n:['Escama do Brejo','Escama de Gelo','Escama de Pérola','Escama de Mercúrio','Escama da Tormenta']},
 pele:{s:'capa',m:'esq',x:['crit','dmg','critd'],n:['Pele de Urso','Pele de Onça','Pele de Serpe','Manto das Gemas','Manto do Relâmpago']},
 greva:{s:'botas',m:'spd',x:['dmg','crit','cd'],n:['Grevas de Bronze','Grevas de Prata','Grevas Rubras','Grevas do Breu','Grevas do Sol']},
 paves:{s:'escudo',m:'def',x:['dmg','hp','chefe'],n:['Pavês','Pavês Azul','Pavês do Lobo','Pavês do Mar','Pavês do Rei Eterno']},
 luva:{s:'acess',m:null,x:['dmg','critd','crit','cd','chefe'],n:['Luva de Couro','Luva do Bosque','Luva Rúnica','Luva de Prata','Luva do Titã']},
 runa:{s:'acess',m:null,x:['area','cd','dmg','roubo','petd'],n:['Runa do Brejo','Runa da Mata','Runa do Caos','Runa do Inferno','Runa do Cosmos']}});
const TBAS=['lanca','besta','orbe','cetro','trompa','coroa','escama','pele','greva','paves','luva','runa'];for(const k of TBAS){BASES[k].ter=1;BASES[k].k=1.12}
for(const[c,k]of[['paladino','lanca'],['guerreiro','lanca'],['arqueiro','besta'],['mago','orbe'],['bruxo','orbe'],['filosofo','orbe'],['druida','cetro'],['sacerdote','cetro'],['bardo','trompa'],['paladino','paves'],['guerreiro','paves']])if(CLASSES[c]&&!CLASSES[c].af.includes(k))CLASSES[c].af.push(k);
// ----- sets -----
Object.assign(CONJ,{
 colhedor:{n:'do Colhedor',c:'#ffd24a',ic:'foice',b:[['+22% dano',{dmg:22}],['+65% dano crítico',{critd:65}],['+38% dano',{dmg:38}]],pw:['Colheita','A cada 30 abates, uma foice gira em volta de você e corta a horda','A cada 18 abates, mais forte, e +30% de dano em quem não é elite nem chefe']},
 encantado:{n:'dos Encantados',c:'#7affc0',icx:['d','mtflo0',.72],b:[['+12% velocidade',{spd:12}],['+16% esquiva',{esq:16}],['+22% área',{area:22}]],pw:['Passo do Curupira','Andando, deixa pegadas de fogo que queimam quem passar','Pegadas duas vezes mais fortes, e +30% de dano enquanto anda']},
 enxame:{n:'do Enxame',c:'#ffc83a',icx:['s','abelham'],b:[['+45% dano de pets',{petd:45}],['+20% vida e +14% dano',{hp:20,dmg:14}],['+45% dano de pets',{petd:45}]],pw:['Ferrão','Abelhas saem de você sem parar e caçam os inimigos','Sai o dobro de abelhas, elas curam você, e +22% de dano']},
 rasol:{n:'do Sol Eterno',c:'#ffe06a',icx:['d','tfampu',.58],b:[['+28% dano em chefes',{chefe:28}],['-13% recarga',{cd:13}],['+34% dano',{dmg:34}]],pw:['Relógio de Sol','A cada 10 s, o tempo para por 1,5 s para a horda','Para por 2,5 s, e com o tempo parado seu dano aumenta 50%']},
 mare:{n:'da Maré',c:'#6ad8ff',icx:['d','mrcon0',.72],b:[['+15% área',{area:15}],['+28% vida',{hp:28}],['-16% recarga',{cd:16}]],pw:['Maré Alta','A cada 6 s, uma onda sai de você, fere, empurra e deixa lento','A onda volta e puxa a horda, e +28% de dano em quem está lento']},
 luarubra:{n:'da Lua Rubra',c:'#ff4a6a',icx:['d','ablua',.52],b:[['+1,6% roubo de vida',{roubo:1.6}],['+24% vida',{hp:24}],['+2% roubo de vida',{roubo:2}]],pw:['Lua Rubra','Seu dano aumenta conforme a vida cai: até +35%','De +15% a +60%, e cada elite vencido cura 10% da vida']},
 expresso:{n:'do Expresso',c:'#ffb03a',icx:['d','estrm0',.34],b:[['+12% velocidade',{spd:12}],['+22% dano',{dmg:22}],['+9% crítico',{crit:9}]],pw:['Trem das Três','A cada 9 s, um trem atravessa a horda','São dois trens, um de cada lado, e +30% de dano em chefes']},
 circuito:{n:'do Circuito',c:'#5af0ff',icx:['d','neger',.58],b:[['+7% crítico',{crit:7}],['-13% recarga',{cd:13}],['+75% dano crítico',{critd:75}]],pw:['Curto-Circuito','A cada 30 acertos, uma descarga salta em 8 inimigos','Salta em 16, uma magia recarrega na hora, e +24% de dano']},
 tesouro:{n:'do Tesouro',c:'#ffd84a',icx:['d','nites0',.4],b:[['+45% ouro',{ouro:45}],['+45% sorte',{sorte:45}],['+36% dano',{dmg:36}]],pw:['Febre do Ouro','Cada moeda que você pega dá +1% de dano por 9 s, até +25%','Até +50%, e cada moeda cura um pouco']},
 cosmos:{n:'do Cosmos',c:'#b48aff',icx:['s','estrelav'],b:[['+15% área',{area:15}],['+26% dano',{dmg:26}],['-16% recarga',{cd:16}]],pw:['Estrela Cadente','A cada 12 magias, uma estrela cai no maior grupo e puxa quem está perto','A cada 8 magias, e +25% de dano por 4 s depois da queda']}});
const TCJ=['colhedor','encantado','enxame','rasol','mare','luarubra','expresso','circuito','tesouro','cosmos'];for(const k of TCJ)CONJ[k].ter=1;
for(const[f,l]of Object.entries({dano:['colhedor','expresso','tesouro'],critico:['circuito','colhedor','expresso'],magia:['cosmos','rasol','mare'],tanque:['luarubra','mare'],feras:['enxame','encantado'],fortuna:['tesouro','enxame']}))FOCO[f].s.push(...l);
// ----- mythic effects -----
Object.assign(UNIQ,{milha:['Colheita Farta','Cada abate dá +0,6% de dano por 6 s, até +30%'],redem:['Redemoinho','Ao ser atingido, joga a horda para longe. Uma vez a cada 4 s'],meleca:['Mel nas Mãos','20% de chance de prender no mel: o inimigo fica lento e recebe 18% mais dano'],relogio:['Relógio Parado','A cada 14 s, o tempo para por 2 s para a horda'],folego:['Pulmão de Aço','Com a vida cheia: +20% de dano. O ar do Reino Submerso dura o dobro'],fiosol:['Fio de Sol','Elites e chefes recebem 20% mais dano'],trilho:['Bilhete Dourado','A cada 18 s, um trem atropela a horda'],fio:['Fio Desencapado','Críticos têm 15% de chance de dar choque em 5 inimigos'],ninho:['Ovo de Bolso','Um filhote de dragão luta ao seu lado'],fenda:['Fenda','Andando, a cada 5 s você abre uma fenda que puxa e fere']});
const UQT=['milha','redem','meleca','relogio','folego','fiosol','trilho','fio','ninho','fenda'];
// ----- where they come from -----
{const f=genItem;genItem=(rar,o)=>{o=o||{};const la=o.ter||terLa();
  if(!o.base){const slot=o.slot||pick(ISLOTS),nv=!!o.ter||la&&Math.random()<.5,c=Object.keys(BASES).filter(k=>BASES[k].s===slot&&!!BASES[k].ter===nv),af=o.cls?c.filter(k=>CLASSES[o.cls].af.includes(k)):[];o=Object.assign({},o,{slot,base:af.length&&Math.random()<(slot==='arma'?.85:.65)?pick(af):pick(c)})}
  const it=f(rar,o),B=BASES[it.base];if(B.k)for(const k in it.st)it.st[k]=rdec(it.st[k]*B.k,k);if(rar===4&&la&&!o.semUq&&Math.random()<.6)it.uq=pick(UQT);return it}}
{const f=cjRoll;cjRoll=o=>{for(let i=0;i<30;i++){const k=f(o);if(!CONJ[k].ter||terLa()||o.ter)return k}return'dragao'}}
{const f=cjPowK;cjPowK=p=>{let v=f(p);for(const k in p.sp||{})if(CONJ[k].ter)v+=CJV[p.sp[k]]*.3*cjCom(p);return v}}
{const f=cjWorth;cjWorth=(cls,cj,foco)=>{let v=f(cls,cj,foco);for(const k in cj){const l=cjLv(cj[k]);if(l&&CONJ[k].ter)v+=CJV[l]*.3}return v}}
// ----- icons -----
{const f=paintIcon;paintIcon=key=>{const[kind,id,ex]=key.split(':');
 if(kind==='it'&&BASES[id]&&BASES[id].ter){iconBg(RARS[+ex||0].c,true);const R=RELF['it_'+id+(+ex||0)];if(!RELIM||!R)return;const s=Math.min(1.4,38/Math.max(R[2],R[3]));ctx.imageSmoothingEnabled=false;ctx.drawImage(RELIM,R[0],R[1],R[2],R[3],24-R[2]*s/2,24-R[3]*s/2,R[2]*s,R[3]*s);return}
 if(kind==='cj'&&CONJ[id]&&CONJ[id].icx){const[q,n,s]=CONJ[id].icx;iconBg(CONJ[id].c);if(q==='s'){sprFit(n,null,f0(n),24,42,38,34);return}const r=DECS[n]&&DECS[n][0];if(r&&IMG.d){ctx.save();rr(3,3,42,42,9);ctx.clip();ctx.imageSmoothingEnabled=false;ctx.drawImage(IMG.d,r[0],r[1],r[2],r[3],24-r[2]*s/2,24-r[3]*s/2,r[2]*s,r[3]*s);ctx.restore()}return}
 f(key)}}

// ================= POWERS =================
const TW=f=>function(a,b,c,d){return NET&&!COS?pwRun(()=>f(a,b,c,d)):f(a,b,c,d)};
// time stops for the monsters: s seconds. In a room the host is told, because the monsters are his
function terPara(s){if((G.rgTp||0)<G.t+s)G.rgTp=G.t+s;if(NET&&NET.run)nR(['rg','tempo',0,0,s,0]);fx('ring',G.p.x,G.p.y,380,.7,'#ffe27a');tone(880,.9,'sine',.045,330)}
{const f=rgMsg;rgMsg=m=>{if(m[1]==='tempo'){if(G)G.rgTp=Math.max(G.rgTp||0,G.t+Math.min(4,+m[4]||0));return}f(m)}}
// a train of the hero: it crosses the screen over the largest group near him
function terTrem(dmg,src,oy){const p=G.p,c=cjGroups(1,90)[0];if(!c)return false;const D=oy?(oy>0?1:-1):Math.random()<.5?1:-1,y=c.y+(oy||0),x0=p.x-D*(VW+180),n=Math.ceil((VW*2+420)/96);fx('rltrem',x0,y,60,(VW*2+900)/1500,'#ffd24a',{d:D});for(let i=0;i<n;i++)rlDep(()=>{hitArea(x0+D*i*96,y,AR(58),dmg,src,340)},.03+i*.064);tone(300,.6,'square',.03,200);shakeIt(.25);return true}
RLFX.rltrem=(f,t)=>{const D=f.d,h=f.x+D*1500*(f.max-f.life),w=300*PX*.72;ctx.globalAlpha=Math.min(1,(1-t)*6);add(1);glow(h,f.y-20,120,'#fff0b0',.7);add(0);for(let i=1;i>=0;i--){const r=DECS[i?'estrm1':'estrm0'][0],x=h-D*(i*w*.965+w/2);ctx.save();ctx.translate(snap(x),snap(f.y+34-r[3]*PX*.72));if(D<0)ctx.scale(-1,1);ctx.imageSmoothingEnabled=false;ctx.drawImage(IMG.d,r[0],r[1],r[2],r[3],-w/2,0,w,r[3]*PX*.72);ctx.restore()}ctx.globalAlpha=1};
ALLY.dragaoz={s:'filhoted',k:1,spd:250,cd:.55,reach:28,r:13,col:'#ff8a4a'};
// ----- sets -----
{const f=cjMul;cjMul=(e,src)=>{let m=f(e,src),k=0;const p=G.p,s=p.sp,S=cjS();
 if(s.colhedor>1&&!e.boss&&!e.elite)k+=.3;if(s.encantado>1&&p.moving)k+=.3;if(s.enxame>1)k+=.22;if(s.rasol>1&&G.rgTp>G.t)k+=.5;if(s.mare>1&&e.slow>0)k+=.28;
 if(s.luarubra){const q=1-clamp(p.hp/p.maxHp,0,1);k+=s.luarubra>1?Math.min(.6,.15+q*.75):Math.min(.35,q*.5)}
 if(s.expresso>1&&e.boss)k+=.3;if(s.circuito>1)k+=.24;if(s.tesouro)k+=(S.te||0)*.01;if(s.cosmos>1&&S.co>G.t)k+=.25;return m*(1+k*cjCom(p)*(e.mega?.5:1))}}
const CNX={set:1,rel:1,rg:1,uq:1,expl:1,bomba:1,barreira:1};
const cnHit=TW((e,crit,src)=>{if(!src||CNX[src]||CASRC[src])return;const p=G.p,s=p.sp,S=cjS();if(s.circuito&&(S.ci=(S.ci||0)+1)>=30&&cjRdy('circuito',1)){S.ci=0;const l=s.circuito,x=e.x,y=e.y-20;cjLater(()=>{chain(x,y,230,l>1?16:8,cjD('circuito',l>1?4.4:3.6),'set','#5af0ff');fx('ring',p.x,p.y,70,.35,'#5af0ff');if(l>1){let w=null;for(const id in p.weapons)if(!SK[id].fin&&(!w||p.weapons[id].cd>w.cd))w=p.weapons[id];if(w)w.cd=Math.min(w.cd,.08)}})}});
const cnKill=TW((e,src)=>{const p=G.p,s=p.sp,S=cjS();if(s.luarubra>1&&e.elite)heal(p.maxHp*.1,1);if(src==='set'||src==='rel'||src==='rg')return;
 if(s.colhedor&&(S.ce=(S.ce||0)+1)>=(s.colhedor>1?18:30)&&cjRdy('colhedor',1.6)){S.ce=0;const l=s.colhedor;cjLater(()=>{const R=AR(l>1?215:185);fx('rlfoice',p.x,p.y,R*1.15,.5,'#ffd24a');hitArea(p.x,p.y,R,cjD('colhedor',l>1?4.6:3.2),'set',120);shakeIt(.12);sfx('dark')})}});
const cnCast=TW(()=>{const p=G.p,s=p.sp,S=cjS();if(s.cosmos&&(S.cs2=(S.cs2||0)+1)>=(s.cosmos>1?8:12)&&cjRdy('cosmos',1.8)){S.cs2=0;const l=s.cosmos;cjLater(()=>{const g=cjGroups(1,110)[0];if(!g)return;const R=AR(l>1?138:118);G.zones.push({k:'hole',x:g.x,y:g.y,R,life:.95,max:.95,tick:.3,tt:.1,dmg:cjD('cosmos',.5),pull:260,src:'set',rot:0});G.meteors.push({x:g.x,y:g.y,t:.9,max:.9,R,dmg:cjD('cosmos',l>1?4.6:4.2),src:'set'});S.co=G.t+4.9})}});
const cnTick=TW(dt=>{const p=G.p,s=p.sp,S=cjS(),q=Math.sqrt(p.cdMul);
 if(s.encantado&&p.moving&&(S.en=(S.en||0)-dt)<=0){S.en=.34;const l=s.encantado;G.zones.push({k:'fogoP',x:p.x,y:p.y+8,R:AR(36),life:2.6,max:2.6,tick:.4,tt:.1,dmg:cjD('encantado',l>1?.72:.36),src:'set'})}
 if(s.enxame&&(S.ex=(S.ex||0)-dt)<=0){const l=s.enxame;S.ex=cjShots('enxame',l>1?4:2,1.25*(p.petMul>1?Math.sqrt(p.petMul):1),{col:'#ffd24a',r:5,life:2.4})?.55*q:.3;if(l>1)heal(p.maxHp*.004,1)}
 if(s.rasol&&(S.rs=(S.rs==null?4:S.rs)-dt)<=0){S.rs=sortedTargets().length?10*q:.5;if(S.rs>.6){const l=s.rasol,R=AR(170);terPara(l>1?2.5:1.5);fx('smite',p.x,p.y,R*.6,.6,'#ffe06a');hitArea(p.x,p.y,R,cjD('rasol',l>1?3:2),'set',40);sfx('holy')}}
 if(s.mare&&(S.ma=(S.ma==null?2:S.ma)-dt)<=0){const t=sortedTargets().length;S.ma=t?6*q:.5;if(t){const l=s.mare,R=AR(l>1?215:190),x=p.x,y=p.y;fx('ring',x,y,R,.5,'#6ad8ff');fx('ring',x,y,R*.6,.4,'#ffffff');hitArea(x,y,R,cjD('mare',l>1?3:2.4),'set',260,3);sfx('boom');if(l>1)cjLater(()=>{fx('ring',p.x,p.y,R*.5,.5,'#3aa0ff');near(p.x,p.y,R*1.15,e=>{if(!tgOk(e)||e.boss)return;const d=Math.hypot(p.x-e.x,p.y-e.y)||1;e.vx+=(p.x-e.x)/d*(d>90?330:60);e.vy+=(p.y-e.y)/d*(d>90?330:60)});hitArea(p.x,p.y,R,cjD('mare',1.8),'set',0,2)},.75)}}
 if(s.expresso&&(S.xp=(S.xp==null?3:S.xp)-dt)<=0){const l=s.expresso,d=cjD('expresso',l>1?8:7);S.xp=(l>1?terTrem(d,'set',48)&&terTrem(d,'set',-48):terTrem(d,'set'))?9*q:.6}
 if(s.tesouro&&S.te>0&&(S.teT-=dt)<=0)S.te=Math.max(0,S.te-dt*12)});
{const f=cjHit;cjHit=(e,c,s)=>{f(e,c,s);cnHit(e,c,s)};const g=cjKill;cjKill=(e,s)=>{g(e,s);cnKill(e,s)};const h=cjCast;cjCast=()=>{h();cnCast()};const t=cjTick;cjTick=dt=>{t(dt);cnTick(dt)};
 const c=cjCoin;cjCoin=()=>{c();const p=G.p,s=p.sp,S=cjS();if(s.tesouro){S.te=Math.min(s.tesouro>1?50:25,(S.te||0)+1);S.teT=9;if(s.tesouro>1)heal(p.maxHp*.004,1)}};
 const b=cjBuf;cjBuf=p=>{const S=G.cs||{};return b(p).map(x=>x[0]==='cj:tesouro'&&S.te>=1?[x[0],x[1],'+'+Math.round(S.te*cjCom(p))+'%']:x)}}
// ----- mythic effects: p.tu is on when the hero wears any of them -----
{const f=mkPlayer;mkPlayer=cls=>{const p=f(cls);p.tu=UQT.some(k=>p.uq[k])?1:0;if(p.rl&&p.rl.b_maedragao)p.petMul*=1.6;return p}}
const tuS=()=>G.tu||(G.tu={});
function tuMul(e){const p=G.p,U=p.uq,S=tuS();let m=1;if(U.milha)m+=Math.min(.3,(S.mi||0)*.006);if(U.meleca&&e.mlT>G.t)m+=.18;if(U.folego&&p.hp>=p.maxHp*.98)m+=.2;if(U.fiosol&&(e.boss||e.elite))m+=.2;return e.mega?1+(m-1)*.5:m}
function tuVez(k,cd){const S=tuS();if((S['t'+k]||0)>G.t&&S['t'+k]-G.t<cd+1)return false;S['t'+k]=G.t+cd;return true}
const tuHit=TW((e,crit,src)=>{if(!src||CNX[src]||CASRC[src])return;const U=G.p.uq;if(U.meleca&&!e.boss&&Math.random()<.2){e.mlT=G.t+3;e.slow=Math.max(e.slow,2.2)}else if(U.meleca&&e.boss&&Math.random()<.2)e.mlT=G.t+3;if(U.fio&&crit&&Math.random()<.15&&tuVez('fio',.35)){const x=e.x,y=e.y-20;rlDep(()=>chain(x,y,220,5,rlD(2.6),'uq','#5af0ff'))}});
const tuKill=TW((e,src)=>{const U=G.p.uq,S=tuS();if(U.milha){S.mi=Math.min(50,(S.mi||0)+1);S.miT=6}});
const tuHurt=TW(()=>{const p=G.p;if(p.uq.redem&&tuVez('rd',4)){const x=p.x,y=p.y;rlDep(()=>{const R=AR(165);fx('ring',x,y,R,.45,'#d4f6dc');fx('ring',x,y,R*.6,.35,'#ffffff');hitArea(x,y,R,rlD(1.8),'uq',520,0,.5);sfx('leaf')})}});
const tuTick=TW(dt=>{const p=G.p,U=p.uq,S=tuS(),q=rlQ();if(S.mi>0&&(S.miT-=dt)<=0)S.mi=Math.max(0,S.mi-dt*25);
 if(U.relogio&&(S.rg=(S.rg==null?5:S.rg)-dt)<=0){S.rg=sortedTargets().length?14*q:.5;if(S.rg>.6)terPara(2)}
 if(U.trilho&&(S.tr=(S.tr==null?6:S.tr)-dt)<=0)S.tr=terTrem(rlD(5.5),'uq')?18*q:.6;
 if(U.ninho&&(S.ni=(S.ni||0)-dt)<=0){S.ni=6;summon('dragaoz',1,14,rlD(1.7)*p.petMul,'uq')}
 if(U.fenda&&p.moving&&(S.fe=(S.fe==null?2:S.fe)-dt)<=0){S.fe=5*q;G.zones.push({k:'hole',x:p.x,y:p.y,R:AR(88),life:2.2,max:2.2,tick:.3,tt:.1,dmg:rlD(1.5),pull:210,src:'uq',rot:0});sfx('dark')}});
PWS.uq=1;
// ----- relics -----
Object.assign(REL,{
 b_donomilho:{n:'Chapéu do Dono do Milharal',m:'crit',c:'#ffd24a',d:'A cada 7 s, 5 corvos atacam primeiro chefes e elites'},
 s_visitante:{n:'Disco do Visitante',m:'cd',c:'#9affa0',d:'A cada 11 s, uma luz leva embora os 6 monstros comuns mais próximos'},
 b_boitata:{n:'Olho do Boitatá',m:'dmg',c:'#ffa03a',d:'Uma cobra de fogo gira em volta de você e queima quem ela toca'},
 s_curupira:{n:'Pegada ao Contrário',m:'esq',c:'#7aff8a',d:'20% de chance de o golpe errar você e confundir quem está em volta'},
 b_imperatriz:{n:'Favo Real',m:'reg',c:'#ffc83a',d:'A cada 11 s deixa mel no chão: cura você e prende a horda'},
 s_tecela:{n:'Teia Dourada',m:'area',c:'#ffe07a',d:'A cada 9 s enreda o maior grupo. Quem está na teia recebe 30% mais dano'},
 b_reieterno:{n:'Cajado do Rei Eterno',m:'hp',c:'#ffd84a',d:'O golpe que mataria você para o tempo por 4 s e devolve 60% da vida. Volta a valer em 200 s'},
 s_apis:{n:'Chifre do Sol',m:'critd',c:'#ffe8a0',d:'A cada 55 acertos, um touro de luz atravessa a horda'},
 b_devoranavio:{n:'Ventosa do Devorador',m:'roubo',c:'#ff8ad0',d:'A cada 8 s, tentáculos puxam o maior grupo para um ponto e esmagam'},
 s_fossa:{n:'Pérola das Fossas',m:'crit',c:'#7ab4ff',d:'A cada 4 s sem levar golpe: +12% de dano, até +60%. Um golpe zera'},
 b_principe:{n:'Gota da Lua de Sangue',m:'roubo',c:'#ff3a5a',d:'Cada abate cura 0,5% da vida, e o que sobra vira barreira. Com barreira: +30% de dano'},
 s_carmim:{n:'Leque de Lady Carmim',m:'esq',c:'#ff7a9a',d:'A cada 4 s, 12 pétalas cortantes caçam a horda'},
 b_maquinista:{n:'Apito do Maquinista',m:'chefe',c:'#ffb04a',d:'A cada 12 s, o trem das três passa por cima da horda'},
 s_ultimo:{n:'Bilhete sem Volta',m:'sorte',c:'#ffe08a',d:'O golpe que mataria leva você para longe com 50% da vida. Volta a valer em 120 s'},
 b_mae:{n:'Núcleo da MÃE',m:'cd',c:'#5af0ff',d:'A cada 9 magias, um laser varre a tela inteira'},
 s_prototipo:{n:'Chave X',m:'critd',c:'#8ae8ff',d:'A cada 14 s, sobrecarga: +65% de dano por 5 s'},
 b_maedragao:{n:'Dente de Leite',m:'petd',c:'#ff8a5a',d:'Pets e invocações causam 60% mais dano, e um filhote de dragão luta com você'},
 s_dourado:{n:'Coração de Ouro',m:'ouro',c:'#ffe04a',d:'Cada moeda que você pega dá +0,5% de dano até o fim da partida, até +50%'},
 b_inominavel:{n:'Fragmento do Inominável',m:'area',c:'#c87aff',d:'A cada 25 abates, uma supernova explode em volta de você'},
 s_sonhador:{n:'Espelho do Sonhador',m:'dmg',c:'#d0b0ff',d:'+30% de dano. Vencer um chefe recarrega tudo e deixa você intocável por 4 s'}});
for(const k in REL)if(!UNIQ['r_'+k])UNIQ['r_'+k]=[REL[k].n,REL[k].d];
{const f=rlMul;rlMul=e=>{let m=f(e),k=0;const p=G.p,R=p.rl,S=rlS();if(R.s_tecela&&e.teT>G.t)k+=.3;if(R.s_fossa)k+=Math.min(.6,Math.floor((G.t-(S.pf||0))/4)*.12);if(R.b_principe&&p.barrier>0)k+=.3;if(R.s_prototipo&&S.px>G.t)k+=.65;if(R.s_dourado)k+=Math.min(.5,(S.cg||0)*.005);if(R.s_sonhador)k+=.3;return m*(1+(e.mega?k*.5:k))}}
const tlHit=TW((e,crit,src)=>{if(!src||RLX[src]||CASRC[src])return;const p=G.p,R=p.rl,S=rlS();if(R.s_apis&&(S.to=(S.to||0)+1)>=55&&rlVez('to',2)){S.to=0;const a=Math.atan2(e.y-p.y,e.x-p.x),x=p.x,y=p.y;rlDep(()=>{for(let i=0;i<9;i++)rlDep(()=>{const X=x+Math.cos(a)*(30+i*58),Y=y+Math.sin(a)*(30+i*58);fx('boom',X,Y-14,AR(58),.35,'#ffe8a0');fx('pillar',X,Y,20,.35,'#ffd24a');hitArea(X,Y,AR(66),rlD(4.2),'rel',380)},.02+i*.045);fx('rltouro',x,y-6,0,.55,'#ffe8a0',{a});sfx('boss')})}});
const tlKill=TW((e,src)=>{const p=G.p,R=p.rl,S=rlS();if(R.b_principe){const v=p.maxHp*.005;if(p.hp<p.maxHp*.995)heal(v,1);else if((p.barrier||0)<p.maxHp*.25)giveBarrier((p.barrier||0)+v,8,AR(110),rlD(.3))}
 if(R.b_inominavel&&src!=='rel'&&(S.sn=(S.sn||0)+1)>=25&&rlVez('sn',2)){S.sn=0;rlDep(()=>{const r=AR(240);fx('boom',p.x,p.y-10,r,.6,'#c87aff');fx('ring',p.x,p.y,r*1.1,.6,'#f0d8ff');fx('ring',p.x,p.y,r*.6,.45,'#8ae8ff');G.flash=Math.max(G.flash,.2);shakeIt(.2);stars(p.x,p.y-20,'#e0c0ff',LOW?6:16,320);hitArea(p.x,p.y,r,rlD(3.8),'rel',180);sfx('boom')})}});
const tlTick=TW(dt=>{const p=G.p,R=p.rl,S=rlS(),q=rlQ();
 if(R.b_donomilho&&(S.co=(S.co==null?2:S.co)-dt)<=0){const L=sortedTargets();S.co=L.length?7*q:.4;if(L.length){const T=L.filter(e=>e.boss||e.elite).concat(L);for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.5;proj({src:'rel',k:'corvo',x:p.x,y:p.y-40,vx:Math.cos(a)*300,vy:Math.sin(a)*300,r:11,dmg:rlD(4.4),life:3.2,home:T[i%T.length],pierce:2,col:'#8a90ff'})}sfx('leaf')}}
 if(R.s_visitante&&(S.vi=(S.vi==null?4:S.vi)-dt)<=0){const L=sortedTargets().filter(e=>!e.boss&&!e.elite).slice(0,6);S.vi=L.length?11*q:.5;for(const e of L){const x=e.x,y=e.y;fx('pillar',x,y,26,.7,'#9affa0');fx('ring',x,y,40,.5,'#d8ffe0');rlDep(()=>{if(!e.dead)hitEnemy(e,Math.max(rlD(3),e.max*1.2/p.dmgMul),0,0,0,'rel')},.25)}if(L.length)tone(900,.6,'sine',.04,1500)}
 if(R.b_boitata&&(S.bo=(S.bo||0)-dt)<=0){S.bo=.16;const[x,y]=tlCobra(p);hitArea(x,y,AR(44),rlD(.95),'rel',40);flame(x+rnd(-10,10),y+rnd(-6,6),1)}
 if(R.b_imperatriz){if((S.fa=(S.fa==null?3:S.fa)-dt)<=0){S.fa=11*q;(S.fv||(S.fv=[])).push({x:p.x,y:p.y+6,l:7,t:.1});fx('ring',p.x,p.y,AR(110),.5,'#ffc83a');sfx('leaf')}for(const A of S.fv||[]){A.l-=dt;if((A.t-=dt)<=0){A.t=.5;const r=AR(108);hitArea(A.x,A.y,r,rlD(.8),'rel',0,1.1);if(Math.hypot(p.x-A.x,p.y-A.y)<r)heal(p.maxHp*.018,1)}}if(S.fv)S.fv=S.fv.filter(A=>A.l>0)}
 if(R.s_tecela&&(S.te=(S.te==null?3:S.te)-dt)<=0){const g=cjGroups(1,120)[0];S.te=g?9*q:.5;if(g){const r=AR(135);fx('ring',g.x,g.y,r,.5,'#ffe07a');fxs('fx1',g.x,g.y,{s:r/46,life:.5,max:.5,tint:'#ffe07a'});near(g.x,g.y,r,e=>{if(tgOk(e)&&Math.hypot(e.x-g.x,e.y-g.y)<r+e.r)e.teT=G.t+5});hitArea(g.x,g.y,r,rlD(1.6),'rel',0,3,1.5);sfx('leaf')}}
 if(R.b_devoranavio&&(S.dv=(S.dv==null?3:S.dv)-dt)<=0){const g=cjGroups(1,140)[0];S.dv=g?8*q:.5;if(g){const r=AR(160);G.zones.push({k:'hole',x:g.x,y:g.y,R:r,life:.9,max:.9,tick:.3,tt:.1,dmg:rlD(.5),pull:420,src:'rel',rot:0});rlDep(()=>{for(let i=0;i<(LOW?3:6);i++)fx('tent',g.x+Math.cos(i*1.05)*46,g.y+Math.sin(i*1.05)*32,46,.95,'#ff8ad0',{s:1.7});hitArea(g.x,g.y,r*.8,rlD(5),'rel',0,0,1.2);shakeIt(.15);sfx('boom')},.85)}}
 if(R.s_carmim&&(S.lc=(S.lc==null?1:S.lc)-dt)<=0)S.lc=rlTiros(12,2.5,{k:'flecha',col:'#ff7a9a',pierce:2})?4*q:.4;
 if(R.b_maquinista&&(S.mq=(S.mq==null?4:S.mq)-dt)<=0)S.mq=terTrem(rlD(7.5),'rel')?12*q:.6;
 if(R.s_prototipo&&(S.pr=(S.pr==null?4:S.pr)-dt)<=0){S.pr=14;S.px=G.t+5;fx('ring',p.x,p.y,90,.5,'#8ae8ff');fx('pillar',p.x,p.y,26,.5,'#8ae8ff');sfx('zap')}
 if(R.b_maedragao&&(S.dl=(S.dl||0)-dt)<=0){S.dl=6;summon('dragaoz',1,14,rlD(2.2)*p.petMul,'rel')}});
const tlCobra=p=>{const a=G.t*2.9;return[p.x+Math.cos(a)*92,p.y-6+Math.sin(a)*68,a]};
{const f=rlHit;rlHit=(e,c,s)=>{f(e,c,s);tlHit(e,c,s)};const g=rlKill;rlKill=(e,s)=>{g(e,s);tlKill(e,s)};const t=rlTick;rlTick=dt=>{t(dt);tlTick(dt)};
 const h=rlHurt;rlHurt=()=>{h();rlS().pf=G.t};
 const c=rlCast;rlCast=w=>{c(w);const p=G.p,S=rlS();if(p.rl.b_mae&&(S.lz=(S.lz||0)+1)>=9){S.lz=0;rlDep(()=>{const a=Math.random()*TAU;for(let i=0;i<3;i++)fx('ray',p.x-Math.cos(a+i*.9)*700,p.y-Math.sin(a+i*.9)*700,0,.3,'#5af0ff',{x2:p.x+Math.cos(a+i*.9)*700,y2:p.y+Math.sin(a+i*.9)*700});G.flash=Math.max(G.flash,.12);for(const e of sortedTargets())hitEnemy(e,rlD(2.5),0,0,0,'rel');sfx('zap')})}};
 const b=rlBloq;rlBloq=()=>{if(b())return true;const p=G.p;if(!p.rl.s_curupira||Math.random()>=.2)return false;p.inv=.35;addNum(p.x,p.y-62,'Errou!',false,'esq');let n=0;near(p.x,p.y,170,e=>{if(n<8&&tgOk(e)&&!e.boss){n++;e.charm=Math.max(e.charm||0,3);e.charmK=Math.max(e.charmK||0,1.3)}});fx('ring',p.x,p.y,120,.4,'#7aff8a');return true};
 const s=rlSalva;rlSalva=()=>{if(s())return true;const p=G.p;if(!p.rl)return false;
  if(p.rl.b_reieterno&&rlVez('cj',200)){p.hp=p.maxHp*.6;p.inv=2;terPara(4);banner('O Rei Eterno segurou o tempo!');G.flash=.6;shakeIt(.4);sfx('evo');fx('ring',p.x,p.y,300,.8,'#ffe27a');return true}
  if(p.rl.s_ultimo&&rlVez('bl',120)){const a=Math.random()*TAU;fx('boom',p.x,p.y-10,110,.5,'#ffe08a');p.x+=Math.cos(a)*460;p.y+=Math.sin(a)*400;p.hp=p.maxHp*.5;p.inv=2.2;banner('Bilhete sem volta!');G.flash=.6;sfx('evo');fx('ring',p.x,p.y,160,.6,'#ffe08a');return true}return false};
 const u=rlBuf;rlBuf=p=>{const S=G.rs||{};return u(p).map(x=>{const k=x[0].slice(4);return k==='s_fossa'?[x[0],0,'+'+Math.round(Math.min(.6,Math.floor((G.t-(S.pf||0))/4)*.12)*100)+'%']:k==='s_dourado'?[x[0],0,'+'+Math.round(Math.min(.5,(S.cg||0)*.005)*100)+'%']:k==='s_prototipo'&&S.px>G.t?[x[0],0,Math.ceil(S.px-G.t)+'s']:k==='b_reieterno'&&S.tcj>G.t?[x[0],0,Math.ceil(S.tcj-G.t)+'s']:k==='s_ultimo'&&S.tbl>G.t?[x[0],0,Math.ceil(S.tbl-G.t)+'s']:x})}}
{const f=takeItem;takeItem=it=>{if(it.k==='moeda'&&G.p.rl&&G.p.rl.s_dourado){const S=rlS();S.cg=Math.min(100,(S.cg||0)+1)}return f(it)}}
{const f=killBoss;killBoss=e=>{f(e);const p=G.p;if(p.rl&&p.rl.s_sonhador){for(const id in p.weapons)p.weapons[id].cd=Math.min(p.weapons[id].cd,.1);p.inv=Math.max(p.inv,4);fx('ring',p.x,p.y,180,.7,'#d0b0ff');banner('Sonho lúcido!')}}}
// ----- drawing -----
RLFX.rltouro=(f,t)=>{const r=30+t*540,x=f.x+Math.cos(f.a)*r,y=f.y+Math.sin(f.a)*r;add(1);glow(x,y-20,80,'#ffe8a0',.8*(1-t));add(0);sprDraw('s_apis',null,2,f0('s_apis'),x,y+14,Math.cos(f.a)<0,1,.85*(1-t*.5),.6)};
{const f=rlVolta;rlVolta=()=>{const S=G.rs;if(S&&S.fv)for(const A of S.fv){const r=AR(108),k=Math.min(1,A.l);add(1);ell(A.x,A.y,.6,()=>glow(0,0,r*1.25,'#ffb020',.5*k));add(0);ell(A.x,A.y,.6,()=>{ctx.fillStyle=rgba('#e09418',.5*k);ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.strokeStyle=rgba('#ffe894',.9*k);ctx.lineWidth=3;ctx.stroke()})}f();
  const d=p=>{const R=p.rl;if(!R||p.down)return;if(R.b_boitata){const[x,y,a]=tlCobra(p);add(1);glow(x,y-10,46,'#ff9a3a',.7);add(0);sprDraw('boitatinha',null,0,f0('boitatinha'),x,y+12,Math.sin(a)>0,qk(.8),1,0)}if(R.s_prototipo&&!p.al&&rlS().px>G.t){add(1);glow(p.x,p.y-24,58,'#8ae8ff',.5+.2*Math.sin(G.t*14));add(0)}};d(G.p);if(nOn())d(NET.al.p)}}
