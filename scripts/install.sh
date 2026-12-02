#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
SKILL_SRC="$REPO_DIR/skills/super-sec"
REAL_HOME="$(python3 -c 'import pwd,os; print(pwd.getpwuid(os.getuid()).pw_dir)' 2>/dev/null || echo "$HOME")"
UNIVERSAL_LINK="$REAL_HOME/.agents/skills/super-sec"
for d in "$REAL_HOME/.agents/skills" "$REAL_HOME/.gemini/config/skills" "$REAL_HOME/.claude/skills"; do
  mkdir -p "$d"
  target="$SKILL_SRC"; [ "$d" != "$REAL_HOME/.agents/skills" ] && target="$UNIVERSAL_LINK"
  ln -sfn "$target" "$d/super-sec"
done
[ -d "$REAL_HOME/.codex" ] && { mkdir -p "$REAL_HOME/.codex/skills"; ln -sfn "$UNIVERSAL_LINK" "$REAL_HOME/.codex/skills/super-sec"; }
if [ "$HOME" != "$REAL_HOME" ] && [ -d "$HOME/.gemini/config/skills" ]; then
  if [ "$(cd "$HOME/.gemini/config/skills" && pwd -P)" != "$(cd "$REAL_HOME/.gemini/config/skills" && pwd -P)" ]; then
    ln -sfn "$UNIVERSAL_LINK" "$HOME/.gemini/config/skills/super-sec"
  fi
fi
ACC6="/Users/steven/Library/Application Support/SwitchAntigravity/profiles/acc-6-1794754724/agy-home/.gemini/config/skills"
[ -d "$ACC6" ] && ln -sfn "$UNIVERSAL_LINK" "$ACC6/super-sec"

BIN_DIR="$REAL_HOME/.local/bin"
mkdir -p "$BIN_DIR"
for cmd in recommend:node audit:node doctor:bash update:bash sync:node; do
  sub="${cmd%%:*}"; ext="mjs"; [ "$sub" = "doctor" ] || [ "$sub" = "update" ] && ext="sh"; runner="${cmd##*:}"
  cat > "$BIN_DIR/super-sec-$sub" <<EOF
#!/usr/bin/env bash
exec $runner "$REPO_DIR/scripts/$sub.$ext" "\$@"
EOF
  chmod +x "$BIN_DIR/super-sec-$sub"
done
bash "$REPO_DIR/scripts/doctor.sh"
