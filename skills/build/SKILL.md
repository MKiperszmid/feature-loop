---
name: build
description: >
  Implement one feature from its spec in docs/specs/<id>.md, in a session that didn't write the
  spec: check it's ready, branch, plan, build test-first inside its scope, run the gate and the
  spec's verification on the devices and languages the project requires, record the evidence in
  the spec and mark it passing. Also applies a validator's repair brief. Step 2 of the feature
  loop. Use when the person says "build/implement feature X", "feature-loop:build", "implement the
  spec", or pastes a Repair Brief.
argument-hint: "<feature-id>"
---

# Feature build

Skill names: in Claude Code (plugin) they are `/feature-loop:spec`, `/feature-loop:check`,
`/feature-loop:build` and `/feature-loop:validate`. Installed in another agent with `npx skills`
they are `spec`, `check`, `build` and `validate`, called the way that agent calls skills (in
Codex, `$check`). Where this file names one, use the form your agent knows.

Build what the spec says, nothing more, and leave evidence another session can check. The spec is
the whole brief: if something isn't in it, ask; don't fill it in.

## 0. Before anything

1. Read `docs/specs/README.md` (gate, done, design, branches) and the project's instruction file
   and what it says to read before a feature (for example `docs/DEVELOPING.md`).
2. Read `docs/specs/<id>.md` in full, and the design files its Design section points at.
3. Status:
   - `ready`: go on. If Evidence → Build has your earlier notes and a `### Spec fix` after them,
     you're resuming: read both, keep what still holds, redo only what the fix touched.
   - The branch has uncommitted work from an earlier build session that stopped mid-way (a usage
     limit, a crash): read `git status` and `git diff`, keep what holds, and go on from there.
   - Evidence → Build ends with `First look` and the owner's answer is in the request ("go on",
     or changes already folded into the spec by a `### Spec fix`): go on from §2.1's next step.
   - `draft`: stop. It hasn't passed `/feature-loop:check`; that's `/feature-loop:spec`'s job.
   - `passing` with a validator's repair brief in the request or in Evidence → Validation: do only
     what the brief says (same steps below, scope = the brief).
   - `accepted`: stop and say so.
4. Branch: the README's rule (usually `feature/<id>` from the main branch). Create it or switch to
   it. Run the gate once before changing anything; if the base is red, stop and say what fails.
5. **Before shots**, when the feature changes visible screens: take them now, on the main branch's
   build, with the same devices, demo data and languages the spec's Verification plan lists.

## 1. Plan

Write a short plan: the order of the tasks, the test that comes first for each scenario, the files
from Expected file changes. If the session is in plan mode, that's the plan you present; if not,
show it and wait for a go.

**When the spec is wrong.** At any point, if a scenario's value, a fact the spec relies on or a
step turns out wrong or impossible, don't work around it and don't bend the test. Stop:

1. In the spec, start Evidence → Build with `Blocked: spec`, then for each problem: the spec's
   line, what's actually true, and how you know (`file:line`, string key, command output).
2. Record what you'd already built and verified under it, so the work isn't lost.
3. Status stays `ready`. Commit what you have, as the README's Loop commits setting allows.
4. Say, word for word:

   > The spec needs a fix. New session: `/feature-loop:spec <id>` (it sees `Blocked: spec` and
   > fixes it), then `/feature-loop:build <id>` again.

## 2. Build

- Test first, scenario by scenario: the test that fails, then the code. The test asserts the
  values the scenario states (the copy, the numbers), not something looser.
- Stay inside Goal and Non-goals. A small fix the feature can't work without is fine; say it in
  Evidence. Anything bigger: stop and ask.
- Never change a test, a check or the gate to make it pass. If a scenario's test fails for a
  reason the spec didn't foresee, stop and ask.
- Follow the project's rules as its docs state them (strings in every language, where logic
  lives, database migrations).
- Don't reopen the spec's Decisions.
- A visible behaviour the spec doesn't decide (what a screen says or does in a case no scenario or
  Decision covers): don't pick one silently. Ask the owner if they're in the conversation; if not,
  take the closest to the spec's spirit, and list it under Evidence → Build as "Choices the spec
  didn't make", so the validator and the owner see it.
- A step that wipes or uninstalls something on a device (an app's data, an installed build)
  needs the owner's OK unless the project's docs or the README's Device rules allow it.
- Throwaway files (a scratch test that drives screens for shots or a by-hand check) are deleted
  before you commit, never committed. Say in Evidence what they checked.

## 2.1 First look

Unless the README's First look setting is `no`: as soon as the normal path works (the first
scenarios, on one device, light theme, nothing polished), stop and put it in front of the owner.
The owner learns what they want by touching it; the cheapest time for that is now, before edge
cases, other devices and evidence.

1. Show it the way the README's First look setting says (default: screenshots of each step of
   the normal path, saved under the Shots folder as `first-look/`; or a build on their device).
2. Ask one thing: "Anything to change before I finish it?"
3. The owner says go on: write `First look: OK (<date>)` in Evidence → Build and carry on.
4. The owner changes something a scenario, a Decision or the design states: that's a spec change.
   Write `First look` in Evidence → Build with each change in their words, commit what you have,
   status stays `ready`, and say, word for word:

   > The spec needs your changes first. New session: `/feature-loop:spec <id>` (it reads them
   > from Evidence), then `/feature-loop:build <id>`, which picks up from here.

   A change that touches nothing the spec states (a spacing, a colour within the design) you
   just make, and list it in Evidence.

With no owner in the conversation (a headless run), do 1, write `First look` with the shots'
paths in Evidence → Build, commit, and stop: the next `/feature-loop:build <id>` picks up from the
owner's answer.

## 3. Verify

1. The gate (`docs/specs/README.md`), its slow mode if the project has one for this kind of
   change, and every command in the spec's Verification plan. Make sure the tests ran in this
   run: the counts include your new tests and the reports are from now. If a build cache replayed
   them, rerun without it (Gradle `--rerun`, `--force`…), and say so in Evidence.
2. Every device, language and theme the project's "done" asks for: install, open the changed
   screens, walk the flow around them. Take the **after shots**, same setup as the before shots,
   and save both sets where the README's Shots setting says (default `docs/shots/<id>/before/` and
   `.../after/`).
3. Compare the screens with the Design section's source.

## 4. Record and hand off

1. In the spec, under `## Evidence` → `### Build`: the date; the commands and their results with
   test counts; scenario → test that proves it; devices, languages and themes checked; where the
   shots are; anything not checked and why; any deviation from the spec and why.
2. Tick the spec's Tasks. Status: `passing`.
3. Commit where the README's Branches setting says, if Loop commits allows (push only if it
   says so); otherwise ask.
4. Report the same evidence in a few lines, and the next step, word for word:

   > New session: `/feature-loop:validate <id>`

`passing` means "ready to validate", not done. Don't open the pull request yet, and don't set
`accepted`: that's the validator's, confirmed by the owner.
