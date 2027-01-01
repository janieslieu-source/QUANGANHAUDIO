---
name: sua-app
description: Quy trình sửa app Quản lý bảo hành Quang Anh (index.html) – tăng APP_BUILD, kiểm tra cú pháp, chạy thử Playwright có hình chụp từng bước, commit → PR → tự gộp vào main, báo chủ app bằng tiếng Việt đơn giản. Dùng mỗi khi chủ app yêu cầu thêm / sửa tính năng trong app.
---

# Sửa app Quang Anh – quy trình chuẩn

Đọc `CLAUDE.md` ở gốc kho trước (quy tắc + mô tả từng tính năng). Các bước dưới đây làm theo thứ tự.

## 1. Chuẩn bị nhánh
- Lấy bản mới nhất: `git fetch origin main`, rồi tạo nhánh làm việc từ `FETCH_HEAD`.
- Nhánh cũ mà yêu cầu gộp (PR) đã gộp rồi → KHÔNG force push; tạo nhánh mới `claude/<chủ-đề>-$(date +%s)`.

## 2. Tìm chỗ cần sửa
- App là 1 file `index.html` (HTML + CSS + JS thuần trong 1 hàm tự chạy, rất dài) → dùng `grep -n` theo tên hàm / id / chữ hiển thị, chỉ đọc đoạn liên quan (`sed -n a,bp`).
- Tên hàm, id, trường dữ liệu: tra trong `CLAUDE.md`.

## 3. Sửa
- Sửa đúng chỗ, giữ kiểu viết sẵn có (hàm ngắn 1 dòng, `esc()` cho chữ người dùng, `toast()` báo lỗi).
- **Bắt buộc tăng `window.APP_BUILD`** (đầu thẻ `<script>`, dạng `"YYYY-MM-DD.N"` – cùng ngày thì tăng N, ngày mới thì `.1`) để điện thoại tự tải bản mới.
- Tính năng mới / thay đổi đáng kể → thêm hoặc sửa 1 gạch đầu dòng trong `CLAUDE.md`.
- KHÔNG đưa dữ liệu khách, file Excel của khách, mật khẩu, `release.jks` lên GitHub (kho công khai).

## 4. Kiểm tra cú pháp
```bash
python3 .claude/skills/sua-app/tach_script.py index.html /tmp/app.js && node --check /tmp/app.js
```

## 5. Chạy thử bằng Playwright + chụp hình từng bước
- Dùng `chay_thu_mau.js` trong thư mục skill này làm mẫu (chép ra thư mục tạm, sửa phần dữ liệu + thao tác).
- Giả lập điện thoại `devices['Pixel 7']`, mở `file:///…/index.html`.
- **Chặn mạng Firebase** (`gstatic`, `googleapis`, `firebase`) để không ghi vào dữ liệu thật – app tự chạy chế độ lưu trên máy.
- Đặt dữ liệu mẫu qua `localStorage` (`baohanh_tk`, `baohanh_od`, `baohanh_mv`, `baohanh_ex`…), chọn bộ phận bằng `sessionStorage.bh_role` (bh/gd/kt/vc/ac/sa/wh), đặt `localStorage.bh_act = Date.now()`.
- Bấm `confirm()` tự đồng ý (`p.on('dialog', d => d.accept())`), in lỗi trang (`pageerror`).
- Chụp 1 hình cho MỖI bước / hành động; kiểm tra cả dữ liệu đã lưu (đọc lại `localStorage`).
- Gửi hình cho chủ app (SendUserFile), chú thích ngắn từng bước.

## 6. Đưa lên GitHub
- Commit (không ghi tên model AI), push nhánh.
- Tạo PR bằng `gh api repos/janieslieu-source/QUANGANHAUDIO/pulls` (title + body tiếng Việt: Tóm tắt, Chạy thử).
- **Tự gộp vào `main`** (chủ app đã cho phép): `gh api -X PUT repos/janieslieu-source/QUANGANHAUDIO/pulls/<số>/merge -f merge_method=squash`.
- Báo trùng (merge conflict) → gộp `main` vào nhánh, sửa chỗ trùng (giữ cả 2 phần, `APP_BUILD` lấy số lớn hơn + 1), chạy thử lại rồi gộp.

## 7. Báo chủ app
- Tiếng Việt đơn giản, tránh từ chuyên môn: đã sửa gì, thấy ở đâu trong app, kết quả chạy thử, link PR.
- Chủ app bảo "hủy / cancel" → dừng ngay, không đẩy / gộp thêm gì, báo lại tình trạng.
