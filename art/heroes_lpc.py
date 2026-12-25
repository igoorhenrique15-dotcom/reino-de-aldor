# Outfits of the 8 classes (base look + 2 specialisations), made of LPC pieces.
from lpclib import *
from PIL import Image, ImageDraw
B='body';HM='heads_human_male';HE='heads_human_male_elderly';HG='heads_human_male_gaunt'
H={}
# ---------- lute for the bard, drawn here (no lute exists in the LPC set) ----------
def lute(ang,flip=False):
    im=Image.new('RGBA',(15,30),(0,0,0,0));d=ImageDraw.Draw(im)
    O=(38,18,18,255);A=(196,120,52,255);Bk=(232,164,84,255);D=(134,72,34,255);N=(92,52,34,255);S=(250,236,200,255)
    d.rectangle((6,1,8,16),fill=O);d.rectangle((7,2,7,16),fill=N)
    d.rectangle((5,0,9,3),fill=O);d.point([(6,1),(8,1),(6,2),(8,2)],fill=S)
    d.ellipse((1,14,13,29),fill=O);d.ellipse((2,15,12,28),fill=A);d.ellipse((3,16,8,24),fill=Bk);d.arc((2,15,12,28),20,110,fill=D)
    d.ellipse((5,19,9,23),fill=O);d.rectangle((4,25,10,25),fill=D);d.line((7,4,7,25),fill=S)
    if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    return im.rotate(ang,Image.NEAREST,expand=True)
LUTE={'s':lute(62),'e':lute(-58),'n':lute(118)}
def bardx(C,anim,dr,i):
    if anim=='hurt':
        if i<3: im=LUTE['s'];C.alpha_composite(im,(96-im.size[0]//2,104-im.size[1]//2+i*2))
        return
    bob=[0,0,1,1,0,0,1,1,0][i%9] if anim=='walk' else [0,-1,0,-1,0,-1,0][i%7]
    im=LUTE[dr]
    off={'s':(1,9),'e':(6,9),'n':(-1,8)}[dr]
    C.alpha_composite(im,(96+off[0]-im.size[0]//2,96+off[1]-im.size[1]//2+bob))
# name: (body, attack animation, items, extra=(z,func))
def add(n,body,att,items,extra=None): H[n]=(body,att,items,extra)
# GUERREIRO
add('guerreiro','male','slash',[(B,'light'),(HM,['light','brown']),('hair_spiked','redhead'),('eyebrows_thin','redhead'),
 ('legs_pants','charcoal'),('feet_armour','iron'),('torso_armour_legion','iron'),('arms_bracers','bronze'),
 ('shoulders_pauldrons','iron'),('cape_solid','red'),('hat_headband_tied','red'),('weapon_sword_longsword','longsword')])
add('guerreiro_lorde','male','slash',[(B,'light'),(HM,['light','brown']),('hair_spiked','redhead'),('eyebrows_thin','redhead'),
 ('legs_armour','gold'),('feet_armour','gold'),('torso_armour_plate','gold'),('arms_armour','gold'),
 ('shoulders_legion','gold'),('cape_solid','maroon'),('hat_formal_crown','gold'),('weapon_sword_longsword','longsword')])
add('guerreiro_berserker','male','slash',[(B,'light'),(HM,['light','red']),('hair_spiked','redhead'),('eyebrows_thin','redhead'),('beards_winter','redhead'),
 ('legs_pants','walnut'),('feet_boots_fold','brown'),('arms_bracers','iron'),('belt_leather','brown'),('shoulders_mantal','walnut'),
 ('cape_tattered','brown'),('hat_helmet_barbarian_viking','iron'),('weapon_blunt_waraxe','waraxe')])
# PALADINO
pal=[(B,'light'),(HM,['light','blue']),('hair_page','blonde'),('eyebrows_thick','blonde')]
add('paladino','male','slash',pal+[('legs_armour','silver'),('feet_armour','gold'),('torso_armour_plate','silver'),('arms_armour','silver'),('shoulders_pauldrons','gold'),
 ('cape_solid','blue'),('hat_accessory_wings','gold'),('shield_heater_revised_paint','white'),('shield_heater_revised_pattern_cross','blue'),('shield_heater_revised_trim','gold'),('weapon_blunt_mace','mace')])
add('paladino_cruzado','male','slash',pal+[('legs_armour','silver'),('feet_armour','silver'),('torso_armour_plate','silver'),('torso_jacket_tabard','white'),('arms_armour','gold'),('shoulders_pauldrons','gold'),
 ('cape_solid','white'),('hat_helmet_greathelm','silver'),('hat_accessory_wings','gold'),('shield_heater_revised_paint','white'),('shield_heater_revised_pattern_cross','red'),('shield_heater_revised_trim','gold'),('weapon_blunt_mace','mace')])
add('paladino_templario','male','slash',pal+[('legs_armour','gold'),('feet_armour','gold'),('torso_armour_plate','gold'),('arms_armour','gold'),('shoulders_legion','gold'),
 ('cape_solid','navy'),('hat_helmet_maximus','gold'),('hat_accessory_plumage','blue'),('shield_heater_revised_paint','navy'),('shield_heater_revised_pattern_cross','yellow'),('shield_heater_revised_trim','gold'),('weapon_sword_arming','gold')])
# SACERDOTE
sac=[(B,'light'),(HM,['light','green']),('hair_parted','light_brown'),('eyebrows_thin','light_brown')]
add('sacerdote','male','thrust',sac+[('legs_skirts_plain','white'),('feet_boots_basic','yellow',{'z':12}),('torso_clothes_longsleeve2','white'),('belt_sash','yellow'),('shoulders_mantal','white'),
 ('cape_solid','white'),('neck_amulet_cross','gold'),('hat_formal_tiara','gold'),('weapon_magic_loop','gold')])
add('sacerdote_arcebispo','male','thrust',sac+[('wings_feathered','white'),('legs_skirts_plain','yellow'),('feet_boots_basic','yellow',{'z':12}),('torso_clothes_longsleeve2','white'),('belt_sash','yellow'),('shoulders_mantal','yellow'),
 ('neck_amulet_cross','gold'),('hat_formal_crown','gold'),('weapon_magic_loop','gold')])
add('sacerdote_exorcista','male','thrust',[(B,'light'),(HM,['light','red']),('hair_parted','platinum'),('eyebrows_thin','platinum'),('legs_skirts_plain','black'),('feet_boots_basic','black',{'z':12}),('torso_clothes_longsleeve2','black'),('belt_sash','red'),('shoulders_mantal','black'),
 ('cape_tattered','maroon'),('neck_amulet_cross','silver'),('hat_cap_cavalier','black'),('weapon_magic_loop','silver')])
# ---------- druid staffs, drawn here: a tall straight staff held upright (the LPC gnarled staff looks like a bow from the side) ----------
import math
import numpy as np
from functools import lru_cache
def staff(kind):
    """upright staff on a 97x97 canvas, the hand holds it at the centre"""
    im=Image.new('RGBA',(97,97),(0,0,0,0));d=ImageDraw.Draw(im);O=(30,18,20,255)
    W=dict(folha=[(74,42,26),(122,76,42),(170,116,66)],garra=[(48,28,24),(88,54,38),(132,86,54)],pena=[(110,78,48),(168,124,76),(220,182,122)])[kind]
    W=[c+(255,) for c in W];x=48;top,bot=22,67
    for y in range(top,bot+1):
        s=(1 if (y//5)%2 else 0) if y<62 else 0
        d.rectangle((x-2+0,y,x+2,y),fill=O);d.point((x-1,y),fill=W[2 if (y+s)%5 else 1]);d.point((x,y),fill=W[1]);d.point((x+1,y),fill=W[0])
    d.rectangle((x-1,bot+1,x+1,bot+1),fill=O)
    for y in (36,37,58): d.rectangle((x-1,y,x+1,y),fill=W[0])
    def orb(cx,cy,c):
        d.ellipse((cx-5,cy-5,cx+5,cy+5),fill=O);d.ellipse((cx-4,cy-4,cx+4,cy+4),fill=c[0]);d.ellipse((cx-3,cy-4,cx+2,cy+1),fill=c[1]);d.rectangle((cx-2,cy-3,cx-1,cy-2),fill=c[2])
    def path(p,w,c):
        d.line(p,fill=O,width=w+2)
        for q in (p[0],p[-1]): d.ellipse((q[0]-w/2-.5,q[1]-w/2-.5,q[0]+w/2+.5,q[1]+w/2+.5),fill=O)
        d.line(p,fill=c,width=w)
    if kind=='folha':
        path([(48,24),(43,20),(41,14),(43,9)],2,W[1]);path([(48,24),(53,20),(55,14),(53,9)],2,W[2]);orb(48,14,[(34,150,60,255),(96,226,96,255),(236,255,210,255)])
        for s,y,z in ((1,0,1),(1,7,.8),(-1,4,.55)):
            P=[(48+s*3*z,27+y),(48+s*8*z,23+y),(48+s*13*z,25+y),(48+s*8*z,29+y)];d.polygon(P,fill=O);Q=[(48+s*4*z,27+y),(48+s*8*z,24+y),(48+s*11*z,25+y),(48+s*8*z,28+y)];d.polygon(Q,fill=(58,150,58,255));d.line([(48+s*4*z,26+y),(48+s*10*z,25+y)],fill=(150,226,96,255))
    elif kind=='garra':
        for s in (-1,1):
            path([(48,25),(48+s*7,20),(48+s*9,12),(48+s*7,6)],2,(214,186,140,255));path([(48+s*8,16),(48+s*13,12)],1,(214,186,140,255));path([(48+s*7,20),(48+s*12,20)],1,(184,150,108,255))
        orb(48,16,[(190,96,20,255),(255,180,60,255),(255,248,210,255)])
    else:
        d.ellipse((41,7,55,20),fill=O);d.ellipse((42,8,54,19),fill=(232,224,204,255));d.ellipse((43,8,50,14),fill=(255,252,240,255));d.rectangle((45,18,51,23),fill=O);d.rectangle((46,18,50,22),fill=(214,204,180,255))
        for q in (45,50): d.rectangle((q-1,12,q+1,15),fill=O);d.point((q,13),fill=(110,236,255,255));d.point((q,14),fill=(110,236,255,255))
        for s,c in ((1,(60,170,214,255)),):
            for q in range(3): P=[(48+s*2,24+q*4),(48+s*9,25+q*4),(48+s*13,31+q*4),(48+s*6,29+q*4)];d.polygon(P,fill=O);Q=[(48+s*3,25+q*4),(48+s*8,26+q*4),(48+s*11,30+q*4),(48+s*6,28+q*4)];d.polygon(Q,fill=(c,(240,232,214,255),(214,60,54,255))[q])
    return im
@lru_cache(None)
def staffrot(kind,ang):
    from dcss import rotate
    return Image.fromarray(rotate(np.array(staff(kind)),ang))
_SL={}
@lru_cache(None)
def grip(an,d,i):
    """hand position and direction of the plain LPC staff in this frame"""
    if an not in _SL:_SL[an]=layers('male',[('weapon_magic_simple','simple')],an)
    a=np.array(frame(_SL[an],an,d,i));m=a[...,3]>0
    if m.sum()<12: return None
    ys,xs=np.where(m);b=m&(a[...,2].astype(int)>a[...,0].astype(int)+20);by,bx=np.where(b) if b.any() else (ys[:1],xs[:1]);h=(bx.mean(),by.mean());k=np.argmax((xs-h[0])**2+(ys-h[1])**2);t=(xs[k],ys[k]);return h,t
SKIN={'amber':[(226,150,96),(250,200,146),(150,84,52)],'bronze':[(150,92,60),(196,130,86),(96,52,40)],'verde':[(116,160,96),(160,200,130),(62,96,60)],'goblin':[(91,143,17),(140,190,50),(37,94,29)]}
def druidx(kind,skin='amber'):
    def f(C,an,d,i):
        g=grip(an,d,i)
        if an=='hurt' and i>2 or g is None: return
        (hx,hy),(tx,ty)=g;k=.52 if an!='thrust' else .5;gx=hx+(tx-hx)*k;gy=hy+(ty-hy)*k
        if an=='thrust': ang=math.degrees(math.atan2(-(hy-ty),hx-tx))-90
        else: ang={'s':0,'e':-9,'n':0}[d]+(4*math.sin(i*math.pi/4) if d=='e' else 0);gy=max(gy,104);gx={'s':gx+3,'e':96+12+1.6*math.sin(i*math.pi/4),'n':gx+1}[d]
        im=staffrot(kind,round(ang/3)*3);L=Image.new('RGBA',C.size,(0,0,0,0));L.paste(im,(round(gx)-48,round(gy)-48),im)
        if d=='n': T=L.copy();T.alpha_composite(C);C.paste(T,(0,0))
        else:
            C.alpha_composite(L)
            if an!='hurt':
                D=ImageDraw.Draw(C);x,y=round(gx),round(gy);S=[c+(255,) for c in SKIN[skin]]
                for (qx,qy) in (((x,y),) if an!='thrust' else ((x,y),(round(gx+(hx-gx)*.42),round(gy+(hy-gy)*.42)))): D.rectangle((qx-3,qy-2,qx+3,qy+2),fill=(38,20,22,255));D.rectangle((qx-2,qy-2,qx+2,qy+2),fill=S[0]);D.rectangle((qx-2,qy-2,qx+1,qy-1),fill=S[1]);D.point((qx+2,qy+2),fill=S[2])
    return f
# DRUIDA
dru=[(B,'amber'),(HM,['amber','green']),('beards_beard','chestnut'),('hair_long_messy','chestnut'),('eyebrows_thick','chestnut')]
add('druida','male','thrust',dru+[('legs_pants','walnut'),('feet_sandals','brown'),('torso_clothes_longsleeve','forest'),('torso_armour_leather','leather'),('cape_tattered','green'),
 ('head_horns_backwards','brown'),('shoulders_mantal','green')],(200,druidx('folha')))
add('druida_guardiao','male','thrust',dru+[('legs_pants','walnut'),('feet_boots_fold','leather'),('torso_clothes_longsleeve','walnut'),('torso_armour_leather','brown'),('cape_solid','walnut'),
 ('head_ears_wolf','fur_brown'),('shoulders_mantal','walnut'),('hat_headband_thick','green'),('tail_wolf_fluffy','brown')],(200,druidx('garra')))
add('druida_xama','male','thrust',[(B,'bronze'),(HM,['bronze','blue']),('hair_dreadlocks_long','raven'),('eyebrows_thick','raven'),('legs_skirts_plain','teal'),('feet_sandals','brown',{'z':12}),('torso_clothes_longsleeve','teal'),('torso_armour_leather','leather'),('cape_tattered','bluegray'),
 ('head_horns_curled','white'),('shoulders_mantal','teal'),('neck_necklace_beaded_large','red')],(200,druidx('pena','bronze')))
# MAGO
mag=[(B,'light'),(HE,['light','blue']),('beards_winter','white'),('hair_long','white'),('eyebrows_thick','white')]
add('mago','male','thrust',mag+[('legs_skirts_plain','blue'),('feet_boots_basic','brown',{'z':12}),('torso_clothes_longsleeve','blue'),('belt_sash','yellow'),('cape_solid','navy'),
 ('hat_magic_wizard','blue'),('hat_magic_wizard_belt','yellow'),('weapon_magic_simple','simple'),('weapon_magic_crystal','blue')])
add('mago_feiticeiro','male','thrust',mag+[('legs_skirts_plain','red'),('feet_boots_basic','black',{'z':12}),('torso_clothes_longsleeve','red'),('belt_sash','orange'),('cape_solid','maroon'),
 ('hat_magic_wizard','red'),('hat_magic_wizard_belt','orange'),('weapon_magic_simple','simple'),('weapon_magic_crystal','red')])
add('mago_arcanista','male','thrust',mag+[('legs_skirts_plain','purple'),('feet_boots_basic','black',{'z':12}),('torso_clothes_longsleeve','purple'),('belt_sash','pink'),('cape_solid','lavender'),
 ('hat_magic_celestial','purple'),('hat_magic_celestial_moon','yellow'),('weapon_magic_simple','simple'),('weapon_magic_crystal','purple')])
# ARQUEIRO
arq=[(B,'light'),(HM,['light','green']),('head_ears_elven','light'),('eyebrows_thin','blonde')]
bow=[('quiver','quiver'),('weapon_ranged_bow_arrow','arrow')]
add('arqueiro','male','shoot',arq+[('hair_long_straight','blonde'),('legs_leggings','brown'),('feet_boots_fold','leather'),('torso_clothes_longsleeve','green'),('torso_armour_leather','leather'),('arms_bracers','bronze'),
 ('cape_solid','forest'),('hat_cap_leather','green'),('hat_cap_leather_feather','red'),('weapon_ranged_bow_recurve','light')]+bow)
add('arqueiro_cacador','male','shoot',arq+[('hair_long_straight','blonde'),('legs_leggings','charcoal'),('feet_boots_fold','brown'),('torso_clothes_longsleeve','maroon'),('torso_armour_leather','brown'),('arms_bracers','gold'),
 ('cape_tattered','brown'),('hat_cap_cavalier','leather'),('hat_cap_cavalier_feather','orange'),('weapon_ranged_bow_great','red')]+bow)
add('arqueiro_patrulheiro','male','shoot',arq+[('hair_long_straight','platinum'),('legs_leggings','forest'),('feet_boots_fold','forest'),('torso_clothes_longsleeve','teal'),('torso_armour_leather','forest'),('arms_bracers','silver'),
 ('cape_solid','teal'),('hat_hood_cloth','forest'),('weapon_ranged_bow_great','silver')]+bow)
# BARDO
brd=[(B,'light'),(HM,['light','purple']),('hair_curtains_long','strawberry'),('eyebrows_thin','strawberry')]
add('bardo','male','spellcast',brd+[('beards_french','strawberry'),('legs_hose','yellow'),('feet_boots_rim','brown'),('torso_clothes_longsleeve','white'),('torso_clothes_vest','rose'),('cape_solid','purple'),
 ('hat_cap_cavalier','purple'),('hat_cap_cavalier_feather','red'),('neck_scarf','yellow')],(135,bardx))
add('bardo_trovador','male','spellcast',brd+[('legs_hose','white'),('feet_boots_rim','blue'),('torso_clothes_longsleeve','white'),('torso_clothes_vest','blue'),('cape_solid','sky'),
 ('hat_tricorne','blue'),('hat_tricorne_captain_trim','yellow'),('neck_scarf','sky')],(135,bardx))
add('bardo_maestro','male','spellcast',brd+[('beards_french','strawberry'),('legs_hose','black'),('feet_boots_rim','black'),('torso_clothes_longsleeve','white'),('torso_clothes_vest','charcoal'),('cape_solid','red'),
 ('hat_formal_tophat','black'),('neck_scarf','red')],(135,bardx))
# BRUXO
add('bruxo','male','thrust',[(B,'lavender'),(HG,['lavender','red']),('hair_long_straight','black'),('eyebrows_thick','black'),
 ('legs_skirts_plain','black'),('feet_boots_basic','black',{'z':12}),('torso_clothes_longsleeve','purple'),('belt_sash','black'),('cape_tattered','black'),
 ('hat_hood_cloth','purple'),('shoulders_mantal','black'),('weapon_magic_s','iron')])
add('bruxo_necromante','male','slash',[(B,'pale_green'),(HG,['pale_green','green']),('hair_long_straight','white'),('eyebrows_thick','white'),
 ('legs_skirts_plain','charcoal'),('feet_boots_basic','black',{'z':12}),('torso_clothes_longsleeve','charcoal'),('belt_sash','green'),('cape_tattered','forest'),
 ('hat_hood_cloth','charcoal'),('shoulders_mantal','charcoal'),('weapon_polearm_scythe','scythe')])
add('bruxo_demonologista','male','thrust',[(B,'light'),(HG,['light','red']),('hair_long_straight','red'),('eyebrows_thick','red'),('wings_bat','red'),
 ('legs_skirts_plain','maroon'),('feet_boots_basic','black',{'z':12}),('torso_clothes_longsleeve','black'),('belt_sash','red'),
 ('head_horns_curled','black'),('shoulders_mantal','maroon'),('weapon_magic_s','gold')])
