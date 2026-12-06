"use strict";
const check=(v,m)=>{if(!v)throw Error(m);};
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const scale=(v,d,offset=0)=>v===null||v===undefined?null:(v+offset)/d;
const STAGES=["pack","load","emergency","first-depart","wait","retreat","retry","arrive","cache"];
const RECOVERY=["first","second","later"];
const stageChannels=["present","duration","count","cashBefore","cashAfter","cashDelta","vigorBefore","vigorAfter","minDailyVigor","firstKnownWater","lastKnownWater","waterDerivative","vigorDerivative"];
const recoveryChannels=["present","count","forced","missed","cashBefore","cashReturned","vigorBefore","vigorReturned","waterBefore","duration","retry","retryCashDelta","retryVigorDelta"];
function checked(v){check(v===null||Number.isFinite(v)&&v>=0&&v<=1,"invalid normalized feature "+v);return v;}
function stageSlot(id,phase){
  if(id.startsWith("kit:"))return "pack";
  if(id.startsWith("salt:"))return "load";
  if(id.startsWith("depart:"))return phase==="returned"?"retry":"first-depart";
  if(["emergency","wait","retreat","arrive","cache"].includes(id))return id;
  if(id==="close"||id.startsWith("local:"))return null;
  throw Error("unregistered action "+id);
}
function delta(a,b){return Number.isFinite(a)&&Number.isFinite(b)?b-a:null;}
function episode(s,t,rows,T,terminalCache=false){
  const d=T.deltaRows(rows),known=rows.filter(x=>x.water!==null);
  return [scale(s.cash,200),terminalCache?null:scale(t.cash,200),terminalCache?null:scale(delta(s.cash,t.cash),400,200),
    scale(s.vigor,100),scale(t.vigor,100),rows.length?Math.min(...rows.map(x=>x.vigor))/100:null,
    scale(known[0]?.water,24),scale(known.at(-1)?.water,24),
    d.waterPairs?scale(d.waterChange/d.waterPairs,48,24):null,
    d.vigorPairs?scale(d.vigorChange/d.vigorPairs,200,100):null].map(checked);
}
function stageVector(episodes){
  return STAGES.map(slot=>{
    const a=episodes.filter(x=>x.slot===slot);
    return [+(a.length>0),a.reduce((n,x)=>n+x.days,0)/180,a.length/20,...Array.from({length:10},(_,i)=>mean(a.map(x=>x.v[i]).filter(x=>x!==null)))].map(checked);
  });
}
function recoveryVector(events){
  return RECOVERY.map((_,i)=>{
    const a=i<2?events.slice(i,i+1):events.slice(2);
    return [+(a.length>0),a.length/20,...Array.from({length:11},(_,j)=>mean(a.map(x=>x.v[j]).filter(x=>x!==null)))].map(checked);
  });
}
function replay(A,T,row){
  let s=A.root(row.seed),episodes=[],events=[],pending=null,total=0;
  check(row.path.length<=200,"path cap");
  for(const id of row.path){
    const before=JSON.stringify(s),legal=A.legal(s,true),action=legal.find(x=>x.id===id);check(action,"illegal replay action");
    const t=action.apply(),n=s.days?.length??0;
    check(JSON.stringify(s)===before,"parent mutation");
    check(JSON.stringify(t.days.slice(0,n))===JSON.stringify(s.days??[]),"ledger prefix changed");
    const rows=t.days.slice(n);total+=rows.length;
    if(pending){
      check(s.phase==="returned"&&s.attempts===pending.attempt,"recovery adjacency");
      const retry=id.startsWith("depart:");
      check(retry||id==="close","unregistered recovery choice");
      if(retry)check(t.attempts===s.attempts+1,"retry attempt drift");
      pending.v.push(+retry,retry?scale(delta(s.cash,t.cash),400,200):null,retry?scale(delta(s.vigor,t.vigor),200,100):null);
      pending.retry=retry;pending.retryCash=retry?delta(s.cash,t.cash):null;pending.retryVigor=retry?delta(s.vigor,t.vigor):null;pending.retryDays=retry?rows.length:null;
      pending.v.forEach(checked);events.push(pending);pending=null;
    }
    const slot=stageSlot(id,s.phase);
    if(slot)episodes.push({slot,days:rows.length,v:episode(s,t,rows,T,slot==="cache")});
    else check(rows.length===0,"terminal action appended days");
    if(id==="retreat"){
      check(t.phase==="returned"&&t.attempts===s.attempts,"return transition");
      pending={attempt:s.attempts,forced:legal.length===1,missed:s.phase==="missed",v:[+(legal.length===1),+(s.phase==="missed"),scale(s.cash,200),scale(t.cash,200),scale(s.vigor,100),scale(t.vigor,100),scale(s.water,24),rows.length/180]};
    }
    s=t;
  }
  check(!pending&&s.phase==="terminal"&&JSON.stringify(s.outcome)===JSON.stringify(row.outcome),"terminal or recovery mismatch");
  check(total===s.days.length&&total===row.outcome.days,"day reconciliation");
  return {stage:stageVector(episodes),recovery:recoveryVector(events),events,episodes};
}
function aggregate(vectors){
  check(vectors.length,"empty cohort");
  return vectors[0].map((slot,i)=>slot.map((_,j)=>{
    const a=vectors.map(v=>v[i][j]).filter(x=>x!==null);
    return {coverage:a.length/vectors.length,value:mean(a)};
  }));
}
function channelDistance(a,b){
  return Math.abs(a.coverage-b.coverage)+(a.coverage&&b.coverage?Math.min(a.coverage,b.coverage)*Math.abs(a.value-b.value):0);
}
function distance(a,b){
  check(a.length===b.length,"slot mismatch");
  return mean(a.map((s,i)=>{check(s.length===b[i].length,"channel mismatch");return mean(s.map((x,j)=>channelDistance(x,b[i][j])));}));
}
function leader(vectors,radius,metric=distance){
  const leaders=[],labels=[];
  for(const [i,v] of vectors.entries()){
    let best=-1,bestD=Infinity;
    for(const [j,k] of leaders.entries()){
      const d=metric(v,vectors[k]);
      if(d!==null&&d<=radius&&d<bestD){best=j;bestD=d;}
    }
    if(best<0){best=leaders.length;leaders.push(i);}
    labels.push(best);
  }
  return {leaders,labels};
}
function compare(a,b){
  check(a.length===b.length&&a.length>=2,"partition denominator");
  const n=a.length,choose=x=>x*(x-1)/2,ra=new Map(),rb=new Map(),cells=new Map();
  for(let i=0;i<n;i++){
    ra.set(a[i],(ra.get(a[i])??0)+1);rb.set(b[i],(rb.get(b[i])??0)+1);
    const k=JSON.stringify([a[i],b[i]]);cells.set(k,(cells.get(k)??0)+1);
  }
  const sum=m=>[...m.values()].reduce((s,x)=>s+choose(x),0);
  const both=sum(cells),ap=sum(ra),bp=sum(rb),all=choose(n),expected=ap*bp/all,den=(ap+bp)/2-expected;
  return {n,groupsA:ra.size,groupsB:rb.size,allPairs:all,sameA:ap,sameB:bp,both,ari:den===0?(ap===bp&&both===ap?1:null):(both-expected)/den,
    bGivenA:ap?both/ap:null,aGivenB:bp?both/bp:null,
    contingency:[...cells].map(([k,count])=>[...JSON.parse(k),count])};
}
function summarizeEvents(dest,ev){
  dest.events+=ev.length;
  for(const e of ev){dest.forced+=+e.forced;dest.missed+=+e.missed;dest.retries+=+e.retry;dest.closures+=+!e.retry;
    if(e.retry){dest.retryCash+=e.retryCash;dest.retryVigor+=e.retryVigor;dest.retryDays+=e.retryDays;}}
}
function audit(A,E,X,T,old,prior){
  const worlds=X.partition(A,E,Array.from({length:48},(_,i)=>"xfer-world-"+String(i).padStart(3,"0")));
  check(JSON.stringify(worlds)===JSON.stringify(old.worlds),"cohort drift");
  const groups=worlds.groups,dev=groups.filter(w=>w.split==="development"),ev=groups.filter(w=>w.split==="evaluation"),ps=X.policies(A,E);
  check(ps.length===448&&dev.length===27&&ev.length===4,"registered size drift");
  const seen=new Map(),reps=[],alias=[],behavior=[],coarse=[],stage=[],recovery=[],stageEval=[],recoveryEval=[],regimes={};
  const episodeCounts=Object.fromEntries(STAGES.map(x=>[x,0]));
  let completed=0;
  for(const [i,p] of ps.entries()){
    const run=groups.map(w=>{
      const row=X.run(A,E,w.seed,p),a=replay(A,T,row);
      const t=T.replay(A,row);
      const regime=w.family.split("/").slice(1).join("/");
      const g=regimes[regime]??(regimes[regime]={runs:0,events:0,forced:0,missed:0,retries:0,closures:0,retryCash:0,retryVigor:0,retryDays:0});
      g.runs++;summarizeEvents(g,a.events);for(const ep of a.episodes)episodeCounts[ep.slot]++;
      completed++;
      return {row,a,c:T.features(t).v};
    });
    const d=run.filter((_,k)=>groups[k].split==="development"),e=run.filter((_,k)=>groups[k].split==="evaluation");
    const f=Array.from({length:7},(_,j)=>mean(d.map(x=>x.row.feat[j]).filter(x=>x!==null)));
    coarse.push(Array.from({length:7},(_,j)=>mean(d.map(x=>x.c[j]))));
    const sig=JSON.stringify(d.map(x=>x.row.path)),sv=aggregate(d.map(x=>x.a.stage)),rv=aggregate(d.map(x=>x.a.recovery));
    if(seen.has(sig)){
      const j=seen.get(sig);alias.push(j);
      check(JSON.stringify([sv,rv,f,coarse[i]])===JSON.stringify([stage[j],recovery[j],behavior[j],coarse[reps[j]]]),"alias feature mismatch");
    }else{
      const j=reps.length;seen.set(sig,j);alias.push(j);reps.push(i);behavior.push(f);stage.push(sv);recovery.push(rv);
      stageEval.push(aggregate(e.map(x=>x.a.stage)));recoveryEval.push(aggregate(e.map(x=>x.a.recovery)));
    }
  }
  check(completed===13888&&reps.length===334,"replay or representative count drift");
  const b=leader(behavior,.15,X.distance),c=T.nested(coarse).at(-1).groups,cl=Array(ps.length);
  for(const [j,g] of c.entries())for(const i of g.members)cl[i]=j;
  const bSizes=b.leaders.map((_,j)=>alias.filter(i=>b.labels[i]===j).length);
  check(JSON.stringify(b.leaders.map(i=>reps[i]))===JSON.stringify(old.clusters.map(g=>g.leader))&&JSON.stringify(bSizes)===JSON.stringify(old.clusters.map(g=>g.grammarPolicies)),"behavior receipt drift");
  check(JSON.stringify(c.map(g=>[g.leader,g.members.length]))===JSON.stringify(prior.hierarchy.at(-1).leaders.map(g=>[g.policy,g.n])),"coarse receipt drift");
  const cReps=reps.map(i=>cl[i]);
  check(alias.every((j,i)=>cl[i]===cReps[j]),"coarse alias label drift");
  const sizes=l=>[...new Set(l)].map(j=>l.filter(x=>x===j).length).sort((a,b)=>b-a);
  const report={};
  for(const radius of [.075,.15]){
    const s=leader(stage,radius),r=leader(recovery,radius),views={behavior:b.labels,coarse:cReps,stage:s.labels,recovery:r.labels};
    const comparisons={},allPolicies={};
    for(const [x,y] of [["behavior","coarse"],["behavior","stage"],["behavior","recovery"],["stage","recovery"],["coarse","stage"]]){
      comparisons[x+"--"+y]=compare(views[x],views[y]);
      allPolicies[x+"--"+y]=compare(alias.map(i=>views[x][i]),alias.map(i=>views[y][i]));
    }
    const witnesses={};
    for(let i=0;i<reps.length;i++)for(let j=i+1;j<reps.length;j++){
      if(b.labels[i]===b.labels[j]||cReps[i]!==cReps[j])continue;
      const k=(s.labels[i]!==s.labels[j]?"stage-separated":"stage-merged")+"/"+(r.labels[i]!==r.labels[j]?"recovery-separated":"recovery-merged");
      if(!witnesses[k])witnesses[k]={policyA:reps[i],policyB:reps[j],a:ps[reps[i]],b:ps[reps[j]],stageDistance:distance(stage[i],stage[j]),recoveryDistance:distance(recovery[i],recovery[j])};
    }
    const evalDiag=(v,l,train)=>{const ds=v.map(x=>Math.min(...l.leaders.map(i=>distance(x,train[i]))));return {n:ds.length,abstain:ds.filter(x=>x>radius).length,meanDistance:mean(ds)};};
    report[radius]={sizes:Object.fromEntries(Object.entries(views).map(([k,v])=>[k,sizes(v)])),comparisons,allPolicies,witnesses,evaluation:{stage:evalDiag(stageEval,s,stage),recovery:evalDiag(recoveryEval,r,recovery)}};
  }
  const support=(v,slots,channels)=>Object.fromEntries(slots.map((s,i)=>[s,Object.fromEntries(channels.map((c,j)=>[c,mean(v.map(x=>x[i][j].coverage))]))]));
  return {counts:{completed,policies:ps.length,uniqueDevelopment:reps.length,worlds:groups.length,episodeCounts},regimes,coverage:{stage:support(stage,STAGES,stageChannels),recovery:support(recovery,RECOVERY,recoveryChannels)},report};
}
module.exports={audit,replay,stageSlot,stageVector,recoveryVector,aggregate,channelDistance,distance,leader,compare};

if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto"),root=path.resolve(__dirname,"../../..");
 function source(p,pin){const b=fs.readFileSync(path.join(root,p));check(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")===pin,"source drift: "+p);return b.toString("utf8");}
 const dir="research/04/strategy-phenotypes/",w={},m={exports:{}},x={exports:{}},t={exports:{}};
 vm.runInNewContext(source("projects/04/campaign.js","a8f4f9a2f25789e59791d9628744274103e3dbae"),{window:w});
 vm.runInNewContext(source("research/04/current-atlas/model.js","091457ea95c0688b8a9353c6f438f5f2c759519c"),{module:m});
 vm.runInNewContext(source(dir+"audit.cjs","897f13a3b7dee343efc3c6882015393e3e05a57d"),{module:x,require:{}});
 vm.runInNewContext(source(dir+"trajectory.cjs","6dde3d81112495099a785a28c00319f8a6c70b62"),{module:t,require:{}});
 const old=JSON.parse(source(dir+"receipt.json","122492955a2c3ec8670b49f59ef6201f33593cad")).results;
 const prior=JSON.parse(source(dir+"trajectory-receipt.json","05705b52020879111aa128616788c453e05628ea")).results;
 console.log(JSON.stringify({runtime:process.version,results:audit(m.exports(w.KVIS04),w.KVIS04,x.exports,t.exports,old,prior)},null,2));
}
