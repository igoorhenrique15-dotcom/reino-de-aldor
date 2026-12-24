import json,base64,io,sys
from PIL import Image
s=open('../src/sprites.js').read();a=s.index('=')+1;b=s.index(';\nconst SPR=');I=json.loads(s[a:b]);D=json.loads(s[b+len(';\nconst SPR='):].rstrip().rstrip(';'))
def strip(n,anim,d=None):
    e=D[n];im=Image.open(io.BytesIO(base64.b64decode(I[e['i']].split(',')[1]))).convert('RGBA');A=e['A'][anim];ix=A[d] if d is not None else A;out=[]
    for i in ix:
        x,y,w,h,ox,oy=e['F'][i*6:i*6+6];out.append((im.crop((x,y,x+w,y+h)),ox,oy))
    return out
def sheet(rows,out,cw=72,ch=80,sc=2,bg=(96,130,96)):
    W=max(len(r) for r in rows)*cw;O=Image.new('RGBA',(W,len(rows)*ch),bg+(255,))
    for y,r in enumerate(rows):
        for x,(f,ox,oy) in enumerate(r):
            px,py=x*cw+cw//2+ox,y*ch+ch-10+oy
            if px<0 or py<0:
                f=f.crop((max(0,-px),max(0,-py),f.size[0],f.size[1]));px=max(0,px);py=max(0,py)
            if f.size[0]>0 and f.size[1]>0: O.alpha_composite(f,(px,py))
    O.resize((W*sc,len(rows)*ch*sc),Image.NEAREST).convert('RGB').save(out);print(O.size)
if __name__=='__main__':
    rows=[]
    for n in ['golem','aranha','goblin','imp','lobo']:
        rows.append(strip(n,'w',1)+strip(n,'t',1)+strip(n,'d'))
    for n in ['gosma','cogumelo','javali','cobra']: rows.append(strip(n,'w',1)+strip(n,'t',1)+strip(n,'h'))
    sheet(rows,'/tmp/v/c1.png',72,74,1)
    rows=[strip(n,'w',0)+strip(n,'t',1)+strip(n,'d') for n in ['guerreiro','arqueiro','bruxo','bardo','orc','esqarq','demonio']]
    sheet(rows,'/tmp/v/c2.png',84,84,1)
