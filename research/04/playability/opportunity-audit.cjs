"use strict";
// Research-only opportunity sets over the existing atlas transition tree.
const signature=o=>JSON.stringify([o.kind,o.arrival,o.delivered,o.sold,o.unsold,o.net,o.reserve,o.days,o.attempts]);
const stateKey=s=>JSON.stringify([s.seed,s.phase,s.kit,s.extraForage,s.cash,s.funding,s.salt,s.water,s.vigor,s.attempts,s.event,s.load,s.days?.length]);
const sorted=s=>[...s].sort();
function terminal(o){
  return {ends:new Set([signature(o)]),arrival:!!o.arrival,closure:!o.arrival,
    arrivalNet:o.arrival?o.net:null,arrivalDays:o.arrival?o.days:null,
    retry:false,next:0,steps:null};
}
function combine(s,children){
  if(!children.length)throw Error("Nonterminal without legal actions");
  const ends=new Set(),arr=children.filter(x=>x.p.arrival);
  for(const x of children)for(const e of x.p.ends)ends.add(e);
  const one=children.length===1;
  return {ends,arrival:arr.length>0,closure:children.some(x=>x.p.closure),
    arrivalNet:arr.length?Math.max(...arr.map(x=>x.p.arrivalNet)):null,
    arrivalDays:arr.length?Math.min(...arr.map(x=>x.p.arrivalDays)):null,
    retry:(s.phase==="returned"&&children.some(x=>x.id.startsWith("depart:")))||children.some(x=>x.p.retry),
    next:one?children[0].p.next:children.length,
    steps:one?(children[0].p.steps===null?null:children[0].p.steps+1):0};
}
function brief(p){return {endCount:p.ends.size,arrival:p.arrival,closure:p.closure,arrivalNet:p.arrivalNet,arrivalDays:p.arrivalDays,retry:p.retry,next:p.next,steps:p.steps};}
function relation(a,b){
  let shared=0;for(const x of a.ends)if(b.ends.has(x))shared++;
  return shared===a.ends.size&&shared===b.ends.size?"equal":
    shared===a.ends.size?"B-strict-superset":shared===b.ends.size?"A-strict-superset":shared?"overlap":"disjoint";
}
function pairs(s,children){
  const m=new Map(children.map(x=>[x.id,x])),out=[];
  function pair(type,a,b){if(m.has(a)&&m.has(b))out.push({type,a:m.get(a),b:m.get(b)});}
  if(s.phase==="setup")for(const {id} of children)if(/^kit:.*:1:0$/.test(id))pair("extra-forage",id,id.slice(0,-1)+"1");
  if(s.phase==="taghaza"){
    for(let salt=0;salt<=2;salt++)pair("Taghaza-water-10-to-12","salt:10:"+salt,"salt:12:"+salt);
    for(const w of [10,12])for(let salt=0;salt<2;salt++)pair("Taghaza-add-slab","salt:"+w+":"+salt,"salt:"+w+":"+(salt+1));
  }
  if(s.phase==="taghaza-short")pair("cache-to-emergency","cache","emergency");
  if(s.phase==="halt"||s.phase==="returned"){
    for(const rest of [0,1])pair(s.phase+":water-8-to-10","depart:1:1:8:"+rest,"depart:1:1:10:"+rest);
    for(const w of [8,10])pair(s.phase+":add-rest","depart:1:1:"+w+":0","depart:1:1:"+w+":1");
  }
  if(s.phase==="meeting")pair("retreat-to-wait","retreat","wait");
  return out;
}
const tri=()=>({gain:0,tie:0,loss:0,na:0});
function bump(r,a,b){if(a===null||b===null)r.na++;else r[b>a?"gain":b<a?"loss":"tie"]++;}
function entry(){return {pairs:0,pathPairs:0,arrival:tri(),closure:tri(),retry:tri(),next:tri(),endCount:tri(),arrivalNet:tri(),earlierArrival:tri(),relation:{},witnesses:{}};}
function add(stats,k,p,s,path,unique){
  const row=stats[k]??(stats[k]=entry());row.pathPairs++;
  if(!unique)return;
  row.pairs++;
  const a=brief(p.a.p),b=brief(p.b.p);
  for(const metric of ["arrival","closure","retry","next","endCount","arrivalNet"])bump(row[metric],a[metric],b[metric]);
  bump(row.earlierArrival,a.arrivalDays===null?null:-a.arrivalDays,b.arrivalDays===null?null:-b.arrivalDays);
  const rel=relation(p.a.p,p.b.p);row.relation[rel]=(row.relation[rel]||0)+1;
  for(const metric of ["arrival","next","retry"]){
    if(a[metric]===b[metric])continue;
    const id=metric+(b[metric]>a[metric]?":gain":":loss");
    if(!row.witnesses[id])row.witnesses[id]={seed:s.seed,path,resources:{phase:s.phase,cash:s.cash??null,salt:s.salt??null,water:s.water??null,vigor:s.vigor??null,attempts:s.attempts??null},a:{id:p.a.id,...a},b:{id:p.b.id,...b}};
  }
}
function audit(A,seeds){
  const totals={},rows=[],phases={};
  for(const seed of seeds){
    const seen=new Map(),counts={seed,nodes:0,terminalPaths:0,uniqueParents:0,deadEnds:0,actionEdges:0};
    function visit(s,path){
      counts.nodes++;
      if(s.phase==="terminal"){counts.terminalPaths++;return terminal(s.outcome);}
      if(path.length>200)throw Error("Unexpected path depth");
      const before=JSON.stringify(s),legal=A.legal(s,false);
      if(!legal.length){counts.deadEnds++;throw Error("Dead end");}
      counts.actionEdges+=legal.length;
      const children=legal.map(x=>({id:x.id,p:visit(x.apply(),path.concat(x.id))}));
      if(JSON.stringify(s)!==before)throw Error("Parent mutated");
      const p=combine(s,children),matched=pairs(s,children),key=stateKey(s);
      // Guard the state compression: exact child sets plus summary/paired identities.
      const fingerprint=JSON.stringify(children.map(x=>[x.id,brief(x.p),sorted(x.p.ends)]));
      const unique=!seen.has(key);
      if(unique){
        seen.set(key,fingerprint);counts.uniqueParents++;
        const ph=phases[s.phase]??(phases[s.phase]={parents:0,branching:0,actionEdges:0,arrivalReach:0,terminalSignatureTotal:0});
        ph.parents++;ph.branching+=+(children.length>1);ph.actionEdges+=children.length;ph.arrivalReach+=+p.arrival;ph.terminalSignatureTotal+=p.ends.size;
      }else if(seen.get(key)!==fingerprint)throw Error("State compression changed successor opportunity: "+key);
      for(const pair of matched)add(totals,pair.type,pair,s,path,unique);
      return p;
    }
    const p=visit(A.root(seed),[]);
    if(counts.actionEdges!==counts.nodes-1||counts.deadEnds)throw Error("Tree accounting");
    rows.push({...counts,root:brief(p)});
  }
  for(const row of Object.values(totals)){
    for(const m of ["arrival","closure","retry","next","endCount","arrivalNet","earlierArrival"])if(Object.values(row[m]).reduce((a,b)=>a+b,0)!==row.pairs)throw Error("Pair denominator");
    if(Object.values(row.relation).reduce((a,b)=>a+b,0)!==row.pairs||row.pathPairs<row.pairs)throw Error("Set denominator");
  }
  return {rows,phases,contrasts:totals};
}
module.exports={audit,terminal,combine,brief,relation,pairs};

if(require.main===module){
  const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
  const root=path.resolve(__dirname,"../../..");
  const files=["projects/04/campaign.js","research/04/current-atlas/model.js","research/04/playability/opportunity-audit.cjs"];
  const hashes={};
  for(const file of files)hashes[file]=crypto.createHash("sha256").update(fs.readFileSync(path.join(root,file))).digest("hex");
  function read(file,expected){
    const bytes=fs.readFileSync(path.join(root,file));
    const blob=crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
    if(blob!==expected)throw Error("Registered source changed: "+file);
    return bytes.toString("utf8");
  }
  const win={};vm.runInNewContext(read(files[0],"a8f4f9a2f25789e59791d9628744274103e3dbae"),{window:win});
  const mod={exports:{}};vm.runInNewContext(read(files[1],"091457ea95c0688b8a9353c6f438f5f2c759519c"),{module:mod});
  const A=mod.exports(win.KVIS04),named=audit(A,win.KVIS04.seeds);
  const expected=[[3531,1583],[3024,1482],[5562,2351]];
  named.rows.forEach((r,i)=>{if(r.nodes!==expected[i][0]||r.terminalPaths!==expected[i][1])throw Error("Named atlas parity");});
  const custom=audit(A,Array.from({length:16},(_,i)=>"play-opportunity-"+String(i).padStart(3,"0")));
  console.log(JSON.stringify({runtime:process.version,hashes,named,custom},null,2));
}
