#!/usr/bin/env bash

[ -d "$HOME/go/bin" ] && _shell_scripts_prepend_path "$HOME/go/bin"

if command -v go >/dev/null 2>&1; then
  alias air='$(go env GOPATH)/bin/air'
  _shell_scripts_loaded "go"
fi
