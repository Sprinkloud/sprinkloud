# Los amigos ORIGINALES de la dueña (1-ene-2027; lámina «amigos.png», ampliada en L-<amigo>.png): relieve, muñecos y stickers
import numpy as np,cv2,json,os
from PIL import Image
from scipy import ndimage as nd
from hacer import cerca,muestrear,b64,rellenar
from prof import prof
APP='/home/claude/app/assets/'
TIN=np.array([40,26,20],'f')
D={
'ciervo':dict(ojos=[(329,343),(467,321)],r=(20,24),cuello=(392,442),cab=[(110,170),(170,10),(300,90),(420,90),(460,5),(601,40),(590,230),(520,290),(515,400),(470,452),(390,462),(310,440),(255,330),(150,300)],
  orejas=[((262,262),[(120,170),(215,180),(292,240),(270,300),(130,300)]),((478,238),[(470,225),(500,160),(600,105),(590,250),(500,265)])],cola=((98,497),[(10,395),(95,395),(112,490),(95,540),(10,540)])),
'conejo':dict(ojos=[(198,391),(345,367)],r=(13,19),cuello=(272,530),cab=[(5,5),(220,5),(225,200),(280,40),(500,40),(500,215),(420,250),(470,340),(450,420),(425,440),(395,495),(270,540),(150,512),(50,490),(30,300)],
  orejas=[((175,275),[(10,10),(150,20),(215,240),(165,300),(100,240)]),((325,245),[(275,230),(310,50),(490,60),(490,215),(385,215),(350,255)])],cola=((135,810),[(70,740),(128,740),(133,870),(70,870)]),
  brazo=dict(p=[(386,522),(420,503),(450,468),(446,436),(480,425),(520,455),(520,490),(492,530),(455,572),(425,600),(404,618),(392,600),(372,575),(370,540)],h=(398,556),m=(485,470),R=30,del_=1,corte=[(386,480),(390,540),(395,580),(401,606),(407,630)])),
'zorro':dict(ojos=[(319,253),(458,261)],r=(12,18),cuello=(398,392),cab=[(165,10),(640,10),(640,340),(520,372),(440,400),(395,412),(330,395),(270,365),(165,330)],
  orejas=[((262,190),[(215,20),(330,20),(350,115),(290,160),(235,215),(215,180)]),((540,190),[(600,30),(470,40),(452,118),(510,165),(555,225),(590,180)])],cola=((252,735),[(20,370),(180,370),(222,480),(215,560),(175,600),(178,680),(246,680),(250,775),(20,790)]),
  brazo=dict(p=[(502,428),(530,440),(556,490),(590,560),(612,610),(614,650),(590,672),(562,664),(546,635),(530,590),(516,550),(505,510),(498,470)],h=(520,478),m=(585,640),R=22,del_=1,corte=[(505,415),(511,450),(517,500),(523,550),(531,600),(540,650)],alza=1.72,codo=.8,agita=.06)),
'ardilla':dict(ojos=[(437,306),(620,290)],r=(25,34),cuello=(505,462),cab=[(305,20),(660,10),(720,330),(680,430),(620,458),(505,480),(400,455),(340,420),(312,370),(322,330),(325,250)],
  orejas=[((372,200),[(315,40),(400,60),(432,180),(365,250),(320,170)]),((598,160),[(545,160),(560,35),(620,35),(640,200),(600,185)])],cola=((300,800),[(20,280),(250,280),(318,330),(322,390),(345,420),(345,470),(262,540),(215,560),(235,650),(285,660),(270,760),(290,850),(150,840),(20,560)])),
'erizo':dict(ojos=[(266,325),(442,303)],r=(15,20),cuello=(365,478),cab=[(20,20),(700,20),(640,330),(590,390),(545,425),(470,470),(365,498),(255,480),(165,430),(60,420)],
  orejas=[((180,250),[(112,170),(200,170),(210,230),(160,290),(112,270)]),((520,205),[(480,130),(570,130),(570,240),(520,235)])],cola=None,
  brazo=dict(p=[(536,450),(566,436),(598,405),(606,365),(640,340),(665,342),(692,385),(676,415),(652,432),(634,480),(606,518),(572,548),(556,556),(540,530),(530,490)],h=(556,498),m=(640,395),R=30,del_=1,corte=None)),
'raton':dict(ojos=[(255,316),(431,330)],r=(18,24),cuello=(345,490),cab=[(40,20),(700,20),(700,340),(560,340),(620,420),(540,440),(470,478),(345,508),(230,480),(150,430),(90,440),(120,310),(40,300)],
  orejas=[((228,235),[(60,30),(250,30),(280,160),(235,235),(180,300),(60,300)]),((500,235),[(450,180),(510,80),(680,80),(680,330),(520,310),(490,240)])],cola=((522,808),[(528,770),(630,740),(630,520),(780,510),(790,580),(700,600),(700,760),(600,850),(524,840)]),
  brazo=dict(p=[(488,512),(530,497),(572,478),(582,435),(612,418),(660,435),(658,478),(624,496),(592,525),(556,560),(504,608),(490,600),(470,570),(470,535)],h=(500,548),m=(605,465),R=30,del_=1,corte=[(486,470),(491,520),(494,560),(498,600),(502,620)])),
'buho':dict(ojos=[(354,252),(538,258)],r=(40,44),cuello=(470,425),cab=[(205,10),(760,10),(730,330),(690,360),(580,400),(470,440),(330,425),(240,350),(205,300)],
  orejas=[((300,135),[(250,30),(310,40),(345,90),(320,130),(260,130)]),((640,135),[(590,90),(700,40),(700,130),(650,150)])],cola=None,
  brazo=dict(p=[(246,416),(256,455),(276,520),(274,600),(262,640),(200,640),(90,580),(20,420),(40,325),(90,335),(180,395)],h=(258,490),m=(95,430),R=30,del_=0,corte=[(252,416),(258,450),(262,490),(262,540),(257,600),(262,640)]))}
ALTO={'osito':1.0,'ciervo':.96,'zorro':.86,'conejo':.82,'ardilla':.60,'erizo':.53,'raton':.43,'buho':.52}
sb=lambda m,r:cv2.GaussianBlur(m.astype('f'),(0,0),r)
mez=lambda a,b,k:a*(1-k[...,None])+b*k[...,None]
def suelta(n):
    r=np.array(Image.open(f'L-{n}.png')).astype('f');a=np.load(f'L-{n}-a.npy').astype('f')/255;k=1000/max(r.shape[:2])
    # sin el filo claro del papel: se come un poquito la orilla y el color viene de adentro
    d=nd.distance_transform_edt(a>.5);den=d>5.5;den=np.where(den.any(),den,den);ix=nd.distance_transform_edt(~den,return_distances=False,return_indices=True);lu=r.min(2);borde=((d<=5.5)&(lu>150))|((d<11)&(lu>206)&(r.max(2)-lu<46)&(n not in('conejo','ciervo','zorro','buho')));c=np.where(borde[...,None],r[tuple(ix)],r)
    al=np.clip((sb(a>.5,1.6)-.5)/.42,0,1);f=dict(fx=k,fy=k,interpolation=cv2.INTER_AREA);return cv2.resize(c,None,**f),cv2.resize(al.astype('f'),None,**f)
def sticker(rgba,lado=420,bo=7):   # como los demás: el dibujo entero con su borde blanco de calcomanía
    im=Image.fromarray(rgba);im=im.crop(im.getbbox());z=(lado-2*bo-6)/max(im.size);im=im.resize((round(im.width*z),round(im.height*z)),Image.LANCZOS);c=Image.new('RGBA',(lado,lado));c.paste(im,((lado-im.width)//2,lado-im.height-bo-3));a=np.array(c);al=a[...,3]/255.;d=nd.distance_transform_edt(al<.5);b=np.clip(bo+.5-d,0,1);A=al[...,None];A2=b[...,None];oa=A+A2*(1-A);rgb=(a[...,:3]*A+255*A2*(1-A))/np.maximum(oa,1e-6);return Image.fromarray(np.dstack([rgb,oa*255]).clip(0,255).astype('u1'))
def hacer(n):
    c=D[n];im,a=suelta(n);H,W=a.shape;yy,xx=np.mgrid[:H,:W].astype('f');s=a>.5
    pol=lambda P:cv2.fillPoly(np.zeros((H,W),'u1'),[np.array(P,'i4')],1)>0
    sticker(np.dstack([im,a*255]).clip(0,255).astype('u1')).save(APP+f'arte/amigo-{n}.webp',quality=88,method=6)
    B=c.get('brazo');cuerpo=im.copy();ac=a.copy();piezas=[]
    if B:
        hx,hy=B['h'];eje=np.subtract(B['m'],B['h']).astype('f');lar=float(np.hypot(*eje));eje/=lar;pro=(xx-hx)*eje[0]+(yy-hy)*eje[1];P=pol(B['p'])
        disco=np.hypot(xx-hx,yy-hy)<B['R'];br=(P|disco) if B['del_'] else P
        # nada de bufanda en el brazo
        hs=cv2.cvtColor(im.clip(0,255).astype('u1'),cv2.COLOR_RGB2HSV).astype(int)
        if n in('conejo','zorro'):buf=(hs[...,0]>38)&(hs[...,0]<125)&(hs[...,1]>45)
        elif n=='raton':buf=((hs[...,0]>38)&(hs[...,0]<125)|(hs[...,1]>105))&(hs[...,2]>90)&(xx<520)
        elif n=='erizo':buf=(hs[...,1]>95)&((hs[...,0]<9)|(hs[...,0]>172))&(hs[...,2]>120)&(xx<560)
        else:buf=np.zeros_like(s)
        buf=nd.binary_dilation(nd.binary_opening(buf,iterations=2),iterations=5);br&=~buf
        ab=(sb(br,1.3)*a if B['del_'] else sb(br,1.0)*a);ab=np.clip((ab-.25)/.5,0,1)
        if B['corte']:
            cx=np.interp(yy[:,0],[p[1] for p in B['corte']],[p[0] for p in B['corte']])[:,None];izq=n=='buho';fuera=P&((xx<cx) if izq else (xx>cx))&~buf
            # una orillita suelta del brazo no queda en el cuerpo
            s2=s&~fuera;l,k=nd.label(s2);s2=l==1+np.argmax(nd.sum(s2,l,range(1,k+1)));ac=np.where(nd.binary_dilation(fuera,iterations=3),np.clip((sb(s2,1)-.3)/.45,0,1)*a,a*np.where(s2|~s,1,0))
            d=np.abs(xx-cx);y0,y1=B['corte'][0][1],B['corte'][-1][1];zona=nd.binary_dilation(fuera,iterations=4);t=(1-np.clip((d-1.5)/1.8,0,1))*zona*~buf*(.9 if B['del_'] else 1);t=sb(t,.7);cuerpo=mez(cuerpo,TIN,t)
            if not B['del_']:   # detrás del ala, el costado del cuerpo es suyo
                pass
        else:   # el erizo: detrás de la patita siguen las púas
            m=nd.binary_dilation(P&~buf&(np.hypot(xx-hx,yy-hy)>B['R']-6)&(pro>-8),iterations=5);lim=np.interp(yy[:,0],[330,360,420,480,530,560],[612,624,634,640,646,650])[:,None]+np.round(np.sin(yy/5.5)*5+np.sin(yy/2.3)*3);ins=m&(xx<=lim)
            z=(slice(250,700),slice(330,min(W,724)));im2=im.copy();im2[~s]=(120,92,70);im2[z]=rellenar(im2[z].clip(0,255).astype('u1').copy(),m[z].astype('u1'));k=sb(m,2)
            q=mez(cuerpo,im2,np.clip(k*1.4,0,1));
            # las púas de más abajo, copiadas por encima del relleno borroso
            T=np.float32([[1,0,-14],[0,1,-130]]);cop=cv2.warpAffine(im,T,(W,H));ok=(cv2.warpAffine((a>.9).astype('f'),T,(W,H))>.9)&(xx>572)&ins;q=mez(q,cop,np.clip(sb(ok,2.5)*1.3,0,1)*ins);cuerpo=q
            ac=np.where(m,np.clip((sb((s&~m)|ins,1)-.3)/.45,0,1),a)
        piezas=[('b',im,ab,B)]
    L=lambda *p:None
    cab=np.clip(sb(pol(c['cab'])&s,9),0,1) if n not in('erizo',) else np.clip(sb(pol(c['cab']),14),0,1)
    # ---------- relieve
    fo=np.array([250,249,245.]);d=prof((im*a[...,None]+fo*(1-a[...,None])).astype('u1')[:,:,::-1].copy(),770).astype('f');d=cv2.resize(d,(W,H),interpolation=cv2.INTER_CUBIC)
    inn=cv2.erode(s.astype('u1'),np.ones((15,15),'u1'))>0;v=sb(cerca(d,inn),5);lo,hi=np.percentile(v[s],[2,99.7]);v=((v-lo)/(hi-lo)).clip(-.2,1.1);dt=nd.distance_transform_edt(s);q=(dt/66).clip(0,1);z=v*140+sb(np.sqrt(1-(1-q)**2),4)*55
    col=np.zeros_like(yy)
    if c['cola']:
        (px,py),pc=c['cola'];pc=pol(pc);z=np.where(pc,z-50,z);col=sb(pc,9)*(np.hypot(xx-px,yy-py)/320).clip(0,1)
    z=sb(z,3.2);pesC=[cab]+[sb(pol(o[1]),10)*np.clip(np.hypot(xx-o[0][0],yy-o[0][1])/90,0,1) for o in c['orejas']]+[col]
    o={'n':n,'partes':[]}
    for k,(tex,al,st) in enumerate([(cuerpo,ac,13)]+[(p[1],p[2],11) for p in piezas]):
        sil=al>.3;ys,xs=np.nonzero(sil);x0,x1,y0,y1=max(xs.min()-8,0),min(xs.max()+8,W-1),max(ys.min()-8,0),min(ys.max()+8,H-1);e=al>.55;tx=np.where(e[...,None],tex,tex[tuple(nd.distance_transform_edt(~e,return_distances=False,return_indices=True))])
        i=Image.fromarray(np.dstack([tx,al*255])[y0:y1,x0:x1].clip(0,255).astype('u1'));i=i.resize((round(i.width*.86),round(i.height*.86)),Image.LANCZOS);i.save(APP+f'relieve/{n}-{k}.webp',quality=88,method=6,exact=True)
        nx,ny=int((x1-x0)/st)+2,int((y1-y0)/st)+2;Xs=np.linspace(x0,x1,nx);Ys=np.linspace(y0,y1,ny);zz=z+([0,14] if not B or B['del_'] else [0,-26])[k];ra=cv2.dilate(sil.astype('u1'),np.ones((9,9),'u1'));cel=np.array([[ra[int(Ys[j]):int(Ys[j+1])+1,int(Xs[i]):int(Xs[i+1])+1].any() for i in range(nx-1)] for j in range(ny-1)]);pes=np.stack([muestrear(w.astype('f'),Xs,Ys).clip(0,1)*255 for w in pesC],-1)
        if k:pes[...,0]=0;pes[...,1]=0;pes[...,2]=0;pes[...,3]=0
        o['partes'].append({'caja':[int(x0),int(y0),int(x1),int(y1)],'nx':nx,'ny':ny,'z':b64(muestrear(zz,Xs,Ys).round().astype('<i2')),'w':b64(pes.astype('u1')),'c':b64(np.packbits(cel))})
    piel=[]
    for ex,ey in c['ojos']:
        an=np.hypot((xx-ex)/c['r'][0],(yy-ey)/c['r'][1]);sel=(an>1.55)&(an<2.2)&(yy>ey-c['r'][1]*.6);piel.append(np.median(im[sel],0).tolist())
    ysb=int(np.nonzero(s)[0].max());o.update(ojos=c['ojos'],r=c['r'],piel=piel,cuello=c['cuello'],orejas=[p[0] for p in c['orejas']],cola=c['cola'][0] if c['cola'] else None,pie=ysb,cx=float(np.nonzero(s[ysb-60:ysb].any(0))[0].mean()),gordo=(0,0,0),rc=0)
    if B:o.update(hombro=[hx,hy],largo=lar,eje=eje.tolist(),R=B['R'],delante=B['del_'],alza=B.get('alza',.10),codo=B.get('codo',.12),agita=B.get('agita',.24),sube=34 if 'alza' in B else 0)
    else:o.update(hombro=[0,0],largo=100,eje=[1,0],R=20,delante=0,alza=0,codo=0,agita=0,sube=0)
    # ---------- muñeco: cuerpo, cabeza y brazo aparte (540 px de alto)
    X0,Y0,X1,Y1=o['partes'][0]['caja'];f=540/(Y1-Y0);S=APP+'muneco/'
    def saca(tex,al,caja,nom):
        x0,y0,x1,y1=caja;e=al>.55;tx=np.where(e[...,None],tex,tex[tuple(nd.distance_transform_edt(~e,return_distances=False,return_indices=True))]);i=Image.fromarray(np.dstack([tx,al*255])[y0:y1,x0:x1].clip(0,255).astype('u1'));i.resize((round(i.width*f),round(i.height*f)),Image.LANCZOS).save(S+nom+'.webp',quality=86,method=6)
    hc=np.clip((sb(pol(c['cab']),5)-.30)/.5,0,1);ht=np.clip((sb(nd.binary_erosion(pol(c['cab']),iterations=16),5)-.3)/.5,0,1);ht=np.maximum(ht,hc*(yy<c['cuello'][1]-75))   # el cuerpo sigue un poco por debajo de la cabeza
    saca(cuerpo,ac*(1-ht),[X0,Y0,X1,Y1],n);ys,xs=np.nonzero(hc*ac>.05);cc=[max(int(xs.min())-4,X0),max(int(ys.min())-4,Y0),min(int(xs.max())+4,X1),min(int(ys.max())+4,Y1)];saca(cuerpo,ac*hc,cc,n+'-cabeza')
    m=dict(cuerpo=[X0,Y0,X1,Y1],cabeza=cc,cuello=c['cuello'],ojos=c['ojos'],r=c['r'],piel=['#%02x%02x%02x'%tuple(int(v) for v in p) for p in piel],pie=ysb,cx=round(o['cx'],1),delante=o['delante'])
    if B:
        ab2=ab.copy()
        if B['del_']:t=((pro+B['R']*.95)/(B['R']*.95)).clip(0,1);ab2=ab*t*t*(3-2*t)
        saca(im,ab2,o['partes'][1]['caja'],n+'-brazo');m.update(brazo=o['partes'][1]['caja'],hombro=B['h'],eje=[round(float(v),4) for v in eje],R=B['R'],arriba=0 if 'alza' in B else 1)
    return o,m
if __name__=='__main__':
    R={};M={}
    for n in D:R[n],M[n]=hacer(n);print(n,[os.path.getsize(APP+f'muneco/{n}{x}.webp')//1024 for x in('','-cabeza','-brazo') if os.path.exists(APP+f'muneco/{n}{x}.webp')],flush=True)
    json.dump([R,M],open('amigos2.json','w'),default=float)
    t=Image.new('RGBA',(2400,1500),(150,175,120,255));x=0
    for j,n in enumerate(D):
        b=Image.open(APP+f'muneco/{n}.webp').convert('RGBA');t.alpha_composite(b,(x,0))
        h=Image.open(APP+f'muneco/{n}-cabeza.webp').convert('RGBA');t.alpha_composite(h.resize((h.width//2,h.height//2)),(x,560))
        if 'brazo' in M[n]:t.alpha_composite(Image.open(APP+f'muneco/{n}-brazo.webp').convert('RGBA'),(x+180,560))
        s=Image.open(APP+f'arte/amigo-{n}.webp');t.alpha_composite(s.resize((330,330)),(j*340,1100));x+=min(b.width+10,420)
    t.convert('RGB').save('s.png')
