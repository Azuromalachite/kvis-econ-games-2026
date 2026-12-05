(() => {
"use strict";
const A=window.SaltAtlas,P=window.SaltPolicy,E=window.KVIS04;
const el=id=>document.getElementById(id);
let stack=[];
const COLS=[
  ["policy","Policy"],
  ["attempted","Runs"],
  ["settled","Settled"],
  ["deadEnds","Dead ends"],
  ["arrivals","Arrivals / 64"],
  ["delivered","Mean slabs"],
  ["netSettled","Mean net (settled)"],
  ["utility","Mean utility"],
  ["days","Mean days"],
  ["attempts","Mean attempts"],
  ["fallbacks","Total fallbacks"],
  ["oracleGap","Mean oracle gap"]
];
function render(){
 const {s,id}=stack[stack.length-1];
 const options=A.proposals(s),legal=options.filter(x=>!x.issues.length);
 el("path").textContent=stack.map(x=>x.id).join(" → ");
 el("back").disabled=stack.length<=1;
 el("observation").textContent=JSON.stringify(A.observation(s),null,2);
 el("hidden").textContent=JSON.stringify(s,null,2);
 el("status").textContent=s.phase==="terminal"?"Settled: "+s.outcome.kind:legal.length?legal.length+" legal / "+(options.length-legal.length)+" blocked":"Dead end: no legal continuation (not a settlement)";
 const box=el("choices");box.replaceChildren();
 for(const a of options){
  if(a.issues.length&&!el("blocked").checked)continue;
  const b=document.createElement("button");b.type="button";
  b.textContent=a.label+(a.forced?" (forced)":"")+(a.issues.length?" — "+a.issues.join("; "):"");
  b.disabled=!!a.issues.length;
  b.addEventListener("click",()=>{stack.push({s:a.apply(),id:a.id});render();});
  box.append(b);
 }
}
function reset(){
 const seed=E.normalizeSeed(el("seed").value);
 if(!seed){el("status").textContent="Invalid seed: enter 1–24 letters, digits, or hyphens (starting with a letter or digit).";return;}
 el("seed").value=seed;
 stack=[{s:A.root(seed),id:seed}];el("oracle-output").textContent="";render();
}
el("setup").addEventListener("submit",e=>{e.preventDefault();reset();});
el("back").addEventListener("click",()=>{if(stack.length>1){stack.pop();render();}});
el("blocked").addEventListener("change",render);
el("oracle").addEventListener("click",()=>{el("oracle-output").textContent=JSON.stringify(A.oracle(stack[0].s.seed),null,2);});
el("evaluate").addEventListener("click",()=>{
 const box=el("results");box.textContent="Computing…";
 setTimeout(()=>{
  try{
   const q=P.evaluate(),table=document.createElement("table"),head=document.createElement("tr");
   for(const [,label] of COLS){const c=document.createElement("th");c.scope="col";c.textContent=label;head.append(c);}
   const thead=document.createElement("thead");thead.append(head);table.append(thead);
   const tbody=document.createElement("tbody");
   for(const r of q.results){const tr=document.createElement("tr");for(const [f] of COLS){const c=document.createElement("td");c.textContent=typeof r[f]==="number"?Number(r[f].toFixed(3)):String(r[f]);tr.append(c);}tbody.append(tr);}
   table.append(tbody);const p=document.createElement("p");p.textContent="Training mean utility (32 seeds): "+Number(q.trainingUtility.toFixed(3))+"; learned history-action entries: "+q.policyEntries+".";
   box.replaceChildren(p,table);
  }catch(e){box.textContent="Evaluation failed: "+e.message;}
 },0);
});
reset();
})();
