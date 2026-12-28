# AGENTS.md Kit

Tell your coding agent where things live, what not to touch and what "done" means. Then catch the rules file when it
goes stale. Works with Claude Code, Codex, Cursor and anything else that reads a rules file.

![AGENTS.md Kit: a template and a checker](docs/cover.png)

- **[`template/AGENTS.md`](template/AGENTS.md):** a fill-in template for your stack, layout, commands, rules and definition of done
- **[`template/CLAUDE.md`](template/CLAUDE.md)** and a **[Cursor rule](template/.cursor/rules/project.mdc):** both point to that one file, so your rules never disagree
- **[`check.mjs`](check.mjs):** checks `AGENTS.md` against your actual project. Node 18+, no dependencies, only reads files

## Set it up

```bash
git clone https://github.com/shehrozakram-spec/agents-md-kit
cp -R agents-md-kit/template/. your-project/
```

`cp` replaces files with the same name. If you already have an `AGENTS.md`, `CLAUDE.md` or Cursor rule, merge by hand.

Fill in the `[brackets]`, or ask your agent: *"Fill in AGENTS.md from this codebase. Only write what you can see in the
files, and list what you weren't sure about."* Then check it:

```bash
node agents-md-kit/check.mjs your-project
```

```text
line 2: path doesn't exist: src/gone.ts
line 5: script "lint" isn't in package.json
line 6: script "test" isn't in package.json

3 to fix
```

It also reports leftover placeholders, a missing "done" section and files over 200 lines.

## Run it in CI

Copy `check.mjs` into your project, for example to `scripts/check-agents-md.mjs`, and add a step:

```yaml
- run: node scripts/check-agents-md.mjs
```

It exits with 0 when the file is right, 1 when something needs fixing and 2 when there's no `AGENTS.md`.

## Why "done" gets its own section

An agent built a Next.js starter for us with "type check and build pass" as its definition of done. Both passed. Nobody
could sign in, because the session code read a value that Auth.js doesn't provide with JWT sessions.
Here's [the bug, the fix and a test that catches it](docs/authjs-session-null-jwt.md).

Agents are good at meeting the definition you give them. So the template asks for more than a green build:

> You ran the app and used the feature the way a person would, start to finish.

## Contributing

Found a false alarm, or a stale rule it misses? Open an issue with the line from your `AGENTS.md`. Tests: `npm test`.

## More from Shipwright Labs

- [Agent-Ready SaaS Starter](https://idirftyou.gumroad.com/l/agent-ready-saas-starter): Next.js, Auth.js and Stripe, already set up this way
- [All our tools for building with AI agents](https://idirftyou.gumroad.com)

These are paid. This kit is free, and stays free under the [MIT license](LICENSE).
