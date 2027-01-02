#!/usr/bin/env bash
# Stop the background Hermes Agent gateway started by hermes-start.sh.
set -euo pipefail

state_dir="${XDG_STATE_HOME:-$HOME/.local/state}/hermes"
pid_file="$state_dir/gateway.pid"

if [ ! -f "$pid_file" ]; then
  printf 'hermes gateway is not running.\n'
  exit 0
fi

pid=$(cat "$pid_file" 2>/dev/null || true)
if [ -z "$pid" ] || ! kill -0 "$pid" 2>/dev/null; then
  rm -f "$pid_file"
  printf 'hermes gateway is not running (removed stale pid file).\n'
  exit 0
fi

kill "$pid" 2>/dev/null || true

for _ in $(seq 1 50); do
  if ! kill -0 "$pid" 2>/dev/null; then
    rm -f "$pid_file"
    printf 'Stopped hermes gateway (pid %s).\n' "$pid"
    exit 0
  fi
  sleep 0.2
done

kill -9 "$pid" 2>/dev/null || true
rm -f "$pid_file"
printf 'Killed hermes gateway (pid %s).\n' "$pid"
