import { emptyCells } from "../policy";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function matrixSkeletonFromSpecification(value: unknown): unknown[] {
  if (!Array.isArray(value)) return [];
  const groups = new Map<string, { no: number; topic: string; unit: string; points: number }>();
  for (const item of value) {
    if (!isRecord(item) || typeof item.topic !== "string" || typeof item.unit !== "string" || typeof item.points !== "number") continue;
    const key = `${item.topic.trim().toLocaleLowerCase("vi-VN")}\u0000${item.unit.trim().toLocaleLowerCase("vi-VN")}`;
    const current = groups.get(key);
    if (current) current.points += item.points;
    else groups.set(key, { no: typeof item.no === "number" ? item.no : groups.size + 1, topic: item.topic, unit: item.unit, points: item.points });
  }
  return [...groups.values()].map((group, index) => ({
    no: index + 1, topic: group.topic, unit: group.unit, cells: emptyCells(), points: group.points, percentage: Math.round(group.points * 1000) / 100,
  }));
}

export function fillOpenAnswers(value: unknown): { exam: unknown; filled: number } {
  if (!isRecord(value) || !Array.isArray(value.sections)) return { exam: value, filled: 0 };
  let filled = 0;
  const sections = value.sections.map((section) => {
    if (!isRecord(section) || !Array.isArray(section.questions)) return section;
    const questions = section.questions.map((question) => {
      if (!isRecord(question)) return question;
      const answer = typeof question.answer === "string" ? question.answer.trim() : "";
      const rubric = typeof question.rubric === "string" ? question.rubric.trim() : "";
      if (!answer && rubric && ["ER", "ORAL", "PRACTICAL"].includes(String(section.format))) {
        filled += 1;
        return { ...question, answer: rubric };
      }
      return question;
    });
    return { ...section, questions };
  });
  return { exam: { ...value, sections }, filled };
}
