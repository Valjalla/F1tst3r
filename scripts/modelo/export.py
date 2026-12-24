import sys;sys.path.insert(0,'/home/user/ml/scripts')
from common import *;import numpy as np
from onnxruntime.quantization import quantize_dynamic,QuantType
import onnxruntime as ort,os
m=load(False);torch.backends.mha.set_fastpath_enabled(False)
class V(torch.nn.Module):
    def __init__(s):super().__init__();s.v=m.visual
    def forward(s,x):return torch.nn.functional.normalize(s.v(x),dim=-1)
x=torch.randn(1,3,224,224);torch.onnx.export(V().eval(),(x,),'v.onnx',input_names=['x'],output_names=['e'],opset_version=17,dynamo=False,dynamic_axes={'x':{0:'n'},'e':{0:'n'}})
quantize_dynamic('v.onnx','v8.onnx',weight_type=QuantType.QUInt8,per_channel=False,op_types_to_quantize=['MatMul','Gemm'])
print(os.path.getsize('v8.onnx')/1e6,[o.op_type for o in __import__('onnx').load('v8.onnx').graph.node if 'Int' in o.op_type or 'Quant' in o.op_type][:3])
from embed import prep,df,D
X=torch.stack([prep(D+'images/'+i+'.jpg') for i in df.image[:80] if os.path.getsize(D+'images/'+i+'.jpg')]).numpy()
a=ort.InferenceSession('v.onnx').run(None,{'x':X})[0];b=ort.InferenceSession('v8.onnx').run(None,{'x':X})[0];print('cos',(a*b).sum(1).min(),(a*b).sum(1).mean())
