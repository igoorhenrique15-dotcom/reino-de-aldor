// ================= ACCOUNT =================
// Required on the site (nobody plays there without an account), absent everywhere else: e-mail + password (Neon Auth) and the progress kept in the account (Neon).
// Both are reached through the site's own address (see vercel.json), so the session cookie belongs to the game.
// Who already signed in on this device keeps playing without internet.
const CONTA_ON=typeof location!=='undefined'&&/^https?:$/.test(location.protocol||'')&&/^(reino-de-(yngvar|aldor)\.vercel\.app|localhost|127\.0\.0\.1)$/.test(location.hostname||'');
const CTK='aldor_conta_v1',CTG='aldor_guardado_';
const CTREM='auth@mail.myneon.app';// who sends the password e-mail; change it here if the game gets its own sender in Neon
// on: signed in the last time · uid: account that owns the progress of this device · base: last version seen in the account · sujo: something to send · fp: progress when both were equal
let CT={uid:null,email:'',base:0,sujo:0,fp:0,em:0,on:0};
try{CT=Object.assign(CT,JSON.parse(localStorage.getItem(CTK))||{})}catch(e){}
let CU=null,CST='',CTM=0,CJ=null,CBUSY=false,CTN=0,CROW=null,CV='entrar',CMSG='',CERR=false,CTOK='',CMAIL='',CTRY=0,CTL=false,CT0=null;
const ctSave=()=>{try{localStorage.setItem(CTK,JSON.stringify(CT))}catch(e){}};
const ctRun=()=>!!(G&&!G.over)||!!(typeof NET!=='undefined'&&NET);
// on the site, without an account, only the account screens open
const ctTrava=()=>CONTA_ON&&!CU&&!CT.on;
function ctPorta(){if(!ctTrava())return false;ctAbre('inicio');return true}
// is there anything worth keeping in a save?
const ctTem=s=>!!(s&&((s.runs|0)>0||s.gold>0||s.po>0||(s.inv||[]).length));
// short fingerprint of what counts as progress (settings and "already seen" marks do not)
function ctFp(s){const t=JSON.stringify([s.runs,s.gold,s.po,(s.inv||[]).length,s.nid,s.up,s.hero,Object.keys(s.ach||{}).length,s.vit,s.pt,s.ms,s.cards,s.dw,s.mapU].concat(['ren','corr','torre','mis'].filter(k=>s[k]).map(k=>s[k])));let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))|0;return h}
function ctResumo(s){let c=s.sel,n=1;for(const k in s.hero||{})if(CLASSES[k]&&s.hero[k].lv>n){n=s.hero[k].lv;c=k}return{cls:c,nv:n,ouro:Math.round(s.gold||0),lug:Object.keys(s.mapU||{}).length||1,vit:s.vit||0,itens:(s.inv||[]).length,runs:s.runs||0}}

// ----- talking to the site -----
async function ctFetch(u,o,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||15000);try{const r=await fetch(u,Object.assign({credentials:'same-origin',cache:'no-store',signal:c.signal},o));let j=null;try{j=await r.json()}catch(e){}return{ok:r.ok,st:r.status,j,h:r.headers}}catch(e){return{ok:false,st:0,j:null,h:null}}finally{clearTimeout(t)}}
async function capi(p,body){const go=()=>ctFetch('/api/auth/'+p,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});let r=await go();if(r.st>=502&&r.st<=504&&p!=='sign-up/email'){await new Promise(f=>setTimeout(f,1500));r=await go()}return r}
const CERRO={USER_ALREADY_EXISTS:'Já existe uma conta com esse e-mail. Toque em Entrar.',USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:'Já existe uma conta com esse e-mail. Toque em Entrar.',INVALID_EMAIL_OR_PASSWORD:'E-mail ou senha errados.',INVALID_EMAIL:'Confira o e-mail.',PASSWORD_TOO_SHORT:'A senha precisa ter pelo menos 8 caracteres.',PASSWORD_TOO_LONG:'A senha pode ter no máximo 128 caracteres.',INVALID_PASSWORD:'A senha atual está errada.',INVALID_TOKEN:'Este link venceu ou já foi usado. Peça outro.'};
const ctErro=r=>r.st===0?'Sem conexão. Confira a internet e tente de novo.':r.st===429?'Muitas tentativas. Espere um minuto e tente de novo.':CERRO[r.j&&r.j.code]||'Não deu certo agora. Tente de novo em alguns minutos.';
// short-lived pass for the progress table; a new one is asked when it is about to expire
async function ctPasse(novo){if(!novo&&CJ&&CJ.e>Date.now()+60000)return CJ.t;const s=await capi('get-session');if(s.st===0)return 0;if(!s.ok||!s.j||!s.j.user)return null;
 let t=s.h.get('set-auth-jwt');if(!t){const k=await capi('token');if(k.st===0)return 0;t=k.j&&k.j.token}if(!t)return null;
 let e=Date.now()+600000;try{const p=JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(p.exp>p.iat)e=Date.now()+(p.exp-p.iat)*1000}catch(x){}CJ={t,e};return t}
async function ctDados(method,q,body,keep){for(let n=0;n<2;n++){const t=await ctPasse(n>0);if(t===0)return{ok:false,st:0,j:null};if(!t)return{ok:false,st:401,j:null};const o={method,headers:{Authorization:'Bearer '+t}};
  if(body){o.headers['Content-Type']='application/json';o.headers.Prefer='return=representation';o.body=JSON.stringify(body);if(keep&&o.body.length<60000)o.keepalive=true}
  const r=await ctFetch('/api/dados/'+q,o,25000);if(n?r.st!==401:!(r.st===400||r.st===401||r.st===403))return r}return{ok:false,st:401,j:null}}

// ----- state shown to the player -----
function ctEstado(s){CST=s;ctPill();if(s==='offline'){clearTimeout(CTRY);CTRY=setTimeout(ctSync,60000)}if($('conta').classList.contains('on')&&CV==='logado')ctTela()}
const ctNome=m=>String(m||'').split('@')[0];
const PESSOA='<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><circle cx="10" cy="6" r="4" fill="currentColor"/><path d="M2.5 18c.4-4.6 3.4-6.6 7.5-6.6s7.1 2 7.5 6.6z" fill="currentColor"/></svg>';
const NUVEM='<svg viewBox="0 0 24 18" width="20" height="15" aria-hidden="true"><path d="M7 16a5 5 0 0 1-.6-9.96 6.5 6.5 0 0 1 12.3 1.3A4.5 4.5 0 0 1 18.5 16z" fill="currentColor"/></svg>';
function ctPill(){const b=$('bconta');if(!b)return;b.className='ctbt'+(CU?' in '+(CST||'ok'):'');b.innerHTML=(CU?NUVEM:PESSOA)+'<b>'+(CU?esc(ctNome(CU.email)):'Entrar')+'</b>';b.setAttribute('aria-label',CU?'Minha conta: '+CU.email:'Entrar ou criar conta')}
const ctBotao=()=>CONTA_ON?'<button id="bconta" class="ctbt"></button>':'';

function ctNota(m){let e=$('ctnota');if(!e){e=document.createElement('div');e.id='ctnota';e.setAttribute('role','status');document.body.appendChild(e);e.offsetWidth}e.textContent=m;e.className='on';clearTimeout(e._t);e._t=setTimeout(()=>{e.className=''},4500)}

// ----- progress <-> account -----
function ctTouch(){CTN++;if(!CT.sujo){CT.sujo=1;ctSave()}if(CU)ctAgenda(4000)}
function ctAgenda(ms){clearTimeout(CTM);CTM=setTimeout(ctPush,ms)}
async function ctPush(keep){if(!CU||CROW||!CT.sujo)return;if(CT.uid!==CU.id)return ctSync();if(CBUSY||ctRun()){ctAgenda(5000);return}
 CBUSY=true;ctEstado('salvando');const n=CTN,fp=ctFp(save),corpo={dados:JSON.parse(JSON.stringify(save)),resumo:Object.assign(ctResumo(save),{fp}),versao:CT.base+1};
 const r=CT.base?await ctDados('PATCH','progresso?user_id=eq.'+CU.id+'&versao=eq.'+CT.base+'&select=versao,atualizado_em',corpo,keep):await ctDados('POST','progresso?select=versao,atualizado_em',corpo,keep);
 CBUSY=false;const l=r.ok&&(r.j&&r.j[0]);
 if(l){CT.base=l.versao;CT.fp=fp;CT.em=Date.parse(l.atualizado_em)||Date.now();CT.email=CU.email;if(CTN===n)CT.sujo=0;ctSave();ctEstado('ok');if(CT.sujo)ctAgenda(15000);return}
 if(r.ok||r.st===409)return ctSync();// another device saved first
 if(r.st===401)return ctCaiu();
 ctEstado('offline')}
// compares this device with the account and decides who is ahead
const ctDepois=()=>{clearTimeout(CTM);CTM=setTimeout(ctSync,5000)};
async function ctSync(){if(!CU||CROW)return;if(CBUSY||ctRun())return ctDepois();CBUSY=true;const r=await ctDados('GET','progresso?user_id=eq.'+CU.id+'&select=versao,atualizado_em,resumo');CBUSY=false;
 if(!CU)return;if(r.st===401)return ctCaiu();if(!r.ok||!Array.isArray(r.j)){ctEstado('offline');return}
 if(ctRun())return ctDepois();
 const row=r.j[0],meu=CT.uid===CU.id;
 // the same progress on both sides: nothing to choose
 if(row&&(meu||!CT.uid)&&row.versao!==CT.base&&row.resumo&&row.resumo.fp===ctFp(save)){CT=Object.assign(CT,{uid:CU.id,email:CU.email,base:row.versao,sujo:0,fp:row.resumo.fp,em:Date.parse(row.atualizado_em)||Date.now()});ctSave();ctEstado('ok');return}
 if(!meu){const g=ctGuardado(CU.id);if(g){ctTroca(g.save,g.ct);return}}
 if(!row){if(CT.uid&&!meu){ctGuarda();ctTroca({v:2},{uid:CU.id,email:CU.email,base:0,sujo:1,fp:0});return}
  CT=Object.assign(CT,{uid:CU.id,email:CU.email,base:0,sujo:1});ctSave();return ctPush()}
 if(meu){if(row.versao<=CT.base){if(row.versao<CT.base){CT.base=row.versao;CT.sujo=1;ctSave()}if(CT.sujo)return ctPush();CT.em=Date.parse(row.atualizado_em)||CT.em;ctSave();ctEstado('ok');return}
  if(ctFp(save)===CT.fp)return ctPull(row);return ctEscolher(row)}
 if(CT.uid){ctGuarda();return ctPull(row)}
 return ctTem(save)?ctEscolher(row):ctPull(row)}
async function ctPull(row,aviso){if(CBUSY)return;CBUSY=true;ctEstado('salvando');const r=await ctDados('GET','progresso?user_id=eq.'+CU.id+'&select=dados,versao,atualizado_em');CBUSY=false;const d=r.ok&&r.j&&r.j[0];
 if(!d||!d.dados||typeof d.dados!=='object'){if(r.st===401)return ctCaiu();ctEstado('offline');return false}
 if(ctRun()){ctDepois();return false}
 ctTroca(d.dados,{uid:CU.id,email:CU.email,base:d.versao,sujo:0,fp:ctFp(Object.assign({},save0(),d.dados)),em:Date.parse(d.atualizado_em)||Date.now()},aviso||'Progresso da sua conta carregado.');return true}
const save0=()=>({runs:0,gold:0,po:0,inv:[],nid:1,up:Object.assign({},UP0),hero:{},ach:{},vit:0,pt:{},ms:{},cards:{},dw:{},mapU:{}});
// replaces the progress of this device and starts the game again with it
function ctTroca(s,ct,aviso){CTR=-1;clearTimeout(CTM);try{if(CT.uid!==ct.uid)localStorage.removeItem(RKEY);localStorage.setItem(SKEY,JSON.stringify(Object.assign({},s,{mute:save.mute,music:save.music,lowfx:save.lowfx,mg:save.mg||0})));localStorage.setItem(CTK,JSON.stringify(Object.assign({uid:null,email:'',base:0,sujo:0,fp:0,em:0,on:ct.uid?1:0},ct)));if(aviso)sessionStorage.setItem('aldor_aviso',(ct.uid?'n':'t')+aviso)}catch(e){}G=null;location.reload()}
// progress of another account that was never sent stays here until that account comes back
function ctGuarda(){if(!CT.sujo||!ctTem(save))return;try{localStorage.setItem(CTG+CT.uid,JSON.stringify({save,ct:CT}))}catch(e){}}
function ctGuardado(id){try{const g=JSON.parse(localStorage.getItem(CTG+id));if(!g||!g.save||!g.ct)return null;if(CT.uid&&CT.uid!==id)ctGuarda();localStorage.removeItem(CTG+id);g.ct.on=1;return g}catch(e){return null}}
// the session is over: says so, unless the player asked for it
function ctCaiu(quieto){const a=CT.on;CU=null;CJ=null;CST='';CT.on=0;ctSave();ctPill();if(a&&!quieto){if(ctRun())ctNota('Depois da partida, entre de novo na sua conta.');else ctAbre('entrar','Entre de novo para continuar jogando.')}}
function ctEscolher(row){CROW=row;ctEstado('escolha');ctAbre('escolha')}

// ----- screens -----
const ctQuando=t=>{const d=new Date(t),h=new Date(),x=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});return(d.toDateString()===h.toDateString()?'hoje':'em '+d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}))+' às '+x};
const ctMail=()=>`<label for="cte">E-mail</label><input id="cte" name="email" type="email" inputmode="email" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="254" required value="${esc(CMAIL)}">`;
const ctSenha=(id,rot,nova)=>`<label for="${id}">${rot}</label><div class="ctpw"><input id="${id}" name="${id}" type="password" autocomplete="${nova?'new':'current'}-password" autocapitalize="off" autocorrect="off" spellcheck="false" ${nova?'minlength="8"':''} maxlength="128" required><button type="button" class="sm" data-ver="${id}" aria-label="Mostrar a senha">Ver</button></div>`;
const ctCard=(t,r,q,k)=>`<div class="ctc"><b>${t}</b><small>${CLASSES[r.cls]?CLASSES[r.cls].nome:'Herói'} Nv ${r.nv|0} · ${r.lug|0} ${r.lug===1?'lugar':'lugares'} · ${r.vit|0} ${r.vit===1?'vitória':'vitórias'}<br>${fmtN(+r.ouro||0)} de ouro · ${r.itens|0} itens${q?'<br>'+q:''}</small><button class="pri" data-usa="${k}">Usar este</button></div>`;
const CTV={
 inicio:['Bem-vindo a Yngvar',()=>'<p class="sub">Crie a sua conta para jogar. O progresso fica guardado nela e é o mesmo no celular e no PC.</p><button type="button" class="pri" data-v="criar">Criar conta</button><button type="button" data-v="entrar">Já tenho conta</button>'],
 entrar:['Entrar',()=>ctMail()+ctSenha('cts','Senha')+'<button class="pri" type="submit">Entrar</button><button type="button" class="lnk" data-v="esqueci">Esqueci a senha</button><hr><button type="button" data-v="criar">Criar conta</button>'],
 criar:['Criar conta',()=>ctMail()+ctSenha('cts','Crie uma senha (8 caracteres ou mais)',1)+'<button class="pri" type="submit">Criar conta</button><p class="sub">Sem e-mail de confirmação: o e-mail só é usado se você esquecer a senha.</p><hr><button type="button" data-v="entrar">Já tenho conta</button>'],
 esqueci:['Esqueci a senha',()=>'<p class="sub">Escreva o e-mail da conta. Você recebe um link para criar outra senha.</p>'+ctMail()+'<button class="pri" type="submit">Enviar link</button>'],
 enviado:['Confira o seu e-mail',()=>'<p class="sub">Se existe uma conta com <b>'+esc(CMAIL)+'</b>, o link para criar outra senha chega em alguns minutos e vale por 1 hora.</p><p class="sub">Quem envia é <b>'+CTREM+'</b>. Não chegou? Olhe a caixa de spam.</p>'],
 nova:['Criar outra senha',()=>ctSenha('ctn','Senha nova (8 caracteres ou mais)',1)+'<button class="pri" type="submit">Salvar senha nova</button>'],
 logado:['Minha conta',()=>'<p class="ctm1"><b>'+esc(CU.email)+'</b></p><p class="ctst '+(CST||'ok')+'">'+(CST==='salvando'?'Salvando o progresso...':CST==='offline'?'Sem conexão: salvo neste aparelho. Vai para a conta quando a internet voltar.':CT.em?'Progresso salvo na conta '+ctQuando(CT.em)+'.':'Conectado.')+'</p><button type="button" data-v="copias">Recuperar progresso</button><button type="button" data-v="trocar">Trocar a senha</button><button type="button" data-v="sair">Sair da conta</button><button type="button" class="lnk" data-v="apagar">Apagar conta</button>'],
 trocar:['Trocar a senha',()=>'<input type="text" name="email" autocomplete="username" value="'+esc(CU.email)+'" hidden>'+ctSenha('cts','Senha atual')+ctSenha('ctn','Senha nova (8 caracteres ou mais)',1)+'<button class="pri" type="submit">Trocar a senha</button><button type="button" class="lnk" data-v="esqueci">Esqueci a senha atual</button>'],
 sair:['Sair da conta',()=>'<p class="sub">O progresso continua guardado na conta e sai deste aparelho. É só entrar de novo para continuar.</p><button class="pri" type="submit">Sair</button>'],
 apagar:['Apagar conta',()=>'<p class="sub">A conta <b>'+esc(CU.email)+'</b> e o progresso guardado nela são apagados para sempre. O progresso deste aparelho fica como está.</p>'+ctSenha('cts','Senha, para confirmar')+'<button class="bad" type="submit">Apagar para sempre</button>'],
 escolha:['Qual progresso você quer?',()=>'<p class="sub">Este aparelho e a sua conta têm progressos diferentes. O escolhido passa a valer nos dois.</p>'+ctCard('Neste aparelho',ctResumo(save),'','aqui')+ctCard('Na sua conta',(CROW&&CROW.resumo)||{},CROW?'salvo '+ctQuando(Date.parse(CROW.atualizado_em)):'','conta')]
};
function ctTela(){const v=CTV[CV];$('ctt').textContent=v[0];$('ctb').innerHTML='<form class="ctf" novalidate>'+(CMSG?`<p class="ctmsg ${CERR?'er':''}" role="${CERR?'alert':'status'}">${CMSG}</p>`:'')+v[1]()+'</form>';$('ctvolta').style.display=CV==='escolha'||CV==='inicio'?'none':'';$('ctv').textContent=CV==='logado'?'Voltar ao jogo':'Voltar'}
function ctVai(v,msg,er){if(v==='copias')cpBusca();const e=$('cte');if(e)CMAIL=e.value.trim().toLowerCase();CV=v;CMSG=msg||'';CERR=!!er;ctTela();$('conta').scrollTop=0}
function ctAbre(v,msg,er){if(TOWN)leaveTown();CV=v;CMSG=msg||'';CERR=!!er;ctTela();openOv('conta')}
function ctFalha(m){CMSG=m;CERR=true;const f=$('ctb').querySelector('.ctf'),p=f.querySelector('.ctmsg');if(p){p.className='ctmsg er';p.textContent=m}else f.insertAdjacentHTML('afterbegin','<p class="ctmsg er" role="alert">'+esc(m)+'</p>');$('conta').scrollTop=0;sfx('hurt')}
async function ctEntrou(u,msg){CU={id:u.id,email:u.email};CJ=null;CST='salvando';CT.on=1;ctSave();ctPill();sfx('evo');ctVai('logado',msg);CTL=true;try{await ctSync()}finally{CTL=false}if(CU&&!CROW&&CTR>0&&CV==='logado'&&$('conta').classList.contains('on')){showMenu();ctNota(msg);nInvite()}}
async function ctEnvia(){const g=i=>{const e=$(i);return e?e.value:''},m=g('cte').trim().toLowerCase(),s=g('cts'),n=g('ctn');if($('cte')){CMAIL=m;if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m))return'Confira o e-mail.'}
 if($('cts')&&!s)return CV==='trocar'?'Escreva a senha atual.':'Escreva a senha.';if((CV==='criar'&&s.length<8)||($('ctn')&&n.length<8))return CERRO.PASSWORD_TOO_SHORT;let r;
 switch(CV){
  case'entrar':r=await capi('sign-in/email',{email:m,password:s});if(!r.ok||!r.j||!r.j.user)return ctErro(r);await ctEntrou(r.j.user,'Bem-vindo de volta!');return;
  case'criar':r=await capi('sign-up/email',{email:m,password:s,name:ctNome(m)});if(!r.ok||!r.j||!r.j.user)return ctErro(r);await ctEntrou(r.j.user,'Conta criada!');return;
  case'copia':return cpVolta();
  case'esqueci':r=await capi('request-password-reset',{email:m,redirectTo:location.origin+'/?conta=senha'});if(!r.ok)return ctErro(r);ctVai('enviado');return;
  case'nova':r=await capi('reset-password',{newPassword:n,token:CTOK});if(!r.ok){if(r.j&&r.j.code==='INVALID_TOKEN'){CTOK='';ctVai('esqueci',CERRO.INVALID_TOKEN,1);return}return ctErro(r)}CTOK='';ctCaiu(1);ctVai('entrar','Senha nova salva. Entre com ela.');return;
  case'trocar':r=await capi('change-password',{currentPassword:s,newPassword:n,revokeOtherSessions:true});if(!r.ok)return ctErro(r);CJ=null;ctVai('logado','Senha trocada. Os outros aparelhos vão pedir a senha nova.');return;
  case'sair':for(let i=0;CBUSY&&i<40;i++)await new Promise(f=>setTimeout(f,150));if(CT.sujo&&CT.uid===CU.id)await ctPush();r=await capi('sign-out',{});if(!r.ok&&r.st!==401)return ctErro(r);if(CT.sujo){ctCaiu(1);ctVai('entrar','Você saiu. O progresso que faltou enviar ficou neste aparelho e vai para a conta quando você entrar de novo.');return}CU=null;ctTroca({v:2},{},'Você saiu da conta. O progresso está guardado nela.');return;
  case'apagar':r=await capi('sign-in/email',{email:CU.email,password:s});if(!r.ok)return r.j&&r.j.code==='INVALID_EMAIL_OR_PASSWORD'?'Senha errada.':ctErro(r);CJ=null;r=await ctDados('POST','rpc/apagar_minha_conta',{});if(!r.ok)return ctErro(r);await capi('sign-out',{});CT={uid:null,email:'',base:0,sujo:0,fp:0,em:0,on:0};ctSave();ctCaiu(1);CMAIL='';ctVai('entrar','Conta apagada.');return}}
if(CONTA_ON){
 $('ctb').addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('[type=submit]');if(!b||b.disabled)return;const t=b.textContent;b.disabled=true;b.textContent='Um instante...';let er;try{er=await ctEnvia()}catch(x){console.error(x);er='Não deu certo agora. Tente de novo em alguns minutos.'}if(er)ctFalha(er);if(b.isConnected){b.disabled=false;b.textContent=t}});
 $('ctb').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if(D.ver){const i=$(D.ver),v=i.type==='password';i.type=v?'text':'password';b.textContent=v?'Ocultar':'Ver';b.setAttribute('aria-label',v?'Ocultar a senha':'Mostrar a senha');i.focus()}
  else if(D.v)ctVai(D.v);
  else if(D.usa){const row=CROW;if(!row||b.disabled)return;$('ctb').querySelectorAll('button').forEach(x=>x.disabled=true);CROW=null;CTL=true;
   if(D.usa==='conta'){try{localStorage.setItem('aldor_reserva',JSON.stringify(save))}catch(x){}if(await ctPull(row)===false){CROW=row;ctTela();ctFalha('Não deu para baixar agora. Confira a internet e tente de novo.')}CTL=false}
   else{CTL=false;CT=Object.assign(CT,{uid:CU.id,email:CU.email,base:row.versao,sujo:1});ctSave();showMenu();ctNota('Pronto! Este progresso agora vale na conta.');ctPush()}}});
 $('mcur').addEventListener('click',e=>{if(e.target.closest('#bconta'))ctAbre(CU?'logado':'entrar')});
 // from an inner screen it goes back one step; from the first one, to the menu
 $('ctv').onclick=()=>{const c=CU?'logado':'entrar';if(/criar|esqueci|enviado|trocar|sair|apagar|copia/.test(CV))return ctVai(CV==='copia'?'copias':CV==='criar'&&ctTrava()?'inicio':c);if(ctTrava()&&!CT.on)return ctVai('inicio');showMenu();if(!CU&&CT.on)ctInicio(true)};
 addEventListener('online',()=>{if(CU)ctSync();else ctInicio(true)});
 // who has an account waits for the first check before playing, so nobody plays over an old progress
 document.addEventListener('click',e=>{if(!CT0)return;const b=e.target.closest('#bplay,#bcontrun,#btown');if(!b)return;e.stopPropagation();e.preventDefault();if(b.dataset.esp)return;b.dataset.esp=1;ctNota('Carregando o progresso da conta...');Promise.race([CT0,new Promise(f=>setTimeout(f,5000))]).then(()=>{CT0=null;delete b.dataset.esp;if(!CROW&&CTR>0&&$('menu').classList.contains('on'))b.click()})},true);
 document.addEventListener('visibilitychange',()=>{if(!CU)return;if(document.hidden){if(CT.sujo&&!ctRun()){clearTimeout(CTM);ctPush(true)}}else if(!ctRun())ctSync()});
}
// at start: who is signed in, and did the player come from the password e-mail?
async function ctInicio(quieto){if(!CONTA_ON)return;if(!CTR){CTR=1;SJ=JSON.stringify(save);if(CT.uid&&!CT.sujo){CT.fp=ctFp(save);ctSave()}}ctPill();let tela='';
 if(!quieto){try{const a=sessionStorage.getItem('aldor_aviso');if(a){sessionStorage.removeItem('aldor_aviso');if(a[0]==='t')tela=a.slice(1);else ctNota(a.slice(1))}}catch(e){}
  const q=new URLSearchParams(location.search);if(q.get('conta')==='senha'){CTOK=q.get('token')||'';history.replaceState(null,'',location.pathname);if(CTOK)ctAbre('nova');else ctAbre('esqueci',CERRO.INVALID_TOKEN,1);return}
  if(CT.on&&CT.uid){CU={id:CT.uid,email:CT.email};CST='salvando';ctPill();if(tela){ctAbre('logado',tela);tela=''}}}
 const vez=(async()=>{const s=await capi('get-session'),u=s.ok&&s.j&&s.j.user;
  if(u){CU={id:u.id,email:u.email};if(!CT.on){CT.on=1;ctSave()}CST='salvando';ctPill();if($('conta').classList.contains('on')&&/inicio|entrar|criar/.test(CV))showMenu();await ctSync();if($('menu').classList.contains('on')&&CTR>0)nInvite();return}
  if(s.ok||s.st===401){if(CU||CT.on)ctCaiu();return}
  if(CU)ctEstado('offline')})();
 if(CT.on&&!quieto){CT0=vez;vez.finally(()=>{CT0=null})}
 if(tela)ctAbre('entrar',tela);await vez}

// ----- the new address -----
// The game used to live in another address. It keeps working there, but the first screen invites the player to the new one; nobody goes before the progress is safe in the account.
const CASA='reino-de-yngvar.vercel.app',CASAV=CONTA_ON&&location.hostname==='reino-de-aldor.vercel.app';
let casaN=0;
// somebody without an account has nothing here to lose: goes at once, with the invitation he may have come by
if(CASAV&&!CT.on&&!CT.uid&&!ctTem(save)){casaN=1;location.replace('https://'+CASA+'/'+location.search)}
const casaPode=()=>$('menu').classList.contains('on')&&!NET&&!CROW&&!ctRun();
async function casaVai(b){b.disabled=true;b.textContent='Salvando o progresso...';for(let i=0;CU&&(CT.sujo||CBUSY)&&i<80;i++){if(!CBUSY&&CT.uid===CU.id){clearTimeout(CTM);await ctPush()}else await new Promise(f=>setTimeout(f,150));if(CROW||!CU)return casaFecha()}
 if(!casaPode()){b.disabled=false;b.textContent='Ir para lá';return}// he went somewhere else meanwhile: nobody is taken out of a match
 if(CU&&CT.sujo){b.disabled=false;b.textContent='Tentar de novo';$('casap').textContent='Sem conexão agora: o progresso ainda não foi para a conta. Ele continua salvo neste aparelho.';return}
 location.href='https://'+CASA+'/'+location.search}
// a block at the top of the start screen: it pushes the rest down, covers nothing and leaves with the screen
function casaFecha(){casaN=1;const e=$('casa');if(e){e.className='';menuCabe()}}
function casaAviso(){if(!CASAV||casaN||!CU||!casaPode())return;
 let e=$('casa');if(!e){e=document.createElement('div');e.id='casa';e.setAttribute('role','region');e.setAttribute('aria-labelledby','casap');e.innerHTML='<p id="casap">O jogo mudou de endereço: <b>'+CASA+'</b></p><p class="sub">O seu progresso está guardado na conta. Lá, entre com o mesmo e-mail e a mesma senha.</p><div class="row"><button data-a="nao">Agora não</button><button class="pri" data-a="sim">Ir para lá</button></div>';document.querySelector('#menu .mwrap').prepend(e);e.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;if(b.dataset.a==='sim')casaVai(b);else casaFecha()})}
 if(e.className!=='on'){e.className='on';menuCabe()}}
if(CASAV){const f=showMenu;showMenu=function(){const r=f.apply(this,arguments);casaAviso();return r}}
if(CASAV)setInterval(()=>{const e=$('casa');if(e&&e.className==='on'&&!casaPode())e.className='';else casaAviso()},1500);
