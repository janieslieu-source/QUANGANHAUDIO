---
name: cap-nhat-app
description: >-
  Quy trình chuẩn để sửa / thêm tính năng cho app Quản lý bảo hành Quang Anh
  (file index.html) rồi đưa lên cho chủ app dùng. BẮT BUỘC dùng skill này mỗi khi
  sửa index.html, thêm nút / tính năng, sửa lỗi, hoặc chủ app yêu cầu một thay đổi
  trong app — kể cả khi yêu cầu chỉ là một câu ngắn bằng tiếng Việt như "thêm nút
  X", "sửa chỗ Y", "app bị lỗi Z". Skill bảo đảm: tăng APP_BUILD, kiểm tra cú pháp,
  chạy thử Playwright + chụp hình từng bước, commit đúng nhánh, tạo PR, tự gộp vào
  main, và báo lại bằng tiếng Việt đơn giản. Đừng bỏ qua skill này dù thay đổi nhỏ.
---

# Cập nhật app Quang Anh – quy trình chuẩn

App là **một file duy nhất** `index.html` (HTML + CSS + JavaScript thuần trong 1 hàm
tự chạy), chạy trên GitHub Pages, dữ liệu Firebase Firestore (mất mạng thì lưu tạm
`localStorage`). Chủ app **không rành kỹ thuật** — mọi trả lời phải bằng **tiếng Việt
đơn giản, tránh từ chuyên môn**. Đọc kỹ `CLAUDE.md` ở gốc repo để hiểu nghiệp vụ
(các bộ phận, tab, collection Firestore, quy trình phiếu…) trước khi sửa logic.

Làm theo đúng 6 bước dưới đây, không bỏ bước nào. Lý do từng bước nằm ngay bên cạnh
để hiểu *vì sao*, không phải làm máy móc.

## 1. Sửa code trong `index.html`

- Tìm đúng hàm / khối cần sửa (dùng Grep theo tên hàm, id, hoặc chữ tiếng Việt trên
  giao diện). App rất dài nên **đọc quanh chỗ sửa** để không phá logic khác.
- Giữ nguyên phong cách code sẵn có (biến ngắn, hàm mũi tên, `$`/`q` để lấy DOM,
  `put`/`putMany`/`delDoc` để ghi dữ liệu, `toast` để báo, `esc` để chống lỗi HTML).
- Thêm comment tiếng Việt ngắn cho đoạn mới, để người sau đọc hiểu.

## 2. Tăng `window.APP_BUILD` — BẮT BUỘC mỗi lần sửa

Ở đầu thẻ `<script>` có dòng `window.APP_BUILD = "YYYY-MM-DD.NNN";`. **Luôn tăng số
cuối** (ví dụ `.174` → `.175`). Nếu không tăng, điện thoại chủ app **không tự tải
bản mới**, chú sẽ không thấy thay đổi.

```bash
# Xem số build hiện tại
grep -o 'window.APP_BUILD = "[^"]*"' index.html | head -1
# Tăng số cuối (thay số cũ/mới cho đúng)
sed -i 's/window.APP_BUILD = "2026-12-30.174";/window.APP_BUILD = "2026-12-30.175";/' index.html
```

## 3. Kiểm tra cú pháp (phải `scripts:1 errors:0`)

App chỉ có 1 khối script thật; nếu lỗi cú pháp thì cả app trắng màn hình. Luôn chạy:

```bash
cd /home/user/QUANGANHAUDIO && node -e 'const fs=require("fs");const t=fs.readFileSync("index.html","utf8");let n=0,e=0;for(const m of t.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(/\bsrc=/.test(m[1]))continue;n++;try{new Function(m[2]);}catch(x){e++;console.log("ERR:",x.message);}}console.log("scripts:"+n,"errors:"+e);'
```

Thấy `errors:0` mới đi tiếp. Có lỗi thì sửa cho hết rồi chạy lại.

## 4. Chạy thử bằng Playwright + chụp hình từng hành động — BẮT BUỘC

Chủ app cần **nhìn thấy** tính năng chạy. Xem `references/playwright-test.md` để biết
mẫu đầy đủ (giả lập điện thoại, chặn mạng Firebase, đặt dữ liệu mẫu qua
`localStorage`, mở đúng tab/bộ phận, bấm nút, chụp hình).

- Viết test ở thư mục scratchpad, **không** để file test trong repo.
- **Kiểm tra bằng dữ liệu** (đọc lại `localStorage` sau thao tác) để chắc logic đúng,
  đừng chỉ nhìn hình.
- Chụp 1–3 hình các bước chính rồi gửi chủ app bằng `SendUserFile`.

## 5. Commit → nhánh làm việc → PR → tự gộp vào `main`

Chủ app đã cho phép **"Từ giờ tự gộp"**, nên gộp luôn, không hỏi lại.

- Nhánh làm việc: `claude/pensive-wozniak-7nfymk` (không push nhánh khác nếu chưa được phép).
- **KHÔNG force push** (trừ bước đồng bộ lại nhánh sau khi PR đã gộp).
- **KHÔNG ghi tên model AI** vào commit / PR / code.
- **KHÔNG đưa dữ liệu khách, file Excel của khách, mật khẩu, file khóa ký APK
  (`release.jks`) lên GitHub** — kho này công khai.
- Cuối commit / PR phải có dòng attribution theo `CLAUDE.md` và system prompt.

Trình tự (push xong, xác nhận PUSHED rồi mới tạo PR, nếu không sẽ lỗi "No commits between"):

```bash
cd /home/user/QUANGANHAUDIO && git add -A && git commit -q -F - <<'EOF'
<Tiêu đề ngắn tiếng Việt>

<Mô tả thay đổi + đã test Playwright ra sao>

Co-Authored-By: <dòng theo system prompt>
Claude-Session: <link theo system prompt>
EOF
for i in 1 2 3 4; do git push origin claude/pensive-wozniak-7nfymk && break || sleep $((i*3)); done && echo PUSHED
```

```bash
cd /home/user/QUANGANHAUDIO && PRN=$(gh api -X POST repos/janieslieu-source/QUANGANHAUDIO/pulls \
  -f title='<Tiêu đề>' -f head=claude/pensive-wozniak-7nfymk -f base=main \
  -f body='<Mô tả + footer PR theo system prompt>' -q .number) && echo "PR #$PRN" \
  && sleep 3 && gh api -X PUT repos/janieslieu-source/QUANGANHAUDIO/pulls/$PRN/merge -f merge_method=squash -q '.merged,.message' \
  && git fetch origin main -q && git reset --hard origin/main \
  && for i in 1 2 3 4; do git push --force-with-lease origin claude/pensive-wozniak-7nfymk && break || sleep $((i*3)); done \
  && git log --oneline -1
```

Lưu ý GitHub: dùng `gh api` REST (không dùng `gh pr`/`gh issue`/`gh repo`/GraphQL).
Chỉ thao tác trong repo `janieslieu-source/QUANGANHAUDIO`.

## 6. Báo lại cho chủ app bằng tiếng Việt đơn giản

- Gửi **link PR** và số **build mới** (ví dụ b2026-12-30.175).
- Nói ngắn gọn **đã thêm/sửa gì**, và **các bước chú bấm để dùng** (mở tab nào, bấm nút nào).
- Nhắc chú **đóng/mở lại app** đến khi thấy số build mới thì tính năng mới hiện.
- Gửi kèm hình chụp minh hoạ.

## Mẫu cố định cần giữ nguyên

- **Báo giá (BÁO GIÁ SẢN PHẨM)**: form chuẩn của công ty, chủ app đã duyệt – xem
  `references/mau-bao-gia.md`. Do hàm `openQuote` sinh ra. **Không đổi bố cục / màu /
  thứ tự cột / chân trang** trừ khi chủ app yêu cầu rõ.

## Quy tắc vàng (đừng quên)

- Mỗi lần sửa index.html → **tăng APP_BUILD** + **kiểm cú pháp** + **test Playwright có hình**.
- Trả lời **tiếng Việt đơn giản**, chủ app không rành kỹ thuật.
- **Tự gộp vào main**, báo link PR. Không force push (trừ đồng bộ sau gộp). Không ghi tên model. Không đưa dữ liệu khách / khóa APK lên GitHub.
