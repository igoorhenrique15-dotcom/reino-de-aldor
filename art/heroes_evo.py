# Second and third evolution of the 16 specialisations (32 heroes): <class>_<job>_2 and <class>_<job>_3
from evolib import *
B='body';HM='heads_human_male';HE='heads_human_male_elderly';HG='heads_human_male_gaunt'
E={}
def soft(n,v):
    """cloth uses mostly the two lightest colours of the palette: keep them rich instead of pale"""
    rc=recipes(DEFS[n]);one=lambda c,m:(lambda C:['#%02x%02x%02x'%tuple(round(C[int(x)][k]*(1-x%1)+C[min(5,int(x)+1)][k]*(x%1)) for k in range(3)) for x in (0,.8,1.6,2.4,3.1,3.9)])([hx(q) for q in c]) if m=='cloth' and isinstance(c,list) and c[0][0]=='#' and c not in(BRANCO,PLAT) else c
    if not rc or not isinstance(v,list): return v
    if v[0][0]=='#': return one(v,rc[0].get('material'))
    return [one(c,rc[min(i,len(rc)-1)].get('material')) for i,c in enumerate(v)]
def add(n,att,it,ex=(),staff=None,skin='light',aura=None,**k):
    x=[];it=[(q[0],soft(q[0],q[1]),*q[2:]) for q in it]
    for q in ex: x+=q if isinstance(q,list) else [q]
    E[n]=dict(att=att,it=it,ex=x,staff=staff,skin=skin,aura=aura,**k)
# ---- colours, dark -> light (6 steps like the LPC palettes)
GOLD=R('2e1a10 7a4208 b87410 e8a820 ffd850 fff8b8');PLAT=R('20202e 585a74 8c90ac bcc2d8 e6ecf8 ffffff');OBS=R('0a0812 1c1828 302a44 4a4464 7a7498 c0bce0')
CRIM=R('20060c 5a0a18 961424 d02a34 f45a50 ffb09a');ROYAL=R('140a2a 2e1660 5228a0 7c48d8 aa84f8 e2d0ff');AZUL=R('08102c 14286a 2048b0 3a78e8 78b4ff d8f0ff');BRANCO=R('3a3048 8478a0 b4b0d0 dcdcf0 f4f4ff ffffff')
VERDE=R('08200e 12482a 1c7a3c 38b050 80e070 e0ffb0');TEAL=R('041c24 0a4650 107a80 20b8b0 70f0d8 e0fff4');LAVA=R('1a0408 5a0c08 a82408 f05a10 ffa830 fff0a0');NOITE=R('06061a 10123c 1c2466 30409c 5a74d8 b0c8ff')
ROSA=R('2c0620 6a1048 b02070 ec4a9c ff90c4 ffe0f0');OURO2=R('3a2008 90580c d08c14 f8c838 ffec88 ffffff');CHUMBO=R('100c18 2a2434 484056 6e667e 9c94ac dcd4e8');MATA=R('0c1408 28340e 46581c 6c8430 9cb84c dce890');COURO=R('1c0e0a 44220e 6e3c18 9c6228 cc9448 f0d090')
SANG=R('160206 3c0410 700818 a81020 e02c30 ff8a70');CIANO=R('061a34 0c3e6c 1470ac 28b0e0 78e8ff e8ffff');OSSO=R('2a2018 6a5a44 a09070 ccc09c ece4c8 ffffff');FANT=R('04180c 0c4420 18803a 38c85c 90ff8c f0ffd0')
t=lambda r:[hx(c) for c in r]
def H_(eye,hair,col,brow='eyebrows_thin',head=HM,skin='light',beard=None):
    r=[(B,skin),(head,[skin,eye]),(hair,col),(brow,col)]
    return r+([(beard,col)] if beard else [])
def plate(a,b=None,skirt=None):
    b=b or a;r=[('legs_armour',a),('feet_armour',b),('feet_plate_toe_thick',b),('torso_armour_plate',a),('arms_armour',b)]
    return r+([('legs_skirts_legion',skirt,{'z':34})] if skirt else [])
def robe(a,b,boot='black'): return [('legs_skirts_plain',a),('legs_skirt_overskirt',b),('feet_boots_basic',boot,{'z':12}),('torso_clothes_longsleeve2',a)]
def cape(a,b=None,kind='cape_solid'): return [(kind,a)]+([('cape_trim',b)] if b else [])
def W(name,var,stops,gl=None,gr=0,ga=(170,70),**k):
    o=dict(ramp=t(stops) if stops else None,**k)
    if not stops: o.pop('ramp')
    if gl:o['glow']=gl;o['ga']=ga
    if gr:o['grow']=1
    return (name,var,o)
def wing(kind,var,stops,rot=0,spread=0,dy=0,gl=None,z=None):
    o=dict(rot=rot,spread=spread,dy=dy)
    if stops:o['ramp']=t(stops)
    if gl:o['glow']=gl;o['ga']=(120,0)
    return (kind,var,o)
# ================= ornaments =================
SX={'s':1,'e':.55,'n':1};CX={'s':96,'e':94,'n':96}
def gem(a,x,y,cols,r=2): ell(a,x,y,r,r*1.2,t(cols)[1:])
def crownp(gold,gems,h=9,n=5,w=11,y=79,band=4):
    G=t(gold)[1:]
    def dr(a,d,ph):
        cx=CX[d];ww=w if d!='e' else w-1.5
        for k in range(n):
            u=-1+2*k/(n-1);x=cx+u*ww;hh=h*(1.25 if k==n//2 else .95 if k%2==0 else .7);poly(a,[(x-3,y),(x+u*2.5,y-hh),(x+3,y)],G)
        poly(a,[(cx-ww-1,y-2),(cx+ww+1,y-2),(cx+ww,y+band),(cx-ww,y+band)],G)
        for k in range(n):
            u=-1+2*k/(n-1);x=cx+u*ww;hh=h*(1.25 if k==n//2 else .95 if k%2==0 else .7);ell(a,x+u*2.5,y-hh-1,1.6,1.6,t(gems)[2:])
        if d!='n': ell(a,cx+(0 if d=='s' else 5),y+1,2.4,2.4,t(gems)[2:])
    return top(dr,col=hx(gold[0]))
def flamecrown(cols,h=20,n=5,w=11,y=79,z=TOP):
    c=t(cols)
    def dr(a,d,ph):
        cx=CX[d]
        for lay,(k0,hh,ww) in enumerate(((0,1,4.6),(1,.68,3.2),(2,.4,1.8))):
            for k in range(n):
                u=-1+2*k/(n-1);x=cx+u*w;q=h*hh*(1.1-.45*abs(u))*(1+.12*math.sin(ph*math.pi/4*2+k*1.9));b=y+abs(u)*2
                poly(a,[(x-ww,b),(x-ww*.9,b-q*.4),(x-ww*.2+u*3,b-q*.62),(x+u*5+math.sin(ph*math.pi/4+k)*1.2,b-q),(x+ww*.8+u*2,b-q*.45),(x+ww,b)],c[1+lay:3+lay+1])
    return top(dr,col=c[0],z=z)
def horns(cols,l=20,curl=1,y=80,w=10,th=4,tip=None,z=None):
    """big curved horns"""
    c=t(cols)
    def dr(a,d,ph):
        for s in ((-1,1) if d!='e' else (-1,.55)):
            x=CX[d]+s*w*(1 if d!='e' else .7);yy=y;an=math.radians(-90+s*62) if d!='e' else math.radians(-90-40+(20 if s>0 else 0));N=int(l)
            for q in range(N):
                f=q/N;r=th*(1-f)*.75+.9;ell(a,x,yy,r,r,(c[1:] if not tip or f<.6 else t(tip)[2:]));x+=math.cos(an);yy+=math.sin(an);an-=(s if d!='e' else -.8)*curl*(.055+.05*f)
    return orn(z or {'s':134,'e':134,'n':134},dr,col=c[0])
def antlers(cols,l=22,glowc=None,y=79):
    c=t(cols)
    def dr(a,d,ph):
        im=Image.fromarray(a);D=ImageDraw.Draw(im)
        for s in ((-1,1) if d!='e' else (-1,.5)):
            b=CX[d]+s*7;P=[(b,y),(b+s*8,y-l*.3),(b+s*11,y-l*.65),(b+s*9,y-l)]
            seg=[P,[P[1],(b+s*15,y-l*.38),(b+s*18,y-l*.62)],[P[2],(b+s*16,y-l*.82),(b+s*17,y-l*1.05)],[(b+s*3,y-l*.12),(b+s*3,y-l*.5)]]
            for wd,cc in ((3,c[2]),(1,c[4])):
                for q in seg: D.line([(round(u),round(v)) for u,v in q],fill=(*cc,255),width=wd)
            if glowc:
                for q in seg: u,v=q[-1];D.ellipse((u-1.5,v-1.5,u+1.5,v+1.5),fill=(*glowc,255))
        im=fin(np.array(im),c[0]);return glow(im,glowc,110,0) if glowc else im
    return top(dr)
def shoulderflame(cols):
    c=t(cols)
    def dr(a,d,ph):
        for s in ((-1,1) if d!='e' else (0,)):
            x=96+s*14 if s else 92
            for lay,(h,w) in enumerate(((15,5),(10,3.4),(5,2))):
                h*=1+.15*math.sin(ph*math.pi/2+s+lay);y=100;poly(a,[(x-w,y),(x-w,y-h*.4),(x+s*2-w*.2,y-h*.6),(x+s*3,y-h),(x+w*.7+s,y-h*.45),(x+w,y)],c[1+lay:4+lay])
    return orn({'s':92,'e':92,'n':107},dr,hat=False,col=c[0])
def shoulderskull():
    def dr(a,d,ph):
        for s in ((-1,1) if d!='e' else (0,)):
            x=96+s*13 if s else 93;skull(a,x,97,.8,d!='n',(90,255,120))
    return orn({'s':92,'e':92,'n':107},dr,hat=False,col=(30,20,24))
def skull(a,x,y,k=1,face=True,eye=(20,16,24)):
    O=t(OSSO);ell(a,x,y,5.6*k,5*k,O[2:]);poly(a,[(x-3*k,y+3*k),(x+3*k,y+3*k),(x+2.6*k,y+6.5*k),(x-2.6*k,y+6.5*k)],O[1:5])
    if face: px_(a,[(round(x-2*k)+u,round(y)+v) for u in (0,-1) for v in (0,1)]+[(round(x+2*k)+u,round(y)+v) for u in (0,1) for v in (0,1)],eye);px_(a,[(round(x),round(y+3*k))],(60,44,40))
def crystal(a,x,y,cols,h=7,w=3,lean=0):
    c=t(cols);poly(a,[(x+lean,y-h),(x+w,y-h*.25),(x+w*.7,y+h*.55),(x,y+h),(x-w*.7,y+h*.55),(x-w,y-h*.25)],c[2:5]);poly(a,[(x+lean,y-h),(x-w,y-h*.25),(x-w*.6,y+h*.4),(x-.4,y+h*.2)],[c[4],c[5]])
def note(a,x,y,cols,two=False):
    c=t(cols);x=round(x);y=round(y)
    if two: ell(a,x-4,y+4,2.6,2.1,c[3:]);ell(a,x+3,y+3,2.6,2.1,c[3:]);px_(a,[(x-2,y+v) for v in range(-5,4)]+[(x+5,y+v) for v in range(-6,3)]+[(x+u,y-5-(u>1)) for u in range(-2,6)]+[(x+u,y-4-(u>1)) for u in range(-2,6)],c[4])
    else: ell(a,x-1,y+4,2.8,2.2,c[3:]);px_(a,[(x+1,y+v) for v in range(-6,4)]+[(x+2,y-5),(x+3,y-4),(x+4,y-3),(x+4,y-2),(x+2,y-4),(x+3,y-3)],c[4])
def swordf(cols):
    c=t(cols)
    def f(a,x,y,k,d):
        s=-1 if x<96 else 1;poly(a,[(x-2,y-12),(x,y-17),(x+2,y-12),(x+2,y+4),(x-2,y+4)],c[3:]);px_(a,[(round(x),round(y+q)) for q in range(-13,4)],c[5]);poly(a,[(x-5,y+4),(x+5,y+4),(x+4,y+6),(x-4,y+6)],t(GOLD)[2:]);px_(a,[(round(x),round(y+q)) for q in (7,8,9,10)],t(CRIM)[3]);ell(a,x,y+12,1.6,1.6,t(GOLD)[3:])
    return f
AR={'s':[(68,78,1),(124,78,1),(62,100,1),(130,100,1)],'e':[(64,74,1),(120,70,1),(58,98,1)],'n':[(68,78,1),(124,78,1),(62,100,1),(130,100,1)]}
AR2={k:v[:2] for k,v in AR.items()}
def collar(cols):
    """tall collar behind the head"""
    c=t(cols)
    def dr(a,d,ph):
        if d=='e': poly(a,[(84,103),(79,87),(85,89),(91,103)],c[1:5])
        else:
            for s in (-1,1): poly(a,[(96,100),(96+s*9,100),(96+s*19,78),(96+s*17,95),(96+s*10,104)],c[1:5])
    return orn({'s':84,'e':84,'n':108},dr,hat=False,col=c[0])
def mitra(cols,tr):
    c,g=t(cols),t(tr)
    def dr(a,d,ph):
        cx=CX[d];w=11 if d!='e' else 9;poly(a,[(cx-w,80),(cx-w-1,70),(cx,54),(cx+w+1,70),(cx+w,80)],c[2:]);poly(a,[(cx-w,78),(cx+w,78),(cx+w,82),(cx-w,82)],g[2:])
        if d!='e': poly(a,[(cx-1.4,58),(cx+1.4,58),(cx+1.4,78),(cx-1.4,78)],g[3:]);poly(a,[(cx-6,67),(cx+6,67),(cx+6,69),(cx-6,69)],g[3:])
        for s in (-1,1): px_(a,[(round(cx+s*(w+1)*q),round(70-16*(1-q))) for q in np.linspace(0,1,24)],g[4])
    return top(dr,col=g[0])
# ================= staff heads (centre 96,56) =================
def SH(k,cols,cols2=None):
    c=t(cols);e=t(cols2 or GOLD)
    def wingsm(a,y=60,l=13,cc=None):
        cc=cc or t(BRANCO)
        for s in (-1,1):
            for q in range(3): poly(a,[(96+s*2,y+q*3),(96+s*(l-q*3),y-7+q*4),(96+s*(l-1-q*3),y-2+q*4),(96+s*3,y+4+q*3)],cc[2:])
    def cross(a,y=52,h=11,w=8,cc=None,th=2):
        cc=cc or e;poly(a,[(96-th,y-h),(96+th,y-h),(96+th,y+h),(96-th,y+h)],cc[2:]);poly(a,[(96-w,y-th-2),(96+w,y-th-2),(96+w,y+th-2),(96-w,y+th-2)],cc[2:])
    def f(a):
        from build_hats import XX,YY
        if k=='asacruz': wingsm(a);cross(a,50,9,7);ell(a,96,48,2.4,2.4,c[2:])
        elif k=='solcruz':
            D=np.hypot(XX-96,YY-50)
            for q in range(12): u=q*math.pi/6;l=20 if q%3==0 else 15;poly(a,[(96+math.cos(u-.13)*10,50+math.sin(u-.13)*10),(96+math.cos(u)*l,50+math.sin(u)*l),(96+math.cos(u+.13)*10,50+math.sin(u+.13)*10)],e[3:])
            m=np.abs(D-10.5)<1.8;a[m]=(*e[3],255);a[np.abs(D-10.5)<.7]=(*e[5],255);cross(a,52,9,6,t(BRANCO),1);ell(a,96,50,3,3,c[2:]);wingsm(a,66,14)
        elif k=='estaca': cross(a,52,14,9,e,2);ell(a,96,50,2.8,2.8,c[2:]);poly(a,[(94,40),(96,33),(98,40)],e[3:])
        elif k=='relic':
            D=np.hypot((XX-96),YY-50);m=np.abs(D-12)<1.7;a[m]=(*e[3],255);a[np.abs(D-12)<.6]=(*e[5],255);cross(a,52,16,12,e,1.6)
            for s in (-1,1): poly(a,[(96+s*12,44),(96+s*20,40),(96+s*13,52)],e[2:])
            ell(a,96,50,5,5.4,c[1:]);ell(a,95,49,2,2,c[4:])
        elif k in('chifreverde','arvore'):
            im=Image.fromarray(a);D=ImageDraw.Draw(im);big_=k=='arvore'
            for s in (-1,1):
                for seg in ([(96,70),(96+s*8,62),(96+s*11,52),(96+s*8,42)],[(96+s*10,56),(96+s*17,50),(96+s*18,42)],[(96+s*9,60),(96+s*17,60)]):
                    for wd,cc in ((3,e[2]),(1,e[4])): D.line([(round(u),round(v)) for u,v in seg],fill=(*cc,255),width=wd)
            a[:]=np.array(im)
            if big_:
                for s in (-1,1):
                    for (x,y) in ((8,40),(18,41),(18,59),(13,49)): ell(a,96+s*x,y,3.6,3.2,t(VERDE)[2:])
                for x,y in ((96,37),(90,40),(102,40)): ell(a,x,y,4.4,3.8,t(VERDE)[2:])
            ell(a,96,53,5.4 if big_ else 5,5.4 if big_ else 5,c[2:]);px_(a,[(94,50),(95,50),(94,51)],c[5])
            for s in (-1,1): poly(a,[(96+s*2,72),(96+s*10,69),(96+s*13,74),(96+s*6,76)],t(VERDE)[2:])
        elif k in('totem','trovao'):
            B2=k=='trovao'
            for s in (-1,1):
                x,y,an=96+s*5,49,-60*s
                for q in range(16 if B2 else 11): r=2.6*(1-q/18);ell(a,x,y,r,r,e[1:]);x+=math.sin(math.radians(-an+90-90))*1.1;y-=math.cos(math.radians(an))*1.1;an+=s*6
            skull(a,96,53,1.15,True,c[4])
            if B2: poly(a,[(96,30),(91,40),(95,40),(92,47),(102,37),(97,37),(100,30)],c[3:])
            for s in (-1,1):
                for q in range(3): poly(a,[(96+s*2,64+q*4),(96+s*10,65+q*4),(96+s*(15 if B2 else 13),72+q*4),(96+s*5,69+q*4)],(c,t(BRANCO),t(CRIM))[q][2:])
        elif k in('garrafogo','fenix'):
            P=k=='fenix'
            if P:
                for s in (-1,1):
                    for q in range(4): poly(a,[(96+s*3,60-q*2),(96+s*(20-q*2),46-q*4),(96+s*(18-q*2),54-q*3),(96+s*4,64-q)],c[2+(q%2):])
            for s in (-1,1): poly(a,[(96,72),(96+s*9,66),(96+s*11,55),(96+s*7,46),(96+s*7,56),(96+s*4,64)],e[1:])
            for (h,w,o) in ((24 if P else 20,7,1),(16,5,2),(9,3,3)): poly(a,[(96-w,60),(96-w,60-h*.4),(96-w*.3,60-h*.6),(96,60-h),(96+w*.6,60-h*.5),(96+w,60)],c[o:o+3])
            ell(a,96,59,4.6,4.6,c[3:])
        elif k in('prisma','astro'):
            if k=='astro':
                P=starp(96,50,17,6.5,4,-90);poly(a,P,c[2:]);P=starp(96,50,11,5,4,-45);poly(a,P,c[3:]);D=((XX-96)/17)**2+((YY-50)/6)**2;m=np.abs(np.sqrt(D)-1)<.13;m&=~((YY<50)&(np.abs(XX-96)<6));a[m]=(*e[4],255);ell(a,96,50,3.6,3.6,[c[4],c[5],(255,255,255)])
            else:
                for s in (-1,1): crystal(a,96+s*7,57,cols,8,2.6,s*2)
                crystal(a,96,49,cols,14,5);poly(a,[(88,64),(104,64),(100,70),(92,70)],e[2:])
        elif k in('tridente','demo'):
            for s in (-1,0,1): x=96+s*8;poly(a,[(x-2,62),(x-2+s,46),(x+s*2,34 if s==0 else 40),(x+2+s,46),(x+2,62)],e[2:])
            poly(a,[(86,60),(106,60),(104,66),(88,66)],e[1:]);ell(a,96,63,3.4,3.4,c[2:])
            if k=='demo':
                for s in (-1,1): poly(a,[(96+s*4,66),(96+s*16,58),(96+s*20,46),(96+s*21,62),(96+s*10,72)],t(OBS)[2:])
                skull(a,96,60,1.2,True,c[4])
                for s in (-1,0,1): x=96+s*8;poly(a,[(x-3,40-(s==0)*5),(x+s,28-(s==0)*5),(x+3,40-(s==0)*5)],c[3:])
    return f
# ================= lutes =================
def lutef(body,trim,gems=None,k=1,wings=None,g=None):
    """ornate lute drawn upright, turned to 3 positions; returns an ornament at z=135/150"""
    b,g_,j=t(body),t(trim),t(gems or CRIM);a=C();poly(a,[(94,66),(98,66),(98,90),(94,90)],b[1:3]);poly(a,[(91,60),(101,60),(99,68),(93,68)],g_[2:])
    for s in (-1,1): px_(a,[(96+s*6,61),(96+s*6,64),(96+s*7,61),(96+s*7,64)],g_[4])
    if wings:
        for s in (-1,1):
            for q in range(3): poly(a,[(96+s*4,92+q*4),(96+s*(17-q*2),82+q*5),(96+s*(15-q*2),90+q*5),(96+s*5,98+q*3)],t(wings)[2:])
    ell(a,96,100,8.6*k,9.6*k,g_[1:]);ell(a,96,100,7*k,8*k,b[2:]);ell(a,96,97,2.6,2.6,[(30,14,20)]);px_(a,[(96,y) for y in range(64,106)],g_[5]);px_(a,[(94,y) for y in range(92,106)]+[(98,y) for y in range(92,106)],g_[4]);poly(a,[(91,105),(101,105),(101,107),(91,107)],g_[2:]);ell(a,96,62,1.6,1.6,j[2:])
    im=fin(a,(36,14,20));im=glow(im,g,130,50) if g else im;I={d:rotp(im,an,96,92) for d,an in (('s',62),('e',-58),('n',118))}
    def fn(d,an,i,off):
        if an=='hurt': return shift(I['s'],0,12+i*2) if i<3 else None
        bob=[0,0,1,1,0,0,1,1,0][i%9] if an=='walk' else [0,-1,0,-1,0,-1,0][i%7];o={'s':(1,13),'e':(6,13),'n':(-1,12)}[d];return shift(I[d],o[0],o[1]+bob)
    return ({'s':150,'e':150,'n':150},fn,False)
# ================= GUERREIRO =================
red=H_('brown','hair_spiked','redhead')
add('guerreiro_lorde_2','slash',red+plate(CRIM,GOLD,GOLD)+cape('white',GOLD)+[('shoulders_legion',GOLD),('neck_capeclip',['white','gold']),W('weapon_sword_longsword','longsword',R('1a1020 6a1420 c03038 ff8a50 ffe0a0 ffffff'),(255,120,60),1)],
 [crownp(GOLD,CRIM,10,5),spikes(t(GOLD)[2:],2,10)])
add('guerreiro_lorde_3','slash',H_('orange','hair_long_messy','platinum')+plate(PLAT,GOLD,ROYAL)+cape(ROYAL,GOLD)+[('shoulders_legion',GOLD),('neck_capeclip',['white','gold']),W('weapon_sword_longsword','longsword',R('5a2a08 c07810 ffc020 ffe868 fffad0 ffffff'),(255,214,70),1,(200,90))],
 [halo(t(GOLD)[1:],20,16,83,2,9),crownp(GOLD,ROYAL,14,5),spikes(t(GOLD)[2:],3,13),floaters(swordf(OURO2),{'s':[(62,92,1),(130,92,1)],'e':[(60,86,1)],'n':[(62,92,1),(130,92,1)]},g=(255,220,90))],aura=(255,220,110))
add('guerreiro_berserker_2','slash',H_('red','hair_long_messy',SANG,beard='beards_winter')+[('legs_pants','charcoal'),('feet_boots_fold','black'),('feet_plate_toe_thick','iron'),('torso_armour_legion',CHUMBO),('legs_skirts_legion',SANG,{'z':34}),('arms_armour','iron'),('belt_leather','black'),('shoulders_mantal',SANG),W('weapon_blunt_waraxe','waraxe',R('2a0a10 7a1420 d03038 ff8070 ffd8c8 ffffff'),(255,50,40))]+cape(SANG,None,'cape_tattered'),
 [horns(OSSO,24,1,80,11,4.4),spikes(t(OSSO)[2:],3,11)])
add('guerreiro_berserker_3','slash',H_('orange','hair_long_messy',LAVA,beard='beards_winter')+plate(OBS,LAVA,LAVA)+cape(LAVA,None,'cape_tattered')+[('shoulders_mantal',OBS),W('weapon_blunt_waraxe','waraxe',R('4a0a08 c03008 ff7818 ffc030 fff090 ffffff'),(255,110,20),0,(210,100))],
 [horns(OBS,32,1.0,80,12,5.4,LAVA),flamecrown(LAVA,19,3,6,76,133),shoulderflame(LAVA),spikes(t(OBS)[2:],3,14)],aura=(255,90,20))
# ================= PALADINO =================
lo=H_('blue','hair_page','blonde','eyebrows_thick')
def esc(p,pt,pc,tr): return [('shield_heater_revised_paint',p),('shield_heater_revised_pattern_'+pt,pc),('shield_heater_revised_trim',tr)]
add('paladino_cruzado_2','slash',lo+plate(PLAT,CRIM,CRIM)+[('torso_jacket_tabard','red'),('shoulders_pauldrons','gold'),('hat_helmet_sugarloaf','silver'),('hat_accessory_plumage_legion',CRIM),W('hat_accessory_wings','gold',PLAT)]+cape('red',GOLD)+esc('red','cross','white','gold')+[W('weapon_blunt_mace','mace',OURO2,(255,200,80),1)],
 [spikes(t(GOLD)[2:],2,9)])
add('paladino_cruzado_3','slash',lo+[wing('wings_feathered','white',R('985808 cc8c20 f0bc40 ffe080 fff6c8 ffffff'),50,5,-4,(255,220,120)),wing('wings_feathered','white',BRANCO,6,6,0)]+plate(BRANCO,GOLD,GOLD)+[('torso_jacket_tabard','white'),('shoulders_legion','gold'),('hat_helmet_armet',GOLD),W('hat_accessory_wings','gold',BRANCO)]+cape('white',GOLD)+[W('shield_crusader','crusader',None,(255,220,110)),W('weapon_blunt_mace','mace',R('a05a08 f0a820 ffd860 fff4b0 ffffff ffffff'),(255,226,120),1,(210,100))],
 [halo(t(GOLD)[1:],18,8,83,2,8),spikes(t(GOLD)[2:],3,12)],aura=(255,236,160))
add('paladino_templario_2','slash',lo+plate(AZUL,GOLD,GOLD)+[('shoulders_legion','gold'),('hat_helmet_maximus',AZUL),('hat_accessory_plumage_centurion',['white','yellow'])]+cape('white',GOLD)+esc('white','cross','blue','gold')+[W('weapon_sword_arming','gold',R('10204a 2050b0 50a0ff a8e0ff ffffff ffffff'),(80,170,255),1)],
 [spikes(t(GOLD)[2:],2,10)])
add('paladino_templario_3','slash',lo+[wing('wings_pixie','blue',R('0c3088 1c68e0 40b0ff 90e8ff e8ffff ffffff'),-14,5,-5,(120,210,255))]+plate(NOITE,PLAT,CIANO)+[('shoulders_legion','silver'),('hat_helmet_horned',PLAT)]+cape(NOITE,'white')+[W('shield_spartan','spartan',R('0c2060 2060c8 40b0ff a0f0ff ffffff ffffff'),(110,210,255)),W('weapon_sword_glowsword','blue',R('2070ff 60c8ff b0f4ff ffffff ffffff ffffff'),(90,200,255),1,(200,100))],
 [halo(t(CIANO)[1:],19,4,83,1.8,10),spikes(t(CIANO)[3:],3,13)],aura=(130,214,255))
# ================= SACERDOTE =================
sac=H_('green','hair_parted','light_brown')
stafW=t(R('3a2008 90580c d08c14 f8c838 ffec88'))
add('sacerdote_arcebispo_2','thrust',sac+[wing('wings_feathered','white',BRANCO,38,4,-3),wing('wings_feathered','white',R('985808 cc8c20 f0bc40 ffe080 fff6c8 ffffff'),0,2,3)]+robe(BRANCO,GOLD,'yellow')+[('belt_sash','yellow'),('shoulders_mantal',CRIM),('neck_amulet_cross','gold')],
 [mitra(BRANCO,GOLD)],big(SH('asacruz',CRIM),stafW,((255,220,110),130,50)))
add('sacerdote_arcebispo_3','thrust',H_('yellow','hair_long_straight','platinum')+[wing('wings_feathered','white',R('a06010 d09028 f0bc48 ffe080 fff4c0 ffffff'),72,8,-3,(255,226,130)),wing('wings_feathered','white',BRANCO,40,6,0),wing('wings_feathered','white',R('a06010 d09028 f0bc48 ffe080 fff4c0 ffffff'),0,4,3)]+robe(BRANCO,OURO2,'yellow')+[('belt_sash','yellow'),('shoulders_mantal',OURO2),('shoulders_epaulets','yellow'),('neck_amulet_cross','gold')],
 [halo(t(OURO2)[1:],19,16,83,2,8),mitra(OURO2,CIANO)],big(SH('solcruz',CIANO),stafW,((255,236,150),170,80),26),aura=(255,240,180))
add('sacerdote_exorcista_2','thrust',H_('red','hair_long_straight','platinum')+robe('black',SANG)+[('torso_jacket_iverness','black'),('belt_sash','red'),W('neck_amulet_cross','silver',None),('hat_cap_cavalier','black'),('hat_cap_cavalier_feather','red')]+cape('maroon',PLAT),
 [collar(SANG),spikes(t(PLAT)[2:],2,9)],big(SH('estaca',CRIM,PLAT),t(CHUMBO)[:5],((255,70,70),130,50)))
add('sacerdote_exorcista_3','thrust',H_('red','hair_long_straight','white')+[wing('wings_feathered','black',R('08060e 1c1826 38304c 5c5074 9c90b8 ffffff'),40,5,-3,(255,60,60)),wing('wings_feathered','black',SANG,0,4,3)]+robe(OBS,CRIM)+[('torso_jacket_iverness','black'),('belt_sash','red'),('neck_amulet_cross','silver'),W('hat_cap_cavalier','black',OBS),('hat_cap_cavalier_feather','white')],
 [collar(CRIM),halo(t(R('300408 a01020 f04030 ffa080 ffffff')),19,4,83,2,11),spikes(t(PLAT)[2:],3,12)],big(SH('relic',CIANO,PLAT),t(CHUMBO)[:5],((130,220,255),170,80),26),aura=(255,80,80))
# ================= DRUIDA =================
def dru(col,sk='amber',eye='green',hair='hair_long_messy'): return H_(eye,hair,col,'eyebrows_thick',HM,sk,'beards_beard')
add('druida_guardiao_2','thrust',dru('chestnut')+[('legs_pants',MATA),('feet_boots_fold',COURO),('torso_clothes_longsleeve',MATA),('torso_armour_leather',[COURO,GOLD]),('arms_bracers','bronze'),('head_ears_wolf','fur_brown'),('shoulders_mantal',VERDE),('hat_headband_thick',VERDE),('tail_wolf_fluffy','brown'),('legs_skirts_legion',COURO,{'z':34})]+cape(MATA,VERDE,'cape_tattered'),
 [antlers(OSSO,18),spikes(t(VERDE)[2:],3,10)],big(SH('chifreverde',VERDE,OSSO),t(COURO)[:5],((120,240,110),130,50)),'amber')
add('druida_guardiao_3','thrust',dru(VERDE,eye='yellow')+[wing('wings_lunar','green',R('0c3a18 1c7a34 40b850 90e868 e0ff90 ffffc0'),4,4,-2,(150,255,120)),('legs_armour',COURO),('feet_boots_fold',COURO),('torso_clothes_longsleeve',MATA),('torso_armour_leather',[COURO,GOLD]),('arms_armour',GOLD),('shoulders_mantal',VERDE),('tail_wolf_fluffy','brown'),('legs_skirts_legion',VERDE,{'z':34}),('head_ears_wolf','fur_gold')]+cape(VERDE,GOLD),
 [antlers(OURO2,22,(190,255,120)),spikes(t(OURO2)[2:],3,12)],big(SH('arvore',OURO2,COURO),t(COURO)[:5],((170,255,120),170,80),26),'amber',aura=(170,255,120))
xam=lambda c,e:[(B,'bronze'),(HM,['bronze',e]),('hair_dreadlocks_long',c),('eyebrows_thick','raven')]
add('druida_xama_2','thrust',xam('raven','yellow')+robe(TEAL,CRIM,'brown')+[('torso_armour_leather',[COURO,GOLD]),('belt_sash','red'),('shoulders_mantal',OSSO),('neck_necklace_beaded_large','gold'),('hat_headband_thick',CRIM)]+cape(TEAL,None,'cape_tattered'),
 [horns(OSSO,24,1.3,79,11,4.2),spikes(t(OSSO)[2:],2,10)],big(SH('totem',CIANO,OSSO),t(COURO)[:5],((110,236,255),130,50)),'bronze')
add('druida_xama_3','thrust',xam(CIANO,'blue')+[wing('wings_feathered','blue',R('083a5a 107aa0 20c0d0 80fff0 e0ffff ffffff'),44,5,-3,(100,240,255))]+robe(NOITE,TEAL,'brown')+[('torso_armour_leather',[NOITE,GOLD]),('belt_sash','yellow'),('shoulders_mantal',BRANCO),('neck_necklace_beaded_large','gold'),('hat_headband_thick_rune','sky')],
 [horns(BRANCO,32,1.15,79,12,5,CIANO),spikes(t(CIANO)[2:],3,13)],big(SH('trovao',CIANO,OSSO),t(COURO)[:5],((120,240,255),170,80),26),'bronze',aura=(120,240,255))
# ================= MAGO =================
def mag(c,eye='blue'): return [(B,'light'),(HE,['light',eye]),('beards_winter',c),('hair_long',c),('eyebrows_thick',c)]
add('mago_feiticeiro_2','thrust',mag('white','red')+robe(CRIM,LAVA)+[('belt_sash','yellow'),('shoulders_mantal',OBS),('hat_magic_wizard','black'),('hat_magic_wizard_belt','red'),('hat_magic_wizard_buckle','gold')]+cape(OBS,LAVA),
 [spikes(t(LAVA)[3:],3,11),collar(CRIM)],big(SH('garrafogo',LAVA,CHUMBO),t(COURO)[:5],((255,130,30),140,60)))
add('mago_feiticeiro_3','thrust',mag(LAVA,'orange')+[wing('wings_feathered','red',R('8a0c08 d83010 ff7a18 ffb838 fff08a ffffff'),46,6,-4,(255,140,30))]+robe(OBS,LAVA)+[('belt_sash','yellow'),('shoulders_mantal',LAVA),('neck_capeclip',['orange','gold'])],
 [flamecrown(LAVA,30,5,11,78),shoulderflame(LAVA),collar(LAVA)],big(SH('fenix',LAVA,GOLD),t(CHUMBO)[:5],((255,170,40),180,90),26),aura=(255,150,40))
add('mago_arcanista_2','thrust',mag('white','purple')+robe(ROYAL,NOITE)+[('belt_sash','sky'),('shoulders_mantal',NOITE),('hat_magic_celestial_moon','navy'),('hat_magic_celestial_moon_trim','yellow')]+cape(ROYAL,CIANO),
 [spikes(t(CIANO)[2:],3,11),collar(NOITE)],big(SH('prisma',ROYAL),t(GOLD)[:5],((190,130,255),140,60)))
def cryst(a,x,y,k,d): crystal(a,x,y,(CIANO,ROYAL,ROSA,ROYAL)[k],8,3.4)
add('mago_arcanista_3','thrust',mag('white','purple')+[wing('wings_dragonfly','purple',R('3810a0 6838e8 a070ff 80d8ff d0ffff ffffff'),0,6,-6,(200,150,255))]+robe(NOITE,ROYAL)+[('belt_sash','sky'),('shoulders_mantal',ROYAL),('neck_capeclip',['purple','gold'])],
 [crownp(GOLD,CIANO,17,5,11,79),halo(t(R('180a40 5028b8 9868ff c0f0ff ffffff')),20,8,83,1.6,6),spikes(t(CIANO)[2:],3,13),floaters(cryst,AR,g=(170,140,255))],big(SH('astro',ROYAL,CIANO),t(GOLD)[:5],((180,150,255),180,90),26),aura=(190,150,255))
# ================= ARQUEIRO =================
def arq(eye,hair,style='hair_long_straight'): return H_(eye,style,hair)+[('head_ears_elven','light')]
def bow(v,stops,g,**k): return [('quiver','quiver'),W('weapon_ranged_bow_great',v,stops,g,0,(190,80)),W('weapon_ranged_bow_arrow','arrow',R('604020 c09040 ffe080 ffffff ffffff'),g)]
add('arqueiro_cacador_2','shoot',arq('orange','ginger')+[('legs_leggings',COURO),('feet_boots_fold',OBS),('torso_clothes_longsleeve',CRIM),('torso_armour_leather',[OBS,GOLD]),('arms_bracers','gold'),('shoulders_pauldrons',GOLD),('hat_cap_cavalier','maroon'),('hat_cap_cavalier_feather','yellow'),('legs_skirts_legion',COURO,{'z':34})]+cape(CRIM,GOLD,'cape_tattered')+bow('gold',LAVA,(255,140,40)),
 [spikes(t(OSSO)[2:],2,9)])
def pena(cols):
    c=t(cols)
    def dr(a,d,ph):
        cx=CX[d]
        for k in range(7 if d!='e' else 5):
            u=-1+2*k/6 if d!='e' else -1+1.3*k/4;an=math.radians(-90+u*62);x,y=cx+u*9,81+abs(u)*2;l=17-4*abs(u);nx,ny=math.cos(an+1.57)*2.6,math.sin(an+1.57)*2.6;mx,my=x+math.cos(an)*l*.6,y+math.sin(an)*l*.6;poly(a,[(x,y),(mx-nx,my-ny),(x+math.cos(an)*l,y+math.sin(an)*l),(mx+nx,my+ny)],c[2+k%2:])
        poly(a,[(cx-11,79),(cx+11,79),(cx+11,83),(cx-11,83)],t(GOLD)[2:])
        if d!='n': ell(a,cx+(0 if d=='s' else 6),81,2.2,2.2,t(CRIM)[2:])
    return top(dr,col=c[0])
add('arqueiro_cacador_3','shoot',arq('yellow',LAVA)+[wing('wings_feathered','fur_brown',R('3a1408 7a3010 b86018 f0a030 ffe080 ffffff'),56,6,-2,(255,170,60)),wing('wings_feathered','fur_brown',R('2a0c08 5a2010 984014 d87a20 ffc860 ffffff'),14,5,3)]+plate(CRIM,GOLD,COURO)+[('shoulders_legion',GOLD)]+bow('gold',R('a03008 ff8010 ffc030 fff080 ffffff ffffff'),(255,180,50)),
 [pena(R('3a1408 a04010 e08020 ffc040 fff0a0 ffffff')),spikes(t(GOLD)[2:],3,12)],aura=(255,180,70))
add('arqueiro_patrulheiro_2','shoot',arq('blue','platinum')+[('legs_leggings',NOITE),('feet_boots_fold',PLAT),('torso_clothes_longsleeve',NOITE),('torso_armour_leather',[TEAL,PLAT]),('arms_armour',PLAT),('shoulders_pauldrons',PLAT),('hat_hood_cloth',TEAL),('legs_skirts_legion',TEAL,{'z':34})]+cape(TEAL,PLAT)+bow('silver',CIANO,(110,230,255)),
 [spikes(t(PLAT)[2:],2,9)])
add('arqueiro_patrulheiro_3','shoot',arq('green','white')+[wing('wings_lunar','sky',R('104a70 2090b0 60d8e0 b0fff0 f0ffff ffffff'),0,4,-3,(130,255,230))]+plate(PLAT,CIANO,BRANCO)+[('shoulders_legion',PLAT)]+cape(BRANCO,CIANO)+bow('silver',R('10a0a0 50f0e0 b0fff0 ffffff ffffff ffffff'),(130,255,230)),
 [crownp(PLAT,TEAL,13,5,11,79,3),halo(t(R('083038 108a90 50e8d8 c0fff4 ffffff')),18,4,83,1.6,9),spikes(t(CIANO)[2:],3,12)],aura=(150,255,236))
# ================= BARDO =================
def brd(c,eye='purple',beard=None): return H_(eye,'hair_curtains_long',c,beard=beard)
LUTA=(135,)
add('bardo_trovador_2','spellcast',brd('strawberry')+[('legs_hose','white'),('feet_boots_rim',NOITE),('torso_clothes_longsleeve',BRANCO),('torso_clothes_vest','navy'),('shoulders_epaulets','yellow'),('hat_bicorne_athwart_admiral','blue'),('hat_bicorne_athwart_admiral_trim','gold'),('hat_bicorne_athwart_admiral_cockade','red'),('neck_jabot','sky'),('belt_sash','yellow')]+cape(AZUL,GOLD),
 [lutef(AZUL,GOLD,CIANO,1.05,None,(110,200,255))])
def nota(cs,g): return lambda pts:floaters(lambda a,x,y,k,d:note(a,x,y,cs[k%len(cs)],k%2==0),pts,g=g)
add('bardo_trovador_3','spellcast',brd(CIANO,'blue')+[wing('wings_monarch','sky',R('0a1a5a 2050c8 40a8ff 90f0ff ffd8f8 ffffff'),0,4,-3,(140,220,255))]+[('legs_hose',BRANCO),('feet_boots_rim',GOLD),('torso_clothes_longsleeve',BRANCO),('torso_jacket_frock','blue'),('torso_jacket_frock_lace','gold'),('shoulders_epaulets','yellow'),('neck_jabot','white'),('belt_sash','yellow')],
 [crownp(GOLD,CIANO,12,5,11,79),nota((CIANO,OURO2),(130,220,255))(AR2),lutef(CIANO,OURO2,ROSA,1.1,None,(130,230,255))],aura=(140,220,255))
add('bardo_maestro_2','spellcast',brd('strawberry',beard='beards_french')+[('legs_hose','black'),('feet_boots_rim','black'),('torso_clothes_longsleeve',CRIM),('torso_jacket_frock','black'),('torso_jacket_frock_lace','gold'),('shoulders_epaulets','yellow'),W('hat_formal_tophat','black',OBS),('neck_jabot','white'),('belt_sash','red')]+cape(CRIM,GOLD),
 [collar(CRIM),lutef(CRIM,GOLD,OURO2,1.05,None,(255,120,90))])
def tophat(cols,band):
    c,b=t(cols),t(band)
    def dr(a,d,ph):
        cx=CX[d]-(2 if d=='e' else 0);poly(a,[(cx-9.5,80),(cx-11,60),(cx+11,60),(cx+9.5,80)],c[1:]);poly(a,[(cx-10,74),(cx+10,74),(cx+9.5,78),(cx-9.5,78)],b[2:]);ell(a,cx,81,16,3.6,c[1:]);ell(a,cx+(6 if d!='n' else -6),76,3,3,t(ROSA)[2:])
        for k in range(3): u=k*5-3;poly(a,[(cx+7,75),(cx+11+u*.6,53+k*3),(cx+16+u*.6,57+k*3),(cx+10,77)],b[2+k%2:])
    return top(dr,col=c[0])
add('bardo_maestro_3','spellcast',brd(OURO2,'red','beards_french')+[('legs_hose',OBS),('feet_boots_rim',GOLD),('torso_clothes_longsleeve',ROSA),W('torso_jacket_frock','white',ROSA),('torso_jacket_frock_lace','gold'),('shoulders_epaulets','yellow'),('neck_jabot','white'),('belt_sash','yellow')]+cape(ROSA,GOLD),
 [tophat(R('200418 5a0c40 98186a d83c98 ff90c8 ffe0f0'),GOLD),collar(OURO2),nota((OURO2,ROSA),(255,190,120))(AR),lutef(OURO2,ROSA,CIANO,1.1,None,(255,220,120))],aura=(255,150,210))
# ================= BRUXO =================
add('bruxo_necromante_2','slash',[(B,'pale_green'),(HG,['pale_green','green']),('hair_long_straight','white'),('eyebrows_thick','white')]+robe(OBS,VERDE)+[('torso_armour_legion',OSSO),('belt_sash','green'),('hat_hood_cloth',OBS),('shoulders_mantal',CHUMBO),W('weapon_polearm_scythe','scythe',R('0c2a1c 24704a 50c070 a0ffa8 f0ffe0 ffffff'),(90,255,120))]+cape(VERDE,None,'cape_tattered'),
 [shoulderskull(),spikes(t(OSSO)[2:],2,12,{'s':74,'e':74,'n':106})])
def alma(a,x,y,k,d):
    c=t(FANT);poly(a,[(x-5,y),(x-5,y-7),(x-1,y-9),(x+(1 if k%2 else -1)*3,y-16),(x+4,y-8),(x+5,y)],c[2:5]);skull(a,x,y,.95,d!='n',(20,60,30))
add('bruxo_necromante_3','slash',[(B,'zombie_green'),('heads_skeleton','white'),W('hair_long_straight','white',FANT)]+[wing('wings_bat','black',R('04100a 0c2c1a 1a5c30 38a850 90ff90 ffffff'),0,3,-4,(80,255,120))]+robe(OBS,FANT)+[('torso_armour_legion',OSSO),('belt_sash','green'),('shoulders_mantal',OBS),W('weapon_polearm_scythe','scythe',R('0a3818 20b050 70ff90 d0ffc0 ffffff ffffff'),(100,255,130),0,(210,100))],
 [crownp(OSSO,FANT,15,5,11,79),flamecrown(FANT,18,3,6,72,133),shoulderflame(FANT),floaters(alma,AR2,g=(90,255,130))],aura=(90,255,130),skin='verde')
add('bruxo_demonologista_2','thrust',[(B,'light'),(HG,['light','red']),('hair_long_straight',CRIM),('eyebrows_thick','red'),wing('wings_bat','red',R('10040c 3a0818 78102a b81e38 f06050 ffc0a0'),10,4,-2)]+robe(OBS,CRIM)+[('torso_armour_legion',GOLD),('belt_sash','red'),('shoulders_mantal',CRIM)],
 [horns(OBS,24,1.1,79,11,4.6),collar(CRIM),spikes(t(OBS)[2:],2,11)],big(SH('tridente',CRIM,GOLD),t(CHUMBO)[:5],((255,60,60),140,60)))
DEM=[(B,CRIM),(HG,[CRIM,'yellow'])]
add('bruxo_demonologista_3','thrust',DEM+[('hair_long_straight','black'),wing('wings_bat','red',R('0a0410 280838 5a1078 a020b0 ff5a90 ffd0c0'),28,6,-4,(230,60,255)),wing('wings_bat','red',R('10020a 4a0818 a01424 f04030 ffa060 ffffff'),-16,3,4,(255,70,50))]+robe(OBS,ROYAL)+[('torso_armour_plate',OBS),('arms_armour',GOLD),('belt_sash','purple'),('shoulders_mantal',ROYAL)],
 [horns(OBS,36,1.0,79,12,6,ROSA),flamecrown(R('1a0430 5a1090 a828e0 f060ff ffc0ff ffffff'),17,3,6,76,133),collar(ROYAL),spikes(t(ROSA)[2:],3,13)],big(SH('demo',R('2a0430 8a10a0 e030e0 ff70f0 ffc8ff ffffff'),GOLD),t(CHUMBO)[:5],((240,90,255),180,90),26),'vermelho',aura=(240,80,240))
