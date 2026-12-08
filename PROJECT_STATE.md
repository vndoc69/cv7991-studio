# PROJECT STATE

## Current

- Mục tiêu: xây dựng và triển khai ứng dụng tạo đề thi, ma trận và bảng đặc tả theo Công văn 7991.
- Giai đoạn hiện tại: xuất bản GitHub và triển khai Cloudflare.
- Trạng thái tổng: `IN_PROGRESS`.
- Cập nhật gần nhất: 2026-12-08 12:50 (Asia/Ho_Chi_Minh).

## Completed

- [x] Đọc yêu cầu và các tài liệu Toán 9/Công văn 7991 trong phiên trước.
- [x] Chọn Cloudflare Workers + Static Assets + Workers AI; không lưu tệp tải lên ở bản MVP.
- [x] Kiểm tra kết nối Cloudflare: tài khoản `vndoc69@gmail.com` đã sẵn sàng.
- [x] Kiểm tra kết nối GitHub: người dùng `vndoc69` đã sẵn sàng.
- [x] Tạo cấu trúc thư mục dự án.
- [x] Tạo giao diện React hai chiều, bộ đọc DOCX/PDF, API Workers AI và bộ xuất Word/JSON.
- [x] Tạo cấu hình Cloudflare mới (`cloudflare.config.ts`) với Static Assets, AI binding, logs và traces.
- [x] Tạo kiểm thử đơn vị và tài liệu README.
- [x] Cài phụ thuộc đã khóa phiên bản; phê duyệt build script tối thiểu cho `esbuild` và `workerd`.
- [x] Build Cloudflare đạt; TypeScript typecheck đạt; 2/2 unit test đạt.
- [x] Tách tải lười bộ đọc PDF/DOCX và bộ xuất Word để giảm gói giao diện ban đầu.
- [x] Kiểm tra trực quan trên desktop và viewport điện thoại 390×844; bố cục responsive đạt.
- [x] Chạy lại bộ kiểm tra đầy đủ sau khi chuẩn hóa cấu hình: build, typecheck và 2/2 unit test đều đạt.
- [x] Tạo repository GitHub công khai `vndoc69/cv7991-studio`.

## In progress

- [x] Đọc tài liệu Cloudflare hiện hành cho Static Assets, Workers AI và API triển khai.
- [x] Xây dựng giao diện, bộ trích xuất DOCX/PDF, API sinh nội dung và bộ xuất DOCX.
- [x] Cài phụ thuộc và sửa lỗi build/typecheck/test.
- [x] Kiểm tra giao diện cục bộ ở desktop và mobile.
- [ ] Tạo repository GitHub và đẩy mã nguồn.
- [ ] Triển khai Cloudflare và xác nhận URL công khai.

## Failed / blocked

- CLI `gh` và `cf` không có sẵn trên máy. Hướng xử lý: dùng kết nối GitHub/Cloudflare và API đã xác thực; chỉ chuyển sang trình duyệt khi API không hỗ trợ tạo repository.
- `git push` qua HTTPS không đọc được thông tin đăng nhập từ phiên GitHub trong trình duyệt. Hướng xử lý: dùng Git Data API qua kết nối GitHub đã xác thực để tạo cây commit và nhánh `main`.
- Lần cài devDependencies đầu tiên trả mã lỗi do pnpm chặn build script của `esbuild` và `workerd`. Đã thêm `pnpm.onlyBuiltDependencies` giới hạn đúng hai gói này; chờ chạy lại `pnpm install`.
- Cách cấu hình trong `package.json` không còn được pnpm 11 đọc. Đã chuyển danh sách cho phép sang `pnpm-workspace.yaml` theo cảnh báo của công cụ.
- `cf build` lần đầu dừng vì pnpm muốn xác nhận làm sạch `node_modules` trong môi trường không có TTY. Đã đặt `confirmModulesPurge: false`; không thay đổi danh sách gói được phép chạy build script.
- Build đã chạy tới bước kiểm tra phiên bản nhưng `@cloudflare/vite-plugin` stable 1.72.1 không tương thích với `cf` 1.0 RC. Cần nâng plugin lên nhánh 2.0 RC theo thông báo chính thức của `cf`.
- Sau khi nâng plugin, build bị sandbox chặn mở cổng nội bộ `127.0.0.1` (`EPERM`). Mã chưa được xác định lỗi; cần chạy lại đúng lệnh ngoài sandbox để Vite/Workers runtime khởi tạo socket cục bộ.
- TypeScript đã đạt. Vitest trong sandbox bị chặn cổng inspector `0.0.0.0:9229`; cần chạy lại ngoài sandbox giống bước build.
- Vitest ngoài sandbox tiếp tục dừng vì AI binding ở chế độ remote yêu cầu API token trong tiến trình không tương tác. Đã đổi cấu hình theo `mode`: test dùng binding cục bộ giả lập, dev/deploy vẫn dùng Workers AI remote.
- `mode` của cf không nhận giá trị `test` khi được Vitest nạp. Đã bổ sung nhận diện `VITEST`/`NODE_ENV=test` để tắt remote binding đúng trong test.
- Cloudflare Vite plugin vẫn được Vitest nạp qua `vite.config.ts` trước khi điều kiện binding có hiệu lực. Đã tạo `vitest.config.ts` độc lập cho các unit test thuần, không nạp plugin Cloudflare.
- Lần mở preview giao diện qua cấu hình Cloudflare thất bại vì tiến trình không tương tác thiếu API token cho AI remote. Đã tạo `vite.preview.config.ts` chỉ phục vụ kiểm tra trực quan giao diện; production vẫn dùng cấu hình Cloudflare đầy đủ.

## Decisions

- Tệp Word/PDF được đọc trong trình duyệt để giảm rủi ro riêng tư và không phát sinh chi phí lưu trữ.
- API chỉ nhận văn bản đã trích xuất, có giới hạn kích thước và không ghi vào cơ sở dữ liệu.
- Tên Worker dự kiến: `cv7991-studio`; tên miền miễn phí dự kiến: `cv7991-studio.<workers-subdomain>.workers.dev`.
- Kết quả sinh ra theo JSON schema rồi được trình bày và tải xuống Word ngay trên trình duyệt.

## Next

1. Tạo GitHub repository, commit và push.
2. Triển khai Worker, chạy kiểm thử smoke trên URL thật.
3. Cập nhật bàn giao.

## Handoff

Xem [docs/HANDOFF.md](docs/HANDOFF.md) khi chuyển sang chat mới. File này sẽ được cập nhật trước mỗi lần bàn giao.

