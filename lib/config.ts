function getDbName(): string {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
  const match = uri.match(/\/([^/?]+)(\?|$)/);
  return match ? match[1] : 'research_os';
}

export const config = {
  mistralApiKey: process.env.MISTRAL_API_KEY || '',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  tavilyApiKey: process.env.TAVILY_API_KEY || '',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017',
  dbName: getDbName(),
  testMode: process.env.TEST_MODE === 'true',
} as const;

export function getMistralApiKey(): string {
  if (!config.mistralApiKey) {
    console.warn(
      'MISTRAL_API_KEY not set. AI responses may fail.',
    );
  }
  return config.mistralApiKey;
}

export function getTavilyApiKey(): string {
  if (!config.tavilyApiKey) {
    console.warn(
      'TAVILY_API_KEY not set. Web search will use fallback responses.',
    );
  }
  return config.tavilyApiKey;
}

export function isTestMode(): boolean {
  return config.testMode;
}