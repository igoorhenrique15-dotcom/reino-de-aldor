from monsters import G,px,rect,ell,line,shade,finalize
from sprites import PAL,render
from PIL import Image
B={}
def alfa(f=0):
    g=G(40,28);w=1 if f else 0
    # tail
    for i in range(6):
        ell(g,6-i*0.6,13-i*1.3,2.6-i*0.2,2.2,'2')
    # legs
    for i,x in enumerate((11,15,24,28)):
        lift=(i%2==0)==(w==0)
        rect(g,x,19,3,6-(1 if lift else 0),'3');rect(g,x,24-(1 if lift else 0),4,1,'3')
    ell(g,19,15,12,6.4,'2')
    ell(g,27,12,6,6.5,'4')            # mane
    ell(g,32,10,5.6,4.6,'2')          # head
    rect(g,35,10,4,3,'2');rect(g,36,13,3,1,'3')   # snout
    for (x,y) in ((29,3),(29,4),(30,4),(30,5),(33,3),(33,4),(34,4),(34,5)):px(g,x,y,'2')
    shade(g,'2','1','3');shade(g,'4','w','1')
    px(g,32,8,'r');px(g,33,8,'R');px(g,31,8,'k')
    px(g,38,10,'k');px(g,36,14,'w');px(g,38,14,'w')
    for x in range(14,24,3): line(g,x,12,x+2,10,'1')
    return g
B['alfa']=([alfa(0),alfa(1)],{'1':'#9aa6cc','2':'#56618a','3':'#2c3352','4':'#c8d2ee'})
def colo(f=0):
    g=G(38,36);up=1 if f else 0
    rect(g,11,25,6,9,'2');rect(g,21,25,6,9,'2');rect(g,10,32,8,2,'3');rect(g,20,32,8,2,'3')
    ell(g,19,17,11,10,'2')
    ell(g,19,6,5.5,4.6,'2')
    ay=8 if up else 18
    ell(g,5,ay,4.4,7,'2');ell(g,33,ay,4.4,7,'2')
    ell(g,5,ay+8,5,4,'1');ell(g,33,ay+8,5,4,'1')
    shade(g,'2','1','3')
    for (x0,y0,x1,y1) in ((13,12,17,18),(17,18,15,23),(22,11,25,16),(25,16,24,22),(19,21,21,25)):line(g,x0,y0,x1,y1,'O')
    for (x0,y0,x1,y1) in ((2,ay-2,4,ay+3),(34,ay-1,32,ay+4)):line(g,x0,y0,x1,y1,'o')
    rect(g,17,15,4,4,'o');px(g,18,16,'y');px(g,19,16,'y');px(g,18,17,'y')
    px(g,17,6,'y');px(g,21,6,'y');px(g,17,7,'o');px(g,21,7,'o')
    return g
B['colo']=([colo(0),colo(1)],{'1':'#c2b8a4','2':'#7f766a','3':'#48423b'})
def lich(f=0):
    g=G(36,38);s=1 if f else 0
    # staff
    for y in range(5,36):px(g,30,y,'d')
    ell(g,30.5,3.5,2.6,2.6,'g');px(g,30,2,'l');px(g,29,3,'l')
    # robe
    for y in range(13,35):
        w=5+(y-13)*0.45
        x0=round(17-w);x1=round(17+w)
        for x in range(x0,x1+1):
            if y>=32 and (x+s+y)%3==0: continue
            px(g,x,y,'u')
    ell(g,9,19,3.2,5.4,'u');ell(g,25,19,3.2,5.4,'u')
    ell(g,17,10,7.4,7.4,'u')
    shade(g,'u','V','U')
    ell(g,17,11,4.2,4.4,'x');shade(g,'x','w','X')
    px(g,15,11,'c');px(g,19,11,'c');px(g,15,10,'C');px(g,19,10,'C');rect(g,15,14,5,1,'X');px(g,16,14,'k');px(g,18,14,'k')
    for x in (12,15,17,19,22):px(g,x,2,'Y');px(g,x,1 if x in(12,17,22) else 2,'Y')
    rect(g,12,3,11,2,'Y');px(g,17,3,'c');shade(g,'Y','y','z')
    rect(g,8,24,3,2,'x');rect(g,27,24,4,2,'x')
    rect(g,13,20,9,1,'Y');px(g,17,21,'Y');px(g,17,22,'g')
    return g
B['lich']=([lich(0),lich(1)],{'u':'#4c2c74','U':'#29163f','V':'#7c58b0','g':'#5dff8a','l':'#d8ffe0'})
if __name__=='__main__':
    tiles=[]
    for name,(frames,cols) in B.items():
        c=dict(PAL);c.update(cols)
        for fr in frames: tiles.append(render(finalize(fr),c,6))
    Wd=sum(t.width+12 for t in tiles)+10;Hh=max(t.height for t in tiles)+20
    sheet=Image.new('RGBA',(Wd,Hh),(40,44,70,255));x=10
    for t in tiles: sheet.paste(t,(x,10),t);x+=t.width+12
    sheet.save('/tmp/shots/bosses2.png');print('ok')
