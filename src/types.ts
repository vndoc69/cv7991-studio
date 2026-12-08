export type GenerationMode = "exam-to-matrix" | "matrix-to-exam";
export type CognitiveLevel = "B" | "H" | "VD";
export type QuestionFormat = "MC" | "TF" | "SA" | "ER";

export type MatrixCellKey =
  | "mc_b" | "mc_h" | "mc_vd"
  | "tf_b" | "tf_h" | "tf_vd"
  | "sa_b" | "sa_h" | "sa_vd"
  | "er_b" | "er_h" | "er_vd";

export interface MatrixRow {
  no: number;
  topic: string;
  unit: string;
  cells: Record<MatrixCellKey, string>;
  points: number;
  percentage: number;
}

export interface SpecificationRow {
  no: number;
  topic: string;
  unit: string;
  requirement: string;
  competency: string;
  format: QuestionFormat;
  level: CognitiveLevel;
  questionIds: string;
  points: number;
}

export interface ExamQuestion {
  id: string;
  prompt: string;
  options?: string[];
  answer: string;
  rubric?: string;
  points: number;
  level: CognitiveLevel;
  topic: string;
}

export interface ExamSection {
  title: string;
  format: QuestionFormat;
  instructions: string;
  points: number;
  questions: ExamQuestion[];
}

export interface GenerationResult {
  mode: GenerationMode;
  title: string;
  sourceSummary: string;
  metadata: {
    subject: string;
    grade: string;
    duration: number;
    totalScore: number;
  };
  matrix: MatrixRow[];
  specification: SpecificationRow[];
  exam?: {
    heading: string;
    generalInstructions: string[];
    sections: ExamSection[];
  };
  warnings: string[];
}

export interface GenerateRequest {
  mode: GenerationMode;
  sourceText: string;
  subject: string;
  grade: string;
  duration: number;
  additionalInstructions?: string;
}

export interface GenerateResponse {
  requestId: string;
  result: GenerationResult;
}

