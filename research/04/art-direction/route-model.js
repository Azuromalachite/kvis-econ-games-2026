/* Research-only read-only projection of actual campaign day rows. */
(() => {
"use strict";
const paths=Object.freeze({north:"M100 115 C230 110 340 120 460 225 S560 290 625 290",salt:"M625 290 Q695 255 735 320 T821 350",approach:"M821 350 Q840 370 862 369 T909 396",final:"M909 396 Q934 391 951 418"});
const bounds={north:[0,25],salt:[25,35],approach:[35,40],final:[40,42]};
const names=[[0,"Sijilmasa"],[25,"Taghaza"],[28,"Caravan cache"],[31,"Camp six"],[35,"Tisarahla"],[40,"Meeting point"],[42,"Walata"]];
const near=(a,b)=>Math.abs(a-b)<1e-8;
const label=p=>names.find(([x])=>near(x,p))?.[1]||"On the route";
function locate(p,path){
 if(!Number.isFinite(p)||p<0||p>42)throw new RangeError("Invalid position");
 path=path||(p<25?"north":p<35?"salt":p<40?"approach":"final");
 const b=Object.hasOwn(bounds,path)&&bounds[path];
 if(!b||p<b[0]-1e-8||p>b[1]+1e-8)throw new RangeError("Outside route");
 return {path,fraction:Math.max(0,Math.min(1,(p-b[0])/(b[1]-b[0])))};
}
function project(rows){
 if(!Array.isArray(rows))throw new TypeError("Expected ledger");
 let p=0;const out=[];
 for(const [row,r] of rows.entries()){
  const from=p,stage=r?.stage;let path=null,delta=0,at=null,kind=stage;
  switch(stage){
   case "Sijilmasa → Taghaza":path="north";delta=1;break;
   case "Taghaza stop":at=25;break;
   case "Taghaza → Tisarahla":case "Dry crossing · heat":path="salt";delta=1;kind="Salt crossing";break;
   case "Return to caravan cache":path="salt";delta=-1;if(p>31+1e-8||p<=28+1e-8)throw new RangeError("Invalid cache retreat");break;
   case "Tisarahla stop":case "Rest at Tisarahla":at=35;break;
   case "Tisarahla → meeting point":path="approach";delta=1;break;
   case "Waiting for the water party":at=40;break;
   case "Return to Tisarahla":path="approach";delta=-5/3;break;
   case "Water party → Walata":path="final";delta=1;break;
   default:throw new RangeError("Unmapped ledger stage: "+String(stage));
  }
  if(path){locate(from,path);p=from+delta;for(const b of bounds[path])if(near(p,b))p=b;locate(p,path);}
  else if(!near(p,at))throw new RangeError("Stationary stage at wrong site");
  out.push(Object.freeze({row,kind,path,from,to:p}));
 }
 return Object.freeze(out);
}
function segments(rows,offset=0){
 if(!Number.isInteger(offset)||offset<0||offset>rows.length)throw new RangeError("Invalid offset");
 const out=[];
 for(const s of project(rows).slice(offset)){
  const last=out.at(-1);
  if(last&&last.kind===s.kind&&last.path===s.path&&near(last.to,s.from)){last.to=s.to;last.days++;last.end=s.row+1;}
  else out.push({kind:s.kind,path:s.path,from:s.from,to:s.to,days:1,start:s.row,end:s.row+1});
 }
 return Object.freeze(out.map(Object.freeze));
}
function appended(before,after){
 if(!Array.isArray(before)||!Array.isArray(after)||before.length>after.length||before.some((r,i)=>JSON.stringify(r)!==JSON.stringify(after[i])))throw new RangeError("Ledger prefix changed");
 return segments(after,before.length);
}
function motion(s,pace=.4){
 if(!s?.path||!Number.isInteger(s.days)||s.days<=0||!Number.isFinite(pace)||pace<=0)throw new RangeError("Invalid movement");
 locate(s.from,s.path);locate(s.to,s.path);
 const duration=s.days*pace;let elapsed=0;
 function snapshot(){const p=Math.min(1,elapsed/duration),position=s.from+(s.to-s.from)*p;return Object.freeze({p,position,day:p===1?s.days:Math.floor(p*s.days+1e-9),done:p===1,...locate(position,s.path)});}
 return Object.freeze({snapshot,advance(seconds){if(!Number.isFinite(seconds)||seconds<0)throw new RangeError("Invalid time");elapsed=Math.min(duration,elapsed+seconds);if(duration-elapsed<1e-8)elapsed=duration;return snapshot();},finishTraversal(){elapsed=duration;return snapshot();}});
}
window.KVIS04.overworld=Object.freeze({paths,locate,label,project,segments,appended,motion});
})();
