import onnxruntime as ort,numpy as np,cv2,sys
s=ort.InferenceSession('depth_anything_v2_vits.onnx');i=s.get_inputs()[0];print(i.name,i.shape,[o.shape for o in s.get_outputs()])
def prof(im,L=770):
    h,w=im.shape[:2];r=L/max(h,w);H,W=[int(round(x*r/14))*14 for x in(h,w)]
    if isinstance(i.shape[2],int):H,W=i.shape[2:]
    x=cv2.resize(im,(W,H),interpolation=cv2.INTER_CUBIC)[:,:,::-1].astype('f')/255;x=(x-[.485,.456,.406])/[.229,.224,.225]
    d=s.run(None,{i.name:x.transpose(2,0,1)[None].astype('f')})[0].squeeze();d=(d-d.min())/(d.max()-d.min());return cv2.resize(d,(w,h),interpolation=cv2.INTER_CUBIC)
if __name__=='__main__':
    from PIL import Image
    A='../app/assets/'
    for n in['mapa-ancho-invierno','mapa-invierno','mapa-primavera','mapa-ancho-primavera']:
        im=np.array(Image.open(A+f'tapiz/{n}.webp').convert('RGB'))[:,:,::-1];d=prof(im,1036);np.save(n+'.npy',d);cv2.imwrite(n+'-d.png',(d*255).clip(0,255).astype('u1'))
    for n in'osito ardilla conejo erizo raton zorro'.split():
        im=Image.open(A+f'arte/amigo-{n}.webp').convert('RGBA');b=Image.new('RGBA',im.size,'white');b.alpha_composite(im);d=prof(np.array(b.convert('RGB'))[:,:,::-1],770);np.save(n+'.npy',d);cv2.imwrite(n+'-d.png',(d*255).clip(0,255).astype('u1'))
