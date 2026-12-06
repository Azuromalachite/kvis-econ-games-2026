/* Reproduce registered risk study; full traces go outside Git. */
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p));
const paths=["projects/04/campaign.js","projects/04/act-1.js","projects/04/chapter.js","projects/04/index.html","projects/04/act-1.html","projects/04/act-2.html","projects/04/act-3.html","projects/04/act-4.html","projects/04/campaign.css","assets/theme.css","projects/04/sahara-opening.webp",...Array.from({length:4},(_,i)=>"projects/04/act-"+(i+1)+"-art.webp"),...["model.js","policies.js","risk-sensitive.cjs","run-risk-sensitive.cjs"].map(p=>"research/04/current-atlas/"+p),"research/04/pre-registrations/2026-12-06-risk-sensitive.md","tests/04/risk-sensitive.test.mjs"];
const hashes=Object.fromEntries(paths.map(p=>[p,crypto.createHash("sha256").update(read(p)).digest("hex")]));
const blob=p=>{const b=Buffer.from(read(p).toString("utf8").replace(/\r\n/g,"\n"));return crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");};
const pins={"projects/04/campaign.js":"a8f4f9a2f25789e59791d9628744274103e3dbae","research/04/current-atlas/model.js":"091457ea95c0688b8a9353c6f438f5f2c759519c","research/04/current-atlas/policies.js":"5e9ad7370be2edff5bbc9b987443dffec78efc52"};
for(const [p,v] of Object.entries(pins))if(blob(p)!==v)throw Error("Registered source drift: "+p);
const w={};vm.runInNewContext(read(paths[0]).toString("utf8"),{window:w});
const A=require("./model.js")(w.KVIS04),P=require("./policies.js")(A),R=require("./risk-sensitive.cjs")(A,P);
console.log(JSON.stringify({node:process.version,v8:process.versions.v8,platform:process.platform,arch:process.arch,pins,hashes,...R.evaluate()},null,2));
