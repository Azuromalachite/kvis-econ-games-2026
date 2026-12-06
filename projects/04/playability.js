(() => {
"use strict";
const C=window.KVIS04;
const labels={taghaza:"Taghaza", "taghaza-short":"Camp six · water stop", "taghaza-returned":"Caravan cache · returned",halt:"Tisarahla · water halt",meeting:"Night-five meeting point",missed:"Night-seven meeting point",returned:"Tisarahla · returned",walata:"Walata · arrived"};
// Only already committed, visible resources. A null water day is not zero water.
// At a returned halt the last recorded travel water precedes the narrated refill.
function snapshot(run) {
  const last=run.days.at(-1);
  return {
    location:labels[run.phase]||"Expedition",
    practice:run.practice===true,days:run.days.length,cash:run.cash,
    salt:run.salt,vigor:run.vigor,water:last?.water??null,
    waterLabel:run.phase==="returned"?"Last travel water (before refill)":"Last recorded crew water",
    attempts:run.attempts
  };
}
function node(tag,txt){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;}
function render(host,run){
  const s=snapshot(run);
  const h=node("h3",(s.practice?"Practice ledger · ":"Current expedition · ")+s.location);
  const dl=node("dl");
  for(const [key,value] of [["Recorded days",s.days],["Purse",s.cash+" trial coins"],["Salt held",C.formatSalt(s.salt)],["Camel condition",s.vigor+"/100"],[s.waterLabel,s.water===null?"Not tracked at this stop":s.water+" nights"],["Departure attempts",s.attempts]])dl.append(node("dt",key),node("dd",String(value)));
  host.replaceChildren(h,dl);
  host.hidden=false;
}
function hide(host){host.replaceChildren();host.hidden=true;}
function planMessage(plan){
  return plan.issues.length?"Cannot commit yet: "+plan.issues.join(" ") :"Eligible under departure rules. This is a plan, not a guaranteed outcome.";
}
function onwardIssues(r){
  const issues=[];
  if(r.unsold<1)issues.push("Keep at least one slab for the onward trade.");
  if(r.cash<r.route.cost)issues.push("You need "+(r.route.cost-r.cash)+" more coins to fund this route.");
  return issues;
}
function waitingMessage(water){
  if(water<5)return "Waiting two nights would leave "+(water-2)+" nights; three are needed for the return. Turn back while there is water.";
  return "Wait: spend two nights of water, leaving "+(water-2)+". Return now: spend three nights of water, leaving "+(water-3)+". The water party's outcome is not known yet.";
}
C.playability={snapshot,render,hide,planMessage,onwardIssues,waitingMessage};
})();
