# The locked flat: floors, walls with padlocked doors and barred windows, and furniture. Called by build_maps.py; alone it draws a preview.
import os,sys
import numpy as np
from PIL import Image,ImageDraw
L='/home/claude/ext/LPC-revised/';F=L+'Objects/Furniture/';S=L+'Structure/'
C={}
def cut(p,b):
    if p not in C:C[p]=Image.open(p).convert('RGBA')
    return C[p].crop(b)
def novo(w,h,c=(0,0,0,0)): return Image.new('RGBA',(w,h),c)
def cola(o,i,x,y): 
    t=novo(*o.size);t.paste(i,(int(x),int(y)));o.alpha_composite(t);return o
def ap(i): return i.crop(i.getbbox())
def tom(i,m,a=(0,0,0)):
    x=np.array(i).astype(np.float32);x[...,:3]=np.clip(x[...,:3]*np.array(m)+np.array(a),0,255);return Image.fromarray(x.astype(np.uint8))
K=(26,16,26,255)
# ----- walls: 176 wide, 96 of paper and 8 of the top edge -----
WP={'s':(S+'Walls/Striped Wallpaper A.png',32,0),'q':(S+'Walls/Striped Wallpaper A.png',320,128),'c':(S+'Walls/Painted Walls.png',32,128),'e':(S+'Walls/Striped Wallpaper A.png',32,128)}
MW,MH=176,104
def parede(k):
    p,x,y=WP[k];o=novo(MW,MH);t=cut(p,(x,y,x+32,y+96));t=tom(t,(.86,.84,.86))
    for i in range(6): cola(o,t,i*32,8)
    d=ImageDraw.Draw(o);d.rectangle((0,0,MW-1,8),fill=(70,40,36,255));d.line((0,0,MW-1,0),fill=(116,72,56,255));d.line((0,8,MW-1,8),fill=(34,20,26,255));d.rectangle((0,8,1,MH-1),fill=(52,30,32,255));d.rectangle((MW-2,8,MW-1,MH-1),fill=(52,30,32,255))
    # shade under the ceiling
    s=novo(MW,MH);q=ImageDraw.Draw(s)
    for i in range(14): q.line((2,9+i,MW-3,9+i),fill=(30,16,40,int(80*(1-i/14))))
    o.alpha_composite(s);return o
DR=S+'Doors/32x64px Doors/15 Panel Door A.png';DF=S+'Doors/32x64px Doors/Doorframe A.png'
def cadeado():
    P={'k':K,'g':(255,206,84,255),'G':(214,150,40,255),'d':(140,88,24,255),'w':(255,244,190,255),'s':(196,204,220,255),'S':(120,130,156,255)}
    R=['...kkkkkk...','..kssssssk..','.kskkkkkksk.','.ksk....kSk.','.ksk....kSk.','kkkkkkkkkkkk','kwggggggggGk','kgggkkkgggGk','kgggkkkgggGk','kggggkggggGk','kggggkggggGk','kGGGGGGGGGdk','.kkkkkkkkkk.']
    o=novo(12,13)
    for y,r in enumerate(R):
        for x,c in enumerate(r):
            if c in P:o.putpixel((x,y),P[c])
    return o
def corrente(o,p,q):
    """chain between two points: links seen from the front and from the side"""
    n=int(max(abs(q[0]-p[0]),abs(q[1]-p[1]))/5);d=ImageDraw.Draw(o)
    for i in range(n+1):
        x=round(p[0]+(q[0]-p[0])*i/n);y=round(p[1]+(q[1]-p[1])*i/n)
        d.ellipse((x-3,y-3,x+3,y+3),fill=K)
        if i&1: d.rectangle((x-1,y-2,x+1,y+2),fill=(150,160,184,255));d.point((x-1,y-2),(232,238,250,255))
        else: d.ellipse((x-2,y-2,x+2,y+2),fill=(176,186,208,255));d.rectangle((x-1,y,x+1,y),fill=(70,76,100,255));d.point((x-1,y-2),(240,246,255,255))
def folha(o,i,x,y):
    """open leaf, kept inside the doorway"""
    cola(o,i.crop((0,0,34,58)),x-1,y)
def porta(o,f,cx=88):
    """f: 0 locked with chains, 1 only closed, 2..4 opening"""
    b=MH-1;d=ImageDraw.Draw(o);x0=cx-16;y0=b-58
    if f<2: d.rectangle((x0-2,y0-2,x0+33,b),fill=(20,12,24,255))
    else:
        for y in range(y0-2,b+1):
            k=(y-y0)/60;d.line((x0-2,y,x0+33,y),fill=(255,int(250-30*k),int(214-70*k),255))
    c=[3,3,2,1,0][f];folha(o,cut(DR,(c*64+30,166,c*64+66,224)),x0,b-57) if c!=3 else cola(o,cut(DR,(224,166,256,224)),x0,b-57)
    cola(o,cut(DF,(312,64,361,128)),cx-24,b-63)
    if f==0:
        corrente(o,(x0-1,b-50),(x0+33,b-14));corrente(o,(x0+33,b-50),(x0-1,b-14));cola(o,cadeado(),cx-6,b-38)
    return o
def janela(o,cx,cortina):
    w=cut(S+'Windows/Ornamental Windows A.png',(0,28,32,106));y=14;cola(o,w,cx-16,y);d=ImageDraw.Draw(o)
    # night city lights behind the glass
    for x,yy,c in ((-9,34,(255,214,120,255)),(-5,44,(255,236,170,255)),(6,38,(255,190,96,255)),(9,50,(150,200,255,255)),(-10,54,(255,214,120,255)),(5,58,(255,236,170,255))): d.rectangle((cx+x,y+yy,cx+x+1,y+yy+1),fill=c)
    for i in range(5):
        x=cx-15+i*7;d.rectangle((x,y+6,x+2,y+74),fill=K);d.line((x+1,y+6,x+1,y+74),fill=(170,178,200,255))
    for yy in (18,60): d.rectangle((cx-18,y+yy,cx+17,y+yy+3),fill=K);d.rectangle((cx-17,y+yy+1,cx+16,y+yy+1),fill=(196,204,224,255))
    if cortina is not None: cola(o,cut(L+'Objects/Wall Items/Curtains.png',(224,cortina,288,cortina+96)),cx-33,y-6)
    return o
from decolib import comps
def quadros(): return [c for b,c in comps(L+'Objects/Wall Items/Paintings, Landscape.png')]
# ----- furniture -----
def sofa(x,y): return ap(cut(F+'Seating/Sofa, Casual A.png',(x,y,x+96,y+64)))
def cama(y=0):
    o=novo(68,116);cola(o,cut(F+'Beds/Beds, Double Headboards.png',(0,64,64,96)),2,0);cola(o,cut(F+'Beds/Beds, Double Mattresses.png',(0,86,64,162)),2,24)
    cola(o,cut(F+'Beds/Beds, Double Mattresses.png',(64,96,128,120)),2,18);cola(o,cut(F+'Beds/Beds, Double B.png',(y,64,y+64,128)),2,46);return ap(o)
def bancada():
    """oven, sink and counter side by side"""
    o=novo(130,46);T=F+'Countertop.png'
    def mod(x,fx):
        cola(o,cut(T,(66,142,98,160)).crop((0,0,32,18)),x,8);cola(o,cut(T,(fx,192,fx+32,210)),x,26)
    mod(0,32);mod(64,64);mod(96,32);cola(o,ap(cut(F+'Oven, Modern.png',(0,0,32,64))),32,4);cola(o,ap(cut(F+'Sink, Countertop.png',(32,32,64,64))),69,8);return ap(o)
def tv(on):
    o=novo(66,78);cola(o,cut(F+'Dresser.png',(32,5,96,46)),1,36);t=ap(cut(F+'TV, Widescreen.png',(320,16,384,64)))
    d=ImageDraw.Draw(t);w,h=t.size
    if on is not None:
        for y in range(3,h-4):
            for x in range(2,w-2):
                r=(x*7919+y*104729+on*7793)%97;v=90+r*1.4 if (y+on*3)%9 else 220;t.putpixel((x,y),(int(v*.72),int(v*.86),int(min(255,v*1.05)),255))
    cola(o,t,33-w//2,42-h+4);return ap(o)
def mesa():
    o=novo(110,84);ch=F+'Seating/Chair, Dining D.png'
    cola(o,ap(cut(ch,(160,32,192,64))),42,54);t=novo(110,84);cola(o,ap(cut(ch,(0,32,32,64))),42,0)
    cola(o,ap(cut(F+'Table, Card.png',(32,128,96,180))),24,24);cola(o,ap(cut(ch,(32,32,64,64))),2,26);cola(o,ap(cut(ch,(128,32,160,64))),84,26)
    d=ImageDraw.Draw(o)
    for x,y in ((36,30),(66,33)): d.ellipse((x,y,x+11,y+7),fill=K);d.ellipse((x+1,y+1,x+10,y+6),fill=(236,240,248,255));d.ellipse((x+3,y+2,x+8,y+5),fill=(200,208,224,255))
    return ap(o)
def costas(x,y): return ap(cut(F+'Seating/Sofa, Casual A.png',(x,y+64,x+96,y+96)))
def tapete(cx,cy,w,h):
    p=F+'Rugs/Diamond Rug, tiling.png';X,Y=cx*96,cy*96;o=novo(w*32,h*32)
    for j in range(h):
        for i in range(w):
            a=0 if i==0 else 2 if i==w-1 else 1;b=0 if j==0 else 2 if j==h-1 else 1;o.paste(cut(p,(X+a*32,Y+b*32,X+a*32+32,Y+b*32+32)),(i*32,j*32))
    return tom(o,(.86,.86,.86))
def vertical():
    """wall seen from above: 150 of top edge and its 96 high end"""
    w=14;o=novo(w,246);d=ImageDraw.Draw(o);d.rectangle((0,0,w-1,150),fill=(70,40,36,255));d.line((0,0,0,150),fill=(34,20,26,255));d.line((1,0,1,150),fill=(116,72,56,255));d.line((w-1,0,w-1,150),fill=(34,20,26,255))
    t=tom(cut(WP['e'][0],(32,128,32+w,224)),(.72,.7,.74));cola(o,t,0,150);d.rectangle((0,150,w-1,152),fill=(34,20,26,255));d.line((0,150,0,245),fill=(34,20,26,255));d.line((w-1,150,w-1,245),fill=(34,20,26,255));return o
def tiles(addt,SETS):
    W=S+'Floor/Wood Floor A.png'
    col=lambda x,y,m,a=(0,0,0):{'f':[addt(tom(cut(W,(x*32,y*96+j*32,x*32+32,y*96+j*32+32)),m,a)) for j in (0,0,0,1,2)]}
    SETS['apma']=col(3,0,(.92,.9,.94),(-4,0,10));SETS['apmb']=col(0,0,(1.02,1.02,1.1),(10,8,16));SETS['apmc']=col(2,1,(.86,.86,.94))
    B=S+'Floor/Tile B.png';a,b=[tom(cut(B,(x*32,y*32,x*32+32,y*32+32)),(.84,.86,.88)) for x,y in ((0,1),(1,2))];SETS['apaz']={'f':[addt(a),addt(b)]}
def pecas(DEC):
    q=quadros();cort={'s':128,'q':None,'c':None,'e':None}
    for k in WP:
        DEC['ap%sd'%k]=dict(fr=[porta(parede(k),0)]);o=janela(parede(k),46,128 if k in 'sq' else None);DEC['ap%sj'%k]=dict(fr=[janela(o,130,128 if k in 'sq' else None)])
        o=parede(k);a=[c for c in q if c.size[0]>70];m=[c for c in q if 30<c.size[0]<42 and c.size[1]<32];cola(o,a['sqce'.index(k)%len(a)],14,30);cola(o,m['sqce'.index(k)%len(m)],114,28);DEC['ap%sq'%k]=dict(fr=[o])
    DEC['aporta']=dict(fr=[porta(novo(MW,MH),i).crop((62,38,114,MH)) for i in range(5)]);DEC['apv']=dict(fr=[vertical()])
    for i,(x,y) in enumerate(((0,128),(320,0),(320,128),(0,0))): DEC['apsofa%d'%i]=dict(fr=[sofa(x,y)])
    for i,(x,y) in enumerate(((0,128),(320,0),(320,128))): DEC['apsofb%d'%i]=dict(fr=[costas(x,y)])
    for i,y in enumerate((0,256)): DEC['apcama%d'%i]=dict(fr=[cama(y)])
    DEC['appia']=dict(fr=[bancada()]);DEC['apgela']=dict(fr=[ap(cut(F+'Fridge.png',(32,0,64,64)))]);DEC['aptv']=dict(fr=[tv(i) for i in range(4)]);DEC['apmesa']=dict(fr=[mesa()])
    DEC['apcomo']=dict(fr=[ap(cut(F+'Dresser.png',(32,128,96,176)))]);DEC['apcab']=dict(fr=[ap(cut(F+'Cabinet.png',(32,96,96,170)))]);DEC['apcab1']=dict(fr=[ap(cut(F+'Cabinet.png',(0,0,64,74)))])
    DEC['aplamp0']=dict(fr=[ap(cut(F+'Lighting, Floor.png',(0,128,32,192)))]);DEC['aplamp1']=dict(fr=[ap(cut(F+'Lighting, Floor.png',(64,64,96,128)))]);DEC['aplamp2']=dict(fr=[ap(cut(F+'Lighting, Floor.png',(64,128,96,192)))])
    o=novo(32,52);cola(o,ap(cut(F+'End Table.png',(0,64,32,96))),6,28);cola(o,cut(F+'Lighting, Floor.png',(0,0,32,24)),0,10);DEC['apcria']=dict(fr=[ap(o)])
    DEC['applan']=dict(fr=[ap(cut(F+'Planter.png',(128,33,160,96)))]);DEC['applan1']=dict(fr=[ap(cut(F+'Planter.png',(64,0,96,96)))]);DEC['apesp']=dict(fr=[ap(cut(F+'Mirror, Standing.png',(0,0,64,64)))])
    DEC['aprel']=dict(fr=[ap(cut(F+'Clock, Grandfather.png',(0,0,32,96)))]);DEC['aplixo']=dict(fr=[ap(cut(F+'Bin.png',(64,0,96,64)).crop((0,0,32,40)))])
    DEC['appol0']=dict(fr=[ap(cut(F+'Seating/Loveseat, Small - Casual Solid A.png',(64,0,128,64)).crop((0,0,64,32)))]);DEC['apescr']=dict(fr=[ap(cut(F+'Desk, Vanity.png',(0,0,64,96)))]);DEC['apcad']=dict(fr=[ap(cut(F+'Seating/Chair, Office.png',(0,0,32,32)))])
    for i,(a,b,w,h) in enumerate(((0,0,6,4),(0,1,5,4),(1,0,5,3),(2,1,6,4))): DEC['aptap%d'%i]=dict(fr=[tapete(a,b,w,h)])
def cadeado_dec(DEC): DEC['apcade']=dict(fr=[cadeado()])
def monta(addt,SETS,DEC): tiles(addt,SETS);pecas(DEC);cadeado_dec(DEC)
if __name__=='__main__':
    D={};pecas(D);O=novo(1500,1500,(84,110,96,255));x=y=rh=0;dr=ImageDraw.Draw(O)
    for n,d in D.items():
        for f in d['fr']:
            if x+f.size[0]>1500/2:x=0;y+=rh+12;rh=0
            O.alpha_composite(f,(x,y+10));dr.text((x,y),n,fill=(255,255,0));x+=f.size[0]+6;rh=max(rh,f.size[1])
    O=O.crop((0,0,750,y+rh+12));O.resize((O.width*2,O.height*2),0).convert('RGB').save('/tmp/v/apto.png');print(O.size)
