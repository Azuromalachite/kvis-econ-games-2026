(() => {
"use strict";
const tasks=["setup","packing","salt","shortage","departure","rendezvous","retry","market","ending"];
const types=["revision","rejected","accepted","help","backtrack","voluntary-replay"];
const cap=1000;
const by=id=>document.getElementById(id);
let session=null,t0=0,active=false,finished=false,elapsed=0;
function ms(){return elapsed+(active?performance.now()-t0:0);}
function update(){
  by("status").textContent=!session?"Not started.":finished?"Finished. Export or discard.":active?"Recording active observation.":"Paused. No events counted.";
  by("counts").textContent=session?Math.round(ms()/1000)+" active seconds · "+session.events.length+" marked events.":"";
  by("start").disabled=Boolean(session);by("variant").disabled=Boolean(session);by("scenario").disabled=Boolean(session);
  by("pause").disabled=!session||finished;by("pause").textContent=active?"Pause":"Resume";
  by("end").disabled=!session||finished;by("task").disabled=!active;by("outcome").disabled=!session||finished;
  by("export").disabled=!finished;
  for(const b of by("events").children)b.disabled=!active||session.events.length>=cap;
}
function pause(){if(active){elapsed=ms();active=false;}}
by("start").addEventListener("click",()=>{
  if(session)return;
  session={version:1,variant:by("variant").value,scenario:by("scenario").value,events:[]};
  elapsed=0;active=true;finished=false;t0=performance.now();update();
});
by("pause").addEventListener("click",()=>{if(!session||finished)return;if(active)pause();else{active=true;t0=performance.now();}update();});
for(const type of types){
  const b=document.createElement("button");b.type="button";b.className="btn";b.textContent=type;
  b.addEventListener("click",()=>{if(!active||session.events.length>=cap||!tasks.includes(by("task").value))return;
    session.events.push({type,task:by("task").value,activeMs:Math.round(ms())});update();});
  by("events").append(b);
}
by("end").addEventListener("click",()=>{if(!session||finished)return;pause();finished=true;session.activeMs=Math.round(elapsed);session.outcome=by("outcome").value;session.capped=session.events.length===cap;update();});
by("export").addEventListener("click",()=>{if(!finished)return;const u=URL.createObjectURL(new Blob([JSON.stringify(session,null,2)+"\n"],{type:"application/json"}));const a=document.createElement("a");a.href=u;a.download="week4-observation.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
by("reset").addEventListener("click",()=>{if(session&&!window.confirm("Discard this local observation?"))return;session=null;active=false;finished=false;elapsed=0;by("outcome").value="unknown";update();});
update();
})();
