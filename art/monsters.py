# Procedural + hand-detailed pixel monsters. Output: grids of chars (palette shared with sprites.PAL + slots 1..6)
from sprites import PAL, outline, render
from PIL import Image

def G(w,h): return [['.']*w for _ in range(h)]
def px(g,x,y,c):
    if 0<=y<len(g) and 0<=x<len(g[0]): g[y][x]=c
def rect(g,x,y,w,h,c):
    for yy in range(y,y+h):
        for xx in range(x,x+w): px(g,xx,yy,c)
def ell(g,cx,cy,rx,ry,c,cond=None):
    for y in range(len(g)):
        for x in range(len(g[0])):
            dx=(x+.5-cx)/rx;dy=(y+.5-cy)/ry
            if dx*dx+dy*dy<=1 and (cond is None or cond(x,y)): g[y][x]=c
def line(g,x0,y0,x1,y1,c):
    dx=abs(x1-x0);dy=-abs(y1-y0);sx=1 if x0<x1 else -1;sy=1 if y0<y1 else -1;err=dx+dy
    while True:
        px(g,x0,y0,c)
        if x0==x1 and y0==y1:break
        e2=2*err
        if e2>=dy:err+=dy;x0+=sx
        if e2<=dx:err+=dx;y0+=sy
def shade(g,mid,light,dark,only=None):
    """top/left edge pixels of colour `mid` -> light, bottom/right edge -> dark"""
    h=len(g);w=len(g[0]);o=[r[:] for r in g]
    def emp(x,y): return not(0<=x<w and 0<=y<h) or g[y][x]=='.'
    for y in range(h):
        for x in range(w):
            if g[y][x]!=mid:continue
            if emp(x,y+1) or emp(x+1,y+1) and emp(x,y+2): o[y][x]=dark
            elif emp(x,y-1) or emp(x-1,y): o[y][x]=light
    for y in range(h): g[y]=o[y]
def grid_str(g): return [''.join(r) for r in g]

M={}   # name -> (grid rows, palette overrides, frames list)

# ---------- slime (gota) 18x15 : slots 1 light 2 mid 3 dark ----------
def slime(f=0):
    g=G(18,15);sq=1 if f else 0
    ell(g,9,9.2+sq*.4,7.6+sq*.4,5.6-sq*.4,'2')
    for y,(a,b) in {2:(8,9),3:(7,10),4:(6,11)}.items():
        if not sq or y>2: rect(g,a,y,b-a+1,1,'2')
    shade(g,'2','1','3')
    px(g,5,6,'w');px(g,5,7,'w');px(g,6,6,'w');px(g,4,8,'1')
    # eyes
    ey=8+sq
    for ex in (7,11):
        px(g,ex,ey,'k');px(g,ex,ey+1,'k');px(g,ex+1,ey,'k');px(g,ex+1,ey+1,'k');px(g,ex,ey,'w')
    px(g,9,ey+2,'k');px(g,10,ey+2,'k')
    px(g,6,ey+2,'p');px(g,13,ey+2,'p')
    return g
M['gota']=([slime(0),slime(1)],{'1':'#c8ff9a','2':'#7fe06a','3':'#3a9a3e'})

# ---------- bee (abelha) 18x15 facing right ----------
def bee(f=0):
    g=G(18,15)
    wy=3 if f==0 else 5
    ell(g,7,wy,3,2.2,'F');ell(g,10.5,wy-.3,2.6,2,'F')
    ell(g,8,9,6,4.2,'y')
    shade(g,'y','x','Y')
    for x in (5,6,9,10):
        for y in range(5,14):
            if g[y][x] in 'yxY': g[y][x]='K' if x in(6,10) else 'D'
    ell(g,13.5,8,3,3,'y');shade(g,'y','x','Y')
    px(g,14,7,'k');px(g,15,7,'k');px(g,14,8,'k');px(g,15,8,'w')
    px(g,1,9,'k');px(g,2,9,'D')
    line(g,14,5,16,2,'K');px(g,17,2,'K')
    for y in range(len(g)):
        for x in range(len(g[0])):
            if g[y][x]=='F' and (x==6 or x==10) : g[y][x]='c'
    return g
M['abelha']=([bee(0),bee(1)],{})

# ---------- mushroom (cogumelo) 18x17 ----------
def mush(f=0):
    g=G(18,17);b=1 if f else 0
    rect(g,5,8+b,8,7-b,'x');shade(g,'x','w','X')
    ell(g,9,7+b,8.4,5.2,'2',lambda x,y:y<=7+b)
    rect(g,1,7+b,16,1,'2')
    shade(g,'2','1','3')
    for (x,y) in [(4,4),(5,4),(4,5),(11,3),(12,3),(13,5),(8,2),(14,6)]:
        px(g,x,y+b,'w')
    for ex in (7,10):
        px(g,ex,10+b,'k');px(g,ex,11+b,'k')
    px(g,6,12+b,'p');px(g,11,12+b,'p')
    return g
M['cogumelo']=([mush(0),mush(1)],{'1':'#ff9a8a','2':'#ef4a3e','3':'#a42222'})

# ---------- wolf (lobo) 22x15 facing right ----------
def wolf(f=0):
    g=G(22,15)
    legs=[(4,11),(7,11),(12,11),(15,11)]
    for i,(x,y) in enumerate(legs):
        dy=(1 if (i%2==0)==(f==0) else 0)
        rect(g,x,y,2,3-dy,'I')
    ell(g,9.5,8.5,7,3.6,'i');shade(g,'i','W','I')
    ell(g,9,10.4,4.5,1.4,'W',lambda x,y:g[y][x]!='.')
    line(g,3,7,1,4,'i');line(g,2,7,0,5,'i');px(g,1,3,'W')
    ell(g,16.5,6.5,3.6,3.2,'i');shade(g,'i','W','I')
    rect(g,18,7,3,2,'W');px(g,21,7,'k');px(g,20,9,'I')
    px(g,14,2,'I');px(g,14,3,'i');px(g,15,3,'i');px(g,17,2,'I');px(g,17,3,'i');px(g,18,3,'i')
    px(g,17,6,'y');px(g,18,6,'k')
    return g
M['lobo']=([wolf(0),wolf(1)],{})

# ---------- skeleton 18x19 ----------
def skel(f=0):
    g=G(18,19);s=1 if f else 0
    ell(g,9,5,5,4.4,'W');shade(g,'W','w','i')
    rect(g,6,8,7,2,'W')
    for x in (6,7):px(g,x,4,'k');px(g,x,5,'k')
    for x in (11,12):px(g,x,4,'k');px(g,x,5,'k')
    px(g,7,5,'r');px(g,11,5,'r')
    px(g,9,6,'K');px(g,7,9,'K');px(g,9,9,'K');px(g,11,9,'K')
    rect(g,9,10,1,5,'W')
    for y in (11,13): rect(g,6,y,7,1,'W')
    rect(g,7,15,5,1,'W')
    line(g,6,11,4,14-s,'W');line(g,12,11,14,14-s,'W')
    line(g,8,16,7-s,18,'W');line(g,10,16,11+s,18,'W')
    return g
M['esqueleto']=([skel(0),skel(1)],{})

# ---------- golem 24x22 slots 1 light 2 mid 3 dark ----------
def golem(f=0):
    g=G(24,22);b=1 if f else 0
    ell(g,3.5,12+b,3,4,'2');ell(g,20.5,12-b,3,4,'2')
    rect(g,5,3,14,16,'2');ell(g,12,4,7,3,'2')
    rect(g,7,19,4,2,'3');rect(g,13,19,4,2,'3')
    shade(g,'2','1','3')
    for (x,y) in [(8,7),(9,8),(9,9),(8,10),(15,12),(16,13),(16,14),(6,15),(7,16)]:px(g,x,y,'Z')
    for ex in (9,14):
        px(g,ex,6,'o');px(g,ex+1,6,'y');px(g,ex,7,'O');px(g,ex+1,7,'o')
    for (x,y) in [(11,11),(12,11),(11,12),(12,12),(10,12),(13,12),(11,13),(12,13)]:px(g,x,y,'o')
    px(g,11,12,'y');px(g,12,12,'y')
    return g
M['golem']=([golem(0),golem(1)],{'1':'#c9c2b2','2':'#8f8778','3':'#57514a'})

# ---------- scorpion 22x16 facing right slots 1-3 ----------
def scorp(f=0):
    g=G(22,16);s=1 if f else 0
    for i,x in enumerate((6,9,12)):
        d=s if i%2 else -s
        line(g,x,10,x-2,13+d,'3');line(g,x,9,x-2,6-d,'3')
    ell(g,10,10,6.5,3.2,'2')
    ell(g,4,9,2.6,2.2,'2')
    line(g,3,8,2,5,'2');line(g,2,5,3,2,'2');line(g,3,2,6,1,'2');line(g,6,1,8,2,'2')
    px(g,9,3,'y');px(g,9,2,'y');px(g,10,3,'Y')
    shade(g,'2','1','3')
    ell(g,18,8,2.4,1.6,'2');ell(g,18,12,2.4,1.6,'2');px(g,20,8,'1');px(g,20,12,'1')
    px(g,14,9,'k');px(g,15,9,'k');px(g,14,10,'w')
    return g
M['escorpiao']=([scorp(0),scorp(1)],{'1':'#ff9a6a','2':'#d0603a','3':'#8a3018'})

# ---------- cactus 18x20 ----------
def cact(f=0):
    g=G(18,20);b=1 if f else 0
    rect(g,6,3+b,6,16-b,'g');ell(g,9,3.5+b,3,2.4,'g')
    rect(g,2,8+b,3,5,'g');rect(g,3,12+b,3,2,'g')
    rect(g,13,6+b,3,5,'g');rect(g,12,10+b,3,2,'g')
    shade(g,'g','l','G')
    for (x,y) in [(7,6),(10,9),(8,13),(11,15),(3,9),(14,7)]:px(g,x,y+b,'x')
    for (x,y) in [(8,0),(9,0),(8,1),(10,1),(9,1)]:px(g,x,y+b,'P')
    px(g,9,1+b,'y')
    px(g,7,7+b,'k');px(g,7,8+b,'k');px(g,11,7+b,'k');px(g,11,8+b,'k')
    px(g,6,6+b,'k');px(g,12,6+b,'k')
    rect(g,8,10+b,3,1,'k')
    return g
M['cacto']=([cact(0),cact(1)],{})

# ---------- mummy 18x20 facing right ----------
def mummy(f=0):
    g=G(18,20);s=1 if f else 0
    ell(g,8,5,4.6,4.2,'x')
    rect(g,4,9,8,8,'x')
    rect(g,11,10+s,5,2,'x');rect(g,11,13-s,4,2,'x')
    rect(g,5,17,2,2,'X');rect(g,9,17,2,2,'X')
    shade(g,'x','w','X')
    for y in range(2,17,2):
        for x in range(3,16):
            if g[y][x] in 'xwX' and (x+y)%5==0: g[y][x]='Q'
    rect(g,5,4,7,2,'K')
    px(g,7,4,'r');px(g,10,4,'r');px(g,7,5,'e');px(g,10,5,'e')
    return g
M['mumia']=([mummy(0),mummy(1)],{})

# ---------- bat 22x14 slots 1-3 ----------
def bat(f=0):
    g=G(22,14)
    if f==0:
        for i in range(8):
            rect(g,11-2-i,5-i//3,1,4+(i%3),'2');rect(g,11+1+i,5-i//3,1,4+(i%3),'2')
    else:
        for i in range(8):
            rect(g,11-2-i,6+i//3,1,3,'2');rect(g,11+1+i,6+i//3,1,3,'2')
    ell(g,11,7,3.4,3.6,'2')
    px(g,9,3,'2');px(g,13,3,'2')
    shade(g,'2','1','3')
    px(g,10,6,'r');px(g,12,6,'r');px(g,10,9,'w');px(g,12,9,'w')
    return g
M['morcego']=([bat(0),bat(1)],{'1':'#b88ae8','2':'#7a4ab8','3':'#45256e'})

# ---------- ghost 18x18 ----------
def ghost(f=0):
    g=G(18,18)
    ell(g,9,7.5,6.6,6.6,'F')
    rect(g,3,8,13,6,'F')
    for x in range(3,16):
        if (x+f)%4<2: px(g,x,14,'F');px(g,x,15,'F')
    shade(g,'F','f','E')
    rect(g,6,6,2,3,'n');rect(g,11,6,2,3,'n');px(g,6,6,'c');px(g,11,6,'c')
    rect(g,8,10,3,2,'n')
    return g
M['fantasma']=([ghost(0),ghost(1)],{})

# ---------- BOSSES ----------
def king(f=0):
    g=G(36,32);sq=1 if f else 0
    ell(g,18,20+sq*.6,15+sq,10.5-sq*.6,'2')
    for y,(a,b) in {9:(16,19),10:(14,21),11:(12,23)}.items(): rect(g,a,y+sq,b-a+1,1,'2')
    shade(g,'2','1','3')
    for (x,y) in [(9,14),(10,14),(9,15),(8,16),(11,13)]:px(g,x,y+sq,'w')
    # crown
    cy=4+sq
    rect(g,11,cy+4,14,3,'Y');
    for i,x in enumerate((11,15,19,23)):
        rect(g,x,cy+1 if i in(1,2) else cy+2,2,3,'Y')
    for x in (12,18,24):px(g,x,cy+5,'r')
    px(g,18,cy+5,'c')
    for y in range(cy+1,cy+7):
        for x in range(11,26):
            if g[y][x]=='Y' and (g[y-1][x]=='.' ):g[y][x]='y'
    # eyes
    for ex in (13,21):
        rect(g,ex,17+sq,3,4,'k');px(g,ex,17+sq,'w');px(g,ex+1,17+sq,'w')
    rect(g,16,23+sq,4,1,'k');px(g,11,22+sq,'p');px(g,12,22+sq,'p');px(g,24,22+sq,'p');px(g,25,22+sq,'p')
    return g
M['rei']=([king(0),king(1)],{'1':'#c8ff9a','2':'#7fe06a','3':'#3a9a3e'})

def knight(f=0):
    g=G(32,34);s=1 if f else 0
    # cape
    for y in range(12,31):
        w=6+(y-12)//2
        rect(g,16-w,y,w*2,1,'u')
    shade(g,'u','V','U')
    # body armor
    rect(g,10,13,12,12,'j');rect(g,9,14,14,9,'j')
    ell(g,8,14,3.4,2.6,'I');ell(g,24,14,3.4,2.6,'I')
    rect(g,11,25,4,6,'j');rect(g,17,25,4,6,'j')
    shade(g,'j','I','K');shade(g,'I','i','j')
    # helmet
    ell(g,16,8,6,6,'j');shade(g,'j','I','K')
    rect(g,11,8,10,2,'k');rect(g,12,8,8,1,'r');px(g,16,9,'r');px(g,15,9,'R')
    for y in range(0,4):px(g,16,y+1,'V');px(g,15,y+2,'u')
    # belt
    rect(g,10,21,12,1,'U');px(g,16,21,'y')
    # sword (right side, raised)
    for y in range(1,24):px(g,27,y,'W');px(g,28,y,'i')
    px(g,27,0,'W');rect(g,25,24,6,1,'Y');rect(g,27,25,2,3,'d')
    return g
M['cav']=([knight(0),knight(1)],{})

def dragon(f=0):
    g=G(40,34);w=1 if f else 0
    # wings
    for side in (-1,1):
        cx=20+side*11
        for i in range(10):
            x=20+side*(6+i);top=6+i//2-(3 if w==0 else -1)+ (0 if i<5 else (i-5))
            rect(g,x,max(0,top),1,14-i//2,'3')
    shade(g,'3','2','e')
    # body
    ell(g,20,20,9,8.5,'2');shade(g,'2','1','3')
    ell(g,20,23,5.5,5,'o');shade(g,'o','y','O')
    for y in (21,23,25):
        for x in range(16,25):
            if g[y][x] in 'oyO':g[y][x]='O'
    # head
    ell(g,20,9,6.4,5.6,'2');shade(g,'2','1','3')
    rect(g,16,13,8,2,'2');rect(g,17,14,6,1,'3')
    # horns
    for side in (-1,1):
        x=20+side*4
        line(g,x,5,x+side*3,1,'x');line(g,x+side,5,x+side*4,2,'x')
    # eyes
    for ex in (16,23):
        px(g,ex,8,'y');px(g,ex+1,8,'y');px(g,ex,9,'o');px(g,ex+1,9,'k')
    px(g,18,13,'k');px(g,21,13,'k')
    # claws
    for x in (13,26):rect(g,x,27,2,2,'x')
    return g
M['drag']=([dragon(0),dragon(1)],{'1':'#ff8a6a','2':'#e0483a','3':'#9a2822'})

def finalize(g):
    return outline([r[:] for r in g])

if __name__=='__main__':
    tiles=[]
    for name,(frames,cols) in M.items():
        c=dict(PAL);c.update(cols)
        for fr in frames:
            tiles.append(render(finalize(fr),c,6))
    x=10;y=10;rowh=0;W=1400
    sheet=Image.new('RGBA',(W,900),(40,44,70,255))
    for t in tiles:
        if x+t.width>W: x=10;y+=rowh+10;rowh=0
        sheet.paste(t,(x,y),t);x+=t.width+10;rowh=max(rowh,t.height)
    sheet.crop((0,0,W,y+rowh+10)).save('/tmp/shots/monsters.png')
    print('ok')
