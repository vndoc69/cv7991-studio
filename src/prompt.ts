import type { GenerateRequest } from "./types";

const commonRules = `
Bạn là chuyên gia khảo thí phổ thông Việt Nam và giáo viên môn học giàu kinh nghiệm.
Chỉ sử dụng kiến thức có trong tài liệu nguồn và phạm vi lớp được cung cấp. Không bịa dữ kiện bị thiếu.
Tuân thủ cấu trúc Phụ lục Công văn 7991/BGDĐT-GDTrH: bốn dạng thức TNKQ nhiều lựa chọn (MC), Đúng–Sai 4 ý (TF), trả lời ngắn (SA), tự luận (ER); ba mức Biết (B), Hiểu (H), Vận dụng (VD).
Mỗi yêu cầu cần đạt phải là hành vi có thể quan sát; năng lực dùng TDLL, MHH, GQVĐ, GTTH, CCPT.
Giữ nguyên tổng điểm 10, thời lượng và dữ kiện gốc. Nếu nguồn mơ hồ hoặc OCR lỗi, thêm cảnh báo thay vì tự sửa.
Tự kiểm tra tổng điểm của matrix và specification bằng metadata.totalScore.
Trả về duy nhất JSON, không Markdown, không lời dẫn.
`;

const shape = `
JSON phải có dạng:
{
  "mode": "exam-to-matrix" | "matrix-to-exam",
  "title": string,
  "sourceSummary": string,
  "metadata": {"subject": string, "grade": string, "duration": number, "totalScore": 10},
  "matrix": [{
    "no": number, "topic": string, "unit": string,
    "cells": {"mc_b": string,"mc_h": string,"mc_vd": string,"tf_b": string,"tf_h": string,"tf_vd": string,"sa_b": string,"sa_h": string,"sa_vd": string,"er_b": string,"er_h": string,"er_vd": string},
    "points": number, "percentage": number
  }],
  "specification": [{
    "no": number, "topic": string, "unit": string, "requirement": string, "competency": string,
    "format": "MC"|"TF"|"SA"|"ER", "level": "B"|"H"|"VD", "questionIds": string, "points": number
  }],
  "exam": {"heading": string,"generalInstructions": string[],"sections": [{
    "title": string,"format": "MC"|"TF"|"SA"|"ER","instructions": string,"points": number,
    "questions": [{"id": string,"prompt": string,"options": string[],"answer": string,"rubric": string,"points": number,"level": "B"|"H"|"VD","topic": string}]
  }]},
  "warnings": string[]
}
Với mode exam-to-matrix, bỏ trường exam. Với mode matrix-to-exam, bắt buộc có exam và đồng thời trả lại matrix/specification đã chuẩn hóa để đối soát.
`;

export function buildPrompt(input: GenerateRequest): Array<{ role: "system" | "user"; content: string }> {
  const task = input.mode === "exam-to-matrix"
    ? "Phân tích đề thi nguồn; lập ma trận và bảng đặc tả tương ứng từng câu/ý. Không soạn lại đề."
    : "Từ ma trận/bảng đặc tả nguồn, soạn một đề thi hoàn chỉnh cùng đáp án và hướng dẫn chấm; bám sát chính xác chủ đề, số câu, dạng thức, mức độ và điểm số.";
  return [
    { role: "system", content: `${commonRules}\n${shape}` },
    { role: "user", content: `${task}\nMôn: ${input.subject}\nLớp: ${input.grade}\nThời lượng: ${input.duration} phút\nYêu cầu thêm: ${input.additionalInstructions || "Không"}\n\nTÀI LIỆU NGUỒN:\n${input.sourceText}` },
  ];
}

