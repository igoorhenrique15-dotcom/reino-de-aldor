# Reino de Aldor — hero sprites v2 (26x34, 3/4 view facing right, chibi)
# Frames: idle0, idle1, walk0..3, cast  -> exported per variant with its own palette
import sys
from PIL import Image
sys.path.insert(0,'.')
from sprites import HB, OV, PAL, HERO_COLS, JOB_COLS, compose

W,H=26,34
def G(): return [['.']*W for _ in range(H)]
def px(g,x,y,c):
    if 0<=x<W and 0<=y<H and c!='.': g[y][x]=c
def rect(g,x,y,w,h,c):
    for yy in range(y,y+h):
        for xx in range(x,x+w): px(g,xx,yy,c)
def stamp(g,rows,ox,oy,erase='_'):
    for y,r in enumerate(rows):
        for x,ch in enumerate(r):
            if ch=='.':continue
            X,Y=x+ox,y+oy
            if 0<=X<W and 0<=Y<H: g[Y][X]='.' if ch==erase else ch

# ---------------- HEADS (rows 0..17) ----------------
def old_head(cls):
    base=compose(HB,OV.get(cls))
    g=G()
    for y in range(0,18):
        for x in range(22):
            c=base[y][x]
            if c!='.': g[y][x+2]=c
    return g

def head_for(cls,job):
    g=old_head(cls)
    hg=HEADGEAR.get(job or cls)
    if hg: hg(g)
    return g

def clear_rows(g,y0,y1,x0=0,x1=W):
    for y in range(y0,y1):
        for x in range(x0,x1): g[y][x]='.'

# hair-only head (for jobs that replace the class hat/helmet)
def bare_head(cls):
    g=old_head('novico')  # novice head = plain hair, no headgear
    return g

HEADGEAR={}
def hg_espadachim(g):
    # replace helmet with spiky hair + blue headband
    clear_rows(g,0,10)
    rows=[
    "..........................",#0
    "..........................",#1
    "........k..kk..k..........",#2
    ".......k2kk22kk2k.k.......",#3
    "......k212122221k2k.......",#4
    ".....k2112222222222k......",#5
    "....k221122222222222k.....",#6
    "....k2222222222222223k....",#7
    "...kbbbbbbbbbbbbbbbbbk....",#8 headband
    "...kBBBBBBBBBBBBBBBBBk....",#9
    ]
    stamp(g,rows,0,0)
HEADGEAR['espadachim']=hg_espadachim


def line(g,x0,y0,x1,y1,c):
    dx=abs(x1-x0);dy=-abs(y1-y0);sx=1 if x0<x1 else -1;sy=1 if y0<y1 else -1;err=dx+dy
    while True:
        px(g,x0,y0,c)
        if x0==x1 and y0==y1:break
        e2=2*err
        if e2>=dy:err+=dy;x0+=sx
        if e2<=dx:err+=dx;y0+=sy

# ---------------- BODY PARTS ----------------
def torso(g,spec,dy=0):
    """tunic/robe/armor torso rows 18..26 (+robe to 31)."""
    t=spec.get('type','tunic')
    y0=18+dy
    # collar row
    for x in range(9,17): px(g,x,y0,'5')
    px(g,8,y0,'k');px(g,17,y0,'k')
    rect(g,11,y0,4,1,'S');px(g,11,y0,'t');px(g,14,y0,'t')
    # body rows
    for y in range(y0+1,y0+9):
        for x in range(8,18):
            c='5'
            if x<=9: c='4'
            if x>=16: c='6'
            if y==y0+1 and 9<x<16: c='4'
            px(g,x,y,c)
    # arm separation lines
    for y in range(y0+2,y0+6): px(g,8,y,'k');px(g,17,y,'k')
    # hem
    for x in range(8,18): px(g,x,y0+8,'6')
    if t=='robe':
        for y in range(y0+8,y0+13):
            w=1 if y>=y0+10 else 0
            for x in range(8-w,18+w):
                c='5'
                if x<=8: c='4'
                if x>=16: c='6'
                px(g,x,y,c)
        for x in range(7,19): px(g,x,y0+13,'8' if spec.get('hem',True) else '6')
        if spec.get('slit'): 
            for y in range(y0+9,y0+13): px(g,12,y,'6')
    # neckline
    nk=spec.get('neck','v')
    if nk=='v':
        px(g,12,y0+1,'S');px(g,13,y0+1,'S');px(g,12,y0+2,'t');px(g,13,y0+2,'t')
    # belt
    if spec.get('belt',True):
        by=y0+6
        for x in range(9,17): px(g,x,by,'d')
        px(g,9,by,'M');px(g,12,by,'Y');px(g,13,by,'Y')
    if spec.get('strap'):
        for i in range(6): px(g,9+i,y0+1+i,'d' if i%2 else 'M')
    if spec.get('cross'):
        cx=12;cy=y0+3
        rect(g,cx,cy-1,2,5,'8');rect(g,cx-1,cy+1,4,1,'8')
    if spec.get('plate'):
        rect(g,10,y0+1,6,4,'i');rect(g,10,y0+1,6,1,'W');rect(g,15,y0+2,1,3,'I');rect(g,10,y0+5,6,1,'I');px(g,12,y0+3,'W')
        if spec.get('plategold'):
            rect(g,10,y0+5,6,1,'Y');px(g,12,y0+2,'Y');px(g,13,y0+2,'Y');px(g,12,y0+3,'Y');px(g,13,y0+3,'Y')
    if spec.get('sash'):
        for i in range(7): px(g,10+i,y0+6+(i>3),'8')
    if spec.get('beads'):
        for x,y in ((10,y0+1),(11,y0+2),(12,y0+2),(13,y0+2),(14,y0+2),(15,y0+1)): px(g,x,y,'d')
        px(g,12,y0+3,'Y')
    if spec.get('pauldron'):
        rect(g,15,y0+1,4,2,'i');px(g,15,y0+1,'W');px(g,16,y0+1,'W');rect(g,15,y0+3,4,1,'I');px(g,18,y0+1,'k');px(g,18,y0+2,'I')

def legs(g,pose,spec):
    """pose: 0 stand, 1 back-leg lifted, 2 front-leg lifted"""
    t=spec.get('type','tunic')
    boot=spec.get('boot','M')
    if t=='robe':
        # feet peeking out under the hem
        ly=31
        a=0 if pose!=1 else -1;b=0 if pose!=2 else -1
        rect(g,9,ly+a,3,1,boot);px(g,9,ly+a,'k');rect(g,13,ly+b,3,1,boot);px(g,15,ly+b,'k')
        return
    for i,(x0,lift) in enumerate(((9,pose==1),(13,pose==2))):
        top=27;bot=31-(1 if lift else 0)
        for y in range(top,bot+1):
            for x in range(x0,x0+3):
                c='7'
                if x==x0+2: c='&'
                if y>=bot-1: c=boot if x<x0+2 else 'd'
                if y==bot and x==x0+2: c='d'
                px(g,x,y,c)
        # boot toe
        px(g,x0+3,bot,'d' if i==1 else boot)

def limb(g,x0,y0,x1,y1,c,c2=None):
    """2px wide arm from (x0,y0) to (x1,y1)"""
    n=max(abs(x1-x0),abs(y1-y0))
    for i in range(n+1):
        t=i/n if n else 0
        x=round(x0+(x1-x0)*t);y=round(y0+(y1-y0)*t)
        px(g,x,y,c);px(g,x+1,y,c2 or c)

def back_arm(g,spec,hand):
    sl=spec.get('sleeve','5');hx,hy=hand
    limb(g,6,20,hx,hy-1,sl,'6' if spec.get('type')!='gi' else sl)
    px(g,6,20,'4')
    rect(g,hx,hy,2,2,spec.get('glove','S'));px(g,hx,hy,'s' if spec.get('glove','S')=='S' else spec.get('glove'))

def front_arm(g,spec,hand):
    sl=spec.get('sleeve','5');hx,hy=hand
    limb(g,18,20,hx,hy-1,sl,'6')
    gl=spec.get('glove','s')
    rect(g,hx,hy,2,2,gl);px(g,hx+1,hy+1,'S' if gl=='s' else gl)

# ---------------- WEAPONS ----------------
def w_sword(g,h,big=False,col=('W','i','I')):
    hx,hy=h;L=13 if big else 11
    for y in range(hy-L,hy-1):
        px(g,hx+1,y,col[0]);px(g,hx+2,y,col[1])
    px(g,hx+1,hy-L-1,col[0])
    px(g,hx+2,hy-L,col[2])
    for x in range(hx-1,hx+4): px(g,x,hy-1,'Y')
    px(g,hx-1,hy-1,'z');px(g,hx+3,hy-1,'z')
    px(g,hx+1,hy+2,'Y')
    if big: px(g,hx+1,hy-L+3,'c');px(g,hx+1,hy-3,'c')
def w_shield(g,h,kind='buckler'):
    hx,hy=h;cx,cy=hx-1,hy-1
    if kind=='kite':
        rows=["zYYYYYz",
              "YWWaWWY",
              "YWaaaWY",
              "YiWaWiY",
              "YiWaWiY",
              ".YiaiY.",
              "..YiY..",
              "...z...",
              ]
    elif kind=='holy':
        rows=[".zYYYYz.",
              "zYWWWWYz",
              "YWbWWbWY",
              "YbbWWbbY",
              "YWWWWWWY",
              "YbbWWbbY",
              "zYbWWbYz",
              ".zYYYYz.",
              ]
    else:
        rows=[".zYYYz.",
              "zYbbbYz",
              "YbbwbBY",
              "YwwwwwY",
              "YbBwBBY",
              "zYBBBYz",
              ".zYYYz.",
              ]
    w=max(len(r) for r in rows)
    stamp(g,rows,cx-w//2+1,cy-len(rows)//2+1)
def w_staff(g,h,orb=('w','c','C'),top='orb',tall=0):
    hx,hy=h;x=hx+1
    for y in range(hy-9-tall,hy+7): px(g,x,y,'M' if y%3 else 'd')
    oy=hy-12-tall
    if top=='orb':
        rows=[".kk.","k12k","k23k",".kk."]
        rows=[r.replace('1',orb[0]).replace('2',orb[1]).replace('3',orb[2]) for r in rows]
        stamp(g,rows,x-1,oy)
        px(g,x-1,oy+4,'Y');px(g,x+2,oy+4,'Y');px(g,x,oy+4,'Y');px(g,x+1,oy+4,'Y')
    elif top=='cross':
        rect(g,x,oy-1,1,5,'Y');rect(g,x-1,oy+1,3,1,'Y');px(g,x,oy-1,'y');px(g,x,oy+1,'y')
    elif top=='crescent':
        for (dx,dy) in ((-2,0),(-2,1),(-1,2),(0,3),(1,3),(2,2),(2,1),(2,0),(-1,-1),(2,-1)): px(g,x+dx,oy+dy,'c' if dy<2 else 'C')
        px(g,x,oy+1,'w');px(g,x+1,oy+1,'w');px(g,x,oy,'c');px(g,x+1,oy+2,'c')
def w_mace(g,h):
    hx,hy=h;x=hx+1
    for y in range(hy-4,hy+4): px(g,x,y,'M')
    rows=[".Y.","YyY","YyY",".z."]
    stamp(g,rows,x-1,hy-8);px(g,x-2,hy-6,'z');px(g,x+2,hy-6,'z')
def w_bow(g,h,big=False,col=('m','M','d')):
    hx,hy=h;x=hx+2
    top=hy-9-(2 if big else 0);bot=hy+7+(2 if big else 0)
    for y in range(top,bot+1): px(g,x-1,y,'w' if y not in (top,bot) else col[2])
    mid=(top+bot)/2
    for y in range(top,bot+1):
        off=round(2.4*(1-((y-mid)/(bot-top+1)*2)**2))
        px(g,x+off,y,col[0] if y<mid else col[1])
        if off>0: px(g,x+off-1,y,col[2]) if abs(y-mid)>4 else None
def w_book(g,h,col=('b','B')):
    hx,hy=h
    rows=["kkkkkk","k4ww4k","kww4wk","k4ww4k","kkkkkk"]
    rows=["..........",]
    rows=[".kk.kk.","kwwkwwk","kwxkxwk","kxwkwxk","k11k11k",".kkkkk."]
    rows=[r.replace('1',col[0]) for r in rows]
    stamp(g,rows,hx+1,hy-6)
def w_fist(g,h):
    hx,hy=h
    rect(g,hx-1,hy-1,3,3,'w');px(g,hx+1,hy-1,'W');px(g,hx-1,hy+1,'W')

def quiver(g):
    rows=["..y.y.","..wkwk",".kmMMk","kmMMdk","kMMddk","kMddk.",".kdk.."]
    stamp(g,rows,4,15)

def cape(g,spec,sway=0):
    c1=spec.get('cape')
    if not c1:return
    for y in range(19,32):
        t=(y-19)/12
        xl=round(7-3.2*t)-(sway if y>26 else 0)
        for x in range(xl,10):
            c='a' if x>xl+1 else 'A'
            if y==31: c='A'
            px(g,x,y,c)
    # right side peek under the arm
    for y in range(24,31): px(g,18,y,'A') if y>25 else None

# ---------------- HEADGEAR ----------------
def bare(cls='novico'): return old_head('novico')
def hg_spiky(g,band=('b','B')):
    clear_rows(g,0,9)
    rows=[
    "..........................",#0
    "..........................",#1
    "..........k...k...........",#2
    ".......k.k2k.k2k..k.......",#3
    "......k2k2122k22kk2k......",#4
    ".....k2221112222222k......",#5
    "....k22211122222222kk.....",#6
    "....k222112222222222k.....",#7
    ".....k2222222222222222k...",#8
    ]
    stamp(g,rows,0,0)
    # fix row 8 to match head outline width
    for x in range(5,21): g[8][x]='2' if 5<x<20 else 'k'
    g[8][4]='.';g[8][21]='.';g[8][22]='.'
    for x in range(6,20): g[9][x]=band[0]
    g[9][5]='k';g[9][20]='k'
    for x in range(6,20):
        if g[10][x] in '23': g[10][x]=band[1]
    # knot & tails at back (left)
    for (x,y,c) in ((4,9,band[0]),(3,10,band[0]),(4,10,band[1]),(2,11,band[1]),(3,11,band[0]),(2,12,band[1])): px(g,x,y,c)
    for (x,y) in ((3,9),(2,10),(1,11),(1,12),(2,13),(3,12),(4,11),(5,10)):
        if g[y][x]=='.': g[y][x]='k'
def hg_circlet(g,gem='c'):
    for x in range(6,20):
        if g[9][x] in '123': g[9][x]='Y'
    px(g,12,9,gem);px(g,13,9,gem);px(g,12,8,'y');px(g,13,8,'Y')
def hg_longhair(g):
    for y in range(10,22):
        for x in (3,4,5):
            if g[y][x]=='.' and not (x==3 and y<13) : g[y][x]='2' if x>3 else '3'
    for y in range(10,22): 
        if g[y][2]=='.' and y>12: g[y][2]='k'
def hg_hood(g):
    clear_rows(g,0,11)
    rows=[
    "..........................",#0
    "..........................",#1
    "..........................",#2
    ".........kkkkkkkk.........",#3
    ".......kkaaaaaaaakk.......",#4
    "......kaaaaaaaaaaaak......",#5
    ".....kaaaAAAAAaaaaaak.....",#6
    "....kaaaA2222222Aaaaak....",#7
    "....kaaA222111222Aaaak....",#8
    "....kaaA21112222222Aak....",#9
    "....kaA2232222222222Ak....",#10
    ]
    stamp(g,rows,0,0)
    for y in range(11,17):
        px(g,4,y,'k');px(g,5,y,'a' if y<15 else 'A')
        if g[y][20]!='.': px(g,20,y,'A');px(g,21,y,'k')
    for x in range(5,9): px(g,x,17,'A')
    px(g,4,17,'k')
def hg_mitre(g):
    rows=[
    "...........kk.............",#0
    "..........kYYk............",#1
    ".........kWWWWk...........",#2
    "........kWWYYWWk..........",#3
    "........kWYYYYWk..........",#4
    "........kWWYYWWik.........",#5
    ".......kWWWYYWWWik........",#6
    ".......kYYYYYYYYYk........",#7
    ]
    stamp(g,rows,0,0)
def hg_monk(g):
    hg_spiky(g,band=('r','R'))

def head_variant(v):
    k=v['head']
    if k=='esp': g=bare();hg_spiky(g)
    elif k=='helm': g=old_head('espadachim')
    elif k=='mago': g=old_head('mago')
    elif k=='arca': g=bare();hg_circlet(g);hg_longhair(g)
    elif k=='arq': g=old_head('arqueiro')
    elif k=='hood': g=bare();hg_hood(g)
    elif k=='nov': g=bare()
    elif k=='mitre': g=bare();hg_mitre(g)
    elif k=='monk': g=bare();hg_monk(g)
    return g

# ---------------- VARIANTS ----------------
DARK='#1b1424'
V={}
def var(name,cls,job,head,body,weapon,shield=None,extra=None,pal=None):
    V[name]=dict(name=name,cls=cls,job=job,head=head,body=body,weapon=weapon,shield=shield,extra=extra or [],pal=pal or {})
var('h_espadachim','espadachim',None,'esp',{'type':'tunic','strap':True,'pauldron':True},'sword','buckler',
    pal={'7':'#6a4a30','&':'#4a3020','b':'#4f86e6','B':'#2a54a8'})
var('h_espadachim_cavaleiro','espadachim','cavaleiro','helm',{'type':'tunic','plate':True,'pauldron':True,'cape':1,'boot':'I'},'bigsword','kite',
    pal={'7':'#3a4a7a','&':'#24305a','a':'#d0342f','A':'#8e1f25'})
var('h_espadachim_paladino','espadachim','paladino','helm',{'type':'tunic','plate':True,'plategold':True,'pauldron':True,'cape':1,'boot':'I'},'holysword','holy',
    pal={'W':'#ffffff','i':'#fff1c8','I':'#e2b448','j':'#a8781a','r':'#8fc4ff','R':'#3b78d8','7':'#e8e4f0','&':'#b0acc8','a':'#3b78d8','A':'#1f3f8a'})
var('h_mago','mago',None,'mago',{'type':'robe','neck':'v','belt':True},'staff',
    pal={'&':'#2a2038'})
var('h_mago_feiticeiro','mago','feiticeiro','mago',{'type':'robe','belt':True,'cape':1,'slit':True},'firestaff',
    pal={'8':'#ff7a2e','a':'#3a1060','A':'#1c0832'})
var('h_mago_arcanista','mago','arcanista','arca',{'type':'robe','belt':True,'cape':1,'cross':False},'moonstaff',
    pal={'a':'#24409a','A':'#14245a','b':'#4f86e6','B':'#24479a'})
var('h_arqueiro','arqueiro',None,'arq',{'type':'tunic','strap':True},'bow',extra=['quiver'],
    pal={'&':'#5a3d22'})
var('h_arqueiro_cacador','arqueiro','cacador','arq',{'type':'tunic','strap':True,'cape':1},'longbow',extra=['quiver'],
    pal={'7':'#5a4030','&':'#3a2818'})
var('h_arqueiro_patrulheiro','arqueiro','patrulheiro','hood',{'type':'tunic','strap':True,'cape':1},'longbow',extra=['quiver'],
    pal={'7':'#3a4a2a','&':'#24301a'})
var('h_novico','novico',None,'nov',{'type':'robe','cross':True,'belt':False,'sash':True},'mace',
    pal={'7':'#e2d8c0','&':'#b8aa88'})
var('h_novico_sacerdote','novico','sacerdote','mitre',{'type':'robe','cross':True,'belt':False,'sash':True,'cape':1},'holystaff',
    pal={'W':'#ffffff','a':'#dfe8ff','A':'#9aa8d0'})
var('h_novico_monge','novico','monge','monk',{'type':'tunic','belt':True,'beads':True,'sleeve':'5','neck':'v'},'fist',
    pal={'1':'#5a4a4a','2':'#2e2626','3':'#1a1414','7':'#5a2a10','&':'#3a1808','r':'#e0483e','R':'#a02020'})

FR=['idle0','idle1','walk0','walk1','walk2','walk3','cast']
POSE={'idle0':(0,0,0),'idle1':(0,1,0),'walk0':(1,0,1),'walk1':(0,-1,0),'walk2':(2,0,-1),'walk3':(0,-1,0),'cast':(0,0,0)}

def hands(v,fr):
    legp,dy,sw=POSE[fr]
    w=v['weapon']
    hb=(6,25+sw*-1)
    if w in ('sword','bigsword','holysword'): hf=(20,23+sw)
    elif w in ('staff','firestaff','holystaff','mace','moonstaff'): hf=(19,24+sw)
    elif w in ('bow','longbow'): hf=(19,22+sw)
    elif w=='book': hf=(18,25+sw)
    else: hf=(18,25+sw)
    if fr=='cast':
        if w in ('bow','longbow'): hf=(21,21)
        elif w=='fist': hf=(21,21)
        elif w=='book': hf=(20,21)
        else: hf=(hf[0]+1,hf[1]-5)
    if v['shield'] and fr!='cast': hb=(6,24+(-sw))
    return hb,hf

def compose_frame(v,fr):
    legp,dy,sw=POSE[fr]
    body=v['body']
    U=G()
    if body.get('cape'): cape(U,{'cape':1},sway=(1 if fr in ('walk1','walk3') else 0))
    if 'quiver' in v['extra']: quiver(U)
    torso(U,body)
    hb,hf=hands(v,fr)
    back_arm(U,body,hb)
    if v['shield']: w_shield(U,hb,v['shield'])
    hd=head_variant(v)
    for y in range(18):
        for x in range(W):
            if hd[y][x]!='.': U[y][x]=hd[y][x]
    w=v['weapon']
    # weapon behind the hand
    if w=='sword': w_sword(U,hf)
    elif w=='bigsword': w_sword(U,hf,big=True)
    elif w=='holysword': w_sword(U,hf,big=True,col=('W','i','I'))
    elif w=='staff': w_staff(U,hf)
    elif w=='firestaff': w_staff(U,hf,orb=('y','o','O'),tall=1)
    elif w=='moonstaff': w_staff(U,hf,top='crescent',tall=1)
    elif w=='holystaff': w_staff(U,hf,top='cross',tall=2)
    elif w=='mace': w_mace(U,hf)
    elif w=='bow': w_bow(U,hf)
    elif w=='longbow': w_bow(U,hf,big=True)
    front_arm(U,body,hf)
    if w=='book': w_book(U,hf)
    if w=='fist': w_fist(U,hf);w_fist(U,hb)
    L=G();legs(L,legp,body)
    out=G()
    for y in range(H):
        for x in range(W):
            if L[y][x]!='.': out[y][x]=L[y][x]
    for y in range(H):
        yy=y+dy
        if not 0<=yy<H: continue
        for x in range(W):
            if U[y][x]!='.': out[yy][x]=U[y][x]
    return out

def palette(v):
    cols=dict(PAL);cols.update(HERO_COLS[v['cls']])
    if v['job']: cols.update(JOB_COLS[v['job']])
    cols.setdefault('&','#3a2a1a');cols['&']=cols.get('&')
    cols.update(v['pal'])
    if '&' not in v['pal']:
        from colorsys import rgb_to_hls
    return cols

def hexrgb(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def mixc(a,b,t): return tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))
def to_rgb(g,cols):
    out=[[None]*W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            c=g[y][x]
            if c=='.':continue
            out[y][x]=hexrgb(cols.get(c,'#ff00ff'))
    return out
def selout(img):
    dark=hexrgb(DARK);o=[r[:] for r in img]
    for y in range(H):
        for x in range(W):
            if img[y][x] is not None: continue
            nb=[img[yy][xx] for xx,yy in ((x-1,y),(x+1,y),(x,y-1),(x,y+1)) if 0<=xx<W and 0<=yy<H and img[yy][xx] is not None]
            if nb:
                # darkest neighbour tinted toward outline colour
                n=min(nb,key=lambda c:sum(c))
                o[y][x]=mixc(n,dark,.78)
    return o
def frames_rgb(vname):
    v=V[vname];cols=palette(v)
    return [selout(to_rgb(compose_frame(v,fr),cols)) for fr in FR]

def sheet(names,out,scale=6):
    rows=[]
    for n in names:
        fr=frames_rgb(n);rows.append(fr)
    im=Image.new('RGBA',(len(FR)*(W*scale+8)+8,len(names)*(H*scale+8)+8),(40,44,70,255));p=im.load()
    for r,frs in enumerate(rows):
        for c,img in enumerate(frs):
            ox=8+c*(W*scale+8);oy=8+r*(H*scale+8)
            for y in range(H):
                for x in range(W):
                    col=img[y][x]
                    if col is None:continue
                    for yy in range(scale):
                        for xx in range(scale): p[ox+x*scale+xx,oy+y*scale+yy]=col+(255,)
    im.save(out)

if __name__=='__main__':
    names=list(V.keys())
    sheet(names[:6],'/tmp/shots/h2_a.png',5)
    sheet(names[6:],'/tmp/shots/h2_b.png',5)
    print('ok')

CHARS=[c for c in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&*+,-/:;<=>?@^_`{}()[]'"]
def rle(row):
    out=[];i=0
    while i<len(row):
        j=i
        while j<len(row) and row[j]==row[i]: j+=1
        n=j-i
        if n>=4: out.append(row[i]+'~'+format(n,'x') if n<16 else row[i]+'~'+'0123456789abcdefghijklmnopqrstuvwxyz'[n])
        else: out.append(row[i]*n)
        i=j
    return ''.join(out)
B36='0123456789abcdefghijklmnopqrstuvwxyz'
def rle(row):
    out=[];i=0
    while i<len(row):
        j=i
        while j<len(row) and row[j]==row[i]: j+=1
        n=j-i
        out.append(row[i]+'~'+B36[n] if n>=4 else row[i]*n)
        i=j
    return ''.join(out)
def tip_of(v):
    legp,dy,sw=POSE['cast'];hb,hf=hands(v,'cast');w=v['weapon'];hx,hy=hf
    if w in('sword',):return(hx+1,hy-12)
    if w in('bigsword','holysword'):return(hx+1,hy-14)
    if w=='staff':return(hx+1,hy-11)
    if w in('firestaff','moonstaff'):return(hx+1,hy-12)
    if w=='holystaff':return(hx+1,hy-14)
    if w=='mace':return(hx+1,hy-7)
    if w in('bow','longbow'):return(hx+3,hy)
    if w=='book':return(hx+4,hy-4)
    return(hx+1,hy)
def export_heroes():
    out={}
    for name,v in V.items():
        imgs=frames_rgb(name);cmap={};rows_all=[]
        for img in imgs:
            rows=[]
            for y in range(H):
                r=''
                for x in range(W):
                    c=img[y][x]
                    if c is None: r+='.';continue
                    if c not in cmap: cmap[c]=CHARS[len(cmap)]
                    r+=cmap[c]
                rows.append(rle(r))
            rows_all.append('|'.join(rows))
        pal={ch:'#%02x%02x%02x'%c for c,ch in cmap.items()}
        out[name]={'p':pal,'f':rows_all,'t':list(tip_of(v))}
    return out
