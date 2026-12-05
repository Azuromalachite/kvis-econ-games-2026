(() => {
"use strict";
const seeds=["cedar","flint","copper"];
const variants=[
 {cloth:14,heat:true,first:"late",offers:[0,52,95]},
 {cloth:9,heat:false,first:"on-time",offers:[0,40,72]},
 {cloth:17,heat:true,first:"missed",offers:[0,64,115]}
];
const contract={advance:14,total:44,releaseFee:4};
function saleCapacity(s,mode){
 return Math.max(0,s.salt-Number(s.deal==="pledged"&&mode==="honor"));
}
const formatSalt=n=>n+" salt "+(n===1?"slab":"slabs");
const common=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const key=name=>"kvis04:campaign-v2:"+name;

function save(run){
 try{sessionStorage.setItem(key(run.practice?"practice":"main"),JSON.stringify(run));return true}catch{return false}
}
function load(name){
 if(name!=="main"&&name!=="practice")return null;
 try{
  const s=JSON.parse(sessionStorage.getItem(key(name)));
  if(s?.version!==2||s.practice!==(name==="practice")||!seeds.includes(s.seed)||
    !["plain","trade"].includes(s.kit)||!common(s.cash,0,200)||!common(s.salt,0,2)||
    ![84,98].includes(s.funding)||!common(s.water,0,24)||!common(s.vigor,0,100)||!common(s.attempts,0,20)||
    !["taghaza","taghaza-short","taghaza-returned","halt","meeting","missed","returned","walata"].includes(s.phase)||
    !Array.isArray(s.days)||s.days.length>180||!s.days.every(d=>
      typeof d?.stage==="string"&&d.stage.length<=48&&(d.water===null||common(d.water,0,24))&&common(d.vigor,0,100))||
    !s.notes||["taghaza","tisarahla","walata"].some(place=>typeof s.notes[place]!=="string"||s.notes[place].length>280))return null;
  if(["taghaza-short","meeting","missed"].includes(s.phase)&&!common(s.load,0,160))return null;
  if((s.phase==="meeting"||s.phase==="missed")&&!["on-time","late","missed"].includes(s.event))return null;
  s.deal??="independent";s.motive??=0;s.pricing??="original";
  if(!["independent","pledged"].includes(s.deal)||!common(s.motive,0,2)||!["original","expanded"].includes(s.pricing))return null;
  if(s.settlement){
   const r=s.settlement;
   r.mode??="open";
   if(s.phase!=="walata"||!Object.hasOwn(routes,r.route)||typeof r.onward!=="boolean"||
    (s.deal==="pledged"?!["honor","release"].includes(r.mode):r.mode!=="open")||
    !common(r.sold,0,saleCapacity(s,r.mode)))return null;
   const ledger=market(s,r.sold,r.route,r.mode);
   if(ledger.issues.length||(r.onward&&(ledger.unsold<1||ledger.cash<ledger.route.cost)))return null;
  }
  return s;
 }catch{return null}
}
function day(s,stage,use=0,change=0,waterKnown=true){
 s.water-=use;
 s.vigor=Math.max(0,Math.min(100,s.vigor+change));
 s.days.push({stage,water:waterKnown?s.water:null,vigor:s.vigor});
}
function create(seed,kit,practice=false,deal="independent",motive=0){
 const s={version:2,practice,seed:seeds.includes(seed)?seed:"cedar",kit,deal,motive,pricing:"expanded",phase:"taghaza",
   cash:kit==="trade"?8:20,funding:84,salt:0,water:0,vigor:100,attempts:0,event:null,days:[],
   notes:{taghaza:"",tisarahla:"",walata:""}};
 // The first leg uses a coarse vigor illustration. The source supplies elapsed days only.
 for(let n=1;n<=25;n++)day(s,"Sijilmasa → Taghaza",0,n%(kit==="trade"?2:3)===0?-1:0,false);
 for(let n=1;n<=10;n++)day(s,"Taghaza stop",0,n%2===0?1:0,false);
 s.cash+=24+(kit==="trade"?profile(s).cloth:0)+(deal==="pledged"?contract.advance:0);
 return s;
}
const profile=s=>variants[seeds.indexOf(s.seed)];
const spotOffers=s=>s.pricing==="original"?variants[0].offers:profile(s).offers;
function saltPlan(s,water,salt){
 const mass=56+5*water+19*salt,cash=s.cash-7-(water-5)-5*salt;
 const issues=[];
 if(water<10)issues.push("Pack at least ten nights of crew water.");
 if(s.deal==="pledged"&&salt<1)issues.push("The Walata advance requires you to carry at least one promised slab.");
 if(mass>160)issues.push("The camel is overloaded by "+(mass-160)+" load units.");
 if(cash<6)issues.push("Leave at least six coins in the contingency purse.");
 return {mass,cash,issues};
}
function travelFromTaghaza(s,first,last){
 const heat=profile(s).heat;
 for(let n=first;n<=last;n++){
  const hot=heat&&(n===7||n===8);
  day(s,hot?"Dry crossing · heat":"Taghaza → Tisarahla",hot?2:1,-(1+Number(s.load>145)+Number(hot)));
 }
}
function completeTaghaza(s){
 s.cash+=14;s.funding+=14;
 s.water=0;
 for(let n=0;n<3;n++)day(s,"Tisarahla stop",0,3,false);
 s.phase="halt";
}
function startTaghaza(s,water,salt){
 const p=saltPlan(s,water,salt);
 if(s.phase!=="taghaza"||p.issues.length)return false;
 s.water=water;s.salt=salt;s.cash=p.cash;s.load=p.mass;
 if(profile(s).heat&&water<12){
  travelFromTaghaza(s,1,6);
  s.phase="taghaza-short";
 }else{
  travelFromTaghaza(s,1,10);
  completeTaghaza(s);
 }
 return true;
}
function buyEmergencyWater(s){
 if(s.phase!=="taghaza-short"||s.cash<3||s.load+10>160)return false;
 s.cash-=3;s.water+=2;s.emergencyPaid=true;
 travelFromTaghaza(s,7,10);
 completeTaghaza(s);
 return true;
}
function quitTaghaza(s){
 if(s.phase!=="taghaza-short"||s.water<3)return false;
 for(let n=0;n<3;n++)day(s,"Return to caravan cache",1,-2);
 s.phase="taghaza-returned";
 return true;
}
function agreement(s,{guide,letter,water,rest}){
 const mass=56+5*water+19*s.salt;
 const cash=s.cash-3-(water-6)-(guide?4:0)-(letter?6:0)-(rest?2:0);
 const issues=[];
 if(!guide)issues.push("Hire a guide to stay with the caravan.");
 if(!letter)issues.push("Hire the takshif and give him the letter to Walata.");
 if(water<8)issues.push("Carry at least eight nights of water: five to the checkpoint and three for the fallback.");
 if(mass>160)issues.push("The camel is overloaded.");
 if(cash<0)issues.push("You need "+(-cash)+" more coins to fund this departure.");
 if(s.vigor+(rest?8:0)<55)issues.push("Camel condition is too low to depart. Give the caravan a rest day.");
 return {mass,cash,issues};
}
function depart(s,plan){
 const result=agreement(s,plan);
 if(result.issues.length)return result;
 s.cash=result.cash;
 if(plan.rest)day(s,"Rest at Tisarahla",0,8,false);
 s.water=plan.water;s.attempts++;
 s.event=s.attempts===1?profile(s).first:variants[(seeds.indexOf(s.seed)+s.attempts-1)%3].first;
 s.load=result.mass;
 for(let n=1;n<=5;n++)day(s,"Tisarahla → meeting point",1,s.load>145?-2:-1);
 s.phase="meeting";
 return result;
}
function wait(s){
 if(s.water<5)return "Waiting would leave "+(s.water-2)+" nights of water. Keep three nights for the way back.";
 for(let n=0;n<2;n++)day(s,"Waiting for the water party",1,-1);
 if(s.event==="missed"){s.phase="missed";return null}
 arrive(s);
 return null;
}
function retreat(s){
 if(s.water<3)return false;
 for(let n=0;n<3;n++)day(s,"Return to Tisarahla",1,s.load>145?-2:-1);
 s.phase="returned";
 return true;
}
function arrive(s){
 s.water=5;
 for(let n=0;n<2;n++)day(s,"Water party → Walata",1,-1);
 s.phase="walata";
}
function practice(stage){
 const s=create("cedar","trade",true);
 if(stage>=3)startTaghaza(s,12,2);
 if(stage===4){
  depart(s,{guide:true,letter:true,water:10,rest:false});
  wait(s);
 }
 return s;
}
const quotes=[72,108,140];
const routes={
 guided:{cost:55,commission:0,days:24,label:"Hire a guide"},
 shared:{cost:18,commission:12,days:30,label:"Share a caravan"}
};
function market(s,sold,routeName,mode="open"){
 const offers=spotOffers(s);
 const pledged=s.deal==="pledged";
 const honor=pledged&&mode==="honor";
 const release=pledged&&mode==="release";
 const capacity=saleCapacity(s,mode);
 const promised=honor?1:0;
 const balance=honor?contract.total-contract.advance:0;
 const refund=release?contract.advance:0;
 const fee=release?contract.releaseFee:0;
 const issues=[];
 if(promised>s.salt)issues.push("The promised slab is missing.");
 if(refund+fee>s.cash)issues.push("Pay "+(refund+fee-s.cash)+" more coins before the buyer can release the slab.");
 const spot=offers[sold];
 const revenue=spot+balance;
 const cash=s.cash+revenue-refund-fee;
 const unsold=capacity-sold;
 const route=routes[routeName];
 const immediate=offers[capacity]-spot;
 const discount=unsold>1?15:0;
 const low=route&&unsold?unsold*(quotes[0]-route.commission)-discount-route.cost-immediate:null;
 const high=route&&unsold?unsold*(quotes.at(-1)-route.commission)-discount-route.cost-immediate:null;
 const breakEven=route&&unsold?(immediate+route.cost)/unsold+route.commission:null;
 return {revenue,cash,unsold,sold:sold+promised,spotSold:sold,route,immediate,low,high,breakEven,discount,net:cash-s.funding,mode,promised,spot,balance,refund,fee,issues};
}
window.SaltRoad={seeds,key,save,load,create,profile,spotOffers,saltPlan,startTaghaza,buyEmergencyWater,quitTaghaza,agreement,depart,wait,arrive,retreat,practice,formatSalt,contract,saleCapacity,market,routes,quotes};
})();
