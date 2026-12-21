import importlib.util
import json
import pathlib
import subprocess
import sys
import types
import torch
from torch import nn
root=pathlib.Path(sys.argv[1]).resolve()
revision=subprocess.check_output(['git','-C',str(root),'rev-parse','HEAD'],text=True).strip()
assert revision=='f79eb3c6721cd78b454d74b5ee738dfe43780553'
def load(name,path):
    spec=importlib.util.spec_from_file_location(name,root/path)
    mod=importlib.util.module_from_spec(spec)
    sys.modules[name]=mod
    spec.loader.exec_module(mod)
    return mod
for name in ('zae_engine','zae_engine.nn_night','zae_engine.models','zae_engine.models.builds'):
    mod=types.ModuleType(name)
    mod.__path__=[]
    sys.modules[name]=mod
blocks=load('zae_engine.nn_night.blocks','zae_engine/nn_night/blocks/resblock.py')
sys.modules['zae_engine.nn_night'].blocks=blocks
cnn=load('zae_engine.models.builds.cnn','zae_engine/models/builds/cnn.py')
dim=load('dim_converter','zae_engine/models/converter/dim_converter.py')
se=load('spatial_attention','zae_engine/nn_night/blocks/spatial_attention.py')
torch.manual_seed(0)
torch.set_num_threads(2)
report={}
with torch.inference_mode():
    for name,block,layers in [('basic',blocks.BasicBlock,[2,2,2,2]),('bottleneck',blocks.Bottleneck,[3,4,6,3])]:
        model=cnn.CNNBase(block,3,10,64,layers).eval()
        x=model.stem(torch.zeros(2,3,224,224))
        shapes=[list(x.shape)]
        for stage in model.body:
            x=stage(x)
            shapes.append(list(x.shape))
        report[name]={'stages':shapes,'output':list(model.fc(model.pool(x).flatten(1)).shape)}
    original=nn.Sequential(nn.Conv1d(4,8,3,padding=1,bias=False),nn.ReLU())
    converted=dim.DimConverter(original).convert('1d -> 2d')
    report['dimension']={'weights':[original[0].weight.numel(),converted[0].weight.numel()],'kernel':list(converted[0].kernel_size),'output':list(converted(torch.zeros(2,4,56,56)).shape)}
    module=dim.DimConverter(se.SE1d(64,8)).convert('1d -> 2d').eval()
    x=torch.ones(2,64,56,56)
    a=module.pool(x); b=module.relu(module.fc(a)); c=module.sigmoid(module.fc2(b))
    report['se']=[list(v.shape) for v in (x,a,b,c,module(x))]
    report['correlation']=nn.functional.conv2d(torch.arange(1,17,dtype=torch.float32).reshape(1,1,4,4),torch.ones(1,1,3,3))[0,0].tolist()
report['torch']=torch.__version__
report['source_revision']=revision
pathlib.Path('figure-review').mkdir(exist_ok=True)
pathlib.Path('figure-review/runtime.json').write_text(json.dumps(report,indent=2))
