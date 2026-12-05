/* Registered R05/R01 reproduction. Write JSON outside repository. */
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p));
const files=["projects/04/campaign.js","projects/04/act-1.js","projects/04/chapter.js","projects/04/index.html","projects/04/act-1.html","projects/04/act-2.html","projects/04/act-3.html","projects/04/act-4.html","projects/04/campaign.css","assets/theme.css","projects/04/sahara-opening.webp",...Array.from({length:4},(_,i)=>"projects/04/act-"+(i+1)+"-art.webp"),...["model.js","policies.js","resource-rules.cjs","resource-beliefs.cjs","insurance-information.cjs","run-insurance-information.cjs"].map(p=>"research/04/current-atlas/"+p),"research/04/pre-registrations/2026-12-06-insurance-information.md","tests/04/insurance-information.test.mjs"];
const hashes=Object.fromEntries(files.map(p=>[p,crypto.createHash("sha256").update(read(p)).digest("hex")]));
const engineText=read(files[0]).toString("utf8").replace(/\r\n/g,"\n");
const engineBytes=Buffer.from(engineText,"utf8");
const blob=crypto.createHash("sha1").update("blob "+engineBytes.length+"\0").update(engineBytes).digest("hex");
if(blob!=="a8f4f9a2f25789e59791d9628744274103e3dbae")throw Error("Engine drift");
const w={};vm.runInNewContext(engineText,{window:w});
const E=w.KVIS04,A=require("./model.js")(E),P=require("./policies.js")(A),R=require("./resource-rules.cjs")(A,E,P),B=require("./resource-beliefs.cjs")(A,E,R),I=require("./insurance-information.cjs")(A,E,R,B);
console.log(JSON.stringify({node:process.version,engineBlob:blob,hashes,...I.evaluate()},null,2));
