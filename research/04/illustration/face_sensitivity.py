"""CPU-only registered face blending sensitivity; no model or network required."""
import argparse, csv, hashlib, io, itertools, json, random, secrets, sys, zipfile
from pathlib import Path
import cv2
import numpy as np
import scipy
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import spsolve
from PIL import Image, ImageDraw

INPUTS = {
    'content': ('styleid-inputs/sijilmasa-departure--2718--F-high-both/content.png', '59310a135aab582a5bb8611e8016eb65ea56c11563c1eafd3345524345593dfa'),
    'style': ('sijilmasa-departure--2718--F-high-both.png', '4769ad7401ce6d8094d67420ba17967cbebdcc93d448ded23c855d1bbd5dd46b')}
FACES = [(382,120,421,164),(488,115,530,163)]
EYES = [(386,125,417,139),(490,119,525,136)]

def sha(b): return hashlib.sha256(b).hexdigest()
def lab(a): return cv2.cvtColor(a.astype(np.float32)/255,cv2.COLOR_RGB2LAB)
def rgb(a): return np.uint8(np.clip(np.rint(cv2.cvtColor(a.astype(np.float32),cv2.COLOR_LAB2RGB)*255),0,255))
def blur(a,s): return cv2.GaussianBlur(a,(0,0),s)
def grad(a): return np.stack([cv2.Sobel(a,cv2.CV_32F,1,0,ksize=3),cv2.Sobel(a,cv2.CV_32F,0,1,ksize=3)],-1)/8

def mask(shape,boxes,halo,dx=0,dy=0):
    y,x=np.mgrid[:shape[0],:shape[1]]; a=np.zeros(shape,np.float32)
    for x0,y0,x1,y1 in boxes:
        d=np.hypot(np.maximum(np.maximum(x0+dx-x,x-x1-dx+1),0),np.maximum(np.maximum(y0+dy-y,y-y1-dy+1),0))
        a=np.maximum(a,.5+.5*np.cos(np.pi*np.minimum(d/halo,1)))
    return a.astype(np.float32)

def blend(a,b,m): return np.uint8(np.clip(np.rint(a.astype(np.float32)*m[...,None]+b.astype(np.float32)*(1-m[...,None])),0,255))

def poisson(c,t,domain,lam):
    if lam<0 or domain[0].any() or domain[-1].any() or domain[:,0].any() or domain[:,-1].any(): raise ValueError('domain')
    yy,xx=np.nonzero(domain); n=len(xx); idx=np.full(c.shape,-1,np.int32);idx[yy,xx]=np.arange(n)
    row=[];col=[];val=[];b=lam*t[yy,xx].astype(float)
    for dy,dx in [(1,0),(-1,0),(0,1),(0,-1)]:
        y,x=yy+dy,xx+dx;j=idx[y,x];inside=j>=0
        b+=c[yy,xx]-c[y,x];b[~inside]+=t[y[~inside],x[~inside]]
        row.extend(np.flatnonzero(inside));col.extend(j[inside]);val.extend([-1.]*int(inside.sum()))
    A=coo_matrix((val,(row,col)),shape=(n,n)).tocsr()+diags(np.full(n,4+lam))
    out=t.copy();out[yy,xx]=spsolve(A,b);return out

def plan():
    p=[dict(id='base',method='base',halo=10),dict(id='copy',method='copy',halo=10)]
    for h,s,m in itertools.product([6,10,16],[2,4,6],[0,.5,1]):
        p.append(dict(id=f'M-h{h}-s{s}-m{m}',method='multi',halo=h,sigma=s,mid=m))
    for h,l in itertools.product([6,10,16],[0,.04,.16,.64]):
        p.append(dict(id=f'Q-h{h}-l{l}',method='poisson',halo=h,lam=l))
    for dx,dy in [(-3,0),(3,0),(0,-3),(0,3)]:
        p.append(dict(id=f'M-shift-{dx}-{dy}',method='multi',halo=10,sigma=4,mid=1,dx=dx,dy=dy))
        p.append(dict(id=f'Q-shift-{dx}-{dy}',method='poisson',halo=10,lam=.04,dx=dx,dy=dy))
    return p

def read_inputs(path):
    with zipfile.ZipFile(path) as z:
        images={}
        for name,(p,h) in INPUTS.items():
            matches=[i for i in z.infolist() if i.filename==p]
            if len(matches)!=1 or matches[0].file_size>20_000_000: raise ValueError(name)
            raw=z.read(matches[0]);assert sha(raw)==h,name
            with Image.open(io.BytesIO(raw)) as im: images[name]=np.array(im.convert('RGB'))
    return images['content'],images['style']

def run(path,out):
    out.mkdir(parents=True,exist_ok=False);C,S=read_inputs(path);assert C.shape==S.shape==(512,768,3)
    c,t=lab(C),lab(S);cl,tl=c[:,:,0],t[:,:,0];cg,tg=grad(cl),grad(tl)
    fixed=mask(cl.shape,FACES,10);ring=(fixed>0)&(fixed<1)
    # Fixed evaluation regions, independent of each intervention's halo or shift.
    cores=[mask(cl.shape,[b],1)==1 for b in EYES];faces=[mask(cl.shape,[b],1)==1 for b in FACES]
    d=fixed>0; assert np.max(np.abs(poisson(cl,cl,d,.04)-cl))<.001
    assert np.max(np.abs(poisson(cl+10,tl,d,.04)-poisson(cl,tl,d,.04)))<.001
    assert np.array_equal(poisson(cl,tl,d,.04)[~d],tl[~d])
    p=plan();(out/'plan.json').write_text(json.dumps(p,indent=2));rows=[];results={}
    for r in p:
        m=mask(cl.shape,FACES,r['halo'],r.get('dx',0),r.get('dy',0));domain=m>0;L=t.copy()
        if r['method']=='base': a=S.copy()
        elif r['method']=='copy': a=blend(C,S,m)
        else:
            if r['method']=='multi':
                s,b=r['sigma'],r['mid'];c1,c4=blur(cl,1),blur(cl,s);t1,t4=blur(tl,1),blur(tl,s)
                L[:,:,0]=np.clip(t4+(1-b)*(t1-t4)+b*(c1-c4)+cl-c1,0,100)
            else: L[:,:,0]=np.clip(poisson(cl,tl,domain,r['lam']),0,100)
            a=blend(rgb(L),S,m)
        assert np.array_equal(a[~domain],S[~domain]),r['id']
        q=lab(a);g=grad(q[:,:,0]);row=dict(r)
        for i,(e,f) in enumerate(zip(cores,faces),1):
            x,y=cg[e].ravel(),g[e].ravel();row[f'eye{i}_cos']=float(np.dot(x,y)/max(np.linalg.norm(x)*np.linalg.norm(y),1e-9))
            row[f'eye{i}_grad_ratio']=float(np.linalg.norm(y)/max(np.linalg.norm(x),1e-9))
            row[f'face{i}_chroma_mae']=float(np.abs(q[:,:,1:]-t[:,:,1:])[f].mean())
            row[f'face{i}_coarse_mae']=float(np.abs(blur(q[:,:,0],4)-blur(tl,4))[f].mean())
        row['fixed_ring_gradient_delta']=float(np.linalg.norm(g-tg,axis=-1)[ring].mean())
        row['outside_changed_pixels']=int(np.any(a[~domain]!=S[~domain],axis=-1).sum());row['support_pixels']=int(domain.sum())
        results[r['id']]=a;rows.append(row)
    keys=sorted(set().union(*(r.keys() for r in rows)))
    with (out/'metrics.csv').open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=keys);w.writeheader();w.writerows(rows)
    # Predetermined balanced comparison subset, not post-hoc metric winners.
    subset=['base','copy','M-h10-s4-m0','M-h10-s4-m0.5','M-h10-s4-m1','Q-h10-l0','Q-h10-l0.04','Q-h10-l0.16']
    # Float formatting in plan: zero is int, as registered above.
    blind=out/'blind';blind.mkdir();blind_seed=secrets.randbits(64);rng=random.Random(blind_seed);order=subset.copy();rng.shuffle(order)
    mapping={f'candidate-{i:02d}':k for i,k in enumerate(order,1)}
    for ident,k in mapping.items():
        im=Image.fromarray(results[k]);im.save(blind/(ident+'.png'))
        im.crop((365,92,550,178)).resize((740,344),Image.Resampling.NEAREST).save(blind/(ident+'-eyes.png'))
    Image.fromarray(C).save(blind/'content.png')
    pairrows=[]
    for a,b in itertools.combinations(mapping,2):
        if rng.random()<.5:a,b=b,a
        pairrows.append(dict(left=a,right=b))
    rng.shuffle(pairrows)
    fields=['left','right','left_eye_integrity_0_3','right_eye_integrity_0_3','preferred_eyes','preferred_face_style','preferred_seams','preferred_overall','tie_or_uncertain','notes']
    with (blind/'pairs.csv').open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(pairrows)
    (blind/'rubric.txt').write_text('Review both characters at native and enlarged sizes. 0=unacceptable, 1=weak, 2=adequate, 3=strong; eye integrity is the worst of the two faces for each candidate. Preferences: left/right/tie/uncertain. Reject obvious pupil, lid, gaze or anatomy defects regardless of texture. Judge seams and painterly integration separately. Use content only for geometry, not age or historical correctness. Do not inspect key before ratings are locked. No scores inferred.\n')
    (out/'blind-key.json').write_text(json.dumps({'blind_seed':blind_seed,'mapping':mapping},indent=2))
    # Save nonblind inspection sheet; do not distribute with evaluator package.
    sheet=Image.new('RGB',(1110,282*4),'white');draw=ImageDraw.Draw(sheet)
    for i,k in enumerate(subset):
        x=i%2*555;y=i//2*282;draw.text((x+5,y+5),k,fill='black');sheet.paste(Image.fromarray(results[k]).crop((365,92,550,178)).resize((555,258),Image.Resampling.NEAREST),(x,y+24))
    sheet.save(out/'comparison.png')
    (out/'receipt.json').write_text(json.dumps({'inputs':INPUTS,'plan_count':len(p),'review_count':len(mapping),'pair_count':len(pairrows),'fixed_faces':FACES,'fixed_eyes':EYES,'python':sys.version,'numpy':np.__version__,'opencv':cv2.__version__,'scipy':scipy.__version__,'script_sha256':sha(Path(__file__).read_bytes()),'checks':['identity','source-offset invariance','Dirichlet boundary','outside-mask pixel invariance'],'status':'single-scene exploratory; no human ratings'},indent=2))
    print(len(rows),'variants;',len(pairrows),'blind pairs')

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('zip',type=Path);p.add_argument('out',type=Path);a=p.parse_args();run(a.zip,a.out)
