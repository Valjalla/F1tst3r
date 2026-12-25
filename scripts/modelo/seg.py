import numpy as np,time,onnxruntime as ort,pandas as pd,sys
from PIL import Image,ImageOps,ImageDraw
D='/home/user/ml/dl/full/clothing-dataset-master/images/';d=pd.read_csv('/home/user/ml/emb.csv');r=np.random.RandomState(5)
ids=[D+i+'.jpg' for l in ['T-Shirt','Longsleeve','Pants','Shoes','Shirt','Dress','Outwear','Skirt'] for i in r.choice(d.image[d.label==l].values,2,replace=False)]+['/home/user/scratch/acc/'+n+'.jpg' for n in ['Handbag','Necklace','Watch','Belt']]
o=ort.SessionOptions();o.intra_op_num_threads=1
def mask(s,im):
    x=np.asarray(im.resize((320,320),Image.LANCZOS)).astype('f4');x=x/x.max();x=((x-[.485,.456,.406])/[.229,.224,.225]).astype('f4').transpose(2,0,1)[None]
    m=s.run(None,{s.get_inputs()[0].name:x})[0][0,0];m=(m-m.min())/(m.max()-m.min()+1e-6);return Image.fromarray((m*255).astype('u1')).resize(im.size,Image.BILINEAR)
if __name__=='__main__':
    names=sys.argv[1:];ss=[ort.InferenceSession(f'/home/user/ml/seg/{n}.onnx',o) for n in names];W=Image.new('RGB',(20*98,(len(names)+1)*132),'red');t=[0]*len(ss)
    for k,p in enumerate(ids):
        im=ImageOps.exif_transpose(Image.open(p)).convert('RGB');im.thumbnail((400,400));W.paste(ImageOps.pad(im,(95,128)),(k*98,0))
        for j,s in enumerate(ss):
            a=time.time();m=mask(s,im);t[j]+=time.time()-a;w=Image.new('RGB',im.size,'white');w.paste(im,(0,0),m);W.paste(ImageOps.pad(w,(95,128),color='white'),(k*98,132*(j+1)))
    print(names,[round(x/len(ids),2) for x in t]);W.save('/home/user/ml/seg/cmp.png')
