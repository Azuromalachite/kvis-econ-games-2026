"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const H=require("../../research/shared/reproducibility/health.cjs");
function actual(){
 const root=path.resolve(__dirname,"../../projects/04");
 return Object.fromEntries([...Object.keys(H.owners),...H.pages].map(n=>[n,fs.readFileSync(path.join(root,n),"utf8")]));
}
test("Week 4 ownership contract detects forbidden API and order drift",()=>{
 const files=actual();assert.deepEqual(H.architecture(files),[]);
 for(const [file,mutate,expect] of [
  ["playability.js",s=>s+"\nC.drawRendezvous('cedar',1);","unowned engine access"],
  ["classroom.js",s=>s+"\nC['save']({});","computed engine access"],
  ["journey.js",s=>s+"\nC.save({});","unowned engine access"],
  ["trace.js",s=>s+"\nC.save({});","unowned engine access"],
  ["artwork.js",s=>s+"\nlocalStorage.getItem('x');","storage/network token"],
  ["act-1.html",s=>s.replace('<script src="campaign.js" defer></script>',''),"must precede"],
  ["act-3.html",s=>s.replace('<script src="chapter.js" defer></script>','<script src="unregistered.js" defer></script><script src="chapter.js" defer></script>'),"unregistered script"]
 ]){
  const errors=H.architecture({...files,[file]:mutate(files[file])});
  assert.ok(errors.some(e=>e.includes(expect)),expect);
 }
});
test("health snapshot refuses missing or malformed evidence, retains command failures",()=>{
 const files=actual(),rev="a".repeat(40),tree="100644 blob "+rev+" 10\tprojects/a.js\0"+"100644 blob "+rev+" 20\tresearch/a.md\0";
 const run=args=>args[1]==="rev-parse"?{status:0,stdout:rev}:args[1]==="ls-tree"?{status:0,stdout:tree}:args[1]==="status"?{status:0,stdout:""}:args[1]==="--test"?{status:1,stdout:"failed"}:{status:null,reason:"timeout"};
 const v=H.snapshot(run,files,true);
 assert.equal(v.tree.value.files,2);assert.equal(v.tree.value.bytes,30);assert.equal(v.tree.value.largest[0].path,"research/a.md");assert.equal(v.dirty.value,false);
 assert.equal(v.checks.week4.value.passed,false);assert.equal(v.checks.floor.value,null);assert.equal(v.checks.floor.reason,"timeout");
 assert.equal(H.snapshot(run,files,false).checks.week4.value,null);
 assert.equal(H.snapshot(()=>({status:null,reason:"missing git"}),files).tree.value,null);
 assert.equal(H.snapshot(args=>args[1]==="ls-tree"?{status:0,stdout:"broken"}:run(args),files).tree.value,null);
 assert.equal(v.reviewQueue.value,null);assert.equal(v.browserRelease.value,null);
 assert.throws(()=>H.summarizeTree("invalid"));
});
