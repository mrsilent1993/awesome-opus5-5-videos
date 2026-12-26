# Như Nguyệt 1077 – mô phỏng 3D nhìn từ trên cao

75 giây, 1080×1920, 30 fps. Three.js + TypeScript, mọi khung hình tính lại được y hệt. Kịch bản, nguồn và chỗ còn tranh luận: `kich-ban.md`.

```bash
npm install
npm run dev
```

Phím: cách = phát/dừng, ← → = giai đoạn trước/sau, F = xoay tự do, H = ẩn bảng, R = ghi MP4.

- `src/battle.config.ts`: toàn bộ dữ liệu trận đánh, thuyền, bè, cầu phao, trại, máy quay, ánh sáng, chữ. Sửa ở đây trước.
- `src/vehicles.ts`: vị trí thuyền, cầu, giậu tre tính thẳng từ thời gian.
- `tools/render.mjs` (chạy `npm run build` trước): `stills 5,15,26`, `map 10,30,50`, `check` (tua xuôi, ngược phải giống hệt), `safe` (chữ trong vùng an toàn), `wav out/audio.wav`, `video out/silent.mp4 4`.
- `tools/loi-doc.json` + `tools/loi-doc.py`: lời đọc và giờ vào từng câu; `tools/nghe-lai.py` chép lại lời để so.
- `tools/ghep.sh`: ghép bản có lời và bản không lời.

Vị trí, thời điểm, số quân trên hình và phần trăm sức mạnh là dựng cho phim, không phải số liệu sử.
