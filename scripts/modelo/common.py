import torch,open_clip
from open_clip.model import CLIP
def load(q):
    s=torch.load('/home/user/ml/dl/w/vit40.pt',map_location='cpu',weights_only=True)['state_dict']
    s={k.replace('module.',''):v.float() for k,v in s.items()}
    L=lambda p:1+max(int(k.split('resblocks.')[1].split('.')[0]) for k in s if k.startswith(p) and 'resblocks.' in k)
    m=CLIP(512,dict(layers=L('visual.'),width=512,patch_size=32,image_size=224),dict(context_length=77,vocab_size=49408,width=512,heads=8,layers=L('transformer.')),quick_gelu=q)
    r=m.load_state_dict(s,strict=False); print('load',r,L('visual.'),L('transformer.')); return m.eval()
