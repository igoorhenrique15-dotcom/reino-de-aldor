# Ground and scenery of the ten lands beyond the throne. Called by build_maps.py (monta); alone it draws a preview of each land: build_terras.py [names]
# LPC Revised pieces (OGA-BY 3.0) cut and recoloured, Dungeon Crawl Stone Soup statues (CC0), and things painted here with small shading helpers.
import os,sys,math,glob
import numpy as np
from PIL import Image,ImageDraw
from build_apto import cut,novo,cola,ap,tom,L,F,S,K
import dcss
R_=np.random.RandomState
LR='/home/claude/ext/LPC-revised/';DG='/home/claude/ext/crawl-tiles/releases/Nov-2015/dngn/'
MW,MH=176,104
D_=lambda o:ImageDraw.Draw(o)
def hx(c):return tuple(int(c[i:i+2],16) for i in(1,3,5))
def rp(s):return [hx(c) for c in s.split()]# ramp from dark to light
def mix(a,b,k):return tuple(int(a[i]+(b[i]-a[i])*k) for i in range(3))
rim=lambda o,c=(22,14,26):dcss.rim(ap(o),c)
# ---------------- shading helpers ----------------
def pinta(v,r,mask,seed=0,dit=.32):
    """value 0..1 per pixel -> ramp, with a light dither between tones"""
    h,w=v.shape;yy,xx=np.mgrid[0:h,0:w];q=np.clip(v,0,.999)*len(r)-.5+((xx+yy)%2-.5)*dit;i=np.clip(np.round(q),0,len(r)-1).astype(int);o=np.zeros((h,w,4),np.uint8);o[...,:3]=np.array(r,np.uint8)[i];o[...,3]=np.where(mask,255,0);return Image.fromarray(o)
def esf(w,h,r,lx=-.38,ly=-.5,amb=.16):
    yy,xx=np.mgrid[0:h,0:w];x=(xx+.5-w/2)/(w/2);y=(yy+.5-h/2)/(h/2);d=x*x+y*y;z=np.sqrt(np.clip(1-d,0,1));v=amb+(1-amb)*np.clip((x*lx+y*ly+z*.78)/1.02,0,1);return pinta(v,r,d<=1)
def cil(w,h,r,e=None,top=None):
    """standing cylinder; e: height of the ellipse of the top"""
    e=e or max(4,int(w*.34));o=novo(w,h+e);yy,xx=np.mgrid[0:h+e,0:w];x=(xx+.5-w/2)/(w/2);v=.14+.86*np.clip(np.cos((x+.42)*1.25),0,1)**1.3;v=np.where(x>.62,v*.8,v);y0=e/2*(1-np.sqrt(np.clip(1-x*x,0,1)));m=(yy>=e/2)&(yy<=h+e/2+e/2*np.sqrt(np.clip(1-x*x,0,1))-.5);o.alpha_composite(pinta(v,r,m))
    t=top or r[-2];D_(o).ellipse((0,0,w-1,e),fill=(*t,255));D_(o).arc((0,0,w-1,e),150,330,fill=(*r[-1],255));return o
def faixa(o,y0,y1,f):
    """recolours a band of a piece keeping its shading"""
    a=np.array(o).astype(np.float32);b=a[y0:y1];l=(b[...,:3]@[.3,.59,.11])[...,None]/255;b[...,:3]=np.clip(np.array(f)*(.35+l*1.1),0,255);a[y0:y1]=b;return Image.fromarray(a.astype(np.uint8))
def cristal(w,h,r,seed=0):
    """faceted crystal"""
    o=novo(w,h);d=D_(o);R=R_(seed);c=w*(.44+R.rand()*.12);y1=h-1;s=h*(.2+R.rand()*.08);d.polygon([(c,0),(0,s),(w*.1,y1),(w*.9,y1),(w-1,s*1.2)],fill=(*r[1],255));d.polygon([(c,0),(0,s),(w*.1,y1),(w*.42,y1),(w*.36,s*1.25)],fill=(*r[3],255));d.polygon([(c,0),(w*.36,s*1.25),(w*.72,s*1.4),(w-1,s*1.2)],fill=(*r[4],255));d.polygon([(w*.36,s*1.25),(w*.42,y1),(w*.7,y1),(w*.72,s*1.4)],fill=(*r[2],255));d.line([(c,1),(w*.36,s*1.25),(w*.42,y1)],fill=(*r[5 if len(r)>5 else -1],255));return o
def tronco(d,x0,y0,x1,y1,w0,w1,c):
    for k in range(40):
        t=k/39;x=x0+(x1-x0)*t;y=y0+(y1-y0)*t;w=w0+(w1-w0)*t;d.ellipse((x-w,y-w,x+w,y+w),fill=(*c,255))
def dgn(n,k=2,r=None,lo=.35,sombra=True):
    """one drawing of the dungeon pack, without its black shadow, bigger and recoloured"""
    im=Image.open(DG+n+'.png').convert('RGBA')
    if sombra:im=dcss.unshadow(im,lo)
    im=im.crop(im.getbbox())
    if r:
        a=np.array(im).astype(np.float32);l=(a[...,:3]@[.3,.59,.11])/255;X=np.linspace(0,1,len(r));C=np.array(r,np.float32)
        for q in range(3):a[...,q]=np.interp(l,X,C[:,q])
        im=Image.fromarray(a.astype(np.uint8))
    return dcss.grow(im,k) if k!=1 else im
def reco(im,f):
    from build_forma2 import cor
    return cor(im,f)
def lumi(im,r,sat=None):
    """luminance of a piece -> ramp"""
    a=np.array(im).astype(np.float32);l=(a[...,:3]@[.3,.59,.11])/255;X=np.linspace(0,1,len(r));C=np.array(r,np.float32)
    for q in range(3):a[...,q]=np.interp(l,X,C[:,q])
    return Image.fromarray(a.astype(np.uint8))
def junta(*ps):
    """pieces [(image,x,y of the feet)] in one drawing, back to front"""
    x0=min(x-i.size[0]//2 for i,x,y in ps);x1=max(x+i.size[0]//2+1 for i,x,y in ps);y0=min(y-i.size[1] for i,x,y in ps);y1=max(y for i,x,y in ps);o=novo(x1-x0,y1-y0)
    for i,x,y in ps:cola(o,i,x-i.size[0]//2-x0,y-i.size[1]-y0)
    return ap(o)
def ruido(w,h,seed,esc=8):
    """smooth noise 0..1 that repeats at the borders"""
    R=R_(seed);o=np.zeros((h,w));a=1;t=0
    for s in(esc,esc//2 or 1,max(1,esc//4)):
        gx,gy=max(1,w//s),max(1,h//s);g=R.rand(gy,gx);yy,xx=np.mgrid[0:h,0:w];fx=xx/w*gx;fy=yy/h*gy;x0=fx.astype(int);y0=fy.astype(int);u=fx-x0;v=fy-y0;u=u*u*(3-2*u);v=v*v*(3-2*v);A=g[y0%gy,x0%gx];B=g[y0%gy,(x0+1)%gx];C=g[(y0+1)%gy,x0%gx];E=g[(y0+1)%gy,(x0+1)%gx];o+=a*((A+(B-A)*u)*(1-v)+(C+(E-C)*u)*v);t+=a;a*=.5
    return o/t
def azulejo(r,seed,esc=8,pts=0,pc=None):
    o=pinta(ruido(32,32,seed,esc),r,np.ones((32,32),bool),dit=.5);R=R_(seed+99);d=D_(o)
    for _ in range(pts):x,y=R.randint(2,30),R.randint(2,30);d.point((x,y),fill=(*(pc or r[-1]),255))
    return o
# ---------------- floors ----------------
def pisos(addt,SETS,g):
    TILES,rset,rec,ramp,lum,auto,presence,cfield=g['TILES'],g['rset'],g['rec'],g['ramp'],g['lum'],g['auto'],g['presence'],g['cfield'];isg,isw=g['isg'],g['isw'];T=g['T']
    so=lambda S0,f:{'f':[addt(rec(TILES[i],f)) for i in S0['f']]}
    rr=lambda s,lo=40,hi=190:(lambda q:(lambda c:ramp(lum(c),[(lo+(hi-lo)*i/(len(q)-1),v) for i,v in enumerate(q)])))(rp(s))
    # cornfield at dusk: dry grass, and the tilled ground where the corn grows
    SETS['milg']=so(SETS['gramao'],rr('#2a1c22 #4a3224 #6e4c28 #8e6a30 #b08a42',40,200));SETS['milt']=rset(auto(T+'tilled_soil.png',0,0,3,2,[(1,1)]),rr('#1c1018 #33201e #4c3022 #664228 #7e5630',40,190))
    # enchanted wood
    mt=lambda c:np.where(isw(c),ramp(lum(c),[(30,(4,26,52)),(80,(8,52,84)),(120,(14,84,110)),(180,(60,160,160))]),np.where(isg(c),ramp(lum(c),[(40,(6,28,34)),(85,(12,58,52)),(120,(24,90,66)),(165,(58,136,84)),(210,(130,190,110))]),ramp(lum(c),[(40,(12,16,26)),(95,(32,34,44)),(140,(54,52,58)),(190,(86,78,74))])))
    SETS['matt']=so(SETS['terra'],mt);SETS['matg']=rset(SETS['gramab'],lambda c:ramp(lum(c),[(24,(6,36,42)),(50,(14,64,58)),(74,(28,98,74)),(100,(56,136,88)),(140,(118,186,112))]));SETS['mata']=rset(SETS['agua_grama'],mt)
    # hive: wax cells, darker comb, honey
    def favo(seed,cheio=.16,esc=1.):
        R=R_(seed);o=novo(32,32);d=D_(o);q=rp('#5a3208 #7e4a0c #a86a14 #d0921e #f0b83a #ffe07a');d.rectangle((0,0,31,31),fill=(*mix(q[0],(0,0,0),.15*esc),255))
        for j in range(-1,3):
            for i in range(-1,3):
                cx=i*16+(8 if j&1 else 0)+8;cy=j*16+8;k=((i%2)+2*(j%2));z=R_(seed*7+k).rand();c=q[4] if z<cheio else q[1] if z>.78 else q[2];P=lambda m:[(cx+m*a,cy+m*b) for a,b in((0,-9.4),(7.2,-5),(7.2,5),(0,9.4),(-7.2,5),(-7.2,-5))]
                d.polygon(P(1),fill=(*(mix(q[2],q[3],.55) if esc==1 else q[2]),255));d.polygon([(a,b+1) for a,b in P(.8)],fill=(*mix(c,(0,0,0),.22),255));d.polygon([(a,b+2) for a,b in P(.62)],fill=(*c,255))
                if c==q[4]:d.line((cx-3,cy-1,cx,cy-3),fill=(*q[5],255))
        return o
    SETS['favo']={'f':[addt(favo(i)) for i in range(6)]};fe=[favo(20+i,.05,1.9) for i in range(3)]
    def masc(t,bord,seed=0,am=1.6):
        """any full tile as an overlay with soft borders (bord: colours of the border, outside first)"""
        M=[-1]
        for m in range(1,15):
            a=np.array(t).copy();N=ruido(32,32,seed+5,6)
            for y in range(32):
                for x in range(32):
                    v=cfield(m,x+.5,y+.5)+(N[y,x]-.5)*am*2
                    if v<=0:a[y,x]=0
                    elif v<len(bord)*1.25:a[y,x]=(*bord[int(v/1.25)],255)
            M.append(addt(Image.fromarray(a)))
        return M+[-1]
    SETS['favoe']={'m':masc(tom(fe[0],(.74,.7,.8)),rp('#3a1e06 #5a3208')),'f':[addt(tom(t,(.74,.7,.8))) for t in fe]}
    def melt(k):
        o=pinta(ruido(32,32,40,16),rp('#c87810 #e09418 #f0ac24 #f8c038'),np.ones((32,32),bool),dit=.5);R=R_(50+k);d=D_(o)
        for _ in range(k):x,y=R.randint(4,22),R.randint(4,26);w=R.randint(4,9);d.line((x,y,x+w,y),fill=(255,232,140,255));d.line((x+1,y+1,x+w-2,y+1),fill=(252,210,90,255))
        return o
    SETS['mel']={'m':masc(melt(1),rp('#6a3c08 #a05c10 #ffe894 #e8a020')),'f':[addt(melt(k)) for k in(0,1,2,3)]}
    # pharaoh: slabs, a blue and gold runner, sand that came in
    lim=sorted(glob.glob(DG+'floor/limestone*.png'))[:8];pq=rp('#3c2a1c #6a4c2c #8e6a3c #ae8850 #c8a468');SETS['aren']={'f':[addt(rec(Image.open(f).convert('RGBA'),lambda c:ramp(lum(c),[(34,pq[0]),(70,pq[1]),(100,pq[2]),(150,pq[3]),(200,pq[4])]))) for f in lim]}
    au=lambda c:np.where((c[...,0:1]>c[...,2:3]+62)&(c[...,1:2]>c[...,2:3]+20),c*np.array([1.06,.98,.6]),ramp(lum(c),[(20,(10,30,66)),(60,(18,58,110)),(110,(34,104,150)),(170,(90,190,200))]));SETS['hier']=rset(SETS['tapete'],au);sd=[azulejo(rp('#b88a4c #c89c5c #d8b070 #e6c68c'),70+k,8,6) for k in range(3)];SETS['areiaf']={'m':masc(sd[0],rp('#7a5228 #ecd09a #dab678'),9,2.4),'f':[addt(t) for t in sd]}
    # under the sea
    SETS['marb']=so(SETS['praia'],lambda c:ramp(lum(c),[(150,(18,58,88)),(185,(30,84,112)),(205,(44,108,130)),(235,(84,152,160))]));SETS['marg']=rset(SETS['gramap'],lambda c:ramp(lum(c),[(40,(6,46,66)),(90,(10,80,84)),(130,(24,116,98)),(170,(70,160,120)),(215,(150,214,150))]))
    fx=[azulejo(rp('#04122c #061a3a #082248'),74+k,8) for k in range(3)];SETS['marf']={'m':masc(fx[0],rp('#3e8294 #2a6a82 #1a5070 #10385a #0a284a'),11,3.),'f':[addt(t) for t in fx]}
    # castle: black and wine marble, old wood, and the stone of the crypt
    B=S+'Floor/Tile B.png';C=S+'Floor/Tile C.png';q=lambda p,x,y:cut(p,(x*32,y*32,x*32+32,y*32+32));from build_cenas import mancha,racho
    a=tom(q(B,1,0),(.34,.28,.42));b=tom(q(B,1,2),(.9,.36,.5));SETS['casa']={'f':[addt(t) for p in((a,b),(mancha(a,14,(90,20,40),3,120),b),(racho(a,7,(60,50,80,255)),mancha(b,12,(20,6,20),4,120))) for t in p]}
    W=S+'Floor/Wood Floor A.png';SETS['casb']={'f':[addt(tom(cut(W,(64,96+j*32,96,128+j*32)),(.52,.38,.44))) for j in(0,1,2)]};n=[tom(q(C,x,y),(.72,.66,.9)) for x,y in((2,2),(3,2),(2,3),(3,3))];SETS['casc']={'f':[addt(t) for t in n]}
    # last station: small white tiles that got old, the yellow strip, and the bed of the rails
    def plat(seed):
        R=R_(seed);o=novo(32,32,(122,128,136,255));d=D_(o)
        for y in range(0,32,8):
            for x in range(0,32,8):
                c=(188,194,196) if R.rand()>.14 else (164,172,176);d.rectangle((x,y,x+6,y+6),fill=(*c,255));d.line((x,y,x+6,y),fill=(*mix(c,(255,255,255),.45),255))
        return o
    p=[plat(i) for i in range(4)];SETS['plat']={'f':[addt(t) for t in p+[mancha(p[0],16,(60,50,40),9,150),mancha(p[1],22,(40,40,50),8,130)]]}
    def tatil():
        o=novo(32,32,(206,160,30,255));d=D_(o)
        for y in range(0,32,8):
            for x in range(0,32,8):d.ellipse((x+1,y+1,x+6,y+6),fill=(160,116,16,255));d.ellipse((x+1,y,x+6,y+5),fill=(244,206,70,255))
        d.line((0,0,31,0),fill=(120,86,12,255));d.line((0,31,31,31),fill=(120,86,12,255));return o
    SETS['tatil']={'f':[addt(tatil())]}
    def brita(seed):
        o=azulejo(rp('#16141c #24222c #34323c #4a4852'),60+seed,4);R=R_(seed);d=D_(o)
        for _ in range(26):x,y=R.randint(0,30),R.randint(0,30);d.rectangle((x,y,x+1,y+1),fill=(*[(70,68,78),(92,88,96),(40,38,48)][R.randint(3)],255))
        return o
    def trilho(k,t):
        """k: row of the track (0 wall of the platform, 1 and 3 rails, 2 middle, 4 other wall)"""
        o=brita(t);d=D_(o)
        if k in(1,2,3):
            for x in(4,20):d.rectangle((x,0,x+8,31),fill=(66,44,34,255));d.line((x,0,x,31),fill=(98,68,50,255));d.line((x+8,0,x+8,31),fill=(34,22,20,255))
        if k in(1,3):y=14;d.rectangle((0,y,31,y+7),fill=(38,36,46,255));d.rectangle((0,y+1,31,y+4),fill=(150,154,166,255));d.line((0,y+1,31,y+1),fill=(226,230,238,255));d.line((0,y+5,31,y+5),fill=(84,84,98,255))
        if k==0:
            for y in range(0,22):d.line((0,y,31,y),fill=(*mix((86,86,98),(20,18,28),y/22),255))
            d.line((0,0,31,0),fill=(20,18,28,255))
        if k==4:d.rectangle((0,24,31,31),fill=(30,28,38,255));d.line((0,24,31,24),fill=(14,12,20,255))
        return o
    SETS['trem']={'f':[addt(trilho(k,t)) for k in range(5) for t in(0,1)]}
    # neon city: wet asphalt with the signs in it, and the slabs of the pavement
    def asf(seed):
        o=azulejo(rp('#1a1628 #1e1a2e #231e36'),80+seed,8,5,(52,44,78));d=D_(o)
        if seed>3:
            for k,c in enumerate(((120,40,110),(40,90,130))):y=8+k*13+seed%3;x=5+k*9;d.line((x,y,x+10,y),fill=(*c,255));d.line((x+3,y+1,x+8,y+1),fill=(*mix(c,(255,255,255),.25),255))
        return o
    SETS['asfa']={'f':[addt(asf(i)) for i in range(6)]}
    def cal(seed):
        o=azulejo(rp('#2c2844 #343050 #3c385c'),100+seed,8);d=D_(o);d.line((0,0,31,0),fill=(74,68,112,255));d.line((0,0,0,31),fill=(74,68,112,255));d.line((0,31,31,31),fill=(20,16,34,255));d.line((31,0,31,31),fill=(20,16,34,255))
        if seed==2:d.rectangle((8,12,23,19),fill=(20,16,34,255));[d.line((x,13,x,18),fill=(64,58,96,255)) for x in range(10,23,3)]
        return o
    SETS['calb']={'f':[addt(cal(i)) for i in(0,1,0,1,2)]}
    # dragons: cold green rock, and gold up to the ankles
    SETS['ninr']=so(SETS['rocha'],rr('#12262c #1c3a3c #28504c #3a6a5c #588a70',34,120))
    def ouro(k):
        o=pinta(ruido(32,32,110,10),rp('#7a4a10 #a86c14 #cc901c'),np.ones((32,32),bool),dit=.5);d=D_(o);R=R_(112+k)
        for _ in range(64):
            x,y=R.randint(0,30),R.randint(0,30);c=[(248,206,64),(255,232,130),(226,166,38)][R.randint(3)]
            for X in(x,x-32):
                for Y in(y,y-32):d.ellipse((X,Y,X+5,Y+3),fill=(120,74,14,255));d.ellipse((X,Y-1,X+5,Y+2),fill=(*c,255));d.point((X+1,Y),fill=(255,250,210,255))
        if k==3:
            for c,x,y in(((230,50,70),9,9),((60,200,255),21,19)):d.polygon([(x,y-3),(x+4,y),(x,y+4),(x-4,y)],fill=(*c,255));d.line((x-2,y-1,x,y-3),fill=(255,255,255,255))
        return o
    SETS['ouro']={'m':masc(ouro(0),rp('#5a3408 #a86c14'),3,2.6),'f':[addt(ouro(k)) for k in(0,1,0,1,2,3)]}
    # starry abyss: nothing below, clouds of dust, and slabs that float
    def ceu(seed):
        o=azulejo(rp('#05030f #070414 #0a061c'),120,16);R=R_(130+seed);d=D_(o)
        for _ in range(3+seed%4):x,y=R.randint(1,31),R.randint(1,31);c=[(255,255,255),(190,170,255),(150,220,255)][R.randint(3)];d.point((x,y),fill=(*mix((20,12,40),c,.35+.65*R.rand()),255))
        if seed==5:x,y=15,14;d.line((x-3,y,x+3,y),fill=(170,150,255,255));d.line((x,y-3,x,y+3),fill=(170,150,255,255));d.point((x,y),fill=(255,255,255,255))
        return o
    SETS['abis']={'f':[addt(ceu(i)) for i in range(8)]};nv=rp('#10062a #1a0c3c #281452 #402478');SETS['abin']=rset(SETS['nuvem'],lambda c:ramp(lum(c),[(165,nv[0]),(205,nv[1]),(230,nv[2]),(247,nv[3])]))
    SETS['abip']=rset(SETS['marmore'],lambda c:np.where(c[...,0:1]>c[...,2:3]+20,ramp(lum(c),[(80,(20,70,110)),(150,(50,180,220)),(220,(190,250,255))]),ramp(lum(c),[(150,(24,16,48)),(200,(44,32,82)),(232,(62,48,110)),(250,(92,76,150))])))
# ---------------- pieces shared by more than one land ----------------
def um(o):return dict(fr=[o])
def costela(w,h,r,n=6,seed=1):
    """ribs of something huge, seen from the side"""
    o=novo(w,h);d=D_(o);R=R_(seed)
    for lado in(0,1):
        for i in range(n):
            t=i/(n-1);x=int(w*.1+t*w*.8);H=h*(.55+.45*math.sin(math.pi*(t*.82+.12)))*(1 if lado else .86);c=r[3-lado*0] if lado else r[1];x0=x+(0 if lado else 9)
            P=[(x0+math.sin(k/14*2.3)*w*.085*(1 if lado else .8),h-3-k/14*H) for k in range(15)];W=[max(1.5,4.4*(1-k/17)) for k in range(15)]
            for (px,py),q in zip(P,W):d.ellipse((px-q-1,py-q-1,px+q+1,py+q+1),fill=(*r[0],255))
            for (px,py),q in zip(P,W):d.ellipse((px-q,py-q,px+q,py+q),fill=(*c,255));d.point((px-q*.5,py-q*.5),fill=(*r[4],255))
        if not lado:
            for i in range(n*2):x=int(w*.07+i/(n*2-1)*w*.86);d.ellipse((x-5,h-13,x+5,h-3),fill=(*r[0],255));d.ellipse((x-4,h-12,x+4,h-4),fill=(*r[2],255));d.point((x-1,h-10),fill=(*r[4],255))
    return ap(o)
def monte(w,h,seed,jo=3):
    """heap of coins"""
    o=novo(w,h);d=D_(o);R=R_(seed);L=[]
    for _ in range(int(w*h/15)):
        a=R.rand()*6.28;q=math.sqrt(R.rand());x=w/2+math.cos(a)*q*(w/2-5);y=h-5-(1-q*q)**.9*(h-16)*R.rand()**.45;L.append((y+abs(x-w/2)*.02,x,y))
    d.pieslice((3,h-22,w-4,h+10),180,360,fill=(110,66,12,255))
    for _,x,y in sorted(L):
        c=[(250,208,66),(255,234,136),(228,168,40),(206,142,28)][R.randint(4)];d.ellipse((x-4,y-1,x+4,y+4),fill=(104,60,10,255));d.ellipse((x-4,y-2,x+4,y+2),fill=(*c,255));d.point((x-1,y-1),fill=(255,252,220,255))
    for i in range(jo):
        x=int(w*(.25+.5*R.rand()));y=int(h*(.45+.35*R.rand()));c=[(230,50,76),(70,200,255),(90,230,120),(200,110,255)][(seed+i)%4];d.polygon([(x,y-5),(x+6,y-1),(x,y+6),(x-6,y-1)],fill=(30,12,30,255));d.polygon([(x,y-4),(x+5,y-1),(x,y+5),(x-5,y-1)],fill=(*c,255));d.polygon([(x,y-4),(x-5,y-1),(x,y-1)],fill=(*mix(c,(255,255,255),.6),255))
    a=np.array(o);a[h-1:]=0;return rim(Image.fromarray(a),(60,30,8))
# ---------------- 1 cornfield ----------------
def milharal(DEC):
    v=rp('#18240f #2a3c16 #47601f #73862c #aaa244 #d8c468')
    def pe(seed,w=46,h=70):
        R=R_(seed);o=novo(w,h);d=D_(o)
        for i,x in enumerate((9,23,36)):
            x+=R.randint(-2,3);H=h-8-R.randint(0,12);b=h-2-(i==1)*-1;incl=R.randint(-3,4);c=v[2+(i&1)]
            X=lambda t:x+incl*t*t
            for k in range(H):t=k/H;d.line((X(t)-1,b-k,X(t)+1,b-k),fill=(*c,255));d.point((X(t)-1,b-k),fill=(*v[4],255))
            for j in range(5):
                t=.16+j*.16;s=1 if (j+i)&1 else -1;y=b-H*t;L=R.randint(10,16);cc=v[[2,3,4,3,2][(j+seed)%5]]
                P=[(X(t)+s*L*u,y-11*math.sin(u*2.1)+u*u*9) for u in np.linspace(0,1,9)]
                d.line(P,fill=(*v[1],255),width=4);d.line([(a,c_-1) for a,c_ in P],fill=(*cc,255),width=2)
            for k in range(5):d.line((X(1),b-H+3,X(1)+(k-2)*2.4,b-H-5+abs(k-2)),fill=(*v[5],255))
            if (seed+i)%3!=2:
                y=b-H*.5;s=1 if i&1 else -1;d.ellipse((X(.5)+s*3-3,y-8,X(.5)+s*3+4,y+6),fill=(*v[2],255));d.ellipse((X(.5)+s*3-2,y-9,X(.5)+s*3+3,y+1),fill=(240,190,54,255))
                for q in range(-8,1,2):d.point((X(.5)+s*3,y+q),fill=(196,136,24,255))
        return rim(o,(16,16,14))
    for i in range(4):DEC['mlh%d'%i]=um(pe(i+1))
    def corte(seed):
        R=R_(seed);o=novo(34,16);d=D_(o)
        for _ in range(8):x=R.randint(2,30);h=R.randint(4,9);d.line((x,14,x+R.randint(-2,3),14-h),fill=(*v[3+R.randint(3)],255),width=2)
        return ap(o)
    DEC['mlhc0']=um(corte(1));DEC['mlhc1']=um(corte(2))
    def espantalho(cam,cha,bra):
        o=novo(64,92);d=D_(o);m=(74,46,28);d.rectangle((30,26,33,91),fill=(*m,255));d.line((30,26,30,91),fill=(118,78,46,255));d.rectangle((3,36,60,39),fill=(*m,255));d.line((3,36,60,36),fill=(118,78,46,255))
        d.polygon([(17,34),(47,34),(45,64),(19,64)],fill=(*cam,255));d.polygon([(4,33),(18,33),(18,44),(6,43)],fill=(*mix(cam,(0,0,0),.16),255));d.polygon([(46,33),(60,33),(58,43),(46,44)],fill=(*mix(cam,(0,0,0),.28),255))
        for x in range(20,46,6):d.line((x,35,x,63),fill=(*mix(cam,(0,0,0),.35),255))
        for y in range(38,64,6):d.line((18,y,46,y),fill=(*mix(cam,(255,240,200),.3),255))
        R=R_(3)
        for x,y in((3,38),(59,38),(20,64),(28,65),(37,65),(44,64)):
            for k in range(5):d.line((x,y,x+R.randint(-4,5),y+R.randint(3,10)),fill=(226,186,92,255))
        d.ellipse((21,10,43,34),fill=(150,116,70,255));d.ellipse((22,10,41,31),fill=(206,168,108,255));d.rectangle((27,19,30,22),fill=(30,16,20,255));d.rectangle((35,19,38,22),fill=(30,16,20,255));d.point((28,20),fill=(*bra,255));d.point((36,20),fill=(*bra,255));d.line((26,27,39,27),fill=(60,30,24,255))
        for x in(28,31,34,37):d.line((x,25,x,29),fill=(60,30,24,255))
        d.ellipse((13,8,51,16),fill=(*mix(cha,(0,0,0),.3),255));d.ellipse((13,7,51,14),fill=(*cha,255));d.polygon([(22,10),(26,-2),(37,0),(42,10)],fill=(*cha,255));d.line((23,8,41,8),fill=(160,50,40,255),width=2);return rim(o)
    DEC['mlesp0']=um(espantalho((168,52,48),(112,78,48),(255,90,40)));DEC['mlesp1']=um(espantalho((62,84,140),(70,58,62),(255,210,60)))
    # round bale
    o=novo(48,46);o.alpha_composite(esf(46,44,rp('#5e3c14 #8a5c1e #b9842c #dcae48 #f2d27a'),amb=.4),(1,1));d=D_(o)
    for k in range(5,20,4):d.ellipse((24-k,23-k,24+k,23+k),outline=(138,92,32,255))
    R=R_(5)
    for _ in range(46):x,y=R.randint(4,44),R.randint(3,42);d.line((x,y,x+R.randint(-3,4),y+R.randint(-2,3)),fill=(246,218,134,255) if R.rand()>.5 else (128,84,28,255))
    a=np.array(o);a[...,3]=np.where(np.array(esf(46,44,rp('#000000 #ffffff')).resize((48,46),0))[...,3]>0,a[...,3],0);DEC['mlrol']=um(rim(Image.fromarray(a)))
    # barn
    o=novo(150,142);d=D_(o);P=[(12,62),(36,22),(75,4),(114,22),(138,62),(138,141),(12,141)];d.polygon(P,fill=(126,34,34,255))
    for x in range(12,139,7):
        y=min(62,max(4,int(np.interp(x,[12,36,75,114,138],[62,22,4,22,62]))));d.line((x,y,x,141),fill=(92,22,28,255));d.line((x+1,y+1,x+1,141),fill=(152,48,42,255))
    for a_,b in zip(P[:4],P[1:5]):d.line([a_,b],fill=(54,34,40,255),width=9);d.line([(a_[0],a_[1]-3),(b[0],b[1]-3)],fill=(112,86,84,255),width=3)
    br=(222,206,186,255);d.rectangle((45,74,105,141),fill=(60,16,22,255));d.rectangle((47,76,74,141),fill=(108,28,32,255));d.rectangle((76,76,103,141),fill=(108,28,32,255))
    for x0,x1 in((47,74),(76,103)):d.rectangle((x0,76,x1,141),outline=br);d.line((x0,76,x1,141),fill=br,width=2);d.line((x1,76,x0,141),fill=br,width=2)
    d.rectangle((62,30,88,54),fill=br);d.rectangle((64,32,86,52),fill=(40,18,20,255));d.rectangle((66,40,84,52),fill=(255,186,84,255));d.polygon([(66,52),(84,52),(80,42),(70,41)],fill=(214,164,72,255));d.line((75,32,75,52),fill=br);d.rectangle((20,86,36,104),fill=br);d.rectangle((22,88,34,102),fill=(255,176,76,255));d.line((28,88,28,102),fill=br);d.rectangle((114,86,130,104),fill=br);d.rectangle((116,88,128,102),fill=(44,20,26,255));DEC['mlcel']=um(rim(o))
    # wind pump
    def moinho(f):
        o=novo(74,150);d=D_(o);c=(96,98,112,255);h=(176,180,196,255)
        for s in(-1,1):d.line((37+s*3,44,37+s*20,149),fill=c,width=3);d.line((37+s*3-1,44,37+s*20-1,149),fill=h)
        for k in range(5):
            y0=56+k*20;y1=y0+20;a=lambda y:3+17*(y-44)/105;d.line((37-a(y0),y0,37+a(y0),y0),fill=c);d.line((37-a(y0),y0,37+a(y1),y1),fill=c);d.line((37+a(y0),y0,37-a(y1),y1),fill=c)
        d.polygon([(40,34),(70,26),(73,46),(41,40)],fill=(168,54,46,255));d.line((40,34,70,26),fill=(226,110,86,255));cx,cy=35,36
        for k in range(10):
            a=k/10*6.283+f*.157;p=lambda q,w:(cx+math.cos(a+w)*q,cy+math.sin(a+w)*q);d.polygon([p(8,-.1),p(33,-.13),p(33,.15),p(8,.1)],fill=(150,156,172,255) if k&1 else (202,206,220,255));d.line([p(8,-.1),p(33,-.13)],fill=(74,76,92,255))
        d.ellipse((cx-5,cy-5,cx+5,cy+5),fill=(70,72,88,255));d.ellipse((cx-3,cy-4,cx+2,cy+1),fill=(190,194,210,255));return rim(o)
    fr=[moinho(f) for f in range(4)];W=max(i.size[0] for i in fr);H=max(i.size[1] for i in fr);DEC['mlmoi']=dict(fr=[cola(novo(W,H),i,(W-i.size[0])//2,H-i.size[1]) for i in fr])
    # the tractor nobody came back for
    o=novo(100,70);d=D_(o);vm=(178,46,40);d.rectangle((36,24,84,46),fill=(*vm,255));d.rectangle((36,24,84,28),fill=(226,92,72,255));d.rectangle((60,44,84,50),fill=(70,22,26,255));d.rectangle((84,28,89,46),fill=(60,60,74,255));[d.line((85,y,88,y),fill=(150,152,166,255)) for y in range(30,46,3)];d.rectangle((68,8,71,24),fill=(66,66,78,255));d.rectangle((67,6,72,9),fill=(110,110,124,255));d.rectangle((12,6,16,40),fill=(120,30,32,255));d.rectangle((40,6,43,26),fill=(120,30,32,255));d.rectangle((9,3,47,7),fill=(146,38,36,255));d.line((9,3,47,3),fill=(214,84,68,255));d.rectangle((18,26,32,34),fill=(44,36,44,255));d.line((36,20,31,26),fill=(40,36,46,255),width=2)
    for cx,cy,q in((24,48,20),(80,56,12)):
        d.ellipse((cx-q,cy-q,cx+q,cy+q),fill=(30,26,34,255))
        for k in range(14):a=k/14*6.283;d.line((cx+math.cos(a)*(q-4),cy+math.sin(a)*(q-4),cx+math.cos(a)*q,cy+math.sin(a)*q),fill=(72,66,78,255),width=2)
        d.ellipse((cx-q*.55,cy-q*.55,cx+q*.55,cy+q*.55),fill=(196,158,60,255));d.ellipse((cx-q*.2,cy-q*.2,cx+q*.2,cy+q*.2),fill=(96,70,30,255))
    R=R_(8)
    for _ in range(26):x,y=R.randint(38,82),R.randint(25,44);d.line((x,y,x+R.randint(1,5),y),fill=(112,54,34,255))
    DEC['mltra']=um(rim(o))
    def corvo(lado):
        o=novo(34,56);d=D_(o);d.rectangle((14,24,19,55),fill=(92,62,40,255));d.line((14,24,14,55),fill=(142,100,64,255));c=(26,24,40,255);d.ellipse((6,8,26,22),fill=c);d.polygon([(6,16),(0,24),(10,20)],fill=c);d.ellipse((18,2,29,13),fill=c);d.polygon([(28,6),(34,8),(28,10)],fill=(224,160,60,255));d.point((24,6),fill=(255,60,50,255));d.line((9,12,20,18),fill=(74,70,110,255),width=2);return rim(o if lado else o.transpose(Image.FLIP_LEFT_RIGHT))
    DEC['mlcor0']=um(corvo(1));DEC['mlcor1']=um(corvo(0))
    # circle pressed into the field
    o=novo(216,150);d=D_(o)
    for k,(q,c) in enumerate(((1,(150,114,50)),(.86,(74,50,34)),(.72,(162,124,56)),(.5,(74,50,34)),(.38,(170,132,62)),(.16,(74,50,34)))):d.ellipse((108-106*q,75-73*q,108+106*q,75+73*q),fill=(*c,235))
    R=R_(9)
    for _ in range(420):
        a=R.rand()*6.28;q=math.sqrt(R.rand());x,y=108+math.cos(a)*q*104,75+math.sin(a)*q*71
        if o.getpixel((int(x),int(y)))[0]>120:d.line((x,y,x-math.sin(a)*7,y+math.cos(a)*4),fill=(206,168,88,235) if R.rand()>.4 else (118,86,40,235))
    DEC['mlcir']=um(ap(o))
# ---------------- 2 enchanted wood ----------------
def encantados(DEC,g):
    dm=rp('#04141c #0a2e34 #12504a #24785a #4ea874 #a0dc98')
    def esc(n,out,f=1.):
        a=np.array(DEC[n]['fr'][0]).astype(np.float32);l=(a[...,:3]@[.3,.59,.11])/255;verde=(a[...,1]>a[...,0]+4)[...,None];X=np.linspace(0,1,6);C=np.array(dm,np.float32);B=np.array(rp('#0c0c16 #1e1c2a #383040 #584a54 #84706e #b8a494'),np.float32);v=np.stack([np.interp(l*1.25*f,X,C[:,q]) for q in range(3)],-1);b=np.stack([np.interp(l*1.1,X,B[:,q]) for q in range(3)],-1);a[...,:3]=np.where(verde,v,b);o=Image.fromarray(a.astype(np.uint8));d=D_(o);R=R_(len(out)*7+ord(out[-1]));A=np.array(o)
        for _ in range(9):
            x,y=R.randint(4,o.size[0]-4),R.randint(4,int(o.size[1]*.6)+5)
            if A[y,x,3]>200 and A[y,x-1,3]>200 and A[y,x+1,3]>200:c=[(140,255,220),(255,240,140),(190,170,255)][R.randint(3)];d.point((x,y),fill=(*c,255));d.point((x+1,y),fill=(*mix(c,(20,60,60),.4),255))
        DEC[out]=um(o)
    for n,o in(('ts00','mtt0'),('ts02','mtt1'),('ts10','mtt2'),('ts13','mtt3'),('salgueiro','mtt4')):esc(n,o)
    P=LR+'Terrain/plants_summer.png';sam=lambda b:lumi(ap(cut(P,b)),rp('#04181c #0a3a38 #14665a #2c9a72 #78d494 #d0ffc0'));DEC['mtsam0']=um(sam((98,72,156,130)));DEC['mtsam1']=um(sam((158,70,256,130)))
    def flor(c,seed):
        R=R_(seed);o=novo(40,58);d=D_(o)
        for x,h,q in((13,40,8),(27,30,6)):
            d.line([(20,57),(x+2,57-h*.5),(x,57-h)],fill=(18,84,70,255),width=3);d.line([(20,57),(x+2,57-h*.5),(x,57-h)],fill=(60,160,110,255));y=57-h
            for k in range(6):a=k/6*6.283+.3;d.ellipse((x+math.cos(a)*q-4,y+math.sin(a)*q*.7-3,x+math.cos(a)*q+4,y+math.sin(a)*q*.7+3),fill=(*mix(c,(10,10,60),.34),255))
            for k in range(6):a=k/6*6.283+.3;d.ellipse((x+math.cos(a)*q*.8-3,y+math.sin(a)*q*.55-3,x+math.cos(a)*q*.8+3,y+math.sin(a)*q*.55+2),fill=(*c,255))
            d.ellipse((x-3,y-3,x+3,y+3),fill=(255,255,236,255))
        for s in(-1,1):d.polygon([(20,57),(20+s*15,44),(20+s*9,55)],fill=(24,104,80,255))
        return rim(o,(6,20,30))
    for k,c in enumerate(((90,236,255),(255,130,226),(255,226,110))):DEC['mtflo%d'%k]=um(flor(c,k))
    # carranca: the face of the river boats, that scares what comes
    o=novo(60,92);d=D_(o);m=(128,70,38);d.polygon([(12,91),(16,58),(44,58),(50,91)],fill=(82,44,30,255));d.polygon([(14,91),(18,60),(30,60),(30,91)],fill=(*m,255))
    for k in range(6):y=62+k*5;d.line((15,y,48,y+2),fill=(60,30,24,255))
    for s in(-1,1):
        for k in range(4):d.polygon([(30+s*(14+k),16+k*11),(30+s*(29-k),10+k*12),(30+s*(17+k),28+k*10)],fill=(56,40,52,255));d.line([(30+s*(14+k),16+k*11),(30+s*(28-k),11+k*12)],fill=(112,88,104,255))
    d.rounded_rectangle((12,8,48,62),11,fill=(150,84,44,255));d.rounded_rectangle((12,8,34,60),11,fill=(182,106,56,255));d.polygon([(13,20),(28,26),(28,30),(13,25)],fill=(40,22,26,255));d.polygon([(47,20),(33,26),(33,30),(47,25)],fill=(40,22,26,255))
    for x in(15,35):d.ellipse((x,25,x+11,36),fill=(250,246,224,255));d.ellipse((x+3,28,x+8,34),fill=(190,24,30,255));d.point((x+5,30),fill=(20,10,16,255))
    d.polygon([(27,30),(34,30),(38,42),(23,42)],fill=(206,128,70,255));d.ellipse((24,38,29,42),fill=(70,34,28,255));d.ellipse((32,38,37,42),fill=(70,34,28,255));d.rounded_rectangle((14,44,46,60),5,fill=(150,18,28,255));d.rectangle((16,46,44,50),fill=(250,246,230,255));d.rectangle((16,55,44,58),fill=(250,246,230,255))
    for x in range(20,44,4):d.line((x,46,x,50),fill=(150,140,120,255));d.line((x,55,x,58),fill=(150,140,120,255))
    for x in(17,41):d.polygon([(x-2,46),(x+3,46),(x,55)],fill=(255,252,240,255))
    d.polygon([(16,10),(44,10),(38,2),(22,2)],fill=(56,40,52,255));DEC['mtcar']=um(rim(o))
    # stone face covered in moss
    o=dgn('statues/orcish_idol',2,rp('#0e1a1e #2a3c40 #4a6060 #7a9088 #b4c4b4')) if os.path.exists(DG+'statues/orcish_idol.png') else novo(8,8);a=np.array(o);N=ruido(o.size[0],o.size[1],7,10);y=np.arange(o.size[1])[:,None]/o.size[1];k=(N>.5+.1*y)&(a[...,3]>0);l=(a[...,:3]@[.3,.59,.11])/255;a[k,:3]=np.stack([np.interp(l,np.linspace(0,1,6),np.array(dm)[:,q]) for q in range(3)],-1)[k];DEC['mtidol']=um(Image.fromarray(a))
    # hollow trunk with somebody inside
    o=novo(70,64);d=D_(o);o.alpha_composite(cil(54,44,rp('#1a1018 #34222a #54383a #7c5648 #a67c5c'),16),(8,2));d=D_(o)
    for x in(3,14,50,60):d.polygon([(x,63),(x+8,40),(x+13,63)],fill=(62,42,44,255))
    d.ellipse((20,24,48,60),fill=(10,8,16,255));d.ellipse((26,36,31,41),fill=(255,226,90,255));d.ellipse((38,36,43,41),fill=(255,226,90,255));d.point((28,38),fill=(20,10,10,255));d.point((41,38),fill=(20,10,10,255))
    for x,y in((10,8),(18,5),(44,6),(56,10),(50,4)):d.ellipse((x-5,y-3,x+7,y+4),fill=(28,110,76,255));d.ellipse((x-4,y-4,x+4,y+1),fill=(82,178,108,255))
    DEC['mttoc']=um(rim(o))
    DEC['mtcog']=um(lumi(DEC['coggig']['fr'][0],rp('#0a1030 #1c3a7a #2c78b8 #5cc8e8 #c8fff4')));DEC['mtfog']=dict(fr=[reco(f,lambda h,s,v:(196,min(1,s*.95),min(1,v*1.1)) if v>.45 and s>.3 and (h<70 or h>340) else (h,s*.6,v*.8)) for f in DEC['fogueira']['fr']])
    # arch of roots
    o=novo(150,104);d=D_(o)
    for q,c in((0,(30,22,34)),(3,(74,52,56)),(6,(112,84,78))):
        for s in(-1,1):
            for j in range(3):
                x0=75+s*(58-j*13);P=[(75+s*(x-75)*s if 0 else 75+s*((x0-75)*s)*math.cos(t*1.45),102-(78+j*9)*math.sin(t*1.57)) for t in np.linspace(0,1,26)]
                for (x,y),w in zip(P,np.linspace(9,4,26)):w=max(1,w-q*.8);d.ellipse((x-w-q*.3,y-w,x+w-q*.5,y+w-q*.3),fill=(*c,255))
    R=R_(4)
    for _ in range(18):x=R.randint(30,120);y=R.randint(6,26);d.line((x,y,x,y+R.randint(6,24)),fill=(40,140,96,255));d.ellipse((x-3,y-3,x+4,y+2),fill=(82,178,108,255))
    DEC['mtarc']=um(rim(o))
    # hut of straw
    o=novo(132,100);d=D_(o);d.polygon([(6,99),(20,46),(48,14),(66,6),(84,14),(112,46),(126,99)],fill=(132,92,50,255));R=R_(6)
    for _ in range(620):
        x=R.randint(8,124);y=R.randint(8,92);top=np.interp(x,[6,20,48,66,84,112,126],[99,46,14,6,14,46,99])
        if y>top+1:d.line((x,y,x+(x-66)*.05,y+8),fill=(*[(178,132,74),(204,162,96),(104,70,42)][R.randint(3)],255))
    for y in(30,52,76):w=np.interp(y,[6,14,46,99],[2,18,46,60]);d.line((66-w,y,66+w,y),fill=(88,56,36,255),width=2)
    d.pieslice((48,52,84,140),180,360,fill=(14,10,18,255));d.arc((47,51,85,141),180,360,fill=(214,172,108,255),width=2);d.ellipse((58,76,62,80),fill=(255,110,40,255));d.ellipse((70,76,74,80),fill=(255,110,40,255));DEC['mtoca']=um(rim(o))
    # hammock
    o=novo(116,62);d=D_(o)
    for x in(5,106):d.rectangle((x,4,x+5,61),fill=(84,56,46,255));d.line((x,4,x,61),fill=(136,98,74,255))
    for k in range(22):
        t=k/21;P=[(10+96*u,14+math.sin(u*math.pi)*(18+t*16)) for u in np.linspace(0,1,24)];c=[(230,72,84),(250,236,200),(44,150,170),(250,196,70)][(k//3)%4];d.line(P[2:-2],fill=(*mix(c,(0,0,0),.25*t),255))
    for s,x in((1,10),(-1,106)):
        for k in range(5):d.line((x,13,x+s*9,20+k*4),fill=(226,206,170,255))
    DEC['mtred']=um(rim(o))
# ---------------- 3 hive ----------------
def colmeia(DEC):
    am=rp('#3c1e06 #6e3e0a #a86614 #dc9a24 #f8c84c #fff0a4');ce=rp('#4a2c10 #7c5220 #b08236 #dcb458 #f6dc8c #fff8d0')
    def hexa(d,cx,cy,r,c,l=None,w=1):P=[(cx+r*math.cos(math.radians(60*i-30)),cy+r*math.sin(math.radians(60*i-30))) for i in range(6)];d.polygon(P,fill=c);l and d.line(P+[P[0]],fill=l,width=w)
    def favo(w,h,seed,r=9):
        """a piece of comb standing up, with honey, grubs and empty cells"""
        R=R_(seed);o=novo(w,h);d=D_(o);dx=r*1.732;dy=r*1.5;L=[]
        for j in range(int(h/dy)+2):
            for i in range(int(w/dx)+2):
                x=i*dx+(dx/2 if j&1 else 0);y=j*dy
                if r<x<w-r and r<y<h-2 and (abs(x-w/2)/(w/2))**2.2+(max(0,(h*.55-y))/(h*.55))**2.4<.92+R.rand()*.12:L.append((x,y,R.rand()))
        for x,y,_ in L:hexa(d,x,y+3,r+3,(*am[0],255))
        for x,y,_ in L:hexa(d,x,y,r+1.5,(*ce[3],255));hexa(d,x-.6,y-.8,r+.4,(*ce[4],255))
        for x,y,q in L:
            if q<.34:hexa(d,x,y,r-2,(*am[3],255));hexa(d,x,y+1,r-4,(*am[4],255));d.line((x-3,y-3,x,y-4),fill=(*am[5],255))
            elif q<.48:hexa(d,x,y,r-2,(*am[1],255));d.ellipse((x-4,y-3,x+4,y+4),fill=(246,236,204,255));d.ellipse((x-3,y-3,x+1,y),fill=(255,255,244,255));d.point((x+1,y+1),fill=(60,30,20,255))
            else:hexa(d,x,y,r-2,(*am[0],255));hexa(d,x,y+1.5,r-3.4,(*am[1],255))
        for _ in range(max(2,w//26)):x=R.randint(10,w-10);y=int(h*.35)+R.randint(0,h//3);q=R.randint(8,24);d.line((x,y,x,y+q),fill=(*am[3],255),width=3);d.line((x-1,y,x-1,y+q),fill=(*am[5],255));d.ellipse((x-3,y+q-3,x+3,y+q+4),fill=(*am[4],255))
        return rim(o,(40,18,6))
    DEC['cmpar0']=um(favo(104,96,3));DEC['cmpar1']=um(favo(76,112,5));DEC['cmpar2']=um(favo(140,120,8,11))
    def pilar(seed,h):
        R=R_(seed);o=novo(58,h+20);b=cil(40,h,rp('#4a2608 #7c4a10 #b27a20 #dca83c #f6d070'),14);cola(o,b,9,0);d=D_(o)
        for k in range(h//22):
            y=16+k*22
            for i in range(3):hexa(d,18+i*12+(6 if k&1 else 0)-3,y+6,6,(*am[1],255),(*ce[4],255))
        for _ in range(6):x=R.randint(11,46);q=R.randint(10,h//2);d.line((x,5,x,q),fill=(*am[4],255),width=4);d.line((x-1,5,x-1,q-2),fill=(*am[5],255));d.ellipse((x-3,q-4,x+3,q+4),fill=(*am[4],255))
        d=D_(o);[d.ellipse((x,h+2,x+18,h+18),fill=(*am[2],255)) for x in(0,14,28,38)];[d.ellipse((x+2,h+2,x+14,h+10),fill=(*am[3],255)) for x in(0,14,28,38)];return rim(o,(40,18,6))
    DEC['cmpil0']=um(pilar(1,88));DEC['cmpil1']=um(pilar(4,58))
    def casulo(seed,c):
        o=novo(40,56);e=esf(34,46,rp(c));cola(o,e,3,8);d=D_(o);d.line((20,0,20,10),fill=(226,206,160,255),width=3);a=np.array(o);yy,xx=np.mgrid[0:56,0:40];m=((xx-20)/9)**2+((yy-34)/13)**2<1;a[m,:3]=(a[m,:3]*.55+np.array((70,30,20))*.45).astype(np.uint8);o=Image.fromarray(a);d=D_(o);d.ellipse((14,24,18,28),fill=(255,90,40,255));d.ellipse((22,24,26,28),fill=(255,90,40,255))
        for k in range(6):y=14+k*7;d.arc((4,y-5,36,y+6),20,160,fill=(*hx(c.split()[4]),255))
        return rim(o,(40,18,6))
    DEC['cmcas0']=um(casulo(1,'#7c5220 #b08236 #dcb458 #f6dc8c #fff8d0'));DEC['cmcas1']=um(casulo(2,'#6e3e3a #a86658 #dc9a7c #f8c8a4 #fff0d8'))
    o=novo(36,40);cola(o,esf(34,32,rp('#3a1a16 #6a3222 #9a5430 #c87c48 #eab07a'),amb=.24),1,7);d=D_(o);d.ellipse((7,4,28,13),fill=(106,50,34,255));d.ellipse((9,5,26,11),fill=(*am[4],255))
    for x,q in((10,20),(17,28),(23,17)):d.line((x,9,x,q),fill=(*am[4],255),width=4);d.ellipse((x-2,q-2,x+2,q+4),fill=(*am[4],255));d.line((x-1,9,x-1,q),fill=(*am[5],255))
    DEC['cmpot']=um(rim(o))
    def polen(r,c,seed):
        R=R_(seed);o=novo(r*2+6,r*2+6);cola(o,esf(r*2,r*2,rp(c),amb=.3),3,3);d=D_(o)
        for _ in range(r*5):a=R.rand()*6.28;q=r*(.3+.72*R.rand());x,y=r+3+math.cos(a)*q,r+3+math.sin(a)*q;d.point((x,y),fill=(*hx(c.split()[-1]),255))
        for k in range(18):a=k/18*6.283;d.point((r+3+math.cos(a)*(r+1),r+3+math.sin(a)*(r+1)),fill=(*hx(c.split()[2]),255))
        return rim(o,(50,24,6))
    DEC['cmpol0']=um(polen(13,'#9a5c10 #c8861c #eeb434 #ffd860 #fff4a8',1));DEC['cmpol1']=um(polen(9,'#8a3410 #c05a1c #ee8a34 #ffb860 #ffe4a8',2));o=junta((DEC['cmpol0']['fr'][0],0,0),(DEC['cmpol0']['fr'][0],24,4),(DEC['cmpol1']['fr'][0],11,-18));DEC['cmpol2']=um(o)
    def ovos(seed):
        R=R_(seed);P=[];e=esf(12,15,rp('#8a7a6a #c0ae94 #e8dcc0 #fff8e6'),amb=.3)
        for i in range(9):P.append((e,int(R.normal(0,12)),int(R.normal(0,5))))
        return rim(junta(*sorted(P,key=lambda p:p[2])),(60,34,14))
    DEC['cmovo0']=um(ovos(2));DEC['cmovo1']=um(ovos(5))
    def florg(c,m):
        o=novo(66,104);d=D_(o);d.line([(33,103),(30,70),(33,34)],fill=(40,84,30,255),width=6);d.line([(32,103),(29,70),(32,34)],fill=(96,160,60,255),width=2)
        for s,y in((-1,80),(1,66)):d.polygon([(31,y),(31+s*26,y-15),(31+s*14,y+5)],fill=(52,112,40,255));d.line((31,y,31+s*22,y-12),fill=(126,190,84,255))
        for w,k0,c_ in((31,0,mix(c,(0,0,0),.28)),(28,.5,c)):
            for k in range(12):a=(k+k0)/12*6.283;x,y=33+math.cos(a)*w*.76,32+math.sin(a)*w*.7;d.ellipse((x-6,y-5,x+6,y+5),fill=(*mix(c_,(0,0,0),.24),255));d.ellipse((x-5,y-5,x+5,y+4),fill=(*c_,255));d.ellipse((33+(x-33)*.6-5,32+(y-32)*.6-5,33+(x-33)*.6+5,32+(y-32)*.6+5),fill=(*c_,255))
        cola(o,esf(28,25,rp(m),amb=.3),19,20);return rim(o,(30,14,10))
    DEC['cmflo0']=um(florg((255,214,70),'#3c1e0c #5e3414 #86501e #b4782e'));DEC['cmflo1']=um(florg((246,120,170),'#8a5c10 #c0881c #f0bc3c #ffe68c'))
    def poca(seed,w,h):
        R=R_(seed);o=novo(w,h);d=D_(o);E=[(w*.5,h*.5,w*.42,h*.4)]+[(w*(.2+.6*R.rand()),h*(.3+.4*R.rand()),w*.2,h*.22) for _ in range(5)]
        for k,c in((2,am[2]),(0,am[3]),(-3,am[4])):
            for x,y,a,b in E:d.ellipse((x-a-k,y-b-k*.6,x+a+k,y+b+k*.6),fill=(*c,255))
        d.arc((w*.2,h*.2,w*.6,h*.7),190,280,fill=(*am[5],255),width=2);return ap(o)
    DEC['cmpoc0']=um(poca(1,56,30));DEC['cmpoc1']=um(poca(2,40,22))
# ---------------- 4 pharaoh ----------------
def glifos(d,x0,y0,x1,y1,c,seed,z=2,pas=(9,10)):
    """rows of little signs"""
    R=R_(seed);G=['0110 1001 1111 1001','1110 0010 0110 1000','0100 1110 0100 1110','1010 1110 1010 0100','0110 1111 0110 0110','1000 1100 1110 1111','0010 0111 1110 0100','1111 1001 1111 0000','0100 1010 0100 0100','1001 0110 0110 1001']
    for y in range(y0,y1-7,pas[1]):
        for x in range(x0,x1-7,pas[0]):
            for j,r in enumerate(G[R.randint(len(G))].split()):
                for i,b in enumerate(r):
                    if b=='1':d.rectangle((x+i*z,y+j*z,x+i*z+z-1,y+j*z+z-1),fill=(*c,255))
def olhoh(d,x,y,s,c):
    d.arc((x-10*s,y-7*s,x+10*s,y+9*s),200,340,fill=(*c,255),width=max(2,int(2*s)));d.arc((x-10*s,y-9*s,x+10*s,y+6*s),20,160,fill=(*c,255),width=max(1,int(1.5*s)));d.ellipse((x-3*s,y-3*s,x+3*s,y+3*s),fill=(*c,255));d.arc((x-11*s,y-14*s,x+10*s,y+1*s),205,335,fill=(*c,255),width=max(2,int(2*s)));d.line((x-1*s,y+6*s,x-3*s,y+14*s),fill=(*c,255),width=max(1,int(1.6*s)));d.arc((x,y+3*s,x+12*s,y+14*s),20,190,fill=(*c,255),width=max(1,int(1.6*s)))
def farao(DEC):
    ar=rp('#3c2618 #6e4a2a #a07442 #cca264 #ecd094 #fff2cc');ou=rp('#4a2a08 #8a5410 #c8881c #f4bc38 #ffe484 #fffbe0');az=(24,104,168);vm=(186,52,40);tq=(40,176,168)
    def coluna(h,q=False):
        o=novo(64,h+34);b=cil(36,h,ar,12);b=faixa(b,18,24,az);b=faixa(b,24,27,vm);b=faixa(b,h-16,h-10,tq);d=D_(b);glifos(d,8,32,32,h-16,ar[1],h,2,(11,11));cola(o,b,14,20);d=D_(o)
        if q:
            a=np.array(o);yy,xx=np.mgrid[0:a.shape[0],0:64];a[yy<26+np.abs((xx%17)-8)*1.1+(xx>34)*9]=0;o=Image.fromarray(a)
        else:
            d.polygon([(2,4),(62,4),(50,26),(14,26)],fill=(*ar[2],255));d.polygon([(2,4),(34,4),(32,26),(14,26)],fill=(*ar[3],255))
            for k in range(6):x=6+k*10;d.polygon([(x,5),(x+5,5),(32+(x-32)*.5,25)],fill=(*(az if k&1 else vm),255))
            d.ellipse((2,0,62,9),fill=(*ar[4],255));d.arc((2,0,62,9),150,330,fill=(*ar[5],255))
        d=D_(o);y=o.size[1]-12;d.rectangle((9,y,55,y+11),fill=(*ar[2],255));d.rectangle((9,y,30,y+11),fill=(*ar[3],255));d.line((9,y,55,y),fill=(*ar[5],255));return rim(o)
    DEC['picol0']=um(coluna(92));DEC['picol1']=um(coluna(52,True))
    o=novo(44,140);d=D_(o);d.polygon([(10,128),(14,22),(22,6),(22,128)],fill=(*ar[3],255));d.polygon([(34,128),(30,22),(22,6),(22,128)],fill=(*ar[1],255));d.polygon([(14,22),(22,4),(22,24)],fill=(*ou[4],255));d.polygon([(30,22),(22,4),(22,24)],fill=(*ou[2],255));glifos(d,14,32,24,124,ar[1],3,1,(8,9));glifos(d,24,32,33,124,ar[0],4,1,(8,9));d.rectangle((5,128,39,139),fill=(*ar[2],255));d.line((5,128,39,128),fill=(*ar[5],255));DEC['piobe']=um(rim(o))
    im=dcss.raw('anubis_guard');im=dcss.unshadow(im,.35);im=im.crop(im.getbbox());e=dcss.grow(lumi(im,rp('#0c0a18 #1e1a34 #38305a #a8782a #f4c44c #fff0b0')),2);o=novo(84,e.size[1]+20);d=D_(o);y=e.size[1]+2;d.rectangle((6,y,77,y+17),fill=(*ar[2],255));d.rectangle((6,y,40,y+17),fill=(*ar[3],255));d.line((6,y,77,y),fill=(*ar[5],255));glifos(d,12,y+4,76,y+16,ar[0],9,2,(11,9));cola(o,e,(84-e.size[0])//2,4);DEC['pianu']=um(rim(o))
    pg=rp('#08060e #181426 #2e2844 #5a4c70 #caa040 #ffe896');DEC['pigat']=um(dgn('statues/statue_cat',2,pg));DEC['pisar0']=um(dgn('vaults/sarcophagus_sealed',3,None,.35,False))
    e=DEC['pisar0']['fr'][0].copy();d=D_(e);w,h=e.size;d.rounded_rectangle((w*.2,h*.12,w*.8,h*.88),8,fill=(14,8,16,255));m=(206,188,150)
    d.ellipse((w*.34,h*.18,w*.66,h*.38),fill=(*m,255));d.rounded_rectangle((w*.3,h*.36,w*.7,h*.84),5,fill=(*mix(m,(0,0,0),.14),255))
    for k in range(12):y=h*(.2+.055*k);d.line((w*.3,y,w*.7,y+3),fill=(130,108,78,255))
    d.ellipse((w*.4,h*.25,w*.46,h*.29),fill=(90,255,150,255));d.ellipse((w*.54,h*.25,w*.6,h*.29),fill=(90,255,150,255));DEC['pisar1']=um(e)
    DEC['piour0']=um(monte(72,46,3));DEC['piour1']=um(monte(44,28,6,1))
    def canopo(c,t):
        o=novo(28,48);cola(o,esf(26,32,rp('#4a3422 #8a6a44 #c0a070 #e6d0a0 #fff6dc')),1,15);d=D_(o);d.rectangle((2,27,25,30),fill=(*c,255));d.rectangle((2,33,25,34),fill=(*vm,255))
        if t==0:d.polygon([(7,16),(9,2),(13,9),(16,9),(20,2),(21,16)],fill=(36,30,54,255));d.polygon([(12,10),(18,10),(23,16),(13,17)],fill=(36,30,54,255))
        elif t==1:cola(o,esf(16,15,rp('#5a3a22 #9a6c40 #cc9c64 #f0cc94')),6,3);d=D_(o);d.polygon([(5,18),(6,5),(10,3),(8,18)],fill=(*az,255));d.polygon([(23,18),(22,5),(18,3),(20,18)],fill=(*az,255))
        else:cola(o,esf(16,15,rp('#4a2c18 #7c5230 #ac7c4c #d8ac78')),6,3);d=D_(o);d.polygon([(13,9),(24,11),(13,14)],fill=(226,170,60,255))
        for x in(11,17):d.point((x,9),fill=(20,10,16,255))
        return rim(o)
    for k,c in enumerate((az,tq,vm)):DEC['pivas%d'%k]=um(canopo(c,k))
    def parede(w,h,k):
        """piece of painted wall"""
        o=novo(w,h);R=R_(30+k);d=D_(o)
        for j,y in enumerate(range(8,h,16)):
            for x in range(-(j&1)*14,w,28):
                c=mix(ar[3],ar[2],R.rand()*.7);d.rectangle((x,y,x+27,y+15),fill=(*ar[1],255));d.rectangle((x,y,x+26,y+14),fill=(*c,255));d.line((x,y,x+26,y),fill=(*ar[4],255))
        d.rectangle((6,18,w-7,h-10),fill=(*mix(ar[4],ar[3],.35),255));d.rectangle((6,18,w-7,24),fill=(*az,255));d.rectangle((6,h-16,w-7,h-10),fill=(*vm,255))
        for x in range(8,w-10,6):d.point((x,21),fill=(*ou[4],255));d.point((x+1,h-13),fill=(*ou[4],255))
        cx=w//2
        if k==0:olhoh(d,cx,52,1.7,(26,40,84))
        elif k==1:
            d.ellipse((cx-13,30,cx+13,54),fill=(*ou[3],255));d.ellipse((cx-9,33,cx+6,47),fill=(*ou[4],255))
            for s in(-1,1):
                for j in range(3):d.polygon([(cx+s*12,38+j*5),(cx+s*(52-j*9),30+j*9),(cx+s*(46-j*9),40+j*9),(cx+s*12,44+j*5)],fill=(*[az,tq,vm][j],255))
        else:
            for i,(c,f) in enumerate(((az,1),(vm,-1),(tq,1))):
                x=24+i*(w-48)//2;d.ellipse((x-5,28,x+5,38),fill=(150,84,48,255));d.polygon([(x-7,27),(x+6,27),(x+5,36),(x-8,38)],fill=(28,28,54,255));d.polygon([(x-8,40),(x+8,40),(x+4,56),(x-4,56)],fill=(150,84,48,255));d.polygon([(x-7,56),(x+7,56),(x+9,68),(x-9,68)],fill=(*c,255));d.line((x+f*8,42,x+f*15,34),fill=(150,84,48,255),width=3);d.line((x+f*15,26,x+f*15,70),fill=(*ou[3],255),width=2)
                for q in(-4,4):d.line((x+q,68,x+q,77),fill=(150,84,48,255),width=3)
        d.rectangle((0,0,w-1,8),fill=(*ar[3],255));d.line((0,0,w-1,0),fill=(*ar[5],255));d.line((0,8,w-1,8),fill=(*ar[1],255));a=np.array(o);lim=3+np.cumsum(R.randint(-2,3,w)).clip(-3,16);yy,xx=np.mgrid[0:h,0:w];lat=np.minimum(xx,w-1-xx)
        if k:a[(yy<lim[None]+(16-np.minimum(16,lat)))]=0
        return rim(Image.fromarray(a))
    for k in range(3):DEC['pipar%d'%k]=um(parede(132,96,k))
    im=dcss.unshadow(dcss.raw('sphinx'),.35);im=im.crop(im.getbbox());e=dcss.grow(lumi(im,ar),2);o=novo(e.size[0]+14,e.size[1]+14);d=D_(o);y=e.size[1]-6;d.rectangle((2,y,o.size[0]-3,y+18),fill=(*ar[2],255));d.line((2,y,o.size[0]-3,y),fill=(*ar[5],255));cola(o,e,7,0);DEC['piesf']=um(rim(o))
    o=novo(30,78);d=D_(o);d.line((14,20,14,74),fill=(*ou[1],255),width=4);d.line((13,20,13,74),fill=(*ou[4],255));d.polygon([(4,14),(25,14),(19,26),(10,26)],fill=(*ou[2],255));d.polygon([(4,14),(14,14),(13,26),(10,26)],fill=(*ou[4],255));d.ellipse((6,70,23,77),fill=(*ou[1],255));B=rim(o);DEC['pitoc']=dict(fr=[chama(B,15,13,k) for k in range(4)])
    o=novo(50,38);d=D_(o);cola(o,esf(30,32,rp('#0a3a4a #10707c #1ea8a4 #60dcc8 #d0fff0')),10,3);d=D_(o);d.line((25,10,25,34),fill=(8,50,64,255));d.ellipse((17,1,33,12),fill=(14,92,104,255))
    for s in(-1,1):
        for q in(0,1,2):d.line([(25+s*13,14+q*7),(25+s*21,10+q*8),(25+s*23,15+q*8)],fill=(*ou[3],255),width=2)
    DEC['piesc']=um(rim(o))
def chama(b,x,y,k,c=((214,60,20),(255,150,40),(255,226,120),(255,255,230)),z=1.):
    """adds a flame to a torch: 4 frames"""
    R=R_(40+k);o=novo(b.size[0]+8,b.size[1]+18);cola(o,b,4,18);d=D_(o);cx=x+4;cy=y+18
    for j,(w,h) in enumerate(((9,24),(7,18),(5,12),(3,7))):w*=z;h=h*z+R.randint(-3,4);q=R.randint(-3,4)*(1-j*.2);d.polygon([(cx-w,cy),(cx-w*.8,cy-h*.4),(cx+q,cy-h),(cx+w*.8,cy-h*.45),(cx+w,cy)],fill=(*c[j],255));d.ellipse((cx-w,cy-w*.9,cx+w,cy+w*.5),fill=(*c[j],255))
    return o
# ---------------- 5 under the sea ----------------
def submerso(DEC,g):
    mr=rp('#06202e #0e4250 #1c6a70 #3a9a90 #84ccb4 #dcfae0')
    def coral(seed,c,w=56,h=60,n=5,gr=5.):
        R=R_(seed);o=novo(w,h);r=rp(c);S_=[]
        def ramo(x,y,a,q,p):
            L=h*.2*(.75+.5*R.rand())*(.86**p);x1=x+math.cos(a)*L;y1=y+math.sin(a)*L;S_.append((x,y,x1,y1,q))
            if p<n and q>1.1:
                for s in((-1,1) if R.rand()>.16 else (0,)):ramo(x1,y1,a+s*(.34+.3*R.rand()),q*.8,p+1)
        for k in(-1,0,1):ramo(w/2+k*6,h-3,-1.57+k*.5,gr,0)
        for lv,(m,e) in enumerate(((0,1.2),(2,0),(3,-.9))):
            d=D_(o)
            for x,y,x1,y1,q in S_:
                for k in range(12):t=k/11;X=x+(x1-x)*t-(lv==2)*.9;Y=y+(y1-y)*t-(lv==2)*.9;z=max(.5,q*.62+e-(t*.14*q));d.ellipse((X-z,Y-z,X+z,Y+z),fill=(*r[m],255))
        d=D_(o)
        for x,y,x1,y1,q in S_:
            if q<gr*.62:d.point((x1,y1),fill=(*r[4],255))
        return rim(o,(8,16,34))
    DEC['mrcor0']=um(coral(1,'#4a1030 #8c1c4a #d8386a #f8789a #ffd0d8'));DEC['mrcor1']=um(coral(4,'#5a2408 #a04414 #e87a28 #ffb45c #fff0c0',50,48));DEC['mrcor2']=um(coral(9,'#2a144e #50288a #8a50cc #c090f4 #f0dcff',60,66))
    def tubos(seed,c):
        R=R_(seed);P=[];r=rp(c)
        for k in range(6):
            h=R.randint(18,42);w=R.randint(10,15);b=cil(w,h,r,6);D_(b).ellipse((2,1,w-3,5),fill=(*r[0],255));P.append((b,int((k-2.5)*9+R.randint(-2,3)),R.randint(0,8)))
        return rim(junta(*sorted(P,key=lambda p:p[2])),(8,16,34))
    DEC['mrtub0']=um(tubos(2,'#5a4a08 #8c7a14 #d0bc34 #f4e878 #fffcd0'));DEC['mrtub1']=um(tubos(5,'#0a3a5a #14648c #2c9cc8 #7cd4f0 #e0fbff'))
    def alga(seed,w,h,c):
        R=R_(seed);o=novo(w,h);r=rp(c)
        for i in range(4):
            x0=w*(.24+.17*i);f=R.rand()*6;H=h*(.68+.3*R.rand());P=[(x0+math.sin(f+t*5)*4*t,h-2-H*t) for t in np.linspace(0,1,24)];d=D_(o);d.line(P,fill=(*r[1],255),width=4);d.line([(x-1,y) for x,y in P],fill=(*r[2],255),width=2)
            for k in range(3,23,2):
                x,y=P[k];s=1 if k%4==1 else -1;L=10*(1-k/34);d.polygon([(x,y),(x+s*L,y-7),(x+s*L*.5,y+2)],fill=(*r[3 if s>0 else 2],255));d.line((x,y,x+s*L*.8,y-5),fill=(*r[4],255))
        return rim(o,(6,20,34))
    DEC['mralg0']=um(alga(1,40,104,'#0a2a20 #14543a #248a50 #50ba68 #b0f08c'));DEC['mralg1']=um(alga(3,36,78,'#2a200a #5a4414 #927424 #c8a83c #f4e07c'));DEC['mralg2']=um(alga(6,42,92,'#0a2434 #104c5c #1c8484 #50bca8 #b0f4d8'))
    for a,b in(('col1','mrcol0'),('col3','mrcol1'),('col5','mrcol2'),('arcog','mrarc')):
        if a in DEC:DEC[b]=um(lumi(DEC[a]['fr'][0],mr))
    DEC['mrest']=um(dgn('statues/statue_mermaid',2,mr))
    def concha(p):
        o=novo(50,40);d=D_(o);r=rp('#5a2a4a #94507a #d08cb0 #f4c4d8 #fff4f8');d.pieslice((2,2,47,54),180,360,fill=(*r[1],255))
        for k in range(9):a=math.pi+k/8*math.pi;d.line((24,30,24+math.cos(a)*22,30+math.sin(a)*26),fill=(*r[3],255),width=3);d.line((25,30,25+math.cos(a)*22,30+math.sin(a)*26),fill=(*r[2],255))
        d.ellipse((2,22,47,38),fill=(*r[0],255));d.ellipse((5,23,44,34),fill=(*r[2],255))
        if p:cola(o,esf(15,15,rp('#8a90b0 #c0c8e0 #eef4ff #ffffff'),amb=.4),17,19)
        return rim(o,(8,16,34))
    DEC['mrcon0']=um(concha(1));DEC['mrcon1']=um(lumi(concha(0),rp('#1a2a4a #2c5a7a #4c94a8 #90d0d0 #f0fff8')))
    o=novo(48,42);r=rp('#5a1420 #a02c34 #e05a4c #ff9a78 #ffe0c0');d=D_(o);R=R_(4)
    cola(o,cil(26,16,rp('#3a1428 #6a2440 #a04060 #d07890')),11,18);d=D_(o)
    for k in range(22):a=-2.9+k/21*2.7;L=R.randint(12,19);x=24+math.cos(a)*6;y=22+math.sin(a)*3;X=x+math.cos(a)*L;Y=y+math.sin(a)*L;d.line((x,y,X,Y),fill=(*r[1],255),width=4);d.line((x,y,X,Y),fill=(*r[2],255),width=2);d.ellipse((X-2,Y-2,X+2,Y+2),fill=(*r[4],255))
    DEC['mrane']=um(rim(o,(8,16,34)));DEC['mrbal']=um(costela(152,84,mr,7,3))
    if 'ancora' in DEC:DEC['mranc']=um(lumi(DEC['ancora']['fr'][0],rp('#0a1420 #1c3444 #38606c #70989c #b8d4cc')))
    nav='r_nav' if 'r_nav' in DEC else 'ca_nav'
    DEC['mrnav']=um(lumi(DEC[nav]['fr'][0],rp('#041018 #0c2c3c #1a5260 #387c80 #74acA0 #c8e8cc')))
    ch=dcss.grow(ap(cut(LR+'Objects/Furniture/Chest.png',(64,64,96,96))),1.5);o=novo(60,62);cola(o,lumi(ch,rp('#0a1a24 #1e4450 #3c7474 #7caa94 #d8e8b0')),(60-ch.size[0])//2,22);m_=monte(42,24,8,2);cola(o,m_,9,6);cola(o,lumi(ch.crop((0,10,ch.size[0],ch.size[1])),rp('#0a1a24 #1e4450 #3c7474 #7caa94 #d8e8b0')),(60-ch.size[0])//2,32);DEC['mrbau']=um(ap(o))
    def agua(f,c):
        o=novo(42,64);d=D_(o);q=[0,1,2,1][f];r=rp(c);e=esf(34-q*2,28+q*2,r,amb=.3);e=e.crop((0,0,e.size[0],20+q));cola(o,e,4+q,4);d=D_(o)
        for k in range(5):x=9+k*6;P=[(x+math.sin(t*6+k+f*1.57)*2.6,22+q+t*(26+k%2*9)) for t in np.linspace(0,1,12)];d.line(P,fill=(*r[2],230),width=2);d.point(P[-1],fill=(*r[4],255))
        d.arc((9,8,24,20),180,280,fill=(255,255,255,255));return o
    for k,c in enumerate(('#2a3a8a #4a6ad0 #7aa4f4 #b0dcff #f0ffff','#6a1a6a #a83ca0 #e874cc #ffb4e8 #fff0ff')):DEC['mragu%d'%k]=dict(fr=[agua(f,c) for f in range(4)])
    for a,b in(('estrela0','mrsea0'),('estrela1','mrsea1'),('concha0','mrsea2'),('concha1','mrsea3')):DEC[b]=um(DEC[a]['fr'][0])
# ---------------- 6 castle of the blood moon ----------------
def castelo(DEC):
    pd=rp('#0c0814 #1a1426 #2a2238 #3e3450 #5a4e70 #8a7ea4');ou=(206,158,70);V=(150,20,40)
    F=LR+'Objects/Furniture/'
    def par(seed):
        """wall of dark stone with a wooden base"""
        o=novo(MW,MH,(*pd[1],255));d=D_(o);R=R_(seed)
        for j,y in enumerate(range(9,72,12)):
            for x in range(-(j&1)*12,MW,24):c=mix(pd[2],pd[3],R.rand()*.6);d.rectangle((x,y,x+22,y+10),fill=(*c,255));d.line((x,y,x+22,y),fill=(*mix(c,pd[5],.28),255));d.line((x,y+10,x+22,y+10),fill=(*pd[1],255))
        d.rectangle((0,72,MW,MH),fill=(44,20,30,255));d.line((0,72,MW,72),fill=(112,62,62,255));d.line((0,75,MW,75),fill=(24,10,18,255))
        for x in range(4,MW,24):d.rectangle((x,79,x+18,MH-4),fill=(58,28,38,255));d.line((x,79,x+18,79),fill=(26,10,20,255));d.line((x,79,x,MH-4),fill=(26,10,20,255));d.line((x+18,79,x+18,MH-4),fill=(98,54,58,255));d.line((x,MH-4,x+18,MH-4),fill=(98,54,58,255))
        return o
    def mold(o):
        d=D_(o);d.rectangle((0,0,MW-1,8),fill=(*pd[3],255));d.line((0,0,MW-1,0),fill=(*pd[5],255));d.line((0,8,MW-1,8),fill=(*pd[0],255));d.rectangle((0,8,1,MH-1),fill=(*pd[1],255));d.rectangle((MW-2,8,MW-1,MH-1),fill=(*pd[1],255));s=novo(MW,MH);q=D_(s)
        for i in range(16):q.line((2,9+i,MW-3,9+i),fill=(6,2,16,int(110*(1-i/16))))
        o.alpha_composite(s);return o
    def vitral(o,cx,cs,w=34,h=74):
        d=D_(o);y0,y1=14,14+h;d.pieslice((cx-w//2-3,y0-3,cx+w//2+3,y0+w+3),180,360,fill=(*pd[4],255));d.rectangle((cx-w//2-3,y0+w//2,cx+w//2+3,y1+3),fill=(*pd[4],255));m=novo(*o.size);e=D_(m);e.pieslice((cx-w//2,y0,cx+w//2,y0+w),180,360,fill=(255,255,255,255));e.rectangle((cx-w//2,y0+w//2,cx+w//2,y1),fill=(255,255,255,255));t=novo(*o.size);e=D_(t);R=R_(cx)
        for y in range(y0,y1+2,9):
            for x in range(cx-w//2-4,cx+w//2+4,9):c=cs[R.randint(len(cs))];k=R.rand()*.35;e.polygon([(x,y),(x+9,y+R.randint(-2,3)),(x+9,y+9),(x+R.randint(-2,3),y+9)],fill=(*mix(c,(255,255,255),k),255),outline=(20,10,24,255))
        e.ellipse((cx-9,y0+14,cx+9,y0+32),fill=(255,214,170,255),outline=(20,10,24,255));e.ellipse((cx-6,y0+17,cx+6,y0+29),fill=(232,40,50,255));e.line((cx,y0,cx,y0+14),fill=(20,10,24,255));e.line((cx,y0+32,cx,y1),fill=(20,10,24,255));e.line((cx-w//2,y0+46,cx+w//2,y0+46),fill=(20,10,24,255));a=np.array(t);a[np.array(m)[...,3]==0]=0;o.alpha_composite(Image.fromarray(a));return o
    ve=((170,20,44),(220,60,50),(90,20,80),(240,150,60),(60,30,110));az=((40,70,170),(90,40,150),(60,140,200),(170,30,60),(230,170,70))
    def cort(o,x0,x1,y1=92):
        d=D_(o)
        for x in range(x0,x1):k=(math.sin((x-x0)*.9)+1)/2;d.line((x,12,x,y1-(x%5==0)*2),fill=(*mix((84,8,26),(190,30,52),k),255))
        d.rectangle((x0-2,10,x1+1,14),fill=(*ou,255));d.line((x0-2,10,x1+1,10),fill=(255,230,150,255));return o
    o=par(1);vitral(o,46,ve);vitral(o,130,az);cort(o,10,24);cort(o,66,76);cort(o,100,110);cort(o,152,166);DEC['csw0']=um(mold(o))
    def quadro(o,b,x,y):
        q=ap(cut(LR+'Objects/Wall Items/Paintings, Portraits.png',b));q=tom(q,(.8,.66,.74));cola(o,q,x,y)
    o=par(2);d=D_(o);R=R_(2)
    def retrato(x,y,w,h,c):
        d.rectangle((x-3,y-3,x+w+3,y+h+3),fill=(96,62,20,255));d.rectangle((x-2,y-2,x+w+2,y+h+2),fill=(*ou,255));d.rectangle((x,y,x+w,y+h),fill=(30,16,30,255));cx=x+w//2;d.polygon([(x+3,y+h),(cx-6,y+h*.58),(cx+6,y+h*.58),(x+w-3,y+h)],fill=(*c,255));d.polygon([(cx-6,y+h*.6),(cx,y+h*.8),(cx+6,y+h*.6)],fill=(236,230,236,255));d.ellipse((cx-6,y+h*.2,cx+6,y+h*.62),fill=(214,206,222,255));d.pieslice((cx-7,y+h*.14,cx+7,y+h*.52),180,360,fill=(20,14,28,255));d.point((cx-3,y+h*.42),fill=(230,20,30,255));d.point((cx+3,y+h*.42),fill=(230,20,30,255))
    retrato(16,20,28,38,(120,20,40));retrato(74,16,30,44,(40,30,70));retrato(134,20,28,38,(110,90,40))
    for x in(58,118):d.rectangle((x-1,40,x+3,50),fill=(*ou,255));d.ellipse((x-4,46,x+6,52),fill=(96,62,20,255));d.rectangle((x,32,x+2,41),fill=(240,232,214,255));d.polygon([(x-2,32),(x+1,23),(x+4,32)],fill=(255,190,80,255));d.point((x+1,29),fill=(255,255,220,255))
    DEC['csw1']=um(mold(o))
    o=par(3);lv=ap(cut(F+'Fireplace.png',(0,0,96,96)));d=D_(o);b=MH-1;d.rectangle((48,34,128,b),fill=(*pd[2],255));d.rectangle((44,28,132,38),fill=(*pd[4],255));d.line((44,28,132,28),fill=(*pd[5],255));d.rectangle((58,50,118,b),fill=(14,6,14,255));d.arc((58,40,118,64),180,360,fill=(*pd[5],255),width=2)
    for c,k in(((170,30,20),1.),((240,100,30),.74),((255,200,80),.48),((255,250,210),.22)):
        for j in range(5):x=70+j*9;h=(34+7*((j*7)%3))*k;d.polygon([(x-7*k-1,b-4),(x+R.randint(-2,3),b-6-h),(x+7*k+1,b-4)],fill=(*c,255))
    d.rectangle((62,b-5,114,b-1),fill=(60,30,24,255));d.polygon([(70,22),(88,8),(106,22),(88,28)],fill=(60,16,28,255));d.ellipse((80,12,96,26),fill=(206,200,214,255));d.rectangle((83,20,87,25),fill=(20,10,20,255));d.rectangle((90,20,94,25),fill=(20,10,20,255));DEC['csw2']=um(mold(o))
    o=par(4);d=D_(o);d.rectangle((6,14,169,b),fill=(50,24,24,255));R=R_(7)
    for j in range(5):
        y=18+j*17;d.rectangle((9,y,166,y+14),fill=(18,8,14,255));x=11
        while x<162:
            w=R.randint(4,8);h=R.randint(9,14);c=[(130,26,40),(40,54,100),(94,74,40),(54,90,70),(90,40,90),(150,120,70)][R.randint(6)]
            if R.rand()>.09:d.rectangle((x,y+14-h,x+w-1,y+14),fill=(*mix(c,(0,0,0),.2),255));d.line((x,y+14-h,x,y+14),fill=(*mix(c,(255,255,255),.3),255));d.line((x+1,y+17-h,x+w-2,y+17-h),fill=(*ou,255))
            x+=w
        d.line((7,y+15,168,y+15),fill=(110,64,48,255))
    DEC['csw3']=um(mold(o))
    o=par(5);cort(o,8,46,100);cort(o,130,168,100);vitral(o,88,ve,48,78);DEC['csw4']=um(mold(o))
    w=14;v=novo(w,246);d=D_(v);d.rectangle((0,0,w-1,150),fill=(*pd[3],255));d.line((1,0,1,150),fill=(*pd[5],255));d.rectangle((0,150,w-1,245),fill=(*pd[2],255))
    for y in range(154,245,14):d.line((0,y,w-1,y),fill=(*pd[0],255));d.line((0,y+1,w-1,y+1),fill=(*pd[4],255))
    d.line((0,0,0,245),fill=(*pd[0],255));d.line((w-1,0,w-1,245),fill=(*pd[0],255));d.line((0,150,w-1,150),fill=(*pd[0],255));DEC['cswl']=um(v)
    def caixao(ab):
        o=novo(46,92);d=D_(o);P=lambda k,dx=0:[(23+dx-12*k,6+(1-k)*8),(23+dx+12*k,6+(1-k)*8),(23+dx+20*k,28),(23+dx+13*k,86-(1-k)*8),(23+dx-13*k,86-(1-k)*8),(23+dx-20*k,28)];d.polygon([(a+2,b_+4) for a,b_ in P(1)],fill=(20,8,16,255));d.polygon(P(1),fill=(70,30,34,255));d.polygon(P(.86),fill=(104,48,44,255))
        if ab:
            d.polygon(P(.8),fill=(96,8,24,255));d.polygon(P(.62),fill=(160,24,44,255))
            for y in range(20,80,9):d.line((14,y,32,y+3),fill=(120,12,32,255))
        else:
            for y in(20,44,66):d.line((8,y,38,y),fill=(72,30,32,255))
            d.rectangle((21,26,25,56),fill=(*ou,255));d.rectangle((14,34,32,38),fill=(*ou,255));d.line((21,26,21,56),fill=(255,236,170,255))
        return rim(o)
    DEC['cscai0']=um(caixao(0));DEC['cscai1']=um(caixao(1))
    o=novo(132,66);d=D_(o);d.rectangle((8,44,14,64),fill=(40,18,22,255));d.rectangle((118,44,124,64),fill=(40,18,22,255));d.rounded_rectangle((2,14,129,46),4,fill=(58,26,30,255));d.rounded_rectangle((2,12,129,38),4,fill=(96,46,44,255));d.rectangle((20,12,111,50),fill=(150,20,40,255));d.rectangle((20,46,111,50),fill=(96,8,26,255));d.line((20,12,20,50),fill=(*ou,255));d.line((111,12,111,50),fill=(*ou,255))
    for x in(30,56,82,102):
        d.ellipse((x-8,24,x+8,33),fill=(206,206,220,255));d.ellipse((x-5,26,x+5,31),fill=(120,20,30,255));d.rectangle((x+10,14,x+13,22),fill=(*ou,255));d.ellipse((x+8,9,x+15,16),fill=(*ou,255));d.ellipse((x+9,10,x+14,13),fill=(140,10,26,255))
    for x in(44,70,94):d.rectangle((x-1,6,x+1,18),fill=(240,232,214,255));d.polygon([(x-2,6),(x,-1),(x+2,6)],fill=(255,200,90,255))
    DEC['csmes']=um(rim(o))
    o=novo(112,118);d=D_(o);d.rectangle((6,56,105,116),fill=(58,26,32,255));d.rectangle((6,56,105,60),fill=(120,62,56,255));d.rectangle((16,80,95,88),fill=(240,234,220,255))
    for x in range(18,95,5):d.line((x,80,x,88),fill=(90,80,86,255));d.rectangle((x+2,80,x+3,84),fill=(20,12,20,255))
    d.rectangle((12,88,99,92),fill=(96,46,44,255))
    for i in range(13):
        h=52-abs(i-6)*5.5;x=10+i*7;b_=cil(7,int(h),rp('#3a3244 #6a6078 #a49ab0 #dcd4e4 #ffffff'),3);cola(o,b_,x,58-int(h));D_(o).rectangle((x+2,50,x+4,54),fill=(20,12,24,255))
    d=D_(o);d.rectangle((20,98,91,112),fill=(40,16,24,255));d.ellipse((46,98,66,112),fill=(*ou,255));DEC['csorg']=um(rim(o))
    o=novo(44,84);d=D_(o);m=rp('#1a1a2a #3a3c54 #6a6e8c #a8aec8 #f0f4ff');d.rectangle((8,76,35,83),fill=(*pd[3],255));d.line((8,76,35,76),fill=(*pd[5],255))
    for x in(13,24):cola(o,cil(8,26,m,4),x,49)
    cola(o,esf(28,34,m,amb=.2),8,22);cola(o,esf(15,18,m,amb=.24),14,5);d=D_(o);d.rectangle((16,13,27,15),fill=(200,20,30,255));d.polygon([(21,6),(17,-2),(28,1)],fill=(190,26,44,255))
    for x in(4,31):cola(o,esf(11,14,m),x,24);cola(o,cil(6,16,m,3),x+2,36)
    d=D_(o);d.line((40,4,40,80),fill=(110,70,54,255),width=2);d.polygon([(37,14),(40,0),(43,14)],fill=(*m[4],255));DEC['csarm']=um(rim(o))
    cd=ap(cut(F+'Lighting, Floor.png',(64,0,96,64)));DEC['cscan']=um(dcss.grow(cd,1.5));DEC['csesp']=um(tom(ap(cut(F+'Mirror, Standing.png',(0,0,48,64))),(.9,.7,.8)))
    DEC['csrel']=um(tom(ap(cut(F+'Clock, Grandfather.png',(0,0,32,96))),(.7,.56,.62)));DEC['csgar']=um(dgn('statues/statue_imp',2,pd));DEC['csdem']=um(dgn('statues/statue_demonic_bust',2,pd));DEC['csfon']=um(dgn('blood_fountain',3,None))
    c=ap(cut(F+'Beds/Beds, Double C.png',(0,192,64,254)));cb=ap(cut(F+'Beds/Beds, Double Headboards.png',(0,0,66,32)));o=novo(84,112);d=D_(o)
    for x in(3,75):d.rectangle((x,8,x+5,60),fill=(52,24,30,255));d.line((x,8,x,60),fill=(112,62,58,255))
    cola(o,cb,(84-cb.size[0])//2,28);cola(o,tom(c,(.94,.6,.8)),10,44);d=D_(o)
    for x in(3,75):d.rectangle((x,10,x+5,110),fill=(66,30,36,255));d.line((x,10,x,110),fill=(132,76,66,255));d.ellipse((x-1,2,x+6,9),fill=(*ou,255))
    for x0,s in((9,1),(74,-1)):
        for k in range(12):d.line((x0+s*k,12,x0+s*(k*.45),12+46-k),fill=(*mix((84,8,26),(190,30,52),(math.sin(k*1.1)+1)/2),255))
    for x in range(3,81):d.line((x,10,x,17+abs((x%14)-7)*.7),fill=(*mix((84,8,26),(180,26,48),(math.sin(x*.9)+1)/2),255))
    d.line((3,10,80,10),fill=(*ou,255));DEC['cscam']=um(rim(o))
    t=LR+'Objects/Furniture/Thrones.png';DEC['cstro']=um(reco(dcss.grow(ap(cut(F+'Seating/Thrones.png',(0,0,32,64))),1.5),lambda h,s,v:(350,min(1,s+.2),v*.86)))
    o=novo(150,90);d=D_(o);d.rectangle((2,2,147,87),fill=(108,12,34,255));d.rectangle((2,2,147,87),outline=(*ou,255),width=2);d.rectangle((9,9,140,80),outline=(*ou,255));d.polygon([(74,14),(126,45),(74,76),(22,45)],outline=(*ou,255),fill=(138,20,44,255));d.ellipse((58,31,90,59),outline=(*ou,255),fill=(92,8,28,255));d.polygon([(74,36),(82,45),(74,54),(66,45)],fill=(*ou,255))
    for x in range(4,147,4):d.line((x,87,x,90),fill=(*ou,255));d.line((x,0,x,2),fill=(*ou,255))
    DEC['cstap']=um(o)
    o=novo(96,96);d=D_(o);d.ellipse((1,1,94,94),fill=(60,10,40,255),outline=(*ou,255),width=2);d.ellipse((12,12,83,83),outline=(*ou,255))
    for k in range(8):a=k/8*6.283;d.polygon([(48+math.cos(a)*34,48+math.sin(a)*34),(48+math.cos(a+.3)*14,48+math.sin(a+.3)*14),(48+math.cos(a-.3)*14,48+math.sin(a-.3)*14)],fill=(170,24,50,255))
    d.ellipse((40,40,56,56),fill=(*ou,255));DEC['cstap1']=um(o)
# ---------------- 7 last station ----------------
def estacao(DEC):
    from build_cenas import neon,vend,FT
    from PIL import ImageFont
    fo=lambda z:ImageFont.truetype(FT,z)
    mt=rp('#14161e #2c3040 #4c5266 #7c849c #b4bccc #f0f4fa');am=(244,196,40)
    def placa(t,w,h,bg,fg,z):
        o=novo(w,h);d=D_(o);d.rectangle((0,0,w-1,h-1),fill=(20,22,30,255));d.rectangle((1,1,w-2,h-2),fill=(*bg,255));d.line((1,1,w-2,1),fill=(*mix(bg,(255,255,255),.4),255));m=novo(w,h);ImageDraw.Draw(m).text((w/2,h/2+.5),t,font=fo(z),fill=(*fg,255),anchor='mm');a=np.array(m);a[...,3]=np.where(a[...,3]>110,255,0);a[...,:3]=fg;o.alpha_composite(Image.fromarray(a));return o
    def pilar(n,c,t):
        o=novo(48,122);d=D_(o);d.rectangle((5,6,42,120),fill=(150,158,166,255));R=R_(n)
        for y in range(6,118,8):
            for x in range(5,43,8):q=(196,202,204) if R.rand()>.13 else (160,168,172);d.rectangle((x,y,min(42,x+6),y+6),fill=(*mix(q,(20,24,40),max(0,(x-20)/60)),255))
        d.rectangle((3,2,44,9),fill=(*mt[3],255));d.line((3,2,44,2),fill=(*mt[5],255));d.rectangle((3,112,44,121),fill=(*mt[2],255));d.line((3,112,44,112),fill=(*mt[4],255));cola(o,placa(t,38,22,c,(255,255,255),14 if len(t)<5 else 11),5,32);d=D_(o);d.rectangle((5,58,42,62),fill=(*c,255))
        for _ in range(3):x=R.randint(8,38);y=R.randint(66,90);d.line((x,y,x+R.randint(-2,3),y+R.randint(8,20)),fill=(96,104,110,255))
        return rim(o)
    DEC['espil0']=um(pilar(1,(38,92,178),'666'));DEC['espil1']=um(pilar(2,(38,92,178),'SAÍDA'));DEC['espil2']=um(pilar(3,(190,40,50),'3h00'))
    o=novo(78,38);d=D_(o)
    for x in(8,66):d.rectangle((x,16,x+4,36),fill=(*mt[2],255));d.line((x,16,x,36),fill=(*mt[4],255))
    for y,c in((2,3),(7,2),(12,3)):d.rectangle((2,y,75,y+3),fill=(*mt[c],255));d.line((2,y,75,y),fill=(*mt[5],255))
    d.rounded_rectangle((1,17,76,26),3,fill=(*mt[2],255));d.line((3,17,74,17),fill=(*mt[5],255))
    for x in(26,51):d.rectangle((x,12,x+2,22),fill=(*mt[1],255))
    DEC['esban']=um(rim(o))
    o=novo(70,50);d=D_(o)
    for x in(2,48):d.rounded_rectangle((x,8,x+19,48),3,fill=(*mt[3],255));d.rectangle((x+2,10,x+17,20),fill=(*mt[1],255));d.rectangle((x+4,12,x+10,17),fill=(60,220,110,255) if x==2 else (230,50,50,255));d.line((x,9,x,47),fill=(*mt[5],255));d.rectangle((x+3,26,x+16,44),fill=(*mt[2],255))
    for a in(-.5,.35,1.2):d.line((48,24,48-22*math.cos(a),24+14*math.sin(a)),fill=(*mt[1],255),width=5);d.line((48,23,48-22*math.cos(a),23+14*math.sin(a)),fill=(*mt[5],255),width=2)
    DEC['escat']=um(rim(o))
    o=novo(44,76);d=D_(o);d.rounded_rectangle((3,2,40,74),3,fill=(34,78,150,255));d.line((3,4,3,72),fill=(110,160,230,255));d.rectangle((7,7,36,26),fill=(14,20,34,255));cola(o,placa('BILHETE',30,11,(16,30,60),(140,240,255),7),7,8);d=D_(o);d.rectangle((9,21,30,23),fill=(80,210,140,255));d.rectangle((8,31,22,42),fill=(20,24,38,255))
    for j in range(3):
        for i in range(3):d.rectangle((9+i*4,32+j*3,11+i*4,33+j*3),fill=(200,210,226,255))
    d.rectangle((26,31,35,36),fill=(20,24,38,255));d.rectangle((27,33,34,33),fill=(*am,255));d.rectangle((8,50,35,62),fill=(14,16,28,255));d.polygon([(12,58),(26,58),(23,66),(10,65)],fill=(250,246,226,255));DEC['esmaq']=um(rim(o))
    o=novo(70,86);d=D_(o)
    for x in(6,60):d.rectangle((x,10,x+3,85),fill=(*mt[2],255));d.line((x,10,x,85),fill=(*mt[4],255))
    d.rectangle((2,4,67,58),fill=(20,22,30,255));d.rectangle((4,6,65,56),fill=(238,240,232,255));d.rectangle((4,6,65,13),fill=(38,92,178,255))
    for c,P in(((214,44,54),[(8,20),(24,20),(38,34),(60,34)]),((38,92,178),[(12,50),(24,38),(24,20),(50,18)]),((60,170,80),[(8,42),(38,42),(52,26),(62,26)]),((240,170,40),[(40,54),(40,34),(60,46)])):
        d.line(P,fill=(*c,255),width=2)
        for x,y in P:d.ellipse((x-2,y-2,x+2,y+2),fill=(255,255,255,255),outline=(20,22,30,255))
    d.line((20,16,58,52),fill=(150,20,26,255),width=2);d.line((58,18,18,52),fill=(150,20,26,255),width=2);DEC['esmap']=um(rim(o))
    o=novo(104,92);d=D_(o);d.rectangle((6,18,97,90),fill=(52,60,84,255));d.rectangle((0,8,103,22),fill=(190,44,52,255))
    for x in range(0,104,16):d.rectangle((x,8,x+7,22),fill=(240,236,226,255))
    for x in range(0,104,8):d.pieslice((x,16,x+7,28),0,180,fill=(190,44,52,255) if (x//8)%2 else (240,236,226,255))
    d.rectangle((12,30,91,64),fill=(20,22,34,255));R=R_(5)
    for y in(33,45,56):
        for x in range(14,90,8):c=[(214,60,60),(240,190,60),(60,140,210),(90,190,110),(236,236,236),(200,110,200)][R.randint(6)];d.rectangle((x,y,x+6,y+9),fill=(*c,255));d.line((x+1,y+2,x+5,y+2),fill=(20,20,30,255));d.rectangle((x+1,y+4,x+5,y+7),fill=(*mix(c,(0,0,0),.4),255))
    d.rectangle((6,64,97,70),fill=(112,120,146,255));d.line((6,64,97,64),fill=(*mt[5],255));d.rectangle((12,74,91,86),fill=(38,44,64,255));cola(o,placa('JORNAIS',48,13,(20,24,40),am,10),28,-1+2);DEC['esjor']=um(rim(o))
    def led(t,f):
        o=novo(96,62);d=D_(o)
        for x in(20,74):d.rectangle((x,0,x+2,30),fill=(*mt[2],255))
        d.rectangle((1,24,94,56),fill=(20,22,30,255));d.rectangle((3,26,92,54),fill=(12,12,16,255));m=novo(96,62);q=ImageDraw.Draw(m);q.text((48,35),t[0],font=fo(11),fill=(255,150,40,255),anchor='mm');q.text((48,47),t[1],font=fo(11),fill=(255,90,40,255) if f else (110,40,20,255),anchor='mm');a=np.array(m);a[...,3]=np.where(a[...,3]>100,255,0);o.alpha_composite(Image.fromarray(a));return o
    DEC['esled']=dict(fr=[led(('PRÓXIMO TREM','NÃO EMBARQUE'),f) for f in(0,1)])
    DEC['esven']=um(vend((40,44,70),(190,240,255)));DEC['eslix']=um(DEC['hslixo']['fr'][0]) if 'hslixo' in DEC else um(novo(8,8))
    def mala(c):
        o=novo(40,40);d=D_(o);d.rectangle((14,2,25,10),outline=(40,36,48,255),width=2);d.rounded_rectangle((3,9,36,36),4,fill=(*c,255));d.line((5,10,34,10),fill=(*mix(c,(255,255,255),.45),255));d.rectangle((3,20,36,23),fill=(*mix(c,(0,0,0),.35),255));d.rectangle((17,18,22,25),fill=(226,196,110,255));return rim(o)
    DEC['esmal0']=um(mala((150,74,44)));DEC['esmal1']=um(mala((54,90,140)));DEC['esmal2']=um(junta((DEC['esmal0']['fr'][0],0,0),(DEC['esmal1']['fr'][0],4,-25),(DEC['esmal0']['fr'][0],34,4)))
    o=novo(70,44);d=D_(o)
    for x in(10,54):d.polygon([(x,42),(x+3,14),(x+6,14),(x+9,42)],fill=(*mt[2],255))
    for y in(10,24):
        d.rectangle((2,y,67,y+9),fill=(240,236,226,255))
        for x in range(-8,70,16):d.polygon([(max(2,x),y+9),(max(2,x+8),y),(min(67,x+16),y),(min(67,x+8),y+9)],fill=(226,60,44,255))
    d.ellipse((6,1,15,10),fill=(255,160,40,255));d.ellipse((55,1,64,10),fill=(255,160,40,255));DEC['esbar']=um(rim(o))
    o=novo(40,70);d=D_(o);d.rectangle((6,2,33,68),fill=(190,36,44,255));d.rectangle((9,6,30,64),fill=(226,234,240,255));cola(o,cil(12,34,rp('#5a0a14 #a01a24 #e03a3c #ff8a7a #ffe0d8'),4),14,20);d=D_(o);d.rectangle((17,13,22,20),fill=(40,40,50,255));d.line((22,14,28,18),fill=(40,40,50,255),width=2);DEC['esext']=um(rim(o))
    for k,t in enumerate(('666','FUJA','ELE VEM')):
        o=novo(90,46);m=ImageDraw.Draw(o);m.text((45,22),t,font=fo(26),fill=[(190,30,40,255),(40,160,120,255),(150,60,170,255)][k],anchor='mm');a=np.array(o);a[...,3]=np.where(a[...,3]>120,215,0);o=Image.fromarray(a);d=D_(o);R=R_(k+20)
        for _ in range(7):
            x=R.randint(20,70);y=R.randint(24,32)
            if o.getpixel((x,y))[3]:c=o.getpixel((x,y));d.line((x,y,x,y+R.randint(5,14)),fill=c)
        DEC['esgra%d'%k]=um(ap(o))
    # the train, seen from the platform: head (to the right) and one car
    def vagao(cab):
        W,H=300,104;o=novo(W,H);d=D_(o);b=(70,78,98);P=[(0,8),(W-58,8),(W-16,20),(W-4,52),(W-2,84),(0,84)] if cab else [(0,8),(W-1,8),(W-1,84),(0,84)];d.polygon(P,fill=(*b,255))
        for y in range(8,84):k=(y-8)/76;d.line((0,y,W-60 if cab else W,y),fill=(*mix((120,130,152),(34,38,54),k),255))
        d.rectangle((0,58,W-4 if cab else W,66),fill=(190,36,48,255));d.line((0,58,W-4 if cab else W,58),fill=(255,110,100,255));d.rectangle((0,0,W-62 if cab else W,9),fill=(44,48,64,255));d.line((0,0,W-62 if cab else W,0),fill=(120,130,152,255))
        for i in range(5 if cab else 6):
            x=10+i*48
            if i%3==1:
                d.rectangle((x,18,x+36,82),fill=(40,44,60,255));[d.rectangle((x+1+q*18,19,x+17+q*18,82),fill=(92,100,122,255)) for q in(0,1)];[d.rectangle((x+4+q*18,24,x+14+q*18,50),fill=(190,255,190,255)) for q in(0,1)]
            else:d.rounded_rectangle((x,22,x+38,50),3,fill=(24,26,38,255));d.rounded_rectangle((x+2,24,x+36,48),3,fill=(170,240,180,255));R=R_(i+(9 if cab else 0));[(d.ellipse((x+6+q*10,30,x+13+q*10,38),fill=(26,40,40,255)),d.rectangle((x+4+q*10,38,x+15+q*10,48),fill=(26,40,40,255))) for q in range(3) if R.rand()>.35]
        if cab:
            d.polygon([(W-56,14),(W-22,23),(W-11,50),(W-56,50)],fill=(18,20,32,255));d.polygon([(W-53,17),(W-25,25),(W-15,47),(W-53,47)],fill=(60,20,30,255));d.ellipse((W-44,26,W-32,40),fill=(14,10,18,255));d.ellipse((W-41,31,W-39,33),fill=(255,60,40,255));d.ellipse((W-36,31,W-34,33),fill=(255,60,40,255));d.ellipse((W-20,66,W-5,79),fill=(255,250,200,255));d.ellipse((W-16,69,W-8,76),fill=(255,255,255,255));d.polygon([(W-54,10),(W-20,20),(W-20,16),(W-52,5)],fill=(44,48,64,255))
        d.rectangle((0,84,W-3 if cab else W,92),fill=(26,28,40,255))
        for x in(24,60,W-120,W-84):d.ellipse((x,82,x+20,102),fill=(20,20,28,255));d.ellipse((x+4,86,x+16,98),fill=(110,114,132,255));d.ellipse((x+8,90,x+12,94),fill=(40,42,54,255))
        R=R_(4)
        for _ in range(30):x=R.randint(4,W-70);y=R.randint(50,82);d.line((x,y,x,y+R.randint(2,8)),fill=(96,58,46,255))
        return o
    DEC['estrm0']=um(vagao(1));DEC['estrm1']=um(vagao(0))
# ---------------- 8 neon city ----------------
def cidade(DEC):
    import build_cenas as BC;neon=BC.neon;BC.GL.update({'2':'1110 0001 0110 1000 1111','4':'1001 1001 1111 0001 0001','Í':'111 010 010 010 111','Á':'0110 1001 1111 1001 1001'})
    PK,CY,YE,VI,GR,RD=(255,70,170),(70,226,255),(255,220,90),(170,100,255),(110,255,150),(255,80,80);pr=rp('#0c0818 #181030 #261c48 #3a2c66 #5a4890 #8a78c8')
    def pred(seed):
        o=novo(MW,MH,(*pr[1],255));d=D_(o);R=R_(seed)
        for y in range(9,MH,10):
            for x in range(-(y//10%2)*10,MW,20):c=mix(pr[1],pr[2],R.rand());d.rectangle((x,y,x+18,y+8),fill=(*c,255))
        for _ in range(3):x=R.randint(4,MW-8);d.rectangle((x,9,x+3,MH),fill=(*pr[3],255));d.line((x,9,x,MH),fill=(*pr[4],255))
        return o
    def mold(o):
        d=D_(o);d.rectangle((0,0,MW-1,8),fill=(*pr[3],255));d.line((0,0,MW-1,0),fill=(*pr[5],255));d.line((0,8,MW-1,8),fill=(*pr[0],255));d.rectangle((0,8,1,MH-1),fill=(*pr[0],255));d.rectangle((MW-2,8,MW-1,MH-1),fill=(*pr[0],255));return o
    def halo(o,x0,y0,x1,y1,c,a=70):
        s=novo(*o.size);d=D_(s)
        for k in range(6):d.rectangle((x0-k*3,y0-k*2,x1+k*3,y1+k*2),fill=(*c,int(a/6)))
        o.alpha_composite(s);return o
    def letreiro(o,t,c,y=14,z=2):n=neon(t,c,z);x=(MW-n.size[0])//2;halo(o,x,y,x+n.size[0],y+n.size[1],c);cola(o,n,x,y);return o
    def jan(d,x,y,w,h,c):d.rectangle((x-2,y-2,x+w+2,y+h+2),fill=(*pr[0],255));[d.line((x,yy,x+w,yy),fill=(*mix(c,(20,8,40),(yy-y)/h*.75),255)) for yy in range(y,y+h+1)]
    def porta(d,x,c,h=52):b=MH-1;d.rectangle((x,b-h,x+30,b),fill=(*pr[0],255));d.rectangle((x+2,b-h+2,x+28,b),fill=(*pr[2],255));d.rectangle((x+15,b-h+2,x+15,b),fill=(*pr[0],255));d.line((x,b-h,x+30,b-h),fill=(*c,255),width=2);d.line((x,b-h,x,b),fill=(*c,255));d.line((x+30,b-h,x+30,b),fill=(*c,255))
    o=letreiro(pred(1),'LAMEN',RD,13,3);d=D_(o);jan(d,12,42,98,38,(255,190,90));R=R_(3)
    for x in(22,48,76):d.ellipse((x,50,x+12,62),fill=(40,18,40,255));d.rectangle((x-3,62,x+15,80),fill=(40,18,40,255))
    for x in range(10,112,10):d.polygon([(x,38),(x+9,38),(x+9,50),(x+5,46),(x,50)],fill=(*(RD if (x//10)%2 else (240,230,240)),255))
    d.rectangle((8,80,114,88),fill=(*pr[4],255));porta(d,128,RD);DEC['new0']=um(mold(o))
    o=letreiro(pred(2),'HOTEL',PK,13,3);d=D_(o)
    for i in range(6):x=12+i*27;jan(d,x,44,16,18,[(255,120,200),(60,40,100),(120,220,255),(60,40,100),(255,210,120),(60,40,100)][i]);jan(d,x,70,16,18,[(60,40,100),(255,210,120),(60,40,100),(255,120,200),(60,40,100),(120,220,255)][i])
    porta(d,73,PK,40);DEC['new1']=um(mold(o))
    o=letreiro(pred(3),'ARCADE',CY,13,3);d=D_(o);jan(d,12,44,110,42,(50,90,190))
    for i,c in enumerate((PK,YE,GR,VI)):x=18+i*26;d.rectangle((x,48,x+18,86),fill=(*pr[0],255));d.rectangle((x+2,52,x+16,64),fill=(*c,255));d.rectangle((x+4,54,x+14,62),fill=(*mix(c,(10,10,30),.6),255));d.point((x+9,58),fill=(255,255,255,255));d.rectangle((x+1,68,x+17,71),fill=(*mix(c,(0,0,0),.4),255))
    porta(d,134,CY);DEC['new2']=um(mold(o))
    o=letreiro(pred(4),'CLONES',GR,13,3);d=D_(o)
    for i in range(4):
        x=14+i*30;jan(d,x,42,20,46,(70,230,150));d.ellipse((x+6,48,x+14,57),fill=(30,90,70,255));d.rectangle((x+5,57,x+15,76),fill=(30,90,70,255));d.rectangle((x+6,76,x+9,86),fill=(30,90,70,255));d.rectangle((x+11,76,x+14,86),fill=(30,90,70,255))
        for q in range(3):d.point((x+3+q*6,82-q*11),fill=(230,255,240,255))
    porta(d,136,GR);DEC['new3']=um(mold(o))
    o=pred(5);d=D_(o);d.rectangle((16,14,159,72),fill=(*pr[0],255))
    for y in range(17,70):
        for x in range(19,157,2):
            v=math.sin(x*.05+y*.08)+math.sin((x-88)**2*.0009+y*.11);c=mix(VI,CY if v>0 else PK,min(1,abs(v)*.7));d.line((x,y,x+1,y),fill=(*mix(c,(14,8,34),.25 if y%3 else .62),255))
    e=novo(MW,MH);q=D_(e);q.ellipse((66,18,110,62),fill=(240,236,255,255));q.pieslice((62,14,114,56),180,360,fill=(40,16,70,255));q.polygon([(62,34),(70,30),(68,60),(60,64)],fill=(40,16,70,255));q.polygon([(114,34),(106,30),(108,60),(116,64)],fill=(40,16,70,255));q.ellipse((76,38,83,46),fill=(60,220,255,255));q.ellipse((93,38,100,46),fill=(60,220,255,255));q.ellipse((78,40,81,44),fill=(20,20,60,255));q.ellipse((95,40,98,44),fill=(20,20,60,255));q.arc((82,46,94,56),20,160,fill=(220,60,110,255),width=2);q.polygon([(70,69),(78,60),(98,60),(106,69)],fill=(250,90,170,255));a=np.array(e);a[::3,:,:3]=(a[::3,:,:3]*.72).astype(np.uint8);a[:17]=0;a[70:]=0;o.alpha_composite(Image.fromarray(a));cola(o,neon('BEBA',YE,2),22,54);d=D_(o);d.line((16,14,159,14),fill=(*CY,255));d.line((16,72,159,72),fill=(*PK,255))
    for x in(28,60,110,142):d.rectangle((x,78,x+16,MH-1),fill=(*pr[0],255));[d.line((x+1,y,x+15,y),fill=(*pr[3],255)) for y in range(80,MH,4)]
    DEC['new4']=um(mold(o))
    o=letreiro(pred(6),'PEÇAS',YE,13,3) if 0 else letreiro(pred(6),'ROBOS',YE,13,3);d=D_(o);jan(d,12,42,110,44,(200,140,40))
    for x,c in((20,CY),(50,RD),(80,GR)):d.rounded_rectangle((x,54,x+20,70),3,fill=(150,156,180,255));d.rectangle((x+3,58,x+17,64),fill=(20,16,34,255));d.rectangle((x+5,60,x+7,62),fill=(*c,255));d.rectangle((x+13,60,x+15,62),fill=(*c,255));d.line((x+10,54,x+10,48),fill=(150,156,180,255));d.ellipse((x+8,45,x+12,49),fill=(*c,255));d.rectangle((x+3,72,x+17,86),fill=(110,116,144,255))
    porta(d,134,YE);DEC['new5']=um(mold(o))
    w=14;v=novo(w,246);d=D_(v);d.rectangle((0,0,w-1,150),fill=(*pr[3],255));d.line((1,0,1,150),fill=(*PK,255));d.rectangle((0,150,w-1,245),fill=(*pr[1],255));d.rectangle((3,158,10,238),fill=(*pr[0],255))
    for k in range(5):d.rectangle((5,162+k*15,8,172+k*15),fill=(*[PK,CY,VI,YE,GR][k],255))
    d.line((0,0,0,245),fill=(*pr[0],255));d.line((w-1,0,w-1,245),fill=(*pr[0],255));DEC['newl']=um(v)
    def carro(c,l):
        o=novo(104,52);d=D_(o);d.polygon([(4,30),(14,20),(32,17),(44,6),(70,6),(84,18),(99,24),(101,34),(92,38),(10,38)],fill=(*mix(c,(0,0,0),.35),255));d.polygon([(4,29),(14,19),(32,16),(84,17),(99,23),(101,29),(60,26)],fill=(*c,255));d.line([(14,19),(32,16),(84,17),(99,23)],fill=(*mix(c,(255,255,255),.6),255));d.polygon([(36,16),(46,8),(56,8),(56,17)],fill=(30,40,80,255));d.polygon([(59,8),(69,8),(79,17),(59,17)],fill=(30,40,80,255));d.line((38,15,46,9),fill=(150,220,255,255))
        d.rectangle((8,38,96,41),fill=(*pr[0],255));d.rectangle((12,40,40,43),fill=(*l,255));d.rectangle((62,40,92,43),fill=(*l,255));d.rectangle((96,26,101,30),fill=(255,250,210,255));d.rectangle((4,28,8,32),fill=(255,60,70,255));o=rim(o);s=novo(o.size[0],o.size[1]+8);q=D_(s)
        for k in range(4):q.ellipse((8+k*5,40+k,98-k*5,56-k*2),fill=(*l,26+k*16))
        s.alpha_composite(o);return s
    DEC['necar0']=um(carro((196,40,90),CY));DEC['necar1']=um(carro((52,70,170),PK));DEC['necar2']=um(carro((210,180,60),VI))
    def poste(c):
        o=novo(40,124);d=D_(o);d.rectangle((17,24,22,122),fill=(*pr[2],255));d.line((17,24,17,122),fill=(*pr[5],255));d.rectangle((12,114,27,123),fill=(*pr[3],255));d.line((12,114,27,114),fill=(*pr[5],255));d.arc((6,6,34,40),180,360,fill=(*pr[4],255),width=4);d.rectangle((3,20,12,26),fill=(*pr[4],255));d.rectangle((4,26,11,30),fill=(*mix(c,(255,255,255),.6),255));d.rectangle((28,20,37,26),fill=(*pr[4],255));d.rectangle((29,26,36,30),fill=(*mix(c,(255,255,255),.6),255));d.rectangle((15,50,24,78),fill=(*pr[0],255));d.rectangle((17,52,22,76),fill=(*c,255));return rim(o)
    DEC['nepos0']=um(poste(CY));DEC['nepos1']=um(poste(PK))
    def holo(f,k):
        c=(CY,PK)[k];o=novo(50,96);d=D_(o);d.ellipse((8,84,41,95),fill=(*pr[2],255));d.ellipse((12,85,37,92),fill=(*c,255));m=novo(50,96);q=D_(m)
        if k==0:q.ellipse((15,12,35,34),fill=(*c,190));q.polygon([(10,62),(14,38),(36,38),(40,62)],fill=(*c,170));q.ellipse((20,20,23,24),fill=(255,255,255,230));q.ellipse((28,20,31,24),fill=(255,255,255,230));q.polygon([(13,20),(18,4),(25,13),(32,4),(37,20)],fill=(*mix(c,(255,255,255),.3),190))
        else:
            for j,y in enumerate(range(14,64,10)):w=17*abs(math.cos(f*.785+j*.7))+3;q.rectangle((25-w,y,25+w,y+5),fill=(*c,180));q.line((25-w,y,25+w,y),fill=(255,255,255,220))
        a=np.array(m);a[(np.arange(96)+f)%4==0,:,3]=(a[(np.arange(96)+f)%4==0,:,3]*.35).astype(np.uint8);o.alpha_composite(Image.fromarray(a));b=novo(50,96);q=D_(b);q.polygon([(15,88),(35,88),(44,60),(6,60)],fill=(*c,44));o.alpha_composite(b);return o
    DEC['nehol0']=dict(fr=[holo(f,0) for f in range(4)]);DEC['nehol1']=dict(fr=[holo(f,1) for f in range(4)])
    o=novo(104,88);d=D_(o);d.rectangle((8,42,95,86),fill=(*pr[2],255));d.rectangle((8,42,95,50),fill=(*pr[4],255));d.line((8,42,95,42),fill=(*pr[5],255));d.rectangle((14,56,89,82),fill=(*pr[1],255));d.rectangle((10,18,14,42),fill=(*pr[3],255));d.rectangle((90,18,94,42),fill=(*pr[3],255));d.rectangle((14,20,89,41),fill=(255,200,110,255))
    for x in(26,50,74):d.ellipse((x-6,26,x+6,40),fill=(70,30,50,255))
    for x in range(2,102,10):d.polygon([(x,8),(x+10,8),(x+10,20),(x+5,24),(x,20)],fill=(*(RD if (x//10)%2 else (244,236,244)),255))
    d.rectangle((2,4,101,9),fill=(*pr[4],255));n=neon('24H',YE,2);cola(o,n,(104-n.size[0])//2,58)
    for x in(4,98):d.line((x,14,x,24),fill=(*pr[5],255));d.ellipse((x-5,23,x+5,34),fill=(230,50,50,255));d.ellipse((x-3,24,x+2,31),fill=(255,150,110,255))
    DEC['nebar']=um(rim(o))
    def cacamba(c,g):
        o=novo(64,48);d=D_(o);d.polygon([(3,12),(60,12),(56,46),(7,46)],fill=(*mix(c,(0,0,0),.3),255));d.rectangle((1,6,62,13),fill=(*c,255));d.line((1,6,62,6),fill=(*mix(c,(255,255,255),.5),255))
        for x in range(12,56,9):d.line((x,15,x+(x-32)*-.05,44),fill=(*mix(c,(0,0,0),.55),255),width=2)
        n=neon(g,PK,1);cola(o,n,(64-n.size[0])//2,22);return rim(o)
    DEC['nelix']=um(cacamba((60,90,120),'LIXO'));DEC['nelix1']=um(cacamba((90,60,120),'X X'))
    def maq(c,c2):
        o=novo(44,78);d=D_(o);d.rounded_rectangle((2,2,41,76),3,fill=(*pr[2],255));d.rectangle((5,5,38,13),fill=(*c,255));d.rectangle((5,16,28,56),fill=(*mix(c2,(20,10,40),.5),255));R=R_(c[0])
        for j in range(4):
            for i in range(4):q=[PK,CY,YE,GR,VI][R.randint(5)];d.rectangle((7+i*5,18+j*10,10+i*5,24+j*10),fill=(*q,255))
            d.line((5,26+j*10,28,26+j*10),fill=(*pr[0],255))
        d.rectangle((31,18,38,26),fill=(*GR,255));[d.rectangle((32,30+k*5,37,32+k*5),fill=(230,230,250,255)) for k in range(4)];d.rectangle((7,62,30,71),fill=(*pr[0],255));d.line((2,4,2,74),fill=(*c,255));d.line((41,4,41,74),fill=(*c,255));return rim(o)
    DEC['nemaq0']=um(maq(CY,VI));DEC['nemaq1']=um(maq(PK,CY))
    o=novo(60,72);d=D_(o);d.rectangle((6,26,53,70),fill=(*pr[3],255));d.rectangle((6,26,53,31),fill=(*pr[5],255));d.rectangle((12,36,30,56),fill=(*pr[0],255));[d.line((14,y,28,y),fill=(*VI,255)) for y in range(39,55,4)];d.rectangle((35,36,48,44),fill=(20,40,40,255));d.line([(36,42),(39,38),(42,42),(47,37)],fill=(*GR,255));[d.ellipse((35+k*5,49,38+k*5,52),fill=(*[RD,YE,GR][k],255)) for k in range(3)]
    for x in(16,42):d.rectangle((x-3,10,x+3,26),fill=(*pr[4],255));d.ellipse((x-6,2,x+6,14),fill=(*CY,255));d.ellipse((x-3,4,x+2,9),fill=(240,255,255,255))
    DEC['neger']=um(rim(o))
    def vert(t,c,c2):
        L=[neon(x,c,2) for x in t];h=len(L)*17+14;o=novo(34,h+22);d=D_(o);d.rectangle((14,h,19,h+21),fill=(*pr[3],255));d.rounded_rectangle((3,2,30,h),4,fill=(*pr[0],255),outline=(*c2,255),width=2)
        for k,n in enumerate(L):cola(o,n,17-n.size[0]//2,5+k*17-2)
        return rim(o)
    DEC['nepla0']=um(vert('BAR',PK,CY));DEC['nepla1']=um(vert('ABERTO',CY,PK));DEC['nepla2']=um(vert('CIBER',YE,VI))
    def cone():
        o=novo(26,32);d=D_(o);d.polygon([(4,26),(10,3),(15,3),(21,26)],fill=(255,110,40,255));d.polygon([(7,18),(8,13),(17,13),(18,18)],fill=(250,246,240,255));d.rectangle((1,26,24,30),fill=(200,70,30,255));d.ellipse((9,0,16,6),fill=(255,230,120,255));return rim(o)
    DEC['necon']=um(junta((cone(),0,0),(cone(),22,6)))
    o=novo(110,70);d=D_(o)
    for k in range(6):d.rectangle((2+k*18,2,12+k*18,67),fill=(196,196,222,150));[d.rectangle((2+k*18+(j*3)%8,4+j*9,2+k*18+(j*3)%8+2,5+j*9),fill=(40,34,60,160)) for j in range(7)]
    DEC['nefai']=um(o);o=novo(70,38);d=D_(o);d.ellipse((3,3,66,34),fill=(20,16,44,190));d.ellipse((10,7,40,24),fill=(*PK,90));d.ellipse((34,12,60,28),fill=(*CY,90));d.line((16,11,34,9),fill=(255,255,255,140));DEC['nepoc']=um(o)
    o=novo(40,40);d=D_(o);d.ellipse((3,3,36,36),fill=(*pr[2],255));d.ellipse((3,3,36,36),outline=(*pr[4],255),width=2);[d.line((8,y,31,y),fill=(*pr[0],255),width=2) for y in range(10,32,5)];DEC['nebue']=um(o)
# ---------------- 9 nest of the dragons ----------------
def dragoes(DEC):
    os_=rp('#2a2230 #5c5058 #9a8c82 #d6cab0 #fffaea');pv=rp('#081418 #143030 #24504c #3e7a68 #74b090 #c8f0c4')
    def cranio():
        o=novo(118,86);d=D_(o);c=os_
        for s in(0,1):d.line([(86+s*8,26),(104+s*4,10),(114-s*6,0)],fill=(*c[1],255),width=9-s*3);d.line([(86+s*8,25),(104+s*4,9),(113-s*6,0)],fill=(*c[3-s],255),width=6-s*3)
        d.polygon([(6,46),(20,34),(54,26),(78,16),(100,26),(108,48),(98,62),(72,64),(50,58),(14,60)],fill=(*c[1],255));d.polygon([(8,45),(22,34),(54,26),(78,17),(98,27),(104,46),(94,58),(70,60),(48,54),(14,56)],fill=(*c[3],255));d.polygon([(22,36),(54,28),(78,19),(94,28),(70,32),(40,40)],fill=(*c[4],255));d.ellipse((66,30,86,47),fill=(16,10,20,255));d.ellipse((73,36,79,42),fill=(70,255,150,255));d.ellipse((12,42,20,48),fill=(16,10,20,255))
        d.polygon([(18,70),(58,66),(92,62),(102,56),(104,68),(88,80),(50,82),(20,78)],fill=(*c[1],255));d.polygon([(18,70),(58,66),(92,62),(100,58),(100,66),(86,75),(50,78),(20,75)],fill=(*c[2],255))
        for k in range(8):x=16+k*7;y=57-(k>5);d.polygon([(x,y),(x+6,y),(x+2,y+11)],fill=(*c[4],255));d.polygon([(x+3,71-k*.5),(x+8,71-k*.5),(x+6,61-k*.3)],fill=(*c[3],255))
        for x,y,X,Y in((60,20,66,28),(84,48,92,54),(40,44,46,52)):d.line((x,y,X,Y),fill=(*c[1],255))
        return rim(o)
    DEC['nicra']=um(cranio());DEC['nicos']=um(costela(168,96,os_,8,5))
    def ovo(c,w=30,h=40,seed=1):
        r=rp(c);o=novo(w+2,h+2);a=np.array(esf(w,h,r,amb=.18));yy,xx=np.mgrid[0:h,0:w];t=(yy+.5)/h;larg=(w/2)*np.sqrt(np.clip(1-((t-.58)/.58)**2,0,1))*np.where(t<.58,.94+.06*t,1);a[np.abs(xx+.5-w/2)>larg]=0;o.paste(Image.fromarray(a),(1,1));d=D_(o);R=R_(seed)
        for j,y in enumerate(range(6,h-3,6)):
            for x in range(2-(j&1)*4,w,8):
                if 0<=y<h and 0<=x<w and a[y,x,3] and a[min(h-1,y+3),min(w-1,x+6),3]:d.arc((x,y-3,x+8,y+5),20,160,fill=(*r[1],255));d.point((x+3,y-1),fill=(*r[4],255))
        return rim(o)
    OV=['#4a1010 #8c1c1c #d23a2c #f88a5a #ffe0b0','#10304a #1c5a8c #2c94d2 #7acaf8 #e0fbff','#3a104a #6a1c8c #a83ad2 #d88af8 #fbe0ff'];oa=[ovo(c,seed=i) for i,c in enumerate(OV)]
    def ninho(ov):
        o=novo(108,62);d=D_(o);R=R_(6);d.ellipse((4,22,103,60),fill=(44,28,26,255))
        for _ in range(150):a=R.rand()*6.28;q=.86+.16*R.rand();x=54+math.cos(a)*48*q;y=41+math.sin(a)*17*q;t=a+1.57+R.rand()*.8-.4;c=[(112,78,52),(150,110,70),(78,52,40),(184,144,92)][R.randint(4)];d.line((x-math.cos(t)*9,y-math.sin(t)*4,x+math.cos(t)*9,y+math.sin(t)*4),fill=(*c,255),width=2)
        d.ellipse((18,28,89,52),fill=(36,22,24,255))
        for i,x in ov:cola(o,oa[i],x,50-oa[i].size[1])
        for _ in range(46):a=R.rand()*3.0+.07;x=54+math.cos(a)*46;y=42+math.sin(a)*15;t=R.rand()*.9-.45;c=[(112,78,52),(150,110,70),(184,144,92)][R.randint(3)];d.line((x-9,y-t*6,x+9,y+t*6),fill=(*c,255),width=2)
        return rim(o)
    DEC['ninin0']=um(ninho([(0,20),(1,56),(2,38)]));DEC['ninin1']=um(ninho([]));DEC['niovo0']=um(oa[0]);DEC['niovo1']=um(oa[1]);DEC['niovo2']=um(oa[2])
    def casca(c):
        o=ovo(c);a=np.array(o);yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]];a[yy<a.shape[0]*.55+np.abs((xx%9)-4.5)*1.2]=0;return rim(Image.fromarray(a))
    DEC['nicas']=um(junta((casca(OV[0]),0,0),(casca(OV[2]),28,5)))
    def tesouro(k):
        P=[(monte(96,58,11+k,5),0,0)];e=novo(20,64);d=D_(e);d.polygon([(8,46),(8,8),(10,2),(12,8),(12,46)],fill=(214,222,240,255));d.line((10,4,10,46),fill=(130,140,170,255));d.rectangle((2,44,18,48),fill=(226,170,50,255));d.rectangle((8,48,12,58),fill=(110,40,50,255));d.ellipse((7,57,13,63),fill=(226,170,50,255));e=rim(e).rotate(160 if k else 200,Image.NEAREST,expand=True)
        ch=dcss.grow(ap(cut(LR+'Objects/Furniture/Chest.png',(64,0,96,32))),1.5);o=novo(112,92);cola(o,e,66 if k else 20,2);cola(o,ch,20 if k else 50,32);cola(o,P[0][0],8,34);return ap(o)
    DEC['nites0']=um(tesouro(0));DEC['nites1']=um(tesouro(1))
    def estal(seed,w,h):
        R=R_(seed);o=novo(w,h);d=D_(o);L=[(w*.5,h*.96,w*.3)]+[(w*(.2+.6*R.rand()),h*(.4+.3*R.rand()),w*.18) for _ in range(3)];L.sort(key=lambda q:-q[1])
        for x,H,b in L:y=h-2;d.polygon([(x-b,y),(x-b*.3,y-H*.7),(x,y-H),(x+b*.35,y-H*.6),(x+b,y)],fill=(*pv[1],255));d.polygon([(x-b,y),(x-b*.3,y-H*.7),(x,y-H),(x-b*.1,y-H*.5),(x-b*.2,y)],fill=(*pv[3],255));d.line([(x-b*.3,y-H*.7),(x,y-H)],fill=(*pv[5],255));[d.line((x-b*.5+q*3,y-H*(.2+.1*q),x-b*.2+q*3,y-H*(.18+.1*q)),fill=(*pv[2],255)) for q in range(4)]
        return rim(o,(6,12,18))
    DEC['niest0']=um(estal(1,56,92));DEC['niest1']=um(estal(3,66,64));DEC['niest2']=um(estal(8,40,46))
    def gema(c,seed):r=rp(c);return rim(junta((cristal(18,46,r,seed),-15,0),(cristal(22,64,r,seed+1),0,-2),(cristal(16,38,r,seed+2),15,1),(cristal(12,22,r,seed+3),6,6)),(10,10,24))
    DEC['nicri0']=um(gema('#06281c #0e5a38 #1c9458 #48d484 #a4ffc4 #f0fff6',1));DEC['nicri1']=um(gema('#3a2406 #7a5010 #c08a1c #f4c444 #ffeaa0 #fffdf0',5))
    o=novo(44,78);d=D_(o);d.polygon([(18,10),(26,10),(24,74),(20,74)],fill=(170,180,206,255));d.line((20,12,21,72),fill=(244,248,255,255));d.rectangle((8,16,36,21),fill=(190,140,50,255));d.line((8,16,36,16),fill=(255,226,130,255));d.rectangle((19,2,25,16),fill=(96,36,46,255));d.ellipse((17,-3,27,5),fill=(226,170,50,255));d.ellipse((8,66,36,77),fill=(*pv[1],255));d.ellipse((10,65,30,73),fill=(*pv[3],255));DEC['niesp']=um(rim(o))
    o=novo(50,112);d=D_(o);d.rectangle((22,4,26,111),fill=(84,58,48,255));d.line((22,4,22,111),fill=(140,104,80,255));d.rectangle((6,8,43,11),fill=(112,78,60,255));P=[(8,11),(41,11),(41,70),(35,62),(30,80),(24,66),(17,84),(13,64),(8,74)];d.polygon(P,fill=(120,26,40,255));d.polygon([(8,11),(24,11),(24,66),(17,84),(13,64),(8,74)],fill=(168,40,54,255));d.ellipse((15,24,34,46),fill=(236,186,70,255));d.polygon([(18,42),(20,28),(26,32),(32,26),(30,40),(24,44)],fill=(96,18,32,255));DEC['niban']=um(rim(o))
    DEC['nidra']=um(dgn('statues/statue_dragon',3,rp('#2a1808 #6a4210 #b07a1c #ecb83c #ffe88c #fffce0')));DEC['nihid']=um(dgn('statues/statue_hydra',2,pv));DEC['niosso']=um(ap(cut(LR+'Objects/Small Items/Skeletons A.png',(0,32,64,64))))
    b=DEC['braseiro']['fr'];DEC['nibra']=dict(fr=[reco(f,lambda h,s,v:(150,min(1,s*.9),min(1,v*1.1)) if v>.5 and s>.35 and (h<70 or h>340) else (h,s*.7,v*.9)) for f in b])
# ---------------- 10 starry abyss ----------------
def abismo(DEC):
    vi=rp('#12082e #2c1464 #5428a8 #8a5ce8 #c8a4ff #faf0ff');ci=rp('#04202e #0c4a68 #1c88b0 #4cd0f0 #b4f8ff #ffffff');pe=rp('#0c0818 #1c1434 #322654 #4e4078 #7c6ca8 #b8a8dc')
    def sombra(o,w,h=8):
        s=novo(o.size[0],o.size[1]+h);d=D_(s);c=o.size[0]/2;y=o.size[1]+h-4;d.ellipse((c-w,y-4,c+w,y+3),fill=(10,4,30,120));s.alpha_composite(o);return s
    def cri(r,seed):o=junta((cristal(18,44,r,seed),-16,-4),(cristal(24,68,r,seed+1),0,0),(cristal(16,36,r,seed+2),16,-2));p=o.transpose(Image.FLIP_TOP_BOTTOM).resize((o.size[0],o.size[1]//3),0);return sombra(rim(junta((p,0,p.size[1]-5),(o.crop((0,0,o.size[0],o.size[1]-2)),0,0)),(10,6,26)),20)
    DEC['abcri0']=um(cri(vi,1));DEC['abcri1']=um(cri(ci,5))
    def planeta(c,anel,seed,q=52):
        r=rp(c);o=novo(q+46,q+20);a=np.array(esf(q,q,r,amb=.1));N=ruido(q,q,seed,12);m=(N>.56)&(a[...,3]>0);a[m,:3]=(a[m,:3]*.72).astype(np.uint8);P=Image.fromarray(a);cx,cy=(q+46)//2,(q+20)//2
        def an(f):
            z=novo(*o.size);d=D_(z)
            for k,cc in((0,anel),(4,mix(anel,(0,0,0),.35)),(8,mix(anel,(255,255,255),.35))):d.arc((3+k,cy-11+k*.34,q+42-k,cy+11-k*.34),0 if f else 180,180 if f else 360,fill=(*cc,255),width=3)
            return z.rotate(12,Image.NEAREST)
        if anel:o.alpha_composite(an(0))
        cola(o,P,cx-q//2,cy-q//2)
        if anel:o.alpha_composite(an(1))
        return sombra(rim(o,(10,6,26)),q*.4,12)
    DEC['abpla0']=um(planeta('#3a1230 #7a2450 #c84a6c #f48c84 #ffdcb0',(226,180,120),3));DEC['abpla1']=um(planeta('#0c2448 #18508c #2c94c8 #6cd4e4 #e0fff4',None,7,40));DEC['abpla2']=um(planeta('#1c3a14 #3a7a24 #7cc83c #c4f07c #fcffd8',(150,110,230),9,36))
    def aster(seed,w,h):
        N=ruido(w,h,seed,14);yy,xx=np.mgrid[0:h,0:w];x=(xx-w/2)/(w/2);y=(yy-h/2)/(h/2);a=np.arctan2(y,x);b=.8+.13*np.sin(a*3+seed)+.08*np.sin(a*5+seed*2);d2=np.hypot(x,y);v=.3+.7*np.clip((-x*.4-y*.55)*.8+.52+(N-.5)*.7,0,1);o=pinta(v,pe,d2<b);d=D_(o);R=R_(seed)
        for _ in range(4):X,Y,q=R.randint(w*.25,w*.7),R.randint(h*.25,h*.7),R.randint(2,5);d.ellipse((X-q,Y-q*.7,X+q,Y+q*.7),fill=(*pe[1],255));d.arc((X-q,Y-q*.7,X+q,Y+q*.9),10,170,fill=(*pe[5],255))
        return sombra(rim(o,(10,6,26)),w*.34)
    DEC['abast0']=um(aster(2,58,46));DEC['abast1']=um(aster(5,36,30));DEC['abast2']=um(junta((DEC['abast1']['fr'][0],-22,0),(DEC['abast0']['fr'][0],14,6)))
    def coluna(h,cor):
        o=novo(54,h+30);b=cil(30,h,pe,11);d=D_(b)
        for y in range(14,h,16):d.arc((0,y-4,29,y+7),15,165,fill=(*ci[3],255) if (y//16)%2 else (*pe[1],255))
        cola(o,b,12,14);d=D_(o);d.rectangle((4,8,49,16),fill=(*pe[3],255));d.line((4,8,49,8),fill=(*pe[5],255));y=o.size[1]-12;d.rectangle((6,y,47,y+10),fill=(*pe[3],255));d.line((6,y,47,y),fill=(*pe[5],255))
        if cor:
            a=np.array(o);yy,xx=np.mgrid[0:a.shape[0],0:54];c=h*.42;m=(yy>c+np.abs((xx%13)-6)*.9)&(yy<c+9+np.abs(((xx+5)%11)-5)*.9);t=a.copy();t[m]=0;cima=t.copy();cima[yy>=c+8]=0;baixo=t.copy();baixo[yy<c+6]=0;z=novo(60,a.shape[0]+8);cola(z,Image.fromarray(cima).rotate(-7,Image.NEAREST),5,0);cola(z,Image.fromarray(baixo),2,8);o=z
        return rim(o,(10,6,26))
    DEC['abcol0']=um(coluna(92,0));DEC['abcol1']=um(coluna(96,1));DEC['abcol2']=um(coluna(40,0))
    o=dgn('altars/cheibriados',2,None);DEC['abamp']=um(reco(o,lambda h,s,v:(262,min(1,s*.7+.2),v)));DEC['abolh']=um(dgn('statues/statue_orb',2,pe));DEC['abtri']=um(dgn('statues/statue_triangle',2,ci));DEC['abtwi']=um(dgn('statues/statue_twins',2,pe))
    def arco(f):
        o=novo(110,116);d=D_(o)
        for k in range(18):
            a=k/18*6.283+.17;x,y=55+math.cos(a)*44,58+math.sin(a)*48;c=pe[3+(k%3==0)];d.polygon([(x+math.cos(a)*9-math.sin(a)*8,y+math.sin(a)*9+math.cos(a)*8),(x+math.cos(a)*9+math.sin(a)*8,y+math.sin(a)*9-math.cos(a)*8),(x-math.cos(a)*7+math.sin(a)*6,y-math.sin(a)*7-math.cos(a)*6),(x-math.cos(a)*7-math.sin(a)*6,y-math.sin(a)*7+math.cos(a)*6)],fill=(*c,255),outline=(*pe[1],255))
            if k%3==f%3:d.ellipse((x-2,y-2,x+2,y+2),fill=(*ci[4],255))
        for q in range(9):
            r=34-q*3.6;a0=(f*45+q*40)%360;d.arc((55-r,58-r*1.1,55+r,58+r*1.1),a0,a0+210,fill=(*[vi[3],vi[4],ci[3]][q%3],255),width=3)
        d.ellipse((50,52,60,64),fill=(255,255,255,255));return o
    DEC['abarc']=dict(fr=[arco(f) for f in range(6)])
    o=novo(116,96);d=D_(o)
    for k in range(7):x=8+k*14;y=82-k*11;d.polygon([(x,y),(x+26,y),(x+30,y+7),(x+4,y+7)],fill=(*pe[4],255));d.polygon([(x+4,y+7),(x+30,y+7),(x+28,y+12),(x+6,y+12)],fill=(*pe[2],255));d.line((x,y,x+26,y),fill=(*pe[5],255));d.line((x+6,y+3,x+22,y+3),fill=(*ci[2],255))
    DEC['abesc']=um(sombra(rim(o,(10,6,26)),30))
    def runa(seed):
        R=R_(seed);o=novo(72,46);d=D_(o);c=ci[3];d.ellipse((2,2,69,43),outline=(*c,210),width=2);d.ellipse((12,8,59,37),outline=(*c,150));P=[(36+math.cos(k/5*6.283*2-1.57)*24,23+math.sin(k/5*6.283*2-1.57)*15) for k in range(6)];d.line(P,fill=(*c,200));return o
    DEC['abrun']=um(runa(1));o=novo(46,30);d=D_(o)
    for x,y,q in((8,10,3),(20,18,4),(34,9,3),(28,24,2)):d.polygon([(x,y-q*2),(x+q,y),(x,y+q*2),(x-q,y)],fill=(*vi[4],255));d.line((x,y-q*2,x-q,y),fill=(255,255,255,255))
    DEC['abpo']=um(rim(o,(10,6,26)))
    o=novo(70,70);d=D_(o);cola(o,esf(62,62,rp('#4a4a66 #8a8aac #c4c4e0 #f4f4ff'),amb=.2),4,4);a=np.array(o);yy,xx=np.mgrid[0:70,0:70];a[(xx-48)**2+(yy-26)**2<27**2]=0;DEC['ablua']=um(sombra(rim(Image.fromarray(a),(10,6,26)),16))
# ---------------- things of the rules ----------------
def regras(DEC):
    """front leaves of the corn, whirlwind, hourglass and bubble vent"""
    for i in range(2):
        f=DEC['mlh%d'%(i+1)]['fr'][0];w,h=f.size;c=f.crop((0,h-30,w,h));a=np.array(c);a[:3,::2]=0;a[3:6,1::3]=0;DEC['mlf%d'%i]=um(Image.fromarray(a))
    tw=[]
    for k in range(1,5):
        im=dcss.raw('twister%d'%k);im=dcss.grow(im.crop(im.getbbox()),2);tw.append(lumi(im,rp('#2c5a5c #5a9a8c #98d4b8 #d4f6dc #ffffff')))
    W=max(i.size[0] for i in tw);H=max(i.size[1] for i in tw);DEC['tfred']=dict(fr=[cola(novo(W,H),i,(W-i.size[0])//2,H-i.size[1]) for i in tw])
    DEC['tfampu']=um(dgn('altars/cheibriados',2,rp('#2a1408 #6a4210 #b4801e #f0c040 #ffe890 #fffbe0')))
    o=novo(60,40);d=D_(o);pe=rp('#0a2434 #16485a #2c7480 #5aa8a4 #b0e8d4')
    for x,y,a,b in((8,24,20,14),(38,24,20,14),(20,28,24,12)):o.alpha_composite(esf(a,b,pe),(x-2,y-2))
    d=D_(o);d.ellipse((17,16,43,30),fill=(*pe[1],255));d.ellipse((20,17,40,28),fill=(8,18,34,255));d.arc((17,16,43,30),150,330,fill=(*pe[4],255),width=2);DEC['tfbolh']=um(rim(o,(6,16,30)))
def monta(addt,SETS,DEC,g):
    antes=set(DEC);pisos(addt,SETS,g);milharal(DEC);encantados(DEC,g);colmeia(DEC);farao(DEC);submerso(DEC,g);castelo(DEC);estacao(DEC);cidade(DEC);dragoes(DEC);abismo(DEC);regras(DEC);return [k for k in DEC if k not in antes]
def _base():
    """what the lands borrow from the older ones, for the preview"""
    import contextlib,io
    with contextlib.redirect_stdout(io.StringIO()):
        import build_maps as M
    return M
def mostra(nomes,DEC,cor,arq,W=1200):
    o=Image.new('RGBA',(W,2600),(*hx(cor),255));d=D_(o);x=y=0;rh=0
    for n in nomes:
        f=DEC[n]['fr'][0];w=max(f.size[0],30)+8
        if x+w>W:x=0;y+=rh+14;rh=0
        o.alpha_composite(f,(x,y+11));d.text((x,y),n,fill=(255,255,120));x+=w;rh=max(rh,f.size[1])
    o=o.crop((0,0,W,y+rh+14));o.save(arq);print(arq,o.size)
