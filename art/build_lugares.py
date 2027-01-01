# Monsters and bosses of the three hardest places (hospital, mall and the throne) -> src/lugdata.js
# People: LPC pieces. Creatures: Dungeon Crawl Stone Soup (CC0). Wheelchair, cart and presents: LPC Revised (OGA-BY 3.0).
# usage: python3 build_lugares.py [prev]
import sys,os,io,json,base64,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image,ImageDraw
import dcss
import build_sprites as S
from lpclib import *
from build_forma2 import Ent,junta,cor,tile,anima
from build_evo import webp
LR='/home/claude/ext/LPC-revised/Objects/'
B='body';L={}
def add(n,body,att,items,extra=None):
    # a piece with ready-made colours does not take a palette: ask for its white, that is cream, and cool it down below
    L[n]=(body,att,[(it[0],'white',dict(it[2] if len(it)>2 else {},frio=1)) if len(it)>1 and it[1] is WH and 'white' in (DEFS[it[0]].get('variants') or []) else it for it in items],extra)
def esfria(im):
    a=np.array(im).astype(float);l=(a[...,:3]@[.3,.59,.11]);R=np.array([[int(c[i:i+2],16) for i in(1,3,5)] for c in WH],float);X=np.clip((l-60)/(232-60),0,1)*(len(R)-1);i=np.minimum(X.astype(int),len(R)-2);f=(X-i)[...,None]
    a[...,:3]=R[i]*(1-f)+R[i+1]*f;return Image.fromarray(a.round().astype('uint8'),'RGBA')
_ly=S.layers
S.layers=lambda b,it,an:[(z,fs,esfria(im) if o.get('frio') else im,n,o) for z,fs,im,n,o in _ly(b,it,an)]
ZB=['#26302a','#3c4c3e','#5c6e58','#7f9076','#a3b096','#c4cdb2']
WH=['#465268','#7c889e','#b0bccc','#d8e2ec','#f2f8fc','#ffffff']
PO=['#6e6672','#9a909c','#c4bac2','#e2d9dc','#f4eeee','#ffffff']
PK=['#5a4038','#8c6a5c','#bc9a88','#dcc0ae','#f0dccc','#fff4ea']
def touca(C,an,d,i):
    """red cross on the veil"""
    if d=='n':return
    a=np.array(C);ys=np.where(a[...,3].max(1)>200)[0]
    if not len(ys):return
    y=ys.min()+(6 if d=='s' else 7);xs=np.where(a[y,:,3]>200)[0];x=int(round((xs.min()+xs.max())/2))+(5 if d=='e' else 0);r=[(0,0),(1,0),(-1,0),(0,1),(0,-1)]
    for dx,dy in r:a[y+dy,x+dx]=(214,30,44,255)
    C.paste(Image.fromarray(a),(0,0))
# ---- Hospital Abandonado
add('paciente','male','slash',[('body_zombie','zombie'),('heads_zombie',),('wound_brain',),('torso_clothes_robe','white') if False else ('torso_clothes_longsleeve2','sky'),('legs_skirts_plain','sky'),('torso_bandages','white') if False else ('wound_mouth',)])
add('enfermeira','female','spellcast',[(B,ZB),('heads_human_female',[ZB,'red']),('hair_bob','black'),('facial_mask_plain',WH),('legs_skirts_plain',WH),('feet_shoes_basic',WH),('torso_clothes_blouse',WH),('torso_aprons_apron',WH),('belt_sash','red'),('hat_hood_hijab',WH)],(400,touca))
add('residente','male','slash',[(B,'lavender'),('heads_human_male_gaunt',['lavender','red']),('hair_plain','black'),('facial_mask_plain','sky'),('legs_pants','teal'),('feet_shoes_basic','black'),('torso_clothes_shortsleeve','teal'),('torso_jacket_collared',WH),('arms_gloves','sky'),('weapon_sword_dagger','dagger')])
add('acougue','muscular','slash',[('body_zombie','zombie') if False else (B,ZB),('hat_hood_sack_cloth','tan'),('legs_pants','teal'),('feet_boots_basic','black'),('torso_aprons_apron_full',WH),('arms_gloves','red'),('weapon_blunt_waraxe','waraxe')])
add('b_enfermeira','female','thrust',[(B,ZB),('heads_human_female',[ZB,'red']),('hair_long_messy','black'),('facial_mask_plain',WH),('legs_skirts_plain',WH),('feet_shoes_basic','red'),('torso_clothes_blouse_longsleeve',WH),('torso_aprons_apron_full',WH),('arms_gloves','red'),('belt_sash','red'),('hat_hood_hijab',WH),('weapon_polearm_longspear','light')])
add('b_anestesista','male','spellcast',[(B,'lavender'),('heads_human_male',['lavender','yellow']),('facial_mask_plain','black'),('facial_glasses_round','silver'),('hat_hood_cloth','teal'),('legs_pants','teal'),('feet_shoes_basic','black'),('torso_clothes_longsleeve2','teal'),('torso_aprons_apron_full','sky'),('arms_gloves','sky'),('backpack_jetpack','steel')])
add('b_medico','male','slash',[(B,'lavender'),('heads_human_male_gaunt',['lavender','red']),('hair_bedhead',WH),('facial_mask_plain',WH),('facial_glasses_round','silver'),('legs_formal','black'),('feet_shoes_basic','black'),('torso_clothes_longsleeve_formal',WH),('torso_jacket_collared',WH),('torso_aprons_apron_full',WH),('arms_gloves','red'),('weapon_polearm_scythe','scythe') if False else ('weapon_sword_scimitar','scimitar')])
# ---- Shopping à Meia-Noite
add('manequim','female','slash',[(B,PO),('heads_human_female',[PO,PO]),('legs_skirts_plain','rose'),('torso_clothes_sleeveless','black'),('feet_shoes_basic','black')])
add('manequimh','male','slash',[(B,PO),('heads_human_male',[PO,PO]),('legs_shorts','navy'),('torso_clothes_tshirt','yellow'),('feet_shoes_basic','white')])
add('consumidor','male','slash',[('body_zombie','zombie'),('heads_zombie',),('hair_messy1','chestnut'),('legs_pants','blue'),('feet_shoes_basic','white'),('torso_clothes_tshirt','red'),('facial_glasses_sunglasses','black')])
add('seguranca','male','slash',[(B,'bronze'),('heads_human_male',['bronze','red']),('hat_formal_bowler','navy'),('facial_glasses_shades','black'),('legs_formal','black'),('feet_boots_basic','black'),('torso_clothes_longsleeve_formal','navy'),('neck_necktie','black'),('belt_leather','black'),('weapon_blunt_mace','mace')])
add('noiva','female','spellcast',[(B,PO),('heads_human_female',[PO,PO]),('legs_skirts_plain',WH),('torso_clothes_corset',WH),('torso_clothes_blouse_longsleeve',WH),('cape_solid',WH),('hat_hood_hijab',WH),('neck_necklace_beaded_large',WH)])
add('b_seguranca','muscular','slash',[(B,'bronze'),('heads_orc_male','bronze'),('hat_formal_bowler','navy'),('facial_glasses_shades','black'),('legs_formal','black'),('feet_boots_basic','black'),('torso_clothes_longsleeve','navy') if False else ('torso_clothes_vest','navy'),('arms_gloves','black'),('belt_leather','black'),('weapon_blunt_flail','flail')])
add('b_noiva','female','spellcast',[(B,PK),('heads_human_female',[PK,'red']),('hair_xlong_wavy',WH),('legs_skirts_plain',WH),('torso_clothes_blouse_longsleeve',WH),('torso_clothes_corset','pink'),('cape_tattered',WH),('hat_formal_tiara','silver'),('neck_necklace_beaded_large','red')])
add('b_gerente','male','thrust',[(B,'light'),('heads_human_male_plump',['light','red']),('hair_plain','black'),('facial_glasses_shades','black'),('legs_formal_striped','black'),('feet_shoes_basic','black'),('torso_clothes_longsleeve_formal','white'),('torso_jacket_collared','black'),('neck_necktie','red'),('hat_formal_tophat','black'),('weapon_polearm_cane','cane')])
def racha(C,an,d,i):
    """golden cracks of a mended doll"""
    import random
    a=np.array(C);ys,xs=np.where(a[...,3]>200)
    if not len(ys):return
    R=random.Random(11);y0,y1=ys.min(),ys.max();P=[(.16,.1,9),(.3,-.2,8),(.46,.15,11),(.62,-.1,9),(.24,.3,7),(.52,-.3,8)]
    w=xs.max()-xs.min();cx=(xs.max()+xs.min())/2
    for fy,fx,n in P:
        x=cx+fx*w*.6;y=y0+fy*(y1-y0)
        for k in range(n):
            X,Y=int(round(x)),int(round(y))
            if 0<=Y<a.shape[0] and 0<=X<a.shape[1] and a[Y,X,3]>200 and int(a[Y,X,:3].sum())>300:a[Y,X,:3]=(255,206,84) if k%3 else (214,150,40)
            x+=R.choice((-1,0,1,1));y+=1
    C.paste(Image.fromarray(a),(0,0))
add('s_manequim','female','slash',[(B,PO),('heads_human_female',[PO,PO]),('legs_skirts_plain','black'),('torso_clothes_corset','black'),('feet_shoes_basic','black'),('arms_gloves','black')],(400,racha))
def roda(n,im,tomb=10,bob=(0,1,0,1),**meta):
    """things on wheels: they shake while they move and tip over when they hit"""
    im=dcss.rim(im.crop(im.getbbox()));w,h=im.size;e=Ent(n);R=max(w,h)*2;W=[]
    def q(a,dy):
        o=Image.new('RGBA',(R*2,R*2),(0,0,0,0));r=im.rotate(a,Image.NEAREST,expand=True);o.paste(r,(R-r.size[0]//2,R-r.size[1]-dy),r);return e.add(o,R,R)
    W=[q(0,b) for b in bob];T=[q(a,2) for a in(tomb*.5,tomb,tomb,tomb*.5)];M=[q(a,0) for a in(20,45,80,90)]
    return junta(e,{'w':[W,W,W],'t':[T,T,T],'d':M},**meta)
def cut(f,b,fl=False):
    im=Image.open(LR+f).convert('RGBA').crop(b);return im.transpose(Image.FLIP_LEFT_RIGHT) if fl else im
def ap(i):return i.crop(i.getbbox())
def presente():
    p=ap(cut('Small Items/Presents.png',(32,32,64,64)));w,h=p.size;o=Image.new('RGBA',(w+4,h+10),(0,0,0,0));o.paste(p,(2,10),p);d=ImageDraw.Draw(o);c=w//2+2
    # eyes and teeth between the lid and the box
    y=10+int(h*.5);d.rectangle((4,y,w-1,y+5),fill=(30,10,24,255))
    for x in range(5,w-1,3):d.polygon([(x,y),(x+2,y),(x+1,y+2)],fill=(255,250,236,255));d.polygon([(x,y+5),(x+2,y+5),(x+1,y+3)],fill=(255,250,236,255))
    for s in(-1,1):d.ellipse((c+s*5-3,y-9,c+s*5+2,y-4),fill=(255,236,120,255));d.point((c+s*5,y-6),(150,20,30,255));d.point((c+s*5,y-7),(150,20,30,255))
    return o
def inteiro(n,lo=None):
    im=dcss.raw(n);im=dcss.unshadow(im,lo,10) if lo else im;a=np.array(im);a[...,3]=np.where(a[...,3]>=110,255,0);a[a[...,3]==0]=0;im=Image.fromarray(a);return im.crop(im.getbbox())
def doutor():
    """the doctor from the waist up, standing on what he made"""
    t=dcss.grow(cor(tile('tentacled_starspawn'),lambda h,s,v:(352,min(1,s*.78),min(1,v*1.1))),2);p=S.pose(L,'b_medico','walk','s',1);p=p.crop(p.getbbox());p=p.crop((0,0,p.size[0],int(p.size[1]*.66)));w=max(t.size[0],p.size[0]);o=Image.new('RGBA',(w,t.size[1]+18),(0,0,0,0))
    o.paste(t,((w-t.size[0])//2,18),t);o.paste(p,((w-p.size[0])//2,4),p);f=t.crop((0,26,t.size[0],t.size[1]));o.paste(f,((w-t.size[0])//2,44),f);return o.crop(o.getbbox())
G=lambda m:(lambda h,s,v:(h,s*m,v))
T=lambda h,s=.5,v=1:(lambda a,b,c:(h,max(b*.6,s*(1.1-c*.5)),min(1,c*v)))
D={}
# hospital
D['ratolab']=lambda:anima('ratolab',cor(tile('quokka'),lambda h,s,v:(345,.12+s*.1,min(1,v*1.5))),'quad')
D['cadeira']=lambda:roda('cadeira',cut('Moveable/Wheelchair, White.png',(0,96,48,146)))
D['rastejante']=lambda:anima('rastejante',cor(tile('crawling_corpse'),lambda h,s,v:(h,min(1,s*.9),min(1,v*1.05))),'quad',2)
D['massa']=lambda:anima('massa',dcss.grow(tile('macabre_mass'),1.5),'quad')
D['almap']=lambda:anima('almap',cor(tile('drowned_soul'),lambda h,s,v:(150,s*.6,min(1,v*1.1))),'ghost',1.5)
D['b_massa']=lambda:anima('b_massa',tile('necrophage'),'biped')
D['f2_medico']=lambda:anima('f2_medico',doutor(),'hydra')
D['s_paciente']=lambda:anima('s_paciente',cor(tile('ghoul'),lambda h,s,v:(170,s*.5+.1,min(1,v*1.3))),'biped')
# mall
D['carrinho']=lambda:roda('carrinho',cut('Moveable/Shopping Cart.png',(0,32,32,64)))
D['presente']=lambda:roda('presente',presente(),14,(0,2,4,2))
D['ursinho']=lambda:anima('ursinho',cor(tile('quokka'),lambda h,s,v:(26,min(1,s*.7+.3),min(1,v*.95))),'biped',1.5)
D['cameraz']=lambda:anima('cameraz',cor(tile('shining_eye'),lambda h,s,v:(215,s*.25,v) if 260<h<330 else (0,s,v)),'float',1.5)
D['palhacob']=lambda:anima('palhacob',tile('killer_klown_green'),'biped',1.5)
D['b_ursao']=lambda:anima('b_ursao',cor(tile('polar_bear'),lambda h,s,v:(330,.34,min(1,v*1.05))),'quad')
D['b_palhaco2']=lambda:anima('b_palhaco2',tile('killer_klown_yellow'),'biped')
D['f2_gerente']=lambda:anima('f2_gerente',tile('asmodeus'),'biped',1.5)
# throne
D['diabrete']=lambda:anima('diabrete',tile('iron_imp'),'biped',1.5)
D['diabov']=lambda:anima('diabov',tile('red_devil'),'biped',1.5)
D['fumaca']=lambda:anima('fumaca',tile('smoke_demon'),'ghost',1.5)
D['sugador']=lambda:anima('sugador',tile('neqoxec'),'biped',1.5)
D['eletrico']=lambda:anima('eletrico',tile('sixfirhy'),'quad',1.5)
D['devorador']=lambda:anima('devorador',cor(tile('soul_eater'),lambda h,s,v:(268,.35,min(1,v*1.5))),'ghost',1.5)
D['ferrugem']=lambda:anima('ferrugem',cor(tile('rust_devil'),lambda h,s,v:(18,min(1,s*.5+.45),min(1,v*1.7))),'biped',1.5)
D['atormentador']=lambda:anima('atormentador',tile('tormentor'),'biped',1.5)
D['ferainf']=lambda:anima('ferainf',tile('hell_beast'),'biped',1.5)
D['b_capitaofogo']=lambda:anima('b_capitaofogo',tile('balrug'),'biped')
D['b_guardiao']=lambda:anima('b_guardiao',tile('ynoxinul'),'winged')
D['b_raksha']=lambda:anima('b_raksha',tile('rakshasa'),'biped')
D['b_geryon']=lambda:anima('b_geryon',tile('geryon'),'snake')
D['b_ferro']=lambda:anima('b_ferro',inteiro('dispater',.8),'biped')
D['s_fim']=lambda:anima('s_fim',inteiro('ereshkigal'),'ghost')
if __name__=='__main__':
    O={};I=[];so=sys.argv[2].split(',') if len(sys.argv)>2 else None
    for k in D:
        if so and k not in so:continue
        d,w=D[k]();d['i']=len(I);O[k]=d;I.append(base64.b64encode(w).decode());print(k,d['w'],d['h'],len(w))
    for k in L:
        if so and k not in so:continue
        n0=len(S.IMGS);S.humanoid(L,k,False);b=webp(Image.open(io.BytesIO(base64.b64decode(S.IMGS[n0]))).convert('RGBA'));d=S.OUT[k];d['i']=len(I);O[k]=d;I.append(base64.b64encode(b).decode());print(k,d['w'],d['h'],len(b))
    print('total',sum(len(i) for i in I)*3//4)
    if len(sys.argv)>1 and sys.argv[1]=='prev':
        C=10;cw,ch=176,236;P=Image.new('RGBA',(C*cw,((len(O)+C-1)//C)*ch),(92,120,92,255));dr=ImageDraw.Draw(P)
        for j,k in enumerate(O):
            im=Image.open(io.BytesIO(base64.b64decode(I[j]))).convert('RGBA');d=O[k];x0,y0=j%C*cw,j//C*ch
            for q,(a,dd) in enumerate((('w',0),('t',0))):
                l=d['A'].get(a);f=(l[1 if d.get('side') else dd] or l[1])[2]*6;x,y,w,h=d['F'][f:f+4];c=im.crop((x,y,x+w,y+h));z=min(2,(cw/2)/w,(ch-20)/h);z=2 if z>=2 else max(1,int(z)) if z>=1 else z;c=c.resize((int(w*z),int(h*z)),0);P.alpha_composite(c,(int(x0+cw*(.25+.5*q)-c.size[0]/2),int(y0+ch-14-c.size[1])))
            dr.text((x0+3,y0+ch-12),k+' %dx%d'%(d['w'],d['h']),fill=(255,255,0))
        P.convert('RGB').save('/tmp/v/lug.png');print(P.size);sys.exit()
    open('../src/lugdata.js','w').write('// Generated by art/build_lugares.py\nconst LUGI='+json.dumps(['data:image/webp;base64,'+b for b in I])+';\nconst LUGS='+json.dumps(O,separators=(',',':'))+';\n');u=set(json.load(open('lpc_used.json')))|set(USED);json.dump(sorted(u),open('lpc_used.json','w'));print('js',os.path.getsize('../src/lugdata.js'))
