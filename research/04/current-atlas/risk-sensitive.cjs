/* POL-R03A / RISK-R01–05: fixed-ensemble, observation-only research. */
"use strict";
module.exports=function(A,P){
 const seq=p=>Array.from({length:64},(_,i)=>p+"-"+String(i).padStart(3,"0"));
 const sets={train:P.trainSeeds,original:P.testSeeds,prior:seq("risk"),fresh:seq("risk2")};
 const weights=[0,10,25,50,100,200,500],X=o=>o.kind==="dead-end"?-200:o.net;
 const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
 const obs=s=>JSON.stringify(A.observation(s));
 function tree(seeds){
  const support=new Set();let nodes=0;
  function visit(ws,h){
   nodes++;
   const menus=ws.map(s=>A.legal(s,true)),first=menus[0],ids=JSON.stringify(first.map(a=>[a.id,a.forced]));
   if(ws.some((s,i)=>obs(s)!==obs(ws[0])||JSON.stringify(menus[i].map(a=>[a.id,a.forced]))!==ids))throw Error("Hidden observation/menu mismatch");
   if(ws[0].phase==="terminal"||!first.length){
    const outcomes=ws.map(s=>s.phase==="terminal"?s.outcome:A.dead(s));
    for(const o of outcomes)support.add(X(o));
    return {outcomes};
   }
   return {h,actions:first.map((a,i)=>{
    const groups=new Map();
    for(const m of menus){const t=m[i].apply(),k=h+"|"+a.id+"|"+obs(t);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(t);}
    return {id:a.id,forced:a.forced,children:[...groups].map(([k,g])=>visit(g,k))};
   })};
  }
  const root=visit(seeds.map(A.root),obs(A.root(seeds[0])));
  return {root,support:[...support].sort((a,b)=>a-b),nodes};
 }
 // Store a plan only when needed. All worlds at an information node share one action.
 function scalar(node,reward,keep=false){
  if(node.outcomes)return {score:node.outcomes.reduce((s,o)=>s+reward(o),0)};
  let best=null;
  for(const a of node.actions){
   const children=a.children.map(c=>scalar(c,reward,keep)),score=children.reduce((s,c)=>s+c.score,0);
   if(!best||score>best.score)best=keep?{score,node,a,children}:{score};
  }
  return best;
 }
 function policy(plan){
  const map=new Map();
  function visit(p){if(!p.a)return;if(!p.a.forced)map.set(p.node.h,p.a.id);p.children.forEach(visit);}
  visit(plan);return {map,choose:(_o,_a,h)=>map.get(h)};
 }
 function frontier(node){
  if(node.outcomes){
   if(node.outcomes.some(o=>o.kind==="dead-end"))return new Map();
   const n=node.outcomes.reduce((s,o)=>s+o.arrival,0);
   return new Map([[n,{score:node.outcomes.reduce((s,o)=>s+o.net,0)}]]);
  }
  const best=new Map();
  for(const a of node.actions){
   let acc=new Map([[0,{score:0,children:[]}]]);
   for(const c of a.children){
    const f=frontier(c),next=new Map();
    for(const [i,p] of [...acc].sort((a,b)=>a[0]-b[0]))for(const [j,q] of [...f].sort((a,b)=>a[0]-b[0])){
     const score=p.score+q.score,k=i+j;
     if(!next.has(k)||score>next.get(k).score)next.set(k,{score,children:[...p.children,q]});
    }
    acc=next;
   }
   for(const [k,p] of acc)if(!best.has(k)||p.score>best.get(k).score)best.set(k,{...p,node,a});
  }
  return best;
 }
 function tail(values,alpha){
  if(!values.length||!(alpha>0&&alpha<=1))throw Error("Invalid tail");
  const a=values.slice().sort((x,y)=>x-y),mass=alpha*a.length,k=Math.floor(mass);
  return (a.slice(0,k).reduce((s,x)=>s+x,0)+(mass-k)*(a[k]??0))/mass;
 }
 function reward(o,c,eta=0){
  const x=X(o),a=c.lambda*o.arrival;
  if(c.kind==="linear")return o.kind==="dead-end"?-200:x+a;
  if(c.kind==="hinge")return x+a-c.k*Math.max(0,c.t-x);
  if(c.kind==="cvar")return (1-c.rho)*x+c.rho*(eta-Math.max(0,eta-x)/c.alpha)+a;
  throw Error("Unknown objective");
 }
 function objective(outcomes,c){
  if(c.kind==="cvar")return (1-c.rho)*mean(outcomes.map(X))+c.rho*tail(outcomes.map(X),c.alpha)+c.lambda*mean(outcomes.map(o=>o.arrival));
  return mean(outcomes.map(o=>reward(o,c)));
 }
 function fit(t,c){
  let eta=null,best=null;
  if(c.kind==="cvar"){
   for(const z of t.support){const q=scalar(t.root,o=>reward(o,c,z));if(!best||q.score>best.score+1e-9){best=q;eta=z;}}
  }
  const p=scalar(t.root,o=>reward(o,c,eta??0),true);
  return {...policy(p),score:p.score,eta};
 }
 function stats(runs){
  const n=runs.length,settled=runs.filter(r=>r.outcome.net!==null),net=settled.map(r=>r.outcome.net),x=runs.map(r=>X(r.outcome));
  return {attempted:n,settled:net.length,dead:n-net.length,excluded:0,arrivals:runs.reduce((s,r)=>s+r.outcome.arrival,0),net:mean(net),meanX:mean(x),negative:net.filter(x=>x<0).length,minNet:net.length?Math.min(...net):null,tail10:tail(x,.1),tail25:tail(x,.25),delivered:mean(runs.map(r=>r.outcome.delivered)),days:mean(runs.map(r=>r.outcome.days)),attempts:mean(runs.map(r=>r.outcome.attempts)),fallbacks:runs.reduce((s,r)=>s+(r.fallbacks||0),0)};
 }
 const pathSig=r=>JSON.stringify(r.map(x=>x.path)),outSig=r=>JSON.stringify(r.map(x=>x.outcome));
 function evaluate(){
  const all=Object.values(sets).flat();
  if(new Set(all).size!==all.length)throw Error("Seed overlap");
  const t=tree(sets.train),rows=[],runs={},cfg=[];
  for(const lambda of weights)cfg.push({id:"linear-"+lambda,kind:"linear",lambda});
  for(const lambda of [0,100])for(const t of [0,-40,-70])for(const k of [1,4,16])cfg.push({id:"hinge-"+lambda+"-"+t+"-"+k,kind:"hinge",lambda,t,k});
  for(const lambda of [0,100])for(const alpha of [.1,.25])for(const rho of [.5,1])cfg.push({id:"cvar-"+lambda+"-"+alpha+"-"+rho,kind:"cvar",lambda,alpha,rho});
  function add(id,choose,extra={}){
   const row={id,...extra,sets:{}},raw={};
   for(const [name,seeds] of Object.entries(sets)){
    const rr=seeds.map(seed=>({seed,...A.play(seed,choose)}));raw[name]=rr;row.sets[name]=stats(rr);
   }
   rows.push(row);runs[id]=raw;return row;
  }
  for(const c of cfg){
   const f=fit(t,c),row=add(c.id,f.choose,{config:c,eta:f.eta,entries:f.map.size,initial:f.map.get('{"phase":"setup"}'),trainingObjective:f.score/sets.train.length});
   if(row.sets.train.fallbacks||Math.abs(objective(runs[c.id].train.map(x=>x.outcome),c)-row.trainingObjective)>1e-7)throw Error("Training objective replay mismatch "+c.id);
  }
  const ref=A.train(sets.train);
  for(const name of Object.keys(sets))if(pathSig(sets[name].map(s=>A.play(s,ref.policy)))!==pathSig(runs["linear-100"][name]))throw Error("Weight100 parity");
  const linear=rows.filter(r=>r.config?.kind==="linear");
  if(linear.some((r,i)=>i&&r.sets.train.arrivals<linear[i-1].sets.train.arrivals))throw Error("Arrival monotonicity");
  // One independent walk per seed; compare every linear/hinge candidate to its own perfect-foresight maximum.
  const additive=cfg.filter(c=>c.kind!=="cvar"),bounds={};
  for(const [name,seeds] of Object.entries(sets)){
   const sums=Object.fromEntries(additive.map(c=>[c.id,0]));
   for(let i=0;i<seeds.length;i++){
    const maxima=additive.map(()=>-Infinity);
    A.walk(seeds[i],(_s,_p,_a,o)=>{if(o)additive.forEach((c,j)=>{maxima[j]=Math.max(maxima[j],reward(o,c));});},true);
    additive.forEach((c,j)=>{const v=reward(runs[c.id][name][i].outcome,c);if(v>maxima[j]+1e-9)throw Error("Oracle bound");sums[c.id]+=maxima[j]-v;});
   }
   bounds[name]=Object.fromEntries(Object.entries(sums).map(([k,v])=>[k,v/seeds.length]));
  }
  const f=frontier(t.root),points=[...f].sort((a,b)=>a[0]-b[0]).map(([arrival,p])=>({arrival,totalNet:p.score}));
  const nondominated=points.filter(p=>!points.some(q=>q.arrival>p.arrival&&q.totalNet>=p.totalNet));
  const thresholds=[];
  for(const p of points){
   const q=points.filter(q=>q.arrival>=p.arrival).reduce((a,b)=>!a||b.totalNet>a.totalNet?b:a,null);
   thresholds.push({minimum:p.arrival,selected:q.arrival,totalNet:q.totalNet});
  }
  for(const k of new Set(thresholds.map(p=>p.selected))){
   const p=f.get(k),q=policy(p),row=add("frontier-"+k,q.choose,{entries:q.map.size,initial:q.map.get('{"phase":"setup"}'),exactTrainingArrival:k,trainingNet:p.score/sets.train.length});
   if(row.sets.train.dead||row.sets.train.arrivals!==k||Math.abs(row.sets.train.net-row.trainingNet)>1e-9||row.sets.train.fallbacks)throw Error("Frontier replay mismatch");
  }
  for(const kind of ["safety","liquidity","cargo"])add("heuristic-"+kind,(o,a)=>A.heuristic(kind,o,a));
  const signatures={},heldoutFrontier={};
  for(const name of Object.keys(sets)){
   const paths=new Map(),outcomes=new Map();
   for(const row of rows){
    const rr=runs[row.id][name],p=pathSig(rr),o=outSig(rr),ref=runs["linear-100"][name];
    if(!paths.has(p))paths.set(p,[]);paths.get(p).push(row.id);
    if(!outcomes.has(o))outcomes.set(o,[]);outcomes.get(o).push(row.id);
    row.sets[name].changedPaths=rr.filter((x,i)=>JSON.stringify(x.path)!==JSON.stringify(ref[i].path)).length;
   }
   signatures[name]={paths:[...paths.values()],outcomes:[...outcomes.values()]};
   const eligible=rows.filter(r=>!r.sets[name].dead);
   heldoutFrontier[name]=eligible.filter(r=>!eligible.some(q=>q.sets[name].arrivals>=r.sets[name].arrivals&&q.sets[name].net>=r.sets[name].net&&(q.sets[name].arrivals>r.sets[name].arrivals||q.sets[name].net>r.sets[name].net))).map(r=>r.id);
  }
  return {sets,treeNodes:t.nodes,support:t.support,rows,bounds,frontier:{points,nondominated,thresholds},signatures,heldoutFrontier,runs};
 }
 return {sets,tree,scalar,policy,frontier,tail,reward,objective,fit,stats,evaluate};
};
