"use strict";
// Bounded, literal architecture audit; not a parser or a security sandbox.
const owners={
  "campaign.js":{layer:"engine",deps:[]},
  "artwork.js":{layer:"presentation",deps:["campaign.js"],api:["artwork"]},
  "dialogue.js":{layer:"presentation",deps:["campaign.js"],api:["dialogue"]},
  "feasibility.js":{layer:"presentation",deps:["campaign.js"],api:["agreement","MIN_VIGOR","MAX_LOAD","formatSalt","feasibility"]},
  "playability.js":{layer:"presentation",deps:["campaign.js"],api:["formatSalt","playability"]},
  "classroom.js":{layer:"presentation",deps:["campaign.js"],api:["classroom"]},
  "journey.js":{layer:"presentation",deps:["campaign.js"],api:["MAX_LOAD","journey"]},
  "trace.js":{layer:"replay",deps:["campaign.js"],api:["kits","normalizeSeed","act1Plan","create","startTaghaza","buyEmergencyWater","quitTaghaza","depart","wait","retreat","arrive","market","trace"]},
  "act-1.js":{layer:"controller",deps:["campaign.js","artwork.js","playability.js","dialogue.js","trace.js","classroom.js","journey.js"]},
  "chapter.js":{layer:"controller",deps:["campaign.js","artwork.js","playability.js","trace.js","classroom.js","journey.js"]}
};
const pages=["index.html","act-1.html","act-2.html","act-3.html","act-4.html"];
function architecture(files){
  const errors=[];
  for(const [name,rule] of Object.entries(owners)){
    if(typeof files[name]!=="string"){errors.push("missing module: "+name);continue;}
    if(!rule.api)continue;
    const src=files[name].replace(/\/\*[\s\S]*?\*\//g,"").replace(/^\s*\/\/[^\n]*/gm,"");
    if(/\b(?:sessionStorage|localStorage|fetch|XMLHttpRequest|sendBeacon)\b/.test(src))errors.push(name+": storage/network token");
    const aliases=["C","Campaign","E","window.KVIS04"];
    for(const alias of aliases){
      const escaped=alias.replace(/\./g,"\\.");
      for(const m of src.matchAll(new RegExp("\\b"+escaped+"\\s*\\.\\s*([A-Za-z_$][\\w$]*)","g")))if(!rule.api.includes(m[1]))errors.push(name+": unowned engine access "+m[1]);
      if(new RegExp("\\b"+escaped+"\\s*\\[").test(src))errors.push(name+": computed engine access requires review");
    }
  }
  for(const page of pages){
    if(typeof files[page]!=="string"){errors.push("missing page: "+page);continue;}
    const names=[...files[page].matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi)].map(m=>m[1]);
    if(new Set(names).size!==names.length)errors.push(page+": duplicate script");
    for(const [i,n] of names.entries()){
      if(!Object.hasOwn(owners,n)){errors.push(page+": unregistered script "+n);continue;}
      for(const d of owners[n].deps)if(!names.slice(0,i).includes(d))errors.push(page+": "+d+" must precede "+n);
      if(owners[n].layer==="controller"&&i!==names.length-1)errors.push(page+": controller must load last");
    }
    if(page!=="index.html"){
      const controller=page==="act-1.html"?"act-1.js":"chapter.js";
      if(!names.includes(controller))errors.push(page+": missing controller");
      if(page==="act-3.html"&&(!names.includes("feasibility.js")||!names.includes("dialogue.js")))errors.push(page+": missing act-specific aid");
    }
  }
  return errors;
}
function summarizeTree(raw){
  const files=raw.split("\0").filter(Boolean).map(line=>{
    const m=/^\d+ blob [0-9a-f]{40,64}\s+(\d+)\t([\s\S]+)$/.exec(line);
    if(!m)throw Error("unparsed or non-blob tracked tree entry");
    const bytes=Number(m[1]);if(!Number.isSafeInteger(bytes))throw Error("invalid byte count");
    return {path:m[2],bytes};
  });
  const groups=Object.create(null);
  for(const f of files){const kind=f.path.split("/")[0];const g=groups[kind]??(groups[kind]={files:0,bytes:0});g.files++;g.bytes+=f.bytes;}
  return {files:files.length,bytes:files.reduce((a,b)=>a+b.bytes,0),groups,largest:files.sort((a,b)=>b.bytes-a.bytes||(a.path<b.path?-1:a.path>b.path?1:0)).slice(0,10)};
}
function unavailable(reason){return {value:null,reason};}
function snapshot(run,files,withChecks=false){
  function value(args,parse){
    const r=run(args);if(!r||r.status!==0)return unavailable(r?.reason||"command failed");
    try{return {value:parse(r.stdout),reason:null};}catch(e){return unavailable(String(e.message||e));}
  }
  const revision=value(["git","rev-parse","HEAD"],s=>{const v=s.trim();if(!/^[0-9a-f]{40,64}$/.test(v))throw Error("bad revision");return v;});
  const tree=revision.value===null?unavailable("revision unavailable"):value(["git","ls-tree","-rlz",revision.value],summarizeTree);
  const dirty=value(["git","status","--porcelain=v1","-z","-uall"],s=>s.length>0);
  let arch;
  try{arch={value:architecture(files),reason:null};}catch(e){arch=unavailable(String(e.message||e));}
  const checks={};
  const commands={floor:["node","tests/floor-guard.mjs","--base","origin/main"],markers:["node","tests/check-conflict-markers.mjs"],week4:["node","--test","tests/04/page.test.mjs","tests/04/engine.test.mjs"],atlas:["node","--test","tests/04/current-atlas.test.mjs"],reproduction:["python3","-m","unittest","discover","-s","tests/shared","-p","test_reproducibility.py"]};
  for(const [k,args] of Object.entries(commands)){
    if(!withChecks){checks[k]=unavailable("checks not requested");continue;}
    const r=run(args);checks[k]=r&&Number.isInteger(r.status)?{value:{exit:r.status,passed:r.status===0},reason:null}:unavailable(r?.reason||"process unavailable");
  }
  return {contract:"kvis.health/1",revision,tree,dirty,architecture:arch,checks,
    reviewQueue:unavailable("not queried; no remote access by default"),
    browserRelease:unavailable("requires reviewed browser/device receipts"),
    independentReproduction:unavailable("operator snapshot is not independent evidence")};
}
module.exports={owners,pages,architecture,summarizeTree,snapshot};

if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process"),root=path.resolve(__dirname,"../../..");
 const args=process.argv.slice(2);
 if(args.some(x=>!["--checks","--architecture"].includes(x))){console.error("Unknown option");process.exit(2);}
 const files={};for(const n of [...Object.keys(owners),...pages]){
   try{files[n]=fs.readFileSync(path.join(root,"projects/04",n),"utf8");}catch(_err){files[n]=undefined;}
 }
 if(args.includes("--architecture")){const errors=architecture(files);console.log(JSON.stringify({errors},null,2));process.exit(errors.length?1:0);}
 const run=argv=>{
   if(argv[0]==="node"&&argv[1]==="tests/check-conflict-markers.mjs"&&!fs.existsSync(path.join(root,argv[1]))){
     return {status:null,stdout:"",reason:"canonical conflict-marker checker unavailable"};
   }
   const p=cp.spawnSync(argv[0],argv.slice(1),{cwd:root,encoding:"utf8",timeout:120000,maxBuffer:16*1024*1024});
   return {status:p.status,stdout:p.stdout,reason:p.error?.message??(p.status===0?null:"exit "+p.status)};
 };
 console.log(JSON.stringify(snapshot(run,files,args.includes("--checks")),null,2));
}
