(function install(window){
"use strict";
const A=window.SaltRoadDecisionAtlas;
const key=p=>JSON.stringify(p);
const vector=n=>{const l=A.ledger(n);return [l.net,l.delivered,l.salt,l.vigor,-l.days,l.available];};
const outcome=n=>n.result?.onward?"onward:"+n.id:n.s.phase==="walata"?"local":n.s.phase;
const vk=(group,v)=>JSON.stringify([group,v]);
const covers=(a,b)=>a.every((x,i)=>x>=b[i]);
const strictly=(a,b)=>covers(a,b)&&a.some((x,i)=>x>b[i]);
function frontier(items){
 const groups=new Map();
 for(const item of items){
  const scope=JSON.stringify([item.seed??null,item.group]);
  const list=groups.get(scope)||[];
  if(list.some(x=>covers(x.v,item.v)))continue;
  groups.set(scope,[...list.filter(x=>!strictly(item.v,x.v)),item]);
 }
 return [...groups.values()].flat();
}
function setCovers(a,b){return b.every(y=>a.some(x=>x.seed===y.seed&&x.group===y.group&&covers(x.v,y.v)));}
function category(issue){
 if(/reserve water and skins|reserve water.*mandatory/i.test(issue))return "Act I mandatory reserve";
 if(/capacity|overload|load limit/i.test(issue))return "Payload capacity";
 if(/six coins|6 coins|contingency purse/i.test(issue))return "Contingency purse";
 if(/promised slab|requires you to carry/i.test(issue))return "Promised cargo";
 if(/hire a guide/i.test(issue))return "Guide required";
 if(/hire the takshif/i.test(issue))return "Messenger required";
 if(/ten nights|eight nights|fallback water|waiting would leave/i.test(issue))return "Water minimum / fallback";
 if(/camel condition/i.test(issue))return "Camel condition";
 if(/release the slab/i.test(issue))return "Contract release cash";
 if(/keep at least one slab/i.test(issue))return "Onward cargo";
 if(/fund this route/i.test(issue))return "Onward cash";
 if(/fund this departure|emergency purchase requires/i.test(issue))return "Crossing cash";
 return "Other: "+issue;
}
function analyze(){
 const records=new Map(),intern=new Map(),classSizes=new Map(),terminals=[],counts={},critical={},fin=new Map();
 let blocked=0,internal=0;
 function signature(value){
  const k=JSON.stringify(value);
  if(!intern.has(k))intern.set(k,intern.size+1);
  return intern.get(k);
 }
 function visit(n,parent){
  const id=key(n.path),l=A.ledger(n);
  let r={n,id,children:[],total:0,arrival:0,positive:0,onward:0,early:0,best:null,front:[],sig:null,dominatedBy:null};
  records.set(id,r);
  if(n.kind==="blocked"){
   blocked++;
   for(const c of new Set(n.issues.map(category)))counts[c]=(counts[c]||0)+1;
   r.sig=signature(["blocked",n.issues,n.plan]);return r;
  }
  if(n.kind==="terminal"){
   const group=outcome(n),v=vector(n);
   r.total=1;r.arrival=Number(n.s.phase==="walata");r.positive=Number(r.arrival&&l.net>0);r.onward=Number(!!n.result?.onward);r.early=1-r.arrival;
   const item={seed:n.seed,group,v,path:n.path};r.front=[item];if(group==="local")r.best={net:l.net,path:n.path};
   terminals.push({seed:n.seed,deal:n.deal,...item});
  }else{
   internal++;
   r.children=A.children(n).map(c=>visit(c,n));
   const valid=r.children.filter(c=>c.n.kind!=="blocked");
   for(const c of valid){
    for(const f of ["total","arrival","positive","onward","early"])r[f]+=c[f];
    if(c.best&&(!r.best||c.best.net>r.best.net))r.best=c.best;
   }
   r.front=frontier(valid.flatMap(c=>c.front));
   // Compare sibling attainable sets only for player choices in a fixed scenario.
   if(n.seed&&valid.length>1&&valid.every(c=>c.n.kind==="choice"||c.n.kind==="terminal")){
    const a=critical[n.stage]??={nodes:0,arrivalFlip:0,positiveFlip:0,localRangeNodes:0,localRangeSum:0,localRangeMax:0,dominated:0,equivalent:0};
    a.nodes++;
    if(valid.some(c=>c.arrival>0)&&valid.some(c=>!c.arrival))a.arrivalFlip++;
    if(valid.some(c=>c.positive>0)&&valid.some(c=>!c.positive))a.positiveFlip++;
    const best=valid.filter(c=>c.best).map(c=>c.best.net);
    if(best.length>1){const range=Math.max(...best)-Math.min(...best);a.localRangeNodes++;a.localRangeSum+=range;a.localRangeMax=Math.max(a.localRangeMax,range);}
    for(const c of valid){
     const d=valid.find(x=>x!==c&&setCovers(x.front,c.front)&&!setCovers(c.front,x.front));
     if(d){c.dominatedBy=d.n.path;a.dominated++;}
     if(valid.some(x=>x!==c&&x.sig===c.sig))a.equivalent++;
    }
   }
  }
  // Conservative behavioral equivalence: same scenario, agreement, current
  // visible economic ledger/stage, and recursively identical labeled successors.
  // Histories/motives omitted; days and obligations retained via ledger.
  r.sig=signature([n.seed,n.deal,n.stage,n.kind==="terminal"?outcome(n):null,l,n.mode??null,n.sold??null,r.children.map(c=>[c.n.id,c.sig])]);
  classSizes.set(r.sig,(classSizes.get(r.sig)||0)+1);
  if(n.stage==="walata"||(n.kind==="terminal"&&r.early)){
   const normalized=n.path.filter((_,i)=>i!==1),k=key(normalized);
   const item=fin.get(k)||{path:normalized,arrival:n.stage==="walata",salt:n.s.salt};
   item[n.deal]=n.path;fin.set(k,item);
  }
  return r;
 }
 const root=visit(A.root());
 const groups=new Map(),outcomes=new Set();
 for(const t of terminals){
  const k=key([t.seed,t.deal]);if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(t);outcomes.add(key([t.seed,t.deal,t.group,t.v]));
 }
 const globalFront=new Set(),optima=[];
 for(const [k,items] of groups){
  const f=frontier(items);
  for(const t of f)globalFront.add(key([t.seed,t.deal,t.group,t.v]));
  const local=items.filter(t=>t.group==="local");
  if(local.length){
   const best=Math.max(...local.map(t=>t.v[0])),ties=local.filter(t=>t.v[0]===best);
   optima.push({seed:items[0].seed,deal:items[0].deal,net:best,ties:ties.length,path:ties[0].path,frontVectors:f.length});
  }
 }
 for(const t of terminals){
  const r=records.get(key(t.path));r.nondominated=globalFront.has(key([t.seed,t.deal,t.group,t.v]));
 }
 const financing={arrival:{both:0,independentOnly:0,advanceOnly:0},eligibleArrival:{both:0,independentOnly:0,advanceOnly:0},early:{both:0,independentOnly:0,advanceOnly:0},firstBlock:{},examples:{}};
 for(const f of fin.values()){
  const type=f.independent&&f.pledged?"both":f.independent?"independentOnly":"advanceOnly";
  financing[f.arrival?"arrival":"early"][type]++;
  if(f.arrival&&f.salt>=1)financing.eligibleArrival[type]++;
  if(type!=="both"){
   const original=f.independent||f.pledged,other=[...original];other[1]=f.independent?"pledged":"independent";
   const match=A.follow(other),reason=match.blocked?match.node.issues.map(category):["Unavailable action: "+match.missing];
   const bucket=financing.firstBlock[type]??={};
   for(const c of new Set(reason))bucket[c]=(bucket[c]||0)+1;
   if(f.arrival&&f.salt>=1&&!financing.examples[type])financing.examples[type]={path:original,blockedPath:match.node.path,reason};
  }
 }
 const summary={nodes:records.size,blocked,internal,terminal:terminals.length,arrival:root.arrival,positiveArrival:root.positive,onward:root.onward,early:root.early,behaviorClasses:classSizes.size,mergedHistories:internal+terminals.length-classSizes.size,repeatedClasses:[...classSizes.values()].filter(x=>x>1).length,outcomeVectors:outcomes.size,nondominatedPaths:terminals.filter(t=>records.get(key(t.path)).nondominated).length,arrivalDeadInternal:[...records.values()].filter(r=>r.n.kind!=="blocked"&&r.n.kind!=="terminal"&&!r.arrival).length,constraints:counts,critical,financing,optima};
 return {records,root,summary,get:n=>records.get(key(n.path)),classSize:r=>classSizes.get(r.sig)||0};
}
window.SaltRoadAtlasAnalysis={analyze,frontier,covers,strictly,setCovers,category,vector,outcome};
})(window);
