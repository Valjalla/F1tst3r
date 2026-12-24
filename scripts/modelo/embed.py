import sys;sys.path.insert(0,'/home/user/ml/scripts')
from common import *;import pandas as pd,numpy as np,time
from PIL import Image,ImageOps
from torch.utils.data import Dataset,DataLoader
torch.set_num_threads(3)
D='/home/user/ml/dl/full/clothing-dataset-master/'
df=pd.read_csv(D+'images.csv');df=df[~df.label.isin(['Not sure','Other','Skip'])].reset_index(drop=True)
M=np.array([.48145466,.4578275,.40821073],'f4');S=np.array([.26862954,.26130258,.27577711],'f4')
# mismo preprocesado que hará la app: foto entera, encajada en un cuadrado
def prep(p):
    im=ImageOps.exif_transpose(Image.open(p)).convert('RGB');b=ImageOps.pad(im,(224,224),Image.BICUBIC,color=tuple(int(x) for x in np.median(np.asarray(im.resize((32,32)))[[0,-1]].reshape(-1,3),0)))
    return torch.from_numpy(((np.asarray(b)/255.-M)/S).astype('f4').transpose(2,0,1))
class DS(Dataset):
    def __len__(s):return len(df)
    def __getitem__(s,i):
        try:return prep(D+'images/'+df.image[i]+'.jpg'),1
        except Exception:return torch.zeros(3,224,224),0
if __name__=='__main__':
    ms={q:load(q) for q in (False,True)};tk=open_clip.get_tokenizer('ViT-B-32')
    names={'T-Shirt':'a t-shirt','Longsleeve':'a long sleeve top','Pants':'pants','Shoes':'shoes','Shirt':'a button-up shirt','Dress':'a dress','Outwear':'a jacket or coat','Shorts':'shorts','Hat':'a hat','Skirt':'a skirt'}
    sub=df[df.label.isin(names)].groupby('label').head(25);X=torch.stack([prep(D+'images/'+i+'.jpg') for i in sub.image if __import__('os').path.getsize(D+'images/'+i+'.jpg')>0]);ok=[i for i in sub.index if __import__('os').path.getsize(D+'images/'+df.image[i]+'.jpg')>0]
    best=None
    with torch.inference_mode():
        for q,m in ms.items():
            t=m.encode_text(tk(['a photo of '+v for v in names.values()]),normalize=True);x=m.encode_image(X,normalize=True);p=(x@t.T).argmax(1).numpy()
            a=(np.array(list(names))[p]==df.label[ok].values).mean();print('quick',q,'zero-shot',a)
            if best is None or a>best[0]:best=(a,q)
        q=best[1];m=ms[q];t0=time.time();E=[];K=[]
        for x,k in DataLoader(DS(),batch_size=64,num_workers=1):E.append(m.encode_image(x,normalize=True).numpy());K.append(k.numpy())
    K=np.concatenate(K)==1;np.save('emb.npy',np.concatenate(E)[K]);df[K].to_csv('emb.csv',index=False);open('quick','w').write(str(int(q)));print(K.sum(),time.time()-t0)
