function getDbName(): string {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
  const match = uri.match(/\/([^/?]+)(\?|$)/);
  return match ? match[1] : 'research_os';
}

export const config = {
  mistralApiKey: process.env.MISTRAL_API_KEY || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  tavilyApiKey: process.env.TAVILY_API_KEY || '',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017',
  dbName: getDbName(),
  testMode: process.env.TEST_MODE === 'true',
  
  email: {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: process.env.EMAIL_SECURE === 'true',
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
    from: process.env.EMAIL_FROM || 'noreply@researchos.ai',
    fromName: process.env.EMAIL_FROM_NAME || 'Research-OS',
  },
} as const;

function logConfigStatus() {
  console.log('\n=== ResearchOS Configuration ===');
  console.log(`MongoDB: ${config.mongodbUri.includes('localhost') ? '✓ Local' : '✓ Cloud'}`);
  
  if (!config.mistralApiKey) {
    console.warn('⚠ MISTRAL_API_KEY not set - AI features may not work');
  } else {
    console.log('✓ Mistral AI configured');
  }
  
  if (!config.geminiApiKey) {
    console.warn('⚠ GEMINI_API_KEY not set - Gemini fallback disabled');
  } else {
    console.log('✓ Gemini AI configured');
  }
  
  if (!config.tavilyApiKey) {
    console.warn('⚠ TAVILY_API_KEY not set - Web search will use fallback');
  } else {
    console.log('✓ Tavily Search configured');
  }
  
  if (config.email.user && config.email.pass) {
    console.log(`✓ Email configured: ${config.email.host}:${config.email.port}`);
  } else {
    console.warn('⚠ Email not configured - Signup/Reset emails disabled');
  }
  console.log('============================\n');
}

if (process.env.NODE_ENV !== 'production') {
  logConfigStatus();
}

let mistralKeyWarned = false;
let tavilyKeyWarned = false;

export function getGeminiApiKey(): string {
  return config.geminiApiKey;
}

export function getMistralApiKey(): string {
  if (!config.mistralApiKey && !mistralKeyWarned) {
    mistralKeyWarned = true;
    console.warn(
      'MISTRAL_API_KEY not set. AI responses may fail.',
    );
  }
  return config.mistralApiKey;
}

export function getTavilyApiKey(): string {
  if (!config.tavilyApiKey && !tavilyKeyWarned) {
    tavilyKeyWarned = true;
    console.warn(
      'TAVILY_API_KEY not set. Web search will use fallback responses.',
    );
  }
  return config.tavilyApiKey;
}

export function isTestMode(): boolean {
  return config.testMode;
}

export function isEmailConfigured(): boolean {
  return !!(config.email.user && config.email.pass);
}