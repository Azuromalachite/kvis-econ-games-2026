/* POL-R03: empirical supported-objective candidates, not game scoring. */
"use strict";
module.exports=function(A,P){
 const weights=[0,10,25,50,100,200,500],fresh=Array.from({length:64},(_,i)=>"risk-"+String(i).padStart(3,"0"));
 const utility=(o,w)=>o.kind==="dead-end"?-200:o.net+w*o.arrival;
 const obs=s=>JSON.stringify(A.observation(s)),key=(h,id,s)=>h+"|"+id+"|"+obs(s);
 function train(seeds,w){
  function solve(ws,h){
   const s=ws[0],a=A.legal(s,true);
   if(s.phase==="terminal")return {score:ws.reduce((n,t)=>n+utility(t.outcome,w),0),map:new Map()};
   if(!a.length)return {score:-200*ws.length,map:new Map()};
   const menus=ws.map(t=>A.legal(t,true)),ids=JSON.stringify(a.map(x=>[x.id,x.forced]));
   for(let j=0;j<ws.length;j++)if(obs(ws[j])!==obs(s)||JSON.stringify(menus[j].map(x=>[x.id,x.forced]))!==ids)throw Error("Observation/menu mismatch");
   let best=null;
   for(let i=0;i<a.length;i++){
    const groups=new Map();
    for(const m of menus){const t=m[i].apply(),k=key(h,a[i].id,t);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(t);}
    let score=0;const map=new Map();
    for(const [k,g] of groups){const q=solve(g,k);score+=q.score;for(const [j,v] of q.map)map.set(j,v);}
    if(!best||score>best.score){if(!a[i].forced)map.set(h,a[i].id);best={score,map};}
   }
   return best;
  }
  const q=solve(seeds.map(A.root),obs(A.root(seeds[0])));
  return {...q,policy:(_o,_a,h)=>q.map.get(h)};
 }
 function oracle(seed,w){
  let best=null;
  A.walk(seed,(s,path,_a,o)=>{if(o&&(!best||utility(o,w)>utility(best.outcome,w)))best={outcome:o,path};},true);
  return best;
 }
 function stats(runs,w){
  const n=runs.length,net=runs.map(x=>x.outcome.net).filter(x=>x!==null).sort((a,b)=>a-b),mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
  return {n,arrivals:runs.filter(x=>x.outcome.arrival).length,settled:net.length,dead:n-net.length,net:mean(net),negative:net.filter(x=>x<0).length/n,tail10:mean(net.slice(0,Math.ceil(net.length*.1))),slabs:mean(runs.map(x=>x.outcome.delivered)),days:mean(runs.map(x=>x.outcome.days)),attempts:mean(runs.map(x=>x.outcome.attempts)),fallbacks:runs.reduce((s,x)=>s+(x.fallbacks||0),0),utility:mean(runs.map(x=>utility(x.outcome,w)))};
 }
 function dominates(a,b){return a.settled===a.n&&b.settled===b.n&&a.arrivals/a.n>=b.arrivals/b.n&&a.net>=b.net&&(a.arrivals/a.n>b.arrivals/b.n||a.net>b.net);}
 function evaluate(){
  if(new Set([...P.trainSeeds,...P.testSeeds,...fresh]).size!==160)throw Error("Seed overlap");
  const rows=[],runsByWeight=new Map();
  for(const w of weights){
   const fit=train(P.trainSeeds,w),training=P.trainSeeds.map(s=>A.play(s,fit.policy)),tr=stats(training,w);
   if(Math.abs(tr.utility*tr.n-fit.score)>1e-8||tr.fallbacks)throw Error("Training replay mismatch");
   if(rows.length&&tr.arrivals<rows[rows.length-1].training.arrivals)throw Error("Training arrival monotonicity");
   const record={weight:w,initial:fit.map.get('{"phase":"setup"}'),entries:fit.map.size,training:tr,sets:[]};
   for(const [name,seeds] of [["original",P.testSeeds],["fresh",fresh]]){
    const runs=seeds.map(s=>A.play(s,fit.policy)),os=seeds.map(s=>oracle(s,w)),stat=stats(runs,w);
    if(runs.some((x,i)=>utility(x.outcome,w)>utility(os[i].outcome,w)))throw Error("Oracle bound");
    const heuristics=["safety","liquidity","cargo"].map(kind=>({kind,...stats(seeds.map(s=>A.play(s,(o,a)=>A.heuristic(kind,o,a))),w)}));
    record.sets.push({name,policy:stat,oracle:stats(os,w),gap:stats(os,w).utility-stat.utility,heuristics});
    if(name==="fresh")runsByWeight.set(w,runs);
   }
   rows.push(record);
  }
  const ref=runsByWeight.get(100);
  for(const r of rows)r.freshPathChanges=runsByWeight.get(r.weight).filter((x,i)=>JSON.stringify(x.path)!==JSON.stringify(ref[i].path)).length;
  const frontier={};
  for(const name of ["original","fresh"]){
   const a=rows.map(r=>({weight:r.weight,...r.sets.find(s=>s.name===name).policy}));frontier[name]=a.filter(x=>x.settled===x.n&&!a.some(y=>dominates(y,x))).map(x=>x.weight);
  }
  return {weights,rows,frontier};
 }
 return {weights,fresh,utility,train,oracle,stats,dominates,evaluate};
};
