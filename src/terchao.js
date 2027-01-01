// ================= THE TEN LANDS BEYOND THE THRONE: ground =================
// Cornfield 18, enchanted wood 19, hive 20, pyramid 21, sunken kingdom 22, castle 23 (rooms), last station 24 (its own pieces), neon city 25 (rooms), dragons' nest 26, abyss 27. Art: art/build_terras.py
const TERRAS=[MILHO,MATA,COLMEIA,FARAO,MAR,CASTELO,METRO,NEON,NINHO,ABISMO];
// corn: blocks of the field between the paths; some have a clearing in the middle
function mlRoca(i,j){const a=av(i+2,26),b=av(j+2,22);if(a<5||b<4)return false;const fx=Math.floor((i+2)/26),fy=Math.floor((j+2)/22),h=hsh(fx*91+WSEED*7+5,fy*57+13);if(h%5<2){const x=a-(10+(h>>>4)%10),y=b-(9+(h>>>9)%7);if(x*x+y*y*1.3<(h&64?13:22))return false}return lmDist(MILHO,i,j)>4.8}
const mlDentro=(x,y)=>mlRoca(Math.round(x/TILE),Math.round(y/TILE));
// floating islands: round ones joined by bridges
function abIlha(i,j){const a=av(i+9,34)-9,b=av(j+8,30)-8,c=av(i+26,34)-9,d=av(j+23,30)-8;if(a*a/80+b*b/46<1&&a*a/80+b*b/46>((Math.floor((i+9)/34)+Math.floor((j+8)/30))&1&&(a||b)?.09:-1))return true;if(c*c/38+d*d/24<1)return true;
 return Math.abs(b)<1.6||Math.abs(a)<1.6||(Math.abs(d)<1.3&&av(j,60)<30)}
TER.push(
 {base:'milg',l1:'milt',l2:null,t1:9,t2:9,liq:null,nb:1,s0:1,pg:(i,j)=>mlRoca(i,j)?1:0},
 {base:'matt',l1:'matg',l2:'mata',t1:-.36,t2:.48,liq:'agua'},
 {base:'favo',l1:'favoe',l2:'mel',t1:.2,t2:.4,liq:'mel'},
 {base:'aren',l1:'hier',l2:'areiaf',t1:9,t2:.44,liq:null,nb:1,s0:1,pg:(i,j)=>av(i+2,28)<5||av(j+1,24)<4?1:0,sec:(i,j)=>av(i+5,28)<11||av(j+3,24)<8},
 {base:'marb',l1:'marg',l2:'marf',t1:.1,t2:.5,liq:null,nb:2},
 {base:'casa',l1:null,l2:null,t1:9,t2:9,liq:null,pf:()=>false},{base:'plat',l1:null,l2:null,t1:9,t2:9,liq:null,pf:()=>false},{base:'asfa',l1:null,l2:null,t1:9,t2:9,liq:null,pf:()=>false},
 {base:'ninr',l1:'ouro',l2:'lava',t1:.3,t2:.56,liq:'lava'},
 {base:'abis',l1:'abin',l2:'abip',t1:-.1,t2:9,liq:null,flo:1,pf:abIlha});
for(const id of[CASTELO,METRO,NEON])SALAS.add(id);
MAPVIS.push({vig:'#1a0c10',amb:'#ffd890',sh:'rgba(40,20,20,.42)'},{vig:'#04141c',amb:'#a0ffe0',sh:'rgba(4,18,24,.5)'},{vig:'#2a1404',amb:'#ffe090',sh:'rgba(70,34,4,.42)'},{vig:'#1a1008',amb:'#ffe0a0',sh:'rgba(50,30,14,.44)'},{vig:'#03141f',amb:'#b0f0ff',sh:'rgba(4,24,44,.42)'},
 {vig:'#0c0410',amb:'#ffb0b8',sh:'rgba(8,2,12,.55)'},{vig:'#06080c',amb:'#e0f0ff',sh:'rgba(14,16,26,.44)'},{vig:'#0a0418',amb:'#ffb0f0',sh:'rgba(6,2,18,.55)'},{vig:'#04100e',amb:'#ffe090',sh:'rgba(4,14,14,.5)'},{vig:'#040210',amb:'#d0c0ff',sh:'rgba(6,2,24,.5)'});
DM.push(
 {any:1,t:W_({seca:1.6,mlrol:2,abob1:1.3,mlcor0:1,mlcor1:1,mlesp0:.9,mlesp1:.9,barrig:.8,cercah:1.2}),g:W_({}),d:W_({mlhc0:2.4,mlhc1:2.4,abob0:1,rc9:2,rc5:1,toco:.5}),w:W_({}),r:W_({rc1:1,rc2:1}),s:['mltra','mlrol','mlesp0'],nt:1.5,ng:9},
 {t:W_({mtt0:2.6,mtt1:2.2,mtt2:2.4,mtt3:2.2,mtt4:1.3,mtsam0:1.4,mtsam1:1.2,mtcog:1.6,mttoc:.5}),g:W_({mtflo0:1.6,mtflo1:1.2,mtflo2:1.2,mtsam0:1.1,cgv0:1.4,cgv2:1.4,cg6:1,lb0:1,lb2:1}),d:W_({cgv0:1.6,cgv2:1.4,rg9:1.6,rg5:.8,mtflo0:.7}),w:W_({vit0:2.4,vit1:2.4,vit2:2}),r:W_({rg1:1,rg2:1,rg3:1}),s:['mtcar','mtidol','mttoc','mtfog'],nt:2.5,ng:13},
 {any:1,t:W_({cmpar0:1.3,cmpar1:1.3,cmpar2:.7,cmpil0:1.6,cmpil1:1.4,cmcas0:1.4,cmcas1:1.2,cmpot:1,cmflo0:.7,cmflo1:.7,cmpol2:1}),g:W_({cmpol0:1,cmpol1:1.4,cmovo0:1.3,cmovo1:1.3,cmpoc1:1}),d:W_({cmpol0:1.1,cmpol1:1.6,cmpoc0:1,cmpoc1:1.6,cmovo1:.7}),w:W_({}),r:W_({cmpar1:1,cmpil1:1}),s:['cmpar2','cmpil0'],nt:2.1,ng:6},
 {any:1,t:W_({picol1:1.2,piobe:.8,pianu:.9,pigat:1,pisar0:1.2,pisar1:.7,piour0:.9,pivas0:1,pivas1:1,pivas2:1,pipar0:.5,pipar1:.5,pipar2:.5,pitoc:1.4}),g:W_({}),d:W_({piour1:.7,pivas0:.6,pivas2:.6,ra9:2.4,ra5:1.2,ossos:.4}),w:W_({ra9:2,ra4:1,ossos:.4}),r:W_({ra1:.6,picol1:1}),s:['piesf','piobe','pianu'],nt:1.6,ng:5},
 {any:1,t:W_({mragu0:.9,mragu1:.7,mrcor0:1.7,mrcor1:1.7,mrcor2:1.7,mrtub0:1.2,mrtub1:1.2,mralg0:1.6,mralg1:1.4,mralg2:1.6,mrane:1.1,mrcon0:.8,mrcon1:.7,mrbau:.5,mrcol0:.6,mrcol1:.6,mrcol2:.5,mranc:.4}),g:W_({mrsea0:1,mrsea1:1,mrane:.8,mrcon1:.6}),d:W_({mrsea0:1.2,mrsea1:1.2,mrsea2:1.4,mrsea3:1.4,rg9:1}),w:W_({}),r:W_({rg1:1,rg2:1,rg3:1}),s:['mrbal','mrest','mrbau'],nt:2.3,ng:8},
 {},{},{},
 {any:1,t:W_({niest0:1.6,niest1:1.8,niest2:1.5,nicri0:1.2,nicri1:.9,ninin0:.7,ninin1:.5,nites0:.6,nites1:.6,niesp:.7,niosso:1,nicra:.5,nibra:1.2,niban:.5}),g:W_({piour1:1.4,nicas:.5}),d:W_({niosso:.8,nicas:.8,rg9:2.4,rg5:1.4,ossos:.6}),w:W_({}),r:W_({rg1:1,rg3:1,niest1:1}),s:['nicos','nidra','nites0','nicra'],nt:2,ng:6},
 {t:W_({abcri0:1.4,abcri1:1.4,abast0:1.4,abast1:1.4,abast2:1,abpla0:.34,abpla1:.3,abpla2:.3}),t2:W_({abcol0:1.3,abcol1:1.1,abcol2:1,abcri0:1,abcri1:1,abamp:.5,abolh:.6,abtri:.6,abtwi:.5}),g:W_({abpo:2,abast1:.5}),d:W_({abpo:1}),w:W_({abrun:.5,abpo:.9}),r:W_({}),s:['abtri','abtwi','ablua'],nt:1.9,ng:5});
LMK.push(
 [[['mlcel',0,24],['mlrol',-96,52],['mlrol',94,46],['mltra',-62,86],['cercah',62,92],['barrig',-86,18]],[['mlesp0',0,8],['abob1',-34,34],['abob1',36,38],['mlcor0',-72,4],['mlcor1',74,10],['mlrol',0,64]],[['mlmoi',0,26],['cocho',-62,46],['mlrol',66,40],['abob1',-22,64]],[['mltra',0,22],['mlrol',-70,8],['mlesp1',66,20],['barrig',-50,60],['abob1',40,62]]],
 [[['mtarc',0,20],['mtflo0',-70,40],['mtflo1',72,42],['mtcog',-52,-10],['mtcog',58,-8]],[['mtoca',0,20],['mtfog',-14,64],['mtcar',-80,48],['mtcar',82,50],['mtred',52,92]],[['mtidol',0,8],['mtcar',-52,24],['mtcar',52,24],['mtfog',0,56],['mtflo2',-84,0],['mtflo0',86,2]],[['mttoc',-44,10],['mttoc',46,2],['mtcog',0,-16],['mtflo1',-10,46],['mtsam0',64,54]]],
 [[['cmpar2',0,0],['cmpil0',-88,20],['cmpil0',88,20],['cmovo0',-26,40],['cmovo1',30,44]],[['cmpil0',-50,-12],['cmpil1',0,-26],['cmpil0',50,-12],['cmpot',-28,40],['cmpot',28,42],['cmpol2',0,62]],[['cmcas0',-54,0],['cmcas1',-18,-14],['cmcas0',18,-14],['cmcas1',54,0],['cmovo0',0,36],['cmflo0',-88,46],['cmflo1',90,46]]],
 [[['piesf',0,10],['piobe',-82,6],['piobe',82,6],['pitoc',-50,50],['pitoc',50,50],['piour0',0,70]],[['pipar1',0,-16],['pianu',-90,14],['pianu',90,14],['pisar0',-28,42],['pisar1',28,42],['pitoc',-62,60],['pitoc',62,60]],[['picol0',-70,-10],['picol0',-24,-26],['picol0',24,-26],['picol0',70,-10],['piour0',0,24],['pigat',-54,54],['pigat',54,54]],[['pipar0',-74,-6],['pipar2',74,-6],['pisar0',0,4],['pivas0',-30,40],['pivas1',0,48],['pivas2',30,40]]],
 [[['mrnav',0,26],['mrbau',-70,62],['mranc',78,56],['mrcor0',-96,10],['mralg0',98,14]],[['mrarc',0,0],['mrcol0',-76,10],['mrcol1',78,12],['mrest',0,60],['mrcor2',-64,58],['mrcor1',66,60]],[['mrbal',0,0],['mrbau',0,44],['mralg2',-88,24],['mralg1',86,28]],[['mrest',0,0],['mrcon0',-54,30],['mrcon0',54,30],['mrcor0',-86,-6],['mrcor2',88,-4],['mrane',0,48]]],
 [],[],[],
 [[['nidra',0,12],['nites0',-84,46],['nites1',84,46],['nibra',-46,62],['nibra',46,62]],[['nicos',0,-8],['nicra',-10,46],['niosso',74,50],['niesp',-82,38]],[['ninin0',-52,-4],['ninin0',52,2],['ninin0',0,34],['nicas',-34,62],['nicri0',-92,10],['nicri0',94,14]],[['nites0',-34,8],['nites1',36,14],['niesp',0,-22],['niban',-90,-4],['niban',90,-4],['nibra',-62,56],['nibra',62,56],['nihid',0,66]]],
 [[['abarc',0,20],['abcol0',-76,22],['abcol0',76,22],['abcri1',-50,66],['abcri0',52,66]],[['abamp',0,0],['abcol1',-58,-8],['abcol1',58,-8],['abcol2',-58,56],['abcol2',58,56],['abolh',0,58]],[['abtri',0,-6],['abtwi',-64,22],['abtwi',64,22],['abcri0',0,56]],[['ablua',0,-16],['abesc',-30,62],['abcri1',66,40],['abast0',-86,20]]]);
AMBK.push({n:30,c:['#ffd98a','#e0a850','#fff0b0'],vx:[14,46],vy:[4,18],s:[1,2],leaf:.5},{n:46,c:['#7affd0','#fff08a','#a0c8ff','#ffffff'],vx:[-10,10],vy:[-14,-3],s:[1,2],tw:1},{n:34,c:['#ffe07a','#ffb82a','#fff6c0'],vx:[-8,8],vy:[-10,6],s:[1,2],tw:1},{n:30,c:['#ffe0a0','#d8b070','#ffffff'],vx:[-10,16],vy:[-3,8],s:[1,2],tw:1},{n:46,c:['#c8f8ff','#8ae0ff','#ffffff'],vx:[-5,5],vy:[-48,-18],s:[1,3],tw:1},
 {n:34,c:['#c0283a','#7a1428','#ffb0b8','#5a4a7a'],vx:[-14,8],vy:[10,26],s:[1,2],leaf:.6},{n:22,c:['#c8d0d8','#8a94a4','#ffffff'],vx:[-26,-6],vy:[-4,6],s:[1,1],tw:1},{n:70,c:['#8ab8ff','#ff9ae0','#c8e0ff'],vx:[-90,-60],vy:[300,420],s:[3,7],chu:1},{n:44,c:['#ffd24a','#ffb040','#7affb0','#ff7a2a'],vx:[-8,12],vy:[-40,-12],s:[1,2],tw:1},{n:60,c:['#ffffff','#c8a4ff','#8ae8ff'],vx:[-4,4],vy:[-9,3],s:[1,2],tw:1});
Object.assign(MIST,{[MILHO]:['#e8b880',.1],[MATA]:['#5ac8b0',.12],[MAR]:['#5ac0e0',.13],[CASTELO]:['#a02a48',.1],[METRO]:['#98a8b8',.09],[NEON]:['#c050d0',.1],[ABISMO]:['#7a5ae0',.12]});
AMBF.splice(MILHO,0,c=>mix('#c89a92',mix(c,'#6a5a9a',.5),.4),c=>mix('#8ab4c8',c,.14),c=>mix('#f0c088',c,.2),()=>'#c0a284',c=>mix('#78aacc',c,.12),()=>'#8a74a4',()=>mix('#7c88a0','#98a4b6',G&&!G.paused&&Math.sin(performance.now()/90)*Math.sin(performance.now()/1370)>.86?0:1),()=>'#aca0e0',()=>'#b4c4b8',()=>'#bcb2ee');
PLL.splice(MILHO,0,.55,.8,.34,.7,.5,.85,.6,.75,.7,.5);
Object.assign(DUST,{[MILHO]:'#c89a5a',[MATA]:'#5a8a78',[COLMEIA]:'#f0c04a',[FARAO]:'#dcc08a',[MAR]:'#a8d8d8',[CASTELO]:'#8a7a9a',[METRO]:'#b8c0c8',[NEON]:'#8a78c0',[NINHO]:'#e0b84a',[ABISMO]:'#a890f0'});
SLOWL.mel=.62;
Object.assign(DGLOW,{mlcel:['#ffb35a',96,-60],mtflo0:['#5ae8ff',40,-30],mtflo1:['#ff8ae0',40,-30],mtflo2:['#ffe06a',40,-30],mtcog:['#5ac8ff',46,-30],mtfog:['#5ad8ff',84,-10],mttoc:['#ffe06a',26,-18],mtoca:['#ff8a3a',50,-20],cmpot:['#ffc040',40,-16],cmpar0:['#ffb030',60,-44],cmpar1:['#ffb030',56,-50],cmpar2:['#ffb030',76,-56],cmpil0:['#ffb030',54,-50],cmcas0:['#ff7a3a',34,-24],cmcas1:['#ff7a3a',34,-24],
 pitoc:['#ffa040',84,-60],piour0:['#ffd24a',46,-18],pisar1:['#5affa0',40,-50],mrcon0:['#d8f0ff',44,-14],mrcor0:['#ff6a90',36,-28],mrcor1:['#ffa04a',36,-26],mrcor2:['#b07aff',38,-30],mrbau:['#ffd24a',44,-16],mragu0:['#8ac8ff',50,-36],mragu1:['#ff8af0',50,-36],
 csw0:['#ff6a70',120,-20],csw4:['#ff5a5a',120,-20],csw2:['#ff8a3a',130,-26],csw1:['#ffb35a',80,-50],cscan:['#ffc46a',96,-80],csmes:['#ffc46a',90,-44],csfon:['#ff2a3a',60,-20],
 esmaq:['#8ae8ff',46,-50],esven:['#a0f0ff',56,-44],esled:['#ffa040',50,-30],esjor:['#ffe0a0',64,-50],espil0:['#8a9ab0',84,-100],espil1:['#8a9ab0',84,-100],espil2:['#b08a80',80,-100],esbar:['#ffa040',40,-30],
 new0:['#ff6a5a',130,-60],new1:['#ff5ab4',130,-60],new2:['#5adcff',130,-60],new3:['#6affa0',130,-60],new4:['#b46aff',140,-60],new5:['#ffd25a',130,-60],necar0:['#46e2ff',70,-4],necar1:['#ff46aa',70,-4],necar2:['#aa64ff',70,-4],nepos0:['#46e2ff',100,-84],nepos1:['#ff46aa',100,-84],nehol0:['#46e2ff',80,-30],nehol1:['#ff46aa',80,-30],nebar:['#ffc86a',96,-40],nemaq0:['#46e2ff',54,-44],nemaq1:['#ff46aa',54,-44],neger:['#7ae6ff',60,-56],nepla0:['#ff6ab4',60,-50],nepla1:['#6ae0ff',66,-80],nepla2:['#ffe07a',62,-66],
 nibra:['#5affb0',84,-44],nicri0:['#5affa0',64,-30],nicri1:['#ffd24a',60,-30],ninin0:['#ffb070',44,-20],nites0:['#ffd24a',70,-26],nites1:['#ffd24a',70,-26],nidra:['#ffd24a',70,-50],nicra:['#5affa0',40,-44],
 abcri0:['#a070ff',66,-34],abcri1:['#5ad8ff',66,-34],abarc:['#9a7aff',150,-66],abamp:['#c08aff',56,-40],abtri:['#5ad8ff',60,-34],abrun:['#5ad8ff',50,0],abcol0:['#5ad8ff',34,-40],ablua:['#ffffff',90,-40],abpla0:['#ff8a9a',60,-34],abpla1:['#6ad8f0',50,-26],abpla2:['#c0f07a',50,-26]});
Object.assign(DANIM,{mlmoi:9,mtfog:10,mragu0:5,mragu1:5,pitoc:9,esled:1.6,nehol0:8,nehol1:7,nibra:8,abarc:10});
// the corn itself goes into the picture of the ground, row after row (with what comes from the pieces beside it)
function milhoPlanta(g,cx,cy){const i0=cx*CH,j0=cy*CH;for(let j=j0-1;j<j0+CH+3;j++)for(let i=i0-1;i<=i0+CH;i++){if(!mlRoca(i,j)||!mlRoca(i+1,j)||!mlRoca(i,j+1)||!mlRoca(i+1,j+1))continue;const h=hsh(i*13+7,j*29+3),f=DECS['mlh'+(h&3)][0],x=(i-i0)*32+16+(h>>>3)%9-4,y=(j-j0)*32+26+(h>>>7)%7;g.drawImage(IMG.d,f[0],f[1],f[2],f[3],Math.round(x-f[2]/2),Math.round(y-f[3]),f[2],f[3])}}
// pyramid: columns on both sides of the runners
TER[FARAO].fila=(x,y,n,add)=>{const a=av(x+2,28),b=av(y+1,24);if((a===6||a===26)&&b>6&&b<22&&b%5===2)add(n%7===3?'pianu':n%5?'picol0':'picol1');else if((b===6||b===22)&&a>7&&a<25&&a%6===2)add(n%3?'pitoc':'picol0')};
// ----- castle -----
function castSala(rx,ry){const h=hsh(rx*173+WSEED*7+9,ry*227+21),k=!rx&&!ry?'h':'hqbcsohc'[(h>>>3)%8],q=(h>>>7)&7,m=(h>>>10)&1,fo=m?424:88,po=m?88:424,s=m?-1:1,I=[],R=[],v=q&1?'csw0':'csw4';
 if(k==='h'){I.push(['csarm',fo-62,128],['csarm',fo+62,128],['csarm',po-62,128],['csarm',po+62,128],['cscan',fo,216],['cscan',po,216],['csgar',fo,318],['csgar',po,318]);R.push(['cstap',256,250])}
 else if(k==='q'){I.push(['cscam',fo,222],['cscan',fo+62*s,200],['csesp',po-52,150],['csrel',po+50,128],['cscai'+(q&1),po,300],['csdem',fo-10,318]);R.push(['cstap1',po,226])}
 else if(k==='b'){I.push(['csrel',fo+70*s,130],['csmes',fo,236],['cscan',po-60,150],['csgar',po+44,212],['cscan',po+40,316],['csdem',fo-40,320]);R.push(['cstap',po-20,262])}
 else if(k==='c'){I.push(['cscai0',fo-44,216],['cscai'+(q&1),fo+6,222],['cscai0',fo+56,216],['csfon',po,236],['cscan',po-70,316],['cscan',po+70,316],['cscai1',fo,320])}
 else if(k==='s'){I.push(['csmes',fo+6*s,206],['csmes',fo+6*s,306],['cstro',po,184],['cscan',po-56,196],['cscan',po+56,196],['csarm',po-60,312],['csarm',po+60,312]);R.push(['cstap',po,250])}
 else{I.push(['csorg',fo,212],['cscan',fo-70,206],['cscan',fo+70,206],['csgar',po-46,218],['csgar',po+46,218],['csdem',po,310]);R.push(['cstap1',fo,284],['cstap1',po,262])}
 return{f:{h:'casa',q:'casb',b:'casb',c:'casc',s:'casa',o:'casa'}[k],ck:k==='h'||k==='s'||k==='o',w:k==='q'?['csw1',v]:k==='b'?['csw3','csw3']:k==='c'?['csw1','csw1']:k==='s'?[m?'csw2':v,m?v:'csw2']:k==='o'?[v,'csw4']:[v,q&2?'csw1':'csw2'],I,R}}
// ----- neon city: streets and shop fronts -----
function neonSala(rx,ry){const h=hsh(rx*181+WSEED*11+1,ry*241+37),k=!rx&&!ry?'p':'rmebprce'[(h>>>3)%8],q=(h>>>7)&7,a=(h>>>10)%6,b=(a+1+(h>>>14)%4)%6,m=(h>>>17)&1,fo=m?424:88,po=m?88:424,s=m?-1:1,c=(h>>>19)%3,I=[],R=[];
 if(k==='p'){I.push(['nehol'+(q&1),fo,226],['nepos0',fo-70,150],['nepos1',fo+70,150],['nebar',po,222],['nemaq0',po-70,142],['nemaq1',po+70,142],['necar'+c,po,318],['nepos1',fo-60,320],['nepos0',fo+60,320])}
 else if(k==='r'){I.push(['necar'+c,fo,226],['necar'+(c+1)%3,po,314],['nepos0',po-60,148],['nepos1',fo+66*s,148],['necon',fo-50,310],['nelix',po+50,206]);R.push(['nepoc',po-20,250],['nebue',fo+40,300])}
 else if(k==='m'){I.push(['nebar',fo,204],['nebar',fo,310],['nemaq'+(q&1),po-64,146],['nemaq0',po-20,146],['nemaq1',po+24,146],['nepla'+c,po+70,190],['nelix1',po-10,300]);R.push(['nepoc',fo+40,250])}
 else if(k==='e'){I.push(['neger',fo-44,202],['neger',fo+44,202],['neger',fo,306],['nepos1',po-66,150],['necar'+c,po,232],['nelix',po+10,320]);R.push(['nebue',po-44,280],['nepoc',fo+60,264])}
 else if(k==='b'){I.push(['nepla0',fo-66,164],['nepla'+(1+(q&1)),fo+66,172],['nehol'+(q&1),fo,240],['necar'+c,po-4,208],['necar'+(c+2)%3,po+6,308],['necon',fo+20,318]);R.push(['nepoc',po,262])}
 else I.push(['nelix',fo-50,200],['nelix1',fo+24,206],['nemaq'+(q&1),fo+74,146],['nepos0',po-60,150],['nepla'+c,po+60,182],['necon',po-10,238],['necar'+c,fo,310],['neger',po+20,316]);
 R.push(['nefai',256,118]);return{f:'asfa',fl:(x,y)=>y<160?'calb':'asfa',w:['new'+a,'new'+b],I,R}}
Object.assign(SALP,{[CASTELO]:{s:castSala,v:'cswl',c:['#1a1426','#8a7ea4']},[NEON]:{s:neonSala,v:'newl',c:['#181030','#ff5ab4']}});
// ----- last station: a platform between two tracks, over and over -----
const MTP=20,mtR=j=>av(j+12,MTP),mtTrilho=y=>{const k=Math.round((y/TILE+12-2.5)/MTP);return(k*MTP-12+2.5)*TILE};// mtR: 0-4 track, 5 and 19 yellow strip · mtTrilho: middle of the nearest track
function metroChunk(cx,cy,cn,g){const X0=cx*CPX,Y0=cy*CPX,i0=cx*CH,j0=cy*CH,tall=[],gl=[],R=srand(hsh(cx*7+METRO*1001+WSEED,cy*13+5));R();R();
 const flat=(n,x,y)=>{const f=DECS[n]&&DECS[n][0];if(f)g.drawImage(IMG.d,f[0],f[1],f[2],f[3],Math.round(x-f[2]/2)-X0,Math.round(y-f[3]/2)-Y0,f[2],f[3])};
 const put=(n,x,y)=>{const f=DECS[n]&&DECS[n][0];if(!f)return;g.fillStyle=MAPVIS[METRO].sh;g.beginPath();g.ellipse(x-X0,y-2-Y0,Math.min(50,f[2]*.5),6,0,0,7);g.fill();if(x<X0||x>=X0+CPX||y<Y0||y>=Y0+CPX)return;const q=DGLOW[n];if(q)gl.push([x*PX,y*PX+q[2]*.9,q[1],q[0]]);tall.push({n,x:x*PX,y:y*PX,w:f[2]*PX,h:f[3]*PX,sw:0,ph:R()*6,an:DANIM[n]||0,gl:q||null})};
 if(IMG.t)for(let y=0;y<CH;y++)for(let x=0;x<CH;x++){const r=mtR(j0+y),S=r<5?TERS.trem.f[r*2+(av(i0+x,7)===3?1:0)]:r===5||r===19?TERS.tatil.f[0]:TERS.plat.f[Math.floor(Math.pow(R(),2.2)*TERS.plat.f.length)];g.drawImage(IMG.t,(S&15)*32,(S>>4)*32,32,32,x*32,y*32,32,32)}
 // what stands on the platform comes in stretches of 24 tiles
 const LK=[[['esban',60,12],['esban',330,12],['esmap',196,9],['esmaq',470,9],['eslix',520,9],['esgra0',250,16,1]],[['esjor',170,11],['esven',420,9],['esven',466,9],['esmal2',330,14],['esban',560,13],['esgra1',90,15,1]],[['escat',120,10],['escat',196,10],['escat',272,10],['esbar',460,13],['esext',610,9],['esgra2',380,16,1]],[['esmaq',90,9],['esmaq',140,9],['esban',300,14],['esmal0',356,14],['esmal1',560,11],['esjor',470,13],['esgra0',210,15,1]]];
 const W=768;for(let b=Math.floor((X0-120)/W);b<=Math.floor((X0+CPX+120)/W);b++)for(let p=Math.floor((j0-16)/MTP)-1;p<=Math.floor((j0+CH+16)/MTP)+1;p++){const L=LK[hsh(b*17+WSEED,p*31+7)%LK.length],oy=(p*MTP-12)*32;for(const[n,x,r,f]of L)(f?flat:put)(n,b*W+x,oy+r*32+20);for(let c=0;c<3;c++){const x=b*W+c*256+16,q=hsh(b*3+c,p*7)%5;put('espil'+(q===0?1:q===1?2:0),x,oy+8*32+14);put('espil'+(q===2?1:q===3?2:0),x+128,oy+17*32+6)}put('esled',b*W+400,oy+7*32+10)}
 return{c:cn,tall,gl,wat:[],x:cx*CW,y:cy*CW}}
{const f=salaChunk;salaChunk=(mi,cx,cy,cn,g)=>mi===METRO?metroChunk(cx,cy,cn,g):f(mi,cx,cy,cn,g)}
