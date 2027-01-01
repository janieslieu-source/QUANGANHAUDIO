// Mẫu chạy thử app Quang Anh. Cách dùng: node chay_thu_mau.js /đường/dẫn/index.html /thư/mục/hình
const {chromium, devices} = require('playwright');
const APP = process.argv[2] || '/home/user/QUANGANHAUDIO/index.html';
const OUT = process.argv[3] || '.';
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({...devices['Pixel 7']});
  const p = await c.newPage();
  p.on('pageerror', e => console.log('LỖI TRANG:', e.message));
  p.on('dialog', d => { console.log('HỎI:', d.message().slice(0, 80)); d.accept(); });
  // Chặn Firebase → không đụng dữ liệu thật
  for (const h of ['**/*gstatic.com/**', '**/*googleapis.com/**', '**/*firebase*/**']) await p.route(h, r => r.abort());
  await p.addInitScript(() => {
    if (sessionStorage.x) return; sessionStorage.x = 1;
    const now = new Date().toISOString();
    // ==== DỮ LIỆU MẪU – sửa theo tính năng cần thử ====
    localStorage.baohanh_mv = JSON.stringify([{id: 'm1', product: 'Loa mẫu', qty: 10, at: now, kind: 'nhap'}]);
    localStorage.baohanh_ex = JSON.stringify([]);
    sessionStorage.bh_role = 'wh';               // bh gd kt vc ac sa wh
    localStorage.bh_act = String(Date.now());
  });
  await p.goto('file://' + APP); await p.waitForTimeout(1500);
  let n = 0; const shot = async ten => { await p.screenshot({path: `${OUT}/${String(++n).padStart(2, '0')}-${ten}.png`}); console.log('Đã chụp', ten); };
  await shot('mo-app');
  // ==== THAO TÁC – mỗi bước 1 hình ====
  // await p.click('...'); await p.waitForTimeout(300); await shot('buoc-1');
  // Kiểm tra dữ liệu đã lưu:
  // console.log(await p.evaluate(() => localStorage.baohanh_mv));
  await b.close();
})();
