import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const root=new URL("../../",import.meta.url);
function setup(){
 const window={};const ctx=vm.createContext({window});
 for(const p of ["projects/04/campaign.js","research/04/art-direction/route-model.js"])vm.runInContext(readFileSync(new URL(p,root),"utf8"),ctx);
 return window.KVIS04;
}
const plain=x=>JSON.parse(JSON.stringify(x));
const plan={guide:true,letter:true,water:10,rest:false};
function go(K,run,action,expected){
 const before=run.days.slice();const result=action();assert.notEqual(result,false);assert.notEqual(typeof result,"string");assert.ok(!result?.issues?.length&&result?.ok!==false);
 const committed=JSON.stringify(run),segs=K.overworld.appended(before,run.days);
 assert.deepEqual(plain(segs.map(s=>[s.path,s.days,s.from,s.to])),expected);
 for(const s of segs.filter(s=>s.path))for(const pace of [.4,.6,.8]){
  const m=K.overworld.motion(s,pace);assert.equal(m.snapshot().position,s.from);
  const quarter=m.advance(s.days*pace/4);assert.ok(Math.abs(quarter.p-.25)<1e-8);assert.equal(m.snapshot().p,quarter.p);
  assert.equal(m.finishTraversal().position,s.to);assert.equal(m.advance(100).day,s.days);
  const auto=K.overworld.motion(s,pace);assert.equal(auto.advance(s.days*pace).position,s.to);
 }
 assert.equal(JSON.stringify(run),committed);
 return segs;
}
test("ordinary path includes stationary days and no invented movement",()=>{
 const K=setup(),r=K.create("flint","trade");assert.deepEqual(plain(K.overworld.segments(r.days).map(s=>[s.path,s.days])),[["north",25],[null,10]]);
 go(K,r,()=>K.startTaghaza(r,12,2),[["salt",10,25,35],[null,3,35,35]]);
 go(K,r,()=>K.depart(r,plan),[["approach",5,35,40]]);
 go(K,r,()=>K.wait(r),[[null,2,40,40],["final",2,40,42]]);assert.equal(r.phase,"walata");
});
test("heat stop, emergency continuation and cache retreat",()=>{
 const K=setup();for(const retreat of [false,true]){
  const r=K.create("cedar","trade");go(K,r,()=>K.startTaghaza(r,10,2),[["salt",6,25,31]]);
  if(retreat){go(K,r,()=>K.quitTaghaza(r),[["salt",3,31,28]]);assert.equal(r.phase,"taghaza-returned");}
  else{go(K,r,()=>K.buyEmergencyWater(r),[["salt",4,31,35],[null,3,35,35]]);assert.equal(r.phase,"halt");}
 }
});
test("missed party is stationary; retreat reverses path; retry has new rows",()=>{
 const K=setup(),r=K.create("copper","trade");K.startTaghaza(r,12,2);
 go(K,r,()=>K.depart(r,plan),[["approach",5,35,40]]);go(K,r,()=>K.wait(r),[[null,2,40,40]]);assert.equal(r.phase,"missed");
 go(K,r,()=>K.retreat(r),[["approach",3,40,35]]);
 go(K,r,()=>K.depart(r,{...plan,rest:true}),[[null,1,35,35],["approach",5,35,40]]);
 go(K,r,()=>K.wait(r),[[null,2,40,40],["final",2,40,42]]);assert.equal(r.phase,"walata");
});
test("legal on-time retry omits wait; rejected two-slab retry adds no segment",()=>{
 const K=setup(),r=K.create("flint","trade"),light={...plan,water:8};
 K.startTaghaza(r,10,1);K.depart(r,light);K.retreat(r);
 go(K,r,()=>K.depart(r,{...light,rest:true}),[[null,1,35,35],["approach",5,35,40]]);
 assert.equal(r.event,"on-time");go(K,r,()=>K.arrive(r),[["final",2,40,42]]);
 const heavy=K.create("flint","trade");K.startTaghaza(heavy,12,2);K.depart(heavy,plan);K.retreat(heavy);
 const before=heavy.days.slice(),state=JSON.stringify(heavy);assert.ok(K.depart(heavy,{...plan,rest:true}).issues.length);assert.equal(K.overworld.appended(before,heavy.days).length,0);assert.equal(JSON.stringify(heavy),state);
});
test("unknown stages, changed prefix and invalid movement rejected",()=>{
 const K=setup(),O=K.overworld,r=K.create("cedar","trade"),original=JSON.stringify(r);
 assert.throws(()=>O.project([{stage:"imagined onward"}]));assert.throws(()=>O.project([{stage:"Waiting for the water party"}]));
 assert.throws(()=>O.appended([{stage:"wrong"}],r.days));assert.throws(()=>O.motion({path:"north",days:0,from:0,to:25}));
 const x=O.segments(r.days.map(d=>({stage:d.stage,get water(){throw Error("hidden");},get vigor(){throw Error("hidden");}})));
 assert.equal(x.length,2);assert.equal(JSON.stringify(r),original);
});
