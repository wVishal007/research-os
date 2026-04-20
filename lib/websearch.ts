import { getTavilyApiKey, isTestMode } from './config';

export interface SearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
  publishedDate?: string;
}

export interface SearchResponse {
  results: SearchResult[];
  query: string;
  followUpQuestions?: string[];
}

async function searchTavily(query: string, numResults: number = 10): Promise<SearchResponse> {
  const apiKey = getTavilyApiKey();
  
  if (!apiKey) {
    return getMockSearchResults(query);
  }

  try {
    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        max_results: numResults,
        include_answer: true,
        include_raw_content: false,
        include_images: false,
      }),
    });

    if (!response.ok) {
      console.error('Tavily API error:', response.status);
      return getMockSearchResults(query);
    }

    const data = await response.json();
    
    return {
      results: data.results?.map((r: any) => ({
        title: r.title || 'Untitled',
        url: r.url || '',
        content: r.content || '',
        score: r.score || 0,
        publishedDate: r.published_date,
      })) || [],
      query: data.query || query,
      followUpQuestions: data.follow_up_questions,
    };
  } catch (error) {
    console.error('Tavily search error:', error);
    return getMockSearchResults(query);
  }
}

function getMockSearchResults(query: string): SearchResponse {
  return {
    results: [
      {
        title: `Overview: ${query}`,
        url: 'https://example.com/overview',
        content: `Comprehensive overview of ${query}. This topic has been widely studied and discussed in recent years. Key findings include significant developments in technology, policy changes, and market trends.`,
        score: 0.95,
        publishedDate: '2024-01-15',
      },
      {
        title: `Recent Research on ${query}`,
        url: 'https://example.com/research',
        content: `Recent academic research has focused on understanding the implications of ${query}. Studies show growing interest from both academic and industry perspectives.`,
        score: 0.89,
        publishedDate: '2024-02-01',
      },
      {
        title: `${query} - Industry Analysis`,
        url: 'https://example.com/industry',
        content: `Industry analysis of ${query} reveals multiple trends and opportunities. Market analysts predict significant growth in the coming years.`,
        score: 0.85,
        publishedDate: '2024-01-20',
      },
    ],
    query,
    followUpQuestions: [
      `What are the main benefits of ${query}?`,
      `What are the challenges facing ${query}?`,
      `What is the future outlook for ${query}?`,
    ],
  };
}

export async function searchWeb(
  query: string,
  numResults: number = 10,
): Promise<SearchResponse> {
  if (isTestMode()) {
    console.log('[Test Mode] Using mock search results');
    return getMockSearchResults(query);
  }

  return searchTavily(query, numResults);
}

export async function searchWithContext(
  query: string,
  context: string,
  numResults: number = 5,
): Promise<SearchResponse> {
  const enhancedQuery = `${query} ${context}`.trim();
  return searchWeb(enhancedQuery, numResults);
}

export async function searchMultiple(
  queries: string[],
): Promise<SearchResponse[]> {
  const results = await Promise.all(
    queries.map(q => searchWeb(q, 5))
  );
  return results;
}