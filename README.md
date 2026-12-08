# CV7991 Studio

Ứng dụng hỗ trợ giáo viên tạo ma trận, bảng đặc tả và đề kiểm tra theo cấu trúc tham chiếu Công văn số 7991/BGDĐT-GDTrH.

- Bản dùng thử: <https://cv7991-studio.vndoc-reports-094bdb.workers.dev>
- Repository: <https://github.com/vndoc69/cv7991-studio>

## Tính năng

- Đọc DOCX/PDF ngay trên trình duyệt; không lưu tệp nguồn.
- Đề thi → ma trận + bảng đặc tả.
- Ma trận/bảng đặc tả → đề thi + đáp án + hướng dẫn chấm.
- Phân loại bốn dạng thức và ba mức độ nhận thức.
- Xuất Word A3 ngang và JSON để chỉnh sửa/lưu trữ.
- Cảnh báo khi tổng điểm lệch hoặc tài liệu nguồn mơ hồ.

## Kiến trúc

- React + Vite cho giao diện.
- Mammoth và PDF.js để trích xuất văn bản tại máy người dùng.
- Cloudflare Worker cho API.
- Workers AI với JSON mode để tạo cấu trúc tài liệu.
- Workers Static Assets phục vụ SPA và tên miền `workers.dev` miễn phí.

## Chạy cục bộ

Yêu cầu Node.js 22.18 trở lên.

```bash
corepack enable
pnpm install
pnpm run dev
```

Workers AI dùng binding từ tài khoản Cloudflare kể cả khi phát triển cục bộ và có tính vào hạn mức sử dụng.

## Kiểm tra

```bash
pnpm run check
```

## Triển khai

```bash
pnpm run deploy
```

Cloudflare Workers Builds đã kết nối với nhánh `main`: mỗi commit mới tự chạy `pnpm run check` và `pnpm run deploy`. Mã nguồn không chứa khóa bí mật; token triển khai do Cloudflare quản lý ngoài repository.

## Trạng thái và bàn giao

- [PROJECT_STATE.md](PROJECT_STATE.md)
- [docs/PROJECT_LOG.md](docs/PROJECT_LOG.md)
- [docs/HANDOFF.md](docs/HANDOFF.md)

Sau mỗi việc hoàn thành hoặc thất bại, cập nhật trạng thái và thêm mục mới vào nhật ký.

## Lưu ý chuyên môn

Ứng dụng là công cụ hỗ trợ soạn thảo. Giáo viên phải duyệt phạm vi kiến thức, công thức, dữ kiện, đáp án, mức độ nhận thức và thang điểm trước khi sử dụng chính thức.

