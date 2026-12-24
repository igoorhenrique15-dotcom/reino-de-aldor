# Turn the big "RPG Battle System" sprites (Pixel-boy / Sparklin Labs, CC0) into the same pixel density as the LPC art.
from PIL import Image, ImageFilter
import numpy as np
def pixelate(im,scale,colors=28,outline=True):
    """im: RGBA PIL. Area-average downscale, crisp alpha, small palette, dark outline."""
    a=np.asarray(im).astype(np.float32)/255
    al=a[...,3:4];pm=np.concatenate([a[...,:3]*al,al],2)
    h,w=pm.shape[:2];nw,nh=max(1,round(w*scale)),max(1,round(h*scale))
    import cv2
    r=cv2.resize(pm,(nw,nh),interpolation=cv2.INTER_AREA)
    if r.ndim==2:r=r[...,None]
    A=r[...,3];mask=A>.42
    rgb=np.where(A[...,None]>1e-4,r[...,:3]/np.maximum(A[...,None],1e-4),0)
    # local contrast
    bl=cv2.GaussianBlur(rgb,(0,0),1.1);rgb=np.clip(rgb+(rgb-bl)*.75,0,1)
    out=np.zeros((nh,nw,4),np.uint8);out[...,:3]=(rgb*255).round().astype(np.uint8);out[...,3]=np.where(mask,255,0)
    out[~mask]=0
    return Image.fromarray(out)
def quant(frames,colors):
    """shared palette over all frames"""
    px=[]
    for f in frames:
        a=np.asarray(f);px.append(a[a[...,3]>0][:,:3])
    P=np.concatenate(px);n=len(P);side=int(np.ceil(n**.5));buf=np.zeros((side*side,3),np.uint8);buf[:n]=P;buf[n:]=P[-1]
    pal=Image.fromarray(buf.reshape(side,side,3)).quantize(colors,method=Image.Quantize.MEDIANCUT,kmeans=2)
    out=[]
    for f in frames:
        a=np.asarray(f).copy();q=np.asarray(Image.fromarray(a[...,:3]).quantize(palette=pal,dither=Image.Dither.NONE).convert('RGB'))
        a[...,:3]=np.where(a[...,3:4]>0,q,0);out.append(Image.fromarray(a))
    return out
def outline(im,col=(26,16,28)):
    a=np.asarray(im);h,w=a.shape[:2];b=np.zeros((h+2,w+2,4),np.uint8);b[1:-1,1:-1]=a
    m=b[...,3]>0;n=np.zeros_like(m);n[1:]|=m[:-1];n[:-1]|=m[1:];n[:,1:]|=m[:,:-1];n[:,:-1]|=m[:,1:]
    e=n&~m;b[e]=(*col,255);return Image.fromarray(b)
