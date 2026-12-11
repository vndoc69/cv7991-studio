# PROJECT STATE

## Current

- Mục tiêu: xây dựng và triển khai ứng dụng tạo đề thi, ma trận và bảng đặc tả theo Công văn 7991.
- Giai đoạn hiện tại: production đã nghiệm thu cho hồ sơ chuyên biệt Tin học/Công nghệ lớp 3.
- Trạng thái tổng: `COMPLETE`.
- Cập nhật gần nhất: 2026-12-11 12:41 (Asia/Ho_Chi_Minh).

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
- [x] Đẩy đầy đủ cây mã nguồn 24 tệp lên GitHub bằng Git Data API; nhánh `main` đã xác minh đọc được.
- [x] Triển khai Worker và Static Assets lên `cv7991-studio.vndoc-reports-094bdb.workers.dev`; trang chủ và `/api/health` trả HTTP 200.
- [x] Chuyển production sang `@cf/qwen/qwen3.8-27b`, hỗ trợ cả hai dạng response envelope và xác minh hai chiều bằng smoke test thật.
- [x] Kết nối GitHub `vndoc69/cv7991-studio` với Cloudflare Workers Builds; mọi commit lên `main` tự chạy kiểm tra và triển khai.
- [x] Sửa khai báo pnpm workspace; Workers Builds `b0e3fdf4-166a-423e-8fe5-a11481f99b63` hoàn tất thành công từ commit `e1b2388ba3a922d692ecbaf5e2c93fb5ce4342fa`; URL production và health đều HTTP 200.
- [x] Nâng policy lên `2026.12.1`, bổ sung TT32/2018 và các sửa đổi hiện hành vào hồ sơ Tiểu học.
- [x] Tạo riêng hồ sơ YCCĐ Tin học lớp 3, Công nghệ lớp 3 và hồ sơ tích hợp; không dùng đề Công nghệ làm mẫu kiến thức cho Tin học.
- [x] Đối chiếu mẫu Công nghệ 3 Kết nối tri thức: giữ sáu nội dung HKI làm dấu vết nguồn, không biến cấu trúc 8 TN + 2 TL thành tỉ lệ pháp lý bắt buộc.
- [x] Tự nhận diện nguồn Tin học/Công nghệ lớp 3, tự chọn đúng hồ sơ; chặn xuất Word đã duyệt khi môn chọn lệch nội dung nguồn.
- [x] Điều chỉnh kiểm định phương án MC: Tiểu học tối thiểu 3, trung học tối thiểu 4; thêm làm sạch ảnh base64 trong Markdown.
- [x] `pnpm run check` đạt: build, typecheck và 21/21 unit/regression test; đã khóa các lỗi cộng trùng điểm theo số thứ tự, khoảng đơn vị và dòng ma trận lặp.
- [x] GitHub `main` đã có commit production `33077926f5eeafb18b6a020a0bf09060ed0f1baa`.
- [x] Cloudflare Workers Build `23da2a40-f501-4e26-a486-fefa159dd766` hoàn tất `success` và đã triển khai.
- [x] Smoke Công nghệ lớp 3 đạt HTTP 200, đúng hồ sơ, đủ 10 dòng/10 điểm và phát hiện đúng các điểm cần giáo viên rà soát trong đề mẫu.
- [x] Smoke Tin học lớp 3 đạt HTTP 200, audit `pass`, 8 câu; ma trận, đặc tả và đề cùng 10/10 điểm, không còn cảnh báo.

## In progress

- [x] Đọc tài liệu Cloudflare hiện hành cho Static Assets, Workers AI và API triển khai.
- [x] Xây dựng giao diện, bộ trích xuất DOCX/PDF, API sinh nội dung và bộ xuất DOCX.
- [x] Cài phụ thuộc và sửa lỗi build/typecheck/test.
- [x] Kiểm tra giao diện cục bộ ở desktop và mobile.
- [x] Tạo repository GitHub và đẩy mã nguồn.
- [x] Triển khai Cloudflare và xác nhận URL công khai.
- [x] Cấu hình Workers Builds cho nhánh `main` và chuẩn bị commit kích hoạt build đầu tiên.
- [x] Tạo policy engine có phiên bản cho THCS–THPT và Tiểu học.
- [x] Thêm hồ sơ Tiểu học theo TT27/2020 đã sửa đổi bởi TT89/2026.
- [x] Tách gói năng lực/quy tắc theo môn học; bỏ hard-code năng lực Toán cho mọi môn.
- [x] Nâng bộ đọc DOCX/PDF để giữ bảng, nhận biết công thức/ảnh và OCR tài liệu scan.
- [x] Mở rộng đối soát cấu trúc, ánh xạ câu hỏi, đáp án và phân phối điểm/mức độ.
- [x] Xuất Word theo từng framework, tách đề A4 và ma trận/đặc tả A3.
- [x] Thêm màn hình chỉnh sửa, checklist giáo viên duyệt và khóa xuất bản chính thức.
- [x] Tăng bảo vệ API, quyền riêng tư, chống prompt injection và giới hạn lạm dụng.
- [x] Mở rộng unit/regression test lên 8 ca và kiểm tra trực quan desktop/chuyển hồ sơ Tiểu học.
- [x] Bổ sung hồ sơ chuyên biệt Tin học/Công nghệ lớp 3 theo TT27/TT32 và mẫu nguồn.
- [x] Đẩy GitHub, theo dõi Workers Builds và smoke test production Tin học/Công nghệ lớp 3.

## Failed / blocked

- CLI `gh` và `cf` không có sẵn trên máy. Hướng xử lý: dùng kết nối GitHub/Cloudflare và API đã xác thực; chỉ chuyển sang trình duyệt khi API không hỗ trợ tạo repository.
- `git push` qua HTTPS không đọc được thông tin đăng nhập từ phiên GitHub trong trình duyệt. Hướng xử lý: dùng Git Data API qua kết nối GitHub đã xác thực để tạo cây commit và nhánh `main`.
- `cf deploy` đã build thành công nhưng chưa triển khai vì tiến trình CLI chưa có token Cloudflare. Hướng xử lý: chạy `cf auth login` theo OAuth; không tạo hoặc ghi token vào mã nguồn.
- Smoke test `/api/generate` trả 422 vì model `@cf/meta/llama-3.1-8b-instruct` đã bị Cloudflare ngừng ngày 2026-05-30. Hướng xử lý: chọn model đang hoạt động từ danh mục Workers AI hiện hành, cập nhật mã, test và triển khai lại.
- Sau khi đổi model, smoke test lần hai nhận JSON nhưng thiếu trường `mode`. Hướng xử lý: chuyển từ JSON object mode sang JSON Schema đầy đủ và chuẩn hóa các metadata bất biến từ yêu cầu đầu vào.
- Smoke test chiều ngược trả HTTP 200 nhưng lộ một ô mức độ không khớp đặc tả và một đáp số hệ phương trình chưa kiểm chứng. Hướng xử lý: dựng lại các ô ma trận tất định từ đặc tả, kiểm tra tổng điểm đề, và siết quy tắc tự giải/phép thế trong prompt.
- Smoke test sau chuẩn hóa đã sửa đúng cells nhưng model bỏ một câu 3 điểm; API phát hiện và cảnh báo tổng đề chỉ 7 điểm. Hướng xử lý: tự động chạy một lượt repair có kiểm soát khi kiểm tra cấu trúc/điểm thất bại, rồi kiểm tra lại trước khi trả kết quả.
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

- Smoke test sau repair đủ 4 câu/10 điểm nhưng phép tính độc lập phát hiện đáp số hệ phương trình của Llama 3.3 vẫn sai. Hướng xử lý: chuyển sang DeepSeek-R1 Distill Qwen 32B chuyên suy luận toán, giữ nguyên JSON Schema và lớp kiểm soát.
- DeepSeek-R1 32B cũng đã bị Cloudflare ngừng ngày 2026-11-20 dù trang JSON Mode còn liệt kê. Hướng xử lý: chọn model suy luận còn hoạt động từ changelog/danh mục mới hơn và xác minh trực tiếp bằng smoke test.
- Typecheck lần đầu với Qwen 3.8 thất bại vì gói type Cloudflare RC chưa cập nhật model mới công bố tháng 8/2026. Hướng xử lý: bọc `env.AI.run` bằng adapter kiểu tối thiểu tại một điểm; không thay đổi dữ liệu runtime hoặc tắt typecheck toàn dự án.
- Qwen 3.8 ở reasoning `xhigh` vượt timeout inference Cloudflare (mã 3046). Hướng xử lý: hạ xuống `medium`, vẫn giữ self-check toán và repair có điều kiện để cân bằng độ chính xác/độ trễ.
- Qwen 3.8 reasoning `medium` vẫn vượt timeout với JSON Schema đầy đủ. Hướng xử lý: dùng `low` và giới hạn 4.500 token; lớp kiểm tra/repair tiếp tục chặn đầu ra thiếu cấu trúc.
- Qwen `low` phản hồi nhưng parser hiện chỉ đọc trường `response`; model mới có thể trả OpenAI-compatible `choices[].message.content`. Hướng xử lý: hỗ trợ cả hai envelope và JSON có/không có code fence.
- Lượt Workers Builds đầu tiên dừng ở `pnpm install --frozen-lockfile` vì `pnpm-workspace.yaml` chưa có trường `packages`. Hướng xử lý: khai báo workspace gốc bằng `packages: [\".\"]`, chạy lại kiểm tra cục bộ và đẩy commit sửa lỗi.

- Dev server remote AI trong lần nâng cấp trả timeout/malformed JSON khi gọi inference dài. Hướng xử lý: giữ Qwen 3.8 đã smoke production thành công làm model chính, thêm Gemma 4 làm dự phòng cả khi model lỗi hoặc JSON sai schema, và xác minh lại trực tiếp trên production sau deploy.

- Smoke test Công nghệ lớp 3 trên production lần đầu trả HTTP 422 vì cả model chính/dự phòng sinh JSON thiếu dấu phân cách. Hệ thống đã chặn đúng đầu ra hỏng. Khắc phục: thêm `jsonrepair` 3.15.0 được khóa phiên bản để chỉ sửa cú pháp JSON trước Zod/đối soát; không tự sửa nội dung chuyên môn.
- Smoke test lặp lại đã qua sửa cú pháp nhưng phát hiện một dòng đặc tả cuối dở dang. Khắc phục: chỉ loại dòng thiếu trường bắt buộc, sau đó dùng kiểm định tổng điểm để kích hoạt lượt repair; không âm thầm coi bản thiếu là hợp lệ.
- Lượt production tiếp theo kéo dài đến timeout phía client khi hợp đồng JSON chung quá lớn. Khắc phục kiến trúc: schema theo mode/framework, bỏ metadata tất định khỏi AI, chỉ yêu cầu 6 cột Tiểu học hoặc 12 cột trung học, và bỏ hoàn toàn trường `exam` ở chiều đề → ma trận.
- Schema rút gọn vẫn gặp đầu ra không thể phục hồi từ Qwen/Gemma. Khắc phục: với Tin học/Công nghệ Tiểu học, ưu tiên Llama 3.3 70B fast đang hoạt động và hỗ trợ JSON Mode; Qwen/Gemma vẫn là dự phòng. Các môn còn lại giữ Qwen chính để bảo toàn chất lượng suy luận đã kiểm chứng.
- Llama vẫn chạm timeout ở ca tài liệu thật. Thử trực tiếp GPT‑OSS 120B qua Workers AI đạt JSON Schema trong khoảng 9 giây. Khắc phục cuối: Tin học/Công nghệ Tiểu học dùng GPT‑OSS chính và chỉ Llama dự phòng; không chạy nối tiếp Qwen/Gemma trong nhóm này.
- Smoke chiều Tin học trả nhanh nhưng model bỏ mảng ma trận và để trống answer của câu thực hành/tự luận dù có rubric. Khắc phục: dựng khung ma trận từ đặc tả để đối soát lại; chỉ dùng rubric không rỗng làm đáp án câu ER/ORAL/PRACTICAL, còn thiếu rubric vẫn bị Zod chặn.
- Lượt Tin học sau phục hồi trả HTTP 200, đủ 8 câu và đặc tả/đề 10 điểm nhưng audit chặn ma trận 13 điểm. Nguyên nhân: cộng thêm đặc tả tình cờ trùng số dòng. Khắc phục: ưu tiên khớp topic+unit; chỉ fallback theo số dòng khi không có khớp chính xác.
- Lượt xác minh tiếp theo cho ma trận gộp `C1–C4` chỉ cộng 6/10 do chưa gom các đơn vị con. Đã thêm nhận diện khoảng đơn vị có dấu gạch Unicode và regression test.
- Một đầu ra khác tạo nhiều dòng ma trận cùng topic/unit, khiến mỗi dòng nhận toàn bộ nhóm và tổng thành 24/10. Đã phát hiện khóa lặp và ánh xạ theo số dòng khi khóa topic/unit bị lặp; production cuối đạt 10/10.

## Decisions

- Tệp Word/PDF được đọc trong trình duyệt để giảm rủi ro riêng tư và không phát sinh chi phí lưu trữ.
- API chỉ nhận văn bản đã trích xuất, có giới hạn kích thước và không ghi vào cơ sở dữ liệu.
- Tên Worker dự kiến: `cv7991-studio`; tên miền miễn phí dự kiến: `cv7991-studio.<workers-subdomain>.workers.dev`.
- Kết quả sinh ra theo JSON schema rồi được trình bày và tải xuống Word ngay trên trình duyệt.
- Model theo tuyến: Tin học/Công nghệ Tiểu học dùng `@cf/openai/gpt-oss-120b`, dự phòng Llama 3.3 70B fast; các hồ sơ khác dùng Qwen 3.8 rồi GPT‑OSS/Llama/Gemma. Mỗi kết quả đều qua sửa cú pháp có giới hạn, Zod, đối soát và tối đa một lượt repair.
- Chỉ cho phép Word “đã duyệt” khi kiểm định không `blocked` và giáo viên xác nhận đủ bốn mục; Word dự thảo luôn ghi rõ trạng thái.

## Next

1. Thu thập thêm bộ đề đã được tổ chuyên môn duyệt để mở rộng regression corpus theo môn/lớp.
2. Theo dõi hạn mức và độ trễ Workers AI; không đổi model nếu chưa chạy lại smoke test hai chiều.
3. Khi văn bản quy phạm hoặc chương trình thay đổi, tăng `POLICY_VERSION`, cập nhật hồ sơ và kiểm thử trước khi phát hành.

## Handoff

Xem [docs/HANDOFF.md](docs/HANDOFF.md) khi chuyển sang chat mới. File này sẽ được cập nhật trước mỗi lần bàn giao.

