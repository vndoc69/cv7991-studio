import type { GenerateRequest } from "./types";

export const ALL_MODELS = [
  "@cf/qwen/qwen3.8-27b",
  "@cf/openai/gpt-oss-120b",
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "@cf/google/gemma-4-26b-a4b-it",
] as const;

export function modelOrder(input: Pick<GenerateRequest, "framework" | "subject">): string[] {
  const primaryDigitalTechnology = input.framework === "primary-tt27" && /tin học|công nghệ/i.test(input.subject);
  return primaryDigitalTechnology
    ? [ALL_MODELS[1], ALL_MODELS[2]]
    : [ALL_MODELS[0], ALL_MODELS[1], ALL_MODELS[2], ALL_MODELS[3]];
}
