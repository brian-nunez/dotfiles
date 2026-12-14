#!/usr/bin/env bash

if [ -n "${ZSH_VERSION:-}" ]; then
  alias s='source "$HOME/.zshrc"'
elif [ -n "${BASH_VERSION:-}" ]; then
  alias s='source "$HOME/.bashrc"'
fi

alias vim='nvim'

_shell_scripts_loaded "aliases"
