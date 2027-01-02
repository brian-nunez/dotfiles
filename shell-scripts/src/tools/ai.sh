#!/usr/bin/env bash

export GEMINI_SANDBOX=true
if [ -d "$HOME/.lmstudio/bin" ]; then
  _shell_scripts_prepend_path "$HOME/.lmstudio/bin"
fi

_dotfiles_llama_dir="$(cd "$SHELL_SCRIPTS_DIR/.." && pwd)/llama"
if [ -x "$_dotfiles_llama_dir/llama-start.sh" ] && [ -x "$_dotfiles_llama_dir/llama-stop.sh" ] && command -v llama-server >/dev/null 2>&1; then
  alias llama-start="'$_dotfiles_llama_dir/llama-start.sh'"
  alias llama-stop="'$_dotfiles_llama_dir/llama-stop.sh'"
  _shell_scripts_loaded "llama"
fi
unset _dotfiles_llama_dir

_dotfiles_hermes_dir="$(cd "$SHELL_SCRIPTS_DIR/.." && pwd)/hermes"
if [ -x "$_dotfiles_hermes_dir/hermes-start.sh" ] && [ -x "$_dotfiles_hermes_dir/hermes-stop.sh" ] && command -v hermes >/dev/null 2>&1; then
  alias hermes-start="'$_dotfiles_hermes_dir/hermes-start.sh'"
  alias hermes-stop="'$_dotfiles_hermes_dir/hermes-stop.sh'"
  _shell_scripts_loaded "hermes"
fi
unset _dotfiles_hermes_dir

_shell_scripts_loaded "ai"
