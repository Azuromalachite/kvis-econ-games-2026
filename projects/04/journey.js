(() => {
"use strict";
const C=window.KVIS04;
const paths=[
  "M100 115 C230 110 340 120 460 225 S560 290 625 290",
  "M625 290 Q695 255 735 320 T821 350",
  "M821 350 Q840 370 862 369 T909 396",
  "M909 396 Q934 391 951 418"
];
const dry=["Taghaza → Tisarahla","Dry crossing · heat"];
// Read only the rows appended by an accepted action; never inspect seed, event or future profile.
function segments(action,rows){
  if(!Array.isArray(rows))throw Error("Journey rows required");
  const out=[];let i=0;
  function take(names,n,leg,from,to,label,stationary=false){
    if(n===0)return;
    const slice=rows.slice(i,i+n);
    if(slice.length!==n||slice.some(r=>!names.includes(r.stage)))throw Error("Unexpected journey ledger");
    i+=n;
    out.push({leg,from,to,label,stationary,units:n,records:slice.map(r=>({water:r.water,vigor:r.vigor}))});
  }
  switch(action){
    case "pack":take(["Sijilmasa → Taghaza"],25,0,0,1,"Sijilmasa → Taghaza");take(["Taghaza stop"],10,0,1,1,"Taghaza · stationary stop",true);break;
    case "load":if(rows.length===6)take(dry,6,1,0,.6,"Taghaza → camp six");
      else {take(dry,10,1,0,1,"Taghaza → Tisarahla");take(["Tisarahla stop"],3,1,1,1,"Tisarahla · stationary stop",true);}break;
    case "buy-water":take(dry,4,1,.6,1,"Camp six → Tisarahla");take(["Tisarahla stop"],3,1,1,1,"Tisarahla · stationary stop",true);break;
    case "return-cache":take(["Return to caravan cache"],3,1,.6,.3,"Camp six → caravan cache");break;
    case "depart":if(rows[0]?.stage==="Rest at Tisarahla")take(["Rest at Tisarahla"],1,2,0,0,"Tisarahla · rest day",true);
      take(["Tisarahla → meeting point"],5,2,0,1,"Tisarahla → meeting point");break;
    case "wait":take(["Waiting for the water party"],2,2,1,1,"Meeting point · waiting",true);
      if(rows.length===4)take(["Water party → Walata"],2,3,0,1,"Water party → Walata");break;
    case "auto-arrive":take(["Water party → Walata"],2,3,0,1,"Water party → Walata");break;
    case "retreat":take(["Return to Tisarahla"],3,2,1,0,"Meeting point → Tisarahla");break;
    default:throw Error("Unknown journey action");
  }
  if(i!==rows.length)throw Error("Unexpected extra journey rows");
  return out;
}
const rates=[.4,.6,.8];
function advance(elapsed,dt,units,rate){
  if(!rates.includes(rate)||!Number.isFinite(elapsed)||elapsed<0||!Number.isFinite(dt)||dt<0||!Number.isInteger(units)||units<=0)throw Error("Invalid travel clock");
  return Math.min(units*rate,elapsed+Math.min(dt,.08));
}
function position(s,p){return s.from+(s.to-s.from)*Math.max(0,Math.min(1,p));}
function node(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
function svgNode(tag,attrs={},text){const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;return e;}
function map(){
  const svg=svgNode("svg",{viewBox:"0 0 1000 500","aria-hidden":"true",focusable:"false",class:"sr4-journey-map"});
  svg.append(svgNode("rect",{width:1000,height:500,class:"sr4-route-field"}));
  // Editorial landscape motifs, not geographic terrain reconstruction.
  for(let i=0;i<7;i++)svg.append(svgNode("path",{d:"M30 "+(35+i*25)+" H"+(230+i*18),class:"sr4-route-north"}));
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)svg.append(svgNode("rect",{x:530+i*17,y:165+j*15,width:15,height:13,class:"sr4-route-salt"}));
  for(let i=0;i<6;i++)svg.append(svgNode("path",{d:"M690 "+(205+i*20)+" Q760 "+(150+i*20)+" 875 "+(245+i*20),class:"sr4-route-dune"}));
  for(let i=0;i<5;i++)svg.append(svgNode("path",{d:"M"+(900+i*13)+" 440 l6 -6 l6 6 l-6 6 Z",class:"sr4-route-south"}));
  const tracks=paths.map((d,i)=>svgNode("path",{d,class:"sr4-route-track sr4-route-"+i}));
  tracks.forEach(x=>svg.append(x));
  const active=svgNode("path",{d:paths[0],class:"sr4-route-progress"});svg.append(active);
  for(const [x,y,name,dx,dy] of [[100,115,"Sijilmasa",0,-18],[625,290,"Taghaza",0,32],[821,350,"Tisarahla",-18,35],[909,396,"Meeting point",-20,-24],[951,418,"Walata",0,32]]){
    svg.append(svgNode("circle",{cx:x,cy:y,r:5,class:"sr4-route-node"}),svgNode("text",{x:x+dx,y:y+dy,"text-anchor":"middle",class:"sr4-route-label"},name));
  }
  const marker=svgNode("g",{class:"sr4-route-camel"});
  marker.append(svgNode("circle",{r:16,class:"sr4-route-marker-disc"}),svgNode("path",{d:"M-11 4 L-9 -5 L-6 -9 L-3 -7 L-4 -3 Q0 -3 3 -7 Q7 -9 9 -3 L13 1 L11 6 L8 4 L8 10 L5 10 L5 3 L-2 3 L-4 10 L-7 10 L-5 3 Z",class:"sr4-route-marker"}));svg.append(marker);
  return {svg,tracks,active,marker};
}
function mount(host,plan,onContinue){
  if(!plan.length){onContinue();return;}
  const panel=node("section");panel.className="sr4-journey";panel.setAttribute("aria-label","Committed caravan journey");
  const heading=node("h3");heading.tabIndex=-1;
  const desc=node("p","Schematic route · not to geographic scale. Tisarahla’s exact location is uncertain. Camp and cache are model sites.");
  const routeOrder=node("p","Route order: Sijilmasa → Taghaza → Tisarahla → meeting point → Walata.");
  routeOrder.className="sr4-route-order";
  const m=map(),progress=node("progress"),counter=node("p"),resources=node("p");
  progress.setAttribute("aria-label","Presentation progress");
  const status=node("p");status.setAttribute("role","status");
  const controls=node("div");controls.className="sr4-journey-controls";
  const prefs=node("div");prefs.className="sr4-journey-controls";
  function button(label,fn){const b=node("button",label);b.type="button";b.className="sr4-action";if(fn)b.addEventListener("click",fn);controls.append(b);return b;}
  const rateLabel=node("label","Active pacing ");const rateSelect=node("select");
  for(const n of rates){const o=node("option",n+" seconds per modeled day/night");o.value=String(n);rateSelect.append(o);}
  rateSelect.value=String(rates[0]);rateLabel.append(rateSelect);
  const focusLabel=node("label","Follow camel ");const follow=node("input");follow.type="checkbox";focusLabel.append(follow);
  prefs.append(rateLabel,focusLabel);
  const hold=button("Hold to travel"),auto=button("Auto travel"),skip=button("Skip presentation"),next=button("Continue");
  next.className="sr4-action primary";
  panel.append(heading,desc,m.svg,routeOrder,progress,counter,resources,prefs,controls,status);host.replaceChildren(panel);host.hidden=false;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let index=0,elapsed=0,rate=.4,mode=null,frame=null,last=null,done=false,continued=false,geometry=true,pointer=null,key=null;
  function stop(){
    mode=null;last=null;pointer=null;key=null;if(frame!==null)window.cancelAnimationFrame(frame);frame=null;auto.textContent="Auto travel";
  }
  function cleanup(){stop();window.removeEventListener("blur",stop);document.removeEventListener("visibilitychange",visibility);window.removeEventListener("pagehide",stop);reduced.removeEventListener("change",motion);}
  function visibility(){if(document.hidden)stop();}
  function paint(p){
    const s=plan[index],n=Math.min(s.units,Math.floor(p*s.units+1e-8));progress.max=s.units;progress.value=n;
    counter.textContent=n+" / "+s.units+" modeled "+(s.stationary?"stationary days/nights":"travel days/nights");
    const r=s.records[n-1];
    resources.textContent=r?"Recorded at this step: "+(r.water===null?"crew water not tracked":r.water+" nights of crew water")+" · camel condition "+r.vigor+"/100.":"Resources will appear as the committed record is revealed.";
    if(!geometry)return;
    try{
      const t=m.tracks[s.leg],length=t.getTotalLength(),q=t.getPointAtLength(position(s,p)*length);
      m.marker.setAttribute("transform","translate("+q.x+" "+q.y+")");
      // Highlight only the current committed traversed interval, including reverse travel.
      const lo=Math.min(s.from,position(s,p))*length,span=Math.abs(position(s,p)-s.from)*length;
      m.active.setAttribute("d",paths[s.leg]);m.active.setAttribute("stroke-dasharray","0 "+lo+" "+span+" "+(length+1));m.active.setAttribute("stroke-dashoffset","0");
      m.svg.setAttribute("viewBox",follow.checked&&!reduced.matches?(Math.max(0,Math.min(620,q.x-190))+" "+Math.max(0,Math.min(310,q.y-95))+" 380 190"):"0 0 1000 500");
    }catch(err){geometry=false;m.svg.setAttribute("hidden","");follow.disabled=true;status.textContent="Map geometry unavailable; text presentation is still available.";}
  }
  function completeStep(){
    const focused=document.activeElement;
    stop();done=true;paint(1);hold.disabled=auto.disabled=true;next.disabled=false;
    next.textContent=index===plan.length-1?"Continue to scene":"Continue journey record";
    status.textContent="Recorded segment complete. Continue when ready.";
    if(focused===hold||focused===auto)next.focus();
  }
  function setup(){
    stop();done=false;elapsed=0;const s=plan[index];heading.textContent=s.label;
    hold.disabled=auto.disabled=s.stationary||reduced.matches;follow.disabled=reduced.matches||!geometry;
    next.disabled=true;skip.disabled=false;status.textContent=s.stationary?"Stationary stop; no camel movement.":"Hold, auto travel, or skip. Movement changes presentation only.";
    if(s.stationary||reduced.matches)completeStep();else paint(0);
    heading.focus();
  }
  function tick(now){
    frame=null;if(!mode||done||document.hidden||!panel.isConnected){stop();return;}
    if(last!==null)elapsed=advance(elapsed,(now-last)/1000,plan[index].units,rate);
    last=now;const p=elapsed/(plan[index].units*rate);paint(p);
    if(p>=1)completeStep();else frame=window.requestAnimationFrame(tick);
  }
  function start(which){if(done||reduced.matches||plan[index].stationary||document.hidden)return;stop();mode=which;auto.textContent=which==="auto"?"Pause auto":"Auto travel";frame=window.requestAnimationFrame(tick);}
  auto.addEventListener("click",()=>{if(mode==="auto")stop();else start("auto");});
  hold.addEventListener("pointerdown",e=>{if(e.button!==0||hold.disabled)return;e.preventDefault();hold.focus();start("hold");pointer=e.pointerId;if(typeof hold.setPointerCapture==="function"){try{hold.setPointerCapture(pointer);}catch(_err){pointer=e.pointerId;}}});
  for(const event of ["pointerup","pointercancel","lostpointercapture"])hold.addEventListener(event,e=>{if(pointer===e.pointerId)stop();});
  hold.addEventListener("keydown",e=>{if(![" ","ArrowRight"].includes(e.key)||hold.disabled)return;e.preventDefault();if(!e.repeat){start("hold");key=e.key;}});
  hold.addEventListener("keyup",e=>{if(e.key===key){e.preventDefault();stop();}});
  hold.addEventListener("blur",()=>{if(mode==="hold")stop();});
  skip.addEventListener("click",()=>{index=plan.length-1;heading.textContent=plan[index].label;completeStep();next.focus();});
  next.addEventListener("click",()=>{if(!done||continued)return;if(index<plan.length-1){index++;setup();return;}continued=true;cleanup();panel.remove();onContinue();});
  rateSelect.addEventListener("change",()=>{const chosen=Number(rateSelect.value);if(!rates.includes(chosen))return;stop();elapsed=elapsed/rate*chosen;rate=chosen;});
  follow.addEventListener("change",()=>paint(done?1:elapsed/(plan[index].units*rate)));
  function motion(){if(reduced.matches){follow.checked=false;completeStep();follow.disabled=true;}else if(!done){follow.disabled=!geometry;}}
  window.addEventListener("blur",stop);document.addEventListener("visibilitychange",visibility);window.addEventListener("pagehide",stop);reduced.addEventListener("change",motion);
  setup();
}
// Packing uses authoritative plan totals and a component decomposition checked against them.
function packing(kind,plan,parts,remaining){
  if(parts.reduce((n,p)=>n+p.units,0)!==plan.mass)throw Error("Packing components disagree with engine");
  const max=C.MAX_LOAD;
  return {kind,parts:parts.map(p=>({...p})),mass:plan.mass,max,free:max-plan.mass,remaining,issues:plan.issues.slice()};
}
function renderPacking(host,p){
  const title=node("h3","Camel load · plan preview"),summary=node("p",p.mass+" / "+p.max+" units · "+(p.free>=0?p.free+" units free":(-p.free)+" units over capacity")+" · "+p.remaining+" coins remaining");
  const bar=node("div");bar.className="sr4-pack-bar";bar.setAttribute("aria-hidden","true");
  const denom=Math.max(p.max,p.mass);
  for(const [i,part] of p.parts.entries()){if(!part.units)continue;const b=node("span");b.className="sr4-pack-part sr4-pack-"+i;b.style.width=(100*part.units/denom)+"%";bar.append(b);}
  const limit=node("span");limit.className="sr4-pack-limit";limit.style.left=(100*p.max/denom)+"%";bar.append(limit);
  const legend=node("dl");for(const [i,part] of p.parts.entries()){const dt=node("dt");const swatch=node("span");swatch.className="sr4-pack-key sr4-pack-"+i;swatch.setAttribute("aria-hidden","true");dt.append(swatch,part.label);legend.append(dt,node("dd",part.units+" units"));}
  if(p.free<0)summary.className="sr4-pack-over";
  const camel=svgNode("svg",{viewBox:"0 0 160 64",class:"sr4-pack-camel","aria-hidden":"true",focusable:"false"});
  camel.append(svgNode("path",{d:"M12 34 Q9 16 16 9 L24 6 L31 10 L28 17 L23 19 L27 31 Q37 39 52 28 Q65 11 78 29 Q92 11 106 29 L123 33 L136 29 L143 36 L134 42 L128 40 L122 61 L115 61 L119 42 L61 42 L54 61 L47 61 L50 42 L32 42 L25 56 L18 56 L23 38 Z",class:"sr4-pack-camel-body"}));
  let left=42;
  for(const [i,part] of p.parts.entries()){if(!part.units)continue;const width=78*part.units/denom;camel.append(svgNode("rect",{x:left,y:21,width,height:12,rx:1,class:"sr4-pack-shape sr4-pack-"+i}));left+=width;}
  host.replaceChildren(title,summary,camel,bar,legend);
}
C.journey={segments,advance,position,mount,packing,renderPacking,rates:[...rates]};
})();
