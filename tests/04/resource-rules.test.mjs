import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {runInNewContext} from "node:vm";
import assert from "node:assert/strict";
import test from "node:test";
const require=createRequire(import.meta.url),w={};
runInNewContext(readFileSync(new URL("../../projects/04/campaign.js",import.meta.url),"utf8"),{window:w});
const E=w.KVIS04,A=require("../../research/04/current-atlas/model.js")(E),P=require("../../research/04/current-atlas/policies.js")(A),R=require("../../research/04/current-atlas/resource-rules.cjs")(A,E,P);
test("cash perturbation preserves funding, event and parent; threshold opens a retry",()=>{
  const s=E.create("audit-044","plain",false,true);
  assert.ok(E.startTaghaza(s,12,2));
  assert.equal(E.depart(s,{guide:true,letter:true,water:10,rest:true}).issues.length,0);
  assert.equal(E.wait(s),null);assert.equal(s.phase,"missed");assert.ok(E.retreat(s));
  const before=JSON.stringify(s);assert.equal(s.cash,14);
  const t=R.perturb(s,"cash",5);assert.equal(t.cash,19);assert.equal(t.funding,s.funding);assert.equal(t.seed,s.seed);assert.equal(t.event,s.event);assert.equal(t.attempts,s.attempts);assert.equal(JSON.stringify(t.days),JSON.stringify(s.days));
  const best=R.solver(),a=best(s),b=best(t);
  assert.equal(a.value,-84);assert.equal(a.arrivalReachable,false);assert.equal(b.value,101);assert.equal(b.outcome.net,1);assert.equal(b.arrivalReachable,true);
  assert.equal(JSON.stringify(s),before);
});
test("water perturbation recomputes carried load and crosses the wait threshold",()=>{
  const s=E.create("cedar","plain");
  E.startTaghaza(s,12,2);E.depart(s,{guide:true,letter:true,water:8,rest:false});
  assert.equal(s.phase,"meeting");assert.equal(s.water,3);
  assert.ok(!A.legal(s,true).some(x=>x.id==="wait"));
  const t=R.perturb(s,"water",2);
  assert.equal(t.water,5);assert.equal(t.load,E.currentLoad(t));assert.equal(t.load,s.load+10);
  assert.ok(A.legal(t,true).some(x=>x.id==="wait"));assert.equal(s.water,3);
  assert.equal(R.perturb({...s,water:24},"water",1),null);
});
test("vigor eligibility and departure guard are preserved",()=>{
  const s=E.create("cedar","plain");E.startTaghaza(s,12,2);
  const t={...s,vigor:64},u=R.perturb(t,"vigor",1);
  assert.ok(!A.legal(t,true).some(x=>x.id==="depart:1:1:10:0"));
  assert.ok(A.legal(u,true).some(x=>x.id==="depart:1:1:10:0"));
  assert.equal(R.perturb({...s,vigor:100},"vigor",1),null);
});
test("memoized value and arrival existence agree with uncompressed recursion",()=>{
  function brute(s){
    if(s.phase==="terminal")return {value:A.utility(s.outcome),reach:!!s.outcome.arrival};
    const a=A.legal(s,true);if(!a.length)return {value:-200,reach:false};
    const q=a.map(x=>brute(x.apply()));return {value:Math.max(...q.map(x=>x.value)),reach:q.some(x=>x.reach)};
  }
  for(const seed of E.seeds){
    const s=E.create(seed,"plain");E.startTaghaza(s,12,2);
    for(const t of [s,R.perturb(s,"cash",5),R.perturb(s,"vigor",1)]){
      const a=R.solver()(t),b=brute(t);assert.equal(a.value,b.value);assert.equal(a.arrivalReachable,b.reach);
    }
  }
});
test("rule tree deterministic, legal fallback and no seed feature",()=>{
  const a=[{o:{phase:"returned",cash:0,seed:"a"},id:"close"},{o:{phase:"returned",cash:17,seed:"b"},id:"depart:1:1:10:0"}];
  const x=R.fitRules(a);assert.equal(x.trees.returned.field,"cash");assert.equal(x.trees.returned.cut,8.5);
  assert.equal(x.policy({phase:"returned",cash:17},[{id:"close"}]),null);
  assert.equal(x.policy({phase:"returned",cash:17},[{id:"depart:1:1:10:0"}]),"depart:1:1:10:0");
  assert.equal(JSON.stringify(x.trees),JSON.stringify(R.fitRules(a).trees));
  assert.equal(new Set([...P.trainSeeds,...P.testSeeds,...R.auditSeeds]).size,160);
});
test("audit rule replay preserves known #78 outcomes and exact action paths on both lists",()=>{
  const fitted=A.train(P.trainSeeds),rows=P.trainSeeds.flatMap(s=>R.trace(s,fitted.policy).visits),rules=R.fitRules(rows);
  assert.equal(rows.length,173);assert.equal(fitted.map.size,17);
  for(const [seeds,expected] of [[P.testSeeds,55],[R.auditSeeds,59]]){
    let arrivals=0;
    for(const s of seeds){
      const a=R.trace(s,fitted.policy),b=R.trace(s,rules.policy);
      assert.equal(JSON.stringify(a.path),JSON.stringify(b.path));
      assert.equal(JSON.stringify(a.outcome),JSON.stringify(b.outcome));
      assert.equal(b.fallbacks,0);arrivals+=b.outcome.arrival;
    }
    assert.equal(arrivals,expected);
  }
});
