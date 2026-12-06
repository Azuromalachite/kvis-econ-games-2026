"use strict";
const check=(x,m)=>{if(!x)throw Error(m);};
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const EVENT={stage:[0,1,2],recovery:[0,1,2,3,9,10]};
const resources=view=>Array.from({length:13},(_,i)=>i).filter(i=>!EVENT[view].includes(i));
function decomposition(a,b,view){
  let event=0,support=0,value=0,allSupport=0;
  const n=a.length*13;
  check(a.length===b.length&&a.every((s,i)=>s.length===13&&b[i].length===13),"shape drift");
  for(let i=0;i<a.length;i++)for(let j=0;j<13;j++){
    const x=a[i][j],y=b[i][j],c=Math.abs(x.coverage-y.coverage);
    const v=x.coverage&&y.coverage?Math.min(x.coverage,y.coverage)*Math.abs(x.value-y.value):0;
    allSupport+=c;
    if(EVENT[view].includes(j))event+=c+v;else{support+=c;value+=v;}
  }
  return {event:event/n,support:support/n,value:value/n,full:(event+support+value)/n,
    eventOnly:event/(a.length*EVENT[view].length),supportOnly:allSupport/n,structural:(event+support)/n};
}
// Keep each scenario row separately: NaN marks absent measurements, not a zero.
function encode(worldRows,view){
  return worldRows.map(w=>Float64Array.from(w.flatMap(slot=>resources(view).map(j=>slot[j]===null?NaN:slot[j]))));
}
function common(a,b){
  check(a.length===b.length,"world shape");
  let shared=0,union=0,worlds=0,sum=0;
  for(let w=0;w<a.length;w++){
    check(a[w].length===b[w].length,"cell shape");
    let n=0;
    for(let i=0;i<a[w].length;i++){
      const x=a[w][i],y=b[w][i],p=Number.isFinite(x),q=Number.isFinite(y);
      if(p||q)union++;
      if(p&&q){shared++;n++;sum+=Math.abs(x-y);}
    }
    worlds+=+(n>0);
  }
  const overlap=union?shared/union:0;
  return {shared,union,worlds,overlap,d:worlds>=2&&shared>=3&&overlap>=.25?sum/shared:null};
}
function assign(n,metric,radius){
  const leaders=[],labels=Array(n).fill(null);let incomparable=0,compared=0;
  for(let i=0;i<n;i++){
    if(metric(i,i)===null)continue;
    let best=-1,bd=Infinity;
    for(const [j,k] of leaders.entries()){
      const d=metric(i,k);compared++;
      if(d===null){incomparable++;continue;}
      if(d<=radius&&d<bd){best=j;bd=d;}
    }
    if(best<0){best=leaders.length;leaders.push(i);}
    labels[i]=best;
  }
  return {leaders,labels,incomparable,compared};
}
function entropy(labels){
  if(!labels.length)return null;
  const c=new Map();for(const k of labels)c.set(k,(c.get(k)??0)+1);
  return -[...c.values()].reduce((s,n)=>{const p=n/labels.length;return s+p*Math.log2(p);},0);
}
function conditional(y,x){
  check(y.length===x.length&&y.length,"entropy denominator");
  const bins=new Map();for(const [i,k] of x.entries()){if(!bins.has(k))bins.set(k,[]);bins.get(k).push(y[i]);}
  return [...bins.values()].reduce((s,g)=>s+g.length/y.length*entropy(g),0);
}
function information(b,s,r){
  const ids=b.map((_,i)=>i).filter(i=>s[i]!==null&&r[i]!==null&&b[i]!==null);
  if(!ids.length)return {n:0};
  const y=ids.map(i=>b[i]),x=ids.map(i=>s[i]),z=ids.map(i=>r[i]),joint=x.map((a,i)=>JSON.stringify([a,z[i]]));
  const h=entropy(y),hs=conditional(y,x),hr=conditional(y,z),hj=conditional(y,joint);
  let structuralSameResourceDifferent=0,resourceSameStructuralDifferent=0,bothDifferent=0,structuralSplitBehaviorDifferent=0,resourceSplitBehaviorDifferent=0;
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
    if(x[i]===x[j]&&z[i]!==z[j]){structuralSameResourceDifferent++;structuralSplitBehaviorDifferent+=+(y[i]!==y[j]);}
    if(z[i]===z[j]&&x[i]!==x[j]){resourceSameStructuralDifferent++;resourceSplitBehaviorDifferent+=+(y[i]!==y[j]);}
    bothDifferent+=+(x[i]!==x[j]&&z[i]!==z[j]);
  }
  return {n:ids.length,behaviorGroups:new Set(y).size,structuralGroups:new Set(x).size,resourceGroups:new Set(z).size,jointGroups:new Set(joint).size,
    h,hs,hr,hj,resourceIncrement:hs-hj,structuralIncrement:hr-hj,structuralSameResourceDifferent,resourceSameStructuralDifferent,bothDifferent,structuralSplitBehaviorDifferent,resourceSplitBehaviorDifferent};
}
function compareAssigned(S,a,b){
  const ids=a.map((_,i)=>i).filter(i=>a[i]!==null&&b[i]!==null);
  return ids.length<2?{n:ids.length,ari:null}:S.compare(ids.map(i=>a[i]),ids.map(i=>b[i]));
}
function prepare(A,E,X,T,S,old){
  const worlds=X.partition(A,E,Array.from({length:48},(_,i)=>"xfer-world-"+String(i).padStart(3,"0")));
  check(JSON.stringify(worlds)===JSON.stringify(old.worlds),"cohort drift");
  const ps=X.policies(A,E),dev=worlds.groups.filter(w=>w.split==="development"),ev=worlds.groups.filter(w=>w.split==="evaluation");
  check(ps.length===448&&dev.length===27&&ev.length===4,"registered sweep drift");
  const seen=new Map(),reps=[],alias=[],behavior=[],stage=[],recovery=[],stageRows=[],recoveryRows=[],stageEval=[],recoveryEval=[];
  let runs=0;
  for(const [i,p] of ps.entries()){
    const run=dev.concat(ev).map(w=>{const row=X.run(A,E,w.seed,p),a=S.replay(A,T,row);runs++;return {row,a};});
    const d=run.slice(0,dev.length),e=run.slice(dev.length),sig=JSON.stringify(d.map(x=>x.row.path));
    const f=Array.from({length:7},(_,j)=>mean(d.map(x=>x.row.feat[j]).filter(x=>x!==null)));
    const sv=d.map(x=>x.a.stage),rv=d.map(x=>x.a.recovery);
    if(seen.has(sig)){
      const j=seen.get(sig);alias.push(j);
      check(JSON.stringify([f,sv,rv])===JSON.stringify([behavior[j],stageRows[j],recoveryRows[j]]),"alias feature drift");
    }else{
      const j=reps.length;seen.set(sig,j);alias.push(j);reps.push(i);behavior.push(f);stageRows.push(sv);recoveryRows.push(rv);
      stage.push(S.aggregate(sv));recovery.push(S.aggregate(rv));stageEval.push(S.aggregate(e.map(x=>x.a.stage)));recoveryEval.push(S.aggregate(e.map(x=>x.a.recovery)));
    }
  }
  check(runs===13888&&reps.length===334,"replay count drift");
  const b=S.leader(behavior,.15,X.distance);
  check(JSON.stringify(b.leaders.map(i=>reps[i]))===JSON.stringify(old.clusters.map(x=>x.leader)),"behavior leader drift");
  check(JSON.stringify(b.leaders.map((_,j)=>alias.filter(i=>b.labels[i]===j).length))===JSON.stringify(old.clusters.map(x=>x.grammarPolicies)),"behavior sizes drift");
  return {runs,reps,alias,behavior:b.labels,stage,recovery,stageRows,recoveryRows,stageEval,recoveryEval};
}
function audit(A,E,X,T,S,old,prior){
  const p=prepare(A,E,X,T,S,old),n=p.reps.length,out={},labels={};
  const ix=(i,j)=>{const a=Math.max(i,j),b=Math.min(i,j);return a*(a+1)/2+b;};
  const size=n*(n+1)/2;
  for(const view of ["stage","recovery"]){
    const vs=p[view],raw=p[view+"Rows"].map(x=>encode(x,view)),cache=Array(size);
    const totals={event:0,support:0,value:0,full:0},shared={pairs:0,comparable:0,zeroUnion:0,lowWorlds:0,lowCells:0,lowOverlap:0,sumCells:0,sumOverlap:0,sumWorlds:0,comparableDistance:0,exactStructural:0,exactStructuralComparable:0,exactStructuralDifferent:0};let witness=null;
    for(let i=0;i<n;i++)for(let j=0;j<=i;j++){
      const d=decomposition(vs[i],vs[j],view),c=common(raw[i],raw[j]);
      check(Math.abs(d.full-S.distance(vs[i],vs[j]))<1e-12,"distance decomposition mismatch");
      if(i===j)check(d.full===0&&(c.d===null||c.d===0),"self mismatch");
      cache[ix(i,j)]={...d,...c,resource:c.d};
      if(i===j)continue;
      for(const k of Object.keys(totals))totals[k]+=d[k];
      shared.pairs++;shared.comparable+=+(c.d!==null);shared.zeroUnion+=+(c.union===0);
      shared.lowWorlds+=+(c.worlds<2);shared.lowCells+=+(c.shared<3);shared.lowOverlap+=+(c.overlap<.25);
      shared.sumCells+=c.shared;shared.sumOverlap+=c.overlap;shared.sumWorlds+=c.worlds;shared.comparableDistance+=c.d??0;
      if(d.structural===0){
        shared.exactStructural++;shared.exactStructuralComparable+=+(c.d!==null);shared.exactStructuralDifferent+=+(c.d!==null&&c.d>0);
        if(c.d!==null&&c.d>0&&!witness)witness={a:p.reps[j],b:p.reps[i],...c};
      }
    }
    const reports={};
    for(const radius of [.075,.15]){
      const arms={};
      for(const key of ["full","eventOnly","supportOnly","structural","resource"]){
        const a=assign(n,(i,j)=>cache[ix(i,j)][key],radius);
        arms[key]=a;
      }
      const f=arms.full.labels,base=prior.report[radius];
      const counts=[...new Set(f)].map(j=>f.filter(x=>x===j).length).sort((a,b)=>b-a);
      check(JSON.stringify(counts)===JSON.stringify(base.sizes[view]),"aligned size drift");
      check(JSON.stringify(S.compare(p.behavior,f))===JSON.stringify(base.comparisons["behavior--"+view]),"aligned contingency drift");
      const result={};
      for(const [k,a] of Object.entries(arms)){
        result[k]={groups:a.leaders.length,unassigned:a.labels.filter(x=>x===null).length,leaders:a.leaders.map(i=>p.reps[i]),sizes:[...new Set(a.labels.filter(x=>x!==null))].map(j=>a.labels.filter(x=>x===j).length).sort((a,b)=>b-a),incomparable:a.incomparable,compared:a.compared,
          behavior:compareAssigned(S,p.behavior,a.labels),full:compareAssigned(S,f,a.labels)};
      }
      reports[radius]={arms:result,information:information(p.behavior,arms.structural.labels,arms.resource.labels),
        eventResource:compareAssigned(S,arms.eventOnly.labels,arms.resource.labels),supportResource:compareAssigned(S,arms.supportOnly.labels,arms.resource.labels)};
      labels[view+"/"+radius]=Object.fromEntries(Object.entries(arms).map(([k,a])=>[k,a.labels]));
    }
    const fine=assign(n,(i,j)=>cache[ix(i,j)].resource,.025);
    reports["resource-.025"]={groups:fine.leaders.length,unassigned:fine.labels.filter(x=>x===null).length,behavior:compareAssigned(S,p.behavior,fine.labels),incomparable:fine.incomparable,compared:fine.compared};
    const shares=Object.fromEntries(["event","support","value"].map(k=>[k,totals.full?totals[k]/totals.full:null]));
    out[view]={distance:{pairs:shared.pairs,mean:Object.fromEntries(Object.entries(totals).map(([k,v])=>[k,v/shared.pairs])),shares},
      common:{...shared,meanCells:shared.sumCells/shared.pairs,meanOverlap:shared.sumOverlap/shared.pairs,meanWorlds:shared.sumWorlds/shared.pairs,meanDistance:shared.comparable?shared.comparableDistance/shared.comparable:null,witness},reports};
  }
  const cross={};
  for(const radius of [.075,.15])cross[radius]=Object.fromEntries(Object.keys(labels["stage/"+radius]).map(k=>[k,compareAssigned(S,labels["stage/"+radius][k],labels["recovery/"+radius][k])]));
  return {counts:{replays:p.runs,representatives:n,worlds:31},views:out,cross};
}
module.exports={audit,decomposition,encode,common,assign,entropy,conditional,information,compareAssigned};

if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto"),root=path.resolve(__dirname,"../../..");
 function source(p,pin){const b=fs.readFileSync(path.join(root,p));check(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")===pin,"source drift: "+p);return b.toString("utf8");}
 const dir="research/04/strategy-phenotypes/",w={},m={exports:{}},x={exports:{}},t={exports:{}},s={exports:{}};
 vm.runInNewContext(source("projects/04/campaign.js","a8f4f9a2f25789e59791d9628744274103e3dbae"),{window:w});
 vm.runInNewContext(source("research/04/current-atlas/model.js","091457ea95c0688b8a9353c6f438f5f2c759519c"),{module:m});
 vm.runInNewContext(source(dir+"audit.cjs","897f13a3b7dee343efc3c6882015393e3e05a57d"),{module:x,require:{}});
 vm.runInNewContext(source(dir+"trajectory.cjs","6dde3d81112495099a785a28c00319f8a6c70b62"),{module:t,require:{}});
 vm.runInNewContext(source(dir+"aligned.cjs","70ca31b58701145737abd5c56cc1cb3f2362f359"),{module:s,require:{}});
 const old=JSON.parse(source(dir+"receipt.json","122492955a2c3ec8670b49f59ef6201f33593cad")).results;
 const prior=JSON.parse(source(dir+"aligned-receipt.json","f68be5182899739ca532b4e23878b7e496241df3")).results;
 console.log(JSON.stringify({runtime:process.version,results:audit(m.exports(w.KVIS04),w.KVIS04,x.exports,t.exports,s.exports,old,prior)},null,2));
}
