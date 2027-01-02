// ================= KINGDOM MAP =================
// one picture per map, painted with the terrain and scenery of the game itself (built once, when it is first shown)
const SCN={},SCSEED=7551,SCLM=[1,1,0,2,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,0,0];let SCQ=[],SCR=false;
function buildScene(mi){const old=WSEED;WSEED=SCSEED;const W0=640,H0=230,S=.8,c=mkCanvas(W0,H0),g=c.getContext('2d');let sx=3,sy=0,best=1e9;
 for(let cy=-34;cy<=34;cy++)for(let cx=-34;cx<=34;cx++)if(lmOf(mi,cx,cy)===SCLM[mi]){const d=cx*cx+cy*cy;if(d<best&&d>8){best=d;sx=cx;sy=cy}}
 if(SALAS.has(mi)){sx=-.5;sy=-1}const ox=sx*256+128-W0/S/2,oy=sy*256+186-168/S,tall=[],gl=[];g.imageSmoothingEnabled=true;g.setTransform(S,0,0,S,-ox*S,-oy*S);
 for(let cy=Math.floor(oy/256);cy<=Math.floor((oy+H0/S)/256)+1;cy++)for(let cx=Math.floor(ox/256);cx<=Math.floor((ox+W0/S)/256);cx++){const k=buildChunk(mi,cx,cy);if(cy*256<oy+H0/S)g.drawImage(k.c,cx*256,cy*256,256.5,256.5);tall.push(...k.tall);gl.push(...k.gl)}
 tall.sort((a,b)=>a.y-b.y);for(const d of tall){const r=DECS[d.n][0],k=d.big?1.34:1,x=d.x/PX,y=d.y/PX,w=r[2]*k,h=r[3]*k;if(d.big){g.fillStyle='rgba(12,20,30,.3)';g.beginPath();g.ellipse(x,y-3,w*.53,11,0,0,7);g.fill()}g.drawImage(IMG.d,r[0],r[1],r[2],r[3],x-w/2,y-h,w,h)}
 // light of the place, then its lamps
 g.globalCompositeOperation='multiply';g.fillStyle=ambCol(mi,mi===2||mi===8||mi===9||mi===10?560:120);g.fillRect(ox,oy,W0/S,H0/S);g.globalCompositeOperation='lighter';for(const q of gl){const r=q[2]/PX*(q[4]?.9:1);g.globalAlpha=q[4]?.3:.5;g.drawImage(glowTex(q[3]),q[0]/PX-r,q[1]/PX-r,r*2,r*2)}
 WSEED=old;return c}
function paintScene(cv2,mi){if(cv2.width!==640){cv2.width=640;cv2.height=230}const g=cv2.getContext('2d');if(SCN[mi]){g.drawImage(SCN[mi],0,0);return}g.fillStyle='#141a40';g.fillRect(0,0,640,230);if(!SCQ.some(q=>q[1]===mi&&q[0]===cv2))SCQ.push([cv2,mi]);if(!SCR){SCR=true;requestAnimationFrame(sceneStep)}}
// what is on the screen first
const scVe=c=>{const r=c.getBoundingClientRect(),l=c.closest('#wlist'),k=l?l.getBoundingClientRect():{top:0,bottom:innerHeight};return r.height>0&&r.bottom>k.top&&r.top<k.bottom};
function sceneStep(){const q=SCQ.splice(Math.max(0,SCQ.findIndex(q=>scVe(q[0]))),1)[0];if(!q){SCR=false;return}if(ARTOK&&q[0].isConnected){if(!SCN[q[1]])try{SCN[q[1]]=buildScene(q[1])}catch(e){console.error(e);SCN[q[1]]=mkCanvas(640,230)}const g=q[0].getContext('2d');g.drawImage(SCN[q[1]],0,0)}requestAnimationFrame(sceneStep)}
const iconUrl=k=>icon(k).url;
const bindScenes=o=>o.querySelectorAll('canvas[data-sc]').forEach(c=>paintScene(c,+c.dataset.sc));

const X1=v=>'×'+(v>=100?fmtN(v):v.toLocaleString('pt-BR',{maximumFractionDigits:v>=10?0:1}));
const crownSvg=c=>`<svg viewBox="0 0 24 18" width="20" height="15" aria-hidden="true"><path d="M2 16 1 4l6 4 5-7 5 7 6-4-1 12z" fill="${c}" stroke="#1a1030" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const lockSvg='<svg viewBox="0 0 20 22" width="15" height="17" aria-hidden="true"><path d="M5 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="2.5" y="9.5" width="15" height="11" rx="2.5" fill="currentColor"/></svg>';
// power that makes a match in this place fair
const recPow=(id,d)=>Math.round(95*(MAPS[id].rec||1)*Math.pow(MAPS[id].mult*difOf(d).hp,.62)*Math.pow(MAPS[id].dm*difOf(d).dm,.35)/10)*10;
const wonTag=id=>{const w=save.dw[id]||0;if(!w)return'';const D=difOf(w-1);return`<span class="won" style="--dc:${D.c}">${crownSvg(D.c)}${D.n}</span>`};
let wsel=0,wdif=0;
let mapCard=(id,o)=>{const m=MAPS[id],op=save.mapU[id],pv=MAPS[lugAntes(id)];if(m.esp)o=Object.assign({sub:'Lugar especial · força do seu último lugar vencido'},o);
 return`<button class="wm${o.on?' on':''}${op?'':' lk'}" ${o.at||''}="${id}"><canvas data-sc="${id}" width="640" height="230"></canvas><span class="nm">${op?m.esp?'★':m.pos+1:lockSvg}</span>${save.mapN===id&&op?'<span class="bdg">novo</span>':''}<span class="tx"><b>${m.nome}</b><small>${op?(o.sub||`Chefes derrotados: ${m.bosses.concat(m.sec).filter(k=>STB(k)).length} de 7`):`Para abrir, derrote ${BOSS[pv.bosses[BUNLOCK]].n} (${pv.nome})${TERRAS.includes(id)?` ou chegue a ${fmtN(terPod(id))} de poder`:''}`}</small></span>${wonTag(id)}</button>`};
function showMap(){praForca();const nw=save.mapN!=null&&save.mapU[save.mapN];wsel=nw?save.mapN:save.map;wdif=nw?0:save.dif;hideAll();$('mapo').classList.add('on');drawMap(true);$('wsel').scrollTop=0;mapaVe(true)}
// brings the chosen card into sight; only after the panel is complete, because the panel decides how tall the list is
function mapaVe(meio){const l=$('wlist'),b=l.querySelector('.on');if(!b)return;const a=b.offsetTop,h=l.clientHeight,f=a+b.offsetHeight;if(meio)l.scrollTop=(a+f-h)/2;else if(a<l.scrollTop+8)l.scrollTop=a-8;else if(f>l.scrollTop+h-8)l.scrollTop=f-h+8}
// the same place drawn again: the panel stays where the player left it
function mapaRefaz(faixa){const w=$('wsel'),y=w.scrollTop,d=$('dfs'),x=d&&d.scrollLeft;drawMap();w.scrollTop=y;if(faixa&&d&&$('dfs'))$('dfs').scrollLeft=x}
// turning the phone changes the height of the list. The address bar of the browser also resizes: small changes are left alone
{let lw=innerWidth,lh=innerHeight;addEventListener('resize',()=>{if(innerWidth===lw&&Math.abs(innerHeight-lh)<120)return;lw=innerWidth;lh=innerHeight;if($('mapo').classList.contains('on'))requestAnimationFrame(()=>mapaVe(true))})}
function drawMap(all){const m=MAPS[wsel],mx=difMax(wsel),open=!!save.mapU[wsel];wdif=clamp(wdif,0,mx);const D=difOf(wdif);
 if(all){$('mapn').textContent=Object.keys(save.mapU).length+' de '+MAPS.length;$('wlist').innerHTML=ESPS.concat(MORD).map(id=>mapCard(id,{at:'data-w',on:id===wsel})).join('');bindScenes($('wlist'))}
 else $('wlist').querySelectorAll('[data-w]').forEach(b=>b.classList.toggle('on',+b.dataset.w===wsel));
 const bk=k=>STB(k)>0,pw=heroPow(save.sel),rp=recPow(wsel,wdif),q=pw/rp;
 $('wsel').innerHTML=`<div class="wh"><b>${open||wsel!==MENTE?m.nome:'? ? ?'}</b><small>${open||wsel!==MENTE?m.d:'Ninguém voltou para contar.'}</small></div><div class="wic">${m.en.map(e=>`<img alt="${esc(MON[e[0]].n)}" title="${esc(MON[e[0]].n)}" src="${iconUrl('mon:'+e[0])}">`).join('')}</div><div class="wic bs">${m.bosses.concat(m.sec).map((k,i)=>`<img class="${bk(k)?'':'no'}${i===6?' sc':''}" alt="${bk(k)?esc(BOSS[k].n):'Chefe ainda não derrotado'}" src="${iconUrl('boss:'+k)}">`).join('')}</div>`+
  (open?`<div class="dfs" id="dfs">${Array.from({length:Math.max(DTOR,mx+1)+1},(_,i)=>i).filter(i=>i<=Math.max(DTOR,mx+1)).map(i=>{const d=difOf(i),ok=i<=mx;return`<button data-d="${i}" class="${i===wdif?'sel':''}" style="--dc:${d.c}" ${ok?'':'disabled'}>${ok?'':lockSvg}${d.n}</button>`}).join('')}</div><p class="dfi"><b style="color:${D.c}">${D.d}</b><br>Monstros: vida ${X1(D.hp)}, dano ${X1(D.dm)} · Você ganha: itens ${X1(D.loot)}, ouro e experiência ${X1(D.gn)}</p>${oathBtn()}${bdFila(save.sel)}${mx<=wdif?`<p class="note pgn" style="margin:0 0 8px">Vença aqui para abrir ${difOf(mx+1).n}.</p>`:''}<div class="wgo"><div class="${q>=1?'up':q>=.6?'gold':'dn'}"><small>Poder recomendado</small>${fmtN(rp)}<small>o seu é ${fmtN(pw)}</small></div><button class="pri big" id="wplay">Jogar</button></div>`
   :wsel===MENTE?'<p class="sub gold" style="margin:8px 0 0">Lugar secreto. Vença uma partida com o Filósofo para entrar.</p>':`<p class="sub gold" style="margin:8px 0 0">Para abrir, derrote ${BOSS[MAPS[lugAntes(wsel)].bosses[BUNLOCK]].n} (${MAPS[lugAntes(wsel)].nome})${TERRAS.includes(wsel)?` ou chegue a ${fmtN(terPod(wsel))} de poder`:''}.</p>`);
 const b=$('dfs')&&$('dfs').querySelector('.sel');if(b)$('dfs').scrollLeft=b.offsetLeft-$('dfs').offsetLeft-$('dfs').clientWidth/2+b.offsetWidth/2}
$('wlist').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;wsel=+b.dataset.w;wdif=Math.min(save.dif,difMax(wsel));if(save.mapN===wsel){delete save.mapN;const q=b.querySelector('.bdg');if(q)q.remove()}if(save.mapU[wsel]){save.map=wsel;save.dif=wdif;persist()}sfx('coin');drawMap();$('wsel').scrollTop=0;mapaVe()});
$('wsel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.d!=null){wdif=save.dif=+b.dataset.d;persist();sfx('coin');mapaRefaz();return}if(bdClick(b.dataset)){mapaRefaz(true);return}if(b.id==='wplay'){if(save.mapN===wsel)delete save.mapN;save.map=wsel;save.dif=wdif;const tw=!!TOWN;leaveTown();if(!tw)save.town=false;persist();newRun(save.sel)}});
