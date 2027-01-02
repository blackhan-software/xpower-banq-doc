#!/bin/bash
# Build script for XPower Banq Simulations & Risk Analysis paper
# Runs pdflatex twice to resolve internal references (TOC, citations, etc.)

set -euo pipefail

cd "$(dirname "$0")/.."
TEX_FILE="${1-005.banq-sim/banq-sim.tex}"

rm -f 005.banq-sim/banq-sim.pdf
pdflatex -interaction=nonstopmode -output-directory=005.banq-sim "$TEX_FILE"
pdflatex -interaction=nonstopmode -output-directory=005.banq-sim "$TEX_FILE"
[ -f 005.banq-sim/banq-sim.pdf ] || { echo "ERROR: banq-sim.pdf not produced"; exit 1; }
