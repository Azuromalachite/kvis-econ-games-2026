import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {runInNewContext} from "node:vm";
import assert from "node:assert/strict";
import test from "node:test";
const require=createRequire(import.meta.url),w={};
runInNewContext(readFileSync(new URL("../../projects/04/campaign.js",import.meta.url),"utf8"),{window:w});
const E=w.KVIS04,A=require("../../research/04/current-atlas/model.js")(E),P=require("../../research/04/current-atlas/policies.js")(A),R=require("../../research/04/current-atlas/resource-rules.cjs")(A,E,P),B=require("../../research/04/current-atlas/resource-beliefs.cjs")(A,E,R);
function halts(){
 return ["cedar","copper"].map(seed=>{const s=E.create(seed,"plain");E.startTaghaza(s,12,2);return s;});
}
test("indistinguishable late/missed worlds remain together until observations differ",()=>{
 const hs=halts(),lists=B.menu(hs),i=lists[0].findIndex(x=>x.id==="depart:1:1:10:0");
 assert.ok(i>=0);const gs=B.successors(lists,i);assert.equal(gs.length,1);assert.equal(gs[0].length,2);
 assert.equal(gs[0][0].event,"late");assert.equal(gs[0][1].event,"missed");
 assert.equal(JSON.stringify(A.observation(gs[0][0])),JSON.stringify(A.observation(gs[0][1])));
 const a=B.menu(gs[0]),j=a[0].findIndex(x=>x.id==="wait");
 assert.equal(B.successors(a,j).length,2);
});
test("two-world water threshold: exact finite-ensemble value and reachability",()=>{
 const h=halts(),ls=B.menu(h),i=ls[0].findIndex(x=>x.id==="depart:1:1:8:0");
 const worlds=B.successors(ls,i)[0].map(s=>({...s,cash:0}));
 const before=JSON.stringify(worlds),solve=B.beliefSolver(),a=solve(worlds),b=solve(worlds.map(s=>R.perturb(s,"water",2)));
 assert.equal(a.sum,-196);assert.equal(a.maxArrivals,0);assert.equal(a.action,"retreat");
 assert.equal(b.sum,-1);assert.equal(b.arrivals,1);assert.equal(b.maxArrivals,1);assert.equal(b.action,"wait");
 assert.equal(JSON.stringify(worlds),before);
});
test("singleton equals oracle and joint groups obey oracle bounds",()=>{
 const best=R.solver(),solve=B.beliefSolver(),hs=halts(),q=solve(hs);
 assert.ok(q.sum<=hs.reduce((n,s)=>n+best(s).value,0));
 assert.ok(q.maxArrivals<=hs.filter(s=>best(s).arrivalReachable).length);
 for(const s of hs){const a=solve([s]),b=best(s);assert.equal(a.sum,b.value);assert.equal(a.maxArrivals,+b.arrivalReachable);}
});
test("belief recurrence agrees with independent uncompressed observation partition",()=>{
 function direct(ws){
  if(ws[0].phase==="terminal")return {u:ws.reduce((n,s)=>n+A.utility(s.outcome),0),a:ws.reduce((n,s)=>n+s.outcome.arrival,0)};
  const ids=A.choices(ws[0]).map(x=>x.id);
  if(!ids.length)return {u:-200*ws.length,a:0};
  const values=ids.map(id=>{
   const parts=new Map();
   for(const s of ws){const t=A.legal(s,true).find(x=>x.id===id).apply(),k=JSON.stringify(A.observation(t));if(!parts.has(k))parts.set(k,[]);parts.get(k).push(t);}
   return [...parts.values()].map(direct).reduce((p,q)=>({u:p.u+q.u,a:p.a+q.a}),{u:0,a:0});
  });
  return {u:Math.max(...values.map(x=>x.u)),a:Math.max(...values.map(x=>x.a))};
 }
 const hs=halts(),ls=B.menu(hs),i=ls[0].findIndex(x=>x.id==="depart:1:1:10:0"),ws=B.successors(ls,i)[0],a=B.beliefSolver()(ws),b=direct(ws);
 assert.equal(a.sum,b.u);assert.equal(a.maxArrivals,b.a);
});
test("joint enumeration covers independent paths and keeps unique keys",()=>{
 const seeds=["cedar","copper"],q=B.enumerate(seeds);let count=0;const keys=new Set();
 for(const seed of seeds)A.walk(seed,(s,_p,a)=>{if(B.stratum(s)&&!a.find(x=>!x.issues.length)?.forced){count++;keys.add(B.key(s));}},true);
 assert.equal(q.rawVisits,count);assert.equal(q.states.length,keys.size);
 assert.equal(q.states.length,new Set(q.states.map(x=>B.key(x.s))).size);
 assert.equal(q.coverage.reduce((n,c)=>n+c.unique,0),keys.size);
 assert.ok(q.coverage.every(c=>c.sampled<=2&&c.sampled<=c.multi));
 assert.ok(q.beliefs.every(x=>x.worlds.length>=2));
 assert.equal(new Set([...P.trainSeeds,...P.testSeeds,...R.auditSeeds,...B.seeds]).size,192);
});
test("hidden-menu mismatch rejected rather than granting clairvoyance",()=>{
 const hs=halts(),ls=B.menu(hs),i=ls[0].findIndex(x=>x.id==="depart:1:1:10:0"),ws=B.successors(ls,i)[0];
 const bad=[ws[0],{...ws[1],event:"on-time"}];let rejected=false;
 try{B.menu(bad);}catch{rejected=true;}
 assert.ok(rejected);
});
test("oracleAudit and beliefAudit gate inapplicable metrics to null and compute meanOptimalArrivalDelta",()=>{
 const e=B.enumerate(["cedar","copper"]),best=R.solver();
 const oa=B.oracleAudit(e.states,best),ba=B.beliefAudit(e.beliefs,best);
 assert.ok(oa.length>0&&ba.summary.length>0);
 const oWater=oa.find(g=>g.key.endsWith("|water|2")&&g.eligible>0);
 assert.equal(oWater.meanPremium,null);assert.equal(oWater.meanInteraction,null);
 assert.equal(oWater.meanOracleDelta,null);assert.equal(oWater.meanBaseGap,null);
 assert.equal(typeof oWater.meanOptimalArrivalDelta,"number");
 const bCash=ba.summary.find(g=>g.key.endsWith("|cash|5")&&g.eligible>0);
 assert.equal(bCash.reachGain,null);assert.equal(bCash.meanInteraction,null);
 assert.equal(typeof bCash.meanPremium,"number");assert.equal(typeof bCash.meanBaseGap,"number");
 assert.equal(typeof bCash.meanOptimalArrivalDelta,"number");
});
