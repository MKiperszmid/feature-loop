#!/usr/bin/env node
// Fixed checks on a feature spec: sections, scenarios with When/Then, non-goals, a command in the
// verification plan, a scenario→proof map, length. Prints JSON; exit 0 when every check passes.
// Usage: node check-spec.mjs docs/specs/<id>.md [--reviewer-input <out.json>]
// With --reviewer-input it also writes the reviewer's input: scenarios, sections, and the
// project's languages, themes, devices and demo data from docs/specs/README.md.
import { readFileSync, writeFileSync } from "node:fs";

const path = process.argv[2];
const inputAt = process.argv.indexOf("--reviewer-input");
const inputOut = inputAt > 0 ? process.argv[inputAt + 1] : null;
if (!path) {
  console.error("Usage: node check-spec.mjs <spec.md>");
  process.exit(2);
}
const md = readFileSync(path, "utf8").replace(/\r\n/g, "\n");
const fold = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

function sections(text) {
  const out = [];
  let cur = null;
  for (const line of text.split("\n")) {
    const m = /^##\s+(.+?)\s*$/.exec(line);
    if (m && !line.startsWith("###")) out.push((cur = { title: m[1], body: "" }));
    else if (cur) cur.body += line + "\n";
  }
  return out;
}
const all = sections(md);
const find = (...names) => all.find((s) => names.map(fold).some((n) => fold(s.title).startsWith(n)));

const REQUIRED = [
  ["Goal", "Objetivo"],
  ["Non-goals", "Fuera de alcance", "No objetivos"],
  ["Decisions", "Decisiones"],
  ["Where it lives", "Repository research", "Donde vive"],
  ["Acceptance scenarios", "Escenarios"],
  ["Design", "Diseno"],
  ["Expected file changes", "Archivos", "Ficheros"],
  ["Tasks", "Tareas"],
  ["Verification plan", "Plan de verificacion", "Verificacion"],
  ["Validator checklist", "Checklist"],
];

const checks = [];
const missing = REQUIRED.filter((names) => !find(...names)).map((n) => n[0]);
checks.push(missing.length ? { ok: false, text: `Missing sections: ${missing.join(", ")}` } : { ok: true, text: "Every section of the template is there" });

const status = /^-\s*(Status|Estado)\s*:\s*`?(\w+)`?/im.exec(md);
checks.push(status ? { ok: true, text: `Status: ${status[2]}` } : { ok: false, text: 'No "- Status:" line in the header' });

const scenBody = find("Acceptance scenarios", "Escenarios")?.body ?? "";
const scenarios = [];
let cur = null;
for (const line of scenBody.split("\n")) {
  const m = /^###\s+(.+?)\s*$/.exec(line);
  if (m) scenarios.push((cur = { title: m[1], text: "" }));
  else if (cur) cur.text += line + "\n";
}
const word = (re) => new RegExp(`(^|[\\s*_>\`-])(${re})\\b`, "im");
const incomplete = scenarios.map((s, i) => ({ ...s, n: i + 1 })).filter((s) => !(word("when|cuando").test(s.text) && word("then|entonces").test(s.text)));
if (scenarios.length < 2) checks.push({ ok: false, text: `${scenarios.length} scenario(s): at least two (the normal path and one error or edge)` });
else if (incomplete.length) checks.push({ ok: false, text: `Scenarios without When or Then: ${incomplete.map((s) => s.n).join(", ")}` });
else checks.push({ ok: true, text: `${scenarios.length} scenarios, each with When and Then` });

const bullets = (body) => body.split("\n").filter((l) => /^\s*[-*]\s+\S/.test(l)).length;
const nonGoals = bullets(find("Non-goals", "Fuera de alcance", "No objetivos")?.body ?? "");
checks.push(nonGoals ? { ok: true, text: `${nonGoals} non-goals` } : { ok: false, text: "Non-goals is empty" });

const verif = find("Verification plan", "Plan de verificacion", "Verificacion")?.body ?? "";
checks.push(/`[^`]*(\.\/|gradlew|xcodebuild|pnpm|npm|npx|node|yarn|bun|deno|pytest|python|go test|cargo|swift test|make|tools\/)[^`]*`/i.test(verif)
  ? { ok: true, text: "The verification plan names a command" }
  : { ok: false, text: "The verification plan names no command" });

const mapped = new Set([...verif.matchAll(/^\s*[-*]\s*(\d+)\s*(→|->|:)/gm)].map((m) => Number(m[1])));
const unmapped = scenarios.map((_, i) => i + 1).filter((n) => !mapped.has(n));
checks.push(unmapped.length && scenarios.length
  ? { ok: false, text: `Scenarios with no proof in the verification plan ("- N → test or device check"): ${unmapped.join(", ")}` }
  : { ok: true, text: "Every scenario has a proof in the verification plan" });

const design = find("Design", "Diseno")?.body ?? "";
const ui = /UI involved:\s*\**\s*yes|UI:\s*s[ií]/i.test(design);
if (ui && !/(Source|Fuente):\s*\S/i.test(design)) checks.push({ ok: false, text: "UI is involved but the Design section names no source (pattern or mocks)" });

// Every value a scenario states was confirmed in the repo, with its source.
const lives = find("Where it lives", "Repository research", "Donde vive")?.body ?? "";
const facts = lives.split("\n").filter((l) => /(→|->)/.test(l) && /(`|:\d|key|command|comando)/i.test(l));
checks.push(facts.length
  ? { ok: true, text: `${facts.length} facts checked, each with its source` }
  : { ok: false, text: 'No "Facts checked" lines in "Where it lives" ("value → file:line, string key or command")' });

// Open questions keep a spec in draft.
const open = find("Open questions", "Preguntas abiertas")?.body ?? "";
const openCount = bullets(open.replace(/<[^>]*>/g, ""));
if (openCount && status && !/^draft$/i.test(status[2])) checks.push({ ok: false, text: `${openCount} open question(s), but the status is ${status[2]}: it stays draft until they're answered` });

// Size: the number of scenarios, not lines (lines grow with facts and evidence, not with scope).
const warnings = [];
if (scenarios.length > 20) checks.push({ ok: false, text: `${scenarios.length} scenarios: past 20 it's more than one build session; split the feature` });
else if (scenarios.length > 12) warnings.push(`${scenarios.length} scenarios: over the 12 to aim for; consider splitting`);

// Every scenario names the state it starts from, when the project lists its demo states.
const readmePath = path.replace(/[^/\\]+$/, "README.md");
let readme = "";
try { readme = readFileSync(readmePath, "utf8"); } catch {}
const field = (k) => (readme.match(new RegExp("^- " + k + ":[\\s\\S]*?(?=\\n- |\\n\\n|$)", "m")) || [""])[0];
const demoNames = [...field("Demo data").matchAll(/`([^`]+)`/g)].map((m) => m[1]).filter((n) => !/[/.]/.test(n));
if (demoNames.length) {
  const unnamed = scenarios.map((s, i) => ({ ...s, n: i + 1 }))
    .filter((s) => !demoNames.some((d) => s.text.includes(d)) && !/fixture|seed|a test|unit/i.test(s.text));
  if (unnamed.length) warnings.push(`Scenarios naming no demo state (${demoNames.join(", ")}) or fixture: ${unnamed.map((s) => s.n).join(", ")}`);
}

const out = {
  spec: path,
  status: status?.[2] ?? null,
  ui,
  checks,
  warnings,
  open_questions: openCount,
  scenarios: scenarios.map((s, i) => ({ n: i + 1, title: s.title, text: s.text.trim() })),
  sections: Object.fromEntries(
    [["goal", find("Goal", "Objetivo")], ["non_goals", find("Non-goals", "Fuera de alcance", "No objetivos")], ["decisions", find("Decisions", "Decisiones")], ["design", find("Design", "Diseno")], ["where_it_lives", find("Where it lives", "Repository research", "Donde vive")], ["technical_approach", find("Technical approach", "Enfoque tecnico")], ["tasks", find("Tasks", "Tareas")], ["verification", find("Verification plan", "Plan de verificacion", "Verificacion")], ["open_questions", find("Open questions", "Preguntas abiertas")]]
      .map(([k, s]) => [k, s?.body.trim() ?? ""]),
  ),
};
console.log(JSON.stringify(out, null, 2));
if (inputOut) {
  writeFileSync(inputOut, JSON.stringify({
    scenarios: out.scenarios,
    sections: out.sections,
    project: { languages: field("Languages"), themes: field("Themes"), devices: field("Devices / browsers"), demo_data: field("Demo data") },
    project_rules: "<add: the plan's and domain docs' sections about this feature, whole>",
  }, null, 2));
}
process.exit(checks.every((c) => c.ok) ? 0 : 1);
