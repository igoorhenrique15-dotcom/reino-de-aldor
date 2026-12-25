# Dungeon Crawl Stone Soup tiles (CC0): one static 32px drawing each -> clean cut-out + animation frames made by code.
import os,re,glob
import numpy as np
from PIL import Image
from scipy import ndimage
from px import outline
DR='/home/claude/ext/crawl-tiles/releases/Nov-2015/'
_I={}
for f in glob.glob(DR+'mon/**/*.png',recursive=True): _I.setdefault(os.path.basename(f)[:-4],f)
_B=set(re.findall(r'([\w\-]+)\.png',open('/home/claude/ext/crawl-tiles/TILES_UNDER_UNKNOWN_LICENSE.md').read()))
def raw(n):
    assert n not in _B,'unknown license: '+n
    return Image.open(_I[n]).convert('RGBA')
S8=np.ones((3,3))
def unshadow(im,lo=.45,minpx=7):
    """the ground shadow is painted in pure black next to the feet: drop thick black areas that touch the outside"""
    a=np.array(im).copy();h,w=a.shape[:2];op=a[...,3]>60;blk=op&(a[...,:3].max(-1)<14)
    thick=ndimage.binary_opening(np.pad(blk,1),structure=np.ones((2,2)))[1:-1,1:-1]
    ys=np.where(op)[0];y0=ys.min()+(ys.max()-ys.min())*lo
    lab,n=ndimage.label(thick,structure=S8);out=~op;ob=ndimage.binary_dilation(out,structure=S8)
    ob[0]|=True;ob[-1]|=True;ob[:,0]|=True;ob[:,-1]|=True
    for q in range(1,n+1):
        m=lab==q;yy=np.where(m)[0]
        if m.sum()>=minpx and (m&ob).any() and yy.mean()>=y0:
            # grow over the 1px rim of the same black area
            g=ndimage.binary_dilation(m,structure=S8)&blk
            keep=ndimage.binary_dilation(op&~blk,structure=S8)
            a[m|(g&~keep)]=0
    # tiny leftovers
    op=a[...,3]>60;lab,n=ndimage.label(op,structure=S8)
    if n>1:
        sz=ndimage.sum(op,lab,range(1,n+1))
        for q in range(1,n+1):
            m=lab==q
            if sz[q-1]<5 and a[m][:,:3].max()<14: a[m]=0
    a[a[...,3]<=60]=0
    return Image.fromarray(a)
def rim(im,col=(22,14,26)):
    """1px dark line around the figure when it does not already have one"""
    a=np.array(im);op=a[...,3]>0;p=np.pad(a,((1,1),(1,1),(0,0)));o=p[...,3]>0
    n=ndimage.binary_dilation(o,structure=[[0,1,0],[1,1,1],[0,1,0]])&~o
    dark=o&(p[...,:3].astype(int).sum(-1)<130);nd=ndimage.binary_dilation(dark,structure=S8)
    n&=~nd;p[n]=(*col,255);return Image.fromarray(p)
def epx(a,n):
    h,w=a.shape[:2];P=np.pad(a,((1,1),(1,1),(0,0)),mode='edge');E=P[1:-1,1:-1];B=P[:-2,1:-1];H=P[2:,1:-1];D=P[1:-1,:-2];F=P[1:-1,2:]
    eq=lambda x,y:(x==y).all(-1)
    g=~eq(B,H)&~eq(D,F);O=np.repeat(np.repeat(a,n,0),n,1)
    if n==2:
        for (dy,dx),(p,q,s) in {(0,0):(D,B,D),(0,1):(B,F,F),(1,0):(D,H,D),(1,1):(H,F,F)}.items():
            m=g&eq(p,q);O[dy::2,dx::2][m]=s[m]
    else:
        A=P[:-2,:-2];C=P[:-2,2:];G=P[2:,:-2];I=P[2:,2:]
        def st(dy,dx,m,s): O[dy::3,dx::3][m]=s[m]
        st(0,0,g&eq(D,B),D);st(0,2,g&eq(B,F),F);st(2,0,g&eq(D,H),D);st(2,2,g&eq(H,F),F)
        st(0,1,g&((eq(D,B)&~eq(E,C))|(eq(B,F)&~eq(E,A))),B);st(1,0,g&((eq(D,B)&~eq(E,G))|(eq(D,H)&~eq(E,A))),D)
        st(1,2,g&((eq(B,F)&~eq(E,I))|(eq(H,F)&~eq(E,C))),F);st(2,1,g&((eq(D,H)&~eq(E,I))|(eq(H,F)&~eq(E,G))),H)
    return O
def grow(im,k):
    """x1.5 / x2 / x3 without blur"""
    if k==1: return im
    a=np.array(im)
    if k==2: return Image.fromarray(epx(a,2))
    if k==3: return Image.fromarray(epx(a,3))
    if k==1.5:
        b=epx(a,3);h,w=b.shape[:2];h-=h%2;w-=w%2;b=b[:h,:w];q=b.reshape(h//2,2,w//2,2,4).transpose(0,2,1,3,4).reshape(h//2,w//2,4,4)
        # majority of the 2x2 block, ties: most opaque + darkest (keeps lines)
        key=(q[...,0].astype(np.int64)<<24)|(q[...,1].astype(np.int64)<<16)|(q[...,2].astype(np.int64)<<8)|q[...,3]
        cnt=(key[...,None]==key[...,None,:]).sum(-1);lum=q[...,:3].astype(int).sum(-1);sc=cnt*10000+(q[...,3]>0)*3000-lum
        i=sc.argmax(-1);r=np.take_along_axis(q,i[...,None,None].repeat(4,-1),2)[:,:,0];return Image.fromarray(r)
    raise ValueError(k)
def clean(n,flip=False,shadow=True,k=1,lo=.45,line=True):
    im=raw(n)
    if shadow: im=unshadow(im,lo)
    a=np.array(im);a[...,3]=np.where(a[...,3]>=128,255,np.where(a[...,3]>50,120,0));a[a[...,3]==0]=0;im=Image.fromarray(a)
    if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    im=im.crop(im.getbbox())
    if line: im=rim(im)
    im=im.crop(im.getbbox());return grow(im,k)
# ---------------- movement made from one drawing ----------------
import math
def _pad(a,m): return np.pad(a,((m,m),(m,m),(0,0)))
def rows(a,f):
    """shift every row sideways by f(t) pixels, t = 0 top .. 1 feet"""
    h=a.shape[0];o=np.zeros_like(a)
    for y in range(h):
        d=int(round(f(y/(h-1))))
        if d>0:o[y,d:]=a[y,:-d]
        elif d<0:o[y,:d]=a[y,-d:]
        else:o[y]=a[y]
    return o
def cols(a,f):
    """shift every column up/down by f(u) pixels, u = -1 left .. 1 right"""
    w=a.shape[1];o=np.zeros_like(a)
    for x in range(w):
        d=int(round(f(2*x/(w-1)-1)))
        if d>0:o[d:,x]=a[:-d,x]
        elif d<0:o[:d,x]=a[-d:,x]
        else:o[:,x]=a[:,x]
    return o
def scaley(a,k,cy):
    """squash / stretch around row cy"""
    h=a.shape[0];o=np.zeros_like(a)
    for y in range(h):
        s=int(round(cy+(y-cy)/k))
        if 0<=s<h:o[y]=a[s]
    return o
def scalex(a,k,cx): return scaley(a.transpose(1,0,2),k,cx).transpose(1,0,2)
def move(a,dx,dy):
    o=np.zeros_like(a);h,w=a.shape[:2];ys=slice(max(0,dy),min(h,h+dy));xs=slice(max(0,dx),min(w,w+dx));yy=slice(max(0,-dy),min(h,h-dy));xx=slice(max(0,-dx),min(w,w-dx));o[ys,xs]=a[yy,xx];return o
def bottom(a,cut,parts,shifts):
    """legs: the part under row cut is divided in vertical slices that go up (and sideways) one at a time"""
    ys,xs=np.where(a[...,3]>0);y1=ys.max()+1;yc=int(ys.min()+(y1-ys.min())*cut);sub=xs[ys>=yc];x0,x1=sub.min(),sub.max()+1;o=a.copy();o[yc:]=0;n=len(parts)-1
    for i in range(n):
        l=x0+int((x1-x0)*parts[i]);r=x0+int((x1-x0)*parts[i+1]);dx,dy=shifts[i];blk=np.zeros_like(a);blk[yc:y1,l:r]=a[yc:y1,l:r];blk=move(blk,dx,dy)
        if dy<0: blk[:yc-0]=np.where(blk[:yc,:,3:4]>0,blk[:yc],0) if False else 0
        m=blk[...,3]>0;o[m]=blk[m]
    return o
def rotate(a,deg):
    """rotation on a x3 enlargement, brought back by the centre pixel: keeps the drawing crisp"""
    b=Image.fromarray(epx(a,3)).rotate(deg,Image.NEAREST);b=np.array(b);return b[1::3,1::3].copy()
def frames(im,kind,m=12):
    """returns (walk frames, attack frames) as arrays of the same size; the figure keeps its place"""
    a=_pad(np.array(im),m);H,W=a.shape[:2];ys=np.where(a[...,3]>0)[0];feet=ys.max();top=ys.min();h=feet-top+1;q=max(1,round(h/32));cy=(feet+top)/2;cx=W/2
    lean=lambda v,b=None:rows(a if b is None else b,lambda t:v*(1-max(0,min(1,(t*(H-1)-top)/h))))
    tt=lambda t:max(0,min(1,(t*(H-1)-top)/h))
    R=range
    if kind=='biped':
        L=[(0,-2*q),(0,0)];w=[bottom(a,.72,(0,.5,1),[(q,-2*q),(0,0)]),move(a,0,-q) if False else lean(q),bottom(a,.72,(0,.5,1),[(0,0),(q,-2*q)]),lean(-q)]
        w[0]=np.where(w[0][...,3:]>0,w[0],0);w=[w[0],w[1],w[2],w[3]]
    elif kind=='quad':
        P=(0,.25,.5,.75,1);w=[a,bottom(a,.66,P,[(q,-q),(0,0),(q,-q),(0,0)]),lean(q),bottom(a,.66,P,[(0,0),(q,-q),(0,0),(q,-q)])]
    elif kind=='crab':
        P=(0,.2,.4,.6,.8,1);w=[a,bottom(a,.55,P,[(0,-2*q),(0,0),(0,0),(0,0),(0,0)]),move(a,q,-q),bottom(a,.55,P,[(0,0),(0,0),(0,0),(0,0),(0,-2*q)])]
    elif kind=='frog':
        w=[a,scaley(scalex(a,1.07,cx),.86,feet),scaley(scalex(a,.95,cx),1.1,feet),a]
    elif kind=='snake':
        w=[rows(a,lambda t,i=i:1.6*q*math.sin(tt(t)*7+i*math.pi/2)) for i in R(4)]
    elif kind=='worm':
        w=[rows(a,lambda t,i=i:(1-tt(t))**1.2*3.2*q*math.sin(i*math.pi/2)) for i in R(4)];w[1]=scaley(w[1],.93,feet);w[3]=scaley(w[3],1.05,feet)
    elif kind in('float','ghost'):
        w=[move(rows(a,lambda t,i=i:tt(t)**1.4*2.4*q*math.sin(tt(t)*4+i*math.pi/2)),0,(0,-q,0,q)[i]) for i in R(4)]
    elif kind=='swim':
        w=[move(rows(a,lambda t,i=i:tt(t)*2*q*math.sin(i*math.pi/2)),0,(0,-q,0,q)[i]) for i in R(4)]
    elif kind=='winged':
        w=[]
        for i,k in enumerate((1,.2,-.8,.2)): w.append(move(cols(a,lambda u:-k*4.2*q*max(0,abs(u)*W/(W-2*m)-.32)**1.25),0,(0,-q,q,0)[i]))
    elif kind=='flutter':
        w=[a,scaley(a,.8,cy+h*.2),scaley(a,.55,cy+h*.2),scaley(a,.8,cy+h*.2)];w=[move(b,0,(0,-q,-2*q,-q)[i]) for i,b in enumerate(w)]
    elif kind=='insect':
        c0=top+h*.4;w=[a]
        for k in (.55,.2,.55):
            b=a.copy();u=scaley(a,k,c0);yy=int(c0);b[:yy]=u[:yy];w.append(b)
    elif kind=='wheel': w=[rotate(a,-i*15) for i in R(6)]
    elif kind=='spin': w=[rotate(a,-i*45) for i in R(8)]
    elif kind=='orb':
        w=[a,np.rot90(a,1) if H==W else a[:, ::-1],a[::-1,::-1],np.rot90(a,3) if H==W else a[::-1]]
    elif kind=='hydra':
        w=[rows(a,lambda t,i=i:(1-tt(t))**1.1*2.6*q*math.sin(i*math.pi/2+(1-tt(t))*2.2)) for i in R(4)]
    elif kind=='vines':
        w=[rows(cols(a,lambda u,i=i:abs(u)**1.5*2.4*q*math.sin(i*math.pi/2+u*2)),lambda t,i=i:(1-tt(t))**1.5*2*q*math.sin(i*math.pi/2+.8)) for i in R(4)]
    elif kind=='blades':
        yy,xx=np.mgrid[:H,:W];r=np.hypot(yy-cy,xx-cx);rin=h*.31;ring=a.copy();ring[r<rin]=0;core=a.copy();core[r>=rin]=0;w=[]
        for i in R(6):
            b=rotate(ring,-i*30);m2=core[...,3]>0;b[m2]=core[m2];w.append(b)
    else: raise ValueError(kind)
    if kind in('spin','wheel','orb','blades'): t=w[:]
    elif kind in('winged','flutter','insect','float','ghost'): t=[lean(-2*q),move(lean(3*q),2*q,0),move(lean(4*q,w[len(w)//2]),4*q,q),move(lean(q),q,0)]
    elif kind in('snake','worm','hydra','vines'): t=[lean(-3*q),lean(2*q),move(lean(6*q),2*q,0),lean(2*q)]
    elif kind=='frog': t=[w[1],move(w[2],2*q,-2*q),move(lean(3*q),3*q,0),w[1]]
    else: t=[lean(-2*q),move(lean(3*q),2*q,0),move(lean(4*q),4*q,0),move(lean(q),q,0)]
    return w,t,m
if __name__=='__main__':
    import sys
    from PIL import ImageDraw
    L='fire_crab apocalypse_crab snapping_turtle alligator_snapping_turtle electric_eel shark sea_snake siren_water merfolk_impaler_water merfolk_avatar_water butterfly butterfly4 butterfly7 butterfly10 ghost_moth moth_of_wrath tengu tengu_warrior tengu_reaver tengu_conjurer raiju quicksilver_dragon giant_frog blink_frog spiny_frog vampire_mosquito giant_leech water_moccasin black_mamba swamp_worm basilisk treant swamp_dragon hydra5 thorn_hunter bog_body vine_stalker flying_skull spectral_sbl spectral_axe spectral_mace silent_spectre flayed_ghost hell_hound hound hellwing vault_guard vault_warden death_knight executioner ancient_lich revenant iron_golem electric_golem guardian_golem spellforged_servitor crystal_guardian juggernaut cherub harpy air_elemental griffon hippogriff angel ophan seraph daeva titan golden_dragon storm_dragon sphinx ball_lightning battlesphere starcursed_mass wretched_star profane_servitor killer_klown_red killer_klown_blue killer_klown_purple'.split()
    O=Image.new('RGB',(16*132,((len(L)+15)//16)*146),(104,150,92));d=ImageDraw.Draw(O)
    for i,n in enumerate(L):
        im=clean(n);im=im.resize((im.size[0]*3,im.size[1]*3),Image.NEAREST);x,y=(i%16)*132,(i//16)*146;O.paste(im,(x+4,y+14),im);d.text((x,y),n,fill=(255,255,0))
    O.save('/tmp/v/clean.png');print(O.size)
