/* R05/R01: matched information gaps and actual paid menu choices. */
"use strict";
module.exports=function(A,E,R,B){
 const seeds=Array.from({length:32},(_,i)=>"insure-"+String(i).padStart(3,"0"));
 function hash(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193)>>>0;return h;}
 function sample(list=seeds,limit=8){
  const bins=new Map(),counts={};let total=0;
  function visit(worlds,path){
   if(worlds[0].phase==="terminal")return;
   const ls=B.menu(worlds),bin=B.stratum(worlds[0]);
   if(bin&&!ls[0][0]?.forced&&worlds.length>=2){
    total++;counts[bin]=(counts[bin]||0)+1;
    const key=JSON.stringify([path,A.observation(worlds[0]),worlds.map(w=>w.seed).sort()]);
    const item={worlds,path,bin,key,hash:hash(key)},a=bins.get(bin)||[];
    a.push(item);a.sort((x,y)=>x.hash-y.hash||(x.key<y.key?-1:x.key>y.key?1:0));if(a.length>limit)a.pop();bins.set(bin,a);
   }
   for(let i=0;i<ls[0].length;i++)for(const g of B.successors(ls,i))visit(g,[...path,ls[0][i].id]);
  }
  visit(list.map(A.root),[]);
  return {total,counts,beliefs:[...bins.keys()].sort().flatMap(k=>bins.get(k))};
 }
 function replay(worlds,solve){
  if(worlds[0].phase==="terminal")return worlds.map(s=>({seed:s.seed,...s.outcome}));
  const ls=B.menu(worlds),q=solve(worlds);
  if(!ls[0].length)return worlds.map(s=>({seed:s.seed,kind:"dead-end",arrival:0,net:null}));
  const i=ls[0].findIndex(a=>a.id===q.action);if(i<0)throw Error("Invalid common action");
  return B.successors(ls,i).flatMap(g=>replay(g,solve));
 }
 function forced(worlds,id,solve,best){
  const ls=B.menu(worlds),i=ls[0].findIndex(x=>x.id===id);if(i<0)throw Error("Illegal first action");
  const groups=B.successors(ls,i),n=worlds.length,rows=groups.flatMap(g=>replay(g,solve));
  const q=groups.map(solve).reduce((a,b)=>({sum:a.sum+b.sum,arrivals:a.arrivals+b.arrivals,maxArrivals:a.maxArrivals+b.maxArrivals,settled:a.settled+b.settled,netSum:a.netSum+b.netSum}),{sum:0,arrivals:0,maxArrivals:0,settled:0,netSum:0});
  const os=groups.flat().map(best),oracle=os.reduce((a,x)=>a+x.value,0)/n,value=q.sum/n;
  if(rows.length!==n||new Set(rows.map(x=>x.seed)).size!==n||rows.reduce((a,x)=>a+A.utility(x),0)!==q.sum||rows.reduce((a,x)=>a+x.arrival,0)!==q.arrivals||rows.filter(x=>x.net!==null).length!==q.settled||rows.reduce((a,x)=>a+(x.net??0),0)!==q.netSum)throw Error("Replay parity");
  if(oracle+1e-9<value||q.maxArrivals>os.filter(x=>x.arrivalReachable).length)throw Error("Oracle bound");
  return {value,oracle,gap:oracle-value,arrival:q.arrivals/n,maxArrival:q.maxArrivals/n,net:q.settled?q.netSum/q.settled:null,settled:q.settled,negative:rows.filter(x=>x.net!==null&&x.net<0).length/n,dead:(n-q.settled)/n,rows};
 }
 function pairs(s){
  const a=[];
  if(s.phase==="setup"){for(const k of E.kits)a.push({type:"forage",lo:"kit:"+k.id+":1:0",hi:"kit:"+k.id+":1:1",cost:E.EXTRA_FORAGE.cost,context:k.id});}
  if(s.phase==="taghaza"){for(const salt of [0,1,2])a.push({type:"water",lo:"salt:10:"+salt,hi:"salt:12:"+salt,cost:E.saltPlan(s,10,salt).cash-E.saltPlan(s,12,salt).cash,context:"salt="+salt});}
  if(["halt","returned"].includes(s.phase)){
   const p=(water,rest)=>({guide:true,letter:true,water,rest}),id=(water,rest)=>"depart:1:1:"+water+":"+(+rest),cost=(a,b)=>E.agreement(s,a).cash-E.agreement(s,b).cash;
   for(const rest of [false,true])a.push({type:"water",lo:id(8,rest),hi:id(10,rest),cost:cost(p(8,rest),p(10,rest)),context:"rest="+rest});
   for(const water of [8,10])a.push({type:"rest",lo:id(water,false),hi:id(water,true),cost:cost(p(water,false),p(water,true)),context:"water="+water});
  }
  if(s.phase==="taghaza-short")a.push({type:"rescue",lo:"cache",hi:"emergency",cost:3,context:"emergency purchase versus closure"});
  return a;
 }
 const sign=x=>Math.abs(x)<1e-9?0:Math.sign(x);
 function aggregate(rows,key,fields){
  const g=new Map();
  for(const r of rows){const k=key(r);if(!g.has(k))g.set(k,{key:k,n:0,positive:0,negative:0,zero:0,gapReduced:0,gapIncreased:0,gapUnchanged:0,netPositive:0,netNegative:0,arrivalPositive:0,arrivalNegative:0,bothNetArrivalPositive:0,maxResidual:0,sums:Object.fromEntries(fields.map(f=>[f,0])),counts:Object.fromEntries(fields.map(f=>[f,0]))});
   const z=g.get(k);z.n++;const d=sign(r.deltaNA);z.positive+=+(d>0);z.negative+=+(d<0);z.zero+=+(d===0);
   const i=sign(r.gapReduction);z.gapReduced+=+(i>0);z.gapIncreased+=+(i<0);z.gapUnchanged+=+(i===0);
   z.netPositive+=+(r.deltaNet!==null&&sign(r.deltaNet)>0);z.netNegative+=+(r.deltaNet!==null&&sign(r.deltaNet)<0);z.arrivalPositive+=+(sign(r.deltaArrival)>0);z.arrivalNegative+=+(sign(r.deltaArrival)<0);z.bothNetArrivalPositive+=+(r.deltaNet!==null&&sign(r.deltaNet)>0&&sign(r.deltaArrival)>0);
   z.maxResidual=Math.max(z.maxResidual,Math.abs(r.residual));
   for(const f of fields)if(r[f]!==null&&r[f]!==undefined&&(f!=="deltaNet"||r.pairedNet!==false)){z.sums[f]+=r[f];z.counts[f]++;}
  }
  return [...g.values()].map(z=>({...z,means:Object.fromEntries(fields.map(f=>[f,z.counts[f]?z.sums[f]/z.counts[f]:null]))}));
 }
 function deltas(base,q){
  const deltaNA=q.value-base.value,deltaOracle=q.oracle-base.oracle,gapReduction=base.gap-q.gap,residual=deltaNA-deltaOracle-gapReduction;
  if(Math.abs(residual)>1e-8)throw Error("Information gap identity");
  return {deltaNA,deltaOracle,gapReduction,residual,deltaNet:base.net!==null&&q.net!==null?q.net-base.net:null,deltaArrival:q.arrival-base.arrival,deltaMaxArrival:q.maxArrival-base.maxArrival};
 }
 function gifts(records){
  const out=[];
  for(const g of records)for(const x of g.interventions){if(!x.result)continue;const d=deltas(g.base,x.result),row={phase:g.observation.phase,bin:g.bin,path:g.path,n:g.seeds.length,resource:x.resource,increment:x.increment,...d,baseGap:g.base.gap,afterGap:x.result.gap};
   if(x.resource==="joint"){
    const c=g.interventions.find(z=>z.resource==="cash"&&z.increment===5)?.result,v=g.interventions.find(z=>z.resource==="vigor"&&z.increment===12)?.result;
    if(c&&v){row.interactionNA=x.result.value+g.base.value-c.value-v.value;row.interactionOracle=x.result.oracle+g.base.oracle-c.oracle-v.oracle;}
   }out.push(row);
  }
  return out;
 }
 function purchases(beliefs,best,rootSeeds=seeds){
  const solve=B.beliefSolver(),rows=[],coverage={};
  for(const g of [{worlds:rootSeeds.map(A.root),path:[],bin:"setup"},...beliefs]){
   const s=g.worlds[0],ids=new Set(B.menu(g.worlds)[0].map(x=>x.id)),before=JSON.stringify(g.worlds);
   for(const p of pairs(s)){
    const k=s.phase+"|"+p.type,c=coverage[k]||(coverage[k]={candidate:0,both:0,loOnly:0,hiOnly:0,neither:0});c.candidate++;
    const lo=ids.has(p.lo),hi=ids.has(p.hi);c[lo&&hi?"both":lo?"loOnly":hi?"hiOnly":"neither"]++;
    if(!lo||!hi)continue;
    const a=forced(g.worlds,p.lo,solve,best),b=forced(g.worlds,p.hi,solve,best),d=deltas(a,b);
    const paired=a.settled===g.worlds.length&&b.settled===g.worlds.length;
    rows.push({phase:s.phase,bin:g.bin,path:g.path,n:g.worlds.length,...p,...d,pairedNet:paired,baseGap:a.gap,afterGap:b.gap,deltaNegative:b.negative-a.negative,deltaDead:b.dead-a.dead,base:a,insured:b});
   }
   if(JSON.stringify(g.worlds)!==before)throw Error("Mutation");
  }
  return {rows,coverage};
 }
 function evaluate(){
  const s=sample(),best=R.solver(),audit=B.beliefAudit(s.beliefs,best),g=gifts(audit.records),p=purchases(s.beliefs,best),fields=["deltaNA","deltaOracle","gapReduction","deltaNet","deltaArrival","deltaMaxArrival","interactionNA","interactionOracle","deltaNegative","deltaDead"];
  return {seeds,total:s.total,counts:s.counts,selected:s.beliefs.map(x=>({bin:x.bin,path:x.path,hash:x.hash,seeds:x.worlds.map(w=>w.seed),observation:A.observation(x.worlds[0])})),giftRows:g,giftSummary:aggregate(g,r=>[r.phase,r.resource,r.increment].join("|"),fields),giftStrata:aggregate(g,r=>[r.bin,r.resource,r.increment].join("|"),fields),purchaseRows:p.rows,purchaseCoverage:p.coverage,purchaseSummary:aggregate(p.rows,r=>r.phase+"|"+r.type,fields)};
 }
 return {seeds,hash,sample,replay,forced,pairs,deltas,gifts,purchases,evaluate};
};
