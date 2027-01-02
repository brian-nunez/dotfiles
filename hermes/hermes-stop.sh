#!/usr/bin/env bash
# Stop the background Hermes Agent gateway started by hermes-start.sh.
set -euo pipefail

is_hermes_gateway() {
  local pid=$1
  local cmd

  [[ "$pid" =~ ^[0-9]+$ ]] && [ "$pid" -gt 0 ] || return 1
  kill -0 "$pid" 2>/dev/null || return 1
  cmd=$(ps -p "$pid" -o args= 2>/dev/null || true)
  [[ "$cmd" == *hermes*gateway* ]]
}

signal_gateway() {
  local sig=$1
  local pid=$2
  local pgid

  pgid=$(ps -p "$pid" -o pgid= 2>/dev/null | tr -d '[:space:]' || true)
  if [ "$pgid" = "$pid" ]; then
    kill -"$sig" -- -"$pid" 2>/dev/null || kill -"$sig" "$pid" 2>/dev/null || true
  else
    kill -"$sig" "$pid" 2>/dev/null || true
  fi
}

state_dir="${XDG_STATE_HOME:-$HOME/.local/state}/hermes"
pid_file="$state_dir/gateway.pid"
port="${HERMES_PORT:-9120}"
tailscale_serve="${HERMES_TAILSCALE_SERVE:-1}"

disable_tailscale_serve() {
  if [ "$tailscale_serve" = 1 ] && command -v tailscale >/dev/null 2>&1; then
    tailscale serve --https="$port" off >/dev/null 2>&1 || true
  fi
}

if [ ! -f "$pid_file" ]; then
  disable_tailscale_serve
  printf 'hermes gateway is not running.\n'
  exit 0
fi

pid=$(cat "$pid_file" 2>/dev/null || true)
if ! is_hermes_gateway "$pid"; then
  rm -f "$pid_file"
  disable_tailscale_serve
  printf 'hermes gateway is not running (removed stale pid file).\n'
  exit 0
fi

signal_gateway TERM "$pid"

for _ in $(seq 1 50); do
  if ! kill -0 "$pid" 2>/dev/null; then
    rm -f "$pid_file"
    disable_tailscale_serve
    printf 'Stopped hermes gateway (pid %s).\n' "$pid"
    exit 0
  fi
  sleep 0.2
done

signal_gateway KILL "$pid"
rm -f "$pid_file"
disable_tailscale_serve
printf 'Killed hermes gateway (pid %s).\n' "$pid"
