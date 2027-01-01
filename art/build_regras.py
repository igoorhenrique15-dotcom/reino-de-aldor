# Things of the map rules -> src/regdata.js. Drawn here pixel by pixel, except the statues and mushrooms (Dungeon Crawl Stone Soup, CC0) and the barrel (LPC Revised, OGA-BY 3.0)
# usage: python3 build_regras.py [prev]
import sys,os,json,base64,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image,ImageDraw
import dcss
from build_forma2 import cor
from build_evo import webp
LPC='/home/claude/ext/LPC-revised/'
OUT=(22,14,26,255)
def novo(w,h):return Image.new('RGBA',(w,h),(0,0,0,0))
def px(im,x,y,c):
    if 0<=x<im.size[0] and 0<=y<im.size[1]:im.putpixel((int(x),int(y)),c if len(c)==4 else c+(255,))
def corta(im):return im.crop(im.getbbox())
def rim(im):return corta(dcss.rim(im))
def cena(*L):
    """ascii drawing: first line = palette 'a=rrggbb b=...'"""
    P={};[P.__setitem__(q[0],tuple(int(q[2+i*2:4+i*2],16) for i in range(3))+(255,)) for q in L[0].split()];R=L[1:];im=novo(max(map(len,R)),len(R))
    for y,r in enumerate(R):
        for x,c in enumerate(r):
            if c in P:im.putpixel((x,y),P[c])
    return im
# ---- bear trap: open and closed ----
def armadilha(fechada):
    im=novo(40,30);cx,cy=20,16;M=[(62,66,80),(112,118,136),(168,174,190),(222,226,236)]
    def anel(rx,ry,y0,th):
        for k in range(720):
            a=k/720*math.tau
            for t in range(th):
                x=cx+math.cos(a)*(rx-t*.9);y=y0+math.sin(a)*(ry-t*.8);s=-math.sin(a)*.5+.5;px(im,round(x),round(y),M[min(3,int(s*2.6)+(1 if t==0 else 0))])
    # springs
    for s in(-1,1):
        for i in range(5):
            for j in range(3):px(im,cx+s*(13+i),cy-1+j,M[2 if j==0 else 1 if j==1 else 0])
    if not fechada:
        anel(13,8,cy,2)
        for k in range(12):
            a=k/12*math.tau+.26;x0=cx+math.cos(a)*11;y0=cy+math.sin(a)*6.4
            for t in range(4):px(im,round(x0-math.cos(a)*t*.95),round(y0-math.sin(a)*t*.7),M[3] if t else M[2])
        for y in range(-2,3):
            for x in range(-4,5):
                if x*x/20+y*y/5<=1:px(im,cx+x,cy+y,(168,48,42) if y<1 else (112,26,30))
        px(im,cx-2,cy-1,(240,150,120))
    else:
        for k in range(360):
            a=math.pi+k/360*math.pi
            for t in range(3):x=cx+math.cos(a)*(13-t);y=cy+2+math.sin(a)*(13-t);px(im,round(x),round(y),M[2 if t==0 else 1])
        for x in range(-11,12):
            h=abs((x+12)%4-2);y=cy-2-round(math.sqrt(max(0,1-(x/12.5)**2))*4)
            for j in range(-h,h+3):px(im,cx+x,y+j,M[3] if (x//2)%2 else M[1])
        for x in range(-13,14):
            for j in range(3):px(im,cx+x,cy+1+j,M[2-j])
    return rim(im)
# ---- gong: frame and disc apart, so the disc can shake ----
def gongo():
    f=novo(56,60);d=ImageDraw.Draw(f);V=[(96,20,28),(160,38,40),(206,68,54),(240,120,84)]
    def poste(x):
        for i,c in enumerate((1,2,3,1,0)):d.line((x+i,9,x+i,54),fill=V[c]+(255,))
        d.rectangle((x-3,53,x+7,57),fill=V[0]+(255,));d.line((x-3,53,x+7,53),fill=V[2]+(255,))
        d.rectangle((x-1,15,x+5,16),fill=(232,184,72,255));d.rectangle((x-1,49,x+5,50),fill=(232,184,72,255))
    poste(6);poste(45)
    for i,c in enumerate((3,2,2,1,0)):
        e=max(0,3-i);d.line((0+e,4+i,55-e,4+i),fill=V[c]+(255,))
    for s in(0,1):
        for i in range(4):x=i if s==0 else 55-i;d.line((x,1+i//2,x,4),fill=V[2]+(255,))
    d.line((8,12,48,12),fill=V[1]+(255,));d.line((8,13,48,13),fill=V[0]+(255,))
    for x in(19,36):d.line((x,14,x+(2 if x<28 else -2),20),fill=(60,40,40,255))
    o=novo(40,40);c=19.5
    for y in range(40):
        for x in range(40):
            r=math.hypot(x-c,y-c)
            if r<=17.5:
                l=.62-((x-c)+(y-c))*.019+(.16 if 13.4<r<15 else 0)-(.2 if 15<=r<16.4 else 0)+(.2 if r<5 else -.22 if r<6.2 else 0);P=[(112,66,16),(168,108,26),(214,154,44),(244,200,84),(255,238,164)];px(o,x,y,P[max(0,min(4,int(l*5)))])
    return rim(f),rim(o)
# ---- lava geyser ----
def geiser():
    im=novo(64,40);rs=np.random.RandomState(7);cx,cy=32,21;P=[(44,32,36),(78,58,58),(118,90,82),(158,128,110)]
    for y in range(40):
        for x in range(64):
            a=math.atan2((y-cy)/.58,x-cx);r=math.hypot(x-cx,(y-cy)/.58);q=24+math.sin(a*5+1)*2.2+math.sin(a*9)*1.4
            if r<q:
                if r<12+math.sin(a*6)*1.2:
                    k=r/13;px(im,x,y,(255,236,150) if k<.3 else (255,170,60) if k<.62 else (222,82,26) if k<.86 else (140,34,18))
                else:
                    l=(.5-(y-cy)/26+(rs.rand()-.5)*.45+(.25 if r>q-4 else 0));px(im,x,y,P[max(0,min(3,int(l*4)))])
    for k in range(16):
        a=k/16*math.tau;x=cx+math.cos(a)*19;y=cy+math.sin(a)*11.5
        for j in range(-2,2):
            for i in range(-2,3):
                if abs(i)+abs(j)<4:px(im,round(x+i),round(y+j-1),P[3 if j<0 else 1])
    return rim(im)
# ---- quicksand: four frames of a slow whirl ----
def areia(f,n=4):
    W,H=160,98;a=np.zeros((H,W,4),np.uint8);P=np.array([(122,88,52),(158,118,70),(190,148,92),(214,176,118),(234,204,150)]);rs=np.random.RandomState(3);N=rs.rand(H,W)
    for y in range(H):
        for x in range(W):
            dx=(x-W/2+.5)/(W/2);dy=(y-H/2+.5)/(H/2);r=math.hypot(dx,dy)
            if r>1:continue
            t=math.atan2(dy,dx);s=math.sin(t*3+math.log(r+.05)*7+f/n*math.tau);l=.52+s*.24-(.5*(1-r/.35) if r<.35 else 0)+(N[y,x]-.5)*.1;al=255
            if r>.9:al=255 if N[y,x]>(r-.9)*10 else 0
            a[y,x]=(*P[max(0,min(4,int(l*5)))],al)
            if r<.085:a[y,x]=(64,42,30,255)
    return Image.fromarray(a)
# ---- powder barrel ----
def polvora():
    b=Image.open(LPC+'Objects/Furniture/Barrel.png').convert('RGBA').crop((0,0,32,64));b=corta(b)
    b=cor(b,lambda h,s,v:(4,min(1,s*1.5+.25),min(1,v*1.1)) if s>.28 else (h,s,v));w,h=b.size;im=novo(w+4,h+9);im.paste(b,(2,9),b);cx=2+w//2;cy=9+int(h*.56)
    S=cena('b=fff4dc k=2a1018','.bbbbb.','bbbbbbb','bkkbkkb','bkkbkkb','bbbkbbb','.bbbbb.','.bkbkb.');im.alpha_composite(S,(cx-4,cy-4))
    for i,(x,y) in enumerate([(0,8),(0,7),(1,6),(1,5),(2,4),(3,3),(3,2)]):px(im,cx-1+x,y+2,(226,214,180) if i%2 else (150,136,104))
    return rim(im)
# ---- marble obelisk with a golden tip ----
def obelisco():
    im=novo(34,78);M=[(120,122,150),(168,172,196),(212,216,232),(246,248,255)];O=[(150,96,24),(212,156,44),(250,212,96),(255,246,190)]
    for y in range(78):
        if y<12:w=max(0,int(y*.62));C=O
        elif y<62:w=int(7+(y-12)*.075);C=M
        elif y<66:w=12;C=O
        elif y<71:w=13;C=M
        else:w=15;C=M
        for x in range(-w,w+1):
            k=(x+w)/max(1,2*w);c=3 if k<.22 else 2 if k<.55 else 1 if k<.82 else 0
            if y in(66,71):c=min(3,c+1)
            if y in(65,70,77):c=max(0,c-1)
            px(im,17+x,y,C[c])
    for y in range(18,60,8):
        for dx,dy in((-2,0),(-1,0),(0,0),(1,0),(0,1),(0,2),(-2,3),(2,2)):px(im,17+dx,y+dy,(206,160,70))
    return rim(im)
# ---- walkway arrows ----
def seta(vert):
    L=['a=ffd23a b=c8881a','aab......','.aaab....','...aaab..','.....aaab','...aaab..','.aaab....','aab......'];im=cena(*L);return rim(im.transpose(Image.ROTATE_270) if vert else im)
import glob
for f in glob.glob(dcss.DR+'dngn/**/*.png',recursive=True):dcss._I.setdefault(os.path.basename(f)[:-4],f)
def estatua(n):return dcss.clean(n)
D={'arm0':armadilha(0),'arm1':armadilha(1),'gei':geiser(),'polv':polvora(),'obel':obelisco(),'seth':seta(0),'setv':seta(1)}
D['gongf'],D['gongd']=gongo()
for i in range(4):D['areia%d'%i]=areia(i)
for i,n in enumerate(('statue_angel','statue_archer','statue_dragon','statue_centaur','statue_wraith','statue_sword','statue_princess','statue_imp')):D['est%d'%i]=estatua(n)
D['estq']=estatua('crumbled_column_4')
# ---- puffball: calm and about to burst ----
def puff(ch):
    im=novo(46,44);cx=22.5;w=15+ch*3.5;h=12+ch*4;top=24-ch*1;P=[(58,18,70),(98,32,110),(146,54,150),(196,92,186),(240,158,220)];S=[(112,104,74),(176,166,118),(222,212,160),(248,242,204)];B=[(150,190,40),(206,240,80),(244,255,170)]
    for y in range(int(top)-2,42):
        q=6.5+ch*.8+max(0,(y-37))*1.1
        for x in range(46):
            d=(x-cx)/q
            if abs(d)<=1:px(im,x,y,S[max(0,min(3,int((.62-d*.5)*4)))])
    for y in range(44):
        for x in range(46):
            dx=(x-cx)/w;dy=(y-top)/(h if y<top else h*.42)
            if dx*dx+dy*dy<=1:
                l=.56-dx*.28-dy*.42+(.1 if dx*dx+dy*dy<.3 else 0)-(.28 if y>top+2 else 0);px(im,x,y,P[max(0,min(4,int(l*5)))])
    for i,(a,b,r) in enumerate([(-.55,-.35,2.6),(.1,-.68,3),(.6,-.25,2.4),(-.05,-.15,2.2),(-.85,.02,1.6),(.3,.1,1.5),(.88,.05,1.3)]):
        x0=cx+a*w*.92;y0=top+b*h;r+=ch*.9
        for y in range(44):
            for x in range(46):
                q=math.hypot(x-x0,(y-y0)*1.15)
                if q<=r and im.getpixel((x,y))[3]:px(im,x,y,B[2 if q<r*.45 else 1 if x<x0+r*.4 else 0])
    return rim(im)
D['cogu0']=puff(0);D['cogu1']=puff(1)
if __name__=='__main__':
    it=sorted(D.items(),key=lambda q:-q[1].size[1]);W=512;x=y=rh=0;P={}
    for k,im in it:
        w,h=im.size
        if x+w>W:x=0;y+=rh+1;rh=0
        P[k]=(x,y,w,h);x+=w+1;rh=max(rh,h)
    O=novo(W,y+rh)
    for k,im in D.items():O.paste(im,P[k][:2])
    if len(sys.argv)>1:
        Z=Image.new('RGBA',(W*3,O.size[1]*3),(96,120,90,255));Z.alpha_composite(O.resize((W*3,O.size[1]*3),0));Z.convert('RGB').save('/tmp/v/reg.png');print(O.size,P);sys.exit()
    open('../src/regdata.js','w').write('// Generated by art/build_regras.py\nconst REGI="data:image/webp;base64,'+base64.b64encode(webp(O)).decode()+'";\nconst REGF='+json.dumps({k:list(P[k]) for k in D},separators=(',',':'))+';\n');print('js',os.path.getsize('../src/regdata.js'))
