# Townsfolk (front pose) -> src/npcs.js
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage
import build_sprites as S,npcs_lpc
from lpclib import *
for n,(b,a,it,ex) in npcs_lpc.N.items():
    f=frame(layers(b,it,'walk'),'walk','s',0);A=np.array(f);lab,k=ndimage.label(A[...,3]>0,structure=np.ones((3,3)));sz=ndimage.sum(A[...,3]>0,lab,range(1,k+1))
    for q in range(1,k+1):
        if sz[q-1]<12:A[lab==q]=0
    e=S.Ent(n);i=e.add(Image.fromarray(A),S.AX,S.AY);e.A={'w':[[i],[i],[i]]};print(n,e.fin())
js='const NPCI='+json.dumps(['data:image/png;base64,'+b for b in S.IMGS])+';\nconst NPCD='+json.dumps(S.OUT,separators=(',',':'))+';\n'
open('../src/npcs.js','w').write(js);u=set(json.load(open('lpc_used.json')))|set(USED);json.dump(sorted(u),open('lpc_used.json','w'));print('js',len(js))
