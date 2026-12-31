import numpy as np,cv2,torch,json,base64,sys,os
from PIL import Image
from scipy import ndimage as nd
from capas import capas
from animales import limpiar
os.makedirs('pag/a',exist_ok=True)
from torch.jit import _recursive as _r
lama=_r.wrap_cpp_module(torch._C.import_ir_module(torch._C.CompilationUnit(),'lama.pt',torch.device('cpu'),{},False)).eval()
@torch.inference_mode()
def rellenar(im,m):   # RGB, mascara 0/1
    h,w=m.shape;H,W=-(-h//8)*8,-(-w//8)*8
    x=np.pad(im,((0,H-h),(0,W-w),(0,0)),'reflect').astype('f')/255;k=np.pad(m,((0,H-h),(0,W-w)),'reflect').astype('f')
    return (lama(torch.from_numpy(x).permute(2,0,1)[None],torch.from_numpy(k)[None,None])[0].permute(1,2,0).numpy()[:h,:w]*255).clip(0,255).astype('u1')
def cerca(v,m):       # extiende v fuera de m con el vecino mas cercano
    i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);return v[tuple(i)]
b64=lambda a:base64.b64encode(a.tobytes()).decode()
def muestrear(a,xs,ys):return cv2.remap(a.astype('f'),np.tile(xs.astype('f'),(len(ys),1)),np.tile(ys.astype('f')[:,None],(1,len(xs))),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
P=lambda l,ox,s:np.array([((x-ox)/s,y/s) for x,y in l]).round().astype('i4')
def agua(n,im):
    h,w=im.shape[:2];m=np.zeros((h,w),'u1')
    if h>w:
        cv2.ellipse(m,(506,522),(128,40),0,0,360,1,-1)
        for q in([(480,428),(540,440),(610,425),(665,412),(705,425),(685,442),(630,457),(570,472),(540,482),(480,482)],[(760,384),(810,372),(880,368),(880,386),(820,394),(765,404)]):cv2.fillPoly(m,[P(q,480,.628)],1)
    else:
        cv2.ellipse(m,(int((294+506)/1344*1024),int(522/1344*1024)),(98,33),0,0,360,1,-1)
        for q in([(480,428),(540,440),(610,425),(665,412),(705,425),(685,442),(630,457),(570,472),(540,482),(480,482)],[(760,384),(810,372),(880,368),(880,386),(820,394),(765,404)]):cv2.fillPoly(m,[(np.array([((294+(x-480)/.628),y/.628) for x,y in q])/1344*1024).round().astype('i4')],1)
        for q in([(570,260),(640,260),(700,243),(745,238),(762,250),(715,260),(680,272),(620,279),(572,275)],[(772,235),(830,219),(832,231),(780,247)]):cv2.fillPoly(m,[P(q,502,.4814)],1)
    hs=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);c=((hs[...,0]>82)&(hs[...,0]<115)&(hs[...,1]>28)).astype('f');c=(cv2.GaussianBlur(c,(0,0),2.2)>.5)
    return cv2.GaussianBlur((m*c).astype('f'),(0,0),1.6)
def mapa(n,sal):
    im,d,G,r,m=capas(n);h,w=d.shape;T=.5
    big=np.array(Image.open(n+'-2x.png').convert('RGB'));ma=cv2.dilate(m,np.ones((3,3),'u1'))
    ce=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(45,45));cl=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17));cc=((d>T)&(m>0)).astype('u1');cc=cv2.morphologyEx(cv2.copyMakeBorder(cc,60,60,60,60,cv2.BORDER_REPLICATE),cv2.MORPH_CLOSE,ce)[60:-60,60:-60]
    hueco=np.maximum(cv2.dilate(cc,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27))),cv2.dilate(cv2.morphologyEx(m,cv2.MORPH_CLOSE,cl),np.ones((13,13),'u1')))
    # la puerta, el camino y el farol se quedan: solo se borra lo que esta de pie
    fondo=rellenar(im[:,:,::-1].copy(),hueco)
    a2=cv2.GaussianBlur(cv2.resize(hueco.astype('f'),(w*2,h*2)),(0,0),2)[...,None]
    bg=(big*(1-a2)+cv2.resize(fondo,(w*2,h*2),interpolation=cv2.INTER_CUBIC)*a2).clip(0,255).astype('u1')
    Image.fromarray(bg).save(f'pag/a/{sal}-fondo.webp',quality=84,method=6)
    al=cv2.GaussianBlur(cv2.resize(cv2.GaussianBlur(ma.astype('f'),(0,0),1),(w*2,h*2),interpolation=cv2.INTER_CUBIC),(0,0),1.2);al=((al-.35)/.4).clip(0,1)
    # los colores del borde salen de adentro del arbol: sin halo
    Image.fromarray(np.dstack([big,(al*255).astype('u1')])).save(f'pag/a/{sal}-arboles.webp',quality=86,method=6,exact=True)
    near=((d>T)&(m>0));near=cv2.morphologyEx(near.astype('u1'),cv2.MORPH_OPEN,np.ones((3,3),'u1'))>0;far=(m>0)&~near
    fo=cv2.morphologyEx(far.astype('u1'),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)));fo=cv2.dilate(fo,np.ones((5,5),'u1'))>0;anillo=far&~fo&(nd.distance_transform_edt(~near)<16);near|=anillo;far&=~anillo   # la orilla del pino cercano es del pino, no del bosque de atras
    dn=np.minimum(nd.distance_transform_edt(~near),1e4) if near.any() else np.full(d.shape,1e4);df=np.minimum(nd.distance_transform_edt(~far),1e4)
    nr=cv2.GaussianBlur((dn<=df).astype('f'),(0,0),1.2)
    Image.fromarray(np.dstack([nr*255,agua(n,im)*255,np.zeros_like(nr)]).clip(0,255).astype('u1')).save(f'pag/a/{sal}-guia.webp',quality=88)
    # profundidad del suelo: la propia donde se ve, rellena donde habia arbol
    ds=np.where(hueco>0,np.nan,d).astype('f');dd=cerca(d,hueco==0);dd=np.where(hueco>0,G*.6+dd*.4,d);k=cv2.GaussianBlur(hueco.astype('f'),(0,0),6)
    dd=dd*(1-k)+cv2.GaussianBlur(dd,(0,0),9)*k;dd=cv2.GaussianBlur(dd,(0,0),1.6)
    st=6.2 if h>w else 7;nx,ny=int(w/st)+1,int(h/st)+1;xs=np.linspace(0,w-1,nx);ys=np.linspace(0,h-1,ny)
    o={'w':w,'h':h,'nx':nx,'ny':ny,'suelo':b64((muestrear(dd,xs,ys).clip(0,1)*65535).astype('<u2'))}
    capa=[]
    for q in(far,near):
        inn=cv2.erode(q.astype('u1'),np.ones((5,5),'u1'))>0;inn=inn if inn.any() else q
        v=cerca(d,inn);v=cv2.GaussianBlur(v,(0,0),2.2);pw=((cerca(r,inn)-.03)/.05).clip(0,1);pw=cv2.GaussianBlur(pw.astype('f'),(0,0),3);v=dd*(1-pw)+v*pw;rr=(cerca(r,inn)/.22).clip(0,1);rr=cv2.GaussianBlur(rr,(0,0),4)
        rad=cv2.dilate(q.astype('u1'),np.ones((9,9),'u1'));st2=5 if h>w else 5.6;mx,my=int(w/st2)+1,int(h/st2)+1;X=np.linspace(0,w-1,mx);Y=np.linspace(0,h-1,my)
        cel=np.add.reduceat(np.add.reduceat(rad.astype('i4'),X[:-1].astype(int),1),Y[:-1].astype(int),0)>0
        capa.append({'nx':mx,'ny':my,'d':b64((muestrear(v,X,Y).clip(0,1)*65535).astype('<u2')),'v':b64((muestrear(rr,X,Y).clip(0,1)*255).astype('u1')),'c':b64(np.packbits(cel))})
    o['arboles']=capa;return o
AN={ # coordenadas de la hoja anim.png: (columna, fila) y puntos en pantalla
 'osito':dict(t=(0,0),ojos=[(257,183),(380,182)],r=(12,16),cuello=(308,325),orejas=[(207,132),(425,125)],brazo=[(462,345),(500,362),(545,480),(562,560),(556,630),(520,645),(494,632),(491,590),(487,540),(470,450),(456,405)],hombro=(482,392),cola=None,pc=None),
 'ardilla':dict(t=(1,0),ojos=[(1024,268),(1167,268)],r=(15,20),cuello=(1098,385),orejas=[(1003,172),(1190,168)],brazo=[(1186,400),(1202,415),(1238,480),(1262,560),(1272,605),(1258,630),(1236,624),(1226,590),(1221,555),(1211,520),(1199,470),(1190,440)],hombro=(1196,436),cola=[(735,170),(960,175),(955,250),(945,310),(965,370),(985,400),(960,480),(925,600),(970,625),(975,700),(850,690),(735,400)],pc=(968,655)),
 'conejo':dict(t=(2,0),ojos=[(1625,332),(1742,332)],r=(12,18),cuello=(1683,432),orejas=[(1622,240),(1745,240)],brazo=[(1774,448),(1798,458),(1840,540),(1868,600),(1868,628),(1840,636),(1812,612),(1799,578),(1788,545),(1773,490)],hombro=(1786,474),cola=[(1803,640),(1865,640),(1865,755),(1803,755)],pc=(1802,700)),
 'erizo':dict(t=(0,1),ojos=[(241,1170),(396,1169)],r=(16,21),cuello=(318,1312),orejas=[(178,1118),(462,1118)],brazo=[(474,1330),(496,1322),(528,1370),(550,1430),(560,1485),(554,1514),(528,1516),(522,1482),(500,1440),(470,1390)],hombro=(484,1358),cola=None,pc=None),
 'raton':dict(t=(1,1),ojos=[(883,1175),(1032,1175)],r=(17,23),cuello=(958,1308),orejas=[(848,1085),(1072,1085)],brazo=[(1062,1318),(1086,1312),(1116,1370),(1140,1430),(1168,1490),(1168,1528),(1145,1536),(1122,1512),(1113,1480),(1084,1435),(1060,1385)],hombro=(1078,1350),cola=[(1112,1600),(1180,1560),(1225,1480),(1190,1330),(1240,1255),(1295,1235),(1295,1260),(1235,1340),(1265,1500),(1200,1640),(1112,1650)],pc=(1112,1624)),
 'zorro':dict(t=(2,1),ojos=[(1546,1130),(1668,1130)],r=(12,17),cuello=(1608,1252),orejas=[(1500,1045),(1716,1045)],brazo=[(1698,1318),(1722,1305),(1750,1370),(1771,1430),(1784,1490),(1776,1516),(1752,1518),(1740,1480),(1727,1430),(1711,1390)],hombro=(1712,1342),cola=[(1734,1530),(1950,1530),(1950,1725),(1690,1705),(1694,1660),(1735,1600)],pc=(1700,1685))}
BR={ # brazo que saluda, en pixeles de la lamina de 1050: hombro (centro de giro), radio de la union, contorno y si va delante del cuerpo o sale por debajo del chaleco
 'osito':dict(h=(699,434),R=27,Rc=38,m=(765,735),del_=1,gordo=(.52,.16,.20),alza=2.02,codo=.42,sube=6,p=[(699,434),(712,400),(740,425),(830,560),(830,780),(735,762),(728,745),(725,720),(725,680),(720,640),(711,600),(700,560),(690,520),(677,470),(672,436)]),
 'ardilla':dict(h=(748,512),R=23,m=(815,720),del_=0,p=[(745,468),(742,500),(741,520),(743,540),(747,560),(752,580),(758,600),(763,620),(768,640),(775,670),(780,730),(840,740),(840,560),(770,465)]),
 'conejo':dict(h=(647,580),R=27,m=(720,735),del_=0,p=[(642,531),(634,548),(628,565),(626,585),(627,605),(632,622),(643,640),(651,652),(657,668),(662,690),(690,745),(750,745),(750,650),(690,560),(660,525)]),
 'erizo':dict(h=(712,548),R=29,m=(785,725),del_=1,p=[(712,500),(737,523),(764,560),(785,600),(798,640),(804,680),(803,703),(793,719),(778,724),(767,718),(758,710),(748,700),(738,675),(727,655),(716,635),(706,610),(696,585),(686,568)]),
 'raton':dict(h=(611,534),R=28,m=(695,740),del_=1,p=[(611,534),(640,480),(720,620),(730,760),(660,760),(655,735),(655,690),(640,660),(628,641),(621,632),(612,615),(601,592),(588,558)]),
 'zorro':dict(h=(558,522),R=22,m=(612,722),del_=1,p=[(558,522),(600,490),(650,640),(645,740),(588,740),(586,680),(582,655),(574,636),(563,622),(557,600),(548,570),(536,533)])}
def animal(n):
    c=AN[n];tx,ty=c['t'];f=2048/2400;X=lambda p:((p[0]/f-tx*800)+150,p[1]/f-ty*1050)
    im,a=limpiar(n);d=cv2.resize(np.load(n+'.npy').astype('f'),(1050,1050),interpolation=cv2.INTER_CUBIC);s=a>127
    pol=lambda l:cv2.fillPoly(np.zeros((1050,1050),'u1'),[np.array([X(p) for p in l]).round().astype('i4')],1)>0
    B=BR[n];hx,hy=B['h'];R_=B['R'];yy,xx=np.mgrid[:1050,:1050].astype('f');eje=np.subtract(B['m'],B['h']).astype('f');lar=float(np.hypot(*eje));eje/=lar
    pro=(xx-hx)*eje[0]+(yy-hy)*eje[1];disco=np.hypot(xx-hx,yy-hy)<R_;P=cv2.fillPoly(np.zeros((1050,1050),'u1'),[np.array(B['p'],'i4')],1)>0
    br=(P&(pro>0))|disco if B['del_'] else P|disco
    brazo=br&(s if B['del_'] else (P&s)|(disco&s))
    bl=(im.min(2)>205)&(im.max(2).astype(int)-im.min(2)<18)&s;q_,l_,t_,_=cv2.connectedComponentsWithStats((bl&brazo).astype('u1'))
    if n in('ardilla','conejo','zorro'):
        for j in range(1,q_):
            if 12<t_[j,4]<900:brazo&=~(cv2.dilate((l_==j).astype('u1'),np.ones((7,7),'u1'))>0)
        ql,ll,sl,_=cv2.connectedComponentsWithStats(brazo.astype('u1'));brazo=ll==(1+int(sl[1:,4].argmax()))
    quita=(P&(pro>0)&~(np.hypot(xx-hx,yy-hy)<B.get('Rc',R_))) if B['del_'] else P
    if n=='osito':quita=cv2.erode(quita.astype('u1'),np.ones((9,9),'u1'))>0
    if n=='erizo':cuerpoS=s
    else:
        cuerpoS=s&~quita;zona=cv2.dilate(quita.astype('u1'),np.ones((15,15),'u1'))>0;sua=cv2.GaussianBlur(cuerpoS.astype('f'),(0,0),4)>.5;cuerpoS=np.where(zona,sua&s,cuerpoS)
    ql,ll,sl,_=cv2.connectedComponentsWithStats(cuerpoS.astype('u1'));cuerpoS=ll==(1+int(sl[1:,4].argmax()))
    hueco=cv2.dilate((br).astype('u1'),np.ones((5,5),'u1'))
    fondo=im.copy();fondo[~s]=im[s].mean(0).astype('u1')
    # color fuera de la silueta = el del borde (sin halo blanco)
    ext=cerca(im,cv2.erode(s.astype('u1'),np.ones((5,5),'u1'))>0);base=np.where(s[...,None],im,ext);rel=base
    # tinta en el contorno nuevo del cuerpo: en reposo la tapa el brazo
    dc=nd.distance_transform_edt(cuerpoS);nuevo=nd.binary_dilation(cuerpoS,iterations=2)&~cuerpoS&s;dn=nd.distance_transform_edt(~nuevo);TINTA=np.array([52,32,24]) if B['del_'] else np.array([24,22,20])
    tc=(1-((dn-2.6)/1.8).clip(0,1))*(0 if n=='erizo' else 1);baseC=(base*(1-tc[...,None])+TINTA*tc[...,None]).astype('u1');baseB=base
    if not B['del_']:   # el brazo sigue por debajo del chaleco: piel y contorno propios
        falta=disco&~(P&s);dentro=cv2.erode((P&s).astype('u1'),np.ones((13,13),'u1'))>0;piel_=cv2.GaussianBlur(cerca(im,dentro).astype('f'),(0,0),5);k_=cv2.GaussianBlur(cv2.dilate(falta.astype('u1'),np.ones((9,9),'u1')).astype('f'),(0,0),1.5)[...,None]
        baseB=base*(1-k_)+piel_*k_;ri=np.hypot(xx-hx,yy-hy);t2=((ri-(R_-4))/1.6).clip(0,1)*cv2.GaussianBlur(falta.astype('f'),(0,0),2);baseB=(baseB*(1-t2[...,None])+TINTA*t2[...,None]).clip(0,255).astype('u1')
    if n=='osito':brazo=(cv2.GaussianBlur((brazo|~s&P).astype('f'),(0,0),6)>.5)&s&((P&(pro>0))|disco|(np.hypot(xx-hx,yy-hy)<44))
    if n=='osito':   # brazo grueso: contorno completo y brillo mas calido
        lum=base.astype('f').min(2);cl=cv2.GaussianBlur((((lum-120)/60).clip(0,1)*(brazo|(np.hypot(xx-hx,yy-hy)<44)&s)).astype('f'),(0,0),3)[...,None]*.55*((pro+25)/30).clip(0,1)[...,None]*(yy>416)[...,None]
        baseB=base*(1-cl)+(base*np.array([.93,.80,.62]))*cl;baseC=(baseC*(1-cl)+(baseC*np.array([.93,.80,.62]))*cl).astype('u1');i3=im.astype(int);az=cv2.dilate(((i3[...,2]>i3[...,0]-25)&(yy<440)).astype('u1'),np.ones((13,13),'u1'))>0
        osc=im.max(2)<150;pel=cv2.GaussianBlur(cerca(np.clip(baseB,0,255).astype('u1'),brazo&~az&~osc&(lum<150)&(pro>4)&(pro<40)).astype('f'),(0,0),9);kr=cv2.GaussianBlur((((pro<9)|az&(pro<30))).astype('f'),(0,0),5)[...,None];baseB=baseB*(1-kr)+pel*kr
        db=nd.distance_transform_edt(brazo);tb=(1-((db-3.4)/1.8).clip(0,1))*((pro+14)/6).clip(0,1);tb=cv2.GaussianBlur(tb.astype('f'),(0,0),.7)[...,None];baseB=(baseB*(1-tb)+np.array([66,42,30])*tb).clip(0,255).astype('u1')
    ac=cv2.GaussianBlur(cuerpoS.astype('f'),(0,0),1.2);ab=cv2.GaussianBlur(brazo.astype('f'),(0,0),1.2);sh=lambda q:((q-.35)/.4).clip(0,1)
    # relieve: el volumen que estimo el modelo mas un redondeo en la orilla
    inn=cv2.erode(s.astype('u1'),np.ones((17,17),'u1'))>0;v=cerca(d,inn);v=cv2.GaussianBlur(v,(0,0),5);lo,hi=np.percentile(v[s],[2,99.7]);v=((v-lo)/(hi-lo)).clip(-.2,1.1)
    dt=nd.distance_transform_edt(s);R=70;q=(dt/R).clip(0,1);red=np.sqrt(1-(1-q)**2);z=v*150+cv2.GaussianBlur(red.astype('f'),(0,0),4)*58
    cy=X(c['cuello'])[1];cab=1/(1+np.exp((yy-cy)/16));or_=[]
    for k,e in enumerate(c['orejas']):
        ex,ey=X(e);w=(xx<ex+ (30 if k==0 else 1e4))&(xx>ex-(1e4 if k==0 else 30))&(yy<ey);w=w.astype('f')*((ey-yy)/(ey-40)).clip(0,1);or_.append(cv2.GaussianBlur(w,(0,0),12))
    col=np.zeros_like(yy)
    if c['cola']:
        px,py=X(c['pc']);col=cv2.GaussianBlur((pol(c['cola'])).astype('f'),(0,0),9)*(np.hypot(xx-px,yy-py)/330).clip(0,1)
    if c['cola'] and n in('ardilla','zorro','conejo','raton'):z=np.where(pol(c['cola']),z-60,z)
    z=cv2.GaussianBlur(z.astype('f'),(0,0),3)
    zs=z;piezas=[(ac,cuerpoS,13),(ab,brazo,11)]
    if n=='osito':   # la bufanda va por encima del hombro
        i3=im.astype(int);bu=((i3[...,2]>i3[...,0]-8)&s&(yy>300)&(yy<470)).astype('u1');bu=cv2.morphologyEx(cv2.morphologyEx(bu,cv2.MORPH_OPEN,np.ones((3,3),'u1')),cv2.MORPH_CLOSE,np.ones((21,21),'u1'));q_,l_,t_,_=cv2.connectedComponentsWithStats(bu);bu=(l_==1+int(t_[1:,4].argmax())).astype('u1');ys_,xs_=np.nonzero(bu);print('bufanda',xs_.min(),xs_.max(),ys_.min(),ys_.max())
        bu=(cv2.dilate(bu,np.ones((9,9),'u1'))>0)&s;piezas.append((cv2.GaussianBlur(bu.astype('f'),(0,0),1.2),bu,13))
    o={'n':n,'partes':[]}
    for k,(al,sil,st) in enumerate(piezas):
        ys,xs=np.nonzero(sil);x0,x1,y0,y1=max(xs.min()-8,0),min(xs.max()+8,1049),max(ys.min()-8,0),min(ys.max()+8,1049)
        tex=[baseC,baseB,base][k]
        if n=='erizo' and k==0:
            # puas detras del brazo: se traen las de al lado; el costado de la barriga se vuelve a dibujar
            M=cv2.dilate((P&(pro>-2)&~disco).astype('u1'),np.ones((9,9),'u1'))>0;M&=np.hypot(xx-hx,yy-hy)>R_-1
            lado=[(701,575),(707,592),(714,614),(720,638),(725,664),(727,692)];Lx=np.interp(yy[:,0],[p[1] for p in lado],[p[0] for p in lado])[:,None]
            mk=(M|(np.abs(xx-Lx)<9)&(yy>570)&(yy<700)&(np.hypot(xx-hx,yy-hy)>R_-1)).astype('u1');M=mk>0;zz_=(slice(480,780),slice(620,860))
            piel_=base.copy();piel_[zz_]=cv2.inpaint(base[zz_].copy(),((mk>0)|(xx>=Lx-3)&(yy>560)).astype('u1')[zz_],7,cv2.INPAINT_TELEA);piel_=piel_.astype('f')
            buena=cv2.erode((s&~(cv2.dilate(P.astype('u1'),np.ones((9,9),'u1'))>0)&(xx>Lx+4)&(np.hypot(xx-hx,yy-hy)>R_+2)).astype('u1'),np.ones((7,7),'u1'))
            cop=np.zeros_like(base);ya=np.zeros((1050,1050),bool)
            for dx,dy,cond in((8,78,yy>648),(25,-100,yy<=1e4),(8,78,yy>0),(45,-70,yy>0)):
                T=np.float32([[1,0,-dx],[0,1,-dy]]);c_=cv2.warpAffine(base,T,(1050,1050));v_=(cv2.warpAffine(buena,T,(1050,1050))>0)&cond&~ya;cop[v_]=c_[v_];ya|=v_
            Y0,Y1,X0,X1=450,800,600,950;mm=(M&~ya&(xx>=Lx)).astype('u1');cop=np.where((M&ya)[...,None],cop,base);print('erizo sin copia',int(mm.sum()),'de',int(M.sum()));cop[Y0:Y1,X0:X1]=rellenar(cop[Y0:Y1,X0:X1].astype('u1').copy(),cv2.dilate(mm,np.ones((3,3),'u1'))[Y0:Y1,X0:X1])
            nue=np.where((xx<Lx)[...,None],piel_,cop.astype('f'));k_=cv2.GaussianBlur(M.astype('f'),(0,0),2.2)[...,None];tex=base*(1-k_)+nue*k_
            ti=(1-((np.abs(xx-Lx)-1.1)/1.5).clip(0,1))*((yy>574)&(yy<694));ti=np.maximum(ti,(1-((np.abs(np.hypot(xx-hx,yy-hy)-R_)-1.1)/1.5).clip(0,1))*(pro>0)*(xx>Lx-2));ti=cv2.GaussianBlur(ti.astype('f'),(0,0),.8)[...,None]
            tex=(tex*(1-ti)+np.array([62,38,26])*ti).clip(0,255).astype('u1')
        rgba=np.dstack([tex,(sh(al)*255).astype('u1')])[y0:y1,x0:x1];i=Image.fromarray(rgba);i=i.resize((round(i.width*.86),round(i.height*.86)),Image.LANCZOS);i.save(f'pag/a/{n}-{k}.webp',quality=88,method=6,exact=True)
        nx,ny=int((x1-x0)/st)+2,int((y1-y0)/st)+2;Xs=np.linspace(x0,x1,nx);Ys=np.linspace(y0,y1,ny);zz=z+[0,14 if B['del_'] else -26,1][k]
        ra=cv2.dilate(sil.astype('u1'),np.ones((9,9),'u1'));cel=np.array([[ra[int(Ys[j]):int(Ys[j+1])+1,int(Xs[i]):int(Xs[i+1])+1].any() for i in range(nx-1)] for j in range(ny-1)])
        W=[cab,or_[0],or_[1],col];pes=np.stack([(muestrear(q,Xs,Ys).clip(0,1)*255) for q in W],-1).astype('u1')
        o['partes'].append({'caja':[int(x0),int(y0),int(x1),int(y1)],'nx':nx,'ny':ny,'z':b64((muestrear(zz,Xs,Ys)).round().astype('<i2')),'w':b64(pes),'c':b64(np.packbits(cel))})
    ojos=[X(e) for e in c['ojos']];piel=[]
    for ex,ey in ojos:
        an=(np.hypot((xx-ex)/c['r'][0],(yy-ey)/c['r'][1]));sel=(an>1.7)&(an<2.4)&(yy>ey-c['r'][1]*1.2);piel.append(np.median(im[sel],0).tolist())
    ysb=np.nonzero(s)[0].max()
    o.update(ojos=ojos,r=c['r'],piel=piel,cuello=X(c['cuello']),orejas=[X(e) for e in c['orejas']],hombro=[hx,hy],largo=lar,eje=eje.tolist(),R=R_,delante=B['del_'],gordo=B.get('gordo',(0,0,0)),rc=B.get('Rc',0),alza=B.get('alza',1.72),codo=B.get('codo',.8),sube=B.get('sube',34 if B['del_'] else -60),cola=X(c['pc']) if c['pc'] else None,pie=int(ysb),cx=float(np.nonzero(s[ysb-40:ysb].any(0))[0].mean()));return o
if __name__=='__main__':
    q=sys.argv[1]
    if q=='animales':
        D=[animal(n) for n in AN];open('pag/a/animales.js','w').write('export default '+json.dumps(D,default=float))
    else:
        for n,s in[('mapa-ancho-invierno','inv'),('mapa-ancho-primavera','pri')]:
            open(f'pag/a/{s}.js','w').write('export default '+json.dumps(mapa(n,s)));print(s,flush=True)
