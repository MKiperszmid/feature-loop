# Judging a built feature

The build session marked the feature `passing`. Read that as "the builder thinks it's done", and
find out for yourself.

## Ten questions

Answer each from something you ran, opened or read, never from the Build evidence alone.

1. **Does it do what the scenarios say?** Each one, with its numbers and words.
2. **Did the checks really run?** You reran the gate and the spec's commands, and got what Build
   says.
3. **Are the tests honest?** One per scenario, asserting the scenario's own values. Nothing
   skipped, deleted or loosened, including tests that existed before this branch.
4. **Was it seen where it must be?** Every device, browser, language and theme the project's
   definition of done lists. Installed and opened, not just built.
5. **Does it match the design?** Same screens, states and copy as the spec's Design source,
   nothing cut or overflowing on the smallest screen.
6. **Did it stay in scope?** Nothing from Non-goals, no neighbouring feature, no unrelated rewrite.
7. **Are the project's own rules kept?** Whatever its docs demand (string files, layers,
   migrations, naming).
8. **Is it safe?** `security-checklist.md`, on the diff only.
9. **Did lasting knowledge land in the repo?** The docs the spec named were updated, and none now
   contradict the code.
10. **Can someone pick it up tomorrow?** The spec's status and Evidence are true as written.

## How bad is it

- **Blocker:** losing data, a security hole, an app or service that won't build or start, or the
  feature solves the wrong problem.
- **Major:** a scenario fails, a required check never ran, a project rule is broken, a test was
  weakened.
- **Minor:** something the next session will trip on: a stale doc, an untested edge state.
- **Nit:** naming, polish.

`accept` when there is no blocker or major. Minors and nits go in the report as follow-ups.
`revise` for majors (or blockers) that a build session can fix. `block` when you can't judge it
or the approach has to change.

## Writing a finding

```md
### <what's wrong, in a few words>

- Level: Blocker | Major | Minor | Nit
- Seen in: <file and line, command output, screenshot, scenario number>
- Effect: <what goes wrong for the person or the next session>
- Fix: <the result needed, then the steps>
- Prove it: <the command or device check that shows it's fixed>
```

## The Repair Brief (for revise)

The person pastes this into a new build session without editing it, so it has to stand alone:

```md
## Repair Brief: <id>

Fix:
1. <specific step: the file, the change, the value>
2. <specific step>

Leave alone:
- <what must not change>

Prove it:
- <command>
- <device or browser check>

Then: update the spec's Evidence → Build; the status stays `passing`.
```

"In `strings/de.json`, shorten `checkout_cta` to 'Kaufen' so it fits one line at 375 px" is a
step. "Fix the German layout" is not.
