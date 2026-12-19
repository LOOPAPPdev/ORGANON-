#!/usr/bin/env bash
# Baixa as referências de simulação (PySD, BPTK-Py, SD-AI) nos commits fixados em
# harness/references.lock.tsv para harness/references/ (ignorado pelo git).
# Uso: bash scripts/fetch-references.sh [pysd|bptk_py|sd-ai]
set -euo pipefail
cd "$(dirname "$0")/.."
only="${1:-}"
grep -E '^references/' harness/references.lock.tsv | while IFS=$'\t' read -r path url sha; do
  name="${path#references/}"
  [[ -n "$only" && "$only" != "$name" ]] && continue
  dest="harness/references/$name"
  if [[ -d "$dest/.git" ]] && [[ "$(git -C "$dest" rev-parse HEAD)" == "$sha" ]]; then
    echo "ok   $name @ ${sha:0:12} (já presente)"; continue
  fi
  rm -rf "$dest"; mkdir -p "$dest"
  git -C "$dest" init -q
  git -C "$dest" remote add origin "$url"
  git -C "$dest" fetch -q --depth 1 origin "$sha"
  git -C "$dest" checkout -q FETCH_HEAD
  echo "novo $name @ ${sha:0:12}"
done
