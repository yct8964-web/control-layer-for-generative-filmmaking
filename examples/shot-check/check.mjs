const modes = ["native", "derived", "emulated", "unsupported"];
const priorities = ["HARD", "SOFT", "FREE"];
const object = v => v !== null && typeof v === "object" && !Array.isArray(v);
const named = v => typeof v === "string" && v.trim().length > 0;

export function checkShot(shot, provider) {
  if (!object(shot) || shot.schemaVersion !== 1 || !named(shot.id) ||
      !Array.isArray(shot.constraints) || !shot.constraints.length) {
    throw new Error("A shot needs schemaVersion 1, an id, and at least one constraint.");
  }
  if (!object(provider) || provider.schemaVersion !== 1 || !named(provider.id) || !object(provider.capabilities)) {
    throw new Error("A provider needs schemaVersion 1, an id, and a capabilities object.");
  }
  for (const [control, mode] of Object.entries(provider.capabilities)) {
    if (!named(control) || !modes.includes(mode)) throw new Error("Unknown capability or delivery mode: " + control);
  }
  const seen = new Set();
  const controls = shot.constraints.map(c => {
    if (!object(c) || !named(c.control) || !priorities.includes(c.priority)) {
      throw new Error("Each constraint needs a control and a HARD, SOFT, or FREE priority.");
    }
    if (seen.has(c.control)) throw new Error("Duplicate control: " + c.control);
    seen.add(c.control);
    const accepted = c.accept === undefined ? [] : c.accept;
    if (!Array.isArray(accepted) || accepted.some(mode => !["derived", "emulated"].includes(mode))) {
      throw new Error("accept can list derived or emulated delivery only.");
    }
    const delivery = Object.hasOwn(provider.capabilities, c.control) ? provider.capabilities[c.control] : "unsupported";
    let outcome = "ready";
    if (c.priority === "FREE") outcome = "unconstrained";
    else if (delivery !== "native" && !accepted.includes(delivery)) {
      outcome = c.priority === "HARD" ? "blocked" : "review";
    }
    return { control: c.control, priority: c.priority, delivery, outcome };
  });
  const outcomes = new Set(controls.map(c => c.outcome));
  const status = outcomes.has("blocked") ? "blocked" : outcomes.has("review") ? "review" : "ready";
  return { schemaVersion: 1, shot: shot.id, provider: provider.id, status, controls };
}
