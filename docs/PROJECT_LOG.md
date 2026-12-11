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

## 2026-12-08 13:08 — GitHub đã xuất bản; Cloudflare CLI cần OAuth

- GitHub: đã tạo cây 24 tệp, commit `148a26566826d76594cedb1001ad15ccaa2d0294` và cập nhật nhánh `main`; đã đọc kiểm chứng tệp trạng thái từ kho.
- Cloudflare: `cf deploy` build thành công nhưng dừng trước khi tải lên vì CLI không nhận token từ kết nối MCP.
- Khắc phục: dùng `cf auth login` với OAuth chính thức; không đưa token vào repository hoặc file cấu hình.

## 2026-12-08 13:15 — Đã triển khai; model AI cũ bị ngừng

- Triển khai thành công Worker, AI binding và 6 static assets tại `https://cv7991-studio.vndoc-reports-094bdb.workers.dev`.
- Trang chủ và `/api/health` trả HTTP 200.
- Smoke test `/api/generate` trả 422 với mã Cloudflare 5028: model `@cf/meta/llama-3.1-8b-instruct` đã bị ngừng ngày 2026-05-30.
- Khắc phục tiếp theo: tra danh mục Workers AI hiện hành, thay model tương thích JSON mode, triển khai lại và kiểm thử.

## 2026-12-08 13:20 — Chọn model Workers AI thay thế

- Đã đối chiếu danh mục và trang JSON Mode của Cloudflare cập nhật năm 2026.
- Chọn `@cf/meta/llama-3.3-70b-instruct-fp8-fast`: đang có trong danh mục, hỗ trợ JSON Mode và phù hợp hơn cho đầu ra cấu trúc phức tạp bằng tiếng Việt.
- Bước tiếp theo: build, test, triển khai lại và chạy smoke test sinh thật.

## 2026-12-08 13:28 — Smoke test model mới thiếu trường bắt buộc

- Model mới hoạt động và trả JSON, nhưng kết quả thiếu `mode`, nên lớp kiểm tra hợp đồng trả 422 thay vì đưa dữ liệu thiếu ra giao diện.
- Khắc phục: bổ sung JSON Schema đầy đủ cho response format; chuẩn hóa `mode`, môn, lớp, thời lượng và tổng điểm từ yêu cầu đầu vào trước khi kiểm tra kết quả.

## 2026-12-08 13:38 — Hai chiều hoạt động; tăng cường kiểm soát chuyên môn

- Sau JSON Schema, chiều đề → ma trận trả HTTP 200, đủ 4 dòng và tổng 10 điểm.
- Chiều ma trận → đề cũng trả HTTP 200, đủ đề/đáp án, nhưng kiểm tra thủ công phát hiện một ô mức độ chưa khớp đặc tả và đáp số bài toán hệ phương trình mẫu chưa đúng dữ kiện.
- Khắc phục: thêm lớp dựng lại cells/điểm ma trận từ specification, kiểm tra tổng điểm câu hỏi; bổ sung quy tắc bắt buộc tự giải và thế nghiệm trước khi trả đáp án.

## 2026-12-08 13:48 — Lớp đối soát bắt được đề thiếu câu

- Bản chuẩn hóa đã đưa đúng dòng Căn thức vào ô `sa_h` và tổng từng dòng ma trận 2–2–3–3.
- Model vẫn bỏ câu vận dụng 3 điểm; lớp kiểm tra đã phát hiện tổng đề chỉ 7/10 và trả cảnh báo thay vì coi là hoàn chỉnh.
- Khắc phục: nếu có lỗi cấu trúc/tổng điểm, Worker tự chạy đúng một lượt repair với danh sách lỗi cụ thể, sau đó chuẩn hóa và kiểm tra lại. Không lặp vô hạn.

## 2026-12-08 13:58 — Đổi sang model chuyên suy luận toán

- Cơ chế repair đã trả đủ 4 câu, đủ 10 điểm và không còn lỗi cấu trúc.
- Kiểm tra phép tính độc lập cho thấy đáp số bài toán hệ phương trình vẫn sai: từ hai phương trình mẫu suy ra 4A + 4B = 202,5, không phải 215.
- Quyết định: chuyển model production sang `@cf/deepseek-ai/deepseek-r1-distill-qwen-32b`, model đang hoạt động và hỗ trợ JSON Mode, để nâng chất lượng suy luận toán.

## 2026-12-08 14:05 — DeepSeek-R1 cũng đã bị Cloudflare ngừng

- Build, typecheck và 3/3 test đạt; triển khai model DeepSeek thành công về cấu hình.
- Smoke test inference trả mã 5028: `@cf/deepseek-ai/deepseek-r1-distill-qwen-32b` đã bị ngừng ngày 2026-11-20.
- Khắc phục: ưu tiên model suy luận được công bố trong changelog gần nhất và xác minh trực tiếp trên binding production.

## 2026-12-08 14:10 — Chọn Qwen 3.8 27B theo khuyến nghị mới nhất

- Changelog Cloudflare ngày 2026-11-05 khuyến nghị `@cf/qwen/qwen3.8-27b` cho nhu cầu model nhỏ hơn thay các model bị ngừng ngày 2026-11-20.
- Trang model xác nhận Qwen 3.8 27B hỗ trợ reasoning `low`/`medium`/`xhigh` và `response_format`.
- Cấu hình production dùng reasoning `xhigh`, JSON Schema và repair một lượt khi kiểm tra cấu trúc thất bại.

## 2026-12-08 14:13 — Type Cloudflare RC chưa biết model Qwen mới

- Build đạt nhưng typecheck từ chối ID Qwen 3.8 vì union model của gói type RC chưa cập nhật model công bố tháng 8/2026.
- Khắc phục: tạo adapter cục bộ cho `env.AI.run` nhận model string và options có kiểu; giữ nguyên typecheck cho toàn bộ logic còn lại, không dùng `@ts-ignore` diện rộng.

## 2026-12-08 14:20 — Qwen reasoning xhigh vượt timeout

- Build, typecheck và 3/3 test đạt; model Qwen được triển khai thành công.
- Inference với reasoning `xhigh` trả mã Cloudflare 3046 Request timeout trước khi có JSON.
- Khắc phục: dùng reasoning `medium`; tiếp tục dựa trên JSON Schema, đối soát cấu trúc và repair tối đa một lần để giữ độ chính xác trong giới hạn thời gian.

## 2026-12-08 14:27 — Qwen reasoning medium vẫn vượt timeout

- Inference `medium` vẫn trả mã 3046 với schema đầy đủ.
- Khắc phục: chuyển reasoning xuống `low` và giới hạn 4.500 output token. Đây là lần điều chỉnh độ trễ cuối trước khi cân nhắc quay lại model Llama nhanh hơn kèm cảnh báo chuyên môn bắt buộc.

## 2026-12-08 14:33 — Bổ sung parser response kiểu mới

- Qwen `low` trả phản hồi trong thời gian cho phép nhưng lớp hợp đồng báo thiếu title/matrix/specification.
- Nguyên nhân tích hợp có khả năng cao: model mới dùng envelope OpenAI-compatible `choices[].message.content`, trong khi parser cũ chỉ đọc `response`.
- Khắc phục: hỗ trợ cả hai envelope, đồng thời đọc JSON thuần hoặc JSON nằm trong code fence.

## 2026-12-08 14:40 — Smoke test Qwen hai chiều đạt

- Bản production Qwen reasoning `low` với parser mới trả HTTP 200 cho cả hai chiều.
- Chiều ma trận/đặc tả → đề trả đủ 4 câu và 10 điểm; ma trận có điểm từng dòng 2–2–3–3.
- Kiểm tra toán độc lập đạt: nghiệm phương trình 2 và 3; biểu thức căn `6√2`; đường cao tam giác 6–8–10 bằng 4,8; hệ phương trình có nghiệm `x=13`, `y=8` và thế lại đúng.
- Các cảnh báo còn lại chỉ phản ánh chương/chủ đề trong tài liệu nguồn chưa gán rõ, không phải lỗi cấu trúc.

## 2026-12-08 14:45 — Kết nối GitHub với Workers Builds

- Cloudflare đã kết nối repository `vndoc69/cv7991-studio`, nhánh production `main`.
- Build command: `pnpm run check`; deploy command: `pnpm run deploy`; preview builds tắt.
- Cloudflare xác nhận kết nối thành công và chờ commit mới để chạy lượt build đầu tiên.
- Tiếp theo: commit bộ tài liệu bàn giao này lên `main`, theo dõi build và xác minh URL production.

## 2026-12-08 14:50 — Workers Builds thiếu khai báo packages

- Workers Builds nhận đúng commit `bf474651ba8c765b9dc68d9006a4db4a8d0075f0` nhưng dừng khi tự chạy `pnpm install --frozen-lockfile`.
- Log: `ERROR packages field missing or empty`.
- Nguyên nhân: `pnpm-workspace.yaml` chỉ chứa chính sách build script, chưa khai báo gói workspace.
- Khắc phục: thêm `packages: [\".\"]`, xác minh cài đặt frozen-lockfile và đẩy commit mới để Workers Builds tự chạy lại.

## 2026-12-08 14:55 — Workers Builds và production đạt

- Commit sửa lỗi trên GitHub: `e1b2388ba3a922d692ecbaf5e2c93fb5ce4342fa`.
- Build `b0e3fdf4-166a-423e-8fe5-a11481f99b63` kết thúc với `build_outcome: success`.
- Build tự cài phụ thuộc, chạy `pnpm run check` và `pnpm run deploy` theo cấu hình đã kết nối.
- Xác minh sau deploy: trang chủ HTTP 200; `/api/health` HTTP 200 và trả model `@cf/qwen/qwen3.8-27b`.
- Dự án chuyển sang trạng thái `COMPLETE`.

## 2026-12-08 15:20 — Khởi động nâng cấp đa cấp học

- Người dùng yêu cầu tự động triển khai toàn bộ các khuyến nghị sau rà soát độ tin cậy.
- Phạm vi: policy engine theo văn bản hiện hành, Tiểu học TT27/TT89, gói môn học, đọc tài liệu, đối soát, Word chuẩn, quy trình giáo viên duyệt, bảo mật, kiểm thử và triển khai production.
- Trạng thái chuyển sang `IN_PROGRESS`; không xóa hoặc thay thế lịch sử production trước đó.

## 2026-12-08 15:40 — Hoàn tất lõi nâng cấp đa cấp học

- Thêm policy engine `2026.12`: trung học theo CV 7991/TT22–TT89 và Tiểu học theo TT27–TT89, dùng riêng M1–M3.
- Thêm gói năng lực/quy tắc cho nhiều môn; tài liệu nguồn được coi là dữ liệu không tin cậy về chỉ dẫn để chống prompt injection.
- Bộ đọc mới giữ đoạn/bảng DOCX, sắp dòng PDF, cảnh báo công thức/hình và OCR trang scan.
- Thêm Zod runtime schema, kiểm định chéo điểm/mức/dạng/mã câu/ánh xạ/MC/Đúng–Sai, model dự phòng và khóa Word đã duyệt khi còn lỗi.
- Word được tách đề/đáp án A4 và ma trận/bản đặc tả A3, có phiếu kiểm soát/chữ ký; UI có sửa JSON và checklist bốn bước.
- Thêm Rate Limiting binding, security headers, cảnh báo quyền riêng tư; `pnpm run check` đạt và 8/8 test qua.
- Kiểm tra giao diện desktop đạt; chuyển sang hồ sơ Tiểu học tự đổi căn cứ, lớp 1–5 và thời lượng 40 phút.
- Inference qua dev remote bị timeout/malformed; đã thêm Qwen chính + Gemma dự phòng cả lỗi gọi và lỗi schema. Bước tiếp theo: đẩy GitHub, theo dõi Workers Builds và smoke production hai hồ sơ.

## 2026-12-11 11:38 — Bổ sung Tin học/Công nghệ lớp 3

- Kết quả mã nguồn: hoàn thành; đang chờ triển khai production.
- Đối chiếu TT27, TT32 và đề mẫu: đề đính kèm là Công nghệ lớp 3, không phải Tin học. Hệ thống nay có ba hồ sơ riêng: Tin học, Công nghệ và Tin học–Công nghệ lớp 3.
- Hồ sơ Công nghệ giữ sáu nội dung HKI của mẫu Kết nối tri thức; cấu trúc 8 câu trắc nghiệm + 2 câu tự luận chỉ là dấu vết mẫu, không phải tỉ lệ bắt buộc.
- Hồ sơ Tin học bám các chủ đề A–F và YCCĐ lớp 3; chủ đề lựa chọn chỉ được dùng khi nguồn/kế hoạch dạy học xác nhận.
- Thêm tự nhận diện tài liệu, tự chọn TT27/TT32–lớp 3–môn phù hợp, cảnh báo/chặn khi người dùng chọn nhầm Tin học với Công nghệ.
- Điều chỉnh kiểm định câu MC cho Tiểu học tối thiểu 3 phương án phân biệt; trung học vẫn tối thiểu 4. Thêm loại ảnh base64 nhúng trong Markdown scan.
- `pnpm run check` đạt: Cloudflare build, TypeScript và 12/12 test.
- Sự cố có kiểm soát: các tệp bản sao hậu tố “ 2” ngoài mã nguồn chính làm typecheck lỗi; đã giữ nguyên dữ liệu và loại đúng mẫu tên này khỏi biên dịch bằng `tsconfig.json`.
- Bước tiếp theo: đẩy GitHub, chờ Workers Builds và smoke test production hai môn.

## 2026-12-11 11:46 — Gia cố parser sau smoke test production

- Smoke test đề Công nghệ lớp 3 gọi đúng production nhưng trả HTTP 422 sau khoảng 3 phút; lỗi cú pháp JSON thiếu dấu phân cách tại vị trí 3745. Không có đầu ra hỏng nào được phát hành.
- Nguyên nhân: Workers AI có thể trả JSON gần đúng nhưng sai dấu phẩy/dấu ngoặc dù dùng `response_format`; đổi model dự phòng chưa giải quyết được.
- Khắc phục: khóa `jsonrepair` 3.15.0, sửa cú pháp tất định trước bước Zod và các kiểm định chuyên môn. Bộ sửa không thay đổi câu hỏi, đáp án, mức độ hoặc điểm.
- Thêm regression test JSON thiếu dấu phẩy; `pnpm run check` đạt với 13/13 test.
- Bước tiếp theo: triển khai bản sửa và lặp lại smoke test Công nghệ, sau đó Tin học.

## 2026-12-11 11:52 — Chặn và phục hồi dòng đặc tả dở dang

- Lượt smoke test sau sửa JSON tiến thêm đến Zod, nhưng bị chặn vì dòng đặc tả cuối thiếu dạng, mức, mã câu và điểm.
- Thêm bước chỉ loại dòng không đủ trường bắt buộc trước Zod. Mọi tổng điểm sau đó vẫn được kiểm tra; thiếu điểm sẽ kích hoạt lượt AI repair có kiểm soát, không được đánh dấu đạt.
- Thêm regression test cho đúng tình huống này; `pnpm run check` đạt 14/14 test.
- Bước tiếp theo: triển khai và lặp lại kiểm thử production.

## 2026-12-11 12:01 — Tách schema AI theo chế độ/framework

- Lượt production sau phục hồi dòng dở dang kéo dài đến timeout nhận header phía client; hợp đồng JSON chung vẫn quá nặng.
- Thay đổi kiến trúc: đề → ma trận không còn yêu cầu trường `exam`; AI không lặp metadata/mode/framework do Worker gắn tất định; cells chỉ còn 6 khóa Tiểu học hoặc 12 khóa trung học và được phép bỏ khóa trống.
- Chiều ma trận → đề vẫn bắt buộc trường `exam`; enum mức độ/dạng câu được thu hẹp đúng hồ sơ hiện tại.
- Thêm test schema cho cả hai chiều; `pnpm run check` đạt 15/15 test.
- Bước tiếp theo: triển khai và chạy lại smoke test cuối.

## 2026-12-11 12:08 — Đổi thứ tự model theo môn/framework

- Smoke test schema rút gọn vẫn trả 422 vì Qwen/Gemma không tạo được JSON phục hồi an toàn.
- Đối chiếu danh mục/changelog Cloudflare hiện hành: Llama 3.3 70B fast vẫn hoạt động và được liệt kê hỗ trợ JSON Mode.
- Tin học/Công nghệ Tiểu học nay ưu tiên Llama 3.3 fast, sau đó Qwen và Gemma; các môn/framework khác vẫn ưu tiên Qwen để giữ chất lượng suy luận đã kiểm chứng.
- Loại tham số `reasoning_effort` khi gọi Llama vì model này không công bố tham số đó.
- `pnpm run check` đạt 16/16 test.
- Bước tiếp theo: triển khai và chạy lại ca mẫu production.

## 2026-12-11 12:16 — Xác minh trực tiếp và chọn GPT‑OSS cho Tiểu học số/công nghệ

- Ca Llama với tài liệu thật vẫn hết thời gian nhận header, nên không được coi là đạt.
- Gọi trực tiếp Workers AI model `@cf/openai/gpt-oss-120b` với JSON Schema nhỏ: thành công trong khoảng 9 giây, JSON hợp lệ.
- Tin học/Công nghệ Tiểu học chuyển sang GPT‑OSS 120B chính, Llama fast dự phòng; bỏ Qwen/Gemma khỏi chuỗi nhóm này để tránh cộng dồn timeout.
- Các môn/framework khác giữ Qwen chính; GPT‑OSS chỉ được thêm làm dự phòng trước Llama/Gemma.
- `pnpm run check` đạt 16/16 test.
- Bước tiếp theo: deploy và smoke test cuối bằng đề mẫu.

## 2026-12-11 12:22 — Phục hồi tất định cho chiều ma trận → đề

- Chiều Tin học phản hồi khoảng 31 giây nhưng Zod chặn do AI bỏ mảng ma trận và để trống answer ở câu thực hành/tự luận có rubric.
- Thêm dựng khung ma trận từ đặc tả; `reconcileResult` tiếp tục là nguồn duy nhất điền ô, điểm và tỉ lệ.
- Với ER/ORAL/PRACTICAL, nếu answer trống nhưng rubric có nội dung thì dùng rubric làm đáp án chấm. Không áp dụng cho MC/TF/SA; rubric trống vẫn bị chặn.
- `pnpm run check` đạt 18/18 test.
- Bước tiếp theo: triển khai và lặp lại chiều Tin học production.

## 2026-12-11 12:27 — Sửa cộng trùng điểm ma trận

- Lượt Tin học sau phục hồi trả HTTP 200, đúng hồ sơ, đủ 8 câu; đặc tả và đề đều 10 điểm nhưng ma trận 13 điểm nên audit `blocked`.
- Nguyên nhân tất định: đối soát dùng điều kiện “khớp topic+unit HOẶC trùng no”, khiến một dòng ở chủ đề khác nhưng trùng số thứ tự bị cộng thêm.
- Sửa: nếu có khớp topic+unit thì chỉ dùng nhóm khớp chính xác; số thứ tự chỉ là fallback khi không có khớp nội dung.
- Thêm regression test cho tình huống trùng số; `pnpm run check` đạt 19/19 test.
- Bước tiếp theo: deploy và xác minh lại ba tổng điểm production.

## 2026-12-11 12:35 — Hỗ trợ đơn vị gộp trong ma trận

- Workers Build `82eb9e03-9df0-4267-b7c3-014b00399056` đã xác minh commit trước đó, nhưng smoke Tin học cho thấy ma trận gộp `C1–C4`/`C6–C7` chỉ cộng 6/10 trong khi đặc tả và đề đều 10/10.
- Nguyên nhân: đối soát chỉ hiểu unit trùng hoàn toàn, chưa hiểu khoảng câu có các loại dấu gạch Unicode.
- Thêm bộ phân tích định danh/miền đơn vị và test hồi quy; `pnpm run check` đạt 20/20.
- Commit GitHub `ad380191850ce5aa544d139d36c19ecce3fc9aee`; Workers Build `14ae9e02-31f9-46ec-9f4e-a2ace221f351` thành công.

## 2026-12-11 12:39 — Chặn cộng trùng khi mô hình lặp dòng ma trận

- Smoke kế tiếp tạo 8 dòng ma trận chi tiết nhưng lặp topic/unit; mỗi dòng bị đối soát với cả nhóm nên tổng thành 24/10. Hệ thống đã chặn đúng với audit `blocked`.
- Sửa đối soát: khi một khóa topic+unit xuất hiện nhiều dòng, ưu tiên ánh xạ theo số dòng; còn dòng gộp duy nhất vẫn gom các đơn vị con.
- Thêm test hồi quy; `pnpm run check` đạt 21/21.
- Commit GitHub `33077926f5eeafb18b6a020a0bf09060ed0f1baa`; Workers Build `23da2a40-f501-4e26-a486-fefa159dd766` thành công.

## 2026-12-11 12:41 — Nghiệm thu production Tiểu học lớp 3

- Smoke Tin học ma trận/đặc tả → đề trả HTTP 200, request `16029721-0100-4f2e-87b4-e785ac9e0983`.
- Chọn đúng hồ sơ `primary-informatics-grade3-tt32`, policy `2026.12.1`, tạo 8 câu với MC/FILL/PRACTICAL.
- Audit `pass`; ma trận, đặc tả và đề cùng 10/10 điểm; không lỗi, không cảnh báo.
- Smoke Công nghệ trước đó cũng trả HTTP 200, đúng hồ sơ và đủ 10 điểm; trạng thái `needs-review` là phù hợp vì đề mẫu có các điểm chuyên môn/diễn đạt cần giáo viên quyết định.
- Chuyển trạng thái dự án sang `COMPLETE` và cập nhật tài liệu bàn giao.

