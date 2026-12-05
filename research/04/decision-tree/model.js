(function install(window){
"use strict";
const G=window.SaltRoad;
const clone=s=>JSON.parse(JSON.stringify(s));
const cargo=[["No trade cargo",0,0],["Modest cloth bundle",42,12],["Large trade bundle",58,14],["Fine cloth bundle",34,17]];
function apprentice(reserve,goods){
 const mass=84+(reserve?24:0)+cargo[goods][1],funds=60-32-(reserve?8:0)-cargo[goods][2],issues=[];
 if(!reserve)issues.push("Reserve water and skins are mandatory.");
 if(mass>160)issues.push("Over capacity by "+(mass-160)+" load units.");
 if(funds<6)issues.push("Keep at least 6 coins for trouble.");
 return {mass,funds,issues};
}
const root=()=>({stage:"seed",label:"Start expedition",kind:"setting",id:"root",path:[]});
function child(n,id,label,kind,stage,extra={}){
 return {...n,id,label,kind,stage,issues:[],plan:null,result:null,...extra,path:[...n.path,id]};
}
function blocked(n,id,label,issues,plan=null){
 return child(n,id,label,"blocked","end",{issues,plan});
}
function move(n,id,label,kind,mutate,issues=[],plan=null){
 const s=clone(n.s);
 if(issues.length)return blocked(n,id,label,issues,plan);
 if(mutate(s)===false)return blocked(n,id,label,["Engine rejected the action."],plan);
 return child(n,id,label,kind,s.phase,{s,plan});
}
function finish(n,id,label,s,result=null){
 return child(n,id,label,"terminal","end",{s:clone(s),result});
}
function children(n){
 const out=[],s=n.s;
 switch(n.stage){
 case "seed":
  return G.seeds.map(seed=>child(n,seed,seed[0].toUpperCase()+seed.slice(1),"setting","finance",{seed}));
 case "finance":
  return ["independent","pledged"].map(deal=>child(n,deal,deal==="pledged"?"Buyer advance":"Independent","choice","kit",{deal}));
 case "kit":
  for(const reserve of [true,false])for(let goods=0;goods<cargo.length;goods++){
   const p=apprentice(reserve,goods),id=`kit:${Number(reserve)}:${goods}`,label=`${reserve?"Reserve water":"No reserve"} · ${cargo[goods][0]}`;
   const plan={mass:p.mass,cash:p.funds};
   out.push(p.issues.length?blocked(n,id,label,p.issues,plan):child(n,id,label,"choice","taghaza",{s:G.create(n.seed,goods===0?"plain":"trade",false,n.deal,0),plan}));
  }return out;
 case "taghaza":
  for(const water of [8,10,12])for(const salt of [0,1,2,3]){
   const p=G.saltPlan(s,water,salt);
   out.push(move(n,`load:${water}:${salt}`,`${water} nights · ${salt} slabs`,"choice",x=>G.startTaghaza(x,water,salt),p.issues,p));
  }return out;
 case "taghaza-short":{
  const issues=[];
  if(s.cash<3)issues.push("Emergency purchase requires 3 coins.");
  if(s.load+10>160)issues.push("Emergency purchase exceeds the engine's load limit.");
  out.push(move(n,"emergency","Buy emergency water · 3 coins","choice",G.buyEmergencyWater,issues));
  const x=clone(s);
  if(G.quitTaghaza(x))out.push(finish(n,"cache","Return safely to caravan cache",x));
  else out.push(blocked(n,"cache","Return to cache",["Three nights of fallback water required."]));
  return out;}
 case "halt":
 case "returned":
  if(n.stage==="returned")out.push(finish(n,"close","Close at Tisarahla",s));
  for(const guide of [true,false])for(const letter of [true,false])for(const water of [7,8,10])for(const rest of [false,true]){
   const p=G.agreement(s,{guide,letter,water,rest});
   out.push(move(n,`depart:${+guide}:${+letter}:${water}:${+rest}`,`${guide?"Guide":"No guide"} · ${letter?"Messenger":"No messenger"} · ${water} nights · ${rest?"Rest":"No rest"}`,"choice",x=>{G.depart(x,{guide,letter,water,rest});},p.issues,p));
  }return out;
 case "meeting":
  if(s.event==="on-time")return [move(n,"arrive","Water party on time → Walata","automatic",G.arrive)];
  {
   const x=clone(s),issue=G.wait(x);
   out.push(issue?blocked(n,"wait","Wait until night seven",[issue]):child(n,"wait","Wait until night seven","choice",x.phase,{s:x}));
   out.push(move(n,"retreat","Retreat to Tisarahla","choice",G.retreat,s.water<3?["Three nights of fallback water required."]:[]));
   return out;
  }
 case "missed":return [move(n,"retreat","Mandatory retreat to Tisarahla","mandatory",G.retreat,s.water<3?["Three nights of fallback water required."]:[])];
 case "walata":
  return (s.deal==="pledged"?["honor","release"]:["open"]).map(mode=>{
   const r=G.market(s,0,"shared",mode);
   return r.issues.length?blocked(n,`mode:${mode}`,`Contract: ${mode}`,r.issues):child(n,`mode:${mode}`,mode==="open"?"Open market":mode==="honor"?"Honor promised slab":"Release promise · repay 18","choice","sale",{mode});
  });
 case "sale":
  for(let sold=0;sold<=G.saleCapacity(s,n.mode);sold++){
   out.push(child(n,`sale:${sold}`,`Sell ${sold} additional slab${sold===1?"":"s"}`,"choice","settle",{sold}));
  }return out;
 case "settle":
  for(const route of [null,"guided","shared"]){
   const r=G.market(s,n.sold,route||"shared",n.mode),issues=[...r.issues];
   if(route&&r.unsold<1)issues.push("Keep at least one slab for onward trade.");
   if(route&&r.cash<r.route.cost)issues.push(`Need ${r.route.cost-r.cash} more coins to fund this route.`);
   const label=route?`Reserve funds · ${r.route.label}`:"Settle at Walata";
   out.push(issues.length?blocked(n,route||"local",label,issues):finish(n,route||"local",label,s,{...r,onward:!!route,reserve:route?r.route.cost:0}));
  }return out;
 default:return [];
 }
}
function ledger(n){
 const s=n.s,r=n.result;
 if(!s)return {cash:null,water:null,vigor:null,salt:null,days:null,attempts:null,obligation:n.deal==="pledged"?"14 sealed until Taghaza":null};
 const debt=s.deal==="pledged"&&!r?G.contract.advance:0;
 const cash=r?r.cash:s.cash;
 return {cash,water:s.phase==="taghaza"||s.phase==="halt"||s.phase==="returned"?null:s.water,vigor:s.vigor,salt:r?r.unsold:s.salt,days:s.days.length,attempts:s.attempts,obligation:debt,net:n.kind==="terminal"?cash-s.funding-debt:null,reserve:r?r.reserve:0,available:Math.max(0,cash-debt-(r?r.reserve:0)),unfunded:Math.max(0,debt+(r?r.reserve:0)-cash),delivered:s.phase==="walata"?s.salt:0,event:s.event};
}
function follow(path){
 let n=root();
 for(const id of path){
  const next=children(n).find(x=>x.id===id);
  if(!next)return {node:n,missing:id};
  n=next;
  if(n.kind==="blocked")return {node:n,blocked:true};
 }
 return {node:n};
}
function compare(n){
 if(n.path.length<2)return null;
 const path=[...n.path],original=path[1];
 if(!["independent","pledged"].includes(original))return null;
 path[1]=original==="pledged"?"independent":"pledged";
 // Contract-specific market actions have no identical counterfactual. Compare
 // the arrival ledger, rather than silently substitute a different sale policy.
 const market=path.findIndex(id=>id.startsWith("mode:"));
 const matched=market<0?path:path.slice(0,market);
 const actual=follow(market<0?n.path:n.path.slice(0,market));
 const other=follow(matched);
 return {actual,other,limited:market>=0,otherDeal:path[1],matchedPath:matched};
}
window.SaltRoadDecisionAtlas={root,children,ledger,follow,compare,apprentice,cargo};
})(window);
