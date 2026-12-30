// ================= OPTIONS: volumes, amount of effects and vibration =================
// the same block (.optb) lives in the pause screen and in the menu
const FXN=['Só o essencial','Pouco','Médio','Bastante','Tudo'],FXD=['As suas magias ficam escondidas. O dano é o mesmo.','Poucos brilhos por magia. Bom para celular simples.','Magias inteiras, com menos partículas.','Quase tudo na tela.','Todos os efeitos, todos os detalhes.'],FXQ=[1,1,.5,.75,1];
const TREME=typeof navigator!=='undefined'&&'vibrate'in navigator&&typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
function vibra(ms){if(COS||!TREME||save.vib===0)return;try{navigator.vibrate(ms)}catch(e){}}
// MG (0 all, 1 light, 2 hidden) is what the drawing code reads; the slider adds two steps in the middle
function optFx(){const n=save.fxn==null?(MG?2-MG:4):save.fxn;PQM=MG?1:FXQ[n]||1;PQ=PQM}
if(save.fxn==null&&MG)save.fxn=2-MG;optFx();
const optFn=()=>save.fxn==null?4:save.fxn;
function opcHtml(){const v=k=>save[k]==null?10:save[k],off=save.mute,sm=off||save.music===false,b=(k,t,x,mx,l)=>`<label class="optl"><span>${t}</span><output>${l}</output><input type="range" min="0" max="${mx}" step="1" value="${x}" data-op="${k}" style="--v:${x/mx*100}%" aria-label="${t}"></label>`,n=optFn();
 return b('vm','Música',sm?0:v('vm'),10,optVol(sm?0:v('vm')))+b('vs','Sons do jogo',off?0:v('vs'),10,optVol(off?0:v('vs')))+b('fx','Efeitos das magias',n,4,FXN[n])+`<p class="note optd">${FXD[n]}</p>`+(pcOn()?b('ui','Tamanho da interface',uiI(),UIS.length-1,UIS[uiI()]+'%'):'')+(TREME?`<button data-op="vib" aria-pressed="${save.vib!==0}">Vibração: ${save.vib===0?'desligada':'ligada'}</button>`:'')}
const UIS=[70,80,90,100,115,130,150],uiI=()=>{const i=UIS.indexOf(save.uis);return i<0?3:i};
const optVol=x=>x>0?x*10+'%':'Sem som';
function optPinta(){const f=document.activeElement,k=f&&f.dataset&&f.dataset.op,q=k&&f.closest('.optb');for(const d of document.querySelectorAll('.optb'))d.innerHTML=opcHtml();if(q){const n=q.querySelector('[data-op='+k+']');if(n)n.focus()}}
document.addEventListener('input',e=>{const t=e.target,k=t.dataset&&t.dataset.op;if(!k||t.type!=='range')return;const x=+t.value,o=t.parentNode.querySelector('output');t.style.setProperty('--v',x/t.max*100+'%');
 if(k==='ui'){save.uis=UIS[x];o.textContent=UIS[x]+'%';resize();return}
 if(k==='fx'){o.textContent=FXN[x];const d=t.closest('.optb').querySelector('.optd');if(d)d.textContent=FXD[x];return}
 save[k]=x;o.textContent=optVol(x);if(k==='vm'){if(x>0){save.music=true;if(save.mute){save.mute=false;save.vs=0}}else save.music=false}else if(x>0&&save.mute){save.mute=false;save.music=false}syncBtns()});
document.addEventListener('change',e=>{const t=e.target,k=t.dataset&&t.dataset.op;if(!k||t.type!=='range')return;if(k==='fx'){const x=+t.value;save.fxn=x;save.mgm=1;setMg(x<2?2-x:0);return}persist();optPinta();if(k==='vs')sfx('coin')});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-op=vib]');if(!b)return;save.vib=save.vib===0?1:0;persist();optPinta();vibra(60)});
$('bopt').onclick=()=>showOpt();
function showOpt(){optPinta();openOv('opto')}
XI.som=()=>artRect(IMG.i,ICO.sk_notas[0]);XCOL.som='#7fb4ff';
