# Compositor for the evolution heroes: LPC pieces + gradient maps, glows, spread wings and ornaments drawn here by code.
import math
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from lpclib import *
import heroes_lpc
from heroes_lpc import grip, SKIN
from build_hats import HO, C, ell, poly, px_, fin, hexr, starp, isHat
from dcss import rotate
_fin=fin
def fin(a,o=(34,18,34)): return _fin(a,o) if a[...,3].any() else Image.fromarray(a)
def R(s): return ['#'+c for c in s.split()]
def T(s): return [hx(c) for c in s.split()]
# ---------------- pixel operations ----------------
def ramp(im,stops):
    """gradient map: keeps the light and shade of the piece, changes the colours"""
    a=np.array(im);m=a[...,3]>0
    if not m.any(): return im
    L=(a[...,0]*.35+a[...,1]*.45+a[...,2]*.2);lo,hi=np.percentile(L[m],2),np.percentile(L[m],98);t=np.clip((L-lo)/max(1,hi-lo),0,1)*(len(stops)-1);t=np.round(t*2)/2
    S=np.array(stops,np.float32);i=np.clip(t.astype(int),0,len(stops)-2);f=(t-i)[...,None];o=S[i]*(1-f)+S[i+1]*f
    a[m,:3]=o[m].round().astype(np.uint8);return Image.fromarray(a)
def dil(m,diag=False):
    n=m.copy();n[1:]|=m[:-1];n[:-1]|=m[1:];n[:,1:]|=m[:,:-1];n[:,:-1]|=m[:,1:]
    if diag: n[1:,1:]|=m[:-1,:-1];n[:-1,:-1]|=m[1:,1:];n[1:,:-1]|=m[:-1,1:];n[:-1,1:]|=m[1:,:-1]
    return n
def glow(im,col,a1=170,a2=70):
    """coloured light around a piece (1 or 2 pixels)"""
    a=np.array(im);m=a[...,3]>100
    if not m.any(): return im
    n=dil(m);k=dil(n,True) if a2 else n;a[k&~n&(a[...,3]<90)]=(*col,a2 or 0);a[n&~m]=(*col,a1);return Image.fromarray(a)
def grow(im):
    """one pixel thicker, keeping the outline: a heavier weapon"""
    a=np.array(im);m=a[...,3]>100;o=np.zeros_like(a)
    for dx,dy in ((1,0),(0,1),(-1,0),(0,-1),(0,0)):
        q=np.roll(a,(dy,dx),(0,1));lum=q[...,:3].astype(int).sum(2);w=(q[...,3]>100)&((o[...,3]==0)|(lum>o[...,:3].astype(int).sum(2)+(60 if (dx,dy)!=(0,0) else -9999)));o[w]=q[w]
    n=dil(o[...,3]>0)&~(o[...,3]>0);o[n]=(30,18,28,255);return Image.fromarray(o)
def shift(im,dx,dy):
    o=Image.new('RGBA',im.size,(0,0,0,0));o.paste(im,(int(dx),int(dy)));return o
def rotp(im,ang,cx,cy):
    """crisp rotation around a point"""
    n=97;o=np.zeros((2*n+1,2*n+1,4),np.uint8);a=np.array(im);h,w=a.shape[:2];x0,y0=n-int(cx),n-int(cy)
    P=np.zeros((h+4*n,w+4*n,4),np.uint8);P[2*n:2*n+h,2*n:2*n+w]=a;c=P[int(cy)+n:int(cy)+3*n+1,int(cx)+n:int(cx)+3*n+1];q=rotate(c,ang);r=np.zeros_like(P);r[int(cy)+n:int(cy)+3*n+1,int(cx)+n:int(cx)+3*n+1]=q;return Image.fromarray(r[2*n:2*n+h,2*n:2*n+w].copy())
def wingpose(im,d,rot,spread,dy):
    if d in 'sn':
        a=np.array(im);l=a.copy();l[:,96:]=0;r=a.copy();r[:,:96]=0;l,r=Image.fromarray(l),Image.fromarray(r)
        if rot: l,r=rotp(l,-rot,92,94),rotp(r,rot,100,94)
        o=shift(l,-spread,dy);o.alpha_composite(shift(r,spread,dy));return o
    if rot: im=rotp(im,-rot*.5,92,94)
    return shift(im,-round(spread*.5),dy)
# ---------------- frame ----------------
GRIPD={}
def evops(spec,cache,an,d,i):
    """the pieces of one frame from back to front: [(192x192 image, is it something worn on the head?)]"""
    for q in ('walk',an):
        if q not in cache: cache[q]=layers('male',spec['it'],q)
    # the wings of every pose are the ones of the first walking frame following the shoulders (falling keeps one pair of the LPC frames)
    fall=an=='hurt' and i>2;isw=lambda l:l[3].startswith('wings_');w0=next((it[0] for it in spec['it'] if it[0].startswith('wings_')),None)
    lay=[l for l in cache[an] if not isw(l)]
    if fall:
        seen=set()
        for l in cache[an]:
            if isw(l) and l[3]==w0 and l[0] not in seen: seen.add(l[0]);lay.append(l)
    else: lay=[l for l in cache['walk'] if isw(l)]+lay
    out=[]
    for z,fs,im,name,o in lay:
        wg=name.startswith('wings_') and not fall;row=0 if (an=='hurt' and not wg) or im.size[1]<=fs else ROW[d];cols=im.size[0]//fs
        if cols==0: continue
        x=0 if wg else min(i,cols-1)*fs;y=row*fs
        if y+fs>im.size[1]: continue
        key=('w' if wg else an,id(im),x,y);f=cache.get(key)
        if f is None:
            f=Image.new('RGBA',(192,192),(0,0,0,0));of=(192-fs)//2;f.paste(im.crop((x,y,x+fs,y+fs)),(of,of))
            if 'ramp' in o and f.getbbox(): f=ramp(f,o['ramp'])
            if wg: f=wingpose(f,d,o.get('rot',0),o.get('spread',0),o.get('dy',0))
            if o.get('grow') and f.getbbox(): f=grow(f)
            if 'glow' in o and f.getbbox(): f=glow(f,o['glow'],*o.get('ga',(150,0)))
            cache[key]=f
        if wg and HO[an][d][i]!=(0,0): f=shift(f,*HO[an][d][i])
        if f.getbbox(): out.append((z,f,name,isHat(name) or bool(o.get('hat'))))
    off=HO[an][d][i]
    for z,fn,hat in spec.get('ex',[]):
        r=fn(d,an,i,off)
        if r is not None and r.getbbox(): out.append((z[d] if isinstance(z,dict) else z,r,'x',hat))
    A=sorted(out,key=lambda t:t[0]);st=spec.get('staff')
    if st:
        q=staffput(st,spec.get('skin','light'),an,d,i)
        if q:
            f,h=q
            if d=='n':
                B=Image.new('RGBA',(192,192),(0,0,0,0))
                for z,g,n,_ in A:
                    if not n.startswith('wings_') and n!='x' and not _: B.alpha_composite(g)
                a=np.array(f);a[np.array(B)[...,3]>0]=0;f=Image.fromarray(a)
            A.append((999,f,'staff',False))
            if h: A.append((999,h,'staff',False))
    R_=[]
    for z,f,n,hat in A:  # plain neighbours become one piece
        pl=not hat and n not in('x','staff') and not n.startswith(('wings_','weapon_','shield_'))
        pl=1 if pl else 0
        if pl and R_ and R_[-1][2]==pl: q=R_[-1][0].copy();q.alpha_composite(f);R_[-1]=(q,False,True)
        else: R_.append((f,hat,pl))
    return [(f,h) for f,h,_ in R_]
def evframe(spec,cache,an,d,i,bare=False):
    O=Image.new('RGBA',(192,192),(0,0,0,0))
    for f,h in evops(spec,cache,an,d,i):
        if not(bare and h): O.alpha_composite(f)
    return glow(O,spec['aura'],110,0) if spec.get('aura') else O
def staffput(st,skin,an,d,i):
    g=grip(an,d,i)
    if an=='hurt' and i>2 or g is None: return None
    (hx_,hy),(tx,ty)=g;k=.5;gx=hx_+(tx-hx_)*.52;gy=hy+(ty-hy)*.52
    if an=='thrust': gx=hx_+(tx-hx_)*k;gy=hy+(ty-hy)*k;ang=math.degrees(math.atan2(-(hy-ty),hx_-tx))-90
    else: ang={'s':0,'e':-9,'n':0}[d]+(4*math.sin(i*math.pi/4) if d=='e' else 0);gy=max(gy,104);gx={'s':gx+5,'e':96+13+1.6*math.sin(i*math.pi/4),'n':gx+4}[d]
    im=st(round(ang/3)*3);L=Image.new('RGBA',(192,192),(0,0,0,0));L.paste(im,(round(gx)-72,round(gy)-72),im);h=None
    if d!='n' and an!='hurt':
        h=Image.new('RGBA',(192,192),(0,0,0,0));D=ImageDraw.Draw(h);x,y=round(gx),round(gy);S=[c+(255,) for c in SKIN[skin]]
        for (qx,qy) in (((x,y),) if an!='thrust' else ((x,y),(round(gx+(hx_-gx)*.42),round(gy+(hy-gy)*.42)))): D.rectangle((qx-3,qy-2,qx+3,qy+2),fill=(38,20,22,255));D.rectangle((qx-2,qy-2,qx+2,qy+2),fill=S[0]);D.rectangle((qx-2,qy-2,qx+1,qy-1),fill=S[1]);D.point((qx+2,qy+2),fill=S[2])
    return L,h
SKIN['light']=[(240,184,150),(255,220,190),(170,104,84)];SKIN['escuro']=[(60,48,66),(92,76,98),(30,22,34)];SKIN['roxo']=[(150,120,190),(196,168,226),(92,66,130)];SKIN['vermelho']=[(196,60,46),(240,110,80),(120,24,28)]
# ---- staffs: 145x145, held at the centre ----------------
def big(fn,wood,g=None,top=30,bot=80,band=None):
    """fn draws the head on a 192 canvas centred at x=96, head centre y=56 (hand at 96,96)"""
    a=C();n=len(wood)
    for y in range(top+36,bot+36):
        s=(y//4)%2;px_(a,[(95,y)],wood[-1 if s else -2]);px_(a,[(96,y)],wood[-2]);px_(a,[(97,y)],wood[0])
    for y in (band or (84,85,108)): px_(a,[(94,y),(95,y),(96,y),(97,y),(98,y)],wood[-1]);px_(a,[(97,y),(98,y)],wood[-2])
    im=fin(a);b=C();fn(b);h=fin(b);im.alpha_composite(h)
    if g: im=glow(im,g[0],*(g[1:] or (150,60)))
    base=np.array(im)[24:169,24:169]
    @lru_cache(None)
    def f(ang): return Image.fromarray(rotate(base,ang) if ang else base.copy())
    return f
# ---------------- ornaments (192 canvas, feet y=125, head centre about 96,82) ----------------
def orn(z,draw,hat=True,hurt=3,col=None):
    """draw(a,d,i)->fills the array; result is cached per direction and follows the head"""
    @lru_cache(None)
    def base(d,ph):
        a=C();r=draw(a,d,ph)
        im=r if isinstance(r,Image.Image) else fin(a,col or (34,18,34))
        return im if im.getbbox() else None
    def fn(d,an,i,off):
        if an=='hurt' and i>=hurt: return None
        im=base(d,i%8 if an=='walk' else 0);return shift(im,*off) if im and off!=(0,0) else im
    return (z,fn,hat)
BEH={'s':4,'e':4,'n':131};TOP=136
def halo(cols,r=17,rays=0,cy=74,w=2.2,rl=5):
    """ring (with rays) standing behind the head"""
    def dr(a,d,ph):
        from build_hats import XX,YY
        sx=1 if d!='e' else .34;cx=96 if d!='e' else 84;D=np.hypot((XX-cx)/sx,YY-cy)
        for k in range(rays):
            t=2*math.pi*k/rays-math.pi/2;q=rl*(1.5 if k%2==0 else .8);u=.1
            poly(a,[(cx+math.cos(t-u)*r*sx,cy+math.sin(t-u)*r),(cx+math.cos(t)*(r+q)*sx,cy+math.sin(t)*(r+q)),(cx+math.cos(t+u)*r*sx,cy+math.sin(t+u)*r)],cols[1:])
        W=w if d!='e' else w*2;m=np.abs(D-r)<W;a[m]=(*cols[1],255);a[m&(D<r+W*.3)]=(*cols[2],255);a[m&(np.abs(D-r)<W*.35)]=(*cols[-1],255)
    return orn(BEH,dr,hat=False,col=cols[0])
def top(fn,col=None,z=TOP): return orn(z,fn,col=col)
def xdir(d,side):  # shoulder x for each view (side -1 left, +1 right on the screen)
    return 96+side*13 if d!='e' else 95
def spikes(cols,n=3,l=9,z=None,col=None):
    """spikes or crystals on the shoulders"""
    def dr(a,d,ph):
        for s in ((-1,1) if d!='e' else (0,)):
            x0=96+s*13 if s else 93;y0=97
            for k in range(n):
                t=math.radians(-90+(s*(12+26*k) if s else -(10+30*k)));L=l*(1-.17*k);x=x0+(s*k*1.5 if s else -k*2);y=y0+k*1.3
                nx,ny=math.cos(t+math.pi/2)*2.2,math.sin(t+math.pi/2)*2.2;poly(a,[(x-nx,y-ny),(x+math.cos(t)*L,y+math.sin(t)*L),(x+nx,y+ny)],cols)
    return orn(z or {'s':90,'e':90,'n':107},dr,hat=False,col=col)
def floaters(draw,pts,zf=170,zb=3,col=None,amp=1.5,g=None):
    """things that float around the hero: pts per view = [(x,y,front?)]"""
    def mk(front):
        def dr(a,d,ph):
            for k,(x,y,f) in enumerate(pts[d]):
                if f==front: draw(a,x,y+round(amp*math.sin(ph*math.pi/4+k*2.1)),k,d)
            im=fin(a,col or (34,18,34));return glow(im,g,130,50) if g and im.getbbox() else im
        return dr
    return [orn(zf,mk(1),hat=False,hurt=1),orn(zb,mk(0),hat=False,hurt=1)]
