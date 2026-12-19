import sys
from PIL import Image
P,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);ns=sys.argv[5:]
im=[Image.open(f'{P}{n}.png') for n in ns];h=int(im[0].height*w/im[0].width);r=-(-len(im)//c);s=Image.new('RGB',(c*w,r*h))
for i,x in enumerate(im):s.paste(x.convert('RGB').resize((w,h)),((i%c)*w,(i//c)*h))
s.save(sys.argv[4])
