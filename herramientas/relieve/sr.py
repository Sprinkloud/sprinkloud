import torch,torch.nn as nn,torch.nn.functional as F,numpy as np,sys,time
from PIL import Image
class RDB(nn.Module):
    def __init__(s,n=64,g=32):
        super().__init__();s.conv1=nn.Conv2d(n,g,3,1,1);s.conv2=nn.Conv2d(n+g,g,3,1,1);s.conv3=nn.Conv2d(n+2*g,g,3,1,1);s.conv4=nn.Conv2d(n+3*g,g,3,1,1);s.conv5=nn.Conv2d(n+4*g,n,3,1,1);s.l=nn.LeakyReLU(.2)
    def forward(s,x):
        a=s.l(s.conv1(x));b=s.l(s.conv2(torch.cat((x,a),1)));c=s.l(s.conv3(torch.cat((x,a,b),1)));d=s.l(s.conv4(torch.cat((x,a,b,c),1)));return s.conv5(torch.cat((x,a,b,c,d),1))*.2+x
class RRDB(nn.Module):
    def __init__(s):super().__init__();s.rdb1=RDB();s.rdb2=RDB();s.rdb3=RDB()
    def forward(s,x):return s.rdb3(s.rdb2(s.rdb1(x)))*.2+x
class Net(nn.Module):
    def __init__(s,nb=6):
        super().__init__();s.conv_first=nn.Conv2d(3,64,3,1,1);s.body=nn.Sequential(*[RRDB() for _ in range(nb)]);s.conv_body=nn.Conv2d(64,64,3,1,1);s.conv_up1=nn.Conv2d(64,64,3,1,1);s.conv_up2=nn.Conv2d(64,64,3,1,1);s.conv_hr=nn.Conv2d(64,64,3,1,1);s.conv_last=nn.Conv2d(64,3,3,1,1);s.l=nn.LeakyReLU(.2)
    def forward(s,x):
        f=s.conv_first(x);f=f+s.conv_body(s.body(f));f=s.l(s.conv_up1(F.interpolate(f,scale_factor=2)));f=s.l(s.conv_up2(F.interpolate(f,scale_factor=2)));return s.conv_last(s.l(s.conv_hr(f)))
n=Net();n.load_state_dict(torch.load('anime6b.pth',map_location='cpu')['params_ema']);n.eval()
@torch.inference_mode()
def sr(im):
    x=torch.from_numpy(im.astype('f')/255).permute(2,0,1)[None];h,w=im.shape[:2];o=torch.zeros(1,3,h*4,w*4);T=192;P=12
    for y in range(0,h,T):
        for X in range(0,w,T):
            y0,x0=max(0,y-P),max(0,X-P);y1,x1=min(h,y+T+P),min(w,X+T+P);r=n(x[:,:,y0:y1,x0:x1]);H,W=min(T,h-y),min(T,w-X)
            o[:,:,y*4:(y+H)*4,X*4:(X+W)*4]=r[:,:,(y-y0)*4:(y-y0+H)*4,(X-x0)*4:(X-x0+W)*4]
    return (o[0].permute(1,2,0).clamp(0,1).numpy()*255).round().astype('u1')
A='../app/assets/'
for k in sys.argv[1:]:
    t=time.time()
    if k.startswith('mapa'):
        im=Image.open(A+f'tapiz/{k}.webp').convert('RGB');r=Image.fromarray(sr(np.array(im))).resize((im.width*2,im.height*2),Image.LANCZOS)
        r=Image.blend(r,im.resize(r.size,Image.BICUBIC),.2)
    else:
        im=Image.open(A+f'arte/amigo-{k}.webp').convert('RGBA');b=Image.new('RGBA',im.size,'white');b.alpha_composite(im);r=Image.fromarray(sr(np.array(b.convert('RGB')))).resize((1050,1050),Image.LANCZOS)
    r.save(k+'-2x.png');print(k,r.size,round(time.time()-t),flush=True)
