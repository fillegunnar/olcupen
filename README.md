# Olcupen monorepo
## Git hooks

A pre-commit hook runs `npm run lint` before every commit, and a pre-push hook runs `npm test` before every push. Enable them once per clone:

```sh
npm run hooks:install
```

To skip a hook once, use `git commit --no-verify` or `git push --no-verify`.
