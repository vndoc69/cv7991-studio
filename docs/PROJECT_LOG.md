# PROJECT LOG

Nhật ký chỉ thêm mới. Mỗi mục ghi thời gian theo múi giờ Asia/Ho_Chi_Minh, kết quả và bước tiếp theo.

## 2026-12-08 11:25 — Khởi tạo

- Kết quả: hoàn thành.
- Đã chốt kiến trúc Cloudflare Workers + Static Assets + Workers AI.
- Đã xác minh kết nối GitHub và Cloudflare.
- Phát hiện: máy không có CLI `gh` và `cf`.
- Bước tiếp theo: đọc tài liệu API hiện hành và bắt đầu xây dựng MVP.

## 2026-12-08 11:45 — Hoàn thành mã nguồn MVP

- Kết quả: hoàn thành.
- Đã tạo giao diện hai chiều, trích xuất DOCX/PDF tại trình duyệt, API Workers AI, xem trước và xuất Word/JSON.
- Đã thêm kiểm tra tổng điểm, cảnh báo chuyên môn, giới hạn kích thước đầu vào và log có cấu trúc.
- Đã cấu hình Static Assets, AI binding, logs và traces theo `cloudflare.config.ts`.
- Bước tiếp theo: cài phụ thuộc và chạy bộ kiểm tra.

## 2026-12-08 11:55 — Cài devDependencies bị chặn

- Kết quả: thất bại có kiểm soát.
- Nguyên nhân: pnpm từ chối chạy build script của `esbuild` và `workerd` theo chính sách chuỗi cung ứng.
- Khắc phục: thêm danh sách `pnpm.onlyBuiltDependencies` chỉ gồm `esbuild` và `workerd`, sau đó chạy lại cài đặt.

## 2026-12-08 11:58 — Sửa vị trí cấu hình pnpm

- Kết quả: lần chạy lại vẫn thất bại.
- Nguyên nhân: pnpm 11 không còn đọc `pnpm.onlyBuiltDependencies` trong `package.json`.
- Khắc phục: chuyển danh sách cho phép tối thiểu sang `pnpm-workspace.yaml` theo hướng dẫn trực tiếp từ pnpm.

## 2026-12-08 12:02 — Build lần đầu dừng trước khi biên dịch

- Kết quả: thất bại có kiểm soát.
- Nguyên nhân: lệnh `cf build` tự kiểm tra phụ thuộc; pnpm yêu cầu xác nhận làm sạch `node_modules` nhưng tiến trình không có TTY.
- Khắc phục: đặt `confirmModulesPurge: false` trong cấu hình workspace. Việc này chỉ bỏ hộp thoại xác nhận, không mở rộng quyền build script.

## 2026-12-08 12:08 — Phát hiện lệch phiên bản Cloudflare Vite plugin

- Kết quả: build chưa thành công.
- `cf` 1.0.0-rc.7 yêu cầu `@cloudflare/vite-plugin` từ nhánh 2.0 RC; npm mặc định đã cài stable 1.72.1.
- Khắc phục tiếp theo: cài chính xác `@cloudflare/vite-plugin@2.0.0-rc.0`, sau đó build lại.

## 2026-12-08 12:12 — Sandbox chặn socket build

- Kết quả: build dừng với `listen EPERM 127.0.0.1`.
- Nguyên nhân: Cloudflare Vite plugin cần mở socket nội bộ khi build, nhưng sandbox hiện tại không cho phép.
- Khắc phục: chạy lại đúng lệnh build với quyền ngoài sandbox; không thay đổi mã nguồn để né cơ chế bảo vệ.

## 2026-12-08 12:17 — Build và typecheck đạt; test bị sandbox chặn

- Build: đạt.
- TypeScript typecheck: đạt.
- Test: chưa chạy vì Cloudflare Vite plugin cần cổng inspector 9229 và sandbox từ chối socket.
- Khắc phục: chạy lại `pnpm test` ngoài sandbox.

## 2026-12-08 12:20 — Test yêu cầu xác thực AI remote

- Kết quả: test chưa đạt.
- Nguyên nhân: cấu hình AI binding `remote: true` khiến Vitest cố mở phiên Cloudflare remote và yêu cầu `CLOUDFLARE_API_TOKEN`.
- Khắc phục: chuyển `cloudflare.config.ts` sang cấu hình theo mode; `test` không dùng remote, còn dev/deploy vẫn giữ AI remote. Kiểm thử hiện tại không gọi inference nên không làm sai phạm vi test.

## 2026-12-08 12:23 — Điều chỉnh nhận diện môi trường test

- Kết quả: lần test tiếp theo vẫn cố kết nối AI remote vì `cf` không truyền `mode=test` trong đường chạy của Vitest.
- Khắc phục: nhận diện thêm biến chuẩn `VITEST=true` và `NODE_ENV=test`; chỉ tắt remote binding trong đúng môi trường kiểm thử.

## 2026-12-08 12:26 — Tách cấu hình unit test khỏi Vite Cloudflare

- Kết quả: lần test kế tiếp vẫn nạp plugin Cloudflare từ `vite.config.ts` và cố tạo remote proxy trước khi chạy test.
- Khắc phục: tạo `vitest.config.ts` độc lập cho unit test thuần và chỉ định rõ trong script `test`. Các bài test hiện tại không cần Workers runtime hoặc AI binding.

## 2026-12-08 12:32 — Bộ kiểm tra đạt

- Kết quả: hoàn thành.
- `cf build`: đạt.
- `tsc --noEmit`: đạt.
- `vitest`: 1 file, 2/2 test đạt.
- Tối ưu thêm: tách bộ đọc PDF/DOCX và bộ xuất Word thành các chunk tải theo nhu cầu; gói giao diện ban đầu còn khoảng 240 KB trước nén.
- Bước tiếp theo: kiểm tra trực quan desktop/mobile.

## 2026-12-08 12:35 — Preview Cloudflare yêu cầu token trong tiến trình cục bộ

- Kết quả: preview đầu tiên không khởi động.
- Nguyên nhân: cấu hình phát triển đầy đủ cố kết nối AI remote và yêu cầu `CLOUDFLARE_API_TOKEN`; kết nối MCP không xuất token vào terminal.
- Khắc phục: thêm `vite.preview.config.ts` không nạp Cloudflare plugin, chỉ dùng để kiểm tra trực quan giao diện. Build/deploy production không dùng file này.

## 2026-12-08 12:42 — Kiểm tra trực quan desktop/mobile đạt

- Kết quả: hoàn thành.
- Giao diện tải đúng toàn bộ phần chính trên desktop và viewport điện thoại 390×844.
- Các tab hai chiều, vùng tải tệp, ô thiết lập và nút tạo tài liệu hiển thị đúng; không phát hiện tràn ngang.
- Bước tiếp theo: tạo repository GitHub và triển khai Cloudflare.

## 2026-12-08 12:50 — Kiểm tra trước khi xuất bản đạt

- Kết quả: hoàn thành.
- `pnpm run check` đạt: Cloudflare build thành công, TypeScript không có lỗi, Vitest đạt 2/2 bài kiểm tra.
- Cảnh báo duy nhất là chunk trích xuất PDF/DOCX lớn hơn 500 KB; chunk này đã tải lười và không ảnh hưởng gói giao diện ban đầu.
- Bước tiếp theo: commit và xuất bản GitHub.

## 2026-12-08 13:00 — Tạo repository GitHub; push HTTPS thiếu thông tin đăng nhập

- Repository công khai `vndoc69/cv7991-studio` đã tạo thành công.
- Commit cục bộ đã sẵn sàng, nhưng `git push` qua HTTPS thất bại vì tiến trình terminal không nhận phiên đăng nhập từ trình duyệt.
- Khắc phục: chuyển sang Git Data API của kết nối GitHub đã xác thực; không lưu mật khẩu hoặc token vào máy.

