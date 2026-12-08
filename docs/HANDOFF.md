# BÀN GIAO DỰ ÁN CV7991 STUDIO

## Trạng thái

- Trạng thái: `COMPLETE` — bản production đã hoạt động.
- Ứng dụng: <https://cv7991-studio.vndoc-reports-094bdb.workers.dev>
- Mã nguồn: <https://github.com/vndoc69/cv7991-studio>
- Worker: `cv7991-studio`
- Nhánh production: `main`
- Commit đã được Workers Builds xác minh: `e1b2388ba3a922d692ecbaf5e2c93fb5ce4342fa`
- Cloudflare Workers Builds đã kết nối GitHub; commit mới trên `main` tự chạy `pnpm run check` rồi `pnpm run deploy`.

## Chức năng đã bàn giao

1. Tải đề thi DOCX/PDF và sinh ma trận, bảng đặc tả theo cấu trúc tham chiếu Công văn 7991.
2. Tải ma trận/bảng đặc tả DOCX/PDF và sinh đề, đáp án, hướng dẫn chấm.
3. Xuất Word A3 ngang có thể chỉnh sửa và JSON dùng cho lưu trữ/đối soát.
4. Đối soát tất định các ô ma trận, tổng điểm và chạy tối đa một lượt AI repair khi kết quả thiếu cấu trúc.
5. Giao diện responsive, đã kiểm tra desktop và màn hình 390×844.

## Kiến trúc và dữ liệu

- React + Vite, Cloudflare Worker và Static Assets.
- Workers AI model `@cf/qwen/qwen3.8-27b`, reasoning `low`, tối đa 4.500 output token.
- Mammoth/PDF.js trích xuất văn bản ngay trong trình duyệt. Tệp gốc không được tải lên kho lưu trữ và ứng dụng không có cơ sở dữ liệu.
- Chỉ văn bản đã trích xuất được gửi đến Worker/Workers AI để tạo tài liệu.
- API đọc cả response kiểu `response` và OpenAI-compatible `choices[].message.content`.

## Kiểm chứng production

- `pnpm run check`: build đạt, typecheck đạt, Vitest 3/3 đạt.
- Trang chủ và `/api/health`: HTTP 200.
- Workers Builds `b0e3fdf4-166a-423e-8fe5-a11481f99b63`: `success`.
- Đề → ma trận/đặc tả: HTTP 200, đủ 4 dòng, tổng 10 điểm.
- Ma trận/đặc tả → đề: HTTP 200, đủ 4 câu, tổng 10 điểm.
- Mẫu toán đã kiểm tra độc lập: phương trình bậc hai có nghiệm 2 và 3; biểu thức căn bằng `6√2`; tam giác 6–8–10 có đường cao 4,8; hệ phương trình cho nghiệm `x=13`, `y=8` và thế lại đúng.

## Vận hành

```bash
corepack enable
pnpm install
pnpm run check
pnpm run deploy
```

Khi sửa mã, commit và đẩy lên `main`. Workers Builds sẽ tự kiểm tra và triển khai. Theo dõi lượt build trong Cloudflare Dashboard → Worker `cv7991-studio` → Settings → Builds.

## Giới hạn cần biết

- AI có thể sai kiến thức, cách phân loại mức độ hoặc đáp án; giáo viên phải duyệt trước khi sử dụng chính thức.
- Workers AI chịu hạn mức miễn phí hằng ngày của tài khoản; vượt hạn mức có thể cần chờ ngày mới hoặc bật trả phí.
- PDF chỉ chứa ảnh chưa có OCR; cần bổ sung OCR nếu đây là nguồn tài liệu phổ biến.
- Cảnh báo tài liệu nguồn mơ hồ là có chủ đích và không đồng nghĩa API lỗi.

## Quy ước tiếp tục dự án

1. Đọc `PROJECT_STATE.md`, file này và `docs/PROJECT_LOG.md` trước khi sửa.
2. Sau mỗi việc thành công hoặc thất bại, cập nhật `PROJECT_STATE.md` và nối thêm mục mới vào `docs/PROJECT_LOG.md`; không xóa lịch sử.
3. Không commit token, mật khẩu hoặc dữ liệu đề thi của giáo viên.
4. Mọi thay đổi code phải qua `pnpm run check` và một smoke test production phù hợp.

