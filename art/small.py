from monsters import G,px,rect,ell,line,shade,finalize
from sprites import PAL,render
from PIL import Image
S={}
def pslime(f=0):
    g=G(13,11);sq=1 if f else 0
    ell(g,6.5,6.6+sq*.3,5.4+sq*.4,3.8-sq*.3,'2');rect(g,6,2+sq,2,1,'2');rect(g,5,3+sq,4,1,'2')
    shade(g,'2','1','3');px(g,4,4+sq,'w');px(g,4,5+sq,'w')
    px(g,5,6+sq,'k');px(g,8,6+sq,'k');px(g,6,7+sq,'k');px(g,7,7+sq,'k');px(g,4,7+sq,'p');px(g,9,7+sq,'p')
    return g
S['p_gosmo']=([pslime(0),pslime(1)],{'1':'#ffd6ea','2':'#ff9ed0','3':'#d05a94'})
def pwolf(f=0):
    g=G(15,11)
    for i,x in enumerate((3,5,9,11)):rect(g,x,8,1,2 if (i%2==0)==(f==0) else 1,'I')
    ell(g,6.5,6.5,5,2.6,'i');shade(g,'i','W','I')
    ell(g,11,4.6,2.8,2.4,'i');shade(g,'i','W','I');rect(g,13,5,2,1,'W');px(g,14,5,'k')
    px(g,10,2,'I');px(g,12,2,'I');px(g,11,4,'k');line(g,1,5,0,3,'i')
    return g
S['p_lobinho']=([pwolf(0),pwolf(1)],{})
def pbat(f=0):
    g=G(15,9)
    for i in range(5):
        if f==0: rect(g,5-i,3-i//2,1,3+(i%2),'2');rect(g,9+i,3-i//2,1,3+(i%2),'2')
        else: rect(g,5-i,4+i//2,1,2,'2');rect(g,9+i,4+i//2,1,2,'2')
    ell(g,7.5,4.5,2.6,2.6,'2');px(g,6,1,'2');px(g,9,1,'2');shade(g,'2','1','3')
    px(g,6,4,'r');px(g,9,4,'r')
    return g
S['p_morceguinho']=([pbat(0),pbat(1)],{'1':'#d0a8ff','2':'#9a6ad8','3':'#5a3a90'})
def falcon(f=0):
    g=G(17,11)
    if f==0:
        for i in range(6): rect(g,7-i,4-i//2,1,2,'M');rect(g,9+i,4-i//2,1,2,'M')
    else:
        for i in range(6): rect(g,7-i,5+i//3,1,2,'M');rect(g,9+i,5+i//3,1,2,'M')
    ell(g,8.5,5.5,2.2,3.4,'M');shade(g,'M','m','d')
    rect(g,8,8,1,2,'d');px(g,7,9,'d');px(g,9,9,'d')
    px(g,8,2,'x');px(g,8,1,'Y');px(g,7,3,'k');px(g,9,3,'k')
    return g
S['falcao']=([falcon(0),falcon(1)],{})
def gem(c1,c2,c3,size):
    w=5 if size==0 else 7;h=7 if size==0 else 9
    g=G(w+2,h+2);cx=(w+2)/2;cy=(h+2)/2
    for y in range(h+2):
        for x in range(w+2):
            if abs(x+.5-cx)/(w/2)+abs(y+.5-cy)/(h/2)<=1: g[y][x]='2'
    shade(g,'2','1','3');
    px(g,int(cx)-1,int(cy)-1,'w')
    return g
S['gem0']=([gem(0,0,0,0)],{'1':'#d8fbff','2':'#4fd8ff','3':'#1a7ab0'})
S['gem1']=([gem(0,0,0,0)],{'1':'#d8ffe6','2':'#4fff9a','3':'#16a050'})
S['gem2']=([gem(0,0,0,1)],{'1':'#ffd8ea','2':'#ff4a8a','3':'#a01a50'})
def coin():
    g=G(9,9);ell(g,4.5,4.5,3.6,3.6,'Y');shade(g,'Y','y','z');rect(g,4,3,1,3,'z');px(g,3,2,'x');return g
S['coin']=([coin()],{})
def meat():
    g=G(13,9);rect(g,8,3,4,2,'x');px(g,12,2,'x');px(g,12,5,'x');ell(g,5,4.5,4.4,3.4,'R');shade(g,'R','r','e');px(g,3,3,'p');return g
S['meat']=([meat()],{})
def magnet():
    g=G(11,11);rect(g,1,2,3,8,'R');rect(g,7,2,3,8,'R');rect(g,1,1,9,2,'R');shade(g,'R','r','e');rect(g,1,8,3,2,'W');rect(g,7,8,3,2,'W');return g
S['magnet']=([magnet()],{})
def chest():
    g=G(17,13);rect(g,1,4,15,8,'M');rect(g,1,2,15,3,'m');shade(g,'M','m','d');rect(g,1,5,15,1,'Y');rect(g,7,4,3,4,'Y');px(g,8,6,'k');
    for x in (1,15):rect(g,x,2,1,10,'z')
    return g
S['chest']=([chest()],{})
def crystal():
    g=G(11,15)
    for y in range(15):
        hw=min(y,14-y)*0.55
        for x in range(11):
            if abs(x+.5-5.5)<=hw: g[y][x]='2'
    shade(g,'2','1','3');px(g,4,4,'w');px(g,4,5,'w');return g
S['crystal']=([crystal()],{'1':'#ffffff','2':'#b45cff','3':'#5a1a9a'})
def card():
    g=G(11,14);rect(g,1,1,9,12,'x');rect(g,2,2,7,6,'C');rect(g,2,9,7,1,'z');rect(g,2,11,5,1,'z');shade(g,'x','w','X');px(g,4,4,'w');return g
S['card']=([card()],{})
def holyshield(f=0):
    g=G(13,13)
    if f==0:
        ell(g,6.5,6.5,6.2,6.2,'Y');shade(g,'Y','y','z')
        ell(g,6.5,6.5,4.4,4.4,'b');shade(g,'b','C','B')
        rect(g,6,3,1,7,'w');rect(g,4,5,5,1,'w');px(g,6,4,'y');px(g,5,5,'y');px(g,7,5,'y')
        px(g,3,3,'w');px(g,4,2,'x')
    else:
        rect(g,4,1,5,11,'Y');rect(g,5,0,3,13,'Y');shade(g,'Y','y','z');rect(g,6,1,1,11,'b');rect(g,6,3,1,4,'w')
    return g
S['holyshield']=([holyshield(0),holyshield(1)],{})
if __name__=='__main__':
    tiles=[]
    for name,(frames,cols) in S.items():
        c=dict(PAL);c.update(cols)
        for fr in frames: tiles.append(render(finalize(fr),c,8))
    x=10;y=10;rowh=0;Wd=1200
    sheet=Image.new('RGBA',(Wd,600),(40,44,70,255))
    for t in tiles:
        if x+t.width>Wd: x=10;y+=rowh+10;rowh=0
        sheet.paste(t,(x,y),t);x+=t.width+12;rowh=max(rowh,t.height)
    sheet.crop((0,0,Wd,y+rowh+10)).save('/tmp/shots/small.png');print('ok')
