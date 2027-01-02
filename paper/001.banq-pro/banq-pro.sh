#!/bin/bash
# Build script for XPower Banq paper
# Runs pdflatex twice to resolve internal references (TOC, citations, etc.)

set -euo pipefail

cd "$(dirname "$0")/.."
TEX_FILE="${1-001.banq-pro/banq-pro.tex}"

rm -f 001.banq-pro/banq-pro.pdf
pdflatex -interaction=nonstopmode -output-directory=001.banq-pro "$TEX_FILE"
pdflatex -interaction=nonstopmode -output-directory=001.banq-pro "$TEX_FILE"
[ -f 001.banq-pro/banq-pro.pdf ] || { echo "ERROR: banq-pro.pdf not produced"; exit 1; }
