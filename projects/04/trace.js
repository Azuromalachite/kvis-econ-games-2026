(() => {
"use strict";
const C=window.KVIS04;
const MODEL="campaign-v3-a8f4f9a2f25789e59791d9628744274103e3dbae";
const MAX=100, MAX_BYTES=32768;
const fail=()=>{throw new Error("Invalid, incomplete or incompatible expedition trace.");};
const obj=(v,keys)=>v!==null&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const bool=v=>typeof v==="boolean";
const kit=v=>typeof v==="string"&&C.kits.some(k=>k.id===v);
const route=v=>v==="shared"||v==="guided";
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function command(type,args){
  let ok=false;
  switch(type){
    case "pack":ok=obj(args,["kit","forage"])&&kit(args.kit)&&bool(args.forage);break;
    case "load":ok=obj(args,["water","salt"])&&[8,10,12].includes(args.water)&&int(args.salt,0,2);break;
    case "depart":ok=obj(args,["guide","letter","water","rest"])&&bool(args.guide)&&bool(args.letter)&&[7,8,10].includes(args.water)&&bool(args.rest);break;
    case "settle":ok=obj(args,["sold","route","onward"])&&int(args.sold,0,2)&&route(args.route)&&bool(args.onward);break;
    case "buy-water":case "return-cache":case "wait":case "retreat":case "auto-arrive":case "close-cache":case "close-halt":
      ok=obj(args,[]);break;
  }
  if(!ok)fail();
  // Explicit scalar allowlist above; no notes, identity or UI text.
  return {type,args:{...args}};
}
function begin(run){
  if(run.practice)return;
  run.trace={version:1,model:MODEL,seed:run.seed,actions:[command("pack",{kit:run.kit,forage:run.extraForage})]};
}
function append(run,type,args={}){
  if(run.practice||!run.trace)return;
  try{
    const t=run.trace;
    if(t.version!==1||t.model!==MODEL||t.seed!==run.seed||!Array.isArray(t.actions)||t.actions.length>=MAX)fail();
    t.actions.push(command(type,args));
  }catch(err){delete run.trace;} // Do not fabricate a partial history or interrupt play.
}
function frame(s,action,terminal=null){
  return {action,day:s.days.length,phase:s.phase,cash:terminal?terminal.cash:s.cash,funding:s.funding,salt:s.salt,water:s.water,vigor:s.vigor,attempt:s.attempts};
}
function replay(t){
  if(!obj(t,["version","model","seed","actions"])||t.version!==1||t.model!==MODEL||C.normalizeSeed(t.seed)!==t.seed||typeof t.seed!=="string"||!Array.isArray(t.actions)||t.actions.length<2||t.actions.length>MAX)fail();
  let s=null,outcome=null;
  const frames=[],actions=[];
  for(const raw of t.actions){
    if(!obj(raw,["type","args"])||outcome)fail();
    const a=command(raw.type,raw.args),p=a.args;actions.push(a);
    if(!s){
      if(a.type!=="pack"||C.act1Plan(true,p.kit,p.forage).issues.length)fail();
      s=C.create(t.seed,p.kit,false,p.forage);
    }else switch(a.type){
      case "load":if(!C.startTaghaza(s,p.water,p.salt))fail();break;
      case "buy-water":if(!C.buyEmergencyWater(s).ok)fail();break;
      case "return-cache":if(!C.quitTaghaza(s))fail();break;
      case "depart":if(C.depart(s,p).issues.length)fail();break;
      case "wait":if(s.event==="on-time"||C.wait(s))fail();break;
      case "retreat":if(s.event==="on-time"&&s.phase==="meeting"||!C.retreat(s))fail();break;
      case "auto-arrive":if(s.event!=="on-time"||!C.arrive(s))fail();break;
      case "close-cache":case "close-halt":
        if(s.phase!==(a.type==="close-cache"?"taghaza-returned":"returned"))fail();
        outcome={ending:a.type,reached:false,delivered:0,sold:0,held:s.salt,revenue:0,cash:s.cash,funding:s.funding,net:s.cash-s.funding,reserve:0,days:s.days.length};break;
      case "settle":{
        if(s.phase!=="walata"||p.sold>s.salt)fail();
        const m=C.market(s,p.sold,p.route);
        if(p.onward&&(m.unsold<1||m.cash<m.route.cost))fail();
        outcome={ending:p.onward?"onward-commitment":"walata-settlement",reached:true,delivered:s.salt,sold:m.sold,held:m.unsold,revenue:m.revenue,cash:m.cash,funding:s.funding,net:m.net,reserve:p.onward?m.route.cost:0,days:s.days.length};break;
      }
      default:fail();
    }
    if(s.days.length>180||s.attempts>20)fail();
    frames.push(frame(s,a,outcome));
  }
  if(!outcome)fail();
  return {trace:{version:1,model:MODEL,seed:t.seed,actions},frames,outcome,state:s};
}
function complete(run,actual){
  if(run.practice||!run.trace)return null;
  try{
    let last;
    if(run.phase==="taghaza-returned")last=command("close-cache",{});
    else if(run.phase==="returned")last=command("close-halt",{});
    else if(run.phase==="walata"&&run.settlement)last=command("settle",{sold:run.settlement.sold,route:run.settlement.route,onward:run.settlement.onward});
    else return null;
    const v=replay({...run.trace,actions:[...run.trace.actions,last]});
    for(const k of ["seed","kit","extraForage","phase","cash","funding","salt","water","vigor","attempts","event","days"])if(!same(v.state[k],run[k]))fail();
    for(const k of ["reached","delivered","sold","held","revenue","cash","funding","net","reserve","days"])if(v.outcome[k]!==actual[k])fail();
    // A terminal snapshot is not appended to the live expedition: alternate Walata
    // settlements are distinct, explicitly exported what-ifs, not duplicate actions.
    return v;
  }catch(err){return null;}
}
function parse(text){
  if(typeof text!=="string"||text.length>MAX_BYTES)fail();
  return replay(JSON.parse(text));
}
function compare(a,b){
  if(a.trace.model!==b.trace.model||a.trace.seed!==b.trace.seed)fail();
  return {arrival:[a.outcome.reached,b.outcome.reached],netDifference:b.outcome.net-a.outcome.net,deliveredDifference:b.outcome.delivered-a.outcome.delivered,daysDifference:b.outcome.days-a.outcome.days};
}
const descriptions={pack:"Accepted Sijilmasa packing",load:"Accepted Taghaza provisions and salt",depart:"Accepted guide/messenger departure plan","buy-water":"Bought emergency water","return-cache":"Returned to cache",wait:"Waited at rendezvous",retreat:"Retreated to Tisarahla","auto-arrive":"Automatic on-time arrival","close-cache":"Closed at cache","close-halt":"Closed at Tisarahla",settle:"Selected terminal settlement"};
function describe(a){return descriptions[a.type]+" · "+Object.entries(a.args).map(([k,v])=>k+": "+String(v)).join(", ");}
function node(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;}
function mount(host,v){
  const block=node("details");block.className="sr4-trace";
  block.append(node("summary","Decision replay · local strategy file"));
  if(!v){block.append(node("p","No verified complete decision trace for this expedition. Practice, older sessions or inconsistent traces cannot be exported."));host.append(block);return;}
  block.append(node("p","Replay of the recorded economic actions, checked against the current model. Browser reports are self-reported; replay consistency is not proof of authorship or honest play. No dialogue, predictions, names, reflections or future draws are exported. Use only non-identifying seeds; the file still contains your seed and choices."));
  const label=node("label","Decision step"), slider=node("input");slider.type="range";slider.min="1";slider.max=String(v.frames.length);slider.value="1";label.append(slider);block.append(label);
  const status=node("p");status.setAttribute("aria-live","polite");block.append(status);
  const update=()=>{const i=Number(slider.value)-1,f=v.frames[i];status.textContent=(i+1)+"/"+v.frames.length+" · "+describe(f.action)+" · day "+f.day+" · cash "+f.cash+" · salt "+f.salt+" · camel "+f.vigor+"/100 · "+f.phase;};
  slider.addEventListener("input",update);update();
  const list=node("ol");for(const f of v.frames)list.append(node("li",describe(f.action)+" · day "+f.day+" · cash "+f.cash+" coins · "+f.phase));block.append(list);
  const save=node("button","Download strategy JSON (no identity fields)");save.type="button";save.className="sr4-action";
  save.addEventListener("click",()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(v.trace,null,2)+"\n"],{type:"application/json"}));
    const a=node("a");a.href=url;a.download="salt-road-strategy.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  block.append(save);host.append(block);
}
C.trace={MODEL,MAX_BYTES,begin,append,replay,complete,parse,compare,describe,mount};
})();
