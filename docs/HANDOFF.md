# BÀN GIAO DỰ ÁN KHẢO THÍ STUDIO

## Trạng thái production

- Trạng thái: `COMPLETE` — chức năng Tiểu học lớp 3 đã triển khai và nghiệm thu ngày 2026-12-11.
- Ứng dụng: <https://cv7991-studio.vndoc-reports-094bdb.workers.dev>
- Mã nguồn: <https://github.com/vndoc69/cv7991-studio>
- Worker: `cv7991-studio`; nhánh production: `main`.
- Policy: `2026.12.1`.
- Commit code đã nghiệm thu: `33077926f5eeafb18b6a020a0bf09060ed0f1baa`.
- Workers Build: `23da2a40-f501-4e26-a486-fefa159dd766` — `success`.
- GitHub `main` tự chạy `pnpm run check` rồi `pnpm run deploy` qua Cloudflare Workers Builds.

## Phạm vi đã bàn giao

1. Đề DOCX/PDF/Markdown → ma trận và bản đặc tả.
2. Ma trận/bản đặc tả DOCX/PDF/Markdown → đề, đáp án và hướng dẫn chấm.
3. Hồ sơ THCS/THPT tham chiếu Công văn 7991 và hồ sơ Tiểu học theo TT27/TT32 cùng các sửa đổi được cấu hình trong policy.
4. Hồ sơ riêng cho `Tin học lớp 3`, `Công nghệ lớp 3` và môn tích hợp; tự nhận diện nguồn để tránh dùng nhầm đề Công nghệ làm mẫu Tin học.
5. Xuất Word A4 cho đề/đáp án, A3 ngang cho ma trận/đặc tả và JSON phục vụ lưu trữ.
6. Kiểm định tổng điểm, mức độ, dạng câu, mã câu, ánh xạ đề–đặc tả, số phương án, đáp án và miền môn học; khóa Word “đã duyệt” khi audit còn `blocked`.
7. Tài liệu ảnh/base64 được làm sạch và cảnh báo; tài liệu gốc được đọc trong trình duyệt, không lưu vào cơ sở dữ liệu.

## Căn cứ và cách dùng mẫu

- TT27 được áp dụng theo trạng thái đã sửa đổi bởi TT89/2026; chương trình môn học lấy theo TT32/2018 và các sửa đổi TT20/2021, TT13/2022, TT17/2025.
- Tệp người dùng gọi là “Tin học lớp 3” thực tế có tiêu đề và nội dung **Công nghệ lớp 3**. Hệ thống giữ hai hồ sơ tách biệt.
- Cấu trúc 8 câu trắc nghiệm + 2 câu tự luận của mẫu Công nghệ chỉ là dấu vết mẫu tham khảo, không bị biến thành tỉ lệ pháp lý bắt buộc.
- Ứng dụng là công cụ soạn thảo/kiểm soát chất lượng; giáo viên và tổ chuyên môn vẫn phải duyệt kiến thức, ngữ liệu, đáp án, điểm và kế hoạch dạy học trước khi dùng chính thức.

## Kiến trúc

- React + Vite; Cloudflare Worker + Static Assets; Workers AI.
- Tin học/Công nghệ Tiểu học: GPT‑OSS 120B chính, Llama 3.3 70B fast dự phòng.
- Hồ sơ khác: Qwen 3.8 chính, sau đó GPT‑OSS/Llama/Gemma theo tuyến dự phòng.
- JSON Schema theo mode/framework, `jsonrepair` chỉ sửa cú pháp, Zod kiểm tra hợp đồng, đối soát tất định và tối đa một lượt AI repair.
- Bộ đối soát xử lý cả đơn vị gộp như `C1–C4` và trường hợp mô hình lặp dòng topic/unit mà không cộng trùng điểm.

## Kiểm chứng cuối

- `pnpm run check`: Cloudflare build đạt, TypeScript đạt, Vitest **21/21** đạt.
- Công nghệ lớp 3, đề → ma trận/đặc tả: HTTP 200; hồ sơ `primary-technology-grade3-tt32-kntt-sample`; 10 dòng ma trận, 10 dòng đặc tả, cả hai 10 điểm. Audit `needs-review` vì hệ thống phát hiện đúng các điểm chưa rõ trong chính đề mẫu.
- Tin học lớp 3, ma trận/đặc tả → đề: HTTP 200; request `16029721-0100-4f2e-87b4-e785ac9e0983`; hồ sơ `primary-informatics-grade3-tt32`; audit `pass`; 4 dòng ma trận, 4 dòng đặc tả, 8 câu; ma trận/đặc tả/đề đều **10/10**, không lỗi, không cảnh báo.
- Health production trả policy `2026.12.1`; trang chủ và API hoạt động trên URL nêu trên.

## Vận hành

```bash
corepack enable
pnpm install
pnpm run check
pnpm run deploy
```

Khi thay đổi code, phải chạy `pnpm run check`, đẩy lên `main`, chờ Workers Build `success`, rồi smoke test đúng framework/môn đã sửa.

## Giới hạn cần biết

- Workers AI có thể dao động độ trễ hoặc hạn mức; lỗi/timeout phải được coi là chưa hoàn thành, không bỏ qua kiểm định.
- OCR hoặc văn bản trích xuất từ tài liệu scan có thể sai; giao diện sẽ cảnh báo để giáo viên đối chiếu bản gốc.
- Không tuyên bố kết quả AI là bảo đảm pháp lý hay chuyên môn tuyệt đối.
- Không tải dữ liệu cá nhân thật của học sinh; không commit token, mật khẩu hoặc dữ liệu đề thi riêng tư.

## Quy ước tiếp tục dự án

1. Đọc `PROJECT_STATE.md`, file này và `docs/PROJECT_LOG.md` trước khi sửa.
2. Sau mỗi việc thành công hoặc thất bại, cập nhật trạng thái và nối nhật ký; không xóa lịch sử.
3. Tăng `POLICY_VERSION` khi thay đổi căn cứ hoặc logic chính sách.
4. Giữ nguyên các tệp bản sao hậu tố ` 2` ngoài mã nguồn chính trừ khi người dùng yêu cầu xử lý.
