# Olcupen monorepo
## Git hooks

A pre-push hook runs `npm run lint` and `npm test` before every push. Enable it once per clone:

```sh
npm run hooks:install
```

To skip the hook for a single push, use `git push --no-verify`.
