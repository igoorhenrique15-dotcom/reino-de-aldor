# Builds src/hats.js: hats that can be worn by any hero, plus the "bare head" patches of every hero sprite.
import sys,os,io,json,base64,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from lpclib import *
import heroes_lpc
from px import outline
AX,AY=96,125
# head movement measured on the LPC sheets: (dx,dy) of each frame against walk frame 0
HO={'walk':{'s':[(0,0)]*3+[(0,1)]+[(0,0)]*3+[(0,1),(0,0)],'e':[(0,0),(0,1),(0,0),(0,0),(0,0),(0,1),(0,0),(0,0),(0,0)],'n':[(0,0)]*3+[(0,1)]+[(0,0)]*3+[(0,1),(0,0)]},
 'slash':{'s':[(0,0),(0,0),(-1,2),(2,1),(3,0),(3,0)],'e':[(0,0),(2,2),(2,0),(3,0),(4,0),(4,0)],'n':[(0,1),(0,2),(-1,2),(1,1),(2,1),(2,1)]},
 'thrust':{'s':[(0,0)]*4+[(0,1)]*3+[(0,0)],'e':[(0,0)]*4+[(2,0)]*3+[(0,0)],'n':[(0,1),(0,2),(1,1),(1,1),(2,2),(2,2),(2,2),(1,1)]},
 'spellcast':{'s':[(0,0)]*7,'e':[(0,0)]*7,'n':[(0,1)]*7},
 'shoot':{'s':[(-1,0)]*13,'e':[(-1,0)]*13,'n':[(-1,1),(-1,2),(0,1)]+[(-1,1)]*10},
 'hurt':{'s':[(0,0),(2,1),(2,8),(2,15),(2,24),(3,28)]}}
# ---------- small shaded shapes for the hats drawn here ----------
def C(): return np.zeros((192,192,4),np.uint8)
YY,XX=np.mgrid[0:192,0:192].astype(np.float32)
def hexr(s): return [tuple(int(c[i:i+2],16) for i in (0,2,4)) for c in s.split()]
def ell(a,cx,cy,rx,ry,ramp,rot=0,cut=None,lx=-.5,ly=-.65,flat=0):
    """shaded ellipse; ramp dark->light; cut(x,y)->bool keeps part of it"""
    r=math.radians(rot);dx=XX-cx;dy=YY-cy;u=(dx*math.cos(r)+dy*math.sin(r))/rx;v=(-dx*math.sin(r)+dy*math.cos(r))/ry;d=u*u+v*v;m=d<=1
    if cut is not None:m&=cut(XX,YY)
    z=np.sqrt(np.clip(1-d,0,1));l=(dx/rx*lx+dy/ry*ly)*.75+z*.55;l=np.clip(l*(1-flat)+.5*flat,-.2,1);n=len(ramp);q=np.clip(((l+.2)/1.2*n).astype(int),0,n-1)
    R=np.array(ramp,np.uint8);a[m]=np.concatenate([R[q[m]],np.full((m.sum(),1),255,np.uint8)],1);return m
def px_(a,pts,c):
    for x,y in pts:a[int(y),int(x)]=(*c,255)
def fin(a,o=(34,18,34)):
    im=Image.fromarray(a);bb=im.getbbox();c=outline(im.crop(bb),o);r=Image.new('RGBA',(192,192),(0,0,0,0));r.paste(c,(bb[0]-1,bb[1]-1));return r
WH=hexr('8f88a8 c4bfd6 e8e5f2 ffffff');PK=hexr('c8607a f090a4 ffc0c8');GR=hexr('16683c 2a9a50 5cd06a b0f49a');RD=hexr('7c1020 b81e2e e23a36 fa7a60');OR=hexr('8a3a08 c8600e f08a1e ffb84a');GD=hexr('8a5210 d09020 ffd048 fff4b0');ST=hexr('8a5a22 c08a3c e6b860 ffe09a');YL=hexr('b87a10 f0b020 ffd84a fff3a0')
def coelho(d):
    a=C()
    for cx,rt in {'s':((90.5,-9),(101.5,9)),'e':((93,-20),(99,-8)),'n':((90.5,-9),(101.5,9))}[d]:
        ell(a,cx,66,3.6,11,WH,rt,lambda x,y:y<78)
        if d!='n':ell(a,cx+(.6 if d=='e' else 0),67,1.7,7.6,PK,rt,lambda x,y:y<76)
    return fin(a)
def gosma(d):
    a=C();ell(a,96,77,13,12.5,GR,0,lambda x,y:y<80);ell(a,91,69,2.6,1.7,[(232,255,220)],-25)
    if d!='n':
        s=0 if d=='s' else 4
        for x in (91+s,100+s):px_(a,[(x,73),(x,74),(x,75),(x+1,73),(x+1,74),(x+1,75)],(20,28,30));px_(a,[(x,73)],(255,255,255))
        px_(a,[(95+s,77),(96+s,77),(97+s,77),(94+s,76),(98+s,76)],(20,70,40))
    return fin(a,(12,46,30))
def cogu(d):
    a=C();ell(a,96,79,14,3.4,hexr('b89878 e6d0a8 fff0cc'),flat=.4);ell(a,96,77,17,14,RD,0,lambda x,y:y<78.5)
    for x,y,r in {'s':((90,70,3),(101,67,2.4),(105,74,2.2),(84,75,1.8),(96,75,1.7)),'e':((93,68,3),(104,71,2.4),(85,74,2.2),(98,75,1.8)),'n':((97,68,3),(87,72,2.4),(105,74,2),(95,75,1.6))}[d]:ell(a,x,y,r,r*.9,hexr('d8c8c0 fff6ea ffffff'),0,lambda X,Y:Y<78.5)
    return fin(a,(60,10,22))
def abobora(d):
    a=C();ell(a,96,85,16,14.5,OR);
    for k in (-10,-4.5,4.5,10):
        m=(np.abs((XX-96)-k*np.sqrt(np.clip(1-((YY-85)/14.5)**2,0,1)))<.6)&(a[...,3]>0);a[m,:3]=(a[m,:3]*.72).astype(np.uint8)
    ell(a,96,70,2.2,4,hexr('1e5a2c 3a8a3a 7cc850'),12)
    if d!='n':
        s=0 if d=='s' else 4;G=(255,232,96)
        for x in (89+s,99+s):px_(a,[(x+1,82),(x+2,82),(x,83),(x+1,83),(x+2,83),(x+3,83),(x,84),(x+1,84),(x+2,84),(x+3,84)],G)
        px_(a,[(x,89) for x in range(88+s,105+s)]+[(x,90) for x in range(89+s,104+s)]+[(x,91) for x in (90+s,91+s,94+s,95+s,96+s,99+s,100+s,102+s)],G);px_(a,[(92+s,89),(98+s,89)],(200,96,14))
        a[(XX>112.5)]=0
    return fin(a,(70,24,6))
def halo(d):
    a=C();dd=((XX-96)/12)**2+((YY-66)/4.2)**2;di=((XX-96)/8.6)**2+((YY-66)/2.2)**2;m=(dd<=1)&(di>=1);t=np.clip((YY-62)/8,0,1);R=np.array(GD[1:],np.uint8);q=np.where((XX<92)&(YY>66),2,np.where(YY<65,0,1));a[m]=np.concatenate([R[q[m]],np.full((m.sum(),1),255,np.uint8)],1);return fin(a,(120,70,10))
def broto(d):
    a=C();px_(a,[(96,77),(96,76),(96,75),(96,74),(95,73),(95,72)],(58,140,56));f=1 if d!='n' else -1
    ell(a,96-6*f,69,5.6,3,hexr('2a8a3a 58c050 a8ee70'),22*f);ell(a,96+6*f,67.5,6,3.2,hexr('2a8a3a 58c050 a8ee70'),-24*f)
    for k in range(4):px_(a,[(96+f*(2+k*2),70-k)],(38,120,50))
    return fin(a,(16,60,30))
def laco(d):
    a=C();cx,cy={'s':(103,76),'e':(92,75),'n':(89,76)}[d]
    ell(a,cx-5,cy,5.4,4.2,RD,18);ell(a,cx+5,cy,5.4,4.2,RD,-18);px_(a,[(cx-3,cy),(cx-4,cy),(cx+3,cy),(cx+4,cy)],(124,16,32));ell(a,cx,cy,2.3,2.6,hexr('b81e2e fa7a60 ffb0a0'));return fin(a,(70,8,20))
def ovo(d):
    a=C();z=lambda x,y:y<80.5+2.2*np.abs(((x-96+ (3 if d=='n' else 0))/3.1)%2-1)*1.4-1.4
    ell(a,96,81,14.5,17,WH,0,z)
    for x,y,r in ((90,72,2.2),(101,68,1.8),(104,76,2),(95,78,1.5)) if d!='n' else ((94,70,2.2),(103,75,1.8),(88,77,1.7)):ell(a,x,y,r,r,hexr('4a9ac8 7cc8f0'),0,z)
    return fin(a,(70,60,96))
def flores(d):
    a=C();N=6;cs=[(255,138,176),(255,226,96),(255,255,255),(150,196,255)]
    for i in range(60):
        t=math.pi*(.13+.74*i/59);x=96+10.8*math.cos(t);y=78.6+4.4*math.sin(t);px_(a,[(round(x),round(y)),(round(x),round(y)-1)],(52,132,58) if i%5 else (120,196,84))
    for i in range(N):
        t=math.pi*(.15+.7*i/(N-1));x=round(96+10.8*math.cos(t));y=round(78.2+4.4*math.sin(t));c=cs[(i+(1 if d=='e' else 0))%4];px_(a,[(x-1,y),(x+1,y),(x,y-1),(x,y+1)],c);px_(a,[(x,y)],(236,150,40) if c!=(255,226,96) else (220,110,50))
        if i in(2,5):px_(a,[(x-1,y-1),(x+1,y-1)],c)
    return fin(a,(26,54,34))
def palha(d):
    a=C();ell(a,96,78,20,6.4,ST,0,None,-.3,-.8,.25);
    m=(a[...,3]>0)&(((XX+YY*2)%5)<1);a[m,:3]=(a[m,:3]*.9).astype(np.uint8)
    ell(a,96,76,11.5,12,ST,0,lambda x,y:y<78);m=(np.abs(YY-75.5)<1.6)&(((XX-96)/11.5)**2+((YY-76)/12)**2<=1);a[m]=(*RD[1],255);m2=m&(YY<75);a[m2]=(*RD[2],255);return fin(a,(80,46,16))
def passaro(d):
    a=C();ell(a,96,72,7,6.4,YL);
    if d=='s':
        px_(a,[(93,70),(93,71),(99,70),(99,71)],(30,20,30));px_(a,[(95,72),(96,72),(97,72),(96,73)],(240,110,30));ell(a,89.5,73,2.2,3.4,YL[:3]);ell(a,102.5,73,2.2,3.4,YL[:3]);px_(a,[(94,78),(98,78)],(240,110,30))
    elif d=='e':
        px_(a,[(99,70),(99,71)],(30,20,30));px_(a,[(103,71),(104,71),(103,72),(104,72),(105,71)],(240,110,30));ell(a,94,73.4,3.6,2.6,YL[:3],12);px_(a,[(88,70),(88,71),(89,71),(87,69)],(240,176,32));px_(a,[(96,78),(98,78)],(240,110,30))
    else: ell(a,89.5,73,2.2,3.4,YL[:3]);ell(a,102.5,73,2.2,3.4,YL[:3]);ell(a,96,77,2.4,1.8,YL[:2])
    px_(a,[(96,65),(97,64)],(255,216,74));return fin(a,(96,56,10))
# ---------- hats of the newer maps and of the hardest difficulties ----------
CY=hexr('0a5a78 1a9ac8 7ae6ff e8fcff');PU=hexr('3a1450 7a2a9a c05ae0 f0b0ff');BRS=hexr('5a3410 a87028 e0b050 fff0b0');LTH=hexr('3a2016 6b4128 a06a3c');BLK=hexr('16101e 34283e 5c4a6a 9484a4')
def poly(a,P,ramp,lx=-.7,ly=-.7):
    """filled polygon with a simple top-left light"""
    from PIL import ImageDraw
    m=Image.new('L',(192,192),0);ImageDraw.Draw(m).polygon([(round(x),round(y)) for x,y in P],fill=255);m=np.array(m)>0;ys,xs=np.where(m)
    if not len(ys): return
    cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2;w=max(1,(xs.max()-xs.min())/2);h=max(1,(ys.max()-ys.min())/2);l=((xs-cx)/w*lx+(ys-cy)/h*ly)*.5+.5;R=np.array(ramp,np.uint8);q=np.clip((l*len(ramp)).astype(int),0,len(ramp)-1);a[ys,xs]=np.concatenate([R[q],np.full((len(ys),1),255,np.uint8)],1)
def starp(cx,cy,r1,r2,n=5,rot=-90): return [(cx+math.cos(math.radians(rot+i*180/n))*(r1 if i%2==0 else r2),cy+math.sin(math.radians(rot+i*180/n))*(r1 if i%2==0 else r2)) for i in range(2*n)]
SIDE={'s':(105,79),'e':(95,78),'n':(87,79)}
def estrela(d):
    a=C();cx,cy=SIDE[d];poly(a,starp(cx,cy,8.4,3.6,5,-100),hexr('a83018 e85a30 ff9a5a ffd0a0'));px_(a,[(round(cx),round(cy))]+[(round(cx+math.cos(math.radians(-100+72*i))*4),round(cy+math.sin(math.radians(-100+72*i))*4)) for i in range(5)],(255,226,180));return fin(a,(80,20,16))
def flor(a,cx,cy,r,ramp,mid):
    for i in range(5):
        t=math.radians(-90+72*i);ell(a,cx+math.cos(t)*r*.62,cy+math.sin(t)*r*.62,r*.5,r*.5,ramp)
    ell(a,cx,cy,r*.26,r*.26,mid)
def cerejeira(d):
    a=C();cx,cy=SIDE[d];s=-1 if d=='n' else 1;px_(a,[(cx-6*s+k*s,cy+5-k//2) for k in range(0,9)],(96,58,40));flor(a,cx+4*s,cy+6,4.6,hexr('e87aa0 ffb0c8 ffe0ea'),YL);flor(a,cx,cy-1,8,hexr('d8608c ff9abc ffc8da fff0f5'),YL);return fin(a,(110,30,66))
def sapinho(d):
    a=C();ell(a,96,75,11,9.5,GR,0,lambda x,y:y<80)
    if d!='n':
        s=0 if d=='s' else 3
        for x in (90+s,102+s): ell(a,x,67,3.8,3.8,GR);ell(a,x,66.6,2.4,2.5,[(255,255,255)]);px_(a,[(x,66),(x,67),(x+(1 if d=='e' else 0),67)],(20,26,24))
        px_(a,[(91+s,75),(92+s,76)]+[(x,77) for x in range(93+s,100+s)]+[(100+s,76),(101+s,75)],(14,70,40));px_(a,[(89+s,74),(103+s,74)],(255,150,150))
    else:
        for x in (90,102): ell(a,x,67,3.8,3.8,GR)
    for x in (87,105): ell(a,x,80,3.2,2,GR)
    return fin(a,(10,50,30))
def engenheiro(d):
    a=C();m=(np.abs(YY-(77.5 if d!='n' else 78.5)-.012*(XX-96)**2*(-1 if d=='n' else 1)*0)<1.9)&(np.abs(XX-96)<14.6);R=np.array(LTH,np.uint8);a[m]=(*LTH[1],255);a[m&(YY<77)]=(*LTH[2],255)
    if d!='n':
        for x,r in ((89.5,6),(102.5,6)) if d=='s' else ((95,5),(105.5,5.2)):
            ell(a,x,76.5,r,r-.3,BRS);ell(a,x,76.5,r-2,r-2.3,CY);px_(a,[(round(x)-2,74),(round(x)-1,74),(round(x)-2,75)],(255,255,255))
    else: ell(a,96,78.5,3,2.6,BRS)
    return fin(a,(40,20,12))
def sol(d):
    b=C();f=C();cx,cy=96,80
    for i in range(12): t=i*30;r=23 if i%2==0 else 19;poly(b,[(cx+math.cos(math.radians(t-7))*14,cy+math.sin(math.radians(t-7))*14),(cx+math.cos(math.radians(t))*r,cy+math.sin(math.radians(t))*r),(cx+math.cos(math.radians(t+7))*14,cy+math.sin(math.radians(t+7))*14)],GD)
    dd=np.hypot(XX-cx,YY-cy);m=(dd<16.5)&(dd>13);b[m]=(*GD[2],255);b[(dd<15.6)&(dd>14)]=(*GD[3],255);bb=fin(b,(120,64,10))
    if d=='n': return bb
    return Image.fromarray(f),bb
def polvo(d):
    a=C();ell(a,96,71,12.5,11,PU,0,lambda x,y:y<79)
    for x,h in ((84.5,7),(89.5,9),(102.5,9),(107.5,7)):
        for k in range(h): ell(a,x+(-1 if x<96 else 1)*math.sin(k*.7)*1.4,78+k,2.1-.12*k,1.6,PU[:3])
    for x,y in ((89,66),(102,64),(105,71)): ell(a,x,y,1.8,1.5,[PU[1]])
    if d!='n': x=96 if d=='s' else 100;ell(a,x,73,5,4.6,[(236,232,240),(255,255,255)]);ell(a,x+(0 if d=='s' else 1.4),73.4,2.6,3,hexr('1e7a3a 5ae07a'));px_(a,[(round(x),73),(round(x),74),(round(x),72)],(16,20,24));px_(a,[(round(x)-2,71)],(255,255,255))
    return fin(a,(52,12,66))
def rosa(d):
    a=C();cx,cy=SIDE[d]
    for s in (-1,1): poly(a,[(cx+s*4,cy+2),(cx+s*12,cy+1),(cx+s*9,cy+7)],GR)
    ell(a,cx,cy,7.6,7.2,hexr('6a0a1c a81428 e0303c ff7a70'));ell(a,cx+.4,cy-1,4.6,4.2,hexr('7a0c20 b81a2e ee4a4e'));ell(a,cx+.6,cy-1.8,2.2,1.9,hexr('8c1024 d02a3a'));px_(a,[(cx-5,cy-2),(cx-4,cy-4),(cx+4,cy+3),(cx+3,cy+4),(cx-3,cy+4)],(255,150,140));return fin(a,(48,6,18))
def bobo(d):
    a=C()
    for s,r in ((-1,RD),(1,PU)):
        P=[(96+s*1,80),(96+s*14,80),(96+s*15,72),(96+s*20,67),(96+s*23,72),(96+s*20,60),(96+s*9,59),(96+s*1,66)];poly(a,P,r)
    m=(np.abs(YY-79)<1.7)&(np.abs(XX-96)<14.5);a[m]=(*YL[1],255);a[m&(YY<78.5)]=(*YL[2],255)
    for x in (77.5,114.5): ell(a,x,74.5,2.8,2.8,YL)
    ell(a,96,64,2.4,2.4,YL);return fin(a,(40,8,40))
def antena(d):
    a=C();m=(np.abs(YY-80)<1.4)&(np.abs(XX-96)<14.4);a[m]=(*hexr('3a4a6a')[0],255);a[m&(YY<79.6)]=(*hexr('8aa0c8')[0],255)
    x=96 if d!='e' else 92;px_(a,[(x,y) for y in range(66,79)]+[(x+1,y) for y in range(66,79)],(150,166,196));ell(a,x+.5,64,3.4,3.4,hexr('b8206a ff5aa8 ffc0e0'))
    if d!='n':
        for q in range(-9,10): 
            X=96+q+(3 if d=='e' else 0);px_(a,[(X,85+(abs(q)>7))],CY[2]);px_(a,[(X,86+(abs(q)>7))],CY[1])
        px_(a,[(91,85),(92,85),(101,85)],(255,255,255))
    return fin(a,(24,28,52))
def trevas(d):
    a=C();dd=((XX-96)/13)**2+((YY-64)/4.6)**2;di=((XX-96)/9.4)**2+((YY-64)/2.4)**2;m=(dd<=1)&(di>=1);R=np.array(hexr('5a0614 a81020 ff4a4a'),np.uint8);q=np.where(YY<63,0,np.where(XX<92,2,1));a[m]=np.concatenate([R[q[m]],np.full((m.sum(),1),255,np.uint8)],1)
    for i in range(6): t=math.radians(i*60+15);x=96+math.cos(t)*12.5;y=64+math.sin(t)*4;poly(a,[(x-2,y),(x+math.cos(t)*4,y-5),(x+2,y)],BLK)
    return fin(a,(30,2,10))
def flame(a,cx,base,h,w,ramp): poly(a,[(cx-w,base),(cx-w*.9,base-h*.35),(cx-w*.3,base-h*.55),(cx-w*.1,base-h),(cx+w*.5,base-h*.55),(cx+w*.95,base-h*.3),(cx+w,base)],ramp,0,-1)
def inferno(d):
    a=C();F1=hexr('8a1408 d83010 ff6a1a ff8a2a');F2=hexr('ff8a1a ffb030 ffd850');F3=hexr('ffd860 fff6c0')
    for x,h,w in ((85,13,4),(107,13,4),(90,20,5),(102,20,5),(96,26,6)): flame(a,x,81,h,w,F1)
    for x,h,w in ((90,12,3),(102,12,3),(96,17,4)): flame(a,x,81,h,w,F2)
    flame(a,96,81,9,2.4,F3);return fin(a,(70,8,10))
def tormento(d):
    a=C();K=hexr('2a0a4a 5a1a9a a04af0 e8c0ff')
    for x,h,w,t in ((84,11,3,-4),(108,11,3,4),(89.5,17,3.4,-2),(102.5,17,3.4,2),(96,23,4,0)): poly(a,[(x-w,80),(x-w+t*.4,80-h*.6),(x+t,80-h),(x+w+t*.4,80-h*.6),(x+w,80)],K)
    m=(np.abs(YY-80)<2)&(np.abs(XX-96)<14.4);a[m]=(*BLK[1],255);a[m&(YY<79.4)]=(*BLK[2],255);ell(a,96,80,2.4,2.2,hexr('c01a5a ff5a9a ffd0e0'));return fin(a,(18,4,36))
def retorcida(d):
    """crown of twisted black branches that rise like horns, with red berries"""
    R=Image.new('RGBA',(192,192),(0,0,0,0));LV=hexr('2a2036 4e3c62 8468a0 c8b0dc');L=[]
    N={'s':[(-1.5,83,60),(-5,82,52),(-8.6,80.4,40),(-11.6,78,22),(-13.2,74.6,4)],'n':[(-1.5,81,62),(-5,80.6,54),(-8.6,79.6,40),(-11.6,77.6,22),(-13.2,74.6,4)]}
    if d=='e': L=[(96+x,y,r) for x,y,r in ((-12.4,74.8,-8),(-11,78.4,-26),(-7.6,80.6,-44),(-3.4,81.8,-54),(1,82.4,-58),(5.4,82.2,-60),(9.4,81,-62))]
    else:
        for x,y,r in N[d]: L+=[(96+x,y,-r),(96-x,y,r)]
    for i,(x,y,r) in enumerate(reversed(L)):
        l=C();ell(l,x,y-2.6,1.9,4.1,LV,r*.62);px_(l,[(round(x),round(y-1))],LV[0]);R.alpha_composite(fin(l,(8,4,12)))
    a=C()
    for x,y in (((91,84),(101,84),(84,80)) if d=='s' else ((92,83.4),(101,83.4)) if d=='e' else ((96,82.6),)): ell(a,x,y,1.6,1.6,hexr('8a0c22 e0304a ffa0a8'))
    R.alpha_composite(fin(a,(8,4,12)));return R
CUSTOM={'coelho':coelho,'gosma':gosma,'cogumelo':cogu,'abobora':abobora,'aureola':halo,'broto':broto,'laco':laco,'ovo':ovo,'flores':flores,'palha':palha,'passaro':passaro,'estrela':estrela,'cerejeira':cerejeira,'sapinho':sapinho,'engenheiro':engenheiro,'sol':sol,'polvo':polvo,'rosa':rosa,'bobo':bobo,'antena':antena,'trevas':trevas,'inferno':inferno,'tormento':tormento}
NOVOS={'retorcida':retorcida}# drawn last, so that the pieces of the older hats keep their numbers
LPC={'cavaleiro':[('hat_helmet_close','iron'),('hat_accessory_plumage','purple')],'raposa':[('head_ears_wolf',['orange','white'])],'natal':[('hat_holiday_christmas','red'),('hat_holiday_santa','white')],'elfo':[('hat_holiday_christmas','green'),('hat_holiday_elf','yellow')],
 'gato':[('head_ears_cat',['black','pink'])],'lobo':[('head_ears_wolf',['gray','white'])],'viking':[('hat_helmet_spangenhelm_viking','gold')],'chifrudo':[('hat_helmet_horned','iron')],
 'coroa':[('hat_formal_crown','crown_gold')],'tiara':[('hat_formal_tiara','tiara_silver')],'cartola':[('hat_formal_tophat','black')],'coco':[('hat_formal_bowler','base_brown')],
 'pirata':[('hat_tricorne_captain','black'),('hat_tricorne_captain_skull','white')],'almirante':[('hat_bicorne_athwart_admiral','navy'),('hat_bicorne_athwart_admiral_trim','gold'),('hat_bicorne_athwart_admiral_cockade','red')],
 'bandana':[('hat_bandana_pirate','red'),('hat_bandana_pirate_skull','white')],'bruxa':[('hat_magic_wizard','black'),('hat_magic_wizard_belt','purple'),('hat_magic_wizard_buckle','gold')],
 'celeste':[('hat_magic_celestial_moon','navy'),('hat_magic_celestial_moon_trim','yellow')],'demonio':[('hat_accessory_horns_upward','red')],'asas':[('hat_accessory_wings','silver')],
 # only in the shop of the week
 'ev_mosq':[('hat_cap_cavalier','red'),('hat_cap_cavalier_feather','white')],'ev_centu':[('hat_helmet_maximus','gold'),('hat_accessory_plumage_centurion','red')],'ev_capuz':[('hat_hood_cloth','purple')],
 'ev_comod':[('hat_bicorne_foreaft_commodore','white'),('hat_bicorne_foreaft_commodore_trim','gold')],'ev_morion':[('hat_helmet_morion','gold'),('hat_accessory_plumage_legion','blue')],'ev_alado':[('hat_helmet_spangenhelm','gold'),('hat_accessory_wings','silver')],
 'oculos':[('facial_glasses_shades','base')],'mascara':[('facial_mask_plain','white')],'elmo':[('hat_helmet_greathelm','gold'),('hat_accessory_plumage','red')]}
OVER={'oculos','mascara'}
def lpc_hat(items,d):
    l=layers('male',items,'walk');f=Image.new('RGBA',(192,192),(0,0,0,0));b=f.copy()
    fg=[q for q in l if q[0]>=96];bg=[q for q in l if q[0]<96]
    return frame(fg,'walk',d,0) if fg else f,frame(bg,'walk',d,0) if bg else b
def hats():
    R={}
    for k,it in LPC.items():R[k]={d:lpc_hat(it,d) for d in 'sen'}
    e=Image.new('RGBA',(192,192),(0,0,0,0))
    for k,f in CUSTOM.items():R[k]={d:(lambda q:q if isinstance(q,tuple) else (q,e))(f(d)) for d in 'sen'}
    return R
def isHat(n): return n.startswith('hat_') or n in('head_horns_backwards','head_horns_curled','head_ears_wolf','facial_mask_plain')
if __name__=='__main__' and len(sys.argv)>1 and sys.argv[1]=='prev':
    from build_sprites import pose
    H=dict(heroes_lpc.H);b,att,it,ex=H['guerreiro'];H['g0']=(b,att,[q for q in it if not isHat(q[0])],ex);b,att,it,ex=H['mago'];H['m0']=(b,att,[q for q in it if not isHat(q[0])],ex)
    R=hats();ks=list(R);S=3;W=70;Hh=78;cols=11;o=Image.new('RGBA',(cols*W*S//1,((len(ks)+cols-1)//cols)*2*Hh*S),(78,132,70,255))
    for n,k in enumerate(ks):
        for r,(hero,d) in enumerate((('g0','s'),('m0' if n%2 else 'g0','e' if n%3 else 'n'))):
            f=Image.new('RGBA',(192,192),(0,0,0,0));fg,bg=R[k][d];f.alpha_composite(bg);f.alpha_composite(pose(H,hero,'walk',d,0));f.alpha_composite(fg);c=f.crop((61,50,61+W,50+Hh)).resize((W*S,Hh*S),Image.NEAREST);o.alpha_composite(c,((n%cols)*W*S,(n//cols*2+r)*Hh*S))
    o.convert('RGB').save('/tmp/v/hats.png');print(ks,o.size);sys.exit()

if __name__=='__main__':
    from build_sprites import pose,ATTF
    src=open('../src/sprites.js',encoding='utf-8').read();SPR=json.loads(src[src.index('const SPR=')+10:src.rindex(';')])
    H=dict(heroes_lpc.H);cell=[];key={}
    def put(im):
        k=(im.tobytes(),im.size)
        if k not in key:key[k]=len(cell);cell.append(im)
        return key[k]
    out={'h':{},'p':{}};R=hats();DI={'s':0,'e':1,'n':2}
    for k,v in R.items():
        r=[]
        for side in (0,1):
            for d in 'sen':
                im=v[d][side];bb=im.getbbox()
                r.append([put(im.crop(bb)),bb[0]-AX,bb[1]-AY] if bb else 0)
        while r and r[-1]==0:r.pop()
        out['h'][k]=r
    nh=len(cell);st=0
    for n,(b,att,it,ex) in heroes_lpc.H.items():
        H['x']=(b,att,[q for q in it if not isHat(q[0])],ex);S=SPR[n];N=len(S['F'])//6;f=[None]*N;q=[None]*N
        jobs=[('walk',d,i,S['A']['w'][DI[d]][i]) for d in 'sen' for i in range(9)]+[(att,d,i,S['A']['t'][DI[d]][j]) for d in 'sen' for j,i in enumerate(ATTF[att])]+[('hurt','s',i,S['A']['d'][i]) for i in range(6)]
        for an,d,i,ix in jobs:
            if f[ix] is not None: continue
            A=pose(H,n,an,d,i);B=pose(H,'x',an,d,i,{});a=np.array(A);c=np.array(B);a[a[...,3]==0]=0;c[c[...,3]==0]=0;df=(a!=c).any(2);dx,dy=HO[an][d][i];f[ix]=[DI[d],dx,dy]
            if df.any():
                ys,xs=np.where(df);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;q[ix]=[put(Image.fromarray(c[y0:y1,x0:x1])),int(x0)-AX,int(y0)-AY]
            else:q[ix]=0
        assert all(v is not None for v in f),n
        out['p'][n]={'f':[x for v in f for x in v],'q':q if any(q) else 0};print(n,N,'quadros',sum(1 for v in q if v),'com remendo; total de pecas',len(cell))
    for k,f in NOVOS.items():
        r=[]
        for d in 'sen':
            im=f(d);bb=im.getbbox();r.append([put(im.crop(bb)),bb[0]-AX,bb[1]-AY])
        out['h'][k]=r
    order=sorted(range(len(cell)),key=lambda i:-cell[i].size[1]);W=512;x=y=rh=0;pos={}
    for i in order:
        w,h=cell[i].size
        if x+w>W:x=0;y+=rh+1;rh=0
        pos[i]=(x,y);x+=w+1;rh=max(rh,h)
    A=Image.new('RGBA',(W,y+rh),(0,0,0,0))
    for i in order:A.paste(cell[i],pos[i])
    a=np.array(A);a[a[...,3]==0]=0;flat=a.reshape(-1,4);u,inv=np.unique(flat,axis=0,return_inverse=True);print('cores',len(u),A.size)
    buf=io.BytesIO()
    if len(u)<=256:
        im=Image.fromarray(inv.reshape(A.size[1],W).astype(np.uint8),'P');pal=[];[pal.extend(int(v) for v in c[:3]) for c in u];im.putpalette(pal+[0]*(768-len(pal)));im.save(buf,'PNG',transparency=bytes(int(c[3]) for c in u))
    else:Image.fromarray(a).save(buf,'PNG')
    out['r']=[v for i in range(len(cell)) for v in (*pos[i],*cell[i].size)]
    js="const HATI='data:image/png;base64,"+base64.b64encode(buf.getvalue()).decode()+"';\nconst HATD="+json.dumps(out,separators=(',',':'))+';\n'
    open('../src/hats.js','w').write(js);used=set(json.load(open('lpc_used.json')))|set(USED);json.dump(sorted(used),open('lpc_used.json','w'));print('png',len(buf.getvalue()),'js',len(js),'chapeus',len(R),'pecas',len(cell))
