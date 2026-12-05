(() => {
"use strict";
// Original procedural interpretations of the owner-selected Stratigraphic
// Chromatics recipes (research/04/art-direction/). No external assets or state.
const NS = "http://www.w3.org/2000/svg";
const palette = (act, count) => Array.from({length:count}, (_,i) => "var(--sr4-art-"+act+"-"+i+")");
const n = x => Number(x.toFixed(3));
const point = (x,y) => n(x)+" "+n(y);
const element = (name, attrs={}) => {
  const el = document.createElementNS(NS,name);
  for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,String(v));
  return el;
};
const add = (parent,name,attrs) => {const el=element(name,attrs);parent.append(el);return el;};
const rect = (g,x,y,width,height,fill) => add(g,"rect",{x,y,width,height,fill});
const path = (g,d,fill,stroke="none",width=1,opacity=1) =>
  add(g,"path",{d,fill,stroke,"stroke-width":width,opacity});
function field(w,h,paper,label){
  const g=element("svg",{viewBox:"0 0 "+w+" "+h,role:"img","aria-label":label,preserveAspectRatio:"xMidYMid meet"});
  rect(g,0,0,w,h,paper);return g;
}
function star(x,y,a,b){
  return Array.from({length:16},(_,i)=>{
    const t=i*Math.PI/8-Math.PI/2,r=i%2?b:a;
    return (i?"L":"M")+point(x+r*Math.cos(t),y+r*Math.sin(t));
  }).join("")+"Z";
}
function assembly(displaced=false){
  const p=palette(1,2),g=field(180,180,p[0],"Sijilmasa: eight-pointed modular assembly");
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){
    const center=r===1&&c===1;
    if(center&&!displaced)continue;
    const x=34+56*c+(center?10:0),y=34+56*r-(center?9:0);
    path(g,star(x,y,26,19),p[1]);path(g,star(x,y,14,10),p[0]);
    add(g,"rect",{x:x-4,y:y-4,width:8,height:8,transform:"rotate(45 "+x+" "+y+")",fill:p[1]});
  }
  for(const x of [62,118])for(const y of [62,118])
    path(g,"M"+(x-7)+" "+y+" H"+(x+7)+" M"+x+" "+(y-7)+" V"+(y+7),"none",p[1],3);
  return g;
}
function geology(mode="control"){
  const p=palette(2,5),g=field(320,248,p[0],"Taghaza: "+(mode==="embedded"?"bed-integrated chromatic interference":mode==="beds"?"mineral lamination":"localized optical interference"));
  rect(g,0,0,320,32,p[2]);
  const weights=Array.from({length:28},(_,i)=>.35+2.5*(.5+.5*Math.sin(2.17*i))**2),sum=weights.reduce((a,b)=>a+b,0),cycle=[2,3,1,0,2,4,1,0,3,2,0];
  let y=32;const bands=[];
  weights.forEach((w,i)=>{
    const h=w*105/sum,x=192+12*Math.sin(.45*i);
    const d="M0 "+n(y)+" H"+n(x)+" l14 4 H320 V"+n(y+h+4)+" H"+n(x+14)+" l-14 -4 H0Z";
    bands.push({d,y,h,x});path(g,d,p[cycle[i%cycle.length]]);
    y+=h;
  });
  rect(g,0,137,320,15,p[3]);rect(g,0,152,320,55,p[1]);rect(g,0,207,320,13,p[4]);rect(g,0,220,320,28,p[2]);
  for(let x=25;x<320;x+=25)path(g,"M"+x+" 152 v55","none",p[2]);
  if(mode==="beds")return g;
  if(mode==="embedded"){
    // Selected beds carry optical interactions. Geometry and clip use the
    // same lamina paths; broad surface, halite and basal beds stay quiet.
    // Accent pigments borrow the existing blue/rust chapter tokens, not
    // a historical mineral identification.
    const blue=palette(3,5)[3],rust=palette(4,2)[0],defs=add(g,"defs",{});
    for(const [i,from,to,accent] of [[5,48,232,blue],[6,48,232,blue],[7,48,232,blue],[16,138,302,rust],[17,138,302,rust],[18,138,302,rust],[23,22,194,blue],[24,22,194,blue]]){
      const band=bands[i],id="sr4-bed-"+i,clip=add(defs,"clipPath",{id});
      path(clip,band.d,"currentColor");
      const region=add(g,"g",{"clip-path":"url(#"+id+")","data-mineral-bed":i});
      rect(region,from,band.y,to-from,band.h+4,accent).setAttribute("opacity",".58");
      const p2=7.5*1.07;
      for(let x=from;x<to;x+=7.5)path(region,"M"+n(x)+" "+n(band.y)+" v"+n(band.h+4),"none",p[4],1.15,.69);
      for(let x=from;x<to;x+=p2)path(region,"M"+n(x)+" "+n(band.y)+" l"+n((band.h+4)*Math.tan(19*Math.PI/180))+" "+n(band.h+4),"none",p[0],1.2,.69);
    }
    return g;
  }
  // One Taghaza field per page. Local plane retains the macrostructure.
  const defs=add(g,"defs",{}),clip=add(defs,"clipPath",{id:"sr4-mineral-plane"});
  path(clip,"M92 48L237 48L273 130L117 130Z","currentColor");
  const plane=add(g,"g",{"clip-path":"url(#sr4-mineral-plane)",opacity:.69});
  for(let x=-100;x<440;x+=7.5)path(plane,"M"+n(x)+" 0 v248","none",p[4],1.15);
  const tilted=add(plane,"g",{transform:"rotate(-19 160 124)"});
  for(let x=-100;x<440;x+=8.025)path(tilted,"M"+n(x)+" 0 v248","none",p[0],1.2);
  return g;
}
function trajectory(variant){
  const p=palette(3,5),parallel=variant==="T12C";
  const count=parallel?36:48,spread=parallel?75:65,asym=parallel?35:20,taper=parallel?45:60,size=parallel?75:70,align=parallel?.95:.85,rot=parallel?1:2;
  const g=field(340,340,p[0],"Tisarahla: "+variant+" · 300-degree traversal");
  const group=add(g,"g",{transform:"rotate("+(parallel?-30:-15)+" 170 170)"});
  const xy=(t,k)=>{const a=(t-.5)*300*Math.PI/180;return [186-(105+k*spread*.19)*Math.cos(a)+asym*.4*(t-.5),170+(105+k*spread*.14)*Math.sin(a)+asym*.21*Math.sin(Math.PI*t)];};
  for(const k of parallel?[-1,0,1]:[0])for(let i=0;i<count;i++){
    const t=i/(count-1),a=xy(t,k),l=xy(t-.0001,0),r=xy(t+.0001,0);
    const angle=Math.atan2(r[1]-l[1],r[0]-l[0])*180/Math.PI*align+(i-(count-1)/2)*rot;
    const scale=size/100*(1-taper/100*.75*(1-Math.sin(Math.PI*t)))*(parallel?.85:.65+.55*t);
    const plate=add(group,"g",{transform:"translate("+point(...a)+") rotate("+n(angle)+") scale("+n(scale)+")",opacity:parallel?.24:.29});
    if(parallel)rect(plate,-23,-34,46,68,p[(i+k+5)%5]);
    else path(plate,"M-35 -45 L0 "+n(-31+9*t)+" L35 -45 V31 L0 "+n(45-7*t)+" L-35 31Z",p[Math.min(4,Math.floor(5*t))]);
  }
  return g;
}
function ridges(night=false){
  const p=palette(3,5),g=field(280,280,p[night?4:0],"Tisarahla: stratified "+(night?"nocturnal":"daylight")+" passage");
  for(let i=0;i<40;i++){
    let d="";
    for(let j=0;j<80;j++){
      const t=j/79,a=(t-.5)*3.9,k=(i-19.5)*1.65*Math.sin(Math.PI*t);
      d+=(j?"L":"M")+point(152-(89+k)*Math.cos(a),140+(100+k*.55)*Math.sin(a));
    }
    path(g,d,"none",p[night?3-Math.floor(i/10):1+Math.floor(i/10)],i%7===0?2.3:.85,.75);
  }
  for(let i=0;i<25;i++){
    const t=i/24,a=(t-.5)*3.9;
    const plate=add(g,"g",{transform:"translate("+point(152-88*Math.cos(a),140+100*Math.sin(a))+") rotate("+n(90-(t-.5)*225+i*.8)+") scale("+n(.4+.6*Math.sin(Math.PI*t))+")"});
    path(plate,"M-20 -25 L0 -16 L20 -25 V16 L0 25 L-20 16Z",p[night?4-Math.floor(i/5):Math.floor(i/5)],"none",1,.26);
  }
  return g;
}
function integration(){
  const p=palette(4,2),g=field(180,180,p[1],"Walata: four-sided curved hierarchy and central diamond");
  // Static curved hierarchy candidate from the integration lab, not an exact IV-H export.
  for(let i=0;i<4;i++){
    const z=72-i*16,q=.592*z;
    path(g,"M90 "+n(90-z)+" Q"+n(90+q)+" "+n(90-q)+" "+n(90+z)+" 90 Q"+n(90+q)+" "+n(90+q)+" 90 "+n(90+z)+" Q"+n(90-q)+" "+n(90+q)+" "+n(90-z)+" 90 Q"+n(90-q)+" "+n(90-q)+" 90 "+n(90-z)+"Z",p[i%2]);
  }
  path(g,"M90 82 L98 90 L90 98 L82 90Z",p[0]);
  return g;
}
// Four-edge candidate: same four cardinal vertices, two control points per
// edge. This is an authored IV-H-oriented interpretation, not the lost preset.
function curvedEdge(cx,cy,z,bow){
  let d="M"+point(cx,cy-z);
  const rotate=(x,y,k)=>{for(let j=0;j<k;j++)[x,y]=[-y,x];return point(cx+x*z,cy+y*z);};
  for(let k=0;k<4;k++)d+=" C"+rotate(1/3+bow,-2/3-bow,k)+" "+rotate(2/3+bow,-1/3-bow,k)+" "+rotate(1,0,k);
  return d+"Z";
}
function diamond(g,x,y,fill){
  add(g,"rect",{x:x-4,y:y-4,width:8,height:8,transform:"rotate(45 "+x+" "+y+")",fill,"data-center-diamond":"true"});
}
function transformed(inverse=false){
  const p=palette(4,2),ink=p[inverse?1:0],paper=p[inverse?0:1];
  const g=field(180,180,paper,"Walata: four-edge transformed enclosure"+(inverse?" · inverse":""));
  // The inner opening has the same curvature as the boundary, not a center divider.
  path(g,curvedEdge(90,90,77,.19),ink);
  path(g,curvedEdge(90,90,66,.19),paper);
  path(g,curvedEdge(90,90,61,.16),"none",ink,1.25);
  // A four-module hierarchy, with differentiated fine contours and open center.
  for(const [x,y] of [[90,51],[129,90],[90,129],[51,90]]){
    const module=add(g,"g",{"data-walata-module":"true"});
    path(module,curvedEdge(x,y,21,.15),ink);
    path(module,curvedEdge(x,y,16,.15),paper);
    path(module,curvedEdge(x,y,11,.12),"none",ink,1.1);
    diamond(module,x,y,ink);
  }
  diamond(g,90,90,ink);
  return g;
}
function crystalInversion(inverse=false){
  const p=palette(4,2),ink=p[inverse?1:0],paper=p[inverse?0:1];
  const g=field(180,180,paper,"Walata: quadratic crystal-to-ornament inversion"+(inverse?" · inverse":""));
  // Preserve the four quadratic radii from the 60% study; 3x3 placement
  // follows the Sijilmasa modular grid as a new comparison, not an exact export.
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){
    const x=34+56*c,y=34+56*r;
    for(let j=0;j<4;j++){
      const z=27-6.6*j,q=.592*z;
      path(g,"M"+point(x,y-z)+" Q"+point(x+q,y-q)+" "+point(x+z,y)+" Q"+point(x+q,y+q)+" "+point(x,y+z)+" Q"+point(x-q,y+q)+" "+point(x-z,y)+" Q"+point(x-q,y-q)+" "+point(x,y-z)+"Z",j%2?paper:ink);
    }
    diamond(g,x,y,ink);
  }
  return g;
}
const chapterArt = {
  1: [["Assembly · missing center",()=>assembly()],["Assembly · displaced center",()=>assembly(true)]],
  2: [["Extraction · embedded chromatic beds",()=>geology("embedded")],["Extraction · monochrome geology",()=>geology("beds")],["Extraction · optical-plane control",()=>geology()]],
  3: [["Traversal · stratified daylight (T13A)",()=>ridges()],["Traversal · parallel migrations (T12C)",()=>trajectory("T12C")],["Traversal · evolving passage (T12D)",()=>trajectory("T12D")],["Traversal · nocturnal passage (T13B)",()=>ridges(true)]],
  4: [["Integration · transformed enclosure",()=>transformed()],["Integration · inverse enclosure",()=>transformed(true)],["Integration · crystal modules",()=>crystalInversion()],["Integration · inverse crystal modules",()=>crystalInversion(true)],["Integration · curved hierarchy control",integration]]
};
function mount(host,act){
  const options=chapterArt[act];
  if(!options)return;
  const picture=document.createElement("div");picture.className="sr4-motif-picture";
  const caption=document.createElement("figcaption");
  const render=i=>{picture.replaceChildren(options[i][1]());caption.textContent=options[i][0]+" · contemporary geometric study";};
  host.append(picture,caption);render(0);
  if(options.length>1){
    const label=document.createElement("label");label.className="sr4-motif-selector";
    label.textContent="Artwork variation ";
    const select=document.createElement("select");
    for(const [i,[name]] of options.entries()){
      const o=document.createElement("option");o.value=String(i);o.textContent=name;select.append(o);
    }
    select.addEventListener("change",()=>render(Number(select.value)));
    label.append(select);host.append(label);
  }
}
// Stage colors are groups, not reconstructed historical daily stages.
// Keep all actual rows including retreats; unknown labels remain visibly unclassified.
function phase(stage){
  switch(stage){
    case "Sijilmasa → Taghaza":return 1;
    case "Taghaza stop":case "Dry crossing · heat":case "Taghaza → Tisarahla":case "Return to caravan cache":return 2;
    case "Tisarahla stop":case "Rest at Tisarahla":case "Tisarahla → meeting point":case "Waiting for the water party":case "Return to Tisarahla":return 3;
    case "Water party → Walata":return 4;
    default:return 0;
  }
}
function strata(days){
  const fig=document.createElement("figure");fig.className="sr4-strata";
  const heading=document.createElement("figcaption");heading.textContent="Expedition strata · "+days.length+" recorded days";
  fig.append(heading);
  if(!days.length){const p=document.createElement("p");p.textContent="No journey days recorded.";fig.append(p);return fig;}
  const g=field(340,240,"var(--sr4-art-2-0)","Layered portrait of "+days.length+" recorded days, in order from top to bottom. Exact data in the following day-by-day ledger.");
  const count=days.length,step=200/count,counts=[0,0,0,0,0];
  for(const [i,d] of days.entries()){
    const t=(i+.5)/count,y=12+200*t,a=phase(d.stage),retreat=d.stage.startsWith("Return to ");
    counts[a]++;
    const color=a===0?"var(--muted)":palette(a,[0,2,5,5,2][a])[a===1?1:a===2?3:a===3?3:0];
    const layer=add(g,"g",{"data-ledger-day":i+1,"data-phase":a,"data-return":retreat?"yes":"no"});
    const title=add(layer,"title",{});title.textContent="Day "+(i+1)+" · "+d.stage+" · water "+(d.water===null?"untracked":d.water)+" · condition "+d.vigor;
    // Fixed VG-08 deformation; line spacing is chronological, not a water or vigor score.
    const D=50,direction=retreat?-1:1;
    path(layer,"M"+point(14+28*t,y)+" L"+point(119+45*t,y+direction*.15*D*Math.sin(.23*i))+" L"+point(234-15*t,y-6+direction*.12*D*Math.cos(.35*i))+" L"+point(326-37*t,y+direction*.09*D*Math.sin(.30*i)),"none",color,step*.78*(i%5===0?1.4:.88),.9);
  }
  fig.append(g);
  const legend=document.createElement("p");legend.className="sr4-strata-legend";
  legend.textContent=["Unclassified","Sijilmasa approach","Taghaza and dry crossing","Tisarahla and attempts","Walata approach"].map((label,i)=>counts[i]?label+" "+counts[i]:null).filter(Boolean).join(" · ");
  fig.append(legend);
  const note=document.createElement("p");note.textContent="One line per recorded day, top to bottom. Colors group stages; reversed bends mark return days. Water and camel condition remain in the numerical ledger. No onward days are inferred.";
  fig.append(note);return fig;
}
window.KVIS04.artwork={mount,strata,phase};
for(const host of document.querySelectorAll("[data-sr4-art]"))mount(host,Number(host.dataset.sr4Art));
})();
