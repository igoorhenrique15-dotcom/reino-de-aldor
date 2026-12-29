# The Philosopher: bald, strong and with both arms tattooed -> src/filodata.js (base look, 2 paths and their 2nd and 3rd evolutions)
import sys,os,io,json,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage
import build_sprites as S
from lpclib import *
from build_evo import webp
B='body';HM='heads_human_male'
SK_='light'
def corpo(olho,rosto='face_angry',barba='beards_medium'):
    return [(B,SK_),(HM,[SK_,olho]),(rosto,[SK_,olho]),('eyebrows_thick','black')]+([(barba,'black')] if barba else [])
# outfit, ink of the tattoos (dark, light), glow of the ink
O={
 'filosofo':(corpo('red')+[('legs_pants','black'),('feet_boots_fold','black'),('torso_clothes_vest_open','black'),('belt_sash','maroon')],((14,12,24),(58,48,78)),None),
 'filosofo_inabalavel':(corpo('red')+[('legs_pants','black'),('feet_boots_rim','black'),('torso_clothes_vest_open','black'),('belt_sash','red'),('cape_tattered','black'),('neck_necklace_chain','silver')],((14,10,22),(120,20,48)),None),
 'filosofo_inabalavel_2':(corpo('red')+[('legs_pants','black'),('feet_boots_rim','black'),('torso_clothes_vest_open','black'),('belt_sash','red'),('cape_tattered','maroon'),('neck_necklace_chain','gold')],((120,6,34),(255,90,100)),(255,50,80)),
 'filosofo_inabalavel_3':(corpo('red')+[('legs_armour',['#0a0812','#1c1828','#302a44','#4a4464','#7a7498','#c0bce0']),('feet_armour',['#0a0812','#1c1828','#302a44','#4a4464','#7a7498','#c0bce0']),('torso_clothes_vest_open','black'),('belt_sash','red'),('cape_tattered','black'),('neck_necklace_chain','gold')],((170,10,50),(255,190,150)),(255,70,90)),
}
L={k:('muscular','slash',v[0],None) for k,v in O.items()}
REF={'bb':('muscular','slash',[(B,'light')],None),'ml':('male','slash',[('torso_clothes_longsleeve','white')],None),'ms':('male','slash',[('torso_clothes_sleeveless','white')],None),'sb':('male','slash',[('eyebrows_thick','black')],None)}
al=lambda im:np.array(im)[...,3]>0
from functools import lru_cache
@lru_cache(None)
def bracos(an,d,i):
    """pixels of the two arms in this frame: what a long sleeve covers and a sleeveless shirt does not"""
    body=al(S.pose(REF,'bb',an,d,i));m=ndimage.binary_dilation(al(S.pose(REF,'ml',an,d,i)),iterations=1)&~al(S.pose(REF,'ms',an,d,i))&body
    lab,n=ndimage.label(m,structure=np.ones((3,3)));out=np.zeros_like(m)
    for q in range(1,n+1):
        if (lab==q).sum()>=14: out|=lab==q
    return out
def pele(a):
    r,g,b=[a[...,k].astype(int) for k in range(3)];return (a[...,3]>0)&(r>150)&(r>g+14)&(g>b)&(g>90)
TRIBAL=['######','##.###','#.##.#','###.##','.####.','######','#.#.#.','.#####']
def tatua(im,an,d,i,ink,glow):
    a=np.array(im);m=bracos(an,d,i)&pele(a);lab,n=ndimage.label(m,structure=np.ones((3,3)));dk,lt=[np.array(c,float) for c in ink]
    for q in range(1,n+1):
        ys,xs=np.where(lab==q)
        if len(ys)<8: continue
        # along the arm (from the shoulder down) and across it
        c=np.array([xs.mean(),ys.mean()]);P=np.stack([xs,ys],1)-c;w,v=np.linalg.eigh(P.T@P);ax=v[:,1];ax=ax if ax[1]>=0 else -ax;t=P@ax;u=P@np.array([ax[1],-ax[0]]);t-=t.min();u-=u.min()
        for x,y,tt,uu in zip(xs,ys,t,u):
            T=int(tt);U=int(uu)
            if TRIBAL[T%8][U%6]=='#':
                s=a[y,x,:3].astype(float);k=s.mean()/210.;c=(lt if (T+U*2)%5==0 else dk)*(1 if glow else (.6+.45*k));a[y,x,:3]=np.clip(c*(1 if glow else .88)+s*(0 if glow else .12),0,255)
    if glow:  # soft light around the ink
        g=ndimage.binary_dilation(m,iterations=1)&(a[...,3]==0);a[g]=(*glow,110)
    return Image.fromarray(a)
def mau(im,an,d,i,brilho):
    """frowning brows, dark sockets and red eyes"""
    if d=='n': return im
    a=np.array(im);m=al(S.pose(REF,'sb',an,d,i));ys,xs=np.where(m)
    if len(ys)<4: return im
    lab,n=ndimage.label(m,structure=np.ones((3,3)));mid=xs.mean();P=lambda x,y,c:a.__setitem__((int(y),int(x)),(*c,255)) if a[int(y),int(x),3]>0 else None
    SO=(92,52,56);BR=(18,12,18);OL=(255,64,60) if brilho else (214,24,40)
    for q in range(1,n+1):
        y0,x0=np.where(lab==q);xa,xb,ya=x0.min(),x0.max(),y0.min();w=xb-xa;dentro=1 if (xa+xb)/2<mid or d=='e' else -1
        for x in range(xa,xb+1):
            k=(x-xa)/max(1,w);k=k if dentro>0 else 1-k;yb=ya-1+round(k*2)
            for y in range(ya-1,ya+3): P(x,y,SO)
            P(x,yb,BR);P(x,yb+1,BR)
            if d=='s' and .25<=k<=.85 or d=='e' and k>=.45: P(x,ya+2+(1 if k>.6 else 0) if d=='s' else ya+2,OL)
            if brilho and .4<=k<=.7: P(x,ya+2,(255,226,200))
    return Image.fromarray(a)
def quadro(k,an,d,i): return tatua(mau(S.pose(L,k,an,d,i),an,d,i,O[k][2]),an,d,i,*O[k][1:])
DI={'s':0,'e':1,'n':2}
def monta(k):
    from build_hats import HO
    e=S.Ent(k);hf={};A={'w':[],'t':[],'d':[]}
    def ad(an,d,i):
        f=e.add(quadro(k,an,d,i),S.AX,S.AY);hf.setdefault(f,[DI[d],*HO[an][d][i]]);return f
    for d in 'sen': A['w'].append([ad('walk',d,i) for i in range(9)]);A['t'].append([ad('slash',d,i) for i in range(6)])
    A['d']=[ad('hurt','s',i) for i in range(6)];e.A=A;e.fin();S.OUT[k]['hp']={'f':[v for f in range(len(e.fr)) for v in hf[f]],'q':0}
if __name__=='__main__':
    if sys.argv[1:]==['prev']:
        K=list(O);I=[('walk','s',0),('walk','s',2),('walk','e',1),('walk','n',0),('slash','s',1),('slash','s',3),('slash','e',2),('slash','e',4),('hurt','s',4)]
        W=Image.new('RGBA',(len(I)*64*3,len(K)*62*3),(84,130,84,255))
        for r,k in enumerate(K):
            for c,(an,d,i) in enumerate(I): W.alpha_composite(quadro(k,an,d,i).crop((64,66,128,128)).resize((192,186),0),(c*192,r*186))
        W.convert('RGB').save('/tmp/v/filo.png');sys.exit()
    for k in O: monta(k)
    out=['data:image/webp;base64,'+base64.b64encode(webp(Image.open(io.BytesIO(base64.b64decode(b))).convert('RGBA'))).decode() for b in S.IMGS]
    js='// Generated by art/build_filosofo.py\nconst FILOI='+json.dumps(out)+';\nconst FILOS='+json.dumps({k:S.OUT[k] for k in O},separators=(',',':'))+';\n'
    open('../src/filodata.js','w').write(js);u=set(json.load(open('lpc_used.json')))|set(USED);json.dump(sorted(u),open('lpc_used.json','w'));print('js',len(js))
