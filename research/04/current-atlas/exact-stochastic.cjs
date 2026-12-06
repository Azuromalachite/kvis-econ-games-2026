"use strict";
// Finite idealized independent chance model; use actual engine transitions, not a physics copy.
module.exports=function(engineSource,modelFactory){
 const normal={},worlds=[],draws=new Map();
 new Function("window",engineSource)(normal);
 const E=normal.KVIS04,original=modelFactory(E);
 const market=[["weak",3,.15],["steady",4,.5],["strong",3,.85]],heat=[[true,13,.3],[false,7,.8]],first=[["late",13,.3],["missed",7,.8]],later=[["on-time",1,.125],["late",2,.5],["missed",1,.875]];
 for(const m of market)for(const h of heat)for(const a of first)for(const b of later)for(const c of later){
  const seed="ideal-"+String(worlds.length).padStart(3,"0"),mass=m[1]*h[1]*a[1]*b[1]*c[1];
  const values={market:m[2],heat:h[2],"draw:1":a[2],"draw:2":b[2],"draw:3":c[2]};
  worlds.push({seed,mass,demand:m[0],heat:h[0],events:[a[0],b[0],c[0]]});draws.set(seed,values);
 }
 const DEN=64000,anchor='return mulberry32(fnv1a32(seed + ":" + tag));';
 if(engineSource.split(anchor).length!==2)throw Error("Instrumentation anchor drift");
 const hooked=engineSource.replace(anchor,'return override(seed, tag, () => mulberry32(fnv1a32(seed + ":" + tag)));'),w={};
 new Function("window","override",hooked)(w,(seed,tag,fallback)=>{
  if(!draws.has(seed))return fallback();
  if(!Object.hasOwn(draws.get(seed),tag))throw Error("Unregistered ideal draw: "+tag);
  return draws.get(seed)[tag];
 });
 const I=w.KVIS04,A=modelFactory(I),obs=s=>JSON.stringify(A.observation(s));
 const weight=new Map(worlds.map(w=>[w.seed,w.mass])),mass=ws=>ws.reduce((n,s)=>n+weight.get(s.seed),0);
 if(mass(worlds)!==DEN)throw Error("Root mass");
 function groups(ws){const g=new Map();for(const s of ws){const k=obs(s);if(!g.has(k))g.set(k,[]);g.get(k).push(s);}return [...g.values()];}
 function menu(ws){
  const lists=ws.map(s=>A.legal(s,true)),id=JSON.stringify(lists[0].map(x=>[x.id,x.forced]));
  if(ws.some((s,i)=>obs(s)!==obs(ws[0])||JSON.stringify(lists[i].map(x=>[x.id,x.forced]))!==id))throw Error("Information/menu mismatch");
  return lists;
 }
 function successors(ws,lists,i){const out=groups(lists.map(x=>x[i].apply()));if(out.reduce((n,g)=>n+mass(g),0)!==mass(ws))throw Error("Mass not conserved");return out;}
 function bound(){
  let maxCash=0,minSpend=Infinity,halts=0;
  for(const seed of worlds.map(x=>x.seed).filter((_,i)=>i%18===0)){
   for(const a of A.legal(A.root(seed),true))for(const b of A.legal(a.apply(),true)){
    let t=b.apply();if(t.phase==="taghaza-short"){const e=A.legal(t,true).find(x=>x.id==="emergency");if(!e)continue;t=e.apply();}
    if(t.phase!=="halt")throw Error("Unexpected predeparture phase");halts++;maxCash=Math.max(maxCash,t.cash);
    for(const x of A.legal(t,true)){const u=x.apply();minSpend=Math.min(minSpend,t.cash-u.cash);}
   }
  }
  // agreement cost is independent of state and cash only decreases on crossing/retry.
  const allCosts=[];for(const water of [8,10])for(const rest of [false,true])allCosts.push(200-I.agreement({cash:200,vigor:100,salt:0},{guide:true,letter:true,water,rest}).cash);
  minSpend=Math.min(...allCosts,minSpend);
  const maxAttempts=Math.floor(maxCash/minSpend);if(maxAttempts>3||minSpend<=0)throw Error("Attempt bound exceeded");
  return {maxCash,minSpend,maxAttempts,halts};
 }
 function solve(ws,keep=false){
  let nodes=0;
  function rec(g,h){
   nodes++;const lists=menu(g),s=g[0];
   if(s.phase==="terminal"||!lists[0].length)return {score:g.reduce((n,v)=>n+weight.get(v.seed)*A.utility(v.phase==="terminal"?v.outcome:A.dead(v)),0)};
   let best=null;
   for(let i=0;i<lists[0].length;i++){
    const a=lists[0][i],parts=successors(g,lists,i),children=parts.map(p=>rec(p,h+"|"+a.id+"|"+obs(p[0]))),score=children.reduce((n,v)=>n+v.score,0);
    if(!best||score>best.score)best=keep?{score,a,h,children}:{score};
   }
   return best;
  }
  const q=rec(ws,obs(ws[0])),map=new Map();
  function visit(p){if(!p.a)return;if(!p.a.forced)map.set(p.h,p.a.id);p.children.forEach(visit);}
  if(keep)visit(q);
  return {value:q.score/mass(ws),score:q.score,nodes,map,policy:(_o,_a,h)=>map.get(h)};
 }
 function oracle(s){
  if(s.phase==="terminal")return A.utility(s.outcome);
  const a=A.legal(s,true);return a.length?Math.max(...a.map(x=>oracle(x.apply()))):A.utility(A.dead(s));
 }
 function summary(engine,seeds,policy,weights){
  const rows=seeds.map((seed,i)=>({seed,mass:weights[i],...engine.play(seed,policy)})),n=weights.reduce((a,b)=>a+b,0),sum=f=>rows.reduce((v,r)=>v+r.mass*f(r),0),settled=sum(r=>r.outcome.net!==null?1:0);
  return {mass:n,settled,dead:n-settled,arrival:sum(r=>r.outcome.arrival)/n,net:settled?sum(r=>r.outcome.net??0)/settled:null,utility:sum(r=>engine.utility(r.outcome))/n,days:sum(r=>r.outcome.days)/n,attempts:sum(r=>r.outcome.attempts)/n,fallbacks:sum(r=>r.fallbacks)/n,rows};
 }
 const seq=(p,n)=>Array.from({length:n},(_,i)=>p+"-"+String(i).padStart(3,"0"));
 function conditional(){
  const ids=["kit:plain:1:0","salt:12:2"],initial=worlds.map(w=>A.root(w.seed));
  const follow=(ws,path)=>path.reduce((g,id)=>g.map(s=>{const a=A.legal(s,true).find(x=>x.id===id);if(!a)throw Error("Witness illegal "+id);return a.apply();}),ws);
  const probes=[["halt",ids,"cash",5],["return-cash",ids.concat("depart:1:1:8:0","retreat"),"cash",5],["return-vigor",ids.concat("depart:1:1:8:0","retreat"),"vigor",12],["meeting-water",ids.concat("depart:1:1:10:0"),"water",2]];
  // 10-water meeting already has 5; also include underprovisioned meeting to cross wait guard.
  probes.push(["meeting-short-water",ids.concat("depart:1:1:8:0"),"water",2]);
  const out=[];
  for(const [id,path,r,d] of probes)for(const g of groups(follow(initial,path))){
   if(g[0].phase==="meeting"&&g[0].event==="on-time")continue;
   const t=g.map(s=>{const q=JSON.parse(JSON.stringify(s));q[r]+=d;if(r==="water")q.load=I.currentLoad(q);return q;});
   if(t.some(s=>s.vigor>100||s.load>I.MAX_LOAD))continue;
   const v=solve(g).value,u=solve(t).value,perfect=z=>z.reduce((n,s)=>n+weight.get(s.seed)*oracle(s),0)/mass(z),o=perfect(g),p=perfect(t);
   if(o<v-1e-9||p<u-1e-9)throw Error("Oracle bound conditional");
   out.push({id,observation:A.observation(g[0]),mass:mass(g),base:v,after:u,delta:u-v,oracleBefore:o,oracleAfter:p,gapReduction:(o-v)-(p-u)});
  }
  return out;
 }
 function evaluate(){
  const attemptBound=bound(),fit=solve(worlds.map(w=>A.root(w.seed)),true),rows=[];
  const trainSets=[seq("train",32),seq("stoch-train-a",64),seq("stoch-train-b",64)],test=seq("stoch-test",128);
  const ids=worlds.map(w=>w.seed),weights=worlds.map(w=>w.mass);
  const policies=[["exact",fit.policy],...trainSets.map((s,i)=>["empirical-"+[32,"64a","64b"][i],original.train(s).policy]),...["safety","liquidity","cargo"].map(k=>[k,(o,a)=>A.heuristic(k,o,a)])];
  const oracleValue=worlds.reduce((n,w)=>n+w.mass*oracle(A.root(w.seed)),0)/DEN;
  for(const [id,p] of policies){
   const ideal=summary(A,ids,p,weights),heldout=summary(original,test,p,test.map(()=>1));
   if(ideal.utility>oracleValue+1e-9)throw Error("Oracle bound");
   rows.push({id,ideal,heldout,regret:fit.value-ideal.utility});
  }
  if(rows[0].ideal.utility!==fit.value||rows[0].ideal.fallbacks!==0||rows.some(r=>r.regret< -1e-9))throw Error("Optimal replay");
  return {attemptBound,worlds,denominator:DEN,historyNodes:fit.nodes,policyEntries:fit.map.size,oracleValue,rows,conditional:conditional()};
 }
 return {E,I,A,original,worlds,DEN,groups,menu,mass,successors,bound,solve,evaluate};
};
