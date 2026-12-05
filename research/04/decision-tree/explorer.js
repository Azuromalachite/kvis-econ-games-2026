(function ui(window,document){
"use strict";
const A=window.SaltRoadDecisionAtlas;
const analysis=window.SaltRoadAtlasAnalysis.analyze();
const view=document.getElementById("analysis-view");
const by=id=>document.getElementById(id);
const tree=by("tree"),detail=by("detail"),comparison=by("comparison"),show=by("show-blocked");
const rows=new Map();
let selected=null,serial=0;
const key=path=>JSON.stringify(path);
const markers={setting:"○",choice:"↳",mandatory:"!",automatic:"!",blocked:"×",terminal:"◆"};
function el(tag,value,cls){
 const e=document.createElement(tag);
 if(value!==undefined)e.textContent=value;
 if(cls)e.className=cls;
 return e;
}
function addLedger(parent,n){
 const l=A.ledger(n),dl=el("dl",undefined,"ledger");
 const entries=[
 ["Cash (trial coins)",l.cash],["Crew water (nights)",l.water],["Camel condition / 100",l.vigor],
 [n.result?"Unsold salt (slabs)":"Salt held (slabs)",l.salt],["Elapsed days",l.days],["Crossing attempts",l.attempts],
 ["Buyer advance outstanding",l.obligation],["Available after obligations and reserve",l.available],["Salt delivered to Walata",l.delivered],
 ["Onward reserve",l.reserve],["Unfunded obligations",l.unfunded],["Net cash return at close",l.net]];
 for(const [label,value] of entries){
  dl.append(el("dt",label),el("dd",value==null?"—":String(value)));
 }
 parent.append(dl);
}
function addIssues(parent,n){
 if(n.issues?.length){
  const ul=el("ul",undefined,"blocked-note");
  for(const issue of n.issues)ul.append(el("li",issue));
  parent.append(ul);
 }
}
function isPrefix(path,full){return path.length<=full.length&&path.every((v,i)=>v===full[i]);}
function updateHighlight(){
 for(const {n,row,select} of rows.values()){
  const active=key(n.path)===key(selected.path);
  row.classList.toggle("selected",active);
  row.classList.toggle("selected-path",isPrefix(n.path,selected.path));
  if(active)select.setAttribute("aria-current","true");else select.removeAttribute("aria-current");
 }
}
function showDetail(n){
 detail.replaceChildren();
 detail.append(el("h3",n.label),el("p",`${n.kind} · ${n.stage}`, "eyebrow"),el("p",n.path.join(" / ")||"Root","trail"));
 if(n.plan)detail.append(el("p",`Proposed load: ${n.plan.mass} units · purse after loadout: ${n.plan.cash} coins (before subsequent travel or advances).`));
 if(n.kind==="blocked")detail.append(el("p","This proposal is rejected; the ledger below is the unchanged parent state. Select another proposal to revise it.","small"));
 if(n.s?.event&&["meeting","missed"].includes(n.stage))detail.append(el("p",`Engine scenario event: ${n.s.event}. This research tool reveals future conditions; the game does not.`,"small"));
 if(n.kind==="terminal")detail.append(el("p",n.result?.onward?"Walata reached; funds reserved for a future journey. No Malli proceeds realized.":n.s.phase==="walata"?"Walata account settled.":"Safe early closure; any buyer advance remains refundable."));
 if(n.result){const r=n.result;detail.append(el("p",`Sold: ${r.sold} slabs · received at Walata: ${r.revenue} coins · refund: ${r.refund} · release fee: ${r.fee}.`));if(r.onward)detail.append(el("p",`Modeled onward route: ${r.route.days} days · break-even average price: ${r.breakEven.toFixed(1)} coins per slab · modeled gain relative to selling here: ${r.low} to ${r.high} coins. No future cash is booked.`));}
 addIssues(detail,n);addLedger(detail,n);
 comparison.replaceChildren();
 const match=A.compare(n);
 if(!match){comparison.append(el("p","Select a financing branch or a later node to compare.","small"));return;}
 if(match.limited)comparison.append(el("p","Market contract choices differ between agreements. Comparison stops at the Walata arrival state.","small"));
 const grid=el("div",undefined,"compare-grid");
 for(const [title,entry] of [["Selected agreement",match.actual],["Alternative agreement",match.other]]){
  const card=el("div",undefined,"compare-card"),node=entry.node;
  card.append(el("h4",title),el("p",node.deal==="pledged"?"Buyer advance":"Independent"),el("p",node.label,"small"));
  if(entry.missing)card.append(el("p",`Next action unavailable: ${entry.missing}`,"blocked-note"));
  if(entry.blocked)card.append(el("p","Path blocked here.","blocked-note"));
  addIssues(card,node);addLedger(card,node);
  const jump=el("button","Inspect this node","jump");jump.type="button";
  jump.addEventListener("click",()=>openPath(node.path));
  card.append(jump);grid.append(card);
 }
 comparison.append(grid);
}

function classify(n){
 const r=analysis.get(n);
 if(n.kind==="blocked")return ["blocked","Blocked"];
 if(view.value==="reach")return r.arrival?["good","Arrival reachable"]:["bad","Early closure only"];
 if(view.value==="return")return r.best? [r.best.net>0?"good":r.best.net<0?"bad":"neutral","Best local net "+r.best.net]:["neutral","No local settlement"];
 if(view.value==="pareto"){
  if(r.dominatedBy)return ["bad","Sibling dominated"];
  if(n.kind==="terminal")return r.nondominated?["good","On frontier"]:["neutral","Off frontier"];
  return ["neutral","Not shown dominated"];
 }
 if(view.value==="critical"){
  const c=r.children.filter(x=>x.n.kind!=="blocked");
  return c.length>1&&n.seed&&c.some(x=>x.arrival)&&c.some(x=>!x.arrival)?["bad","Arrival-critical"]:["neutral","No arrival flip"];
 }
 return ["neutral",""];
}
function paint(entry){
 const [color,label]=classify(entry.n);
 entry.row.dataset.analysis=color;
 entry.select.textContent=markers[entry.n.kind]+" "+entry.n.label+(view.value==="kind"?"":" · "+label);
}
function changeView(){
 const legends={kind:"Decision types; blocked proposals remain visible unless filtered.",reach:"Reachable means at least one accepted continuation reaches Walata.",return:"Best attainable local-settlement net cash, not expected return; onward commitments excluded.",pareto:"Sibling dominance compares entire attainable Pareto sets; terminal frontier is within scenario, agreement and goal.",critical:"Arrival-critical if valid sibling choices differ in whether arrival remains possible; excludes blocked proposals."};
 by("analysis-legend").textContent=legends[view.value];
 for(const e of rows.values())paint(e);
}
function table(parent,headers,data){
 const wrapper=el("div",undefined,"analysis-table"),t=el("table"),head=el("thead"),tr=el("tr");
 for(const h of headers){const th=el("th",h);th.scope="col";tr.append(th);}
 head.append(tr);t.append(head);const body=el("tbody");
 for(const row of data){
  const line=el("tr");
  for(const [i,v] of row.entries()){
   const cell=el(i===0?"th":"td");
   if(i===0)cell.scope="row";
   if(typeof v==="object"&&v!==null)cell.append(v);else cell.textContent=String(v??"—");
   line.append(cell);
  }body.append(line);
 }t.append(body);wrapper.append(t);parent.append(wrapper);
}
function jumpTo(path,label){
 const b=el("button",label,"jump");b.type="button";b.addEventListener("click",()=>openPath(path));return b;
}
function showAnalysis(n){
 const parent=by("node-analysis"),r=analysis.get(n);
 parent.replaceChildren();
 if(n.kind==="blocked"){parent.append(el("p","Rejected proposal: no accepted continuation.","small"));return;}
 parent.append(el("p",r.arrival?"Walata remains reachable.":"No continuation reaches Walata."));
 table(parent,["Metric","Value"],[
  ["Terminal continuations",r.total],["Walata arrival continuations",r.arrival],["Positive net cash at arrival/closure",r.positive],
  ["Onward commitments",r.onward],["Early closure continuations",r.early],["Best local net (coins)",r.best?.net??"—"],
  ["Behavior-equivalent histories",analysis.classSize(r)],["Distinct nondominated goal/vectors below",r.front.length]
 ]);
 if(r.best)parent.append(jumpTo(r.best.path,"Inspect best local settlement"));
 if(r.dominatedBy)parent.append(el("p","A sibling covers this branch's entire attainable frontier and has strictly better attainable possibilities."),jumpTo(r.dominatedBy,"Inspect dominating sibling"));
 if(n.kind==="terminal")parent.append(el("p",r.nondominated?"On the terminal frontier for this scenario, agreement and goal.":"Dominated within this scenario, agreement and goal."));
 if(n.seed){
  const valid=r.children.filter(c=>c.n.kind!=="blocked");
  if(valid.length>1){
   parent.append(el("h4","Accepted alternatives"));
   table(parent,["Action","Arrival reachable","Best local net","Dominated"],valid.map(c=>[jumpTo(c.n.path,c.n.label),c.arrival?"Yes":"No",c.best?.net??"—",c.dominatedBy?"Yes":"No"]));
  }
 }
}
function showSummary(){
 const s=analysis.summary,parent=by("analysis-summary");
 parent.replaceChildren();
 table(parent,["Metric","Count"],[["Tree nodes",s.nodes],["Accepted terminal paths",s.terminal],["Positive net cash arrival paths",s.positiveArrival],["Internal states without arrival continuation",s.arrivalDeadInternal],["Behavior equivalence classes",s.behaviorClasses],["Repeated classes",s.repeatedClasses],["Histories beyond one per class",s.mergedHistories],["Unique terminal goal/vectors within scenario and agreement",s.outcomeVectors],["Paths on scoped Pareto frontier",s.nondominatedPaths]]);
 parent.append(el("h3","Constraint bottlenecks"),el("p","Counts overlap: a blocked proposal may violate several guards. Denominator: "+s.blocked+" blocked proposals.","small"));
 table(parent,["Guard","Blocked proposals"],Object.entries(s.constraints).sort((a,b)=>b[1]-a[1]));
 parent.append(el("h3","Decision criticality"),el("p","Only valid alternatives in fixed scenarios; local return spread is conditional on at least two alternatives having local settlement continuations.","small"));
 table(parent,["Stage","Choice nodes","Arrival flip","Positive cash flip","Mean local spread","Max spread","Dominated edges"],Object.entries(s.critical).map(([stage,c])=>[stage,c.nodes,c.arrivalFlip,c.positiveFlip,c.localRangeNodes?(c.localRangeSum/c.localRangeNodes).toFixed(1):"—",c.localRangeNodes?c.localRangeMax:"—",c.dominated]));
 parent.append(el("h3","Matched financing sequences"),el("p","Compare exact action sequences up to arrival or early closure, removing only the financing choice. No contract-specific market actions are compared.","small"));
 table(parent,["Scope","Both","Independent only","Advance only"],Object.entries({Arrival:s.financing.arrival,"Arrival with salt":s.financing.eligibleArrival,"Early closure":s.financing.early}).map(([label,c])=>[label,c.both,c.independentOnly,c.advanceOnly]));
 for(const [type,example] of Object.entries(s.financing.examples))parent.append(jumpTo(example.path,"Inspect "+type+" arrival"),jumpTo(example.blockedPath,"Inspect first blocked counterpart"));
 table(parent,["Exclusive path type","First blocking guard","Count"],Object.entries(s.financing.firstBlock).flatMap(([type,counts])=>Object.entries(counts).map(([guard,count])=>[type,guard,count])));
 parent.append(el("h3","Perfect-foresight upper bounds"),el("p","Maximize net cash among local Walata settlements. Scenario and future events are known; these are not recommended information-constrained student policies.","small"));
 table(parent,["Scenario","Financing","Best net","Tied paths","Inspect"],s.optima.map(o=>[o.seed,o.deal,o.net,o.ties,jumpTo(o.path,"Best path")]));
}

function selectNode(n){
 selected=n;updateHighlight();showDetail(n);showAnalysis(n);
}
function makeNode(n,parent){
 const li=el("li"),row=el("div",undefined,"node-row");
 row.dataset.kind=n.kind;li.dataset.kind=n.kind;
 const select=el("button",`${markers[n.kind]||""} ${n.label}`,"select-node");select.type="button";
 const childList=el("ul");childList.id=`atlas-branch-${++serial}`;childList.hidden=true;
 const expand=el("button", "+","expand");expand.type="button";
 expand.setAttribute("aria-label",`Expand ${n.label}`);expand.setAttribute("aria-expanded","false");expand.setAttribute("aria-controls",childList.id);
 const expandable=n.stage!=="end";
 expand.disabled=!expandable;
 if(!expandable){expand.textContent="·";expand.setAttribute("aria-label","No continuations");}
 row.append(expand,select);li.append(row,childList);parent.append(li);
 let built=false;
 function reveal(open){
  if(!expandable)return;
  if(open&&!built){
   for(const c of A.children(n))makeNode(c,childList);
   built=true;
  }
  childList.hidden=!open;
  expand.textContent=open?"−":"+";
  expand.setAttribute("aria-expanded",String(open));
  expand.setAttribute("aria-label",`${open?"Collapse":"Expand"} ${n.label}`);
  if(selected)updateHighlight();
 }
 select.addEventListener("click",()=>selectNode(n));
 expand.addEventListener("click",()=>reveal(childList.hidden));
 rows.set(key(n.path),{n,li,row,select,reveal});
 paint(rows.get(key(n.path)));
 li.hidden=n.kind==="blocked"&&!show.checked;
 return rows.get(key(n.path));
}
function openPath(path){
 let entry=rows.get(key([]));
 for(let i=0;i<path.length;i++){
  entry.reveal(true);entry=rows.get(key(path.slice(0,i+1)));
  if(!entry)return;
 }
 if(entry.n.kind==="blocked"&&!show.checked){show.checked=true;applyFilter();}
 selectNode(entry.n);entry.select.focus();entry.select.scrollIntoView?.({block:"nearest"});
}
function applyFilter(){
 for(const entry of rows.values())entry.li.hidden=entry.n.kind==="blocked"&&!show.checked;
}
function reset(){
 selected=null;rows.clear();tree.replaceChildren();const entry=makeNode(A.root(),tree);entry.reveal(true);selectNode(entry.n);
}
show.addEventListener("change",applyFilter);
by("reset").addEventListener("click",reset);
view.addEventListener("change",changeView);
reset();changeView();showSummary();
})(window,document);
