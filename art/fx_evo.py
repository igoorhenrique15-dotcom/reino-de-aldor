# Eight animated effect strips for the final spells, drawn entirely by this script (own work, released as CC0).
# Fields of light cut into a few flat colours, so that they look like pixel art. Frames are centred like the RBS effects.
import math
import numpy as np
from PIL import Image, ImageDraw
N=144;C=N/2
YY,XX=np.mgrid[0:N,0:N].astype(np.float32);XX=XX+.5-C;YY=YY+.5-C
RR=np.hypot(XX,YY);TH=np.arctan2(YY,XX)
H=lambda s:np.array([[int(c[i:i+2],16) for i in (0,2,4)] for c in s.split()],np.uint8)
def ease(t): return 1-(1-t)**2.4
def new(): return np.zeros((N,N,4),np.uint8)
def paint(a,f,ramp,lo=0.):
    """f>lo is drawn; f in 0..1 chooses the colour, dark to light"""
    m=f>lo;q=np.clip(((f-lo)/(1-lo)*len(ramp)).astype(int),0,len(ramp)-1);a[m,:3]=ramp[q[m]];a[m,3]=255
def shape(pts,holes=()):
    im=Image.new('L',(N*3,N*3),0);D=ImageDraw.Draw(im);f=lambda P:[((x+C)*3,(y+C)*3) for x,y in P];D.polygon(f(pts),fill=255)
    for h in holes:D.polygon(f(h),fill=0)
    return np.array(im.resize((N,N),Image.BOX))>127
def rim(m,n=1):
    for _ in range(n): k=m.copy();k[1:]|=m[:-1];k[:-1]|=m[1:];k[:,1:]|=m[:,:-1];k[:,:-1]|=m[:,1:];m=k
    return m
def solid(a,m,cols,edge=None,g=None):
    """shape with a light-from-above shade and an outline"""
    if not m.any(): return
    if edge is not None: e=rim(m)&~m;a[e]=(*edge,255)
    ys=np.where(m.any(1))[0];t=(YY+C-ys.min())/max(1,ys.max()-ys.min()) if g is None else g;q=np.clip(((1-t)*len(cols)).astype(int),0,len(cols)-1);a[m,:3]=cols[q[m]];a[m,3]=255
def ringf(r,w): return np.clip(1-np.abs(RR-r)/w,0,1)
def ellring(cx,cy,rx,ry,w): d=np.hypot((XX-cx)/rx,(YY-cy)/ry);return np.clip(1-np.abs(d-1)*min(rx,ry*2)/w,0,1)
def star(cx,cy,r1,r2,n,rot=0): return [(cx+math.sin(rot+i*math.pi/n)*(r1 if i%2==0 else r2),cy-math.cos(rot+i*math.pi/n)*(r1 if i%2==0 else r2)) for i in range(2*n)]
def rots(P,an,cx=0,cy=0,k=1): c,s=math.cos(an)*k,math.sin(an)*k;return [(cx+x*c-y*s,cy+x*s+y*c) for x,y in P]
def spark(a,x,y,r,cols):
    m=(np.abs(XX-x)*np.abs(YY-y)<max(.6,r*.22))&(np.abs(XX-x)+np.abs(YY-y)<r);f=1-(np.abs(XX-x)+np.abs(YY-y))/max(r,.1);paint(a,np.where(m,np.clip(f+.25,.01,1),0),cols)
def parts(seed,n): r=np.random.RandomState(seed);return r.rand(n,4)
def dissolve(a,k,seed=3):
    """breaks the drawing into holes as it fades (k 0..1)"""
    if k<=0: return a
    n=np.random.RandomState(seed).rand(N//4+1,N//4+1).astype(np.float32);n=np.array(Image.fromarray(n).resize((N,N),Image.BICUBIC));lo,hi=n.min(),n.max();a[(n-lo)/(hi-lo)<k*1.05]=0;return a
F=10
def luz(i):
    t=.07+i*.093;a=new();G=H('c87818 f0a828 ffd450 fff0a0 ffffff');k=ease(min(1,t*2.2));w=(20*k)*(1 if t<.62 else max(.05,1-(t-.62)*2.7))
    paint(a,np.where(YY<46,np.clip(1.15-np.abs(XX)/max(w,.5)-.04*np.sin(YY*.5+i*2),0,1),0),G,.02)
    e=ellring(0,46,12+50*ease(t),(12+50*ease(t))*.3,3.4*(1-t)+1);paint(a,e,G,.1)
    if t>.15: e=ellring(0,46,8+36*ease(t),(8+36*ease(t))*.3,2.6*(1-t)+.8);paint(a,e,G,.2)
    if .1<t<.85:
        s=min(1,(t-.1)*4);P=[(-5,-52),(5,-52),(5,-26),(24,-26),(24,-16),(5,-16),(5,34),(-5,34),(-5,-16),(-24,-16),(-24,-26),(-5,-26)];m=shape([(x*s,y*s-2) for x,y in P]);solid(a,rim(m,3),H('e8981c ffc83c'));solid(a,m,H('fff0b0 ffffff ffffff'))
    for q in parts(1,16): x=(q[0]-.5)*112;y=46-(t*1.2-q[1]*.35)*(50+70*q[2]);t>q[1]*.35 and spark(a,x,y,3+5*q[3]*(1-t),G[2:])
    return dissolve(a,max(0,(t-.78)*3.2))
def natureza(i):
    t=.07+i*.093;a=new();V=H('0c4a24 1c7a34 38b048 80e058 d8ffa0');P1=H('a01860 e04090 ff84b8 ffc4dc ffffff');k=ease(min(1,t*1.7))
    for ly,(n,r,c,o) in enumerate(((9,62,V[:4],.2),(8,46,V[1:],.0))):
        for j in range(n):
            an=j*2*math.pi/n+o+t*.5;L=r*k;m=shape(rots([(4,0),(L*.45,-L*.17),(L,0),(L*.45,L*.17)],an));solid(a,m,c,(6,40,24));mm=shape(rots([(6,-.8),(L*.9,-.4),(L*.9,.4),(6,.8)],an));a[mm,:3]=V[4]
    k2=ease(max(0,min(1,(t-.15)*2)))
    if k2>0:
        for n,r,c,o in ((7,36,P1[:3],.3),(6,27,P1[1:4],.1),(5,17,P1[2:],0)):
            for j in range(n):
                an=j*2*math.pi/n+o-t*.4;L=r*k2;m=shape(rots([(0,0),(L*.4,-L*.34),(L*.85,-L*.26),(L,0),(L*.85,L*.26),(L*.4,L*.34)],an));solid(a,m,c,(96,16,64),np.clip(1.1-RR/max(L,1),0,1))
        paint(a,np.clip(1.3-RR/(8*k2+.1),0,1),H('e08a10 ffc830 fff4a0'),.3)
    for q in parts(7,20):
        an=q[0]*6.28+t*2;r=(18+58*q[1])*ease(t);x,y=math.cos(an)*r,math.sin(an)*r;s=2.5+3*q[2];m=shape(rots([(-s,0),(0,-s*.6),(s,0),(0,s*.6)],an*3,x,y));solid(a,m,V[2:] if q[3]>.5 else P1[1:4],(20,50,30))
    return dissolve(a,max(0,(t-.72)*3),5)
def fogo(i):
    t=.07+i*.093;a=new();L=H('7a0c08 c82808 f86010 ffa020 ffdc50 fffce0');k=ease(min(1,t*1.8));fl=math.sin(t*math.pi*3)*.16;up=26-46*ease(t)
    g=np.zeros((N,N),np.float32)
    for s in (-1,1):  # flame feathers of the wings
        for j in range(8):
            u=j/7;an=-(1.35-u*1.75)+fl;ln=(66-20*abs(u-.35))*k;bx=s*(5+u*4);P=rots([(0,-4),(ln*.55,-7),(ln,-1+5*math.sin(t*9+j)),(ln*.5,5),(0,5)],an);m=shape([(bx+s*x,y+up) for x,y in P]);d=np.hypot(XX-bx,YY-up)/max(ln,1);g=np.maximum(g,np.where(m,np.clip(1.02-d*.9,.05,1),0))
    for j in range(5):  # tail
        ln=(48-6*abs(j-2))*k;x0=(j-2)*4;m=shape([(x0-4,up+10),(x0+4,up+10),(x0*2.6+5*math.sin(t*8+j),up+10+ln)]);g=np.maximum(g,np.where(m,np.clip(.95-(YY-up-10)/max(ln,1)*.85,.05,1),0))
    body=shape([(0,up-30*k),(5,up-24*k),(4,up-15*k),(10,up),(6,up+14),(0,up+20),(-6,up+14),(-10,up),(-4,up-15*k),(-5,up-24*k)])
    m=g>0;e=rim(m|body,2)&~(m|body);a[e]=(*L[0],255);paint(a,g,L[1:]);solid(a,body,L[3:]);
    for s in(-1,1): solid(a,shape([(s*1,up-28*k),(s*8,up-40*k),(s*4,up-26*k)]),L[3:],L[1])
    px=np.abs(YY-(up-24*k))<1.2;a[px&(np.abs(np.abs(XX)-2.5)<1)]=(*L[0],255)
    for q in parts(9,22): x=(q[0]-.5)*120;y=56-(t*1.3+q[1]-.5)*(60+60*q[2]);abs(y)<66 and paint(a,np.clip(1.4-(np.abs(XX-x)+np.abs(YY-y))/(1.5+2.5*q[3]),0,1),L[2:],.3)
    return dissolve(a,max(0,(t-.74)*3.2),8)
def arcano(i):
    t=.07+i*.093;a=new();A=H('3a1a90 6a3ae0 a070ff 80d8ff e8ffff');k=ease(min(1,t*2));R=58*k*(1 if t<.7 else 1-(t-.7)*.9);r1=t*2.2
    for r,w in ((R,2.6),(R*.86,1.6),(R*.46,1.8)): paint(a,ringf(r,w),A[1:],.15)
    def line(P,w,c):
        im=Image.new('L',(N*3,N*3),0);D=ImageDraw.Draw(im);D.line([((x+C)*3,(y+C)*3) for x,y in P],fill=255,width=int(w*3));m=np.array(im.resize((N,N),Image.BOX))>110;a[m]=(*c,255)
    for sg,n,st,c in ((1,7,3,A[2]),(-1,4,1,A[3])):
        rr=R*(.86 if n==7 else .46);P=[(math.cos(sg*r1+j*st*2*math.pi/n)*rr,math.sin(sg*r1+j*st*2*math.pi/n)*rr) for j in range(n+1)];line(P,1.8,c)
    for j in range(12):
        an=j*math.pi/6-r1*.6;x,y=math.cos(an)*R*.93,math.sin(an)*R*.93;m=shape(rots([(-3,-2),(0,-4),(3,-2),(3,2),(0,4),(-3,2)],an,x,y,k));solid(a,m,A[2:],A[0])
    if t>.3:
        s=ease(min(1,(t-.3)*2));P=star(0,0,40*s,8*s,4);solid(a,rim(shape(P),2),A[1:3]);solid(a,shape(P),A[3:]);P=star(0,0,24*s,7*s,4,math.pi/4);solid(a,shape(P),A[3:]);paint(a,np.clip(1.3-RR/(9*s),0,1),np.array([[200,240,255],[255,255,255]],np.uint8),.2)
    for j in range(8):
        an=j*math.pi/4+r1*1.4;r=(66-30*t);spark(a,math.cos(an)*r*k,math.sin(an)*r*k,6*(1-t*.5),A[2:])
    return dissolve(a,max(0,(t-.78)*3.6),11)
def aco(i):
    t=.07+i*.093;a=new();S=H('5a0814 a01020 e83038 ff9080 ffffff');M=H('4a5068 8088a8 c0c8e0 ffffff')
    def cres(an,r,w,p,fd):
        th=(TH-an+math.pi)%(2*math.pi)-math.pi;u=np.clip((th+1.5)/3,0,1);head=min(1,p*1.25);prof=np.clip(np.sin(np.clip(u/max(head,.01),0,1)*math.pi),0,1)**.7*(u<head)*(th>-1.5)*(th<1.5);W=w*prof*(1-fd);d=(r-RR)/np.maximum(W,.01);return np.where((d>0)&(d<1)&(W>.8),1-d*.95,0)
    for j,(an,r,w,t0) in enumerate(((-.7,64,26,0),(2.5,60,24,.14),(.9,66,28,.28),(-2.3,62,22,.4))):
        p=(t-t0)*3.4
        if p<=0: continue
        fd=max(0,min(.96,(p-1.1)*.75));f=cres(an,r,w,min(1,p),fd);m=f>0;a[rim(m)&~m&(a[...,3]==0)]=(*S[0],255);paint(a,f,S[1:])
    if t>.35:
        s=min(1,(t-.35)*3);fd=max(0,(t-.7)*3)
        for an in (.785,-.785): L=66*s;m=shape(rots([(-L,0),(0,-4.5*(1-fd*.8)),(L,0),(0,4.5*(1-fd*.8))],an));solid(a,rim(m,2),S[1:3]);solid(a,m,H('ffd8d0 ffffff'))
    for q in parts(21,18):
        if t<.2: break
        an=q[0]*6.28;r=(10+62*q[1])*ease((t-.2)/.8);s=3+4*q[2];m=shape(rots([(-s,0),(0,-s*.35),(s*1.3,0),(0,s*.35)],an,math.cos(an)*r,math.sin(an)*r));solid(a,m,M[1:] if q[3]>.45 else S[1:4],(40,16,28))
    return dissolve(a,max(0,(t-.8)*3.4),14)
def estrela(i):
    t=.07+i*.093;a=new();E=H('1868a8 30a8e0 80e8ff fff6b0 ffffff');O=H('d08818 ffc838 fff090 ffffff')
    for j,q in enumerate(parts(31,9)):  # falling light arrows
        x=(j-4)*14+(q[0]-.5)*6;t0=q[1]*.45;p=(t-t0)*3
        gy=30+q[2]*24-abs(j-4)*2
        if p<=0: continue
        if p<1:
            y=-80+(gy+80)*p;m=shape([(x,y),(x+4,y-8),(x+1.4,y-7),(x+1,y-46),(x-1,y-46),(x-1.4,y-7),(x-4,y-8)]);f=np.clip(1.1-(y-YY)/60,.1,1);paint(a,np.where(rim(m),f*.6,0),E[:3],.05);paint(a,np.where(m,f,0),E[1:],.05)
        else:
            u=min(1,(p-1)*.7);paint(a,ellring(x,gy,4+18*u,(4+18*u)*.35,2.4*(1-u)+.3),E[1:],.15);u<.8 and spark(a,x,gy-4,13*(1-u)+2,O)
    if t>.35:
        s=ease(min(1,(t-.35)*2.2));fd=max(0,(t-.75)*3);r=46*s;an=(t-.35)*1.2;P=star(0,0,r,r*.42,5,an);m=shape(P);solid(a,rim(m,3),O[:2]);solid(a,m,O[1:],None,np.clip(RR/max(r,1)*1.1,0,.99));solid(a,shape(star(0,0,r*.55,r*.24,5,an)),H('ffffff'))
        paint(a,ringf(20+50*s,3.4*(1-fd*.7)),E[1:],.2)
    return dissolve(a,max(0,(t-.76)*3.4),17)
def musica(i):
    t=.07+i*.093;a=new();K=[H('8a1868 d838a0 ff80c8 ffd8f0'),H('8a5a08 e0a020 ffd850 fff8c0'),H('0a5a90 20a8e0 80e8ff e8ffff')];k=ease(t)
    for j,(r,c) in enumerate(((66,0),(48,1),(30,2))):
        q=r*ease(min(1,t*1.5));wv=np.sin(TH*(10-j*2)+t*9*(1 if j%2 else -1))*3.2;paint(a,np.clip(1-np.abs(RR-q-wv)/3.2,0,1),K[c],.2)
    # staff of five lines curling around, with notes riding it
    for n in range(5):
        d=(TH+t*3)%(2*math.pi);r=(14+d*6.2)*k+n*3.1;paint(a,np.where(d<5.4,np.clip(1-np.abs(RR-r)/.95,0,1),0),H('ffe890 ffffff'),.35)
    def note(x,y,s,c,two):
        L=[]
        ov=lambda cx,cy:[(cx+math.cos(u)*4.6*s-math.sin(u)*1.2*s,cy+math.sin(u)*3.2*s-math.cos(u)*1.2*s) for u in np.linspace(0,6.28,14)]
        m=shape(ov(x-4*s,y+6*s))|shape([(x-1*s,y+6*s),(x+.8*s,y+6*s),(x+.8*s,y-10*s),(x-1*s,y-10*s)])
        if two: m|=shape(ov(x+7*s,y+4*s))|shape([(x+10*s,y+4*s),(x+11.8*s,y+4*s),(x+11.8*s,y-12*s),(x+10*s,y-12*s)])|shape([(x-1*s,y-10*s),(x+11.8*s,y-13*s),(x+11.8*s,y-8*s),(x-1*s,y-5*s)])
        else: m|=shape([(x+.8*s,y-10*s),(x+8*s,y-4*s),(x+7*s,y+2*s),(x+5*s,y-2*s),(x+.8*s,y-5*s)])
        solid(a,rim(m),c[:1]);solid(a,m,c[1:])
    for j in range(7): an=j*2*math.pi/7+t*2.4;r=(16+42*k);note(math.cos(an)*r,math.sin(an)*r,(.75+.35*(j%2))*min(1,t*4+.2),K[j%3],j%2)
    if t>.1: s=min(1,t*2.4);note(-3*s,2*s,2.1*s*(1+.12*math.sin(t*16)),K[1],True)
    return dissolve(a,max(0,(t-.76)*3.4),23)
def alma(i):
    t=.07+i*.093;a=new();G=H('0c3a2c 147a48 38c868 98ff98 f4ffe0');V=H('1c0a3a 4a1a88 8a40d8 c890ff');k=ease(min(1,t*1.9))
    for j in range(11):  # violet and green soul flames around
        an=j*2*math.pi/11+.2;L=(40+20*((j*7)%5)/4)*k;x0,y0=math.cos(an)*24*k,math.sin(an)*22*k+6;sw=7*math.sin(t*8+j);m=shape([(x0-9*k,y0),(x0-7*k+sw*.4,y0-L*.5),(x0+sw,y0-L),(x0+7*k+sw*.3,y0-L*.45),(x0+9*k,y0),(x0,y0+8*k)]);f=np.clip(1-(y0-YY)/max(L,1)*.9,.02,.99);c=V if j%2 else G;a[rim(m)&~m]=(*c[0],255);paint(a,np.where(m,f,0),c[1:])
    s=k*(1+.05*math.sin(t*14));y=8-8*k;op=max(0,min(1,(t-.3)*3.2))*7
    sk=shape([(x*s,q*s+y) for x,q in ((-26,-6),(-22,-24),(-10,-34),(10,-34),(22,-24),(26,-6),(23,8),(13,14),(12,20),(-12,20),(-13,14),(-23,8))]);jw=shape([(x*s,q*s+y+op) for x,q in ((-13,17),(13,17),(11,31),(5,35),(-5,35),(-11,31))])
    B=H('4a8a68 90d0a0 d8f8d0 ffffff');solid(a,rim(sk|jw,2),V[:2]);solid(a,jw,B[:3]);solid(a,sk,B)
    for sg in (-1,1):
        solid(a,shape([(sg*x*s,q*s+y) for x,q in ((4,-10),(16,-15),(20,-6),(15,4),(6,2))]),V[:1]);paint(a,np.clip(1.2-np.hypot(XX-sg*12*s,YY-y+5*s)/(5.4*s+.1),0,1),G[2:],.3)
    solid(a,shape([(0,4*s+y),(4*s,11*s+y),(-4*s,11*s+y)]),V[:1])
    for x in range(-9,10,6): solid(a,shape([((x-.8)*s,14*s+y),((x+.8)*s,14*s+y),((x+.8)*s,20*s+y),((x-.8)*s,20*s+y)]),V[:1]);solid(a,shape([((x-.8)*s,18*s+y+op),((x+.8)*s,18*s+y+op),((x+.8)*s,24*s+y+op),((x-.8)*s,24*s+y+op)]),V[:1])
    return dissolve(a,max(0,(t-.74)*3.2),29)
FX=dict(evluz=luz,evnatureza=natureza,evfogo=fogo,evarcano=arcano,evaco=aco,evestrela=estrela,evmusica=musica,evalma=alma)
def frames(n): return [Image.fromarray(FX[n](i)) for i in range(F)]
def build():
    cell=[];meta={}
    for n in FX:
        m={'n':0,'c':-1,'h':N,'w':N,'face':1,'f':[]}
        for f in frames(n):
            bb=f.getbbox()
            if not bb: continue
            c=f.crop(bb);cell.append(c);m['f'].append([0,0,*c.size,int(bb[0]-C),int(bb[1]-C)])
        m['n']=len(m['f']);meta[n]=m
    order=sorted(range(len(cell)),key=lambda i:-cell[i].size[1]);W=1440;x=y=rh=0;fl=[f for n in FX for f in meta[n]['f']]
    for i in order:
        w,h=cell[i].size
        if x+w>W:x=0;y+=rh+1;rh=0
        fl[i][0],fl[i][1]=x,y;x+=w+1;rh=max(rh,h)
    A=Image.new('RGBA',(W,y+rh),(0,0,0,0))
    for i,c in enumerate(cell):A.paste(c,tuple(fl[i][:2]))
    return A,meta
if __name__=='__main__':
    import sys
    o=Image.new('RGBA',(N*F,N*len(FX)),(40,70,46,255))
    for r,n in enumerate(FX):
        for c,f in enumerate(frames(n)):o.alpha_composite(f,(c*N,r*N))
    o.convert('RGB').save(sys.argv[1])
