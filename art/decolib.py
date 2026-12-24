import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage
def comps(path,minpx=30,grow=1):
    im=Image.open(path).convert('RGBA');a=np.array(im)[...,3]>8
    b=ndimage.binary_dilation(a,iterations=grow) if grow else a
    lab,n=ndimage.label(b,structure=np.ones((3,3)));out=[]
    for i,sl in enumerate(ndimage.find_objects(lab)):
        m=(lab[sl]==i+1)&a[sl]
        if m.sum()<minpx: continue
        ys,xs=np.where(m);y0,x0=sl[0].start,sl[1].start;box=(x0+xs.min(),y0+ys.min(),x0+xs.max()+1,y0+ys.max()+1)
        c=np.array(im.crop(box));mm=m[ys.min():ys.max()+1,xs.min():xs.max()+1];c[~mm]=0;out.append((box,Image.fromarray(c)))
    out.sort(key=lambda t:(t[0][1]//24,t[0][0]))
    return out
def contact(paths,out,sc=2):
    allc=[(p,i,b,c) for p in paths for i,(b,c) in enumerate(comps(p))]
    x=y=rh=0;W=900;pos=[]
    for p,i,b,c in allc:
        w=max(c.size[0],18)+4
        if x+w>W:x=0;y+=rh+12;rh=0
        pos.append((x,y));x+=w;rh=max(rh,c.size[1])
    O=Image.new('RGBA',(W,y+rh+14),(110,140,110,255))
    for (x,y),(p,i,b,c) in zip(pos,allc):O.alpha_composite(c,(x,y+10))
    O=O.resize((W*sc,O.size[1]*sc),Image.NEAREST);d=ImageDraw.Draw(O)
    for (x,y),(p,i,b,c) in zip(pos,allc):d.text((x*sc,y*sc),str(i),fill=(255,255,0))
    O.convert('RGB').save(out);print(out,O.size,len(allc))
