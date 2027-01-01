# Second forms of the last bosses and Vorath -> src/forma2data.js (Dungeon Crawl Stone Soup tiles, CC0, recoloured, put together and animated here)
# usage: python3 build_forma2.py [prev]
import sys,os,io,json,base64,colorsys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import dcss
from build_evo import webp
class Ent:
    """frames of one drawing -> one small image and its table (same format as build_sprites)"""
    def __init__(s,n):s.n=n;s.fr=[];s.key={}
    def add(s,im,ax,ay):
        bb=im.getbbox();c=im.crop(bb);k=(c.tobytes(),c.size,bb[0]-ax,bb[1]-ay)
        if k not in s.key:s.key[k]=len(s.fr);s.fr.append((c,bb[0]-ax,bb[1]-ay))
        return s.key[k]
def junta(e,A,side=1,**meta):
    order=sorted(range(len(e.fr)),key=lambda i:-e.fr[i][0].size[1]);area=sum((f[0].size[0]+1)*(f[0].size[1]+1) for f in e.fr);W=int(min(1024,max(96,(area**.5)*1.15)));W=max(W,max(f[0].size[0] for f in e.fr));x=y=rh=0;pos={}
    for i in order:
        w,h=e.fr[i][0].size
        if x+w>W:x=0;y+=rh+1;rh=0
        pos[i]=(x,y);x+=w+1;rh=max(rh,h)
    im=Image.new('RGBA',(W,y+rh),(0,0,0,0))
    for i in order:im.paste(e.fr[i][0],pos[i])
    F=[]
    for i,(c,ox,oy) in enumerate(e.fr):F+=[pos[i][0],pos[i][1],c.size[0],c.size[1],ox,oy]
    st=A['w'][1 if side else 0][0];d=dict(h=-e.fr[st][2],w=e.fr[st][0].size[0],A=A,F=F,**meta)
    if side:d['side']=1
    return d,webp(im)
def cor(im,f):
    """f(h,s,v,a pixel) -> new hsv, for every colour"""
    a=np.array(im);M={}
    for y,x in zip(*np.where(a[...,3]>0)):
        k=tuple(int(v) for v in a[y,x,:3])
        if k not in M:
            h,s,v=colorsys.rgb_to_hsv(*[q/255 for q in k]);r=f(h*360,s,v);M[k]=[int(round(q*255)) for q in colorsys.hsv_to_rgb((r[0]%360)/360,max(0,min(1,r[1])),max(0,min(1,r[2])))]
        a[y,x,:3]=M[k]
    return Image.fromarray(a)
def tile(n,**k):return dcss.clean(n,line=False,**k)
def anima(n,im,kind,k=1,**meta):
    im=dcss.rim(dcss.grow(im,k));im=im.crop(im.getbbox());b=np.array(im);h,w=b.shape[:2];feet=int(np.where(b[...,3]>0)[0].max())+1;xs=np.where(b[int(h*.6):,:,3]>0)[1];ax=w/2 if kind in('winged','ghost','float') else (xs.min()+xs.max()+1)/2
    W,T,m=dcss.frames(im,kind);e=Ent(n);f=lambda L:[e.add(Image.fromarray(q),int(round(ax))+m,feet+m) for q in L];return junta(e,{'w':[[],f(W),[]],'t':[[],f(T),[]]},**meta)
def gira(im,g,cx,cy):
    """rotate around a point keeping hard pixels"""
    a=np.array(im);p=40;b=np.pad(a,((p,p),(p,p),(0,0)));B=Image.fromarray(dcss.epx(b,3));B=B.rotate(g,Image.NEAREST,center=((cx+p)*3+1,(cy+p)*3+1));return Image.fromarray(np.array(B)[1::3,1::3].copy()),p
def serafim():
    """six wings: two big ones pointing up, the two of the drawing and two small ones below; a halo behind the head"""
    o=lambda h,s_,v:(42,min(1,.34+s_*.3*(1.2-v)),min(1,.5+v*.66));g=lambda n,k:dcss.grow(cor(dcss.raw(n).crop(dcss.raw(n).getbbox()),o),k)
    a=tile('seraph');G=dcss.rim(g('demon_wings_large',1.5));P=dcss.rim(g('demon_wings_sparrow',1.5).transpose(Image.FLIP_TOP_BOTTOM));C=Image.new('RGBA',(96,90),(0,0,0,0));cx=48;C.alpha_composite(G,(cx-G.size[0]//2,10));C.alpha_composite(P,(cx-P.size[0]//2,50));C.alpha_composite(a,(cx-15,26))
    b=np.array(C);yy,xx=np.mgrid[:b.shape[0],:b.shape[1]];r=np.hypot(xx-cx+.5,yy-31);an=np.arctan2(yy-31,xx-cx+.5);m=np.array(a)[...,3]>0;corpo=np.zeros(b.shape[:2],bool);corpo[26:26+m.shape[0],cx-15:cx-15+m.shape[1]]=m;corpo[:, :cx-5]=False;corpo[:,cx+5:]=False;livre=~corpo
    b[(r>10)&(r<12)&livre]=(255,214,90,255);b[(r>=12)&(r<15)&(np.abs(np.sin(an*4))<.2)&livre]=(255,246,200,255);C=Image.fromarray(b);return C.crop(C.getbbox())
def senhor(asas,corpo,cabeca,f,ak=1):
    """a lord put together from the pieces of the Pandemonium lords, which share one canvas"""
    L=[]
    for n in(asas,corpo,cabeca):
        q=dcss.raw(n)
        if n==corpo:q=dcss.unshadow(q,.35)
        L.append(q)
    C=Image.new('RGBA',(64,80),(0,0,0,0));A=dcss.grow(L[0].crop(L[0].getbbox()),ak);bx=L[1].getbbox();m=(bx[0]+bx[2])//2;C.alpha_composite(A,(16+m-A.size[0]//2,max(0,26-A.size[1]//3)));C.alpha_composite(L[1],(16,16));C.alpha_composite(L[2],(16,16));C=cor(C,f);return C.crop(C.getbbox())
def _vor(h,s,v):return(16,min(1,s*1.1),min(1,v*1.18)) if 25<h<75 else (350,.95,1) if 290<h<350 and v>.6 else (270,min(1,s*.68),v*.86)
def _vor2(h,s,v):return(38,min(1,s),min(1,v*1.2)) if 25<h<75 else (52,.9,1) if 290<h<350 and v>.6 else (352,min(1,s*.82),v*.8)
D={}
D['f2_dragao']=lambda:anima('f2_dragao',tile('serpent_of_hell-geh'),'hydra')
D['f2_dragaogelo']=lambda:anima('f2_dragaogelo',tile('serpent_of_hell-coc'),'hydra')
D['f2_dragaonegro']=lambda:anima('f2_dragaonegro',cor(tile('serpent_of_hell-tar'),lambda h,s,v:(96 if h>200 else 58,min(1,s*1.1),min(1,v*1.18))),'hydra')
D['f2_lagarto']=lambda:anima('f2_lagarto',cor(tile('golden_dragon'),lambda h,s,v:(h+(62 if v<.72 else 6),s*.95,v)),'biped',1.5)
D['f2_lich']=lambda:anima('f2_lich',cor(tile('eidolon'),lambda h,s,v:(h,s,v) if s>.45 else (138,.5*(1-v)+.12,min(1,v*1.12))),'ghost',1.5)
D['f2_demonio']=lambda:anima('f2_demonio',tile('cerebov'),'biped')
D['f2_leviata']=lambda:anima('f2_leviata',cor(tile('jormungandr'),lambda h,s,v:(h+58,s*.95,min(1,v*1.05)) if h>80 else (h-6,s,v)),'hydra',1.5)
D['f2_seda']=lambda:anima('f2_seda',cor(tile('storm_dragon'),lambda h,s,v:(158,min(1,s*.86),min(1,v*1.02+.05)) if h>180 else (h+4,s*.9,min(1,v*1.1))),'biped',1.5)
D['f2_hidra']=lambda:anima('f2_hidra',cor(tile('lernaean_hydra10'),lambda h,s,v:(h+16,s,min(1,v*1.14)) if h>70 else (h,s,v)),'hydra')
D['f2_sombra']=lambda:anima('f2_sombra',cor(tile('gloorx_vloq',lo=.9),lambda h,s,v:(284 if s>.3 else 262,min(1,max(.34,s*.92)),min(1,v*1.16+.03))),'ghost')
D['f2_titamec']=lambda:anima('f2_titamec',tile('hell_sentinel'),'biped',1.5)
D['f2_serafim']=lambda:anima('f2_serafim',serafim(),'winged')
D['vorath']=lambda:anima('vorath',senhor('demon_wings_large','demon_body_armour','demon_head_horns',_vor,1.5),'biped')
D['f2_vorath']=lambda:anima('f2_vorath',senhor('demon_wings_torn','demon_body_spiked','demon_head_cow_skull',_vor2,1.5),'biped',1.5)
if __name__=='__main__':
    S={};I=[]
    for k in D:
        d,w=D[k]();d['i']=len(I);S[k]=d;I.append(base64.b64encode(w).decode());print(k,d['w'],d['h'],len(w))
    if len(sys.argv)>1 and sys.argv[1]=='prev':
        O=Image.new('RGBA',(7*240,2*330),(92,120,92,255))
        for j,k in enumerate(S):
            im=Image.open(io.BytesIO(base64.b64decode(I[j]))).convert('RGBA');d=S[k];f=d['A']['w'][1][0]*6;x,y,w,h=d['F'][f:f+4];c=dcss.grow(im.crop((x,y,x+w,y+h)),3);O.alpha_composite(c,(j%7*240+120-c.size[0]//2,j//7*330+320-c.size[1]) if c.size[1]<=320 else (j%7*240,j//7*330))
        O.convert('RGB').save('/tmp/v/forma2.png');sys.exit()
    open('../src/forma2data.js','w').write('// Generated by art/build_forma2.py\nconst F2I='+json.dumps(['data:image/webp;base64,'+b for b in I])+';\nconst F2S='+json.dumps(S,separators=(',',':'))+';\n');print('js',os.path.getsize('../src/forma2data.js'))
