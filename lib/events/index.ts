export { eventBus } from './eventBus';
export type { EventSubscription } from './eventBus';

export const EVENTS = {
  RESEARCH_START: 'research:start',
  RESEARCH_STAGE: 'research:stage',
  RESEARCH_PROGRESS: 'research:progress',
  RESEARCH_SOURCES: 'research:sources',
  RESEARCH_GRAPH: 'research:graph',
  RESEARCH_COMPLETE: 'research:complete',
  RESEARCH_ERROR: 'research:error',
} as const;