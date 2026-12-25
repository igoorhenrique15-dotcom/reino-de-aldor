// ================= CORE =================
const cv=document.getElementById('c'),$=id=>document.getElementById(id);
let ctx=cv.getContext('2d');
function swapCtx(g){ctx=g}
var UIK=1;const PCK=typeof matchMedia==='function'&&matchMedia('(hover:hover) and (pointer:fine)').matches;
let W=360,H=640,DPR=1,Z=1,VW=180,VH=320;
// light mode draws with 2 device pixels per art pixel instead of 3: still sharp, less than half of the work
function resize(){DPR=Math.min(devicePixelRatio||1,save.lowfx?4/3:2);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cv.style.width=W+'px';cv.style.height=H+'px';{const zi=Math.max(.85,Math.min(1.3,Math.min(W,H)/400)),kk=1.5*DPR;Z=Math.max(1,Math.round(zi*kk))/kk}VW=W/2/Z;VH=H/2/Z;UIK=W>=1000&&H>=600?Math.max(1,Math.min(1.8,Math.round(Math.min(W/1180,H/660)*20)/20)):1;document.documentElement&&document.documentElement.style.setProperty('--k',UIK);gfxResize()}
addEventListener('resize',resize);

// ================= SAVE =================
const SKEY='aldor_save_v1';
const UP0={hp:0,dmg:0,spd:0,ima:0,ouro:0,rev:0,xp:0,critd:0,crit:0,chefe:0,cd:0,def:0,reg:0,sorte:0,area:0,pet:0};
let save={v:2,gold:0,po:0,up:Object.assign({},UP0),best:0,vit:0,inv:[],nid:1,spd2:false,mute:false,maxMap:0,map:0,cards:{},pt:{},pet:null,pet2:null,music:true,lowfx:false,runs:0,auto:false,autoGame:false,sel:'guerreiro',hero:{},ld:{},ms:{},ach:{},st:{},hats:{},hat:{},mapU:{},dw:{},dif:0};
let OLDSAVE=null;
try{const s=JSON.parse(localStorage.getItem(SKEY));if(s){if(!s.v)OLDSAVE=s;save=Object.assign(save,s);save.up=Object.assign({},UP0,s.up||{});for(const k of['inv'])save[k]=s[k]||[];for(const k of['cards','pt','hero','ld','ms','ach','st','hats','hat','mapU','dw'])save[k]=s[k]||{}}}catch(e){}
var CTR=0,SJ='';// CTR: 1 = the account code follows the changes, -1 = another progress is being put in place
function persist(){if(CTR<0)return;try{const j=JSON.stringify(save);localStorage.setItem(SKEY,j);if(CTR&&j!==SJ){SJ=j;ctTouch()}}catch(e){}}

// ================= SOUND =================
let AC=null;
function ac(){if(AC===null){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){AC=false}}return AC}
document.addEventListener('pointerdown',()=>{const a=ac();if(a&&a.state==='suspended')a.resume().catch(()=>{});musStart()},true);
// ================= MUSIC =================
const MUS={timer:null,next:0,step:0,bus:null,mode:0,noise:null};
const SONGS=[
 {bpm:92,ch:[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]],lead:'triangle'},
 {bpm:86,ch:[[62,65,69,72],[60,64,67,70],[58,62,65,69],[57,61,64,67]],lead:'triangle'},
 {bpm:78,ch:[[57,60,64,67],[53,57,60,64],[50,53,57,60],[52,56,59,62]],lead:'sine'},
 {bpm:84,ch:[[64,67,71,74],[60,64,67,71],[62,65,69,72],[59,62,66,69]],lead:'sine'},
 {bpm:88,ch:[[59,62,66,69],[55,59,62,66],[57,61,64,67],[54,57,61,64]],lead:'triangle'},
 {bpm:104,ch:[[52,55,59,62],[53,57,60,64],[52,55,59,62],[50,54,57,60]],lead:'sine',drums:1},
 {bpm:132,ch:[[57,60,64],[57,60,64],[53,57,60],[55,59,62]],lead:'square',drums:1},
 {bpm:146,ch:[[50,53,57],[51,55,58],[50,53,57],[49,53,56]],lead:'sawtooth',drums:1},
 {bpm:90,ch:[[60,64,67,72],[55,59,62,67],[57,60,64,69],[53,57,60,65]],lead:'triangle'},
 // coast, cherry valley, swamp, castle gardens, clockwork fortress, celestial temple
 {bpm:98,ch:[[60,64,67,72],[65,69,72,77],[62,65,69,74],[55,62,67,71]],lead:'triangle'},
 {bpm:80,ch:[[62,67,69,74],[63,67,70,75],[62,69,70,74],[58,62,67,70]],lead:'triangle'},
 {bpm:70,ch:[[50,53,56,62],[49,53,56,61],[48,51,55,60],[50,53,57,62]],lead:'sine'},
 {bpm:90,ch:[[57,60,64,69],[56,59,64,68],[53,57,60,65],[52,56,59,64]],lead:'triangle'},
 {bpm:112,ch:[[45,52,57,60],[45,51,57,60],[43,50,55,58],[46,53,58,62]],lead:'square',drums:1},
 {bpm:76,ch:[[60,67,71,76],[65,69,72,76],[62,69,72,77],[67,71,74,79]],lead:'sine'}];
const SONGBOSS=6,SONGSEC=7;
const ARP=[0,1,2,3,2,1,2,3];
function nt(type,midi,t,dur,vol){const a=AC,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=440*Math.pow(2,(midi-69)/12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(MUS.bus);o.start(t);o.stop(t+dur+.05)}
function hat(t,vol,dur){const a=AC;if(!MUS.noise){const b=a.createBuffer(1,Math.floor(a.sampleRate*.2),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;MUS.noise=b}const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=MUS.noise;f.type='highpass';f.frequency.value=6000;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(MUS.bus);s.start(t);s.stop(t+dur)}
function kick(t){const a=AC,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.18);g.gain.setValueAtTime(.45,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(MUS.bus);o.start(t);o.stop(t+.25)}
function musNote(step,t){const S=SONGS[MUS.mode],bar=Math.floor(step/8)%S.ch.length,i=step%8,ch=S.ch[bar],e=60/S.bpm/2;
 nt(S.lead,ch[ARP[i]%ch.length]+12,t,e*1.6,S.drums?.03:.05);
 if(i===0||i===4)nt('triangle',ch[0]-24,t,e*3.5,.15);
 if(i===0)for(const m of ch)nt('sine',m,t,e*8,.03);
 if(S.drums){if(i%4===0)kick(t);hat(t,i%2?.05:.025,.05)}else if(i%2===1)hat(t,.008,.03)}
function musTick(){const a=AC;if(!a||!MUS.bus)return;const want=!save.mute&&save.music!==false&&!document.hidden;MUS.bus.gain.setTargetAtTime(want?.35:0,a.currentTime,.25);
 if(!want||a.state!=='running'){MUS.next=a.currentTime+.05;return}if(MUS.next<a.currentTime)MUS.next=a.currentTime+.05;
 while(MUS.next<a.currentTime+.35){if(MUS.step%8===0){const m=G&&!G.over?(G.boss?(G.boss.sec?SONGSEC:SONGBOSS):MAPS[G.map].song):TOWN?8:(MAPS[save.map||0].song);if(m!==MUS.mode){MUS.mode=m;MUS.step=0}}musNote(MUS.step,MUS.next);MUS.next+=60/SONGS[MUS.mode].bpm/2;MUS.step++}}
function musStart(){const a=ac();if(!a||MUS.timer)return;try{MUS.bus=a.createGain();MUS.bus.gain.value=0;const comp=a.createDynamicsCompressor();MUS.bus.connect(comp);comp.connect(a.destination);MUS.next=a.currentTime+.1;MUS.timer=setInterval(musTick,100)}catch(e){}}
// how much of the player's magic is drawn: 0 all · 1 light · 2 hidden (damage, warnings and enemy shots never change)
let MG=clamp0(save.mg),LOW=!!save.lowfx||MG>0;function clamp0(v){return v===1||v===2?v:0}
function setGfx(){LOW=!!save.lowfx||MG>0;resize()}
function tone(f,d,type,vol,slide){const a=ac();if(!a||save.mute)return;try{const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const sfxT={},SFXGAP={hit:70,gem:45,coin:60,boom:90,zap:90,holy:110,shield:100,heal:400,nota:80,dark:120,leaf:110,drum:120};
function sfx(k){if(COS)return;const n=performance.now();if(sfxT[k]&&n-sfxT[k]<(SFXGAP[k]||0))return;sfxT[k]=n;
 if(k==='hit')tone(240+Math.random()*80,.05,'square',.018,120);
 else if(k==='gem')tone(900+Math.random()*300,.05,'sine',.022);
 else if(k==='coin')tone(1300,.07,'square',.022,1800);
 else if(k==='boom')tone(120,.25,'sawtooth',.04,40);
 else if(k==='zap')tone(1400,.12,'sawtooth',.025,300);
 else if(k==='lvl')[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.16,'triangle',.06),i*70));
 else if(k==='hurt')tone(170,.16,'sawtooth',.05,80);
 else if(k==='boss')tone(110,.7,'sawtooth',.07,50);
 else if(k==='item')[660,880,1320].forEach((f,i)=>setTimeout(()=>tone(f,.12,'triangle',.06),i*80));
 else if(k==='evo')[392,523,659,784,1046,1318].forEach((f,i)=>setTimeout(()=>tone(f,.18,'triangle',.06),i*60));
 else if(k==='holy')[880,1175,1568].forEach((f,i)=>setTimeout(()=>tone(f,.2,'sine',.03),i*35));
 else if(k==='nota')tone([523,587,659,784,880][Math.floor(Math.random()*5)],.16,'triangle',.035);
 else if(k==='dark')tone(180,.22,'sawtooth',.03,70);
 else if(k==='leaf')tone(700,.1,'triangle',.02,300);
 else if(k==='drum')tone(95,.2,'sine',.09,45);
 else if(k==='ach')[784,988,1175,1568].forEach((f,i)=>setTimeout(()=>tone(f,.22,'triangle',.06),i*90));
 else if(k==='shield')tone(330,.14,'triangle',.035,820);
 else if(k==='heal')[523,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.2,'sine',.026),i*60));
}

