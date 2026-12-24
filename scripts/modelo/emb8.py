import sys;sys.path.insert(0,'/home/user/ml/scripts')
from embed import *;import onnxruntime as ort
from onnxruntime.quantization import quantize_dynamic,QuantType
if __name__=='__main__':
    quantize_dynamic('v.onnx','v8c.onnx',weight_type=QuantType.QInt8,per_channel=True,reduce_range=False,op_types_to_quantize=['MatMul','Gemm'])
    d=pd.read_csv('emb.csv');ix=df.index[df.image.isin(d.image)];o=ort.SessionOptions();o.intra_op_num_threads=3
    ss={n:ort.InferenceSession(n+'.onnx',o) for n in('v8','v8c')};E={n:[] for n in ss}
    F=np.load('emb.npy')
    for x,k in DataLoader(torch.utils.data.Subset(DS(),list(ix[:256])),batch_size=32,num_workers=1):
        for n,s in ss.items():E[n].append(s.run(None,{'x':x.numpy()})[0])
    c={n:(np.concatenate(e)*F[:256]).sum(1).mean() for n,e in E.items()};print(c);n=max(c,key=c.get);open('best','w').write(n);R=[]
    for x,k in DataLoader(torch.utils.data.Subset(DS(),list(ix)),batch_size=1,num_workers=1):R.append(ss[n].run(None,{'x':x.numpy()})[0])
    np.save('emb8.npy',np.concatenate(R));print(n,len(R))
