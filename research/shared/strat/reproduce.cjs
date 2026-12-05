const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const data=JSON.parse(fs.readFileSync("research/shared/strat/atlas.js","utf8").match(/const DATA=(.*);\n/)[1]);
const sources=["research/02/results/2026-11-19-plant-late.md","research/03/results/2026-11-24-depth-liquidity/depth.csv","projects/04/campaign.js"].map(p=>fs.readFileSync(p,"utf8"));
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");};
assert.deepEqual(sources.map(blob),data.blobs);
const sandbox={window:{}};vm.runInNewContext(sources[2],sandbox);const E=sandbox.window.KVIS04;
function extract2(src){return src.split("\n").flatMap(l=>{let m=l.match(/^\| \**(\d+) \/ (\d+)\** \| (?:yes|no) \| ([\d.]+) \| \**([\d.]+)\** \| ([\d.]+) \|/);return m?[{dry:+m[1],cost:+m[2],never:20.63,always:+m[3],signal:+m[4],oracle:+m[5]}]:[]});}
function extract3(src){const csv=src.trim().split("\n"),head=csv.shift().split(",");if(csv.length!==1024)throw Error("CSV rows");return csv.map(l=>Object.fromEntries(l.split(",").map((v,i)=>[head[i],v.replace(/^"|"$/g,"")]))).filter(r=>r.scope==="S2"&&r.type==="pool"&&r.shape==="hard").map(r=>({difficulty:r.diff,cap:+r.Q,recovery:+r.r,wait:+r.mMax,dhow:+r.dhow_scored_E,junk:+r.junk_scored_E}));}
function classify(E,cash,vigor,salt){
 const root=E.create("copper","plain",true,false);if(!E.startTaghaza(root,12,1)||root.phase!=="halt")throw Error("Invalid root");
 Object.assign(root,{cash,vigor,salt});root.load=E.currentLoad(root);
 const clone=s=>JSON.parse(JSON.stringify(s)),plans=[7,8,10].flatMap(water=>[false,true].map(rest=>({water,rest,guide:true,letter:true})));
 let legal=0,returnable=0,success=[],before=JSON.stringify(root);
 for(const p of plans){let a=clone(root);if(E.depart(a,p).issues.length)continue;legal++;if(E.wait(a)||a.phase!=="missed"||!E.retreat(a))continue;returnable++;for(const q of plans){const b=clone(a);if(E.depart(b,q).issues.length)continue;if(E.wait(b)||b.phase!=="walata")continue;success.push(cash-b.cash);}}
 if(JSON.stringify(root)!==before)throw Error("mutation");const min=success.length?Math.min(...success):null;
 return {cash,vigor,salt,legal,returnable,pairs:success.length,min,near:success.filter(x=>x<=min+2).length,regime:success.length?3:returnable?2:legal?1:0};
}
function grid4(E){const a=[];for(let salt=0;salt<=2;salt++)for(let vigor=45;vigor<=95;vigor+=5)for(let cash=0;cash<=50;cash+=2)a.push(classify(E,cash,vigor,salt));return a;}
assert.deepEqual([extract2(sources[0]),extract3(sources[1]),grid4(E)],[data.w2,data.w3,data.w4]);
const w=[[14,65,1],[15,65,1],[17,65,1],[17,52,1],[17,53,1],[34,95,2],[33,95,2]].map(x=>classify(E,...x));
assert.equal(w[0].legal,0);assert.equal(w[1].legal,1);assert.equal(w[2].returnable,1);assert.equal(w[3].legal,0);assert.equal(w[4].legal,1);assert.equal(w[5].regime,3);assert.notEqual(w[6].regime,3);
console.log("24 + 144 + 858 regime cells match; seven guard witnesses pass");
