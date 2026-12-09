# Setting a project up for the feature loop

The loop's skills are generic. Each project gives them three things: a settings file, a gate
command, and a definition of done. Setup writes only what this page lists, and each file only
after the owner has seen it.

## 1. `docs/specs/README.md`

Draft it from what the project already says (its `CLAUDE.md`/`AGENTS.md`, `docs/DEVELOPING.md`,
`package.json`, Gradle tasks, `DESIGN.md`). Ask the owner only for what you can't find.

```md
# Feature specs

One file per feature: the contract, its status and its evidence. The loop, each step in a new
session:

1. `/feature-loop:spec <id>`: writes `<id>.md` and runs `/feature-loop:check` until it passes. Status `ready`.
2. `/feature-loop:build <id>`: plan, then build what the spec says. Status `passing`.
3. `/feature-loop:validate <id>`: checks it against the spec, without trusting the build session.
   `accept`, confirmed by the owner: status `accepted`. `revise`: its repair brief goes to a new
   `/feature-loop:build` session.

`grep -H "^- Status" docs/specs/*.md` lists where each feature is.

## Settings

- Gate: `<command that runs the checks that finish on their own and fail on errors>`
- Done means: <where the project defines it, e.g. "CLAUDE.md, Done means" or "DEVELOPING.md §1–4">
- Devices / browsers: <the ones every visible change is checked on, or "none (CLI)">
- Device rules: <what must never happen on them, e.g. "shared with another project: check ours is
  in front", "never the owner's phone", "never uninstall or wipe without asking", or "none">
- Demo data: <how to start the app in a known state (seed, fixture, demo flag) and the names of
  the states, or "none">
- Languages: <every language the product ships, with where its text lives>
- Themes: <e.g. light and dark, or "one">
- Design skill: <the skill that designs screens here (app-designer, web-designer, impeccable…), or
  "none">
- Design source: <where the current design lives>; new mocks go in `<design-dir>/<id>/`. If the
  source is outside the repo, the spec copies the mocks it needs into `<design-dir>/<id>/`.
- Shots: <where screenshots go, default `docs/shots/<id>/` with `before/`, `after/` and
  `validation/`>
- Docs language: <the language specs are written in>
- Branches: <"`feature/<id>` from `<main>`, merged by pull request" | "on `<main>`, no pull
  request">
- Loop commits: <"yes, and pushes" | "yes, no push" | "ask first">
- First look: <how the build shows the owner the normal path before finishing: "screenshots"
  (default), "a build on the owner's device with <command>", a preview URL… or "no" to build
  straight through>
- Pull request: <"yes, as <doc> says" | "no">
```

## 2. The gate

A script at a stable path (`tools/check.sh`, `init.sh`, `pnpm check`) that:

- runs the checks that end on their own: build or type check, lint, unit tests, and whatever
  cheap rule the project keeps by hand (for example every string in every language);
- exits non-zero on the first failure and says what failed;
- never starts a dev server, an emulator or anything that keeps running;
- really runs the tests every time: a build cache that replays an earlier run (Gradle, Turborepo,
  Nx…) must be bypassed for the test tasks, and test counts come from this run's reports, never
  from reports an earlier run left behind;
- has a slower mode for what's too long for every run (UI suites), if the project has them.

If the project already has one, use it.

## 3. The instruction file

With the owner's OK, add one line to the project's instruction file (`CLAUDE.md`, `AGENTS.md`, or
both if the project keeps them as copies), under how features are built:

```md
- Features go through the loop in `docs/specs/README.md`: spec, build and validation in
  separate sessions.
```

## 4. Commit the setup on its own

Run the gate once and see it pass. Then commit the setup files by themselves ("Feature loop
setup"), following the Branches and Loop commits settings you just wrote, before the first spec.
