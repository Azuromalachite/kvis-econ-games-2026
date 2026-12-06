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
const JS_FILES = ["campaign.js", "act-1.js", "chapter.js", "feasibility.js", "classroom.js", "trace.js"];
const ASSETS = ["sahara-opening.webp", "act-1-art.webp", "act-2-art.webp", "act-3-art.webp", "act-4-art.webp"];
const TEXT_FILES = [...HTML_FILES, "campaign.css", ...JS_FILES];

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
