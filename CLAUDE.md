# Ghi chú dự án – App Quản lý bảo hành Quang Anh

File này để Claude (hoặc người lập trình) mở phiên mới đọc là nắm được app và cách làm việc.

## Cách làm việc với chủ app (bắt buộc)
- Chủ app không rành kỹ thuật: **trả lời bằng tiếng Việt đơn giản**, tránh từ chuyên môn.
- **Mỗi lần sửa phải chạy thử (Playwright) và gửi hình chụp cho từng bước / hành động.**
- Sửa xong: commit lên nhánh làm việc → tạo PR → **tự gộp (merge) vào `main`** (chủ app đã cho phép "Từ giờ tự gộp") → báo link PR.
- Không force push. Không ghi tên model AI vào commit / PR.
- **Mỗi lần sửa `index.html` phải tăng `window.APP_BUILD`** (đầu thẻ `<script>`), để điện thoại tự tải bản mới.
- **Không đưa dữ liệu khách hàng, file Excel của khách, mật khẩu, file khóa ký APK (release.jks) lên GitHub** – kho này công khai.

## App là gì
- Một file duy nhất: `index.html` (HTML + CSS + JavaScript thuần, gói trong 1 hàm tự chạy).
- Chạy trên GitHub Pages: https://janieslieu-source.github.io/QUANGANHAUDIO/
- Dữ liệu: Firebase Firestore (đăng nhập ẩn danh); mất mạng thì tạm lưu trên máy (localStorage).
- Bản cài Android: thư mục `android/` (WebView mở link trên), GitHub Actions `.github/workflows/android-apk.yml` tự đóng gói APK, file tải ở `tai-app/`.
- Logo / icon: `brand/`, `logo.png`, `icon-*.png`, `manifest.webmanifest`.

## Bộ phận (role) và tab
`bh` Bảo hành sửa chữa · `gd` Giám đốc · `kt` Kỹ thuật · `vc` Vận chuyển · `ac` Kế toán · `sa` Bán hàng · `wh` Kho · tab `cc` Chấm công, `nc` Ngày công, `pm` Phần mềm (chỉ Giám đốc).
Mỗi tab có mật mã riêng (lưu trong app, không ghi ở đây).

## Dữ liệu Firestore (collection)
`tk` phiếu bảo hành/sửa chữa · `od` đơn hàng · `st` hàng có seri trong kho · `mv` biến động tồn kho (nhập/xuất) · `ex` chi phí + nhiều loại bản ghi khác (theo `kind`) · `reg` sổ bảo hành theo seri · `ri` nhập sổ bảo hành từ file · `ph` ảnh.
- `mv.kind`: nhap, xuat, kiemke, linhkien (KT thay cho khách), lk_test (KT mượn test), lk_test_tra (trả lại), doimoi, lammoi, tang (công ty tặng), muon…
- `ex.kind`: nhap (nhập hàng NCC – cũng là nợ NCC), tranoncc (trả nợ NCC), ship, dodung, luong, khac, và các loại KHÔNG tính chi phí: nhanvien, bangluong, chamcong, cclog, cc_cfg, muon, fw, fw_cfg, swsale, kkreq, lkmuon, lmreq, upreq, ctreq, oddraft.

## Quy trình chính
- **Phiếu sửa chữa / bảo hành:** Bảo hành nhận → Giám đốc duyệt (nếu "liên hệ khách sau" thì GĐ điền lỗi) → Kho nhận hàng → Kỹ thuật kiểm tra lỗi, xử lý → Vận chuyển gửi trả → Kế toán thu tiền / công nợ.
- **Phụ kiện kèm theo máy:** lúc nhận phiếu tick "Có phụ kiện" + ghi tên (tk.accessories) → hiện trên thẻ / chi tiết phiếu, bảng Kỹ thuật; Vận chuyển gửi trả bắt buộc tick "Đã gửi kèm phụ kiện".
- **Đổi hàng bảo hành:** Giám đốc duyệt → Kho xuất → Vận chuyển.
- **Đơn hàng (Bán hàng):** Bán hàng tạo đơn → Kho xuất (seri) → Vận chuyển gửi → Kế toán.
  - Có thu cũ đổi mới (nhắc sau 5 ngày nếu khách chưa gửi hàng cũ), phần mềm, hàng tặng.
  - Dòng **🚚 Giao thẳng từ nhà cung cấp**: không qua kho; có ô giá nhập (không bắt buộc) → tự ghi nợ NCC; chưa có giá thì mục Chi phí nhắc, 17h chuông nhắc Kế toán/GĐ. Đơn toàn hàng giao thẳng → chuyển thẳng Kế toán.
- **Bán hàng – Đơn nháp:** nút 💾 Lưu nháp cạnh Xác nhận đơn → ex kind `oddraft` (khách, SĐT, địa chỉ, hàng bán, hàng tặng, dịch vụ, cách gửi, ghi chú; KHÔNG lưu thu cũ đổi mới / phần mềm) → mục "Đơn nháp đã lưu" có ✏️ Làm tiếp / 🗑️ Xóa nháp; Xác nhận đơn xong tự xóa nháp.
- **Bán hàng – Báo giá khách:** nút 📄 Báo giá khách dưới Xác nhận đơn → lấy hàng bán / tặng / dịch vụ đang soạn, điền đơn giá (gợi ý giá bán gần nhất `lastSalePrice`), giảm giá, VAT 0/8/10%, hiệu lực, ghi chú → xuất Excel theo MẪU "BÁO GIÁ SẢN PHẨM" (ExcelJS; `QUOTE_CO`: tên, MST, địa chỉ, ĐT, web, STK, giám đốc; logo `QUOTE_LOGO`): khung đầu xanh, ô THÔNG TIN KHÁCH HÀNG + BÁO GIÁ SỐ (ngày, thời hạn, người báo giá, ĐT), bảng TT | ẢNH (ảnh sản phẩm `pr.imgs`) | SẢN PHẨM | HÃNG | THÔNG SỐ KỸ THUẬT | GIÁ | ĐVT | SL | THÀNH TIỀN (Giảm x%) | TỔNG SAU GIẢM, dòng VAT / TỔNG CỘNG / GIÁ TRỊ THỰC CỦA ĐƠN HÀNG, chân trang STK + GIÁM ĐỐC. Mỗi dòng nhập hãng, thông số, ĐVT, giá, giảm %, tick Có VAT (thuế suất chung 10/8/5%). Không lưu dữ liệu. Màu (theo ảnh thông tin DN): vàng (FFFDE67C) chủ đạo cho khung đầu + tiêu đề bảng, xanh lá đậm (FF0B5A1E) cho ô thông tin khách / báo giá số / dòng GIÁ TRỊ THỰC.
- **Bán hàng – Dịch vụ:** mục 💼 Dịch vụ trong đơn (💾 Chép ổ cứng – ô nội dung chép; 🔑 Mua mã kích hoạt – bắt buộc ô mã; 🔄 Cập nhật phần mềm – ô tên PM / phiên bản, svcKind `upd`; KT cũng có chip 🔄 Cập nhật phần mềm) + số tiền → `od.services`, `od.svcTotal`; không trừ kho. Đơn CHỈ có dịch vụ → chuyển thẳng Kế toán (cho_tt, không cần cách gửi). Kế toán điền sẵn số tiền; mã kích hoạt hiện tab 💿 Phần mềm (src `ods`).
- **Box Android – mã kích hoạt:** Kho xuất kho dòng box Android (isBox) có ô mã kích hoạt theo thứ tự seri → ghi reg.actCode + line.actCodes → tự hiện ở tab 💿 Phần mềm (pmLicenses) và tra cứu bảo hành.
- **Vận chuyển gửi chành xe:** phí ship (bắt buộc) + phí gửi hàng (không bắt buộc), mỗi phí chọn Công ty trả / Khách trả; tổng ghi vào Chi phí – Ship hàng.
- **Vận chuyển – Excel lịch sử vận chuyển** (mục Đã gửi – lưu trữ): chọn từ ngày – đến ngày (mặc định đầu tháng – hôm nay) → 1 file gồm phiếu BH/SC + đơn bán đã gửi (ngày gửi, khách, hàng, seri, cách gửi, nhà xe, mã vận đơn, phí ship / phí gửi + ai trả, phụ kiện), dòng tổng phí.
- **Kế toán ghi thanh toán:** ô Tiền hàng + phí chành xe đã tick = Tổng công nợ, trừ tạm ứng = còn nợ.
- **Linh kiện mượn test (tab Kỹ thuật):** chọn Test sản phẩm mới nhập về / Test cho khách (chọn phiếu) → tìm trong kho → gửi Kho đồng ý mới trừ kho → hạn trả 3 ngày, quá hạn nhắc (có Gia hạn 3 ngày) → Kho bấm Nhận lại cộng kho. Không có trong kho → ô Giải pháp chờ Kho duyệt. Khi Hoàn tất phiếu: từng linh kiện chọn Thay cho khách / Trả về kho.
- **Kỹ thuật – Đổi đầu thu / đầu phát** (bộ HDMI không dây…): phương án xử lý `doidau` → chọn bộ phận, seri cũ (trong bộ của khách), seri mới (bắt buộc) → sổ bảo hành (`reg`) thay seri cũ bằng seri mới, giữ hạn BH, ghi `swaps`; seri mới có trong kho thì xuất (`outKind: doidau`). Phiếu lưu `partSwap`.
- **Kho:** xuất kho theo loại (Xuất làm mới sản phẩm, KT thay cho khách, Đổi cho khách, KT mượn test, Xuất bán theo đơn), tổng hợp + Excel; trả tiền NCC → Kho duyệt nhập hàng; sửa số tồn (✏️ Sửa số lượng) áp dụng ngay, KHÔNG cần GĐ duyệt (mv kiemke, ex kkreq status duyet, báo GĐ biết); kiểm kê theo file.
- **Kỹ thuật – Phương án Cập nhật PM** (`capnhat`): chọn thì tự thêm dòng phí dịch vụ "🔄 Cập nhật phần mềm" (ô tên PM + tiền), không bắt buộc linh kiện, không trừ kho.
- **Kỹ thuật – Nguồn linh kiện:** mỗi dòng linh kiện chọn 📦 Lấy từ kho (trừ kho) · 🧩 LK ngoài · 🔩 Tháo từ máy · 🔧 Sửa lại LK của khách (`src: "khach"` – KHÔNG trừ kho, applyPartsStock bỏ qua; chọn rồi thì không tự đổi khi sửa số lượng) · ⏳ Xuất linh kiện tạm (`src: "tam"` – lưu thì trừ kho ngay mv `lk_tam`, ghi `tk.tmpOut` {id,name,qty,status tam|dung|tra}, không vào partsUsed; thẻ phiếu có nút "Chốt" → `openTmFix`: ✅ Đã dùng (đổi mv sang `linhkien`, thêm partsUsed + stockApplied.kho) / ↩️ Trả về kho (mv `lk_tam_tra`); từ 17h hoặc tồn từ hôm trước → chuông `tmReminder`; Hoàn tất phiếu bắt chốt trước).
- **Kỹ thuật – Phí dịch vụ:** trong form xử lý phiếu, khung 💼 Phí dịch vụ (công sửa, cập nhật PM…) + số tiền → `tk.services`, `tk.svcTotal`; KHÔNG trừ kho; có phí dịch vụ thì không bắt buộc linh kiện. Chọn sẵn 🔑 Mua mã kích hoạt (ô mã → `services[].code`) / 💿 Cài đặt lại phần mềm (ô tên PM → `services[].soft`) → tự hiện ở tab 💿 Phần mềm (pmLicenses src `tk`). Kế toán: form thanh toán hiện bảng từng khoản dịch vụ + tổng, điền sẵn số tiền = `svcTotal`.
- **Kỹ thuật – Gửi hãng / Gửi SC ngoài** (phương án `guihang` chỉ hiện khi còn BH, `guisc`): ghi `tk.vendor` {kind hang|sc, name, sentDate, phone, cost, swap, backAt, result, stockIn}; stage `gui_hang` / `gui_sc`. Gửi hãng chọn 1 trong 3 (`vdMode` → `vendor.swap.mode`): **tam** = tạm đổi (hàng mới mua: Kho xuất máy tạm, sổ BH giữ seri cũ, `exchange.temp`; hãng trả → `tk.swapBack` {give, take} stage `xong` → VC bắt buộc tick "đã thu hồi máy tạm" → máy tạm tự cộng kho; hãng không sửa được → khách giữ luôn máy tạm, sổ BH đổi sang máy tạm) · **luon** = đổi luôn (khách ở xa: sổ BH đổi sang seri mới ngay; hãng trả → tự cộng kho `vdStockIn`) · **cho** = không đổi, chờ hãng. Đổi máy: seri mới bắt buộc nếu sản phẩm có seri, `tk.exchange` + stage `cho_kho` → Kho xuất → VC. Khung theo dõi riêng `#ktVd` ở tab Kỹ thuật, quá 7 ngày (`VD_DAYS`) cảnh báo + chuông. Nhận về (`openVdBack`): Sửa xong / Hãng đổi máy khác (seri mới → sổ BH) / Không sửa được → stage `xong` hoặc `kt_tra`. Mục "Đã nhận về – theo dõi trả khách".
- **Kỹ thuật – Xuất làm mới sản phẩm:** chọn hàng trong kho → gửi Kho duyệt xuất (ex kind `lmreq`) → Kho duyệt mới trừ kho (mv `lammoi`).
- **Kỹ thuật – Tạm xuất đi công trình:** chọn hàng trong kho + số lượng, tên công trình, khách, SĐT, địa chỉ → Kho duyệt xuất (ex kind `ctreq`, mv `congtrinh`) → sau đó Trả về kho (mv `congtrinh_tra`) / Chốt đã lắp theo từng món; hết hàng ở công trình thì tự chốt. Trả về kho = bảng tick từng món + số lượng. Chốt đã lắp = lắp tất cả, điền đơn giá → tạo đơn od (congtrinh, ctTotal, stage cho_tt, ship.method congtrinh) chuyển Kế toán ghi công nợ. Hàng có seri: KT chọn seri (gõ số seri cũng tìm ra hàng) → rows[].sns; Kho duyệt xuất theo seri (st outKind congtrinh); trả kho tick từng seri (st về in); chốt lắp ghi sổ bảo hành theo seri. Mỗi dòng có nút 🔢 Có seri / ➖ Không có seri; chọn Có seri hiện ô ✍️ điền / 📷 quét seri (`.ctty`) – số seri KHÔNG ràng buộc số lượng (loa theo cặp: 1 cặp = 2 seri; số lượng tự theo số seri cho tới khi người dùng sửa ô số lượng, trả kho có ô số lượng riêng); seri gõ tay không có trong `st` thì Kho duyệt trừ theo số lượng (mv), trả kho cộng theo số lượng. Nút 💾 Lưu nháp (ctreq status `nhap`, Kho không thấy) → mục "Nháp đã lưu" có ✏️ Làm tiếp / 🗑️ Xóa nháp, để xuất theo từng đợt.
- **Kỹ thuật – Nâng cấp sản phẩm:** sản phẩm cũ + linh kiện → trừ kho ngay (mv `nangcap`) → Kho duyệt nhập sản phẩm mới (mv `nangcap_nhap`, tạo sản phẩm nếu chưa có); từ chối thì hoàn kho (`nangcap_huy`). Bản ghi ex kind `upreq`.
- **Kho – Bổ sung seri (mục Tồn kho):** hàng tồn theo số lượng → ghi seri (gõ / quét / ảnh) → tạo bản ghi `st` + mv `gan_seri` âm cùng số lượng, tổng tồn không đổi.
- **Kế toán – Nhập hàng NCC:** nhiều dòng (tối đa 10) có số lượng, đơn giá, VAT; mỗi dòng 1 bản ghi `nhap` chờ Kho duyệt nhập.
- **Kho – Xuất tặng (công ty tặng):** khung 🎁 Xuất tặng ở mục Xuất kho (`#tgBox`): chọn hàng (lmAddRow "tg"), người nhận, lý do / dịp tặng → trừ kho ngay (mv kind `tang`, ref TGyymmdd-xxx), có trong Tổng hợp xuất kho (WH_TYPES `tang`) + danh sách "Đã xuất tặng gần đây" (`drawTang`).
- **Kho – Sửa tên sản phẩm:** bút ✏️ cạnh tên sản phẩm trong Tồn kho (Kho / GĐ) → `renameProduct` → dùng `mergeName` đổi tên ở mọi nơi (pr, st, mv, od, tk, reg); trùng tên sản phẩm khác thì cảnh báo + gộp (cộng tồn). Nút 🗑️ cạnh bút: `deleteProduct` → tồn về 0 (mv kiemke) + pr.hidden (ẩn khỏi tồn kho / danh sách chọn khi tồn 0); còn seri trong kho thì không cho xóa.
- **Kho – Ảnh sản phẩm:** nút 📷 cạnh tên trong Tồn kho (Kho / GĐ) → `openProdImg`: tối đa 4 ảnh, nén nhỏ (≤640px, ~10–90KB) lưu `pr.imgs`; hiện ảnh nhỏ ở Tồn kho, chi tiết sản phẩm, danh sách chọn hàng (`prThumb`); chạm ảnh xem to.
- **Kho – Excel tồn kho cuối ngày:** nút 📦 Excel tồn kho cuối ngày ở mục Tổng hợp xuất kho (theo ngày chọn) và ở mục Tồn kho → 3 trang: Tồn kho (tồn đầu / nhập / xuất / tồn cuối + TỔNG CỘNG), Seri còn trong kho, Xuất trong ngày; có định dạng logo + tên công ty + kẻ ô qua hàm `prettyXlsx` (ExcelJS), lỗi tải thư viện thì xuất file thường.
- **Giám đốc – Thanh báo cáo gọn (`#gdRepBar`):** 6 nút bấm mới hiện khung (data-rep): 💵 Thanh toán chờ duyệt (`#gdPayBox`, badge đỏ) · 📒 Báo cáo công nợ (`#gdDebtBox`, badge đỏ = số khách còn nợ; trong khung chỉ hiện tiêu đề + số, danh sách khách bấm "Xem danh sách" mới hiện) · 💰 Báo cáo doanh thu (`#gdDayBox`: số tổng + bảng Mặt hàng đã bán + Bảo hành / sửa chữa trong khoảng ngày) · 📦 Báo cáo tồn kho (`#gdStockBox`, tìm sản phẩm, Excel) · 🛠️ Hàng SC / BH cần xử lý (`#gdOpenBox`, phiếu chưa đóng theo bước, badge đỏ) · 📅 Báo cáo tuần / tháng (`#gdWeekBox`).
- **Kỹ thuật – Thanh nút gọn (`#ktRepBar`):** 8 nút (data-ktrep, khung ẩn bằng class `kthid`): 🛠️ Hàng sửa chữa / BH (`#ktJobBox`, badge = chờ xử lý + đang sửa + chờ LK; mở tự động khi chuyển tới phiếu) · 🏭 Gửi hãng / SC (`#ktVd`) · 🧪 LK mượn test (`#ktLkm`) · 🏗️ Tạm xuất công trình (`#ktCtBox`) · 🆕 Xuất làm mới · ⬆️ Nâng cấp · 🔍 Tra cứu BH · 💾 Phần mềm khác (`#fwBox`, ở tab PM luôn hiện). Badge cập nhật trong `ktBadges()`.
- **Kế toán – Thanh nút gọn (`#acRepBar`):** 6 nút (data-acrep, class `kthid`): 💰 Chờ ghi nhận thanh toán (`#acPayWrap`, badge) · 📒 Công nợ (`#debtBox`, badge) · ✅ Đã thanh toán (`#acPaidBox`) · 📊 Công nợ theo tuần (`#acWeekBox`) · 💵 Bảng lương (`#plBox`) · 🧾 Chi phí (`#exAc`); nút chọn nhóm BH/SC – Đơn bán (`#acSeg`) nằm dưới thanh nút. Khung "GĐ báo khách đã trả" / "GĐ yêu cầu xem lại" vẫn tự hiện khi có việc. Badge: `acBadges()`.
- **Vận chuyển – Thanh nút gọn (`#vcRepBar`):** 4 nút (data-acrep): 🛒 Đơn bán chờ gửi (`#vcOdBox`, badge) · 📦 Chờ gửi trả khách (`#vcTkBox`, badge) · 🗂️ Đã gửi – lưu trữ (`#vcDoneBox`) · 🧾 Chi phí (`#exVc`).
- **Ngày công – Excel bảng chấm công** (`#ccXls`): trang 1 bảng công (X, ½… – dùng cho "Nhập lại Excel đã sửa", giữ nguyên), trang 2 "Giờ vào ra" (mỗi ô "07:45 - 17:05"), trang 3 "Chi tiết" (mỗi lượt: ngày, thứ, giờ vào, giờ ra, thời gian làm, số giờ, cách công ty).
- **Số seri chỉ ở Kho / Bán hàng / Bảo hành** (nhập kho, xuất kho, bán, bảo hành) – KHÔNG hiện trong Chi phí / Nhập hàng NCC của Kế toán. Tồn kho: mỗi dòng tick Có seri / Không seri, sản phẩm có seri hiện "Seri x/tồn" và nút Bổ sung seri khi thiếu.
- **Quy định seri (SN_RULE):** 525 + 5 số (hàng công ty) HOẶC seri hãng Tomko bắt đầu 900 / 1845 (4–25 ký tự, có thể có chữ và dấu gạch; "900" đơn lẻ vẫn báo sai). Đọc ảnh / mã vạch cũng nhận seri Tomko. Ô seri lúc tiếp nhận BH/SC cho gõ 2–5 seri (bộ HDMI không dây…) cách nhau "-", ",", "/" hoặc khoảng trắng (`snParts`, `snMultiOk`, `regOfSn` tìm sổ BH theo từng seri).
- **Thông báo:** tất cả gom vào nút chuông đỏ góc dưới phải, bấm mới hiện; ẩn khi đang gõ.
- **Tự cập nhật:** app kiểm tra `APP_BUILD` trên máy chủ mỗi phút / khi mở lại → có bản mới thì tự tải lại.

## Tìm kiếm sản phẩm
Ưu tiên Model → Hãng → Tên; Kỹ thuật ưu tiên linh kiện (danh sách `LK_PRIORITY`, `LK_WORDS`). Dùng hàm `attachPicker`, `rankProducts`, chỉ mục `dataIdx` cho nhanh.

## Chạy thử
- Mở `file:///…/index.html` bằng Playwright (Chromium có sẵn), giả lập điện thoại (`devices['Pixel 7']` / `iPhone 13`).
- Đặt sẵn dữ liệu qua `localStorage` (`baohanh_tk`, `baohanh_od`, `baohanh_mv`, `baohanh_ex`…), chọn bộ phận bằng `sessionStorage.bh_role`, đặt `localStorage.bh_act`.
- Chặn mạng Firebase (`gstatic`, `jsdelivr`) để app chạy chế độ lưu trên máy; thư viện Excel (xlsx) cần cấp file tại chỗ nếu mạng chặn cdnjs.
- Kiểm tra cú pháp: tách phần `<script>` ra file rồi `node --check`.
