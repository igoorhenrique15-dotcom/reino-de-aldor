# Compose characters from the Universal LPC Spritesheet Character Generator pieces.
# Every piece used is recorded so the credits screen can list all authors and licenses.
import json,os,csv
from functools import lru_cache
from PIL import Image
L='/home/claude/liberatedpixelcup/universal-lpc-spritesheet-character-generator/'
DEFS={}
for r,_,fs in os.walk(L+'sheet_definitions'):
    for f in fs:
        if f.endswith('.json') and not f.startswith('meta'):
            try: DEFS[f[:-5]]=json.load(open(os.path.join(r,f)))
            except Exception: pass
PAL={}
for m in ['body','cloth','hair','metal','eye','wood']:
    for ver in ['ulpc','lpcr']:
        p=L+'palette_definitions/%s/%s_%s.json'%(m,m,ver)
        if os.path.exists(p): PAL[(m,ver)]=json.load(open(p))
PAL[('all','lpcr')]=json.load(open(L+'palette_definitions/all/all_lpcr.json'))
BASE={'body':'light','cloth':'white','hair':'orange','metal':'steel','eye':'blue','wood':'maple','all':'white'}
ROW={'n':0,'w':1,'s':2,'e':3}
USED=set()
def hx(c): c=c.lstrip('#'); return tuple(int(c[i:i+2],16) for i in (0,2,4))
def findpal(name,mat):
    if isinstance(name,(list,tuple)): return [hx(c) for c in name]
    for ver in ['ulpc','lpcr']:
        d=PAL.get((mat,ver))
        if d and name in d: return [hx(c) for c in d[name]]
    for k,d in PAL.items():
        if name in d: return [hx(c) for c in d[name]]
    raise KeyError((name,mat))
def recolor(im,src,dst):
    import numpy as np
    A=np.array(im);n=min(len(src),len(dst));rgb=A[...,:3].astype(np.int16);op=A[...,3]>0;done=np.zeros(op.shape,bool)
    for tol in (0,6):
        for a,b in zip(src[:n],dst[:n]):
            m=op&~done&(np.abs(rgb-np.array(a,np.int16)).sum(2)<=tol)
            A[m,:3]=b;done|=m
    return Image.fromarray(A)
def recipes(d):
    rc=d.get('recolors')
    if not rc: return []
    if isinstance(rc,dict):
        if 'material' in rc: return [rc]
        return [v for k,v in rc.items() if isinstance(v,dict)]
    return rc
@lru_cache(None)
def load(path):
    return Image.open(path).convert('RGBA')
def sheet(folder,anim,variant):
    """returns image and the relative file name"""
    cand=[]
    base=L+'spritesheets/'+folder
    vs=[] if not variant or not isinstance(variant,str) else [variant,variant.replace(' ','_')]
    for v in vs:
        if anim: cand.append(base+anim+'/'+v+'.png')
        cand.append(base+v+'.png')
    if anim: cand.append(base+anim+'.png')
    for c in cand:
        if os.path.exists(c):
            USED.add(os.path.relpath(c,L+'spritesheets'));return load(c),os.path.relpath(c,L+'spritesheets')
    return None,None
CUSTOM={'slash_oversize':('slash',192),'thrust_oversize':('thrust',192),'walk_128':('walk',128),'slash_128':('slash',128),'slash_reverse_oversize':(None,192),'halfslash_128':(None,128),'backslash_128':(None,128)}
def layers(body,items,anim):
    out=[]
    for it in items:
        name=it[0];var=it[1] if len(it)>1 else None;opts=it[2] if len(it)>2 else {}
        d=DEFS[name]
        custom=[k for k in d if k.startswith('layer_') and d[k].get('custom_animation') and CUSTOM.get(d[k]['custom_animation'],(None,0))[0]==anim]
        rc=recipes(d)
        isvar=var in (d.get('variants') or [])
        for k in sorted(k for k in d if k.startswith('layer_')):
            ly=d[k];folder=ly.get(body) or ly.get('male') or ly.get('female')
            if not folder: continue
            ca=ly.get('custom_animation')
            if ca:
                if k not in custom: continue
                fs=CUSTOM[ca][1];im,rel=sheet(folder,None,var or (d.get('variants') or [''])[0])
                if im is None: im,rel=sheet(folder,ca,var)
            else:
                if custom and anim in('slash','thrust'): continue
                if anim in ('walk',) and any(CUSTOM.get(d[q]['custom_animation'],(None,0))[0]=='walk' for q in custom): continue
                fs=64;im,rel=sheet(folder,anim,var if isvar else None)
            if im is None: continue
            im=im.copy()
            if rc and not isvar and var:
                mats=rc if isinstance(rc,list) else [rc]
                vs=var if isinstance(var,(list,tuple)) and not(isinstance(var[0],str) and var[0].startswith('#')) else [var]
                for q,v in zip(mats,list(vs)+[vs[-1]]*(len(mats)-len(vs))):
                    if v is None: continue
                    mat=q.get('material','cloth');bs=q.get('base') or BASE.get(mat,'white')
                    bs=bs.split('.')[-1]
                    src=findpal(bs,mat);im=recolor(im,src,findpal(v,mat))
            z=opts.get('z',ly['zPos']) if ly['zPos']>0 or 'z' not in opts else ly['zPos']
            out.append((z,fs,im,name,opts))
    out.sort(key=lambda t:t[0])
    return out
def frame(lay,anim,dr,i,extra=None):
    C=Image.new('RGBA',(192,192),(0,0,0,0))
    for z,fs,im,name,o in lay:
        if extra and z>extra[0] and extra[1]:
            extra[1](C);extra=None
        row=0 if anim=='hurt' or im.size[1]<=fs else ROW[dr]
        cols=im.size[0]//fs
        if cols==0: continue
        x=min(i,cols-1)*fs;y=row*fs
        if y+fs>im.size[1]: continue
        fr=im.crop((x,y,x+fs,y+fs));off=(192-fs)//2
        C.alpha_composite(fr,(off,off))
    if extra and extra[1]: extra[1](C)
    return C
NFR={'walk':9,'spellcast':7,'slash':6,'thrust':8,'shoot':13,'hurt':6,'idle':2,'run':8}
def credits():
    rows={}
    with open(L+'CREDITS.csv',newline='',encoding='utf-8') as f:
        for r in csv.reader(f): rows[r[0].strip()]=r
    out=[]
    for u in sorted(USED):
        r=rows.get(u)
        out.append((u,r))
    return out
