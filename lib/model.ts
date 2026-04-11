import { getMistralApiKey } from "./config";
import { ChatMistralAI } from "@langchain/mistralai";

const DEFAULT_MODEL = "mistral-large-latest";

export function createMistralModel(
  model: string = DEFAULT_MODEL,
  temperature: number = 0.7,
) {
  const apiKey = getMistralApiKey();
  return new ChatMistralAI({
    apiKey,
    modelName: model,
    temperature,
  });
}
