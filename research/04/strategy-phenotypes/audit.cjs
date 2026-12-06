"use strict";
const check=(ok,msg)=>{if(!ok)throw Error(msg);};
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const tri=()=>({gain:0,tie:0,loss:0});
function bump(t,x){t[x>0?"gain":x<0?"loss":"tie"]++;}
function economic(o){return [o.arrival,o.net,o.delivered,o.sold,o.unsold,o.reserve];}
function contrasts(a,b){
  check(a.length===b.length&&a.length>0,"paired denominator");
  const result={arrival:tri(),net:tri(),earlier:tri(),sameCore:0,samePath:0,meanNet:0};
  let net=0;
  for(let i=0;i<a.length;i++){
    const x=a[i],y=b[i];check(x.seed===y.seed,"world mismatch");
    bump(result.arrival,y.outcome.arrival-x.outcome.arrival);
    bump(result.net,y.outcome.net-x.outcome.net);
    bump(result.earlier,x.outcome.days-y.outcome.days);
    result.sameCore+=+(JSON.stringify(economic(x.outcome))===JSON.stringify(economic(y.outcome)));
    result.samePath+=+(JSON.stringify(x.path)===JSON.stringify(y.path));
    net+=y.outcome.net-x.outcome.net;
  }
  result.meanNet=net/a.length;return result;
}
function distance(a,b){
  const d=a.flatMap((x,i)=>x===null||b[i]===null?[]:[Math.abs(x-b[i])]);
  return d.length>=4?mean(d):null;
}
function partition(A,E,seeds){
  const groups=new Map(),seen=new Set(),raw={development:0,evaluation:0},families={};
  for(const seed of seeds){
    check(!seen.has(seed),"duplicate seed");seen.add(seed);
    const p=E.profile(seed),first=E.drawRendezvous(seed,1);
    const family=p.demand+"/"+p.heat+"/"+first;
    const split=p.heat&&first==="missed"?"evaluation":"development";
    raw[split]++;
    const f=families[family]??(families[family]={split,seeds:0,unique:0});f.seeds++;
    const rows=[];
    function visit(s,path){
      const a=A.legal(s,true);check(s.phase==="terminal"||a.length,"dead end");
      rows.push([path,A.observation(s),a.map(x=>x.id)]);
      for(const x of a)visit(x.apply(),path.concat(x.id));
    }
    visit(A.root(seed),[]);
    const signature=JSON.stringify(rows);
    if(groups.has(signature)){const g=groups.get(signature);check(g.split===split,"signature leakage");g.members.push(seed);}
    else {groups.set(signature,{seed,split,family,members:[seed],nodes:rows.length});f.unique++;}
  }
  return {raw,families,groups:[...groups.values()]};
}
function policies(A,E){
  const packs=A.legal(A.root("cedar"),true).map(x=>x.id);
  const out=[];
  for(const pack of packs)for(const salt of [1,2])for(const load of [10,12])for(const water of [8,10])for(const rest of [0,1])for(const wait of [0,1])for(const retry of [0,1])out.push({pack,salt,load,water,rest,wait,retry});
  return out;
}
function run(A,E,seed,p){
  const decisions=[];
  function policy(o,a){
    const has=id=>a.find(x=>x.id===id);
    let id;
    switch(o.phase){
      case "setup":id=p.pack;break;
      case "taghaza":id=a.slice().sort((x,y)=>Math.abs(x.params.salt-p.salt)-Math.abs(y.params.salt-p.salt)||Math.abs(x.params.water-p.load)-Math.abs(y.params.water-p.load)||x.id.localeCompare(y.id))[0].id;break;
      case "taghaza-short":id=has("emergency")?"emergency":"cache";break;
      case "halt":case "returned":{
        if(o.phase==="returned"&&!p.retry&&has("close")){id="close";break;}
        const ds=a.filter(x=>x.id.startsWith("depart:"));
        id=ds.length?ds.sort((x,y)=>Math.abs(x.params.water-p.water)-Math.abs(y.params.water-p.water)||Math.abs(+x.params.rest-p.rest)-Math.abs(+y.params.rest-p.rest)||x.id.localeCompare(y.id))[0].id:"close";break;}
      case "meeting":id=p.wait&&has("wait")?"wait":"retreat";break;
      case "walata":id="local:"+o.salt;break;
      default:id=a[0].id;
    }
    check(has(id),"illegal choice");
    decisions.push({phase:o.phase,id,discretionary:a.length>1});return id;
  }
  const result=A.play(seed,policy);check(result.outcome.kind!=="dead-end"&&!result.fallbacks,"invalid play");
  const pack=p.pack.split(":"),load=result.path.find(x=>x.startsWith("salt:")).split(":");
  const ds=decisions.filter(x=>x.id.startsWith("depart:")).map(x=>x.id.split(":"));
  const ws=decisions.filter(x=>x.phase==="meeting"&&x.discretionary);
  const feat=[ds.length?mean(ds.map(x=>+(x[3]==="10"))):null,ds.length?mean(ds.map(x=>+x[4])):null,ws.length?mean(ws.map(x=>+(x.id==="wait"))):null,+(result.outcome.attempts>1),+load[2]/2,+(load[1]==="12"),E.act1Plan(true,pack[1],pack[3]==="1").mass/E.MAX_LOAD];
  return {seed,path:result.path,outcome:result.outcome,feat};
}
function descriptor(rows){return Array.from({length:7},(_,i)=>{const a=rows.map(x=>x.feat[i]).filter(x=>x!==null);return a.length?mean(a):null;});}
function signature(rows){return JSON.stringify(rows.map(x=>x.path));}
function neighbor(a,b,E){
  const dif=Object.keys(a).filter(k=>a[k]!==b[k]);
  if(dif.length!==1)return false;
  if(dif[0]!=="pack")return true;
  const x=a.pack.split(":"),y=b.pack.split(":"),k=E.kits.map(x=>x.id);
  return (x[1]===y[1]&&x[3]!==y[3])||(x[3]===y[3]&&Math.abs(k.indexOf(x[1])-k.indexOf(y[1]))===1);
}
function audit(A,E,seeds){
  const worlds=partition(A,E,seeds),dev=worlds.groups.filter(x=>x.split==="development"),evals=worlds.groups.filter(x=>x.split==="evaluation");
  check(dev.length&&evals.length,"empty split");
  const ps=policies(A,E),runs=ps.map(p=>({p,dev:dev.map(w=>run(A,E,w.seed,p)),ev:evals.map(w=>run(A,E,w.seed,p))}));
  const seen=new Map(),leaders=[],assign=[],radius=.15;
  for(let i=0;i<runs.length;i++){
    const r=runs[i],sig=signature(r.dev),d=descriptor(r.dev);
    if(seen.has(sig)){assign[i]=assign[seen.get(sig)];continue;}
    seen.set(sig,i);
    const options=leaders.map((l,j)=>({j,d:distance(d,l.feat)})).filter(x=>x.d!==null&&x.d<=radius).sort((x,y)=>x.d-y.d||x.j-y.j);
    if(options.length)assign[i]=options[0].j;
    else {assign[i]=leaders.length;leaders.push({policy:i,feat:d});}
  }
  const held={same:0,changed:0,abstain:0};
  for(const i of seen.values()){
    const d=descriptor(runs[i].ev),options=leaders.map((l,j)=>({j,d:distance(d,l.feat)})).filter(x=>x.d!==null&&x.d<=radius).sort((x,y)=>x.d-y.d||x.j-y.j);
    held[!options.length?"abstain":options[0].j===assign[i]?"same":"changed"]++;
  }
  const clusters=leaders.map((l,j)=>({leader:l.policy,feat:l.feat,grammarPolicies:assign.filter(x=>x===j).length,uniqueDevelopmentPaths:[...seen.values()].filter(i=>assign[i]===j).length,leaderDev:{arrival:mean(runs[l.policy].dev.map(x=>x.outcome.arrival)),net:mean(runs[l.policy].dev.map(x=>x.outcome.net))},leaderEvaluation:{arrival:mean(runs[l.policy].ev.map(x=>x.outcome.arrival)),net:mean(runs[l.policy].ev.map(x=>x.outcome.net))}}));
  const graph={edges:0,devCoreNeutral:0,evalCoreNeutral:0,bothCoreNeutral:0,devPathNeutral:0,evalPathNeutral:0,devNeutralEvalDifferent:0,byAxis:{},witness:null};
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)if(neighbor(ps[i],ps[j],E)){
    graph.edges++;const a=contrasts(runs[i].dev,runs[j].dev),b=contrasts(runs[i].ev,runs[j].ev);
    const dn=a.sameCore===dev.length,en=b.sameCore===evals.length;
    graph.devCoreNeutral+=+dn;graph.evalCoreNeutral+=+en;graph.bothCoreNeutral+=+(dn&&en);graph.devPathNeutral+=+(a.samePath===dev.length);graph.evalPathNeutral+=+(b.samePath===evals.length);
    graph.devNeutralEvalDifferent+=+(dn&&!en);
    const axis=Object.keys(ps[i]).find(k=>ps[i][k]!==ps[j][k]),v=graph.byAxis[axis]??(graph.byAxis[axis]={edges:0,devArrival:tri(),evalArrival:tri(),devNet:tri(),evalNet:tri(),devNeutral:0,evalNeutral:0});
    v.edges++;v.devNeutral+=+dn;v.evalNeutral+=+en;
    for(const k of ["gain","tie","loss"]){v.devArrival[k]+=a.arrival[k];v.evalArrival[k]+=b.arrival[k];v.devNet[k]+=a.net[k];v.evalNet[k]+=b.net[k];}
    if(dn&&!en&&!graph.witness)graph.witness={a:ps[i],b:ps[j],development:a,evaluation:b,world:runs[i].ev.find((x,k)=>JSON.stringify(economic(x.outcome))!==JSON.stringify(economic(runs[j].ev[k].outcome)))?.seed};
  }
  return {worlds,counts:{policies:ps.length,developmentWorlds:dev.length,evaluationWorlds:evals.length,policyRuns:ps.length*(dev.length+evals.length),uniqueDevelopmentPaths:seen.size,uniqueEvaluationPaths:new Set(runs.map(r=>signature(r.ev))).size,leaders:leaders.length},held,clusters,graph};
}
module.exports={audit,partition,contrasts,distance,neighbor,policies,run};

if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto"),root=path.resolve(__dirname,"../../..");
 function source(p,pin){const b=fs.readFileSync(path.join(root,p));check(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")===pin,"source drift: "+p);return b.toString("utf8");}
 const w={},m={exports:{}};vm.runInNewContext(source("projects/04/campaign.js","a8f4f9a2f25789e59791d9628744274103e3dbae"),{window:w});vm.runInNewContext(source("research/04/current-atlas/model.js","091457ea95c0688b8a9353c6f438f5f2c759519c"),{module:m});
 const results=audit(m.exports(w.KVIS04),w.KVIS04,Array.from({length:48},(_,i)=>"xfer-world-"+String(i).padStart(3,"0")));
 console.log(JSON.stringify({runtime:process.version,results},null,2));
}
