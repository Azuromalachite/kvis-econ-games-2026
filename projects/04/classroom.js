(() => {
"use strict";
// Presentation-only classroom workflow. No network, identity storage or engine transitions.
const C = window.KVIS04;
// Reference snapshot: all legal completed local-settlement histories, including early closure.
// Engine blob a8f4f9a2f25789e59791d9628744274103e3dbae; atlas adapter 091457ea95c0688b8a9353c6f438f5f2c759519c.
// Bins [-100,-91], ... [10,19]; columns [did not reach Walata, reached Walata].
// Structural counts, not probabilities or personalized forecasts.
const REFERENCE = {"cedar":{"min":-98,"max":18,"bins":[[336,182],[274,121],[112,56],[33,8],[14,0],[2,124],[0,46],[0,46],[0,1],[0,42],[0,8],[0,28]]},"flint":{"min":-98,"max":16,"bins":[[0,358],[46,207],[107,52],[15,3],[0,0],[0,244],[0,85],[0,39],[0,0],[0,76],[0,25],[0,24]]},"copper":{"min":-98,"max":6,"bins":[[435,422],[470,194],[186,10],[74,0],[14,0],[6,167],[0,110],[0,1],[0,0],[0,56],[0,50],[0,0]]}};
function predictionReference(seed) {
  const named = Object.hasOwn(REFERENCE, seed);
  const rows = named ? [REFERENCE[seed]] : Object.values(REFERENCE);
  const bins = Array.from({length:12}, (_,i)=>({
    low: -100 + 10*i, high: -91 + 10*i,
    returned: rows.reduce((n,r)=>n+r.bins[i][0],0),
    reached: rows.reduce((n,r)=>n+r.bins[i][1],0)
  }));
  return {named, min: Math.min(...rows.map(r=>r.min)), max: Math.max(...rows.map(r=>r.max)), bins};
}
function prediction(mode, arrival, target, reason) {
  if (mode === "play") return null;
  if (mode !== "student") throw new Error("Choose a game mode.");
  if (arrival !== "reach" && arrival !== "return") throw new Error("Predict whether you will reach Walata.");
  if (typeof target !== "string" || !/^-?\d{1,4}$/.test(target.trim())) throw new Error("Enter a whole-number net cash target in trial coins (a loss may be negative).");
  if (typeof reason !== "string" || reason.trim().length < 15 || reason.trim().length > 280) throw new Error("Write a prediction of 15–280 characters.");
  return { version: 1, arrival, target: Number(target), reason: reason.trim() };
}
function forRun(run) {
  if (!run || run.practice || !run.classroom || run.classroom.version !== 1) return null;
  const p = run.classroom;
  if (!Number.isInteger(p.target)) return null;
  try { return prediction("student", p.arrival, String(p.target), p.reason); }
  catch { return null; }
}
function auditFields(name, number, reflection) {
  const fields = [name, number, reflection];
  if (fields.some(v => typeof v !== "string")) throw new Error("Invalid audit fields.");
  const [n, id, r] = fields.map(v => v.trim());
  if (!n || n.length > 80) throw new Error("Enter a name of 1–80 characters.");
  if (!id || id.length > 40) throw new Error("Enter a student number of 1–40 characters.");
  if (r.length < 15 || r.length > 500) throw new Error("Write a reflection of 15–500 characters.");
  return { name: n, number: id, reflection: r };
}
function compare(p, actual) {
  const reached = actual.reached === true;
  return {
    arrivalPrediction: p.arrival === "reach" ? "Reach Walata" : "Return before Walata",
    arrivalResult: reached ? "Reached Walata" : "Did not reach Walata",
    arrivalMatched: reached === (p.arrival === "reach"),
    target: p.target,
    net: actual.net,
    difference: actual.net - p.target
  };
}
function node(tag, text) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  return el;
}
function mount(card, run, actual) {
  const p = forRun(run);
  if (!p) return null;
  const outcome = compare(p, actual);
  const block = node("section");
  block.className = "sr4-classroom";
  const title = node("h3", "Student Mode · prediction and audit");
  const facts = node("dl");
  for (const [label, value] of [
    ["Predicted arrival", outcome.arrivalPrediction],
    ["Actual arrival", outcome.arrivalResult],
    ["Prediction matched", outcome.arrivalMatched ? "Yes" : "No"],
    ["Target net cash return", outcome.target + " trial coins"],
    ["Actual net cash return", outcome.net + " trial coins"],
    ["Actual minus target", outcome.difference + " trial coins"]
  ]) facts.append(node("dt", label), node("dd", value));
  const initial = node("p", "Before the journey: " + p.reason);
  block.append(title, facts, initial, node("p", "A safe return is a legitimate outcome. These comparisons are not a grade."));
  const fields = node("fieldset");
  fields.className = "sr4-audit-fields";
  fields.append(node("legend", "Prepare a local classroom audit"));
  fields.append(node("p", "Enter details only if your teacher asks for an identified report. Name, number and final reflection stay on this page, are not sent or saved by the game, and are lost if you leave this ending or compare another settlement. Print or save the PDF before leaving. Do not put identifying details in predictions or milestone reflections."));
  function field(label, tag, max) {
    const wrapper = node("label", label);
    const input = node(tag);
    if (tag === "input") input.type = "text";
    input.maxLength = max;
    input.autocomplete = "off";
    wrapper.append(input);
    fields.append(wrapper);
    return input;
  }
  const name = field("Student name", "input", 80);
  const number = field("Student number (leading zeros retained)", "input", 40);
  const reflection = field("What consequential choice did you make, what evidence from your ledger supports your explanation, and what would you change?", "textarea", 500);
  const status = node("p");
  status.setAttribute("role", "status");
  const actions = node("div");
  actions.className = "choices";
  const prepare = node("button", "Prepare & print student audit");
  prepare.type = "button";
  prepare.className = "sr4-action primary";
  const clear = node("button", "Clear local details");
  clear.type = "button";
  clear.className = "sr4-action";
  actions.append(prepare, clear);
  fields.append(actions, status);
  const report = node("section");
  report.className = "sr4-audit-report";
  report.hidden = true;
  function invalidate() {
    report.replaceChildren();
    report.hidden = true;
    status.textContent = "";
  }
  for (const input of [name, number, reflection]) input.addEventListener("input", invalidate);
  clear.addEventListener("click", () => {
    name.value = number.value = reflection.value = "";
    invalidate();
    status.textContent = "Local details cleared.";
    name.focus();
  });
  prepare.addEventListener("click", () => {
    invalidate();
    let result;
    try { result = auditFields(name.value, number.value, reflection.value); }
    catch (err) {
      status.textContent = err.message;
      const invalid = !name.value.trim() || name.value.trim().length > 80 ? name :
        !number.value.trim() || number.value.trim().length > 40 ? number : reflection;
      invalid.focus();
      return;
    }
    // Text nodes, not HTML. No student data attached to run or written to storage.
    report.append(node("h3", "Classroom audit · self-reported"),
      node("p", "Student: " + result.name), node("p", "Student number: " + result.number),
      node("p", "Exit reflection: " + result.reflection));
    report.hidden = false;
    status.textContent = "Audit prepared. Use the print dialog to print or save as PDF. Clear details before sharing this device.";
    window.print();
  });
  block.append(fields, report);
  card.append(block);
  return block;
}
C.classroom = { predictionReference, prediction, forRun, auditFields, compare, mount };
})();
