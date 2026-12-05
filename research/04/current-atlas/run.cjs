/* Reproduce the registered structural audit and policy comparison using Node. */
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p));
const files=["projects/04/campaign.js","projects/04/act-1.js","projects/04/chapter.js","projects/04/index.html","projects/04/act-1.html","projects/04/act-2.html","projects/04/act-3.html","projects/04/act-4.html","projects/04/campaign.css","assets/theme.css","projects/04/sahara-opening.webp",...Array.from({length:4},(_,i)=>"projects/04/act-"+(i+1)+"-art.webp"),"research/04/current-atlas/model.js","research/04/current-atlas/policies.js"];
const hashes=Object.fromEntries(files.map(p=>[p,crypto.createHash("sha256").update(read(p)).digest("hex")]));
const engine=read(files[0]),blob=crypto.createHash("sha1").update("blob "+engine.length+"\0").update(engine).digest("hex");
if(blob!=="a8f4f9a2f25789e59791d9628744274103e3dbae")throw Error("Engine differs from registered baseline; register a new run.");
const w={};vm.runInNewContext(engine.toString("utf8"),{window:w});
const A=require("./model.js")(w.KVIS04),P=require("./policies.js")(A);
const atlas=w.KVIS04.seeds.map(seed=>{let nodes=0,blocked=0,settled=0,deadEnds=0;A.walk(seed,(_s,_p,a,o)=>{nodes++;blocked+=a.filter(x=>x.issues.length).length;if(o){if(o.kind==="dead-end")deadEnds++;else settled++;}});return {seed,nodes,blocked,settled,deadEnds};});
console.log(JSON.stringify({node:process.version,engineBlob:blob,hashes,atlas,...P.evaluate()},null,2));
