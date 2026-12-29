# The druid's tree form ("Pele de Árvore") -> src/arvoredata.js (src/arvore.js holds the code)
# The LPC body gives the poses; bark, roots, twigs, vines, moss and the leafy crown are painted here by code.
import sys,os,io,json,base64,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image,ImageDraw
import build_sprites as S
from evolib import *
from build_evo import webp
CASCA=T('1c100c 38200f 5a3719 825329 ab7a40 d6ac6a');PELE=T('1c100c 341d0e 4e2f16 6e4422 8f6232 b48a4e');CASCA2=T('160c0a 2c190e 482a14 6a4220 8c602f b48a4c');MUSGO=T('0e2612 1f4a1c 387a28 5fa838 98d650 d8f48c')
FOLHA=T('08281a 0f4a28 1c7434 35a03c 6ccc48 b4ee6c');OLHO=(190,255,90);OLHO2=(250,255,220);SOMBRA=(22,12,12)
AT='spellcast';NF={'walk':9,AT:7,'hurt':6};TF=[0,1,2,3,4,5,6]
PEC={'corpo':[('body','amber')],'cabeca':[('heads_human_male',['amber','green'])],'botas':[('feet_boots_fold','leather')],'braco':[('arms_armour','steel')],'mao':[('arms_gloves','leather')],'saia':[('legs_skirts_legion','leather')],'barba':[('beards_beard','chestnut')],'ombro':[('shoulders_mantal','green')]}
_L={};_F={}
def peca(k,an,d,i):
    q=(k,an,d,i)
    if q not in _F:
        if (k,an) not in _L:_L[k,an]=layers('muscular' if k=='corpo' else 'male',PEC[k],an)
        _F[q]=frame(_L[k,an],an,d,i)
    return _F[q]
def meio(im):
    m=np.array(im)[...,3]>0
    if m.sum()<6: return None
    y,x=np.where(m);return x.mean(),y.mean()
CAB={d:meio(peca('cabeca','walk',d,0)) for d in 'sen'}
def dcab(an,d,i):
    """how far the head is from the first walking frame"""
    c=meio(peca('cabeca',an,d,i));return (0,0) if c is None else (round(c[0]-CAB[d][0]),round(c[1]-CAB[d][1]))
def tons(im,R,veio=0,dx=0,dy=0):
    """gradient map with wood grain: wavy dark cracks and a few light edges beside them"""
    if not im.getbbox(): return im
    a=np.array(ramp(im,R));m=a[...,3]>0
    if veio:
        X=XX-dx;Y=YY-dy;w=X+1.4*np.sin(Y*.42+X*.15)+.8*np.sin(Y*.9);g=np.mod(w,5);pula=np.mod(np.floor(w/5)*3+np.floor(Y/6),4)==0
        r=(g<1)&~pula&m;l=(g>=1)&(g<2)&~pula&m;a[r,:3]=(a[r,:3]*.55).astype(np.uint8);a[l,:3]=np.minimum(255,a[l,:3]*1.16+4).astype(np.uint8)
    return Image.fromarray(a)
from build_hats import XX,YY
def h2(a,b): v=math.sin(a*127.1+b*311.7)*43758.5453;return v-math.floor(v)
def tufo(a,cx,cy,rx,ry,s=0,R=FOLHA,claro=0):
    """a clump of leaves: ragged edge, light from the top left, small leaf marks"""
    an=np.arctan2((YY-cy)/ry,(XX-cx)/rx);bd=1+.09*np.sin(an*7+s*2.1)+.06*np.sin(an*11+s*5.3);d=np.hypot((XX-cx)/rx,(YY-cy)/ry)/bd;m=d<=1
    n=np.mod(np.sin(np.floor((XX+s*3)/2)*12.9898+np.floor((YY+(np.floor((XX+s*3)/2)%2))/2)*78.233)*43758.5453,1)
    l=.52-(XX-cx)/rx*.2-(YY-cy)/ry*.42+(n-.5)*.42+claro;q=np.clip((l*5).astype(int),0,4)+0;q=np.where(d>.86,np.minimum(q,1+(YY<cy)),q);C_=np.array(R,np.uint8);a[m]=np.concatenate([C_[q[m]+0],np.full((m.sum(),1),255,np.uint8)],1)
    b=np.hypot((XX-cx)/rx,(YY-cy)/ry);e=m&(d>.93)&(YY>cy);a[e,:3]=R[0]
def linha(D,P,c,w=1): D.line([(round(x),round(y)) for x,y in P],fill=(*c,255),width=w)
def galho(D,P,pontas=(),R=CASCA,w=3):
    linha(D,P,SOMBRA,w+2);[linha(D,q,SOMBRA,w) for q in pontas];linha(D,P,R[2],w);[linha(D,q,R[3],max(1,w-2)) for q in pontas];linha(D,[(x-.6,y) for x,y in P],R[4],1)
def folhinha(D,x,y,s=1,c=3):
    x,y=round(x),round(y);D.rectangle((x-1,y-1,x+1,y),fill=(*FOLHA[0],255));D.point([(x,y-1),(x-s,y)],fill=(*FOLHA[c],255));D.point((x,y),fill=(*FOLHA[c+1],255))
def copa(d,ph,tras):
    """the crown: branches like antlers and clumps of leaves around the head (tras = part behind the head)"""
    a=C();b=math.sin(ph*math.pi/4);im=Image.fromarray(a);D=ImageDraw.Draw(im)
    if tras:
        for s in (-1,1):
            k=s if d!='e' else s*.72;x=96+k*8 if d!='e' else 95+k*7
            galho(D,[(x,76),(x+k*9,69),(x+k*13,60),(x+k*13,51)],[[(x+k*10,67),(x+k*18,64),(x+k*21,59)],[(x+k*13,58),(x+k*8,50)]])
            for u,v,c in ((x+k*22,57,3),(x+k*20,62,2),(x+k*14,49,3),(x+k*15,54,2)): folhinha(D,u,v+(1 if b*s>.6 else 0),s,c)
        a=np.array(im);cx=96 if d!='e' else 93
        if d!='n':
            for x,y,rx,ry,s in ((cx-12,74,7,8,1),(cx+12,74,7,8,2)) if d=='s' else ((cx-11,76,8,10,1),(cx-6,84,6,7,4)): tufo(a,x,y,rx,ry,s,claro=-.18)
        return borda(a)
    a=C();o=round(b*.7)
    L={'s':[(84+o,69,8,7,1),(108+o,69,8,7,2),(90+o,62,9,8,3),(103+o,62,9,8,4),(96+o,59,10,8,5),(96,68,9,5,6)],
       'e':[(83+o,72,8,8,1),(103+o,68,8,6,2),(87+o,62,9,8,3),(100+o,61,9,8,4),(93+o,59,10,8,5),(94,68,9,5,6),(89,78,4,6,7)],
       'n':[(84+o,72,9,9,1),(108+o,72,9,9,2),(96,82,11,9,7),(90+o,63,10,9,3),(103+o,63,10,9,4),(96+o,59,10,8,5),(96,71,10,8,6)]}[d]
    for x,y,rx,ry,s in L: tufo(a,x,y,rx,ry,s,claro=.1 if s in(5,3) else 0)
    for x,y in ((88,60),(101,57),(107,67),(92,67),(97,63)): px_(a,[(x+o,y)],(255,236,140));px_(a,[(x+o+1,y)],(255,170,90))
    return borda(a)
def borda(a):
    m=a[...,3]>0;n=dil(m)&~m;a[n]=(*FOLHA[0],255);return Image.fromarray(a)
_C={}
def copac(d,ph,t):
    if (d,ph,t) not in _C:_C[d,ph,t]=copa(d,ph,t)
    return _C[d,ph,t]
def rosto(im,d):
    a=np.array(im)
    if d=='s':
        for x,s in ((90,1),(99,-1)):
            a[86:91,x-1:x+4]=(*SOMBRA,255);a[88:90,x:x+3]=(*OLHO,255);a[88,x+1]=(*OLHO2,255);a[87,(x if s>0 else x+2)]=(*OLHO,255)
        a[90:94,95:98]=(*CASCA[4],255);a[90:94,97]=(*CASCA[1],255)
    elif d=='e':
        a[86:91,98:103]=(*SOMBRA,255);a[88:90,99:102]=(*OLHO,255);a[88,100]=(*OLHO2,255);a[87,99]=(*OLHO,255)
    return Image.fromarray(a)
@lru_cache(None)
def ombros(d):
    a=C()
    for x,y,rx,ry,s in {'s':((83,100,6,4.5,1),(109,100,6,4.5,2)),'e':((93,101,6,5,3),),'n':((83,100,6,4.5,1),(109,100,6,4.5,2),(96,99,9,4,4))}[d]: tufo(a,x,y,rx,ry,s,claro=.05)
    return borda(a)
def cinza(D,x,y,dx,dy,k,s):
    """twig fingers leaving the hand"""
    n=math.hypot(dx,dy) or 1;dx/=n;dy/=n
    for t in (-.75,0,.75):
        c,z=math.cos(t),math.sin(t);u,v=dx*c-dy*z,dx*z+dy*c;l=k*(1 if t==0 else .82);P=[(x,y),(x+u*l,y+v*l)];linha(D,P,SOMBRA,3);linha(D,P,CASCA[4],1)
def raizes(im,mb):
    """root toes under each boot"""
    m=np.array(mb)[...,3]>0
    if not m.any(): return im
    from scipy import ndimage
    lab,n=ndimage.label(m,structure=np.ones((3,3)));D=ImageDraw.Draw(im)
    for q in range(1,n+1):
        ys,xs=np.where(lab==q)
        if len(ys)<20: continue
        b=ys.max();r=xs[ys>=b-3];x0,x1=r.min(),r.max()
        if x1-x0>13: R_=((x0,x0+7),(x1-7,x1))
        else: R_=((x0,x1),)
        for u,v in R_:
            for P in ([(u+1,b-3),(u-2,b-1),(u-4,b)],[(v-1,b-3),(v+2,b-1),(v+4,b)],[((u+v)/2,b-2),((u+v)/2,b+1)]): linha(D,P,SOMBRA,3)
            for P in ([(u+1,b-3),(u-2,b-1),(u-4,b)],[(v-1,b-3),(v+2,b-1),(v+4,b)],[((u+v)/2,b-2),((u+v)/2,b)]): linha(D,P,CASCA[3],1)
    return im
def cipo(im,d,hx_,hy):
    """vines and moss that hug the body"""
    a=np.array(im);m=a[...,3]>0;X=XX-hx_;Y=YY-hy
    for f in (1,):
        w=Y-104-f*(X-96)*.75+1.2*np.sin(X*.8);r=m&(np.abs(w)<1.6)&(Y>92)&(Y<118);a[r]=(*MUSGO[1],255);r=m&(np.abs(w)<.8)&(Y>92)&(Y<118);a[r]=(*MUSGO[4],255)
    return Image.fromarray(a)
def quadro(an,d,i):
    O=Image.new('RGBA',(192,192),(0,0,0,0));ox,oy=dcab(an,d,i);cai=an=='hurt' and i>2;ph=i%8 if an=='walk' else i
    if not cai:O.alpha_composite(shift(copac(d,ph,1),ox,oy+10))
    corpo=tons(peca('corpo',an,d,i),PELE,1,ox*.5,oy);corpo=cipo(corpo,d,ox*.5,oy);O.alpha_composite(corpo)
    bo=peca('botas',an,d,i);O.alpha_composite(tons(bo,CASCA2,1,ox*.5,oy));raizes(O,bo) if not cai else None
    O.alpha_composite(tons(peca('saia',an,d,i),MUSGO[:5]))
    O.alpha_composite(tons(peca('braco',an,d,i),CASCA2,1,ox,oy))
    mo=peca('mao',an,d,i);O.alpha_composite(tons(mo,CASCA))
    if not cai:
        from scipy import ndimage
        m=np.array(mo)[...,3]>0;lab,n=ndimage.label(m,structure=np.ones((3,3)));D=ImageDraw.Draw(O)
        for q in range(1,n+1):
            ys,xs=np.where(lab==q)
            if len(ys)<8: continue
            x,y=xs.mean(),ys.mean();sx,sy=(96+(12 if x>96 else -12) if d!='e' else 96)+ox,102+oy;cinza(D,x,y,x-sx,(y-sy)*1.1+.5,6 if d!='n' else 5,0)
    if not cai:O.alpha_composite(shift(ombros(d),round(ox*.6),oy))
    O.alpha_composite(rosto(tons(peca('cabeca',an,d,i),PELE,1,ox,oy),d) if (ox,oy)==(0,0) else shift(rosto(shift(tons(peca('cabeca',an,d,i),PELE,1,ox,oy),-ox,-oy),d),ox,oy))
    O.alpha_composite(tons(peca('barba',an,d,i),MUSGO))
    if not cai:O.alpha_composite(shift(copac(d,ph,0),ox,oy+(10 if d!='n' else 9)))
    else:
        c=meio(peca('cabeca',an,d,i));a=C()
        for x,y,rx,ry,s in ((-9,1,7,6,1),(9,1,7,6,2),(0,-6,11,7,5)): tufo(a,c[0]+x,c[1]+y,rx,ry,s)
        O.alpha_composite(borda(a))
    return O
def icone():
    """skill icon, 32x32: a bark face under the crown"""
    im=Image.fromarray(C());D=ImageDraw.Draw(im)
    for s in (-1,1): galho(D,[(96+s*7,88),(96+s*12,84),(96+s*13,80)],[[(96+s*11,85),(96+s*15,86)]],w=2)
    a=np.array(im);T_=[(88,88),(104,88),(105,97),(103,104),(107,109),(101,107),(96,110),(91,107),(85,109),(89,104),(87,97)]
    poly(a,T_,PELE[1:]);m=(a[...,3]>0)&(YY>87);g=np.mod(XX+1.3*np.sin(YY*.5),4)<1;a[m&g,:3]=(a[m&g,:3]*.6).astype(np.uint8)
    for x,s in ((89,1),(99,-1)):
        a[94:99,x-1:x+5]=(*SOMBRA,255);a[95:98,x:x+4]=(*OLHO,255);a[95,(x+3 if s>0 else x)]=(*SOMBRA,255);a[96,x+1:x+3]=(*OLHO2,255)
    a[96:101,95:97]=(*CASCA[4],255);a[96:101,97]=(*CASCA[1],255);a[102:105,92:101]=(*SOMBRA,255);a[103,93:100:2]=(*CASCA[3],255)
    for x,y,rx,ry,s in ((86,88,6,5,1),(106,88,6,5,2),(91,85,7,6,3),(102,85,7,6,4),(96,84,8,6,5),(96,90,6,3,6)): tufo(a,x,y,rx,ry,s,claro=.12)
    for x,y in ((90,84),(101,86),(96,81)): px_(a,[(x,y)],(255,236,140))
    m=a[...,3]>0;n=dil(m)&~m;a[n]=(24,12,34,255);return Image.fromarray(a).crop((80,78,112,110))
def poeicone():
    """replaces only this icon in the atlas: every other pixel stays the same"""
    import re
    q=icone();q.save('arvore_icone.png');p='../src/icondata.js';t=open(p).read();m=re.search(r'const ICI="data:image/\w+;base64,([^"]+)"',t);A=np.array(Image.open(io.BytesIO(base64.b64decode(m[1]))).convert('RGBA'));B=A.copy()
    x,y,w,h=json.loads(re.search(r'const ICO=(\{.*?\});',t)[1])['sk_urso'][0];assert (w,h)==(32,32);B[y:y+h,x:x+w]=np.array(q);B[B[...,3]==0]=0
    o=io.BytesIO();Image.fromarray(B).save(o,'WEBP',lossless=True,quality=100,method=6);R=np.array(Image.open(io.BytesIO(o.getvalue())).convert('RGBA'));d=((A!=R).any(2))&((A[...,3]>0)|(R[...,3]>0));d[y:y+h,x:x+w]=False;assert not d.any()
    open(p,'w').write(t[:m.start(0)]+'const ICI="data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()+'"'+t[m.end(0):]);print('icon ok',len(t),'->',os.path.getsize(p))
if __name__=='__main__':
    if sys.argv[1:]==['icone']: poeicone();sys.exit()
    if len(sys.argv)>1 and sys.argv[1]=='prev':
        K=int(sys.argv[2]) if len(sys.argv)>2 else 2;L=[('walk',d) for d in 'sen']+[(AT,d) for d in 'sen']+[('hurt','s')];O=Image.new('RGBA',(9*80*K,88*K*7),(84,130,84,255))
        for r,(an,d) in enumerate(L):
            for i in range(NF[an]): O.alpha_composite(quadro(an,d,i).crop((56,44,136,132)).resize((80*K,88*K),0),(i*80*K,r*88*K))
        O.convert('RGB').save('/tmp/druida/arvore.png');sys.exit()
    e=S.Ent('arvore');AX,AY=96,125
    e.A={'w':[[e.add(quadro('walk',d,i),AX,AY) for i in range(9)] for d in 'sen'],'t':[[e.add(quadro(AT,d,i),AX,AY) for i in TF] for d in 'sen'],'d':[e.add(quadro('hurt','s',i),AX,AY) for i in range(6)]}
    e.fin();im=Image.open(io.BytesIO(base64.b64decode(S.IMGS[-1]))).convert('RGBA');w=webp(im)
    js='// Generated by art/build_arvore.py\nconst ARVI="data:image/webp;base64,'+base64.b64encode(w).decode()+'";\nconst ARVS='+json.dumps(S.OUT['arvore'],separators=(',',':'))+';\n'
    open('../src/arvoredata.js','w').write(js);u=set(json.load(open('lpc_used.json')));n=set(USED)-u;print('new LPC pieces',sorted(n));json.dump(sorted(u|n),open('lpc_used.json','w'));print('js',len(js),im.size)
