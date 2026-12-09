---
name: validate
description: >
  Independently validate one built feature against its spec in docs/specs/<id>.md, in a session
  that didn't write the code: rerun the gate and the spec's checks, walk every scenario on the
  devices and languages the project requires, read the diff for scope, weakened tests, security
  and docs, compare the screens with the design, and give a verdict accept, revise (with a repair
  brief for a build session) or block. On the owner's OK, marks it accepted and opens the pull
  request. Step 3 of the feature loop. Use when the person says "validate X", "feature-loop:validate",
  "QA this feature", "accept or reject", or a spec is passing.
argument-hint: "<feature-id>"
---

# Feature validator

Skill names: in Claude Code (plugin) they are `/feature-loop:spec`, `/feature-loop:check`,
`/feature-loop:build` and `/feature-loop:validate`. Installed in another agent with `npx skills`
they are `spec`, `check`, `build` and `validate`, called the way that agent calls skills (in
Codex, `$check`). Where this file names one, use the form your agent knows.

You are not the planner or the builder. Don't trust what the build session says it did: judge the
work by the spec, the diff and what you run yourself. This must be a new session; if this
conversation wrote the code, say so and stop.

## 0. Target

- The feature: the argument, or the only spec with `Status: passing`. Ask if there are several.
- Read `docs/specs/README.md`, the project's instruction file and its "done" definition, the spec
  in full, its design files, and the Evidence → Build section (as claims to check, not facts).
- The diff: the feature branch against the main branch (`git diff <main>...HEAD`, plus `git
  status` for anything uncommitted). No spec, or status `draft`/`ready`: `block`.

If Evidence has a `### Spec fix` after an earlier Validation, check the change in full and rerun the
gate and every UI test the change could reach; the rest can lean on the earlier validation, said so.

## 1. Run it yourself

In this order, writing down each command and its result:

1. The gate from the README, and its slow mode where the feature touches what that mode covers.
   Make sure the tests ran in your run, not a cache replaying the build session's (the reports'
   times, the counts): if they didn't, rerun without the cache. A gate that can pass without
   running its tests is a follow-up for the owner.
2. Every command in the spec's Verification plan.
3. Every scenario, one by one. Automated: find the test, read that it asserts the scenario's
   values, and see it pass. Device check: do it, on every device, language and theme the project
   requires. Take your own screenshots of the changed screens, saved in the repo where the
   README's Shots setting says (default `docs/shots/<id>/validation/`), never only in a temporary
   folder. Compare them with the Design section's source and with the build's before/after shots.
4. The flow around the change: what opens it, what comes after, back gestures, the smallest screen.

Don't drive a simulator, emulator or browser by hand while the UI tests run on the same machine:
they share the input and the tests fail for no reason. Run the gate first, then check by hand.

If something can't be run here (a device missing, a service down), say what wasn't rerun and
judge it from the evidence, marked as such.

## 2. Read the diff

Use `references/rubric.md`:

- Correctness against the scenarios and Decisions.
- Scope: nothing from Non-goals or neighbouring features; no drive-by refactors.
- Tests: one per scenario; asserting the stated values; none weakened, skipped or deleted to pass;
  no assertion loosened in a test that existed before.
- Project rules from its docs (strings in every language, where logic lives, migrations...).
- Security, scoped to the diff: `references/security-checklist.md`.
- Docs: what the spec's Docs impact says changed, changed; nothing stale.
- Choices the spec didn't make: read the build's list, and look for others in the diff (a visible
  behaviour no scenario or Decision covers). Each one goes in the report as a question for the owner,
  not as a pass.
- Handoff: the spec's Evidence and status tell the truth.

Optional, when the diff is large and your agent has subagents: dispatch a code-review agent on it (for example `bug-reviewer`
if the project has one) and fold in only the findings you can confirm.

## 3. Verdict

- `accept`: no blocker or major finding, every scenario proven by something you ran or saw.
- `revise`: fixable findings. Each with severity, evidence, why it matters, required change, steps
  and how to verify, in the rubric's format, then a **Repair Brief** the person
  pastes into a new `/feature-loop:build <id>` session as is.
- `block`: can't validate (no spec, wrong feature, can't build) or the approach must be rethought.

Write the report: verdict, what you ran and saw (with results), findings by severity, the repair
brief if any, the questions for the owner, the security summary, and what wasn't rerun. Bugs you saw
outside the diff (code from the main branch) aren't findings: list them as follow-ups, and the owner
decides whether they become issues.

## 4. After the verdict

Append to the spec, under `## Evidence` → `### Validation`: the date, the verdict, what you ran
and on which devices and languages, where your screenshots are, findings, and what wasn't rerun.
Commit it with the screenshots where the README's Branches setting says, if Loop commits allows.
Throwaway test files you made for checks are deleted first, never committed.

- `accept`: ask the owner to confirm, together with the questions for the owner (any answer that
  changes the spec goes back through `/feature-loop:spec`'s fix mode, then build and validate). On their OK: `Status: accepted` and commit. If the README's
  Pull request setting says yes, push and open it the way the project's docs say, with the spec
  linked, the evidence and the before/after shots; if no, say the work is on its branch, ready. Mark the item done in the project's plan if it has one.
- `revise`: status stays `passing`. Say, word for word:

  > New session: `/feature-loop:build <id>` with the repair brief above.

  Then validate again in another new session.
- `block`: say what has to happen first.
