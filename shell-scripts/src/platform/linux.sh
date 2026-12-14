#!/usr/bin/env bash

# Linux-specific paths and aliases live here.
_dotfiles_rgb_dir="$(cd "$SHELL_SCRIPTS_DIR/.." && pwd)/rgb"
if [ -x "$_dotfiles_rgb_dir/rgb-off.sh" ] && command -v openrgb >/dev/null 2>&1; then
  alias rgb-off="'$_dotfiles_rgb_dir/rgb-off.sh'"
  alias rgb-on="'$_dotfiles_rgb_dir/rgb-on.sh'"
  _shell_scripts_loaded "rgb"
fi
unset _dotfiles_rgb_dir
