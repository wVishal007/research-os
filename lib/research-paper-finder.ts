import { getTavilyApiKey } from "./config";

const ACADEMIC_DOMAINS = [
  'arxiv.org',
  'ieee.org',
  'springer.com',
  'nature.com',
  'sciencedirect.com',
  'pubmed.ncbi.nlm.nih.gov',
  'researchgate.net',
  'scholar.google.com',
  'academia.edu',
  'arxiv.org',
  'paperpile.com',
  'semantic scholar.com',
  'core.ac.uk',
];

const LOW_QUALITY_DOMAINS = [
  'blog',
  'news',
  'medium.com',
  'linkedin.com',
  'twitter.com',
  'facebook.com',
  'youtube.com',
  'tiktok.com',
  'instagram.com',
  'reddit.com',
  'quora.com',
];

interface PaperFinderResult {
  query: string;
  papers: Array<{
    title: string;
    authors: string;
    source: string;
    year: string;
    url: string;
    snippet: string;
    relevanceScore: number;
  }>;
  totalFound: number;
  filteredCount: number;
  note: string;
}

async function tavilySearch(query: string, maxResults: number): Promise<Array<{
  title: string;
  url: string;
  content: string;
  published_date?: string;
}>> {
  const apiKey = getTavilyApiKey();
  const tavilyQuery = `${query} academic paper research`;
  
  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: apiKey,
      query: tavilyQuery,
      max_results: maxResults * 3,
      include_answer: false,
      include_raw_content: false,
    }),
  });
  
  if (!response.ok) {
    throw new Error(`Tavily API error: ${response.status}`);
  }
  
  const data = await response.json();
  return data.results || [];
}

function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch {
    return '';
  }
}

function isAcademicSource(url: string): boolean {
  const domain = extractDomain(url);
  return ACADEMIC_DOMAINS.some(academic => domain.includes(academic));
}

function isLowQualitySource(url: string): boolean {
  const domain = extractDomain(url);
  return LOW_QUALITY_DOMAINS.some(bad => domain.includes(bad));
}

function extractYear(content: string): string {
  const yearMatch = content.match(/\b(19|20)\d{2}\b/);
  return yearMatch ? yearMatch[0] : 'Unknown';
}

function extractAuthors(content: string): string {
  const authorsMatch = content.match(/authors?[:\s]+([^\n.]+)/i);
  if (authorsMatch) {
    return authorsMatch[1].slice(0, 100).trim();
  }
  return 'Unknown';
}

function calculateRelevanceScore(title: string, content: string, query: string): number {
  const queryTerms = query.toLowerCase().split(' ');
  let score = 50;
  
  const titleLower = title.toLowerCase();
  const contentLower = content.toLowerCase();
  
  for (const term of queryTerms) {
    if (titleLower.includes(term)) score += 10;
    if (contentLower.includes(term)) score += 5;
  }
  
  if (titleLower.includes('paper') || titleLower.includes('research') || titleLower.includes('study')) {
    score += 10;
  }
  
  if (titleLower.includes('analysis') || titleLower.includes('review') || titleLower.includes('survey')) {
    score += 5;
  }
  
  return Math.min(100, score);
}

function getSourceName(url: string): string {
  const domain = extractDomain(url);
  if (domain.includes('arxiv')) return 'arXiv';
  if (domain.includes('ieee')) return 'IEEE';
  if (domain.includes('springer')) return 'Springer';
  if (domain.includes('nature')) return 'Nature';
  if (domain.includes('sciencedirect')) return 'ScienceDirect';
  if (domain.includes('pubmed') || domain.includes('ncbi')) return 'PubMed';
  if (domain.includes('researchgate')) return 'ResearchGate';
  return domain || 'Academic Source';
}

export async function findResearchPapers(
  query: string,
  maxResults: number = 10
): Promise<PaperFinderResult> {
  if (!query || query.trim().length < 3) {
    return {
      query,
      papers: [],
      totalFound: 0,
      filteredCount: 0,
      note: 'Query too short. Please provide a more specific research topic.'
    };
  }

  try {
    const searchResults = await tavilySearch(query, maxResults);
    
    if (!searchResults || searchResults.length === 0) {
      return {
        query,
        papers: [],
        totalFound: 0,
        filteredCount: 0,
        note: 'No search results found from Tavily.'
      };
    }

    const academicPapers = searchResults
      .filter(result => {
        if (isLowQualitySource(result.url)) return false;
        return isAcademicSource(result.url);
      })
      .map(result => ({
        title: result.title,
        authors: extractAuthors(result.content),
        source: getSourceName(result.url),
        year: extractYear(result.content),
        url: result.url,
        snippet: result.content.slice(0, 200).trim() + '...',
        relevanceScore: calculateRelevanceScore(result.title, result.content, query)
      }))
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, maxResults);

    if (academicPapers.length === 0) {
      return {
        query,
        papers: [],
        totalFound: searchResults.length,
        filteredCount: 0,
        note: 'No relevant academic papers found on Tavily for this query.'
      };
    }

    return {
      query,
      papers: academicPapers,
      totalFound: searchResults.length,
      filteredCount: academicPapers.length,
      note: academicPapers.length < 3 
        ? `Found ${academicPapers.length} academic papers. Consider broadening your search terms.`
        : `Found ${academicPapers.length} academic papers from authoritative sources.`
    };

  } catch (error) {
    console.error('Paper Finder Error:', error);
    return {
      query,
      papers: [],
      totalFound: 0,
      filteredCount: 0,
      note: error instanceof Error ? `Error: ${error.message}` : 'Failed to search for papers.'
    };
  }
}
