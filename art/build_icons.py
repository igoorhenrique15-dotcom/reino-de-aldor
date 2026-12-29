# Item, skill and passive icons + small effect sprites: Dungeon Crawl Stone Soup tiles (CC0) + pieces drawn here -> src/icondata.js
import sys,os,json,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,colorsys
from PIL import Image,ImageDraw
from build_maps import packpng
DC='/home/claude/ext/crawl-tiles/releases/Nov-2015/';D=DC+'item/';W=D+'weapon/';A=D+'armour/';WA=W+'artefact/';AA=A+'artefact/';AM=D+'amulet/';ST=D+'staff/';R=D+'ring/';B=D+'book/';SP=DC+'gui/spells/';EF=DC+'effect/';MO=DC+'mon/'
N=Image.NEAREST
def hsl(im,f):
    a=np.array(im.convert('RGBA')).astype(float)/255;o=a.copy();C={}
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            if a[y,x,3]>0:
                k=tuple(a[y,x,:3])
                if k not in C:
                    h,l,s=colorsys.rgb_to_hls(*k);h,l,s=f(h,l,s);C[k]=colorsys.hls_to_rgb(h%1,min(1,max(0,l)),min(1,max(0,s)))
                o[y,x,:3]=C[k]
    return Image.fromarray((o*255).round().astype(np.uint8))
hue=lambda im,dh,s=1,v=1:hsl(im,lambda h,l,sa:(h+dh,l*v,sa*s))
seth=lambda im,h0,s=.9,v=1,mn=0:hsl(im,lambda h,l,sa:(h0,mn+l*v*(1-mn),max(sa,.25)*s if l<.97 else 0))   # one hue, keeps light
def gold(im):
    a=np.array(im.convert('RGBA')).astype(float);l=a[...,:3].mean(-1)/255;c=np.stack([np.clip(40+l*330,0,255),np.clip(16+l*270,0,255),np.clip(l*130,0,255)],-1);a[...,:3]=c;return Image.fromarray(a.astype(np.uint8))
def lute(body,dark,light,gem):
    im=Image.new('RGBA',(32,32),(0,0,0,0));O=(26,14,18,255);s=Image.new('RGBA',(17,36),(0,0,0,0));q=ImageDraw.Draw(s)
    q.rectangle((7,1,9,20),fill=O);q.rectangle((8,2,8,20),fill=dark);q.rectangle((5,0,11,4),fill=O);q.rectangle((6,1,10,3),fill=dark);q.point([(5,1),(11,1),(5,3),(11,3)],fill=(250,236,200,255))
    q.ellipse((1,16,15,34),fill=O);q.ellipse((2,17,14,33),fill=body);q.ellipse((3,18,9,28),fill=light);q.arc((2,17,14,33),10,110,fill=dark)
    q.ellipse((5,22,11,28),fill=O);q.ellipse((6,23,10,27),fill=gem);q.rectangle((5,30,11,30),fill=dark);q.line((8,4,8,30),fill=(250,236,200,255))
    r=s.rotate(-42,N,expand=True);r=r.crop(r.getbbox())
    if r.size[0]>32 or r.size[1]>32:r=r.resize((min(32,r.size[0]),min(32,r.size[1])),N)
    sh=np.array(r);m=sh[...,3]>0;sh[m]=(0,0,0,120);im.alpha_composite(Image.fromarray(sh).crop((0,0,30,30)),(2,2));im.alpha_composite(r,((32-r.size[0])//2-1,(32-r.size[1])//2-1));return im
o=lambda p:Image.open(p).convert('RGBA')
LUT=[lute((186,120,58,255),(110,64,34,255),(222,164,92,255),(60,30,24,255)),lute((150,74,48,255),(84,38,30,255),(200,112,74,255),(90,200,230,255)),lute((120,70,150,255),(62,34,92,255),(176,122,206,255),(255,210,90,255)),lute((214,160,50,255),(130,84,20,255),(255,222,120,255),(230,60,80,255)),lute((210,60,90,255),(110,20,50,255),(255,140,160,255),(140,255,230,255))]
I={
 'espada':[W+'short_sword1.png',W+'long_sword1.png',W+'greatsword3.png',WA+'urand_flaming_death.png',WA+'urand_jihad.png'],
 'machado':[W+'hand_axe1.png',W+'hand_axe2.png',W+'hand_axe3.png',WA+'urand_axe_of_woe.png',WA+'spwpn_wrath_of_trog.png'],
 'maca':[W+'mace1.png',W+'mace2.png',W+'mace3.png',WA+'urand_undeadhunter.png',WA+'spwpn_mace_of_variability.png'],
 'cajado':[W+'quarterstaff.png',ST+'staff01.png',ST+'staff09.png',WA+'urand_elemental.png',WA+'spwpn_staff_of_olgreb.png'],
 'grimorio':[B+'leather.png',B+'metal_blue.png',B+'purple.png',B+'artefact/velvet.png',B+'book_of_the_dead.png'],
 'arco':[W+'ranged/shortbow1.png',W+'ranged/longbow1.png',W+'ranged/longbow3.png',WA+'urand_krishna.png',WA+'urand_storm_bow.png'],
 'adaga':[W+'dagger.png',W+'dagger3.png',WA+'urand_spriggans_knife.png',WA+'urand_knife_of_accuracy.png',WA+'urand_morg.png'],
 'foice':[W+'scythe1.png',W+'scythe2.png',W+'scythe3.png',WA+'spwpn_scythe_of_curses.png',WA+'urand_finisher.png'],
 'alaude':LUT,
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
# ---------------- skill icons ----------------
def spell(p):
    """spell tiles are drawn on black inside a grey frame: cut the frame, turn black into transparency"""
    a=np.array(o(SP+p+'.png' if '/' in p and not p.startswith('/') else p)).astype(float)[3:29,3:29];m=a[...,:3].max(-1);al=np.clip(m*1.5,0,255);rgb=np.where(al[...,None]>0,a[...,:3]*255/np.maximum(al,1)[...,None],0)
    r=np.zeros((32,32,4),np.uint8);r[3:29,3:29,:3]=np.clip(rgb,0,255);r[3:29,3:29,3]=al;return Image.fromarray(r)
def put(*L):
    im=Image.new('RGBA',(32,32),(0,0,0,0))
    for l in L:
        l=l if isinstance(l,tuple) else (l,);t=l[0];x,y=l[1] if len(l)>1 else (0,0);k=l[2] if len(l)>2 else {}
        if k.get('rot'):t=t.rotate(k['rot'],N,expand=False)
        if k.get('flip'):t=t.transpose(Image.FLIP_LEFT_RIGHT)
        if k.get('s'):t=t.resize((max(1,round(t.size[0]*k['s'])),max(1,round(t.size[1]*k['s']))),N)
        if k.get('a'):
            q=np.array(t);q[...,3]=(q[...,3]*k['a']).astype(np.uint8);t=Image.fromarray(q)
        T=Image.new('RGBA',(32,32),(0,0,0,0));T.paste(t,(x,y));im.alpha_composite(T)
    return im
def trim(im): return im.crop(im.getbbox())
def noshadow(im):
    a=np.array(im);d=(a[...,:3].max(-1)<16)&(a[...,3]<230);a[d]=0;return Image.fromarray(a)
OL=(24,12,34,255)
def outl(a):
    m=a[...,3]>0;e=np.zeros_like(m);e[1:]|=m[:-1];e[:-1]|=m[1:];e[:,1:]|=m[:,:-1];e[:,:-1]|=m[:,1:];a[e&~m]=OL;return a
def clean(im,red=False):
    """in-world sprite: drop the black shadow/outline pixels and draw a thin outline again"""
    a=np.array(im.convert('RGBA'));a=np.pad(a,((1,1),(1,1),(0,0)));c=a[...,:3].astype(int);d=c.max(-1)<14
    if red:d|=(c[...,0]>c[...,1]*1.7+12)&(c[...,0]>c[...,2]*1.35)
    a[d|(a[...,3]<120)]=0
    from scipy import ndimage
    lab,n=ndimage.label(a[...,3]>0,structure=np.ones((3,3)))
    if n>1:
        sz=ndimage.sum(np.ones_like(lab),lab,range(1,n+1));keep=[i+1 for i in range(n) if sz[i]>=max(6,sz.max()*.12)];a[~np.isin(lab,keep)]=0
    return Image.fromarray(outl(a))
def glyph(rows,pal,ol=True):
    h=len(rows);w=max(map(len,rows));im=Image.new('RGBA',(w+2,h+2),(0,0,0,0));P=im.load()
    for y,r in enumerate(rows):
        for x,c in enumerate(r):
            if c in pal:P[x+1,y+1]=pal[c]
    if ol:
        a=np.array(im);m=a[...,3]>0;e=np.zeros_like(m);e[1:]|=m[:-1];e[:-1]|=m[1:];e[:,1:]|=m[:,:-1];e[:,:-1]|=m[:,1:];a[e&~m]=OL;im=Image.fromarray(a)
    return im
rgb=lambda h,a=255:tuple(int(h[i:i+2],16) for i in (1,3,5))+(a,)
def note(c,two=False,k=1):
    l=tuple(min(255,int(v*.45+150)) for v in c[:3])+(255,);d=tuple(int(v*.62) for v in c[:3])+(255,);P={'a':c,'l':l,'d':d}
    r=['....laaaaaad','....laaaaaad','....la....ad','....la....ad','....la....ad','....la....ad','.laaaa.laaad','laaaaalaaaaa','aaaaadaaaaad','.aaad..aaad.'] if two else ['....la...','....laa..','....ladaa','....la.da','....la..d','....la...','....la...','.laaaa...','laaaaa...','aaaaad...','.aaad....']
    im=glyph(r,P);return im.resize((im.size[0]*k,im.size[1]*k),N) if k>1 else im
def drum():
    r=['..wwwwwwwwwww..','.wWWWWWWWWWWWw.','wWWWWWWWWWWWWWw','gwwWWWWWWWWWwwg','rggwwwwwwwwwggr','rrwggggggggwrrd','rrrwrrwrrwrrrdd','rrwrwwrwwrwrrdd','rwrrrwrrwrrwrdd','gwrrrrrrrrrrwgg','.gggrrrrrrrggg.','...ggggggggg...']
    return glyph(r,{'w':rgb('#f4e4c0'),'W':rgb('#fff8e4'),'r':rgb('#d8452e'),'d':rgb('#94261e'),'g':rgb('#e8b030')})
def moon():
    im=Image.new('RGBA',(32,32),(0,0,0,0));q=ImageDraw.Draw(im);q.ellipse((5,4,26,25),fill=rgb('#dfeaff'));q.ellipse((6,5,25,24),fill=rgb('#f8fbff'));q.ellipse((11,1,30,20),fill=(0,0,0,0));a=np.array(im);a[..., :][a[...,3]==0]=0;im=Image.fromarray(a);q=ImageDraw.Draw(im)
    for x,y,c in ((22,8,'#ffffff'),(26,13,'#bfd8ff'),(19,14,'#ffffff')):q.point((x,y),fill=rgb(c));q.point([(x-1,y),(x+1,y),(x,y-1),(x,y+1)],fill=rgb(c,170))
    q.line((12,24,8,31),fill=rgb('#9fc0ff',150));q.line((17,25,17,31),fill=rgb('#cfe0ff',190));q.line((22,23,26,30),fill=rgb('#9fc0ff',150));return im
def leaf(c1,c2,c3): return glyph(['.......aab','.....aaaab','...aaabaab','..aaabaaab','.aaabaaab.','.aabaaaab.','aabaaaab..','abaaaabb..','baabbb....','b.........'],{'a':rgb(c1),'b':rgb(c2),'c':rgb(c3)})
def heart(c='#ff5a8a',k=1):
    im=glyph(['.aa..aa..','allaaaaa.','alaaaaaad','aaaaaaadd','.aaaaadd.','..aaadd..','...add...','....d....'],{'a':rgb(c),'l':rgb('#ffe0ea'),'d':rgb('#b02050')});return im.resize((im.size[0]*k,im.size[1]*k),N)
def magnet(): return glyph(['..rrrrrr..','.rRRRRRRr.','rRRrrrrRRd','rRr....rRd','rRr....rRd','rRr....rRd','rRr....rRd','www....www','WWW....WWW'],{'r':rgb('#e02a2a'),'R':rgb('#ff6a5a'),'d':rgb('#8a1010'),'w':rgb('#c8d0e0'),'W':rgb('#ffffff')}).resize((24,22),N)
def star(c,l): return glyph(['....l....','....l....','...lal...','...lal...','llllalll.','.aaaaaaa.','..aaaaa..','..aaaaa..','.aaa.aaa.','.aa...aa.','.a.....a.'],{'a':rgb(c),'l':rgb(l)})
def arcs(c,n=2,cx=4,cy=28,r0=10,a0=-80,a1=-10,w=2):
    im=Image.new('RGBA',(32,32),(0,0,0,0));q=ImageDraw.Draw(im)
    for i in range(n):q.arc((cx-r0-i*7,cy-r0-i*7,cx+r0+i*7,cy+r0+i*7),a0,a1,fill=rgb(c,255-i*45),width=w)
    return im
def cross(c1='#ffd24a',c2='#fff3b0',c3='#b87a10'):
    return glyph(['.....aab.....','....llaab....','....llaab....','....llaab....','.lllllaaabbb.','llllllaaaaabb','llaaaaaaaaabb','.aaaaaaaabbb.','....laaab....','....laaab....','....laaab....','....laaab....','....laaab....','....laaab....','.....abb.....'],{'a':rgb(c1),'l':rgb(c2),'b':rgb(c3)})
def penta():
    im=Image.new('RGBA',(64,64),(0,0,0,0));q=ImageDraw.Draw(im);p=[(32+25*math.sin(i*2*math.pi*2/5),32-25*math.cos(i*2*math.pi*2/5)) for i in range(5)]
    q.ellipse((4,4,59,59),outline=rgb('#ff3a4a'),width=5);q.line(p+[p[0]],fill=rgb('#ff3a4a'),width=5);im=im.resize((32,32),Image.BOX);a=np.array(im).astype(float);a[...,3]=np.clip(a[...,3]*1.5,0,255);return Image.fromarray(a.astype(np.uint8))
def ham():
    s=Image.new('RGBA',(32,32),(0,0,0,0));h=glyph(['.lllllllllllll.','lLLLLLLLLLLLLLd','laaaagwwgaaaadd','laaaawggwaaaadd','laaaawggwaaaadd','laaaagwwgaaaadd','ddddddddddddddd','.dddddddddddddd'],{'l':rgb('#fff6c8'),'L':rgb('#ffe27a'),'a':rgb('#f0b030'),'g':rgb('#c07a10'),'w':rgb('#fffdf0'),'d':rgb('#9a5a10')});hd=glyph(['bBd']*16+['ggg'],{'b':rgb('#a8703a'),'B':rgb('#d8a060'),'d':rgb('#6a4020'),'g':rgb('#ffd24a')})
    s.alpha_composite(hd,(14,11));s.alpha_composite(h,(7,3));return s
bolt=lambda c='#bfe6ff',c2='#ffffff':glyph(['....wa','...waa','..waa.','.waa..','waaaaa','...wa.','..wa..','.wa...','.a....'],{'a':rgb(c),'w':rgb(c2)})
arrow=lambda c:seth(o(EF+'arrow5.png') if False else o(EF+'stone_arrow1.png'),c,.9,1.05)
def shaft(c1='#e8c890',tip='#e8f0ff',fl='#ff6a5a'):
    im=Image.new('RGBA',(32,32),(0,0,0,0));q=ImageDraw.Draw(im)
    for i in range(18):
        x,y=7+i,24-i;q.point((x,y),fill=rgb(c1));q.point((x+1,y),fill=rgb('#8a5a2a'))
    q.polygon([(22,4),(28,3),(27,9),(24,8)],fill=rgb(tip));q.point([(23,7),(24,6)],fill=rgb('#ffffff'))
    for k in range(3):q.line((4+k*2,24-k*2,7+k*2,24-k*2),fill=rgb(fl));q.line((7+k*2,25-k*2,7+k*2,28-k*2),fill=rgb(fl))
    a=np.array(im);m=a[...,3]>0;e=np.zeros_like(m);e[1:]|=m[:-1];e[:-1]|=m[1:];e[:,1:]|=m[:,:-1];e[:,:-1]|=m[:,1:];a[e&~m]=OL;return Image.fromarray(a)
IT=lambda p:noshadow(o(D+p));MN=lambda p:noshadow(o(MO+p));E=lambda p:o(EF+p+'.png')
TE0=MO+'tentacles/vine_ends/'
import re
exec(open('../src/mapdata.js').read().split('\n')[2].replace('const DECI=','DECI_=').rstrip(';')) if False else None
def decos():
    import base64,io
    t=open('../src/mapdata.js').read();u=re.search(r'const DECI="data:image/png;base64,([^"]+)"',t).group(1);S=json.loads(re.search(r'const DECS=(\{.*\});',t).group(1));return Image.open(io.BytesIO(base64.b64decode(u))).convert('RGBA'),S
DI,DS=decos();dec=lambda n,f=0:DI.crop((DS[n][f][0],DS[n][f][1],DS[n][f][0]+DS[n][f][2],DS[n][f][1]+DS[n][f][3]))
G_=.125;Y_=.14
SKI={
 'espada':put((arcs('#ff9a6a',2,3,30,19,-86,-4,3),),(IT('weapon/long_sword1.png'),)),
 'estocada':put(seth(spell('conjuration/searing_ray'),Y_,1,1.1),(IT('weapon/spear2.png'),)),
 'impacto':spell('earth/shatter'),
 'redemoinho':put(hue(spell('air/tornado'),.06,.9,1.1),(IT('weapon/greatsword1.png'),)),
 'machado':put((arcs('#ffb36a',3,30,30,12,-175,-95,2),),(IT('weapon/hand_axe3.png'),)),
 'cortex':put((IT('weapon/scimitar1.png'),),(IT('weapon/scimitar1.png'),(0,0),{'flip':1})),
 'salto':put((spell('fire/fireball'),(0,6)),(IT('weapon/greatsword3.png'),(0,-4),{'rot':180})),
 'grito':put((spell('enchantment/berserker_rage').crop((5,5,27,27)),(0,0),{'s':1.45})),
 'lanca':put((arcs('#ffd24a',2,4,28,17,-85,-5,3),),(IT('weapon/spear3.png'),)),
 'furia':put((spell('transmutation/beastly_appendage').crop((4,4,28,28)),(0,0),{'s':1.33})),
 'martelo':put((ham().rotate(-38,N),)),
 'escudo':put((seth(spell('ice/ozocubus_refrigeration'),Y_,1,1.1),),(noshadow(o(A+'shields/shield3.png')),)),
 'golpe':put((seth(spell('fire/fire_storm'),Y_,1,1.05),),(noshadow(o(WA+'urand_undeadhunter.png')),)),
 'circulo':put((spell(DC+'gui/invocations/elyvilon_heal_other.png') if os.path.exists(DC+'gui/invocations/elyvilon_heal_other.png') else seth(spell('necromancy/regeneration'),.38),),(cross('#6dff8e','#d8ffe0','#1e9a4a').resize((13,15),N),(9,8))),
 'ira':seth(spell('conjuration/iskenderuns_mystic_blast'),Y_,1,1.15),
 'espadas':put(*[(hue(clean(o(W+'long_sword1.png')),0,1.2,1.1).rotate(-135,N,expand=True).resize((26,26),N),p) for p in ((-6,-3),(3,7),(12,-3))]),
 'barreira':spell('ice/condensation_shield'),
 'laminas':spell('enchantment/tukimas_dance'),
 'cruz':put(seth(spell('ice/ozocubus_refrigeration'),Y_,1,1.1),(cross(),(8,7))),
 'onda':put((arcs('#ffb020',1,0,16,24,-52,52,5),),(arcs('#fff2b0',1,-4,16,26,-46,46,2),),(star('#ffd24a','#fffbe0'),(1,10))),
 'raiosanto':seth(spell('conjuration/searing_ray'),Y_,1,1.2),
 'aura':seth(spell('ice/ozocubus_refrigeration'),Y_,1,1.25),
 'orbe':seth(spell('air/conjure_ball_lightning'),Y_,1,1.15),
 'luz':seth(spell('fire/fire_storm'),Y_,.9,1.25),
 'cura':put(seth(spell('ice/ozocubus_refrigeration'),.38,.9,1),(cross('#4fe07a','#d8ffe0','#168a3e'),(8,7))),
 'anjo':MN('holy/angel.png'),
 'estrelas':put((star('#ffd24a','#fffbe0'),(1,1)),(star('#ff8ad8','#ffe8f8'),(18,8)),(star('#8fe8ff','#f0fdff'),(6,18))),
 'purificar':seth(spell('poison/olgrebs_toxic_radiance'),.5,.6,1.3),
 'graca':put((seth(spell('necromancy/borgnjors_revivification'),Y_,1,1.15),)),
 'exorcismo':put((penta().convert('RGBA'),) if False else (seth(spell('necromancy/symbol_of_torment'),Y_,.9,1.05),),(cross().resize((11,13),N),(20,18))),
 'espinhos':MN('fungi_plants/briar_patch.png'),
 'lobos':put((seth(spell('ice/ozocubus_refrigeration'),.52,.9,.8),),(MN('animals/wolf.png'),)),
 'enxame':put((MN('animals/killer_bee.png').resize((22,22),N),(0,0)),(MN('animals/killer_bee.png').resize((22,22),N),(11,10))),
 'tornado':spell('air/tornado'),
 'vinhas':put((clean(o(TE0+'vine_N.png')),(-1,2)),(clean(o(TE0+'vine_NE.png')),(9,6)),(clean(o(TE0+'vine_NW.png')),(-9,8))),
 'lua':moon(),
 'folhas':put((leaf('#7fd84a','#3a8a2a','#ffffff'),(1,2)),(leaf('#a8f06a','#4aa03a','#ffffff'),(17,5)),(leaf('#5fc04a','#2a7a2a','#ffffff'),(8,18))),
 'cogumelo':MN('fungi_plants/deathcap.png'),
 'urso':o(os.path.join(os.path.dirname(os.path.abspath(__file__)),'arvore_icone.png')),# drawn by build_arvore.py
 'tempestade':spell('air/chain_lightning'),
 'fogo':spell('fire/fireball'),
 'esferas':hue(spell('air/conjure_ball_lightning'),-.42,1.3,1.05),
 'raio':spell('air/lightning_bolt'),
 'gelo':spell('ice/ozocubus_refrigeration'),
 'lancagelo':spell('ice/throw_icicle'),
 'anelfogo':spell('fire/ring_of_flames'),
 'buraconegro':spell('conjuration/orb_of_destruction'),
 'corrente':spell('air/shock'),
 'meteoro':put((spell('fire/bolt_of_magma'),),(clean(E('rock0')).resize((19,19),N),(1,13))),
 'misseis':spell('conjuration/dazzling_spray'),
 'flecha':shaft('#e8c890','#c8ffb0','#5fd04a'),
 'chuva':put(*[(shaft('#e8c890','#d8ffb0','#9ad84a').resize((21,21),N).rotate(-135,N),p) for p in ((-4,-1),(6,8),(14,-2))]),
 'perfurante':spell('earth/lehudibs_crystal_spear'),
 'armadilha':spell('summoning/mass_abjuration'),
 'explosiva':put((spell('fire/fireball'),(5,-5)),(shaft('#e8c890','#ffb060','#ff5a2a'),(-2,2))),
 'espectral':hue(spell('conjuration/force_lance'),-.28,1,1.15),
 'ricochete':seth(spell('translocation/passage_of_golubria'),Y_,1,1.1),
 'estrelar':spell('translocation/dispersal'),
 'falcao':None,
 'rajada':put(*[(shaft('#e8c890','#d8ffb0','#9ad84a').rotate(r,N),p) for r,p in ((28,(-5,-3)),(0,(-3,0)),(-28,(-1,4)))]),
 'notas':put((note(rgb('#ff7ac0'),True,2),(3,4))),
 'acorde':put((arcs('#ffb0e0',3,2,30,12,-84,-6,2),),(LUT[1].resize((22,22),N),(-1,11)),(note(rgb('#ffe07a')),(20,1))),
 'cancao':put((seth(spell('ice/ozocubus_refrigeration'),Y_,1,1),),(note(rgb('#ffd24a'),False,2),(6,4))),
 'tambor':drum().resize((28,23),N),
 'orbenotas':put((note(rgb('#ff8ac8')),(10,0)),(note(rgb('#ffd86a')),(20,10)),(note(rgb('#8fe0ff')),(10,19)),(note(rgb('#b8a0ff')),(0,10))),
 'dissonancia':hue(spell('air/silence'),.28,1.2,1.05),
 'balada':put((spell('fire/conjure_flame'),(0,1),{'s':1.15}),(note(rgb('#ffb040'),False,2),(7,5))),
 'serenata':spell('enchantment/enslavement'),
 'solo':put((LUT[2],(0,1)),(bolt().resize((12,16),N),(19,0)),(bolt().resize((8,11),N),(1,2))),
 'sinfonia':put((note(rgb('#ffe07a'),True,1),(9,0)),(note(rgb('#ff8ac8'),True,1),(1,12)),(note(rgb('#8fe0ff'),True,1),(17,15)),(star('#fff0b0','#ffffff').resize((7,8),N),(24,2))),
 'sombra':hue(spell('enchantment/darkness'),.09,1.1,1.25),
 'maldicao':seth(spell('necromancy/symbol_of_torment'),.3,1,1),
 'cranios':put((seth(spell('fire/conjure_flame'),.42,1,1.1),(0,-2),{'s':1.2}),(seth(spell('necromancy/animate_skeleton'),.42,.55,1.3),(0,2))),
 'drenar':seth(spell('necromancy/vampiric_draining'),.98,1,1.1),
 'imp':spell('summoning/call_imp'),
 'nuvem':spell('poison/poisonous_cloud'),
 'pentagrama':penta(),
 'tentaculos':hue(MN('tentacles/eldritch_ends/eldritch_tentacle3.png'),0,1.1,1.1),
 'mortos':hue(spell('necromancy/animate_dead'),0,1.2,1.5),
 'inferno':put((seth(spell('fire/fireball'),.28,1,1.1),),(seth(spell('necromancy/symbol_of_torment'),.28,.5,1.2).resize((16,16),N),(1,15))),
}
PSI={'forca':noshadow(o(A+'glove3.png')),'agilidade':spell('enchantment/haste'),'vitalidade':heart('#ff4a6a',3),'area':spell('translocation/dispersal'),'precisao':spell('translocation/portal_projectile'),'botas':noshadow(o(A+'boots2_jackboots.png')),'ima':magnet(),'regen':spell('necromancy/regeneration'),'armadura':noshadow(o(A+'plate1.png')),'sorte':noshadow(o(B+'metal_blue.png')),'dominio':spell('summoning/call_canine_familiar')}
def center(im):
    r=Image.new('RGBA',(32,32),(0,0,0,0));t=trim(im);r.paste(t,((32-t.size[0])//2,(32-t.size[1])//2));return r
PSI={k:center(v) for k,v in PSI.items()}
# ---------------- effect sprites (small, drawn in the world) ----------------
TE=MO+'tentacles/';FXI={
 'axe':[trim(clean(o(W+'hand_axe3.png')))],'hammer':[trim(ham())],'arrow':[trim(shaft().rotate(-45,N,expand=True))],'spear':[trim(E('crystal_spear2'))],'warrow':[trim(E('stone_arrow2'))],'bee':[trim(clean(o(MO+'animals/killer_bee.png')))],'angel':[trim(MN('holy/angel.png'))],
 'skull':[trim(seth(spell('necromancy/symbol_of_torment'),.4,.35,1.15))],'briar':[trim(clean(o(MO+'fungi_plants/briar_patch.png')))],'rock':[trim(clean(E('rock0')))],'leaf':[leaf('#7fd84a','#3a8a2a','#ffffff')],
 'tent':[trim(clean(hue(o(MO+'tentacles/eldritch_ends/eldritch_tentacle%d.png'%k),0,1.2,1.12),True)) for k in (1,2,3,4,5,6)],'scythe':[trim(clean(o(W+'scythe2.png')))],'dart':[trim(E('magic_dart%d'%k)) for k in range(6)],
 'nota':[note(rgb(c)) for c in ('#ff8ac8','#ffd86a','#8fe0ff','#b8a0ff')],'notas':[note(rgb(c),True) for c in ('#ff8ac8','#ffd86a','#8fe0ff','#b8a0ff')],'coracao':[heart()],'shield':[trim(clean(o(A+'shields/shield3.png')))],'sword':[trim(clean(o(W+'long_sword1.png')))],'gsword':[trim(clean(o(W+'greatsword3.png')))],
 'ovo':None,'bomba':[trim(clean(o(D+'misc/misc_orb.png')))],'frost':[trim(E('frost0')),trim(E('frost1'))],'web':None,'coin':[trim(clean(o(D+'gold/16.png')))],'tnt':None,'vine':[trim(clean(o(p))) for p in (TE+'vine_ends/vine_N.png',TE+'vine_ends/vine_NE.png',TE+'vine_ends/vine_NW.png',TE+'vine_ends/vine_E.png')],
}
def egg():
    im=Image.new('RGBA',(18,22),(0,0,0,0));q=ImageDraw.Draw(im);q.ellipse((1,1,16,20),fill=OL);q.ellipse((2,2,15,19),fill=rgb('#f8ecd0'));q.ellipse((3,3,10,12),fill=rgb('#fffaf0'))
    for x,y,s in ((5,6,2),(11,5,1),(12,11,2),(6,13,2),(9,16,1),(9,9,1)):q.ellipse((x-s,y-s,x+s,y+s),fill=rgb('#7fc8ff'))
    return im
def web():
    im=Image.new('RGBA',(64,44),(0,0,0,0));q=ImageDraw.Draw(im);c=rgb('#f0f4ff',235)
    P=[(32+31*math.cos(i*math.pi/4),22+21*math.sin(i*math.pi/4)) for i in range(8)]
    for x,y in P:q.line((32,22,x,y),fill=c)
    for k in (.33,.62,.92):
        for i in range(8):
            a,b=P[i],P[(i+1)%8];x0,y0=32+(a[0]-32)*k,22+(a[1]-22)*k;x1,y1=32+(b[0]-32)*k,22+(b[1]-22)*k;mx,my=32+((x0+x1)/2-32)*.86,22+((y0+y1)/2-22)*.86;q.line((x0,y0,mx,my),fill=c);q.line((mx,my,x1,y1),fill=c)
    return im
FXI['ovo']=[egg()];FXI['web']=[web()];FXI.pop('tnt')
if __name__=='__main__':
    S=json.loads(re.search(r'const SPRD=(\{.*?\});?\s*$',open('../src/spritedata.js').read(),re.S).group(1)) if False else None
    ims=[];ref=[]
    for n,l in I.items():
        for k,f in enumerate(l): ims.append(f if isinstance(f,Image.Image) else o(f));ref.append((n,k))
    for n,f in SKI.items():
        if f is not None: ims.append(center(f) if f.getbbox()[2]-f.getbbox()[0]<30 else f);ref.append(('sk_'+n,0))
    for n,f in PSI.items(): ims.append(f);ref.append(('ps_'+n,0))
    for n,l in FXI.items():
        for k,f in enumerate(l): ims.append(f);ref.append(('fx_'+n,k))
    uri,pos,size,b,c=packpng(ims,512);T={}
    for i,(n,k) in enumerate(ref):T.setdefault(n,[]).append([*pos[i],*ims[i].size])
    js='const ICI="%s";\nconst ICO=%s;\n'%(uri,json.dumps(T,separators=(',',':')));open('../src/icondata.js','w').write(js);print(len(ims),size,b,'colors',c,'js',len(js))
    sk=[(n,f) for n,f in list(SKI.items())+[('p:'+k,v) for k,v in PSI.items()] if f is not None];cols=16;O=Image.new('RGBA',(cols*76,((len(sk)+cols-1)//cols)*84),(30,34,64,255));d=ImageDraw.Draw(O)
    for i,(n,f) in enumerate(sk):
        x,y=(i%cols)*76,(i//cols)*84;d.rounded_rectangle((x+2,y+2,x+70,y+70),12,fill=(58,66,120,255));q=f.resize((64,64),N);O.alpha_composite(q,(x+4,y+4));d.text((x+3,y+72),n[:12],fill=(255,240,140))
    O.convert('RGB').save('/tmp/v/sk.png')
    O=Image.new('RGBA',(1200,300),(60,90,60,255));x=y=4;rh=0
    for n,l in FXI.items():
        for f in l:
            q=f.resize((f.size[0]*2,f.size[1]*2),N)
            if x+q.size[0]>1190:x=4;y+=rh+6;rh=0
            O.alpha_composite(q,(x,y));x+=q.size[0]+8;rh=max(rh,q.size[1])
    O.convert('RGB').save('/tmp/v/fxi.png')
