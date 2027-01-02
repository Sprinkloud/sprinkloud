import sys;sys.argv=['x']
exec(open('sr.py').read().split("A='../app")[0])
im=np.array(Image.open('/mnt/user-data/uploads/6f83c783-image.jpg').convert('RGB'));print(im.shape)
c=im[200:890,300:770];r=sr(c);Image.fromarray(r).save('oso-4x.png');print(r.shape)
