#!/usr/bin/env bash

if ! command -v watch >/dev/null 2>&1; then
  watch() {
    while true; do
      clear
      "$@"
      sleep 1
    done
  }
fi
