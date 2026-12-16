#!/usr/bin/env bash

# Resolve this file's directory so init.sh can be sourced from any location.
if [ -n "${ZSH_VERSION:-}" ]; then
  eval 'SHELL_SCRIPTS_DIR=${${(%):-%x}:A:h}'
else
  SHELL_SCRIPTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
fi

_SHELL_SCRIPTS_SHELL=""
_SHELL_SCRIPTS_LOADED=""

_shell_scripts_prepend_path() {
  [ -n "$1" ] || return 0

  case ":$PATH:" in
    *":$1:"*) ;;
    *) PATH="$1${PATH:+:$PATH}" ;;
  esac

  export PATH
}

_shell_scripts_loaded() {
  _SHELL_SCRIPTS_LOADED="${_SHELL_SCRIPTS_LOADED:+${_SHELL_SCRIPTS_LOADED}
}$1"
}

_shell_scripts_render_ui() {
  [ "${SHELL_SCRIPTS_QUIET:-0}" = 1 ] && return 0

  local c_reset="" c_bold="" c_dim="" c_green="" c_cyan=""
  local mod line=""

  if [ -t 1 ] && [ -z "${NO_COLOR:-}" ]; then
    c_reset=$'\033[0m'
    c_bold=$'\033[1m'
    c_dim=$'\033[2m'
    c_green=$'\033[32m'
    c_cyan=$'\033[36m'
  fi

  if [ "${SHELL_SCRIPTS_VERBOSE:-0}" = 1 ]; then
    printf '%s%s✓%s %sshell%s %s(%s)%s\n' \
      "$c_bold" "$c_green" "$c_reset" "$c_bold" "$c_reset" \
      "$c_cyan" "${_SHELL_SCRIPTS_SHELL:-unknown}" "$c_reset"
    if [ -n "$_SHELL_SCRIPTS_LOADED" ]; then
      while IFS= read -r mod; do
        [ -n "$mod" ] && printf '  %s·%s %s\n' "$c_dim" "$c_reset" "$mod"
      done <<EOF
$_SHELL_SCRIPTS_LOADED
EOF
    fi
    return 0
  fi

  if [ -n "$_SHELL_SCRIPTS_LOADED" ]; then
    while IFS= read -r mod; do
      [ -n "$mod" ] && line="${line:+${line} ${c_dim}·${c_reset} }${mod}"
    done <<EOF
$_SHELL_SCRIPTS_LOADED
EOF
  fi

  if [ -n "$line" ]; then
    printf '%s%s✓%s %sshell%s %s(%s)%s %s·%s %s\n' \
      "$c_bold" "$c_green" "$c_reset" "$c_bold" "$c_reset" \
      "$c_cyan" "${_SHELL_SCRIPTS_SHELL:-unknown}" "$c_reset" \
      "$c_dim" "$c_reset" "$line"
  else
    printf '%s%s✓%s %sshell%s %s(%s)%s\n' \
      "$c_bold" "$c_green" "$c_reset" "$c_bold" "$c_reset" \
      "$c_cyan" "${_SHELL_SCRIPTS_SHELL:-unknown}" "$c_reset"
  fi
}

# 1. Platform environment (runs first so Homebrew PATH is ready for tools)
case "$(uname -s)" in
  Darwin)
    [ -f "$SHELL_SCRIPTS_DIR/src/platform/macos.sh" ] && . "$SHELL_SCRIPTS_DIR/src/platform/macos.sh"
    ;;
  Linux)
    [ -f "$SHELL_SCRIPTS_DIR/src/platform/linux.sh" ] && . "$SHELL_SCRIPTS_DIR/src/platform/linux.sh"
    ;;
esac

# 2. Core shell, tools, and helpers in explicit order
for shell_scripts_module in \
  src/core/shell.sh \
  src/tools/javascript.sh \
  src/tools/ai.sh \
  src/tools/go.sh \
  src/tools/ruby.sh \
  src/tools/docker.sh \
  src/tools/tmux.sh \
  src/helpers/functions.sh \
  src/helpers/search.sh \
  src/helpers/git.sh \
  src/helpers/alias.sh
do
  shell_scripts_file="$SHELL_SCRIPTS_DIR/$shell_scripts_module"
  [ -f "$shell_scripts_file" ] && . "$shell_scripts_file"
done

# 3. Local secrets (gitignored, stays at shell-scripts/secrets.sh)
if [ -f "$SHELL_SCRIPTS_DIR/secrets.sh" ]; then
  . "$SHELL_SCRIPTS_DIR/secrets.sh"
  _shell_scripts_loaded "secrets"
fi

_shell_scripts_render_ui

unset shell_scripts_file shell_scripts_module SHELL_SCRIPTS_DIR
unset _SHELL_SCRIPTS_SHELL _SHELL_SCRIPTS_LOADED
unset -f _shell_scripts_prepend_path _shell_scripts_loaded _shell_scripts_render_ui 2>/dev/null || true
