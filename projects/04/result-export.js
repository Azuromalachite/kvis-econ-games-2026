(() => {
"use strict";
const C = window.KVIS04;
const endpoint = "https://kvis-econ-games-recording.onrender.com/submit";
const uuid = /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;

function element(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}

function mount(host, run, trace) {
  if (typeof run !== "string" || !uuid.test(run)) return;
  const snapshot = JSON.stringify(trace);
  const form = element("form");
  const fields = element("fieldset");
  fields.className = "sr4-audit-fields";
  fields.append(element("legend", "Submit this result to your teacher"), element("p",
    "Export sends your details, result, and recorded decisions to the class portal. Submit your chosen ending once. Check the receipt email address before sending."));

  function field(label, name, maximum, type = "text") {
    const wrapper = element("label", label);
    const input = element(type === "textarea" ? "textarea" : "input");
    if (type !== "textarea") input.type = type;
    input.name = name;
    input.maxLength = maximum;
    input.required = true;
    input.autocomplete = "off";
    wrapper.append(input);
    fields.append(wrapper);
    return input;
  }

  const code = field("Assignment code", "code", 6);
  code.inputMode = "numeric";
  code.pattern = "[0-9]{6}";
  field("Student name", "name", 120);
  field("Student number", "student", 40);
  field("Receipt email", "email", 254, "email");
  field("Confirm receipt email", "confirmEmail", 254, "email");
  field("Which provisioning or coordination choice mattered most? Use one ledger entry and explain one historical source or model assumption.",
    "reflection", 500, "textarea").minLength = 15;
  const submit = element("button", "Export Result");
  submit.type = "submit";
  submit.className = "sr4-action primary";
  const status = element("p");
  status.setAttribute("role", "status");
  fields.append(submit);
  form.append(fields, status);

  let pending = false;
  let saved = false;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (pending || saved) return;
    const values = Object.fromEntries(new FormData(form));
    if (values.email.trim() !== values.confirmEmail.trim()) {
      status.textContent = "The email addresses differ. Check both fields.";
      return;
    }
    pending = fields.disabled = true;
    status.textContent = "Saving your result. The portal may take a moment to wake up.";
    try {
      const response = await fetch(endpoint, {
        method: "POST", credentials: "omit", redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, run, trace: snapshot }),
        signal: AbortSignal.timeout(70_000)
      });
      const result = await response.json();
      if (!response.ok) {
        status.textContent = result.error || "The portal could not save your result. Try again.";
        return;
      }
      if (!uuid.test(result.receipt)) throw new Error("Missing receipt");
      saved = true;
      form.reset();
      fields.hidden = true;
      status.textContent = "Result saved. Keep your receipt number: " + result.receipt;
    } catch {
      status.textContent = "The save could not be confirmed. Retry with this same ending and the same details.";
    } finally {
      pending = fields.disabled = false;
    }
  });
  host.append(form);
}

C.resultExport = { mount };
})();
