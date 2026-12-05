"use strict";
function study(E,A){
const seeds=(p,n)=>Array.from({length:n},(_,i)=>p+"-"+String(i).padStart(3,"0"));
const fit=seeds("stratfit",32),test=seeds("stratcheck",64);
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const policies=[];
for(const kit of ["plain","dates","trade","heavy"])for(const forage of [0,1])for(const tag of [10,12])for(const rest of [0,1])for(let mask=0;mask<8;mask++){
 const id=[kit,forage,tag,rest,mask].join(":");policies.push({id,kit,forage,tag,rest,mask,k:[1,2,4].filter(b=>mask&b).length});
}
function decide(p,o,a){
 const pick=id=>a.find(x=>x.id===id),first=a[0].id;
 if(o.phase==="setup")return (pick("kit:"+p.kit+":1:"+p.forage)||a[0]).id;
 if(o.phase==="taghaza"){
 const limit=(p.mask&1)&&o.cash<40;
 return a.slice().sort((x,y)=>(limit?Math.abs(x.params.salt-1)-Math.abs(y.params.salt-1):y.params.salt-x.params.salt)||Math.abs(x.params.water-p.tag)-Math.abs(y.params.water-p.tag))[0].id;
 }
 if(o.phase==="halt"||o.phase==="returned"){
 const d=a.filter(x=>x.id.startsWith("depart:")),water=(p.mask&4)&&o.cash<34?8:10,rest=p.mask&2?+(o.vigor<75):p.rest;
 if(d.length)return d.sort((x,y)=>Math.abs(x.params.water-water)-Math.abs(y.params.water-water)||Math.abs(+x.params.rest-rest)-Math.abs(+y.params.rest-rest))[0].id;
 }
 if(o.phase==="meeting"&&pick("wait"))return "wait";
 if(o.phase==="taghaza-short"&&pick("emergency"))return "emergency";
 if(o.phase==="walata")return "local:"+o.salt;
 return first;
}
function run(p,seed,trace=false){
 const h=new Map();const r=A.play(seed,(o,a,key)=>{const id=decide(p,o,a);if(trace)h.set(key,id);return id;});return {...r,h};
}
function score(r){const settled=r.filter(x=>x.outcome.net!==null);return {u:mean(r.map(x=>A.utility(x.outcome))),arrivals:r.filter(x=>x.outcome.arrival).length,dead:r.length-settled.length,net:settled.length?mean(settled.map(x=>x.outcome.net)):null};}
const rows=[],runs=new Map();
for(const p of policies){
 const train=score(fit.map(s=>run(p,s))),r=test.map(s=>run(p,s,true)),held=score(r);
 rows.push({...p,train,held});runs.set(p.id,r);
}
const best=Math.max(...rows.map(r=>r.held.u)),order=(a,b)=>b.train.u-a.train.u||a.k-b.k||a.id.localeCompare(b.id,"en");
const frontier=[0,1,2,3].map(b=>{const r=rows.filter(x=>x.k<=b).sort(order)[0];return {budget:b,id:r.id,k:r.k,train:r.train,held:r.held,regret:best-r.held.u};});
const near=rows.filter(r=>r.held.u>=best-5),sig=r=>JSON.stringify(r.map(x=>x.path));
const signatures=new Set(near.map(r=>sig(runs.get(r.id))));
let pairs=0,distinct=0,common=0,disagree=0;
for(let i=0;i<near.length;i++)for(let j=0;j<i;j++){
 const x=runs.get(near[i].id),y=runs.get(near[j].id);
 for(let s=0;s<test.length;s++){
 pairs++;distinct+=JSON.stringify(x[s].path)!==JSON.stringify(y[s].path)?1:0;
 for(const [h,id] of x[s].h)if(y[s].h.has(h)){common++;if(y[s].h.get(h)!==id)disagree++;}
 }
}
const pareto=rows.filter(r=>!rows.some(q=>q.held.net!==null&&r.held.net!==null&&q.held.dead<=r.held.dead&&q.held.arrivals>=r.held.arrivals&&q.held.net>=r.held.net&&(q.held.dead<r.held.dead||q.held.arrivals>r.held.arrivals||q.held.net>r.held.net))).map(r=>r.id);
function root(c,v,s){
 const t=E.create("copper","plain",true,false);if(!E.startTaghaza(t,12,1)||t.phase!=="halt")throw Error("halt fixture");
 Object.assign(t,{cash:c,vigor:v,salt:s});t.load=E.currentLoad(t);return t;
}
const clone=s=>JSON.parse(JSON.stringify(s));
function value(s){
 const before=JSON.stringify(s);
 function visit(t){
 if(t.phase==="terminal")return {u:A.utility(t.outcome),arrival:t.outcome.arrival};
 const a=A.legal(t,true).filter(x=>!(t.phase==="returned"&&t.attempts>=2&&x.id.startsWith("depart:")));
 if(!a.length)return {u:A.utility(A.dead(t)),arrival:0};
 let u=-Infinity,arrival=0;for(const x of a){const r=visit(x.apply());u=Math.max(u,r.u);arrival=Math.max(arrival,r.arrival);}return {u,arrival};
 }
 const r=visit(s);if(JSON.stringify(s)!==before)throw Error("mutated root");return r;
}
function gift(s,c,v,w=0){const t=clone(s);t.cash+=c;t.vigor=Math.min(100,t.vigor+v);t.water+=w;t.load=E.currentLoad(t);return t;}
function cell(c,v,salt){
 const s=root(c,v,salt),b=value(s),c2=value(gift(s,2,0)),v2=value(gift(s,0,12)),both=value(gift(s,2,12));
 if(b.arrival>c2.arrival||b.arrival>v2.arrival||Math.max(c2.arrival,v2.arrival)>both.arrival)throw Error("arrival monotonicity");
 const k=b.arrival?"reachable":c2.arrival&&v2.arrival?"either":c2.arrival?"cash":v2.arrival?"vigor":both.arrival?"joint":"neither";
 return {cash:c,vigor:v,salt,k,b,c2,v2,both,dc:c2.u-b.u,dv:v2.u-b.u,dcNet:c2.u-b.u-2,interaction:both.u-c2.u-v2.u+b.u};
}
const halt=[];for(let s=0;s<3;s++)for(let v=45;v<=95;v+=5)for(let c=0;c<=50;c+=2)halt.push(cell(c,v,s));
const m=root(50,95,1);if(E.depart(m,{guide:true,letter:true,water:8,rest:false}).issues.length||m.phase!=="meeting"||m.event!=="missed")throw Error("meeting fixture");
const meeting=[];for(let w=3;w<=7;w++)for(let c=0;c<=24;c+=2){const s=clone(m);s.cash=c;s.water=w;s.load=E.currentLoad(s);const t=gift(s,0,0,2),b=value(s),g=t.load<=E.MAX_LOAD?value(t):null;if(g&&g.arrival<b.arrival)throw Error("water arrival monotonicity");meeting.push({cash:c,water:w,wait:A.legal(s,true).some(a=>a.id==="wait"),giftWait:g?A.legal(t,true).some(a=>a.id==="wait"):null,b,g,delta:g?g.u-b.u:null});}
// Early retreat is admitted here; the old 34-coin witness assumed waiting first.
const witnesses=[cell(30,95,1),cell(32,95,1),cell(34,95,1),cell(32,50,1),cell(36,55,2)];
const early=root(32,95,1);if(E.depart(early,{guide:true,letter:true,water:8,rest:false}).issues.length||!E.retreat(early)||E.depart(early,{guide:true,letter:true,water:10,rest:false}).issues.length||E.wait(early)||early.phase!=="walata"||early.cash!==0)throw Error("early retreat witness");
if(policies.length!==256||halt.length!==858||meeting.length!==65||witnesses[0].b.arrival||!witnesses[1].b.arrival)throw Error("counts or cash boundary");
return {rows,frontier,best,near:{ids:near.map(r=>r.id),distinctSignatures:signatures.size,pairs,distinct,common,disagree},pareto,halt,meeting,witnesses};
}
if(typeof module==="object"&&module.exports)module.exports=study;
