---
name: spec
description: >
  Plan one feature as a written contract before any code: goal, non-goals, the owner's product
  decisions, Given/When/Then scenarios with concrete data, the design (through the project's
  design skill when the feature changes UI), files, tasks, verification and a validator checklist,
  in docs/specs/<id>.md. Runs /feature-loop:check on it until it passes. Step 1 of the feature loop
  (feature-loop:spec → feature-loop:build → feature-loop:validate, each in a new session). Use when the person
  says "spec this", "plan the feature", "feature-loop:spec", "write the spec for X", "new feature X",
  or wants work prepared for another session to implement. Also sets a project up for the loop.
argument-hint: "<feature-id or one-line description>"
---

# Feature spec

Skill names: in Claude Code (plugin) they are `/feature-loop:spec`, `/feature-loop:check`,
`/feature-loop:build` and `/feature-loop:validate`. Installed in another agent with `npx skills`
they are `spec`, `check`, `build` and `validate`, called the way that agent calls skills (in
Codex, `$check`). Where this file names one, use the form your agent knows.

Turn one feature into a contract that a fresh session can implement without asking anything, and
that another fresh session can judge. No application code here.

The loop this belongs to, each step in its own session (the next one never sees this chat):

```
/feature-loop:spec      draft → ready   (runs /feature-loop:check until it passes)
/feature-loop:build     ready → passing
/feature-loop:validate  passing → accepted (with the owner’s OK)
```

## Hard rules

- One feature per run, small enough for one build session. Two new screens, two new kinds of
  stored data, or more than ~12 scenarios: say how you would split it and ask, rather than writing
  a vague spec. (`check` warns past 12 scenarios and fails past 20.)
- Don't touch application code. Write `docs/specs/<id>.md`, and design files when §3 calls for
  them. The exceptions: the one-time project setup in §0, which writes what
  `references/project-setup.md` lists, and a spike in §1.1, on a branch that's never merged.
- Product decisions are the owner's. Ask them, one question at a time, each with your
  recommended answer and why. Never fill a product gap with a guess and move on. With no owner in
  the conversation (a headless run), write each question with your recommendation under Open
  questions and leave the spec at `draft`.
- Write what you inspected. Don't claim a file you didn't open.

## 0. The project's settings

Read `docs/specs/README.md`. It says the gate command, where "done" is defined (devices,
languages, themes, demo data, device rules), the design skill, the docs language, the branch and
commit rules. If it's missing, set the project up first, as its own step: follow
`references/project-setup.md`, show the owner each file before writing it, see the gate pass, and
commit the setup by itself. Then start the spec.

Then read the project's instruction file (`CLAUDE.md` or `AGENTS.md`) and whatever it says to
read before a feature (for example `docs/DEVELOPING.md`, `docs/PLAN.md`, `DESIGN.md`).

## 1. Pick the feature

- An id or description in the arguments: use it. The id is kebab-case and becomes the file name.
- Nothing: list the specs and their status (`grep -H "^- Status" docs/specs/*.md`), and the open
  items in the project's plan. Suggest the first that's ready to start; ask which one. If the plan
  has nothing buildable, offer two or three gaps you find in §2's research and ask.
- A spec for it exists: continue it. Status `passing` or `accepted`: stop and say so.
- Its Evidence → Build has `Blocked: spec`, or a `First look` with the owner's changes: the build
  stopped on it. Go to §8.

## 1.1 When the owner doesn't know yet

A spec only helps once the owner knows what they want. If they can't answer the core questions
("I'll know when I see it"), or the feature is new ground (a new kind of screen, a new product),
offer to explore first instead of writing a spec on guesses:

1. A spike on its own branch, `spike/<id>` from the main branch: the shortest path to something
   the owner can touch in the real product. Running code, no tests, no evidence, no polish.
2. Iterate on it with the owner, as many rounds as it takes. Keep a list of what they decide as
   they go.
3. When they say "that's it": write the spec from what was learned, starting at §2. The decisions
   become its Decisions; the spike is a source for Where it lives, never code to merge.
   `/feature-loop:build` starts from the main branch.

The spike branch is thrown away once the feature is `accepted`.

## 2. Research the repo

Find where the feature lives and how similar things are done: modules, screens, data, tests,
strings, the test types the project's docs require for this kind of change, and the commands
that check them. Read the decisions in the project's plan that touch this feature. Note what's
missing (no test harness for that layer, no design for that state...).

## 3. Design (only when the feature changes what someone sees)

Decide which case it is, and write it in the spec's Design section:

- **No UI.** Say so. Skip the rest.
- **Existing patterns cover it:** only text changes, or an exact copy of an element that already
  exists (another row in a list that has rows). Name the element and the screen it copies.
- **Anything else on screen** (a new element, a new state, a new screen): run the design skill
  named in `docs/specs/README.md`, scoped to this feature's screens and states, unless the owner
  says the existing patterns are enough. Save what it makes
  under the design folder the README names (`<design-dir>/<id>/`). Then iterate with the owner
  until it feels right: they pick, combine or change; make the next round; repeat. Only then
  write the scenarios. If the README says `Design skill: none`, ask the owner whether
  they want a mock or the existing patterns are enough.

When what's being decided is a flow rather than a screen (several steps, a choice the person
only feels by tapping through), ask the design skill for an interactive HTML prototype that
covers the core flow with real data, and iterate on it the same way: the owner clicks through it
like the real thing and says what's off.

The scenarios then describe the chosen design: which screen, which state, the exact copy in every
language the project ships, and that it fits the smallest screen the project checks.

## 4. Write the spec

`docs/specs/<id>.md`, from `references/spec-template.md`, in the docs language the README names.
What makes it a contract:

- **Scenarios a stranger can check.** Each one: a starting state with real data, one action, a
  result you can see (text on screen, a value, a file, a saved row), with numbers and exact copy.
  "Shows the right weight" is not a scenario; "Shows `142.5 kg`" is. Cover the happy path, each
  rule from the project's decisions that this feature touches, and the error and empty states.
- **Decisions.** Every product decision the owner made for this feature, with the date. The
  implementer must not reopen them.
- **Non-goals** that name the neighbouring features this one must not start.
- **Verification** that maps each scenario to the test that will prove it (unit, database, UI)
  or, where the project can't automate it, to a device check, and the exact commands.

- **Values that change** (the app version, today's date): state the value as of a date, name the
  source it comes from, and make the test read that source.
- **Open questions** that only the owner can answer go in their own section; while it has any,
  the spec stays `draft`.

Status starts at `draft`.

## 5. Check the facts

The reviewer in §6 judges wording, not truth: it never sees the code. So before it runs, prove
every concrete value in the scenarios from the repo, not from memory:

- Text on screen: copy it from the string files (name the key), in every language. New text is
  marked as new.
- Demo, seed or fixture data: read where it's created, or run the app on it, and count what the
  scenario counts (rows, weeks, totals, dates).
- Existing behaviour a scenario relies on: read the code that does it, or run it.

List them in "Where it lives" → Facts checked, one line each: the value, then its source
(`file:line`, string key, or the command you ran). A value you can't confirm is a question for
the owner or a placeholder, never a guess.

## 6. Check it

Run `/feature-loop:check docs/specs/<id>.md` (the check skill). For each flagged scenario or gap:
if a Decision already answers it, the scenario just needs rewriting, so rewrite it. Otherwise ask
the owner the product question behind it (one at a time, with a recommendation), update the spec,
and run it again. Repeat until it says `accept`. Suggestions don't block.

On `accept`, set `Status: ready`.

## 7. Hand off

- Commit the spec and any design files where the README's Branches setting says, if its Loop
  commits setting allows (push only if it says so); otherwise ask.
- Report: the spec path, the feature-loop:check result, the decisions the owner made, the risks, and the
  next step, word for word:

  > New session: `/feature-loop:build <id>`

## 8. When the build stops on the spec, or the owner changes it

`/feature-loop:build` stops when the spec is wrong and writes `Blocked: spec` in Evidence → Build,
with each wrong line and what's actually true, or when the owner asks for changes at its
`First look`. The owner may also change a decision after the build or the validation (before
accepting). Either way, in this fix mode:

1. Confirm each claim yourself (§5). If one turns out to be a product question, ask the owner.
2. Change the facts. A fix that would change a Decision is the owner's call: ask first, and
   record the new decision with its date.
3. Run `/feature-loop:check` again until it accepts.
4. Under Evidence, add `### Spec fix (<date>)`: what was wrong or what the owner changed, what it
   is now, which decisions changed. Leave the earlier notes as they are. Status: `ready` (also when
   it was `passing`: the build adds the change, the validator checks it again).
5. Commit as in §7, then say, word for word:

   > Spec fixed. In the build session (or a new one): `/feature-loop:build <id>`, which picks up
   > from its Evidence.

**Start over instead** when patching has stopped paying: this fix changes the Goal or a core
Decision, or rewrites more than half the scenarios, or it's the third spec fix. Say so, and
propose a new spec written from what was learned (the decisions so far, what the build showed),
with the branch thrown away (kept only as a reference until the new build passes). The owner
decides; if they choose to keep patching, carry on above.

## What not to do

- Don't write specs for several features in one go.
- Don't put rules only in Technical approach. If nobody checks a rule from outside, it isn't in
  the contract: give it a scenario.
- Don't let the design skill redesign screens outside this feature.
