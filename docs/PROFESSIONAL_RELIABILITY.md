# ĐỘ TIN CẬY CHUYÊN MÔN VÀ GIỚI HẠN

## Mức sẵn sàng

Ứng dụng phù hợp để tạo **bản dự thảo có kiểm soát** cho giáo viên Tiểu học, THCS và THPT. Không được coi là hệ thống tự phê duyệt đề thi. Word “đã duyệt” chỉ được mở khi kiểm định tự động không còn lỗi bắt buộc và giáo viên xác nhận đủ bốn mục rà soát.

## Căn cứ được mã hoá

| Hồ sơ | Phạm vi | Mức độ | Cấu trúc |
| --- | --- | --- | --- |
| `secondary-7991` | THCS/THPT | B, H, VD | MC, TF, SA, ER; ma trận/bản đặc tả tham chiếu CV 7991 |
| `primary-tt27` | Tiểu học | M1, M2, M3 | Dạng linh hoạt; thang 10, điểm cuối không thập phân; TT 27/2020 được sửa đổi bởi TT 89/2026 |

Phiên bản chính sách hiện tại: `2026.12`. Khi văn bản pháp quy hoặc hướng dẫn địa phương thay đổi, phải cập nhật `src/policy.ts`, kiểm thử và tăng phiên bản.

## Kiểm định tự động

1. Runtime schema cho yêu cầu và kết quả AI.
2. Tổng điểm ma trận, bản đặc tả và đề bằng tổng quy định.
3. Mức độ/dạng câu thuộc đúng hồ sơ cấp học.
4. Cột ma trận không lẫn giữa hồ sơ trung học và Tiểu học.
5. Mã câu không trùng; mọi câu trong đề có ánh xạ về bản đặc tả.
6. Câu MC có tối thiểu bốn phương án phân biệt; câu TF có đúng bốn ý.
7. Không để đáp án rỗng hoặc từ giữ chỗ kỹ thuật.
8. Một lượt repair khi có lỗi; nếu vẫn lỗi, trạng thái `blocked` và khóa Word đã duyệt.

## Bắt buộc con người kiểm tra

- Phạm vi chương trình/YCCĐ, kế hoạch giáo dục, bộ sách và hướng dẫn của Sở/Phòng/nhà trường.
- Tính đúng đắn kiến thức, ngữ liệu có bản quyền, công thức, hình/bảng, dữ kiện và đơn vị.
- Tự giải toàn bộ câu; đối chiếu đáp án, rubric, điểm thành phần và phương án nhiễu.
- Độ phù hợp ngôn ngữ, tâm sinh lý, khả năng tiếp cận và thời gian làm bài.
- Định dạng in thực tế, mã đề, bảo mật đề và phê duyệt của tổ/nhà trường.

## Quyền riêng tư

- Tệp được đọc trong trình duyệt; ứng dụng không có cơ sở dữ liệu lưu tệp hoặc kết quả.
- Văn bản trích xuất được gửi đến Cloudflare Workers AI; model công bố chế độ zero data retention nhưng giáo viên vẫn không được đưa thông tin định danh học sinh, dữ liệu nhạy cảm hoặc đề mật chưa được phép xử lý.
- OCR Tesseract có thể tải tài nguyên ngôn ngữ từ CDN; hình trang chỉ được xử lý tại trình duyệt.

## Giới hạn còn lại

- OCR, công thức Office Math, biểu đồ và hình học có thể bị mất hoặc nhận sai; luôn đối chiếu tệp gốc.
- AI có thể phân loại sai mức độ hoặc tạo đáp án nghe hợp lý nhưng sai; kiểm định cấu trúc không chứng minh tuyệt đối tính đúng kiến thức.
- Công văn 7991 là khung hướng dẫn trung học; địa phương/nhà trường có thể có mẫu biểu chi tiết khác.
- Hạn mức Workers AI miễn phí và năng lực model có thể thay đổi. Ứng dụng có model dự phòng nhưng không cam kết dịch vụ liên tục khi Cloudflare hết hạn mức/sự cố.

## Ngưỡng phát hành

Một bản chỉ được dùng chính thức khi: `audit.status !== "blocked"`, đủ bốn xác nhận của giáo viên, đã tự giải/đối chiếu nguồn và có phê duyệt theo quy trình của đơn vị. Không có điều kiện nào trong số này được bỏ qua chỉ vì Word đã tải thành công.
