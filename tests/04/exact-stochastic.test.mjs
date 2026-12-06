import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import test from "node:test";
import assert from "node:assert/strict";
const require=createRequire(import.meta.url);
const S=require("../../research/04/current-atlas/exact-stochastic.cjs")(readFileSync(new URL("../../projects/04/campaign.js",import.meta.url),"utf8"),require("../../research/04/current-atlas/model.js"));
const eq=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
test("integer product masses, exact marginals and independence",()=>{
 assert.equal(S.worlds.length,108);assert.equal(S.mass(S.worlds),64000);
 const m=f=>S.worlds.filter(f).reduce((n,w)=>n+w.mass,0);
 assert.equal(m(w=>w.demand==="weak"),19200);assert.equal(m(w=>w.heat),41600);
 assert.equal(m(w=>w.events[0]==="late"),41600);
 assert.equal(m(w=>w.events[1]==="on-time"),16000);
 assert.equal(m(w=>w.events[2]==="late"),32000);
 assert.equal(m(w=>w.heat&&w.events[0]==="late"&&w.events[1]==="missed"),6760);
 for(const w of S.worlds){assert.equal(S.I.profile(w.seed).demand,w.demand);assert.equal(S.I.profile(w.seed).heat,w.heat);eq(w.events,[1,2,3].map(i=>S.I.drawRendezvous(w.seed,i)));}
 assert.throws(()=>S.I.drawRendezvous(S.worlds[0].seed,4),/Unregistered ideal draw/);
});
test("native seed passthrough: full legal transitions and observations",()=>{
 for(const seed of ["cedar","flint","copper","stoch-parity-000","stoch-parity-001"]){
  function traverse(a,b){
   eq(a,b);eq(S.A.observation(a),S.original.observation(b));
   const aa=S.A.proposals(a),bb=S.original.proposals(b);
   eq(aa.map(({apply,...x})=>x),bb.map(({apply,...x})=>x));
   aa.forEach((x,i)=>{if(x.apply)traverse(x.apply(),bb[i].apply());});
  }
  traverse(S.A.root(seed),S.original.root(seed));
 }
});
test("attempt bound from maximum reachable initial halt cash",()=>eq(S.bound(),{maxCash:55,minSpend:15,maxAttempts:3,halts:252}));
test("absent first-party observation cannot reveal hidden event or next draw",()=>{
 const path=["kit:plain:1:0","salt:12:2","depart:1:1:8:0","retreat"];
 const go=(w,ids)=>ids.reduce((s,id)=>S.A.legal(s,true).find(a=>a.id===id).apply(),S.A.root(w.seed));
 const g=S.groups(S.worlds.map(w=>go(w,path.slice(0,-1))));
 for(const ws of g){
  assert.equal(S.mass(ws.filter(s=>s.event==="late"))*20,S.mass(ws)*13);
  const lists=S.menu(ws),i=lists[0].findIndex(a=>a.id==="retreat");
  const after=S.successors(ws,lists,i);assert.equal(after.length,1);
  assert.equal(S.mass(after[0]),S.mass(ws));
  const rr=S.menu(after[0]),j=rr[0].findIndex(a=>a.id==="depart:1:1:10:0");
  const next=S.successors(after[0],rr,j);
  const present=next.find(p=>S.A.observation(p[0]).meeting==="present");
  assert.equal(S.mass(present)*4,S.mass(ws));
 }
});
test("weighted Bellman value, replay, oracle and resource threshold",()=>{
 const q=S.evaluate(),base=q.rows[0];
 assert.equal(q.denominator,64000);assert.equal(base.ideal.utility,90.9875);
 assert.equal(base.ideal.arrival,.9125);assert.equal(base.ideal.fallbacks,0);
 assert.ok(q.oracleValue>=base.ideal.utility);
 assert.ok(q.rows.every(r=>r.regret>=-1e-9&&r.ideal.dead===0));
 for(const id of ["empirical-32","empirical-64a","empirical-64b"]){
  const r=q.rows.find(x=>x.id===id);
  assert.ok(r,id);assert.ok(Math.abs(r.regret)<1e-9,id+" ideal regret");
 }
 assert.equal(q.conditional.filter(x=>x.id==="meeting-short-water").length,2);
 for(const x of q.conditional.filter(x=>x.id==="meeting-short-water"))assert.ok(Math.abs(x.delta-42.7375)<1e-9);
});
