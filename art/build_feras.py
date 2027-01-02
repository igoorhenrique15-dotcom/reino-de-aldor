# Monsters and bosses of the ten lands beyond the throne -> src/terdata.js
# Creatures: Dungeon Crawl Stone Soup (CC0), recoloured, put together and animated here. People: LPC pieces. Some painted here (crow, pumpkin, jellyfish, drone, train).
# usage: python3 build_feras.py [prev [names]]
import sys,os,io,json,base64,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import build_lugares as BL
BL.L.clear();BL.D.clear()
from build_lugares import *
import build_lugares
import build_terras as BT
from build_terras import esf,cil,rp,novo,cola,ap,rim,mix,R_
g=dcss.grow
def t(n,k=1,f=None,lo=None):im=tile(n,**({'lo':lo} if lo else {}));im=cor(im,f) if f else im;return g(im,k)
H=lambda dh=0,s=1,v=1,s0=0,v0=0:(lambda a,b,c:(a+dh,min(1,b*s+s0),min(1,c*v+v0)))# shift, saturation, light
C=lambda h,s=.8,v=1,c=0:(lambda a,b,q:(h,min(1,max(c,b)*s),min(1,q*v)) )# one colour, keeps what was grey grey
def M(h,s=.7,v=1.05):
    """one colour for everything, dark to light"""
    return lambda a,b,q:(h,min(1,s*(1.15-q*.55)),min(1,q*v))
def faixas(im,L):
    """the hue changes along the width (one head of each colour)"""
    a=np.array(im).astype(float)
    import colorsys
    h,w=a.shape[:2];o=a.copy()
    for y in range(h):
        for x in range(w):
            if a[y,x,3]>0:
                r=colorsys.rgb_to_hsv(*(a[y,x,:3]/255));c=L[min(len(L)-1,int(x/w*len(L)))];q=c(r[0]*360,r[1],r[2]);o[y,x,:3]=np.array(colorsys.hsv_to_rgb((q[0]%360)/360,max(0,min(1,q[1])),max(0,min(1,q[2]))))*255
    return Image.fromarray(o.round().astype('uint8'))
def poe(W,H_,*ps):
    """pieces placed by their top left corner"""
    o=novo(W,H_)
    for im,x,y in ps:cola(o,im,x,y)
    return ap(o)
def D1(n,tl,kind,k=1,f=None,lo=None):D[n]=lambda:anima(n,t(tl,1,f,lo),kind,k)
def Dp(n,fn,kind,k=1):D[n]=lambda:anima(n,fn(),kind,k)
# ---- painted here ----
def abob(r=15,bravo=1):
    o=novo(r*2+10,r*2+10);o.alpha_composite(esf(r*2+6,int(r*1.7),rp('#6a2408 #a84410 #e0701c #ff9a34 #ffc86a')),(2,9));d=ImageDraw.Draw(o);c=r+5;h=int(r*1.7)
    for k in(-.62,-.24,.24,.62):x=c+k*r;d.line((x,11+abs(k)*5,x+k*3,7+h-abs(k)*6),fill=(150,58,14,255))
    d.polygon([(c-2,10),(c-1,2),(c+5,0),(c+4,10)],fill=(74,106,42,255));d.line((c-1,3,c,9),fill=(138,170,72,255));y=9+int(h*.4)
    for s in(-1,1):d.polygon([(c+s*3,y+2),(c+s*11,y-5 if bravo else y),(c+s*9,y+5)],fill=(40,12,8,255));d.polygon([(c+s*5,y+1),(c+s*10,y-3),(c+s*8,y+3)],fill=(255,226,90,255))
    d.polygon([(c-9,y+8),(c-6,y+11),(c-4,y+8),(c,y+12),(c+4,y+8),(c+6,y+11),(c+9,y+8),(c+5,y+16),(c-5,y+16)],fill=(40,12,8,255));d.polygon([(c-6,y+12),(c-3,y+10),(c,y+13),(c+3,y+10),(c+6,y+12),(c+4,y+15),(c-4,y+15)],fill=(255,200,70,255));return ap(o)
def corvo():
    o=novo(46,40);d=ImageDraw.Draw(o);c=(30,28,46,255);c2=(58,54,88,255);c3=(96,92,140,255)
    d.polygon([(22,18),(2,2),(6,14),(0,15),(7,21),(3,24),(14,26)],fill=c);d.polygon([(22,18),(4,4),(9,15)],fill=c2);d.polygon([(25,18),(44,3),(40,14),(46,16),(39,21),(42,25),(31,26)],fill=c);d.polygon([(25,18),(42,5),(37,15)],fill=c2)
    d.ellipse((15,14,32,30),fill=c);d.ellipse((17,15,27,23),fill=c2);d.polygon([(18,28),(14,39),(23,33),(29,39),(28,28)],fill=c);d.ellipse((17,4,32,18),fill=c);d.ellipse((19,5,28,12),fill=c2);d.polygon([(29,10),(39,13),(29,15)],fill=(226,166,60,255));d.line((30,13,38,13),fill=(140,84,24,255));d.ellipse((23,8,27,12),fill=(255,60,50,255));d.point((25,9),fill=(255,230,200,255));d.line((20,5,26,4),fill=c3);return ap(o)
def espant(cam=(168,52,48),rei=0):
    DEC={};BT.milharal(DEC);e=DEC['mlesp0' if not rei else 'mlesp1']['fr'][0];a=np.array(e);a[78:]=0;return ap(Image.fromarray(a))
def medusa(c):
    DEC={};o=novo(42,64);d=ImageDraw.Draw(o);r=rp(c);e=esf(34,30,r,amb=.3).crop((0,0,34,21));cola(o,e,4,4);d=ImageDraw.Draw(o)
    for k in range(5):x=9+k*6;P=[(x+math.sin(u*6+k)*2.6,22+u*(24+k%2*9)) for u in np.linspace(0,1,12)];d.line(P,fill=(*r[2],255),width=2);d.point(P[-1],fill=(*r[4],255))
    for x in(14,26):d.ellipse((x-2,13,x+2,18),fill=(20,16,50,255));d.point((x-1,14),fill=(255,255,255,255))
    d.arc((9,8,24,20),180,280,fill=(255,255,255,255));return ap(o)
def drone():
    o=novo(44,34);d=ImageDraw.Draw(o);m=rp('#1a1a2e #34365a #5c608c #9aa0c8 #e0e4ff');cola(o,esf(24,20,m),10,9);d=ImageDraw.Draw(o);d.ellipse((16,13,28,25),fill=(16,10,30,255));d.ellipse((18,15,26,23),fill=(255,50,110,255));d.ellipse((20,16,23,19),fill=(255,220,235,255))
    for x in(5,38):d.line((22,14,x,7),fill=(*m[2],255),width=3);d.rectangle((x-1,3,x+1,8),fill=(*m[1],255));d.ellipse((x-7,1,x+7,5),fill=(120,230,255,255));d.line((x-6,3,x+6,3),fill=(255,255,255,255))
    d.rectangle((14,27,17,32),fill=(*m[1],255));d.rectangle((27,27,30,32),fill=(*m[1],255));d.line((20,29,24,29),fill=(90,255,180,255),width=2);return ap(o)
def trem():
    """the front of the train that never stops, with a mouth"""
    o=novo(150,140);d=ImageDraw.Draw(o);m=rp('#14161e #2c3040 #4c5266 #7c849c #b4bccc #f0f4fa')
    for s in(-1,1):
        for j in range(4):
            P=[(75+s*(38+q*9),100+j*8+math.sin(q*.9+j)*9) for q in range(5)];d.line(P,fill=(24,16,28,255),width=9);d.line(P,fill=(110,30,48,255),width=6);d.line([(x,y-2) for x,y in P],fill=(190,70,80,255),width=2)
    d.rounded_rectangle((22,6,128,128),16,fill=(*m[1],255));d.rounded_rectangle((26,8,124,124),14,fill=(*m[2],255));d.rounded_rectangle((26,8,76,124),14,fill=(*m[3],255));d.rectangle((40,8,110,124),fill=(*m[3],255));d.rectangle((26,64,124,74),fill=(190,36,48,255));d.line((26,64,124,64),fill=(255,120,110,255))
    d.rounded_rectangle((36,18,114,58),8,fill=(14,14,26,255));d.rounded_rectangle((39,21,111,55),6,fill=(60,14,24,255))
    for x in(56,94):d.ellipse((x-12,28,x+12,48),fill=(255,206,70,255));d.ellipse((x-8,30,x+8,46),fill=(255,246,190,255));d.ellipse((x-3,31,x+3,46),fill=(20,8,16,255))
    d.polygon([(38,20),(72,30),(72,24),(44,16)],fill=(14,14,26,255));d.polygon([(112,20),(78,30),(78,24),(106,16)],fill=(14,14,26,255));d.rectangle((52,8,98,16),fill=(20,20,28,255))
    for x in range(55,97,4):d.rectangle((x,10,x+2,14),fill=(255,140,40,255) if x%8 else (130,50,20,255))
    d.rounded_rectangle((32,78,118,118),10,fill=(20,6,14,255));d.rounded_rectangle((36,82,114,114),8,fill=(120,14,30,255));d.ellipse((58,96,92,120),fill=(220,70,90,255))
    for x in range(36,112,10):d.polygon([(x,80),(x+10,80),(x+5,93)],fill=(250,246,226,255));d.polygon([(x,117),(x+10,117),(x+5,105)],fill=(226,218,190,255))
    for x in(30,120):d.ellipse((x-7,80,x+7,94),fill=(255,250,210,255));d.ellipse((x-4,83,x+4,91),fill=(255,255,255,255))
    return ap(o)
def fogo(w=18,h=26,c=((170,30,16),(232,90,24),(255,186,60),(255,246,190))):
    o=novo(w+4,h+2);d=ImageDraw.Draw(o);x=w/2+2
    for k,q in enumerate(c):z=1-k*.24;d.polygon([(x-w/2*z,h*.8),(x-w*.42*z,h*.46),(x-w*.16*z,h*(.3+.1*k)),(x+w*.02,h*(.02+.16*k)),(x+w*.2*z,h*(.32+.08*k)),(x+w*.46*z,h*.4),(x+w/2*z,h*.8),(x,h)],fill=(*q,255))
    return ap(o)
def saci():
    """red cap, pipe, one leg and the whirl that carries him"""
    im=t('boggart',1,lambda h,s,v:(4,min(1,s*1.15),min(1,v*.95)) if 35<h<75 and s>.45 else (18,min(1,s*.9+.12),v*.5) if s<.62 and 5<h<60 else (4,s,v*.95) if 75<h<170 else (h,s,v*.9));a=np.array(im);h,w=a.shape[:2];m=a[int(h*.78):];xs=np.where(m[...,3].any(0))[0];c=(xs.min()+xs.max())//2;a[int(h*.74):,c+1:]=0;im=Image.fromarray(a);o=novo(w+18,h+12);d=ImageDraw.Draw(o)
    for k in range(5):y=h+8-k*5;q=7+k*2.1;d.arc((w/2+9-q,y-4,w/2+9+q,y+4),(k*60)%360,(k*60)%360+300,fill=[(226,206,170,255),(190,160,120,255),(246,234,210,255)][k%3],width=2)
    cola(o,im,9,0);d=ImageDraw.Draw(o)
    for k in range(3):y=h+8-k*5;q=7+k*2.1;d.arc((w/2+9-q,y-4,w/2+9+q,y+4),20,150,fill=(236,220,188,255),width=2)
    return ap(o)
def mula():
    """headless mule: fire in the place of the head"""
    im=t('apis',1,lambda h,s,v:(20,min(1,s*.8+.1),v*.8));a=np.array(im);h,w=a.shape[:2];a[:int(h*.34),:int(w*.5)]=0;im=Image.fromarray(a);return poe(w+12,h+14,(im,6,12),(fogo(18,24),1,0))
def caipora():
    b=t('hog',1,lambda h,s,v:(22,min(1,s*.7+.2),v*.52));s=t('spriggan_berserker',1,lambda h,q,v:(14,min(1,q+.3),min(1,v*1.25)) if q>.5 and (h<30 or h>330) else (26,min(1,q*.9+.2),min(1,v*1.1)));a=np.array(s);a[int(a.shape[0]*.72):]=0;s=ap(Image.fromarray(a));return poe(max(b.size[0],s.size[0])+4,b.size[1]+s.size[1],(b,0,s.size[1]-8),(s,(b.size[0]-s.size[0])//2+1,0))
def espf2():
    """the second form of the king of the corn: a body of straw and roots, a pumpkin for a head, crows on the arms"""
    b=t('treant',2,lambda h,s,v:(40,.62*(1.1-v*.4),min(1,v*1.25)));p=g(rim(abob(11)),1);c=corvo();c=c.resize((c.size[0]//2,c.size[1]//2),0);o=poe(96,96,(b,14,26),(p,28,2));return poe(112,104,(o,8,6),(c,2,18),(c.transpose(Image.FLIP_LEFT_RIGHT),80,14))
def rainhaf2():
    w=t('butterfly',1,lambda h,s,v:(40,min(1,s*.9),min(1,v*1.5)));w=g(w,2);q=t('queen_bee',2);L_=w.crop((0,0,w.size[0]//2,w.size[1]));m=novo(100,92);R1=w.rotate(20,Image.NEAREST,expand=True);cola(m,R1,0,0);cola(m,R1.transpose(Image.FLIP_LEFT_RIGHT),100-R1.size[0],0);cola(m,q,(100-q.size[0])//2,24);d=ImageDraw.Draw(m)
    return ap(m)
def farf2():
    """the sun behind the king"""
    s=t('sun_demon',2);a=np.array(s);a[int(a.shape[0]*.64):]=0;s=ap(Image.fromarray(a));b=t('ancient_lich',2,lambda h,q,v:(44,min(1,q*.8+.25),min(1,v*1.25)) if q>.3 else (210,min(1,q+.5),v*.8) if v<.5 else (40,.16,v));return poe(96,100,(s,(96-s.size[0])//2,0),(b,(96-b.size[0])//2,30))
def krakf2():
    c=lambda h,s,v:(318 if s>.2 else h,min(1,s*.9+.24),min(1,v*.95));h=t('kraken_head',2,c);T=[g(cor(dcss.raw('kraken_tentacle%d'%k).crop(dcss.raw('kraken_tentacle%d'%k).getbbox()),c),2) for k in range(1,5)];o=novo(150,110)
    for k,(x,y,r) in enumerate(((0,18,18),(104,14,-18),(22,2,6),(86,0,-8))):q=T[k%len(T)].rotate(r,Image.NEAREST,expand=True);q=q.transpose(Image.FLIP_LEFT_RIGHT) if k%2 else q;cola(o,dcss.rim(q),x,y)
    cola(o,dcss.rim(h),(150-h.size[0])//2,44);return ap(o)
def condf2():
    w=dcss.raw('demon_wings_large');w=g(cor(w.crop(w.getbbox()),lambda h,s,v:(350,min(1,s*.6+.45),min(1,v*.9))),2);b=t('profane_servitor',1,lambda h,s,v:(352,min(1,s),min(1,v*1.1)) if s>.4 else (265,.3,v*.8));b=g(b,1);b2=g(b,2);o=novo(124,104);cola(o,dcss.rim(w),(124-w.size[0])//2,0);cola(o,b2,(124-b2.size[0])//2,30);return ap(o)
def maef2():return t('quicksilver_dragon',1,lambda h,s,v:(186,min(1,.3+.5*(1-v)),min(1,v*1.15)) if v>.35 else (300,.8,min(1,v*1.5)))
def dragf2():
    im=t('lernaean_hydra09');return faixas(im,[lambda h,s,v:(4,min(1,s*1.05),min(1,v*1.15)),lambda h,s,v:(40,min(1,s),min(1,v*1.25)),lambda h,s,v:(200,min(1,s*.75),min(1,v*1.35)),lambda h,s,v:(282,min(1,s*.85),min(1,v*1.15))])
def inomf2():
    a=t('tentacled_starspawn',2,lambda h,s,v:(268,min(1,s*.75),min(1,v*1.25)));b=t('cigotuvis_monster',2,lambda h,s,v:(170 if 60<h<200 else 286,min(1,s*.9),min(1,v*1.2)));s=t('wretched_star',1);o=novo(104,104);cola(o,dcss.rim(a),(104-a.size[0])//2,40);cola(o,dcss.rim(b),(104-b.size[0])//2,16);cola(o,s,38,0);return ap(o)
def apisb():
    """white bull with the disc of the sun between the horns"""
    b=t('yak',1,lambda h,s,v:(44,.14,min(1,v*1.75)));o=novo(b.size[0]+8,b.size[1]+12);d=ImageDraw.Draw(o);a=np.array(b);ys,xs=np.where(a[...,3]>0);hx_=int(xs.min())+7;cola(o,b,2,11);d.ellipse((hx_-5,1,hx_+7,13),fill=(150,84,10,255));d.ellipse((hx_-4,1,hx_+6,11),fill=(250,196,50,255));d.ellipse((hx_-2,2,hx_+2,6),fill=(255,244,190,255));return ap(o)
# ---- 18 cornfield ----
Dp('corvom',corvo,'winged');Dp('aboborap',lambda:abob(13),'biped');D1('porcom','hog','quad',1.5,lambda h,s,v:(24,min(1,s*.6+.28),v*.62))
D1('sabugo','death_cob','biped',1.5);D1('ovelham','sheep','quad',1.5,lambda h,s,v:(0,1,1) if s>.35 else (270,.12,v*.72));D1('caom','hound','quad',1.5);Dp('espantv',espant,'biped');D1('boim','death_yak','quad',1.5,lambda h,s,v:(0,1,1) if s>.4 and v>.5 else (230,.16,v*.46))
D1('b_porcao','hell_hog','quad');D1('b_boi','death_yak','quad',1,lambda h,s,v:(0,1,1) if s>.4 and v>.5 else (236,.2,v*.44));D1('s_visitante','deformed_elf','biped',1,lambda h,s,v:(110,.24+s*.1,min(1,v*1.2)) if v>.3 else (290,.9,v*.8));Dp('f2_espantalho',espf2,'hydra')
# ---- 19 wood ----
Dp('sacim',saci,'biped');D1('boitatinha','lava_snake','snake',1.5);D1('cogum','wandering_mushroom','biped',1.5,lambda h,s,v:(200,min(1,s*.9),min(1,v*1.05)) if s>.5 else (160,.14,v));D1('sapob','prince_ribbit','quad',1.5,lambda h,s,v:(96,min(1,s*.8),v*.9) if h>70 else (96,.6,v*.55))
D1('mariluz','ghost_moth','winged',1.5,lambda h,s,v:(168,min(1,s*.62),min(1,v*1.2)));D1('caiporinha','spriggan_berserker','biped',1.5,lambda h,s,v:(12,min(1,s+.2),min(1,v*1.25)) if s>.5 and (h<30 or h>330) else (28,min(1,s*.9+.2),min(1,v*1.1)));D1('driadem','dryad','biped',1.5,lambda h,s,v:(h+20,s,min(1,v*1.25)));D1('lobisom','grum','biped',1.5);D1('troncov','treant','biped',1.5,lambda h,s,v:(h+50,s*.9,min(1,v*1.2)) if h>70 else (h,s*.8,v*1.05))
Dp('b_caipora',caipora,'quad');D1('b_iara','ilsuiw_water','snake',1,lambda h,s,v:(h,s,v) if h<60 and s<.75 else (176,min(1,s),min(1,v*1.1)) if 60<h<170 else (190,min(1,s*.9),v));Dp('b_mula',mula,'quad');D1('b_mapinguari','cyclops','biped',1,lambda h,s,v:(20,min(1,s*.7+.34),v*.66) if h<50 and s>.1 else (h,s,v));D1('f2_boitata','hydra5','hydra',1,lambda h,s,v:(22 if v<.55 else 44,min(1,s*1.1),min(1,v*1.5)))
# ---- 20 hive ----
D1('operaria','worker_ant','quad',1.5,lambda h,s,v:(28,min(1,s*.8+.15),min(1,v*1.3)));D1('larva','elephant_slug','snake',1.5,lambda h,s,v:(42,.34*(1.3-v),min(1,v*1.35)));D1('abelham','killer_bee','winged',1.5);D1('besourom','boulder_beetle','quad',1.5,lambda h,s,v:(286,.3,v*.9));D1('aranhap','jumping_spider','quad',1.5,lambda h,s,v:(h-46,s,v));D1('vespaf','yellow_wasp','winged',1.5);D1('vespav','red_wasp','winged',1.5);D1('mariposam','moth_of_wrath','winged',1.5);D1('guardaf','formicid','biped',1.5)
D1('b_zangao','killer_bee','winged',1,lambda h,s,v:(h-12,min(1,s*1.1),v*.9));D1('b_besouro','boulder_beetle','quad',1,lambda h,s,v:(42,min(1,.5+.4*(1-v)),min(1,v*1.25)));D1('b_alcapao','trapdoor_spider','quad');D1('b_coruja','butterfly1','winged',1,lambda h,s,v:(26 if 190<h<260 else h,min(1,s*.9),min(1,v*1.15)));D1('b_vespa','red_wasp','winged');D1('b_imperatriz','queen_bee','winged');D1('s_tecela','orb_spider','quad',1,lambda h,s,v:(h+190,min(1,s*.9),min(1,v*1.15)));Dp('f2_rainha',rainhaf2,'winged')
# ---- 21 pyramid ----
D1('escarav','boulder_beetle','quad',1,lambda h,s,v:(172,min(1,.45+.4*(1-v)),min(1,v*1.25)));D1('mumiaf','toenail_golem','biped',1.5,lambda h,s,v:(40,s*.6,v));D1('vibora','black_mamba','snake',1.5,lambda h,s,v:(38,.5,min(1,v*1.3)));D1('escorpiao','scorpion','quad',1.5);D1('olhohorus','golden_eye','float',1.5);D1('gatas','natasha','quad',1.5,lambda h,s,v:(44,.9,min(1,v*1.3)) if s>.45 else (250,.2,v*.5) if v>.2 else (h,s,v));D1('anubisg','anubis_guard','biped',1.5);D1('sacerd','kirke','biped',1.5);D1('ushab','ushabti','biped',1.5)
D1('b_escorpiao','emperor_scorpion','quad');D1('b_naja','guardian_serpent','snake',1,lambda h,s,v:(h+20,min(1,s*.9),min(1,v*1.1)) if h>70 else (h,s,v));D1('b_enigma','sphinx','winged',1,lambda h,s,v:(38,.44*(1.3-v*.6),min(1,v*1.25)) if s<.22 else (h,s,v));D1('b_lamia','lamia','snake');D1('b_reieterno','zonguldrok_lich','biped',1,lambda h,s,v:(44,min(1,s*.9+.2),min(1,v*1.3)) if 20<h<80 else (204,min(1,s+.3),v));Dp('s_apis',apisb,'quad');Dp('f2_farao',farf2,'biped')
# ---- 22 sea ----
D1('caranguejom','apocalypse_crab','quad',1,lambda h,s,v:(8,min(1,.9-.5*v),min(1,v*1.02)));D1('cobram','sea_snake','snake',1.5);Dp('aguavi',lambda:medusa('#5a2a8a #9a4ad0 #d07af4 #f0b0ff #ffe8ff'),'float');D1('tritao','merfolk_impaler','biped',1.5,lambda h,s,v:(h+150,s,v) if s>.5 else (h,s,v));D1('axolote','giant_newt','quad',1.5,lambda h,s,v:(340,.3+s*.2,min(1,v*1.7)) if s<.4 else (350,.8,1));D1('sereiaf','siren','biped',1.5,lambda h,s,v:(186,min(1,s*.7),min(1,v*1.1)) if 70<h<200 else (h,s*.7,v));D1('tartarug','alligator_snapping_turtle','quad',1.5,lambda h,s,v:(h+110,s*.8,min(1,v*1.1)));D1('enguiam','electric_eel','snake',1.5);D1('correntev','water_elemental','ghost',1.5)
D1('b_cascovelho','snapping_turtle','quad');D1('b_trovao','shock_serpent','snake');D1('b_reisiri','apocalypse_crab','quad',1,lambda h,s,v:(h+150,min(1,s+.3),v));D1('b_voz','ilsuiw_water','snake',1,lambda h,s,v:(h,s,v) if h<60 and s<.75 else (h+170,min(1,s),min(1,v*1.1)));D1('b_tritao','merfolk_avatar','biped',1,lambda h,s,v:(200,min(1,s),v) if 70<h<180 else (h,s,v));D1('b_devoranavio','kraken_head','quad',1,lambda h,s,v:(330 if s>.2 else h,min(1,s*.9+.2),v));D1('s_fossa','lom_lobon','float');Dp('f2_kraken',krakf2,'hydra')
# ---- 23 castle ----
D1('morcegoc','megabat','winged',1,lambda h,s,v:(350,min(1,s*.6+.3),v*.9));D1('esquelk','skeletal_warrior','biped',1.5);D1('fantasmac','flayed_ghost','ghost',1.5);D1('saltador','jiangshi','biped',1.5);D1('vampirol','vampire_knight','biped',1.5);D1('sombrac','shadow','ghost',1.5);D1('armadurav','death_knight','biped',1.5);D1('vampiral','vampire_mage','biped',1.5,lambda h,s,v:(348,min(1,s+.3),min(1,v*1.1)) if s>.25 and v<.7 else (h,s,v));D1('faminto','hungry_ghost','ghost',1.5,lambda h,s,v:(350,min(1,s*.7),min(1,v*1.02)))
D1('b_asanoite','gigabat','winged',1,lambda h,s,v:(345,min(1,s*.6+.4),v*.9));D1('b_alquimista','boris','biped');D1('b_foicelua','reaper','biped');D1('b_cavlua','death_knight','biped',1,lambda h,s,v:(0,min(1,s+.2),min(1,v*1.1)) if s>.25 else (230,.2,v));D1('b_principe','vampire','winged',1,lambda h,s,v:(352,min(1,s*.7+.35),min(1,v*1.1)) if 200<h<320 and v<.75 else (h,s,v));D1('s_carmim','silent_spectre','ghost',1,lambda h,s,v:(350,min(1,s*.75),min(1,v*1.25)));Dp('f2_conde',condf2,'winged')
# ---- 24 last station ----
D1('baratat','giant_cockroach','quad',1);D1('ratot','quokka','quad',1,lambda h,s,v:(28,s*.4,v*.62));D1('morcegot','phase_bat','winged',1.5,lambda h,s,v:(h+30,s*.8,v));D1('gosmat','ooze','ghost',1.5,lambda h,s,v:(90,min(1,s+.3),min(1,v*1.15)));D1('deformado','deformed_human','biped',1.5);D1('artista','killer_klown_purple','biped',1.5);D1('carnev','flesh_golem','biped',1.5)
D1('b_baratona','giant_cockroach','quad',1,lambda h,s,v:(12,min(1,s*1.1),v*.9));D1('b_gosmal','death_ooze','ghost');D1('b_magico','killer_klown_blue','biped');D1('b_rush','abomination_large1','biped',1);D1('s_ultimo','harold','biped');Dp('f2_maquinista',trem,'hydra')
# ---- 25 neon city ----
D1('faisca','ball_lightning','float',1,lambda h,s,v:(300,min(1,s*.8),min(1,v*1.2)) if v<.8 else (h,s,v));D1('caorobo','wolf','quad',1.5,lambda h,s,v:(188,.75,1) if v>.78 else (226,.26,min(1,v*1.05)));Dp('droneg',drone,'float');D1('androide','spellforged_servitor','biped',1.5);D1('holog','phantom','ghost',1.5,lambda h,s,v:(316,min(1,s*.9+.2),min(1,v*1.1)));D1('curto','electric_golem','biped',1,lambda h,s,v:(h-130,min(1,s),v));D1('robocarga','iron_golem','biped',1.5,lambda h,s,v:(40,.85,1) if v>.82 else (220,.3,v*1.05))
D1('b_caoalfa','hound','quad',1,lambda h,s,v:(322,.9,min(1,v*1.6)) if v>.44 else (236,.34,min(1,v*1.2)));D1('b_nucleo','ball_lightning','float');D1('b_gigaferro','iron_giant','biped',1,lambda h,s,v:(190,min(1,s),min(1,v*1.2)) if (h<30 or h>330) and s>.5 else (h,s,v));D1('b_mae','cigotuvis_monster','float',1,lambda h,s,v:(320,.85,min(1,v*1.3)) if 60<h<180 else (190,min(1,s*.8+.1),min(1,v*1.3)));D1('s_prototipo','orb_guardian','biped',1,lambda h,s,v:(190,1,min(1,v*1.3)) if (h<30 or h>330) and s>.5 else (226,.3,v));Dp('f2_mae',maef2,'snake',1.5)
# ---- 26 dragons ----
D1('filhoted','iguana','quad',1,lambda h,s,v:(12,min(1,s*.8+.45),min(1,v*1.1)));D1('brasaf','fire_bat','winged',1.5);D1('salaman','salamander','snake',1.5);D1('basilisc','basilisk','quad',1.5,lambda h,s,v:(160,min(1,s*.7+.2),min(1,v*1.1)));D1('salamist','salamander_mystic','snake',1.5);D1('serpew','wyvern','winged',1.5);D1('hidraj','hydra3','hydra',1.5);D1('ossodr','bone_dragon','quad',1.5)
D1('b_serpe','wyvern','winged',1,lambda h,s,v:(h-100,min(1,s*1.05),min(1,v*1.05)));D1('b_hidran','hydra5','hydra',1,lambda h,s,v:(h+50,s,min(1,v*1.15)));D1('b_dgelo','ice_dragon','winged',1,lambda h,s,v:(200,min(1,s+.16*(1.2-v)),min(1,v*1.05)));D1('b_dobsid','shadow_dragon','winged');D1('b_xama','xtahua','biped');D1('b_maedragao','tiamat_red','biped');D1('s_dourado','firespitter_statue','biped',1,lambda h,s,v:(44,min(1,s*.95),min(1,v*1.25)));Dp('f2_maedragao',dragf2,'hydra')
# ---- 27 abyss ----
D1('poeirae','lurking_horror','ghost',1);[D1('criacaos%d'%k,'chaos_spawn%d'%k,'float',1.5) for k in range(1,6)];D1('estrelav','wretched_star','float',1.5);D1('vermep','brain_worm','snake',1.5);D1('horrorv','unseen_horror','float',1.5);D1('costurador','worldbinder','ghost',1.5);D1('pesadelo','lorocyproca','ghost',1.5);D1('tecelaov','entropy_weaver','ghost',1.5,lambda h,s,v:(h+220,min(1,s*.9),v));D1('massae','starcursed_mass','ghost',1.5)
D1('b_olhao','great_orb_of_eyes','float',1,lambda h,s,v:(262,min(1,s*1.2+.1),v));D1('b_verme','brain_worm','snake',1,lambda h,s,v:(h-90,min(1,s*1.2),v));D1('b_tecelao','entropy_weaver','ghost');D1('b_sonhos','mnoleg','ghost',1,None,.9);D1('b_vazio','zot_statue','biped');D1('b_inominavel','unspeakable','ghost',1,lambda h,s,v:(286,min(1,s*.8),min(1,v*1.3)),.9);D1('s_sonhador','blizzard_demon','winged',1,lambda h,s,v:(44,min(1,s*.9),min(1,v*1.35)) if v>.55 else (262,min(1,s),v));Dp('f2_inominavel',inomf2,'hydra')
# ---- people ----
add('lavrador','male','thrust',[('body_zombie','zombie'),('heads_zombie',),('legs_pants','brown'),('feet_boots_basic','brown'),('torso_clothes_longsleeve2','red'),('torso_aprons_overalls','blue'),('hat_cap_cavalier','tan'),('weapon_polearm_trident','iron')])
add('b_ceifeira','female','slash',[(B,ZB),('heads_human_female_elderly',[ZB,'red']),('hair_long_messy2','gray'),('legs_skirts_plain','maroon'),('feet_boots_basic','black'),('torso_clothes_blouse_longsleeve','brown'),('torso_aprons_apron','tan'),('hat_headband_kerchief','red'),('weapon_polearm_scythe','scythe')])
add('b_aboboreiro','muscular','slash',[(B,ZB),('heads_jack','orange'),('legs_pants','brown'),('feet_boots_basic','black'),('torso_clothes_longsleeve','forest'),('cape_tattered','maroon'),('arms_gloves','black'),('weapon_blunt_waraxe','waraxe')])
add('b_donomilho','male','slash',[(B,ZB),('hat_hood_sack_cloth','tan'),('legs_pants2','brown'),('feet_boots_basic','brown'),('torso_clothes_longsleeve2','maroon'),('torso_jacket_trench','brown'),('cape_tattered','black'),('hat_formal_crown','gold'),('arms_gloves','tan'),('weapon_polearm_scythe','scythe')])
add('s_curupira','male','spellcast',[(B,'bronze'),('heads_human_male',['bronze','green']),('hair_spiked_liberty2','redhead'),('legs_shorts_short','forest'),('belt_robe','forest'),('neck_necklace_beaded_large','bone') if False else ('neck_necklace_beaded_large',WH),('arms_bracers','leather') if False else ('arms_bracers','brown'),('weapon_magic_gnarled','medium') if False else ('weapon_magic_gnarled',)])
add('b_mordomo','male','slash',[(B,'lavender'),('heads_vampire',['lavender','red']) if False else ('heads_human_male_gaunt',['lavender','red']),('hair_plain','black'),('legs_formal','black'),('feet_shoes_basic','black'),('torso_clothes_longsleeve_formal',WH),('torso_clothes_vest','black'),('torso_jacket_frock','black') if False else ('torso_jacket_collared','black'),('neck_bowtie','red'),('facial_monocle_right','gold') if False else ('facial_glasses_halfmoon','gold'),('arms_gloves',WH),('weapon_sword_rapier','rapier')])
add('passageiro','male','slash',[('body_zombie','zombie'),('heads_zombie',),('hair_plain','dark_brown') if False else ('hair_plain','chestnut'),('legs_formal','charcoal') if False else ('legs_formal','black'),('feet_shoes_basic','black'),('torso_clothes_longsleeve_formal',WH),('torso_jacket_collared','navy'),('neck_necktie','red')])
add('passageira','female','slash',[(B,ZB),('heads_human_female',[ZB,'red']),('hair_bob','chestnut'),('legs_skirt_straight','navy'),('feet_shoes_basic','black'),('torso_clothes_blouse','pink'),('facial_glasses','black'),('backpack','maroon')])
add('fiscalt','male','spellcast',[(B,'bronze'),('heads_human_male',['bronze','yellow']),('hat_formal_bowler','blue'),('legs_formal','navy'),('feet_boots_basic','black'),('torso_clothes_longsleeve_formal','sky'),('torso_clothes_vest','navy'),('neck_necktie','black'),('facial_glasses_shades','black')])
add('b_fiscal','muscular','thrust',[(B,'bronze'),('heads_human_male_plump',['bronze','red']),('hat_formal_bowler','maroon'),('legs_formal','black'),('feet_boots_basic','black'),('torso_clothes_vest','red'),('arms_gloves','black'),('neck_necktie','black'),('facial_glasses_shades','black'),('weapon_polearm_halberd','halberd')])
add('b_maquinista','male','slash',[('body_skeleton',),('heads_skeleton',),('hat_formal_bowler','navy'),('legs_formal_striped','blue'),('feet_boots_basic','black'),('torso_clothes_longsleeve2','sky'),('torso_aprons_overalls','navy'),('neck_scarf','red'),('arms_gloves','brown'),('tool_shovel',)])
add('punk','male','slash',[(B,'light'),('heads_human_male',['light','blue']),('hair_longhawk','pink'),('legs_pants','black'),('feet_boots_basic','black'),('torso_clothes_vest_open','purple'),('arms_gloves','black'),('facial_glasses_sunglasses','black'),('weapon_blunt_club','club')])
add('hacker','male','spellcast',[(B,'lavender'),('heads_human_male',['lavender','green']),('hat_hood_cloth','black'),('facial_mask_plain','green'),('legs_pants','charcoal') if False else ('legs_pants','black'),('feet_shoes_basic','green'),('torso_clothes_longsleeve2','black'),('torso_jacket_trench','navy'),('arms_gloves','green')])
add('b_punk','female','slash',[(B,'light'),('heads_human_female',['light','purple']),('hair_spiked_liberty','pink'),('legs_leggings','black'),('feet_boots_basic','pink'),('torso_clothes_corset','purple'),('torso_jacket_collared','black'),('arms_gloves','black'),('neck_necklace_chain','silver'),('weapon_sword_glowsword','red')])
add('b_semnome','male','spellcast',[(B,'lavender'),('heads_human_male',['lavender','green']),('hat_hood_cloth','forest'),('facial_mask_plain',WH),('facial_glasses_shades','black'),('legs_pants','black'),('feet_boots_basic','green'),('torso_clothes_longsleeve2','black'),('torso_jacket_trench','forest'),('cape_tattered','green'),('arms_gloves','green'),('backpack_jetpack','steel')])
add('draconato','muscular','thrust',[(B,'bright_green') if False else (B,'green'),('heads_lizard_male','green'),('tail_lizard','green'),('legs_armour','gold'),('feet_armour','gold') if 'feet_armour' in DEFS else ('feet_boots_basic','black'),('torso_armour_plate','gold'),('shoulders_pauldrons','gold'),('weapon_polearm_dragonspear','dragonspear')])
# ---- run ----
if __name__=='__main__':
    O={};I=[];so=sys.argv[2].split(',') if len(sys.argv)>2 else None;ruim=[]
    for k in D:
        if so and k not in so:continue
        try:d,w=D[k]()
        except Exception as e:ruim.append((k,repr(e)[:160]));continue
        d['i']=len(I);O[k]=d;I.append(base64.b64encode(w).decode())
    for k in L:
        if so and k not in so:continue
        try:
            n0=len(S.IMGS);S.humanoid(L,k,False);b=webp(Image.open(io.BytesIO(base64.b64decode(S.IMGS[n0]))).convert('RGBA'));d=S.OUT[k];d['i']=len(I);O[k]=d;I.append(base64.b64encode(b).decode())
        except Exception as e:ruim.append((k,repr(e)[:260]))
    print('total',len(O),sum(len(i) for i in I)*3//4)
    for q in ruim:print('RUIM',*q)
    if len(sys.argv)>1 and sys.argv[1]=='prev':
        N=list(O);cw,ch=150,168
        for pg in range(0,len(N),40):
            Q=N[pg:pg+40];P=Image.new('RGBA',(10*cw//1,((len(Q)+9)//10)*ch),(92,120,92,255));dr=ImageDraw.Draw(P)
            for j,k in enumerate(Q):
                d=O[k];im=Image.open(io.BytesIO(base64.b64decode(I[d['i']]))).convert('RGBA');x0,y0=j%10*cw,j//10*ch
                for q,(a,dd) in enumerate((('w',0),('t',0))):
                    l=d['A'].get(a);f=(l[1 if d.get('side') else dd] or l[1])[2]*6;x,y,w,h=d['F'][f:f+4];c=im.crop((x,y,x+w,y+h));z=min(2,(cw/2)/w,(ch-20)/h);z=2 if z>=2 else 1 if z>=1 else z;c=c.resize((max(1,int(w*z)),max(1,int(h*z))),0);P.alpha_composite(c,(int(x0+cw*(.25+.5*q)-c.size[0]/2),int(y0+ch-14-c.size[1])))
                dr.text((x0+3,y0+ch-12),k+' %dx%d'%(d['w'],d['h']),fill=(255,255,0))
            P.convert('RGB').save('/tmp/v/fer%d.png'%(pg//40));print(pg//40,P.size)
        sys.exit()
    CO={}
    for k in O:
        q=np.array(Image.open(io.BytesIO(base64.b64decode(I[O[k]['i']]))).convert('RGBA')).reshape(-1,4).astype(float);q=q[q[:,3]>200][:,:3];mx=q.max(1);sa=(mx-q.min(1))/np.maximum(mx,1);w=(mx>70)*(.15+sa)*(mx/255)+1e-6;m=(q*w[:,None]).sum(0)/w.sum();m=m*min(2,225/max(m.max(),1));CO[k]='#%02x%02x%02x'%tuple(int(v) for v in m)
    # one picture per land: the game fetches it on its own and cuts each drawing when it is first needed
    import re
    T=open('../src/terras.js').read();TN=['MILHO','MATA','COLMEIA','FARAO','MAR','CASTELO','METRO','NEON','NINHO','ABISMO'];DE={}
    for ln in T.split('\n'):
        m=re.match(r' \[(\w+)\]:\{',ln)
        if m and m.group(1) in TN:
            for k in re.findall(r'(\w+):\[\'',ln):DE.setdefault(k,TN.index(m.group(1)))
    DE.update(f2_espantalho=0,f2_boitata=1,f2_rainha=2,f2_farao=3,f2_kraken=4,f2_conde=5,f2_maquinista=6,f2_mae=7,f2_maedragao=8,f2_inominavel=9,passageira=6,criacaos2=9,criacaos3=9,criacaos4=9,criacaos5=9)
    FA=[None]*len(I);AT=[]
    for m in range(10):
        q=[k for k in O if DE[k]==m];ims={k:Image.open(io.BytesIO(base64.b64decode(I[O[k]['i']]))).convert('RGBA') for k in q};W=max(512,max(i.width for i in ims.values())+2);x=y=h=0;pos={}
        for k in sorted(q,key=lambda k:(-ims[k].height,-ims[k].width)):
            im=ims[k]
            if x+im.width>W:x=0;y+=h+1;h=0
            pos[k]=(x,y);x+=im.width+1;h=max(h,im.height)
        A=Image.new('RGBA',(W,y+h))
        for k in q:A.paste(ims[k],pos[k]);FA[O[k]['i']]=[m,*pos[k],ims[k].width,ims[k].height]
        o=io.BytesIO();A.save(o,'WEBP',lossless=True,quality=100,method=6);AT.append(base64.b64encode(o.getvalue()).decode());print('terra',m,A.size,len(q),'desenhos',len(o.getvalue()))
    assert None not in FA
    open('../src/terdata.js','w').write('// Generated by art/build_feras.py\nconst FERC='+json.dumps(CO,separators=(',',':'))+';\nconst FERI='+json.dumps(['data:image/webp;base64,'+b for b in AT])+';\nconst FERA='+json.dumps(FA,separators=(',',':'))+';\nconst FERS='+json.dumps(O,separators=(',',':'))+';\n')
    u=set(json.load(open('lpc_used.json')))|set(USED);json.dump(sorted(u),open('lpc_used.json','w'));print('js',os.path.getsize('../src/terdata.js'))
