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
'Hat':{'gorro':'a knitted beanie hat','gorra':'a baseball cap','sombrero':['a wide brim sun hat','a fedora hat']}}
EX={'bolso':['a handbag','a leather purse with handles'],'bandolera':['a crossbody shoulder bag with a long strap','a small messenger bag'],'shopper':['a large tote bag','a canvas shopping bag'],'mochila':'a backpack','clutch':['an evening clutch bag','a small envelope clutch'],'rinonera':'a fanny pack belt bag','maletin':'a leather briefcase',
'collar':['a necklace','a pendant on a chain'],'pendientes':['a pair of earrings','an earring'],'pulsera':['a bracelet','a bangle'],'anillo':'a finger ring jewelry','reloj':['a wrist watch','a watch dial'],'broche':'a brooch pin',
'corbata':'a necktie','pajarita':'a bow tie','cinturon':['a leather belt with a buckle','a rolled up belt'],'bufanda':['a knitted wool scarf','a winter scarf'],'panuelo':['a silk neck scarf','a printed foulard'],'guantes':['a pair of gloves','mittens'],'gafas':['sunglasses','eyeglasses'],'sombrero':['a wide brim sun hat','a fedora hat','a straw hat'],'medias':['a pair of socks','tights'],'pelo':['a hair clip','a headband tiara'],'paraguas':'an umbrella','traje':'a two piece suit with jacket and trousers'}
MAT={'algodon':['cotton jersey fabric clothing','a cotton t-shirt'],'vaquero':['denim fabric clothing','blue jeans denim'],'punto':['knitted wool clothing','a chunky knit'],'cuero':['leather','shiny leather clothing'],'ante':'suede','poliester':['shiny polyester sportswear','synthetic fabric clothing'],'lino':'wrinkled linen fabric clothing','seda':['silk satin clothing','shiny satin fabric'],'gasa':'sheer chiffon fabric','pana':'corduroy','terciopelo':'velvet','oro':['shiny gold metal jewelry','gold'],'plata':['silver metal jewelry','stainless steel'],'perlas':['pearls','glass beads'],'nailon':['quilted nylon','waterproof nylon'],'lona':'canvas fabric','encaje':'lace fabric'}
PAT={'liso':['plain solid color clothing','a garment in one solid color'],'rayas':'striped clothing','cuadros':['checkered clothing','plaid clothing'],'flores':'clothing with floral print','lunares':'polka dot clothing','estampado':['clothing with a printed graphic','a garment with a logo and text print'],'animal':['leopard print clothing','zebra print clothing','snake print clothing'],'camuflaje':'camouflage clothing','tropical':'clothing with tropical palm leaves print','geometrico':'clothing with geometric pattern','tiedye':'tie dye clothing'}
STY={'clasico':['classic timeless clothing','a traditional tailored garment'],'minimalista':['minimalist plain clothing','simple neutral clothing'],'romantico':['romantic feminine clothing with ruffles','a delicate floral garment'],'boho':['bohemian clothing','boho hippie embroidered clothing'],'urbano':['streetwear clothing','urban hip hop clothing'],'deportivo':['sportswear','athletic clothing'],'rockero':['rock band clothing','black leather punk clothing'],'preppy':['preppy clothing','ivy league college clothing'],'vintage':['vintage clothing','retro second hand clothing'],'coquette':['coquette clothing with bows and lace','a cute pink girly garment with bows'],'sexy':['sexy tight clothing','a revealing bodycon garment'],'elegante':['elegant formal clothing','a refined evening garment'],'y2k':['y2k 2000s fashion clothing','a low rise early 2000s garment']}
NECK={'redondo':'a top with a crew neck','pico':'a top with a v-neck','alto':'a turtleneck top','camisero':'a shirt with a collar','cuadrado':'a top with a square neckline','halter':'a halter neck top','palabra':'a strapless top'}
X=np.load('emb8.npy' if __import__('os').path.exists('emb8.npy') else 'emb.npy');d=pd.read_csv('emb.csv')
mm={'Undershirt':'Tirantes','Body':None,'Top':'Tirantes','Blouse':'Shirt'};y=d.label.map(lambda l:mm.get(l,l));k=y.notna().values
lr=LogisticRegression(C=10,max_iter=800).fit(X[k],y[k]);C=list(lr.classes_)
rows=[];b64=lambda a:base64.b64encode(np.asarray(a,'<f4').tobytes()).decode()
E={n:np.stack([emb(v) for v in g.values()]) for n,g in {**G,'EX':EX,'MAT':MAT,'PAT':PAT,'STY':STY,'NECK':NECK}.items()}
json.dump({'dim':512,'classes':C,'W':b64(lr.coef_),'b':[round(float(v),4) for v in lr.intercept_],'groups':{n:[list(g),b64(E[n])] for n,g in {**G,'EX':EX,'MAT':MAT,'PAT':PAT,'STY':STY,'NECK':NECK}.items()}},open('modelo.json','w'),separators=(',',':'))
print(len(open('modelo.json').read())/1e3,'KB')
# hojas de contacto + falsas alarmas de complemento
def sm(z):z=z-z.max(-1,keepdims=True);e=np.exp(z);return e/e.sum(-1,keepdims=True)
allG=np.concatenate([E[c] for c in C]);z=X@np.concatenate([E['EX'],allG]).T*100;pe=sm(z)[:,:len(EX)]
print('complemento falso >.5',(pe.sum(1)>.5).mean(),'>.7',(pe.sum(1)>.7).mean());bad=pe.sum(1)>.6;print(pd.Series([list(EX)[i] for i in pe[bad].argmax(1)]).value_counts().to_dict(),d.label[bad].value_counts().to_dict())

# medida con recortes de Open Images
import onnxruntime as ort;from PIL import Image,ImageOps;from embed import M,S
s=pd.read_csv('oi/sel.csv');ss=ort.InferenceSession('v8c.onnx');V=[]
for r in s.itertuples():
    im=Image.open(f'oi/img/{r.ImageID}.jpg').convert('RGB');w,h=im.size;px=(r.XMax-r.XMin)*.08;py=(r.YMax-r.YMin)*.08
    im=im.crop((int(max(0,r.XMin-px)*w),int(max(0,r.YMin-py)*h),int(min(1,r.XMax+px)*w),int(min(1,r.YMax+py)*h)))
    b=ImageOps.pad(im,(224,224),Image.BICUBIC,color=tuple(int(x) for x in np.median(np.asarray(im.resize((32,32)))[[0,-1]].reshape(-1,3),0)))
    V.append(ss.run(None,{'x':((np.asarray(b)/255.-M)/S).astype('f4').transpose(2,0,1)[None]})[0][0])
V=np.stack(V);np.save('oi/V.npy',V);z=sm(V@np.concatenate([E['EX'],allG]).T*100);pe=z[:,:len(EX)];cp=sm(V@lr.coef_.T+lr.intercept_)
FAM={**{k:'bolsos' for k in 'bolso bandolera shopper mochila clutch rinonera maletin'.split()},**{k:'joyeria' for k in 'collar pendientes pulsera anillo reloj broche'.split()}}
OK={'Handbag':'bolso bandolera shopper clutch','Backpack':'mochila','Briefcase':'maletin bandolera bolso','Necklace':'collar','Earrings':'pendientes','Watch':'reloj','Belt':'cinturon','Scarf':'bufanda panuelo','Sunglasses':'gafas','Glasses':'gafas','Glove':'guantes','Tie':'corbata','Sun hat':'sombrero','Fedora':'sombrero','Tiara':'pelo','Umbrella':'paraguas','Sock':'medias','High heels':'tacones Shoes','Boot':'botas Shoes'}
pred=[]
for i in range(len(V)):
    if pe[i].sum()>.5:pred.append(list(EX)[pe[i].argmax()])
    else:
        c=C[cp[i].argmax()];pred.append(list(G['Hat'])[(V[i]@E['Hat'].T).argmax()] if c=='Hat' else c)
s['p']=pred;s['ok']=[p in OK[n].split() for p,n in zip(s.p,s.n)]
fam=lambda k:FAM.get(k,'calzado' if k=='Shoes' else 'extra' if k in EX or k in G['Hat'] else 'ropa');tru=lambda n:fam(OK[n].split()[-1])
s['f']=[fam(p)==tru(n) for p,n in zip(s.p,s.n)];print('subtipo',s.ok.mean().round(3),'familia',s.f.mean().round(3))
for n,g in s.groupby('n'):print(n,len(g),g.ok.mean().round(2),g.f.mean().round(2),g.p[~g.ok].value_counts().head(5).to_dict())

D2='/home/user/scratch/acc/';import os;os.makedirs(D2,exist_ok=True)
for n in ['Handbag','Necklace','Earrings','Watch','Belt','Sunglasses','Scarf','Backpack']:
    r=s[s.n==n].iloc[3];im=Image.open(f'oi/img/{r.ImageID}.jpg').convert('RGB');w,h=im.size;im.crop((int(r.XMin*w),int(r.YMin*h),int(r.XMax*w),int(r.YMax*h))).save(D2+n+'.jpg')
