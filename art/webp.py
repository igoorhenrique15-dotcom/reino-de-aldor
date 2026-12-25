# Turns every PNG embedded in src/*.js into lossless WebP (same pixels, about half the size). Results are cached by content.
import re,base64,io,os,sys,hashlib,glob
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
CD=os.environ.get('WEBP_CACHE','/tmp/webpcache');os.makedirs(CD,exist_ok=True)
def conv(b64):
    b=base64.b64decode(b64);h=hashlib.sha1(b).hexdigest();p=os.path.join(CD,h)
    if os.path.exists(p): r=open(p,'rb').read()
    else:
        im=Image.open(io.BytesIO(b)).convert('RGBA');o=io.BytesIO();im.save(o,'WEBP',lossless=True,quality=75,method=4);r=o.getvalue()
        q=Image.open(io.BytesIO(r)).convert('RGBA');A=im.tobytes();B=q.tobytes()
        if A!=B:  # colour under fully transparent pixels does not matter
            import numpy as np
            a=np.frombuffer(A,np.uint8).reshape(-1,4);c=np.frombuffer(B,np.uint8).reshape(-1,4);m=a[:,3]>0;assert (a[m]==c[m]).all() and (c[~m][:,3]==0).all()
        open(p,'wb').write(r)
    return b64,(base64.b64encode(r).decode() if len(r)<len(b) else None)
if __name__=='__main__':
    root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/');tot=[0,0]
    for f in sorted(glob.glob(root+'*.js')):
        s=open(f).read();L=list(dict.fromkeys(re.findall(r'data:image/png;base64,([A-Za-z0-9+/=]+)',s)))
        if not L: continue
        with ProcessPoolExecutor(2) as ex: R=dict(ex.map(conv,L,chunksize=4))
        n0=len(s);s=re.sub(r'data:image/png;base64,([A-Za-z0-9+/=]+)',lambda m:'data:image/webp;base64,'+R[m.group(1)] if R[m.group(1)] else m.group(0),s);open(f,'w').write(s);tot[0]+=n0;tot[1]+=len(s);print(os.path.basename(f),n0,'->',len(s))
    print('total',tot)
