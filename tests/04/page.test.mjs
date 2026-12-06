import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const DEFAULT_DIR = fileURLToPath(new URL("../../projects/04", import.meta.url));
const DEFAULT_REPO_ROOT = fileURLToPath(new URL("../..", import.meta.url));
const dir = process.env.WEEK4_DIR || DEFAULT_DIR;
const repoRoot = process.env.WEEK4_REPO_ROOT || DEFAULT_REPO_ROOT;
const MAX_WEBP_BYTES = 1_750_000;

const HTML_FILES = ["index.html", "act-1.html", "act-2.html", "act-3.html", "act-4.html"];
const JS_FILES = ["campaign.js", "act-1.js", "chapter.js", "feasibility.js", "artwork.js", "playability.js", "dialogue.js", "classroom.js", "trace.js", "journey.js", "camel.js"];
const ASSETS = ["sahara-opening.webp", "act-1-art.webp", "act-2-art.webp", "act-3-art.webp", "act-4-art.webp"];
const TEXT_FILES = [...HTML_FILES, "campaign.css", "dialogue.css", ...JS_FILES];

test("all Week 4 text files are LF-only", () => {
  for (const f of TEXT_FILES) {
    const raw = readFileSync(path.join(dir, f), "utf8");
    assert.equal(raw.includes("\r"), false, `${f} contains CR/CRLF`);
  }
});

test("all local WebP art assets exist beside index.html", () => {
  for (const a of ASSETS) {
    assert.equal(existsSync(path.join(dir, a)), true, `missing asset ${a}`);
  }
});

test("every HTML page links ../../assets/theme.css before campaign.css, loads no remote scripts, and uses defer scripts only", () => {
  for (const f of HTML_FILES) {
    const html = readFileSync(path.join(dir, f), "utf8");
    const themeIdx = html.indexOf('href="../../assets/theme.css"');
    const gameIdx = html.indexOf('href="campaign.css"');
    assert.ok(themeIdx > -1, `${f} missing ../../assets/theme.css`);
    assert.ok(gameIdx > themeIdx, `${f} must link ../../assets/theme.css before campaign.css`);
    assert.equal(/<style[\s>]/i.test(html), false, `${f} should not contain inline <style>`);

    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    for (const [, attrs, body] of scripts) {
      assert.equal(body.trim(), "", `${f} must not contain inline <script> body`);
      assert.ok(/\bdefer\b/i.test(attrs), `${f} script tag must use defer: ${attrs}`);
      assert.equal(/https?:\/\//i.test(attrs), false, `${f} must not load remote script: ${attrs}`);
    }
  }
});

test("campaign.css and all JS files contain zero hard-coded colours", () => {
  const css = readFileSync(path.join(dir, "campaign.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.equal(/#[0-9a-f]{3,8}\b/i.test(css), false, "campaign.css contains hex colour");
  assert.equal(/\b(?:rgb|rgba|hsl|hsla)\s*\(/i.test(css), false, "campaign.css contains rgb/hsl colour");
  assert.equal(/:\s*(?:white|black)\b/i.test(css), false, "campaign.css contains named white/black colour");

  for (const f of JS_FILES) {
    const js = readFileSync(path.join(dir, f), "utf8");
    assert.equal(/#[0-9a-f]{3,8}\b/i.test(js), false, `${f} contains hard-coded hex colour`);
  }
  assert.ok(readFileSync(path.join(dir, "chapter.js"), "utf8").includes('"beforeprint"'), "chapter.js must expand daily table on beforeprint");
});

test("all JS files parse cleanly and campaign.js exposes only window.KVIS04", () => {
  for (const f of JS_FILES) {
    const code = readFileSync(path.join(dir, f), "utf8");
    new vm.Script(code, { filename: f });
  }
  const win = {};
  const ctx = vm.createContext({ window: win, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
  vm.runInContext(readFileSync(path.join(dir, "campaign.js"), "utf8"), ctx);
  assert.deepEqual(Object.keys(win), ["KVIS04"]);
});

test("local WebP art assets stay within the 1,750,000-byte budget ratchet", () => {
  let totalBytes = 0;
  for (const a of ASSETS) {
    totalBytes += statSync(path.join(dir, a)).size;
  }
  assert.ok(
    totalBytes <= MAX_WEBP_BYTES,
    `Total WebP size ${totalBytes} bytes exceeds ${MAX_WEBP_BYTES}-byte budget`
  );
});

test("every Act I-IV decision card carries an inline source-vs-model note and README research links resolve", () => {
  const act1 = readFileSync(path.join(dir, "act-1.js"), "utf8");
  const chapter = readFileSync(path.join(dir, "chapter.js"), "utf8");
  assert.ok(
    act1.includes('className = "sr4-source-note"'),
    "act-1.js must render an inline .sr4-source-note on the Act I weighing table"
  );
  const chapterSourceNotes = chapter.match(/\bsourceNote\s*\(/g) || [];
  assert.ok(
    chapterSourceNotes.length >= 4,
    `Expected at least 4 inline sourceNote() calls in chapter.js, found ${chapterSourceNotes.length}`
  );
  for (const fnName of ["loadout", "waterShortage", "agreements", "market"]) {
    const start = chapter.indexOf(`function ${fnName}(`);
    assert.ok(start > -1, `chapter.js missing function ${fnName}()`);
    const nextFn = chapter.indexOf("\nfunction ", start + 1);
    const body = nextFn > -1 ? chapter.slice(start, nextFn) : chapter.slice(start);
    assert.ok(body.includes("sourceNote("), `chapter.js ${fnName}() must emit an inline sourceNote()`);
  }

  const readme = readFileSync(path.join(dir, "README.md"), "utf8");
  const researchLinks = [...readme.matchAll(/\]\((\.\.\/\.\.\/research\/04\/[^)]+)\)/g)];
  assert.ok(researchLinks.length >= 1, "projects/04/README.md must link to research/04/");
  for (const [, rel] of researchLinks) {
    const target = path.resolve(repoRoot, rel.replace(/^\.\.\/\.\.\//, ""));
    assert.equal(existsSync(target), true, `broken research/04 link in projects/04/README.md: ${rel}`);
  }
});

test("Act III feasibility map exactly covers engine agreement guards and does not mutate state", () => {
  const win = {};
  const ctx = vm.createContext({ window: win });
  for (const file of ["campaign.js", "feasibility.js"]) vm.runInContext(readFileSync(path.join(dir, file), "utf8"), ctx);
  assert.deepEqual(Object.keys(win), ["KVIS04"]);
  const C=win.KVIS04, F=C.feasibility;
  for (const salt of [0,1,2]) {
    const regions=F.regions(salt,50);
    for(let vigor=0;vigor<=100;vigor++) for(let cash=0;cash<=50;cash++){
      const s={cash,vigor,salt},before=JSON.stringify(s),p=F.evaluate(s);
      assert.equal(p.length,4);
      for(const q of p){
        const e=C.agreement(s,{water:q.water,rest:q.rest,guide:true,letter:true});
        assert.equal(q.legal,e.issues.length===0);
        assert.equal(q.cost,cash-e.cash);
        assert.equal(q.mass,e.mass);
        assert.equal(JSON.stringify(q.issues),JSON.stringify(e.issues));
      }
      const cells=regions.filter(r=>cash>=r.start&&cash<=r.end&&vigor>=r.low&&vigor<=r.high);
      assert.equal(cells.length,1);
      assert.equal(cells[0].count,p.filter(q=>q.legal).length);
      assert.equal(JSON.stringify(s),before);
    }
  }
  const p=F.evaluate({cash:20,vigor:60,salt:2});
  assert.equal(p.filter(q=>q.legal).length,2);
  assert.equal(p.find(q=>q.water===10&&q.rest).cost,19);
  assert.equal(F.evaluate({cash:16,vigor:64,salt:2}).filter(q=>q.legal).length,0);
  assert.equal(F.evaluate({cash:15,vigor:65,salt:2}).filter(q=>q.legal).length,1);
  const html=readFileSync(path.join(dir,"act-3.html"),"utf8");
  assert.ok(html.indexOf('src="campaign.js"')<html.indexOf('src="feasibility.js"'));
  assert.ok(html.indexOf('src="feasibility.js"')<html.indexOf('src="chapter.js"'));
  for(const file of HTML_FILES.filter(x=>x!=="act-3.html"))assert.ok(!readFileSync(path.join(dir,file),"utf8").includes('src="feasibility.js"'));
  const js=readFileSync(path.join(dir,"feasibility.js"),"utf8");
  assert.ok(!/\b(?:sessionStorage|localStorage)\b/.test(js));
  assert.ok(!/\b(?:drawRendezvous|profile|depart|save|clear|wait|retreat|arrive)\s*\(/.test(js));
  const chapter=readFileSync(path.join(dir,"chapter.js"),"utf8");
  assert.ok(chapter.includes("Campaign.feasibility.mount(controls, { cash: run.cash, vigor: run.vigor, salt: run.salt });"));
  assert.ok(chapter.indexOf("Confirm the agreement and depart") < chapter.indexOf("Campaign.feasibility.mount("));
});

test("feasibility aid opens lazily and resets hypothetical resources without changing the ledger", () => {
  // Minimal DOM contract test, not a browser rendering test.
  const make=name=>({
    name,children:[],attrs:{},events:{},textContent:"",value:"",open:false,
    append(...nodes){this.children.push(...nodes);},
    replaceChildren(...nodes){this.children=nodes;},
    setAttribute(k,v){this.attrs[k]=v;},
    addEventListener(k,fn){this.events[k]=fn;}
  });
  const doc={createElement:make,createElementNS:(_ns,name)=>make(name)},win={};
  const ctx=vm.createContext({window:win,document:doc});
  for(const file of ["campaign.js","feasibility.js"])vm.runInContext(readFileSync(path.join(dir,file),"utf8"),ctx);
  const C=win.KVIS04,host=make("div"),actual=Object.freeze({cash:20,vigor:60,salt:2});
  const before=JSON.stringify(actual),detail=C.feasibility.mount(host,actual);
  const all=e=>[e,...e.children.flatMap(all)],find=(name)=>all(detail).filter(e=>e.name===name);
  assert.equal(host.children.length,1);
  assert.equal(detail.open,false);assert.equal(find("svg").length,0);
  detail.open=true;detail.events.toggle();assert.equal(find("svg").length,1);
  detail.events.toggle();assert.equal(find("svg").length,1);
  const [cash,vigor]=find("input"),status=all(detail).find(e=>e.attrs.role==="status");
  assert.equal(status.textContent,"2 of 4 plans allowed at 20 coins and 60/100 camel condition.");
  cash.value="15";vigor.value="65";cash.events.input();
  assert.equal(status.textContent,"1 of 4 plans allowed at 15 coins and 65/100 camel condition.");
  find("button")[0].events.click();
  assert.equal(cash.value,"20");assert.equal(vigor.value,"60");
  assert.equal(status.textContent,"2 of 4 plans allowed at 20 coins and 60/100 camel condition.");
  assert.equal(JSON.stringify(actual),before);
  assert.equal(find("circle").length,1);
  assert.equal(find("pattern").length,1);
  const paths=find("path");
  assert.equal(paths.length,2);
  assert.equal(paths[0].attrs.d,paths[1].attrs.d);
  assert.ok(all(detail).some(e=>e.className==="sr4-feas-key"&&e.attrs["aria-hidden"]==="true"));

  // High-cash and low-vigor edge case (dynamic maxCash > 25, vigor < 53 rest-day copy, vigor slider input)
  const host2=make("div"),edge=Object.freeze({cash:45,vigor:30,salt:2});
  const detail2=C.feasibility.mount(host2,edge);
  detail2.open=true;detail2.events.toggle();
  const [cash2,vigor2]=all(detail2).filter(e=>e.name==="input");
  const status2=all(detail2).find(e=>e.attrs.role==="status");
  assert.equal(cash2.max,"45");
  assert.equal(status2.textContent,"0 of 4 plans allowed at 45 coins and 30/100 camel condition.");
  const items2=all(detail2).filter(e=>e.name==="li").map(e=>e.textContent);
  assert.ok(items2.some(t=>t.includes("1-day rest")&&t.includes("Even with a rest day (+12), camel condition (42/100) stays below 65.")));
  assert.ok(!items2.some(t=>t.includes("1-day rest")&&t.includes("Rest the camels for a day before departing.")));
  vigor2.value="70";vigor2.events.input();
  assert.equal(status2.textContent,"4 of 4 plans allowed at 45 coins and 70/100 camel condition.");
  all(detail2).find(e=>e.name==="button").events.click();
  assert.equal(cash2.value,"45");assert.equal(vigor2.value,"30");
  assert.equal(status2.textContent,"0 of 4 plans allowed at 45 coins and 30/100 camel condition.");
});

test("classroom mode validates prediction, keeps practice separate, and prints only explicit local audit", () => {
  const make = tag => ({ tag, children:[], events:{}, attrs:{}, value:"", hidden:false, textContent:"",
    append(...nodes){this.children.push(...nodes);}, replaceChildren(...nodes){this.children=nodes;},
    setAttribute(k,v){this.attrs[k]=v;}, addEventListener(k,fn){this.events[k]=fn;}, focus(){this.focused=true;}
  });
  let prints=0;
  const win={print(){prints++;}}, doc={createElement:make};
  const ctx=vm.createContext({window:win,document:doc});
  for(const f of ["campaign.js","classroom.js"]) vm.runInContext(readFileSync(path.join(dir,f),"utf8"),ctx);
  const C=win.KVIS04, S=C.classroom;
  assert.equal(S.prediction("play","","",""),null);
  assert.throws(()=>S.prediction("student","","0","a valid prediction"));
  assert.throws(()=>S.prediction("student","reach","1e2","a valid prediction"));
  assert.throws(()=>S.prediction("student","reach","0","short"));
  const p=S.prediction("student","reach","-5","Water and liquidity matter.");
  assert.equal(p.target,-5);
  assert.equal(S.forRun({practice:true,classroom:p}),null);
  assert.equal(S.forRun({practice:false,classroom:{...p,version:2}}),null);
  assert.equal(S.forRun({practice:false,classroom:{...p,target:1.5}}),null);
  const run=C.create("cedar","plain",false,false);
  run.classroom=p;
  const before=JSON.stringify(run);
  const compare=S.compare(p,{reached:false,net:-12});
  assert.equal(compare.arrivalMatched,false);assert.equal(compare.difference,-7);
  assert.equal(S.auditFields("Learner","0012","A long enough reflection.").number,"0012");
  assert.throws(()=>S.auditFields("","0012","A long enough reflection."));
  assert.throws(()=>S.auditFields("Learner","0012","short"));
  const card=make("section"), all=e=>[e,...e.children.flatMap(all)];
  assert.equal(S.mount(card,{practice:true,classroom:p},{reached:false,net:0}),null);
  assert.equal(S.mount(card,{}, {reached:false,net:0}),null);
  for(const reached of [false,true]){
    const host=make("section"), block=S.mount(host,run,{reached,net:-12});
    const nodes=()=>all(block), [name,num]=nodes().filter(x=>x.tag==="input");
    const reflection=nodes().find(x=>x.tag==="textarea");
    const [prepare,clear]=nodes().filter(x=>x.tag==="button");
    const report=nodes().find(x=>x.className==="sr4-audit-report");
    const prior=prints;
    prepare.events.click();assert.equal(prints,prior);assert.equal(report.hidden,true);assert.equal(name.focused,true);
    name.value="<img src=x>";num.value="0012";reflection.value="I kept water for the return.";
    prepare.events.click();assert.equal(prints,prior+1);assert.equal(report.hidden,false);
    assert.ok(report.children.some(x=>x.textContent==="Student number: 0012"));
    assert.ok(report.children.some(x=>x.textContent==="Student: <img src=x>"));
    num.value="0013";num.events.input();assert.equal(report.hidden,true);assert.equal(report.children.length,0);
    clear.events.click();assert.equal(name.value,"");assert.equal(num.value,"");assert.equal(reflection.value,"");
    assert.equal(JSON.stringify(run),before);
  }
  assert.deepEqual(Object.keys(win).sort(),["KVIS04","print"]);
});
test("classroom wiring preserves script order and keeps identity local to the audit", () => {
  for(const f of HTML_FILES.filter(x=>x!=="index.html")){
    const html=readFileSync(path.join(dir,f),"utf8");
    const c=html.indexOf('src="campaign.js"'), s=html.indexOf('src="classroom.js"'), end=html.indexOf(f==="act-1.html"?'src="act-1.js"':'src="chapter.js"');
    assert.ok(c>=0&&c<s&&s<end);
  }
  const html=readFileSync(path.join(dir,"act-1.html"),"utf8");
  assert.ok(html.includes('value="play" selected'));
  const a=readFileSync(path.join(dir,"act-1.js"),"utf8");
  assert.ok(a.indexOf("Campaign.classroom.prediction(")<a.indexOf("classroomPrediction = proposed;"));
  const afterCatch=a.indexOf("catch (err)"), clearAfterOk=a.indexOf('byId("prediction-feedback").textContent = "";', afterCatch);
  assert.ok(afterCatch>=0&&clearAfterOk>afterCatch&&clearAfterOk<a.indexOf("classroomPrediction = proposed;"));
  const replayAt=a.indexOf("Replay Act I"), clearOnReplay=a.indexOf('byId("prediction-feedback").textContent = "";', replayAt);
  assert.ok(replayAt>=0&&clearOnReplay>a.indexOf('byId("prediction-reason").value = "";', replayAt)&&
    clearOnReplay<a.indexOf('byId("classroom-mode").focus()', replayAt));
  assert.ok(a.includes("if (classroomPrediction) run.classroom = { ...classroomPrediction };"));
  const ch=readFileSync(path.join(dir,"chapter.js"),"utf8");
  assert.ok(ch.includes('Campaign.classroom.mount(card, run, { reached: run.phase === "walata", net: cash - run.funding });'));
  const js=readFileSync(path.join(dir,"classroom.js"),"utf8");
  assert.ok(!/\b(?:sessionStorage|localStorage|fetch|XMLHttpRequest|sendBeacon|innerHTML)\b/.test(js));
});

test("student prediction survives actual campaign save/load without altering engine outcomes or cleanup", () => {
  const data=new Map(), win={};
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const ctx=vm.createContext({window:win,sessionStorage:storage});
  for(const f of ["campaign.js","classroom.js"]) vm.runInContext(readFileSync(path.join(dir,f),"utf8"),ctx);
  const C=win.KVIS04, S=C.classroom;
  const play=C.create("cedar","plain",false,false);
  const student=C.create("cedar","plain",false,false);
  student.classroom=S.prediction("student","reach","-5","Water and liquidity matter.");
  assert.equal(C.save(student),true);
  const restored=C.load("main");
  assert.ok(restored);
  assert.equal(JSON.stringify(S.forRun(restored)),JSON.stringify(student.classroom));
  assert.equal(C.startTaghaza(restored,12,2),C.startTaghaza(play,12,2));
  const {classroom,...withoutPrediction}=restored;
  assert.equal(JSON.stringify(withoutPrediction),JSON.stringify(play));
  assert.equal(C.clear(),true);
  assert.equal(C.load("main"),null);
  assert.equal(data.size,0);
});

test("EDU trace replays actual accepted actions across all endings without changing the expedition", () => {
  const win={},data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const ctx=vm.createContext({window:win,sessionStorage:storage});
  for(const f of ["campaign.js","trace.js"])vm.runInContext(readFileSync(path.join(dir,f),"utf8"),ctx);
  const C=win.KVIS04,T=C.trace;
  function start(seed,water,salt=1){
    const s=C.create(seed,"plain",false,false);T.begin(s);
    assert.equal(C.startTaghaza(s,water,salt),true);T.append(s,"load",{water,salt});
    return s;
  }
  function depart(s,water=10){
    const p={guide:true,letter:true,water,rest:false};
    assert.equal(C.depart(s,p).issues.length,0);T.append(s,"depart",p);
  }
  function wait(s){assert.equal(C.wait(s),null);T.append(s,"wait");}
  function retreat(s){assert.equal(C.retreat(s),true);T.append(s,"retreat");}
  function snapshot(s,settlement=null){
    if(settlement)s.settlement={...settlement};
    const m=settlement?C.market(s,settlement.sold,settlement.route):null;
    const actual={reached:s.phase==="walata",delivered:m?s.salt:0,sold:m?m.sold:0,held:m?m.unsold:s.salt,revenue:m?m.revenue:0,cash:m?m.cash:s.cash,funding:s.funding,net:(m?m.cash:s.cash)-s.funding,reserve:m&&settlement.onward?m.route.cost:0,days:s.days.length};
    const before=JSON.stringify(s),v=T.complete(s,actual);
    assert.ok(v);assert.equal(JSON.stringify(s),before);
    assert.equal(JSON.stringify(T.parse(JSON.stringify(v.trace)).outcome),JSON.stringify(v.outcome));
    assert.equal(JSON.stringify(v.state.days),JSON.stringify(s.days));
    assert.equal(v.outcome.net,actual.net);
    assert.equal(T.complete(s,{...actual,net:actual.net+1}),null);
    return v;
  }
  const cache=start("cedar",10);
  assert.equal(cache.phase,"taghaza-short");
  assert.equal(C.quitTaghaza(cache),true);T.append(cache,"return-cache");
  const early=snapshot(cache);assert.equal(early.outcome.ending,"close-cache");
  const emergency=start("cedar",10);
  assert.equal(C.buyEmergencyWater(emergency).ok,true);T.append(emergency,"buy-water");
  depart(emergency);wait(emergency);assert.equal(emergency.phase,"walata");
  const local=snapshot(emergency,{sold:1,route:"shared",onward:false});
  assert.equal(local.outcome.ending,"walata-settlement");
  const onward=snapshot(emergency,{sold:0,route:"shared",onward:true});
  assert.equal(onward.outcome.ending,"onward-commitment");
  assert.equal(onward.outcome.reserve,18);
  assert.equal(T.compare(onward,local).netDifference,52);
  assert.equal(JSON.stringify(onward.trace.actions.slice(0,-1)),JSON.stringify(local.trace.actions.slice(0,-1)));
  assert.equal(emergency.trace.actions.at(-1).type,"wait");
  const copper=start("copper",12);depart(copper);wait(copper);
  assert.equal(copper.phase,"missed");retreat(copper);
  const closed=snapshot(copper);assert.equal(closed.outcome.ending,"close-halt");
  assert.equal(C.save(copper),true);
  const restored=C.load("main");assert.ok(restored);
  depart(restored);wait(restored);
  const retry=snapshot(restored,{sold:1,route:"shared",onward:false});
  assert.equal(retry.state.attempts,2);
  const flint=start("flint",12);depart(flint);retreat(flint);depart(flint);
  assert.equal(flint.event,"on-time");assert.equal(C.arrive(flint),true);T.append(flint,"auto-arrive");
  const automatic=snapshot(flint,{sold:1,route:"shared",onward:false});
  assert.ok(automatic.trace.actions.some(a=>a.type==="auto-arrive"));
  assert.throws(()=>T.compare(automatic,local));
  const raw=JSON.parse(JSON.stringify(local.trace));
  assert.throws(()=>T.replay({...raw,notes:"not allowed"}));
  assert.throws(()=>T.replay({...raw,model:"other"}));
  assert.throws(()=>T.replay({...raw,actions:raw.actions.slice(0,-1)}));
  assert.throws(()=>T.replay({...raw,actions:[...raw.actions,raw.actions.at(-1)]}));
  assert.throws(()=>T.replay({...raw,actions:raw.actions.map((a,i)=>i===1?{type:a.type,args:{...a.args,water:8}}:a)}));
  assert.throws(()=>T.parse(" ".repeat(T.MAX_BYTES+1)));
  const practice=C.practice(4);T.begin(practice);assert.equal(practice.trace,undefined);
  assert.equal(T.complete(practice,{}),null);
  assert.equal(T.complete(C.create("cedar","plain",false,false),{}),null);
  assert.equal(C.clear(),true);assert.equal(data.size,0);
  assert.deepEqual(Object.keys(win),["KVIS04"]);
});
test("EDU trace is locally wired to accepted actions, with model pin and privacy boundary", () => {
  const read=f=>readFileSync(path.join(dir,f),"utf8");
  const trace=read("trace.js"),engine=read("campaign.js");
  const blob=createHash("sha1").update("blob "+Buffer.byteLength(engine)+"\0").update(engine).digest("hex");
  assert.ok(trace.includes('const MODEL="campaign-v3-'+blob+'"'));
  for(const file of HTML_FILES.filter(f=>f!=="index.html")){
    const s=read(file),c=s.indexOf('src="campaign.js"'),t=s.indexOf('src="trace.js"'),cl=s.indexOf('src="classroom.js"');
    assert.ok(c>=0&&c<t&&t<cl);
  }
  const a=read("act-1.js"),ch=read("chapter.js");
  assert.ok(a.indexOf("Campaign.trace.begin(run)")<a.indexOf("const saved = Campaign.save(run)"));
  for(const event of ["load","buy-water","return-cache","depart","auto-arrive","wait","retreat"])assert.ok(ch.includes('Campaign.trace.append(run, "'+event+'"'));
  assert.ok(ch.includes("Campaign.trace.complete(run, {"));
  assert.ok(!/\b(?:fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|innerHTML)\b/.test(trace));
});

test("dialogue pager advances, skips, replays and preserves choice state", () => {
  let focus = null;
  const make = name => ({
    name, children: [], attrs: {}, events: {}, textContent: "", hidden: false, disabled: false, open: false,
    append(...nodes) { this.children.push(...nodes); },
    setAttribute(k,v) { this.attrs[k] = v; },
    addEventListener(k,fn) { this.events[k] = fn; },
    querySelector(sel) {
      if (sel.includes("textarea")) return this.children.find(n => n.name === "textarea") || null;
      return this.children.find(n => n.name === "button" || n.name === "input" || n.name === "select" || n.name === "a") || null;
    },
    focus() { focus = this; }
  });
  const win = {};
  const ctx = vm.createContext({window:win, document:{createElement:make}});
  for (const file of ["campaign.js","dialogue.js"]) vm.runInContext(readFileSync(path.join(dir,file),"utf8"),ctx);
  assert.deepEqual(Object.keys(win),["KVIS04"]);
  const lines = Object.freeze([["Mother","First line"],["Narrator","<literal text>"],["Tariq","Last line"]].map(Object.freeze));
  const host = make("div"), controls = make("div"), reflection = make("textarea"), choice = make("button");
  let actions = 0;
  choice.addEventListener("click",()=>actions++);
  controls.append(reflection, choice);
  const mount = () => win.KVIS04.dialogue.mount(host,controls,lines);
  const panel = mount(), [speaker,words,progress,nav,transcript] = panel.children, [back,next,skip] = nav.children;
  assert.equal(panel.attrs["aria-label"],"Scene dialogue");
  assert.equal(nav.attrs["aria-live"],"off");
  assert.equal(transcript.attrs["aria-live"],"off");
  assert.equal(controls.hidden,true);
  assert.equal(speaker.textContent,"Mother");
  assert.equal(words.textContent,"First line");
  assert.equal(progress.textContent,"1 / 3");
  assert.equal(back.disabled,true);
  assert.equal(next.className,"sr4-action primary");
  assert.equal(next.type,"button");assert.equal(skip.type,"button");
  next.events.click();
  assert.equal(speaker.textContent,"Narrator");
  assert.equal(words.textContent,"<literal text>");
  assert.equal(controls.hidden,true);
  back.events.click();
  assert.equal(progress.textContent,"1 / 3");
  assert.equal(focus,next,"Back disabling itself on line 1 must hand focus to Next");
  next.events.click();next.events.click();
  assert.equal(next.textContent,"Continue to choices");
  assert.equal(controls.hidden,true);
  next.events.click();
  assert.equal(controls.hidden,false);
  assert.equal(focus,choice,"complete() prefers decision control over optional textarea");
  assert.equal(next.textContent,"Replay dialogue");
  assert.equal(next.className,"sr4-action","Replay dialogue steps down from .primary once choices unlock");
  assert.equal(transcript.open,false);
  assert.equal(actions,0);
  skip.events.click();
  assert.equal(transcript.open,false,"Go to choices after normal completion must not force-open transcript");
  next.events.click();
  assert.equal(progress.textContent,"1 / 3");
  assert.equal(next.className,"sr4-action primary");
  assert.equal(controls.hidden,false,"replay must not relock choices");
  assert.equal(controls.children[1],choice);
  const again = mount(), newNav = again.children[3];
  assert.equal(controls.hidden,true,"new multi-line scene resets presentation");
  newNav.children[2].events.click();
  assert.equal(controls.hidden,false,"skip must unlock choices");
  assert.equal(again.children[4].open,true);
  assert.deepEqual(again.children[4].children.slice(1).map(row=>[row.children[0].textContent,row.children[1]]),lines.map(([who,word])=>[who+" ",word]));
  assert.equal(actions,0);
  choice.events.click();assert.equal(actions,1);
  assert.equal(win.KVIS04.dialogue.mount(host,controls,[["Idris","Single line"]]).children.length,3);
  assert.equal(controls.hidden,false,"single line needs no extra click");
  assert.equal(win.KVIS04.dialogue.mount(host,controls,[]),null);
  assert.equal(controls.hidden,false,"empty lines cannot block gameplay");
});

test("dialogue pilots preserve existing scene, decision and print boundaries", () => {
  for (const file of HTML_FILES) {
    const html = readFileSync(path.join(dir, file), "utf8");
    const script = html.indexOf('src="dialogue.js"'), style = html.indexOf('href="dialogue.css"');
    if (file === "act-1.html" || file === "act-3.html") {
      assert.ok(script > html.indexOf('src="campaign.js"'));
      assert.ok(script < html.indexOf(file === "act-1.html" ? 'src="act-1.js"' : 'src="chapter.js"'));
      assert.ok(style > html.indexOf('href="campaign.css"'));
      assert.ok(html.includes('id="text" aria-live="polite"'));
    } else { assert.equal(script, -1); assert.equal(style, -1); }
  }
  const js = readFileSync(path.join(dir, "dialogue.js"), "utf8"), css = readFileSync(path.join(dir, "dialogue.css"), "utf8");
  const strippedCss = css.replace(/\/\*[\s\S]*?\*\//g, "");
  assert.equal(/#[0-9a-f]{3,8}\b/i.test(strippedCss), false, "dialogue.css contains hex colour");
  assert.equal(/\b(?:rgb|rgba|hsl|hsla)\s*\(/i.test(strippedCss), false, "dialogue.css contains rgb/hsl colour");
  assert.equal(/:\s*(?:white|black)\b/i.test(strippedCss), false, "dialogue.css contains named white/black colour");
  const theme = readFileSync(path.join(repoRoot, "assets/theme.css"), "utf8");
  assert.ok(!/\b(?:sessionStorage|localStorage|fetch|setTimeout|setInterval|innerHTML|drawRendezvous|profile|save|clear|depart|wait|retreat|arrive)\b/.test(js));
  assert.ok(theme.includes("[hidden]{display:none!important}"));
  assert.ok(css.includes("var(--kvis-focus-width)") && css.includes("var(--kvis-focus-offset)"));
  assert.ok(css.includes("@media print{.sr4-dialogue{display:none!important}}"));
  const act1 = readFileSync(path.join(dir, "act-1.js"), "utf8"), chapter = readFileSync(path.join(dir, "chapter.js"), "utf8");
  assert.ok(act1.includes('n === 2 ? [["Idris", answer], ...scene.lines] : scene.lines'));
  assert.ok(act1.includes("Campaign.dialogue.mount(dialogue, controls, lines, {cinematic:true, onComplete() {"));
  assert.ok(chapter.includes("controls.hidden = false;\n  if (paged && Campaign.dialogue) Campaign.dialogue.mount("));
  for (const anchor of ["showScene(0, true);","showScene(1, true, reply ?","showScene(2, true);","showScene(3, !early);","We honored our agreement. Now let’s get everyone back to water."]) assert.ok(chapter.includes(anchor));
  assert.ok(chapter.includes('line("Crew water", run.water +'));
  assert.ok(chapter.includes('line("Expedition ledger", run.days.length +'));
  assert.ok(chapter.includes('quotePair(act.en, act.ar);'));
  assert.ok(chapter.includes('"closing-letter"'));
});

test("B1 geometric thresholds render per-act production recipes without experimental dropdowns", () => {
  const make=name=>({
    name,children:[],attrs:{},events:{},textContent:"",value:"",dataset:{},
    append(...nodes){this.children.push(...nodes);},
    replaceChildren(...nodes){this.children=nodes;},
    setAttribute(k,v){this.attrs[k]=String(v);},
    addEventListener(k,fn){this.events[k]=fn;}
  });
  const hosts=[1,1,2,3,4].map(act=>Object.assign(make("figure"),{dataset:{sr4Art:String(act),sr4Atmosphere:"day"}}));
  const win={},doc={createElement:make,createElementNS:(_ns,name)=>make(name),querySelectorAll:()=>hosts};
  const ctx=vm.createContext({window:win,document:doc});
  for(const file of ["campaign.js","artwork.js"])vm.runInContext(readFileSync(path.join(dir,file),"utf8"),ctx);
  assert.deepEqual(Object.keys(win),["KVIS04"]);
  const all=e=>[e,...e.children.flatMap(all)];
  const theme=readFileSync(path.join(repoRoot,"assets/theme.css"),"utf8");
  const colors=["EEE4CF","315A53","F5F2E8","DED6C5","CBBBA1","998773","665347","D5AD79","B18C9C","827DA8","50687C","273A4E","994B32","EFE2C7"];
  const tokens=[...theme.matchAll(/--sr4-art-\d-\d:\s*#([0-9a-f]{6})\b/gi)].map(m=>m[1].toUpperCase());
  assert.deepEqual(tokens,colors);

  // Every threshold host mounts a 1000x70 SVG with zero experimental dropdown selects and valid theme tokens.
  for(const host of hosts){
    assert.equal(all(host).filter(n=>n.name==="select").length,0);
    const rootSvg=host.children[0];
    assert.equal(rootSvg.name,"svg");
    assert.equal(rootSvg.attrs.viewBox,"0 0 1000 70");
    assert.ok(all(host).filter(n=>n.name==="path"||n.name==="rect").length>10);
    for(const node of all(host))for(const attr of Object.values(node.attrs)){
      assert.ok(!/NaN|Infinity|undefined/.test(attr));
      for(const [,token] of attr.matchAll(/var\((--sr4-art-\d-\d)\)/g))assert.ok(theme.includes(token+":"));
    }
  }

  // Act I: modular assembly with periodic absence (i % 5 === 2 omitted).
  const act1Mods=all(hosts[0]).filter(n=>"data-sijilmasa-module" in n.attrs).map(n=>Number(n.attrs["data-sijilmasa-module"]));
  assert.ok(act1Mods.length>=10);
  assert.ok(act1Mods.every(i=>i%5!==2));

  // Act II: 90 deg CCW rotated full-bleed specimen, quiet #CBBBA1 leading field, nested detail viewBox 32 0 216 320, 8 bed-clipped regions.
  const act2=hosts[2];
  const act2Svg=act2.children[0];
  assert.equal(act2Svg.children[0].attrs.fill,"var(--sr4-art-2-2)");
  const detailSvg=all(act2).find(n=>n.attrs["data-act2-detail"]==="true");
  assert.ok(detailSvg);
  assert.equal(detailSvg.attrs.viewBox,"32 0 216 320");
  assert.equal(detailSvg.attrs.preserveAspectRatio,"none");
  const rotatedG=all(act2).find(n=>n.attrs["data-act2-rotated"]==="true");
  assert.equal(rotatedG.attrs.transform,"translate(0 320) rotate(-90)");
  const laminae=all(rotatedG).filter(n=>n.name==="path"&&n.attrs.fill!=="none"&&n.attrs.fill!=="currentColor").map(n=>n.attrs.d);
  assert.equal(laminae.length,28);
  const clips=all(act2).filter(n=>n.name==="clipPath");
  const regions=all(act2).filter(n=>"data-mineral-bed" in n.attrs);
  assert.equal(regions.length,8);assert.equal(clips.length,8);
  for(const region of regions){
    const i=Number(region.attrs["data-mineral-bed"]);
    const clip=clips.find(c=>region.attrs["clip-path"]==="url(#"+c.attrs.id+")");
    assert.ok(clip);assert.equal(clip.children[0].attrs.d,laminae[i]);
  }
  // Unique clipPath IDs across repeated Act II mounts
  const secondTaghaza=Object.assign(make("figure"),{dataset:{sr4Art:"2"}});
  win.KVIS04.artwork.mount(secondTaghaza,2);
  const clipIds1=clips.map(n=>n.attrs.id);
  const clipIds2=all(secondTaghaza).filter(n=>n.name==="clipPath").map(n=>n.attrs.id);
  assert.equal(clipIds2.length,8);
  assert.ok(clipIds1.every(id=>!clipIds2.includes(id)));

  // Act III: 40 curvilinear ridges + chevrons, switching daylight <-> nocturnal cleanly via setAtmosphere.
  const act3=hosts[3];
  assert.equal(act3.children[0].attrs["data-atmosphere"],"day");
  assert.equal(all(act3).filter(n=>n.name==="path"&&n.attrs.fill==="none").length,40);
  assert.ok(all(act3).filter(n=>"data-chevron" in n.attrs).length>=30);
  win.KVIS04.artwork.setAtmosphere(3,"night");
  assert.equal(act3.children[0].attrs["data-atmosphere"],"night");
  assert.equal(act3.children[0].children[0].attrs.fill,"var(--sr4-art-3-4)");
  win.KVIS04.artwork.setAtmosphere(3,"day");
  assert.equal(act3.children[0].attrs["data-atmosphere"],"day");
  assert.equal(act3.children[0].children[0].attrs.fill,"var(--sr4-art-3-0)");

  // Act IV: repeated four-edge transformed enclosures preserving cubic edges, 4 modules, and 8x8 diamonds in source units.
  const act4=hosts[4];
  const enclosures=all(act4).filter(n=>"data-walata-enclosure" in n.attrs);
  assert.ok(enclosures.length>=14);
  const firstEnc=enclosures[0];
  assert.equal((firstEnc.children[0].attrs.d.match(/C/g)||[]).length,4);
  assert.equal(all(firstEnc).filter(n=>n.attrs["data-walata-module"]==="true").length,4);
  const diamonds=all(firstEnc).filter(n=>n.attrs["data-center-diamond"]==="true");
  assert.equal(diamonds.length,5);
  for(const d of diamonds){assert.equal(d.attrs.width,"8");assert.equal(d.attrs.height,"8");}

  // HTML structure: B1 order (.art -> .sr4-threshold -> .scene), script ordering, and original WebP paintings intact.
  for(let act=1;act<=4;act++){
    const html=readFileSync(path.join(dir,"act-"+act+".html"),"utf8");
    assert.equal((html.match(new RegExp('data-sr4-art="'+act+'"',"g"))||[]).length,act===1?2:1);
    assert.ok(html.indexOf('class="art"')<html.indexOf('class="sr4-threshold"'));
    assert.ok(html.indexOf('class="sr4-threshold"')<html.indexOf('class="scene"'));
    assert.ok(html.indexOf('src="campaign.js"')<html.indexOf('src="artwork.js"'));
    assert.ok(html.indexOf('src="artwork.js"')<html.indexOf(act===1?'src="act-1.js"':'src="chapter.js"'));
    assert.equal((html.match(/class="art"><img/g)||[]).length,act===1?2:1);
  }
  const js=readFileSync(path.join(dir,"artwork.js"),"utf8");
  assert.ok(!/\b(?:sessionStorage|localStorage)\b/.test(js));
  assert.ok(!/\b(?:fetch|drawRendezvous|profile|load|save|clear|depart|wait|retreat|arrive)\s*\(/.test(js));
  assert.ok(!/\b(?:rgb|rgba|hsl|hsla)\s*\(/i.test(js));

  // Preserved research archive parses cleanly and retains alternative specimens + PR #80 INT-04 attempt projection.
  const researchPath=path.join(repoRoot,"research/04/art-direction/preserved-specimens.js");
  const rMod={exports:{}};
  vm.runInNewContext(readFileSync(researchPath,"utf8"),{module:rMod,exports:rMod.exports});
  assert.equal(typeof rMod.exports.act1SquareAssembly,"function");
  assert.equal(typeof rMod.exports.act2Control,"function");
  assert.equal(typeof rMod.exports.act3Trajectory,"function");
  assert.equal(typeof rMod.exports.act4CrystalModules,"function");
  assert.equal(typeof rMod.exports.projectAct3Attempts,"function");
  assert.equal(typeof rMod.exports.renderAct3AttemptArc,"function");
});

test("expedition strata conserve ordered ledger days including retries, unknown water and early closure", () => {
  const make=name=>({
    name,children:[],attrs:{},textContent:"",
    append(...nodes){this.children.push(...nodes);},
    setAttribute(k,v){this.attrs[k]=String(v);}
  });
  const doc={createElement:make,createElementNS:(_ns,name)=>make(name),querySelectorAll:()=>[]},win={};
  const ctx=vm.createContext({window:win,document:doc});
  for(const file of ["campaign.js","artwork.js"])vm.runInContext(readFileSync(path.join(dir,file),"utf8"),ctx);
  const C=win.KVIS04,A=C.artwork,all=e=>[e,...e.children.flatMap(all)];
  const copper=C.create("copper","plain",true,false);
  assert.equal(C.startTaghaza(copper,12,2),true);
  assert.equal(C.depart(copper,{guide:true,letter:true,water:10,rest:false}).issues.length,0);
  assert.equal(C.wait(copper),null);assert.equal(copper.phase,"missed");
  assert.equal(C.retreat(copper),true);
  const early=JSON.parse(JSON.stringify(copper.days));
  assert.equal(C.depart(copper,{guide:true,letter:true,water:10,rest:false}).issues.length,0);
  assert.equal(C.wait(copper),null);assert.equal(copper.phase,"walata");
  for(const days of [[],early,copper.days,[{stage:"Unknown stage",water:null,vigor:80}],[{stage:null,water:null,vigor:70}]]){
    const before=JSON.stringify(days),fig=A.strata(days);
    const marks=all(fig).filter(n=>"data-ledger-day" in n.attrs);
    assert.equal(marks.length,days.length);
    for(const [i,d] of days.entries()){
      const m=marks[i];assert.equal(m.attrs["data-ledger-day"],String(i+1));
      const stage=typeof d.stage==="string"?d.stage:"";
      assert.equal(m.attrs["data-phase"],String(A.phase(stage)));
      assert.equal(m.attrs["data-return"],stage.startsWith("Return to ")?"yes":"no");
      assert.ok(m.children.find(n=>n.name==="title").textContent.includes("water "+(d.water===null?"untracked":d.water+" nights")));
      const paths=m.children.filter(n=>n.name==="path");
      assert.equal(paths.length,1);
      const sw=Number(paths[0].attrs["stroke-width"]);
      assert.ok(Number.isFinite(sw)&&sw>0&&sw<=12);
      if(stage.startsWith("Return to "))assert.equal(paths[0].attrs["stroke-dasharray"],"4 3");
    }
    assert.equal(JSON.stringify(days),before);
    assert.ok(fig.children[0].textContent.includes(days.length+" recorded days"));
    if(days.length)assert.ok(all(fig).some(n=>"data-phase-swatch" in n.attrs));
  }
  assert.ok(!all(A.strata(early)).some(n=>n.attrs["data-phase"]==="4"));
  assert.equal(all(A.strata(copper.days)).filter(n=>n.attrs["data-phase"]==="4").length,2);
  assert.equal(all(A.strata(copper.days)).filter(n=>n.attrs["data-return"]==="yes").length,3);
  const code=readFileSync(path.join(dir,"chapter.js"),"utf8");
  assert.ok(code.includes("if (Campaign.artwork) card.append(Campaign.artwork.strata(run.days));"));
  assert.ok(code.includes('\"beforeprint\"'));
});

test("playability ledger uses committed resources only and hides stale terminal data", () => {
  const make=tag=>({tag,children:[],textContent:"",hidden:false,append(...n){this.children.push(...n)},replaceChildren(...n){this.children=n}});
  const win={},ctx=vm.createContext({window:win,document:{createElement:make}});
  for(const f of ["campaign.js","playability.js"])vm.runInContext(readFileSync(path.join(dir,f),"utf8"),ctx);
  const C=win.KVIS04,P=C.playability;
  const run=C.create("cedar","plain",false,false),host=make("aside");
  const before=JSON.stringify(run),s=P.snapshot(run);
  assert.equal(s.water,null);assert.equal(s.days,35);assert.equal(s.cash,run.cash);
  assert.ok(!Object.hasOwn(s,"event"));assert.ok(!Object.hasOwn(s,"seed"));
  P.render(host,run);assert.equal(host.hidden,false);
  assert.ok(host.children[1].children.some(n=>n.textContent==="Not tracked at this stop"));
  assert.equal(JSON.stringify(run),before);
  assert.equal(C.startTaghaza(run,12,1),true);
  assert.equal(P.snapshot(run).water,null);
  assert.equal(C.depart(run,{guide:true,letter:true,water:8,rest:false}).issues.length,0);
  assert.equal(P.snapshot(run).water,3);
  assert.ok(P.waitingMessage(3).includes("Turn back"));
  assert.ok(P.waitingMessage(5).includes("leaving 3"));
  assert.equal(C.retreat(run),true);
  assert.equal(P.snapshot(run).waterLabel,"Last travel water (before refill)");
  P.render(host,run);
  P.hide(host);assert.equal(host.hidden,true);assert.equal(host.children.length,0);
  assert.ok(P.snapshot(C.practice(4)).practice);
  assert.ok(P.planMessage(C.act1Plan(false,"plain")).startsWith("Cannot commit yet"));
  assert.ok(P.planMessage(C.act1Plan(true,"plain")).startsWith("Eligible"));
  assert.equal(P.onwardIssues({unsold:0,cash:5,route:{cost:18}}).length,2);
  assert.equal(P.onwardIssues({unsold:1,cash:18,route:{cost:18}}).length,0);
  assert.deepEqual(Object.keys(win),["KVIS04"]);
});
test("playability assistance stays read-only and is wired to live decisions", () => {
  const read=f=>readFileSync(path.join(dir,f),"utf8");
  const js=read("playability.js"),ch=read("chapter.js"),a=read("act-1.js");
  assert.ok(!/\b(?:sessionStorage|localStorage|fetch|XMLHttpRequest|drawRendezvous|profile|innerHTML)\b/.test(js));
  assert.ok(!/\bC\.(?:create|depart|save|clear|wait|retreat|arrive)\s*\(/.test(js));
  for(const file of HTML_FILES.filter(x=>x!=="index.html")){
    const h=read(file);assert.ok(h.indexOf('src="campaign.js"')<h.indexOf('src="playability.js"'));
    assert.ok(h.indexOf('src="playability.js"')<h.indexOf(file==="act-1.html"?'src="act-1.js"':'src="chapter.js"'));
    if(file!=="act-1.html")assert.ok(h.includes('id="expedition-status"'));
  }
  assert.ok(a.includes("Campaign.playability.planMessage(plan)"));
  assert.ok(ch.includes("Campaign.playability.planMessage(result)"));
  assert.ok(ch.includes("Campaign.playability.planMessage(plan)"));
  assert.ok(ch.includes("Campaign.playability.waitingMessage(run.water)"));
  assert.ok(ch.includes("Campaign.playability.hide(view(\"expedition-status\"))"));
  assert.ok(ch.includes("below fallback minimum"));
});

test("student return reference exactly matches named local histories including early closure", () => {
  const win={};const ctx=vm.createContext({window:win});
  for(const f of ["campaign.js","classroom.js"])vm.runInContext(readFileSync(path.join(dir,f),"utf8"),ctx);
  const C=win.KVIS04,S=C.classroom,module={exports:{}};
  vm.runInNewContext(readFileSync(path.join(repoRoot,"research/04/current-atlas/model.js"),"utf8"),{module});
  const atlas=module.exports(C),pool=Array.from({length:12},()=>[0,0]);let globalMin=Infinity,globalMax=-Infinity;
  for(const seed of C.seeds){
    const ref=S.predictionReference(seed),bins=Array.from({length:12},()=>[0,0]);let min=Infinity,max=-Infinity;
    atlas.walk(seed,(_s,_path,_a,o)=>{
      if(!o)return;
      assert.ok(o.kind!=="dead-end"&&o.kind!=="onward");
      assert.ok(Number.isInteger(o.net)&&o.net>=-100&&o.net<20);
      bins[Math.floor((o.net+100)/10)][o.arrival]++;
      min=Math.min(min,o.net);max=Math.max(max,o.net);
    },true);
    assert.equal(ref.named,true);assert.equal(ref.min,min);assert.equal(ref.max,max);
    assert.equal(ref.bins.length,12);
    assert.ok(bins.some(b=>b[0]>0)&&bins.some(b=>b[1]>0));
    for(let i=0;i<12;i++){
      const b=ref.bins[i];assert.equal(b.low,-100+10*i);assert.equal(b.high,-91+10*i);
      assert.equal(b.returned,bins[i][0]);assert.equal(b.reached,bins[i][1]);
      pool[i][0]+=bins[i][0];pool[i][1]+=bins[i][1];
    }
    globalMin=Math.min(min,globalMin);globalMax=Math.max(max,globalMax);
  }
  for(const seed of ["team-7","__custom__","constructor"]){
    const ref=S.predictionReference(seed);assert.equal(ref.named,false);
    assert.equal(ref.min,globalMin);assert.equal(ref.max,globalMax);
    assert.equal(JSON.stringify(ref.bins.map(b=>[b.returned,b.reached])),JSON.stringify(pool));
  }
});
test("student setup orders seed before prediction and requires an explicit target", () => {
  const html=readFileSync(path.join(dir,"act-1.html"),"utf8");
  const mode=html.indexOf('id="classroom-mode"'),seed=html.indexOf('id="route-seed"'),prediction=html.indexOf('id="classroom-prediction"');
  assert.ok(mode>=0&&mode<seed&&seed<prediction);
  assert.ok(html.includes('aria-describedby="prediction-clues"'));
  assert.ok(html.includes('type="range" min="-100" max="19" step="1"'));
  const els=new Map();
  function make(tag){return {tag,value:"",hidden:false,events:{},children:[],attrs:{},textContent:"",
    setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},append(...x){this.children.push(...x);},replaceChildren(...x){this.children=x;},
    addEventListener(k,fn){this.events[k]=fn;},focus(){this.focused=true;}};}
  const byId=id=>{if(!els.has(id))els.set(id,make(id));return els.get(id);};
  byId("classroom-mode").value="play";
  const s=byId("route-seed");s.value="cedar";s.selectedIndex=0;s.options=[{textContent:"Cedar · hot crossing"},{textContent:"Flint · cooler crossing"},{textContent:"Copper · hot crossing"}];
  const range=byId("prediction-range");range.min="-100";range.max="19";range.value="0";
  const win={},doc={getElementById:byId,createElement:make,createElementNS:(_ns,tag)=>make(tag)};
  const ctx=vm.createContext({window:win,document:doc,location:{search:""},URLSearchParams});
  for(const f of ["campaign.js","classroom.js","act-1.js"])vm.runInContext(readFileSync(path.join(dir,f),"utf8"),ctx);
  assert.equal(byId("classroom-prediction").hidden,true);
  byId("classroom-mode").value="student";byId("classroom-mode").events.change();
  assert.equal(byId("classroom-prediction").hidden,false);
  assert.equal(byId("prediction-target").value,"");
  assert.ok(Object.hasOwn(byId("prediction-marker").attrs,"hidden"));
  assert.ok(byId("prediction-reference-summary").textContent.includes("Cedar"));
  assert.ok(byId("prediction-bars").children.length>0);
  byId("prediction-use-range").events.click();
  assert.equal(byId("prediction-target").value,"0");
  assert.equal(Object.hasOwn(byId("prediction-marker").attrs,"hidden"),false);
  range.value="-45";range.events.input();assert.equal(byId("prediction-target").value,"-45");
  byId("prediction-target").value="25";byId("prediction-target").events.input();
  assert.ok(Object.hasOwn(byId("prediction-marker").attrs,"hidden"));assert.equal(range.value,"19");
  byId("prediction-arrival").value="reach";byId("prediction-reason").value="Water and cash matter.";
  s.value="flint";s.selectedIndex=1;s.events.change();
  assert.equal(byId("prediction-target").value,"");assert.equal(byId("prediction-arrival").value,"");assert.equal(byId("prediction-reason").value,"");
  assert.ok(byId("prediction-reference-summary").textContent.includes("Flint"));
  s.value="__custom__";s.events.change();
  assert.ok(byId("prediction-reference-summary").textContent.includes("pooled"));
  byId("begin").events.click();assert.equal(byId("custom-seed").focused,true);
  byId("custom-seed").value="team-7";byId("custom-seed").events.input();
  byId("begin").events.click();assert.equal(byId("prediction-arrival").focused,true);
  byId("classroom-mode").value="play";byId("classroom-mode").events.change();
  assert.equal(byId("classroom-prediction").hidden,true);assert.equal(byId("prediction-target").value,"");
});

test("Package B maps only committed ledger rows, including stationary, heat stop, reverse and retry",()=>{
  const win={},ctx=vm.createContext({window:win});
  for(const f of ["campaign.js","journey.js"])vm.runInContext(readFileSync(path.join(dir,f),"utf8"),ctx);
  const C=win.KVIS04,J=C.journey;
  function check(s,start,action,expected){
    const before=JSON.stringify(s),p=J.segments(action,s.days.slice(start));
    assert.deepEqual(JSON.parse(JSON.stringify(p.map(x=>[x.leg,x.from,x.to,x.units,x.stationary]))),expected);
    assert.equal(p.reduce((n,x)=>n+x.units,0),s.days.length-start);
    assert.equal(JSON.stringify(s),before);
    assert.ok(p.every(x=>x.records.every(r=>Object.keys(r).sort().join()==="vigor,water")));
    return p;
  }
  const c=C.create("cedar","plain");
  check(c,0,"pack",[[0,0,1,25,false],[0,1,1,10,true]]);
  let n=c.days.length;assert.equal(C.startTaghaza(c,10,1),true);
  check(c,n,"load",[[1,0,.6,6,false]]);
  const cache=JSON.parse(JSON.stringify(c));n=cache.days.length;assert.equal(C.quitTaghaza(cache),true);
  const back=check(cache,n,"return-cache",[[1,.6,.3,3,false]]);
  assert.equal(J.position(back[0],1),.3);assert.equal(J.position(back[0],0),.6);
  n=c.days.length;assert.equal(C.buyEmergencyWater(c).ok,true);
  check(c,n,"buy-water",[[1,.6,1,4,false],[1,1,1,3,true]]);
  n=c.days.length;assert.equal(C.depart(c,{guide:true,letter:true,water:10,rest:true}).issues.length,0);
  check(c,n,"depart",[[2,0,0,1,true],[2,0,1,5,false]]);
  n=c.days.length;assert.equal(C.wait(c),null);
  check(c,n,"wait",[[2,1,1,2,true],[3,0,1,2,false]]);
  const co=C.create("copper","plain");n=co.days.length;assert.equal(C.startTaghaza(co,12,1),true);
  check(co,n,"load",[[1,0,1,10,false],[1,1,1,3,true]]);
  n=co.days.length;assert.equal(C.depart(co,{guide:true,letter:true,water:10,rest:false}).issues.length,0);
  check(co,n,"depart",[[2,0,1,5,false]]);
  n=co.days.length;assert.equal(C.wait(co),null);assert.equal(co.phase,"missed");
  check(co,n,"wait",[[2,1,1,2,true]]);
  n=co.days.length;assert.equal(C.retreat(co),true);
  check(co,n,"retreat",[[2,1,0,3,false]]);
  const fl=C.create("flint","plain");n=fl.days.length;assert.equal(C.startTaghaza(fl,12,1),true);
  check(fl,n,"load",[[1,0,1,10,false],[1,1,1,3,true]]);
  assert.equal(C.depart(fl,{guide:true,letter:true,water:10,rest:false}).issues.length,0);
  assert.equal(C.retreat(fl),true);n=fl.days.length;
  assert.equal(C.depart(fl,{guide:true,letter:true,water:10,rest:false}).issues.length,0);
  check(fl,n,"depart",[[2,0,1,5,false]]);
  n=fl.days.length;assert.equal(C.arrive(fl),true);
  check(fl,n,"auto-arrive",[[3,0,1,2,false]]);
  assert.throws(()=>J.segments("load",[{stage:"future event",water:0,vigor:1}]));
  assert.throws(()=>J.segments("auto-arrive",fl.days.slice(n).concat(fl.days.slice(n))));
  for(const rate of J.rates){let t=0;for(let i=0;i<1000;i++)t=J.advance(t,.05,25,rate);assert.equal(t,25*rate);}
  assert.equal(J.advance(0,100,25,.4),.08);
  const p=C.act1Plan(true,"plain",true);
  const pack=J.packing("act1",p,[{label:"base",units:84},{label:"water",units:24},{label:"forage",units:C.EXTRA_FORAGE.mass}],p.funds);
  assert.equal(pack.mass,p.mass);assert.equal(pack.free,C.MAX_LOAD-p.mass);
  assert.throws(()=>J.packing("act1",p,[{label:"wrong",units:p.mass-1}],p.funds));
  const over=C.saltPlan({cash:40},12,3);
  assert.equal(J.packing("taghaza",over,[{label:"base",units:56},{label:"water",units:60},{label:"salt",units:57}],over.cash).free,-13);
  assert.deepEqual(Object.keys(win),["KVIS04"]);
});
test("Package B travel controls pause, skip and continue exactly once without changing engine state",()=>{
  let clock=0,seq=0;const frames=new Map();
  function make(tag){
    return {tag,children:[],events:{},attrs:{},style:{},value:"",checked:false,disabled:false,hidden:false,isConnected:true,textContent:"",
      append(...n){this.children.push(...n)},replaceChildren(...n){this.children=n},
      setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){this.events[k]=fn},removeEventListener(k){delete this.events[k]},
      focus(){},remove(){this.isConnected=false},getTotalLength(){return 100},getPointAtLength(n){return {x:n,y:10}},setPointerCapture(){}};
  }
  const reduced=make("media");reduced.matches=false;
  const win=Object.assign(make("window"),{requestAnimationFrame(fn){const id=++seq;frames.set(id,fn);return id},cancelAnimationFrame(id){frames.delete(id)},matchMedia(){return reduced}});
  const doc=Object.assign(make("document"),{createElement:make,createElementNS:(_ns,tag)=>make(tag)});
  const ctx=vm.createContext({window:win,document:doc});
  for(const f of ["campaign.js","journey.js"])vm.runInContext(readFileSync(path.join(dir,f),"utf8"),ctx);
  const C=win.KVIS04,J=C.journey,run=C.create("cedar","plain"),before=JSON.stringify(run);
  const plan=J.segments("pack",run.days);
  function step(ms){clock+=ms;const jobs=[...frames];frames.clear();for(const [,fn] of jobs)fn(clock);}
  function traverse(mode){
    const host=make("div");let continued=0;
    J.mount(host,plan,()=>continued++);
    const all=e=>[e,...e.children.filter(x=>typeof x==="object").flatMap(all)];
    const nodes=()=>all(host);
    const [hold,auto,skip,next]=nodes().filter(n=>n.tag==="button");
    const progress=nodes().find(n=>n.tag==="progress");
    const ev={button:0,pointerId:7,preventDefault(){}};
    if(mode==="manual"){
      hold.events.pointerdown(ev);for(let i=0;i<25;i++)step(50);
      assert.ok(progress.value>0);const old=progress.value;
      hold.events.pointercancel(ev);step(5000);assert.equal(progress.value,old);assert.equal(frames.size,0);
      hold.events.keydown({key:"ArrowRight",repeat:false,preventDefault(){}});step(50);step(50);
      win.events.blur();assert.equal(frames.size,0);
      hold.events.pointerdown(ev);step(50);doc.hidden=true;doc.events.visibilitychange();assert.equal(frames.size,0);doc.hidden=false;
      hold.events.pointerdown(ev);for(let i=0;i<250;i++)step(50);
    }else if(mode==="auto"){auto.events.click();for(let i=0;i<250;i++)step(50);}
    else if(mode==="skip"){skip.events.click();}
    else assert.equal(hold.disabled,true);
    assert.equal(next.disabled,false);
    next.events.click();
    // skip jumps to the last segment, all other modes explicitly acknowledge the stationary stop.
    if(mode!=="skip")next.events.click();
    next.events.click();assert.equal(continued,1);assert.equal(frames.size,0);
    assert.equal(JSON.stringify(run),before);
  }
  traverse("manual");traverse("auto");traverse("skip");reduced.matches=true;traverse("reduced");
});
test("Package B is local, read-only and wired after accepted trace/save",()=>{
  const read=f=>readFileSync(path.join(dir,f),"utf8");
  const j=read("journey.js"),a=read("act-1.js"),ch=read("chapter.js");
  assert.ok(!/\b(?:sessionStorage|localStorage|fetch|XMLHttpRequest|drawRendezvous|profile|innerHTML)\b/.test(j.replace(/\/\/[^\n]*/g,"")));
  assert.ok(!/\bC\.(?:create|depart|save|clear|wait|retreat|arrive)\s*\(/.test(j));
  assert.ok(a.includes('Campaign.journey.segments("pack", run.days)'));
  for(const name of ["load","buy-water","return-cache","depart","wait","auto-arrive","retreat"]){
    const start=ch.indexOf('Campaign.trace.append(run, "'+name+'"'),end=ch.indexOf('travel("'+name+'"',start);
    assert.ok(start>=0&&end>start&&ch.slice(start,end).includes("save();"));
  }
  for(const file of HTML_FILES.filter(f=>f!=="index.html")){
    const html=read(file),i=html.indexOf('src="journey.js"');
    assert.ok(i>html.indexOf('src="campaign.js"')&&i<html.indexOf(file==="act-1.html"?'src="act-1.js"':'src="chapter.js"'));
  }
  assert.equal((a.match(/Campaign\.journey\.renderPacking/g)||[]).length,1);
  assert.equal((ch.match(/Campaign\.journey\.renderPacking/g)||[]).length,2);
});

test("Act I cinematic completion and replay preserve the decision while single lines require a continuation", () => {
  let focus=null, completed=0;
  const make=name=>({name,children:[],attrs:{},events:{},textContent:"",hidden:false,disabled:false,open:false,
    append(...nodes){this.children.push(...nodes);},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,fn){this.events[k]=fn;},
    querySelector(){return this.children[0];},focus(){focus=this;}});
  const win={KVIS04:{}},ctx=vm.createContext({window:win,document:{createElement:make}});
  vm.runInContext(readFileSync(path.join(dir,"dialogue.js"),"utf8"),ctx);
  const host=make("div"),controls=make("div"),choice=make("button");controls.append(choice);
  const panel=win.KVIS04.dialogue.mount(host,controls,[["Idris","A"],["Tariq","B"]],{cinematic:true,onComplete(){completed++;}});
  const nav=panel.children[3],[back,next,bypass,replay]=nav.children;
  assert.equal(controls.hidden,true);assert.equal(back.textContent,"‹");assert.equal(next.textContent,"›");
  assert.equal(next.attrs["aria-label"],"Next dialogue line");
  next.events.click();assert.equal(next.attrs["aria-label"],"Continue to choices");assert.equal(completed,0);
  next.events.click();assert.equal(completed,1);assert.equal(controls.hidden,false);assert.equal(focus,choice);
  replay.events.click();assert.equal(controls.hidden,false);assert.equal(panel.children[1].textContent,"A");
  bypass.events.click();assert.equal(completed,2);assert.equal(controls.children[0],choice);
  const single=win.KVIS04.dialogue.mount(host,controls,[["Idris","Single"]],{cinematic:true,onComplete(){completed++;}});
  assert.equal(controls.hidden,true);single.children[3].children[1].events.click();assert.equal(completed,3);assert.equal(controls.hidden,false);
});
test("Act I grounded cargo attributes and legacy choice preserve authoritative packing data", () => {
  const win={},groups=["water","dates","cloth","heavy","forage"];
  let rendered=null,replaced=null,received=null;
  const template={content:{firstElementChild:{cloneNode(){
    const attrs=Object.fromEntries(groups.map(g=>[g,{hidden:true}]));
    return {attrs,querySelector(sel){const name=sel.match(/"([^"]+)"/)[1];return {toggleAttribute(k,on){attrs[name][k]=on;}};}};
  }}}};
  const ctx=vm.createContext({window:win,document:{getElementById(){return template;}}});
  vm.runInContext(readFileSync(path.join(dir,"campaign.js"),"utf8"),ctx);
  const C=win.KVIS04;C.journey={renderPacking(host,p){received=p;rendered={original:true,replaceWith(fig){replaced=fig;}};}};
  vm.runInContext(readFileSync(path.join(dir,"camel.js"),"utf8"),ctx);
  const host={querySelector(){return rendered;}};
  for(const kit of C.kits)for(const water of [false,true])for(const forage of [false,true]){
    const plan=C.act1Plan(water,kit.id,forage),p={parts:[{units:84},{units:water?24:0},{units:kit.mass},{units:forage?14:0}],mass:plan.mass,remaining:plan.funds};
    const before=JSON.stringify(p);replaced=null;C.camel.render(host,p,kit.id,false);
    assert.equal(received,p);assert.ok(replaced);
    const expected={water,dates:kit.id!=="plain",cloth:["trade","heavy"].includes(kit.id),heavy:kit.id==="heavy",forage};
    for(const [k,v] of Object.entries(expected))assert.equal(replaced.attrs[k].hidden,!v);
    replaced=null;C.camel.render(host,p,kit.id,true);assert.equal(replaced,null);assert.equal(rendered.original,true);
    assert.equal(received,p);assert.equal(JSON.stringify(p),before);
  }
  const html=readFileSync(path.join(dir,"act-1.html"),"utf8");
  assert.ok(html.includes('<details class="sr4-more-options">'));
  assert.ok(html.includes('<input id="meme-camel" type="checkbox">'));
  assert.ok(html.indexOf('id="meme-camel"')<html.indexOf('id="begin"'));
  assert.ok(html.indexOf('src="journey.js"')<html.indexOf('src="camel.js"')&&html.indexOf('src="camel.js"')<html.indexOf('src="act-1.js"'));
  assert.ok(html.includes('id="grounded-camel-template"'));
  for(const g of groups)assert.ok(html.includes('data-cargo="'+g+'" hidden'));
  assert.ok(html.includes('<div class="art"><img id="art" src="act-1-art.webp" alt=""></div>'));
  assert.ok(html.indexOf('id="cinematic-dialogue"')>html.indexOf('id="art"'));
  assert.ok(html.includes('id="decision-phase" hidden'));
});
