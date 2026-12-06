import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const DEFAULT_DIR = fileURLToPath(new URL("../../projects/04", import.meta.url));
const DEFAULT_REPO_ROOT = fileURLToPath(new URL("../..", import.meta.url));
const dir = process.env.WEEK4_DIR || DEFAULT_DIR;
const repoRoot = process.env.WEEK4_REPO_ROOT || DEFAULT_REPO_ROOT;
const MAX_WEBP_BYTES = 1_750_000;

const HTML_FILES = ["index.html", "act-1.html", "act-2.html", "act-3.html", "act-4.html"];
const JS_FILES = ["campaign.js", "act-1.js", "chapter.js", "feasibility.js", "artwork.js", "playability.js"];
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
