# Security, for this diff

Look only at what the branch changed and the code it calls. For each new way data gets in or out,
follow it: where it comes from, what checks it, where it ends up. A risk this feature can't reach
is a note, not a finding.

## Ask of the diff

**Keys and config**
- Does any key, token, password, signing file or private URL appear in code, tests, fixtures,
  logs, screenshots or docs?

**Who can do it**
- If the feature is behind sign-in, a role or ownership, is that enforced where the person can't
  skip it (the server, not the button)? Is there a test for someone who shouldn't get in?

**What comes in**
- Is outside input (forms, API bodies, deep links, query strings, imported files) checked where it
  enters? Are queries parameterized, rendered text escaped, file paths and URLs validated?

**What goes out**
- Does the feature send, show or log more than it needs? Look at responses, error messages,
  analytics, crash reports and anything shared as an image or link.

**Other services**
- Do credentials stay off the client? Are webhooks verified, and are timeouts and retries
  bounded? Does a failure say what happened without leaking internals?

**New dependencies**
- Is each one needed, maintained and pinned, with the lockfile matching?

**Device permissions** (mobile)
- Is each new permission asked at the moment it's needed, explained in every language, and does
  the app still work when it's refused?

**Stored data**
- Do migrations keep existing data? Does anything destructive ask first?

## Reporting

Use the finding format in `rubric.md`, and add: how someone would reach the problem, what they'd
get, and the check that's missing. An exploitable blocker or major means `revise` or `block`.
Nothing found: say "No security findings in this diff" and what you looked at.
