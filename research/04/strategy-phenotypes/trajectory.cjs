"use strict";
const check=(ok,msg)=>{if(!ok)throw Error(msg);};
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const metric=()=>({n:0,sum:0,gain:0,tie:0,loss:0});
function add(m,x){check(Number.isFinite(x),"nonfinite metric");m.n++;m.sum+=x;m[x>0?"gain":x<0?"loss":"tie"]++;}
function stat(m){return {...m,mean:m.n?m.sum/m.n:null};}
function deltaRows(rows){
  const result={days:rows.length,known:0,waterPairs:0,waterDown:0,waterChange:0,vigorChange:0,vigorPairs:0};
  for(let i=0;i<rows.length;i++){
    const r=rows[i];check(r.water===null||Number.isFinite(r.water),"water missingness");check(Number.isFinite(r.vigor),"condition missingness");
    if(r.water!==null)result.known++;
    if(i===0)continue;
    const prev=rows[i-1];
    // Never bridge different recorded stages or different accepted actions.
    if(r.stage!==prev.stage)continue;
    result.vigorPairs++;result.vigorChange+=r.vigor-prev.vigor;
    if(r.water!==null&&prev.water!==null){
      const d=r.water-prev.water;result.waterPairs++;result.waterChange+=d;result.waterDown+=+(d<0);
    }
  }
  return result;
}
function replay(A,row){
  let s=A.root(row.seed),cash=[],vigor=[],rows=[],retreats=0,phases={};
  check(row.path.length<=200,"path exceeds registered cap");
  for(const id of row.path){
    const before=JSON.stringify(s),action=A.legal(s,true).find(a=>a.id===id);
    check(action,"illegal replay action");
    const t=action.apply();check(JSON.stringify(s)===before,"parent mutated");
    const n=s.days?.length??0,old=s.days??[];
    check(JSON.stringify(t.days.slice(0,n))===JSON.stringify(old),"ledger prefix changed");
    const appended=t.days.slice(n),d=deltaRows(appended);
    rows.push(d);
    const phase=phases[s.phase]??(phases[s.phase]={actions:0,cash:metric(),condition:metric(),days:0,known:0,waterPairs:0,waterDown:0,waterChange:0,vigorPairs:0,vigorChange:0});
    phase.actions++;
    for(const k of ["days","known","waterPairs","waterDown","waterChange","vigorPairs","vigorChange"])phase[k]+=d[k];
    if(t.phase!=="terminal"){
      cash.push(t.cash);vigor.push(t.vigor);
      if(Number.isFinite(s.cash))add(phase.cash,t.cash-s.cash);
      if(Number.isFinite(s.vigor))add(phase.condition,t.vigor-s.vigor);
    }
    retreats+=+(id==="retreat");
    s=t;
  }
  check(s.phase==="terminal"&&JSON.stringify(s.outcome)===JSON.stringify(row.outcome),"terminal replay mismatch");
  check(cash.length&&vigor.length&&cash.every(Number.isFinite)&&vigor.every(Number.isFinite),"missing resource snapshots");
  const sum=k=>rows.reduce((n,r)=>n+r[k],0);
  const totalDays=sum("days");check(totalDays===s.days.length&&totalDays===s.outcome.days,"day reconciliation");
  return {outcome:s.outcome,minCash:Math.min(...cash),firstCash:cash[0],lastCash:cash.at(-1),outflow:cash.slice(1).reduce((n,x,i)=>n+Math.max(0,cash[i]-x),0),
    minVigor:Math.min(...vigor,...s.days.map(d=>d.vigor)),retreats,days:totalDays,known:sum("known"),waterDown:sum("waterDown"),waterPairs:sum("waterPairs"),phases};
}
function features(t){
  const v=[t.minCash/60,t.outflow/120,t.minVigor/100,t.retreats/20,t.days/180,t.known/t.days,t.waterDown/180];
  check(v.every(Number.isFinite),"nonfinite descriptor");
  return {v:v.map(x=>Math.max(0,Math.min(1,x))),clipped:v.map(x=>+(x<0||x>1))};
}
function distance(a,b){check(a.length===7&&b.length===7,"dimension mismatch");return mean(a.map((v,i)=>Math.abs(v-b[i])));}
function nested(vectors,radii=[.30,.15,.075]){
  let parents=[{members:vectors.map((_,i)=>i)}];const levels=[];
  for(const radius of radii){
    const groups=[];
    for(const [parent,g] of parents.entries()){
      const children=[];
      for(const i of g.members){
        let best=null;
        for(const c of children){
          const d=distance(vectors[i],vectors[c.leader]);
          if(d<=radius&&(!best||d<best.d))best={c,d};
        }
        if(best)best.c.members.push(i);
        else children.push({parent,leader:i,members:[i]});
      }
      groups.push(...children);
    }
    check(groups.reduce((n,g)=>n+g.members.length,0)===vectors.length,"nested denominator");
    levels.push({radius,groups});
    parents=groups;
  }
  return levels;
}
function nearest(v,leaders,radius){
  check(leaders.length,"empty reference");
  const d=Math.min(...leaders.map(x=>distance(v,x)));
  return {d,abstain:d>radius};
}
function mergePhase(dest,src){
  for(const [k,m] of Object.entries(src)){
    const v=dest[k]??(dest[k]={actions:0,cash:metric(),condition:metric(),days:0,known:0,waterPairs:0,waterDown:0,waterChange:0,vigorPairs:0,vigorChange:0});
    for(const key of ["actions","days","known","waterPairs","waterDown","waterChange","vigorPairs","vigorChange"])v[key]+=m[key];
    for(const key of ["cash","condition"])for(const z of ["n","sum","gain","tie","loss"])v[key][z]+=m[key][z];
  }
}
function audit(A,E,X,receipt){
  const worlds=X.partition(A,E,Array.from({length:48},(_,i)=>"xfer-world-"+String(i).padStart(3,"0")));
  check(JSON.stringify(worlds)===JSON.stringify(receipt.worlds),"Bundle A cohort drift");
  const ps=X.policies(A,E),groups=worlds.groups,dev=groups.map((w,i)=>w.split==="development"?i:-1).filter(i=>i>=0),ev=groups.map((w,i)=>w.split==="evaluation"?i:-1).filter(i=>i>=0);
  check(ps.length===448&&dev.length===27&&ev.length===4,"registered sweep drift");
  const strata={},phases={},clipped=Array(7).fill(0);
  const runs=ps.map(p=>groups.map(w=>{
    const t=replay(A,X.run(A,E,w.seed,p)),f=features(t);
    f.clipped.forEach((v,i)=>clipped[i]+=v);
    const family=w.family.split("/").slice(1).join("/");
    const g=strata[family]??(strata[family]={runs:0,arrival:metric(),net:metric(),days:metric(),retreats:metric(),minCash:metric(),phases:{}});
    g.runs++;for(const [k,v] of Object.entries({arrival:t.outcome.arrival,net:t.outcome.net,days:t.days,retreats:t.retreats,minCash:t.minCash}))add(g[k],v);
    mergePhase(g.phases,t.phases);mergePhase(phases,t.phases);
    return {v:f.v,outcome:t.outcome,days:t.days,retreats:t.retreats,minCash:t.minCash};
  }));
  const describe=(i,ix)=>Array.from({length:7},(_,j)=>mean(ix.map(k=>runs[i][k].v[j])));
  const vectors=ps.map((_,i)=>describe(i,dev)),evalVectors=ps.map((_,i)=>describe(i,ev));
  const levels=nested(vectors),fine=levels.at(-1).groups.map(g=>vectors[g.leader]),radius=levels.at(-1).radius;
  const diagnostic=vs=>{const d=vs.map(v=>nearest(v,fine,radius));return {n:d.length,abstain:d.filter(x=>x.abstain).length,meanDistance:mean(d.map(x=>x.d)),maxDistance:Math.max(...d.map(x=>x.d))};};
  const hierarchy=levels.map(({radius,groups:g})=>({radius,groups:g.length,largest:g.map(x=>x.members.length).sort((a,b)=>b-a).slice(0,5),leaders:g.map(x=>({parent:x.parent,policy:x.leader,n:x.members.length,descriptor:vectors[x.leader]}))}));
  const paired={};
  let edges=0;
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){
    if(!X.neighbor(ps[i],ps[j],E))continue;
    edges++;
    const axis=Object.keys(ps[i]).find(k=>ps[i][k]!==ps[j][k]);
    for(const [k,w] of groups.entries()){
      const family=w.family.split("/").slice(1).join("/"),q=paired[family]??(paired[family]={}),m=q[axis]??(q[axis]={arrival:metric(),net:metric(),days:metric(),retreats:metric(),minCash:metric()});
      const a=runs[i][k],b=runs[j][k];
      for(const [key,v] of Object.entries({arrival:b.outcome.arrival-a.outcome.arrival,net:b.outcome.net-a.outcome.net,days:b.days-a.days,retreats:b.retreats-a.retreats,minCash:b.minCash-a.minCash}))add(m[key],v);
    }
  }
  check(edges===1856,"Bundle A edge drift");
  const finishPhase=p=>Object.fromEntries(Object.entries(p).map(([k,v])=>[k,{...v,cash:stat(v.cash),condition:stat(v.condition)}]));
  const finishMetrics=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,stat(v)]));
  const resultStrata=Object.fromEntries(Object.entries(strata).map(([k,v])=>[k,{worlds:groups.filter(w=>w.family.split("/").slice(1).join("/")===k).length,runs:v.runs,...finishMetrics(Object.fromEntries(Object.entries(v).filter(([n])=>!["runs","phases"].includes(n)))),phases:finishPhase(v.phases)}]));
  const pairs=Object.fromEntries(Object.entries(paired).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).map(([a,m])=>[a,finishMetrics(m)]))]));
  return {counts:{policies:ps.length,worlds:groups.length,runs:ps.length*groups.length,edges,clipped},phases:finishPhase(phases),strata:resultStrata,paired:pairs,hierarchy,diagnostic:{development:diagnostic(vectors),evaluation:diagnostic(evalVectors)}};
}
module.exports={audit,replay,deltaRows,features,nested,nearest,distance};

if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto"),root=path.resolve(__dirname,"../../..");
 function source(p,pin){const b=fs.readFileSync(path.join(root,p));check(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")===pin,"source drift: "+p);return b.toString("utf8");}
 const w={},m={exports:{}},x={exports:{}};
 vm.runInNewContext(source("projects/04/campaign.js","a8f4f9a2f25789e59791d9628744274103e3dbae"),{window:w});
 vm.runInNewContext(source("research/04/current-atlas/model.js","091457ea95c0688b8a9353c6f438f5f2c759519c"),{module:m});
 // Load the exact reviewed candidate core with no CLI side effects.
 const text=source("research/04/strategy-phenotypes/audit.cjs","897f13a3b7dee343efc3c6882015393e3e05a57d");
 vm.runInNewContext(text,{module:x,require:{}});
 const receipt=JSON.parse(source("research/04/strategy-phenotypes/receipt.json","122492955a2c3ec8670b49f59ef6201f33593cad"));
 console.log(JSON.stringify({runtime:process.version,results:audit(m.exports(w.KVIS04),w.KVIS04,x.exports,receipt.results)},null,2));
}
