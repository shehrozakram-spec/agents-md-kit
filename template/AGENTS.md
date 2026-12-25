# AGENTS.md

[One sentence: what this project is and who uses it.]
Read this file before changing anything.

## Stack

- [Framework and version]
- [Database and how the code talks to it]
- [Anything an agent might swap for something else. Say not to.]

## Where things live

| Path | What it's for |
|---|---|
| `[src/lib/db.ts]` | [The only database client. Import it, never make another.] |
| `[src/lib/auth.ts]` | [The only auth setup.] |
| `[src/app/api/]` | [Route handlers. Say what does and doesn't belong here.] |

## Commands

```bash
[npm run dev]        # start the app
[npm run typecheck]  # must pass before you finish
[npm run build]      # must pass before you finish
[npm test]           # must pass before you finish
```

## Rules

1. Secrets stay in `.env`. Never commit, print or log one. Add new variables to `.env.example`.
2. Never trust the browser for prices, permissions or who owns what. Check on the server.
3. Don't add a dependency when something installed already does the job.
4. Don't silence an error to make a check pass. No `any`, no ignored rules, no deleted tests.
5. [The mistake agents keep making in this project. Add a line each time it happens.]

## How to

- **Add a page:** [files to create, in order]
- **Add a database field:** [schema change, migration, types]
- **Add an environment variable:** [where it goes, where it's documented]

## Done means

- The commands above pass.
- You ran the app and used the feature the way a person would, start to finish.
- You checked what happens when it fails: bad input, signed out, empty data.
- You can say what you didn't test.
