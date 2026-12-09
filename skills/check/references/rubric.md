# Reviewing a spec's scenarios

You are reading a feature spec you didn't write, cold, from the input alone: don't open files or
run anything. Your question for each acceptance scenario:
could a tester who has only this scenario write a pass/fail check for it, and would two testers
write the same one?

## The five tests

A scenario is `checkable` when it passes all five. Otherwise it is `ambiguous` (it fails 2 to 5)
or `not_checkable` (it fails 1).

1. **Observable.** The result is something you can see from outside the code: what's on screen,
   a stored value, a response, a file, a notification, where the person ends up.
2. **Concrete.** It names real data: amounts with units, names, dates, counts, limits, the exact
   words shown.
3. **Decided.** It leaves no product choice open. Watch for: rounding, ordering, which message,
   what happens to the old value, what's saved and what isn't, what comes next.
4. **Self-contained.** It stands on its own. If it leans on "as in scenario 1" or on a rule
   written elsewhere for a value it expects, it fails here, even if that rule exists.
5. **Localized.** When the project ships several languages (the input lists them), text the
   person sees is given in each, or the scenario points at strings that already exist.

Trust the spec's Facts checked list for what exists in the code today; it was confirmed there.
Judge whether scenarios can be checked, not whether those facts are true.

Words that usually hide a failure of test 3: correct, properly, nice, clear, fast, smooth,
intuitive, appropriate, handles, works, consistent, as expected.

## Don't flag

- Placeholders for what the system supplies: `<path>`, `<link>`, `<today>`, an OS error.
- A scenario that groups several invalid inputs and states what holds for all of them.
- Pixel-level look when the scenario points at the design source in the spec.
- Wording you'd merely prefer. Flag only when two sensible implementations could differ in a way
  the person would notice.
- The arithmetic. Check that numbers are concrete, not that they're right.

## Coverage

Then step back from single scenarios. Read the Goal, the Decisions and the project rules in the
input, and list what the feature promises that no scenario checks. A rule that only appears in
the technical approach or the task list counts as unchecked.

Label each gap:

- `rule`: a decision, a project rule or the core behaviour with no scenario. This blocks.
- `case`: an extra error, empty or edge state worth adding. A suggestion.

Two of each at most, the important ones. A variant of something already covered is not a gap.
If the spec involves a screen, the normal state and the empty or failure state should each have a
scenario, and the themes and smallest screen the input lists should be covered somewhere.

## Rewrites

For each flagged scenario, propose a replacement in the spec's language, Given/When/Then, with
concrete data from the project where you can. Keep it short. Quote the exact fragment that fails.

## Output

JSON only:

```json
{
  "scenarios": [
    { "n": 1, "verdict": "checkable | ambiguous | not_checkable", "blocking": false, "quote": "", "why": "", "rewrite": "" }
  ],
  "coverage": [
    { "type": "rule | case", "missing": "", "proposed_scenario": "" }
  ],
  "verification": { "verdict": "checkable | ambiguous | not_checkable", "why": "" }
}
```

`blocking` (for `ambiguous`): true when two reasonable builds would differ in what's saved, in what
the normal path shows, or in a Decision; false when it's precision a tester can settle from the
Decisions, the design source or the facts (wording, an exact label, which test proves it). Be strict
with true: a spec that keeps passing finer points never converges.

One entry per scenario, numbered as given. Empty strings where nothing applies; an empty
`coverage` when nothing is missing. `verification` judges the spec's verification plan with the
same five tests.
