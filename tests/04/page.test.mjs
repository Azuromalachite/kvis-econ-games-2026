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
const JS_FILES = ["campaign.js", "act-1.js", "chapter.js", "feasibility.js"];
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

test("dialogue pager advances, skips, replays and preserves choice state", () => {
  let focus = null;
  const make = name => ({
    name, children: [], attrs: {}, events: {}, textContent: "", hidden: false, disabled: false, open: false,
    append(...nodes) { this.children.push(...nodes); },
    setAttribute(k,v) { this.attrs[k] = v; },
    addEventListener(k,fn) { this.events[k] = fn; },
    querySelector() { return this.children.find(n => n.name === "button"); },
    focus() { focus = this; }
  });
  const win = {};
  const ctx = vm.createContext({window:win, document:{createElement:make}});
  for (const file of ["campaign.js","dialogue.js"]) vm.runInContext(readFileSync(path.join(dir,file),"utf8"),ctx);
  assert.deepEqual(Object.keys(win),["KVIS04"]);
  const lines = Object.freeze([["Mother","First line"],["Narrator","<literal text>"],["Tariq","Last line"]].map(Object.freeze));
  const host = make("div"), controls = make("div"), choice = make("button");
  let actions = 0;
  choice.addEventListener("click",()=>actions++);
  controls.append(choice);
  const mount = () => win.KVIS04.dialogue.mount(host,controls,lines);
  const panel = mount(), [speaker,words,progress,nav,transcript] = panel.children, [back,next,skip] = nav.children;
  assert.equal(panel.attrs["aria-label"],"Scene dialogue");
  assert.equal(controls.hidden,true);
  assert.equal(speaker.textContent,"Mother");
  assert.equal(words.textContent,"First line");
  assert.equal(progress.textContent,"1 / 3");
  assert.equal(back.disabled,true);
  assert.equal(next.type,"button");assert.equal(skip.type,"button");
  next.events.click();
  assert.equal(speaker.textContent,"Narrator");
  assert.equal(words.textContent,"<literal text>");
  assert.equal(controls.hidden,true);
  back.events.click();
  assert.equal(progress.textContent,"1 / 3");
  next.events.click();next.events.click();
  assert.equal(next.textContent,"Continue to choices");
  assert.equal(controls.hidden,true);
  next.events.click();
  assert.equal(controls.hidden,false);
  assert.equal(focus,choice);
  assert.equal(next.textContent,"Replay dialogue");
  assert.equal(actions,0);
  next.events.click();
  assert.equal(progress.textContent,"1 / 3");
  assert.equal(controls.hidden,false,"replay must not relock choices");
  assert.equal(controls.children[0],choice);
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
  for (const act of [1,2,3,4]) {
    const html = readFileSync(path.join(dir,"act-"+act+".html"),"utf8");
    const script = html.indexOf('src="dialogue.js"'), style = html.indexOf('href="dialogue.css"');
    if (act === 1 || act === 3) {
      assert.ok(script > html.indexOf('src="campaign.js"'));
      assert.ok(script < html.indexOf(act===1?'src="act-1.js"':'src="chapter.js"'));
      assert.ok(style > html.indexOf('href="campaign.css"'));
      assert.ok(html.includes('id="text" aria-live="polite"'));
    } else { assert.equal(script,-1); assert.equal(style,-1); }
  }
  const js = readFileSync(path.join(dir,"dialogue.js"),"utf8"), css = readFileSync(path.join(dir,"dialogue.css"),"utf8");
  new vm.Script(js);
  assert.ok(!js.includes("\r") && !css.includes("\r"));
  assert.ok(!/#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\s*\(/i.test(js+css));
  assert.ok(!/\b(?:sessionStorage|localStorage|fetch|setTimeout|setInterval|innerHTML|drawRendezvous|profile|save|clear|depart|wait|retreat|arrive)\b/.test(js));
  assert.ok(css.includes("#controls[hidden]{display:none!important}"));
  assert.ok(css.includes("@media print{.sr4-dialogue{display:none!important}}"));
  const act1 = readFileSync(path.join(dir,"act-1.js"),"utf8"), chapter = readFileSync(path.join(dir,"chapter.js"),"utf8");
  assert.ok(act1.includes('n === 2 ? [["Idris", answer], ...scene.lines] : scene.lines'));
  assert.ok(act1.includes("Campaign.dialogue.mount(text, controls, lines);"));
  assert.ok(chapter.includes("controls.hidden = false;\n  if (paged) Campaign.dialogue.mount("));
  for (const anchor of ["showScene(0, true);","showScene(1, true, reply ?","showScene(2, true);","showScene(3, !early);","We honored our agreement. Now let’s get everyone back to water."]) assert.ok(chapter.includes(anchor));
  assert.ok(chapter.includes('line("Crew water", run.water +'));
  assert.ok(chapter.includes('line("Expedition ledger", run.days.length +'));
  assert.ok(chapter.includes('quotePair(act.en, act.ar);'));
  assert.ok(chapter.includes('"closing-letter"'));
});
