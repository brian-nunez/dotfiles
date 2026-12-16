#!/usr/bin/env bash

if [ -n "${TMUX:-}" ] && [ -r "$HOME/.config/tmux/tmux.conf" ]; then
  tmux source-file "$HOME/.config/tmux/tmux.conf"
  _shell_scripts_loaded "tmux"
fi
