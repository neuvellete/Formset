#!/usr/bin/env bash
# Build from this directory using pinned Zig and Node.js 18 or newer.
set -euo pipefail
cd "$(dirname "$0")"
ZIG="${ZIG:-$PWD/tools/ziglang/zig}"
if [ ! -x "$ZIG" ]; then
    python3 -m pip install --disable-pip-version-check --no-cache-dir --target tools ziglang==0.14.1
fi
mkdir -p build ../app
export ZIG_GLOBAL_CACHE_DIR="$PWD/build/cache" ZIG_LOCAL_CACHE_DIR="$PWD/build/local"
flags=(-target wasm32-freestanding -Oz -nostdlib -ffreestanding)
"$ZIG" cc "${flags[@]}" -std=c11 -c policy.c -o build/policy.o
"$ZIG" c++ "${flags[@]}" -std=c++17 -fno-exceptions -fno-rtti -c dose.cpp -o build/dose.o
"$ZIG" cc "${flags[@]}" -Wl,--no-entry -Wl,--strip-all -Wl,--export=tier -Wl,--export=lowImpact -Wl,--export=cost -Wl,--export=dose build/policy.o build/dose.o -o build/core.wasm
node -e "const f=require('node:fs');f.writeFileSync('../app/program.js', f.readFileSync('program.in.js','utf8').replace('WASM_BYTES',f.readFileSync('build/core.wasm').toString('base64')))"
