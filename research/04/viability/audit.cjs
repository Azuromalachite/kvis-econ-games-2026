"use strict";
const check=(x,m)=>{if(!x)throw Error(m);};
function replaceOnce(s,a,b){check(s.split(a).length===2,"source anchor drift: "+a);return s.replace(a,b);}
function variant(source,share,onTime){
  check([1,2,4].includes(share)&&[0,.25,.5].includes(onTime),"unregistered arm");
  if(share!==1){
    source=replaceOnce(source,"(guide ? 4 : 0)","(guide ? "+Math.ceil(4/share)+" : 0)");
    source=replaceOnce(source,"(letter ? 6 : 0)","(letter ? "+Math.ceil(6/share)+" : 0)");
  }
  if(onTime!==0)source=replaceOnce(source,'if (n === 1) return u < 0.65 ? "late" : "missed";',
    'if (n === 1) return u < '+onTime+' ? "on-time" : u < '+(onTime+(1-onTime)*.65)+' ? "late" : "missed";');
  return source;
}
function ledger(E,seed,path,o,share=1){
  const c={bundle:32,reserve:8,trade:0,forage:0,taghazaBase:0,taghazaWater:0,salt:0,emergency:0,road:0,departureWater:0,guide:0,messenger:0,rest:0};
  let resale=0,departures=0,packs=0,loads=0;
  for(const id of path){
    const [kind,a,b,d,e]=id.split(":");
    switch(kind){
      case "kit":{check(+b===1,"reserve missing");const k=E.kitById(a);check(k,"unknown kit");c.trade=k.cost;c.forage=+d*E.EXTRA_FORAGE.cost;resale=E.profile(seed).prices[a];packs++;break;}
      case "salt":c.taghazaBase+=7;c.taghazaWater+=+a-5;c.salt+=5*+b;loads++;break;
      case "emergency":c.emergency+=3;break;
      case "depart":c.road+=3;c.departureWater+=+d-6;c.guide+=+a*Math.ceil(4/share);c.messenger+=+b*Math.ceil(6/share);c.rest+=+e*2;departures++;break;
      case "cache":case "wait":case "arrive":case "retreat":case "close":case "local":case "onward":break;
      default:throw Error("unknown ledger action "+id);
    }
  }
  check(packs===1&&loads===1&&departures===o.attempts,"ledger path counts");
  const sale=o.arrival?E.local[o.sold]:0,expense=Object.values(c).reduce((a,b)=>a+b,0);
  check(Number.isFinite(sale)&&resale+sale-expense===o.net,"cash reconciliation "+seed+" "+path.join("/"));
  return {costs:c,expense,resale,sale,breakEvenRevenue:expense-resale,breakEvenMultiplier:sale?(expense-resale)/sale:null};
}
function stat(){return {n:0,negative:0,zero:0,positive:0,arrival:0,sum:0,attempts:0,min:null,max:null};}
function add(s,o,value=o.net){check(Number.isFinite(value),"nonfinite outcome");s.n++;s.negative+=+(value<0);s.zero+=+(value===0);s.positive+=+(value>0);s.arrival+=o.arrival;s.sum+=value;s.attempts+=o.attempts;s.min=s.min===null?value:Math.min(s.min,value);s.max=s.max===null?value:Math.max(s.max,value);}
function finish(s){return {...s,mean:s.n?s.sum/s.n:null,positiveFraction:s.n?s.positive/s.n:null,arrivalFraction:s.n?s.arrival/s.n:null,meanAttempts:s.n?s.attempts/s.n:null};}
function category(o){return !o.arrival?"closure":"sold"+o.sold;}
function valuation(o,salvage,durable){return o.net+o.unsold*salvage+durable;}
function onward(E,s,o,quote){
  check(o.kind==="onward"&&o.unsold>0,"onward commitment required");
  // route from the commitment reserve, unique in the pinned engine.
  const name=Object.keys(E.routes).find(k=>E.routes[k].cost===o.reserve);
  check(name,"unrecognized reserve");
  const m=E.market(s,o.sold,name),r=m.route;
  check(m.unsold===o.unsold&&m.net===o.net&&r.cost===o.reserve,"onward parity");
  const receipts=o.unsold*(quote-r.commission)-m.discount;
  const net=o.net-r.cost+receipts,local=E.market(s,s.salt,name).net;
  check(net-local===o.unsold*(quote-r.commission)-m.discount-r.cost-m.immediate,"incremental parity");
  return {net,delta:net-local,failed:o.net-r.cost,absoluteBreakEven:(r.cost+m.discount-o.net)/o.unsold+r.commission,incrementalBreakEven:m.breakEvenFirstSlab,route:name};
}
const IDS=[59,27,58,57,63,171,299,235];
function audit(source,loadEngine,makeAtlas,X,old,classroom){
  const E=loadEngine(source),A=makeAtlas(E),seeds=old.worlds.groups.map(w=>w.seed),ps=X.policies(A,E);
  check(seeds.length===31&&ps.length===448,"cohort drift");
  const named={},all=stat(),cats={},grid={},assets={},diagnostics={},byAttempts={},costs={},breakEven={};
  const localBins=()=>Array.from({length:12},()=>[0,0]);
  const histByCategory=()=>Object.fromEntries(["closure","sold0","sold1","sold2"].map(k=>[k,stat()]));
  for(const seed of E.seeds){
    const bins=localBins(),h=histByCategory(),fullSale=stat(),on={},max=20000;let nodes=0,ends=0;
    A.walk(seed,(s,path,actions,o)=>{
      check(++nodes<=max,"tree cap");
      if(!o)return;
      check(o.kind!=="dead-end","dead end");
      ledger(E,seed,path,o);
      if(o.kind==="onward"){
        for(const quote of E.quotes){
          const v=onward(E,s,o,quote),k=v.route+"/"+quote;
          const q=on[k]??(on[k]={net:stat(),delta:stat(),failed:stat(),absoluteBreakEvenMin:null,absoluteBreakEvenMax:null,incrementalBreakEvenMin:null,incrementalBreakEvenMax:null});
          add(q.net,o,v.net);add(q.delta,o,v.delta);add(q.failed,o,v.failed);
          for(const [name,val] of [["absoluteBreakEven",v.absoluteBreakEven],["incrementalBreakEven",v.incrementalBreakEven]]){
            q[name+"Min"]=q[name+"Min"]===null?val:Math.min(q[name+"Min"],val);
            q[name+"Max"]=q[name+"Max"]===null?val:Math.max(q[name+"Max"],val);
          }
        }
      }else{
        ends++;add(h[category(o)],o);
        if(o.arrival&&o.sold===o.delivered)add(fullSale,o);
        const i=Math.floor((o.net+100)/10);check(i>=0&&i<12,"histogram bounds");bins[i][o.arrival]++;
      }
    },false);
    const ref=classroom.predictionReference(seed);
    check(JSON.stringify(bins)===JSON.stringify(ref.bins.map(r=>[r.returned,r.reached])),"classroom histogram drift");
    named[seed]={ends,bins,categories:Object.fromEntries(Object.entries(h).map(([k,v])=>[k,finish(v)])),fullSale:finish(fullSale),
      onward:Object.fromEntries(Object.entries(on).map(([k,v])=>[k,{...v,net:finish(v.net),delta:finish(v.delta),failed:finish(v.failed)}]))};
  }
  const policyStats=[];
  for(const [i,p] of ps.entries()){
    const q=stat();
    for(const seed of seeds){
      const {path,outcome:o}=X.run(A,E,seed,p),l=ledger(E,seed,path,o),k=category(o);
      add(all,o);add(q,o);add(cats[k]??(cats[k]=stat()),o);
      const a=o.attempts>=2?"2+":String(o.attempts);add(byAttempts[a]??(byAttempts[a]=stat()),o);
      const c=costs[k]??(costs[k]={n:0,expense:0,resale:0,sale:0,components:{}});
      c.n++;c.expense+=l.expense;c.resale+=l.resale;c.sale+=l.sale;
      for(const [k,v] of Object.entries(l.costs))c.components[k]=(c.components[k]??0)+v;
      if(o.arrival&&l.sale){
        const t=breakEven[k]??(breakEven[k]={n:0,revenue:0,multiplier:0,min:null,max:null});
        t.n++;t.revenue+=l.breakEvenRevenue;t.multiplier+=l.breakEvenMultiplier;t.min=t.min===null?l.breakEvenMultiplier:Math.min(t.min,l.breakEvenMultiplier);t.max=t.max===null?l.breakEvenMultiplier:Math.max(t.max,l.breakEvenMultiplier);
      }
      for(const m of [1,1.25,1.5]){
        const g=grid[m]??(grid[m]={all:stat(),categories:{},diagnostics:{}});
        const v=o.net+(m-1)*l.sale;add(g.all,o,v);add(g.categories[k]??(g.categories[k]=stat()),o,v);
        if(IDS.includes(i))add(g.diagnostics[i]??(g.diagnostics[i]=stat()),o,v);
      }
      for(const salt of [0,5,10])for(const durable of [0,10,20]){
        const k=salt+"/"+durable,g=assets[k]??(assets[k]={all:stat(),closure:stat(),arrived:stat()});
        const v=valuation(o,salt,durable);add(g.all,o,v);add(g[o.arrival?"arrived":"closure"],o,v);
      }
    }
    policyStats.push({id:i,...finish(q)});
  }
  check(all.n===13888,"baseline denominator");
  const rawSeeds=Array.from({length:48},(_,i)=>"xfer-world-"+String(i).padStart(3,"0"));
  const arms={},baseline=new Map();
  for(const share of [1,2,4])for(const onTime of [0,.25,.5]){
    const e=loadEngine(variant(source,share,onTime)),a=makeAtlas(e),q=stat(),per={},pairs={gain:0,tie:0,loss:0,arrivalGain:0,arrivalLoss:0},events={"on-time":0,late:0,missed:0};
    for(const seed of e.seeds)for(let j=1;j<=5;j++)check(e.drawRendezvous(seed,j)===E.drawRendezvous(seed,j),"named draw drift");
    for(const seed of rawSeeds){
      events[e.drawRendezvous(seed,1)]++;
      check(JSON.stringify(e.profile(seed))===JSON.stringify(E.profile(seed)),"profile drift");
      for(let j=2;j<=5;j++)check(e.drawRendezvous(seed,j)===E.drawRendezvous(seed,j),"later draw drift");
      for(const id of IDS){
        const r=X.run(a,e,seed,ps[id]),o=r.outcome;
        ledger(e,seed,r.path,o,share);
        add(q,o);add(per[id]??(per[id]=stat()),o);
        const k=seed+"/"+id;
        if(share===1&&onTime===0)baseline.set(k,o);
        const z=baseline.get(k);check(z,"missing baseline");
        pairs[o.net>z.net?"gain":o.net<z.net?"loss":"tie"]++;
        pairs.arrivalGain+=+(o.arrival>z.arrival);pairs.arrivalLoss+=+(o.arrival<z.arrival);
      }
    }
    check(q.n===384,"arm denominator");
    arms[share+"/"+onTime]={fees:Math.ceil(4/share)+Math.ceil(6/share),events,all:finish(q),policies:Object.fromEntries(Object.entries(per).map(([k,v])=>[k,finish(v)])),pairs};
  }
  const mapStats=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,finish(v)]));
  return {named,baseline:{all:finish(all),categories:mapStats(cats),byAttempts:mapStats(byAttempts),positiveMeanPolicies:policyStats.filter(p=>p.mean>0).length,top:policyStats.slice().sort((a,b)=>b.mean-a.mean).slice(0,5),diagnostics:policyStats.filter(p=>IDS.includes(p.id)),costs,breakEven},
    prices:Object.fromEntries(Object.entries(grid).map(([k,g])=>[k,{all:finish(g.all),categories:mapStats(g.categories),diagnostics:mapStats(g.diagnostics)}])),
    assets:Object.fromEntries(Object.entries(assets).map(([k,g])=>[k,mapStats(g)])),arms};
}
module.exports={replaceOnce,variant,ledger,valuation,onward,stat,add,finish,audit};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto"),root=path.resolve(__dirname,"../../..");
 const hashes={};
 function source(p,pin){const b=fs.readFileSync(path.join(root,p));check(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")===pin,"source drift: "+p);hashes[p]=crypto.createHash("sha256").update(b).digest("hex");return b.toString("utf8");}
 const engine=source("projects/04/campaign.js","a8f4f9a2f25789e59791d9628744274103e3dbae"),m={exports:{}},x={exports:{}};
 const load=s=>{const w={};vm.runInNewContext(s,{window:w});return w.KVIS04;};
 vm.runInNewContext(source("research/04/current-atlas/model.js","091457ea95c0688b8a9353c6f438f5f2c759519c"),{module:m});
 vm.runInNewContext(source("research/04/strategy-phenotypes/audit.cjs","897f13a3b7dee343efc3c6882015393e3e05a57d"),{module:x,require:{}});
 const old=JSON.parse(source("research/04/strategy-phenotypes/receipt.json","122492955a2c3ec8670b49f59ef6201f33593cad")).results;
 const w={KVIS04:load(engine)};
 const classroom=fs.readFileSync(path.join(root,"projects/04/classroom.js"));
 hashes["projects/04/classroom.js"]=crypto.createHash("sha256").update(classroom).digest("hex");
 vm.runInNewContext(classroom.toString("utf8"),{window:w});
 console.log(JSON.stringify({runtime:process.version,hashes,results:audit(engine,load,m.exports,x.exports,old,w.KVIS04.classroom)},null,2));
}
