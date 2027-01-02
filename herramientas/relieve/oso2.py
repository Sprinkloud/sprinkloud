# El osito nuevo de la dueña (sticker-osito-saludando), acomodado sobre el esqueleto del vestidor (700 × 1051) para que toda la ropa le siga quedando
import numpy as np,cv2
from PIL import Image
from scipy import ndimage as nd
from scipy.interpolate import RBFInterpolator
A='/home/claude/app/assets/vestidor/';W,H=700,1051
im=np.array(Image.open('oso-4x.png')).astype('f')      # 4x de im[200:890,300:770]
P=[((398,285),(200,145)),((608,260),(489,140)),((503,243),(345,104)),((462,346),(282,243)),((557,335),(414,241)),((513,362),(351,277)),((392,350),(190,255)),((625,330),(508,255)),((402,405),(200,310)),((622,385),(502,310)),((513,440),(351,388)),
((395,500),(184,415)),((368,520),(163,470)),((345,580),(112,580)),((352,668),(130,735)),((378,655),(163,712)),((402,560),(203,535)),((390,700),(172,765)),((648,690),(530,765)),((410,835),(192,950)),((500,838),(329,953)),((523,752),(353,825)),((543,838),(378,953)),((632,832),(513,948)),((642,600),(520,600)),((530,620),(360,610)),((455,845),(262,966)),((588,843),(446,966))]
s=np.array([p[0] for p in P],float);d=np.array([p[1] for p in P],float)
f=RBFInterpolator(d,s,kernel='thin_plate_spline',smoothing=60)
g=np.stack(np.meshgrid(np.arange(0,W+20,10),np.arange(0,H+20,10)),-1).reshape(-1,2).astype(float);q=f(g).reshape((H+20+9)//10,-1,2).astype('f')
yy,xx=np.mgrid[:H,:W].astype('f');m=cv2.remap(q,xx/10,yy/10,cv2.INTER_LINEAR);mx_,my_=(m[...,0]-300)*4,(m[...,1]-200)*4
# reducir sin dientes
src=cv2.GaussianBlur(im,(0,0),1.1);w=cv2.remap(src,mx_,my_,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(252,252,248)).clip(0,255)
Image.fromarray(w.astype('u1')).save('oso-w.png')

import os,shutil
if not os.path.exists('vestidor-viejo'):shutil.copytree(A,'vestidor-viejo')
OLD=np.array(Image.open('vestidor-viejo/base.webp').convert('RGBA'));ob=OLD[...,:3].astype('f');oa=OLD[...,3]>127
mn=w.min(2);mx=w.max(2);S=lambda q,a,b:np.clip((q-a)/(b-a),0,1)
cl=((mn>203)&(mx-mn<26)).astype('u1');cl[:,:3]=1;cl[:,-3:]=1;cl[-3:]=1;cl[:3]=1
q_,l,t,_=cv2.connectedComponentsWithStats(cl,connectivity=4);fu=np.isin(l,[l[1,1]]+[j for j in range(1,q_) if t[j,1]>820 and t[j,4]>300 and t[j,1]>0])
so=(yy>925)&(mn>178)&(mx-mn<34);fu|=so;fig=~fu
q_,l,t,_=cv2.connectedComponentsWithStats(fig.astype('u1'));fig=l==1+t[1:,4].argmax();fig=nd.binary_fill_holes(fig)&~((xx>332)&(xx<374)&(yy>830));fig=cv2.morphologyEx(fig.astype('u1'),cv2.MORPH_OPEN,np.ones((3,3),'u1'))>0
# --- la bufanda: lo azul y verde con su tinta
hs=cv2.cvtColor(w.astype('u1'),cv2.COLOR_RGB2HSV).astype(int)
az=((hs[...,0]>32)&(hs[...,0]<125)&(hs[...,1]>22)&(yy>320)&(yy<690)&(xx>150)&(xx<540)).astype('u1')
az=cv2.morphologyEx(az,cv2.MORPH_CLOSE,np.ones((15,15),'u1'));q_,l,t,_=cv2.connectedComponentsWithStats(az);bu=np.isin(l,[j for j in range(1,q_) if t[j,4]>250])
osc=(mx<118)
bu2=cv2.dilate(bu.astype('u1'),np.ones((7,7),'u1'))>0;bu=(cv2.morphologyEx(bu.astype('u1'),cv2.MORPH_CLOSE,np.ones((5,5),'u1'))>0)|(bu2&osc)
fle=((yy>595)&(yy<676)&(xx>198)&(xx<300)|(yy>555)&(yy<608)&(xx>300)&(xx<336))&(((mx-mn<38)&(mx<185))|osc);bu|=fle;w=np.where((fle&~osc)[...,None],w*.35+np.array([112,134,138])*.65,w).astype('f')
bu=(nd.binary_fill_holes(bu&(yy<590))|bu);q_,l,t,_=cv2.connectedComponentsWithStats(bu.astype('u1'));bu=l==1+t[1:,4].argmax()
np.save('bu.npy',bu)
w0=w.copy()
# --- el cuerpo en reposo
E=348.5;esp=lambda a:cv2.warpAffine(a.astype('f'),np.float32([[-1,0,2*E],[0,1,0]]),(W,H),borderValue=(252,252,248))
mez=lambda a,b,k:a*(1-k[...,None])+b*k[...,None]
sb=lambda m,r=3:cv2.GaussianBlur(m.astype('f'),(0,0),r)
pol=lambda p:cv2.fillPoly(np.zeros((H,W),'u1'),[np.array(p,'i4')],1)>0
def baja(v,k):     # color suave de la zona, extendido desde los pixeles conocidos k
    o=np.zeros_like(v);pe=np.zeros(v.shape[:2],'f')
    for r in(10,22,48,110):
        a=sb(k,r);b=cv2.GaussianBlur(v*k[...,None].astype('f'),(0,0),r)/np.maximum(a,1e-6)[...,None];q=np.clip(a*6,0,1)*(1-pe);o+=b*q[...,None];pe+=q
    return o/np.maximum(pe,1e-6)[...,None]
mw=esp(w);mf=esp(fig.astype('f'))>.5
lev=(xx>505)&(yy<560)&(yy>290)&(xx>np.interp(yy,[290,335,345,400],[530,520,512,500]))
bz=pol([(60,400),(207,396),(224,440),(226,490),(219,530),(211,570),(200,620),(186,650),(172,690),(166,748),(60,760)])
mb=esp(bz.astype('f'))
out=w.copy()
# el brazo en reposo del otro lado, en espejo
k=np.clip((cv2.GaussianBlur(mb,(0,0),1.6)-.2)/.6,0,1);out=mez(out,mw,k)
sil=(fig&~lev)|((mb>.5)&mf)
# la barriga clara, entera
K=pol([(350,436),(310,440),(276,456),(250,488),(234,530),(225,580),(222,640),(226,700),(240,740),(300,780),(400,780),(450,740),(472,690),(479,640),(478,580),(470,530),(452,488),(424,456),(390,440)]);Ks=sb(K,3.2)
tinta=w.max(2)<135
cub=cv2.dilate(bu.astype('u1'),np.ones((13,13),'u1'))>0
cub|=(yy>380)&(yy<500)&(xx>212)&(xx<500);cub|=lev
cub|=(xx>466)&(xx<520)&(yy>395)&(yy<585)&~(mb>.5)
cara=(yy<392)&(np.hypot((xx-351)/152,(yy-262)/128)<1)
cub&=~(cara&~(cv2.dilate(bu.astype('u1'),np.ones((7,7),'u1'))>0))
lum0=w@np.array([.3,.59,.11],'f');bien=sil&~cub&~tinta
brazos=bz|(mb>.5)
pardo=bien&~cv2.dilate(K.astype('u1'),np.ones((9,9),'u1')).astype(bool)&(yy>340)&(yy<860)&(w.max(2)>150)&~((np.hypot(xx-500,yy-545)<48)&(mb<.5))
claro=bien&cv2.erode(K.astype('u1'),np.ones((15,15),'u1')).astype(bool)&(yy>515)&(lum0>196)
lf=mez(baja(out,pardo),baja(out,claro),Ks)
lum=lambda a:a@np.array([.3,.59,.11],'f')
og=ob*(OLD[...,3:]/255.)+np.array([150,120,90.])*(1-OLD[...,3:]/255.)
hv=(lum(og)-sb(lum(og),9)).clip(-90,16)*.9*(oa&(nd.binary_erosion(oa,iterations=3)|True))
hv*=1-sb((yy>425),8)*.85          # de la barriga vieja, ni el borde
me=mw-cv2.GaussianBlur(mw,(0,0),14);mk=np.clip(sb(esp((fig&~cub&~lev).astype('f'))>.9,2)*2-1,0,1)*sb((yy>530)&(xx<345)&~bz,3)
hf=hv[...,None]*np.array([1,1.02,1.0])*(1-mk[...,None])+me.clip(-110,24)*mk[...,None]
gr=np.random.default_rng(4).normal(size=(H,W,1));gr=cv2.GaussianBlur(gr,(0,0),1.3)[...,None];man=cv2.GaussianBlur(np.random.default_rng(5).normal(size=(H,W)),(0,0),13);man=man/man.std()*3.2
lleno=lf+hf+(gr/gr.std()*1.6)+man[...,None]
kc=np.clip(sb(cub&~brazos|cub&(yy<430),3.2)*1.35,0,1)
out=mez(out,lleno,kc)
hom=pol([(222,352),(200,378),(176,404),(182,418),(222,420)]);hom|=esp(hom.astype('f'))>.5;cz=(yy>322)&(yy<440);sil=np.where(cz,oa|(fig&~(cv2.dilate(bu.astype('u1'),np.ones((9,9),'u1'))>0)&~lev)|((mb>.5)&mf&(yy>405)),sil)|hom;out=mez(out,lleno,np.clip(sb(hom&(yy<412),2)*1.5,0,1));sil&=~((mb<.5)&lev&~hom&~(oa&(yy<430)))
sil=(sb(sil,1.6)>.5);sil=nd.binary_fill_holes(sil)
# lo que es papel entre el brazo y la cadera, afuera
pa=((out.min(2)>222)&(out.max(2)-out.min(2)<17)&(np.abs(xx-E)>120)&(yy>560)&(yy<860)).astype('u1');q_,l,t,_=cv2.connectedComponentsWithStats(pa);pa=np.isin(l,[j for j in range(1,q_) if t[j,4]>35]);sil&=~pa
sil&=~((xx>334)&(xx<372)&(yy>834)&fu)
def recorta(v,sil,gr=5,no=None):    # cuerpo lleno y, en la orilla, los pelitos como trazos de tinta (sin papel entre ellos)
    nu=cv2.morphologyEx(sil.astype('u1'),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(gr*2+1,)*2))>0
    q_,l,t,_=cv2.connectedComponentsWithStats(nu.astype('u1'));nu=l==1+t[1:,4].argmax();nu=nd.binary_erosion(nu,iterations=2)
    d=nd.distance_transform_edt(~nu);ti=np.clip((232-v.min(2))/(232-110),0,1)*(d<15)*(np.mgrid[:H,:W][0]<948)*nd.binary_dilation(sil,iterations=5)
    if no is not None:ti=ti*(1-no)
    a=np.maximum(np.clip((sb(nu,1)-.3)/.45,0,1),ti);ix=nd.distance_transform_edt(~(nu&(v.min(2)<215)),return_distances=False,return_indices=True)
    c=np.where((d>0)[...,None],np.minimum(v,v[tuple(ix)]*.0+np.array([92,66,46])+(1-ti[...,None])*0+np.clip(v-120,0,255)*.25),v)
    return np.dstack([c,a*255]).clip(0,255).astype('u1')
def vivo(a,k,t=(1,1,1)):
    g=(a[...,:3]@np.array([.3,.59,.11]))[...,None];a=a.astype('f');a[...,:3]=(g+(a[...,:3]-g)*k)*np.array(t);return a.clip(0,255).astype('u1')
Image.fromarray(vivo(recorta(w0,fig),1.34,(1.02,.985,.94))).save('oso-saluda.png')
Image.fromarray(vivo(recorta(out,sil,5,((yy>318)&(yy<446)&(np.abs(xx-E)>105)).astype('f')),1.34,(1.02,.985,.94))).save('base-nueva.png')
bi=nd.binary_erosion(bu,iterations=1);ix=nd.distance_transform_edt(~bi,return_distances=False,return_indices=True);cb=np.where(bi[...,None],w,w[tuple(ix)]);ba=np.clip((cv2.GaussianBlur(bu.astype('f'),(0,0),.9)-.3)/.45,0,1)
Image.fromarray(vivo(np.dstack([cb,ba*255]).clip(0,255).astype('u1'),1.45)).save('bufanda-nueva.png')
R=Image.new('RGBA',(2800,1051),(150,175,120,255))
b=Image.open('base-nueva.png');R.alpha_composite(b,(0,0));R.alpha_composite(Image.open('bufanda-nueva.png'),(700,0));c=b.copy();c.alpha_composite(Image.open('bufanda-nueva.png'));R.alpha_composite(c,(1400,0))
t=b.copy()
for i in('pantalon-jean','camiseta-amarilla','boina','corbatin'):t.alpha_composite(Image.open('vestidor-viejo/'+i+'.webp').convert('RGBA'))
R.alpha_composite(t,(2100,0));R.convert('RGB').resize((2100,788)).save('s.png')
