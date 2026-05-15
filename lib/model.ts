import { getMistralApiKey, isTestMode } from './config';
import { ChatMistralAI } from '@langchain/mistralai';
import { BaseChatModel } from '@langchain/core/language_models/chat_models';

const DEFAULT_MODEL = 'mistral-small-latest';
const LARGE_MODEL = 'mistral-large-latest';

const modelCache: Map<string, BaseChatModel> = new Map();

let consecutiveRateLimits = 0;
const RATE_LIMIT_THRESHOLD = 3;

function createMistralModel(
  model: string = DEFAULT_MODEL,
  temperature: number = 0.7,
): BaseChatModel {
  const cacheKey = `${model}-${temperature}`;
  
  if (modelCache.has(cacheKey)) {
    return modelCache.get(cacheKey)!;
  }
  
  const apiKey = getMistralApiKey();
  
  if (!apiKey) {
    console.warn('No MISTRAL_API_KEY found. AI responses may fail.');
  }
  
  const instance = new ChatMistralAI({
    apiKey,
    modelName: model,
    temperature,
    maxRetries: 0,
    maxConcurrency: 3,
  });

  const RETRY_DELAYS = [500, 1000, 2000];
  const originalInvoke = instance.invoke.bind(instance);
  instance.invoke = async (input: any, options?: any) => {
    if (consecutiveRateLimits >= RATE_LIMIT_THRESHOLD) {
      console.error(`[Mistral] Circuit breaker open: ${consecutiveRateLimits} consecutive 429s. Aborting request.`);
      throw new Error(`Mistral API rate limit circuit breaker open after ${consecutiveRateLimits} consecutive 429s. Please wait before retrying.`);
    }

    let lastError: any;
    for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt++) {
      try {
        const response = await originalInvoke(input, options);
        if (attempt > 0) {
          console.log(`[Mistral] Request succeeded after ${attempt} retry(ies)`);
          consecutiveRateLimits = 0;
        }
        return response;
      } catch (err: any) {
        lastError = err;
        const status = err?.status || err?.statusCode || (err?.message?.match(/\b(\d{3})\b/)?.[1]);
        const isRateLimit = status == 429;
        const isServiceDown = status == 503;

        if (!isRateLimit && !isServiceDown) {
          throw err;
        }

        if (attempt >= RETRY_DELAYS.length) {
          consecutiveRateLimits++;
          console.error(`[Mistral] Rate limit retries exhausted after ${attempt} attempt(s)`);
          if (consecutiveRateLimits >= RATE_LIMIT_THRESHOLD) {
            console.error(`[Mistral] Circuit breaker triggered: ${consecutiveRateLimits} consecutive 429s`);
          }
          throw err;
        }

        const baseDelay = isServiceDown ? RETRY_DELAYS[attempt] * 2 : RETRY_DELAYS[attempt];
        const jitter = baseDelay * (Math.random() * 0.5 - 0.25);
        const finalDelay = Math.round(baseDelay + jitter);
        console.log(`[Mistral] ${status} rate limit, retry ${attempt + 1}/${RETRY_DELAYS.length} in ${finalDelay}ms`);
        await new Promise(r => setTimeout(r, finalDelay));
      }
    }
    throw lastError;
  };
  
  modelCache.set(cacheKey, instance);
  return instance;
}

export function createFastModel(temperature: number = 0.5) {
  if (isTestMode()) {
    return createTestModel(temperature);
  }
  return createMistralModel(DEFAULT_MODEL, temperature);
}

export function createLargeModel(temperature: number = 0.7) {
  if (isTestMode()) {
    return createTestModel(temperature);
  }
  return createMistralModel(LARGE_MODEL, temperature);
}

export function createModel(
  model: string = DEFAULT_MODEL,
  temperature: number = 0.7,
) {
  if (isTestMode()) {
    return createTestModel(temperature);
  }
  return createMistralModel(model, temperature);
}

function createTestModel(temperature: number = 0.5): BaseChatModel {
  return {
    _llmType: () => 'test',
    _asyncParams: () => Promise.resolve({}),
    invoke: async (input: any) => {
      const content = typeof input === 'string' ? input : input.content || '';
      return { 
        lc: 1, 
        type: 'chat_result', 
        message: { 
          lc: 1, 
          type: 'ai', 
          data: { content: getTestResponse(content) }, 
          invalid: false 
        }, 
        invalid: false 
      };
    },
    pipe: function(_chain: any) {
      return this;
    },
    bind: function(_kwargs: any) {
      return this;
    },
    withStructuredOutput: function(_schema: any) {
      return this;
    },
    withConfig: function(_config: any) {
      return this;
    },
  } as unknown as BaseChatModel;
}

function getTestResponse(prompt: string): string {
  const lowerPrompt = prompt.toLowerCase();
  
  if (lowerPrompt.includes('planner') || lowerPrompt.includes('subquestions')) {
    return JSON.stringify({
      subQuestions: [
        'What are the key impacts of the topic?',
        'How has this evolved over time?',
        'What are the main challenges?',
      ],
      searchTerms: ['impact', 'analysis', 'research', 'study'],
    });
  }
  
  if (lowerPrompt.includes('research') || lowerPrompt.includes('findings')) {
    return JSON.stringify({
      findings: [
        {
          question: 'What are the key findings?',
          answer: 'This research reveals significant insights into the topic. Studies show multiple benefits and some challenges that need addressing. The evidence suggests positive outcomes in most areas.',
          sources: ['Academic Journal 2023', 'Research Study', 'Industry Report'],
          confidence: 85,
        },
      ],
      connections: ['Key insight 1', 'Key insight 2'],
      knowledgeGaps: ['Area needing more research'],
      overallSummary: 'Comprehensive research summary covering main points and findings.',
    });
  }
  
  if (lowerPrompt.includes('fact') || lowerPrompt.includes('validation')) {
    return JSON.stringify({
      validatedClaims: [
        { claim: 'Key claim 1', status: 'verified', confidence: 90, evidence: 'Source 1' },
      ],
      overallReliability: 85,
      verificationNotes: 'Claims verified through multiple sources.',
    });
  }
  
  if (lowerPrompt.includes('contradiction') || lowerPrompt.includes('conflict')) {
    return JSON.stringify({
      contradictions: [],
      overallConsistency: 80,
    });
  }
  
  if (lowerPrompt.includes('reflection')) {
    return JSON.stringify({
      weaknesses: ['Limited sample size'],
      suggestedImprovements: ['Expand research scope'],
      filledGaps: ['New perspective added'],
      enhancedContent: 'Enhanced research content with additional insights.',
      additionalPerspectives: ['Perspective 1', 'Perspective 2'],
      reflectionScore: 82,
    });
  }
  
  if (lowerPrompt.includes('synthesis')) {
    return JSON.stringify({
      title: 'Research Synthesis: Comprehensive Analysis',
      executiveSummary: 'This research synthesis provides a comprehensive overview of the topic, synthesizing findings from multiple sources and analyses. It highlights key insights, implications, and recommendations for future research.',
      keyInsights: [
        'Insight 1: Major finding from the research',
        'Insight 2: Important implication of the findings',
        'Insight 3: Key consideration for practitioners',
        'Insight 4: Critical factor for future studies',
        'Insight 5: Essential perspective on the topic',
      ],
      sections: [
        { heading: 'Background', content: 'Detailed background information providing context for the research. This section explores the historical development and current state of the field.' },
        { heading: 'Current State', content: 'Analysis of the present situation including key developments and trends. Discusses recent advances and their significance.' },
        { heading: 'Challenges', content: 'Examination of main challenges and obstacles facing the field. Includes discussion of limitations and barriers to progress.' },
      ],
      detailedAnalysis: 'This detailed analysis examines the key components of the research, their interrelationships, and implications. The analysis reveals important patterns and connections that inform our understanding of the topic.',
      implications: 'The findings have significant implications for practice and policy. Stakeholders should consider these implications when making decisions in related areas.',
      limitations: 'Several limitations should be acknowledged, including sample size, methodology constraints, and potential biases in the data collection process.',
      conclusion: 'In conclusion, this research provides valuable insights into the topic. Future studies should build on these findings while addressing the identified limitations.',
      references: ['Reference 1', 'Reference 2', 'Reference 3', 'Reference 4', 'Reference 5'],
    });
  }
  
  if (lowerPrompt.includes('report')) {
    return JSON.stringify({
      title: 'Comprehensive Research Report',
      executive_summary: 'This executive summary provides an overview of the research findings, key conclusions, and recommendations. The study examines the topic comprehensively and presents important insights.',
      introduction: 'This introduction establishes the context and significance of the research. It outlines the objectives, methodology, and scope of the study.',
      key_findings: [
        'Finding 1: First major finding with detailed explanation',
        'Finding 2: Second major finding with supporting evidence',
        'Finding 3: Third major finding with implications',
        'Finding 4: Fourth important finding worth noting',
        'Finding 5: Fifth significant finding for consideration',
      ],
      detailed_analysis: 'This detailed analysis provides in-depth examination of the research findings, exploring their meaning and significance. It discusses patterns, relationships, and implications for theory and practice.',
      implications: 'The implications of this research extend to multiple stakeholders and areas of practice. Organizations and practitioners should consider these implications when developing strategies and making decisions.',
      limitations: 'While this research provides valuable insights, several limitations should be considered when interpreting the findings.',
      conclusion: 'This conclusion summarizes the key findings and their significance. It provides recommendations for future research and practice based on the evidence presented.',
      references: ['Reference 1', 'Reference 2', 'Reference 3', 'Reference 4', 'Reference 5'],
    });
  }
  
  if (lowerPrompt.includes('dissertation')) {
    return JSON.stringify({
      title: 'Doctoral Dissertation',
      chapters: [
        { title: 'Introduction', content: 'This chapter introduces the research topic, establishes the context, and outlines the objectives of the study. It provides background information and explains the significance of the research.' },
        { title: 'Literature Review', content: 'This chapter examines existing literature and research related to the topic. It identifies gaps in current knowledge and establishes the theoretical framework for the study.' },
        { title: 'Research Methodology', content: 'This chapter describes the research design and methodology used in the study. It explains the data collection and analysis procedures, as well as the rationale for methodological choices.' },
        { title: 'Data Analysis and Findings', content: 'This chapter presents the analysis of data collected during the research. It includes detailed examination of results and their interpretation in the context of existing literature.' },
        { title: 'Discussion', content: 'This chapter discusses the implications of findings, compares results with existing research, and addresses the research questions. It provides insights and recommendations based on the analysis.' },
        { title: 'Conclusion and Recommendations', content: 'This final chapter summarizes the key findings and their significance. It provides recommendations for practice and future research, concluding with reflections on the study.' },
      ],
      references: ['Reference 1', 'Reference 2', 'Reference 3'],
    });
  }
  
  if (lowerPrompt.includes('synopsis')) {
    return JSON.stringify({
      title: 'Research Synopsis',
      introduction: 'This introduction provides an overview of the research proposal, establishing the context and significance of the proposed study.',
      objectives: [
        'Objective 1: Primary research objective',
        'Objective 2: Secondary research objective',
        'Objective 3: Additional research objective',
        'Objective 4: Supporting research objective',
      ],
      methodology: 'This section outlines the proposed methodology for the research, including data collection methods, analysis techniques, and expected outcomes.',
      chapterPlan: [
        { chapter: 'Chapter 1', title: 'Introduction', description: 'Introduction to the research topic and objectives' },
        { chapter: 'Chapter 2', title: 'Literature Review', description: 'Comprehensive review of existing research' },
        { chapter: 'Chapter 3', title: 'Methodology', description: 'Research design and methods' },
        { chapter: 'Chapter 4', title: 'Analysis', description: 'Data analysis and findings' },
        { chapter: 'Chapter 5', title: 'Results', description: 'Presentation of results' },
        { chapter: 'Chapter 6', title: 'Conclusion', description: 'Conclusions and recommendations' },
      ],
      expectedOutcomes: [
        'Outcome 1: Expected research contribution',
        'Outcome 2: Practical applications',
        'Outcome 3: Future research directions',
      ],
      references: ['Reference 1', 'Reference 2'],
    });
  }
  
  if (lowerPrompt.includes('progress')) {
    return JSON.stringify({
      reports: [
        {
          reportNumber: 1,
          title: 'Planning & Research Phase',
          period: 'Week 1-4',
          status: 'COMPLETED',
          sections: [
            { heading: 'Summary', content: 'Completed initial planning and research phase. Conducted literature review and defined research objectives.' },
          ],
          completedTasks: ['Literature review', 'Research design', 'Data collection preparation'],
          pendingTasks: ['Data collection', 'Analysis'],
          overallProgress: 25,
        },
        {
          reportNumber: 2,
          title: 'Development Phase',
          period: 'Week 5-10',
          status: 'COMPLETED',
          sections: [
            { heading: 'Summary', content: 'Completed data collection and initial analysis. Progress is on track with original timeline.' },
          ],
          completedTasks: ['Data collection', 'Initial analysis'],
          pendingTasks: ['Detailed analysis', 'Interpretation'],
          overallProgress: 50,
        },
        {
          reportNumber: 3,
          title: 'Analysis Phase',
          period: 'Week 11-14',
          status: 'IN PROGRESS',
          sections: [
            { heading: 'Summary', content: 'Currently conducting detailed analysis of collected data. Preliminary results are promising.' },
          ],
          completedTasks: ['Data collection', 'Initial analysis', 'Preliminary results'],
          pendingTasks: ['Final analysis', 'Conclusions'],
          overallProgress: 75,
        },
        {
          reportNumber: 4,
          title: 'Finalization Phase',
          period: 'Week 15-16+',
          status: 'UPCOMING',
          sections: [
            { heading: 'Summary', content: 'Final phase will involve writing conclusions and preparing final deliverables.' },
          ],
          completedTasks: [],
          pendingTasks: ['Write conclusions', 'Prepare deliverables', 'Review and finalize'],
          overallProgress: 100,
        },
      ],
      totalProgress: 50,
      currentPhase: 'Analysis Phase',
      estimatedCompletion: '8 weeks',
    });
  }
  
  return JSON.stringify({
    response: 'This is a test response for development purposes.',
  });
}