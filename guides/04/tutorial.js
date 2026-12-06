(() => {
"use strict";
const C=window.KVIS04, by=id=>document.getElementById(id);
const node=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;};
function integer(id,min,max){
  const raw=by(id).value;if(!/^\d+$/.test(raw))throw new Error("Enter a whole number in the stated range.");
  const n=Number(raw);if(n<min||n>max)throw new Error("Value outside the stated range.");return n;
}
function show(id,fn){try{by(id).textContent=fn();}catch(err){by(id).textContent=err.message;}}
function listen(ids,fn){for(const id of ids)by(id).addEventListener("input",fn);fn();}
function allowed(plan){return plan.issues.length?"Blocked: "+plan.issues.join(" "):"Eligible under model guards.";}
listen(["teacher-seed","teacher-mode"],()=>{
  const u=new URL("../../projects/04/act-1.html",location.href);
  u.searchParams.set("seed",by("teacher-seed").value);u.searchParams.set("mode",by("teacher-mode").value);
  by("teacher-link").href=u.href;by("teacher-url").value=u.href;
});
for(const k of C.kits){const o=node("option",k.label);o.value=k.id;by("pack-kit").append(o);}
listen(["pack-kit","pack-water","pack-forage"],()=>show("pack-result",()=>{
  const p=C.act1Plan(by("pack-water").checked,by("pack-kit").value,by("pack-forage").checked);
  return p.mass+"/"+C.MAX_LOAD+" load units · "+p.funds+" coins held · projected condition "+p.projectedVigor+"/100.\n"+allowed(p);
}));
listen(["salt-cash","salt-water","salt-slabs"],()=>show("salt-result",()=>{
  const p=C.saltPlan({cash:integer("salt-cash",0,200)},integer("salt-water",8,12),integer("salt-slabs",0,3));
  return p.mass+"/"+C.MAX_LOAD+" units · "+p.cash+" coins left.\n"+allowed(p);
}));
listen(["cross-cash","cross-vigor","cross-salt","cross-water","cross-guide","cross-letter","cross-rest"],()=>show("cross-result",()=>{
  const p=C.agreement({cash:integer("cross-cash",0,200),vigor:integer("cross-vigor",0,100),salt:integer("cross-salt",0,2)},
    {guide:by("cross-guide").checked,letter:by("cross-letter").checked,water:integer("cross-water",7,10),rest:by("cross-rest").checked});
  return p.mass+"/"+C.MAX_LOAD+" units · "+p.cash+" coins left.\n"+allowed(p);
}));
listen(["market-sold","market-route"],()=>show("market-result",()=>{
  const r=C.market({cash:30,funding:98,salt:2},integer("market-sold",0,2),by("market-route").value);
  let s=r.revenue+" coins realized sale proceeds · "+r.net+" net cash return · "+r.unsold+" slab(s) held.";
  if(!r.unsold)return s+"\nNo salt for onward trade.";
  s+="\nReserve "+r.route.cost+" coins; break-even first-slab Malli offer "+r.breakEvenFirstSlab.toFixed(1)+" coins. ";
  return s+(r.cash>=r.route.cost?"Onward commitment eligible, not a realized sale.":"Insufficient cash for this commitment.");
}));
const questions=[
  ["Ibn Battuta describes a 25-day journey from Sijilmasa to Taghaza.","source","S01: location-specific travel report."],
  ["The apprentice camel can carry exactly 160 load units.","model","S01 does not establish this limit; it is the playable model's capacity."],
  ["Ibn Battuta reports enslaved workers of the Massufa extracting salt at Taghaza.","source","S01: particular historical labor context; not a claim about all trade."],
  ["A guide costs four trial coins in the classroom crossing.","model","A game fee; S01 reports the historical takshif payment in gold mithqals, not this guide fee."],
  ["Al-Bakri reports salt duties in eleventh-century Ghana.","comparison","S02: different period and polity, not a 1352 Mali tariff."],
  ["Ibn Khaldun records an informant's account of Mansa Musa's 1324 gold convoy.","comparison","S08: dated later chronicler's report, not an audited fiscal inventory."]
];
const picks=questions.map(([q])=>{
  const row=node("div");row.className="edu-quiz-item";const label=node("label",q),select=node("select"),feedback=node("p");
  for(const [value,text] of [["","Choose…"],["source","Reported in a particular 1352 source"],["model","Classroom model assumption"],["comparison","Dated historical comparison"]]){const opt=node("option",text);opt.value=value;select.append(opt);}
  label.append(select);row.append(label,feedback);by("quiz").append(row);
  select.addEventListener("change",()=>{feedback.textContent="";by("quiz-score").textContent="";});
  return {select,feedback};
});
by("quiz-check").addEventListener("click",()=>{
  let correct=0,answered=0;
  picks.forEach(({select,feedback},i)=>{
    if(!select.value){feedback.textContent="Choose a classification.";return;}
    answered++;const ok=select.value===questions[i][1];if(ok)correct++;
    feedback.textContent=(ok?"Correct. ":"Not quite. ")+questions[i][2];
  });
  by("quiz-score").textContent=correct+"/"+questions.length+" correct; "+answered+" answered.";
});
let epoch=0;
function reset(){epoch++;by("comparison").replaceChildren();by("compare-status").textContent="";}
for(const id of ["file-a","file-b"])by(id).addEventListener("change",reset);
async function read(id){const f=by(id).files[0];if(!f||f.size>C.trace.MAX_BYTES)throw new Error("Choose two compatible strategy JSON files (at most 32 KiB each).");return C.trace.parse(await f.text());}
function column(title,v){
  const box=node("section");box.append(node("h4",title),node("p",v.outcome.ending+" · "+v.outcome.net+" net coins · "+v.outcome.delivered+" slabs delivered · "+v.outcome.days+" days · "+v.outcome.reserve+" coins reserved."));
  const list=node("ol");for(const f of v.frames)list.append(node("li",C.trace.describe(f.action)+" · day "+f.day+" · "+f.cash+" coins"));box.append(list);return box;
}
by("compare").addEventListener("click",async()=>{
  reset();const current=epoch;
  try{
    const [a,b]=await Promise.all([read("file-a"),read("file-b")]);if(current!==epoch)return;
    if(a.trace.seed!==b.trace.seed)throw new Error("Different seeds: use two runs with the same seed for a matched comparison.");
    const d=C.trace.compare(a,b),grid=node("div");grid.className="edu-compare-grid";grid.append(column("Strategy A",a),column("Strategy B",b));
    by("comparison").append(node("h4","Matched seed: "+a.trace.seed),node("p","B minus A: "+d.netDifference+" net coins; "+d.deliveredDifference+" delivered slabs; "+d.daysDifference+" recorded days."),grid);
    by("compare-status").textContent="Both traces replayed successfully. Self-reported strategy comparison only.";
  }catch(err){if(current===epoch)by("compare-status").textContent="Cannot compare: "+err.message;}
});
})();
