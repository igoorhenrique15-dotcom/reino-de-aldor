// ================= FORGE: refines the chosen item again and again until the button is pressed once more =================
// Each attempt is refTenta (src/ui.js), the same of the normal button. It only goes on with the Forge open, on the Refine tab, with the same item and the page in sight.
// FJA = the run {id,de: refine at the start,at: refine now,n,ok,g: gold spent,on,tx: why it stopped,ch: selection it belongs to}
let FJA=null,fjT=0,fjSujo=false,fjGrava=0,fjSom=0,fjEvo=0,fjDes=false;
const FJ_INI=250,FJ_FIM=83,FJ_RAMPA=.97;// ms between attempts: 4 a second at first, 12 a second after some 35 attempts
{const r=$('fgo').parentElement;$('fgo').insertAdjacentHTML('beforebegin','<div id="fjr"><p></p><div class="fj-t"><b></b><span role="status"></span></div><div class="fj-n"><span><b></b><i></i></span><span class="c"><b></b><i></i></span><span class="f"><b></b><i></i></span><span class="o"><b></b><i>de ouro</i></span></div></div><button id="fjb" type="button" aria-pressed="false">Refinar sem parar</button>');
 for(const i of r.querySelectorAll('.fj-n i'))i.style.fontStyle='normal'}
const fjTx=(e,t)=>{if(e&&e.textContent!==t)e.textContent=t};
// the pieces of the panel are made once; only their text changes, so a tap never loses its button
function fjPinta(){const R=$('fjr'),F=FJA,on=!!(F&&F.on),b=$('fjb'),it=on?findIt(F.id):findIt(fsel[0]),pode=!!it&&save.gold>=refCost(it);
 R.classList.toggle('tem',!!F);R.classList.toggle('on',on);b.classList.toggle('bad',on);b.setAttribute('aria-pressed',on);fjTx(b,on?'Parar':'Refinar sem parar');b.disabled=!on&&!pode;
 fjTx(R.querySelector('p'),it&&!pode?'Falta ouro para o próximo refino deste item.':'Refina sozinho até você apertar de novo ou o ouro acabar.');if(!F)return;
 fjTx(R.querySelector('.fj-t b'),`+${F.de} → +${F.at}`);fjTx(R.querySelector('.fj-t span'),on?'Refinando...':F.tx);
 const f=F.n-F.ok,N=R.querySelectorAll('.fj-n span');[[F.n,F.n===1?'tentativa':'tentativas'],[F.ok,F.ok===1?'acerto':'acertos'],[f,f===1?'falha':'falhas'],[F.g,'de ouro']].forEach(([v,t],i)=>{fjTx(N[i].firstChild,fmtN(v));fjTx(N[i].lastChild,t)})}
// after an attempt: the gold, the normal button and, when it worked, this one item
function fjItem(it,ok){fjTx(document.querySelector('#fcart .g b'),fmtN(save.gold));fjTx($('fgo'),refRot(it));if(!ok)return;fjTx($('fsel'),refSel(it));
 for(const b of document.querySelectorAll(`#flist [data-f="${it.id}"],#fmesa [data-f="${it.id}"]`)){let i=b.querySelector('i');if(!i){i=document.createElement('i');b.querySelector('img').after(i)}fjTx(i,'+'+it.ref);b.querySelector('img').alt=itName(it);b.classList.remove('fj-ok');void b.offsetWidth;b.classList.add('fj-ok')}
 const m=$('fmesa').querySelector('.fm-i');if(m){fjTx(m.querySelector('b'),itName(it));m.querySelector('p').innerHTML=mesaRef(it)}}
// short sounds with a pause between them: at full speed it is a beat, not a noise
function fjToca(ok,ref){const t=performance.now();if(ok&&ref%5===0&&t-fjEvo>1500){fjEvo=fjSom=t;return sfx('evo')}if(t-fjSom<(ok?150:230)||t-fjEvo<500)return;fjSom=t;if(ok){const f=520+Math.min(ref,24)*22;tone(f,.09,'triangle',.045,f*1.5)}else tone(150,.07,'triangle',.04,95)}
function fjSalva(){if(!fjSujo)return;fjSujo=false;fjGrava=performance.now();persist()}
// why it cannot go on, or '' when it can
function fjMotivo(){const it=findIt(FJA.id);if(document.hidden)return'Parou: você saiu da tela';if(!$('forge').classList.contains('on')||[...document.querySelectorAll('.ov.on')].some(o=>o.id!=='forge'))return'Parou: a Forja fechou';if(ftab!=='ref')return'Parou: você trocou de aba';if(!it)return'Parou: o item sumiu';if(fsel[0]!==FJA.id)return fsel.length?'Parou: você trocou de item':'Parou: item fora da bancada';return save.gold<refCost(it)?'O ouro acabou':''}
function fjPara(tx,som){const F=FJA;if(!F||!F.on)return;clearTimeout(fjT);F.on=false;F.tx=tx;F.ch=null;fjSalva();$('fsel').style.minHeight='';if(som)sfx(som);
 // the list is put back in order only once, and never opens a Forge that has been closed
 if(!fjDes&&$('forge').classList.contains('on')&&ftab==='ref'){showForge();fjVe()}else fjPinta()}
// the new order may have moved the item: the list goes to it
function fjVe(){const c=$('flist').querySelector('.sel'),l=$('flist').parentElement;if(!c)return;const a=c.getBoundingClientRect(),b=l.getBoundingClientRect(),z=c.offsetHeight?a.height/c.offsetHeight:1;if(a.top<b.top)l.scrollTop-=(b.top-a.top)/z+8;else if(a.bottom>b.bottom)l.scrollTop+=(a.bottom-b.bottom)/z+8}
function fjPasso(){const F=FJA;if(!F||!F.on)return;const q=fjMotivo();if(q)return fjPara(q,q==='O ouro acabou'?'hurt':'');
 const it=findIt(F.id),c=refCost(it),ok=refTenta(it);if(ok===null)return fjPara('O ouro acabou','hurt');F.n++;F.g+=c;if(ok)F.ok++;F.at=it.ref;fjSujo=true;fjToca(ok,it.ref);fjItem(it,ok);
 if(save.gold<refCost(it))return fjPara('O ouro acabou','hurt');
 if(performance.now()-fjGrava>=1000)fjSalva();fjPinta();fjT=setTimeout(fjPasso,Math.max(FJ_FIM,FJ_INI*Math.pow(FJ_RAMPA,F.n)))}
function fjLiga(){const it=findIt(fsel[0]);if(ftab!=='ref'||!it||save.gold<refCost(it))return;clearTimeout(fjT);showForge();FJA={id:it.id,de:it.ref,at:it.ref,n:0,ok:0,g:0,on:true,tx:'',ch:null};fjGrava=performance.now();$('fgo').disabled=true;$('fsel').style.minHeight=$('fsel').offsetHeight+'px';fjPasso()}
$('fjb').addEventListener('click',()=>{if(FJA&&FJA.on)fjPara('Você parou','coin');else fjLiga()});
$('fjb').addEventListener('keydown',e=>{if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault()});// a key held down is one press
showForge=(f=>function(msg){fjDes=true;try{if(FJA&&FJA.on){const q=fjMotivo();if(q)fjPara(q)}f.apply(this,arguments)}finally{fjDes=false}
 $('forge').classList.toggle('fj-ref',ftab==='ref');const F=FJA,ch=fsel.join();if(F&&F.on)$('fgo').disabled=true;else if(F){if(msg)FJA=null;else if(F.ch==null)F.ch=ch;else if(F.ch!==ch)FJA=null}fjPinta()})(showForge);
// closing the Forge, by any way, stops it at once
new MutationObserver(()=>{if(FJA&&FJA.on&&!$('forge').classList.contains('on'))fjPara('Parou: a Forja fechou')}).observe($('forge'),{attributes:true,attributeFilter:['class']});
// first of all listeners, so that the copy sent to the account already has everything
addEventListener('visibilitychange',()=>{if(document.hidden)fjPara('Parou: você saiu da tela')},true);
addEventListener('pagehide',()=>fjPara('Parou: você saiu da tela'),true);
