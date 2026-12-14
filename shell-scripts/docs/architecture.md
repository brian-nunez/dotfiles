# Architecture and Design

## Supported Environments

- macOS ARM64 using Zsh
- Ubuntu Desktop 24 AMD64 using Bash
- Omarchy x86_64 using Bash

## Initialization

`init.sh` is the only entry point. Source it from `~/.zshrc` or `~/.bashrc` (managed by the root `install.sh`):

```bash
source "$HOME/workspace/dotfiles/shell-scripts/init.sh"
```

Modules under `src/` load in a fixed order:

1. `src/platform/` — OS-specific environment (`macos.sh` or `linux.sh`)
2. `src/core/` — Active shell configuration and prompt (`shell.sh` -> `bash.sh` or `zsh.sh`)
3. `src/tools/` — JavaScript, AI, Go, Ruby, Docker, and tmux
4. `src/helpers/` — General functions, search helpers, Git helpers, and aliases
5. `secrets.sh` — Local secrets at `shell-scripts/secrets.sh` when present

Each module calls `_shell_scripts_loaded "<name>"` instead of echoing directly; `init.sh` prints one compact status line at the end (or a multi-line list with `SHELL_SCRIPTS_VERBOSE=1`, or nothing with `SHELL_SCRIPTS_QUIET=1`).

The explicit list prevents helper files, validation scripts, and future files from being sourced accidentally.

## Shell Detection

Shell-specific behavior uses `ZSH_VERSION` and `BASH_VERSION`. The `SHELL` environment variable is not used because it identifies the login shell and may not match the currently running interpreter.

## PATH Handling

`init.sh` provides a temporary idempotent PATH helper. Re-sourcing the configuration does not duplicate entries. Optional, tool-specific directories are only added when they exist; `~/.local/bin` is always available for user-managed executables.

The helper and loop variables are removed after initialization so they do not pollute the interactive shell.

## Startup Performance

- The prompt requests only the current symbolic Git branch.
- Docker completion is initialized at most once per shell session.
- Zsh uses its completion cache through `compinit -C`.
- Homebrew initialization is skipped when its binary directory is already present in PATH.

## Platform Boundaries

Operating-system checks are reserved for paths that truly differ by platform, including Homebrew, macOS Java discovery, application bundles, and Arduino configuration locations.

## Local Secrets

`secrets.sh` is optional, loaded last, and ignored by Git. Its contents and permissions are controlled by the user.
