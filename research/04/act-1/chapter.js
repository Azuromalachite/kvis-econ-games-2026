(() => {
"use strict";
const SOURCE_AR="https://www.liriocatolico.com.br/fr_kenny_op/obras/nwafra/nwibnbattuta/";
const SOURCE_EN="https://sourcebooks.web.fordham.edu/source/1354-ibnbattuta.asp";
const chapter=Number(document.body.dataset.chapter);
const params=new URLSearchParams(location.search);
const offers=[["No salt",0],["One salt slab",1],["Two salt slabs",2],["Three salt slabs",3]];
const incomingTrial=params.get("kit");
const fromActI=incomingTrial==="plain"||incomingTrial==="trade";
const incomingFunds=incomingTrial==="plain"?20:8;
const taghazaPurse=incomingFunds+24;
const safelyArrived=params.get("from")==="taghaza";
const saltFromQuery=Number(params.get("salt"));
const coinsFromQuery=Number(params.get("coins"));
const validHandoff=safelyArrived&&params.has("salt")&&params.has("coins")&&
 Number.isInteger(saltFromQuery)&&saltFromQuery>=0&&saltFromQuery<=2&&
 Number.isInteger(coinsFromQuery)&&coinsFromQuery>=6&&coinsFromQuery<=32;
const carriedSalt=validHandoff?saltFromQuery:2;
const crossingPurse=14+(validHandoff?coinsFromQuery:8);

const acts={
 2:{roman:"II",title:"The Weight of Salt",place:"Taghaza, 1352",
   ar:"ومن عجائبها أن بناء بيوتها ومسجدها من حجارة الملح",
   en:"One of its wonders is that its houses and mosque are built of blocks of salt.",
   arabicSource:"https://www.masaha.org/book/view/3965/page/300",
   alt:["Salt-block buildings and camels on the flats at Taghaza.","Tariq speaks with a salt worker beside stacked slabs.","A balance, salt slab and leather waterskin on a weighing table.","Loaded camels leave the salt settlement."],
   chapters:[
    ["Salt flats · arrival","Walls of salt","White blocks shine where Tariq expects to see mud brick.", [["Idris","We have reached Taghaza. Look closely at the walls. The same salt goes south on our camels."],["Tariq","My mother will ask what I bought. I should learn what it cost to bring it here."]]],
    ["Salt yard · afternoon","Who carries the cost?","Workers cut and move the salt slabs.", [["Narrator","Ibn Battuta records that enslaved workers of the Massufa dug the salt here. The worker Tariq meets is fictional."],["Salt worker","Merchants see a slab already cut. I see the hours spent digging it. Keep your skins in the shade. Those blocks will keep until you decide what you can carry."]]],
    ["Weighing table · before departure","Make room for the water","One camel’s load · 160-unit limit.", [["Idris","Count the containers, forage and equipment first. The next stretch takes ten nights in our trial. A rain pool would be a gift; we cannot enter it in the ledger."]]],
    ["South of Taghaza · departure","The weight you chose","The caravan leaves the salt flats for Tisarahla.", [["Narrator","The salt pans drop out of sight. For ten nights the caravan keeps together. At the next water stop, Tariq opens the ledger again."]]]
   ]},
 3:{roman:"III",title:"Fires Beyond the Dunes",place:"Tisarahla, 1352",
   ar:"ومن هنالك يبعث التكشيف.",
   en:"From there the takshif is sent ahead.",
   arabicSource:SOURCE_AR,
   alt:["Caravan travelers repair waterskins at a rocky water halt.","Tariq talks with the guide and advance messenger.","The caravan waits at night and watches an empty horizon.","A water party meets the caravan by firelight."],
   chapters:[
    ["Tisarahla · water halt","Mend the skins","Travelers refill and repair waterskins before crossing.", [["Narrator","At Tisarahla the caravan stops to rest, repair and refill its skins."],["Idris","Someone must go ahead with our letter. Someone else must stay with us and keep us on the route. Let them each tell you what their work requires."]]],
    ["Tisarahla · the agreement","Two jobs, two agreements","The guide stays with the caravan; the takshif rides ahead.", [["Guide","I know the way to the meeting point and back to the last water stop. Settle my fee before we start."],["Takshif","Give me a letter to a contact in Walata. I will go ahead and ask them to bring water out to meet you."]]],
    ["Agreed meeting point · night five","No fires ahead","The agreed meeting point is dark.", [["Guide","This is where we said we would meet. There is no fire. I can lead you back to the last water stop in three nights. If we wait, keep those three nights of water untouched."],["Idris","The letter did its part once it left our hands. What do we do with the water still in ours?"]]],
    ["Rendezvous · night seven","The water party arrives","Travelers meet by the water party’s fire.", [["Narrator","On the seventh night, fires appear. The water party has come out from Walata."],["Tariq","We could wait because we kept enough water to go back."]]]
   ]}
};
const act=acts[chapter];
const view=id=>document.getElementById(id);
const art=view("art");
const chapterTitle=view("title");
const text=view("text");
const controls=view("controls");
let act2={water:10,salt:1};
let act3={guide:false,letter:false,water:8};
let reply="";
function secondPlan(water,salt,purse=taghazaPurse){
 const mass=56+5*water+19*salt;
 const cash=purse-(7+(water-5)+5*salt);
 const issues=[];
 if(water<10)issues.push("Pack at least ten nights of crew water. Rain pools are uncertain.");
 if(mass>160)issues.push("The camel is overloaded by "+(mass-160)+" load units.");
 if(cash<6)issues.push("Leave at least six coins in the contingency purse.");
 return {mass,cash,issues};
}
function thirdPlan({guide,letter,water},salt=carriedSalt,purse=crossingPurse){
 const mass=56+5*water+19*salt;
 const cash=purse-3-(water-6)-(guide?4:0)-(letter?6:0);
 const issues=[];
 if(!guide)issues.push("Hire a guide to stay with the caravan.");
 if(!letter)issues.push("Hire the takshif and give him the letter to Walata.");
 if(water<8)issues.push("Pack at least eight nights of water: five to the checkpoint and three for the fallback.");
 if(mass>160)issues.push("The camel is overloaded.");
 if(cash<0)issues.push("You cannot fund this departure.");
 return {mass,cash,issues};
}
function saltLabel(count){ return count+" salt "+(count===1?"slab":"slabs"); }
function button(words,fn,primary=false){
 const el=document.createElement("button");
 el.type="button";el.textContent=words;
 if(primary)el.className="primary";
 el.addEventListener("click",fn);controls.append(el);
}
function link(words,url,primary=false){
 const el=document.createElement("a");
 el.className=primary?"button primary":"button";
 el.textContent=words;el.href=url;controls.append(el);
}
function line(who,words){
 const el=document.createElement("p"), name=document.createElement("b");
 el.className="line";name.textContent=who+" ";el.append(name,words);text.append(el);
}
function frame(i){
 art.src="act-"+chapter+"-art.png";
 art.style.left=(i%2?-100:0)+"%";
 art.style.top=(i>1?-100:0)+"%";
 art.alt=act.alt[i];
}
function showScene(i){
 frame(i);
 const [place,title,caption,lines]=act.chapters[i];
 view("place").textContent=place;chapterTitle.textContent=title;
 view("caption").textContent=caption;text.replaceChildren();controls.replaceChildren();
 for(const [who,words] of lines)line(who,words);
 chapterTitle.focus();
}
function opening(){
 frame(0);
 view("place").textContent="From the Riḥla";
 chapterTitle.textContent=act.title;view("caption").textContent=act.place+" · painted reconstruction";
 text.replaceChildren();controls.replaceChildren();
 const quote=document.createElement("blockquote");quote.textContent="“"+act.en+"”";quote.lang="en";text.append(quote);
 const original=document.createElement("blockquote");original.dir="rtl";original.lang="ar";original.textContent=act.ar;text.append(original);
 line("Ibn Battuta","Riḥla · English rendering from the Arabic");
 if(chapter===2&&!fromActI)line("Practice ledger","You begin with 8 trial coins from Act I.");
 if(chapter===3&&!validHandoff)line("Practice ledger","You begin with two salt slabs and 8 coins from Act II.");
 button("Begin Act "+act.roman,chapter===2?arrival:halt,true);
}
function arrival(){
 showScene(0);
 button("Enter the salt yard",yard,true);
}
function yard(){
 showScene(1);
 button("“What should I weigh before the salt?”",()=>{
   reply="The water and the skins that hold it. Then the sacks that feed the camels.";
   loadout();
 });
 button("“What should I tell my family about this place?”",()=>{
   reply="Tell them who dug the salt. Men will remember your bargain and forget the hands before yours.";
   loadout();
 });
}
function ledger(template,refresh){
 const form=document.createElement("form");
 form.className="ledger";form.innerHTML=template;
 form.addEventListener("submit",event=>event.preventDefault());
 form.addEventListener("change",refresh);
 controls.append(form);return form;
}
function status(){
 const feedback=document.createElement("p");
 feedback.className="note";feedback.setAttribute("role","status");
 controls.append(feedback);return feedback;
}
function loadout(){
 showScene(2);line("Salt worker",reply);
 line("Departure purse",taghazaPurse+" trial coins, including 24 advanced by Idris. Your Act I trial load has been unloaded and does not count toward this new load.");
 const form=ledger('<p>Equipment and provisions: 56 load units and 7 coins. Crew water includes its containers. Each salt slab adds 19 load units and costs 5 coins.</p><label>Water provision<select name="water"><option value="8">8 nights · 3 coins</option><option value="10">10 nights · 5 coins</option><option value="12">12 nights · 7 coins</option></select></label><label>Salt cargo<select name="salt">'+offers.map(([name,i])=>'<option value="'+i+'">'+name+'</option>').join("")+'</select></label><p data-total aria-live="polite"></p>',refresh);
 form.elements.water.value=act2.water;form.elements.salt.value=act2.salt;
 const feedback=status();
 function refresh(){
   act2={water:Number(form.elements.water.value),salt:Number(form.elements.salt.value)};
   const result=secondPlan(act2.water,act2.salt);
   form.querySelector("[data-total]").textContent=result.mass+" / 160 load units · "+result.cash+" coins left.";
   feedback.textContent="";
   return result;
 }
 refresh();
 button("“Idris, can we leave with this load?”",()=>{
   const plan=refresh();if(plan.issues.length){feedback.textContent="Idris: "+plan.issues.join(" ");return}
   showScene(3);
   line("Departure ledger",saltLabel(act2.salt)+" and "+plan.cash+" trial coins carried forward.");
   link("Continue to Act III","act-3.html?from=taghaza&salt="+act2.salt+"&coins="+plan.cash,true);
   button("Revisit the weighing table",loadout);
 },true);
}
function halt(){
 showScene(0);
 button("“Who will read our letter in Walata?”",()=>{
  reply="Write to a merchant there. I can ask them to arrange a water party and be clear about where we will meet.";
  agreements();
 });
 button("“What if they never come?”",()=>{
  reply="My work is to carry the letter. Your guide can plan a way back if the meeting fails.";
  agreements();
 });
}
function agreements(){
 showScene(1);line("Takshif",reply);
 line("Crossing purse",crossingPurse+" trial coins, including 14 set aside by Idris for the final crossing. The caravan still carries "+saltLabel(carriedSalt)+".");
 const form=ledger('<p>Road provisions cost 3 coins. Load includes equipment, salt from Taghaza and water with its containers.</p><label class="check"><input type="checkbox" name="guide"> Hire the guide · 4 coins</label><label class="check"><input type="checkbox" name="letter"> Hire the takshif and send the agreed letter · 6 coins</label><label>Crew water<select name="water"><option value="7">7 nights · 1 coin</option><option value="8">8 nights · 2 coins</option><option value="10">10 nights · 4 coins</option></select></label><p data-total aria-live="polite"></p>',refresh);
 form.elements.guide.checked=act3.guide;form.elements.letter.checked=act3.letter;form.elements.water.value=act3.water;
 const feedback=status();
 function refresh(){
   act3={guide:form.elements.guide.checked,letter:form.elements.letter.checked,water:Number(form.elements.water.value)};
   const plan=thirdPlan(act3);
   form.querySelector("[data-total]").textContent=plan.mass+" / 160 load units · "+plan.cash+" coins left.";
   feedback.textContent="";
   return plan;
 }
 refresh();
 button("Confirm the agreement and depart",()=>{
   const plan=refresh();if(plan.issues.length){feedback.textContent="Idris: "+plan.issues.join(" ");return}
   rendezvous();
 },true);
}
function rendezvous(){
 showScene(2);
 const water=act3.water-5;
 line("Crew water",water+" nights left. Waiting until night seven costs two. Returning from here needs three.");
 const feedback=status();
 button("“Wait at the agreed point until night seven.”",()=>{
   if(water<5){feedback.textContent="Guide: After waiting we would have only "+(water-2)+" night(s) of water left. We need three to return. Turn back while we can.";return}
   showScene(3);
   line("Tariq’s ledger",saltLabel(carriedSalt)+" and "+thirdPlan(act3).cash+" trial coins remain. The party refills its skins for the approach to Walata.");
   line("Next chapter","Act IV begins at Walata with the choice to sell or continue toward Malli.");
   button("Replay the crossing agreement",agreements);
   link("Return to the game opening","index.html");
 },true);
 button("“Turn back with the guide while we have water.”",()=>{
   showScene(2);chapterTitle.textContent="A safe return";view("place").textContent="The route back";
   view("caption").textContent="The caravan turns back before losing its return reserve.";
   text.replaceChildren();controls.replaceChildren();
   line("Narrator","The guide takes the caravan back to the last water stop. Three nights later the crew can refill. Tariq has postponed the trade and kept the caravan together.");
   line("Idris","We can make another agreement. Keep today’s decision in your ledger too.");
   button("Plan another attempt",agreements,true);
 });
}
document.title="The Salt-Road Apprentice · Act "+act.roman;
view("series").textContent="The Salt-Road Apprentice · Act "+act.roman;
view("act-name").textContent=act.title;
view("location").textContent=act.place;
view("arabic-source").href=act.arabicSource;
view("travel-account").href=SOURCE_EN;
opening();
})();
