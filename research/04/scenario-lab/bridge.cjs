"use strict";
const fs = require("node:fs");
const vm = require("node:vm");
const window = {};
vm.runInNewContext(fs.readFileSync(process.argv[2], "utf8"), {window});
const game = window.SaltRoad;

function run(p) {
  const s = game.create(p.seed, p.kit, false, p.deal);
  const taghazaCash = s.cash;
  let haltCash = null;
  const events = [];
  const pledge = s.deal === "pledged" ? game.contract.advance : 0;
  function close(outcome, reason = "") {
    const reached = s.phase === "walata";
    const due = reached ? 0 : pledge;
    const mode = pledge ? "honor" : "open";
    const market = reached ? game.market(s, game.saleCapacity(s, mode), "shared", mode) : null;
    if (market?.issues.length) throw Error(market.issues.join(" "));
    const cash = market?.cash ?? s.cash;
    return {...p, outcome, reason, taghaza_cash:taghazaCash, tisarahla_cash:haltCash,
      walata_cash:reached?s.cash:null, cash_at_close:cash, delivered:reached?s.salt:0, salt_sold:market?.sold??0,
      advance_due:due, available:Math.max(0,cash-due), net:outcome==="blocked_load"?null:cash-s.funding-due,
      attempts:s.attempts, events:events.join(" / "), days:s.days.length, camel:s.vigor,
      emergency_water:Boolean(s.emergencyPaid), release_affordable:reached&&Boolean(pledge)&&!game.market(s,0,"shared","release").issues.length};
  }
  const load = game.saltPlan(s,p.water2,p.salt);
  if (!game.startTaghaza(s,p.water2,p.salt)) return close("blocked_load",load.issues.join(" "));
  if (s.phase==="taghaza-short"&&!game.buyEmergencyWater(s)) {
    if (!game.quitTaghaza(s)) throw Error("No safe cache return");
    return close("returned_before_tisarahla");
  }
  haltCash = s.cash;
  const plan={guide:true,letter:true,water:p.water3,rest:p.rest};
  for(let n=0;n<=p.retries;n++){
    const check=game.depart(s,plan);
    if(check.issues.length) return close("departure_blocked",check.issues.join(" "));
    events.push(s.event);
    if(s.event==="on-time") game.arrive(s);
    else game.wait(s);
    if(s.phase==="walata") return close("arrived");
    if(!game.retreat(s)) throw Error("No safe return after blocked or missed meeting");
  }
  return close("returned_to_tisarahla");
}
const tryCases = JSON.parse(fs.readFileSync(0,"utf8"));
process.stdout.write(JSON.stringify({seeds:game.seeds, rows:tryCases.map(run)}));
