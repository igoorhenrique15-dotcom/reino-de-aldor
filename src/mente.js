// ================= INSIDE THE MIND OF THE PHILOSOPHER: the place and his shadow =================
// Secret place (MAPS[14]): opens after a victory with the Philosopher. Every monster there is a shadow, and the last boss throws back the spells the player carries.
ESPS.push(MENTE);const SOM_=(d,r)=>['s',d,r||0];// duotone look: how bright, and how much of the red that shines is kept
MAPS.push({nome:'A Mente do Filósofo',song:22,esp:1,id:MENTE,d:'Pisos de mármore sobre o nada, frases em volta e olhos no escuro. No fundo de tudo, a sombra dele usa as suas magias contra você.',en:[['morcegosom',0],['caveira',40],['espectro',120],['fantasma',200],['olho',290],['espada',390],['necro',490],['armadura',600],['vampira',710]],bosses:['b_mimico','b_banshee','b_lich','b_olho','b_sombra','filosombra'],sec:'s_ceifador'});
BOSS.filosombra={n:'A Sombra do Filósofo',s:'filosofo_inabalavel_3',c:SOM_(.5,1),up:2,hp:24000,r:28,spd:92,cor:'#a86aff',brinca:1,mv:['copia','copia','espelhos','copia','copia','abraco']};
PETS.sombrinha={nome:'Sombrinha',s:'filosofo',c:SOM_(.8,1),k:.62,cor:'#b48aff',ab:'foice',desc:'A sombra que você encarou. Agora ela luta do seu lado',evo:PETS.anjinho.evo,ovo:1};EGGS.filosombra='sombrinha';
{const f=praForca;praForca=r=>{f(r);if(!save.mente&&save.st&&(save.st.vc||{}).filosofo>0)save.mente=1;if(!save.mente&&MAPS[MENTE])delete save.mapU[MENTE]}}
praForca();
{const f=mapTint;mapTint=t=>G.map===MENTE?SOM_(.62,1):f(t)}
{const f=mapCard;mapCard=(id,o)=>{if(id!==MENTE||save.mente)return f(id,o);return`<button class="wm lk${o.on?' on':''}" ${o.at||''}="${id}"><canvas data-sc="${id}" width="640" height="230"></canvas><span class="nm">${lockSvg}</span><span class="tx"><b>? ? ?</b><small>Lugar secreto: vença uma partida com o Filósofo</small></span></button>`}}
// at the end of a victory with him
function menFim(win){if(!win||save.mente||G.p.cls!=='filosofo'||G.modo)return'';save.mente=1;praForca();save.mapN=MENTE;return'<p class="sub gold">Lugar secreto aberto: A Mente do Filósofo!</p>'}
// ----- what he says -----
const EUF={ini:'Eu sou tudo o que você escondeu.',esp:'Qual de nós é o verdadeiro?',abr:'Venha. Pare de fugir.',f1:'Você me conhece desde sempre.',f2:'Quanto mais você bate, mais eu sou você.',fim:'Enfim você parou de fugir. Agora caminho ao seu lado.'};
function euDiz(k){const id=k.slice(3),t=EUF[id]||(SK[id]?'Sua magia: '+SK[id].nome+'!':'');if(!t)return;const M=MO(),l=SK[id]?1.7:2.8;M.f={t,q:'eu',l,m:l};if(SK[id])M.cp={id,l:1.5}}
{const f=mocaFaz;mocaFaz=k=>k.startsWith('eu:')?euDiz(k):f(k)}
// ----- each spell of the player, turned against him -----
// jato: straight beams · leque: thrown at the player · chuva: falls from the sky · gira: spiral · anel: rings · poca: stains around the player · cria: calls others · cura: heals him
const EUK={};for(const[k,l]of Object.entries({jato:'estocada cortex perfurante raiosanto lua luz desapego lancagelo solo corrente drenar',leque:'espada lanca golpe acorde punho furia rajada fogo misseis flecha espectral ricochete enxame notas balada cranios sombra explosiva machado martelo escudo retorno',chuva:'ira espadas estrelas graca meteoro chuva raio tempestade sinfonia memento inferno salto tambor cogumelo armadilha espinhos tentaculos',gira:'redemoinho laminas orbe folhas esferas orbenotas ataraxia tornado estrelar',anel:'impacto cruz onda gelo anelfogo barreira exorcismo aura grito dissonancia purificar amorfati',poca:'circulo vinhas buraconegro nuvem pentagrama sombrain imperm maldicao serenata',cria:'lobos imp mortos anjo falcao',cura:'cura cancao nirvana urso fumaca'}))for(const id of l.split(' '))EUK[id]=k;
const EUV={ira:'luz',graca:'luz',raio:'raio',tempestade:'raio',meteoro:'fogo',inferno:'fogo',memento:'alma',tentaculos:'tent',cogumelo:'esporo',espinhos:'semente',salto:'quake',tambor:'quake',armadilha:'bomba',estrelas:'luz',espadas:'luz'};
const EUM={
 jato(e,dt,k,o){const n=e.rg?4:3;if(e.sk<n&&k>=e.sk*.26){const a=pAng(e);for(const q of[-.3,0,.3])for(let i=0;i<4;i++)eshot(e,a+q,330-i*26,8,o.c,i?{}:{k:'copia',ic:o.id});e.sk++;sfx('zap')}},
 leque(e,dt,k,o){const n=e.rg?3:2;if(e.sk<n&&k>=e.sk*.4){const a=pAng(e),m=e.rg?7:5;for(let i=0;i<m;i++)eshot(e,a+(i-(m-1)/2)*.24,205,11,o.c,{k:'copia',ic:o.id,home:e.sk===1&&i%2?1:0,life:3.6});e.sk++;sfx('dark')}},
 chuva(e,dt,k,o){const n=e.rg?13:9;while(e.sk<n&&k>=e.sk*.07){const p=G.p,a=Math.random()*TAU,d=e.sk%3?rnd(50,210):0;hzC(e,p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*.9,50,1.05,{col:o.c,v:EUV[o.id]||'alma'});e.sk++}},
 gira(e,dt,k,o){e.sg=(e.sg||0)+dt;while(e.sg>.1){e.sg-=.1;e.sa=(e.sa||0)+.44;const n=e.rg?3:2;for(let i=0;i<n;i++)eshot(e,e.sa+i/n*TAU,150,9,o.c,e.sk++%3?{}:{k:'copia',ic:o.id})}},
 anel(e,dt,k,o){const n=e.rg?3:2;if(e.sk<n&&k>=e.sk*.38){const m=18,g=Math.floor(Math.random()*m);for(let i=0;i<m;i++){const d=(i-g+m)%m;if(d<3)continue;eshot(e,i/m*TAU,150+e.sk*14,9,o.c,i%3?{}:{k:'copia',ic:o.id})}fx('ring',e.x,e.y,120,.5,o.c);e.sk++;sfx('boom')}},
 poca(e,dt,k,o){const n=e.rg?6:4;while(e.sk<n&&k>=e.sk*.12){const p=G.p,a=e.sk*2.4;hzC(e,p.x+(e.sk?Math.cos(a)*115:0),p.y+(e.sk?Math.sin(a)*95:0),62,1.15,{col:o.c,v:'poca'});e.sk++}},
 cria(e,dt,k,o){if(!e.sk){e.sk=1;for(let i=0;i<(e.rg?6:4);i++){const a=i/(e.rg?6:4)*TAU,q=mkEnemy('espectro',e.x+Math.cos(a)*70,e.y+Math.sin(a)*60);G.enemies.push(q)}fx('ring',e.x,e.y,140,.5,o.c);sfx('boss')}},
 cura(e,dt,k,o){if(!e.sk){e.sk=1;e.hp=Math.min(e.max,e.hp+e.max*.025);fx('ring',e.x,e.y,110,.6,o.c);fx('pillar',e.x,e.y,34,.7,o.c);sfx('heal');for(let i=0;i<14;i++)eshot(e,i/14*TAU,140,8,o.c)}}
};
Object.assign(BM,{
 copia:{tl:.85,pre(e){const p=G.p,L=Object.keys(p.weapons).filter(id=>EUK[id]),N=L.filter(id=>id!==e.cu&&!(EUK[id]==='cura'&&e.cc));const id=pick(N.length?N:L.length?L:['punho']);e.cu=id;e.cc=EUK[id]==='cura';e.cp={id,c:SK[id].cor,k:EUK[id]};mocaEv('eu:'+id)},go(e){e.at=1.2;e.sk=0;e.sg=0},dur:1.35,tick(e,dt,k){EUM[e.cp.k](e,dt,k,e.cp)}},
 // copies of him all around the player: they jump in and burst
 espelhos:{rep:1,tl:.6,pre(e){if(!e.rep||e.rep>0)mocaEv('eu:esp')},go(e){const p=G.p,n=e.rg?7:6,o=Math.random()*TAU,s=Math.floor(Math.random()*n);puff(e.x,e.y-20,e.col,60,.5);for(let i=0;i<n;i++){const a=o+i/n*TAU,x=p.x+Math.cos(a)*165,y=p.y+Math.sin(a)*140;if(i===s){e.x=x;e.y=y}else hzC(e,x,y,72,1.35+i*.07,{v:'eu',col:e.col})}e.sk=0;e.at=1;sfx('dark')},dur:1.5,tick(e,dt,k){if(!e.sk&&k>.6){e.sk=1;const a=pAng(e);for(let i=-2;i<=2;i++)eshot(e,a+i*.2,240,9,e.col)}}},
 abraco:{tl:1.1,pre(e){mocaEv('eu:abr');e.da=0;G.hz.push({k:'circ',x:e.x,y:e.y,R:230,t:e.tlq,max:e.tlq,vis:1,col:e.col,v:'alma',own:e})},go(e){e.at=1.5;e.sk=0;fx('ring',e.x,e.y,240,.8,e.col);sfx('dark')},dur:1.9,tick(e,dt,k){const p=G.p,d=Math.hypot(e.x-p.x,e.y-p.y)||1;if(d<330&&d>30&&!p.down){const v=(e.rg?96:78)*dt;p.x+=(e.x-p.x)/d*v;p.y+=(e.y-p.y)/d*v}if(e.sk<1&&k>.55){e.sk=1;hzC(e,e.x,e.y,150,.85,{v:'tent',col:e.col,dmg:e.sd*1.6})}}}
});
{const f=spawnBoss;spawnBoss=(k,...a)=>{f(k,...a);if(k==='filosombra')mocaEv('eu:ini')}}
// two more sentences while his life falls
function euUpd(dt){const M=G.mo,b=G.boss;if(M&&M.cp&&(M.cp.l-=dt)<=0)M.cp=null;if(!b||b.type!=='filosombra'||b.dead)return;const k=b.hp/b.max;if(k<.66&&!b.e1){b.e1=1;euDiz('eu:f1')}else if(k<.33&&!b.e2){b.e2=1;euDiz('eu:f2')}}
// the end: the shadow gets back its colours, bows and turns into light
function euFim(e){const p=G.p,M=MO();p.inv=Math.max(p.inv,1.5);M.cp=null;M.a={eu:1,x:e.x,y:e.y,l:5.2,m:5.2,face:p.x<e.x?-1:1};M.f={t:EUF.fim,l:4.8,m:4.8,a:1,q:'eu'};
 if(!NET){G.nums.length=0;G.eproj.length=0;for(const q of G.enemies)if(!q.boss&&!q.prop&&!q.zz&&Math.hypot(q.x-e.x,q.y-e.y)<460){q.dead=true;puff(q.x,q.y-8,'#c8a8ff',20,.4)}}
 if(!NET&&save.cine!==false&&!p.down&&!(G.dying>0))CIN={g:G,ad:1,b:M.a,c:'#c8a8ff',full:1,l:4.9,m:4.9,k:0}}
{const f=mocaFim;mocaFim=e=>e.type==='filosombra'?euFim(e):f(e)}
{const f=mocaUpd;mocaUpd=dt=>{euUpd(dt);f(dt)}}
{const f=mocaAdeus;mocaAdeus=a=>{if(!a.eu)return f(a);const t=a.m-a.l,s='filosofo_inabalavel_3',d=SPR[s],fr=d.A.w[0][0],k=sg(t,.8,2.6),v=sg(t,3.6,5),y=a.y+17-v*46;shadow(a.x,a.y+16,22*(1-v));add(1);glow(a.x,y-34,70+k*40,'#c8a8ff',.5*(1-v));if(k>.2)ctx.globalAlpha=.4*k*(1-v),ctx.drawImage(beamT('#d8c0ff'),a.x-40,y-300,80,320),ctx.globalAlpha=1;add(0);
 if(k<1)sprDraw(s,BOSS.filosombra.c,2,fr,a.x,y,false,1,(1-k*.6)*(1-v),0);if(k>0)sprDraw(s,null,2,fr,a.x,y,false,1,k*(1-v),v*.8)}}
// ----- drawing -----
function euTiro(q){const c=icon('sk:'+q.ic).c||icon('sk:'+q.ic),s=27;add(1);glow(q.x,q.y,26,q.col,.75);const a=Math.atan2(q.vy,q.vx);for(let i=1;i<4&&!LOW;i++)glow(q.x-Math.cos(a)*i*9,q.y-Math.sin(a)*i*9,17-i*3,q.col,.5-i*.1);add(0);ctx.save();ctx.translate(q.x,q.y);ctx.rotate(Math.sin(G.t*8+q.sp)*.3);ctx.beginPath();ctx.arc(0,0,s/2,0,7);ctx.fillStyle='#0a0418';ctx.fill();ctx.save();ctx.clip();ctx.imageSmoothingEnabled=true;if(c instanceof HTMLCanvasElement||c instanceof HTMLImageElement)ctx.drawImage(c,-s/2-1,-s/2-1,s+2,s+2);ctx.restore();ctx.lineWidth=2;ctx.strokeStyle=q.col;ctx.stroke();ctx.restore()}
// a copy of him that is about to burst
function euCopia(h){const k=clamp(1-h.t/h.max,0,1),s='filosofo_inabalavel_3',d=SPR[s],p=G.p,l=p.x<h.x,f=d.A.w[1][0],y=h.y+15-Math.abs(Math.sin(k*9))*4;shadow(h.x,h.y+14,20);sprDraw(s,BOSS.filosombra.c,2,f,h.x,y,l,1,Math.min(1,k*6)*.9,k>.7?(k-.7)*2.4*(.5+.5*Math.sin(G.t*40)):0)}
// the spell he is about to use, over his head
function euIcone(e){const M=G.mo,c=M&&M.cp;if(!c||!SK[c.id])return;const q=icon('sk:'+c.id).c||icon('sk:'+c.id),k=Math.min(1,(1.5-c.l)*6,c.l*4),x=e.x,y=e.y-150,s=46*k;if(s<2)return;add(1);glow(x,y,52*k,SK[c.id].cor,.8);ell(e.x,e.y+14,.42,()=>ringGlow(0,0,62*k,SK[c.id].cor,.9,4));add(0);if(q instanceof HTMLCanvasElement||q instanceof HTMLImageElement){ctx.imageSmoothingEnabled=true;ctx.drawImage(q,x-s/2,y-s/2,s,s)}}
