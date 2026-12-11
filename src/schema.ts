import { z } from "zod";

const frameworkSchema = z.enum(["secondary-7991", "primary-tt27"]);
const modeSchema = z.enum(["exam-to-matrix", "matrix-to-exam"]);
const levelSchema = z.enum(["B", "H", "VD", "M1", "M2", "M3"]);
const formatSchema = z.enum(["MC", "TF", "SA", "ER", "MATCH", "FILL", "ORAL", "PRACTICAL"]);

const matrixCellsSchema = z.object({
  mc_b: z.string().default(""), mc_h: z.string().default(""), mc_vd: z.string().default(""),
  tf_b: z.string().default(""), tf_h: z.string().default(""), tf_vd: z.string().default(""),
  sa_b: z.string().default(""), sa_h: z.string().default(""), sa_vd: z.string().default(""),
  er_b: z.string().default(""), er_h: z.string().default(""), er_vd: z.string().default(""),
  tn_m1: z.string().default(""), tn_m2: z.string().default(""), tn_m3: z.string().default(""),
  tl_m1: z.string().default(""), tl_m2: z.string().default(""), tl_m3: z.string().default(""),
});

export const generationResultSchema = z.object({
  mode: modeSchema,
  framework: frameworkSchema,
  title: z.string().min(1),
  sourceSummary: z.string().min(1),
  metadata: z.object({
    subject: z.string().min(1), grade: z.string().min(1), duration: z.number().positive(), totalScore: z.number().positive(),
    assessmentPeriod: z.string().default("Kiểm tra định kì"), bookSeries: z.string().default(""),
    regulations: z.array(z.string()).default([]), policyVersion: z.string().default("2026.12.1"), curriculumProfile: z.string().default("general"),
  }),
  matrix: z.array(z.object({
    no: z.number().int().positive(), topic: z.string().min(1), unit: z.string().min(1), cells: matrixCellsSchema,
    points: z.number().nonnegative(), percentage: z.number().nonnegative(),
  })).min(1),
  specification: z.array(z.object({
    no: z.number().int().positive(), topic: z.string().min(1), unit: z.string().min(1), requirement: z.string().min(1),
    competency: z.string().min(1), format: formatSchema, level: levelSchema, questionIds: z.string().min(1),
    points: z.number().positive(), sourceEvidence: z.string().optional(),
  })).min(1),
  exam: z.object({
    heading: z.string().min(1), generalInstructions: z.array(z.string()),
    sections: z.array(z.object({
      title: z.string().min(1), format: formatSchema, instructions: z.string(), points: z.number().nonnegative(),
      questions: z.array(z.object({
        id: z.string().min(1), prompt: z.string().min(1), options: z.array(z.string()).optional(), statements: z.array(z.string()).optional(),
        answer: z.string().min(1), rubric: z.string().optional(), points: z.number().positive(), level: levelSchema, topic: z.string().min(1),
      })).min(1),
    })).min(1),
  }).optional(),
  warnings: z.array(z.string()).default([]),
  audit: z.unknown().optional(),
});

export const generateRequestSchema = z.object({
  mode: modeSchema,
  framework: frameworkSchema,
  sourceText: z.string().trim().min(100).max(45_000),
  subject: z.string().trim().min(1).max(80), grade: z.string().trim().min(1).max(30),
  duration: z.coerce.number().int().min(15).max(240), assessmentPeriod: z.string().trim().min(1).max(100),
  bookSeries: z.string().trim().max(100).optional().default(""), curriculumReference: z.string().trim().max(8_000).optional().default(""),
  additionalInstructions: z.string().trim().max(4_000).optional().default(""),
});
