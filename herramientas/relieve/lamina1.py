import sys;sys.argv=['x']
exec(open('sr.py').read().split("A='../app")[0])
import cv2
from scipy import ndimage as nd
im=Image.open('/mnt/user-data/uploads/1abfc063-image.png').convert('RGBA');a=np.array(im);print(a.shape,np.unique(a[...,3])[:5],a[5,5])
b=Image.new('RGBA',im.size,(255,255,255,255));b.alpha_composite(im);rgb=np.array(b.convert('RGB'))
m=(a[...,3]>40) if a[...,3].min()<40 else (rgb.min(2)<238)
l,k=nd.label(cv2.dilate(m.astype('u1'),np.ones((9,9),'u1')));t=nd.sum(m,l,range(1,k+1));obs=nd.find_objects(l)
for j in np.argsort(-t)[:10]:print(j+1,int(t[j]),[ (o.start,o.stop) for o in obs[j]])
C={'ciervo':(240,300),'conejo':(600,250),'ardilla':(430,620),'erizo':(680,620),'zorro':(190,880),'raton':(425,960),'buho':(690,930)}
red=n
for nom,(x,y) in C.items():
    j=l[y-20:y+20,x-10:x+10].max();z=obs[j-1];z=(slice(max(0,z[0].start-10),z[0].stop+10),slice(max(0,z[1].start-10),z[1].stop+10))
    q=rgb[z].copy();q[(l[z]!=j)]=255;al=(a[...,3][z]*(l[z]==j)).astype('u1') if a[...,3].min()<40 else None
    n=red;r=sr(q)
    if al is not None:np.save(f'L-{nom}-a.npy',cv2.resize(al,(r.shape[1],r.shape[0]),interpolation=cv2.INTER_CUBIC))
    Image.fromarray(r).save(f'L-{nom}.png');print(nom,r.shape,flush=True)
