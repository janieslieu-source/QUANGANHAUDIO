# Mẫu BÁO GIÁ SẢN PHẨM – FORM CHUẨN (giữ nguyên, không tự đổi)

Đây là mẫu báo giá chính thức của công ty, chủ app đã duyệt và yêu cầu **giữ cố định
cho mọi báo giá về sau**. Khi sửa code liên quan tới báo giá, **không được đổi bố cục,
màu sắc, thứ tự cột hay chân trang** của mẫu này trừ khi chủ app yêu cầu rõ. Mẫu do
hàm `openQuote(d)` trong `index.html` sinh ra (file Excel, ExcelJS); dùng chung cho:
📄 Báo giá khách (`#odPriceList`/nút Báo giá), 📄 Báo giá đơn này (`quoteOrder`),
📄 Báo giá sửa chữa (`quoteRepair`).

## Thông tin công ty cố định (`QUOTE_CO`)
- Tên: **CÔNG TY TNHH QUANG ANH MT** (đầy đủ: CÔNG TY TRÁCH NHIỆM HỮU HẠN QUANG ANH MT)
- Mã số thuế: **0319480456**
- Địa chỉ: **58/56 Thống Nhất, phường Gò Vấp, TP Hồ Chí Minh, Việt Nam**
- Điện thoại: **0365 498 768 / 098 818 6314** · Web: **www.quanganhaudio.com**
- STK: **1066.89.5697 | Vietcombank | CÔNG TY TNHH QUANG ANH MT**
- Giám đốc (ký tên): **Liêu Công Thắng**
- Logo: `QUOTE_LOGO` (base64 trong file).

## Bố cục (giữ đúng thứ tự)
1. **Đầu trang**: logo góc trái + tên công ty, MST, địa chỉ, ĐT, web — nền **vàng kim
   ánh kim** (biến `YL` → gradient `GOLD`), chữ xanh lá đậm (`DG`).
2. Tiêu đề giữa trang: **"BÁO GIÁ SẢN PHẨM"** (xanh lá, in đậm, canh giữa).
3. Hai khung: **THÔNG TIN KHÁCH HÀNG** (trái: Tên khách, **Mã số thuế** khách, Địa chỉ) và
   **BÁO GIÁ SỐ …** (phải: **Thời hạn đến, SDT** (ĐT công ty 0365 498 768), **Người báo giá**) —
   tiêu đề ô nền xanh lá, chữ trắng. Form có ô nhập Mã số thuế khách (`qMst`).
4. **Bảng hàng** – tiêu đề nền vàng kim, chữ xanh đậm, đúng **7 cột** theo thứ tự:
   `TT | SẢN PHẨM | HÌNH ẢNH | THÔNG SỐ KỸ THUẬT | ĐVT | SL | ĐƠN GIÁ`
   - Tên sản phẩm đứng TRƯỚC ảnh; ảnh lấy từ `pr.imgs`; ĐƠN GIÁ in đậm, canh phải.
   - KHÔNG có cột Hãng / Thành tiền / Tổng sau giảm (mẫu gọn, không giảm giá / VAT từng dòng).
5. Dưới bảng: 1 dòng **"ĐƠN GIÁ CHƯA BAO GỒM VAT"** (gộp cột 1–6, canh phải) + **tổng** (= Σ đơn giá × SL)
   ở cột ĐƠN GIÁ. Rồi dòng **Ghi chú** (nếu có). Đơn giá là giá CHƯA gồm VAT.
6. **Chân trang**: **GIÁM ĐỐC** (phải) + **STK** (trái), câu "Rất mong được sự hợp tác
   của Quý khách hàng." + tên giám đốc in hoa ký tên + "Trân trọng!". **KHÔNG** lặp lại
   tên/địa chỉ/ĐT công ty ở chân trang (đã có ở đầu trang).

## Màu (giữ nguyên)
- `YL` = "FFD4AF37" → khi tô nền trả về `GOLD` (gradient dọc 5 nấc CFA12B → F4DE6B →
  FEEE73 sáng giữa → F4DE6B → B8860B, như thỏi vàng).
- Xanh lá đậm `GR`/`DG` = "FF0B5A1E" cho ô thông tin khách / báo giá số / dòng GIÁ TRỊ THỰC.

## Lưu ý riêng tư
**Không** lưu file báo giá có tên khách / MST / địa chỉ khách lên GitHub (kho công khai).
Tài liệu này chỉ mô tả mẫu (thông tin công ty), không chứa dữ liệu khách hàng.
