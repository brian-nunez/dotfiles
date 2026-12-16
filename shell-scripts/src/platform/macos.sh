#!/usr/bin/env bash

# Homebrew
if [ -x "/opt/homebrew/bin/brew" ]; then
  case ":$PATH:" in
    *:/opt/homebrew/bin:*) ;;
    *) eval "$(/opt/homebrew/bin/brew shellenv)" ;;
  esac
  _shell_scripts_loaded "brew"
fi

# Java 21
if [ -x "/usr/libexec/java_home" ]; then
  java_home=$(/usr/libexec/java_home -v 21 2>/dev/null) || java_home=''
  if [ -n "$java_home" ]; then
    export JAVA_HOME="$java_home"
    _shell_scripts_loaded "java"
  fi
  unset java_home
fi

[ -d "/opt/homebrew/opt/openjdk@21/bin" ] && _shell_scripts_prepend_path "/opt/homebrew/opt/openjdk@21/bin"

if [ -d "/opt/homebrew/opt/openjdk@21/include" ]; then
  case " ${CPPFLAGS:-} " in
    *' -I/opt/homebrew/opt/openjdk@21/include '*) ;;
    *) CPPFLAGS="${CPPFLAGS:+$CPPFLAGS }-I/opt/homebrew/opt/openjdk@21/include" ;;
  esac
  export CPPFLAGS
fi

# Tailscale app CLI
if [ -f "/Applications/Tailscale.app/Contents/MacOS/Tailscale" ]; then
  alias tailscale='/Applications/Tailscale.app/Contents/MacOS/Tailscale'
fi

# Ghidra
ghidra_path="$HOME/Applications/ghidra_12.1.4_PUBLIC/ghidraRun"
if [ -x "$ghidra_path" ]; then
  alias ghidra="'$ghidra_path'"
  _shell_scripts_loaded "ghidra"
fi
unset ghidra_path

# Artcraft CLIs
photocraft_path="$HOME/.local/share/photocraft-cli/photocraft-cli"
deckcraft_path="$HOME/.local/bin/deckcraft-cli"
figcraft_path="$HOME/.local/bin/figcraft-cli"
gridcraft_path="$HOME/.local/bin/gridcraft-cli"
pdfcraft_path="$HOME/.local/bin/pdfcraft-cli"
wordcraft_path="$HOME/.local/bin/wordcraft-cli"

artcraft_found=0
[ -x "$photocraft_path" ] && alias photocraft="'$photocraft_path'" && artcraft_found=1
[ -x "$deckcraft_path" ] && alias deckcraft="'$deckcraft_path'" && artcraft_found=1
[ -x "$figcraft_path" ] && alias figcraft="'$figcraft_path'" && artcraft_found=1
[ -x "$gridcraft_path" ] && alias gridcraft="'$gridcraft_path'" && artcraft_found=1
[ -x "$pdfcraft_path" ] && alias pdfcraft="'$pdfcraft_path'" && artcraft_found=1
[ -x "$wordcraft_path" ] && alias wordcraft="'$wordcraft_path'" && artcraft_found=1
[ "$artcraft_found" = 1 ] && _shell_scripts_loaded "artcraft"

unset photocraft_path deckcraft_path figcraft_path gridcraft_path
unset pdfcraft_path wordcraft_path artcraft_found
