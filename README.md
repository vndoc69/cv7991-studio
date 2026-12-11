# Khảo thí Studio

Ứng dụng hỗ trợ giáo viên Tiểu học, THCS và THPT tạo, đối soát đề kiểm tra, ma trận và bản đặc tả theo hồ sơ quy định tương ứng. Chính sách `2026.12.1` có hồ sơ chuyên biệt Tin học lớp 3, Công nghệ lớp 3 và môn tích hợp, tự nhận diện nguồn để tránh đánh tráo hai phần.

- Ứng dụng: <https://cv7991-studio.vndoc-reports-094bdb.workers.dev>
- Repository: <https://github.com/vndoc69/cv7991-studio>

## Hai hồ sơ chuyên môn

- **THCS/THPT:** cấu trúc tham chiếu Công văn 7991/BGDĐT-GDTrH; ba mức Biết – Hiểu – Vận dụng; bốn dạng MC, Đúng–Sai, trả lời ngắn, tự luận.
- **Tiểu học:** Thông tư 27/2020/TT-BGDĐT đã được sửa đổi bởi Thông tư 89/2026/TT-BGDĐT, kết hợp chương trình theo Thông tư 32/2018 và các sửa đổi hiện hành; ba mức M1 – M2 – M3; dạng câu linh hoạt theo môn và lứa tuổi; thang điểm 10, điểm cuối không dùng số thập phân.

## Tính năng

- Đọc DOCX theo đoạn/bảng và PDF theo dòng ngay trên trình duyệt; OCR trang PDF scan khi cần.
- Đề → ma trận + bản đặc tả; ma trận/bản đặc tả → đề + đáp án + hướng dẫn chấm.
- Gói năng lực và quy tắc riêng cho Toán, Ngữ văn/Tiếng Việt, Ngoại ngữ, Khoa học tự nhiên, Lịch sử–Địa lí, Tin học, Công nghệ, GDCD/Đạo đức.
- Kiểm tra chéo tổng điểm, mức độ, dạng câu, mã câu, ánh xạ đề–đặc tả, phương án MC và 4 ý Đúng–Sai.
- Một lượt AI sửa có kiểm soát; kết quả còn lỗi bắt buộc bị khóa xuất bản chính thức.
- Trình sửa JSON nâng cao và checklist bốn bước để giáo viên xác nhận.
- Xuất Word: đề/đáp án A4, ma trận/bản đặc tả A3, phiếu kiểm soát và chữ ký duyệt; xuất JSON để lưu trữ.
- API có runtime schema, giới hạn tần suất, giới hạn kích thước, chống prompt injection và security headers.

## Kiến trúc

- React + Vite; Cloudflare Worker + Static Assets.
- PDF.js, fflate và Tesseract.js xử lý tệp ở trình duyệt.
- Workers AI: Qwen 3.8 27B làm model chính, Gemma 4 26B A4B dự phòng; JSON Schema + Zod.
- Không có cơ sở dữ liệu. Tệp gốc không được tải lên; chỉ văn bản đã trích xuất được gửi đến Workers AI. Không tải dữ liệu cá nhân của học sinh.

## Chạy và kiểm tra

Yêu cầu Node.js 22.18+ và pnpm.

```bash
corepack enable
pnpm install
pnpm run check
pnpm run dev
```

## Triển khai

```bash
pnpm run deploy
```

Cloudflare Workers Builds đã kết nối nhánh `main`: mỗi commit tự chạy `pnpm run check` rồi `pnpm run deploy`. Không có token trong repository.

## Hồ sơ vận hành

- [Trạng thái dự án](PROJECT_STATE.md)
- [Nhật ký](docs/PROJECT_LOG.md)
- [Bàn giao](docs/HANDOFF.md)
- [Độ tin cậy chuyên môn và giới hạn](docs/PROFESSIONAL_RELIABILITY.md)

Ứng dụng và kiểm định tự động chỉ hỗ trợ soạn thảo. Giáo viên/tổ chuyên môn vẫn chịu trách nhiệm duyệt chương trình, kiến thức, ngữ liệu, đáp án, điểm và định dạng trước khi sử dụng chính thức.
