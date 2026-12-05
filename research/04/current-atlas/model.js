/* Research adapter for the current v3 campaign. No storage or engine mutation outside cloned successors. */
(function(root,factory){
  if(typeof module==="object"&&module.exports) module.exports=factory;
  else root.SaltAtlas=factory(root.KVIS04);
})(typeof window==="undefined"?globalThis:window,function(E){
  "use strict";
  const clone=s=>JSON.parse(JSON.stringify(s));
  const root=seed=>({phase:"setup",seed});
  const end=(s,kind,sold=0,route="shared")=>{
    const m=kind==="walata"||kind==="onward"?E.market(s,sold,route):null;
    const cash=m?m.cash:s.cash;
    return {...clone(s),phase:"terminal",outcome:{kind,arrival:m?1:0,delivered:m?s.salt:0,sold,unsold:s.salt-sold,cash,net:cash-s.funding,reserve:kind==="onward"?m.route.cost:0,available:cash-(kind==="onward"?m.route.cost:0),days:s.days.length,attempts:s.attempts}};
  };
  function proposals(s){
    const a=[];
    const add=(id,label,params,issues,run,forced=false)=>a.push({id,label,params,issues,forced,apply:issues.length?null:run});
    const change=(f)=>()=>{const t=clone(s);f(t);return t;};
    switch(s.phase){
      case "setup":
        for(const kit of E.kits) for(const reserve of [true,false]) for(const forage of [false,true]){
          const p=E.act1Plan(reserve,kit.id,forage);
          add(`kit:${kit.id}:${+reserve}:${+forage}`,kit.id+" / reserve "+reserve+" / forage "+forage,{kit:kit.id,reserve,forage},p.issues,()=>E.create(s.seed,kit.id,false,forage));
        } break;
      case "taghaza":
        for(const water of [8,10,12]) for(const salt of [0,1,2,3]){
          const p=E.saltPlan(s,water,salt);
          add(`salt:${water}:${salt}`,water+" water / "+salt+" slabs",{water,salt},p.issues,change(t=>{if(!E.startTaghaza(t,water,salt))throw Error("salt transition");}));
        } break;
      case "taghaza-short":{
        const t=clone(s),p=E.buyEmergencyWater(t);
        add("emergency","Buy emergency water",{},p.ok?[]:[p.reason],()=>clone(t));
        add("cache","Return to cache",{},s.water>=3?[]:["Insufficient return water"],()=>{const t=clone(s);if(!E.quitTaghaza(t))throw Error("cache transition");return end(t,"cache");});break;
      }
      case "halt":case "returned":
        for(const guide of [true,false]) for(const letter of [true,false]) for(const water of [7,8,10]) for(const rest of [false,true]){
          const p={guide,letter,water,rest},v=E.agreement(s,p);
          const lbl=(guide?"Guide":"No guide")+" / "+(letter?"takshif":"no takshif")+" / "+water+" water / "+(rest?"rest":"no rest");
          add(`depart:${+guide}:${+letter}:${water}:${+rest}`,lbl,p,v.issues,change(t=>{if(E.depart(t,p).issues.length)throw Error("departure transition");}));
        }
        if(s.phase==="returned")add("close","Close at Tisarahla",{},[],()=>end(s,"halt"));
        break;
      case "meeting":
        if(s.event==="on-time"){
          add("arrive","Water party present",{},[],change(t=>{if(!E.arrive(t))throw Error("arrival transition");}),true);break;
        }
        // The wait guard depends on water, not on the hidden event.
        add("wait","Wait until night seven",{},s.water>=5?[]:["Keep three nights for fallback"],change(t=>{const err=E.wait(t);if(err)throw Error(err);}));
        add("retreat","Turn back",{},s.water>=3?[]:["Insufficient return water"],change(t=>{if(!E.retreat(t))throw Error("retreat transition");}));break;
      case "missed":
        add("retreat","Mandatory return",{},s.water>=3?[]:["Insufficient return water"],change(t=>{if(!E.retreat(t))throw Error("retreat transition");}),true);break;
      case "walata":
        for(let sold=0;sold<=s.salt;sold++){
          add("local:"+sold,"Settle locally / sell "+sold,{sold},[],()=>end(s,"walata",sold));
          for(const route of Object.keys(E.routes)){
            const m=E.market(s,sold,route),issues=[];
            if(m.unsold<1)issues.push("Keep at least one slab for onward trade");
            if(m.cash<m.route.cost)issues.push("Insufficient onward funds");
            add("onward:"+sold+":"+route,"Commit onward / "+sold+" sold / "+route,{sold,route},issues,()=>end(s,"onward",sold,route));
          }
        }break;
      case "terminal":break;
      default:throw Error("Unknown phase "+s.phase);
    }
    return a;
  }
  function observation(s){
    if(s.phase==="setup")return {phase:"setup"};
    if(s.phase==="terminal")return {phase:"terminal",...s.outcome};
    return {phase:s.phase,kit:s.kit,forage:s.extraForage,cash:s.cash,salt:s.salt,water:s.phase==="taghaza"?null:s.water,vigor:s.vigor,attempts:s.attempts,days:s.days.length,
      sale:E.profile(s).prices[s.kit],
      heatSeen:s.days.some(d=>d.stage==="Dry crossing · heat")||s.phase==="taghaza-short",
      meeting:s.phase==="meeting"?(s.event==="on-time"?"present":"absent"):null};
  }
  function legal(s,localOnly=false){return proposals(s).filter(a=>!a.issues.length&&(!localOnly||!a.id.startsWith("onward:")));}
  function choices(s,localOnly=true){return legal(s,localOnly).map(({id,label,params,forced})=>({id,label,params:clone(params),forced}));}
  const dead=s=>({kind:"dead-end",arrival:0,delivered:0,sold:0,unsold:s.salt??0,cash:null,net:null,reserve:0,available:null,days:s.days?.length??0,attempts:s.attempts??0});
  const utility=o=>o.kind==="dead-end"?-200:o.net+100*o.arrival;
  function walk(seed,visitor,localOnly=false){
    function visit(s,path){
      const a=proposals(s).filter(x=>!localOnly||!x.id.startsWith("onward:"));
      const valid=a.filter(x=>!x.issues.length);
      visitor(s,path,a,s.phase==="terminal"?s.outcome:!valid.length?dead(s):null);
      for(const x of valid)visit(x.apply(),path.concat(x.id));
    }
    visit(root(seed),[]);
  }
  function oracle(seed){
    function best(s){
      if(s.phase==="terminal")return {outcome:s.outcome,path:[]};
      const a=legal(s,true);
      if(!a.length)return {outcome:dead(s),path:[]};
      let top=null;
      for(const x of a){const q=best(x.apply());if(!top||utility(q.outcome)>utility(top.outcome))top={outcome:q.outcome,path:[x.id,...q.path]};}
      return top;
    }
    return best(root(seed));
  }
  function heuristic(kind,o,a){
    const pick=id=>a.find(x=>x.id===id);
    if(o.phase==="setup")return pick("kit:"+(kind==="cargo"?"heavy":"plain")+":1:"+(kind==="safety"?1:0)).id;
    if(o.phase==="taghaza")return a.slice().sort((x,y)=>y.params.salt-x.params.salt||Math.abs(x.params.water-(kind==="liquidity"?10:12))-Math.abs(y.params.water-(kind==="liquidity"?10:12)))[0].id;
    if(o.phase==="halt"||o.phase==="returned"){
      const ds=a.filter(x=>x.id.startsWith("depart:"));
      if(ds.length)return ds.sort((x,y)=>kind==="liquidity"?(+x.params.rest- +y.params.rest||y.params.water-x.params.water):(y.params.water-x.params.water||+y.params.rest- +x.params.rest))[0].id;
    }
    if(o.phase==="taghaza-short"&&pick("emergency"))return "emergency";
    if(o.phase==="meeting"&&pick("wait"))return "wait";
    if(o.phase==="walata")return "local:"+o.salt;
    return a[0].id;
  }
  const key=o=>JSON.stringify(o);
  const nextKey=(h,id,o)=>h+"|"+id+"|"+key(o);
  function play(seed,policy){
    let s=root(seed),history=key(observation(s)),fallbacks=0,path=[];
    while(s.phase!=="terminal"){
      const a=legal(s,true);
      if(!a.length)return {outcome:dead(s),path,fallbacks};
      const o=observation(s),safe=choices(s,true);
      let id=a[0].forced?a[0].id:policy(o,safe,history);
      if(id==null){fallbacks++;id=heuristic("safety",o,safe);}
      const x=a.find(z=>z.id===id);
      if(!x)throw Error("Illegal policy action "+id);
      s=x.apply();path.push(id);history=nextKey(history,id,observation(s));
    }
    return {outcome:s.outcome,path,fallbacks};
  }
  function train(seeds){
    const map=new Map();
    // The training worlds are equally weighted; sum utility over worlds, not over branches.
    function solve(worlds,h){
      const s=worlds[0],o=observation(s);
      if(s.phase==="terminal")return {score:worlds.reduce((n,w)=>n+utility(w.outcome),0),map:new Map()};
      const a=legal(s,true);
      if(!a.length)return {score:worlds.length*utility(dead(s)),map:new Map()};
      let best=null;
      for(const x of a){
        const groups=new Map();
        for(const w of worlds){
          const options=legal(w,true);
          if(options.map(z=>z.id).join()!==a.map(z=>z.id).join())throw Error("Hidden legality leak");
          const t=options.find(z=>z.id===x.id).apply(),k=nextKey(h,x.id,observation(t));
          if(!groups.has(k))groups.set(k,[]);
          groups.get(k).push(t);
        }
        let score=0;const m=new Map();
        for(const [k,g] of groups){const q=solve(g,k);score+=q.score;for(const [j,v] of q.map)m.set(j,v);}
        if(!best||score>best.score){if(!x.forced)m.set(h,x.id);best={score,map:m};}
      }
      return best;
    }
    const q=solve(seeds.map(root),key(observation(root(seeds[0]))));
    for(const [k,v] of q.map)map.set(k,v);
    return {map,trainingUtility:q.score/seeds.length,policy:(_o,_a,h)=>map.get(h)};
  }
  return {root,proposals,observation,legal,choices,walk,oracle,play,train,heuristic,utility,dead};
});
