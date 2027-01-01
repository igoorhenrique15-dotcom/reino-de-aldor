# Terrain tiles (auto-tiling by corners) and decorations for the 6 maps -> src/mapdata.js
import sys,os,io,json,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage
LR='/home/claude/ext/LPC-revised/';T=LR+'Terrain/';LO='/home/claude/ext/LiberatedPixelCup/tileset/original/';JG='/home/claude/ext/rpg-pixel-pack/';DC='/home/claude/ext/crawl-tiles/releases/Nov-2015/'
C={}
def im(p):
    if p not in C:C[p]=Image.open(p).convert('RGBA')
    return C[p]
def tile(p,x,y): return im(p).crop((x*32,y*32,x*32+32,y*32+32))
# ---------------- terrain ----------------
TILES=[];KEY={}
def addt(t):
    k=t.tobytes()
    if k not in KEY:KEY[k]=len(TILES);TILES.append(t)
    return KEY[k]
def over(a,b):
    r=a.copy();r.alpha_composite(b);return r
YY,XX=np.mgrid[0:32,0:32]
def diag(a,b,first):
    """two opposite corners: tiles that also carry the ground around them are cut along the diagonal, the others are stacked"""
    A,B=np.array(a),np.array(b)
    if min(A[...,3].min(),B[...,3].min())<250: return over(a,b)
    return Image.fromarray(np.where(first[...,None],A,B))
def auto(p,ox,oy,ix,iy,full):
    """corner mask: TL=1 TR=2 BL=4 BR=8 where this terrain is present"""
    g=lambda x,y:tile(p,x,y)
    m={8:g(ox,oy),12:g(ox+1,oy),4:g(ox+2,oy),10:g(ox,oy+1),5:g(ox+2,oy+1),2:g(ox,oy+2),3:g(ox+1,oy+2),1:g(ox+2,oy+2),7:g(ix,iy),11:g(ix+1,iy),13:g(ix,iy+1),14:g(ix+1,iy+1)}
    m[6]=diag(m[2],m[4],XX>YY);m[9]=diag(m[1],m[8],XX+YY<31.5)
    return {'m':[-1]+[addt(m[k]) if k in m else -1 for k in range(1,15)]+[-1],'f':[addt(g(x,y)) for x,y in full]}
SETS={}
G6=[(3,1),(4,1),(5,1),(3,2),(4,2),(5,2)]
for nm,f in (('grama','summer'),('gramap','spring'),('gramao','autumn'),('neve','winter')):
    p=T+'terrain_%s.png'%f;SETS[nm]=auto(p,0,0,0,6,G6)
    SETS['agua_'+nm]=auto(p,0,10,0,13,[(12,16),(13,16),(12,17),(13,17),(1,11),(1,11)])
SETS['gelo']=auto(T+'terrain_winter_ice.png',0,10,0,13,[(12,16),(13,16),(12,17),(13,17),(1,11)])
D6=[(3,3),(4,3),(5,3),(3,4),(4,4),(5,4)]
SETS['terra']={'f':[addt(tile(T+'terrain_summer.png',x,y)) for x,y in D6]}
SETS['pedragelo']={'f':[addt(tile(T+'terrain_winter.png',x,y)) for x,y in D6]}
SETS['trilha']=auto(T+'terrain_summer.png',9,0,9,3,[(3,5),(4,5),(5,5)])
SETS['areia']={'f':[addt(tile(T+'terrain_summer.png',x,5)) for x in (3,4,5)]}
SETS['duna']=auto(T+'terrain_summer.png',9,5,9,8,[(3,6),(4,6),(5,6)])
SETS['oasis']=auto(T+'terrain_summer.png',0,20,3,20,[(1,21),(1,21),(12,16),(13,17)])
LV=LO+'Sharm/lava/';SETS['lava']=auto(LV+'lava.png',0,2,1,0,[(0,5),(1,5),(2,5)])
# volcanic rock: darker and lighter variants of the LPC lava rock
rk=[tile(LV+'lavarock.png',x,5) for x in (0,1,2)]
def tone(t,m,a=(0,0,0)):
    x=np.array(t).astype(np.float32);x[...,:3]=np.clip(x[...,:3]*m+np.array(a),0,255);return Image.fromarray(x.astype(np.uint8))
def soft(t,k):
    x=np.array(t).astype(np.float32);m=x[...,:3].reshape(-1,3).mean(0);x[...,:3]=m+(x[...,:3]-m)*k;return Image.fromarray(np.clip(x,0,255).astype(np.uint8))
SETS['rocha']={'f':[addt(tone(soft(q,.62),1.35,(30,14,14))) for t in rk for q in (t,t.transpose(Image.FLIP_LEFT_RIGHT),t.transpose(Image.FLIP_TOP_BOTTOM))]}
# crypt: studded stone floor + carpet
FT=LR+'Structure/Floor/Tile C.png'
SETS['laje']={'f':[addt(tile(FT,x,y)) for x,y in ((0,6),(1,6),(0,7),(1,7))]}
SETS['lajeb']={'f':[addt(tile(FT,x,y)) for x,y in ((2,6),(3,6),(2,7),(3,7))]}
GC=LR+'Structure/Floor/Geometric Carpet A.png'
SETS['praca']={'f':[addt(tile(FT,x,y)) for x,y in ((0,1),(1,1),(1,1),(0,1),(0,0),(1,0))]}
SETS['pracab']={'f':[addt(tile(FT,x,y)) for x,y in ((0,3),(1,3),(1,3),(0,3),(0,2),(1,2))]}
SETS['tapete']=auto(GC,2*7+1,4*3,2*7+4,4*3,[(2*7+2,4*3+1)])
# ---------------- six newer maps ----------------
def lum(c): return c[...,:1]*.3+c[...,1:2]*.59+c[...,2:3]*.11
def ramp(l,stops):
    """luminance -> colour, linear between (value, rgb) stops"""
    x=np.array([v for v,_ in stops],np.float32);C_=np.array([c for _,c in stops],np.float32);return np.stack([np.interp(l[...,0],x,C_[:,k]) for k in range(3)],-1)
def rec(t,f):
    a=np.array(t).astype(np.float32);a[...,:3]=np.clip(f(a[...,:3]),0,255);return Image.fromarray(a.round().astype(np.uint8))
def rset(S0,f):
    """same auto-tile set with other colours"""
    return {k:[addt(rec(TILES[i],f)) if i>=0 else -1 for i in v] for k,v in S0.items()}
isg=lambda c:((c[...,1:2]>c[...,0:1]+6)&(c[...,1:2]>c[...,2:3]+6))
isw=lambda c:(c[...,2:3]>c[...,0:1]+24)
iss=lambda c:((c[...,0:1]>c[...,2:3]+24)&(c[...,0:1]>c[...,1:2]))
# coast: pale sand, turquoise shallows, deep blue
def sand(c): return np.where(iss(c),c+(np.array([255,240,204])-c)*.5,c)
def sea(c):
    l=lum(c);w=ramp(l,[(30,(12,60,120)),(50,(20,84,150)),(75,(22,118,176)),(105,(34,158,196)),(118,(44,172,204)),(150,(90,206,220)),(205,(196,246,244)),(230,(236,255,252))]);return np.where(isw(c)|((c[...,2:3]>c[...,0:1]+8)&(l>120)),w,sand(c))
PS=T+'terrain_summer.png'
SETS['praia']=rset(SETS['areia'],sand);SETS['dunap']=rset(SETS['duna'],sand)
SETS['mar']=rset(auto(PS,5,20,8,20,[(1,21),(1,21),(12,16),(13,17),(12,17),(13,16)]),sea)
def deepf(c): l=lum(c);return ramp(l,[(90,(18,86,152)),(108,(24,100,166)),(115,(26,104,170))])
SETS['fundo']=rset(auto(PS,0,23,3,23,[(1,24)]),sea);SETS['fundo']['f']=[addt(rec(tile(PS,x,y),deepf)) for x,y in ((1,21),(1,21),(12,16),(13,17))]
# full deep tile and the inside of the edge tiles must share one colour
_d=np.array(TILES[SETS['fundo']['m'][1]]);_e=np.array(rec(tile(PS,1,24),sea))[0,0,:3];_f=np.array(TILES[SETS['fundo']['f'][0]])[0,0,:3]
def fixd(c): return np.where((np.abs(c-_e.astype(np.float32)).sum(-1,keepdims=True)<4),_f.astype(np.float32),c)
SETS['fundo']['m']=[addt(rec(TILES[i],fixd)) if i>=0 else -1 for i in SETS['fundo']['m']]
# swamp: dark moss, mud and murky water
def swamp(c):
    l=lum(c);return np.where(isg(c),ramp(l,[(20,(10,20,18)),(60,(26,46,34)),(95,(44,68,40)),(115,(58,84,44)),(150,(98,120,58))]),np.where(isw(c),ramp(l,[(40,(16,34,30)),(95,(38,62,46)),(112,(50,78,50)),(150,(90,120,72))]),ramp(l,[(20,(14,12,14)),(60,(44,34,28)),(110,(78,66,48)),(160,(110,96,70))])))
SETS['lama']=rset(SETS['terra'],lambda c:ramp(lum(c),[(90,(48,42,34)),(112,(66,58,44)),(135,(82,72,54)),(150,(96,84,62))]));SETS['gramab']=rset(SETS['grama'],swamp);SETS['agua_b']=rset(SETS['agua_grama'],swamp)
# castle gardens at night: violet grass, dark water, cobblestones
def night(c):
    l=lum(c);return np.where(isg(c),ramp(l,[(20,(14,12,32)),(60,(34,32,66)),(95,(54,56,100)),(115,(66,70,118)),(150,(108,116,172))]),np.where(isw(c),ramp(l,[(40,(16,10,40)),(95,(42,28,84)),(112,(54,36,102)),(150,(112,84,170))]),ramp(l,[(20,(14,10,22)),(60,(46,36,56)),(110,(84,72,96)),(160,(120,108,132))])))
SETS['gramac']=rset(SETS['grama'],night);SETS['agua_c']=rset(SETS['agua_grama'],night)
def cobble(seed):
    """rounded paving stones; the pattern repeats every 32 px so tiles match on all sides"""
    import random;rd=random.Random(5);pts=[]
    for j in range(4):
        for i in range(4): pts.append((i*8+4*(j%2)+4+rd.uniform(-1.6,1.6),j*8+4+rd.uniform(-1.4,1.4),rd.random()))
    r2=random.Random(seed);tn=[r2.uniform(-1,1) for _ in pts];o=np.zeros((32,32,4),np.uint8);K=[(38,34,54),(62,60,84),(80,80,104),(98,98,122),(120,120,144)]
    for y in range(32):
        for x in range(32):
            ds=sorted((math.hypot(((x-px+16)%32)-16,((y-py+16)%32)-16),n,((x-px+16)%32)-16,((y-py+16)%32)-16) for n,(px,py,_) in enumerate(pts));d,n,dx,dy=ds[0];g=ds[1][0]-d
            k=0 if g<1.15 else 2+(1 if tn[n]>.35 else -1 if tn[n]<-.6 else 0)+(1 if dx+dy<-2.6 else -1 if dx+dy>4.4 else 0);o[y,x]=(*K[max(0,min(4,k))],255)
    return Image.fromarray(o)
import math
SETS['calc']={'f':[addt(cobble(q)) for q in range(6)]}
# clockwork fortress: riveted plates, walkways with warning stripes, glowing acid
def plate(kind):
    o=np.zeros((32,32,4),np.uint8);K=[(28,32,46),(44,50,68),(58,66,86),(70,80,102),(86,98,120),(128,142,160)];rg=np.random.RandomState(kind+3)
    for y in range(32):
        for x in range(32):
            k=3 if (y*3+rg.randint(0,2))%7 else 2
            if x in(0,31) or y in(0,31): k=0
            elif x==1 or y==1: k=4
            elif x==30 or y==30: k=1
            if kind==1 and 8<=x<=23 and 9<=y<=22: k=0 if (y-9)%4 in(0,1) else 4 if (y-9)%4==2 else 2
            if kind==2 and 4<=x<=27 and 4<=y<=27: q=((x+y)%8,(x-y)%8);k=4 if (q[0]==0 and (x//4+y//4)%2==0) or (q[1]==0 and (x//4+y//4)%2==1) else 3
            if kind==3 and (x in(15,16) or y in(15,16)) and k not in(0,): k=1 if x==15 or y==15 else 4
            o[y,x]=(*K[k],255)
    for a,b in ((4,4),(27,4),(4,27),(27,27)): o[b,a]=(*K[5],255);o[b,a+1]=(*K[4],255);o[b+1,a]=(*K[4],255);o[b+1,a+1]=(*K[0],255)
    return Image.fromarray(o)
SETS['metal']={'f':[addt(plate(k)) for k in (0,0,3,0,2,1)]}
def presence(m,x,y): return bool(m>>((1 if x>=16 else 0)+(2 if y>=16 else 0))&1)
def walk(m):
    o=np.zeros((32,32,4),np.uint8);K=[(40,26,22),(74,50,38),(100,70,48),(124,90,60),(156,118,78),(204,166,112)]
    for y in range(32):
        for x in range(32):
            if not presence(m,x,y): continue
            d=99
            for yy in range(max(0,y-7),min(32,y+8)):
                for xx in range(max(0,x-7),min(32,x+8)):
                    if not presence(m,xx,yy): d=min(d,max(abs(xx-x),abs(yy-y)))
            if d==1: c=(22,18,24)
            elif d<=5: c=((236,184,48) if (x+y)%8<4 else (40,36,44)) if d>2 else ((255,220,110) if (x+y)%8<4 else (66,60,70))
            elif d==6: c=(22,18,24)
            else:
                a,b=x%16,y%16;k=2
                if a==0 or b==0: k=0
                elif a==1 or b==1: k=3
                elif (a in(4,12) and b in(4,12)): k=4
                elif (a+b)%8==0 and 3<a<14 and 3<b<14: k=3
                c=K[k]
            o[y,x]=(*c,255)
    return Image.fromarray(o)
SETS['grade']={'m':[-1]+[addt(walk(m)) for m in range(1,15)]+[-1],'f':[addt(walk(15))]}
# acid tanks: a steel rim with rivets, the tank wall on the far side and a slow bubbling liquid
AC=[(24,92,52),(32,112,58),(42,134,62),(62,164,70)]
def liquid(x,y):
    a=2*math.pi/32;v=math.sin(a*(x+3*math.sin(a*y)))*.55+math.sin(a*(2*y+4*math.sin(a*x)))*.75+math.sin(a*(x+3*y))*.35
    return AC[0 if v<-.85 else 1 if v<.15 else 2 if v<1.05 else 3]
def bubble(o,cx,cy,r):
    for y in range(-r-1,r+2):
        for x in range(-r-1,r+2):
            d=math.hypot(x,y)
            if d<=r+.35: o[cy+y,cx+x]=(*((168,244,122) if d>r-.75 else (74,178,78)),255)
    o[cy-max(1,r-1),cx-max(1,r-1)]=(238,255,206,255);o[cy+r+1,cx-1:cx+2]=(*AC[0],255)
def tank(m,kind=0):
    o=np.zeros((32,32,4),np.uint8)
    for y in range(32):
        for x in range(32):
            if not presence(m,x,y): continue
            d=99;up=99
            for yy in range(max(0,y-8),min(32,y+9)):
                for xx in range(max(0,x-8),min(32,x+9)):
                    if not presence(m,xx,yy): d=min(d,max(abs(xx-x),abs(yy-y)))
            for yy in range(y,-1,-1):
                if not presence(m,x,yy): up=y-yy;break
            if d==1: c=(16,18,24)
            elif d==2: c=(178,192,208)
            elif d==3: c=(222,232,240) if (x%8==4 or y%8==4) else (130,144,164)
            elif d==4: c=(90,102,122)
            elif d==5: c=(14,20,26)
            elif up<=11: c=((20,58,50) if x%4 else (12,38,36)) if up<=8 else (18,74,52)
            elif up==12: c=(150,236,112) if (x*5)%7<5 else (96,204,88)
            elif d==6: c=AC[0]
            else: c=liquid(x,y)
            o[y,x]=(*c,255)
    if m==15:
        for x0,y0,w in ((5,6,5),(20,13,6),(9,22,4),(24,27,4)):
            if (x0+kind)%3: o[y0,x0:x0+w]=(116,214,92,255)
        for cx,cy,r in {1:((10,14,2),),2:((22,20,3),(14,9,1)),3:((8,24,1),(25,8,2),(19,25,1))}.get(kind,()): bubble(o,cx,cy,r)
    return Image.fromarray(o)
SETS['acido']={'m':[-1]+[addt(tank(m)) for m in range(1,15)]+[-1],'f':[addt(tank(15,k)) for k in (0,0,1,2,3)]}
# celestial temple: open sky, clouds with puffy edges, gold-trimmed marble
def skyt(k):
    o=np.zeros((32,32,4),np.uint8);o[...]=(118,176,238,255);rg=np.random.RandomState(k)
    if k:
        for _ in range(2+k%2):
            y=rg.randint(4,28);x=rg.randint(3,14);w=rg.randint(8,14);o[y,x:x+w]=(142,194,246,255);o[y+1,x+3:x+w-2]=(132,186,242,255)
    return Image.fromarray(o)
SETS['ceu']={'f':[addt(skyt(k)) for k in (0,0,1,2,3)]}
CW_=[(136,170,222),(188,212,244),(220,233,251),(240,247,255)]
def cfield(m,x,y):
    P=[(0,0,19.5,1),(32,0,19.5,2),(0,32,19.5,4),(32,32,19.5,8)];v=-99
    for px,py,r,b in P:
        if m&b: v=max(v,r-math.hypot(x-px,y-py))
    for (px,py,r,b) in ((16,0,15,3),(16,32,15,12),(0,16,15,5),(32,16,15,10)):
        if m&b==b: v=max(v,r-math.hypot(x-px,y-py))
    if bin(m).count('1')>=3: v=max(v,12-math.hypot(x-16,y-16))
    return v
def cl(m):
    o=np.zeros((32,32,4),np.uint8)
    for y in range(32):
        for x in range(32):
            v=cfield(m,x+.5,y+.5)
            if v<=0: continue
            w=min(v,cfield(m,x+.5,y+4.5)+1.2);k=0 if v<1.3 else 1 if w<3.2 else 2 if w<6.4 else 3;o[y,x]=(*CW_[k],255)
    return Image.fromarray(o)
def clf(k):
    o=np.zeros((32,32,4),np.uint8);o[...]=(*CW_[3],255);rg=np.random.RandomState(k+11)
    for _ in range((0,1,2,2)[k%4]):
        cx,cy,r=rg.randint(10,22),rg.randint(12,22),rg.randint(5,9)
        for a in range(200,345,3): x=cx+r*math.cos(math.radians(a));y=cy+r*.8*math.sin(math.radians(a));o[int(y),int(x)]=(*CW_[2],255);o[int(y)+1,int(x)]=(*CW_[2],255) if a%2 else o[int(y)+1,int(x)]
    return Image.fromarray(o)
SETS['nuvem']={'m':[-1]+[addt(cl(m)) for m in range(1,15)]+[-1],'f':[addt(clf(k)) for k in (0,0,1,2,3)]}
FA=LR+'Structure/Floor/Floral Carpet A.png';_m=auto(FA,1,0,4,0,[(2,1)])
def marble(c):
    l=lum(c);au=(c[...,0:1]>c[...,2:3]+58);return np.where(au,c*np.array([1.03,1.05,1.0]),ramp(l,[(90,(150,166,206)),(150,(186,199,230)),(190,(206,216,240)),(215,(226,233,249)),(235,(238,243,254))]))
SETS['marmore']=rset(_m,marble)
# ---------------- decorations ----------------
DEC={}
def largest(a,keep=1,grow=1):
    A=np.array(a);al=A[...,3]>8
    if not al.any(): return a
    lab,n=ndimage.label(ndimage.binary_dilation(al,iterations=grow),structure=np.ones((3,3)))
    if n>keep:
        sz=ndimage.sum(al,lab,range(1,n+1));ok=np.argsort(sz)[::-1][:keep]+1;A[~np.isin(lab,ok)]=0
    r=Image.fromarray(A);return r.crop(r.getbbox())
def deco(name,p,box,keep=1,anim=1,grow=1,**meta):
    frs=[]
    if anim>1:
        w=(box[2]-box[0]);sub=[im(p).crop((box[0]+w*i,box[1],box[2]+w*i,box[3])) for i in range(anim)]
        u=None
        for s in sub:
            b=s.getbbox();u=b if u is None else (min(u[0],b[0]),min(u[1],b[1]),max(u[2],b[2]),max(u[3],b[3]))
        frs=[s.crop(u) for s in sub]
    else: frs=[largest(im(p).crop(box),keep,grow)]
    DEC[name]=dict(fr=frs,**meta)
def recol(im_,f): 
    a=np.array(im_).astype(np.float32);a[...,:3]=np.clip(f(a[...,:3]),0,255);return Image.fromarray(a.astype(np.uint8))
for s,(f,rows) in {'s':('summer','abc'),'p':('spring','abc'),'o':('autumn','abc'),'w':('winter','abc')}.items():
    p=T+'trees_%s.png'%f
    for r,y in enumerate((0,1,2)):
        if s=='w' and r: break
        a={0:(10,142),1:(142,256),2:(266,400)}[y]
        for k,x in enumerate((128,224,320,416)):
            if r==1 and k==3: box=(x,110,x+96,240)
            elif r==1 and k==2: box=(x,170,x+96,258)
            elif r==2 and k==3: box=(x,266,x+96,353)
            elif k==3: box=(x,10,x+96,97)
            else: box=(x,a[0],x+96,a[1])
            deco('t%s%d%d'%(s,r,k),p,box)
    for k,x in enumerate((128,224,320,416)): deco('t%sn%d'%(s,k),p,(x,(386,386,418,354)[k],x+96,(498,504,514,498)[k]))
    if s=='s': deco('seca',p,(0,268,96,400));deco('toco',p,(16,430,80,474))
for s,f in (('s','summer'),('p','spring'),('o','autumn'),('w','winter')):
    p=T+'plants_%s.png'%f
    deco('b%s0'%s,p,(0,0,32,32),grow=0);deco('b%s1'%s,p,(32,0,64,33),grow=0)
    if s!='w':
        for k in range(4): deco('l%s%d'%(s,k),p,(64+32*k,0,96+32*k,33),grow=0)
    for k,b in enumerate(((258,18,290,54),(290,18,322,54),(322,18,352,54),(352,0,384,54),(384,0,416,54),(416,0,446,54))): deco('g%s%d'%(s,k),p,b)
p=T+'plants_summer.png'
deco('cip0',p,(0,66,28,130),grow=0);deco('cip1',p,(30,66,64,130),grow=0);deco('sam0',p,(96,72,158,130));deco('sam1',p,(158,72,256,132))
deco('vit0',p,(384,70,416,92));deco('vit1',p,(416,70,448,92));deco('vit2',p,(384,134,416,156));deco('jun0',p,(452,66,480,92));deco('jun1',p,(480,66,510,92))
p=T+'flowers.png'
for k in range(9): deco('fl%d'%k,p,(k*32,0,k*32+32,33));deco('fm%d'%k,p,(k*32,34,k*32+32,66));deco('fs%d'%k,p,(k*32,98,k*32+32,122))
p=T+'mushrooms.png'
for k,(x,y) in enumerate(((96,0),(128,0),(160,0),(96,32),(128,32),(160,32),(96,64),(128,64),(160,64),(96,96),(128,96),(160,96),(0,96),(32,96),(64,96))): deco('cg%d'%k,p,(x,y,x+32,y+32))
def rocks(pref,path,oy):
    for k,b in enumerate(((0,0,64,94),(64,0,120,64),(122,0,190,62),(62,62,124,96),(128,66,160,97),(160,74,192,97),(0,94,62,128),(62,94,122,128),(126,96,162,128),(164,102,190,120))):
        deco('%s%d'%(pref,k),path,(b[0],b[1]+oy,b[2],b[3]+oy),grow=0)
rocks('rc',T+'Rocks, Grasslands.png',0);rocks('ra',T+'Rocks, Grasslands.png',128);rocks('rg',T+'Rocks, Grasslands.png',256);rocks('rv',T+'Rocks, Cliffs.png',0)
for k in range(10):  # obsidian: dark version of the cliff rocks
    f=DEC['rv%d'%k]['fr'][0];DEC['ro%d'%k]=dict(fr=[recol(f,lambda c:c.mean(-1,keepdims=True)*np.array([.5,.4,.46])+np.array([14,8,14]))])
P=JG+'environments/props/'
deco('poco',P+'well.png',(0,0,32,32));deco('palma',P+'tree_palm.png',(0,0,64,64));deco('salgueiro',P+'tree_willow.png',(0,0,64,64));deco('coggig',P+'mushroom_giant.png',(0,0,32,64))
deco('cacto',JG+'environments/tilesets/desert.png',(128,96,160,128),1)
A=JG+'animations/';deco('fogueira',A+'fire/campfire.png',(0,0,32,32),anim=6);deco('braseiro',A+'fire/brazier.png',(0,0,32,64),anim=4);deco('portal',A+'portals/portal_magic.png',(0,0,64,64),anim=8);deco('cristal',A+'props/crystal_glow.png',(0,0,32,32),anim=4)
deco('barril',LO+'Sharm/object/barrel.png',(0,0,32,48));deco('barris',LO+'Sharm/object/barrel.png',(64,0,128,64));deco('bau',LO+'Sharm/object/chests.png',(0,0,32,32));deco('bauab',LO+'Sharm/object/chests.png',(0,64,32,96))
deco('fonte',LR+'Structure/Misc/Fountain A.png',(0,0,64,96))
for k,x in enumerate((96,128,192,224)): deco('pil%d'%k,LR+'Structure/Pillars/Stone Pillar A.png',(x,(192,192,96,96)[k],x+32,(192,192,96,96)[k]+96))
S=DC+'dngn/statues/';AL=DC+'dngn/altars/'
for k,n in enumerate(('statue_angel','statue_dragon','statue_sword','statue_ancient_hero','statue_wraith','statue_demonic_bust','statue_cerebov','statue_princess')): deco('est%d'%k,S+n+'.png',(0,0,32,32),9)
for k in range(1,7): deco('col%d'%k,S+'crumbled_column_%d.png'%k,(0,0,32,32),9)
V=DC+'dngn/vaults/';deco('sarc',V+'sarcophagus_sealed.png',(0,0,32,32),9)
for n,f in (('al_forca','okawaru'),('al_ouro','gozag1'),('al_vida','elyvilon'),('al_tempo','cheibriados'),('al_escudo','zin'),('al_arcano','sif_muna')): deco(n,AL+f+'.png',(0,0,32,32),9)
# cactus keeps the sand background of the tileset: key it out
f=DEC['cacto']['fr'][0]
def key(name,p,box):
    a=np.array(im(p).crop(box)).astype(int);g=(a[...,1]>a[...,0]+6)|((a[...,:3].sum(-1)<150))
    lab,n=ndimage.label(g,structure=np.ones((3,3)));sz=ndimage.sum(g,lab,range(1,n+1));k=int(np.argmax(sz))+1;b=np.array(im(p).crop(box));b[lab!=k]=0;r=Image.fromarray(b);DEC[name]=dict(fr=[r.crop(r.getbbox())])
key('cacto',JG+'environments/tilesets/desert.png',(128,96,160,128))
# ---------------- village and landmarks ----------------
BD=JG+'buildings/'
for n,f in (('cs_fer','blacksmiths/blacksmith_timber'),('cs_loj','shops/shop_general'),('cs_poc','shops/shop_potion'),('cs_cha','shops/shop_bakery'),('cs_cel','farms/farm_stable'),('cs_ver','farms/farm_red_barn'),('cs_pou','inns/inn_tavern'),('cs_cas','castles/castle_royal'),('cs_tor','wizard_towers/tower_arcane'),('cs_ped','small_houses/house_small_stone'),('cs_cot','small_houses/house_small_cottage'),('cs_pal','small_houses/house_small_thatch'),
 ('cs_log','small_houses/house_small_log'),('cs_vil','large_houses/house_large_villa'),('tw_dru','wizard_towers/tower_druid'),('tw_esc','wizard_towers/tower_dark'),('tw_gel','wizard_towers/tower_frost'),('ca_des','castles/castle_desert'),('ca_gel','castles/castle_frost'),('ca_esc','castles/castle_dark')):
    b=im(BD+f+'.png');deco(n,BD+f+'.png',(0,0)+b.size,3)
def snowy(n,out):
    """green roof -> snow"""
    a=np.array(DEC[n]['fr'][0]).astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2];m=(g>r+8)&(g>b)&(a[...,3]>0);l=(.3*r+.59*g+.11*b)[...,None]/90
    c=np.array([150,178,214])+(np.array([250,253,255])-np.array([150,178,214]))*np.clip(l*1.15-.25,0,1);a[...,:3]=np.where(m[...,None],c,a[...,:3]);DEC[out]=dict(fr=[Image.fromarray(np.clip(a,0,255).astype(np.uint8))])
snowy('cs_log','cs_nev')
OB=LR+'Objects/';OF=OB+'Furniture/';OS=OB+'Small Items/'
deco('poste',OF+'Lighting, Outdoors.png',(0,0,32,96));deco('arvnat',OF+'Christmas Tree.png',(0,0,96,128),anim=2)
for k,b in enumerate(((0,0,30,30),(32,0,64,34),(64,0,84,32),(96,0,128,32),(0,32,30,62),(32,32,64,64),(96,32,128,64),(128,0,160,32))):deco('pres%d'%k,OS+'Presents.png',b)
for k,b in enumerate(((0,32,32,96),(32,32,64,96),(32,0,64,96),(64,0,96,96),(96,0,128,34),(128,0,160,34),(96,34,128,96),(128,34,160,96))):deco('vaso%d'%k,OF+'Planter.png',b)
deco('feno',OS+'Hay & Straw.png',(0,0,64,96));deco('feno2',OS+'Hay & Straw.png',(64,0,128,96));deco('barrig',OF+'Barrel.png',(0,0,32,64));deco('barrim',OF+'Barrel.png',(92,0,160,64))
deco('cocho',OF+'Trough.png',(192,192,256,256));deco('cesto',OS+'Baskets A.png',(64,0,96,32));deco('ossos',OS+'Skeletons A.png',(0,0,64,64),3);deco('esq',OS+'Skeletons A.png',(64,0,96,64))
deco('lenha',OS+'Lumber.png',(128,0,160,32));deco('lenha2',OS+'Lumber.png',(0,62,64,96));deco('banco',JG+'furniture/chairs/chair_bench.png',(0,0)+im(JG+'furniture/chairs/chair_bench.png').size);deco('r_pil',P+'pillar_ruin.png',(0,0,32,64));deco('r_est',P+'statue_ruin.png',(0,0,32,64));deco('chaf',P+'fountain.png',(0,0,64,64))
_c=im(OF+'Cauldron.png');_f=[_c.crop((0,32*k,32,32*k+32)) for k in range(1,5)];DEC['cald']=dict(fr=_f)
_c=im(OS+'Fire, Camp.png');_f=[_c.crop((32*k,32,32*k+32,64)) for k in range(4)];_u=None
for q in _f:
    b=q.getbbox();_u=b if _u is None else (min(_u[0],b[0]),min(_u[1],b[1]),max(_u[2],b[2]),max(_u[3],b[3]))
DEC['fogo2']=dict(fr=[q.crop(_u) for q in _f])
_c=im(LR+'Structure/Fences/Plain Fence A.png');DEC['cercah']=dict(fr=[(lambda q:q.crop(q.getbbox()))(_c.crop((0,96,96,128)))]);DEC['cercav']=dict(fr=[(lambda q:q.crop(q.getbbox()))(_c.crop((96,0,128,64)))])
# wooden bridge, walked from top to bottom: ends + repeated planks
_c=im(LR+'Structure/Bridges/Wood Bridge A - Rails.png').crop((0,96,96,176));_h=_c.size[1];_b=Image.new('RGBA',(96,176),(0,0,0,0));_b.paste(_c.crop((0,0,96,56)),(0,0));_b.paste(_c.crop((0,24,96,56)),(0,56));_b.paste(_c.crop((0,24,96,56)),(0,88));_b.paste(_c.crop((0,24,96,_h)),(0,120));DEC['ponte']=dict(fr=[_b.crop(_b.getbbox())])
# ---------------- scenery of the newer maps ----------------
import deco_new,dcss
for n,f in deco_new.D.items(): DEC[n]=dict(fr=f if isinstance(f,list) else [f])
_g=lambda q:q.crop(q.getbbox())
for k in range(3): DEC['mangue%d'%k]=dict(fr=[dcss.grow(_g(dcss.unshadow(im(DC+'dngn/trees/mangrove%d.png'%(k+1)).copy(),.3)),2)])
def recs(n,out,f): DEC[out]=dict(fr=[recol(q,f) for q in DEC[n]['fr']])
murk=lambda c:swamp(c) if False else c*np.array([.62,.72,.56])+np.array([4,8,8])
recs('salgueiro','salgb',lambda c:c*np.array([.7,.78,.62])+np.array([0,4,8]));recs('ts20','tb0',murk);recs('ts22','tb2',murk);recs('tw01','retor',lambda c:c*np.array([.8,.8,.78]));recs('cs_pal','cs_bru',lambda c:c*np.array([.56,.66,.5])+np.array([4,8,6]))
recs('seca','secan',lambda c:lum(c)*np.array([.62,.56,.82])+np.array([4,2,14]));recs('tw01','retorn',lambda c:lum(c)*np.array([.66,.58,.86])+np.array([4,2,14]));recs('tsn0','pinn',lambda c:lum(c)*np.array([.7,.72,1.15])+np.array([2,2,14]));recs('tsn3','pinn3',lambda c:lum(c)*np.array([.7,.72,1.15])+np.array([2,2,14]))
for k in range(4): recs('ls%d'%k,'lb%d'%k,murk);recs('ls%d'%k,'ln%d'%k,lambda c:lum(c)*np.array([.75,.78,1.2])+np.array([4,2,18]))
for k in range(6): recs('gs%d'%k,'gb%d'%k,murk);recs('gs%d'%k,'gn%d'%k,lambda c:lum(c)*np.array([.72,.76,1.15])+np.array([4,2,18]))
for k in range(2): recs('jun%d'%k,'junb%d'%k,murk)
for k in (0,1,2): recs('vit%d'%k,'vitb%d'%k,murk)
glowc=lambda a,b:(lambda c:np.where(c[...,0:1]>c[...,2:3]+18,ramp(lum(c),[(0,(10,20,20)),(60,a),(150,b),(230,(240,255,240))]),c))
for k,(a,b) in enumerate((((20,130,110),(120,255,200)),((70,150,40),(200,255,110)),((40,90,190),(130,210,255)))): DEC['cgv%d'%k]=dict(fr=[dcss.grow(recol(DEC['cg%d'%(0,3,9)[k]]['fr'][0],glowc(a,b)),1)])
DEC['palma1']=dict(fr=[dcss.grow(DEC['palma']['fr'][0],1.5)])
# castle
_c=im(LR+'Structure/Fences/Ornamental Fence B.png');DEC['ferro']=dict(fr=[_g(_c.crop((0,96,70,128)))])
_c=im(OF+'Lighting, Floor.png');deco('candel',OF+'Lighting, Floor.png',(58,0,94,64),1,1,0)
deco('relog',OF+'Clock, Grandfather.png',(0,0,32,96))
for k,b in enumerate(((0,0,64,64),(64,64,128,128))): deco('lobop%d'%k,OF+'Wolf Stone.png',b)
# fortress
deco('forja',LR+'Objects/Furniture/Smithing/Forge A.png',(256,128,384,256));_c=im(LR+'Objects/Furniture/Smithing/Forge A.png');_f=[_c.crop((256+128*k,128,384+128*k,256)) for k in range(2)];_u=_f[0].getbbox();DEC['forja']=dict(fr=[q.crop(_u) for q in _f])
for k,b in enumerate(((0,0,120,56),(130,0,250,56),(255,0,320,56))): deco('carv%d'%k,LR+'Objects/Furniture/Smithing/Coal Piles.png',b)
for k,b in enumerate(((0,32,32,64),(32,32,64,64),(64,32,96,64),(0,0,32,32))): deco('caixa%d'%k,OF+'Crate.png',b)
FU=JG+'furniture/'
for n,f in (('barrilt','barrels/barrel_toxic'),('barrilo','barrels/barrel_oil'),('barrilf','barrels/barrel_fire'),('antena','../environments/props/antenna'),('tanque','../environments/props/specimen_tank'),('reator','consoles/console_reactor'),('painel','consoles/console_control'),('bigorna','decorations/anvil')): b=im(FU+f+'.png');deco(n,FU+f+'.png',(0,0)+b.size,3)
# temple
for k,x in enumerate((0,32,96,128)): deco('pilc%d'%k,LR+'Structure/Pillars/Stone Pillar A.png',(x,0,x+32,96))
for k,x in enumerate((0,96,224)): deco('pilf%d'%k,LR+'Structure/Pillars/Floral Pillar A.png',(x,0,x+32,128))
for k,b in enumerate(((0,0,32,64),(32,0,64,64),(32,130,64,192))): deco('anfo%d'%k,OF+'Vase-Studies.png',b)
def gold(n,out,k=1.5):
    q=dcss.unshadow(DEC[n]['fr'][0].copy(),.35);a=np.array(q).astype(np.float32);l=lum(a);a[...,:3]=ramp(l,[(0,(40,20,20)),(50,(110,64,20)),(110,(196,130,34)),(170,(250,200,80)),(225,(255,244,190)),(255,(255,255,240))]);DEC[out]=dict(fr=[dcss.grow(Image.fromarray(a.astype(np.uint8)),k)])
gold('est0','esto0',2);gold('est3','esto1',2);gold('est7','esto2',2)
_c=dcss.unshadow(DEC['est0']['fr'][0].copy(),.35);DEC['estb0']=dict(fr=[dcss.grow(recol(_c,lambda c:lum(c)*np.array([.9,.94,1.02])*1.25+np.array([10,16,30])),2)]);_c=dcss.unshadow(DEC['est3']['fr'][0].copy(),.35);DEC['estb1']=dict(fr=[dcss.grow(recol(_c,lambda c:lum(c)*np.array([.9,.94,1.02])*1.25+np.array([10,16,30])),2)])
recs('cristal','cristo',lambda c:ramp(lum(c),[(0,(60,30,20)),(70,(170,100,30)),(150,(250,200,80)),(230,(255,250,210))]))
deco('portalc',A+'portals/portal_scifi.png',(0,0,64,64),anim=8)
# spring
deco('cerej',P+'tree_cherry.png',(0,0,64,64));recs('tp13','tq13',lambda c:np.where(c[...,0:1]>c[...,1:2]+40,c+(np.array([255,214,228])-c)*np.clip((lum(c)-90)/220,0,.62),c));recs('tp10','tq10',lambda c:np.where(c[...,0:1]>c[...,1:2]+40,c+(np.array([255,214,228])-c)*np.clip((lum(c)-90)/220,0,.62),c));recs('tp11','tq11',lambda c:np.where(c[...,0:1]>c[...,1:2]+40,c+(np.array([255,214,228])-c)*np.clip((lum(c)-90)/220,0,.62),c))
# ---------------- pack ----------------
def packpng(ims,W):
    order=sorted(range(len(ims)),key=lambda i:-ims[i].size[1]);x=y=rh=0;pos={}
    for i in order:
        w,h=ims[i].size
        if x+w>W:x=0;y+=rh+1;rh=0
        pos[i]=(x,y);x+=w+1;rh=max(rh,h)
    A=Image.new('RGBA',(W,y+rh),(0,0,0,0))
    for i in order:A.paste(ims[i],pos[i])
    a=np.array(A);a[a[...,3]==0]=0;u,inv=np.unique(a.reshape(-1,4),axis=0,return_inverse=True)
    if len(u)<=256:
        q=Image.fromarray(inv.reshape(a.shape[:2]).astype(np.uint8),'P');pal=[];[pal.extend(int(v) for v in c[:3]) for c in u];q.putpalette(pal+[0]*(768-len(pal)));b=io.BytesIO();q.save(b,'PNG',optimize=True,transparency=bytes(int(c[3]) for c in u))
    else:
        b=io.BytesIO();Image.fromarray(a).save(b,'PNG',optimize=True)
    return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(),pos,A.size,len(b.getvalue()),len(u)
# ---------------- the locked flat ----------------
import build_apto;build_apto.monta(addt,SETS,DEC)
# ---------------- hospital, mall and the throne ----------------
import build_cenas;build_cenas.monta(addt,SETS,DEC)
# ---------------- the ten lands beyond the throne ----------------
import build_terras;build_terras.monta(addt,SETS,DEC,globals())
if __name__=='__main__':
    use=sorted({i for S0 in SETS.values() for v in S0.values() for i in v if i>=0});mp={o:n for n,o in enumerate(use)};TILES[:]=[TILES[i] for i in use]
    for S0 in SETS.values():
        for k in S0: S0[k]=[mp[i] if i>=0 else -1 for i in S0[k]]
    W=16;Tm=Image.new('RGBA',(W*32,((len(TILES)+W-1)//W)*32),(0,0,0,0))
    for i,t in enumerate(TILES):Tm.paste(t,((i%W)*32,(i//W)*32))
    ti,_,ts,tb,tc=packpng([Tm],W*32)
    ims=[];ref=[]
    for n,d in DEC.items():
        for k,f in enumerate(d['fr']): ref.append((n,k));ims.append(f)
    di,pos,ds,db,dc=packpng(ims,1536);D={}
    for i,(n,k) in enumerate(ref):
        w,h=ims[i].size;D.setdefault(n,[]).append([pos[i][0],pos[i][1],w,h])
    js='const TERI="%s";\nconst TERS=%s;\nconst DECI="%s";\nconst DECS=%s;\n'%(ti,json.dumps(SETS,separators=(',',':')),di,json.dumps(D,separators=(',',':')))
    open('../src/mapdata.js','w').write(js)
    print('com chao junto:',[k for k,v in SETS.items() if 'm' in v and v['m'][2]>=0 and np.array(TILES[v['m'][2]])[...,3].min()>250])
    print('tiles',len(TILES),ts,tb,'colors',tc,'| deco',len(D),ds,db,'colors',dc,'| js',len(js))
    # preview
    from PIL import ImageDraw
    O=Image.new('RGBA',(1100,3800),(96,130,96,255));dr=ImageDraw.Draw(O);x=y=0;rh=0
    for n,d in DEC.items():
        f=d['fr'][0];w=max(f.size[0],26)+6
        if x+w>1100:x=0;y+=rh+12;rh=0
        O.alpha_composite(f,(x,y+10));dr.text((x,y),n,fill=(255,255,0));x+=w;rh=max(rh,f.size[1])
    O.crop((0,0,1100,y+rh+12)).convert('RGB').save('/tmp/v/decoall.png');Image.alpha_composite(Image.new('RGBA',Tm.size,(255,0,255,255)),Tm).convert('RGB').save('/tmp/v/tiles.png')
