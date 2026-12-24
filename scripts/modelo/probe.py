import warnings;warnings.filterwarnings('ignore')
import numpy as np,pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold,cross_val_predict
from sklearn.metrics import classification_report
X=np.load('emb8.npy');d=pd.read_csv('emb.csv');X=X-0
m={'Undershirt':'Tirantes','Body':None,'Top':'Tirantes','Blouse':'Shirt'}
y=d.label.map(lambda l:m.get(l,l));k=y.notna().values;X,y,g=X[k],y[k].values,d.sender_id[k].values
for C in (10,):
    p=cross_val_predict(LogisticRegression(C=C,max_iter=600),X,y,groups=g,cv=GroupKFold(5),n_jobs=4);print(C,(p==y).mean())
CAT={'T-Shirt':'arriba','Longsleeve':'arriba','Shirt':'arriba','Polo':'arriba','Tirantes':'arriba','Hoodie':'arriba','Pants':'abajo','Shorts':'abajo','Skirt':'abajo','Dress':'entero','Outwear':'encima','Blazer':'encima','Shoes':'calzado','Hat':'extra'}
print('categoria',(np.vectorize(CAT.get)(p)==np.vectorize(CAT.get)(y)).mean());print(classification_report(y,p))
