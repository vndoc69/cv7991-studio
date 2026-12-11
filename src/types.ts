export type GenerationMode = "exam-to-matrix" | "matrix-to-exam";
export type AssessmentFramework = "secondary-7991" | "primary-tt27";
export type CognitiveLevel = "B" | "H" | "VD" | "M1" | "M2" | "M3";
export type QuestionFormat = "MC" | "TF" | "SA" | "ER" | "MATCH" | "FILL" | "ORAL" | "PRACTICAL";

export type MatrixCellKey =
  | "mc_b" | "mc_h" | "mc_vd" | "tf_b" | "tf_h" | "tf_vd"
  | "sa_b" | "sa_h" | "sa_vd" | "er_b" | "er_h" | "er_vd"
  | "tn_m1" | "tn_m2" | "tn_m3" | "tl_m1" | "tl_m2" | "tl_m3";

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
  sourceEvidence?: string;
}

export interface ExamQuestion {
  id: string;
  prompt: string;
  options?: string[];
  statements?: string[];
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

export interface AuditCheck {
  code: string;
  label: string;
  status: "pass" | "warning" | "error";
  detail: string;
}

export interface AutomatedAudit {
  status: "pass" | "needs-review" | "blocked";
  checks: AuditCheck[];
}

export interface GenerationResult {
  mode: GenerationMode;
  framework: AssessmentFramework;
  title: string;
  sourceSummary: string;
  metadata: {
    subject: string;
    grade: string;
    duration: number;
    totalScore: number;
    assessmentPeriod: string;
    bookSeries: string;
    regulations: string[];
    policyVersion: string;
    curriculumProfile: string;
  };
  matrix: MatrixRow[];
  specification: SpecificationRow[];
  exam?: {
    heading: string;
    generalInstructions: string[];
    sections: ExamSection[];
  };
  warnings: string[];
  audit?: AutomatedAudit;
}

export interface GenerateRequest {
  mode: GenerationMode;
  framework: AssessmentFramework;
  sourceText: string;
  subject: string;
  grade: string;
  duration: number;
  assessmentPeriod: string;
  bookSeries?: string;
  curriculumReference?: string;
  additionalInstructions?: string;
}

export interface GenerateResponse {
  requestId: string;
  result: GenerationResult;
}

export interface ExtractionResult {
  text: string;
  warnings: string[];
  fileReports: Array<{ name: string; pages?: number; characters: number; ocrPages: number }>;
}
