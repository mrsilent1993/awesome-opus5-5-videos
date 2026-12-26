# Bình Lệ Nguyên 1258 – mô phỏng 3D nhìn từ trên cao

75 giây, 1080×1920, 30 fps. Three.js + TypeScript, mọi khung hình tính lại được y hệt.

```bash
npm install
npm run dev
```

Phím: cách = phát/dừng, ← → = giai đoạn trước/sau, F = xoay tự do, H = ẩn bảng, R = ghi MP4.

- `src/battle.config.ts`: toàn bộ dữ liệu trận đánh, camera, ánh sáng, chữ. Sửa ở đây trước.
- `tools/render.mjs` (chạy `npm run build` trước): `stills 5,15,26`, `map 10,30,50` (sơ đồ nhìn thẳng xuống), `check` (khung giống hệt khi tua xuôi và ngược), `safe` (chữ trong vùng an toàn), `wav out/audio.wav`, `video out/silent.mp4 4`.

Vị trí, thời điểm và phần trăm sức mạnh là dựng lại cho phim, không phải số liệu sử. Âm thanh tạo bằng code, đỉnh −12 dB để chừa chỗ cho lời đọc.
