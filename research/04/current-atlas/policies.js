/* Fixed protocol lists, no student data. Browser/Node portable. */
(function(root,factory){
  if(typeof module==="object"&&module.exports)module.exports=factory;
  else root.SaltPolicy=factory(root.SaltAtlas);
})(typeof window==="undefined"?globalThis:window,function(A){
  "use strict";
  const seeds=(prefix,n)=>Array.from({length:n},(_,i)=>prefix+"-"+String(i).padStart(3,"0"));
  const trainSeeds=seeds("train",32),testSeeds=seeds("test",64);
  function summarize(name,runs){
    const settled=runs.filter(r=>r.outcome.net!==null),n=runs.length;
    const mean=(f,rows=runs)=>rows.length?rows.reduce((s,r)=>s+f(r.outcome),0)/rows.length:null;
    return {policy:name,attempted:n,settled:settled.length,deadEnds:n-settled.length,arrivals:runs.filter(r=>r.outcome.arrival).length,delivered:mean(o=>o.delivered),netSettled:mean(o=>o.net,settled),utility:mean(A.utility),days:mean(o=>o.days),attempts:mean(o=>o.attempts),fallbacks:runs.reduce((s,r)=>s+(r.fallbacks||0),0)};
  }
  function evaluate(){
    const fitted=A.train(trainSeeds);
    const oracle=testSeeds.map(s=>A.oracle(s));
    const results=[];
    for(const name of ["safety","liquidity","cargo","trained"]){
      const runs=testSeeds.map(s=>A.play(s,name==="trained"?fitted.policy:(o,a)=>A.heuristic(name,o,a)));
      runs.forEach((r,i)=>{if(A.utility(r.outcome)>A.utility(oracle[i].outcome))throw Error("Oracle bound violated");});
      const row=summarize(name,runs);
      row.oracleGap=oracle.reduce((v,q,i)=>v+A.utility(q.outcome)-A.utility(runs[i].outcome),0)/runs.length;
      results.push(row);
    }
    results.push({...summarize("oracle",oracle),oracleGap:0});
    return {trainingUtility:fitted.trainingUtility,policyEntries:fitted.map.size,results};
  }
  return {trainSeeds,testSeeds,evaluate,summarize};
});
