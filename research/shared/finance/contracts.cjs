"use strict";
// FIN-R01–05: synthetic contractual accounting, not a historical calibration.
const arms=["self","advance","loan","equity","receivable"];
const projects=[{id:"none",cost:0,units:0},{id:"small",cost:12,units:1},{id:"large",cost:18,units:2}];
const inputs=(C,price,p)=>{if(!Number.isInteger(C)||C<0||C>24||![6,12,20].includes(price)||![.55,.8,.95].includes(p))throw Error("Unregistered input");};
function feasible(C,arm,project,consent=true){
 if(!arms.includes(arm)||!projects.includes(project))throw Error("Unknown choice");
 if(project.id==="none")return true;
 if(arm==="equity"&&!consent&&project.id==="large")return false;
 return C+(arm==="self"?0:8)>=project.cost;
}
function settle(C,price,arm,project,success,consent=true){
 if(!Number.isInteger(C)||C<0||C>24||![6,12,20].includes(price)||typeof success!=="boolean"||!feasible(C,arm,project,consent))throw Error("Illegal project");
 const cash={merchant:C,financier:40,market:1000,service:0},ledger=[],claims={old:8,loan:0,delivery:0,refund:0},goods={merchant:0,financier:0,market:0};let produced=0;
 function pay(from,to,n,label){if(!Number.isFinite(n)||n<0||cash[from]<n-1e-9)throw Error("Unfunded transfer "+label);cash[from]-=n;cash[to]+=n;ledger.push({from,to,n,label});}
 function deliver(to,n){if(n>goods.merchant)throw Error("Goods unavailable");goods.merchant-=n;goods[to]+=n;}
 if(project.id!=="none"){
  if(arm==="receivable"){pay("financier","merchant",8,"collect old receivable");claims.old=0;}
  if(arm==="advance"){pay("financier","merchant",8,"buyer advance");claims.delivery=1;}
  if(arm==="loan"){pay("financier","merchant",8,"loan principal");claims.loan=10;}
  if(arm==="equity")pay("financier","merchant",8,"equity capital");
  pay("merchant","service",project.cost,"expedition expenditure");
  produced=success?project.units:0;goods.merchant=produced;
  if(claims.delivery&&produced){deliver("financier",1);claims.delivery=0;}
  if(goods.merchant){const n=goods.merchant;deliver("market",n);pay("market","merchant",n*price,"spot sale");}
  // Equity's specified distributable surplus is calculated before unrelated receivable collection.
  if(arm==="equity")pay("merchant","financier",Math.max(0,cash.merchant-C)/2,"equity distribution");
 }
 if(claims.old){pay("financier","merchant",claims.old,"terminal old claim collection");claims.old=0;}
 if(claims.delivery){claims.delivery=0;claims.refund=8;}
 if(claims.loan){const n=Math.min(cash.merchant,claims.loan);pay("merchant","financier",n,"loan recovery");claims.loan-=n;}
 if(claims.refund){const n=Math.min(cash.merchant,claims.refund);pay("merchant","financier",n,"advance refund");claims.refund-=n;}
 const liability=claims.loan+claims.refund,wealthM=cash.merchant+goods.merchant*price-liability,wealthF=cash.financier+goods.financier*price+liability;
 const result={cash,claims,goods,ledger,produced,liability,merchant:wealthM-(C+8),financier:wealthF-32,total:wealthM+wealthF-(C+40),merchantLiquid:cash.merchant,financierLiquid:cash.financier,unpaid:liability,success:project.id!=="none"&&success,action:project.id};
 if(Object.values(cash).some(n=>n< -1e-9)||Math.abs(Object.values(cash).reduce((a,b)=>a+b,0)-(C+1040))>1e-9||Object.values(goods).reduce((a,b)=>a+b,0)!==produced||Math.abs(result.total-(produced*price-project.cost))>1e-9||Math.abs(result.total-result.merchant-result.financier)>1e-9)throw Error("Conservation failure");
 return result;
}
function optimize(C,price,p,arm,consent=true){
 inputs(C,price,p);
 const choices=projects.filter(a=>feasible(C,arm,a,consent)).map(a=>{
  const win=settle(C,price,arm,a,true,consent),lose=settle(C,price,arm,a,false,consent);
  const e=k=>p*win[k]+(1-p)*lose[k];
  return {action:a.id,merchant:e("merchant"),financier:e("financier"),total:e("total"),merchantLiquid:e("merchantLiquid"),financierLiquid:e("financierLiquid"),unpaid:e("unpaid"),success:a.id==="none"?0:p,win,lose};
 });
 const selected=choices.reduce((a,b)=>b.merchant>a.merchant+1e-9?b:a);
 return {feasible:choices.map(x=>x.action),choices,selected};
}
function evaluate(){
 const cells=[];
 for(let C=0;C<=24;C+=2)for(const price of [6,12,20])for(const p of [.55,.8,.95]){
  const rows=Object.fromEntries(arms.map(arm=>[arm,optimize(C,price,p,arm)])),base=rows.self.selected;
  const veto=optimize(C,price,p,"equity",false);
  for(const arm of arms){const x=rows[arm].selected;x.deltaMerchant=x.merchant-base.merchant;x.deltaFinancier=x.financier-base.financier;x.mutual=x.deltaMerchant>=-1e-9&&x.deltaFinancier>=-1e-9;x.strictMutual=x.mutual&&(x.deltaMerchant>1e-9||x.deltaFinancier>1e-9);}
  cells.push({C,price,p,rows,veto});
 }
 const summary=Object.fromEntries(arms.map(arm=>{
  const r=cells.map(c=>c.rows[arm].selected),count=f=>r.filter(f).length,mean=k=>r.reduce((s,x)=>s+x[k],0)/r.length;
  return [arm,{none:count(x=>x.action==="none"),small:count(x=>x.action==="small"),large:count(x=>x.action==="large"),gain:count(x=>x.deltaMerchant>1e-9),loss:count(x=>x.deltaMerchant< -1e-9),mutual:count(x=>x.strictMutual),financierLoss:count(x=>x.deltaFinancier< -1e-9),unpaid:count(x=>x.unpaid>1e-9),meanMerchant:mean("merchant"),meanFinancier:mean("financier"),meanTotal:mean("total")}];
 }));
 return {cells,summary,projectReversals:cells.filter(c=>new Set(arms.map(a=>c.rows[a].selected.action)).size>1).length,vetoChanges:cells.filter(c=>c.veto.selected.action!==c.rows.equity.selected.action).length,noStrictMutual:cells.filter(c=>!arms.slice(1).some(a=>c.rows[a].selected.strictMutual)).length};
}
module.exports={arms,projects,feasible,settle,optimize,evaluate};
