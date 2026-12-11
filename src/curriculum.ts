import type { AssessmentFramework } from "./types";

export type PrimaryGrade3Domain = "informatics" | "technology" | "mixed";

export interface CurriculumStrand {
  name: string;
  requirements: string[];
}

export interface CurriculumProfile {
  id: string;
  name: string;
  legalBasis: string[];
  strands: CurriculumStrand[];
  assessmentGuidance: string[];
}

const INFORMATICS_3: CurriculumProfile = {
  id: "primary-informatics-grade3-tt32",
  name: "Tin học lớp 3 — CTGDPT 2018",
  legalBasis: ["Thông tư 32/2018/TT-BGDĐT và các văn bản sửa đổi hiện hành", "Thông tư 27/2020/TT-BGDĐT, được sửa đổi bởi Thông tư 89/2026/TT-BGDĐT"],
  strands: [
    { name: "A. Máy tính và em", requirements: [
      "Nhận biết thông tin, quyết định, ba dạng thông tin thường gặp và mô tả được xử lí thông tin trong ví dụ gần gũi.",
      "Nhận diện máy tính thông dụng, bộ phận cơ bản; thao tác chuột, bàn phím, khởi động/thoát phần mềm đúng cách, đúng tư thế và an toàn điện.",
    ] },
    { name: "B. Mạng máy tính và Internet", requirements: ["Nêu được ví dụ tin tức/giải trí trên web, thông tin có thể tìm trên Internet và biết không phải nội dung nào cũng phù hợp lứa tuổi."] },
    { name: "C. Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin", requirements: ["Sắp xếp để dễ tìm; nhận biết tệp, thư mục, ổ đĩa; đọc cây thư mục và thực hiện tạo, xoá, đổi tên thư mục, tìm tệp theo yêu cầu."] },
    { name: "D. Đạo đức, pháp luật và văn hoá số", requirements: ["Nhận biết thông tin cá nhân/gia đình có thể được lưu và trao đổi; biết bảo vệ thông tin khi giao tiếp qua máy tính."] },
    { name: "E. Ứng dụng tin học", requirements: ["Tạo được bài trình chiếu đơn giản hoặc thực hiện chủ đề lựa chọn đúng kế hoạch dạy học; đánh giá bằng sản phẩm/thao tác khi phù hợp."] },
    { name: "F. Giải quyết vấn đề với sự trợ giúp của máy tính", requirements: ["Sắp xếp công việc theo bước, dùng cấu trúc Nếu–Thì đơn giản, chia nhiệm vụ và thực hiện nhiệm vụ có máy tính hỗ trợ."] },
  ],
  assessmentGuidance: [
    "Ưu tiên câu hỏi tình huống, thao tác hoặc sản phẩm số có tiêu chí quan sát được; không chỉ kiểm tra ghi nhớ thuật ngữ.",
    "Không yêu cầu học sinh cung cấp dữ liệu cá nhân thật, tài khoản, mật khẩu hoặc truy cập nội dung Internet không kiểm soát.",
    "Chủ đề lựa chọn chỉ được đưa vào đề khi tài liệu nguồn/kế hoạch dạy học xác nhận đã học.",
  ],
};

const TECHNOLOGY_3: CurriculumProfile = {
  id: "primary-technology-grade3-tt32-kntt-sample",
  name: "Công nghệ lớp 3 — CTGDPT 2018, đối chiếu mẫu Kết nối tri thức",
  legalBasis: ["Thông tư 32/2018/TT-BGDĐT và các văn bản sửa đổi hiện hành", "Thông tư 27/2020/TT-BGDĐT, được sửa đổi bởi Thông tư 89/2026/TT-BGDĐT"],
  strands: [
    { name: "Công nghệ và đời sống", requirements: [
      "Tự nhiên và công nghệ: phân biệt đối tượng tự nhiên/sản phẩm công nghệ; nêu tác dụng và có ý thức giữ gìn sản phẩm trong gia đình.",
      "Sử dụng đèn học và quạt điện: nêu tác dụng, bộ phận chính, nhận biết loại thông dụng, sử dụng phù hợp và phòng tránh mất an toàn.",
      "Sử dụng máy thu thanh và máy thu hình: nêu tác dụng, mô tả quan hệ với đài phát, chọn nội dung/kênh/âm lượng và sử dụng phù hợp lứa tuổi, an toàn.",
      "An toàn với môi trường công nghệ trong gia đình: nhận biết, phòng tránh tình huống nguy hiểm và báo người lớn khi có sự cố.",
    ] },
    { name: "Thủ công kĩ thuật", requirements: [
      "Làm đồ dùng học tập, biển báo giao thông hoặc đồ chơi theo phạm vi đã học; chọn vật liệu/dụng cụ, thực hiện quy trình và bảo đảm an toàn.",
    ] },
  ],
  assessmentGuidance: [
    "Đề mẫu người dùng cung cấp là Công nghệ lớp 3, học kì I, 40 phút; mạch chính gồm sáu nội dung Công nghệ và đời sống.",
    "Cấu trúc 8 câu trắc nghiệm và 2 câu tự luận, tổng 10 điểm chỉ được giữ khi chuyển đổi chính đề mẫu hoặc khi nguồn yêu cầu; không coi là tỉ lệ pháp lý bắt buộc.",
    "Không sao chép lỗi/mâu thuẫn của đề mẫu. Mỗi câu phải có một đáp án rõ, bảng ma trận–đặc tả–đề phải thống nhất và thuật ngữ đài phát thanh/đài truyền hình phải chính xác.",
    "Câu thao tác/thực hành phải kèm tiêu chí sản phẩm, quy trình và an toàn quan sát được.",
  ],
};

const COMBINED_3: CurriculumProfile = {
  id: "primary-informatics-technology-grade3-tt32",
  name: "Tin học và Công nghệ lớp 3 — CTGDPT 2018",
  legalBasis: [...new Set([...INFORMATICS_3.legalBasis, ...TECHNOLOGY_3.legalBasis])],
  strands: [...INFORMATICS_3.strands, ...TECHNOLOGY_3.strands],
  assessmentGuidance: [
    "Ghi rõ mỗi dòng thuộc phần Tin học hay phần Công nghệ; không dùng nội dung Công nghệ để thay thế yêu cầu cần đạt của Tin học hoặc ngược lại.",
    ...INFORMATICS_3.assessmentGuidance,
    ...TECHNOLOGY_3.assessmentGuidance,
  ],
};

function isGrade3(grade: string): boolean { return /(?:lớp|lop)\s*3\b/i.test(grade); }

export function getCurriculumProfile(input: { framework: AssessmentFramework; subject: string; grade: string }): CurriculumProfile | null {
  if (input.framework !== "primary-tt27" || !isGrade3(input.grade)) return null;
  if (/tin học\s*(?:và|&)\s*công nghệ|công nghệ\s*(?:và|&)\s*tin học/i.test(input.subject)) return COMBINED_3;
  if (/tin học/i.test(input.subject)) return INFORMATICS_3;
  if (/công nghệ/i.test(input.subject)) return TECHNOLOGY_3;
  return null;
}

function score(text: string, patterns: RegExp[]): number {
  return patterns.reduce((total, pattern) => total + (pattern.test(text) ? 1 : 0), 0);
}

export function detectPrimaryGrade3Domain(sourceText: string): PrimaryGrade3Domain | null {
  const grade3 = /(?:lớp|lop)\s*3\b/i.test(sourceText);
  if (!grade3) return null;
  const technologyScore = score(sourceText, [
    /công nghệ và đời sống/i, /sử dụng đèn học/i, /sử dụng quạt điện/i, /máy thu thanh/i,
    /máy thu hình/i, /môi trường công nghệ trong gia đình/i, /tự nhiên và công nghệ/i,
  ]);
  const informaticsScore = score(sourceText, [
    /máy tính và em/i, /thông tin và (?:xử|xư) lí thông tin/i, /mạng máy tính và internet/i,
    /tệp.*thư mục|thư mục.*tệp/i, /môi trường số/i, /bài trình chiếu/i, /nếu\s*\.\.\.\s*thì/i,
  ]);
  if (technologyScore >= 3 && informaticsScore >= 3) return "mixed";
  if (technologyScore >= 3 && technologyScore >= informaticsScore + 2) return "technology";
  if (informaticsScore >= 3 && informaticsScore >= technologyScore + 2) return "informatics";
  return null;
}

export function curriculumProfileText(profile: CurriculumProfile): string {
  const strands = profile.strands.flatMap((strand) => [`[${strand.name}]`, ...strand.requirements.map((item) => `- ${item}`)]);
  return [
    `Hồ sơ chương trình chuyên biệt: ${profile.name} (${profile.id}).`,
    `Căn cứ: ${profile.legalBasis.join("; ")}.`,
    ...strands,
    "Hướng dẫn đánh giá:",
    ...profile.assessmentGuidance.map((item) => `- ${item}`),
  ].join("\n");
}
