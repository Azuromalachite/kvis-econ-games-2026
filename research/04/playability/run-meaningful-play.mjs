import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import vm from "node:vm";
const require=createRequire(import.meta.url),root=new URL("../../../",import.meta.url);
const paths=["projects/04/campaign.js","research/04/current-atlas/model.js","research/04/playability/meaningful-play.cjs","research/04/playability/run-meaningful-play.mjs","research/04/pre-registrations/2026-12-06-meaningful-economic-play.md","tests/04/meaningful-play.test.mjs","projects/04/act-1.js","projects/04/chapter.js"];
const hashes={};for(const p of paths){const b=readFileSync(new URL(p,root));hashes[p]={sha256:createHash("sha256").update(b).digest("hex"),blob:createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")};}
if(hashes[paths[0]].blob!=="a8f4f9a2f25789e59791d9628744274103e3dbae"||hashes[paths[1]].blob!=="091457ea95c0688b8a9353c6f438f5f2c759519c")throw Error("Engine/adapter drift: register a new audit");
const window={};vm.runInNewContext(readFileSync(new URL(paths[0],root),"utf8"),{window});
const E=window.KVIS04,A=require("../current-atlas/model.js")(E),R=require("./meaningful-play.cjs");
console.log(JSON.stringify({node:process.version,v8:process.versions.v8,platform:process.platform,arch:process.arch,hashes,audit:R.audit(E,A)},null,2));
