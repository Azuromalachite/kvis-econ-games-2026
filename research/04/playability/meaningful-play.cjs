/* PLAY-R19: matched-history choice contrasts, not a player model. */
"use strict";
const RULES=Object.freeze(["safety","liquidity","cargo"]);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const core=o=>[o.arrival,o.net,o.delivered];
const full=o=>[...core(o),o.days,o.attempts];
const terminalMenu=o=>[o.kind,o.cash,o.delivered,o.sold,o.unsold,o.reserve,o.available];
function preview(E,s,a){
 const p=a.params;
 switch(s.phase){
 case "setup":{const q=E.act1Plan(p.reserve,p.kit,p.forage);return [q.mass,q.funds,q.projectedVigor];}
 case "taghaza":{const q=E.saltPlan(s,p.water,p.salt);return [q.mass,q.cash,p.water,p.salt];}
 case "halt":case "returned":{
  if(a.id==="close")return null;
  const q=E.agreement(s,p);return [q.mass,q.cash,Math.min(100,s.vigor+(p.rest?12:0)),p.water];
 }
 case "meeting":return a.id==="wait"?[s.water-2,2]:a.id==="retreat"?[s.water-3,3]:null;
 case "walata":{const m=E.market(s,p.sold,p.route||"shared");return [m.revenue,m.unsold,m.cash];}
 default:return null;
 }
}
function roll(A,s,rule){
 let n=0;
 while(s.phase!=="terminal"){
  if(++n>180)throw Error("Unexpected continuation length");
  const options=A.legal(s,true);
  if(!options.length)throw Error("Dead-end continuation");
  const id=options[0].forced?options[0].id:A.heuristic(rule,A.observation(s),A.choices(s,true));
  const a=options.find(x=>x.id===id);
  if(!a)throw Error("Illegal continuation "+id);
  s=a.apply();
 }
 if(s.outcome.kind==="onward")throw Error("Unexpected onward simulation");
 return s.outcome;
}
function counts(){return {nodes:0,singletons:0,forced:0,multi:0,pairs:0,preview:{different:0,equal:0,unclassified:0},anyCore:0,rule:Object.fromEntries(RULES.map(r=>[r,{core:0,full:0,arrival:0,netGapSum:0,netGapMax:0,cross:Object.fromEntries(["different","equal","unclassified"].map(k=>[k,{core:0,same:0}]))}])),commitment:{nodes:0,pairs:0,different:0}};}
function audit(E,A,seeds=E.seeds){
 const results=[],witnesses={};
 for(const seed of seeds){
  const phases={};
  A.walk(seed,(s,path,proposals)=>{
   if(s.phase==="terminal")return;
   const c=phases[s.phase]||(phases[s.phase]=counts()),parent=JSON.stringify(s);
   c.nodes++;
   const legal=proposals.filter(x=>!x.issues.length);
   if(!legal.length)throw Error("Dead-end history");
   if(legal.some(a=>a.forced)){
    if(legal.length!==1)throw Error("Forced mixed with alternatives");
    c.forced++;return;
   }
   if(s.phase==="walata"){
    const options=A.legal(s,false),menus=options.map(a=>({id:a.id,outcome:a.apply().outcome}));
    c.commitment.nodes++;
    for(let i=0;i<menus.length;i++)for(let j=i+1;j<menus.length;j++){
     const a=menus[i],b=menus[j];if(!a.id.startsWith("onward:")&&!b.id.startsWith("onward:"))continue;
     c.commitment.pairs++;
     if(!same(terminalMenu(a.outcome),terminalMenu(b.outcome))||a.id.split(":").at(-1)!==b.id.split(":").at(-1))c.commitment.different++;
    }
   }
   if(legal.length===1){c.singletons++;return;}
   c.multi++;
   const alternatives=legal.map(a=>{
    const next=a.apply();
    return {id:a.id,preview:preview(E,s,a),outcomes:Object.fromEntries(RULES.map(rule=>[rule,roll(A,next,rule)]))};
   });
   for(let i=0;i<alternatives.length;i++)for(let j=i+1;j<alternatives.length;j++){
    const a=alternatives[i],b=alternatives[j];
    const pv=a.preview===null||b.preview===null?"unclassified":same(a.preview,b.preview)?"equal":"different";
    c.pairs++;c.preview[pv]++;
    let any=false;
    for(const rule of RULES){
     const x=a.outcomes[rule],y=b.outcomes[rule],r=c.rule[rule],diff=!same(core(x),core(y));
     if(diff){r.core++;any=true;}
     if(!same(full(x),full(y)))r.full++;
     if(x.arrival!==y.arrival)r.arrival++;
     const gap=Math.abs(x.net-y.net);r.netGapSum+=gap;r.netGapMax=Math.max(r.netGapMax,gap);r.cross[pv][diff?"core":"same"]++;
     const key=pv==="equal"&&diff?"equalPreviewDifferentCore":pv==="different"&&!diff?"differentPreviewSameCore":null;
     if(key&&!witnesses[key])witnesses[key]={seed,phase:s.phase,path,rule,actions:[a.id,b.id],previews:[a.preview,b.preview],outcomes:[x,y]};
    }
    if(any)c.anyCore++;
   }
   if(JSON.stringify(s)!==parent)throw Error("Parent mutated");
  },true);
  results.push({seed,phases});
 }
 return {seeds:[...seeds],rules:[...RULES],results,witnesses};
}
module.exports={RULES,preview,roll,audit};
