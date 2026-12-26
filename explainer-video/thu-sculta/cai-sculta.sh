#!/bin/bash
# Máy mới chạy một lần (khoảng 2 phút, cần Rust): dựng công cụ Sculta (GPL-3.0) ngoài repo này
set -e
D=${1:-$HOME/sculta}
[ -d "$D" ] || git clone --depth 1 https://github.com/wrong-nebula/sculta "$D"
(cd "$D" && cargo build --locked --release -p sculta-cli)
echo "Xong: $D/target/release/sculta"
