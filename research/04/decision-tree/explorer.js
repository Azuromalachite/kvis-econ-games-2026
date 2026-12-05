(function ui(window,document){
"use strict";
const A=window.SaltRoadDecisionAtlas;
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
function selectNode(n){
 selected=n;updateHighlight();showDetail(n);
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
reset();
})(window,document);
