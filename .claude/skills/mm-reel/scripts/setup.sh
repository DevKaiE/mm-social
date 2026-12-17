#!/usr/bin/env bash
# One-time setup per container (~1 min): template deps, Kokoro voice, the third-party skills this skill uses.
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
(cd "$HERE/template" && npm ci --no-audit --no-fund --silent)
python3 -m venv ~/.venvs/reel && ~/.venvs/reel/bin/pip -q install kokoro-onnx soundfile numpy
K=~/.cache/kokoro; mkdir -p $K
R=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -f $K/kokoro.onnx ] || curl -sSLo $K/kokoro.onnx $R/kokoro-v1.0.int8.onnx
[ -f $K/voices.bin ] || curl -sSLo $K/voices.bin $R/voices-v1.0.bin
# Third-party skills (MIT): ig-reel (hookscore.py, beats.py), ig-human, ig-caption; marketingskills video/social.
mkdir -p ~/.claude/skills /tmp/ext
for r in Jakeschincariol/instagram-agent-skill coreyhaines31/marketingskills; do
  d=/tmp/ext/$(basename $r); [ -d $d ] || git clone -q --depth 1 https://github.com/$r $d
  cp -r $d/skills/* ~/.claude/skills/
done
echo "reel setup done"
