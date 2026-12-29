# Builds src/sprites2.js: the 32 heroes of the second and third evolutions (heroes_evo.py) + the effect strips of the final spells (fx_evo.py).
# Each hero is one lossless WebP that also holds its "bare head" patches (d.hp), used by hatVar when the player wears a hat.
# usage: python3 build_evo.py [names...]   (without names builds everything; results of each hero are kept in $EVO_CACHE)
import os,sys,io,json,base64,time,pickle
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
CD=os.environ.get('EVO_CACHE') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'.evocache')
HERE=os.path.dirname(os.path.abspath(__file__))
AX,AY=96,125
def pack(cells):
    order=sorted(range(len(cells)),key=lambda i:-cells[i].size[1]);area=sum((c.size[0]+1)*(c.size[1]+1) for c in cells);W=int(min(1024,max(128,area**.5*1.12)));W=max(W,max(c.size[0] for c in cells));x=y=rh=0;pos={}
    for i in order:
        w,h=cells[i].size
        if x+w>W:x=0;y+=rh+1;rh=0
        pos[i]=(x,y);x+=w+1;rh=max(rh,h)
    A=Image.new('RGBA',(W,y+rh),(0,0,0,0))
    for i in order:A.paste(cells[i],pos[i])
    return A,pos
def webp(A,cols=200):
    a=np.array(A);a[a[...,3]==0]=0;flat=a.reshape(-1,4);n=len(np.unique(flat,axis=0))
    if n>cols+30:
        op=flat[:,3]==255;q=lambda m,k:np.array(Image.fromarray(flat[m][:,:3][None]).quantize(k,method=Image.Quantize.MEDIANCUT,kmeans=2,dither=Image.Dither.NONE).convert('RGB'))[0]
        flat=flat.copy();flat[op,:3]=q(op,cols);s=(flat[:,3]>0)&~op
        if s.any():
            al=flat[:,3];al[s]=np.where(al[s]>=100,150,64);flat[s,:3]=q(s,20)
        a=flat.reshape(a.shape)
    im=Image.fromarray(a);o=io.BytesIO();im.save(o,'WEBP',lossless=True,quality=100,method=6);return o.getvalue()
def build(n):
    """parts atlas + for every frame the list of parts; the browser puts them together the first time the hero is drawn (evoMk)"""
    import heroes_evo as he,lpclib
    from evolib import evops,HO
    from build_sprites import ATTF
    lpclib.USED.clear();S=he.E[n];att=S['att'];c={};cell=[];ck={};fr=[];fk={};hf=[];DI={'s':0,'e':1,'n':2};sz=[]
    def add(an,d,i):
        ops=[]
        for f,h in evops(S,c,an,d,i):
            bb=f.getbbox();q=f.crop(bb);a=np.array(q);a[a[...,3]==0]=0;q=Image.fromarray(a);k=(q.tobytes(),q.size)
            if k not in ck: ck[k]=len(cell);cell.append(q)
            ops.append((ck[k],int(h),bb[0]-AX,bb[1]-AY))
        k=tuple(ops)
        if k not in fk: fk[k]=len(fr);fr.append(ops);hf.append([DI[d],*HO[an][d][i]])
        return fk[k]
    A={'w':[],'t':[]}
    for d in 'sen':
        A['w'].append([add('walk',d,i) for i in range(9)]);A['t'].append([add(att,d,i) for i in ATTF[att]])
    A['d']=[add('hurt','s',i) for i in range(6)]
    # parts that always go together become one
    while True:
        cnt={};pr={}
        for f in fr:
            for a in f: cnt[a[0]]=cnt.get(a[0],0)+1
            for a,b in zip(f,f[1:]): k=(a[0],b[0],a[1],b[1],b[2]-a[2],b[3]-a[3]);pr[k]=pr.get(k,0)+1
        k=next((k for k,v in pr.items() if k[0]!=k[1] and k[2]==k[3] and v==cnt[k[0]]==cnt[k[1]]),None)
        if not k: break
        a,b,h,_,dx,dy=k;p,q=cell[a],cell[b];x0,y0=min(0,dx),min(0,dy);m=Image.new('RGBA',(max(p.size[0],dx+q.size[0])-x0,max(p.size[1],dy+q.size[1])-y0),(0,0,0,0));m.alpha_composite(p,(-x0,-y0));m.alpha_composite(q,(dx-x0,dy-y0));cell[a]=m
        for f in fr:
            for u in range(len(f)-1):
                if f[u][0]==a and f[u+1][0]==b: f[u]=(a,h,f[u][2]+x0,f[u][3]+y0);del f[u+1];break
    use=sorted({o[0] for f in fr for o in f});ix={u:i for i,u in enumerate(use)};cell=[cell[u] for u in use]
    im,pos=pack(cell);w=webp(im,110);r=[v for i,q in enumerate(cell) for v in (*pos[i],*q.size)];g=1 if S.get('aura') else 0
    # frame boxes and the layout of the finished sheet
    box=[]
    for f in fr:
        x0=min(o[2] for o in f)-g;y0=min(o[3] for o in f)-g;box.append((x0,y0,max(o[2]+cell[ix[o[0]]].size[0] for o in f)+g-x0,max(o[3]+cell[ix[o[0]]].size[1] for o in f)+g-y0))
    class Z: 
        def __init__(s,b): s.size=b[2:]
    order=sorted(range(len(box)),key=lambda i:-box[i][3]);W=int(min(1024,sum((b[2]+1)*(b[3]+1) for b in box)**.5*1.12));x=y=rh=0;ps={}
    for i in order:
        if x+box[i][2]>W:x=0;y+=rh+1;rh=0
        ps[i]=(x,y);x+=box[i][2]+1;rh=max(rh,box[i][3])
    F=[]
    for i,b in enumerate(box): F+=[*ps[i],b[2],b[3],b[0],b[1]]
    s0=A['w'][0][0];o=[[v for c_,h,x,yy in f for v in (ix[c_]*2+h,x-box[i][0],yy-box[i][1])] for i,f in enumerate(fr)]
    e=dict(h=-box[s0][1]-g,w=box[s0][2],A=A,F=F,W=W,H=y+rh,r=r,o=o,f=[v for t in hf for v in t])
    if g: e['g']=list(S['aura'])
    pickle.dump((e,w,sorted(lpclib.USED)),open(os.path.join(CD,n+'.pkl'),'wb'));return n,len(w),len(fr),len(cell),im.size,(W,y+rh)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    import heroes_evo,fx_evo
    os.makedirs(CD,exist_ok=True);t0=time.time();ask=sys.argv[1:];L=[n for n in heroes_evo.E if (not ask and not os.environ.get('SO_JUNTAR')) or n in ask]
    with ProcessPoolExecutor(2) as ex:
        for r in ex.map(build,L): print(*r,round(time.time()-t0),flush=True)
    I=[];D={};used=set()
    for n in heroes_evo.E:
        e,w,u=pickle.load(open(os.path.join(CD,n+'.pkl'),'rb'));D[n]=dict(p=len(I),**e);I.append(w);used|=set(u)
    im,meta=fx_evo.build();nf=len(I);I.append(webp(im,235));B=['data:image/webp;base64,'+base64.b64encode(w).decode() for w in I]
    J=lambda o:json.dumps(o,separators=(',',':'))
    js='''// Generated by art/build_evo.py: heroes of the 2nd and 3rd evolutions ('<cls>_<job>_2' and '_3') and the effect strips 'ev*'.
const SPRI2=%s;
const SPR2=%s;
const RBS2=%s;
// the parts of a hero are put together (in SIMG) the first time it is drawn; only the last 12 are kept. bare=true leaves out what is worn on the head
const EVQ=[];
function evoMk(d,bare,asa){const im=SIMG[d.pi];if(!im||!im.width)return null;const mk=()=>{const c=document.createElement('canvas');c.width=d.W;c.height=d.H;return c},c=mk(),g=c.getContext('2d'),R=d.r,F=d.F;g.imageSmoothingEnabled=false;
 d.o.forEach((l,f)=>{const X=F[f*6],Y=F[f*6+1];for(let i=0;i<l.length;i+=3){if(bare&&l[i]&1)continue;const q=(l[i]>>1)*4,w=asa&&asa(l[i]>>1,f,l[i+1]);if(w){const Hm=Math.min(w.height,F[f*6+3]-l[i+2]);g.drawImage(w,0,0,w.width,Hm,X+l[i+1],Y+l[i+2],w.width,Hm);continue}g.drawImage(im,R[q],R[q+1],R[q+2],R[q+3],X+l[i+1],Y+l[i+2],R[q+2],R[q+3])}});
 if(d.g){const t=mk(),s=t.getContext('2d');s.imageSmoothingEnabled=false;for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])s.drawImage(c,x,y);s.globalCompositeOperation='source-in';s.fillStyle='rgb('+d.g+')';s.fillRect(0,0,d.W,d.H);g.globalCompositeOperation='destination-over';g.globalAlpha=.43;g.drawImage(t,0,0)}
 return c}
{const o=SPRI.length;for(const u of SPRI2)SPRI.push(u);
 for(const k in SPR2){const d=SPR2[k],id='evo:'+k;d.pi=o+d.p;d.hp={f:d.f,q:0};d.bare=()=>evoMk(d,true);
  Object.defineProperty(d,'i',{get(){if(!SIMG[id]){const c=evoMk(d);if(c){SIMG[id]=c;EVQ.push(id);if(EVQ.length>12)delete SIMG[EVQ.shift()]}}return id}});SPR[k]=d}
 for(const k in RBS2){RBS2[k].si=o+%d;RBS[k]=RBS2[k]}}
'''%(J(B),J(D),J(meta),nf)
    open(os.path.join(HERE,'../src/sprites2.js'),'w').write(js);p=os.path.join(HERE,'lpc_used.json');old=set(json.load(open(p)));json.dump(sorted(old|used),open(p,'w'))
    print('js',len(js),'heroes',sum(len(b) for b in B[:-1]),'fx',len(B[-1]),'dados',len(J(D)),'pecas LPC novas',len(used-old),'t',round(time.time()-t0))
