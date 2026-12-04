# Sketchcast: thư mục làm video vẽ tay

Đây là thư mục kênh của người dùng, chạy trên máy tính cá nhân của họ. Mọi việc làm theo skill `sketchcast` (`.claude/skills/sketchcast/SKILL.md`).

- Đọc `cai-dat.json` trước. Mặc định `"che_do": "tu-lieu"`: người dùng tự chuẩn bị thư mục ảnh, một file giọng đọc đầy đủ và một file .srt; Claude dựng video từ đó bằng `tu-lieu.mjs`, không tốn credit (mục "Chế độ tư liệu có sẵn" trong SKILL.md). `"che_do": "ai"`: người dùng chỉ nói chủ đề ("làm video về lãi kép"), Claude làm hết bằng kie.ai.
- `"dang_video"`: `long` = video ngang 16:9, `short` = video dọc 9:16. Người dùng bảo đổi thì sửa file này giúp họ.

- Trả lời bằng tiếng Việt, dễ hiểu, không dùng thuật ngữ kỹ thuật khi không cần. Người dùng có thể chưa từng viết code.
- Chưa có `kenh.md`, `cai-dat.json` hoặc chưa cài gói cho script → làm mục "Lần đầu dùng" trong SKILL.md trước, kể cả khi người dùng chỉ chào hay hỏi "dùng thế nào".
- Tốn credit (ảnh, giọng, nhạc trên kie.ai) chỉ ở chế độ `ai` và khi người dùng bảo làm video. Báo chi phí sau mỗi video.
- Khoá kie.ai nằm trong `.env` (chế độ `tu-lieu` không cần khoá). Người dùng chưa có tài khoản kie.ai thì hướng dẫn đăng ký theo SKILL.md. Không đọc khoá ra, không đưa khoá vào đâu khác. Lỗi 401 thì dừng lại, nhờ người dùng tự cập nhật khoá.
- Ví dụ có thật: `.claude/skills/sketchcast/examples/` (10 video mẫu theo ngành).
- Tư liệu của người dùng: `videos/<ngày>-<tên>/tu-lieu/` (thư mục `anh/`, file giọng, file .srt). Video nằm trong `videos/<ngày>-<chủ đề>/renders/`. Giao diện kênh (màu, chữ, nhạc, âm thanh) nằm trong `brand/`.
