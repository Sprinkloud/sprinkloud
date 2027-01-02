# El osito DE SIEMPRE con la boca sonriente: solo se pinta la boca dentro del hocico (prueba del 2-ene-2027)
import numpy as np,cv2
from PIL import Image
B='/home/claude/app/assets/vestidor/';Z=8;X0,Y0,X1,Y1=285,280,420,370
TIN=np.array([64,37,29.])
def bez(*P,n=60):
    t=np.linspace(0,1,n)[:,None];P=[np.array(p,float) for p in P];return (1-t)**3*P[0]+3*(1-t)**2*t*P[1]+3*(1-t)*t*t*P[2]+t**3*P[3]
def pinta(nombre,borra,sup,inf,leng,hoyos=()):
    b=np.array(Image.open(B+'base.webp').convert('RGBA'));q=b[Y0:Y1,X0:X1,:3].copy()
    if borra is not None:
        m=np.zeros(q.shape[:2],'u1')
        for c in borra:cv2.polylines(m,[((c-[X0,Y0])*16).astype('i4')],False,255,6,cv2.LINE_AA,4)
        q=cv2.inpaint(q,(m>20).astype('u1')*255,5,cv2.INPAINT_TELEA)
    g=cv2.resize(q,None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC).astype('f');h,w=g.shape[:2];T=lambda c:((c-[X0,Y0])*Z)
    fill=lambda c:cv2.GaussianBlur(cv2.fillPoly(np.zeros((h,w),'u1'),[T(c).round().astype('i4')],255).astype('f')/255,(0,0),2.5)[...,None]
    yy=np.mgrid[:h,:w][0]/Z+Y0;rn=np.random.default_rng(3);man=cv2.GaussianBlur(rn.normal(size=(h,w)).astype('f'),(0,0),34);man=(man/man.std())[...,None];gr=cv2.GaussianBlur(rn.normal(size=(h,w)).astype('f'),(0,0),5);gr=(gr/gr.std())[...,None]
    boca=np.vstack([sup,inf[::-1]]);k=fill(boca);top=sup[:,1].min();prof=np.clip((yy-top-8)/(inf[:,1].max()-top),0,1)[...,None]
    dentro=np.array([118,56,46.])*(1-prof)+np.array([150,74,60.])*prof+man*5+gr*2;g=g*(1-k)+dentro*k
    kl=fill(leng)*k;len_=np.array([236,142,128.])+man*6+gr*2;luz=np.exp(-((np.mgrid[:h,:w][1]/Z+X0-345)/11)**2-((yy-(leng[:,1].min()+5))/4)**2)[...,None];g=g*(1-kl)+(len_+luz*20)*kl
    def linea(c,a=2.5,f=1.,solo=1.):
        m=np.zeros((h,w),'u1');c=T(c);N=len(c)
        for i in range(N-1):
            gro=a*Z*(.72+.28*np.sin(np.pi*min(1,(i+1)/N*1.0)));cv2.line(m,tuple(c[i].round().astype(int)),tuple(c[i+1].round().astype(int)),255,max(1,int(round(gro))),cv2.LINE_AA)
        m=cv2.GaussianBlur(m.astype('f')/255,(0,0),2.2)[...,None]*f*solo;g[:]=g*(1-m)+TIN*m
    linea(leng[:len(leng)//2],1.1,.55,k);linea(inf,2.3);linea(sup,2.6)
    for c in hoyos:linea(c,2.2)
    linea(np.array([[352.3,291],[352.2,300],[352,sup[len(sup)//2,1]]]),2.6)
    o=cv2.resize(g,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA);b[Y0:Y1,X0:X1,:3]=o.clip(0,255).astype('u1');Image.fromarray(b).save(f'base-{nombre}.png');return b
vieja=[bez((316,307.5),(323,322),(346,324),(352,314)),bez((352,314),(358,324),(380,323),(387,308))]
# A: la misma sonrisa, apenas abierta
pinta('a',vieja,np.vstack([bez((315,305),(321,319),(345,322),(352,313)),bez((352,313),(359,322),(382,320),(388,305))]),np.vstack([bez((321.5,313),(326,331),(338,341),(352,341)),bez((352,341),(366,341),(377,331),(382,313))]),np.vstack([bez((332,337),(338,328),(366,328),(372,337)),bez((372,337),(366,346),(338,346),(332,337))]))
# B: sonrisa grande, como la de sus amigos
pinta('b',vieja,np.vstack([bez((309,299),(317,314),(343,318),(352,311)),bez((352,311),(361,318),(386,314),(394,299))]),np.vstack([bez((312.5,304),(320,331),(335,346.5),(352,346.5)),bez((352,346.5),(369,346.5),(384,331),(390.5,304))]),np.vstack([bez((327,340),(334,328.5),(369,328.5),(376,340)),bez((376,340),(366,352),(338,352),(327,340))]),[bez((305.5,300),(307,298),(310,297),(312.5,297.5),n=12),bez((391,297.5),(393.5,297),(396.5,298),(398,300),n=12)])
t=Image.new('RGB',(2040,1420),(246,239,220))
for i,n in enumerate((None,'a','b')):
    b=Image.open(B+'base.webp' if n is None else f'base-{n}.png').convert('RGBA');b.alpha_composite(Image.open(B+'bufanda.webp').convert('RGBA'))
    c=b.crop((110,60,590,540)).resize((660,660),Image.LANCZOS);t.paste(c,(15+i*680,15),c);c=b.resize((466,700),Image.LANCZOS);t.paste(c,(110+i*680,700),c)
t.save('s.png')
