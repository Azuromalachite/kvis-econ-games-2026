import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {runInNewContext} from "node:vm";
import assert from "node:assert/strict";
import test from "node:test";
const require=createRequire(import.meta.url);
const w={};
runInNewContext(readFileSync(new URL("../../projects/04/campaign.js",import.meta.url),"utf8"),{window:w});
const E=w.KVIS04;
const A=require("../../research/04/current-atlas/model.js")(E);
const P=require("../../research/04/current-atlas/policies.js")(A);
test("all 16 packing proposals use current engine and preserve parent",()=>{
  const root=A.root("cedar"),before=JSON.stringify(root),a=A.proposals(root);
  assert.equal(a.length,16);assert.equal(a.filter(x=>!x.issues.length).length,7);
  for(const x of a){const p=x.params;assert.equal(x.issues.join(),E.act1Plan(p.reserve,p.kit,p.forage).issues.join());
    if(x.apply)assert.equal(x.apply().phase,"taghaza");}
  assert.equal(JSON.stringify(root),before);
});
test("late and missed are indistinguishable at night five; automatic on-time is distinct",()=>{
  const s=E.create("cedar","plain",false,false);
  assert.ok(E.startTaghaza(s,12,2));
  assert.equal(E.depart(s,{guide:true,letter:true,water:10,rest:false}).issues.length,0);
  const t=JSON.parse(JSON.stringify(s));t.event="missed";
  assert.equal(JSON.stringify(A.observation(s)),JSON.stringify(A.observation(t)));
  assert.equal(JSON.stringify(A.choices(s)),JSON.stringify(A.choices(t)));
  assert.ok(!JSON.stringify(A.observation(s)).includes("cedar"));
  const u=JSON.parse(JSON.stringify(s));u.event="on-time";
  assert.equal(A.choices(u)[0].id,"arrive");assert.equal(A.choices(u)[0].forced,true);
});
test("current fixed-seed trees retain all terminal accounting and immutable parents",()=>{
  const expected={cedar:[3531,19866,1583],flint:[3024,6496,1482],copper:[5562,30149,2351]};
  for(const seed of E.seeds){let n=0,b=0,t=0;
    A.walk(seed,(s,path,actions,o)=>{
      n++;b+=actions.filter(a=>a.issues.length).length;
      const snapshot=JSON.stringify(s);
      for(const a of actions)if(a.apply){a.apply();assert.equal(JSON.stringify(s),snapshot);}
      if(o){assert.notEqual(o.kind,"dead-end");t++;
        assert.equal(o.net,o.cash-s.funding);assert.equal(o.available,o.cash-o.reserve);
        assert.equal(o.delivered,o.arrival?s.salt:0);}
    });
    assert.deepEqual([n,b,t],expected[seed]);
  }
});
test("no fictional halt closure; dead end and blocked proposals remain explicit",()=>{
  const s=E.create("cedar","plain");E.startTaghaza(s,12,2);s.cash=0;
  assert.equal(A.legal(s).length,0);assert.ok(!A.proposals(s).some(a=>a.id==="close"));
  assert.equal(A.utility({kind:"dead-end"}),-200);
});
test("disjoint lists and policy bounds on named structural checks",()=>{
  assert.equal(P.trainSeeds.length,32);assert.equal(P.testSeeds.length,64);
  assert.equal(new Set([...P.trainSeeds,...P.testSeeds]).size,96);
  for(const seed of E.seeds){
    const o=A.oracle(seed);
    for(const kind of ["safety","liquidity","cargo"]){
      const p=A.play(seed,(obs,actions)=>A.heuristic(kind,obs,actions));
      assert.ok(A.utility(p.outcome)<=A.utility(o.outcome));
    }
  }
});
test("training history policy is deterministic and has no seed at setup",()=>{
  const seeds=["cedar","flint","copper"],a=A.train(seeds),b=A.train(seeds);
  assert.equal(JSON.stringify([...a.map]),JSON.stringify([...b.map]));
  const first=A.observation(A.root("cedar"));
  assert.equal(JSON.stringify(first),'{"phase":"setup"}');
  assert.equal(a.policy(first,[],JSON.stringify(first)),b.policy(first,[],JSON.stringify(first)));
});
test("emergency apply() and terminal end() clone state freshly on every invocation",()=>{
  const s=E.create("cedar","trade");assert.ok(E.startTaghaza(s,10,2));assert.equal(s.phase,"taghaza-short");
  const em=A.proposals(s).find(x=>x.id==="emergency");
  const a1=em.apply(),a2=em.apply();
  assert.notEqual(a1,a2);a1.cash=999;assert.notEqual(a2.cash,999);
  const w=E.practice(4);const loc=A.proposals(w).find(x=>x.id==="local:2");
  const t1=loc.apply();t1.days.push({stage:"mutated",water:0,vigor:0});
  assert.notEqual(t1.days.length,w.days.length);
});
test("named-seed oracles match README 18/16/6 local net cash and P.evaluate()/summarize() satisfy bounds",()=>{
  const expectedNet={cedar:18,flint:16,copper:6};
  for(const seed of E.seeds){
    const o=A.oracle(seed);
    assert.equal(o.outcome.net,expectedNet[seed]);
    assert.equal(o.outcome.delivered,2);
  }
  const ev=P.evaluate();
  assert.equal(ev.results.length,5);
  assert.equal(ev.policyEntries,17);
  const byPolicy=Object.fromEntries(ev.results.map(r=>[r.policy,r]));
  assert.equal(byPolicy.safety.arrivals,37);
  assert.equal(byPolicy.trained.arrivals,55);
  assert.equal(byPolicy.oracle.arrivals,60);
  assert.equal(byPolicy.oracle.oracleGap,0);
});

test("PLAY-R12B distinguishes terminal outcome sets, conditional arrival and delayed branching",()=>{
  const R=require("../../research/04/playability/opportunity-audit.cjs");
  const close=R.terminal({kind:"halt",arrival:0,delivered:0,sold:0,unsold:1,net:-80,reserve:0,days:60,attempts:1});
  const arrive=R.terminal({kind:"walata",arrival:1,delivered:1,sold:1,unsold:0,net:-5,reserve:0,days:65,attempts:2});
  const other=R.terminal({kind:"walata",arrival:1,delivered:1,sold:1,unsold:0,net:3,reserve:0,days:70,attempts:2});
  const branch=R.combine({phase:"returned"},[{id:"close",p:close},{id:"depart:1:1:10:0",p:arrive}]);
  const delayed=R.combine({phase:"meeting"},[{id:"retreat",p:branch}]);
  assert.equal(delayed.next,2);assert.equal(delayed.steps,1);assert.equal(delayed.retry,true);
  assert.equal(delayed.arrivalNet,-5);assert.equal(delayed.arrivalDays,65);
  assert.equal(close.arrivalNet,null);assert.equal(close.next,0);assert.equal(close.steps,null);
  assert.equal(R.relation(close,branch),"B-strict-superset");
  assert.equal(R.relation(branch,close),"A-strict-superset");
  assert.equal(R.relation(branch,delayed),"equal");
  assert.equal(R.relation(close,arrive),"disjoint");
  const union=R.combine({phase:"meeting"},[{id:"a",p:arrive},{id:"b",p:other},{id:"duplicate",p:arrive}]);
  assert.equal(union.ends.size,2);assert.equal(union.next,3);
  assert.equal(union.arrivalNet,3);assert.equal(union.arrivalDays,65);
  assert.equal(R.relation(union,branch),"overlap");
  assert.equal(branch.ends.size,2);assert.equal(arrive.ends.size,1);
  assert.throws(()=>R.combine({phase:"halt"},[]));
});
test("PLAY-R12B named opportunities match retained tree and paired denominator results",()=>{
  const R=require("../../research/04/playability/opportunity-audit.cjs");
  const receipt=JSON.parse(readFileSync(new URL("../../research/04/playability/opportunity-results.json",import.meta.url),"utf8"));
  const result=R.audit(A,E.seeds);
  assert.deepEqual(result,receipt.named);
  assert.equal(result.rows.reduce((n,r)=>n+r.nodes,0),12117);
  assert.equal(result.contrasts["halt:water-8-to-10"].pairs,252);
  assert.deepEqual(result.contrasts["halt:water-8-to-10"].arrival,{gain:8,tie:239,loss:5,na:0});
  assert.equal(result.contrasts["returned:water-8-to-10"].arrival.gain,640);
  assert.equal(result.contrasts["returned:add-rest"].arrival.gain,0);
  for(const row of Object.values(result.contrasts)){
    assert.ok(row.pathPairs>=row.pairs);
    assert.equal(Object.values(row.arrivalNet).reduce((a,b)=>a+b,0),row.pairs);
  }
});
