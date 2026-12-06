"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),root=path.resolve(__dirname,"../../..");
const files=["research/shared/finance/contracts.cjs","research/shared/finance/run.cjs","research/shared/literature/2026-12-06-contract-financing-protocol.md","tests/shared/contracts.test.mjs"];
const hashes=Object.fromEntries(files.map(p=>[p,crypto.createHash("sha256").update(fs.readFileSync(path.join(root,p))).digest("hex")]));
console.log(JSON.stringify({node:process.version,v8:process.versions.v8,platform:process.platform,arch:process.arch,hashes,...require("./contracts.cjs").evaluate()},null,2));
