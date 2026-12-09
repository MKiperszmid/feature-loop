# The spec file

`docs/specs/<id>.md`. Everything a build session needs and a validator will check, in one file.
Replace the `<…>` notes. Aim for 12 scenarios or fewer; `check` warns past 12 and fails past 20,
which usually means it's two features.

```md
# <What the person can do, as a title>

- Id: `<id>`
- Status: draft
- Branch: `feature/<id>`
- Asked for by: <who, when, in their words if short; or "proposed by the agent from <source>">
- Needs first: <other spec ids, or "nothing">

## Goal

<Two short paragraphs at most. Today the person can't …; after this they can …. Name anything this
feature settles that later features will rely on.>

## Non-goals

- <The neighbouring feature this must not start.>
- <A tempting extra that waits for another spec.>
- <Technical work that stays out: a refactor, a migration, a new library.>

## Decisions

<Product choices made while writing this spec. The build session follows them and doesn't reopen
them. One line each, with who made it and when.>

- **D1. <topic>.** <the choice> (<owner>, <date>)

## Acceptance scenarios

<Each scenario: one starting state with real data, one action, what you can then see. Name the
demo data, seed or fixture it starts from in that scenario itself, not once above them all. Give visible text in every language the project ships.
Cover the normal path, each decision, and the empty and failure states. A value that changes over
time (a version, today's date) is given as of a date, with the source it follows.>

### 1. <normal path>

Given <state, with names and numbers>
When <one action>
Then <what's on screen / returned / stored, with exact text and values>

### 2. <a decision from above>

Given …
When …
Then …

### 3. <empty or failure state>

Given …
When …
Then …

## Design

- UI involved: <yes / no>
- Source: <the existing screen it copies | mocks in <design-dir>/<id>/ from <design skill> | none>
- Screens and states: <each one, and the scenario that covers it>
- Smallest screen: <how it fits>
- Motion, sound, haptics, accessibility: <only what's new>

## Where it lives

- Read before planning: <files and docs, one line each on why>
- Copy this pattern: <the module, screen or endpoint that already does something similar>
- Missing today: <test harness, data, config the build will need>
- Facts checked: <each value a scenario states → where it was confirmed: `file:line`, string key,
  or the command run>

## Technical approach

<Per layer, a few lines: where the rule goes, the data shape, the screen or endpoint, the wiring.
Enough that the build session doesn't have to design anything.>

## Expected file changes

- `<path>`: new / changed: <why>

## Tasks

- [ ] <the failing test for scenario 1>
- [ ] <the smallest next step>
- [ ] Text in every language.
- [ ] Gate, devices, evidence below, status `passing`.

## Verification plan

- Gate: `<the gate command from docs/specs/README.md>`
- Proof per scenario (one line per scenario, even when one test proves several):
  - 1 → <test file and name>
  - 2 → <test file and name>
  - 3 → device check: <what, where, in which language>
- Devices / browsers, languages, themes: <from the project's definition of done>
- Screenshots: <which screens and states, before and after>

## Docs impact

- <doc>: update / not needed: <why>

## Open questions

<Questions only the owner can answer, each with a recommended answer. While any are here, the
status stays `draft`. Delete the section when it's empty.>

## Validator checklist

- [ ] Nothing from Non-goals.
- [ ] Every scenario proven by its test or device check.
- [ ] Tests assert the scenarios' values; none weakened.
- [ ] Text present in every language.
- [ ] Screens match the Design source everywhere the project checks.
- [ ] <one check only this feature needs>

## Evidence

### Build

<Written by the build session: the First look and the owner's answer, commands and results with
counts, scenario → test, what was seen on which device and language, screenshots, anything not
checked or done differently.>

### Validation

<Written by the validator: verdict, what it reran and saw, findings, what it didn't rerun.>
```
