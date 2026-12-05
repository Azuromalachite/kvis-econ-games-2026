/* Reproduce the registered structural audit and policy comparison using Node. */
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p));
const files=["projects/04/campaign.js","projects/04/act-1.js","projects/04/chapter.js","projects/04/index.html","projects/04/act-1.html","projects/04/act-2.html","projects/04/act-3.html","projects/04/act-4.html","projects/04/campaign.css","assets/theme.css","projects/04/sahara-opening.webp",...Array.from({length:4},(_,i)=>"projects/04/act-"+(i+1)+"-art.webp"),"research/04/current-atlas/model.js","research/04/current-atlas/policies.js","research/04/current-atlas/index.html","research/04/current-atlas/explorer.js","research/04/current-atlas/run.cjs"];
const hashes=Object.fromEntries(files.map(p=>[p,crypto.createHash("sha256").update(read(p)).digest("hex")]));
const engineText=read(files[0]).toString("utf8").replace(/\r\n/g,"\n");
const engineBytes=Buffer.from(engineText,"utf8");
const blob=crypto.createHash("sha1").update("blob "+engineBytes.length+"\0").update(engineBytes).digest("hex");
if(blob!=="a8f4f9a2f25789e59791d9628744274103e3dbae")throw Error("Engine differs from registered baseline; register a new run.");
const w={};vm.runInNewContext(engineText,{window:w});
const A=require("./model.js")(w.KVIS04),P=require("./policies.js")(A);
const atlas=w.KVIS04.seeds.map(seed=>{let nodes=0,blocked=0,settled=0,deadEnds=0;A.walk(seed,(_s,_p,a,o)=>{nodes++;blocked+=a.filter(x=>x.issues.length).length;if(o){if(o.kind==="dead-end")deadEnds++;else settled++;}});return {seed,nodes,blocked,settled,deadEnds};});
const namedOracles=w.KVIS04.seeds.map(seed=>{const o=A.oracle(seed);return {seed,net:o.outcome.net,delivered:o.outcome.delivered,utility:A.utility(o.outcome),path:o.path};});
console.log(JSON.stringify({node:process.version,engineBlob:blob,hashes,atlas,namedOracles,...P.evaluate()},null,2));
