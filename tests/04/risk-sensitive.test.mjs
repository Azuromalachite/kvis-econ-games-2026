import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {runInNewContext} from "node:vm";
import assert from "node:assert/strict";
import test from "node:test";
const require=createRequire(import.meta.url),w={};
runInNewContext(readFileSync(new URL("../../projects/04/campaign.js",import.meta.url),"utf8"),{window:w});
const A=require("../../research/04/current-atlas/model.js")(w.KVIS04),P=require("../../research/04/current-atlas/policies.js")(A),R=require("../../research/04/current-atlas/risk-sensitive.cjs")(A,P);
const o=(net,arrival=0)=>({kind:"settled",net,arrival});
const leaf=(...outcomes)=>({outcomes});
const act=(id,...children)=>({id,forced:false,children});
function brute(n){
 if(n.outcomes)return [n.outcomes];
 return n.actions.flatMap(a=>a.children.reduce((acc,c)=>acc.flatMap(x=>brute(c).map(y=>x.concat(y))),[[]]));
}
test("fractional lower tail, proxy accounting, and loss threshold",()=>{
 assert.equal(R.tail([-10,0,10],.5),-10/1.5);
 assert.equal(R.tail([-10,0,10],.1),-10);
 assert.equal(R.tail([-10,0,10],1),0);
 const c={kind:"hinge",lambda:0,t:-40,k:4};
 assert.equal(R.reward(o(-41),c),-45);assert.equal(R.reward(o(-40),c),-40);
 assert.equal(R.reward(o(-39),c),-39);
 assert.equal(R.reward({kind:"dead-end",net:null,arrival:0},{kind:"linear",lambda:100}),-200);
});
test("exact constrained frontier retains unsupported points and rejects dead ends",()=>{
 const t={h:"root",actions:[act("a",leaf(o(5),o(5))),act("b",leaf(o(2,1),o(2))),act("c",leaf(o(0,1),o(0,1))),act("d",leaf({kind:"dead-end",net:null,arrival:0},o(100,1)))]};
 assert.equal(JSON.stringify([...R.frontier(t)].map(([n,p])=>[n,p.score])),JSON.stringify([[0,10],[1,4],[2,0]]));
 assert.equal(R.policy(R.frontier(t).get(1)).map.get("root"),"b");
 // The middle point lies below the chord and cannot uniquely maximize a linear scalarization.
 for(const lambda of [0,4,5,6,100])assert.ok(R.policy(R.scalar(t,x=>x.kind==="dead-end"?-200:x.net+lambda*x.arrival,true)).map.get("root")!=="b");
});
test("frontier convolution agrees with independently enumerated policy outcomes",()=>{
 const left={h:"left",actions:[act("l0",leaf(o(6))),act("l1",leaf(o(2,1)))]};
 const right={h:"right",actions:[act("r0",leaf(o(10))),act("r1",leaf(o(1,1)))]};
 const t={h:"root",actions:[act("split",left,right),act("joint",leaf(o(4,1),o(4,1)))]};
 const expected=new Map();
 for(const outcomes of brute(t)){
  const k=outcomes.reduce((s,x)=>s+x.arrival,0),v=outcomes.reduce((s,x)=>s+x.net,0);
  expected.set(k,Math.max(v,expected.get(k)??-Infinity));
 }
 const actual=R.frontier(t);assert.equal(actual.size,expected.size);
 for(const [k,v] of expected)assert.equal(actual.get(k).score,v);
 assert.equal(actual.get(0).score,16);assert.equal(actual.get(1).score,12);assert.equal(actual.get(2).score,8);
});
test("precommitment CVaR optimizer agrees with brute outcome enumeration",()=>{
 const t={h:"root",actions:[act("risky",leaf(o(-20),o(100))),act("safe",leaf(o(5),o(5)))]};
 const tree={root:t,support:[-20,5,100]},c={kind:"cvar",lambda:0,alpha:.5,rho:1};
 const p=R.fit(tree,c);
 assert.equal(p.map.get("root"),"safe");assert.equal(p.score/2,5);
 assert.equal(p.score/2,Math.max(...brute(t).map(x=>R.objective(x,c))));
 assert.equal(R.fit(tree,{kind:"linear",lambda:0}).map.get("root"),"risky");
});
test("named worlds preserve common observations and reproduce scalar baseline",()=>{
 const seeds=["cedar","copper"],t=R.tree(seeds),p=R.fit(t,{kind:"linear",lambda:100}),ref=A.train(seeds);
 for(const s of seeds){
  const a=A.play(s,p.choose),b=A.play(s,ref.policy);
  assert.equal(JSON.stringify(a.path),JSON.stringify(b.path));assert.equal(JSON.stringify(a.outcome),JSON.stringify(b.outcome));
 }
 const ws=seeds.map(seed=>{let s=A.root(seed);for(const id of ["kit:plain:1:0","salt:12:2","depart:1:1:10:0"])s=A.legal(s,true).find(x=>x.id===id).apply();return s;});
 assert.equal(ws[0].event,"late");assert.equal(ws[1].event,"missed");
 assert.equal(JSON.stringify(A.observation(ws[0])),JSON.stringify(A.observation(ws[1])));
 const ids=ws.map(s=>A.legal(s,true).map(x=>x.id));assert.equal(JSON.stringify(ids[0]),JSON.stringify(ids[1]));
});
test("fresh lists are disjoint and fixed; summaries separate dead proxy and cash",()=>{
 assert.equal(new Set(Object.values(R.sets).flat()).size,224);
 assert.equal(R.sets.fresh[0],"risk2-000");assert.equal(R.sets.fresh.at(-1),"risk2-063");
 const s=R.stats([{outcome:{...o(10,1),delivered:1,days:1,attempts:1},path:[]},{outcome:{kind:"dead-end",net:null,arrival:0,delivered:0,days:1,attempts:1},path:[]}]);
 assert.equal(s.settled,1);assert.equal(s.dead,1);assert.equal(s.net,10);assert.equal(s.meanX,-95);assert.equal(s.tail10,-200);
});
