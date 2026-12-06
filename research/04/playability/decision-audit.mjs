export function audit(C) {
  const copy=s=>JSON.parse(JSON.stringify(s));
  const plans=[8,10].flatMap(water=>[false,true].map(rest=>({guide:true,letter:true,water,rest})));
  const histogram=(obj,n)=>obj[n]=(obj[n]||0)+1;
  const key=s=>JSON.stringify([s.seed,s.phase,s.cash,s.funding,s.salt,s.water,s.vigor,s.attempts,s.event,s.days.length]);
  const rows=[];
  for(const seed of C.seeds){
    const result={seed,packings:0,loads:0,shortages:0,emergencyFeasible:0,initialHalts:0,initialBlocked:0,
      states:{},actionCounts:{},departures:{},localDominatedPlans:0,legalPlans:0,lateOrMissedMeeting:0,forcedRetreat:0,autoArrival:0,
      terminalOptions:0,capped:0,deadEnds:0,uniqueStates:0,initialPlanCounts:{}};
    const seen=new Set(),queue=[];
    function enqueue(s){
      const k=key(s);
      if(seen.has(k))return;
      seen.add(k);queue.push(s);
    }
    for(const kit of C.kits)for(const forage of [false,true]){
      if(C.act1Plan(true,kit.id,forage).issues.length)continue;
      result.packings++;
      for(const water of [10,12])for(const salt of [0,1,2]){
        const s=C.create(seed,kit.id,false,forage);
        if(!C.startTaghaza(s,water,salt))continue;
        result.loads++;
        let halt=s;
        if(s.phase==="taghaza-short"){
          result.shortages++;halt=copy(s);
          if(C.buyEmergencyWater(halt).ok)result.emergencyFeasible++;
          else halt=null;
        }
        if(halt?.phase==="halt"){
          result.initialHalts++;
          const n=plans.filter(p=>!C.agreement(halt,p).issues.length).length;
          histogram(result.initialPlanCounts,n);if(!n)result.initialBlocked++;
        }
        enqueue(s);
      }
    }
    for(let i=0;i<queue.length;i++){
      const s=queue[i];histogram(result.states,s.phase);
      if(s.days.length>180||s.attempts>20){result.capped++;continue;}
      let actions=0;
      function transition(fn){const next=copy(s);if(fn(next)){actions++;enqueue(next);}}
      function terminal(){actions++;result.terminalOptions++;}
      switch(s.phase){
        case "taghaza-short":
          transition(x=>C.buyEmergencyWater(x).ok);transition(x=>C.quitTaghaza(x));break;
        case "taghaza-returned":terminal();break;
        case "halt":case "returned":{
          const eligible=plans.map(p=>({p,q:C.agreement(s,p),v:Math.min(100,s.vigor+(p.rest?12:0))})).filter(x=>!x.q.issues.length);
          histogram(result.departures,eligible.length);result.legalPlans+=eligible.length;
          // Local Pareto screen only: maximize retained cash, planned water and departure vigor;
          // minimize mass. Does not determine downstream strategy optimality.
          for(const a of eligible){
            if(eligible.some(b=>b!==a&&b.q.cash>=a.q.cash&&b.p.water>=a.p.water&&b.v>=a.v&&b.q.mass<=a.q.mass&&
              (b.q.cash>a.q.cash||b.p.water>a.p.water||b.v>a.v||b.q.mass<a.q.mass)))result.localDominatedPlans++;
            if(s.attempts<20)transition(x=>!C.depart(x,a.p).issues.length);
            else result.capped++;
          }
          if(s.phase==="returned")terminal();
          break;}
        case "meeting":
          if(s.event==="on-time"){result.autoArrival++;transition(x=>C.arrive(x));}
          else{
            result.lateOrMissedMeeting++;
            const canWait=s.water>=5;
            if(!canWait)result.forcedRetreat++;
            if(canWait)transition(x=>C.wait(x)===null);
            transition(x=>C.retreat(x));
          }
          break;
        case "missed":transition(x=>C.retreat(x));break;
        case "walata":
          for(let sold=0;sold<=s.salt;sold++){
            terminal(); // local settlement; route picker does not make it a separate action
            for(const route of ["shared","guided"]){
              const m=C.market(s,sold,route);
              if(m.unsold>=1&&m.cash>=m.route.cost)terminal();
            }
          }
          break;
        default:throw Error("Unexpected phase "+s.phase);
      }
      // Auto-arrival is not a player decision; terminal closure and missed-only return
      // are counted as explicit confirmation, separately from decision-rich states.
      if(!(s.phase==="meeting"&&s.event==="on-time"))histogram(result.actionCounts,actions);
      if(!actions)result.deadEnds++;
    }
    result.uniqueStates=seen.size;
    rows.push(result);
  }
  return rows;
}

import {readFileSync} from "node:fs";
import vm from "node:vm";
import {createHash} from "node:crypto";
const source=readFileSync(new URL("../../../projects/04/campaign.js",import.meta.url),"utf8");
const blob=createHash("sha1").update("blob "+Buffer.byteLength(source)+"\0").update(source).digest("hex");
if(blob!=="a8f4f9a2f25789e59791d9628744274103e3dbae")throw Error("Model changed: register a new audit instead of silently reusing this result.");
const win={};vm.runInNewContext(source,{window:win});
console.log(JSON.stringify({modelBlob:blob,engineSHA256:createHash("sha256").update(source).digest("hex"),runtime:process.version,results:audit(win.KVIS04)},null,2));
