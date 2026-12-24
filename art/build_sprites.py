# Builds src/sprites.js: every character, monster, boss and pet as one small PNG each + frame tables.
import sys,os,io,json,base64,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from lpclib import *
import heroes_lpc,mobs_lpc
from px import pixelate,quant,outline
OGA='/home/claude/ext/LiberatedPixelCup/sprite/original/'
RBS='/home/claude/sparklinlabs/superpowers-asset-packs/rpg-battle-system/monster/'
JG='/home/claude/ext/rpg-pixel-pack/monsters/'
OUT={};IMGS=[]
class Ent:
    def __init__(s,name,side=0): s.n=name;s.fr=[];s.key={};s.A={};s.side=side;s.meta={}
    def add(s,im,ax,ay):
        bb=im.getbbox()
        if not bb: return 0
        c=im.crop(bb);k=(c.tobytes(),c.size,bb[0]-ax,bb[1]-ay)
        if k not in s.key: s.key[k]=len(s.fr);s.fr.append((c,bb[0]-ax,bb[1]-ay))
        return s.key[k]
    def fin(s):
        order=sorted(range(len(s.fr)),key=lambda i:-s.fr[i][0].size[1])
        area=sum((f[0].size[0]+1)*(f[0].size[1]+1) for f in s.fr);W=int(min(1024,max(128,(area**.5)*1.15)));x=y=rh=0;pos={}
        for i in order:
            w,h=s.fr[i][0].size
            if x+w>W:x=0;y+=rh+1;rh=0
            pos[i]=(x,y);x+=w+1;rh=max(rh,h)
        H=y+rh;A=Image.new('RGBA',(W,H),(0,0,0,0))
        for i in order:A.paste(s.fr[i][0],pos[i])
        a=np.array(A);a[a[...,3]==0]=0
        # exact palette when it fits, else 255-colour quantisation
        flat=a.reshape(-1,4);u,inv=np.unique(flat,axis=0,return_inverse=True)
        if len(u)>256:
            rgb=flat[flat[:,3]>0];al=flat[:,3].copy();al=np.where(al>=128,255,np.where(al>40,110,0)).astype(np.uint8)
            q=Image.fromarray(a[...,:3]).quantize(127,method=Image.Quantize.MEDIANCUT,kmeans=1,dither=Image.Dither.NONE);c=np.array(q.convert('RGB')).reshape(-1,3)
            flat=np.concatenate([c,al[:,None]],1);flat[al==0]=0;u,inv=np.unique(flat,axis=0,return_inverse=True)
            print('  quantised',s.n,len(u))
        im=Image.fromarray(inv.reshape(H,W).astype(np.uint8),'P');pal=[];[pal.extend(int(v) for v in c[:3]) for c in u];im.putpalette(pal+[0]*(768-len(pal)))
        buf=io.BytesIO();im.save(buf,'PNG',optimize=True,transparency=bytes(int(c[3]) for c in u))
        F=[]
        for i,(c,ox,oy) in enumerate(s.fr):F+= [pos[i][0],pos[i][1],c.size[0],c.size[1],ox,oy]
        st=s.A['w'][0 if not s.side else 1][0];h=-s.fr[st][2];w=s.fr[st][0].size[0]
        OUT[s.n]=dict(i=len(IMGS),h=h,w=w,A=s.A,F=F,**s.meta)
        if s.side:OUT[s.n]['side']=1
        IMGS.append(base64.b64encode(buf.getvalue()).decode())
        return len(buf.getvalue())
def pose(defs,k,an,d,i,cache={}):
    b,att,items,ex=defs[k];kk=(k,an)
    if kk not in cache:
        if len(cache)>6: cache.clear()
        cache[kk]=layers(b,items,an)
    e=(ex[0],lambda C:ex[1](C,an,d,i)) if ex else None
    return frame(cache[kk],an,d,i,e)
ATTF={'slash':[0,1,2,3,4,5],'thrust':[0,1,2,3,4,5,6,7],'spellcast':[0,1,2,3,4,5,6],'shoot':[0,2,4,6,8,9,10,11,12]}
ATTM={'slash':[0,1,2,3,4,5],'thrust':[0,1,3,4,5,7],'spellcast':[0,2,3,4,5,6],'shoot':[2,4,6,8,9,11]}
AX,AY=96,64+61
def humanoid(defs,k,hero):
    e=Ent(k);b,att,items,ex=defs[k];w=[];t=[]
    for d in 'sen':
        w.append([e.add(pose(defs,k,'walk',d,i),AX,AY) for i in ([0,1,2,3,4,5,6,7,8] if hero else [1,2,3,4,5,6,7,8])])
        t.append([e.add(pose(defs,k,att,d,i),AX,AY) for i in (ATTF if hero else ATTM)[att]])
    e.A={'w':w,'t':t,'d':[e.add(pose(defs,k,'hurt','s',i),AX,AY) for i in range(6)]}
    return e.fin()
def dropshadow(im):
    """remove the detached ground shadow painted below flying LPC creatures"""
    from scipy import ndimage
    a=np.array(im);lab,n=ndimage.label(a[...,3]>0,structure=np.ones((3,3)))
    if n<2: return im
    sz=ndimage.sum(np.ones_like(lab),lab,range(1,n+1));main=int(np.argmax(sz))+1;ys=np.where(lab==main)[0]
    for q in range(1,n+1):
        if q!=main:
            yy=np.where(lab==q)[0]
            if yy.min()>=ys.max()-3: a[lab==q]=0
    return Image.fromarray(a)
def grid4(name,path,w,h,cols=3,fly=False,lift=0):
    e=Ent(name);S=Image.open(OGA+path).convert('RGBA');W=[]
    for r in (2,3,0):
        fr=[]
        for c in range(cols):
            f=S.crop((c*w,r*h,c*w+w,r*h+h));f=dropshadow(f) if fly else f
            fr.append(e.add(f,w//2,h-1-lift))
        W.append(fr+[fr[1]] if cols==3 else fr)
    e.A={'w':W};return e.fin()
def edgebits(im):
    """drop small bits of the neighbouring cell that touch the frame border"""
    from scipy import ndimage
    a=np.array(im);lab,n=ndimage.label(a[...,3]>0,structure=np.ones((3,3)))
    if n<2: return im
    sz=ndimage.sum(np.ones_like(lab),lab,range(1,n+1));mx=sz.max()
    for q in range(1,n+1):
        if sz[q-1]<mx*.2:
            yy,xx=np.where(lab==q)
            if xx.min()==0 or xx.max()==a.shape[1]-1 or yy.min()==0 or yy.max()==a.shape[0]-1: a[lab==q]=0
    return Image.fromarray(a)
def sheet64(name,walk,att,die,ax=32,ay=61):
    """walk/att: (path,fw,fh,cols,rows for s,e,n) ; die: (path,fw,fh,cols,row)"""
    e=Ent(name)
    def grab(spec):
        p,fw,fh,cols,rows=spec;S=Image.open(OGA+p).convert('RGBA');return [[e.add(edgebits(S.crop((c*fw,r*fh,c*fw+fw,r*fh+fh))),fw//2,fh-64+ay) for c in cols] for r in rows]
    e.A={'w':grab(walk)}
    if att:e.A['t']=grab(att)
    if die:e.A['d']=grab(die[:4]+([die[4]],))[0]
    return e.fin()
def wolf(name,n):
    e=Ent(name);S=Image.open(OGA+'Redshrike/wolf/wolfsheet%d.png'%n).convert('RGBA')
    V=lambda r,c0:[e.add(S.crop(((c0+c)*32,r*64,(c0+c)*32+32,r*64+64)),16,60) for c in range(5)]
    Hh=lambda y,n=5,h=32:[e.add(S.crop((320+c*64,y,320+c*64+64,y+h)),32,h-1) for c in range(n)]
    e.A={'w':[V(3,0),Hh(128),V(3,5)],'t':[V(4,0),Hh(160),V(4,5)],'d':Hh(0,4)};return e.fin()
def battle(name,folder,scale,colors=26,idle='idle',att='attack',hit='hit',maxa=8,skip=()):
    e=Ent(name,1);seq={}
    for k,f in (('w',idle),('t',att),('h',hit)):
        p=RBS+folder+'/'+f+'.gif'
        if not os.path.exists(p):p=RBS+folder+'/'+f.capitalize()+'.gif'
        G=Image.open(p);fr=[]
        for i in range(G.n_frames):G.seek(i);fr.append(G.convert('RGBA'))
        if k=='t' and len(fr)>maxa:fr=[fr[round(j*(len(fr)-1)/(maxa-1))] for j in range(maxa)]
        seq[k]=fr
    bb=seq['w'][0].getbbox();al=np.array(seq['w'][0])[...,3]>100;yy=slice(bb[3]-max(3,int((bb[3]-bb[1])*.3)),bb[3]);xs=np.where(al[yy])[1];ax=float(np.median(xs));ay=bb[3]
    allf=[f for k in seq for f in seq[k]];q=quant([pixelate(f,scale) for f in allf],colors);q=[outline(f) for f in q];it=iter(q)
    for k in ('w','t','h'):
        idx=[e.add(next(it),round(ax*scale)+1,round(ay*scale)+1) for _ in seq[k]];e.A[k]=[[],idx,[]] if k!='h' else idx
    return e.fin()
def static(name,file,scale,colors=28):
    e=Ent(name,1);im=Image.open(RBS+file).convert('RGBA');im=im.crop(im.getbbox());p=outline(quant([pixelate(im,scale)],colors)[0]);e.A={'w':[[],[e.add(p,p.size[0]//2,p.size[1]-1)],[]]};return e.fin()
def jaig(name,path,s=32):
    e=Ent(name,1);S=Image.open(JG+path).convert('RGBA');row=lambda r,n:[e.add(S.crop((c*s,r*s,c*s+s,r*s+s)),s//2,s-2) for c in range(n)]
    e.A={'w':[[],row(1,4),[]],'i':row(0,4),'t':[[],row(2,4),[]],'h':row(3,2)};return e.fin()
if __name__=='__main__':
    t0=time.time();tot=0
    def do(n,f,*a,**k):
        global tot
        z=f(*a,**k);tot+=z;print('%-22s %6d bytes  %3d frames'%(n,z,len(OUT[n]['F'])//6))
    for k in heroes_lpc.H: do(k,humanoid,heroes_lpc.H,k,True)
    for k in mobs_lpc.M: do(k,humanoid,mobs_lpc.M,k,False)
    C='CharlesGabriel/PNG/'
    do('morcego',grid4,'morcego',C+'bat.png',32,32,fly=True);do('abelha',grid4,'abelha',C+'bee.png',32,32,fly=True);do('minhoca',grid4,'minhoca',C+'small_worm.png',32,32)
    do('minhocao',grid4,'minhocao',C+'big_worm.png',35,50);do('olho',grid4,'olho',C+'eyeball.png',32,38,fly=True);do('fantasma',grid4,'fantasma',C+'ghost.png',40,46,fly=True)
    do('planta',grid4,'planta',C+'man_eater_flower.png',60,76);do('abobora',grid4,'abobora',C+'pumpking.png',46,46)
    R='Redshrike/'
    do('golem',sheet64,'golem',(R+'golem/PNG/golem-walk.png',64,64,range(7),(2,3,0)),(R+'golem/PNG/golem-atk.png',64,96,range(7),(2,3,0)),(R+'golem/PNG/golem-die.png',64,64,range(7),0))
    do('aranha',sheet64,'aranha',(R+'spider/PNG/spider01.png',64,64,range(4,10),(2,3,0)),(R+'spider/PNG/spider01.png',64,64,range(4),(2,3,0)),(R+'spider/PNG/spider01.png',64,64,range(4),4),32,50)
    do('goblin',sheet64,'goblin',(R+'goblin/goblinsword.png',64,64,range(8),(0,1,2)),(R+'goblin/goblinsword.png',64,64,[8,9,10,9],(0,1,2)),(R+'goblin/goblinsword.png',64,64,range(5),4),32,56)
    do('imp',sheet64,'imp',(R+'imp/PNG/red/walk - pitchfork.png',64,64,range(4),(2,3,0)),(R+'imp/PNG/red/attack - pitchfork.png',64,64,range(4),(2,3,0)),(R+'imp/PNG/red/imp death.png',64,64,range(7),0),32,58)
    do('lobo',wolf,'lobo',1)
    do('gosma',battle,'gosma','slime',.36);do('cogumelo',battle,'cogumelo','mushroom',.38);do('javali',battle,'javali','boar',.34);do('mimico',battle,'mimico','mimic',.34)
    do('lagarto',battle,'lagarto','reptile',.34);do('cobra',battle,'cobra','snake',.42);do('salamandra',battle,'salamandra','dino',.4);do('gigante',battle,'gigante','giant',.36);do('dragao',battle,'dragao','dragon',.62,32)
    do('b_gosma',battle,'b_gosma','slime',.95);do('b_javali',battle,'b_javali','boar',.62);do('b_cogumelo',battle,'b_cogumelo','mushroom',.8);do('b_gigante',battle,'b_gigante','giant',.6);do('b_mimico',battle,'b_mimico','mimic',.75);do('b_cobra',battle,'b_cobra','snake',1.0);do('b_salamandra',battle,'b_salamandra','dino',.8)
    do('b_kraken',static,'b_kraken','octopus.png',.75);do('b_yeti',static,'b_yeti','yeti.png',.78)
    do('dragaozinho',jaig,'dragaozinho','dragons/dragon_red.png');do('fogofatuo',jaig,'fogofatuo','shadow_creatures/shadow_wisp.png')
    js='const SPRI='+json.dumps(['data:image/png;base64,'+b for b in IMGS])+';\nconst SPR='+json.dumps(OUT,separators=(',',':'))+';\n'
    open('../src/sprites.js','w').write(js)
    json.dump([u for u in sorted(USED)],open('lpc_used.json','w'))
    print('total',tot,'js',len(js),'t',round(time.time()-t0))
