# Prompt video 3D cutaway bằng code trên VPS – bản 2

Dán khối prompt bên dưới cho Claude, Codex hoặc Antigravity. Video dựng bằng Three.js, render bằng CPU trên VPS, không cần GPU hay Blender.

## Bản 2 sửa gì so với bản 1

| Vấn đề ở bản 1 | Bản 2 |
|---|---|
| 145–160 từ ở tốc độ 150% là 3,6–4 từ/giây, người nghe không kịp, nhất là người xem không nói tiếng Anh bản ngữ | 105–120 từ, tốc độ Kokoro 1.1. Nhanh nhưng vẫn nghe rõ |
| Nhịp chia cứng theo giây, lời đọc dài ngắn khác nhau nên hình lệch tiếng | Đọc lời trước, lấy mốc thời gian từng từ, rồi mới đặt nhịp hình theo mốc đó. Phụ đề cũng sinh ra từ mốc này |
| Tự dựng mọi thứ từ đầu | Ưu tiên dựng trên engine explainer-video (MIT, đã có mẫu `machine-cutaway-3d` chạy được trên CPU). Chỉ tự viết khi engine không hợp |
| "Không bịa cơ cấu" chỉ nằm trong phần kiểm tra cuối | Bắt buộc viết **tờ sự thật có nguồn** trước khi viết code. Mỗi nhãn, mỗi con số phải có nguồn |
| Không tính vùng giao diện TikTok/Shorts | Có vùng an toàn: trên 12%, dưới 20%, cột phải 14% (vùng nút like/share) |
| Âm thanh "tự tạo" | Dùng bộ SFX CC0 (wyzowl/sfx-kit) theo quy tắc đặt tiếng, nhạc nền hạ dưới giọng |
| Remotion | Remotion cần giấy phép công ty nếu tổ chức trên 3 người. Bản 2 mặc định dùng Playwright + ffmpeg (miễn phí) |
| Animation dễ giật hoặc lệch khi render từng khung | Bắt buộc dựng tất định: mọi chuyển động là hàm của thời gian t, không dùng đồng hồ thật, số ngẫu nhiên phải có seed |
| Bảng 3 tập: số liệu chưa chắc, máy giặt và tủ lạnh đã quá nhiều kênh làm | Đã kiểm lại số liệu và đề xuất chủ đề ít bị trùng hơn (bảng cuối file) |

## Prompt (dán nguyên khối)

```text
Build a vertical 9:16, about 40-second 3D cutaway explainer video, rendered entirely from code on a CPU-only VPS (no GPU, no Blender, no stock footage, no paid APIs).

TOPIC: [machine]
STRANGE PART: [the one surprising part inside that the video is about, e.g. "a hammer that hits the anvil 50 times a second"]
HOOK QUESTION: [one curiosity question, max 6 words, e.g. "Why does it RATTLE?"]
SHOCK NUMBER: [one real, sourced number, e.g. "~50 hits / second"]
PAYOFF: [the visible result in the final seconds, e.g. "the rusted nut breaks loose"]

STEP 0 — FACT SHEET FIRST (no code before this)
Write facts.md: every part you will show, what it does, how it moves (direction, speed, order), and every number, each with a source URL (manufacturer spec, textbook, or reputable engineering site). If a fact has no source, leave it out of the video. Mark any simplification you plan to make.

STEP 1 — ENGINE
If https://github.com/doorlessai/explainer-video is available, build on it (Three.js templates such as machine-cutaway-3d, exploded-3d; deterministic frame renderer; captions; procedural music). Read its skills/explainer-video/SKILL.md and follow it. Otherwise build one HTML page with Three.js that exposes window.renderFrame(t) and record it frame by frame with Playwright (Chromium, SwiftShader/WebGL on CPU), then encode with ffmpeg.
Deterministic rendering is mandatory: every position, rotation, opacity and counter is a pure function of time t. No requestAnimationFrame timing, no Date.now(), no unseeded Math.random(). Seeking to any frame must give the identical image.

STEP 2 — SCRIPT AND VOICE (before animation)
- 105–120 English words for about 40 seconds. Kokoro TTS, local, speed 1.1. Short sentences, active verbs, numbers spoken exactly as shown on screen.
- Sentence 1 = hook question + shock number. Each next sentence names one part and what it does. Last sentence = payoff, and its final words lead naturally back into sentence 1 for the loop.
- No filler ("in this video", "let's dive in"), no hype adjectives.
- Generate the voice, then get word-level timestamps (faster-whisper or the engine's aligner). All visual beats, captions, labels and sound cues are placed on these word times, not on guessed seconds.

STEP 3 — BEATS (times are targets; snap each beat to its spoken keyword)
0–3 s HOOK: whole machine working at real speed, problem state visible (e.g. nut stuck, label STUCK), hook question big, shock number big, machine name small.
3–6 s OPEN: camera dives in, housing splits along one clean diagonal into a cutaway; label 2–3 main parts.
6–20 s MECHANISM: one moving part per beat (1.5–2.5 s each), the active part glows in the accent colour, everything else dims. Camera keeps moving slowly (push-in or a partial orbit in ONE direction), never static, never a full spin.
20–30 s SPEED RAMP: slow motion with an on-screen speed tag (e.g. SLOW ×20) and a live counter; step up ×20 → ×8 → ×2 → REAL SPEED toward the payoff. The counter must match the motion actually on screen.
30–37 s PAYOFF: the result happens on screen, success label (e.g. FREE), payoff verb highlighted in the caption.
37–40 s LOOP: housing closes, camera returns to the exact framing of frame 1, no text on the final frame, so the cut back to the hook is invisible.

STYLE LOCK
- Background dark navy (#0b1020) with a faint grid. Machine in neutral graphite + 2 accents only: orange (#ff8a1f) for the active/moving part, teal (#19c2b4) for fluid/air/energy. Labels yellow (#ffd23f), captions white.
- Stylised clean 3D from primitives (boxes, cylinders, lathes, extrusions, tubes), soft shadows, gentle rim light, no photorealism, no clutter, no logo, no watermark, no brand names.
- Captions: bold sans-serif, 3–7 words, one line or two, keyword in the accent colour, word-by-word highlight synced to the voice.
- Labels: small uppercase, thin leader lines, each moving part labelled the first time it moves, never more than 3 labels on screen.
- Safe zones for Shorts/TikTok/Reels: nothing important in the top 12%, the bottom 20% or the right 14% of the frame. Captions sit between 14% and 30% from the top.
- Must make sense with the sound off.

SOUND
- Sound effects from wyzowl/sfx-kit (CC0): place each sound with start = moment − sync.at (divide by playback rate when slowed), mechanical hits on every visible impact, rising pitch through the speed ramp, one clean click/thud on the payoff, a reverse-whoosh into the loop cut.
- Light procedural music bed ducked about −8 dB under the voice.
- Final mix: −14 LUFS integrated, true peak ≤ −1 dBTP.

RENDER PLAN
1. Preview: 9 still frames on a contact sheet (no video) to check framing and safe zones.
2. Draft: 720×1280, 30 fps. Check timing against the voice.
3. Final: 1080×1920, 30 fps, H.264 yuv420p, AAC 48 kHz.
Log render time for each pass and the CPU model.

DELIVERABLES
1. final.mp4 (1080×1920, 30 fps).
2. facts.md with sources; script.md with word timestamps and beat list; captions.srt.
3. contact.jpg (9 frames) plus 3 labelled frames: hook, mechanism, payoff.
4. render-report.txt: render times, CPU, loudness measured with ffmpeg ebur128.
5. The source project so the next episode only swaps TOPIC, parts, script and payoff.

QC BEFORE DELIVERY (fix and re-render until all pass)
- Hook question and shock number readable within the first second.
- Every moving part labelled once; no label overlaps a caption; nothing in the safe-zone margins.
- Every number on screen appears in facts.md with a source.
- Speed tag and counter match the motion actually rendered.
- Payoff understandable with the sound off.
- Last frame matches first frame (compare the two frames; difference should be minimal).
- Same frame rendered twice is pixel-identical (determinism check).
- Loudness −14 LUFS ±1, true peak ≤ −1 dBTP.
```

## Điền sẵn 3 tập đầu (đã kiểm số liệu)

Từ ghi chú kênh trong skill: video đi sâu vào "một bộ phận lạ bên trong" ăn khách hơn video giải thích "cả cái máy chạy thế nào", và máy giặt, tủ lạnh, lò vi sóng, máy khoan đã có quá nhiều kênh làm. Vì vậy em giữ súng bắn ốc và thay 2 máy kia.

| Máy | Bộ phận lạ | Hook | Số sốc | Payoff |
|---|---|---|---|---|
| Súng bắn ốc (impact wrench) | Búa xoay va vào đe, motor không bao giờ trực tiếp vặn ốc | Why does it RATTLE? | Khoảng 2.000–3.000 cú/phút, tức 30–50 cú/giây. Lấy đúng số của một mẫu máy cụ thể và ghi nguồn | Con ốc gỉ bung ra |
| Dây an toàn ô tô | Con lắc hoặc viên bi bên trong bị nghiêng khi xe phanh gấp, đẩy cần gài khóa bánh răng cuộn dây | Why does it LOCK when you yank it? | Khóa trong vài phần nghìn giây (lấy số từ tài liệu nhà sản xuất) | Dây khóa cứng, kéo chậm thì lại ra |
| Bút bi bấm | Cam xoay có rãnh răng, mỗi lần bấm xoay nửa nấc | How does ONE button do two things? | Ghi lại số nấc răng và góc xoay đo trên một mẫu bút cụ thể | Ngòi bút thò ra rồi thụt vào |

Nếu vẫn muốn làm máy giặt hoặc tủ lạnh, em sửa lại số liệu như sau:
- **Máy giặt:** 1.600 vòng/phút là đúng (máy cửa trước cao cấp). Nhưng payoff "quần áo gần khô" là nói quá: vắt xong quần áo vẫn còn khoảng một nửa trọng lượng là nước. Bộ phận lạ đáng làm là **khối bê tông đối trọng** đặt trong máy để chống rung.
- **Tủ lạnh:** "Moves heat, not cold" đúng. Nhưng nhiều tủ lạnh đời mới đặt dàn nóng ở hai bên hông chứ không ở mặt sau, nên hook nên là "Why are the SIDES warm?" hoặc ghi rõ đây là loại tủ có dàn nóng phía sau. Nhiệt độ ngăn mát 3 °C là hợp lý (khuyến nghị dưới 4 °C).

## Nhịp sản xuất

- **Tập 1:** dựng khung tái sử dụng: nền tối, nhãn, phụ đề, thanh tốc độ, bộ đếm, vùng an toàn, phần âm thanh. Tốn công nhất.
- **Từ tập 2:** chỉ đổi tờ sự thật, bộ phận 3D, kịch bản và payoff. Ước tính 40–60 phút một tập (chủ yếu là dựng hình bộ phận).
- **Thời gian render đã đo:** mẫu `machine-cutaway-3d` dài 24 giây, khổ 1080×1920, mất khoảng 5 phút trên CPU cloud. Một video 40 giây ước khoảng 8–10 phút cho bản cuối. Bản nháp 720p nhanh hơn khoảng 2 lần.
