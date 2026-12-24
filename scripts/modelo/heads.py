import sys,warnings;warnings.filterwarnings('ignore');sys.path.insert(0,'/home/user/ml/scripts')
from common import *;import numpy as np,pandas as pd,json,base64
from sklearn.linear_model import LogisticRegression
m=load(False);tk=open_clip.get_tokenizer('ViT-B-32')
T=['a photo of {}','a photo of {} laid flat on a bed','a photo of {} hanging on a hanger','a product photo of {}']
def emb(ps):
    ps=ps if isinstance(ps,list) else [ps]
    with torch.inference_mode(): e=m.encode_text(tk([t.format(p) for p in ps for t in T]),normalize=True).mean(0)
    return (e/e.norm()).numpy()
G={ # clase aprendida -> subtipos con su descripción
'T-Shirt':{'camiseta':'a short sleeve t-shirt','tecnica':['a sports jersey','a polyester running t-shirt']},
'Longsleeve':{'camisetaml':'a long sleeve t-shirt','jersey':['a knitted sweater','a wool jumper'],'sudadera':'a sweatshirt','cardigan':'a buttoned knit cardigan'},
'Shirt':{'camisa':['a long sleeve button-up shirt','a dress shirt with collar'],'camisamc':'a short sleeve button-up shirt','blusa':"a women's blouse"},
'Polo':{'polo':'a polo shirt'},
'Tirantes':{'tirantes':['a tank top','a sleeveless undershirt'],'top':["a women's crop top",'a strappy camisole top']},
'Hoodie':{'sudadera':'a hoodie'},
'Pants':{'vaquero':'blue denim jeans','chino':'cotton chino pants','vestir':['formal dress trousers','suit pants'],'malla':['jogger sweatpants','track pants'],'leggings':'tight leggings'},
'Shorts':{'corto':['casual shorts','denim shorts'],'cortodep':['sports shorts','swim shorts']},
'Skirt':{'falda':'a short skirt','faldalarga':'a long skirt'},
'Dress':{'vestido':['a casual dress','a summer dress'],'fiesta':['an evening gown','a sequin party dress'],'mono':'a jumpsuit'},
'Outwear':{'cazadora':['a bomber jacket','a light zip jacket'],'vaquera':'a denim jacket','cuero':'a leather jacket','abrigo':'a long wool coat','gabardina':'a trench coat','plumas':['a puffer jacket','a winter parka'],'chaleco':'a sleeveless vest','cardigan':'a buttoned knit cardigan'},
'Blazer':{'americana':['a blazer','a suit jacket'],'vaquera':'a denim jacket','cuero':'a leather jacket'},
'Shoes':{'zapatillas':'casual sneakers','running':'running shoes','zapatos':'leather oxford dress shoes','mocasines':'loafers','botas':['ankle boots','leather boots'],'tacones':'high heel shoes','sandalias':['sandals','flip flops']},
'Hat':{'gorro':'a knitted beanie hat','gorra':'a baseball cap'}}
EX={'bolso':['a handbag','a leather purse','a backpack'],'corbata':'a necktie','cinturon':'a leather belt','bufanda':['a scarf','a wool shawl'],'joya':['a wrist watch','a necklace','a pair of earrings'],'traje':'a two piece suit with jacket and trousers'}
MAT={'algodon':['cotton jersey fabric clothing','a cotton t-shirt'],'vaquero':['denim fabric clothing','blue jeans denim'],'punto':['knitted wool clothing','a chunky knit'],'cuero':['leather','shiny leather clothing'],'ante':'suede','poliester':['shiny polyester sportswear','synthetic fabric clothing'],'lino':'wrinkled linen fabric clothing','seda':['silk satin clothing','shiny satin fabric'],'gasa':'sheer chiffon fabric','pana':'corduroy','terciopelo':'velvet','nailon':['quilted nylon','waterproof nylon'],'lona':'canvas fabric','encaje':'lace fabric'}
PAT={'liso':['plain solid color clothing','a garment in one solid color'],'rayas':'striped clothing','cuadros':['checkered clothing','plaid clothing'],'flores':'clothing with floral print','lunares':'polka dot clothing','estampado':['clothing with a printed graphic','a garment with a logo and text print']}
X=np.load('emb8.npy' if __import__('os').path.exists('emb8.npy') else 'emb.npy');d=pd.read_csv('emb.csv')
mm={'Undershirt':'Tirantes','Body':None,'Top':'Tirantes','Blouse':'Shirt'};y=d.label.map(lambda l:mm.get(l,l));k=y.notna().values
lr=LogisticRegression(C=10,max_iter=800).fit(X[k],y[k]);C=list(lr.classes_)
rows=[];b64=lambda a:base64.b64encode(np.asarray(a,'<f4').tobytes()).decode()
E={n:np.stack([emb(v) for v in g.values()]) for n,g in {**G,'EX':EX,'MAT':MAT,'PAT':PAT}.items()}
json.dump({'dim':512,'classes':C,'W':b64(lr.coef_),'b':[round(float(v),4) for v in lr.intercept_],'groups':{n:[list(g),b64(E[n])] for n,g in {**G,'EX':EX,'MAT':MAT,'PAT':PAT}.items()}},open('modelo.json','w'),separators=(',',':'))
print(len(open('modelo.json').read())/1e3,'KB')
# hojas de contacto + falsas alarmas de complemento
def sm(z):z=z-z.max(-1,keepdims=True);e=np.exp(z);return e/e.sum(-1,keepdims=True)
allG=np.concatenate([E[c] for c in C]);z=X@np.concatenate([E['EX'],allG]).T*100;pe=sm(z)[:,:len(EX)]
print('complemento falso >.5',(pe.sum(1)>.5).mean(),'>.7',(pe.sum(1)>.7).mean());bad=pe.sum(1)>.6;print(pd.Series([list(EX)[i] for i in pe[bad].argmax(1)]).value_counts().to_dict(),d.label[bad].value_counts().to_dict())
from PIL import Image,ImageDraw,ImageOps
r=np.random.RandomState(1);D='dl/full/clothing-dataset-master/images/'
for name,labs in {'s1':['Shoes','Pants','Outwear','Longsleeve'],'s2':['Dress','Shorts','Shirt','Blazer']}.items():
    W=Image.new('RGB',(1500,1120),'white');q=ImageDraw.Draw(W);n=0
    for l in labs:
        for i in r.choice(np.where(d.label==l)[0],10,replace=False):
            c=C[sm(X[i]@lr.coef_.T+lr.intercept_).argmax()];g=list(G[c]);s=sm(X[i]@E[c].T*100);mt=sm(X[i]@E['MAT'].T*100);pt=sm(X[i]@E['PAT'].T*100)
            xx,yy=(n%10)*150,(n//10)*280;W.paste(ImageOps.pad(Image.open(D+d.image[i]+'.jpg').convert('RGB'),(146,225)),(xx,yy))
            q.text((xx+2,yy+226),f'{g[s.argmax()]} {s.max():.2f}\n{list(MAT)[mt.argmax()]} {mt.max():.2f}\n{list(PAT)[pt.argmax()]} {pt.max():.2f}',fill='black');n+=1
    W.save(name+'.jpg')
