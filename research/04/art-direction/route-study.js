(() => {
"use strict";
const K=window.KVIS04,O=K.overworld,$=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg";
const el=(tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);parent.append(e);return e;};
const palette={north:"var(--good)",salt:"var(--gold)",approach:"var(--ice)",final:"var(--accent)"};
const road={};for(const [key,d] of Object.entries(O.paths))road[key]=el("path",{d,fill:"none",stroke:palette[key],"stroke-width":5,"stroke-dasharray":"9 8",opacity:.7},$("routes"));
const trace=el("path",{fill:"none","stroke-width":7},$("routes"));
for(let i=0;i<12;i++)el("path",{d:"M680 "+(90+i*11)+" Q780 "+(45+i*13)+" 880 "+(130+i*13)+" T1000 "+(160+i*13),"stroke-width":1.5},$("ridges"));
function xy(position,key){const q=O.locate(position,key),path=road[q.path];return path.getPointAtLength(q.fraction*path.getTotalLength());}
for(const [name,pos,dx,dy] of [["Sijilmasa",0,0,-36],["Taghaza",25,-20,-30],["Tisarahla ?",35,-10,-30],["Meeting point",40,-45,42],["Walata",42,14,42]]){
 const p=xy(pos);el("circle",{cx:p.x,cy:p.y,r:8,fill:"var(--surface)",stroke:"var(--ink)","stroke-width":3},$("nodes"));const t=el("text",{x:p.x+dx,y:p.y+dy,"text-anchor":pos>38?"end":"middle"},$("nodes"));t.textContent=name;
}
let run=null,queue=[],active=null,mover=null,manual=false,automatic=false,last=null,frame=null;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
function marker(position,key){const p=xy(position,key);$("camel").setAttribute("transform","translate("+p.x+" "+p.y+")");}
function stop(){manual=false;automatic=false;last=null;if(frame!==null)cancelAnimationFrame(frame);frame=null;$("hold").dataset.moving="false";$("auto").textContent="Auto travel";}
function controls(){const moving=!!mover&&!mover.snapshot().done;$("hold").disabled=!moving||reduced.matches;$("auto").disabled=!moving||reduced.matches;$("skip").disabled=!moving;$("continue").disabled=!active||(mover&&!mover.snapshot().done);}
function draw(){const s=mover.snapshot();marker(s.position,s.path);$("meter").value=s.p;$("progress").textContent=s.day+" / "+active.days+" modeled travel units"+(s.done?" · reached "+O.label(active.to):"");
 const start=O.locate(active.from,active.path).fraction,lo=Math.min(start,s.fraction),hi=Math.max(start,s.fraction),length=road[s.path].getTotalLength();
 trace.setAttribute("d",O.paths[s.path]);trace.setAttribute("stroke",palette[s.path]);trace.setAttribute("stroke-dasharray","0 "+(lo*length)+" "+((hi-lo)*length)+" "+(length+1));
 if(s.done){const focused=document.activeElement;stop();controls();if(focused===$("hold")||focused===$("auto")||focused===$("skip")||focused===document.body)$("continue").focus();}}
function tick(now){frame=null;if(!mover||(!manual&&!automatic))return;if(last!==null)mover.advance(Math.min(.08,Math.max(0,(now-last)/1000)));last=now;draw();if(manual||automatic)frame=requestAnimationFrame(tick);}
function startMotion(){if(frame===null){last=null;frame=requestAnimationFrame(tick);}}
function nextSegment(){stop();active=queue.shift()||null;mover=null;trace.removeAttribute("d");$("meter").value=0;if(!active){reveal();return;}
 $("stage").textContent=active.path?"Travel · committed ledger":"Stationary · committed ledger";
 $("destination").textContent=active.path?O.label(active.from)+" → "+O.label(active.to):active.kind;marker(active.from,active.path||undefined);
 if(active.path){mover=O.motion(active,+$("pace").value);draw();}else{$("progress").textContent=active.days+" stationary modeled days/nights · no camel movement";$("meter").value=1;}
 controls();if(reduced.matches&&mover)$("skip").focus();else if(mover)$("hold").focus();else $("continue").focus();
}
function reveal(){active=null;mover=null;$("meter").value=1;$("stage").textContent="Decision";$("destination").textContent=O.label(O.project(run.days).at(-1).to);$("progress").textContent="Traversal finished. No additional economic action was taken.";$("ledger").textContent=run.days.map((r,i)=>(i+1)+". "+r.stage).join("\n");controls();renderChoices();$("choices").querySelector("button")?.focus();}
function button(label,action){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=action;$("choices").append(b);}
function commit(action){if(active||queue.length)return;const before=run?run.days.map(r=>({...r})):[];$("feedback").textContent="";const result=action();if(result===false||typeof result==="string"||result?.ok===false||result?.issues?.length){$("feedback").textContent=typeof result==="string"?result:result?.reason||result?.issues?.join(" ")||"Action blocked by the existing engine.";return;}
 queue=[...O.appended(before,run.days)];$("choices").replaceChildren();$("phase").textContent="Action committed. Complete presentation before the next decision.";nextSegment();}
function renderChoices(){$("choices").replaceChildren();if(!run){$("phase").textContent="Prepare at Sijilmasa";button("Depart with trade kit",()=>commit(()=>{run=K.create($("seed").value,"trade");return true;}));return;}
 $("phase").textContent="Committed phase: "+run.phase+" · cash "+run.cash+" · water "+run.water+" · camel "+run.vigor;
 switch(run.phase){
 case "taghaza":for(const water of [10,12])for(const salt of [1,2])button("Depart · "+water+" water, "+salt+" slabs",()=>commit(()=>K.startTaghaza(run,water,salt)));break;
 case "taghaza-short":button("Buy emergency water",()=>commit(()=>K.buyEmergencyWater(run)));button("Return to caravan cache",()=>commit(()=>K.quitTaghaza(run)));break;
 case "halt":case "returned":for(const water of [8,10])for(const rest of [false,true])button((rest?"Rest and depart":"Depart")+" ("+water+" water)",()=>commit(()=>K.depart(run,{guide:true,letter:true,water,rest})));break;
 case "meeting":if(run.event==="on-time")button("Meet water party and proceed",()=>commit(()=>K.arrive(run)));else{button("Wait two nights",()=>commit(()=>K.wait(run)));button("Return to Tisarahla",()=>commit(()=>K.retreat(run)));}break;
 case "missed":button("Return to Tisarahla",()=>commit(()=>K.retreat(run)));break;
 case "walata":case "taghaza-returned":$("feedback").textContent="End of route study. No onward travel or settlement invented.";break;
 }
}
$("hold").addEventListener("pointerdown",e=>{if(e.button!==0||$("hold").disabled)return;e.preventDefault();$("hold").focus();$("hold").setPointerCapture(e.pointerId);stop();manual=true;$("hold").dataset.moving="true";startMotion();});
for(const type of ["pointerup","pointercancel","lostpointercapture","blur"])$("hold").addEventListener(type,()=>{if(manual)stop();});
$("hold").addEventListener("keydown",e=>{if(![" ","ArrowRight"].includes(e.key)||$("hold").disabled)return;e.preventDefault();if(e.repeat)return;stop();manual=true;$("hold").dataset.moving="true";startMotion();});
$("hold").addEventListener("keyup",e=>{if([" ","ArrowRight"].includes(e.key)){e.preventDefault();if(manual)stop();}});
$("auto").onclick=()=>{if(automatic){stop();return;}stop();automatic=true;$("auto").textContent="Pause auto";startMotion();};
$("skip").onclick=()=>{if(mover){stop();mover.finishTraversal();draw();$("continue").focus();}};
$("continue").onclick=()=>{if(!active||(mover&&!mover.snapshot().done))return;nextSegment();};
window.addEventListener("blur",stop);document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});reduced.addEventListener("change",()=>{const focused=document.activeElement;stop();controls();if(reduced.matches&&mover&&!mover.snapshot().done&&(focused===$("hold")||focused===$("auto")))$("skip").focus();});
$("reset").onclick=()=>{stop();run=null;queue=[];active=null;mover=null;trace.removeAttribute("d");$("meter").value=0;$("ledger").textContent="No completed segments.";$("feedback").textContent="";$("stage").textContent="Ready";$("destination").textContent="Prepare at Sijilmasa";$("progress").textContent="Choose a departure action below.";marker(0);controls();renderChoices();};
$("reset").click();
})();
