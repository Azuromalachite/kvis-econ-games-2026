/* ORTH03/POL-R01, research only. Uses the unmodified #78 adapter. */
"use strict";
module.exports=function(A,E,P){
  const copy=x=>JSON.parse(JSON.stringify(x));
  const auditSeeds=Array.from({length:64},(_,i)=>"audit-"+String(i).padStart(3,"0"));
  const fields=["cash","vigor","water","salt","attempts","days","sale","heatSeen"];
  function trace(seed,policy){
    let s=A.root(seed),h=JSON.stringify(A.observation(s)),path=[],visits=[],fallbacks=0;
    while(s.phase!=="terminal"){
      const a=A.legal(s,true);
      if(!a.length)return {outcome:A.dead(s),path,visits,fallbacks};
      const o=A.observation(s),choices=A.choices(s,true);
      let id=a[0].forced?a[0].id:policy(o,choices,h);
      const fallback=id==null||!choices.some(x=>x.id===id);
      if(fallback){fallbacks++;id=A.heuristic("safety",o,choices);}
      if(!a[0].forced)visits.push({s:copy(s),o,choices,id,history:h,path:[...path],fallback});
      const x=a.find(z=>z.id===id);if(!x)throw Error("Illegal action");
      s=x.apply();path.push(id);h+="|"+id+"|"+JSON.stringify(A.observation(s));
    }
    return {outcome:s.outcome,path,visits,fallbacks};
  }
  const mode=rows=>Object.entries(rows.reduce((a,r)=>(a[r.id]=(a[r.id]||0)+1,a),Object.create(null))).sort((x,y)=>y[1]-x[1]||(x[0]<y[0]?-1:x[0]>y[0]?1:0))[0];
  const errors=rows=>rows.length-mode(rows)[1];
  const number=(o,f)=>o[f]===null||o[f]===undefined?-1:Number(o[f]);
  function tree(rows,depth=0){
    const [action,count]=mode(rows),leaf={action,support:rows.length,errors:rows.length-count};
    if(depth>=3||!leaf.errors)return leaf;
    let best=null;
    for(const f of fields){
      const v=[...new Set(rows.map(r=>number(r.o,f)))].sort((a,b)=>a-b);
      for(let i=1;i<v.length;i++){
        const cut=(v[i-1]+v[i])/2,l=rows.filter(r=>number(r.o,f)<=cut),rr=rows.filter(r=>number(r.o,f)>cut);
        const gain=leaf.errors-errors(l)-errors(rr);
        if(gain>0&&(!best||gain>best.gain))best={f,cut,l,rr,gain};
      }
    }
    return best?{field:best.f,cut:best.cut,support:rows.length,left:tree(best.l,depth+1),right:tree(best.rr,depth+1)}:leaf;
  }
  function predict(t,o){while(t&&t.field)t=number(o,t.field)<=t.cut?t.left:t.right;return t?.action;}
  function fitRules(rows){
    const trees={};for(const phase of [...new Set(rows.map(r=>r.o.phase))])trees[phase]=tree(rows.filter(r=>r.o.phase===phase));
    return {trees,policy:(o,a)=>{const id=predict(trees[o.phase],o);return a.some(x=>x.id===id)?id:null;}};
  }
  function fidelity(rows,policy){let agree=0,inSupportDecisions=0,inSupportAgree=0,fallbackSubstituted=0,fallback=0;for(const r of rows){let id=policy(r.o,r.choices);if(id==null){fallback++;id=A.heuristic("safety",r.o,r.choices);}if(id===r.id)agree++;if(r.fallback)fallbackSubstituted++;else{inSupportDecisions++;if(id===r.id)inSupportAgree++;}}return {decisions:rows.length,agree,inSupportDecisions,inSupportAgree,fallbackSubstituted,fallback};}
  function actionSummary(rows){
    const groups=new Map();
    for(const r of rows){const k=r.o.phase+"|"+r.id;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
    return [...groups.values()].map(g=>({phase:g[0].o.phase,action:g[0].id,support:g.length,...Object.fromEntries(["cash","vigor","water","attempts"].map(f=>{const v=g.map(r=>r.o[f]).filter(x=>typeof x==="number");return [f,v.length?[Math.min(...v),Math.max(...v)]:null];}))}));
  }
  // Memoize only fields affecting continuations and terminal reporting. Prior ledger length retained;
  // earlier entries cannot affect engine transitions, and this is an omniscient solver, not a policy.
  function solver(){
    const memo=new Map();
    function best(s){
      if(s.phase==="terminal")return {value:A.utility(s.outcome),arrivalReachable:!!s.outcome.arrival,outcome:s.outcome,path:[]};
      const k=JSON.stringify([s.seed,s.phase,s.cash,s.funding,s.salt,s.water,s.vigor,s.attempts,s.event,s.days?.length,s.load]);
      if(memo.has(k))return memo.get(k);
      const a=A.legal(s,true);
      if(!a.length)return {value:-200,arrivalReachable:false,outcome:A.dead(s),path:[]};
      let top=null,reachable=false;
      for(const x of a){const q=best(x.apply());reachable||=q.arrivalReachable;if(!top||q.value>top.value)top={...q,path:[x.id,...q.path]};}
      top.arrivalReachable=reachable;memo.set(k,top);return top;
    }
    return best;
  }
  const interventions=[["cash",1],["cash",5],["vigor",1],["vigor",12],["water",1],["water",2],["joint",1]];
  function perturb(s,resource,d){
    const t=copy(s);
    if(resource==="cash"||resource==="joint")t.cash+=resource==="joint"?5:d;
    if(resource==="vigor"||resource==="joint"){t.vigor+=resource==="joint"?12:d;if(t.vigor>100)return null;}
    if(resource==="water"){if(!["meeting","taghaza-short"].includes(s.phase)||s.event==="on-time")return null;t.water+=d;t.load=E.currentLoad(t);if(t.water>24||t.load>E.MAX_LOAD)return null;}
    if(resource==="joint"&&!["halt","returned"].includes(s.phase))return null;
    return t;
  }
  function auditResources(runs,policyName){
    const groups=new Map(),best=solver();
    for(const run of runs)for(const r of run.visits){
      const s=r.s;if(!["taghaza","taghaza-short","halt","returned","meeting"].includes(s.phase))continue;
      const base=best(s),old=new Set(A.legal(s,true).map(x=>x.id)),original=JSON.stringify(s);
      for(const [resource,d] of interventions){
        if(resource==="water"&&!["meeting","taghaza-short"].includes(s.phase))continue;
        if(resource==="joint"&&!["halt","returned"].includes(s.phase))continue;
        const key=[policyName,s.phase,resource,d].join("|");
        if(!groups.has(key))groups.set(key,{policy:policyName,phase:s.phase,resource,increment:resource==="joint"?"+5cash/+12vigor":d,eligible:0,visited:0,zero:0,negative:0,positive:0,sum:0,min:null,max:null,reachGain:0,reachLoss:0,arrivalGain:0,arrivalLoss:0,newActions:0,netPairs:0,netSum:0,adjustedSum:0,interactionSum:0,witness:null});
        const g=groups.get(key);g.visited++;
        const t=perturb(s,resource,d);if(!t)continue;
        const q=best(t),delta=q.value-base.value;g.eligible++;g.sum+=delta;g.zero+=+(delta===0);g.negative+=+(delta<0);g.positive+=+(delta>0);
        g.reachGain+=+(!base.arrivalReachable&&q.arrivalReachable);g.reachLoss+=+(base.arrivalReachable&&!q.arrivalReachable);
        g.arrivalGain+=+(!base.outcome.arrival&&q.outcome.arrival);g.arrivalLoss+=+(base.outcome.arrival&&!q.outcome.arrival);
        g.newActions+=A.legal(t,true).filter(x=>!old.has(x.id)).length;
        if(base.outcome.net!=null&&q.outcome.net!=null){g.netPairs++;g.netSum+=q.outcome.net-base.outcome.net;}
        if(resource==="cash")g.adjustedSum+=delta-d;
        if(resource==="joint"){const c=best(perturb(s,"cash",5)),v=best(perturb(s,"vigor",12));g.interactionSum+=delta-(c.value-base.value)-(v.value-base.value);}
        if(g.max===null||delta>g.max)g.witness={seed:s.seed,path:r.path,cash:s.cash,water:s.water,vigor:s.vigor,salt:s.salt,attempts:s.attempts,baseline:{value:base.value,path:base.path,outcome:base.outcome},perturbed:{value:q.value,path:q.path,outcome:q.outcome}};
        g.max=g.max===null?delta:Math.max(g.max,delta);g.min=g.min===null?delta:Math.min(g.min,delta);
      }
      if(JSON.stringify(s)!==original)throw Error("Mutation");
    }
    return [...groups.values()].map(g=>({...g,mean:g.eligible?g.sum/g.eligible:null,meanNet:g.netPairs?g.netSum/g.netPairs:null,meanAdjusted:g.resource==="cash"&&g.eligible?g.adjustedSum/g.eligible:null,meanInteraction:g.resource==="joint"&&g.eligible?g.interactionSum/g.eligible:null}));
  }
  function evaluate(){
    const fitted=A.train(P.trainSeeds),training=P.trainSeeds.map(s=>trace(s,fitted.policy)),rows=training.flatMap(x=>x.visits),rules=fitRules(rows);
    if(new Set([...P.trainSeeds,...P.testSeeds,...auditSeeds]).size!==160)throw Error("Overlapping seeds");
    const safety=(o,a)=>A.heuristic("safety",o,a);
    const sets=[["original-test",P.testSeeds],["fresh-audit",auditSeeds]].map(([name,seeds])=>{
      const teacher=seeds.map(s=>trace(s,fitted.policy)),compact=seeds.map(s=>trace(s,rules.policy)),safe=seeds.map(s=>trace(s,safety));
      return {name,summary:[P.summarize("history",teacher),P.summarize("rules",compact),P.summarize("safety",safe)],fidelity:fidelity(teacher.flatMap(x=>x.visits),rules.policy),...(name==="fresh-audit"?{resources:[...auditResources(safe,"safety"),...auditResources(teacher,"history")]}:{})};
    });
    return {trainingUtility:fitted.trainingUtility,historyEntries:[...fitted.map],trainingActions:actionSummary(rows),trees:rules.trees,trainingFidelity:fidelity(rows,rules.policy),sets};
  }
  return {trace,tree,predict,fitRules,solver,perturb,auditResources,evaluate,auditSeeds};
};
