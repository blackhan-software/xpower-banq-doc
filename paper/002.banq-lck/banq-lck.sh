#!/bin/bash
# Build script for XPower Banq Lock paper
# Runs pdflatex twice to resolve internal references (TOC, citations, etc.)

set -euo pipefail

cd "$(dirname "$0")/.."
TEX_FILE="${1-002.banq-lck/banq-lck.tex}"

rm -f 002.banq-lck/banq-lck.pdf
pdflatex -interaction=nonstopmode -output-directory=002.banq-lck "$TEX_FILE"
pdflatex -interaction=nonstopmode -output-directory=002.banq-lck "$TEX_FILE"
[ -f 002.banq-lck/banq-lck.pdf ] || { echo "ERROR: banq-lck.pdf not produced"; exit 1; }
