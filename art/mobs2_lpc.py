# Humanoid monsters and bosses of the six newer maps, made of LPC pieces.
from lpclib import *
from heroes_lpc import druidx
M2={}
def add(n,body,att,items,extra=None): M2[n]=(body,att,items,extra)
B='body'
RED=['#2b0b14','#5a1420','#8c1f26','#b8342c','#d85a3c','#ee8a58']
def ramp(*c): return list(c)
# ---- Costa dos Naufragios
add('pirata','male','slash',[('body_zombie','zombie'),('heads_zombie',),('hat_bandana_pirate','red'),('hat_bandana_pirate_skull','white'),('torso_clothes_shortsleeve','white'),('torso_clothes_vest_open','navy'),('legs_pantaloons','brown'),('feet_boots_fold','black'),('belt_sash','red'),('weapon_sword_saber','saber')])
add('bucaneiro','male','thrust',[(B,'bronze'),('heads_human_male',['bronze','brown']),('beards_medium','dark_brown'),('hat_tricorne','leather'),('torso_clothes_longsleeve','tan'),('torso_clothes_vest','maroon'),('legs_pantaloons','slate'),('feet_boots_fold','brown'),('belt_leather','black'),('facial_eyepatch_left','black'),('weapon_ranged_crossbow','crossbow')])
add('b_capitao','male','slash',[('body_skeleton',),('heads_skeleton',),('legs_pantaloons','black'),('feet_boots_fold','black'),('torso_clothes_longsleeve','white'),('torso_jacket_frock','maroon'),('torso_jacket_frock_buttons','gold'),('belt_sash','yellow'),('cape_tattered','black'),('shoulders_epaulets','gold'),('hat_bicorne_athwart_captain','black'),('hat_bicorne_athwart_captain_skull','white'),('weapon_sword_saber','saber')])
# ---- Vale das Cerejeiras
add('ninja','male','slash',[(B,'light'),('heads_human_male',['light','brown']),('facial_mask_plain','black'),('hat_hood_cloth','charcoal'),('torso_clothes_longsleeve2','charcoal'),('legs_pants','black'),('belt_sash','red'),('arms_bracers','iron'),('feet_shoes_basic','black'),('neck_scarf','red'),('weapon_sword_katana','katana')])
add('samurai','male','slash',[(B,'light'),('heads_human_male',['light','brown']),('facial_mask_plain','maroon'),('legs_widepants','navy'),('feet_sandals','brown'),('torso_armour_legion','copper'),('shoulders_legion','copper'),('arms_bracers','copper'),('belt_sash','yellow'),('hat_helmet_spangenhelm','iron'),('hat_accessory_horns_upward','gold'),('weapon_sword_katana','katana')])
add('kitsune','female','spellcast',[(B,'light'),('heads_human_female',['light','orange']),('eyebrows_thin','orange'),('hair_long_straight','orange'),('head_ears_wolf',['orange','white']),('tail_wolf_fluffy','orange'),('dress_kimono','red'),('dress_kimono_longsleeve','white'),('belt_obi','yellow'),('feet_sandals','brown')])
add('oni','muscular','slash',[(B,RED),('heads_orc_male',RED),('head_horns_backwards','gold'),('hair_mop','black'),('legs_shorts','yellow'),('belt_leather','brown'),('arms_bracers','gold'),('feet_sandals','brown'),('weapon_blunt_mace','mace')])
add('b_shogun','male','slash',[(B,'black'),('heads_skeleton',),('legs_widepants','black'),('feet_armour','gold'),('torso_armour_plate','copper'),('arms_armour','copper'),('shoulders_pauldrons','gold'),('belt_sash','red'),('cape_solid','red'),('hat_helmet_spangenhelm','iron'),('hat_accessory_horns_upward','gold'),('hat_accessory_crest','gold'),('weapon_sword_katana','katana')])
add('b_oni','muscular','slash',[(B,'blue'),('heads_orc_male','blue'),('head_horns_curled','gold'),('hair_mop','white'),('legs_shorts','yellow'),('belt_leather','brown'),('arms_bracers','gold'),('feet_sandals','brown'),('shoulders_pauldrons','gold'),('neck_necklace_beaded_large','red'),('weapon_blunt_waraxe','waraxe')])
# nine tails, painted here: each one is a chain of circles along a curve
def _tails(C,an,d,i):
    import math
    from PIL import ImageDraw
    k=C.size[0]//2;cx,cy=k+(0 if d!='e' else -5),k+17;ph=i*2*math.pi/8
    L=Image.new('RGBA',C.size,(0,0,0,0));D=ImageDraw.Draw(L)
    order=sorted(range(9),key=lambda q:-abs(q-4))
    for q in order:
        a=math.radians((-90+(q-4)*21) if d!='e' else (-172+(q)*13.5));ln=33 if d!='e' else 30;pts=[]
        for s in range(17):
            t=s/16;b=a+math.sin(ph+q*.8)*.16*t+(.42*(q-4)/4*t*t if d!='e' else -.5*t*t*(1-q/8)+.25*t*t)
            r=ln*t;x=cx+math.cos(b)*r;y=cy+math.sin(b)*r*.96;pts.append((x,y,(2.1+4.0*math.sin(min(1,t*1.12)*math.pi*.86))*(1 if t<.86 else (1-t)/.14*.8+.2),t))
        for x,y,r,t in pts: D.ellipse((round(x-r-1),round(y-r-1),round(x+r+1),round(y+r+1)),fill=(52,24,44,255))
        for x,y,r,t in pts: D.ellipse((round(x-r),round(y-r),round(x+r),round(y+r)),fill=(214,206,232,255) if t<.7 else (236,96,40,255))
        for x,y,r,t in pts:
            if r>1.6: D.ellipse((round(x-r*.7-1),round(y-r*.7-1),round(x+r*.35),round(y+r*.35)),fill=(255,252,255,255) if t<.7 else (255,168,64,255))
    if d=='n': C.alpha_composite(L)
    else:
        T=L.copy();T.alpha_composite(C);C.paste(T,(0,0))
add('s_raposa','female','spellcast',[(B,'light'),('heads_human_female',['light','red']),('eyebrows_thin','white'),('hair_xlong_wavy','white'),('head_ears_wolf',['white','rose']),('dress_kimono','white'),('dress_kimono_longsleeve','red'),('belt_obi','red'),('hat_formal_tiara','gold'),('feet_sandals','brown')],(200,_tails))
# ---- Pantano Sombrio
add('lanceiro','male','thrust',[(B,'dark_green'),('heads_lizard_male','dark_green'),('tail_lizard','dark_green'),('legs_skirts_legion','brown'),('shoulders_legion','bronze'),('arms_bracers','bronze'),('neck_necklace_beaded_large','white'),('weapon_polearm_spear','wood') if False else ('weapon_polearm_longspear','medium')])
add('bruxapant','female','thrust',[(B,'pale_green'),('heads_human_female_elderly',['pale_green','yellow']),('hair_long_messy','gray'),('head_nose_large','pale_green'),('legs_skirts_plain','forest'),('torso_clothes_longsleeve2','forest'),('shoulders_mantal','brown'),('belt_sash','brown'),('feet_boots_basic','brown',{'z':12}),('hat_magic_wizard','forest')],(200,druidx('garra','verde')))
add('b_bruxapant','female','thrust',[(B,'bright_green'),('heads_human_female_elderly',['bright_green','red']),('hair_xlong_wavy','white'),('head_nose_large','bright_green'),('legs_skirts_plain','purple'),('torso_clothes_longsleeve2','purple'),('shoulders_mantal','black'),('cape_tattered','black'),('belt_sash','yellow'),('feet_boots_basic','black',{'z':12}),('hat_magic_wizard','black'),('neck_necklace_beaded_large','white')],(200,druidx('pena','goblin')))
# ---- Castelo Assombrado
add('armadura','male','slash',[(B,'black'),('legs_armour','steel'),('feet_armour','steel'),('torso_armour_plate','steel'),('arms_armour','steel'),('shoulders_pauldrons','steel'),('hat_helmet_close','steel'),('hat_accessory_plumage','purple'),('shield_heater_wood','walnut'),('weapon_sword_arming','iron')])
add('vampira','female','spellcast',[(B,'lavender'),('heads_human_female',['lavender','red']),('eyebrows_thin','black'),('hair_long_straight','black'),('dress_slit','maroon') if False else ('legs_skirts_plain','maroon'),('torso_clothes_longsleeve2','black'),('torso_clothes_corset','maroon'),('feet_shoes_basic','black'),('cape_solid','black'),('neck_jabot','white')])
add('necro','male','thrust',[('body_skeleton',),('heads_skeleton',),('legs_skirts_plain','navy'),('torso_clothes_longsleeve2','navy'),('belt_sash','purple'),('shoulders_mantal','purple'),('hat_hood_cloth','navy'),('weapon_magic_crystal','purple')])
add('b_morte','male','slash',[('body_skeleton',),('heads_skeleton',),('legs_armour','iron'),('feet_armour','iron'),('torso_armour_plate','iron'),('arms_armour','iron'),('shoulders_pauldrons','iron'),('cape_tattered','navy'),('hat_helmet_horned','iron'),('hat_accessory_plumage','blue'),('weapon_sword_glowsword','blue')])
add('b_condessa','female','spellcast',[(B,'lavender'),('heads_human_female',['lavender','red']),('eyebrows_thin','white'),('hair_princess','white'),('wings_bat','red'),('legs_skirts_plain','red'),('torso_clothes_longsleeve2','red'),('torso_clothes_corset','black'),('feet_boots_basic','black',{'z':12}),('cape_solid','black'),('hat_formal_tiara','gold'),('neck_jabot','white')])
# ---- Fortaleza de Engrenagens
add('automato','male','thrust',[(B,'black'),('legs_armour','brass'),('feet_armour','brass'),('torso_armour_plate','brass'),('arms_armour','brass'),('shoulders_pauldrons','copper'),('hat_helmet_greathelm','brass'),('hat_accessory_crest','copper'),('weapon_polearm_halberd','halberd')])
add('b_engenheiro','male','slash',[(B,'bright_green'),('heads_goblin','bright_green'),('hair_shorthawk','orange'),('facial_glasses_round','brass'),('legs_pants','brown'),('feet_boots_fold','brown'),('torso_clothes_longsleeve','tan'),('torso_aprons_apron','leather') if False else ('torso_armour_leather','brown') if False else ('torso_clothes_vest','leather'),('arms_gloves','brown'),('belt_leather','black'),('backpack_jetpack','bronze'),('weapon_blunt_mace','mace')])
# ---- Templo Celestial
add('anjo','male','thrust',[(B,'light'),('heads_human_male',['light','blue']),('eyebrows_thin','blonde'),('hair_curtains','blonde'),('wings_feathered','white'),('legs_skirts_legion','white'),('torso_armour_legion','gold'),('shoulders_legion','gold'),('arms_bracers','gold'),('feet_sandals','yellow'),('weapon_polearm_longspear','gold')])
add('valquiria','female','slash',[(B,'light'),('heads_human_female',['light','blue']),('eyebrows_thin','blonde'),('hair_long_tied','blonde'),('wings_feathered','white'),('legs_skirts_legion','sky'),('torso_armour_plate','silver'),('arms_armour','silver'),('feet_armour','silver'),('hat_helmet_barbarian','gold'),('hat_accessory_wings','silver'),('shield_round','gold') if False else ('shield_crusader','crusader') if False else ('belt_leather','brown'),('weapon_sword_arming','iron')])
add('b_arcanjo','male','slash',[(B,'light'),('heads_human_male',['light','yellow']),('eyebrows_thin','white'),('hair_long_straight','platinum'),('wings_feathered','gold'),('legs_armour','gold'),('feet_armour','gold'),('torso_armour_plate','gold'),('arms_armour','gold'),('shoulders_pauldrons','gold'),('cape_solid','white'),('weapon_sword_glowsword','blue')])
add('s_caido','male','slash',[(B,'lavender'),('heads_human_male',['lavender','red']),('eyebrows_thin','black'),('hair_long_messy','black'),('head_horns_curled','black'),('wings_feathered','black'),('legs_armour','iron'),('feet_armour','iron'),('torso_armour_plate','iron'),('arms_armour','iron'),('shoulders_pauldrons','iron'),('cape_tattered','maroon'),('weapon_sword_glowsword','red')])
