# Agent instructions

## Code style

- Do not add code comments by default, including in config files. Only add one when asked.

## Git hooks

- Never skip the git hooks: no `--no-verify`, no `git commit -n`, and no changing `core.hooksPath`. Fix what the hook reports. If you can't fix it, stop and ask the user how to proceed.
