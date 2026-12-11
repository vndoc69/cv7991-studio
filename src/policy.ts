import type { AssessmentFramework, CognitiveLevel, MatrixCellKey, QuestionFormat } from "./types";

export const POLICY_VERSION = "2026.12.1";

export interface PolicyProfile {
  id: AssessmentFramework;
  name: string;
  scope: string;
  regulations: string[];
  levels: CognitiveLevel[];
  formats: QuestionFormat[];
  matrixKeys: MatrixCellKey[];
  gradeOptions: string[];
  defaultDuration: number;
  rules: string[];
}

export const SECONDARY_KEYS: MatrixCellKey[] = [
  "mc_b", "mc_h", "mc_vd", "tf_b", "tf_h", "tf_vd",
  "sa_b", "sa_h", "sa_vd", "er_b", "er_h", "er_vd",
];
export const PRIMARY_KEYS: MatrixCellKey[] = ["tn_m1", "tn_m2", "tn_m3", "tl_m1", "tl_m2", "tl_m3"];
export const ALL_MATRIX_KEYS: MatrixCellKey[] = [...SECONDARY_KEYS, ...PRIMARY_KEYS];

export const POLICIES: Record<AssessmentFramework, PolicyProfile> = {
  "secondary-7991": {
    id: "secondary-7991", name: "THCS/THPT — Công văn 7991", scope: "Kiểm tra định kì cấp trung học",
    regulations: ["Công văn 7991/BGDĐT-GDTrH ngày 17/12/2024", "Thông tư 22/2021/TT-BGDĐT, được sửa đổi bởi Thông tư 89/2026/TT-BGDĐT"],
    levels: ["B", "H", "VD"], formats: ["MC", "TF", "SA", "ER"], matrixKeys: SECONDARY_KEYS,
    gradeOptions: ["Lớp 6", "Lớp 7", "Lớp 8", "Lớp 9", "Lớp 10", "Lớp 11", "Lớp 12"], defaultDuration: 90,
    rules: [
      "Dùng ba mức Biết, Hiểu, Vận dụng; không tự gán tỉ lệ nếu tài liệu hoặc kế hoạch giáo dục không quy định.",
      "Ma trận thể hiện số lệnh hỏi theo bốn dạng thức MC, TF, SA, ER và ba mức độ.",
      "Mỗi ý trong câu Đúng–Sai phải được ánh xạ và chấm điểm rõ ràng.",
      "Tỉ lệ, số câu và điểm phải thống nhất giữa ma trận, đặc tả, đề và hướng dẫn chấm.",
    ],
  },
  "primary-tt27": {
    id: "primary-tt27", name: "Tiểu học — Thông tư 27", scope: "Bài kiểm tra định kì cấp tiểu học",
    regulations: [
      "Thông tư 27/2020/TT-BGDĐT, được sửa đổi bởi Thông tư 89/2026/TT-BGDĐT",
      "Thông tư 32/2018/TT-BGDĐT, được sửa đổi bởi Thông tư 20/2021, 13/2022 và 17/2025/TT-BGDĐT",
    ],
    levels: ["M1", "M2", "M3"], formats: ["MC", "ER", "MATCH", "FILL", "ORAL", "PRACTICAL"], matrixKeys: PRIMARY_KEYS,
    gradeOptions: ["Lớp 1", "Lớp 2", "Lớp 3", "Lớp 4", "Lớp 5"], defaultDuration: 40,
    rules: [
      "Dùng ba mức M1, M2, M3 theo yêu cầu cần đạt; không đổi sang Biết, Hiểu, Vận dụng.",
      "Cấu trúc câu hỏi linh hoạt theo môn và lứa tuổi; không ép bốn dạng thức của Công văn 7991.",
      "Bài kiểm tra được chấm theo thang điểm 10, không dùng điểm thập phân ở điểm cuối cùng.",
      "Ngôn ngữ ngắn gọn, rõ ràng, phù hợp tâm sinh lý và khả năng đọc của học sinh tiểu học.",
      "Với môn có đánh giá thực hành hoặc nói, nêu tiêu chí/rubric quan sát được.",
      "Điều chỉnh hình thức, thời gian và phương tiện đánh giá phù hợp với học sinh khuyết tật khi hồ sơ nguồn có yêu cầu; không hạ thấp yêu cầu cần đạt một cách tuỳ tiện.",
    ],
  },
};

const SUBJECT_PACKS: Array<{ match: RegExp; competencies: string[]; guidance: string }> = [
  { match: /toán/i, competencies: ["Tư duy và lập luận toán học", "Mô hình hoá toán học", "Giải quyết vấn đề toán học", "Giao tiếp toán học", "Sử dụng công cụ và phương tiện học toán"], guidance: "Kiểm chứng phép tính, nghiệm, điều kiện và đơn vị; ưu tiên dữ kiện nhất quán." },
  { match: /ngữ văn|tiếng việt/i, competencies: ["Năng lực ngôn ngữ", "Năng lực văn học", "Đọc", "Viết", "Nói và nghe"], guidance: "Ngữ liệu phải có nguồn hoặc nằm trọn trong tài liệu; rubric viết mô tả nội dung, tổ chức và diễn đạt." },
  { match: /tiếng anh|ngoại ngữ/i, competencies: ["Nghe", "Nói", "Đọc", "Viết", "Năng lực giao tiếp ngoại ngữ"], guidance: "Xác định bậc năng lực và mục tiêu ngôn ngữ; không tạo tệp nghe giả khi nguồn không có transcript." },
  { match: /vật lí|vật lý/i, competencies: ["Nhận thức vật lí", "Tìm hiểu thế giới tự nhiên dưới góc độ vật lí", "Vận dụng kiến thức, kĩ năng"], guidance: "Kiểm tra đơn vị SI, số liệu, đồ thị và điều kiện thí nghiệm." },
  { match: /hoá học|hóa học/i, competencies: ["Nhận thức hoá học", "Tìm hiểu thế giới tự nhiên dưới góc độ hoá học", "Vận dụng kiến thức, kĩ năng"], guidance: "Cân bằng phương trình, kiểm tra bảo toàn và điều kiện phản ứng." },
  { match: /sinh học/i, competencies: ["Nhận thức sinh học", "Tìm hiểu thế giới sống", "Vận dụng kiến thức, kĩ năng"], guidance: "Dữ kiện phải khoa học, phù hợp lứa tuổi và không suy diễn ngoài nguồn." },
  { match: /khoa học tự nhiên|khoa học/i, competencies: ["Nhận thức khoa học tự nhiên", "Tìm hiểu tự nhiên", "Vận dụng kiến thức, kĩ năng"], guidance: "Nêu rõ mạch kiến thức hoặc nội dung tích hợp; kiểm chứng số liệu và hiện tượng." },
  { match: /lịch sử.*địa lí|địa lí.*lịch sử|lịch sử và địa lí/i, competencies: ["Năng lực lịch sử", "Năng lực địa lí", "Tìm hiểu lịch sử và địa lí", "Vận dụng kiến thức, kĩ năng"], guidance: "Kiểm tra niên đại, địa danh, bản đồ và nguồn tư liệu." },
  { match: /lịch sử/i, competencies: ["Tìm hiểu lịch sử", "Nhận thức và tư duy lịch sử", "Vận dụng kiến thức, kĩ năng"], guidance: "Kiểm tra niên đại, nhân vật, sự kiện và nguồn tư liệu." },
  { match: /địa lí/i, competencies: ["Nhận thức khoa học địa lí", "Tìm hiểu địa lí", "Vận dụng kiến thức, kĩ năng"], guidance: "Kiểm tra bản đồ, số liệu, đơn vị, phạm vi lãnh thổ và thời điểm thống kê." },
  { match: /tin học\s*(?:và|&)\s*công nghệ|công nghệ\s*(?:và|&)\s*tin học/i, competencies: ["Sử dụng và quản lí phương tiện công nghệ thông tin", "Ứng xử phù hợp trong môi trường số", "Giải quyết vấn đề với sự hỗ trợ của công nghệ", "Nhận thức công nghệ", "Giao tiếp công nghệ", "Sử dụng công nghệ", "Đánh giá công nghệ", "Thiết kế kĩ thuật"], guidance: "Tách rõ phần Tin học và phần Công nghệ trong từng dòng; tình huống số, sản phẩm và thao tác phải an toàn, có tiêu chí quan sát được." },
  { match: /tin học/i, competencies: ["Sử dụng và quản lí phương tiện công nghệ thông tin", "Ứng xử phù hợp trong môi trường số", "Giải quyết vấn đề với sự hỗ trợ của công nghệ"], guidance: "Tình huống số phải an toàn; rubric thực hành nêu sản phẩm và tiêu chí quan sát được." },
  { match: /công nghệ/i, competencies: ["Nhận thức công nghệ", "Giao tiếp công nghệ", "Sử dụng công nghệ", "Đánh giá công nghệ", "Thiết kế kĩ thuật"], guidance: "Nêu rõ sản phẩm, quy trình, yêu cầu an toàn và tiêu chí thực hành." },
  { match: /giáo dục công dân|đạo đức/i, competencies: ["Điều chỉnh hành vi", "Phát triển bản thân", "Tìm hiểu và tham gia hoạt động kinh tế – xã hội"], guidance: "Tình huống phù hợp pháp luật, đạo đức, lứa tuổi; không yêu cầu thông tin cá nhân." },
];

export function getPolicy(framework: AssessmentFramework): PolicyProfile { return POLICIES[framework]; }
export function getSubjectPack(subject: string): { competencies: string[]; guidance: string } {
  return SUBJECT_PACKS.find((pack) => pack.match.test(subject)) ?? {
    competencies: ["Năng lực đặc thù môn học", "Giải quyết vấn đề", "Giao tiếp và hợp tác", "Tự chủ và tự học"],
    guidance: "Chỉ dùng yêu cầu cần đạt và thuật ngữ năng lực có căn cứ trong chương trình hoặc tài liệu nguồn.",
  };
}
export function emptyCells(): Record<MatrixCellKey, string> {
  return Object.fromEntries(ALL_MATRIX_KEYS.map((key) => [key, ""])) as Record<MatrixCellKey, string>;
}
