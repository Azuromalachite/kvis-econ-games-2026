/* Research-only scripted stimuli. No participants, no optimization, no game state persisted. */
"use strict";
const FIXTURES=Object.freeze([
  {name:"ordinary",seed:"flint",actions:["kit:plain:1:0","salt:12:1","depart:1:1:10:0","wait","local:1"],expected:["walata",-24,57,42,1]},
  {name:"cache",seed:"cedar",actions:["kit:plain:1:0","salt:10:1","cache"],expected:["cache",-57,44,34,0]},
  {name:"close",seed:"copper",actions:["kit:plain:1:0","salt:12:1","depart:1:1:10:0","wait","retreat","close"],expected:["halt",-76,58,43,1]},
  {name:"retry",seed:"copper",actions:["kit:plain:1:0","salt:12:1","depart:1:1:10:0","wait","retreat","depart:1:1:10:1","wait","local:1"],expected:["walata",-43,68,50,2]}
].map(f=>Object.freeze({...f,actions:Object.freeze(f.actions),expected:Object.freeze(f.expected)})));
const actionName=id=>id.startsWith("kit:")?"pack":id.startsWith("salt:")?"load":id.startsWith("depart:")?"depart":id==="emergency"?"buy-water":id==="cache"?"return-cache":id==="arrive"?"auto-arrive":id;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function replay(A,J,fixture){
  let s=A.root(fixture.seed);const steps=[];
  for(const id of fixture.actions){
    const snapshot=JSON.stringify(s),before=s.days||[];
    const a=A.legal(s,true).find(x=>x.id===id);
    if(!a)throw Error("Illegal scripted action: "+id);
    const observation=A.observation(s),next=a.apply(),after=next.days||[];
    if(JSON.stringify(s)!==snapshot||!same(before,after.slice(0,before.length)))throw Error("Parent/ledger changed");
    const appended=after.slice(before.length);
    const segments=appended.length?J.segments(actionName(id),appended):[];
    if(segments.reduce((n,x)=>n+x.units,0)!==appended.length)throw Error("Unmapped ledger row");
    steps.push({id,observation,after:A.observation(next),segments});
    s=next;
  }
  if(s.phase!=="terminal")throw Error("Incomplete fixture");
  const all=steps.flatMap(x=>x.segments),moving=all.filter(x=>!x.stationary).reduce((n,x)=>n+x.units,0),stationary=all.filter(x=>x.stationary).reduce((n,x)=>n+x.units,0);
  const o=s.outcome;
  if(moving+stationary!==o.days||!same([o.kind,o.net,o.days,moving,o.attempts],fixture.expected))throw Error("Fixture outcome drift");
  return {name:fixture.name,seed:fixture.seed,steps,outcome:o,moving,stationary,idealSeconds:moving*0.4};
}
function audit(A,J){
  const rows=FIXTURES.map(f=>replay(A,J,f)),close=rows[2],retry=rows[3];
  if(!same(close.steps.slice(0,5),retry.steps.slice(0,5)))throw Error("Recovery comparison prefix drift");
  return rows;
}
module.exports={FIXTURES,replay,audit};
if(require.main===module){
  const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
  const root=path.resolve(__dirname,"../../.."),w={};
  const pins={"projects/04/campaign.js":"a8f4f9a2f25789e59791d9628744274103e3dbae","projects/04/journey.js":"91c167058db9c5fa64a52f33f33e8c57c58c3a7a","research/04/current-atlas/model.js":"091457ea95c0688b8a9353c6f438f5f2c759519c"};
  const hashes={};
  for(const [file,expected] of Object.entries(pins)){
    const b=fs.readFileSync(path.join(root,file)),blob=crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
    if(blob!==expected)throw Error("Study source drift: "+file);
    hashes[file]={blob,sha256:crypto.createHash("sha256").update(b).digest("hex")};
    if(file.startsWith("projects/"))vm.runInNewContext(b.toString("utf8"),{window:w});
  }
  const A=require("../current-atlas/model.js")(w.KVIS04);
  console.log(JSON.stringify({status:"synthetic moderator fixtures only",runtime:process.version,hashes,fixtures:audit(A,w.KVIS04.journey)},null,2));
}
