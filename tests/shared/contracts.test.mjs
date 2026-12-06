import {createRequire} from "node:module";
import test from "node:test";
import assert from "node:assert/strict";
const require=createRequire(import.meta.url);
const F=require("../../research/shared/finance/contracts.cjs");
const {arms,projects,feasible,settle,optimize,evaluate}=F;
const [none,small,large]=projects;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9);
test("equal opening wealth and no-draw baseline",()=>{
 for(const arm of arms){const x=settle(10,20,arm,none,false);assert.equal(x.merchant,0);assert.equal(x.financier,0);assert.equal(x.cash.merchant,18);assert.equal(x.ledger.length,1);}
});
test("liquidity permits same project but different obligations",()=>{
 assert.equal(feasible(10,"self",large),false);
 for(const arm of arms.slice(1))assert.equal(feasible(10,arm,large),true);
 assert.throws(()=>settle(10,20,"self",large,true),/Illegal project/);
 const a=settle(10,20,"advance",large,true),l=settle(10,20,"loan",large,true),e=settle(10,20,"equity",large,true),c=settle(10,20,"receivable",large,true);
 assert.equal(a.goods.financier,1);assert.equal(a.goods.market,1);
 assert.equal(l.goods.market,2);assert.equal(l.claims.loan,0);
 assert.equal(c.financier,0);
 for(const x of [a,l,e,c])assert.equal(x.total,22);
});
test("failure, mirrored unpaid claims and no free liquidity",()=>{
 const l=settle(10,20,"loan",large,false);
 assert.equal(l.cash.merchant,0);assert.equal(l.claims.loan,2);assert.equal(l.unpaid,2);
 assert.equal(l.merchant,-20);assert.equal(l.financier,2);assert.equal(l.total,-18);
 const a=settle(10,20,"advance",large,false);
 assert.equal(a.claims.refund,0);assert.equal(a.merchant,-18);assert.equal(a.financier,0);
 const c=settle(10,20,"receivable",large,false);assert.equal(c.merchant,-18);assert.equal(c.financier,0);assert.equal(c.cash.merchant,0);
});
test("consent changes menu, not physical payoff",()=>{
 assert.equal(feasible(10,"equity",large,false),false);
 assert.throws(()=>settle(10,20,"equity",large,true,false),/Illegal project/);
 assert.equal(JSON.stringify(settle(10,20,"equity",small,true,false)),JSON.stringify(settle(10,20,"equity",small,true,true)));
});
test("fixed hand-checkable regime and counterparty returns",()=>{
 const expected={self:[0,0],advance:[4.4,9.6],loan:[12,2],equity:[10,4],receivable:[14,0]};
 for(const arm of arms){const r=optimize(10,20,.8,arm).selected;near(r.merchant,expected[arm][0]);near(r.financier,expected[arm][1]);assert.equal(r.action,arm==="self"?"none":"large");}
});
test("registered grid, balanced ledgers, refusal and regime contrasts",()=>{
 const q=evaluate();assert.equal(q.cells.length,117);assert.equal(q.projectReversals,65);assert.equal(q.vetoChanges,40);
 assert.equal(q.summary.equity.financierLoss,53);assert.equal(q.summary.receivable.mutual,26);
 for(const c of q.cells)for(const a of arms)for(const x of c.rows[a].choices)for(const o of [x.win,x.lose]){
  near(Object.values(o.cash).reduce((n,v)=>n+v,0),c.C+1040);
  near(o.total,o.merchant+o.financier);
  near(o.total,o.produced*c.price-projects.find(p=>p.id===x.action).cost);
  assert.ok(Object.values(o.cash).every(v=>v>=0));assert.ok(o.liability>=0);
 }
});
