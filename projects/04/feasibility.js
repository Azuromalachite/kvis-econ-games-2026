/* Act III planning aid. Only public resource snapshots enter this module. */
(() => {
"use strict";
const Campaign=window.KVIS04;
const plans=[{water:8,rest:false},{water:8,rest:true},{water:10,rest:false},{water:10,rest:true}];
function evaluate({cash,vigor,salt}){
  return plans.map(p=>{
    const result=Campaign.agreement({cash,vigor,salt},{...p,guide:true,letter:true});
    return {...p,cost:cash-result.cash,...result,legal:result.issues.length===0};
  });
}
function regions(salt,maxCash){
  const rows=[];
  // Compress horizontal runs and merge identical bands vertically.
  for(let vigor=0;vigor<=100;vigor++){
    const spans=[];
    for(let cash=0;cash<=maxCash;cash++){
      const count=evaluate({cash,vigor,salt}).filter(p=>p.legal).length,last=spans[spans.length-1];
      if(last&&last.count===count)last.end=cash;
      else spans.push({start:cash,end:cash,count});
    }
    const signature=JSON.stringify(spans),last=rows[rows.length-1];
    if(last&&last.signature===signature)last.high=vigor;
    else rows.push({low:vigor,high:vigor,signature,spans});
  }
  return rows.flatMap(r=>r.spans.map(s=>({...s,low:r.low,high:r.high})));
}
function mount(host,{cash,vigor,salt}){
  const actual=Object.freeze({cash,vigor,salt});
  const maxCash=Math.max(25,cash);
  const el=(name,words)=>{const e=document.createElement(name);if(words!==undefined)e.textContent=words;return e;};
  const details=el("details");details.className="sr4-feas";
  details.append(el("summary","Explore departure feasibility"));
  const intro=el("p","Compare funded departures with both guide and takshif. The map shows legal plans, not a promise of arrival. Hypothetical changes do not change your expedition.");
  details.append(intro,el("p","Actual ledger: "+cash+" trial coins · condition "+vigor+"/100 · "+Campaign.formatSalt(salt)+"."));
  const actualList=el("ul");actualList.className="sr4-feas-actual";
  for(const p of evaluate(actual))actualList.append(el("li",p.water+" nights · "+(p.rest?"rest":"no rest")+" — "+(p.legal?"Feasible":p.issues.join(" "))+" ("+p.cost+" coins)"));
  details.append(actualList);
  let built=false;
  details.addEventListener("toggle",()=>{
    if(!details.open||built)return;
    built=true;
    const ns="http://www.w3.org/2000/svg";
    const svg=(name,attrs={},words)=>{const e=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(words!==undefined)e.textContent=words;return e;};
    const chart=svg("svg",{viewBox:"0 0 340 254","aria-hidden":"true",focusable:"false",class:"sr4-feas-chart"});
    const x=c=>44+(c+.5)*280/(maxCash+1),y=v=>16+(100-v+.5)*202/101;
    for(const r of regions(salt,maxCash))chart.append(svg("rect",{x:44+r.start*280/(maxCash+1),y:16+(100-r.high)*202/101,width:(r.end-r.start+1)*280/(maxCash+1),height:(r.high-r.low+1)*202/101,class:"sr4-feas-count-"+r.count}));
    // Numbers are independent of colour. Keep text away from narrow bands.
    for(const c of [...new Set([0,Math.round(maxCash/2),maxCash])])chart.append(svg("text",{x:x(c),y:233,"text-anchor":"middle"},c));
    for(const v of [0,25,50,75,100])chart.append(svg("text",{x:37,y:y(v)+3,"text-anchor":"end"},v));
    chart.append(svg("text",{x:184,y:249,"text-anchor":"middle"},"Cash (trial coins)"),svg("text",{x:12,y:117,transform:"rotate(-90 12 117)","text-anchor":"middle"},"Camel condition"));
    const marker=svg("circle",{cx:x(cash),cy:y(vigor),r:5,class:"sr4-feas-actual-marker"});
    const cursor=svg("path",{class:"sr4-feas-cursor"});
    chart.append(marker,cursor);
    details.append(chart);
    const legend=el("p");legend.className="sr4-feas-legend";
    for(let i=0;i<=4;i++){const item=el("span",String(i));item.className="sr4-feas-count-"+i;legend.append(item);}
    details.append(legend,el("p","0–4 feasible plans · circle: actual ledger · cross: hypothetical cursor."));
    const controls=el("div");controls.className="sr4-feas-controls";
    function range(title,max,value){
      const label=el("label"),caption=el("span"),input=el("input");
      caption.textContent=title+": "+value;
      input.type="range";input.min="0";input.max=String(max);input.step="1";input.value=String(value);
      label.append(caption,input);controls.append(label);return {caption,input,title};
    }
    const c=range("Hypothetical cash",maxCash,cash),v=range("Hypothetical condition",100,vigor);
    const reset=el("button","Reset to actual ledger");reset.type="button";reset.className="sr4-btn";controls.append(reset);
    const status=el("p");status.setAttribute("role","status");
    const list=el("ul");list.className="sr4-feas-options";
    details.append(controls,status,list);
    function refresh(){
      const h={cash:Number(c.input.value),vigor:Number(v.input.value),salt};
      c.caption.textContent=c.title+": "+h.cash;v.caption.textContent=v.title+": "+h.vigor;
      const cx=x(h.cash),cy=y(h.vigor);
      cursor.setAttribute("d","M"+(cx-7)+" "+cy+" H"+(cx+7)+" M"+cx+" "+(cy-7)+" V"+(cy+7));
      const options=evaluate(h);
      status.textContent=options.filter(p=>p.legal).length+" of 4 hypothetical plans feasible.";
      list.replaceChildren();
      for(const p of options)list.append(el("li",p.water+" nights · "+(p.rest?"rest":"no rest")+" · "+p.cost+" coins · "+(p.legal?"Feasible; "+p.cash+" coins left; load "+p.mass+"/"+Campaign.MAX_LOAD:p.issues.join(" "))));
    }
    c.input.addEventListener("input",refresh);v.input.addEventListener("input",refresh);
    reset.addEventListener("click",()=>{c.input.value=String(cash);v.input.value=String(vigor);refresh();});
    refresh();
  });
  host.append(details);
  return details;
}
Campaign.feasibility={evaluate,regions,mount};
})();
