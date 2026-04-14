export const config = {
  mistralApiKey: process.env.MISTRAL_API_KEY || '',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017',
  dbName: 'research_os',
  testMode: process.env.TEST_MODE === 'true',
} as const;

export function getMistralApiKey(): string {
  if (!config.mistralApiKey) {
    console.warn(
      'MISTRAL_API_KEY not set. AI agents will use fallback responses.',
    );
  }
  return config.mistralApiKey;
}

export function isTestMode(): boolean {
  return config.testMode;
}