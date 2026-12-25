# Scenery drawn by code for the newer maps (original pixel art, 1 px = 1 art pixel): torii, lanterns, bamboo, pagoda,
# shipwreck, lighthouse, graves, mausoleum, gears, coils, clock tower, temple, clouds...
import math,random
import numpy as np
from PIL import Image,ImageDraw
def H(c): c=c.lstrip('#');return tuple(int(c[i:i+2],16) for i in (0,2,4))
R=dict(
 wood=['#2f1a14','#4c2c1c','#6b4128','#8c5a36','#ad7a48','#cfa066'],
 dwood=['#1d1218','#33212a','#4a3238','#644648','#80605a','#a08070'],
 stone=['#26263a','#40425a','#5c6078','#7c8298','#a2aabc','#ccd4dc'],
 warm=['#3a2e34','#5a4a4c','#7e6c68','#a29084','#c6b6a4','#e8dcc8'],
 red=['#2e0a16','#5c1220','#8c1c22','#b83026','#dc5034','#f58a56'],
 gold=['#4a2608','#7c4a10','#b47a1c','#e0aa34','#ffd86a','#fff6c4'],
 brass=['#2e1c12','#56361c','#82582a','#b0823c','#d8ae5a','#f6dc96'],
 copper=['#2e1410','#5a2818','#8a4424','#b86a38','#e09458','#f8c890'],
 steel=['#14161e','#282c3a','#40485a','#606c80','#8c9aac','#c4d0d8'],
 white=['#5c6c94','#8496b8','#aebcd4','#d2dcea','#eef2f8','#ffffff'],
 teal=['#0c1e30','#143448','#1c5064','#2a7484','#4a9ea6','#8ad0cc'],
 leaf=['#0e2a1e','#1a4626','#2c662c','#4a8a34','#78b048','#b4d870'],
 bamb=['#16341c','#285428','#447a30','#6ca240','#9ec85c','#d4ec94'],
 cream=['#7a6450','#a48c6c','#c8b48c','#e4d6b0','#f6eed2','#fffbec'],
 purp=['#1a1030','#32204e','#4e3672','#705298','#9a7cc0','#c8b0e4'],
 pink=['#6a1c40','#a03860','#d46488','#f090a8','#ffbccc','#ffe4ec'],
 blue=['#0c1840','#182c68','#284a94','#4070c0','#6ea4e4','#b0dcff'],
 glass=['#8a4a10','#d88a20','#ffc23a','#ffe27a','#fff4bc','#ffffff'])
R={k:[H(c) for c in v] for k,v in R.items()}
OL=(26,16,28)
class C:
    def __init__(s,w,h): s.im=Image.new('RGBA',(w,h),(0,0,0,0));s.d=ImageDraw.Draw(s.im);s.w=w;s.h=h
    def rect(s,x0,y0,x1,y1,c): s.d.rectangle((x0,y0,x1,y1),fill=(*c,255))
    def poly(s,p,c): s.d.polygon([(round(x),round(y)) for x,y in p],fill=(*c,255))
    def line(s,p,c,w=1): s.d.line([(round(x),round(y)) for x,y in p],fill=(*c,255),width=w)
    def ell(s,x0,y0,x1,y1,c): s.d.ellipse((x0,y0,x1,y1),fill=(*c,255))
    def px(s,x,y,c,a=255):
        if 0<=x<s.w and 0<=y<s.h: s.im.putpixel((int(x),int(y)),(*c,a))
    def cyl(s,x0,x1,y0,y1,r,seq=(1,3,4,3,2,1)):
        """upright column lit from the left; x0..x1 may be (top,bottom) pairs"""
        a0,b0=(x0 if isinstance(x0,tuple) else (x0,x0));a1,b1=(x1 if isinstance(x1,tuple) else (x1,x1))
        for y in range(y0,y1+1):
            t=(y-y0)/max(1,y1-y0);l=a0+(b0-a0)*t;q=a1+(b1-a1)*t;l,q=round(l),round(q)
            for x in range(l,q+1):
                k=(x-l)/max(1,q-l);s.px(x,y,r[seq[min(len(seq)-1,int(k*len(seq)))]])
    def grad(s,x0,y0,x1,y1,r,a=4,b=1,h=False):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                t=((x-x0)/max(1,x1-x0)) if h else ((y-y0)/max(1,y1-y0));s.px(x,y,r[max(0,min(5,round(a+(b-a)*t)))])
    def out(s,col=OL,pad=1):
        a=np.array(s.im);p=np.pad(a,((pad,pad),(pad,pad),(0,0)));m=p[...,3]>0;n=np.zeros_like(m);n[1:]|=m[:-1];n[:-1]|=m[1:];n[:,1:]|=m[:,:-1];n[:,:-1]|=m[:,1:];e=n&~m;p[e]=(*col,255);im=Image.fromarray(p);return im.crop(im.getbbox())
    def crop(s): return s.im.crop(s.im.getbbox())
def noise(im,r,amt=.18,seed=1):
    """few lighter / darker pixels so that flat areas are not dead"""
    return im
D={}
def reg(n): 
    def w(f): D[n]=f();return f
    return w
# ================= Vale das Cerejeiras =================
@reg('tori')
def f():
    c=C(104,92);r=R['red'];k=R['dwood']
    for x in (22,74):
        c.cyl((x+1,x-1),(x+7,x+9),18,86,r);c.rect(x-3,80,x+11,90,k[1]);c.rect(x-3,80,x+11,81,k[3]);c.rect(x-2,82,x,89,k[2])
    c.rect(10,34,93,41,r[3]);c.rect(10,34,93,35,r[4]);c.rect(10,40,93,41,r[1])
    for x in (17,85): c.rect(x-1,32,x+2,43,r[2]);c.rect(x-1,32,x,43,r[3])
    c.rect(46,20,57,34,r[2]);c.rect(48,22,55,32,R['gold'][3]);c.rect(49,23,54,31,R['stone'][0]);c.rect(51,24,52,30,R['gold'][4])
    for x in range(0,104):
        u=abs(x-51.5)/51.5;y=round(13-9*u**2.6)
        for q,co in ((0,k[1]),(1,k[2]),(2,k[1]),(3,k[0]),(4,r[4]),(5,r[3]),(6,r[3]),(7,r[2]),(8,r[1])): c.px(x,y+q,co)
    # rope and paper
    w=R['cream']
    for x in range(30,74):
        y=round(46+4*math.sin((x-30)/43*math.pi));c.px(x,y,w[3 if x%3 else 1]);c.px(x,y+1,w[2 if (x+1)%3 else 1])
    for x in (36,47,57,67):
        y=round(48+4*math.sin((x-30)/43*math.pi))
        for q,(dx,l) in enumerate(((0,3),(2,3),(0,3),(2,3))): c.rect(x+dx,y+q*3,x+dx+2,y+q*3+2,R['white'][5 if q%2 else 4])
    return c.out()
@reg('lant')
def f():
    c=C(30,50);r=R['stone'];g=R['glass']
    c.rect(5,44,24,48,r[2]);c.rect(5,44,24,45,r[4]);c.rect(8,41,21,43,r[3]);c.cyl(11,18,26,40,r);c.rect(6,22,23,25,r[3]);c.rect(6,22,23,22,r[5]);c.rect(6,25,23,25,r[1])
    c.rect(8,13,21,21,r[2]);c.rect(8,13,9,21,r[4]);c.rect(11,14,18,20,g[2]);c.rect(12,15,15,18,g[4]);c.rect(14,14,15,20,r[1])
    for y in range(6,13):
        w=round(2+ (y-6)*2.0)+ (1 if y>10 else 0);c.rect(14-w,y,15+w,y,r[4 if y<8 else 3 if y<11 else 2])
        c.rect(14-w,y,14-w+2,y,r[5])
    c.px(0,11,r[4]);c.px(29,11,r[2]);c.rect(13,2,16,5,r[4]);c.rect(14,0,15,1,r[5])
    for x,y in ((7,45),(16,46),(20,30),(12,35),(19,9)): c.px(x,y,R['leaf'][3]);c.px(x+1,y,R['leaf'][2])
    return c.out()
@reg('lampv')
def f():
    c=C(40,68);w=R['wood'];r=R['red'];g=R['glass']
    c.cyl(6,10,6,66,w);c.rect(2,8,34,11,w[3]);c.rect(2,8,34,8,w[4]);c.rect(2,11,34,11,w[1]);c.rect(3,63,13,67,w[1]);c.rect(3,63,13,63,w[3]);c.line([(10,22),(20,11)],w[2],2)
    c.rect(26,12,27,16,R['dwood'][1]);c.rect(22,16,31,18,R['dwood'][1]);c.rect(22,16,31,16,R['gold'][3])
    for y in range(19,41):
        t=(y-29.5)/11;hw=round(9.4*math.sqrt(max(0,1-t*t*.86)));cx=26
        for x in range(cx-hw,cx+hw+2):
            u=(x-cx)/max(1,hw);co=r[5] if -.45<u<.05 and abs(t)<.6 else r[4] if u<.35 else r[3];co=r[2] if y%4==0 and co!=r[5] else co;c.px(x,y,co)
    c.rect(22,41,31,43,R['dwood'][1]);c.rect(22,41,31,41,R['gold'][3]);c.rect(26,44,27,50,R['gold'][3]);c.rect(25,47,28,51,r[3])
    c.rect(24,26,28,33,g[3]);c.rect(25,27,27,31,g[5])
    return c.out()
def bamboo(seed,n,w=52,h=100):
    rd=random.Random(seed);c=C(w,h);r=R['bamb'];st=[]
    for i in range(n): st.append((round(w*.24+(i+.5)*(w*.52)/n+rd.uniform(-2,2)),rd.randint(6,26),rd.uniform(-5,5),rd.choice((2,3,3,4))))
    st.sort(key=lambda t:-t[1]);lv=[]
    for x,y0,b,t in st:
        for y in range(y0,h-2):
            k=1-(y-y0)/(h-y0);cx=x+b*k*k;nd=(y-y0)%13
            for q in range(t):
                co=r[4 if q==0 else 3 if q<t-1 else 2];co=r[1] if nd==0 else r[5] if nd==1 and q<t-1 else co;c.px(round(cx)+q,y,co)
        for _ in range(9): lv.append((x+b*.7+rd.uniform(-15,15),y0+rd.uniform(-6,34),rd.choice((-1,1)),rd.choice((2,3,3,4))))
        for q in range(3): lv.append((x+b,y0+q*2,rd.choice((-1,1)),4))
    L=R['leaf']
    for x,y,s,k in lv:
        for q in range(8): 
            w2=1 if q in(0,1,6,7) else 2
            for z in range(w2): c.px(round(x+s*q),round(y+q*.55)+z,L[min(5,k+(1 if z==0 else 0))])
    return c.out((16,32,22))
D['bambu0']=bamboo(3,5);D['bambu1']=bamboo(8,4,46,88);D['bambu2']=bamboo(12,7,64,96)
def roof(c,cx,y,hw,h,r,trim=R['gold'],lift=6):
    """curved eastern roof seen from the front"""
    for q in range(h):
        t=q/(h-1);w=hw*(.46+.54*t**1.5)
        for x in range(round(cx-w),round(cx+w)+1):
            u=abs(x-cx)/w;yy=y+q-round(lift*max(0,(u-.55)/.45)**2*t);co=r[4 if t<.2 else 3 if t<.65 else 2];co=r[1] if (x-cx)%6==0 and t>.12 else co;co=r[5] if (x-cx)%6==1 and t>.12 and x<cx else co;c.px(x,yy,co)
    for x in range(round(cx-hw),round(cx+hw)+1):
        u=abs(x-cx)/hw;yy=y+h-round(lift*max(0,(u-.55)/.45)**2);c.px(x,yy,trim[3]);c.px(x,yy+1,trim[1])
    for s in (-1,1): c.rect(round(cx+s*hw)-1,y+h-lift-2,round(cx+s*hw)+1,y+h-lift,trim[4])
@reg('ca_pag')
def f():
    c=C(128,150);r=R['red'];t=R['teal'];g=R['glass'];cx=64;st=R['stone']
    c.rect(14,140,113,148,st[2]);c.rect(14,140,113,141,st[4]);c.rect(20,134,107,139,st[3]);c.rect(20,134,107,134,st[5])
    for q in range(4): c.rect(54,134+q*4,73,137+q*4,st[4 if q%2 else 3])
    def wall(y0,y1,hw):
        c.rect(cx-hw,y0,cx+hw,y1,R['cream'][3]);c.rect(cx-hw,y0,cx+hw,y0+2,R['cream'][1])
        n=max(2,round(hw/11));xs=[cx-hw+round(i*(2*hw-3)/ (2*n)) for i in range(2*n+1)]
        for x in xs: c.cyl(x,x+3,y0,y1,r,(3,4,3,2))
        c.rect(cx-hw,y1-2,cx+hw,y1,r[2]);c.rect(cx-hw,y0+3,cx+hw,y0+4,r[3])
        for a,b in zip(xs,xs[1:]):
            if b-a>8 and not(a<cx<b+3 and hw>30 and False): c.rect(a+5,y0+7,b-2,y1-5,g[2]);c.rect(a+5,y0+7,b-2,y0+8,g[3]);c.rect((a+b+3)//2,y0+7,(a+b+3)//2,y1-5,r[1]);c.rect(a+5,(y0+y1)//2+1,b-2,(y0+y1)//2+1,r[1])
    wall(104,133,34);c.rect(57,112,70,133,R['dwood'][1]);c.rect(58,113,63,133,r[2]);c.rect(65,113,69,133,r[2]);c.rect(62,122,62,124,R['gold'][4]);c.rect(66,122,66,124,R['gold'][4])
    roof(c,cx,90,56,14,t,lift=8);wall(72,89,26);roof(c,cx,58,45,14,t,lift=7);wall(42,57,19);roof(c,cx,24,36,17,t,lift=7)
    c.rect(62,10,65,24,R['gold'][3]);c.rect(62,10,62,24,R['gold'][4]);
    for y in (12,16,20): c.rect(60,y,67,y+1,R['gold'][2]);c.rect(60,y,63,y,R['gold'][5])
    c.ell(61,4,66,10,R['gold'][4])
    for s in (-1,1):
        for y,hw in ((97,55),(65,44),(35,35)): c.rect(cx+s*hw-1,y,cx+s*hw,y+3,r[3]);c.px(cx+s*hw,y+4,R['gold'][4])
    return c.out()
def petals(seed,n,w=26,h=14):
    rd=random.Random(seed);c=C(w,h);p=R['pink']
    for _ in range(n):
        x,y=rd.randint(1,w-4),rd.randint(1,h-3);a=rd.random();co=p[rd.choice((3,4,4,5))]
        if a<.45: c.px(x,y,co);c.px(x+1,y,co);c.px(x+1,y+1,p[2])
        elif a<.8: c.px(x,y,co);c.px(x,y+1,p[3])
        else: c.px(x,y,co);c.px(x+1,y,co);c.px(x+2,y+1,co);c.px(x+1,y+1,p[2])
    return c.crop()
for i in range(3): D['petala%d'%i]=petals(20+i,(9,14,18)[i],(20,28,32)[i],(12,14,18)[i])
@reg('nobori')
def f():
    c=C(28,74);w=R['wood'];r=R['red'];k=R['white']
    c.cyl(3,5,2,72,w,(4,3,2));c.rect(3,3,22,4,w[3]);c.ell(2,0,6,3,R['gold'][4])
    for y in range(6,58):
        s=round(1.3*math.sin(y*.17));l=6;q=21+s
        for x in range(l,q): c.px(x,y,k[4] if x<q-4 else k[3])
        if y<14 or y>48:
            for x in range(l,q): c.px(x,y,r[4 if x<q-4 else 3])
    for y0 in (19,30,41): c.ell(9,y0-3,18,y0+5,r[3]);c.ell(11,y0-1,16,y0+3,k[4]);c.rect(13,y0,14,y0+2,r[3])
    return c.out()
# ================= Costa dos Naufragios =================
@reg('ca_nav')
def f():
    c=C(168,146);w=R['wood'];d=R['dwood'];s=R['cream'];rd=random.Random(5)
    # mast and torn sail behind the hull
    c.cyl((88,84),(92,90),6,92,w,(4,3,3,2,1));c.line([(60,26),(122,34)],w[2],3);c.line([(60,25),(122,33)],w[4],1);c.line([(66,64),(116,69)],w[2],3);c.line([(66,63),(116,68)],w[4],1)
    for x in range(64,119):
        u=(x-64)/54;y0=28+round(u*7);y1=62+round(u*6)+round(4*math.sin(u*math.pi))
        for y in range(y0,y1):
            t=(y-y0)/(y1-y0);co=s[4 if (x//9)%2==0 else 3];co=s[2] if t>.86 else co;c.px(x,y,co)
    for (x,y,rr) in ((78,48,5),(104,54,7),(96,40,3),(70,60,5),(114,44,4)):
        for yy in range(-rr,rr+1):
            for xx in range(-rr,rr+1):
                if xx*xx+yy*yy*1.6<rr*rr*(.7+.3*rd.random()) and 0<=x+xx<168: c.im.putpixel((x+xx,y+yy),(0,0,0,0))
    c.ell(84,42,97,55,d[1]);c.ell(86,43,95,52,s[5]);c.rect(87,46,89,48,d[1]);c.rect(92,46,94,48,d[1]);c.rect(88,52,93,54,s[5]);c.rect(90,52,90,54,d[1])
    c.rect(82,16,97,20,w[2]);c.rect(82,16,97,16,w[4]);c.rect(82,20,97,20,w[0])
    c.poly([(92,6),(116,9),(110,14),(117,19),(92,16)],R['red'][3]);c.poly([(92,6),(116,9),(112,11),(92,9)],R['red'][4])
    # hull: bow up on the left, broken stern on the right
    def top(x): return 92-26*max(0,(54-x)/54)**1.5-(3*math.sin(x*.05))
    def bot(x): return 140-44*max(0,(46-x)/46)**1.8
    for x in range(8,150):
        a,b=top(x),bot(x)
        if x>124: a+= (x-124)*.5+4*abs(math.sin(x*.9))
        for y in range(round(a),round(b)+1):
            t=(y-a)/max(1,b-a);row=int((y-a)//8);e=(y-round(a))%8;co=w[4 if e==1 else 3 if e<6 else 2 if e==6 else 1];co=w[1] if (x+row*17)%34==0 and e not in(0,) else co
            if t>.8: co=tuple(int(v*.78) for v in co)
            c.px(x,y,co)
    for x in range(8,128): a=round(top(x));c.rect(x,a-4,x,a-1,w[5] if x%2 else w[4]);c.px(x,a,w[1])
    # rail posts, cabin windows, hole with ribs
    for x in range(20,120,12): a=round(top(x));c.rect(x,a-12,x+2,a-4,w[3]);c.rect(x,a-12,x,a-4,w[4])
    c.line([(14,round(top(14))-12),(60,round(top(60))-12),(118,round(top(118))-12)],w[4],2)
    for x,y,rx,ry in ((98,117,20,13),(48,110,9,7)):
        for yy in range(-ry,ry+1):
            for xx in range(-rx,rx+1):
                q=(xx/rx)**2+(yy/ry)**2+.16*math.sin(xx*1.7+yy*2.3)
                if q<1: c.px(x+xx,y+yy,d[0] if q<.82 else w[1])
        for q in range(-rx+5,rx-2,8): c.cyl(x+q,x+q+2,y-ry+3,y+ry-3,d,(3,2,1))
    c.rect(66,102,74,109,R['gold'][3]);c.rect(68,104,72,107,R['glass'][1]);c.rect(26,96,33,102,R['gold'][3]);c.rect(28,98,31,100,R['glass'][1])
    # bowsprit + figurehead
    c.line([(12,68),(0,52)],w[3],3);c.line([(12,67),(0,51)],w[5],1);c.ell(4,66,13,76,R['gold'][3]);c.ell(5,67,10,72,R['gold'][5])
    # sand and foam
    sd=[H(q) for q in ('#c89a5c','#e4be80','#f4dca4')]
    for x in range(2,164):
        y=round(137+3*math.sin(x*.11)+2*math.sin(x*.31));c.rect(x,y,x,145-(0 if 8<x<156 else 3),sd[1 if (x//5)%3 else 2]);c.px(x,y,sd[2])
    return c.out()
@reg('tw_far')
def f():
    c=C(66,168);w=R['white'];r=R['red'];s=R['stone'];g=R['glass'];cx=33
    for y in range(46,156):
        t=(y-46)/110;hw=round(12+8*t);band=int((y-46)//16)%2;q=r if band==0 else w
        for x in range(cx-hw,cx+hw+1):
            u=(x-cx)/hw;co=q[(4 if u<-.55 else 5 if u<-.2 and q is w else 4 if u<.1 else 3 if u<.6 else 2)] if q is w else q[(3 if u<-.55 else 4 if u<-.1 else 3 if u<.4 else 2)];c.px(x,y,co)
    for y in (72,104): c.rect(cx-3,y,cx+3,y+10,s[1]);c.rect(cx-2,y+1,cx+2,y+9,g[2]);c.rect(cx-2,y+1,cx,y+4,g[4]);c.rect(cx,y+1,cx,y+9,s[1])
    c.rect(cx-6,134,cx+6,155,R['wood'][1]);c.rect(cx-5,136,cx+5,155,R['wood'][3]);c.rect(cx,136,cx,155,R['wood'][1]);c.rect(cx+3,146,cx+3,147,R['gold'][4])
    c.rect(cx-17,42,cx+17,46,s[3]);c.rect(cx-17,42,cx+17,42,s[5]);c.rect(cx-17,46,cx+17,46,s[1])
    for x in range(cx-16,cx+17,4): c.rect(x,34,x,41,s[1])
    c.rect(cx-17,33,cx+17,34,s[2])
    c.rect(cx-9,20,cx+9,41,g[2]);c.rect(cx-6,22,cx+5,38,g[3]);c.rect(cx-4,24,cx+2,34,g[5])
    for x in (cx-9,cx-3,cx+3,cx+9): c.rect(x,20,x,41,s[1])
    for y in range(6,20):
        hw=round(2+ (y-6)*.75);c.rect(cx-hw,y,cx+hw,y,r[3]);c.rect(cx-hw+1,y,cx-hw+max(1,hw//2),y,r[4])
    c.rect(cx-12,18,cx+12,20,r[2]);c.rect(cx-1,0,cx,6,s[3]);c.ell(cx-3,3,cx+2,8,R['gold'][3])
    for x,y,a,b in ((2,150,20,14),(18,155,16,10),(34,154,18,12),(48,151,16,13)): c.ell(x,y,x+a,y+b,s[2]);c.ell(x+1,y+1,x+a-5,y+b-5,s[3]);c.ell(x+2,y+1,x+a//2,y+b//2-1,s[4])
    return c.out()
@reg('barco')
def f():
    c=C(66,36);w=R['wood']
    for x in range(2,64):
        u=(x-33)/31;a=12+7*(1-u*u)*-.0+(-7*abs(u)**2.4);b=33-16*abs(u)**2.6
        a=14-8*abs(u)**2.2
        for y in range(round(a),round(b)+1):
            t=(y-a)/max(1,b-a);co=w[1] if t<.34 and abs(u)<.86 else w[4 if t<.44 else 3 if t<.7 else 2];c.px(x,y,co)
        c.px(x,round(a),w[5]);c.px(x,round(a)+1,w[3]);c.px(x,round(a+(b-a)*.36),w[5]);c.px(x,round(a+(b-a)*.7),w[1])
    for x in (20,34): c.rect(x,14,x+8,17,w[4]);c.rect(x,17,x+8,17,w[1])
    c.line([(14,8),(52,26)],w[2],3);c.line([(14,7),(52,25)],w[5],1);c.ell(8,3,17,11,w[3]);c.ell(9,4,14,8,w[4])
    return c.out()
@reg('ancora')
def f():
    c=C(36,48);s=R['steel'];r=R['copper']
    c.ell(13,0,23,10,s[3]);c.ell(16,3,20,7,s[0]);c.im.paste((0,0,0,0),(16,3,21,8));c.cyl(16,20,9,40,s,(4,3,3,2,1));c.rect(8,13,28,16,s[3]);c.rect(8,13,28,13,s[5]);c.rect(8,16,28,16,s[1])
    for i in range(60):
        a=math.pi*(.06+.88*i/59);x=18+15*math.cos(a);y=28+15*math.sin(a);c.ell(x-2,y-2,x+2,y+2,s[3 if x<18 else 2])
        c.px(round(x)-1,round(y)-2,s[5])
    c.poly([(0,33),(8,24),(9,34)],s[4]);c.poly([(36,33),(28,24),(27,34)],s[2])
    for x,y in ((17,22),(10,38),(24,40),(18,33),(9,15),(26,14)): c.px(x,y,r[3]);c.px(x+1,y,r[2])
    return c.out()
def shell(n):
    c=C(20,16);p=[R['pink'],R['cream'],R['copper']][n]
    if n<2:
        for x in range(2,17):
            u=(x-9)/7.5;hh=round(11*math.sqrt(max(0,1-u*u)))
            for y in range(13-hh,13): c.px(x,y,p[4 if (x%3) else 2] if y<11 else p[3])
            c.px(x,13-hh,p[5])
        c.rect(6,12,12,14,p[2]);c.rect(7,12,10,12,p[4])
    else:
        for i in range(14):
            w=max(1,round(5.4*(1-i/15)));c.rect(3+i,8-w//1+0,3+i,8+w,p[4 if i%3 else 2]);c.px(3+i,8-w,p[5])
        c.ell(1,3,8,12,p[3]);c.ell(3,5,7,10,p[1])
    return c.out()
for i in range(3): D['concha%d'%i]=shell(i)
def star(r):
    c=C(20,20);cx=cy=9.5;P=[]
    for i in range(10): a=-math.pi/2+i*math.pi/5;q=9 if i%2==0 else 3.7;P.append((cx+math.cos(a)*q,cy+math.sin(a)*q))
    c.poly(P,r[3]);P2=[(cx+(x-cx)*.62,cy+(y-cy)*.62) for x,y in P];c.poly(P2,r[4])
    for i in range(5): a=-math.pi/2+i*2*math.pi/5;c.px(round(cx+math.cos(a)*5),round(cy+math.sin(a)*5),r[5]);c.px(round(cx+math.cos(a)*2.4),round(cy+math.sin(a)*2.4),r[5])
    return c.out()
D['estrela0']=star(R['red']);D['estrela1']=star(R['gold'])
def coral(seed,r,w=36,h=36):
    rd=random.Random(seed);c=C(w,h)
    def br(x,y,a,l,t):
        if l<3: return
        x2=x+math.cos(a)*l;y2=y+math.sin(a)*l
        for i in range(int(l)+1):
            q=i/l;px=x+(x2-x)*q;py=y+(y2-y)*q;c.ell(round(px-t/2),round(py-t/2),round(px+t/2),round(py+t/2),r[3]);c.px(round(px-t/2),round(py-t/2),r[4])
        c.ell(round(x2-t/2)-0,round(y2-t/2)-0,round(x2+t/2),round(y2+t/2),r[5] if l<8 else r[4])
        for s in (-1,1): br(x2,y2,a+s*rd.uniform(.3,.65),l*rd.uniform(.6,.78),max(1.4,t*.8))
    br(w/2,h-3,-math.pi/2,h*.27,4.2);c.rect(w//2-5,h-4,w//2+5,h-2,r[2]);return c.out()
D['coral0']=coral(1,R['red']);D['coral1']=coral(4,R['pink'],30,30);D['coral2']=coral(9,R['purp'],32,34)
@reg('bandp')
def f():
    c=C(36,72);w=R['wood'];s=R['steel'];b=R['cream']
    c.cyl(4,7,2,70,w,(4,3,2,1))
    for x in range(8,34):
        u=(x-8)/26;d=round(2.4*math.sin(u*5));y1=26-(4*abs(math.sin(x*1.1)) if u>.8 else 0)
        for y in range(5,round(y1)): c.px(x,y+d,s[1 if (x//7)%2 else 2] if y>6 else s[3])
    c.ell(14,9,25,20,b[4]);c.rect(16,18,23,22,b[4]);c.rect(16,13,18,16,s[0]);c.rect(21,13,23,16,s[0]);c.px(19,18,s[0]);c.px(20,18,s[0]);c.rect(18,20,18,22,s[1]);c.rect(21,20,21,22,s[1])
    c.ell(3,0,8,4,R['gold'][4]);return c.out()
@reg('guarda')
def f():
    c=C(60,60);r=R['red'];w=R['white'];k=R['wood'];c.cyl(29,31,12,58,k,(4,3,2))
    for x in range(2,58):
        u=(x-30)/28;top=22-18*math.sqrt(max(0,1-u*u));bt=24+3*abs(math.sin((x-2)*math.pi/8));q=int((u+1)/2*7)
        for y in range(round(top),round(bt)): c.px(x,y,(r if q%2==0 else w)[4 if y<top+5 else 3 if u<.4 else 2])
    c.ell(28,1,32,5,R['gold'][4]);return c.out()
# ================= Pantano Sombrio =================
@reg('totem')
def f():
    c=C(26,58);w=R['dwood'];b=R['cream'];l=R['leaf']
    c.cyl(11,14,18,56,w,(4,3,2,1));c.line([(4,26),(21,23)],w[3],2);c.ell(5,2,20,17,b[3]);c.ell(6,3,15,12,b[4]);c.rect(8,14,17,20,b[3]);c.rect(8,20,17,20,b[1]);c.rect(8,8,11,12,w[0]);c.rect(14,8,17,12,w[0]);c.px(12,14,w[0]);c.px(13,14,w[0])
    for x in (10,13,15): c.rect(x,17,x,20,b[1])
    c.px(9,10,(120,255,110));c.px(15,10,(120,255,110))
    for x,y in ((4,28),(6,31),(20,26),(19,29),(21,32)): c.rect(x,y,x,y+3,b[2])
    for x in range(6,20): c.rect(x,55-(x*7)%4,x,57,l[2+(x%2)])
    return c.out()
def vines(seed,r,w=30,h=20):
    rd=random.Random(seed);c=C(w,h)
    for _ in range(9):
        x=rd.randint(3,w-4);l=rd.randint(6,h-3);b=rd.uniform(-4,4);co=rd.choice((2,3,4))
        for q in range(l): c.px(round(x+b*(q/l)**2),h-2-q,r[co])
    return c.out((14,26,20))
D['junco0']=vines(2,R['leaf'],26,26);D['junco1']=vines(5,R['bamb'],30,30)
@reg('olhos')
def f():
    c=C(14,6);g=(255,220,90);c.rect(1,1,3,3,g);c.rect(9,1,11,3,g);c.px(2,2,(40,20,10));c.px(10,2,(40,20,10));return c.crop()
# ================= Castelo Assombrado =================
def grave(kind):
    c=C(36,48);r=R['stone'];l=R['leaf'];b=46
    def eng(x0,x1,ys):
        for i,y in enumerate(ys): c.rect(x0,y,x1-(i%2)*3,y,r[1])
    if kind==0:
        for y in range(16,b):
            hw=11 if y>24 else round(11*math.sqrt(max(0,1-((25-y)/10)**2)));c.rect(18-hw,y,18+hw,y,r[3]);c.rect(18-hw,y,18-hw+2,y,r[5]);c.rect(18+hw-2,y,18+hw,y,r[2])
        eng(12,24,(26,29,32));c.rect(17,18,18,23,r[1]);c.rect(15,20,20,20,r[1])
    elif kind==1:
        c.rect(14,8,21,b,r[3]);c.rect(14,8,15,b,r[5]);c.rect(20,8,21,b,r[2]);c.rect(6,16,29,22,r[3]);c.rect(6,16,29,17,r[5]);c.rect(6,22,29,22,r[2]);c.rect(14,17,21,21,r[3]);c.rect(8,41,27,b,r[2]);c.rect(8,41,27,41,r[4]);c.ell(16,17,19,20,r[1])
    elif kind==2:
        c.poly([(7,b),(7,30),(12,24),(17,29),(22,22),(28,31),(28,b)],r[3]);c.poly([(7,b),(7,30),(9,28),(10,b)],r[5]);c.line([(22,22),(28,31)],r[4]);c.line([(17,30),(15,38),(19,b)],r[1]);eng(12,23,(35,38));c.rect(2,42,7,b,r[2]);c.rect(2,42,7,42,r[4])
    elif kind==3:
        c.rect(6,38,30,b,r[2]);c.rect(6,38,30,39,r[4]);c.rect(9,33,27,37,r[3]);c.rect(9,33,27,33,r[5])
        for y in range(4,33): hw=round(3+3.6*(y-4)/29);c.rect(18-hw,y,18+hw,y,r[3]);c.rect(18-hw,y,18-hw+1,y,r[5]);c.rect(18+hw-1,y,18+hw,y,r[2])
        c.poly([(18,0),(14,5),(22,5)],r[4]);eng(16,21,(18,21,24))
    else:
        c.rect(5,20,31,b,r[3]);c.rect(5,20,31,21,r[5]);c.rect(5,20,6,b,r[5]);c.rect(30,20,31,b,r[2]);c.rect(3,16,33,20,r[4]);c.rect(3,16,33,16,r[5]);c.rect(3,20,33,20,r[1]);eng(10,26,(26,29,32,35))
    rd=random.Random(kind+3)
    for x in range(3,34):
        if rd.random()<.75: c.rect(x,b-rd.randint(0,4),x,b+1,l[rd.choice((1,2,2,3))])
    return c.out()
for i in range(5): D['lapide%d'%i]=grave(i)
@reg('cs_mau')
def f():
    c=C(112,104);r=R['stone'];k=R['steel'];p=R['purp'];g=R['glass']
    for i in range(3): c.rect(6+i*4,96-i*4,105-i*4,99-i*4,r[3]);c.rect(6+i*4,96-i*4,105-i*4,96-i*4,r[5]);c.rect(6+i*4,99-i*4,105-i*4,99-i*4,r[1])
    c.rect(20,42,91,87,r[2])
    for y in range(42,88,6):
        c.rect(20,y,91,y,r[1])
        for x in range(20+((y//6)%2)*6,92,12): c.rect(x,y,x,y+5,r[1])
    for x in (18,34,70,86): c.cyl(x,x+7,42,85,r,(3,5,4,4,3,2,1));c.rect(x-2,84,x+9,87,r[4]);c.rect(x-2,87,x+9,87,r[1]);c.rect(x-2,40,x+9,43,r[4]);c.rect(x-2,43,x+9,43,r[1])
    c.rect(46,52,65,87,k[0]);c.ell(46,44,65,60,k[0])
    for x in range(48,65,4): c.rect(x,48,x,87,k[3]);c.px(x-1,47,k[4]);c.px(x+1,47,k[4]);c.px(x,46,k[5])
    c.rect(47,64,64,65,k[2]);c.rect(47,78,64,79,k[2]);c.rect(12,34,99,40,r[4]);c.rect(12,34,99,35,r[5]);c.rect(12,40,99,40,r[1])
    c.poly([(8,34),(55,8),(103,34)],r[3]);c.poly([(18,32),(55,12),(93,32)],r[2]);c.line([(8,34),(55,8)],r[5],2);c.line([(56,8),(103,34)],r[4],2)
    c.ell(49,17,62,30,k[1]);c.ell(51,18,60,26,R['cream'][3]);c.rect(53,21,54,23,k[0]);c.rect(57,21,58,23,k[0]);c.rect(53,26,58,29,R['cream'][3]);c.px(55,28,k[0])
    c.rect(53,2,58,8,r[4]);c.rect(50,4,61,5,r[4]);c.rect(53,2,53,8,r[5])
    for x,y in ((22,88),(24,80),(23,70),(88,86),(90,76),(26,60),(20,52)):
        for q in range(5): c.px(x+(q*3)%4,y-q,R['leaf'][2+q%2])
    return c.out()
@reg('caixao')
def f():
    c=C(34,54);w=R['dwood'];g=R['gold'];k=R['red']
    P=[(10,2),(23,2),(31,16),(24,51),(9,51),(2,16)];c.poly(P,w[3]);Q=[(16.5+(x-16.5)*.76,26+(y-26)*.86) for x,y in P];c.poly(Q,w[2]);c.line([P[5],P[0],P[1]],w[5],2);c.line([Q[5],Q[0],Q[1]],w[0],1);c.line([P[2],P[3],P[4]],w[1],2)
    c.rect(15,11,18,34,g[3]);c.rect(10,17,23,20,g[3]);c.rect(15,11,15,34,g[5]);c.rect(10,17,23,17,g[5]);return c.out()
def pump(n):
    c=C(28,24);o=[H(q) for q in ('#4a1c0c','#8a3a10','#c86018','#ee8a28','#ffb450','#ffe0a0')];cx=13;g=R['glass']
    for i,(x0,x1) in enumerate(((1,10),(16,25),(4,15),(11,22),(8,18))): c.ell(x0,5,x1,21,o[(2,2,3,3,4)[i]]);c.ell(x0+1,6,x0+(x1-x0)//2,14,o[(3,3,4,4,5)[i] if i<4 else 4])
    c.rect(12,1,14,6,R['leaf'][2]);c.rect(12,1,12,5,R['leaf'][4]);c.px(15,1,R['leaf'][2])
    if n: c.poly([(6,11),(10,11),(9,14)],g[3]);c.poly([(16,11),(20,11),(17,14)],g[3]);c.rect(7,16,19,18,g[3]);c.rect(9,16,10,16,o[1]);c.rect(14,18,15,18,o[1]);c.rect(12,16,12,16,o[1])
    return c.out()
D['abob0']=pump(0);D['abob1']=pump(1)
@reg('arcog')
def f():
    c=C(84,96);r=R['stone'];k=R['purp']
    for x in (4,66): c.cyl(x,x+13,22,90,r,(3,5,4,3,3,2,1));c.rect(x-3,86,x+16,94,r[2]);c.rect(x-3,86,x+16,87,r[4]);c.rect(x-2,18,x+15,22,r[4]);c.rect(x-2,22,x+15,22,r[1])
    for a in range(0,181,2):
        t=math.radians(a)
        for q in range(31,40): x=41.5-math.cos(t)*q*.84;y=32-math.sin(t)*q*.66;c.px(round(x),round(y),r[5 if q==39 else 4 if q>36 else 3 if q>32 else 1])
    for x,y in ((22,14),(40,5),(60,13)): c.rect(x-2,y-3,x+2,y+2,r[2])
    c.poly([(36,6),(47,6),(45,20),(38,20)],r[4]);c.ell(38,8,45,15,k[3]);c.ell(39,9,42,12,k[5])
    return c.out()
# ================= Fortaleza de Engrenagens =================
def gear(rad,teeth,r,n=4,hub=R['steel']):
    S=rad*2+7;fr=[]
    for f in range(n):
        a=np.zeros((S,S,4),np.uint8);c0=(S-1)/2
        for y in range(S):
            for x in range(S):
                dx,dy=x-c0,y-c0;d=math.hypot(dx,dy);an=math.atan2(dy,dx)+f*(2*math.pi/teeth)/n;tt=(an*teeth/(2*math.pi))%1
                lim=rad+2.6 if .22<tt<.78 else rad-1.4
                if d>lim: continue
                l=(-dx-dy)/(d*1.414+.01)
                if d>rad*.80: k=3+(1 if l>.35 else 0)-(1 if l<-.35 else 0)+(1 if l>.8 else 0);co=r[k]
                elif d>rad*.70: co=r[1 if l>0 else 3]
                elif d<rad*.16: co=hub[1]
                elif d<rad*.30: co=hub[4 if l>0 else 3]
                else:
                    sp=(an*5/(2*math.pi))%1;co=r[3 if l>-.2 else 2] if (sp<.24 or sp>.76) else None
                    if co is None: continue
                a[y,x]=(*co,255)
        im=C(S,S);im.im=Image.fromarray(a);fr.append(im)
    return fr
def outfix(cs,col=OL):
    fr=[]
    for c in cs:
        a=np.pad(np.array(c.im),((1,1),(1,1),(0,0)));m=a[...,3]>0;n=np.zeros_like(m);n[1:]|=m[:-1];n[:-1]|=m[1:];n[:,1:]|=m[:,:-1];n[:,:-1]|=m[:,1:];a[n&~m]=(*col,255);fr.append(Image.fromarray(a))
    return fr
D['engre0']=outfix(gear(19,10,R['brass']));D['engre1']=outfix(gear(12,8,R['copper']));D['engre2']=outfix(gear(27,14,R['steel'],hub=R['brass']))
def tesla(f):
    c=C(48,84);s=R['steel'];o=R['copper'];rd=random.Random(f*7+1);e=[(150,240,255),(220,252,255),(90,190,255)]
    c.rect(10,74,37,82,s[2]);c.rect(10,74,37,75,s[4]);c.rect(14,68,33,73,s[3]);c.rect(14,68,33,68,s[5]);c.cyl(19,28,30,67,o,(2,4,5,4,3,2,1))
    for y in range(32,67,3): c.rect(18,y,29,y,o[1]);c.rect(18,y+1,22,y+1,o[5])
    c.rect(15,26,32,30,s[3]);c.rect(15,26,32,26,s[5]);c.ell(14,8,33,27,s[2]);c.ell(15,9,29,23,s[3]);c.ell(17,10,25,18,s[4]);c.ell(18,11,22,15,s[5])
    for q in range(3):
        a=rd.uniform(-2.9,-.2);x,y=23.5+math.cos(a)*10,17+math.sin(a)*10;P=[(x,y)]
        for _ in range(4): x+=math.cos(a)*4+rd.uniform(-4,4);y+=math.sin(a)*4+rd.uniform(-3,3);P.append((x,y))
        c.line(P,e[2],2);c.line(P,e[1],1)
    return c
D['tesla']=(lambda F:[f for f in F])(outfix([tesla(i) for i in range(4)],(18,20,34)))
@reg('cano0')
def f():
    c=C(40,62);s=R['copper'];k=R['steel'];r=R['red']
    c.cyl(8,19,6,60,s,(2,4,5,4,3,2,1))
    for y in (4,30,56): c.rect(5,y,22,y+4,s[3]);c.rect(5,y,22,y,s[5]);c.rect(5,y+4,22,y+4,s[1])
    for y in range(38,50): 
        t=(y-38)/11;c.rect(20,y,36,y,s[4 if t<.25 else 5 if t<.4 else 3 if t<.75 else 1])
    c.rect(34,35,38,52,s[3]);c.rect(34,35,38,36,s[5]);c.ell(6,12,21,27,r[2]);c.ell(7,13,20,26,r[4]);c.ell(10,16,17,23,k[1]);c.rect(12,12,14,27,r[3]);c.rect(6,18,21,20,r[3]);c.ell(12,18,15,21,k[4]);return c.out()
@reg('cano1')
def f():
    c=C(66,40);s=R['steel'];g=R['brass']
    for y in range(18,32): t=(y-18)/13;c.rect(2,y,62,y,s[3 if t<.2 else 5 if t<.35 else 4 if t<.55 else 3 if t<.8 else 1])
    for x in (2,28,58): c.rect(x,15,x+4,35,g[3]);c.rect(x,15,x+4,16,g[5]);c.rect(x,34,x+4,35,g[1]);c.rect(x,15,x,35,g[4])
    c.cyl(40,47,4,18,s,(2,4,5,3,2,1));c.rect(37,2,50,5,g[3]);c.rect(37,2,50,2,g[5]);c.ell(10,5,23,18,g[2]);c.ell(11,6,22,17,R['cream'][4]);c.line([(16,12),(20,8)],R['red'][3],1);c.ell(15,11,18,13,s[1]);return c.out()
@reg('tw_rel')
def f():
    c=C(84,176);b=R['copper'];s=R['steel'];g=R['brass'];cx=42;st=R['stone'];gl=R['glass']
    for y in range(66,164):
        hw=22
        for x in range(cx-hw,cx+hw+1):
            row=(y-66)//5;u=(x-cx)/hw;e=(y-66)%5;j=(x+(row%2)*5)%10;co=st[(3 if u<-.3 else 2) if e and j else 1];c.px(x,y,co)
    for x in (cx-24,cx+17): c.cyl(x,x+7,62,166,s,(2,4,5,4,3,2,1))
    for y in (62,98,132,162): c.rect(cx-25,y,cx+25,y+4,g[3]);c.rect(cx-25,y,cx+25,y,g[5]);c.rect(cx-25,y+4,cx+25,y+4,g[1])
    for x in range(cx-22,cx+23,6): c.px(x,64,g[5]);c.px(x,134,g[5]);c.px(x,100,g[5])
    c.rect(cx-8,140,cx+8,162,s[1]);c.rect(cx-6,142,cx+6,162,g[2]);c.rect(cx-6,142,cx-5,162,g[4]);c.rect(cx,142,cx,162,s[1]);c.rect(cx-5,106,cx+5,126,s[1]);c.rect(cx-4,107,cx+4,125,gl[2]);c.rect(cx-4,107,cx-1,113,gl[4]);c.rect(cx,107,cx,125,s[1]);c.rect(cx-4,116,cx+4,116,s[1])
    c.rect(cx-28,28,cx+28,64,g[2]);c.rect(cx-28,28,cx+28,30,g[4]);c.rect(cx-28,28,cx-26,64,g[4]);c.rect(cx+26,28,cx+28,64,g[1])
    c.ell(cx-17,29,cx+17,63,g[1]);c.ell(cx-16,30,cx+16,62,g[4]);c.ell(cx-14,32,cx+14,60,R['cream'][5]);c.ell(cx-14,32,cx+14,60,R['cream'][4]);c.ell(cx-12,33,cx+10,54,R['cream'][5])
    for i in range(12): a=i*math.pi/6;q=12;c.rect(round(cx+math.cos(a)*q),round(46+math.sin(a)*q),round(cx+math.cos(a)*q)+(1 if i%3==0 else 0),round(46+math.sin(a)*q)+(1 if i%3==0 else 0),s[1])
    c.line([(cx,46),(cx+1,36)],s[0],2);c.line([(cx,46),(cx+8,50)],s[0],2);c.ell(cx-2,44,cx+2,48,R['red'][3])
    for y in range(4,28): hw=round(2+ (y-4)*1.24);c.rect(cx-hw,y,cx+hw,y,s[2]);c.rect(cx-hw,y,cx-hw+max(1,hw//2),y,s[3]);
    for y in range(8,28,5): hw=round(2+(y-4)*1.24);c.rect(cx-hw,y,cx+hw,y,s[1])
    c.rect(cx-31,25,cx+31,28,g[3]);c.rect(cx-31,25,cx+31,25,g[5]);c.rect(cx,0,cx+1,5,g[4]);c.ell(cx-2,1,cx+3,5,g[4]);return c.out()
@reg('cs_cal')
def f():
    c=C(104,100);s=R['steel'];g=R['brass'];o=R['copper'];f=[H(q) for q in ('#7a1c08','#c8400c','#ff7a18','#ffb83a','#fff09a')]
    c.rect(6,88,97,98,R['stone'][2]);c.rect(6,88,97,89,R['stone'][4])
    for y in range(28,88):
        for x in range(12,92):
            u=(x-52)/40;co=o[(2 if u<-.85 else 4 if u<-.5 else 5 if u<-.32 else 4 if u<.05 else 3 if u<.5 else 2 if u<.85 else 1)];c.px(x,y,co)
    for x in range(12,92): u=(x-52)/40;h=round(12*math.sqrt(max(0,1-u*u)));c.rect(x,28-h,x,28,o[(3 if u<-.7 else 5 if u<-.3 else 4 if u<.3 else 2)])
    for y in (30,50,72):
        c.rect(12,y,91,y+3,g[3]);c.rect(12,y,91,y,g[5]);c.rect(12,y+3,91,y+3,g[1])
        for x in range(15,91,7): c.px(x,y+1,g[5]);c.px(x+1,y+2,g[1])
    c.ell(36,54,67,85,s[1]);c.ell(38,56,65,83,s[3]);c.ell(41,59,62,80,f[0]);c.ell(43,63,60,79,f[2]);c.ell(46,68,57,79,f[3]);c.ell(49,72,54,78,f[4])
    for x in (46,51,56): c.rect(x,59,x+1,80,s[1])
    c.cyl(24,34,2,20,s,(2,4,5,4,3,2,1));c.rect(21,0,37,4,g[3]);c.rect(21,0,37,0,g[5]);c.cyl(70,77,8,24,s,(2,4,5,3,2,1));c.rect(68,6,79,9,g[3])
    c.ell(74,34,88,48,g[1]);c.ell(75,35,87,47,R['cream'][4]);c.line([(81,41),(85,37)],R['red'][3],1);c.ell(18,34,28,44,R['red'][2]);c.ell(19,35,27,43,R['red'][4]);c.ell(22,38,25,41,s[1]);return c.out()
def oil(seed,w=34,h=16):
    rd=random.Random(seed);c=C(w,h);P=[(rd.uniform(8,w-8),rd.uniform(5,h-5),rd.uniform(4,7)) for _ in range(4)]
    for y in range(h):
        for x in range(w):
            v=max(r-math.hypot((x-px)*.72,(y-py)*1.25) for px,py,r in P)
            if v>0: c.px(x,y,(22,24,34) if v>1 else (34,38,50))
            if 1.5<v<2.5 and y<h*.5: c.px(x,y,(70,60,110))
            elif 2.5<=v<3.1 and y<h*.45: c.px(x,y,(60,110,120))
    return c.crop()
D['oleo0']=oil(3);D['oleo1']=oil(8,26,13)
def bolts(seed):
    rd=random.Random(seed);c=C(22,14);s=R['steel'];g=R['brass']
    for _ in range(5):
        x,y=rd.randint(1,17),rd.randint(1,10);r=rd.choice((s,g));c.rect(x,y,x+2,y+2,r[3]);c.px(x,y,r[5]);c.px(x+1,y+1,r[0]);c.px(x+2,y+2,r[1])
    return c.out()
D['paraf0']=bolts(1);D['paraf1']=bolts(5)
# ================= Templo Celestial =================
def cloud(seed,w,h,sh=True):
    rd=random.Random(seed);c=C(w,h);k=[H(q) for q in ('#a8c4ea','#c8dcf6','#e2eefc','#ffffff')];P=[]
    n=max(3,w//13)
    for i in range(n): x=w*(.14+.72*i/(n-1));r=h*(.24+.24*math.sin((i+.5)/n*math.pi))+rd.uniform(-1,1.6);P.append((x,h-3-r*.9,r))
    for x,y,r in P: c.ell(x-r,y-r,x+r,y+r,k[1])
    c.rect(round(w*.14),h-9,round(w*.86),h-3,k[1])
    for x,y,r in P: c.ell(x-r+1,y-r,x+r-2,y+r-3,k[2])
    for x,y,r in P: c.ell(x-r+2,y-r,x+r*.45,y+r*.35,k[3])
    a=np.array(c.im);a[h-4:h-2][a[h-4:h-2][...,3]>0]=(*k[0],255);c.im=Image.fromarray(a);return c.crop()
D['nuvem0']=cloud(1,54,30);D['nuvem1']=cloud(4,36,20);D['nuvem2']=cloud(7,78,38);D['nuvem3']=cloud(9,24,14)
@reg('ca_tem')
def f():
    c=C(176,150);w=R['white'];g=R['gold'];b=R['blue'];gl=R['glass']
    for i in range(4): c.rect(4+i*6,140-i*5,171-i*6,144-i*5,w[4]);c.rect(4+i*6,140-i*5,171-i*6,140-i*5,w[5]);c.rect(4+i*6,144-i*5,171-i*6,144-i*5,w[1])
    c.rect(4,145,171,148,w[2]);c.rect(4,148,171,148,w[0])
    c.rect(30,56,145,124,w[1]);c.grad(30,56,145,124,b,2,4)
    c.rect(72,72,103,124,g[2]);c.ell(72,58,103,88,g[2]);c.rect(75,74,100,124,g[4]);c.ell(75,61,100,88,g[4]);c.rect(78,78,97,124,gl[4]);c.ell(78,66,97,90,gl[4]);c.rect(82,84,93,124,gl[5]);c.ell(82,74,93,94,gl[5])
    for x in (26,48,112,134):
        c.cyl(x,x+13,58,120,w,(2,5,4,5,4,5,4,3,2,1))
        c.rect(x-3,52,x+16,58,g[3]);c.rect(x-3,52,x+16,53,g[5]);c.rect(x-3,58,x+16,58,g[1]);c.rect(x-3,119,x+16,124,w[4]);c.rect(x-3,119,x+16,119,w[5]);c.rect(x-3,124,x+16,124,w[1])
    c.rect(16,42,159,51,w[4]);c.rect(16,42,159,43,w[5]);c.rect(16,51,159,51,w[1]);c.rect(16,46,159,47,g[3])
    for x in range(20,158,8): c.rect(x,45,x+3,48,g[4])
    c.poly([(10,42),(87,6),(165,42)],w[3]);c.poly([(24,40),(87,11),(151,40)],b[3]);c.line([(10,42),(87,6)],w[5],3);c.line([(88,6),(165,42)],w[4],3);c.line([(24,40),(87,11)],g[3],1);c.line([(88,11),(151,40)],g[2],1)
    # sun and wings in the pediment
    c.ell(80,19,95,34,g[2]);c.ell(81,20,94,33,g[4]);c.ell(83,22,90,29,g[5])
    for s in (-1,1):
        for q in range(4): c.poly([(87.5+s*9,25+q*3),(87.5+s*(34-q*6),23+q*4),(87.5+s*9,28+q*3)],w[5 if q%2==0 else 3])
    for x,y in ((87,4),(12,40),(163,40)): c.ell(x-3,y-3,x+3,y+3,g[3]);c.ell(x-2,y-3,x+1,y,g[5])
    return c.out((44,54,92))
@reg('harpa')
def f():
    c=C(40,52);g=R['gold'];w=R['white']
    for i in range(80):
        t=i/79;x=8+4*math.sin(t*2.4);y=6+42*t;c.ell(x-2,y-2,x+2,y+2,g[3]);c.px(round(x)-1,round(y)-1,g[5])
    for i in range(70):
        t=i/69;x=10+23*t;y=6+4*math.sin(t*math.pi*1.5)-(-7*t);c.ell(x-2,y-2,x+2,y+2,g[4 if t<.5 else 3])
    for i in range(80):
        t=i/79;x=33-20*t;y=13+34*t;c.ell(x-2,y-2,x+3,y+2,g[3]);c.px(round(x)-1,round(y)-2,g[5])
    for i in range(5): x=14+i*4;c.rect(x,12+i,x,40-i*5,w[5])
    c.rect(4,46,20,50,g[2]);c.rect(4,46,20,46,g[4]);return c.out()
@reg('arcoc')
def f():
    c=C(92,104);w=R['white'];g=R['gold']
    for x in (4,72): c.cyl(x,x+14,34,96,w,(2,5,4,5,4,5,4,3,1));c.rect(x-3,94,x+17,102,w[4]);c.rect(x-3,94,x+17,95,w[5]);c.rect(x-3,102,x+17,102,w[1]);c.rect(x-3,28,x+17,34,g[3]);c.rect(x-3,28,x+17,29,g[5]);c.rect(x-3,34,x+17,34,g[1])
    for a in range(0,361):
        t=math.radians(a/2)
        for q in range(32,43): x=45.5-math.cos(t)*q;y=30-math.sin(t)*q*.62;c.px(round(x),round(y),w[5] if q>40 else w[4] if q>38 else g[4] if q>36 else w[3] if q>33 else w[1])
    c.ell(37,-1,54,16,g[2]);c.ell(38,0,53,15,g[4]);c.ell(40,2,48,10,g[5]);return c.out((44,54,92))
if __name__=='__main__':
    import sys
    S=3;W=2100;O=Image.new('RGB',(W,2600),(112,140,104));d=ImageDraw.Draw(O);x=y=rh=0;sel=sys.argv[1].split(',') if len(sys.argv)>1 else list(D)
    for n in sel:
        F=D[n] if isinstance(D[n],list) else [D[n]]
        for i,f in enumerate(F[:4]):
            q=f.resize((f.size[0]*S,f.size[1]*S),Image.NEAREST)
            if x+q.size[0]+8>W:x=0;y+=rh+14;rh=0
            O.paste(q,(x,y+12),q);d.text((x,y),n if i==0 else '',fill=(255,255,0));x+=q.size[0]+8;rh=max(rh,q.size[1])
    O=O.crop((0,0,W,min(2600,y+rh+14)));O.save('/tmp/v/dn.png');print(O.size,len(D),{n:(f[0] if isinstance(f,list) else f).size for n,f in D.items()})
