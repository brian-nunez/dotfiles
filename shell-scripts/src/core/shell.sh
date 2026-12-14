#!/usr/bin/env bash

if [ -n "${ZSH_VERSION:-}" ]; then
  [ -f "$SHELL_SCRIPTS_DIR/src/core/zsh.sh" ] && . "$SHELL_SCRIPTS_DIR/src/core/zsh.sh"
elif [ -n "${BASH_VERSION:-}" ]; then
  [ -f "$SHELL_SCRIPTS_DIR/src/core/bash.sh" ] && . "$SHELL_SCRIPTS_DIR/src/core/bash.sh"
fi
