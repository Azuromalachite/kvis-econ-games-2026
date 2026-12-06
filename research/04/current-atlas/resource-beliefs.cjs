/* ORTH03-R02/R03. Exact finite-ensemble continuation, research only. */
"use strict";
module.exports=function(A,E,R){
 const seeds=Array.from({length:32},(_,i)=>"strata-"+String(i).padStart(3,"0"));
 const obs=s=>JSON.stringify(A.observation(s));
 const key=s=>JSON.stringify([s.seed,s.phase,s.kit,s.extraForage,s.cash,s.funding,s.salt,s.water,s.vigor,s.attempts,s.event,s.days?.length,s.load,A.observation(s).heatSeen]);
 function stratum(s){
  switch(s.phase){
   case "taghaza":return s.phase+"|"+(s.cash<40?"cash<40":"cash>=40");
   case "taghaza-short":return s.phase+"|"+(s.water<=4?"water<=4":"water>4");
   case "halt":case "returned":return [s.phase,s.cash<15?"cash<15":s.cash<17?"cash15-16":s.cash<19?"cash17-18":"cash>=19",s.vigor<53?"vigor<53":s.vigor<65?"vigor53-64":"vigor>=65"].join("|");
   case "meeting":return [s.phase,s.water<5?"water<5":"water>=5",s.attempts===1?"first":"retry"].join("|");
   default:return null;
  }
 }
 function menu(worlds){
  const o=obs(worlds[0]),lists=worlds.map(s=>A.legal(s,true));
  const ids=JSON.stringify(lists[0].map(x=>[x.id,x.forced]));
  for(let i=0;i<worlds.length;i++)if(obs(worlds[i])!==o||JSON.stringify(lists[i].map(x=>[x.id,x.forced]))!==ids)throw Error("Observation or legal-menu mismatch");
  return lists;
 }
 function successors(lists,i){
  const groups=new Map();
  for(const a of lists){const t=a[i].apply(),k=obs(t);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(t);}
  return [...groups.values()];
 }
 function enumerate(list=seeds){
  const states=new Map(),beliefs=new Map(),coverage=new Map();let rawVisits=0,rawGroups=0;
  function visit(worlds,path){
   const s=worlds[0];if(s.phase==="terminal")return;
   const lists=menu(worlds),bin=stratum(s);
   if(bin&&!lists[0][0]?.forced){
    rawVisits+=worlds.length;rawGroups++;
    let c=coverage.get(bin);if(!c){c={bin,visits:0,unique:0,groups:0,multi:0,sampled:0};coverage.set(bin,c);}
    c.visits+=worlds.length;c.groups++;
    for(const w of worlds){const k=key(w);if(!states.has(k)){states.set(k,{s:w,path,bin});c.unique++;}}
    if(worlds.length>=2){c.multi++;if(c.sampled<2){c.sampled++;beliefs.set(bin+"|"+c.sampled,{worlds,path,bin});}}
   }
   for(let i=0;i<lists[0].length;i++)for(const g of successors(lists,i))visit(g,[...path,lists[0][i].id]);
  }
  visit(list.map(A.root),[]);
  return {states:[...states.values()],beliefs:[...beliefs.values()],coverage:[...coverage.values()],rawVisits,rawGroups};
 }
 // World IDs are used ONLY by evaluator's memoization, never to partition observations or choose individual actions.
 function beliefSolver(){
  const memo=new Map();
  function solve(worlds){
   if(!worlds.length)throw Error("Empty belief");
   const s=worlds[0],lists=menu(worlds);
   if(s.phase==="terminal")return {sum:worlds.reduce((v,w)=>v+A.utility(w.outcome),0),arrivals:worlds.reduce((v,w)=>v+w.outcome.arrival,0),maxArrivals:worlds.reduce((v,w)=>v+w.outcome.arrival,0),settled:worlds.length,netSum:worlds.reduce((v,w)=>v+w.outcome.net,0),action:null};
   if(!lists[0].length)return {sum:A.utility({kind:"dead-end"})*worlds.length,arrivals:0,maxArrivals:0,settled:0,netSum:0,action:null};
   const k=JSON.stringify(worlds.map(key));if(memo.has(k))return memo.get(k);
   let best=null,maxArrivals=0;
   for(let i=0;i<lists[0].length;i++){
    const q={sum:0,arrivals:0,maxArrivals:0,settled:0,netSum:0,action:lists[0][i].id};
    for(const g of successors(lists,i)){const t=solve(g);for(const f of ["sum","arrivals","maxArrivals","settled","netSum"])q[f]+=t[f];}
    maxArrivals=Math.max(maxArrivals,q.maxArrivals);
    if(!best||q.sum>best.sum)best=q;
   }
   best.maxArrivals=maxArrivals;memo.set(k,best);return best;
  }
  return solve;
 }
 const interventions=[["cash",1],["cash",5],["vigor",1],["vigor",12],["water",1],["water",2],["joint",1]];
 function applicable(s,r){return r==="water"?["meeting","taghaza-short"].includes(s.phase):r==="joint"?["halt","returned"].includes(s.phase):true;}
 function summarize(groups,k,d,base,q,extra,witness){
  if(!groups.has(k))groups.set(k,{key:k,visited:0,eligible:0,positive:0,negative:0,zero:0,sum:0,min:null,max:null,reachGain:0,reachLoss:0,optimalArrivalDelta:0,maxArrivalDelta:0,netPairs:0,netSum:0,premiumSum:0,jointSum:0,newActions:0,baseGapSum:0,perturbedGapSum:0,oracleDeltaSum:0,witness:null});
  const g=groups.get(k);g.visited++;if(!q)return;
  const delta=q.value-base.value;g.eligible++;g.sum+=delta;g.positive+=+(delta>1e-9);g.negative+=+(delta< -1e-9);g.zero+=+(Math.abs(delta)<=1e-9);
  g.reachGain+=extra.reachGain||0;g.reachLoss+=extra.reachLoss||0;g.optimalArrivalDelta+=q.arrival-base.arrival;g.maxArrivalDelta+=q.maxArrival-base.maxArrival;
  if(q.net!==null&&base.net!==null){g.netPairs++;g.netSum+=q.net-base.net;}
  g.premiumSum+=extra.premium||0;g.jointSum+=extra.interaction||0;g.newActions+=extra.newActions||0;
  g.baseGapSum+=extra.baseGap||0;g.perturbedGapSum+=extra.perturbedGap||0;g.oracleDeltaSum+=extra.oracleDelta||0;
  if(g.max===null||delta>g.max){g.max=delta;g.witness=witness();}
  g.min=g.min===null?delta:Math.min(g.min,delta);
 }
 function finish(groups,mode="oracle"){
  return [...groups.values()].map(g=>{
   const parts=g.key.split("|"),res=parts[parts.length-2];
   const isBelief=mode==="belief";
   return {
    ...g,
    reachGain:isBelief?null:g.reachGain,
    reachLoss:isBelief?null:g.reachLoss,
    mean:g.eligible?g.sum/g.eligible:null,
    meanNet:g.netPairs?g.netSum/g.netPairs:null,
    meanPremium:res==="cash"&&g.eligible?g.premiumSum/g.eligible:null,
    meanInteraction:res==="joint"&&g.eligible?g.jointSum/g.eligible:null,
    meanOptimalArrivalDelta:g.eligible?g.optimalArrivalDelta/g.eligible:null,
    meanMaxArrivalDelta:g.eligible?g.maxArrivalDelta/g.eligible:null,
    meanOracleDelta:isBelief&&g.eligible?g.oracleDeltaSum/g.eligible:null,
    meanBaseGap:isBelief&&g.eligible?g.baseGapSum/g.eligible:null,
    meanPerturbedGap:isBelief&&g.eligible?g.perturbedGapSum/g.eligible:null
   };
  });
 }
 function oracleAudit(states,best){
  const groups=new Map();
  const val=s=>{const q=best(s);return {value:q.value,arrival:q.outcome.arrival,maxArrival:+q.arrivalReachable,net:q.outcome.net,path:q.path,outcome:q.outcome};};
  for(const {s,path,bin} of states){
   const before=JSON.stringify(s),base=val(s),old=new Set(A.legal(s,true).map(x=>x.id));
   for(const [r,d] of interventions){if(!applicable(s,r))continue;
    const t=R.perturb(s,r,d),q=t?val(t):null,extra={};
    if(q){extra.reachGain=+(base.maxArrival===0&&q.maxArrival===1);extra.reachLoss=+(base.maxArrival===1&&q.maxArrival===0);extra.newActions=A.legal(t,true).filter(x=>!old.has(x.id)).length;
     if(r==="cash")extra.premium=q.value-base.value-d;
     if(r==="joint")extra.interaction=q.value+base.value-val(R.perturb(s,"cash",5)).value-val(R.perturb(s,"vigor",12)).value;}
    for(const b of [s.phase,bin])summarize(groups,[b,r,d].join("|"),d,base,q,extra,()=>({seed:s.seed,path,observation:A.observation(s),base,q}));
   }
   if(before!==JSON.stringify(s))throw Error("Oracle intervention mutated source");
  }
  return finish(groups,"oracle");
 }
 function beliefAudit(beliefs,best){
  const groups=new Map(),solve=beliefSolver(),records=[];
  function val(worlds){
   const q=solve(worlds),n=worlds.length,os=worlds.map(best);
   const oracle=os.reduce((a,x)=>a+x.value,0)/n,reach=os.filter(x=>x.arrivalReachable).length/n;
   const value=q.sum/n;if(value>oracle+1e-9||q.maxArrivals/n>reach+1e-9)throw Error("Oracle bound");
   return {value,arrival:q.arrivals/n,maxArrival:q.maxArrivals/n,net:q.settled?q.netSum/q.settled:null,settled:q.settled,oracle,oracleReach:reach,gap:oracle-value,action:q.action,oracleActions:os.map(x=>x.path[0]||null)};
  }
  for(const {worlds,path,bin} of beliefs){
   const s=worlds[0],before=JSON.stringify(worlds),base=val(worlds),old=new Set(A.legal(s,true).map(x=>x.id)),row={bin,path,observation:A.observation(s),seeds:worlds.map(w=>w.seed),hiddenEvents:worlds.map(w=>w.event),base,interventions:[]};
   for(const [r,d] of interventions){if(!applicable(s,r))continue;
    const ts=worlds.map(w=>R.perturb(w,r,d));if(ts.some(Boolean)&&!ts.every(Boolean))throw Error("Mixed eligibility within belief");
    const q=ts[0]?val(ts):null,extra={};
    if(q){extra.baseGap=base.gap;extra.perturbedGap=q.gap;extra.oracleDelta=q.oracle-base.oracle;extra.newActions=A.legal(ts[0],true).filter(x=>!old.has(x.id)).length;
     if(r==="cash")extra.premium=q.value-base.value-d;
     if(r==="joint")extra.interaction=q.value+base.value-val(worlds.map(w=>R.perturb(w,"cash",5))).value-val(worlds.map(w=>R.perturb(w,"vigor",12))).value;}
    for(const b of [s.phase,bin])summarize(groups,[b,r,d].join("|"),d,base,q,extra,()=>({bin,path,observation:row.observation,seeds:row.seeds,base,q}));
    row.interventions.push({resource:r,increment:d,result:q,extra});
   }
   records.push(row);if(before!==JSON.stringify(worlds))throw Error("Belief intervention mutated source");
  }
  return {summary:finish(groups,"belief"),records};
 }
 function evaluate(){const e=enumerate(),best=R.solver();return {seeds,rawVisits:e.rawVisits,rawGroups:e.rawGroups,uniqueStates:e.states.length,sampledBeliefs:e.beliefs.length,coverage:e.coverage,oracle:oracleAudit(e.states,best),belief:beliefAudit(e.beliefs,best)};}
 return {seeds,key,stratum,menu,successors,enumerate,beliefSolver,oracleAudit,beliefAudit,evaluate};
};
