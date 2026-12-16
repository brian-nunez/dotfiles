---
name: shell-add-tool
description: Add or update tools, aliases, environment variables, and dependency checks in this cross-platform shell configuration. Use for new shell commands, developer tools, or environment setup.
---

# Add a Shell Tool

## Supported Systems

- macOS ARM64 with Zsh
- Ubuntu Desktop 24 AMD64 with Bash
- Omarchy x86_64 with Bash

## Inspect First

- Read `shell-scripts/init.sh`, the related module under `shell-scripts/src/`, `shell-scripts/validate.sh`, and the relevant documentation.
- Preserve existing user-facing aliases, functions, prompts, and integrations unless the request explicitly replaces them.
- Confirm the exact executable, version requirement, package name, and installation command locally. Do not guess package names.

## Implementation Rules

- Place modules in the matching subdirectory under `shell-scripts/src/`:
  - `src/core/` — shell prompt and core PATH setup
  - `src/platform/` — OS-specific paths and app aliases (`macos.sh`, `linux.sh`)
  - `src/tools/` — language runtimes and developer tools
  - `src/helpers/` — interactive helpers, search, Git, and aliases
- Source each module explicitly from `shell-scripts/init.sh` in dependency order: platform environment, core shell, tools, helpers, then `shell-scripts/secrets.sh`.
- Call `_shell_scripts_loaded "<name>"` when a module activates so the startup UI reflects what loaded. Do not `echo` directly from individual modules.
- Detect the active shell with `${ZSH_VERSION:-}` or `${BASH_VERSION:-}`. Never infer it from the operating system or `$SHELL`.
- Use `_shell_scripts_prepend_path` for PATH additions so repeated sourcing remains idempotent.
- Add optional tool-specific directories only when they exist.
- Quote all path and argument expansions.
- Keep temporary initialization variables private by unsetting them before returning control to the user.
- Guard aliases, completion generation, `eval`, and external commands when their dependency may be absent.
- Do not perform network requests, installations, or expensive command generation during shell startup.
- Initialize completion systems at most once per shell session and use available caches.
- Keep prompt functions fast; avoid enumerating repositories, branches, or files on every prompt render.

## Security Rules

- Never place credentials, tokens, private keys, or passwords in tracked files.
- Never print secret values during initialization or validation.
- Keep machine-local secret files (`shell-scripts/secrets.sh`) ignored by Git.
- Do not broaden environment-variable exposure or file permissions without explicit approval.

## Dependency Validation

- Add every required executable to `shell-scripts/validate.sh` for all supported platforms, gated by `profiles/*.sh` flags when optional per profile.
- Provide exact macOS, Ubuntu 24, and Omarchy installation commands.
- Validation must be read-only; installation commands are printed, never executed.

## Verification

- Run `bash -n` and `zsh -n` for every shell script.
- Source `shell-scripts/init.sh` in isolated Bash and Zsh processes.
- Source it twice and confirm PATH entries are not duplicated.
- Run `./shell-scripts/validate.sh` and verify its exit status.
