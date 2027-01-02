#!/usr/bin/env bash
#
# Runs install.sh against throwaway home directories.

set -euo pipefail

ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

# Fake pacman: "-T" reports every package as missing except those listed in
# FAKE_PACMAN_INSTALLED, so package tests do not depend on the host.
mkdir -p "$WORK/bin"
cat >"$WORK/bin/pacman" <<'EOF_PACMAN'
#!/usr/bin/env bash
[ "$1" = -T ] || exit 1
shift
missing=0
for package in "$@"; do
  case " ${FAKE_PACMAN_INSTALLED:-} " in
    *" $package "*) ;;
    *)
      echo "$package"
      missing=1
      ;;
  esac
done
[ "$missing" = 0 ] || exit 127
EOF_PACMAN
chmod +x "$WORK/bin/pacman"
export PATH="$WORK/bin:$PATH"

failures=0
start_failures=0
current=""

# Each test gets a fresh, empty home directory.
start() {
  current=$1
  start_failures=$failures
  export HOME="$WORK/$current"
  mkdir -p "$HOME"
  unset DOTFILES_UNAME
}

fail() {
  printf 'FAIL %s: %s\n' "$current" "$*"
  failures=$((failures + 1))
}

pass() {
  [ "$failures" = "$start_failures" ] && printf 'ok   %s\n' "$current"
  return 0
}

run() {
  "$ROOT/install.sh" "$@" >"$HOME.log" 2>&1
}

expect_link() {
  [ "$(readlink "$1" 2>/dev/null || true)" = "$2" ] || fail "$1 does not link to $2"
}

expect_log() {
  grep -qF -- "$1" "$HOME.log" || fail "output lacks: $1"
}

reject_log() {
  ! grep -qF -- "$1" "$HOME.log" || fail "output contains: $1"
}

count_lines() {
  grep -cF -- "$1" "$2" || true
}

start preview-writes-nothing
run omarchy
[ -z "$(ls -A "$HOME")" ] || fail "preview created files"
expect_log "would: link $HOME/.config/tmux/tmux.conf"
pass

start omarchy-apply
run omarchy --apply || fail "apply failed"
expect_link "$HOME/.config/tmux/tmux.conf" "$ROOT/tmux/tmux.conf"
expect_link "$HOME/.config/ghostty/config" "$ROOT/ghostty/omarchy/config"
expect_link "$HOME/.config/ghostty/themes/Monokai SublimeText" "$ROOT/ghostty/themes/Monokai SublimeText"
expect_link "$HOME/.claude/CLAUDE.md" "$ROOT/dotagents/src/AGENTS.md"
expect_link "$HOME/.claude/skills/operate" "$ROOT/dotagents/src/skills/operate"
expect_link "$HOME/.copilot/copilot-instructions.md" "$ROOT/dotagents/src/AGENTS.md"
expect_link "$HOME/.copilot/skills/operate" "$ROOT/dotagents/src/skills/operate"
[ ! -e "$HOME/rgb-off.sh" ] && [ ! -L "$HOME/rgb-off.sh" ] || fail "omarchy linked rgb-off.sh into HOME"
[ ! -e "$HOME/rgb-on.sh" ] && [ ! -L "$HOME/rgb-on.sh" ] || fail "omarchy linked rgb-on.sh into HOME"
expect_link "$HOME/.config/systemd/user/rgb-off.service" "$ROOT/rgb/rgb-off.service"
expect_link "$HOME/.hermes/config.yaml" "$ROOT/hermes/config.yaml"
grep -qF 'export WORKSPACE_DIR="$HOME/workspace"' "$HOME/.bashrc" || fail "WORKSPACE_DIR missing"
grep -qF "source \"$ROOT/shell-scripts/init.sh\"" "$HOME/.bashrc" || fail "loader missing"
[ ! -e "$HOME/.zshrc" ] || fail "omarchy wrote .zshrc"
run omarchy --apply
expect_log "Up to date."
[ "$(count_lines '# >>> dotfiles >>>' "$HOME/.bashrc")" = 1 ] || fail "loader duplicated"
pass

start legacy-loader-replaced
printf '%s\n' '# before' 'source ~/shell-scripts/init.sh' '# after' >"$HOME/.bashrc"
mkdir -p "$HOME/.config/tmux"
printf 'set -g mouse on\n' >"$HOME/.config/tmux/tmux.conf"
run omarchy --apply
[ "$(count_lines 'shell-scripts/init.sh' "$HOME/.bashrc")" = 1 ] || fail "legacy loader kept"
[ "$(sed -n 1p "$HOME/.bashrc")" = '# before' ] || fail "content before loader changed"
[ "$(sed -n 2p "$HOME/.bashrc")" = '# >>> dotfiles >>>' ] || fail "block not in legacy position"
[ "$(tail -n 1 "$HOME/.bashrc")" = '# after' ] || fail "content after loader changed"
backups=$(find "$HOME/.local/state/dotfiles/backups" -type f | sort)
printf '%s\n' "$backups" | grep -q '/\.bashrc$' || fail ".bashrc not backed up"
printf '%s\n' "$backups" | grep -q '/\.config/tmux/tmux\.conf$' || fail "tmux.conf not backed up"
pass

start copied-skills-replaced
mkdir -p "$HOME/.claude/skills/operate/references" "$HOME/.codex/skills/docker-patterns" "$HOME/.claude/skills/not-from-repo" \
  "$HOME/.copilot/skills/docker-patterns"
printf 'stale copy\n' >"$HOME/.claude/skills/operate/SKILL.md"
printf 'local note\n' >"$HOME/.claude/skills/operate/references/roster.md"
printf 'stale copy\n' >"$HOME/.codex/skills/docker-patterns/SKILL.md"
printf 'keep me\n' >"$HOME/.claude/skills/not-from-repo/SKILL.md"
printf 'stale copy\n' >"$HOME/.copilot/skills/docker-patterns/SKILL.md"
mkdir -p "$HOME/.copilot"
printf 'my instructions\n' >"$HOME/.copilot/copilot-instructions.md"
run omarchy --apply || fail "apply failed"
expect_link "$HOME/.claude/skills/operate" "$ROOT/dotagents/src/skills/operate"
expect_link "$HOME/.codex/skills/docker-patterns" "$ROOT/dotagents/src/skills/docker-patterns"
expect_link "$HOME/.copilot/skills/docker-patterns" "$ROOT/dotagents/src/skills/docker-patterns"
expect_link "$HOME/.copilot/copilot-instructions.md" "$ROOT/dotagents/src/AGENTS.md"
[ "$(cat "$HOME/.claude/skills/not-from-repo/SKILL.md" 2>/dev/null)" = 'keep me' ] || fail "unrelated skill changed"
backups=$(find "$HOME/.local/state/dotfiles/backups" -type f | sort)
printf '%s\n' "$backups" | grep -q '/\.claude/skills/operate/references/roster\.md$' || fail "operate copy not backed up"
printf '%s\n' "$backups" | grep -q '/\.codex/skills/docker-patterns/SKILL\.md$' || fail "docker-patterns copy not backed up"
printf '%s\n' "$backups" | grep -q '/\.copilot/skills/docker-patterns/SKILL\.md$' || fail "copilot skill copy not backed up"
printf '%s\n' "$backups" | grep -q '/\.copilot/copilot-instructions\.md$' || fail "copilot instructions not backed up"
pass

start shell-loads-in-bash
run omarchy --apply
out=$(bash -c '. "$HOME/.bashrc"; p1="$PATH"; . "$HOME/.bashrc"; [ "$PATH" = "$p1" ] || exit 9; type goto >/dev/null && type gotogit >/dev/null && echo "ws=$WORKSPACE_DIR"' 2>&1) ||
  fail "sourcing .bashrc failed: $out"
printf '%s\n' "$out" | grep -qF '✓ shell (bash)' || fail "bash startup UI missing: $out"
printf '%s\n' "$out" | grep -qF "ws=$HOME/workspace" || fail "WORKSPACE_DIR not exported"
pass

start shell-loads-in-zsh
if command -v zsh >/dev/null 2>&1; then
  export DOTFILES_UNAME=Darwin
  run mac-personal --apply
  out=$(zsh -c '. "$HOME/.zshrc"; p1="$PATH"; . "$HOME/.zshrc"; [ "$PATH" = "$p1" ] || exit 9; whence goto >/dev/null && echo "ws=$WORKSPACE_DIR"' 2>&1) ||
    fail "sourcing .zshrc failed: $out"
  printf '%s\n' "$out" | grep -qF '✓ shell (zsh)' || fail "zsh startup UI missing: $out"
  printf '%s\n' "$out" | grep -qF "ws=$HOME/Documents/workspace" || fail "WORKSPACE_DIR not exported"
  pass
else
  printf 'skip %s: zsh not installed\n' "$current"
fi

start mac-personal-apply
export DOTFILES_UNAME=Darwin
run mac-personal --apply || fail "apply failed"
expect_link "$HOME/.config/ghostty/config" "$ROOT/ghostty/macos/config"
expect_link "$HOME/.config/ghostty/themes/Monokai SublimeText" "$ROOT/ghostty/themes/Monokai SublimeText"
grep -qF 'export WORKSPACE_DIR="$HOME/Documents/workspace"' "$HOME/.zshrc" || fail "WORKSPACE_DIR missing"
[ ! -e "$HOME/.bashrc" ] || fail "mac wrote .bashrc"
[ ! -e "$HOME/rgb-off.sh" ] && [ ! -L "$HOME/rgb-off.sh" ] || fail "mac linked rgb-off.sh"
[ ! -e "$HOME/rgb-on.sh" ] && [ ! -L "$HOME/rgb-on.sh" ] || fail "mac linked rgb-on.sh"
[ ! -e "$HOME/.config/systemd/user/rgb-off.service" ] && [ ! -L "$HOME/.config/systemd/user/rgb-off.service" ] || fail "mac linked rgb-off.service"
[ ! -e "$HOME/.hermes/config.yaml" ] && [ ! -L "$HOME/.hermes/config.yaml" ] || fail "mac linked hermes config.yaml"
pass

start omarchy-skips-installed-packages
export FAKE_PACMAN_INSTALLED="git ttf-jetbrains-mono-nerd"
run omarchy --packages
expect_log "would: sudo pacman -S --needed neovim"
reject_log "ttf-jetbrains-mono-nerd"
reject_log " git "
export FAKE_PACMAN_INSTALLED="git neovim tmux fzf go nodejs npm ghostty ttf-jetbrains-mono-nerd docker docker-compose tailscale openrgb llama-cpp ggml-cuda"
run omarchy --packages
expect_log "ok:    packages"
reject_log "pacman -S"
unset FAKE_PACMAN_INSTALLED
pass

start packages-per-profile
run omarchy --packages
reject_log "jdk21-openjdk"
reject_log "rbenv"
reject_log "arduino-cli"
expect_log "tailscale"
expect_log "openrgb"
expect_log "llama-cpp"
expect_log "ggml-cuda"
export DOTFILES_UNAME=Darwin
run mac-personal --packages
expect_log "arduino-cli"
expect_log "tailscale-app"
reject_log "openjdk@21"
reject_log "rbenv"
reject_log "openrgb"
reject_log "llama.cpp"
reject_log "--appdir"
run mac-work --packages
expect_log "openjdk@21"
expect_log "--appdir=$HOME/Applications"
reject_log "arduino-cli"
reject_log "tailscale-app"
reject_log "rbenv"
reject_log "openrgb"
reject_log "llama.cpp"
pass

start local-override
mkdir -p "$ROOT/local"
override="$ROOT/local/omarchy.sh"
[ ! -e "$override" ] || fail "refusing to replace existing $override"
if [ ! -e "$override" ]; then
  printf 'DOTFILES_DOCKER=0\nDOTFILES_AGENTS=0\nDOTFILES_RGB=0\nDOTFILES_LLAMA=0\nDOTFILES_HERMES=0\n' >"$override"
  run omarchy --packages
  rm -f "$override"
  rmdir "$ROOT/local" 2>/dev/null || true
  reject_log "docker"
  reject_log "openrgb"
  reject_log "ggml-cuda"
  expect_log "skip:  agents"
  expect_log "skip:  hermes"
  expect_log "skip:  rgb"
fi
pass

start host-mismatch
export DOTFILES_UNAME=Darwin
if run omarchy; then
  fail "omarchy profile ran on Darwin"
fi
expect_log "but this host is Darwin"
pass

start llama-start-stop
export XDG_STATE_HOME="$HOME/.local/state"
cat >"$WORK/bin/llama-server" <<'EOF_LLAMA'
#!/usr/bin/env bash
printf 'args:%s\n' "$*"
trap 'exit 0' TERM INT
while true; do sleep 1; done
EOF_LLAMA
chmod +x "$WORK/bin/llama-server"
out=$("$ROOT/llama/llama-start.sh" 2>&1) || fail "llama-start failed: $out"
printf '%s\n' "$out" | grep -qF 'Started llama-server' || fail "missing start output: $out"
pid_file="$HOME/.local/state/llama/llama-server.pid"
log_file="$HOME/.local/state/llama/llama-server.log"
[ -f "$pid_file" ] || fail "pid file missing"
grep -qF -- '--models-preset' "$log_file" || fail "missing --models-preset flag in log"
grep -qF -- '--models-max 1' "$log_file" || fail "missing --models-max 1 flag in log"
out2=$("$ROOT/llama/llama-start.sh" 2>&1) || fail "second llama-start failed: $out2"
printf '%s\n' "$out2" | grep -qF 'already running' || fail "second start not idempotent: $out2"
stop_out=$("$ROOT/llama/llama-stop.sh" 2>&1) || fail "llama-stop failed: $stop_out"
printf '%s\n' "$stop_out" | grep -qF 'Stopped llama-server' || fail "missing stop output: $stop_out"
[ ! -f "$pid_file" ] || fail "pid file not removed on stop"
stop_out2=$("$ROOT/llama/llama-stop.sh" 2>&1) || fail "second llama-stop failed: $stop_out2"
printf '%s\n' "$stop_out2" | grep -qF 'not running' || fail "second stop not idempotent: $stop_out2"
rm -f "$WORK/bin/llama-server"
pass

start hermes-start-stop
export XDG_STATE_HOME="$HOME/.local/state"
export HERMES_TAILSCALE_SERVE=0
cat >"$WORK/bin/hermes" <<'EOF_HERMES'
#!/usr/bin/env bash
printf 'args:%s\n' "$*"
trap 'exit 0' TERM INT
while true; do sleep 1; done
EOF_HERMES
chmod +x "$WORK/bin/hermes"
out=$("$ROOT/hermes/hermes-start.sh" 2>&1) || fail "hermes-start failed: $out"
printf '%s\n' "$out" | grep -qF 'Started hermes gateway' || fail "missing start output: $out"
pid_file="$HOME/.local/state/hermes/gateway.pid"
log_file="$HOME/.local/state/hermes/gateway.log"
[ -f "$pid_file" ] || fail "pid file missing"
grep -qF -- 'args:gateway run --listen 127.0.0.1:9120' "$log_file" || fail "missing gateway run args in log"
out2=$("$ROOT/hermes/hermes-start.sh" 2>&1) || fail "second hermes-start failed: $out2"
printf '%s\n' "$out2" | grep -qF 'already running' || fail "second start not idempotent: $out2"
stop_out=$("$ROOT/hermes/hermes-stop.sh" 2>&1) || fail "hermes-stop failed: $stop_out"
printf '%s\n' "$stop_out" | grep -qF 'Stopped hermes gateway' || fail "missing stop output: $stop_out"
[ ! -f "$pid_file" ] || fail "pid file not removed on stop"
stop_out2=$("$ROOT/hermes/hermes-stop.sh" 2>&1) || fail "second hermes-stop failed: $stop_out2"
printf '%s\n' "$stop_out2" | grep -qF 'not running' || fail "second stop not idempotent: $stop_out2"
# Guard against recycled/invalid PID files (must not signal an unrelated process).
mkdir -p "$(dirname "$pid_file")"
printf '%s\n' "$$" >"$pid_file"
stale_out=$("$ROOT/hermes/hermes-stop.sh" 2>&1) || fail "stale pid stop failed: $stale_out"
printf '%s\n' "$stale_out" | grep -qF 'removed stale pid file' || fail "unrelated pid not rejected: $stale_out"
[ ! -f "$pid_file" ] || fail "stale pid file not removed"
rm -f "$WORK/bin/hermes"
pass

if [ "$failures" -gt 0 ]; then
  printf '%d failure(s)\n' "$failures"
  exit 1
fi
printf 'All tests passed.\n'
