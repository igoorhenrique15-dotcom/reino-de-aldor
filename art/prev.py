import sys;sys.path.insert(0,'.')
from lpclib import *
import heroes_lpc
def fr(defs,k,an,d,i):
    b,att,items,ex=(defs[k]+(None,))[:4]
    e=(ex[0],lambda C:ex[1](C,an,d,i)) if ex else None
    return frame(layers(b,items,an),an,d,i,e)
def grid(defs,keys,out,cols,sc=3,poses=(('walk','s',2),('walk','e',3),('att','e',.5),('walk','n',2)),crop=(50,52,142,140)):
    w,h=crop[2]-crop[0],crop[3]-crop[1];n=len(keys);np_=len(poses);rows=(n+cols-1)//cols
    O=Image.new('RGBA',(w*np_*cols,h*rows),(86,120,86,255))
    for q,k in enumerate(keys):
        for j,(an,d,i) in enumerate(poses):
            a=defs[k][1] if an=='att' else an
            ii=int(NFR[a]*i) if an=='att' else i
            O.alpha_composite(fr(defs,k,a,d,ii).crop(crop),(((q%cols)*np_+j)*w,(q//cols)*h))
    O=O.resize((int(O.size[0]*sc),int(O.size[1]*sc)),Image.NEAREST);O.convert('RGB').save(out);print(out,O.size)
if __name__=='__main__':
    ks=list(heroes_lpc.H)
    grid(heroes_lpc.H,ks[:12],'/tmp/v/g1.png',3,1.6);grid(heroes_lpc.H,ks[12:],'/tmp/v/g2.png',3,1.6)
