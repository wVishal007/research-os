import { getMistralApiKey } from "./config";
import { ChatMistralAI } from "@langchain/mistralai";

const DEFAULT_MODEL = "mistral-small-latest"; // Faster model
const LARGE_MODEL = "mistral-large-latest";

export function createMistralModel(
  model: string = DEFAULT_MODEL,
  temperature: number = 0.7,
) {
  const apiKey = getMistralApiKey();
  
  if (!apiKey) {
    console.warn("No MISTRAL_API_KEY found. AI responses may fail.");
  }
  
  return new ChatMistralAI({
    apiKey,
    modelName: model,
    temperature,
    maxRetries: 2,
    maxConcurrency: 5,
  });
}

export function createFastModel(temperature: number = 0.5) {
  return createMistralModel(DEFAULT_MODEL, temperature);
}

export function createLargeModel(temperature: number = 0.7) {
  return createMistralModel(LARGE_MODEL, temperature);
}

export function createModel(
  model: string = DEFAULT_MODEL,
  temperature: number = 0.7,
) {
  return createMistralModel(model, temperature);
}