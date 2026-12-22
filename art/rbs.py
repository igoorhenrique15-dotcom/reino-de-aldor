# Build an atlas from the CC0 "Superpowers RPG Battle System" pack by Pixel-boy (Sparklin Labs)
import json,os,colorsys,base64,io
from PIL import Image
R='/home/claude/sparklinlabs/superpowers-asset-packs/rpg-battle-system/'
ENT={
 'h_espadachim':('char/warrior2/sprite-sheet-183-123.png',183,123,6,7,None),
 'h_espadachim_cavaleiro':('char/warrior2/sprite-sheet-183-123.png',183,123,6,7,0.6),
 'h_espadachim_paladino':('char/warrior2/sprite-sheet-b-183-123.png',183,123,6,7,None),
 'h_mago':('char/Wizard/sprite-sheet-161x106.png',161,106,6,11,None),
 'h_mago_feiticeiro':('char/Wizard/sprite-sheet-b-161x106.png',161,106,6,11,None),
 'h_mago_arcanista':('char/mage/sprite-sheet-151x100.png',151,100,4,6,None),
 'h_arqueiro':('char/bowman/sprite-sheet-b-158x173.png',158,173,8,10,None),
 'h_arqueiro_cacador':('char/bowman/sprite-sheet-158x173.png',158,173,8,10,None),
 'h_arqueiro_patrulheiro':('char/bowman/sprite-sheet-b-158x173.png',158,173,8,10,0.42),
 'h_novico':('char/mage/sprite-sheet-b-151x100.png',151,100,4,6,None),
 'h_novico_sacerdote':('char/mage/sprite-sheet-b-151x100.png',151,100,4,6,0.62),
 'h_novico_monge':('char/mage/sprite-sheet-b-151x100.png',151,100,4,6,0.45),
 'h_lanceiro':('char/warrior/sprite-sheet-240x104.png',240,104,5,7,None),
 'h_lanceiro_dragao':('char/warrior/sprite-sheet-b-240x104.png',240,104,5,7,None),
 'h_lanceiro_berserker':('char/warrior/sprite-sheet-240x104.png',240,104,5,7,0.5),
 'h_duelista':('char/paladin/sprite-sheet-249x100.png',249,100,6,10,None),
 'h_duelista_mestre':('char/paladin/sprite-sheet-b-249x100.png',249,100,6,10,None),
 'h_duelista_real':('char/paladin/sprite-sheet-249x100.png',249,100,6,10,0.13),
 'slime':('monster/slime/idle.gif',0,0,5,None,None),
 'bat':('monster/bat/idle.gif',0,0,5,None,None),
 'boar':('monster/boar/idle.gif',0,0,7,None,None),
 'dino':('monster/dino/idle.gif',0,0,4,None,None),
 'dragon':('monster/dragon/idle.gif',0,0,5,None,None),
 'ghost':('monster/ghost/idle.gif',0,0,6,None,None),
 'giant':('monster/giant/idle.gif',0,0,7,None,None),
 'mimic':('monster/mimic/idle.gif',0,0,7,None,None),
 'mushroom':('monster/mushroom/idle.gif',0,0,7,None,None),
 'reptile':('monster/reptile/idle.gif',0,0,5,None,None),
 'snake':('monster/snake/idle.gif',0,0,5,None,None),
}
FX={1:None,2:[0,1,3,4],3:None,4:None,5:None,6:None,7:[0,2,3,4,5,6],8:None,9:None,10:None,11:None,12:[0,2,3,4,5],13:None,14:None}
FACE={'slime':1,'bat':1,'boar':1,'dino':1,'dragon':1,'ghost':1,'giant':1,'mimic':-1,'mushroom':1,'reptile':1,'snake':1}
def hue_shift(im,dh):
    px=im.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            r,g,b,a=px[x,y]
            if a==0:continue
            h,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255)
            if s<.18:continue
            if .015<h<.105 and .5<l<.92 and s<.85:continue
            r2,g2,b2=colorsys.hls_to_rgb((h+dh)%1,l,s)
            px[x,y]=(round(r2*255),round(g2*255),round(b2*255),a)
    return im
frames=[];meta={}
for name,(f,w,h,n,cast,hs) in ENT.items():
    crops=[]
    if f.endswith('.gif'):
        G=Image.open(R+f);srcs=[]
        for i in range(min(n,G.n_frames)):
            G.seek(i);srcs.append(G.convert('RGBA'))
    else:
        A=Image.open(R+f).convert('RGBA');cols=A.size[0]//w
        idx=list(range(n))+([cast] if cast is not None else [])
        srcs=[A.crop(((i%cols)*w,(i//cols)*h,(i%cols+1)*w,(i//cols+1)*h)) for i in idx]
    for fr in srcs:
        if True:
            if hs: fr=hue_shift(fr,hs)
            bb=fr.getbbox();crops.append((fr,bb))
    f0,bb0=crops[0]
    # anchor: bottom of idle bbox; x = median of opaque pixels in the lowest 30% rows
    a=f0.split()[3].load();xs=[]
    y0=bb0[3]-max(3,int((bb0[3]-bb0[1])*.3))
    for y in range(y0,bb0[3]):
        for x in range(bb0[0],bb0[2]):
            if a[x,y]>100: xs.append(x)
    xs.sort();ax=xs[len(xs)//2] if xs else (bb0[0]+bb0[2])//2;ay=bb0[3]
    ent={'n':n,'c':(n if cast is not None else -1),'h':bb0[3]-bb0[1],'w':bb0[2]-bb0[0],'face':FACE.get(name,-1),'f':[]}
    for fr,bb in crops:
        im=fr.crop(bb);frames.append((name,len(ent['f']),im));ent['f'].append([0,0,im.size[0],im.size[1],bb[0]-ax,bb[1]-ay])
    meta[name]=ent
for k,keep in FX.items():
    Gf=Image.open(R+'fx/%d.gif'%k);n=Gf.n_frames;cw,ch=Gf.size;ent={'n':0,'c':-1,'h':ch,'w':cw,'face':1,'f':[]}
    for i in range(n):
        if keep is not None and i not in keep: continue
        Gf.seek(i);fr=Gf.convert('RGBA')
        from collections import Counter
        W_,H_=fr.size;pxa=fr.load();border=[pxa[x,0] for x in range(W_)]+[pxa[x,H_-1] for x in range(W_)]+[pxa[0,y] for y in range(H_)]+[pxa[W_-1,y] for y in range(H_)]
        bg=Counter(border).most_common(1)[0][0]
        if bg[3]>0:
            for y in range(H_):
                for x in range(W_):
                    if pxa[x,y]==bg: pxa[x,y]=(0,0,0,0)
        bb=fr.getbbox()
        if not bb: continue
        im=fr.crop(bb)
        # skip frames that are almost entirely black
        px=[p for p in im.getdata() if p[3]>0]
        if px and sum(p[0]+p[1]+p[2] for p in px)/len(px)<60: continue
        frames.append(('fx%d'%k,len(ent['f']),im));ent['f'].append([0,0,im.size[0],im.size[1],bb[0]-cw//2,bb[1]-ch//2])
    ent['n']=len(ent['f']);meta['fx%d'%k]=ent
XF={'xflame1':'western-fps-2d/fx/1.gif','xflame2':'western-fps-2d/fx/2.gif','xflame3':'western-fps-2d/fx/3.gif','xboom':'western-fps-2d/fx/explosion.gif',
 'xwave':'space-shooter/effects/explosion.gif','xring':'space-shooter/effects/1.gif','xspark':'space-shooter/effects/3.gif','xflash':'space-shooter/effects/4.gif',
 'xdiamond':'top-down-shooter/effects/2.gif','xburst':'top-down-shooter/effects/1.gif','xfire':'top-down-shooter/effects/3.gif','xbubble':'space-shooter/effects/shield-1.png'}
ROOT='/home/claude/sparklinlabs/superpowers-asset-packs/'
from collections import Counter
for name,path in XF.items():
    Gf=Image.open(ROOT+path);n=getattr(Gf,'n_frames',1);cw,ch=Gf.size;ent={'n':0,'c':-1,'h':ch,'w':cw,'face':1,'f':[]}
    for i in range(n):
        Gf.seek(i);fr=Gf.convert('RGBA');pxa=fr.load()
        border=[pxa[x,0] for x in range(cw)]+[pxa[x,ch-1] for x in range(cw)]+[pxa[0,y] for y in range(ch)]+[pxa[cw-1,y] for y in range(ch)]
        bg=Counter(border).most_common(1)[0][0]
        for y in range(ch):
            for x in range(cw):
                p=pxa[x,y]
                if p[3]==0: continue
                if (bg[3]>0 and p==bg) or (p[0]>200 and p[1]<80 and p[2]>200) or (abs(p[0]-0x5a)<30 and p[1]<60 and abs(p[2]-0x5a)<40 and path.startswith('space') and p==bg):
                    pxa[x,y]=(0,0,0,0)
        bb=fr.getbbox()
        if not bb: continue
        im=fr.crop(bb)
        if name=='xboom' and i==0: continue
        if name.startswith('xflame') or name=='xboom':
            op=[p for p in im.getdata() if p[3]>0]
            if op and sum(1 for p in op if min(p[:3])>225)/len(op)>.6: continue
        frames.append((name,len(ent['f']),im));ent['f'].append([0,0,im.size[0],im.size[1],bb[0]-cw//2,bb[1]-ch//2])
    ent['n']=len(ent['f']);meta[name]=ent
# shelf pack
frames.sort(key=lambda t:-t[2].size[1])
AW=2048;x=y=0;rowh=0;pos={}
for name,i,im in frames:
    if x+im.size[0]>AW: x=0;y+=rowh+1;rowh=0
    pos[(name,i)]=(x,y);x+=im.size[0]+1;rowh=max(rowh,im.size[1])
AH=y+rowh
atlas=Image.new('RGBA',(AW,AH),(0,0,0,0))
for name,i,im in frames:
    px_,py_=pos[(name,i)];atlas.paste(im,(px_,py_));meta[name]['f'][i][0]=px_;meta[name]['f'][i][1]=py_
os.makedirs('rbs',exist_ok=True)
atlas.save('rbs/atlas.png',optimize=True)
q=atlas.quantize(colors=255,method=Image.Quantize.FASTOCTREE) if False else None
ncol=len(atlas.getcolors(1<<22))
if ncol<=256:
    cols=[c for _,c in atlas.getcolors(1<<22)];idx={c:i for i,c in enumerate(cols)}
    q=Image.new('P',atlas.size);q.putdata([idx[c] for c in atlas.getdata()])
    pal=[];[pal.extend(c[:3]) for c in cols];q.putpalette(pal+[0]*(768-len(pal)))
    buf=io.BytesIO();q.save(buf,'PNG',optimize=True,transparency=bytes([c[3] for c in cols]))
    chk=Image.open(io.BytesIO(buf.getvalue())).convert('RGBA')
    from PIL import ImageChops
    assert ImageChops.difference(chk,atlas).getbbox() is None,'lossy'
else:
    buf=io.BytesIO();atlas.save(buf,'PNG',optimize=True)
raw=buf.getvalue();print('colors',ncol)
js='const RBS_IMG="data:image/png;base64,'+base64.b64encode(raw).decode()+'";\nconst RBS='+json.dumps(meta,separators=(',',':'))+';\n'
open('../src/rbsdata.js','w').write(js)
print('atlas',AW,AH,'png',len(raw),'js',len(js))
