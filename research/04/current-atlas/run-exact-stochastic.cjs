"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p));
const files=["projects/04/campaign.js","research/04/current-atlas/model.js","research/04/current-atlas/exact-stochastic.cjs","research/04/current-atlas/run-exact-stochastic.cjs","research/04/pre-registrations/2026-12-06-exact-stochastic.md","tests/04/exact-stochastic.test.mjs"];
const pins={[files[0]]:"a8f4f9a2f25789e59791d9628744274103e3dbae",[files[1]]:"091457ea95c0688b8a9353c6f438f5f2c759519c"};
for(const [p,v] of Object.entries(pins)){const b=Buffer.from(read(p).toString("utf8").replace(/\r\n/g,"\n"));if(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==v)throw Error("Registered source drift "+p);}
const S=require("./exact-stochastic.cjs")(read(files[0]).toString("utf8"),require("./model.js"));
console.log(JSON.stringify({node:process.version,v8:process.versions.v8,platform:process.platform,arch:process.arch,pins,hashes:Object.fromEntries(files.map(p=>[p,crypto.createHash("sha256").update(read(p)).digest("hex")])),...S.evaluate()},null,2));
