#!/usr/bin/env bash
# Start llama-server in the background with defaults tuned for an 8GB VRAM GPU.
# Runs in multi-model router mode using llama/models.ini unless LLAMA_MODEL or
# LLAMA_HF is set for a single-model override.
set -euo pipefail

if ! command -v llama-server >/dev/null 2>&1; then
  printf 'llama-server not found. Install llama-cpp (and ggml-cuda on NVIDIA) first.\n' >&2
  exit 1
fi

script_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
state_dir="${XDG_STATE_HOME:-$HOME/.local/state}/llama"
pid_file="$state_dir/llama-server.pid"
log_file="$state_dir/llama-server.log"

host="${LLAMA_HOST:-0.0.0.0}"
port="${LLAMA_PORT:-8080}"
# 65536 fits Gemma 4 E4B on 8 GB VRAM (~5.3 GB used); lower LLAMA_CTX for larger 8B-9B models.
ctx="${LLAMA_CTX:-65536}"
gpu_layers="${LLAMA_GPU_LAYERS:-99}"
cache_type_k="${LLAMA_CACHE_TYPE_K:-q8_0}"
cache_type_v="${LLAMA_CACHE_TYPE_V:-q8_0}"
preset_file="${LLAMA_PRESET:-$script_dir/models.ini}"
models_max="${LLAMA_MODELS_MAX:-1}"
hf_repo="${LLAMA_HF:-}"
model_path="${LLAMA_MODEL:-}"

mkdir -p "$state_dir"

if [ -f "$pid_file" ]; then
  existing_pid=$(cat "$pid_file" 2>/dev/null || true)
  if [ -n "$existing_pid" ] && kill -0 "$existing_pid" 2>/dev/null; then
    printf 'llama-server is already running (pid %s, http://%s:%s/v1).\n' "$existing_pid" "$host" "$port"
    exit 0
  fi
  rm -f "$pid_file"
fi

args=(
  --host "$host"
  --port "$port"
)

if [ -n "$model_path" ] || [ -n "$hf_repo" ]; then
  args+=(
    -c "$ctx"
    -ngl "$gpu_layers"
    -fa on
    -ctk "$cache_type_k"
    -ctv "$cache_type_v"
    --jinja
    --metrics
  )
  if [ -n "$model_path" ]; then
    args+=(-m "$model_path")
  else
    args+=(-hf "$hf_repo")
  fi
else
  args+=(
    --models-preset "$preset_file"
    --models-max "$models_max"
    --metrics
  )
fi

if [ "$#" -gt 0 ]; then
  args+=("$@")
fi

nohup llama-server "${args[@]}" >>"$log_file" 2>&1 </dev/null &
pid=$!
printf '%s\n' "$pid" >"$pid_file"

sleep 0.5
if ! kill -0 "$pid" 2>/dev/null; then
  rm -f "$pid_file"
  printf 'llama-server exited immediately. Check logs: %s\n' "$log_file" >&2
  exit 1
fi

printf 'Started llama-server (pid %s) at http://%s:%s/v1\n' "$pid" "$host" "$port"
printf 'Logs: %s\n' "$log_file"
