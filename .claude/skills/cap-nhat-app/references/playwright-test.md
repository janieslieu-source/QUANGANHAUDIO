# Mẫu chạy thử Playwright cho app Quang Anh

Chromium + Playwright đã cài sẵn (`require('playwright')` chạy được ở mọi nơi,
`chromium.launch()` không cần tham số). Giả lập điện thoại, chặn mạng Firebase để app
chạy chế độ lưu trên máy, đặt dữ liệu mẫu qua `localStorage`, rồi thao tác + chụp hình.

## Các khóa localStorage và cách chọn bộ phận

- `baohanh_pr` sản phẩm · `baohanh_st` hàng có seri trong kho · `baohanh_mv` biến động tồn
- `baohanh_od` đơn hàng · `baohanh_tk` phiếu BH/SC · `baohanh_ex` chi phí + nhân viên +
  chấm công + **mượn hàng** (kind `muon`) + yêu cầu app Kho seri (kind `ksreq`) + nhiều loại theo `kind`
- `baohanh_v1` sổ bảo hành (reg) · `baohanh_ri` nhập sổ từ file
- Chọn bộ phận: `sessionStorage.bh_role` = `bh|gd|kt|vc|ac|sa|wh`; Giám đốc: thêm `sessionStorage.bh_boss="1"`
- Mở khóa màn hình: `localStorage.bh_act = String(Date.now())`

## Lưu ý quan trọng khi viết test

- **Hàm seed phải tự chứa**: biến ngoài ở Node KHÔNG được truyền vào `addInitScript` —
  truyền qua tham số: `ctx.addInitScript(seed, duLieu)`.
- Chấp nhận hộp thoại xác nhận: `page.on('dialog', d => d.accept())`.
- Gửi form: `document.querySelector('#actForm').requestSubmit()`.
- `console.log` trong Node **không** đụng được `document` — chỉ đụng `document` bên trong
  `page.evaluate(...)`.
- Để file test ở **scratchpad**, không để trong repo.

## Khung test mẫu

```js
const { chromium, devices } = require('playwright');
const path = require('path');
const FILE = 'file://' + path.resolve('/home/user/QUANGANHAUDIO/index.html');

// Hàm seed TỰ CHỨA (không dùng biến ngoài trừ tham số truyền vào)
const seed = () => {
  ["pr","st","mv","od","tk","v1","ri","ex"].forEach(k => localStorage.setItem("baohanh_"+k, "[]"));
  const now = new Date().toISOString();
  localStorage.setItem("baohanh_pr", JSON.stringify([{ id:"pr_x", name:"Sản phẩm mẫu", months:12 }]));
  // ... đặt thêm dữ liệu mẫu cho đúng tính năng đang test ...
  sessionStorage.setItem("bh_role", "wh");          // đổi bộ phận theo nhu cầu
  localStorage.setItem("bh_act", String(Date.now()));
};

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  await ctx.route(/gstatic|googleapis|firebase|firestore|jsdelivr|unpkg|cdnjs/, r => r.abort());
  await ctx.addInitScript(seed);
  const p = await ctx.newPage();
  p.on('dialog', d => d.accept());
  await p.goto(FILE);
  await p.waitForTimeout(1500);

  // Mở đúng tab bộ phận
  await p.evaluate(() => document.querySelector('[data-tab="wh"]')?.click());
  await p.waitForTimeout(400);

  // ... thao tác: bấm nút, điền ô, requestSubmit ...
  await p.screenshot({ path: '/tmp/claude-0/.../buoc1.png' });

  // Kiểm tra bằng DỮ LIỆU (không chỉ nhìn hình)
  const data = await p.evaluate(() => JSON.parse(localStorage.getItem("baohanh_ex")));
  console.log("Kết quả:", JSON.stringify(data));
  const ok = /* điều kiện đúng */ true;
  console.log(ok ? "✅ ĐẠT" : "❌ SAI");
  await b.close();
  process.exit(ok ? 0 : 1);
})();
```

Chạy: `node test_xxx.js 2>&1 | grep -v ERR_FAILED | tail -6` (lọc bớt log chặn mạng).

## Thư viện Excel (ExcelJS / xlsx)

Khi test tính năng xuất Excel mà mạng chặn CDN: cấp file thư viện tại chỗ, hoặc chỉ cần
kiểm logic tạo dữ liệu chứ không mở file. Tránh phụ thuộc mạng ngoài trong test.
