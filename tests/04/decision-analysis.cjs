"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,"../.."),window={};
const context=vm.createContext({window});
for(const file of ["research/04/act-1/campaign.js","research/04/decision-tree/model.js","research/04/decision-tree/analysis.js"])vm.runInContext(fs.readFileSync(path.join(root,file),"utf8"),context);
function checkAnalysis(window){
 const A=window.SaltRoadDecisionAtlas,B=window.SaltRoadAtlasAnalysis,x=B.analyze(),s=x.summary;
 const check=(ok,msg)=>{if(!ok)throw Error(msg);};
 const v=(seed,group,v)=>({seed,group,v});
 const points=[v("a","local",[1,1]),v("a","local",[2,1]),v("a","local",[1,2]),v("a","local",[2,1]),v("b","local",[0,0]),v("a","other",[0,0])];
 const f=B.frontier(points);
 check(f.length===4,"Pareto scope, strict improvement and ties");
 check(B.strictly([2,1],[1,1])&&!B.strictly([1,1],[1,1])&&!B.covers([2,0],[1,1]),"dominance semantics");
 check(!B.setCovers([points[1]],[points[4]]),"no cross-scenario dominance");
 const terms=[...x.records.values()].filter(r=>r.n.kind==="terminal");
 const arrival=terms.filter(r=>r.n.s.phase==="walata");
 check(s.terminal===terms.length&&s.arrival===arrival.length,"terminal counts");
 check(s.positiveArrival===arrival.filter(r=>A.ledger(r.n).net>0).length,"positive arrivals");
 check(s.early+s.arrival===s.terminal,"arrival partition");
 check(s.mergedHistories===s.internal+s.terminal-s.behaviorClasses,"equivalence partition");
 const firstBySig=new Map();
 for(const r of x.records.values()){
  if(r.n.kind==="blocked"){check(r.total===0&&r.front.length===0,"blocked subtree");continue;}
  if(r.n.kind!=="terminal"){
   check(r.total===r.children.reduce((a,c)=>a+c.total,0),"backward total");
   check(r.arrival===r.children.reduce((a,c)=>a+c.arrival,0),"backward reachability");
   check(r.positive===r.children.reduce((a,c)=>a+c.positive,0),"backward positive");
   const candidates=r.children.filter(c=>c.best).map(c=>c.best.net);
   check((r.best?.net??null)===(candidates.length?Math.max(...candidates):null),"backward optimum");
  }
  if(firstBySig.has(r.sig)){
   const z=firstBySig.get(r.sig);
   check(JSON.stringify(A.ledger(r.n))===JSON.stringify(A.ledger(z.n))&&JSON.stringify(r.children.map(c=>[c.n.id,c.sig]))===JSON.stringify(z.children.map(c=>[c.n.id,c.sig])),"equivalent successor and ledger parity");
  }else firstBySig.set(r.sig,r);
  if(r.dominatedBy){
   const d=x.records.get(JSON.stringify(r.dominatedBy));
   check(d&&B.setCovers(d.front,r.front)&&!B.setCovers(r.front,d.front),"strict sibling dominance");
   check(JSON.stringify(d.n.path.slice(0,-1))===JSON.stringify(r.n.path.slice(0,-1)),"sibling scope");
  }
 }
 for(const r of terms){
  const other=terms.some(z=>z.n.seed===r.n.seed&&z.n.deal===r.n.deal&&B.outcome(z.n)===B.outcome(r.n)&&B.strictly(B.vector(z.n),B.vector(r.n)));
  check(r.nondominated===!other,"terminal frontier versus exhaustive pairwise comparison");
 }
 const arrivals=[...x.records.values()].filter(r=>r.n.stage==="walata");
 check(s.financing.arrival.both*2+s.financing.arrival.independentOnly+s.financing.arrival.advanceOnly===arrivals.length,"financing arrival partition");
 for(const [type,e] of Object.entries(s.financing.examples)){
  const p=A.follow(e.path),b=A.follow(e.blockedPath);
  check(p.node.stage==="walata"&&b.blocked,"financing witness "+type);
 }
 for(const o of s.optima){
  const group=terms.filter(r=>r.n.seed===o.seed&&r.n.deal===o.deal&&B.outcome(r.n)==="local");
  check(o.net===Math.max(...group.map(r=>A.ledger(r.n).net)),"perfect foresight optimal");
  check(o.ties===group.filter(r=>A.ledger(r.n).net===o.net).length,"optimum ties");
  check(A.ledger(A.follow(o.path).node).net===o.net,"optimum witness");
 }
 return s;
}
console.log(JSON.stringify(checkAnalysis(window),null,2));
