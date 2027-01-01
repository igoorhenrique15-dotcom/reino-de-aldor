# Scenery of the hospital, the mall and the throne: floors, walls and furniture. Called by build_maps.py; alone it draws a preview.
# LPC Revised pieces (OGA-BY 3.0) cut and recoloured, Dungeon Crawl Stone Soup statues (CC0), and things painted here.
import os,sys,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from build_apto import cut,novo,cola,ap,tom,L,F,S,K
import dcss
MW,MH=176,104
R_=np.random.RandomState
def hsv(im,f):
    from build_forma2 import cor
    return cor(im,f)
def mancha(t,n,c,seed,al=90):
    """dirt: soft spots on a tile"""
    r=R_(seed);o=t.copy();m=novo(*t.size);d=ImageDraw.Draw(m)
    for _ in range(n):
        x,y=r.randint(0,t.size[0]),r.randint(0,t.size[1]);w=r.randint(1,4);d.ellipse((x-w,y-w//2,x+w,y+w//2),fill=(*c,int(al*r.rand())))
    o.alpha_composite(m);return o
def racho(t,seed,c=(60,70,74,255)):
    r=R_(seed);o=t.copy();d=ImageDraw.Draw(o);x,y=r.randint(6,26),0
    while y<32:
        nx=x+r.randint(-4,5);ny=y+r.randint(3,8);d.line((x,y,nx,ny),fill=c);x,y=nx,ny
    return o
# ---------------- floors ----------------
def tiles(addt,SETS):
    B=S+'Floor/Tile B.png';C=S+'Floor/Tile C.png';q=lambda p,x,y:cut(p,(x*32,y*32,x*32+32,y*32+32))
    a=tom(q(B,1,0),(.86,.98,.94));b=tom(q(B,1,2),(.82,1.02,1));a2=[mancha(a,16,(70,80,60),i,120) for i in(1,2)]+[racho(a,5)];b2=[mancha(b,16,(40,60,60),i,120) for i in(3,4)]+[racho(b,9)]
    SETS['hosa']={'f':[addt(t) for p in zip([a]+a2,[b]+b2) for t in p]}
    g=tom(q(B,1,1),(.9,1,1.02));SETS['hosb']={'f':[addt(t) for t in(g,g,mancha(g,20,(60,80,80),7,130),racho(g,12),mancha(g,26,(90,60,50),8,120))]}
    c=tom(q(B,1,3),(.72,1.1,1.06));e=tom(q(B,1,2),(.66,1.02,.98));SETS['hosc']={'f':[addt(t) for p in zip([c,mancha(c,18,(30,40,40),2),racho(c,4),c],[e,mancha(e,18,(30,40,40),3),e,e]) for t in p]}
    n=[tom(q(C,x,y),(.86,1,1.06)) for x,y in((2,2),(3,2),(2,3),(3,3))];SETS['hosn']={'f':[addt(t) for t in n]}
    # mall: shining floor, and one floor for each kind of shop
    p=tom(q(B,0,0),(1,.96,.92));r=tom(q(B,2,0),(1.3,1.1,1.5));SETS['shpa']={'f':[addt(t) for t in(p,r,mancha(p,8,(120,110,130),4,60),r,p,mancha(r,8,(20,10,40),5,90),p,r)]}
    W=S+'Floor/Wood Floor A.png';SETS['shma']={'f':[addt(tom(cut(W,(64,96+j*32,96,128+j*32)),(1.04,.98,.9))) for j in(0,1,2)]}
    h=q(B,0,1);v=q(B,1,1);SETS['shro']={'f':[addt(t) for t in(tom(h,(1.16,.86,1.06)),tom(h,(1.06,.72,.94)))]};SETS['shaz']={'f':[addt(t) for t in(tom(v,(.72,.94,1.2)),tom(v,(.6,.8,1.1)))]}
    # throne: black slabs, and the red carpet with golden edges
    k=[tom(q(C,x,y),(1.24,.8,.86),(8,0,2)) for x,y in((2,6),(3,6),(2,7),(3,7))];SETS['obsi']={'f':[addt(t) for t in k]};k=[tom(q(C,x,y),(1.5,.84,.8),(14,0,0)) for x,y in((0,6),(1,6),(0,7),(1,7))];SETS['obsib']={'f':[addt(t) for t in k]}
# ---------------- walls ----------------
def moldura(o,top,hi,lo,edge):
    d=ImageDraw.Draw(o);d.rectangle((0,0,MW-1,8),fill=top);d.line((0,0,MW-1,0),fill=hi);d.line((0,8,MW-1,8),fill=lo);d.rectangle((0,8,1,MH-1),fill=edge);d.rectangle((MW-2,8,MW-1,MH-1),fill=edge)
    s=novo(MW,MH);q=ImageDraw.Draw(s)
    for i in range(14):q.line((2,9+i,MW-3,9+i),fill=(20,20,40,int(90*(1-i/14))))
    o.alpha_composite(s);return o
def hpar(seed):
    """hospital wall: paint that peels above, little tiles below"""
    o=novo(MW,MH,(198,212,204,255));d=ImageDraw.Draw(o);r=R_(seed)
    for _ in range(60):x,y=r.randint(2,MW),r.randint(9,56);w=r.randint(4,22);d.line((x,y,x+w,y),fill=(188,204,196,255))
    d.rectangle((0,54,MW,57),fill=(64,128,126,255));d.line((0,54,MW,54),fill=(112,180,172,255))
    for y in range(58,MH,8):
        for x in range(0,MW,8):
            c=(150,186,184,255) if r.rand()>.12 else (128,166,166,255);d.rectangle((x,y,x+7,y+7),fill=(104,142,144,255));d.rectangle((x,y,x+6,y+6),fill=c);d.line((x,y,x+6,y),fill=(182,212,208,255))
    for _ in range(3):
        x,y=r.randint(8,MW-30),r.randint(12,40);w,h=r.randint(8,22),r.randint(4,11);d.polygon([(x,y),(x+w,y+r.randint(0,3)),(x+w-3,y+h),(x+2,y+h-2)],fill=(146,150,142,255));d.line((x,y,x+w,y+1),fill=(232,240,232,255))
    for _ in range(4):
        x=r.randint(6,MW-6);y=r.randint(10,30);h=r.randint(14,50)
        for k in range(h):d.point((x+(k//9)%2,y+k),fill=(120,120,92,255) if k%3 else (150,150,120,255))
    return moldura(o,(86,104,108,255),(150,170,172,255),(40,52,58,255),(70,90,94,255))
def porta_h(o,cx,aberta=0):
    d=ImageDraw.Draw(o);b=MH-1;d.rectangle((cx-27,b-72,cx+27,b),fill=(56,72,78,255));d.line((cx-27,b-72,cx+27,b-72),fill=(150,170,172,255));d.rectangle((cx-24,b-69,cx+24,b),fill=(14,18,26,255))
    for s in(-1,1):
        x0,x1=(cx-24,cx-1) if s<0 else (cx+1,cx+24);d.rectangle((x0,b-69,x1,b),fill=(206,218,216,255));d.line((x0,b-69,x0,b),fill=(236,244,242,255));d.line((x1,b-69,x1,b),fill=(132,150,152,255));xm=(x0+x1)//2
        d.ellipse((xm-7,b-60,xm+7,b-46),fill=(70,86,92,255));d.ellipse((xm-5,b-58,xm+5,b-48),fill=(20,34,48,255));d.line((xm-3,b-55,xm,b-57),fill=(150,190,210,255));d.rectangle((x0+2,b-20,x1-2,b-4),fill=(150,166,168,255));d.line((x0+2,b-20,x1-2,b-20),fill=(190,204,204,255));x=x1-4 if s<0 else x0+2;d.rectangle((x,b-38,x+2,b-28),fill=(110,122,128,255))
    d.line((cx,b-69,cx,b),fill=(20,26,34,255));return o
def mao_s(d,x,y,c=(122,18,26,255)):
    d.ellipse((x-3,y-2,x+3,y+4),fill=c)
    for i,(a,b) in enumerate(((-4,-5),(-2,-8),(0,-9),(2,-8),(5,-2))):d.line((x+a//2,y,x+a,y+b),fill=c,width=2)
    for k,h in((-2,14),(1,22),(3,9)):d.line((x+k,y+4,x+k,y+4+h),fill=c)
def cruz(d,x,y,s=9,c=(214,40,50,255)):
    d.rectangle((x-s-4,y-s-4,x+s+4,y+s+4),fill=(40,52,58,255));d.rectangle((x-s-3,y-s-3,x+s+3,y+s+3),fill=(240,246,244,255));w=s//3;d.rectangle((x-w,y-s,x+w,y+s),fill=c);d.rectangle((x-s,y-w,x+s,y+w),fill=c)
def janela_h(o,cx):
    d=ImageDraw.Draw(o);x0,x1,y0,y1=cx-26,cx+26,15,52;d.rectangle((x0-3,y0-3,x1+3,y1+3),fill=(56,72,78,255));d.rectangle((x0,y0,x1,y1),fill=(18,26,56,255));d.ellipse((cx+6,y0+5,cx+20,y0+19),fill=(236,240,214,255));d.ellipse((cx+10,y0+8,cx+14,y0+12),fill=(206,212,190,255))
    for i,(x,y) in enumerate(((-20,6),(-12,16),(-2,9),(-16,27),(2,24),(18,28),(-6,31))):d.point((cx+x,y0+y),fill=(200,210,240,255))
    for x in(x0+17,x0+35):d.rectangle((x,y0,x+1,y1),fill=(90,108,114,255))
    d.line((x0,y0+18,x1,y0+18),fill=(90,108,114,255));d.line([(x0+4,y0+22),(x0+12,y0+28),(x0+9,y0+34)],fill=(200,220,236,255));return o
def raiox(o,x,y):
    d=ImageDraw.Draw(o);d.rectangle((x-2,y-2,x+41,y+31),fill=(50,60,70,255));d.rectangle((x,y,x+39,y+29),fill=(150,220,255,255))
    for k in(0,20):
        d.rectangle((x+k+2,y+2,x+k+17,y+27),fill=(22,40,66,255));c=(206,232,246,255);m=x+k+9
        if k:d.ellipse((m-5,y+4,m+5,y+14),fill=c);d.rectangle((m-3,y+13,m+3,y+18),fill=c);d.rectangle((m-3,y+8,m-2,y+10),fill=(22,40,66,255));d.rectangle((m+2,y+8,m+3,y+10),fill=(22,40,66,255))
        else:
            d.line((m,y+4,m,y+25),fill=c)
            for i in range(5):d.arc((m-6,y+4+i*4,m+6,y+10+i*4),200,340,fill=c)
    return o
def morgue(o):
    d=ImageDraw.Draw(o)
    for j in range(2):
        for i in range(4):
            x,y=10+i*40,22+j*40;d.rectangle((x,y,x+36,y+36),fill=(54,64,74,255));d.rectangle((x+1,y+1,x+35,y+35),fill=(140,154,166,255));d.line((x+1,y+1,x+35,y+1),fill=(204,216,224,255));d.line((x+35,y+1,x+35,y+35),fill=(92,104,116,255));d.rectangle((x+10,y+16,x+26,y+19),fill=(70,82,94,255));d.line((x+10,y+16,x+26,y+16),fill=(210,220,228,255));d.rectangle((x+13,y+6,x+23,y+11),fill=(236,232,210,255));d.line((x+14,y+8,x+22,y+8),fill=(90,90,90,255))
    x,y=10+2*40,22+40;d.rectangle((x+1,y+1,x+35,y+35),fill=(10,12,20,255));d.rectangle((x+4,y+22,x+32,y+35),fill=(176,190,200,255));d.rectangle((x+7,y+18,x+29,y+30),fill=(226,232,236,255));d.ellipse((x+12,y+14,x+17,y+20),fill=(150,170,150,255));d.ellipse((x+19,y+14,x+24,y+20),fill=(150,170,150,255));return o
def hpecas(DEC):
    d1=lambda o:ImageDraw.Draw(o)
    o=porta_h(hpar(1),88);cruz(d1(o),30,30);mao_s(d1(o),142,44);DEC['hspd']=dict(fr=[o])
    o=janela_h(hpar(2),46);raiox(o,112,16);DEC['hspj']=dict(fr=[o])
    o=hpar(3);cruz(d1(o),88,28,12);mao_s(d1(o),38,36);mao_s(d1(o),54,42,(96,14,22,255));cola(o,ap(cut(L+'Objects/Wall Items/Posters.png',(128,32,160,96))),134,18);DEC['hspq']=dict(fr=[o])
    DEC['hspm']=dict(fr=[morgue(hpar(4))])
    w=14;v=novo(w,246);d=d1(v);d.rectangle((0,0,w-1,150),fill=(86,104,108,255));d.line((0,0,0,150),fill=(40,52,58,255));d.line((1,0,1,150),fill=(150,170,172,255));d.line((w-1,0,w-1,150),fill=(40,52,58,255));cola(v,tom(hpar(5).crop((40,8,40+w,MH)),(.78,.8,.82)),0,150);d=d1(v);d.rectangle((0,150,w-1,152),fill=(40,52,58,255));d.line((0,150,0,245),fill=(40,52,58,255));d.line((w-1,150,w-1,245),fill=(40,52,58,255));DEC['hspv']=dict(fr=[v])
    # beds, clean and not so clean
    c=ap(cut(F+'Beds/Single Beds B.png',(256,8,320,98)));c=hsv(c,lambda h,s,v:(168,min(1,s*.5+.06),min(1,v*1.25)) if v>.3 else (h,s,v));DEC['hscama']=dict(fr=[c]);e=c.copy();d=d1(e);r=R_(4)
    for _ in range(26):x,y=int(r.normal(c.size[0]/2,7)),int(r.normal(c.size[1]*.56,9));q=r.randint(1,5);d.ellipse((x-q,y-q,x+q,y+q),fill=(128,20,28,255) if r.rand()>.3 else (168,32,38,255))
    a=np.array(e);a[...,3]=np.array(c)[...,3];DEC['hscamab']=dict(fr=[Image.fromarray(a)])
    # operating table with the lamp over it
    o=novo(84,92);d=d1(o);d.rectangle((34,62,50,86),fill=(92,104,116,255));d.rectangle((26,84,58,88),fill=(70,80,92,255));d.rectangle((8,40,76,62),fill=(40,50,58,255));d.rectangle((9,41,75,56),fill=(70,150,140,255));d.line((9,41,75,41),fill=(140,206,194,255));d.rectangle((9,57,75,61),fill=(44,108,104,255));d.rectangle((12,43,24,54),fill=(226,234,234,255))
    for x,y,q in((44,48,7),(54,50,5),(36,51,4),(61,47,3)):d.ellipse((x-q,y-q//2-1,x+q,y+q//2+1),fill=(140,20,28,255))
    for x in(40,52,66):d.line((x,57,x,57+5+x%7),fill=(140,20,28,255))
    d.line((70,40,70,8),fill=(120,134,146,255),width=2);d.line((70,8,44,8),fill=(120,134,146,255),width=2);d.ellipse((26,2,60,18),fill=(60,70,82,255));d.ellipse((28,3,58,15),fill=(190,204,214,255))
    for x in(33,41,49):d.ellipse((x,8,x+6,13),fill=(255,252,214,255))
    DEC['hsop']=dict(fr=[dcss.rim(ap(o))])
    # drip stand
    o=novo(22,62);d=d1(o);d.line((10,6,10,56),fill=(150,164,176,255),width=2);d.line((4,7,17,7),fill=(196,208,216,255),width=2);d.rectangle((1,9,7,20),fill=(196,232,236,255));d.rectangle((1,14,7,20),fill=(190,40,50,255));d.rectangle((14,9,19,18),fill=(214,240,240,255));d.line((4,21,4,34),fill=(190,40,50,255));d.line((4,34,9,40),fill=(190,40,50,255));d.line((3,59,18,59),fill=(110,122,134,255),width=2);d.line((10,54,3,59),fill=(110,122,134,255));d.line((11,54,18,59),fill=(110,122,134,255));DEC['hssoro']=dict(fr=[dcss.rim(ap(o))])
    DEC['hsbio']=dict(fr=[tom(ap(cut(F+'Standing Screen.png',(160,0,192,64))),(.86,1,.98))]);z=DEC['hsbio']['fr'][0];o=novo(z.size[0]*2-2,z.size[1]);cola(o,z,0,0);cola(o,z,z.size[0]-2,0);DEC['hsbio2']=dict(fr=[o])
    DEC['hscade']=dict(fr=[ap(cut(L+'Objects/Moveable/Wheelchair, White.png',(0,96,48,146)))]);DEC['hsagua']=dict(fr=[ap(cut(F+'Water Cooler.png',(0,0,32,64)))]);DEC['hscopi']=dict(fr=[ap(cut(F+'Copy Machine.png',(0,0,64,64)))]);DEC['hslixo']=dict(fr=[ap(cut(F+'Bin.png',(128,0,160,48)).crop((0,0,32,34)))])
    br=lambda h,s,v:(170,.08+.1*(1-v),min(1,v*1.9+.18)) if s>.3 and v>.12 else (h,s,v)
    DEC['hsarm']=dict(fr=[hsv(ap(cut(F+'Cabinet.png',(32,96,96,170))),lambda h,s,v:(175,.1,min(1,v*2.1+.2)) if h<30 and s>.35 and v<.5 else (h,s,v))]);DEC['hsarm1']=dict(fr=[hsv(ap(cut(F+'Cabinet.png',(0,0,96,74))),lambda h,s,v:(175,.1,min(1,v*2.1+.2)) if s>.3 else (h,s,v))])
    DEC['hsbal']=dict(fr=[hsv(ap(cut(F+'Countertop.png',(100,136,192,190))),br)]);DEC['hsmon']=dict(fr=[ap(cut(F+'Desk, Office.png',(0,0,96,64)))])
    # trolley with tools
    o=novo(40,40);d=d1(o);d.rectangle((3,12,36,18),fill=(176,190,200,255));d.line((3,12,36,12),fill=(226,236,242,255));d.rectangle((3,26,36,29),fill=(130,144,156,255))
    for x in(4,34):d.line((x,18,x,34),fill=(110,122,134,255),width=2);d.ellipse((x-2,34,x+3,38),fill=(40,44,54,255))
    for x,h in((8,6),(13,8),(18,5),(23,8),(28,6)):d.line((x,12-h,x,11),fill=(226,236,242,255));d.point((x,12-h),fill=(190,40,50,255))
    DEC['hstray']=dict(fr=[dcss.rim(ap(o))])
    # body bag on a stretcher
    o=novo(40,84);d=d1(o);d.rounded_rectangle((5,4,34,70),4,fill=(150,164,176,255));d.rounded_rectangle((8,7,31,66),9,fill=(30,34,46,255));d.rounded_rectangle((10,9,29,60),8,fill=(52,58,74,255));d.line((19,12,19,58),fill=(206,196,110,255))
    for y in range(12,58,4):d.line((18,y,20,y),fill=(120,112,60,255))
    for x in(7,30):d.rectangle((x,70,x+2,78),fill=(90,100,112,255));d.ellipse((x-1,77,x+4,82),fill=(30,32,40,255))
    DEC['hssaco']=dict(fr=[dcss.rim(ap(o))])
    # lamp that stands alone
    o=novo(26,76);d=d1(o);d.line((12,14,12,70),fill=(120,134,146,255),width=2);d.ellipse((4,68,21,75),fill=(80,92,104,255));d.ellipse((2,2,23,17),fill=(70,82,94,255));d.ellipse((4,4,21,15),fill=(255,252,220,255));d.ellipse((8,6,17,12),fill=(255,255,255,255));DEC['hsluz']=dict(fr=[dcss.rim(ap(o))])
    # on the floor: blood, a trail, paper, broken glass, a drain
    for k in range(4):
        r=R_(20+k);o=novo(54,40);d=d1(o);c=[(110,14,22,235),(132,20,28,235)][k&1]
        for _ in range(16):q=r.randint(2,8);x,y=int(r.normal(27,8)),int(r.normal(20,5));d.ellipse((x-q,y-q*.7,x+q,y+q*.7),fill=c)
        for _ in range(14):x,y=r.randint(2,52),r.randint(2,38);q=r.randint(1,2);d.ellipse((x-q,y-q,x+q,y+q),fill=c)
        for _ in range(5):x,y=int(r.normal(25,5)),int(r.normal(18,3));d.line((x,y,x+4,y),fill=(190,60,64,235))
        DEC['hssang%d'%k]=dict(fr=[ap(o)])
    o=novo(120,34);d=d1(o);r=R_(9)
    for k in range(4):
        y=8+k*5
        for x in range(4,112,2):
            if r.rand()>.16:d.line((x,y+math.sin(x*.07)*4,x+2,y+math.sin(x*.07)*4+r.randint(-1,2)),fill=(112,16,24,210),width=3)
    DEC['hsrast']=dict(fr=[ap(o)])
    for k,b in enumerate(((0,0,32,32),(32,32,64,64),(64,32,96,64),(0,64,32,96))):DEC['hspap%d'%k]=dict(fr=[ap(cut(L+'Objects/Small Items/Loose Paper.png',b))])
    r=R_(3);o=novo(44,26);d=d1(o)
    for _ in range(15):x,y=r.randint(4,38),r.randint(4,22);a,b=r.randint(2,6),r.randint(1,5);d.polygon([(x,y),(x+a,y+b),(x-1,y+b+2)],fill=(196,232,240,220));d.line((x,y,x+a,y+b),fill=(250,255,255,255))
    DEC['hsvid']=dict(fr=[ap(o)]);DEC['hsralo']=dict(fr=[ap(cut(S+'Misc/Drain A.png',(0,0,32,128)).crop((0,96,32,128)))])
    DEC['hsban']=dict(fr=[banco((84,164,160),(44,104,108))])
def banco(a,b):
    """row of three waiting chairs"""
    o=novo(80,36);d=ImageDraw.Draw(o)
    for i in range(3):
        x=3+i*25;d.rounded_rectangle((x,2,x+22,18),3,fill=(*a,255));d.line((x+2,2,x+20,2),fill=tuple(min(255,c+50) for c in a)+(255,));d.rounded_rectangle((x,17,x+22,26),3,fill=(*b,255));d.line((x+2,18,x+20,18),fill=(*a,255))
    d.rectangle((3,26,75,28),fill=(70,80,92,255))
    for x in(10,66):d.rectangle((x,28,x+2,34),fill=(70,80,92,255))
    return dcss.rim(ap(o))
# ---------------- mall ----------------
FT='/home/claude/reino-de-aldor/fonts/lilita-one-latin-400-normal.woff2'
GL={'A':'0110 1001 1111 1001 1001','B':'1110 1001 1110 1001 1110','C':'0111 1000 1000 1000 0111','D':'1110 1001 1001 1001 1110','E':'1111 1000 1110 1000 1111','F':'1111 1000 1110 1000 1000','G':'0111 1000 1011 1001 0111','H':'1001 1001 1111 1001 1001','I':'111 010 010 010 111','J':'0011 0001 0001 1001 0110','K':'1001 1010 1100 1010 1001','L':'1000 1000 1000 1000 1111','M':'10001 11011 10101 10001 10001','N':'1001 1101 1011 1001 1001','O':'0110 1001 1001 1001 0110','P':'1110 1001 1110 1000 1000','Q':'0110 1001 1001 1011 0111','R':'1110 1001 1110 1010 1001','S':'0111 1000 0110 0001 1110','T':'11111 00100 00100 00100 00100','U':'1001 1001 1001 1001 0110','V':'10001 10001 01010 01010 00100','X':'1001 1001 0110 1001 1001','Z':'1111 0010 0100 1000 1111','É':'1111 1000 1110 1000 1111','Ç':'0111 1000 1000 0111 0010','%':'1001 0010 0100 1001 0000','7':'1111 0001 0010 0100 0100','0':'0110 1001 1001 1001 0110',' ':'00 00 00 00 00'}
def neon(t,c,z=2):
    """neon letters with a dark halo"""
    g=[GL[x].split() for x in t];w=sum(len(q[0])+1 for q in g)-1;o=novo(w*z+8,5*z+8+2*z);U=2*z;d=ImageDraw.Draw(o);x=4
    hi=tuple(min(255,int(v+(255-v)*.7)) for v in c)
    for ps in(2,1,0):
        x=4
        for l,q in zip(t,g):
            for j,r in enumerate([['0'*len(q[0]),'0010'][l=='É'],'0'*len(q[0])]+q):
                for i,b in enumerate(r):
                    if b=='1':
                        X,Y=x+i*z,4+j*z
                        if ps==2:d.rectangle((X-2,Y-2,X+z+1,Y+z+1),fill=(18,10,34,255))
                        elif ps==1:d.rectangle((X-1,Y-1,X+z,Y+z),fill=(*[int(v*.62) for v in c],255))
                        else:d.rectangle((X,Y,X+z-1,Y+z-1),fill=(*hi,255))
            x+=(len(q[0])+1)*z
    return o
def spar(c):
    """shop front: coloured band for the sign, glass below"""
    o=novo(MW,MH,(34,28,52,255));d=ImageDraw.Draw(o);d.rectangle((0,9,MW,34),fill=tuple(int(v*.3) for v in c)+(255,));d.line((0,10,MW,10),fill=tuple(int(v*.62) for v in c)+(255,));d.line((0,34,MW,34),fill=(12,8,24,255));return o
def vidro(o,x0,x1,luz=(70,64,104)):
    d=ImageDraw.Draw(o);y0,y1=38,MH-8;d.rectangle((x0-2,y0-2,x1+2,y1+2),fill=(128,134,156,255));d.rectangle((x0,y0,x1,y1),fill=(*luz,255))
    for y in range(y0,y1):
        k=(y-y0)/(y1-y0);d.line((x0,y,x1,y),fill=(int(luz[0]*(1.25-.5*k)),int(luz[1]*(1.25-.5*k)),int(luz[2]*(1.25-.5*k)),255))
    d.rectangle((x0,y1-5,x1,y1),fill=(88,70,92,255));d.line((x0,y1-5,x1,y1-5),fill=(150,126,150,255))
def brilho(o,x0,x1):
    s=novo(*o.size);d=ImageDraw.Draw(s)
    for a,w in((10,7),(24,3)):d.polygon([(x0+a,38),(x0+a+w,38),(x0+a+w-16 if x0+a+w-16>x0 else x0,70),(x0+a-16 if x0+a-16>x0 else x0,70)],fill=(255,255,255,46))
    d.line((x0,38,x1,38),fill=(255,255,255,90));o.alpha_composite(s);return o
def boneco(f):return f.crop((0,0,f.size[0],f.size[1]))
def grade(o,x0,x1):
    """shutter halfway down, with graffiti"""
    d=ImageDraw.Draw(o)
    for y in range(38,MH-8,4):d.rectangle((x0,y,x1,y+3),fill=(112,118,134,255));d.line((x0,y,x1,y),fill=(160,166,182,255));d.line((x0,y+3,x1,y+3),fill=(70,74,90,255))
    return o
def specas(DEC):
    import build_lugares as BL,build_sprites as SP
    man=[ap(SP.pose(BL.L,k,'walk',dd,i)) for k,dd,i in(('manequim','s',1),('manequimh','s',0),('noiva','s',0),('manequim','e',0))]
    fg=lambda x,y:ap(cut(F+'Sewing & Weaving/Dress Form.png',(x*32,y*32,x*32+32,y*32+32)))
    def loja(nm,c,z=2):
        o=spar(c);n=neon(nm,c,z);cola(o,n,(MW-n.size[0])//2,22-n.size[1]//2);return o
    fim=lambda o:moldura(o,(58,48,84,255),(128,112,168,255),(20,14,34,255),(44,36,66,255))
    o=loja('MODA',(255,90,170),3);vidro(o,10,166,(96,66,112));cola(o,man[0],20,MH-12-man[0].size[1]);cola(o,man[1],62,MH-12-man[1].size[1]);cola(o,man[2],104,MH-12-man[2].size[1]);cola(o,fg(1,0),138,64);DEC['shm0']=dict(fr=[fim(brilho(o,10,166))])
    o=loja('GAMES',(90,230,120),3);vidro(o,10,166,(40,56,92));d=ImageDraw.Draw(o)
    for i,c in enumerate(((255,80,120),(80,200,255),(255,210,80),(160,110,255))):
        x=16+i*38;d.rectangle((x,46,x+28,88),fill=(22,18,40,255));d.rectangle((x+1,47,x+27,54),fill=(*c,255));d.rectangle((x+4,57,x+24,71),fill=(10,20,40,255));d.rectangle((x+6,59,x+22,69),fill=tuple(int(v*.55) for v in c)+(255,));d.rectangle((x+9,62,x+11,65),fill=(255,255,255,255));d.rectangle((x+16,61,x+18,64),fill=(*c,255));d.rectangle((x+3,74,x+25,78),fill=(70,64,100,255));d.ellipse((x+6,73,x+9,76),fill=(255,80,80,255));d.ellipse((x+16,73,x+19,76),fill=(255,220,90,255))
    DEC['shm1']=dict(fr=[fim(brilho(o,10,166))])
    o=loja('CAFÉ',(255,176,70),3);d=ImageDraw.Draw(o);vidro(o,10,112,(112,78,58));pr=ap(cut(F+'Cabinet.png',(32,112,128,182)));cola(o,pr.crop((0,0,92,48)),14,44);b=MH-1;d.rectangle((122,40,162,b),fill=(20,14,26,255));d.rectangle((124,42,160,b),fill=(132,82,52,255));d.rectangle((128,46,156,78),fill=(246,206,130,255));d.line((142,46,142,78),fill=(132,82,52,255));d.rectangle((152,82,155,88),fill=(250,214,120,255));DEC['shm2']=dict(fr=[fim(brilho(o,10,112))])
    o=loja('BRINQUEDOS',(255,120,80));vidro(o,10,166,(64,92,130));
    for i in range(5):
        p=ap(cut(L+'Objects/Small Items/Presents.png',[(0,0,30,30),(32,32,64,64),(96,32,128,64),(0,32,30,62),(96,0,128,32)][i]));cola(o,p,16+i*30,MH-13-p.size[1]-(i&1)*8)
    DEC['shm3']=dict(fr=[fim(brilho(o,10,166))])
    o=loja('FECHADO',(150,140,190));grade(o,10,166);g=ap(cut(L+'Objects/Wall Items/Graffiti.png',(64,0,160,64)));cola(o,g,42,44);DEC['shm4']=dict(fr=[fim(o)])
    o=loja('CINEMA',(120,170,255),3);d=ImageDraw.Draw(o)
    for i,b4 in enumerate(((0,32,32,96),(32,32,64,64),(64,32,96,96),(128,64,160,96))):q=ap(cut(L+'Objects/Wall Items/Posters.png',b4));x=14+i*26;d.rectangle((x-2,42,x+23,80),fill=(210,170,70,255));d.rectangle((x,44,x+21,78),fill=(26,20,40,255));cola(o,q.crop((0,0,min(22,q.size[0]),min(34,q.size[1]))),x+(22-min(22,q.size[0]))//2,45)
    b=MH-1;d.rectangle((122,38,164,b),fill=(210,170,70,255));d.rectangle((125,41,161,b),fill=(96,16,30,255))
    for x in range(127,160,6):d.line((x,42,x,b),fill=(150,30,44,255),width=2)
    DEC['shm5']=dict(fr=[fim(o)])
    o=loja('JOIAS',(255,224,110),3);vidro(o,10,166,(38,30,66));d=ImageDraw.Draw(o)
    for i in range(5):
        x=20+i*30;d.polygon([(x,88),(x+18,88),(x+14,70),(x+4,70)],fill=(30,22,48,255));c=((120,230,255),(255,110,150),(140,255,170),(255,220,110),(200,150,255))[i];d.ellipse((x+3,56,x+15,70),outline=(236,196,90,255));d.polygon([(x+9,54),(x+13,58),(x+9,63),(x+5,58)],fill=(*c,255));d.point((x+8,57),fill=(255,255,255,255))
    DEC['shm6']=dict(fr=[fim(brilho(o,10,166))])
    w=14;v=novo(w,246);d=ImageDraw.Draw(v);d.rectangle((0,0,w-1,150),fill=(58,48,84,255));d.line((1,0,1,150),fill=(128,112,168,255));d.rectangle((0,150,w-1,245),fill=(44,38,66,255));d.rectangle((3,156,10,240),fill=(70,60,104,255));d.line((0,0,0,245),fill=(20,14,34,255));d.line((w-1,0,w-1,245),fill=(20,14,34,255));d.line((0,150,w-1,150),fill=(20,14,34,255));DEC['shpv']=dict(fr=[v])
    DEC['shvend']=dict(fr=[vend((214,54,64),(255,214,120))]);DEC['shvend1']=dict(fr=[vend((54,110,214),(150,230,255))])
    DEC['shfonte']=dict(fr=[dcss.grow(ap(cut(S+'Misc/Fountain A.png',(0,0,96,96))),1.5)]);DEC['shcarr']=dict(fr=[ap(cut(L+'Objects/Moveable/Shopping Cart.png',(0,32,32,64)))])
    o=novo(70,42);cola(o,DEC['shcarr']['fr'][0],0,10);cola(o,DEC['shcarr']['fr'][0],13,8);cola(o,DEC['shcarr']['fr'][0],26,6);DEC['shcarr3']=dict(fr=[ap(o)])
    DEC['shman0']=dict(fr=[man[0]]);DEC['shman1']=dict(fr=[man[1]]);DEC['shman2']=dict(fr=[ap(cut(F+'Sewing & Weaving/Dress Form.png',(0,0,32,32)))]);DEC['shman3']=dict(fr=[ap(cut(F+'Sewing & Weaving/Dress Form.png',(32,32,64,64)))])
    DEC['shpla']=dict(fr=[ap(cut(F+'Planter.png',(0,32,32,96)))]);DEC['shpla1']=dict(fr=[ap(cut(F+'Planter.png',(64,0,96,96)))])
    DEC['shban']=dict(fr=[assento()]);DEC['shesc']=dict(fr=[escada(i) for i in range(4)]);DEC['shtot']=dict(fr=[totem()]);DEC['sharc0']=dict(fr=[arcade((255,80,160),(80,220,255))]);DEC['sharc1']=dict(fr=[arcade((90,230,120),(255,210,80))]);DEC['shcxa']=dict(fr=[caixa()])
    DEC['shqui']=dict(fr=[quiosque((255,110,150))]);DEC['shqui1']=dict(fr=[quiosque((90,200,255))]);DEC['sharar']=dict(fr=[arara()])
def vend(c,l):
    o=ap(cut(F+'Vending Machine.png',(0,0,48,64))).convert('RGBA');w,h=40,64;o=novo(w,h);d=ImageDraw.Draw(o);d.rectangle((1,1,38,60),fill=(24,16,34,255));d.rectangle((2,2,37,59),fill=(*c,255));d.line((2,2,37,2),fill=tuple(min(255,v+70) for v in c)+(255,));d.rectangle((5,6,27,44),fill=(20,24,44,255));d.rectangle((6,7,26,43),fill=(*[int(v*.9) for v in l],255))
    r=R_(c[0])
    for j in range(4):
        for i in range(5):x,y=7+i*4,9+j*9;q=[(214,54,64),(54,140,90),(60,110,214),(250,190,60),(236,236,240)][r.randint(5)];d.rectangle((x,y,x+2,y+5),fill=(*q,255))
        d.line((6,16+j*9,26,16+j*9),fill=(90,90,120,255))
    d.rectangle((30,10,35,16),fill=(20,30,40,255));d.rectangle((31,11,34,12),fill=(120,255,150,255))
    for j in range(3):d.rectangle((31,19+j*4,34,21+j*4),fill=(240,240,246,255))
    d.rectangle((7,49,26,56),fill=(16,12,26,255));return dcss.rim(ap(o))
def assento():
    o=novo(74,34);d=ImageDraw.Draw(o)
    for y,c in((6,(176,120,72)),(10,(150,98,58)),(14,(176,120,72))):d.rectangle((2,y,71,y+2),fill=(*c,255));d.line((2,y,71,y),fill=(214,160,104,255))
    d.rectangle((2,18,71,24),fill=(190,132,80,255));d.line((2,18,71,18),fill=(232,180,122,255));d.line((2,24,71,24),fill=(110,70,44,255))
    for x in(8,62):d.rectangle((x,4,x+3,32),fill=(60,62,82,255));d.line((x,4,x,32),fill=(120,124,150,255))
    return dcss.rim(ap(o))
def escada(k):
    """escalator going up, seen from the front: four frames"""
    w,h=92,118;o=novo(w,h);d=ImageDraw.Draw(o);d.polygon([(4,h-6),(w-5,h-6),(w-17,8),(16,8)],fill=(50,52,72,255))
    for i in range(13):
        y=h-8-i*8-k*2
        if y<12:continue
        q=(h-8-y)/(h-20);x0=14+q*9;x1=w-15-q*9;d.rectangle((x0,y-6,x1,y),fill=(118,124,148,255));d.line((x0,y-6,x1,y-6),fill=(226,206,96,255));d.line((x0,y-5,x1,y-5),fill=(186,192,214,255))
        for x in range(int(x0)+2,int(x1),3):d.line((x,y-3,x,y),fill=(78,82,106,255))
    for s in(-1,1):
        a=[(4,h-4),(14,h-4),(24,10),(16,10)] if s<0 else [(w-5,h-4),(w-15,h-4),(w-25,10),(w-17,10)];d.polygon(a,fill=(150,214,236,150));d.line((a[0],a[3]),fill=(24,20,36,255),width=4);d.line((a[0],a[3]),fill=(200,60,80,255),width=2)
    d.rectangle((6,h-6,w-7,h-2),fill=(84,88,112,255));d.line((6,h-6,w-7,h-6),fill=(160,166,190,255));return dcss.rim(ap(o))
def totem():
    o=novo(34,72);d=ImageDraw.Draw(o);d.rectangle((2,2,31,60),fill=(40,34,64,255));d.rectangle((4,4,29,50),fill=(110,206,255,255));d.rectangle((6,6,27,12),fill=(20,40,80,255))
    for x,y,c in((7,16,(255,110,150)),(18,16,(255,220,110)),(7,26,(120,255,160)),(18,26,(190,150,255))):d.rectangle((x,y,x+8,y+7),fill=(*c,255))
    d.line((8,38,26,38),fill=(20,40,80,255));d.line((8,42,20,42),fill=(20,40,80,255));d.ellipse((13,45,18,50),fill=(255,60,80,255));d.rectangle((10,60,23,68),fill=(70,62,104,255));d.rectangle((6,68,27,70),fill=(90,82,124,255));return dcss.rim(ap(o))
def arcade(a,b):
    o=novo(36,64);d=ImageDraw.Draw(o);d.polygon([(4,2),(31,2),(33,30),(33,61),(2,61),(2,30)],fill=(30,24,52,255));d.rectangle((6,4,29,11),fill=(*a,255));d.rectangle((9,6,26,9),fill=(255,255,255,255));d.rectangle((6,14,29,31),fill=(10,14,30,255));d.rectangle((8,16,27,29),fill=tuple(int(v*.4) for v in b)+(255,))
    for x,y in((10,18),(14,18),(18,18),(22,18),(12,21),(16,21),(20,21)):d.rectangle((x,y,x+2,y+1),fill=(*b,255))
    d.rectangle((16,26,19,27),fill=(255,255,255,255));d.polygon([(4,34),(31,34),(34,42),(1,42)],fill=(84,74,124,255));d.ellipse((7,35,11,39),fill=(255,70,80,255));d.ellipse((19,36,22,39),fill=(255,220,90,255));d.ellipse((24,36,27,39),fill=(110,230,255,255));d.rectangle((5,46,30,58),fill=tuple(int(v*.55) for v in a)+(255,));d.rectangle((13,49,22,56),fill=(20,16,36,255));return dcss.rim(ap(o))
def caixa():
    o=novo(78,46);d=ImageDraw.Draw(o);d.rectangle((2,18,75,42),fill=(96,66,110,255));d.rectangle((2,14,75,19),fill=(236,226,214,255));d.line((2,14,75,14),fill=(255,255,255,255));d.rectangle((6,24,71,38),fill=(122,86,138,255));d.rectangle((10,4,30,15),fill=(60,64,84,255));d.rectangle((12,6,24,11),fill=(150,255,170,255));d.rectangle((26,7,29,9),fill=(255,90,90,255));d.rectangle((40,10,70,13),fill=(40,40,52,255));d.rectangle((48,6,56,10),fill=(250,190,80,255));d.rectangle((59,5,66,10),fill=(200,80,110,255));return dcss.rim(ap(o))
def quiosque(c):
    o=novo(84,92);d=ImageDraw.Draw(o);d.rectangle((40,20,43,70),fill=(150,150,170,255));d.rectangle((8,56,75,88),fill=(70,56,92,255));d.rectangle((5,52,78,57),fill=(240,232,222,255))
    for i in range(7):d.rectangle((10+i*9,62,16+i*9,82),fill=(*(c if i&1 else (244,240,244)),255))
    for i in range(8):
        x0=4+i*9.5;d.polygon([(41,2),(x0,24),(x0+9.5,24)],fill=(*(c if i&1 else (250,246,250)),255));d.ellipse((x0,20,x0+9,28),fill=(*(c if i&1 else (250,246,250)),255))
    for x,k in((16,(255,220,110)),(28,(255,140,170)),(52,(150,230,255)),(64,(190,255,170))):d.rectangle((x,44,x+5,52),fill=(*k,255))
    return dcss.rim(ap(o))
def arara():
    """clothes rack"""
    o=novo(66,50);d=ImageDraw.Draw(o);d.line((4,6,61,6),fill=(190,196,214,255),width=2)
    for x in(4,60):d.line((x,6,x,46),fill=(150,156,176,255),width=2);d.line((x-3,47,x+4,47),fill=(110,116,136,255),width=2)
    for i,c in enumerate(((214,60,80),(250,190,70),(80,160,220),(240,236,240),(150,90,190),(70,170,120))):x=9+i*8;d.polygon([(x,10),(x+6,10),(x+8,34+i%3*3),(x-2,34+i%3*3)],fill=(*c,255));d.line((x+1,11,x,32),fill=tuple(min(255,v+50) for v in c)+(255,));d.point((x+3,8),fill=(220,224,236,255))
    return dcss.rim(ap(o))
# ---------------- throne of Vorath ----------------
import glob
for _f in glob.glob(dcss.DR+'dngn/**/*.png',recursive=True):dcss._I.setdefault(os.path.basename(_f)[:-4],_f)
def rubro(im,k=1):return hsv(im,lambda h,s,v:(356,min(1,.55+.35*(1-v)),min(1,v*.92*k)) if v>.42 else (350,.5,v*.95*k))
def tpecas(DEC):
    for i,n in enumerate(('statue_cerebov','statue_imp','statue_demonic_bust','statue_dragon','statue_wraith')):DEC['trest%d'%i]=dict(fr=[dcss.grow(hsv(dcss.clean(n),lambda h,s,v:(352,.34+.2*(1-v),min(1,v*.95))),2)])
    T=F+'Seating/Thrones.png';t=ap(cut(T,(64,0,96,76)));g=hsv(t,lambda h,s,v:(44,.75,min(1,v*2.1+.16)) if v<.36 and s>.3 and v>.16 else (h,min(1,s*1.1),v));DEC['trono']=dict(fr=[dcss.grow(g,2)])
    for k,x in enumerate((0,32,96)):DEC['trpil%d'%k]=dict(fr=[tom(hsv(cut(S+'Pillars/Stone Pillar A.png',(x,0,x+32,96)),lambda h,s,v:(350,.38,v*.5)),(1,1,1))])
    # obsidian spikes
    for k in range(3):
        r=R_(40+k);o=novo(60,78);d=ImageDraw.Draw(o)
        for a,(x,h,w) in enumerate(((16,44,9),(44,38,8),(30,68,12),(22,30,7),(40,26,6)) if k==0 else ((20,58,11),(40,42,9),(30,30,8)) if k==1 else ((30,48,12),(14,30,7),(46,34,8))):
            b=74-(a%3)*2;d.polygon([(x-w,b),(x+r.randint(-3,4),b-h),(x+w,b)],fill=(34,16,28,255));d.polygon([(x-w+2,b),(x,b-h+5),(x,b)],fill=(74,34,52,255));d.line((x-1,b-h+8,x-w//2,b-4),fill=(190,80,96,255))
        DEC['trpon%d'%k]=dict(fr=[dcss.rim(ap(o))])
    # cage with a prisoner that is no longer one
    o=novo(46,72);d=ImageDraw.Draw(o);d.line((22,0,22,10),fill=(120,110,120,255),width=2);d.ellipse((6,8,39,22),fill=(60,52,64,255));d.ellipse((8,10,37,20),fill=(26,18,30,255));cola(o,ap(cut(L+'Objects/Small Items/Skeletons A.png',(64,0,96,64))),11,16)
    for x in range(8,39,6):d.line((x,15,x,64),fill=(92,82,96,255),width=2);d.line((x,15,x,64),fill=(150,138,152,255))
    d.rectangle((6,62,39,68),fill=(70,60,74,255));d.line((6,62,39,62),fill=(150,138,152,255));DEC['trjau']=dict(fr=[dcss.rim(ap(o))])
    # banner with the crown
    o=novo(34,92);d=ImageDraw.Draw(o);d.rectangle((15,0,18,90),fill=(90,64,40,255));d.line((15,0,15,90),fill=(160,118,70,255));d.rectangle((2,5,31,7),fill=(214,160,60,255));d.polygon([(4,8),(30,8),(30,62),(17,54),(4,62)],fill=(128,18,30,255));d.rectangle((4,8,7,58),fill=(170,34,44,255));d.line((4,8,30,8),fill=(230,80,80,255))
    d.polygon([(9,36),(9,24),(13,29),(17,20),(21,29),(25,24),(25,36)],fill=(255,206,84,255));d.rectangle((9,37,25,39),fill=(214,150,40,255));d.point((17,31),fill=(190,20,40,255));DEC['trban']=dict(fr=[dcss.rim(ap(o))])
    # brazier with skulls, four frames from the old one in red
    DEC['trbra']=dict(fr=[hsv(f,lambda h,s,v:(350,.3,v*.8) if s<.35 else ((h-16)%360,min(1,s*1.05),v)) for f in DEC['braseiro']['fr']]) if 'braseiro' in DEC else dict(fr=[novo(8,8)])
    DEC['trcra']=dict(fr=[ap(cut(L+'Objects/Small Items/Skeletons A.png',(0,0,64,32)))])
def tapete(addt,SETS):
    """the carpet of the crypt in royal red"""
    if 'tapete' not in SETS:return
    T=addt.__globals__['TILES'];f=lambda h,s,v:(h,s,v) if 20<h<70 and s>.25 else (354,min(1,.62+.2*(1-v)),min(1,v*.98+.02));R={}
    for k,l in SETS['tapete'].items():R[k]=[-1 if i<0 else addt(hsv(T[i],f)) for i in l]
    SETS['tapinf']=R
def monta(addt,SETS,DEC):tiles(addt,SETS);tapete(addt,SETS);hpecas(DEC);specas(DEC);tpecas(DEC)
if __name__=='__main__':
    D={};T=[];SS={}
    def addt(t):T.append(t);return len(T)-1
    monta(addt,SS,D);O=novo(1900,2600,(84,110,96,255));x=y=rh=0;dr=ImageDraw.Draw(O)
    for n,d in D.items():
        f=d['fr'][0]
        if x+max(f.size[0],34)>950:x=0;y+=rh+12;rh=0
        O.alpha_composite(f,(x,y+10));dr.text((x,y),n,fill=(255,255,0));x+=max(f.size[0],34)+6;rh=max(rh,f.size[1])
    y+=rh+20;x=0
    for n,s in SS.items():
        dr.text((x,y),n,fill=(255,255,0))
        for j in range(3):
            for i in range(4):O.paste(T[s['f'][(i+j*3)%len(s['f'])]].convert('RGBA'),(x+i*32,y+12+j*32))
        x+=134
        if x>820:x=0;y+=114
    O=O.crop((0,0,950,y+120));O.resize((O.width*2,O.height*2),0).convert('RGB').save('/tmp/v/cenas.png');print(O.size)
