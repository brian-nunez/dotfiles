#!/usr/bin/env bash
# Start the Hermes Agent gateway in the background.
set -euo pipefail

if ! command -v hermes >/dev/null 2>&1; then
  printf 'hermes not found. Install Hermes Agent first: curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash\n' >&2
  exit 1
fi

is_hermes_gateway() {
  local pid=$1
  local cmd

  [[ "$pid" =~ ^[0-9]+$ ]] && [ "$pid" -gt 0 ] || return 1
  kill -0 "$pid" 2>/dev/null || return 1
  cmd=$(ps -p "$pid" -o args= 2>/dev/null || true)
  [[ "$cmd" == *hermes*gateway* ]]
}

state_dir="${XDG_STATE_HOME:-$HOME/.local/state}/hermes"
pid_file="$state_dir/gateway.pid"
log_file="$state_dir/gateway.log"

host="${HERMES_HOST:-127.0.0.1}"
port="${HERMES_PORT:-9120}"
tailscale_serve="${HERMES_TAILSCALE_SERVE:-1}"

mkdir -p "$state_dir"

if [ -f "$pid_file" ]; then
  existing_pid=$(cat "$pid_file" 2>/dev/null || true)
  if is_hermes_gateway "$existing_pid"; then
    printf 'hermes gateway is already running (pid %s, http://%s:%s).\n' "$existing_pid" "$host" "$port"
    exit 0
  fi
  rm -f "$pid_file"
fi

args=(gateway run --listen "$host:$port")
if [ "$#" -gt 0 ]; then
  args+=("$@")
fi

ts_dns=""
if [ "$tailscale_serve" = 1 ] && command -v tailscale >/dev/null 2>&1; then
  ts_dns=$(tailscale status --self --json 2>/dev/null | sed -n 's/.*"DNSName"[[:space:]]*:[[:space:]]*"\([^"]*\)\.".*/\1/p' | head -n 1 || true)
  if [ -n "$ts_dns" ] && [ -z "${HERMES_DASHBOARD_PUBLIC_URL:-}" ]; then
    export HERMES_DASHBOARD_PUBLIC_URL="https://$ts_dns:$port"
  fi
fi

if command -v setsid >/dev/null 2>&1; then
  setsid hermes "${args[@]}" >>"$log_file" 2>&1 </dev/null &
else
  nohup hermes "${args[@]}" >>"$log_file" 2>&1 </dev/null &
fi
pid=$!
printf '%s\n' "$pid" >"$pid_file"

sleep 0.5
if ! kill -0 "$pid" 2>/dev/null; then
  rm -f "$pid_file"
  printf 'hermes gateway exited immediately. Check logs: %s\n' "$log_file" >&2
  exit 1
fi

if [ "$tailscale_serve" = 1 ] && command -v tailscale >/dev/null 2>&1; then
  tailscale serve --bg --https="$port" "http://127.0.0.1:$port" >/dev/null 2>&1 || true
fi

printf 'Started hermes gateway (pid %s) at http://%s:%s\n' "$pid" "$host" "$port"
if [ -n "$ts_dns" ]; then
  printf 'Tailscale HTTPS: https://%s:%s\n' "$ts_dns" "$port"
fi
printf 'Logs: %s\n' "$log_file"
