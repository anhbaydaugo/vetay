---
name: sketchcast
description: Viết kịch bản và làm trọn một video vẽ tay tiếng Việt (nét mực vẽ dần theo lời đọc, tô màu pastel, phụ đề karaoke, nhạc nền, âm thanh hiệu ứng), bản ngang 16:9 kèm bản dọc 9:16 cho Reels/TikTok/Shorts, caption và bình luận ghim nguồn. Từ tìm hiểu chủ đề đến kịch bản (có chấm bằng người đọc lạnh và người kiểm chứng), giọng đọc, đồ vật vẽ tay, dàn trang, hiệu ứng (dải chặng, trang mở đầu, loại giấy, tua năm, số đếm, biểu đồ, dạ quang), xuất video. Dùng khi người dùng nói "làm video", "làm video <chủ đề>", "viết kịch bản", "làm reel", "video vẽ tay", "làm lại cảnh...", "sửa video...", hoặc mới tải thư mục về và muốn bắt đầu.
---

# sketchcast: viết kịch bản và làm video vẽ tay

**Thư mục kênh** = thư mục đang mở trong Claude Code (có `brand/`, `kenh.md`, `videos/`). `<sk>` = `.claude/skills/sketchcast` khi đứng ở thư mục kênh; trong thư mục video (`videos/<dir>/`) thì `<sk>` = `../../.claude/skills/sketchcast`. Mọi lệnh `node <sk>/scripts/...` chạy **từ thư mục video**, trừ khi ghi khác. Khoá kie.ai tự tìm trong `.env` của thư mục kênh (dòng `KIE_API_KEY=...`).

Đọc trước: `cai-dat.json` (chế độ làm video và dạng long/short, xem mục "Cài đặt"), `kenh.md` (kênh nói với ai, lời hứa, cách kết, hashtag). Ví dụ có thật: `examples/` (10 video mẫu theo ngành, danh sách ở `examples/README.md`): trước khi viết script.json, objects.json, scenes.json thì đọc 1–2 mẫu gần chủ đề nhất. Khi viết kịch bản: `references/kich-ban.md`. Khi chấm: `references/cham.md`. Khi dàn cảnh: `references/dan-canh.md`. Khi viết caption: `references/caption.md`. Gặp lỗi: `references/loi-hay-gap.md`.

## Lần đầu dùng (chưa có `kenh.md`, hoặc thiếu `.claude/skills/sketchcast/scripts/node_modules`)
Làm lần lượt từng bước; xong mỗi bước báo ngắn cho người dùng (✓ hoặc cần họ làm gì).
1. Kiểm tra máy có đủ: `node -v` (cần 18 trở lên), `ffmpeg -version`. Chỉ chế độ `ai` mới cần thêm `python --version` (3.10 trở lên) và `python -c "import faster_whisper, librosa"`; chế độ `tu-lieu` thì bỏ qua Python. Thiếu gì thì chỉ cho người dùng cài (Windows: `winget install OpenJS.NodeJS.LTS Gyan.FFmpeg Python.Python.3.12`; Mac: `brew install node ffmpeg python`; gói Python: `pip install faster-whisper librosa numpy`). Được phép thì chạy giúp họ.
2. Từ thư mục kênh: `node .claude/skills/sketchcast/scripts/init-channel.mjs` (cài gói cho các script, tạo `kenh.md`, `.env`; không ghi đè thứ đã có).
3. Khoá kie.ai (vẽ hình, đọc giọng, tạo nhạc đều chạy qua kie.ai). `.env` đã có khoá, hoặc `cai-dat.json` để `"che_do": "tu-lieu"` (người dùng tự có ảnh, giọng, srt), thì bỏ qua bước này. Chưa có thì hỏi người dùng đã có tài khoản kie.ai chưa:
   - **Chưa có:** hướng dẫn từng bước: vào https://kie.ai, bấm đăng ký (dùng tài khoản Google cho nhanh), nạp credit ở mục Billing (video 30 giây tốn khoảng 30–50 credit), rồi vào https://kie.ai/api-key bấm tạo khoá và chép lại.
   - **Có rồi:** lấy khoá ở https://kie.ai/api-key.
   - Rồi nhờ họ mở file `.env` trong thư mục này, dán khoá vào sau `KIE_API_KEY=` và lưu lại (mở bằng Notepad hoặc bất kỳ trình soạn chữ nào). Nếu họ dán khoá vào khung chat thì ghi giúp vào `.env`, đừng nhắc lại khoá trong câu trả lời. Không đọc khoá ra màn hình.
4. Hỏi người dùng vài câu ngắn rồi điền `kenh.md`: tên kênh, nói chuyện với ai, đăng ở đâu, muốn kết video thế nào. Muốn đổi màu, chữ, kiểu bút thì sửa `brand/style.json` (xem `references/dan-canh.md`).
5. Dựng thử video mẫu, không tốn credit, để chắc máy đã chạy được: từ thư mục kênh chép `.claude/skills/sketchcast/examples/ban-hang` sang `videos/thu-mau`, rồi trong `videos/thu-mau`: `node ../../.claude/skills/sketchcast/scripts/compose.mjs` → `npx hyperframes render -f 30 -o renders/raw.mp4 --quiet` → `node ../../.claude/skills/sketchcast/scripts/master.mjs renders/raw.mp4 renders/thu-mau.mp4 1.5 --sfx .work/sfx.json`. Ra `renders/thu-mau.mp4` (khoảng 27 giây) là xong; mở cho người dùng xem. Lỗi thì sửa theo thông báo (thường do thiếu ffmpeg hoặc chưa cài gói).
6. Nhạc nền (không bắt buộc): chép một bài mp3 họ có quyền dùng vào `brand/music/nhac-kenh.mp3`, hoặc tạo bằng AI (`node .claude/skills/sketchcast/scripts/setup-brand.mjs` từ thư mục kênh, khoảng 12 credit, chỉ chạy khi họ đồng ý).
7. Báo người dùng đã sẵn sàng, gợi ý câu đầu tiên (chế độ `tu-lieu`: "Làm video từ tư liệu trong videos/<thư mục>"; chế độ `ai`: "Làm video về <chủ đề>"), và dặn: lần sau mở Claude Code ở đúng thư mục này.

## Cài đặt (`cai-dat.json` ở thư mục kênh)
| Khoá | Giá trị | Ý nghĩa |
|---|---|---|
| `che_do` | `tu-lieu` (mặc định) / `ai` | `tu-lieu`: người dùng tự chuẩn bị ảnh + giọng đọc full + file srt, không tốn credit → làm theo mục "Chế độ tư liệu có sẵn". `ai`: làm từ chủ đề như mục 0–9 (tốn credit kie.ai). |
| `dang_video` | `long` (mặc định) / `short` | `long`: ngang 16:9, 1920×1080. `short`: dọc 9:16, 1080×1920 (Shorts, Reels, TikTok). Chế độ `ai` + `short` = chỉ làm Reel (mục 7, "Chỉ làm Reel"). |
| `hieu_ung_anh` | `ve` / `hien` / `bat` | Cách mỗi ảnh xuất hiện (chế độ `tu-lieu`): nét mực vẽ dần rồi hiện màu / hiện dần / bật vào. Ảnh chụp, ảnh nhiều màu tối thì `hien` đẹp hơn `ve`. |
| `phu_de` | `true` / `false` | In phụ đề từ file srt lên hình hay không. |
| `nhac_nen` | `true` / `false` | Lót `brand/music/nhac-kenh.mp3` (nếu có). |
| `may_quay_day_nhe` | `true` / `false` | Khung đẩy vào thật chậm trên mỗi ảnh. |
| `giay_ve_toi_da` | số giây | Hiệu ứng `ve`: vẽ xong mỗi ảnh trong tối đa bấy nhiêu giây. |
Người dùng nói "đổi sang short", "làm bản dọc", "tắt phụ đề"... thì sửa đúng khoá trong file này (giữ các dòng ghi chú `_...`). Muốn một lần khác cài đặt thì thêm `--short` / `--long` vào lệnh, không cần sửa file.

## Chế độ tư liệu có sẵn (ảnh + giọng + srt của người dùng, không tốn credit)
Không tìm hiểu, không viết kịch bản, không gọi kie.ai. Người dùng chuẩn bị:
```
videos/<ngày>-<tên>/tu-lieu/
  anh/          ảnh theo thứ tự tên file: 01.png, 02.jpg, ... (đặt tên có số đứng đầu, 01 02 ... 10 11)
  giong.mp3     MỘT file giọng đọc đầy đủ (mp3, wav, m4a...)
  phu-de.srt    MỘT file phụ đề khớp với file giọng đó
  loi-thoai.txt (nên có) lời thoại, mỗi đoạn = một ảnh (chép phần Voice Script từ tài liệu mtc / mtm)
  ghep-anh.txt  (không bắt buộc) mỗi dòng "<tên ảnh> <số thứ tự câu phụ đề mà ảnh bắt đầu>", ví dụ "05.png 23"
  tu-khoa.txt   (Claude tự viết) 3–5 từ khoá chính, mỗi dòng một từ/cụm, viết đúng như trong lời đọc: phát âm nhấn khi từ đó được đọc lần đầu
```
- **Âm thanh (chốt theo người dùng):** không có tiếng chuyển cảnh (`sfxGain.whoosh: false` trong `brand/style.json`); tiếng bút vẽ nhỏ (`scribble: -22`, bằng nửa mức cũ). Trước khi chạy `tu-lieu.mjs`, nếu chưa có `tu-khoa.txt` thì **Claude đọc `loi-thoai.txt` (hoặc file srt) và viết `tu-khoa.txt` gồm 3–5 từ khoá chính** của cả video: khái niệm, con số hoặc tên gọi then chốt, rải đều trong video (cách nhau ít nhất vài câu), chép đúng chữ như trong phụ đề. **Không thêm quá 5**, không chọn từ phụ, không đặt hai từ khoá sát nhau: âm nhấn dày sẽ gây khó chịu. Script chỉ lấy 5 dòng đầu, bỏ từ khoá cách từ khoá khác dưới 6 giây, và báo từ nào không tìm thấy trong phụ đề. Báo người dùng các từ khoá đã chọn; họ muốn đổi thì sửa file rồi chạy lại.
- Người dùng chỉ đưa đường dẫn thư mục bất kỳ trên máy (ví dụ `D:\video\bai-1`) → tạo `videos/<ngày hôm nay>-<slug>/tu-lieu/` và chép tư liệu vào đúng chỗ (ảnh vào `anh/`). Không di chuyển hay xoá file gốc của họ.
- Ảnh khớp với lời thế nào: có `ghep-anh.txt` thì theo file đó; có `loi-thoai.txt` thì dò từng đoạn trong chữ của file srt (khớp cả khi srt cắt câu khác, đọc số thành chữ) và đổi ảnh đúng đầu mỗi đoạn, số đoạn phải bằng số ảnh; số ảnh = số dòng phụ đề thì mỗi ảnh một dòng; còn lại thì chia đều các ảnh theo thời lượng giọng, mỗi lần đổi ảnh rơi đúng đầu một câu phụ đề. Người dùng muốn ảnh đổi đúng câu nào thì giúp họ viết `ghep-anh.txt` (đọc file srt, hỏi ảnh nào đi với ý nào).
- Chạy từ thư mục kênh (một lệnh làm hết: dựng project, chuyển ảnh và giọng, dàn cảnh, xuất video, nhạc nền):
```
node .claude/skills/sketchcast/scripts/tu-lieu.mjs videos/<dir>            (theo cai-dat.json)
node .claude/skills/sketchcast/scripts/tu-lieu.mjs videos/<dir> --short    (lần này làm dọc)
node .claude/skills/sketchcast/scripts/tu-lieu.mjs videos/<dir> --khong-phu-de (lần này không in phụ đề, ví dụ ảnh có chữ ở đáy; --phu-de để bật)
node .claude/skills/sketchcast/scripts/tu-lieu.mjs videos/<dir> --chuan-bi (chỉ chuẩn bị, chưa xuất: xem thử bằng npx hyperframes preview trong thư mục video)
```
  Ra `videos/<dir>/renders/<tên>.mp4` (bản short: `<tên>-short.mp4`) và ảnh bìa `.jpg` cùng tên. Video dài khoảng 2 phút xuất cho mỗi phút video: chạy nền.
- Kiểm tra: trích 4–6 khung hình (`ffmpeg -ss <giây> -i <video> -frames:v 1 ...`) xem ảnh đúng thứ tự, không bị cắt, phụ đề đọc được. Lỗi thì đọc dòng `LỖI:` và giải thích bằng lời dễ hiểu (thiếu file, 2 file giọng, srt sai định dạng...).
- Sửa sau đó: đổi ảnh / giọng / srt trong `tu-lieu/` rồi chạy lại cùng lệnh (ảnh không đổi thì không xử lý lại). Muốn tinh chỉnh một cảnh (to hơn, thêm chữ, khoanh tròn) thì chạy `--chuan-bi`, sửa `scenes.json` theo `references/dan-canh.md` (chú ý: chạy lại `tu-lieu.mjs` sẽ ghi đè scenes.json), rồi `node <sk>/scripts/compose.mjs` → render → master như mục 6.
- Báo người dùng: đường dẫn video + ảnh bìa, chi phí 0 credit, và nhờ họ xem lại chỗ đổi ảnh có khớp lời không.

## 0. Chủ đề và thư mục (chế độ `ai`)
- Chủ đề do người dùng nêu. Thư mục: dòng của chủ đề đó trong bảng "Đã làm" của `kenh.md`; chưa có thì tạo `videos/<ngày hôm nay>-<slug>/` và thêm một dòng vào bảng.
- Chưa có `research.md` → tìm hiểu chủ đề trước (tìm trên web, đọc nguồn gốc: báo lớn, cơ quan nhà nước, nghiên cứu). Ghi `research.md` gồm: **một ý mang về** (một câu), các dữ kiện (mỗi dòng một dữ kiện kèm nguồn, ngày, link), chuyện hoặc ví dụ cụ thể dùng được, và mục **phải kiểm lại trước khi đăng** (tin đang diễn biến, điều chưa chắc). Không viết kịch bản khi chưa có nguồn.
- research.md có mục "phải kiểm lại trước khi đăng" → kiểm lại ngay, trước khi viết.
- Nhạc nền: mọi video dùng chung `brand/music/nhac-kenh.mp3` nếu có. Không tạo nhạc riêng cho từng video. Không có thì bỏ `--music` ở bước 6, 7.
- Âm thanh hiệu ứng: `brand/sfx/` (danh mục `brand/sfx/README.md`). Muốn thêm tiếng (con dấu, chuông, lật giấy...) thì ghi `"sfx": "<tên>"` vào món đồ trong scenes.json (thêm `"sfxAt"` nếu muốn trễ vài giây); tiếng bút vẽ (nhỏ) và tua năm vẫn tự có, tiếng lật trang đã tắt (`sfxGain.whoosh: false`). Âm nhấn: chỉ 3–5 lần cả video, đặt `"sfx": "ding"` vào món đồ minh hoạ từ khoá chính, cách nhau ít nhất 6 giây; không rải tiếng cho mọi món.

## 1. Kịch bản → chấm → sửa
- Viết `script.json` theo `references/kich-ban.md`.
- Chấm theo `references/cham.md`: người đọc lạnh (dễ hiểu, hấp dẫn, bớt bất an) rồi người kiểm chứng (từng khẳng định khớp nguồn). Chưa đạt thì viết lại, tối đa 3 vòng.
- Người dùng chỉ bảo "viết kịch bản", hoặc dặn "cho mình duyệt trước" → dừng ở đây, gửi kịch bản dạng đọc được (từng cảnh: chặng, lời thoại, hình sẽ vẽ), kèm điểm chấm, và chờ. Bảo "làm video" thì làm tiếp luôn.

## 2. Dựng project
```
node .claude/skills/sketchcast/scripts/new-project.mjs videos/<dir>      (từ thư mục kênh, rồi cd vào videos/<dir>)
```
Giữ nguyên research.md, script.json, notes.md đã có; chép giao diện kênh (style.json), font.

## 3. Giọng đọc (bắt đầu sớm, chạy nền)
```
node <sk>/scripts/voice.mjs            # đọc theo đoạn 60–90 s, kiểm tra giọng bị trôi, tự đọc lại đoạn lỗi
python -I <sk>/scripts/words.py .       # cắt vo-N.mp3 theo cảnh + words.json (mốc thời gian từng chữ)
node <sk>/scripts/sentences.mjs         # in từng câu của từng cảnh kèm số thứ tự và giây bắt đầu
```
- Đọc mọi dòng "heard" so với kịch bản: tên riêng, con số, câu bị bỏ hoặc lặp. Đọc sai thật → viết lại câu đó cho dễ đọc (tên riêng đầu câu, số viết bằng chữ) rồi `voice.mjs --only N`.
- `WARNING chunk N still drifts` → viết lại các câu ở giây được báo (thường do chữ tiếng Anh, chuỗi số dài) rồi `--only N`. `--max 70` nếu trôi lặp lại.

## 4. Đồ vật vẽ tay và hình thật
- Viết `objects.json` theo `references/dan-canh.md`: đồ vật từng cảnh, **không chữ, không logo**. Gom 3–6 đồ vật nhỏ của một cảnh vào một tấm (`"split": true`) cho rẻ.
- Người nổi tiếng: object có `"person": "<tên trên Wikipedia>"` → vẽ theo phong cách kênh từ ảnh công khai. Xem kỹ độ giống so với ảnh gốc (ghi ở `.work/people.md`), không giống thì vẽ lại hoặc bỏ người đó.
- Hình thật (không phải vẽ): `node <sk>/scripts/get-image.mjs logo "OpenAI"` (logo chính thức), `get-image.mjs shot <url> <id> --at "<chữ trên trang>"` (chụp tiêu đề bài báo, nghiên cứu làm mẩu báo), `get-image.mjs photo <url> <id>` (ảnh công khai). Mở từng ảnh xem: chữ đọc được, không có thông tin riêng tư. Nguồn tự ghi vào `assets/img/SOURCES.md` → đưa vào bình luận ghim.
- `node <sk>/scripts/gen-objects.mjs` (mọi thứ còn thiếu) hoặc `gen-objects.mjs <id> ...` (vẽ lại). Xem `.work/objects.jpg`: sai thời kỳ, có chữ lạ, dính nhau, méo, khác nét vẽ → vẽ lại. kie báo bận thì chạy lại.

## 5. Dàn trang và thời gian
- Viết `scenes.json` theo `references/dan-canh.md` (đọc kỹ mục "Đạo diễn hình"), dùng giây thật từ `sentences.mjs`.
- `node <sk>/scripts/compose.mjs --preview` → xem `.work/layout/*.jpg` (đỏ = phụ đề, xanh dương = dải chặng, vạch xanh lá = vùng an toàn cho bản dọc). Sửa đến khi gọn, to, có một điểm nhìn chính, không đè nhau.
- `node <sk>/scripts/compose.mjs` → `npx hyperframes lint` (0 lỗi) → `npx hyperframes snapshot --at <2–3 mốc mỗi cảnh, gồm 0.1 và 1.5> --no-end --describe false -o .work/snap` → xem contact sheet: thứ tự vẽ khớp lời, trang mở đầu rõ ở 0,1 s, chặng khoanh đúng, năm tua đúng, không gì bị cắt. Sửa và dựng lại.

## 6. Xuất video dài
```
npx hyperframes render -f 30 -o renders/raw.mp4 --quiet           (chạy nền, khoảng 2 phút cho mỗi phút video)
node <sk>/scripts/master.mjs renders/raw.mp4 renders/<slug>.mp4 1.5 --sfx .work/sfx.json --music ../../brand/music/nhac-kenh.mp3 --music-from <0|30|60|90>
```
Poster ở giây 1,5 = trang mở đầu đã gạch chân (dùng làm ảnh bìa). Đổi `--music-from` giữa các video để đoạn mở nhạc không lặp lại y hệt. Mỗi lần chỉ render một video.

## 7. Bản dọc cho Reels
- Chọn 2–3 cảnh liên tiếp đứng được một mình (45–60 s); `teaser.title` và `teaser.cta` trong script.json.
- **Chỉ làm Reel** (không có video dài): viết kịch bản 45–60 s, 2–4 cảnh, rồi chạy `--vertical` với tất cả các cảnh và bỏ bước 6.
```
node <sk>/scripts/compose.mjs --vertical s2,s3
npx hyperframes render teaser -f 30 -o renders/raw-reel.mp4 --quiet
node <sk>/scripts/master.mjs renders/raw-reel.mp4 renders/<slug>-reel.mp4 1 --sfx .work/sfx-teaser.json --music ../../brand/music/nhac-kenh.mp3 --music-from <n>
```
- Snapshot thư mục `teaser/` 3–4 mốc: thứ quan trọng nằm trong khung, không bị cắt mép.

## 8. Caption và bình luận ghim
`references/caption.md` → `caption.txt` gồm 3 khối: `=== Caption video dài ===`, `=== Caption Reel ===`, `=== Bình luận ghim ===`.

## 9. Kiểm tra cuối và giao
- Chấm video theo `references/cham.md`. Sửa nếu có lỗi nặng.
- `node <sk>/scripts/cost.mjs` → chi phí credit.
- Cập nhật dòng của video trong bảng "Đã làm" của `kenh.md` (trạng thái "Đã làm video", tiêu đề cuối cùng). Lỗi mới gặp và cách sửa → `references/loi-hay-gap.md`.
- Trả lời người dùng: đường dẫn 2 video + 2 poster, dán nguyên caption, chi phí, điều chưa kiểm chứng được hoặc phải kiểm lại trước khi đăng, và nhờ họ nghe lại cách đọc tên riêng (bạn không nghe được).

## Luật cứng
- Không chữ do AI vẽ trong đồ vật: mọi chữ là item `text` (code viết, đúng dấu). Đồ vật có chữ lạ → vẽ lại.
- Người thật: chỉ vẽ khi có ảnh công khai làm mẫu và thật cần thiết; còn không, kể bằng đồ vật, bối cảnh, tên viết tay.
- Không logo do AI tự vẽ. Cần nhắc thương hiệu thì viết tên bằng item `text`.
- Không vẽ nguồn, chú thích, nhãn chương lên hình. Nguồn để ở bình luận ghim.
- Không nhắc công cụ làm video trong video hay caption.
- Lỗi của script trong `scripts/`: sửa tận gốc trong skill (không vá tay trong index.html) và ghi vào `references/loi-hay-gap.md`.
- Thêm kiểu hình hay hiệu ứng mới vào `compose.mjs` thì thêm luôn vào `references/dan-canh.md`, để lần sau còn biết mà dùng.
- Tốn credit (ảnh, giọng, nhạc): báo trước cho người dùng ước tính, sau mỗi bước báo số đã tiêu (`cost.mjs`). kie.ai báo 401 → dừng, nhờ người dùng tự cập nhật khoá trong `.env`.
