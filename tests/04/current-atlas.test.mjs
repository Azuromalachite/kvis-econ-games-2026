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

test("XFER independent synthetic controls distinguish economic, path and duration effects",()=>{
  const X=require("../../research/04/strategy-phenotypes/audit.cjs");
  const row=(seed,net,arrival=1,days=60,path=["a"],extra={})=>({seed,path,outcome:{arrival,net,delivered:arrival,sold:arrival,unsold:0,reserve:0,days,...extra}});
  const a=[row("a",5),row("b",15)],cosmetic=[row("a",5,1,60,["cosmetic-a"]),row("b",15)];
  const c=X.contrasts(a,cosmetic);assert.equal(c.sameCore,2);assert.equal(c.samePath,1);
  const meanMatched=X.contrasts(a,[row("a",15),row("b",5)]);
  assert.equal(meanMatched.meanNet,0);assert.equal(meanMatched.sameCore,0);
  assert.deepEqual(meanMatched.net,{gain:1,tie:0,loss:1});
  const recovery=X.contrasts([row("a",5)],[row("a",5,1,68,["retreat","retry","a"],{attempts:2})]);
  assert.equal(recovery.sameCore,1);assert.equal(recovery.samePath,0);assert.equal(recovery.earlier.loss,1);
  const divergent=X.contrasts([row("a",5)],[row("a",-20,0)]);
  assert.equal(divergent.arrival.loss,1);assert.equal(divergent.sameCore,0);
  assert.throws(()=>X.contrasts(a,[row("b",5),row("a",15)]));
  assert.equal(X.distance([0,null,1,null,0,null,0],[1,1,1,1,0,1,0]),.25);
  assert.equal(X.distance([null,null,0,0,0,null,null],[1,1,0,0,0,1,1]),null);
  assert.equal(X.neighbor({pack:"kit:plain:1:0",water:8},{pack:"kit:plain:1:1",water:8},E),true);
  assert.equal(X.neighbor({pack:"kit:plain:1:0",water:8},{pack:"kit:heavy:1:0",water:8},E),false);
  assert.equal(X.neighbor({pack:"kit:plain:1:0",water:8},{pack:"kit:plain:1:1",water:10},E),false);
});
test("XFER exact scenario grouping refuses seed and partition leakage",()=>{
  const X=require("../../research/04/strategy-phenotypes/audit.cjs");
  // Hand-constructed atlas fixture, independent of the actual engine and clustering.
  const mock={root:seed=>({seed,phase:"setup"}),observation:s=>({phase:s.phase,value:s.value??null}),
    legal:s=>s.phase==="terminal"?[]:[{id:"a",apply:()=>({phase:"terminal",value:s.seed==="other"?2:1})}]};
  const engine={profile:s=>({heat:s==="leak"||s==="other",demand:"steady"}),drawRendezvous:s=>s==="leak"||s==="other"?"missed":"late"};
  const q=X.partition(mock,engine,["first","duplicate","other"]);
  assert.equal(q.groups.length,2);assert.equal(q.groups[0].members.length,2);
  assert.throws(()=>X.partition(mock,engine,["first","first"]));
  assert.throws(()=>X.partition(mock,engine,["first","leak"]));
});

test("XFER trajectory changes do not bridge missing water or stage boundaries",()=>{
  const T=require("../../research/04/strategy-phenotypes/trajectory.cjs");
  const d=T.deltaRows([{stage:"a",water:5,vigor:80},{stage:"a",water:4,vigor:79},{stage:"a",water:null,vigor:78},{stage:"a",water:8,vigor:80},{stage:"b",water:3,vigor:70},{stage:"b",water:2,vigor:69}]);
  assert.equal(d.days,6);assert.equal(d.known,5);assert.equal(d.waterPairs,2);assert.equal(d.waterDown,2);assert.equal(d.waterChange,-2);
  assert.equal(d.vigorPairs,4);assert.equal(d.vigorChange,-1);
  assert.throws(()=>T.deltaRows([{stage:"a",vigor:80}]));
});
test("XFER trajectory nesting and fixed-radius abstention have synthetic controls",()=>{
  const T=require("../../research/04/strategy-phenotypes/trajectory.cjs");
  const v=[0,.05,.2,.8].map(x=>Array(7).fill(x)),levels=T.nested(v);
  assert.deepEqual(levels.map(x=>x.groups.length),[2,3,3]);
  assert.deepEqual(levels[2].groups.map(x=>x.members),[[0,1],[2],[3]]);
  assert.equal(T.nearest(Array(7).fill(.1),[v[0]],.075).abstain,true);
  assert.equal(T.nearest(v[1],[v[0]],.075).abstain,false);
  assert.throws(()=>T.nearest(v[0],[],.075));
});
test("XFER trajectory actual engine replay preserves outcomes and rejects tampering",()=>{
  const T=require("../../research/04/strategy-phenotypes/trajectory.cjs");
  const X=require("../../research/04/strategy-phenotypes/audit.cjs");
  for(const seed of E.seeds)for(const p of X.policies(A,E).filter((_,i)=>i%63===0)){
    const r=X.run(A,E,seed,p),t=T.replay(A,r);
    assert.deepEqual(t.outcome,r.outcome);assert.equal(t.days,r.outcome.days);
    assert.ok(t.known<=t.days);assert.ok(t.waterDown<=t.waterPairs);
    assert.ok(t.minVigor>=0&&t.minVigor<=100);
    assert.throws(()=>T.replay(A,{...r,outcome:{...r.outcome,net:r.outcome.net+1}}));
  }
});

test("PLAY-R15/R16 moderator fixtures preserve exact ledger, recovery prefix and outcomes",()=>{
  const F=require("../../research/04/playability/learning-fixtures.cjs");
  const win={};
  for(const file of ["campaign.js","journey.js"])runInNewContext(readFileSync(new URL("../../projects/04/"+file,import.meta.url),"utf8"),{window:win});
  const J=win.KVIS04.journey;
  const rows=F.audit(A,J);
  assert.deepEqual(rows.map(r=>[r.name,r.outcome.kind,r.outcome.net,r.outcome.days,r.moving,r.stationary,r.outcome.attempts]),[
    ["ordinary","walata",-24,57,42,15,1],["cache","cache",-57,44,34,10,0],
    ["close","halt",-76,58,43,15,1],["retry","walata",-43,68,50,18,2]
  ]);
  assert.equal(rows[3].idealSeconds,20);
  assert.deepEqual(rows[2].steps.slice(0,5),rows[3].steps.slice(0,5));
  const retreat=rows[3].steps.find(s=>s.id==="retreat").segments[0];
  assert.deepEqual([retreat.leg,retreat.from,retreat.to,retreat.units],[2,1,0,3]);
  const cache=rows[1].steps.at(-1).segments[0];
  assert.deepEqual([cache.leg,cache.from,cache.to,cache.units],[1,.6,.3,3]);
  for(const r of rows)for(const s of r.steps)for(const x of s.segments){
    assert.equal(x.records.length,x.units);
    assert.equal(Object.hasOwn(x,"event"),false);
    assert.equal(Object.hasOwn(x,"seed"),false);
    if(x.stationary)assert.equal(x.from,x.to);
  }
  const original=F.FIXTURES[3];
  assert.throws(()=>F.replay(A,J,{...original,actions:original.actions.slice(0,-1)}),/Incomplete/);
  assert.throws(()=>F.replay(A,J,{...original,actions:["close"]}),/Illegal/);
  assert.throws(()=>F.replay(A,J,{...original,expected:["walata",0,68,50,2]}),/drift/);
});

test("XFER aligned support keeps absent values distinct from measured zero",()=>{
  const S=require("../../research/04/strategy-phenotypes/aligned.cjs");
  const a=S.aggregate([[[0,null]],[[1,.5]]]);
  assert.deepEqual(a,[[{coverage:1,value:.5},{coverage:.5,value:.5}]]);
  assert.equal(S.channelDistance({coverage:0,value:null},{coverage:1,value:0}),1);
  assert.equal(S.channelDistance({coverage:0,value:null},{coverage:0,value:null}),0);
  assert.equal(S.channelDistance({coverage:.5,value:0},{coverage:1,value:1}),1);
  const stages=S.stageVector([]);
  assert.deepEqual(stages[0],[0,0,0,...Array(10).fill(null)]);
  const events=[{v:[1,0,0,0,1,1,.125,.02,0,null,null]},{v:[0,0,.2,.2,.8,.7,.125,.02,1,.45,.4]}];
  const rv=S.recoveryVector(events);
  assert.equal(rv[0][2],1);assert.equal(rv[1][2],0);
  assert.equal(rv[0][11],null);assert.equal(rv[1][11],.45);
  assert.deepEqual(rv[2],[0,0,...Array(11).fill(null)]);
  assert.equal(S.stageSlot("depart:1:1:10:0","returned"),"retry");
  assert.equal(S.stageSlot("depart:1:1:10:0","halt"),"first-depart");
});
test("XFER adjusted Rand correspondence uses paired labels not group counts",()=>{
  const S=require("../../research/04/strategy-phenotypes/aligned.cjs");
  const a=S.compare([0,0,1,1],[5,5,8,8]);
  assert.equal(a.ari,1);assert.equal(a.both,2);
  const b=S.compare([0,0,1,1],[0,1,0,1]);
  assert.ok(Math.abs(b.ari+.5)<1e-12);assert.equal(b.both,0);
  const c=S.compare([0,1,2,3],[0,0,0,0]);
  assert.equal(c.ari,0);assert.equal(c.bGivenA,null);assert.equal(c.aGivenB,0);
  assert.throws(()=>S.compare([0,1],[0]));
});
test("XFER aligned replay identifies actual retreat/retry and closure, rejects tampering",()=>{
  const S=require("../../research/04/strategy-phenotypes/aligned.cjs");
  const X=require("../../research/04/strategy-phenotypes/audit.cjs");
  const T=require("../../research/04/strategy-phenotypes/trajectory.cjs");
  const ps=X.policies(A,E);
  let forced=0,chosen=0,retry=0,closed=0;
  for(const seed of E.seeds)for(const p of ps.slice(0,64)){
    const row=X.run(A,E,seed,p),q=S.replay(A,T,row);
    assert.equal(q.episodes.reduce((n,x)=>n+x.days,0),row.outcome.days);
    assert.equal(q.events.length,row.path.filter(x=>x==="retreat").length);
    assert.equal(q.events.filter(e=>e.retry).length,Math.max(0,row.outcome.attempts-1));
    for(const e of q.events){
      forced+=+e.forced;chosen+=+!e.forced;retry+=+e.retry;closed+=+!e.retry;
      if(e.retry){assert.ok(e.retryCash<0);assert.ok(e.retryDays===5||e.retryDays===6);}
      else {assert.equal(e.retryCash,null);assert.equal(e.retryVigor,null);assert.equal(e.v[9],null);}
    }
  }
  assert.ok(forced&&chosen&&retry&&closed);
  const row=X.run(A,E,"cedar",ps[0]);
  assert.throws(()=>S.replay(A,T,{...row,outcome:{...row.outcome,net:row.outcome.net+1}}));
});

test("XFER fresh-panel tree interning distinguishes ordered observations and rejects dead ends",()=>{
  const M=require("../../research/04/strategy-phenotypes/matched-events.cjs");
  const mock={root:seed=>({seed,phase:"setup"}),observation:s=>({phase:s.phase,value:s.value??null}),legal:s=>{
    if(s.phase==="terminal"||s.seed==="dead")return [];
    const actions=["a","b"].map((id,i)=>({id,apply:()=>({phase:"terminal",value:i+(s.seed==="changed"?1:0)})}));
    return s.seed==="reverse"?actions.reverse():actions;
  }};
  const map=new Map(),a=M.internTree(mock,"first",map),b=M.internTree(mock,"duplicate",map),c=M.internTree(mock,"changed",map),d=M.internTree(mock,"reverse",map);
  assert.equal(a.nodes,3);assert.equal(a.id,b.id);
  assert.notEqual(a.id,c.id);assert.notEqual(a.id,d.id);
  assert.equal(c.nodes,a.nodes);assert.throws(()=>M.internTree(mock,"dead",map));
});
test("XFER exact realized events retain rest, meeting and phase, but not resource parameters",()=>{
  const M=require("../../research/04/strategy-phenotypes/matched-events.cjs");
  const d=(stage,water,vigor)=>({stage,water,vigor});
  const e={kind:"depart",from:"halt",to:"meeting",meeting:"absent",forced:null,cash:30,salt:1,days:[d("crossing",4,90),d("crossing",3,89)]};
  const f={...e,cash:25,salt:2,days:[d("crossing",6,87),d("crossing",5,86)]};
  assert.equal(M.signature([e]),M.signature([f]));
  const rest={...f,days:[d("Rest at Tisarahla",null,99),...f.days]};
  assert.notEqual(M.signature([e]),M.signature([rest]));
  assert.equal(M.signature([e],true),M.signature([rest],true));
  assert.notEqual(M.signature([e],true),M.signature([{...f,meeting:"present"}],true));
  assert.notEqual(M.signature([e],true),M.signature([{...f,to:"walata"}],true));
  assert.notEqual(M.signature([e],true),M.signature([{...f,days:[d("different",6,87),f.days[1]]}],true));
  assert.equal(M.category("depart:1:1:8:0"),M.category("depart:1:1:10:1"));
  assert.equal(M.category("local:1"),M.category("local:2"));
  const a={seed:"a",episodes:[e],strict:M.signature([e]),route:M.signature([e],true)},b={seed:"a",episodes:[rest],strict:M.signature([rest]),route:M.signature([rest],true)};
  const q=M.compareResources(a,b,true);
  assert.deepEqual(q.channels.water,{cells:2,sum:4,abs:4,max:2});
  assert.deepEqual(q.channels.cash,{cells:1,sum:-5,abs:5,max:5});
  assert.deepEqual(q.channels.vigor,{cells:2,sum:-6,abs:6,max:3});
  assert.throws(()=>M.compareResources(a,b,false));
  assert.throws(()=>M.compareResources(a,{...b,seed:"other"},true));
});
test("XFER channel differences retain measured zero and equal pair weighting",()=>{
  const M=require("../../research/04/strategy-phenotypes/matched-events.cjs");
  const a=M.cellStats();
  M.cell(a,null,5);M.cell(a,0,2);M.cell(a,5,null);M.cell(a,3,1);
  assert.deepEqual(a,{cells:2,sum:0,abs:4,max:2});
  const m=M.metric();M.addMetric(m,a);
  const b=M.cellStats();M.cell(b,0,4);M.addMetric(m,b);M.addMetric(m,M.cellStats());
  assert.equal(m.pairs,2);assert.equal(m.cells,3);assert.equal(m.signed,4);assert.equal(m.absolute,6);assert.equal(m.nonzero,2);assert.equal(m.max,4);
});
test("XFER matched-event replay preserves real outcomes, detects tampering and matches identical policies",()=>{
  const M=require("../../research/04/strategy-phenotypes/matched-events.cjs");
  const X=require("../../research/04/strategy-phenotypes/audit.cjs");
  const ps=X.policies(A,E);
  for(const seed of E.seeds)for(const p of ps.filter((_,i)=>i%63===0)){
    const row=X.run(A,E,seed,p),a=M.replay(A,row),b=M.replay(A,row);
    assert.deepEqual(a,b);assert.deepEqual(a.outcome,row.outcome);
    assert.equal(a.episodes.reduce((n,x)=>n+x.days.length,0),row.outcome.days);
    assert.equal(M.compareResources(a,b).channels.vigor.max,0);
    assert.throws(()=>M.replay(A,{...row,outcome:{...row.outcome,net:row.outcome.net+1}}));
  }
});
