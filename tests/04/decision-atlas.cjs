"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,"../.."),window={};
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const context=vm.createContext({window});
vm.runInContext(read("research/04/act-1/campaign.js"),context);
vm.runInContext(read("research/04/decision-tree/model.js"),context);
function checkAtlas(window,act1){
 const A=window.SaltRoadDecisionAtlas,G=window.SaltRoad;
 function check(c,m){if(!c)throw Error(m);}
 const original=new Function(act1.match(/const cargo=\[[^\n]+\];/)[0]+"\n"+act1.match(/function evaluate\(reserve,goods\)\{[\s\S]*?\n\}/)[0]+"\nreturn {cargo,evaluate};")();
 for(const reserve of [false,true])for(let i=0;i<original.cargo.length;i++){
  const x=A.apprentice(reserve,i),y=original.evaluate(reserve,i);
  check(A.cargo[i][0]===original.cargo[i].label,"cargo label parity");
  check(x.mass===y.mass&&x.funds===y.funds&&x.issues.length===y.issues.length,"Act I parity");
 }
 const get=path=>{const f=A.follow(path);check(!f.missing,"missing path "+path.join("/"));return f.node;};
 const prefix=["cedar","independent","kit:1:0"];
 const c=get(prefix),p=get(["cedar","pledged","kit:1:0"]);
 check(p.s.cash-c.s.cash===G.contract.advance,"advance credited once");
 const zero=get([...prefix,"load:12:0"]);
 const pair=A.compare(zero);
 check(pair.other.blocked&&pair.other.node.issues.some(x=>x.includes("promised")),"zero-salt counterfactual");
 check(get([...prefix,"load:10:0","cache"]).kind==="terminal","safe return");
 const late=get([...prefix,"load:12:1","depart:1:1:8:0","wait"]);
 check(late.kind==="blocked"&&late.issues.length,"wait guard");
 const f=get([...prefix,"load:12:1","depart:1:1:10:0","wait"]);
 check(f.stage==="walata","late arrival");
 const limited=A.compare(get([...f.path,"mode:open","sale:1","local"]));
 check(limited.limited&&limited.actual.node.stage==="walata","comparison stops at contract decision");
 const stats={nodes:0,blocked:0,terminal:0,internal:0,maxDepth:0,deadEnds:0,byOutcome:{},byAgreement:{},honor:0,release:0,eligibleCounterfactuals:0};
 const stack=[A.root()];
 while(stack.length){
  const n=stack.pop();stats.nodes++;stats.maxDepth=Math.max(stats.maxDepth,n.path.length);
  check(stats.nodes<1000000,"unexpected growth or cycle");
  if(n.s){check(n.s.cash>=0&&n.s.water>=0&&n.s.vigor>=0&&n.s.vigor<=100,"negative or invalid state");}
  const before=JSON.stringify(n),cs=A.children(n);
  check(JSON.stringify(n)===before,"parent state mutated");
  check(new Set(cs.map(x=>x.id)).size===cs.length,"duplicate child ID");
  if(n.kind==="blocked"){
   stats.blocked++;check(n.issues.length>0&&cs.length===0,"blocked leaf without reason");continue;
  }
  if(n.kind==="terminal"){
   stats.terminal++;check(cs.length===0,"terminal leaf with continuation");const l=A.ledger(n);
   const outcome=n.result?.onward?"onward":n.s.phase==="walata"?"walata":n.s.phase;
   stats.byOutcome[outcome]=(stats.byOutcome[outcome]||0)+1;
   stats.byAgreement[n.deal]=(stats.byAgreement[n.deal]||0)+1;
   check(Number.isFinite(l.net)&&l.cash>=0&&l.salt>=0&&l.available>=0,"invalid terminal ledger");
   check(l.net===l.cash-n.s.funding-l.obligation,"net accounting");
   check(l.available===Math.max(0,l.cash-l.obligation-l.reserve),"available accounting");
   if(n.result){
    const r=n.result,expected=G.market(n.s,n.sold,n.result.onward?n.id:"shared",n.mode);
    check(r.cash===expected.cash&&r.revenue===expected.revenue&&r.unsold===expected.unsold,"market parity");
    check(r.sold+r.unsold===n.s.salt&&l.obligation===0,"settled inventory/obligation");
    if(r.onward)check(r.unsold>0&&r.cash>=r.reserve,"onward guard");
    if(n.mode==="honor")stats.honor++;
    if(n.mode==="release")stats.release++;
   }else check(l.obligation===(n.deal==="pledged"?G.contract.advance:0),"early refund");
   continue;
  }
  stats.internal++;
  if(!cs.some(x=>x.kind!=="blocked"))stats.deadEnds++;
  for(const c of cs)stack.push(c);
 }
 for(const type of ["onward","walata","returned","taghaza-returned"])check(stats.byOutcome[type]>0,"missing outcome "+type);
 check(stats.honor>0&&stats.release>0,"missing contract outcomes");
 check(stats.nodes===stats.blocked+stats.terminal+stats.internal,"partition");
 return stats;
}
console.log(JSON.stringify(checkAtlas(window,read("research/04/act-1/act-1.html.txt")),null,2));
