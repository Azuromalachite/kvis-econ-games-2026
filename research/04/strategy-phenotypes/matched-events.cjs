"use strict";
const check=(x,m)=>{if(!x)throw Error(m);};
const seeds=(prefix,n)=>Array.from({length:n},(_,i)=>prefix+String(i).padStart(3,"0"));
const REFERENCE=["cedar","flint","copper",...seeds("xfer-world-",48),...seeds("play-opportunity-",16),...seeds("train-",32),...seeds("test-",64)];
const CANDIDATES=seeds("xfer-fresh-",64);
function internTree(A,seed,intern){
  let nodes=0;
  function visit(s,depth){
    check(++nodes<=20000&&depth<=200,"tree cap exceeded: "+seed);
    const legal=A.legal(s,true);
    check(s.phase==="terminal"?legal.length===0:legal.length>0,"invalid tree state");
    const children=legal.map(a=>[a.id,visit(a.apply(),depth+1)]);
    const key=JSON.stringify([A.observation(s),children]);
    if(!intern.has(key))intern.set(key,intern.size);
    return intern.get(key);
  }
  return {id:visit(A.root(seed),0),nodes};
}
function panel(A,E,old){
  check(new Set(REFERENCE.concat(CANDIDATES)).size===227,"seed list overlap");
  const intern=new Map(),prior=new Map(),xfer=new Map(),fresh=new Map(),rows=[];
  const family=seed=>{const p=E.profile(seed);return {demand:p.demand,heat:p.heat,first:E.drawRendezvous(seed,1),second:E.drawRendezvous(seed,2)};};
  for(const seed of REFERENCE){
    check(E.normalizeSeed(seed)===seed,"seed normalization drift");
    const t=internTree(A,seed,intern);
    if(!prior.has(t.id))prior.set(t.id,seed);
    if(seed.startsWith("xfer-world-")){
      if(!xfer.has(t.id))xfer.set(t.id,{seed,members:[],nodes:t.nodes,...family(seed)});
      xfer.get(t.id).members.push(seed);
    }
  }
  const reference=[...xfer.values()];
  check(JSON.stringify(reference.map(x=>[x.seed,x.members,x.nodes]))===JSON.stringify(old.worlds.groups.map(x=>[x.seed,x.members,x.nodes])),"old tree equivalence drift");
  for(const seed of CANDIDATES){
    check(E.normalizeSeed(seed)===seed,"candidate normalization drift");
    const t=internTree(A,seed,intern),prev=prior.get(t.id),dup=fresh.get(t.id);
    const status=prev!==undefined?"reference-duplicate":dup!==undefined?"candidate-duplicate":"retained";
    const row={seed,nodes:t.nodes,...family(seed),status,matchingSeed:prev??dup?.seed??null};
    rows.push(row);
    if(status==="retained")fresh.set(t.id,row);
  }
  return {reference,fresh:[...fresh.values()],rows,referenceSeeds:REFERENCE.length,referenceUnique:prior.size,internedNodes:intern.size};
}
function category(id){
  for(const [prefix,name] of [["kit:","pack"],["salt:","load"],["depart:","depart"],["local:","local"]])if(id.startsWith(prefix))return name;
  check(["emergency","cache","wait","retreat","arrive","close"].includes(id),"unregistered action "+id);
  return id;
}
const stageRows=(a,relaxed)=>a.days.filter(d=>!relaxed||d.stage!=="Rest at Tisarahla");
function signature(episodes,relaxed=false){
  return JSON.stringify(episodes.map(e=>[e.kind,e.from,e.to,e.meeting,stageRows(e,relaxed).map(d=>d.stage)]));
}
function replay(A,row){
  let s=A.root(row.seed),episodes=[];
  check(row.path.length<=200,"path cap");
  for(const id of row.path){
    const before=JSON.stringify(s),legal=A.legal(s,true),a=legal.find(x=>x.id===id);
    check(a,"illegal replay action");
    const t=a.apply(),n=s.days?.length??0;
    check(JSON.stringify(s)===before,"parent mutation");
    check(JSON.stringify(t.days.slice(0,n))===JSON.stringify(s.days??[]),"ledger prefix changed");
    const days=t.days.slice(n);
    for(const d of days)check(typeof d.stage==="string"&&Number.isFinite(d.vigor)&&(d.water===null||Number.isFinite(d.water)),"invalid day record");
    const terminal=t.phase==="terminal";
    if(!terminal)check(Number.isFinite(t.cash)&&Number.isFinite(t.salt),"missing boundary resource");
    episodes.push({kind:category(id),from:s.phase,to:t.phase,meeting:t.phase==="meeting"?A.observation(t).meeting:null,
      forced:id==="retreat"?legal.length===1:null,cash:terminal?null:t.cash,salt:terminal?null:t.salt,days});
    s=t;
  }
  check(s.phase==="terminal"&&JSON.stringify(s.outcome)===JSON.stringify(row.outcome),"terminal replay drift");
  check(episodes.reduce((n,e)=>n+e.days.length,0)===row.outcome.days,"day reconciliation");
  return {seed:row.seed,path:row.path,outcome:row.outcome,episodes,strict:signature(episodes),route:signature(episodes,true)};
}
const channels=["cash","salt","water","vigor"];
function cellStats(){return {cells:0,sum:0,abs:0,max:0};}
function cell(m,a,b){
  if(a===null||b===null)return;
  check(Number.isFinite(a)&&Number.isFinite(b),"invalid resource");
  const d=b-a;m.cells++;m.sum+=d;m.abs+=Math.abs(d);m.max=Math.max(m.max,Math.abs(d));
}
function compareResources(a,b,relaxed=false){
  check(a.seed===b.seed,"world mismatch");
  check((relaxed?a.route:a.strict)===(relaxed?b.route:b.strict),"event mismatch");
  check(a.episodes.length===b.episodes.length,"episode mismatch");
  const c=Object.fromEntries(channels.map(k=>[k,cellStats()]));
  let forcedDisagreement=false;
  for(const [i,x] of a.episodes.entries()){
    const y=b.episodes[i],xd=stageRows(x,relaxed),yd=stageRows(y,relaxed);
    check(xd.length===yd.length,"daily length mismatch");
    forcedDisagreement ||= x.forced!==y.forced;
    cell(c.cash,x.cash,y.cash);cell(c.salt,x.salt,y.salt);
    for(const [j,d] of xd.entries()){
      check(d.stage===yd[j].stage,"daily stage mismatch");
      cell(c.water,d.water,yd[j].water);cell(c.vigor,d.vigor,yd[j].vigor);
    }
  }
  return {channels:c,forcedDisagreement};
}
function metric(){return {pairs:0,cells:0,signed:0,absolute:0,nonzero:0,max:0};}
function addMetric(m,c){
  if(!c.cells)return;
  m.pairs++;m.cells+=c.cells;m.signed+=c.sum/c.cells;m.absolute+=c.abs/c.cells;m.nonzero+=+(c.max>=1);m.max=Math.max(m.max,c.max);
}
function scalar(){return {gain:0,tie:0,loss:0,sum:0,abs:0};}
function addScalar(m,d){check(Number.isFinite(d),"invalid outcome");m[d>0?"gain":d<0?"loss":"tie"]++;m.sum+=d;m.abs+=Math.abs(d);}
function bucket(){return {pairs:0,identicalPaths:0,distinctPaths:0,coreDifferent:0,forcedDisagreement:0,
  arrival:scalar(),net:scalar(),days:scalar(),channels:Object.fromEntries(channels.map(k=>[k,metric()])),distinctChannels:Object.fromEntries(channels.map(k=>[k,metric()]))};}
function outcomeCore(o){return JSON.stringify([o.arrival,o.net,o.delivered,o.sold,o.unsold,o.reserve]);}
function record(m,a,b,same,resource){
  m.pairs++;m.identicalPaths+=+same;m.distinctPaths+=+!same;m.coreDifferent+=+(outcomeCore(a.outcome)!==outcomeCore(b.outcome));
  for(const k of ["arrival","net","days"])addScalar(m[k],b.outcome[k]-a.outcome[k]);
  if(resource){
    m.forcedDisagreement+=+resource.forcedDisagreement;
    for(const k of channels){addMetric(m.channels[k],resource.channels[k]);if(!same)addMetric(m.distinctChannels[k],resource.channels[k]);}
  }
}
const categories=["strict","routeOnly","unmatched"];
function group(){return Object.fromEntries(categories.map(k=>[k,bucket()]));}
function finish(g){
  for(const m of Object.values(g)){
    check(m.pairs===m.identicalPaths+m.distinctPaths,"path denominator");
    for(const k of ["arrival","net","days"]){const q=m[k];check(q.gain+q.tie+q.loss===m.pairs,"outcome denominator");q.mean=m.pairs?q.sum/m.pairs:null;q.meanAbs=m.pairs?q.abs/m.pairs:null;}
    for(const family of [m.channels,m.distinctChannels])for(const q of Object.values(family)){
      check(q.nonzero<=q.pairs&&q.pairs<=m.pairs,"resource denominator");
      q.meanSigned=q.pairs?q.signed/q.pairs:null;q.meanAbs=q.pairs?q.absolute/q.pairs:null;
    }
  }
  return g;
}
function audit(A,E,X,old){
  const p=panel(A,E,old),ps=X.policies(A,E),edges=[];
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)if(X.neighbor(ps[i],ps[j],E))edges.push({i,j,axis:Object.keys(ps[i]).find(k=>ps[i][k]!==ps[j][k])});
  check(ps.length===448&&edges.length===1856&&p.reference.length===31,"grammar drift");
  const cohorts={};
  for(const [name,worlds] of [["reference",p.reference],["fresh",p.fresh]]){
    const overall=group(),axes={},families={},witnesses={};let runs=0;
    for(const w of worlds){
      const family=(w.heat?"hot":"cool")+"/"+w.first+"/"+w.second;
      const f=families[family]??(families[family]={worlds:0,group:group()});f.worlds++;
      const records=ps.map(policy=>{runs++;return replay(A,X.run(A,E,w.seed,policy));});
      for(const {i,j,axis} of edges){
        const a=records[i],b=records[j],same=JSON.stringify(a.path)===JSON.stringify(b.path);
        const kind=a.strict===b.strict?"strict":a.route===b.route?"routeOnly":"unmatched";
        check(kind!=="strict"||a.route===b.route,"strict not subset of route");
        if(same)check(kind==="strict"&&JSON.stringify(a)===JSON.stringify(b),"same-path replay drift");
        const c=kind==="unmatched"?null:compareResources(a,b,kind==="routeOnly");
        const ax=axes[axis]??(axes[axis]=group());
        for(const m of [overall[kind],ax[kind],f.group[kind]])record(m,a,b,same,c);
        const key=axis+"/"+kind;
        if(c&&!same&&channels.some(k=>c.channels[k].max>=1)&&!witnesses[key]){
          witnesses[key]={seed:w.seed,policyA:i,policyB:j,a:ps[i],b:ps[j],signature:JSON.parse(kind==="strict"?a.strict:a.route),outcomeA:a.outcome,outcomeB:b.outcome,channels:c.channels,forcedDisagreement:c.forcedDisagreement};
        }
      }
    }
    const total=Object.values(overall).reduce((n,m)=>n+m.pairs,0);
    check(total===worlds.length*edges.length&&runs===worlds.length*ps.length,"cohort denominator");
    for(const k of categories){
      check(Object.values(axes).reduce((n,m)=>n+m[k].pairs,0)===overall[k].pairs,"axis denominator");
      check(Object.values(families).reduce((n,m)=>n+m.group[k].pairs,0)===overall[k].pairs,"family denominator");
    }
    cohorts[name]={worlds:worlds.length,runs,pairs:total,overall:finish(overall),axes:Object.fromEntries(Object.entries(axes).map(([k,v])=>[k,finish(v)])),families:Object.fromEntries(Object.entries(families).map(([k,v])=>[k,{worlds:v.worlds,...finish(v.group)}])),witnesses};
  }
  return {panel:{referenceSeeds:p.referenceSeeds,referenceUnique:p.referenceUnique,internedNodes:p.internedNodes,rows:p.rows,reference:p.reference},grammar:{policies:ps.length,edges:edges.length},cohorts};
}
module.exports={internTree,panel,category,signature,replay,compareResources,cellStats,cell,metric,addMetric,audit};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto"),root=path.resolve(__dirname,"../../..");
 const hashes={};
 function source(p,pin){const b=fs.readFileSync(path.join(root,p));check(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")===pin,"source drift: "+p);hashes[p]=crypto.createHash("sha256").update(b).digest("hex");return b.toString("utf8");}
 const dir="research/04/strategy-phenotypes/",w={},m={exports:{}},x={exports:{}};
 vm.runInNewContext(source("projects/04/campaign.js","a8f4f9a2f25789e59791d9628744274103e3dbae"),{window:w});
 vm.runInNewContext(source("research/04/current-atlas/model.js","091457ea95c0688b8a9353c6f438f5f2c759519c"),{module:m});
 vm.runInNewContext(source(dir+"audit.cjs","897f13a3b7dee343efc3c6882015393e3e05a57d"),{module:x,require:{}});
 const old=JSON.parse(source(dir+"receipt.json","122492955a2c3ec8670b49f59ef6201f33593cad")).results;
 console.log(JSON.stringify({runtime:process.version,hashes,results:audit(m.exports(w.KVIS04),w.KVIS04,x.exports,old)},null,2));
}
