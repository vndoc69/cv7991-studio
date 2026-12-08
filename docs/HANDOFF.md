# BÀN GIAO DỰ ÁN CV7991 STUDIO

## Mục tiêu

Tạo ứng dụng web miễn phí cho giáo viên:

1. Tải đề thi Word/PDF lên và sinh ma trận + bảng đặc tả theo Công văn 7991.
2. Tải ma trận/bảng đặc tả Word/PDF lên và sinh đề thi tương ứng.
3. Xuất kết quả thành Word có thể chỉnh sửa.
4. Mã nguồn trên GitHub, ứng dụng chạy trên tên miền miễn phí Cloudflare Workers.

## Trạng thái hiện tại

- Đang xây dựng MVP.
- Kiến trúc: Cloudflare Worker + Static Assets + Workers AI.
- Không lưu tệp người dùng; trích xuất DOCX/PDF trong trình duyệt.
- GitHub đã kết nối với người dùng `vndoc69`.
- Cloudflare đã kết nối với tài khoản `vndoc69@gmail.com`.

## Việc cần làm tiếp

1. Đọc `PROJECT_STATE.md` và `docs/PROJECT_LOG.md`.
2. Tiếp tục từ mục `In progress` đầu tiên chưa hoàn thành.
3. Sau mỗi việc thành công hoặc thất bại, cập nhật cả `PROJECT_STATE.md` và thêm một mục vào `docs/PROJECT_LOG.md`.
4. Không xóa lịch sử thất bại; ghi rõ cách khắc phục.

## Quy ước vận hành

- Không commit khóa API hoặc thông tin bí mật.
- Mọi thay đổi phải qua `npm test`, `npm run typecheck`, `npm run build`.
- Trước khi kết thúc phiên, cập nhật file này bằng URL GitHub, URL Cloudflare, commit cuối và các giới hạn còn lại.

