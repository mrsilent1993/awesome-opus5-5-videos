# Thử Sculta: hộp số hành tinh 5:1

Sculta (https://github.com/wrong-nebula/sculta, GPL-3.0) tạo khối 3D bằng vài dòng chữ, không cần Blender hay GPU.
Vai trò trong dây chuyền: **tạo hình**. Three.js vẫn lo ánh sáng, chuyển động, chữ và quay phim.

1. `./cai-sculta.sh` (máy mới, một lần)
2. `sculta eval --strict --critique --scene --out hop-so.glb hop-so.sculta`
3. `cd web && npm i`, rồi `node quay.mjs stills 0.5,6.5` hoặc `node quay.mjs video thu-sculta.mp4`

Kinh nghiệm
- Mặt cắt tô màu: giao khối gốc với tấm mỏng 0,12 mm đặt đúng mặt cắt.
- `revolve` cho vòng rỗng phải lặp lại điểm đầu ở cuối, nếu không sẽ đặc ruột.
- Đo khe hở: `assert clearance(a, b) > 0.05`. Ở đây răng hành tinh cách bánh mặt trời 0,073 mm, cách vành răng 0,048 mm.
- Cảnh báo PART_INTERSECTION giữa các món còn đặt chung ở gốc toạ độ là bình thường; Three.js mới xếp chúng vào chỗ.
