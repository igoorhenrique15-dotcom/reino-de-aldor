# Lists every LPC file used by the game with its authors, licences and links -> CREDITS.csv, CREDITS.md, src/credits.js
import json,csv,re
L='/home/claude/liberatedpixelcup/universal-lpc-spritesheet-character-generator/'
used=json.load(open('lpc_used.json'));rows={}
for r in csv.reader(open(L+'CREDITS.csv',newline='',encoding='utf-8'),skipinitialspace=True):
    if len(r)>=5: rows[r[0].strip().strip('"')]=[x.strip().strip('"') for x in r]
out=[];miss=[];A={}
def split(a):
    return [x for x in (re.sub(r'^(walk and down by|Original by|by) ','',y.strip()) for y in re.split(r'[,;/](?![^(]*\))',a)) if x]
def key(n):
    m=re.search(r'\(([^)]+)\)',n);return re.sub(r'[^a-z0-9]','',(m.group(1) if m else n).lower()).replace('thomsponj','thompsonj')
for u in used:
    r=rows.get(u)
    if not r:
        # some sheets are credited by folder
        d=u.rsplit('/',1)[0];c=[rows[d+'.png']] if d+'.png' in rows else [v for k,v in rows.items() if k.rsplit('/',1)[0]==d]
        while not c and '/' in d: d=d.rsplit('/',1)[0];c=[rows[d+'.png']] if d+'.png' in rows else [v for k,v in rows.items() if k.startswith(d+'/')]
        r=[u]+c[0][1:] if c else None
    if not r: miss.append(u);continue
    out.append(['Universal LPC Character Generator: '+u]+r[1:5])
    for n in split(r[2]):
        k=key(n)
        if k not in A or len(n)>len(A[k][0]):A[k]=[n,A.get(k,[0,0])[1]]
        A[k][1]+=1
names=[v[0].replace('Thomsponj','Thompsonj') for v in sorted(A.values(),key=lambda v:-v[1])]
# "Name (handle)" and a lone real name can be the same person: keep the longer form
full=' '.join(n.lower() for n in names if '(' in n);names=[n for n in names if '(' in n or n.lower() not in full]
# ---- the other packs: authors read from the credit file that ships with each one
X='/home/claude/ext/';extra=[]
def sections(path):
    t=open(path,encoding='utf-8').read().replace('\r','');d={}
    for m in re.finditer(r'^([^\n]+)\n-{5,}\n(.*?)(?=^[^\n]+\n-{5,}\n|\Z)',t,re.S|re.M):
        b=m.group(2);g=lambda k:[x.strip() for x in re.findall(r'^\s*'+k+r':\s*(.+)$',b,re.M)]
        d[m.group(1).strip()]=(', '.join(g(r'ARTIST\(S\)')),', '.join(g('LICENSE')),', '.join(g('SOURCE')),' '.join(g('DETAILS')))
    return d
def lr(folder,sec,files):
    a,l,u,n=sections(X+'LPC-revised/'+folder+'/Credits.txt')[sec];assert a and l,(folder,sec)
    for f in files: extra.append(['LPC Revised: '+folder+'/'+f,n,a,l,u or 'https://github.com/ElizaWy/LPC'])
SE=('spring','summer','autumn','winter')
lr('Terrain','Terrain (all seasons)',['terrain_%s.png'%k for k in SE+('winter_ice',)]);lr('Terrain','Trees (all seasons)',['trees_%s.png'%k for k in SE]);lr('Terrain','Plants (all seasons)',['plants_%s.png'%k for k in SE])
lr('Terrain','Flowers',['flowers.png']);lr('Terrain','Mushrooms',['mushrooms.png']);lr('Terrain','Rocks',['Rocks, Grasslands.png','Rocks, Cliffs.png'])
lr('Structure/Floor','Tile C',['Tile C.png']);lr('Structure/Floor','Geometric Carpet A',['Geometric Carpet A.png']);lr('Structure/Misc','Fountain A',['Fountain A.png']);lr('Structure/Pillars','Stone Pillar A',['Stone Pillar A.png'])
for k,f in (('Lighting, Outdoors','Lighting, Outdoors.png'),('Christmas Tree','Christmas Tree.png'),('Planter','Planter.png'),('Barrel','Barrel.png'),('Trough','Trough.png'),('Cauldron','Cauldron.png')):lr('Objects/Furniture',k,[f])
for k,f in (('Presents','Presents.png'),('Hay & Straw','Hay & Straw.png'),('Baskets','Baskets A.png'),('Skeletons','Skeletons A.png'),('Lumber','Lumber.png')):lr('Objects/Small Items',k,[f])
for k,f in (('Clock, Grandfather','Clock, Grandfather.png'),('Crate','Crate.png'),('Lighting, Floor','Lighting, Floor.png'),('Vase Studies','Vase-Studies.png'),('Wolf Stone','Wolf Stone.png')):lr('Objects/Furniture',k,[f])
for k,f in (('Coal Pile','Coal Piles.png'),('Forge','Forge A.png')):lr('Objects/Furniture/Smithing',k,[f])
lr('Objects/Small Items','Fire, Camp',['Fire, Camp.png']);lr('Structure/Fences','Ornamental Fence B',['Ornamental Fence B.png']);lr('Structure/Floor','Floral Carpet A',['Floral Carpet A.png']);lr('Structure/Pillars','Floral Pillar A',['Floral Pillar A.png'])
lr('Structure/Fences','Plain Fence A',['Plain Fence A.png']);lr('Structure/Bridges','Wood Bridge A (rails, no rails)',['Wood Bridge A - Rails.png'])
# the locked flat
lr('Structure/Doors','12-Panel Door, 15-Panel Door',['15 Panel Door A.png']);lr('Structure/Doors','Doorframe A',['Doorframe A.png']);lr('Structure/Windows','Ornamental Windows A',['Ornamental Windows A.png'])
for k in ('Striped Wallpaper A','Painted Walls'):lr('Structure/Walls',k,[k+'.png'])
for k in ('Tile B','Wood Floor A'):lr('Structure/Floor',k,[k+'.png'])
for k in ('Bin','Cabinet','Countertop','Desk, Vanity','Dresser','End Table','Fridge','Mirror, Standing','Oven, Modern','Sink, Countertop'):lr('Objects/Furniture',k,[k+'.png'])
lr('Objects/Furniture','Tables, Card',['Table, Card.png']);lr('Objects/Furniture','Tv, Widescreen; Tv, Widescreen - No Service display',['TV, Widescreen.png'])
for k,fs in (('Chair, Dining (all)',['Chair, Dining D.png']),('Chair, Office',['Chair, Office.png']),('Loveseat, Casual (all)',['Loveseat, Small - Casual Solid A.png']),('Sofa Set, Casual',['Sofa, Casual A.png'])):lr('Objects/Furniture/Seating',k,fs)
for k,fs in (('Double Beds',['Beds, Double B.png']),('Double Headboards',['Beds, Double Headboards.png']),('Double Mattresses',['Beds, Double Mattresses.png'])):lr('Objects/Furniture/Beds',k,fs)
lr('Objects/Furniture/Rugs','Diamond Rug',['Diamond Rug, tiling.png'])
for k in ('Curtains','Paintings, Landscape'):lr('Objects/Wall Items',k,[k+'.png'])
# hospital, mall and throne
for k in ('Copy Machine','Desk, Office','Standing Screen','Vending Machine','Water Cooler'):lr('Objects/Furniture',k,[k+'.png'])
lr('Objects/Moveable','Shopping Cart',['Shopping Cart.png']);lr('Objects/Moveable','Wheelchair',['Wheelchair, White.png'])
lr('Objects/Wall Items','Graffiti & Graffiti Elements',['Graffiti.png']);lr('Objects/Wall Items','Posters',['Posters.png']);lr('Objects/Small Items','Loose Paper',['Loose Paper.png'])
lr('Objects/Furniture/Seating','Thrones',['Thrones.png']);lr('Objects/Furniture/Beds','Single Beds B',['Single Beds B.png']);lr('Objects/Furniture/Sewing & Weaving','Dress Forms',['Dress Form.png']);lr('Structure/Misc','Drain A',['Drain A.png'])
# the ten lands
for k in ('Chest','Fireplace'):lr('Objects/Furniture',k,[k+'.png'])
lr('Terrain','Tilled Soil',['tilled_soil.png']);lr('Objects/Wall Items','Paintings, Portraits',['Paintings, Portraits.png']);lr('Objects/Furniture/Beds','Double Beds',['Beds, Double C.png'])
LP='CC-BY-SA 3.0,GPL 3.0';LPU='https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles'
for f in ('lava/lava.png','lava/lavarock.png','object/barrel.png','object/chests.png'): extra.append(['Liberated Pixel Cup: tileset/Sharm/'+f,'','Lanea Zimmerman (Sharm)',LP,LPU])
for f in ('bat','bee','small_worm','big_worm','eyeball','ghost','man_eater_flower','pumpking'): extra.append(['Liberated Pixel Cup: sprite/CharlesGabriel/'+f+'.png','','Charles Sanchez (CharlesGabriel)',LP,LPU])
for f,u in (('golem','24436'),('spider','21036'),('goblin','49430'),('imp','20926'),('wolf','20830')): extra.append(['Liberated Pixel Cup: sprite/Redshrike/'+f,'Encomendado por William Thompson (William.Thompsonj)','Stephen Challener (Redshrike)','OGA-BY 3.0,CC-BY 3.0,GPL 3.0,GPL 2.0','https://opengameart.org/node/'+u])
extra+=[['Dungeon Crawl Stone Soup (icones de itens, magias, efeitos, monstros e chefes)','so arquivos liberados em CC0','Dungeon Crawl Stone Soup artists','CC0','https://github.com/crawl/tiles'],
 ['RPG Pixel Pack (casas, torres, castelos, deserto, aderecos e pets)','','Jaineil Rana (JaKing)','CC0','https://github.com/jaigod/rpg-pixel-pack'],
 ['Superpowers Asset Packs: rpg-battle-system (chefes, monstros e explosoes)','','Pixel-boy / Sparklin Labs','CC0','https://github.com/sparklinlabs/superpowers-asset-packs']]
extra+=[['Reino de Yngvar: enfeites, cajados e alaudes da 2a e 3a evolucao (art/evolib.py, art/heroes_evo.py)','desenhados por codigo sobre os herois LPC','Reino de Yngvar','CC-BY-SA 3.0','https://github.com/liberatedpixelcup/Universal-LPC-Spritesheet-Character-Generator'],
 ['Reino de Yngvar: efeitos ev* das magias finais (art/fx_evo.py)','desenhados por codigo, sem material de terceiros','Reino de Yngvar','CC0','']]
out+=extra
with open('../CREDITS.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f);w.writerow(['arquivo','notas','autores','licencas','links']);w.writerows(out)
lic=sorted({l.strip() for r in out for l in r[3].split(',')})
print(len(used),'arquivos',len(out),'com credito; faltando',miss[:10]);print(len(names),names);print(lic)
json.dump(names,open(__import__('os').environ.get('SAIDA','/tmp')+'/lpc_names.json','w'),ensure_ascii=False)
open('../src/credits.js','w',encoding='utf-8').write('const LPCA='+json.dumps(', '.join(names),ensure_ascii=False)+';\n')
