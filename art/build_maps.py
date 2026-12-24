# Terrain tiles (auto-tiling by corners) and decorations for the 6 maps -> src/mapdata.js
import sys,os,io,json,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage
LR='/home/claude/ext/LPC-revised/';T=LR+'Terrain/';LO='/home/claude/ext/LiberatedPixelCup/tileset/original/';JG='/home/claude/ext/rpg-pixel-pack/';DC='/home/claude/ext/crawl-tiles/releases/Nov-2015/'
C={}
def im(p):
    if p not in C:C[p]=Image.open(p).convert('RGBA')
    return C[p]
def tile(p,x,y): return im(p).crop((x*32,y*32,x*32+32,y*32+32))
# ---------------- terrain ----------------
TILES=[];KEY={}
def addt(t):
    k=t.tobytes()
    if k not in KEY:KEY[k]=len(TILES);TILES.append(t)
    return KEY[k]
def over(a,b):
    r=a.copy();r.alpha_composite(b);return r
def auto(p,ox,oy,ix,iy,full):
    """corner mask: TL=1 TR=2 BL=4 BR=8 where this terrain is present"""
    g=lambda x,y:tile(p,x,y)
    m={8:g(ox,oy),12:g(ox+1,oy),4:g(ox+2,oy),10:g(ox,oy+1),5:g(ox+2,oy+1),2:g(ox,oy+2),3:g(ox+1,oy+2),1:g(ox+2,oy+2),7:g(ix,iy),11:g(ix+1,iy),13:g(ix,iy+1),14:g(ix+1,iy+1)}
    m[6]=over(m[2],m[4]);m[9]=over(m[1],m[8])
    return {'m':[-1]+[addt(m[k]) if k in m else -1 for k in range(1,15)]+[-1],'f':[addt(g(x,y)) for x,y in full]}
SETS={}
G6=[(3,1),(4,1),(5,1),(3,2),(4,2),(5,2)]
for nm,f in (('grama','summer'),('gramap','spring'),('gramao','autumn'),('neve','winter')):
    p=T+'terrain_%s.png'%f;SETS[nm]=auto(p,0,0,0,6,G6)
    SETS['agua_'+nm]=auto(p,0,10,0,13,[(12,16),(13,16),(12,17),(13,17),(1,11),(1,11)])
SETS['gelo']=auto(T+'terrain_winter_ice.png',0,10,0,13,[(12,16),(13,16),(12,17),(13,17),(1,11)])
D6=[(3,3),(4,3),(5,3),(3,4),(4,4),(5,4)]
SETS['terra']={'f':[addt(tile(T+'terrain_summer.png',x,y)) for x,y in D6]}
SETS['pedragelo']={'f':[addt(tile(T+'terrain_winter.png',x,y)) for x,y in D6]}
SETS['trilha']=auto(T+'terrain_summer.png',9,0,9,3,[(3,5),(4,5),(5,5)])
SETS['areia']={'f':[addt(tile(T+'terrain_summer.png',x,5)) for x in (3,4,5)]}
SETS['duna']=auto(T+'terrain_summer.png',9,5,9,8,[(3,6),(4,6),(5,6)])
SETS['oasis']=auto(T+'terrain_summer.png',0,20,3,20,[(1,21),(1,21),(12,16),(13,17)])
LV=LO+'Sharm/lava/';SETS['lava']=auto(LV+'lava.png',0,2,1,0,[(0,5),(1,5),(2,5)])
# volcanic rock: darker and lighter variants of the LPC lava rock
rk=[tile(LV+'lavarock.png',x,5) for x in (0,1,2)]
def tone(t,m,a=(0,0,0)):
    x=np.array(t).astype(np.float32);x[...,:3]=np.clip(x[...,:3]*m+np.array(a),0,255);return Image.fromarray(x.astype(np.uint8))
def soft(t,k):
    x=np.array(t).astype(np.float32);m=x[...,:3].reshape(-1,3).mean(0);x[...,:3]=m+(x[...,:3]-m)*k;return Image.fromarray(np.clip(x,0,255).astype(np.uint8))
SETS['rocha']={'f':[addt(tone(soft(q,.62),1.35,(30,14,14))) for t in rk for q in (t,t.transpose(Image.FLIP_LEFT_RIGHT),t.transpose(Image.FLIP_TOP_BOTTOM))]}
# crypt: studded stone floor + carpet
FT=LR+'Structure/Floor/Tile C.png'
SETS['laje']={'f':[addt(tile(FT,x,y)) for x,y in ((0,6),(1,6),(0,7),(1,7))]}
SETS['lajeb']={'f':[addt(tile(FT,x,y)) for x,y in ((2,6),(3,6),(2,7),(3,7))]}
GC=LR+'Structure/Floor/Geometric Carpet A.png'
SETS['praca']={'f':[addt(tile(FT,x,y)) for x,y in ((0,1),(1,1),(1,1),(0,1),(0,0),(1,0))]}
SETS['pracab']={'f':[addt(tile(FT,x,y)) for x,y in ((0,3),(1,3),(1,3),(0,3),(0,2),(1,2))]}
SETS['tapete']=auto(GC,2*7+1,4*3,2*7+4,4*3,[(2*7+2,4*3+1)])
# ---------------- decorations ----------------
DEC={}
def largest(a,keep=1,grow=1):
    A=np.array(a);al=A[...,3]>8
    if not al.any(): return a
    lab,n=ndimage.label(ndimage.binary_dilation(al,iterations=grow),structure=np.ones((3,3)))
    if n>keep:
        sz=ndimage.sum(al,lab,range(1,n+1));ok=np.argsort(sz)[::-1][:keep]+1;A[~np.isin(lab,ok)]=0
    r=Image.fromarray(A);return r.crop(r.getbbox())
def deco(name,p,box,keep=1,anim=1,grow=1,**meta):
    frs=[]
    if anim>1:
        w=(box[2]-box[0]);sub=[im(p).crop((box[0]+w*i,box[1],box[2]+w*i,box[3])) for i in range(anim)]
        u=None
        for s in sub:
            b=s.getbbox();u=b if u is None else (min(u[0],b[0]),min(u[1],b[1]),max(u[2],b[2]),max(u[3],b[3]))
        frs=[s.crop(u) for s in sub]
    else: frs=[largest(im(p).crop(box),keep,grow)]
    DEC[name]=dict(fr=frs,**meta)
def recol(im_,f): 
    a=np.array(im_).astype(np.float32);a[...,:3]=np.clip(f(a[...,:3]),0,255);return Image.fromarray(a.astype(np.uint8))
for s,(f,rows) in {'s':('summer','abc'),'p':('spring','abc'),'o':('autumn','abc'),'w':('winter','abc')}.items():
    p=T+'trees_%s.png'%f
    for r,y in enumerate((0,1,2)):
        if s=='w' and r: break
        a={0:(10,142),1:(142,256),2:(266,400)}[y]
        for k,x in enumerate((128,224,320,416)):
            if r==1 and k==3: box=(x,110,x+96,240)
            elif r==1 and k==2: box=(x,170,x+96,258)
            elif r==2 and k==3: box=(x,266,x+96,353)
            elif k==3: box=(x,10,x+96,97)
            else: box=(x,a[0],x+96,a[1])
            deco('t%s%d%d'%(s,r,k),p,box)
    for k,x in enumerate((128,224,320,416)): deco('t%sn%d'%(s,k),p,(x,(386,386,418,354)[k],x+96,(498,504,514,498)[k]))
    if s=='s': deco('seca',p,(0,268,96,400));deco('toco',p,(16,430,80,474))
for s,f in (('s','summer'),('p','spring'),('o','autumn'),('w','winter')):
    p=T+'plants_%s.png'%f
    deco('b%s0'%s,p,(0,0,32,32),grow=0);deco('b%s1'%s,p,(32,0,64,33),grow=0)
    if s!='w':
        for k in range(4): deco('l%s%d'%(s,k),p,(64+32*k,0,96+32*k,33),grow=0)
    for k,b in enumerate(((258,18,290,54),(290,18,322,54),(322,18,352,54),(352,0,384,54),(384,0,416,54),(416,0,446,54))): deco('g%s%d'%(s,k),p,b)
p=T+'plants_summer.png'
deco('cip0',p,(0,66,28,130),grow=0);deco('cip1',p,(30,66,64,130),grow=0);deco('sam0',p,(96,72,158,130));deco('sam1',p,(158,72,256,132))
deco('vit0',p,(384,70,416,92));deco('vit1',p,(416,70,448,92));deco('vit2',p,(384,134,416,156));deco('jun0',p,(452,66,480,92));deco('jun1',p,(480,66,510,92))
p=T+'flowers.png'
for k in range(9): deco('fl%d'%k,p,(k*32,0,k*32+32,33));deco('fm%d'%k,p,(k*32,34,k*32+32,66));deco('fs%d'%k,p,(k*32,98,k*32+32,122))
p=T+'mushrooms.png'
for k,(x,y) in enumerate(((96,0),(128,0),(160,0),(96,32),(128,32),(160,32),(96,64),(128,64),(160,64),(96,96),(128,96),(160,96),(0,96),(32,96),(64,96))): deco('cg%d'%k,p,(x,y,x+32,y+32))
def rocks(pref,path,oy):
    for k,b in enumerate(((0,0,64,94),(64,0,120,64),(122,0,190,62),(62,62,124,96),(128,66,160,97),(160,74,192,97),(0,94,62,128),(62,94,122,128),(126,96,162,128),(164,102,190,120))):
        deco('%s%d'%(pref,k),path,(b[0],b[1]+oy,b[2],b[3]+oy),grow=0)
rocks('rc',T+'Rocks, Grasslands.png',0);rocks('ra',T+'Rocks, Grasslands.png',128);rocks('rg',T+'Rocks, Grasslands.png',256);rocks('rv',T+'Rocks, Cliffs.png',0)
for k in range(10):  # obsidian: dark version of the cliff rocks
    f=DEC['rv%d'%k]['fr'][0];DEC['ro%d'%k]=dict(fr=[recol(f,lambda c:c.mean(-1,keepdims=True)*np.array([.5,.4,.46])+np.array([14,8,14]))])
P=JG+'environments/props/'
deco('poco',P+'well.png',(0,0,32,32));deco('palma',P+'tree_palm.png',(0,0,64,64));deco('salgueiro',P+'tree_willow.png',(0,0,64,64));deco('coggig',P+'mushroom_giant.png',(0,0,32,64))
deco('cacto',JG+'environments/tilesets/desert.png',(128,96,160,128),1)
A=JG+'animations/';deco('fogueira',A+'fire/campfire.png',(0,0,32,32),anim=6);deco('braseiro',A+'fire/brazier.png',(0,0,32,64),anim=4);deco('portal',A+'portals/portal_magic.png',(0,0,64,64),anim=8);deco('cristal',A+'props/crystal_glow.png',(0,0,32,32),anim=4)
deco('barril',LO+'Sharm/object/barrel.png',(0,0,32,48));deco('barris',LO+'Sharm/object/barrel.png',(64,0,128,64));deco('bau',LO+'Sharm/object/chests.png',(0,0,32,32));deco('bauab',LO+'Sharm/object/chests.png',(0,64,32,96))
deco('fonte',LR+'Structure/Misc/Fountain A.png',(0,0,64,96))
for k,x in enumerate((96,128,192,224)): deco('pil%d'%k,LR+'Structure/Pillars/Stone Pillar A.png',(x,(192,192,96,96)[k],x+32,(192,192,96,96)[k]+96))
S=DC+'dngn/statues/';AL=DC+'dngn/altars/'
for k,n in enumerate(('statue_angel','statue_dragon','statue_sword','statue_ancient_hero','statue_wraith','statue_demonic_bust','statue_cerebov','statue_princess')): deco('est%d'%k,S+n+'.png',(0,0,32,32),9)
for k in range(1,7): deco('col%d'%k,S+'crumbled_column_%d.png'%k,(0,0,32,32),9)
V=DC+'dngn/vaults/';deco('sarc',V+'sarcophagus_sealed.png',(0,0,32,32),9)
for n,f in (('al_forca','okawaru'),('al_ouro','gozag1'),('al_vida','elyvilon'),('al_tempo','cheibriados'),('al_escudo','zin'),('al_arcano','sif_muna')): deco(n,AL+f+'.png',(0,0,32,32),9)
# cactus keeps the sand background of the tileset: key it out
f=DEC['cacto']['fr'][0]
def key(name,p,box):
    a=np.array(im(p).crop(box)).astype(int);g=(a[...,1]>a[...,0]+6)|((a[...,:3].sum(-1)<150))
    lab,n=ndimage.label(g,structure=np.ones((3,3)));sz=ndimage.sum(g,lab,range(1,n+1));k=int(np.argmax(sz))+1;b=np.array(im(p).crop(box));b[lab!=k]=0;r=Image.fromarray(b);DEC[name]=dict(fr=[r.crop(r.getbbox())])
key('cacto',JG+'environments/tilesets/desert.png',(128,96,160,128))
# ---------------- village and landmarks ----------------
BD=JG+'buildings/'
for n,f in (('cs_fer','blacksmiths/blacksmith_timber'),('cs_loj','shops/shop_general'),('cs_poc','shops/shop_potion'),('cs_cha','shops/shop_bakery'),('cs_cel','farms/farm_stable'),('cs_ver','farms/farm_red_barn'),('cs_pou','inns/inn_tavern'),('cs_cas','castles/castle_royal'),('cs_tor','wizard_towers/tower_arcane'),('cs_ped','small_houses/house_small_stone'),('cs_cot','small_houses/house_small_cottage'),('cs_pal','small_houses/house_small_thatch'),
 ('cs_log','small_houses/house_small_log'),('cs_vil','large_houses/house_large_villa'),('tw_dru','wizard_towers/tower_druid'),('tw_esc','wizard_towers/tower_dark'),('tw_gel','wizard_towers/tower_frost'),('ca_des','castles/castle_desert'),('ca_gel','castles/castle_frost'),('ca_esc','castles/castle_dark')):
    b=im(BD+f+'.png');deco(n,BD+f+'.png',(0,0)+b.size,3)
def snowy(n,out):
    """green roof -> snow"""
    a=np.array(DEC[n]['fr'][0]).astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2];m=(g>r+8)&(g>b)&(a[...,3]>0);l=(.3*r+.59*g+.11*b)[...,None]/90
    c=np.array([150,178,214])+(np.array([250,253,255])-np.array([150,178,214]))*np.clip(l*1.15-.25,0,1);a[...,:3]=np.where(m[...,None],c,a[...,:3]);DEC[out]=dict(fr=[Image.fromarray(np.clip(a,0,255).astype(np.uint8))])
snowy('cs_log','cs_nev')
OB=LR+'Objects/';OF=OB+'Furniture/';OS=OB+'Small Items/'
deco('poste',OF+'Lighting, Outdoors.png',(0,0,32,96));deco('arvnat',OF+'Christmas Tree.png',(0,0,96,128),anim=2)
for k,b in enumerate(((0,0,30,30),(32,0,64,34),(64,0,84,32),(96,0,128,32),(0,32,30,62),(32,32,64,64),(96,32,128,64),(128,0,160,32))):deco('pres%d'%k,OS+'Presents.png',b)
for k,b in enumerate(((0,32,32,96),(32,32,64,96),(32,0,64,96),(64,0,96,96),(96,0,128,34),(128,0,160,34),(96,34,128,96),(128,34,160,96))):deco('vaso%d'%k,OF+'Planter.png',b)
deco('feno',OS+'Hay & Straw.png',(0,0,64,96));deco('feno2',OS+'Hay & Straw.png',(64,0,128,96));deco('barrig',OF+'Barrel.png',(0,0,32,64));deco('barrim',OF+'Barrel.png',(92,0,160,64))
deco('cocho',OF+'Trough.png',(192,192,256,256));deco('cesto',OS+'Baskets A.png',(64,0,96,32));deco('ossos',OS+'Skeletons A.png',(0,0,64,64),3);deco('esq',OS+'Skeletons A.png',(64,0,96,64))
deco('lenha',OS+'Lumber.png',(128,0,160,32));deco('lenha2',OS+'Lumber.png',(0,62,64,96));deco('banco',JG+'furniture/chairs/chair_bench.png',(0,0)+im(JG+'furniture/chairs/chair_bench.png').size);deco('r_pil',P+'pillar_ruin.png',(0,0,32,64));deco('r_est',P+'statue_ruin.png',(0,0,32,64));deco('chaf',P+'fountain.png',(0,0,64,64))
_c=im(OF+'Cauldron.png');_f=[_c.crop((0,32*k,32,32*k+32)) for k in range(1,5)];DEC['cald']=dict(fr=_f)
_c=im(OS+'Fire, Camp.png');_f=[_c.crop((32*k,32,32*k+32,64)) for k in range(4)];_u=None
for q in _f:
    b=q.getbbox();_u=b if _u is None else (min(_u[0],b[0]),min(_u[1],b[1]),max(_u[2],b[2]),max(_u[3],b[3]))
DEC['fogo2']=dict(fr=[q.crop(_u) for q in _f])
_c=im(LR+'Structure/Fences/Plain Fence A.png');DEC['cercah']=dict(fr=[(lambda q:q.crop(q.getbbox()))(_c.crop((0,96,96,128)))]);DEC['cercav']=dict(fr=[(lambda q:q.crop(q.getbbox()))(_c.crop((96,0,128,64)))])
# wooden bridge, walked from top to bottom: ends + repeated planks
_c=im(LR+'Structure/Bridges/Wood Bridge A - Rails.png').crop((0,96,96,176));_h=_c.size[1];_b=Image.new('RGBA',(96,176),(0,0,0,0));_b.paste(_c.crop((0,0,96,56)),(0,0));_b.paste(_c.crop((0,24,96,56)),(0,56));_b.paste(_c.crop((0,24,96,56)),(0,88));_b.paste(_c.crop((0,24,96,_h)),(0,120));DEC['ponte']=dict(fr=[_b.crop(_b.getbbox())])
# ---------------- pack ----------------
def packpng(ims,W):
    order=sorted(range(len(ims)),key=lambda i:-ims[i].size[1]);x=y=rh=0;pos={}
    for i in order:
        w,h=ims[i].size
        if x+w>W:x=0;y+=rh+1;rh=0
        pos[i]=(x,y);x+=w+1;rh=max(rh,h)
    A=Image.new('RGBA',(W,y+rh),(0,0,0,0))
    for i in order:A.paste(ims[i],pos[i])
    a=np.array(A);a[a[...,3]==0]=0;u,inv=np.unique(a.reshape(-1,4),axis=0,return_inverse=True)
    if len(u)<=256:
        q=Image.fromarray(inv.reshape(a.shape[:2]).astype(np.uint8),'P');pal=[];[pal.extend(int(v) for v in c[:3]) for c in u];q.putpalette(pal+[0]*(768-len(pal)));b=io.BytesIO();q.save(b,'PNG',optimize=True,transparency=bytes(int(c[3]) for c in u))
    else:
        b=io.BytesIO();Image.fromarray(a).save(b,'PNG',optimize=True)
    return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(),pos,A.size,len(b.getvalue()),len(u)
if __name__=='__main__':
    W=16;Tm=Image.new('RGBA',(W*32,((len(TILES)+W-1)//W)*32),(0,0,0,0))
    for i,t in enumerate(TILES):Tm.paste(t,((i%W)*32,(i//W)*32))
    ti,_,ts,tb,tc=packpng([Tm],W*32)
    ims=[];ref=[]
    for n,d in DEC.items():
        for k,f in enumerate(d['fr']): ref.append((n,k));ims.append(f)
    di,pos,ds,db,dc=packpng(ims,1024);D={}
    for i,(n,k) in enumerate(ref):
        w,h=ims[i].size;D.setdefault(n,[]).append([pos[i][0],pos[i][1],w,h])
    js='const TERI="%s";\nconst TERS=%s;\nconst DECI="%s";\nconst DECS=%s;\n'%(ti,json.dumps(SETS,separators=(',',':')),di,json.dumps(D,separators=(',',':')))
    open('../src/mapdata.js','w').write(js);print('tiles',len(TILES),ts,tb,'colors',tc,'| deco',len(D),ds,db,'colors',dc,'| js',len(js))
    # preview
    from PIL import ImageDraw
    O=Image.new('RGBA',(1100,2600),(96,130,96,255));dr=ImageDraw.Draw(O);x=y=0;rh=0
    for n,d in DEC.items():
        f=d['fr'][0];w=max(f.size[0],26)+6
        if x+w>1100:x=0;y+=rh+12;rh=0
        O.alpha_composite(f,(x,y+10));dr.text((x,y),n,fill=(255,255,0));x+=w;rh=max(rh,f.size[1])
    O.crop((0,0,1100,y+rh+12)).convert('RGB').save('/tmp/v/decoall.png');Image.alpha_composite(Image.new('RGBA',Tm.size,(255,0,255,255)),Tm).convert('RGB').save('/tmp/v/tiles.png')
