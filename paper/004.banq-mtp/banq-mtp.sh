#!/bin/bash
# Build script for XPower Banq Mathematical Theory & Proofs paper
# Runs pdflatex twice to resolve internal references (TOC, citations, etc.)

set -euo pipefail

cd "$(dirname "$0")/.."
TEX_FILE="${1-004.banq-mtp/banq-mtp.tex}"

rm -f 004.banq-mtp/banq-mtp.pdf
pdflatex -interaction=nonstopmode -output-directory=004.banq-mtp "$TEX_FILE"
pdflatex -interaction=nonstopmode -output-directory=004.banq-mtp "$TEX_FILE"
[ -f 004.banq-mtp/banq-mtp.pdf ] || { echo "ERROR: banq-mtp.pdf not produced"; exit 1; }
