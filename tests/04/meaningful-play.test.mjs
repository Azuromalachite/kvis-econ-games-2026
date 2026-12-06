import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import vm from "node:vm";
const require=createRequire(import.meta.url),R=require("../../research/04/playability/meaningful-play.cjs"),factory=require("../../research/04/current-atlas/model.js");
function setup(){const window={};vm.runInNewContext(readFileSync(new URL("../../projects/04/campaign.js",import.meta.url),"utf8"),{window});const E=window.KVIS04;return {E,A:factory(E)};}
test("all named history pairs reconcile; automatic actions excluded",()=>{
 const {E,A}=setup(),q=R.audit(E,A);
 let pairs=0,core=0,forced=0,commit=0;
 for(const {phases} of q.results)for(const c of Object.values(phases)){
  assert.equal(c.nodes,c.singletons+c.multi+c.forced);
  assert.equal(c.pairs,Object.values(c.preview).reduce((a,b)=>a+b,0));
  for(const r of Object.values(c.rule)){
   assert.ok(r.core<=r.full&&r.full<=c.pairs&&r.arrival<=r.core);
   assert.equal(r.core,Object.values(r.cross).reduce((a,b)=>a+b.core,0));
   assert.equal(c.pairs,Object.values(r.cross).reduce((a,b)=>a+b.core+b.same,0));
  }
  pairs+=c.pairs;core+=c.anyCore;forced+=c.forced;commit+=c.commitment.pairs;
 }
 assert.equal(pairs,8860);assert.equal(core,8544);assert.equal(forced,816);assert.equal(commit,1626);
 assert.equal(q.results.every(x=>(x.phases.missed?.pairs??0)===0),true);
 assert.equal(JSON.stringify(q),JSON.stringify(R.audit(E,A)));
});
test("matched previews omit future outcomes and parent remains immutable",()=>{
 const {E,A}=setup(),s=A.root("cedar"),before=JSON.stringify(s),a=A.legal(s,true);
 assert.equal(a.length,7);
 assert.deepEqual(R.preview(E,s,a[0]),R.preview(E,{...s,seed:"flint"},a[0]));
 for(const x of a)for(const rule of R.RULES)assert.ok(["walata","halt","cache"].includes(R.roll(A,x.apply(),rule).kind));
 assert.equal(JSON.stringify(s),before);
 const r=E.practice(4),m=A.legal(r,false).find(x=>x.id.startsWith("onward:"));
 assert.ok(m);assert.throws(()=>R.roll(A,m.apply(),"safety"),/onward/);
});
test("visible differences can converge; witness is deterministic",()=>{
 const {E,A}=setup(),w=R.audit(E,A,["cedar"]).witnesses.differentPreviewSameCore;
 assert.notDeepEqual(w.previews[0],w.previews[1]);assert.deepEqual(w.outcomes[0],w.outcomes[1]);
});
