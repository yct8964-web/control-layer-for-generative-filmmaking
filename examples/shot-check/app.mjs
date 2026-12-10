import { checkShot } from "./check.mjs";
const el = id => document.getElementById(id);
let example, providers, report;
async function json(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error("Could not load " + path);
  return res.json();
}
function update() {
  try {
    report = checkShot(JSON.parse(el("shot").value), providers[el("provider").value]);
    el("status").textContent = { ready: "Ready", review: "Review", blocked: "Blocked" }[report.status];
    el("status").dataset.status = report.status;
    el("error").textContent = "";
    el("evidence").hidden = false;
    el("rows").replaceChildren(...report.controls.map(control => {
      const tr = document.createElement("tr");
      for (const key of ["control", "priority", "delivery", "outcome"]) {
        const td = document.createElement("td");
        td.textContent = control[key];
        tr.append(td);
      }
      return tr;
    }));
  } catch (error) {
    report = null;
    el("status").textContent = "Check input";
    el("status").dataset.status = "invalid";
    el("error").textContent = error.message;
    el("evidence").hidden = true;
  }
}
function reset() {
  el("shot").value = JSON.stringify(example, null, 2);
  el("provider").value = "prompt";
  update();
}
try {
  const [shot, prompt, motion] = await Promise.all([json("shot.json"), json("providers/prompt.json"), json("providers/motion.json")]);
  example = shot;
  providers = { prompt, motion };
  reset();
  el("shot").oninput = update;
  el("provider").onchange = update;
  el("reset").onclick = reset;
  el("download").onclick = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2) + "\n"], { type: "application/json" }));
    link.download = "shot-check.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
} catch (error) {
  el("status").textContent = "Example unavailable";
  el("error").textContent = error.message;
}
