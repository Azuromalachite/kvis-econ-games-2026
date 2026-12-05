import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {runInNewContext} from "node:vm";
import assert from "node:assert/strict";
import test from "node:test";
const require=createRequire(import.meta.url),w={};
runInNewContext(readFileSync(new URL("../../projects/04/campaign.js",import.meta.url),"utf8"),{window:w});
const E=w.KVIS04,A=require("../../research/04/current-atlas/model.js")(E),P=require("../../research/04/current-atlas/policies.js")(A),R=require("../../research/04/current-atlas/resource-rules.cjs")(A,E,P),B=require("../../research/04/current-atlas/resource-beliefs.cjs")(A,E,R),I=require("../../research/04/current-atlas/insurance-information.cjs")(A,E,R,B);
test("registered sample deterministic, capped and fresh",()=>{
 const a=I.sample(["cedar","copper"],3),b=I.sample(["cedar","copper"],3);
 assert.equal(JSON.stringify(a),JSON.stringify(b));
 assert.ok(a.beliefs.length>0);
 for(const bin of Object.keys(a.counts)){
  const rows=a.beliefs.filter(x=>x.bin===bin);
  assert.equal(rows.length,Math.min(3,a.counts[bin]));
  assert.ok(rows.every(x=>x.worlds.length>=2&&x.hash===I.hash(x.key)));
 }
 assert.equal(I.hash("hello"),0x4f9f2cab);
 assert.equal(new Set([...P.trainSeeds,...P.testSeeds,...R.auditSeeds,...B.seeds,...I.seeds]).size,224);
});
test("paid departure pair uses actual engine prices and preserves parent",()=>{
 const s=E.create("cedar","plain");E.startTaghaza(s,12,2);
 const before=JSON.stringify(s),pairs=I.pairs(s);
 assert.equal(pairs.length,4);
 for(const p of pairs){
  const a=A.legal(s,true).find(x=>x.id===p.lo).apply(),b=A.legal(s,true).find(x=>x.id===p.hi).apply();
  assert.equal(a.cash-b.cash,p.cost);assert.equal(p.cost,2);
 }
 assert.equal(JSON.stringify(s),before);
});
test("forced common action equals independently partitioned continuation",()=>{
 const ws=["cedar","copper"].map(seed=>{const s=E.create(seed,"plain");E.startTaghaza(s,12,2);return s;});
 const ls=B.menu(ws),i=ls[0].findIndex(x=>x.id==="depart:1:1:10:0"),gs=B.successors(ls,i),solve=B.beliefSolver(),best=R.solver();
 assert.equal(gs.length,1);assert.equal(gs[0].length,2);
 const a=I.forced(ws,ls[0][i].id,solve,best),b=solve(gs[0]);
 assert.equal(a.value,b.sum/2);assert.equal(a.maxArrival,b.maxArrivals/2);
 assert.equal(a.oracle,gs[0].reduce((n,s)=>n+best(s).value,0)/2);
 assert.equal(a.rows.length,2);
});
test("information decomposition allows both signs",()=>{
 const a={value:5,oracle:10,gap:5,net:0,arrival:0,maxArrival:0};
 const b={value:12,oracle:14,gap:2,net:2,arrival:0.05,maxArrival:0.05};
 const d=I.deltas(a,b);assert.equal(d.deltaNA,7);assert.equal(d.deltaOracle,4);assert.equal(d.gapReduction,3);assert.equal(d.residual,0);
 assert.equal(I.deltas(b,a).gapReduction,-3);
});
test("rescue is charged separately, not treated as free water",()=>{
 const s=E.create("cedar","plain");E.startTaghaza(s,10,2);
 assert.equal(s.phase,"taghaza-short");
 const p=I.pairs(s)[0];assert.equal(p.type,"rescue");assert.equal(p.cost,3);
 const t=A.legal(s,true).find(x=>x.id===p.hi).apply();
 assert.equal(t.cash,s.cash-3+14);assert.equal(t.funding,s.funding+14);
});
test("replay cannot separate absent late and missed by hidden event",()=>{
 const ws=["cedar","copper"].map(seed=>{const s=E.create(seed,"plain");E.startTaghaza(s,12,2);E.depart(s,{guide:true,letter:true,water:10,rest:false});return s;});
 assert.equal(JSON.stringify(A.observation(ws[0])),JSON.stringify(A.observation(ws[1])));
 const solve=B.beliefSolver(),q=I.forced(ws,"wait",solve,R.solver());
 assert.equal(q.rows.length,2);assert.ok(q.oracle>=q.value);
 assert.equal(q.rows.reduce((n,x)=>n+A.utility(x),0)/2,q.value);
});
test("purchases() respects explicit rootSeeds without leaking insure-000..031 and gifts() handles joint interactions",()=>{
 const custom=["cedar","copper"],s=I.sample(custom,2),best=R.solver();
 const p=I.purchases(s.beliefs,best,custom);
 const setupRows=p.rows.filter(r=>r.phase==="setup");
 assert.equal(setupRows.length,3);
 assert.ok(setupRows.every(r=>r.n===2&&r.base.rows.every(x=>custom.includes(x.seed))));
 const audit=B.beliefAudit(s.beliefs.slice(0,4),best),g=I.gifts(audit.records);
 assert.ok(g.length>0);
 assert.ok(g.every(r=>Math.abs(r.residual)<=1e-8));
});
