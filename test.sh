#!/bin/zsh
# Birim testleri ile sekiz tarayıcı testini aynı anda çalıştırır. Ağ ve gerçek Gemini anahtarı kullanmaz.
cd "$(dirname "$0")"; python3 build.py || exit 1
export NODE_PATH="${NODE_PATH:-$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules}"
L=$(mktemp -d); C=~/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell; W=~/Library/Caches/ms-playwright/webkit-2388/pw_run.sh
WK="${WK_PATH:-$HOME/Documents/Codex/2026-12-22/s/work/wk-runner/node_modules}"
names=(); pids=()
(node --test tests/core.cjs tests/language.cjs tests/report.cjs tests/ai.cjs tests/sablon.cjs >$L/birim 2>&1) & names+=("birim"); pids+=($!)
for t in browser tablet hybrid library uzun; do
 (CHROMIUM_PATH=$C TEST_OUT=test-output/$t perl -e 'alarm 110; exec @ARGV' node tests/$t.cjs >$L/chromium-$t 2>&1) & names+=("chromium-$t"); pids+=($!)
done
(NODE_PATH=$WK ENGINE=webkit CHROMIUM_PATH=$W TEST_OUT=test-webkit perl -e 'alarm 110; exec @ARGV' node tests/hybrid.cjs >$L/webkit-hybrid 2>&1) & names+=("webkit-hybrid"); pids+=($!)
(NODE_PATH=$WK ENGINE=webkit CHROMIUM_PATH=$W TEST_OUT=test-webkit perl -e 'alarm 110; exec @ARGV' node tests/library.cjs >$L/webkit-library 2>&1) & names+=("webkit-library"); pids+=($!)
(NODE_PATH=$WK ENGINE=webkit CHROMIUM_PATH=$W TEST_OUT=test-webkit perl -e 'alarm 110; exec @ARGV' node tests/uzun.cjs >$L/webkit-uzun 2>&1) & names+=("webkit-uzun"); pids+=($!)
bad=0; for i in {1..$#names}; do k=$names[$i]; if wait $pids[$i]; then echo "GEÇTİ $k"; else echo "KALDI $k"; tail -25 $L/$k; bad=1; fi; done
grep -E '^ℹ (tests|pass|fail)' $L/birim; exit $bad
