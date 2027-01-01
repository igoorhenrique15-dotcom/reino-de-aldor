# Joins src/ into one offline index.html (and a debug copy in /tmp for the automated tests)
import base64,os
SAIDA=os.environ.get('SAIDA','/tmp')# where the test copies go
src='src/'
head=open(src+'head.html').read()
def ff(fam,w,f):return "@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"%(fam,w,base64.b64encode(open('fonts/'+f,'rb').read()).decode())
head=head.replace('<!--FONTS-->','<style>'+ff('Lilita One',400,'lilita-one-latin-400-normal.woff2')+ff('Nunito','100 1000','nunito-latin-800-normal.woff2')+'</style>')
FILES=['core.js','data.js','spritedata.js','rbsdata.js','sprites.js','sprites2.js','mapdata.js','icondata.js','filodata.js','hats.js','npcs.js','engine.js','skills.js','filosofo.js','asas.js','world.js','fx.js','evolucao.js','finais.js','filofx.js','filomac.js','fumaca.js','hud.js','mentedata.js','lugchao.js','terchao.js','town.js','mapui.js','extras.js','credits.js','conta.js','net.js','cartas.js','sets.js','cine.js','dupla.js','guia.js','modos.js','renascer.js','origens.js','corrida.js','torre.js','missoes.js','mocadata.js','moca.js','casaldata.js','casal.js','apto.js','mente.js','forma2data.js','forma2.js','lugdata.js','lugares.js','terdata.js','terras.js','perigo.js','arvoredata.js','arvore.js','ranking.js','amigos.js','semana.js','par.js','maestria.js','vila.js','limpa.js','bolsa.js','opcoes.js','supremo.js','reldata.js','reliquias.js','regdata.js','regras.js','terregras.js','conjnovo.js','pc.js','pcmesa.js','forjauto.js','fora.js','ui.js']
js=''.join(open(src+f).read()+'\n' for f in FILES)
html=head+'\n<script>\n{\n'+js+'}\n</script>\n</body>\n</html>\n'
# the published page keeps only the code: each drawing goes to its own file in a/, named after its content, so a phone downloads it once and again only when it changes
import re,hashlib
os.makedirs('a',exist_ok=True);guarda=set()
def fora(m):
    d=base64.b64decode(m.group(2));n=hashlib.sha256(d).hexdigest()[:16]+'.'+m.group(1);guarda.add(n)
    if not os.path.exists('a/'+n):open('a/'+n,'wb').write(d)
    return 'a/'+n
pub=re.sub(r'data:image/(webp|png);base64,([A-Za-z0-9+/=]{4000,})',fora,html)
for n in os.listdir('a'):
    if n not in guarda:os.remove('a/'+n)
open('index.html','w').write(pub);print('pagina',len(pub),'desenhos',len(guarda),sum(os.path.getsize('a/'+n) for n in guarda))
open(SAIDA+'/g.js','w').write('{\n'+js+'}\n')
MARK='resize();\nfunction boot()'
assert MARK in html
HOOK='window.__dbg={get G(){return G},get LOW(){return LOW},setMg,get MG(){return MG},setLow(v){LOW=v;save.lowfx=v;resize()},newRun,update,spawnBoss,genItem,save,showMenu,showForge,showChar,showShop,showAlbum,showPets,showAch,showItem,persist,endRun,togglePause,nPeer,nIce,nStart,nR,setNET(v){NET=v},caD,CAD,CACB,CAEF,CATP,caSoma,caLd,caPoe,caMelhor,caMontar,caAtivos,caUsaCombo,caFicha,caAlbum,caTroca,caCompra,caSobra,caPode,caMapas,caAcerto,cardLv,hitEnemy,hLd,mkPlayer,spawnEnemy,SLOTS,processQueue,icon,render,equipBest,mkEnemy,addWeapon,applyJob,FIRE,BM,CLASS_SK,JOBS,CLASSES,BOSS,MAPS,PETS,mkPet,ACH,buildChunk,resumeRun,snapRun,eshot,hzC,ALTARS,SK,EVO,PASSIVES,MON,heroPow,drawPortraits,CARDS,hatVar,SIMG,enterTown,talk,NPCS,get TOWN(){return TOWN},townSolid,lmOf,SPR,HATS,heroVis,get CHK(){return CHK},showMap,buildScene,difOf,DIFS,POD,MORD,TER,DM,LMK,DECS,terLiq,terTop,liqAt,spawnElite,canEq,recPow,bestEquip,leaveTown,clearRun,get CT(){return CT},get CU(){return CU},get CST(){return CST},ctSync,ctPush,ctFp,ctResumo,ctZera(){CJ=null},HATSx:0,get NET(){return NET},get COS(){return COS},nSwap,nClose,nR,hurtPlayer,killEnemy,gainXp,EV,FN,evUp,applyPerk,finId,jtOf,evTit,heroSpr,setNet(n){NET=n},nMsg};'
HOOK+='Object.assign(window.__dbg,{showGuia,guAbre,guTem,guMontar,guDesfaz,guErros,guCb,guCa,guDe,guSeg,guCartas,guItens,guAcheiCarta,guAcheiItem,GUIA,GUCO,MODOS,modoIni,modoH,modoDe,showModos,mdTela,resumeRun,snapRun,guVer(c,j){save.sel=c;guC=c;guJ=j;showGuia()},guTudo(v){for(const k in GUT)guAb[k]=v},eqTotals,itPow,hOf,takeItem,CONJ,UNIQ});'
HOOK+='Object.assign(window.__dbg,{torTela,torSubir,torToca,torRegras,torOb,torTx,torH,torDm,torPod,torPremio,torDia,torMax,torVence,torMob,torPainel,torMelhor,torOferta,torNvIni,torOuro,TORR,TORB,TORO,torArte,torForca,torAndar,torDesenha,torPerde,torBoss,torMons,torMapa,torN});'
HOOK+='Object.assign(window.__dbg,{MISMD,MISK,misS,misHoje,misSem,misVira,misVe,misTick,misFim,misTela,misBau,misPega,misTroca,misAbre,misOps,misN,misVal,misTx,misIco,misRw,misRen,misIni,misP,misCombo,misConj,misZera(){MISV=null;MISO=null},togglePause,endRun,STB,TOTB,ST,stAdd,stIn,useShrine,fuse,oathWins,mdN,showItem});'
HOOK+='Object.assign(window.__dbg,{CORR,CORO,CORD,CORP,corS,corRec,corTela,corJoga,corChave,corForca,corPod,corAbre,corVem,corMuda,corEst,showEnd:endRun,setCor(t,s){corTab=t;if(s)corSel=s;corTela()},corArte});'
HOOK+='Object.assign(window.__dbg,{renDe,renFaz,renAuto,renXp,renTot,showRen,showRenConf,rnPode,rnLivre,rnProva,rnMais,rnZera,rnGasto,rnDa,rnPreco,rnMin,rnA,rnTd,renLimpa,RNK,RNT,RN0,finId,heroXp,hNeed,giveBarrier,skillPool,renOrn,achOpen,autoAttr,nSheet});'
HOOK+='Object.assign(window.__dbg,{eloAtaque,ELO,pwSend,amVe,amMenu,get AM(){return AM},rkPts,rkFim,showRanking,rkManda});'
HOOK+='Object.assign(window.__dbg,{nTgt:e=>nTgt(e),MENTE,EUK,menFim,euDiz,BM,terLiq,nStart:c=>nStart(c),showChar,genItem,liAbre,liUteis,liDados,isEq,MOF,killEnemy,mocaFim,mocaFaz,casVoa,aptoSala,aptoPorta,CAF,APTO,praForca,MAPS,BOSS,sairPede,sairJogo,guardaChao,rkDe,EVR,EVK,EVH,EVPT,SEMN,semDt,semS,semSelos,semLoja,evTela,evBusca,evJoga,evDif,evRg,evMp,evCk,heroPow,recPow,setEv(t){evT=t;evD=null;evTela()},ASA,SPR,SIMG,atlasOf,evoMk,asaMk,hatVar,SONGS,songDe,get CIN(){return CIN},cinTick,somTeste(i,n){return (async()=>{const o=new OfflineAudioContext(1,44100*n,44100),a=AC,m=MUS.mode,b=MUS.bus,z=MUS.noise;AC=o;MUS.mode=i;MUS.noise=null;MUS.bus=o.createGain();MUS.bus.gain.value=.35;MUS.bus.connect(o.destination);let t=.05,s=64;while(t<n-.5){musNote(s++,t);t+=60/SONGS[i].bpm/2}const r=(await o.startRendering()).getChannelData(0);AC=a;MUS.mode=m;MUS.bus=b;MUS.noise=z;let p=0,q=0;for(const v of r){p=Math.max(p,Math.abs(v));q+=v*v}return[+p.toFixed(3),+Math.sqrt(q/r.length).toFixed(4)]})()}});'
HOOK+='Object.assign(window.__dbg,{SUP,supUsa,supMais,supPode,supc:()=>SUPC,hudw:()=>HUDW,FN,VILP,NPCS,vilEst,vilNv,maeUs,maeNv,maeFim,MAEC,MAEA,mkPlayer,showOpt,get PQ(){return PQ},parM,parVem,parTela,PARB,parNv,setPar(v){parOn=v},setPark(v){PARK=v},parSim(d,map){MODP={id:"par",w:SEMN(),d,f:0,tb:0,i:0,mk:null,fr:1,sim:1};save.map=map==null?parMp(SEMN()):map;save.dif=0;try{newRun()}finally{MODP=null}},parPts});'
HOOK+='Object.assign(window.__dbg,{fr:()=>FRA,foraSai,foraVolta,foraAnda,foraForca,foraRetoma,foraAbre,storeRun,loadRunSnap,corAbre});'
HOOK+='window.__dbg.EV=s=>eval(s);'# tests only: any expression of the game
HOOK+='Object.assign(window.__dbg,{F2,f2Vira,f2Passo,dorMin,hzDor,REL,RELK,relItem,relPega,relSolta,relCh,rlS,rlMul,encT,encCost,encGo,encLock,encMx,caAlbum,setAlb(v){albT=v}});'
HOOK+='Object.assign(window.__dbg,{RGR,RGT,rgCel,rgPerto,rgOn,rgPasso,rgTocha,rgCinta,rgHtml,rgDispara,aiMove,hurtPlayer,liqAt,get VW(){return VW},get VH(){return VH}});'
HOOK+='Object.assign(window.__dbg,{pMin:()=>pMin(),pMinDe,duro,pgPasso,pgDe,pgFim,pgRitmo,pgHtml,facilN,difPoder,difMax:i=>difMax(i),revMax,PERG,drawMap:a=>drawMap(a),setSel(m,d){wsel=m;wdif=d},spawnElite:a=>spawnElite(a),killEnemy:(e,s)=>killEnemy(e,s),hurtPlayer:(v,c)=>hurtPlayer(v,c),mkEnemy:(t,x,y)=>mkEnemy(t,x,y),snapRun:()=>snapRun(),resumeRun:s=>resumeRun(s),newRun:c=>newRun(c),endRun:w=>endRun(w),foraSalto:x=>foraSalto(x),setFRA(v){FRA=v},rgBreu,rgLuz,BTIMES});'
HOOK+='Object.assign(window.__dbg,{ORG,ogDe,ogLivre,ogDa,ogAuto,ogPw,ogMaior,rnSt,ogMata,ogBate,ogApara,ogPasso,renOrn});'
open(SAIDA+'/test.html','w').write(html.replace(MARK,'resize();'+HOOK+'\nfunction boot()'))
print(len(html),'bytes')
