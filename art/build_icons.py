# Item icons: Dungeon Crawl Stone Soup tiles (CC0) + lutes drawn here -> src/icondata.js
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,colorsys
from PIL import Image,ImageDraw
from build_maps import packpng
D='/home/claude/ext/crawl-tiles/releases/Nov-2015/item/';W=D+'weapon/';A=D+'armour/';WA=W+'artefact/';AA=A+'artefact/';AM=D+'amulet/';ST=D+'staff/';R=D+'ring/';B=D+'book/'
def hue(im,dh,s=1,v=1):
    a=np.array(im.convert('RGBA')).astype(float)/255;o=a.copy()
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            if a[y,x,3]>0:
                h,l,sa=colorsys.rgb_to_hls(*a[y,x,:3]);o[y,x,:3]=colorsys.hls_to_rgb((h+dh)%1,min(1,l*v),min(1,sa*s))
    return Image.fromarray((o*255).round().astype(np.uint8))
def gold(im):
    a=np.array(im.convert('RGBA')).astype(float);l=a[...,:3].mean(-1)/255;c=np.stack([np.clip(40+l*330,0,255),np.clip(16+l*270,0,255),np.clip(l*130,0,255)],-1);a[...,:3]=c;return Image.fromarray(a.astype(np.uint8))
def lute(body,dark,light,gem):
    im=Image.new('RGBA',(32,32),(0,0,0,0));d=ImageDraw.Draw(im);O=(26,14,18,255)
    s=Image.new('RGBA',(17,36),(0,0,0,0));q=ImageDraw.Draw(s)
    q.rectangle((7,1,9,20),fill=O);q.rectangle((8,2,8,20),fill=dark);q.rectangle((5,0,11,4),fill=O);q.rectangle((6,1,10,3),fill=dark);q.point([(5,1),(11,1),(5,3),(11,3)],fill=(250,236,200,255))
    q.ellipse((1,16,15,34),fill=O);q.ellipse((2,17,14,33),fill=body);q.ellipse((3,18,9,28),fill=light);q.arc((2,17,14,33),10,110,fill=dark)
    q.ellipse((5,22,11,28),fill=O);q.ellipse((6,23,10,27),fill=gem);q.rectangle((5,30,11,30),fill=dark);q.line((8,4,8,30),fill=(250,236,200,255))
    r=s.rotate(-42,Image.NEAREST,expand=True);r=r.crop(r.getbbox())
    if r.size[0]>32 or r.size[1]>32:r=r.resize((min(32,r.size[0]),min(32,r.size[1])),Image.NEAREST)
    sh=np.array(r);m=sh[...,3]>0;sh[m]=(0,0,0,120);im.alpha_composite(Image.fromarray(sh).crop((0,0,30,30)),(2,2));im.alpha_composite(r,((32-r.size[0])//2-1,(32-r.size[1])//2-1));return im
o=lambda p:Image.open(p).convert('RGBA')
I={
 'espada':[W+'short_sword1.png',W+'long_sword1.png',W+'greatsword3.png',WA+'urand_flaming_death.png',WA+'urand_jihad.png'],
 'machado':[W+'hand_axe1.png',W+'hand_axe2.png',W+'hand_axe3.png',WA+'urand_axe_of_woe.png',WA+'spwpn_wrath_of_trog.png'],
 'maca':[W+'mace1.png',W+'mace2.png',W+'mace3.png',WA+'urand_undeadhunter.png',WA+'spwpn_mace_of_variability.png'],
 'cajado':[W+'quarterstaff.png',ST+'staff01.png',ST+'staff09.png',WA+'urand_elemental.png',WA+'spwpn_staff_of_olgreb.png'],
 'grimorio':[B+'leather.png',B+'metal_blue.png',B+'purple.png',B+'artefact/velvet.png',B+'book_of_the_dead.png'],
 'arco':[W+'ranged/shortbow1.png',W+'ranged/longbow1.png',W+'ranged/longbow3.png',WA+'urand_krishna.png',WA+'urand_storm_bow.png'],
 'adaga':[W+'dagger.png',W+'dagger3.png',WA+'urand_spriggans_knife.png',WA+'urand_knife_of_accuracy.png',WA+'urand_morg.png'],
 'foice':[W+'scythe1.png',W+'scythe2.png',W+'scythe3.png',WA+'spwpn_scythe_of_curses.png',WA+'urand_finisher.png'],
 'alaude':[lute((186,120,58,255),(110,64,34,255),(222,164,92,255),(60,30,24,255)),lute((150,74,48,255),(84,38,30,255),(200,112,74,255),(90,200,230,255)),lute((120,70,150,255),(62,34,92,255),(176,122,206,255),(255,210,90,255)),lute((214,160,50,255),(130,84,20,255),(255,222,120,255),(230,60,80,255)),lute((210,60,90,255),(110,20,50,255),(255,140,160,255),(140,255,230,255))],
 'escudo':[A+'shields/buckler1.png',A+'shields/shield1.png',A+'shields/shield3.png',A+'shields/large_shield3.png',AA+'urand_bullseye.png'],
 'elmo':[A+'headgear/helmet1.png',A+'headgear/helmet2.png',A+'headgear/helmet5.png',A+'headgear/helmet_ego3.png',A+'headgear/helmet_art1.png'],
 'chapeu':[A+'headgear/elven_leather_helm.png',A+'headgear/hat1.png',A+'headgear/hat2.png',A+'headgear/hat3.png',AA+'urand_pondering.png'],
 'cota':[A+'ring_mail1.png',A+'scale_mail1.png',A+'plate1.png',A+'gold_dragon_armour.png',AA+'urand_salamander.png'],
 'manto':[A+'robe1.png',A+'robe2.png',A+'robe_ego1.png',A+'robe_art2.png',AA+'urand_folly.png'],
 'couro':[A+'leather_armour1.png',A+'ring_mail2.png',A+'swamp_dragon_armour.png',A+'mottled_dragon_armour.png',A+'shadow_dragon_scale_mail.png'],
 'capa':[A+'cloak1_leather.png',A+'cloak2.png',A+'cloak3.png',A+'cloak4.png',AA+'urand_starlight.png'],
 'botas':[A+'boots1_brown.png',A+'boots2_jackboots.png',A+'boots3_stripe.png',A+'boots4_green.png',gold(o(A+'boots2_jackboots.png'))],
 'anel':[R+'tourmaline.png',R+'ruby.png',hue(o(R+'ruby.png'),.62),R+'artefact/urand_shadows.png',gold(o(R+'artefact/urand_octoring.png'))],
 'amuleto':[AM+'bone_gray.png',AM+'crystal_red.png',AM+'celtic_blue.png',AM+'stone3_magenta.png',AM+'artefact/urand_air.png'],
 'broche':[AM+'cameo_orange.png',AM+'eye_green.png',AM+'penta_orange.png',AM+'face1_gold.png',AM+'artefact/urand_brooch_of_shielding.png'],
 'x':[D+'gold/16.png',D+'potion/ruby.png',D+'misc/misc_crystal.png',D+'food/chunk.png',D+'misc/runes/rune_slime.png',D+'misc/misc_quad.png',D+'potion/golden.png',D+'misc/misc_phial.png'],
}
ims=[];ref=[]
for n,l in I.items():
    for k,f in enumerate(l): ims.append(f if isinstance(f,Image.Image) else o(f));ref.append((n,k))
uri,pos,size,b,c=packpng(ims,512);T={}
for i,(n,k) in enumerate(ref):T.setdefault(n,[]).append([*pos[i],*ims[i].size])
js='const ICI="%s";\nconst ICO=%s;\n'%(uri,json.dumps(T,separators=(',',':')));open('../src/icondata.js','w').write(js);print(len(ims),size,b,'colors',c,'js',len(js))
O=Image.new('RGBA',(5*40*4,((len(I)+3)//4)*40),(60,70,110,255))
for i,(n,k) in enumerate(ref):
    r=list(I).index(n)
    if k<5:O.alpha_composite(ims[i],((r%4)*200+k*40+4,(r//4)*40+4))
O.resize((O.size[0]*2,O.size[1]*2),Image.NEAREST).convert('RGB').save('/tmp/v/ico.png')
