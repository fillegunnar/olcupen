# Olcupen monorepo
## Git hooks

A pre-commit hook formats and lints the staged files with [lint-staged](https://github.com/lint-staged/lint-staged) before every commit, and a pre-push hook runs `npm test` before every push. Enable them once per clone:

```sh
npm run hooks:install
```

To skip a hook once, use `git commit --no-verify` or `git push --no-verify`. AI agents may not skip them: `AGENTS.md` says so, and a Claude Code hook in `.claude/settings.json` blocks those commands.
