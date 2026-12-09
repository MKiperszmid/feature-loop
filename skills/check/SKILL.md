---
name: check
description: >
  Check a feature spec before anyone implements it: fixed checks (sections, Given/When/Then,
  non-goals, a command and a proof for every scenario) plus an independent reviewer agent that
  marks each scenario checkable, ambiguous or not checkable, and lists rules no scenario covers,
  with rewrites. Verdict accept or revise. Use when the person says "check the spec", "feature-loop:check",
  "is this spec ready", "review my spec", or from /feature-loop:spec before a spec becomes ready.
argument-hint: "<path to docs/specs/<id>.md>"
---

# Spec check

Skill names: in Claude Code (plugin) they are `/feature-loop:spec`, `/feature-loop:check`,
`/feature-loop:build` and `/feature-loop:validate`. Installed in another agent with `npx skills`
they are `spec`, `check`, `build` and `validate`, called the way that agent calls skills (in
Codex, `$check`). Where this file names one, use the form your agent knows.

Judge whether a spec is a contract: could two people, reading it separately, agree on whether an
implementation meets it? A fresh reviewer agent does the judging, so the verdict doesn't come from
the session that wrote the spec.

## Run

1. The spec: the argument, or the newest `docs/specs/*.md` whose status is `draft`. Ask if unclear.
2. Fixed checks:
   ```sh
   node <skill-dir>/scripts/check-spec.mjs <spec> --reviewer-input <scratch>/reviewer-input.json
   ```
   `<skill-dir>` is this skill's base directory (shown when the skill loads; for a plain
   install, the folder this SKILL.md is in). It prints JSON (`checks`, `warnings`, `open_questions`, `scenarios`, `sections`) and exits 1 if a fixed check fails. Keep the
   JSON for the next step.
3. The input for the reviewer: the script wrote it (scenarios, every section, and the project's
   languages, themes, devices and demo data). Fill its `project_rules`:
   - the project rules: from the project's plan or decisions file and domain docs (`docs/PLAN.md`,
     `docs/domain-model.md`, `CONTEXT.md`, whatever it has), every section whose heading or text
     names this feature's area, whole, not excerpts you pick; at most ~8000 characters.
4. The reviewer: a fresh agent that never saw this conversation. In Claude Code, one `Agent` call
   (general-purpose). In an agent without subagents, a fresh non-interactive run (for example
   `codex exec`, or `claude -p`), or ask the person to paste it into a new session. Its prompt is
   the whole of `<skill-dir>/references/rubric.md`, then this line: "Judge only from the input below.
   Don't open files, search, or run commands.", then the input as JSON. Don't add your opinion of
   the spec, and don't pass this chat. If its answer isn't the JSON shape or skips a
   scenario, ask once more.
5. Verdict:
   - `accept` when every fixed check passes, no scenario is `not_checkable` or `ambiguous` with
     `blocking: true`, there's no gap of type `rule`, and the verification plan isn't blocking.
   - `revise` otherwise. Non-blocking ambiguities and `case` gaps are suggestions: fix the cheap
     ones, list the rest in the report, and don't run another pass just for them.

## Report

Print it like this, in the person's language, without softening it:

```
Spec check · docs/specs/<id>.md

Fixed checks
  ✓ …
  ✗ …
  ! <warning, doesn't block>

Scenarios
  ✓ 1. <title>
  ⚠ 2. <title> · ambiguous
      "<quote>"
      Why: <why>
      Try: Given … When … Then …

Not checked by any scenario
  ⚠ <missing>
      Try: Given … When … Then …

Suggestions (don't block)
  · <missing>

Verdict: accept | revise
```

## When it says revise

A flagged scenario is usually a product decision nobody made (what happens to the cents, which
screen comes next, what the empty state says). Don't let the agent pick: turn each flag into one
question for the owner, with the reviewer's rewrite as the recommended answer, write the answer
into the spec (and into its Decisions), and run the check again. Called from `/feature-loop:spec`,
that's its step 5; on its own, say what to change and to run it again.

On `accept` from `/feature-loop:spec`, the spec's status becomes `ready`.
