# Feature Loop

Four Claude Code skills that take one feature through three separate sessions: one writes the
contract, one builds it, and one validates it without trusting the session before. Works for
mobile apps, backends and websites.

| Skill | What it does |
|---|---|
| `/feature-loop:spec` | Writes `docs/specs/<id>.md`: asks you the product decisions, writes scenarios with concrete data, and runs your design skill when the feature changes a screen. Ends at `ready`. |
| `/feature-loop:check` | Checks that every scenario can be verified. `spec` runs it for you. |
| `/feature-loop:build` | In a new session: plan, tests first, nothing outside the spec. Records the evidence and ends at `passing`. |
| `/feature-loop:validate` | In another new session: reruns everything and returns `accept`, `revise` (with repair steps) or `block`. With your OK: `accepted` and the pull request. |

## Install

In Claude Code:

```
/plugin marketplace add MKiperszmid/feature-loop
/plugin install feature-loop@feature-loop
```

Update later from `/plugin` → Installed → Update now, then run `/reload-plugins` or start a new
session: a session that was already open keeps using the skills it loaded when it started. `check`
needs Node 18 or later.

### Codex, Cursor, OpenCode and other agents

The skills use the open `SKILL.md` format, so any agent that reads skills can use them. Install
with the [skills CLI](https://github.com/vercel-labs/skills):

```
npx skills add MKiperszmid/feature-loop          # this project
npx skills add MKiperszmid/feature-loop -g       # every project
npx skills add MKiperszmid/feature-loop -a codex # one agent only
```

There the skills are called `spec`, `check`, `build` and `validate`, the way your agent calls
skills (in Codex: `$spec`, `$build`…). Each step still goes in a new session. After updating
the skills, start a new session so the agent reads the new files.

## Use

```
# session 1
/feature-loop:spec my-feature       Describe the feature, answer the questions.
                                    Ends at ready, committed and pushed on feature/my-feature.

# session 2 (new: /clear or another terminal), in plan mode
/feature-loop:build my-feature      Approve the plan. Once the normal path works it stops for
                                    your first look: "go on", or your changes (they go back
                                    through spec). Ends at passing.

# session 3 (new)
/feature-loop:validate my-feature
    accept → "Confirmed. Mark it accepted and open the PR."
    revise → paste the Repair Brief into a new /feature-loop:build session, then validate again
```

The first time in a project, `spec` drafts `docs/specs/README.md` from your `CLAUDE.md` or
`AGENTS.md` and your build, and shows it to you. That file holds what's specific to your project:
the command that runs the checks, the devices or browsers, the languages, the design skill
(`app-designer`, `web-designer`, `impeccable` or `none`) and the branch rules. Review it once.

`grep -H "^- Status" docs/specs/*.md` shows where each feature is.

Not sure yet what you want? Tell `spec` so: it offers a spike first, real code on a throwaway
branch to iterate on with you, and writes the spec from what you learned. And when the fixes pile
up, it proposes starting over with a new spec rather than patching the old one.
