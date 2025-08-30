#!/usr/bin/env bash
set -euo pipefail
if [ $# -lt 1 ]; then echo "Uso: $0 <remote_repo_url> [branch]"; exit 1; fi
REMOTE="$1"; BRANCH="${2:-main}"
git init
git add .
git commit -m "Initial commit – Suculentix Pokedex Pro"
git branch -M "$BRANCH"
git remote add origin "$REMOTE" || git remote set-url origin "$REMOTE"
git push -u origin "$BRANCH"
echo "✅ Push concluído em $REMOTE ($BRANCH)"
