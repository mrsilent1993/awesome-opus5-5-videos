# Bộ dùng chung cho mọi tập

1. `voice.py <tập>`: đọc `lines.json`, tạo giọng, `timing.json`, `audio/words.json`
1b. `words.py <tập>`: gắn thời điểm cho từng chữ trong kịch bản, để phụ đề đếm theo kịch bản
2. `<tập>/film.js`: cảnh 3D, dùng `lib.js` (phụ đề, HUD, nhiễu, đường cong thời gian). `page.sh` tạo `index.html`
3. `node render.mjs <tập> stills 0,1.2,3` rồi `node render.mjs <tập> video <tập>/out/silent.mp4 3`
4. `<tập>/mix.py` (dùng `mixlib.py`): nhạc, hiệu ứng, giọng, -14 LUFS
4b. `patch.sh <tập> <từ> <đến>`: chỉ render lại một đoạn khung hình rồi ghép vào
4c. Nhạc bằng tiếng đàn thật: viết `<tập>/score.abc`, gọi `m.score({mốc: giây})` trong `mix.py`. Máy mới chạy `cai-nhac.sh` một lần. Ghi công: "Salamander Grand Piano by Alexander Holm, CC BY 3.0"
5. `finish.sh <tập> <tên file>`: ghép và kiểm tra
