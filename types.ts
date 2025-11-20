export interface Thought {
  id: string;
  title: string;
  content: string;
  originalContent?: string; // If transcribed or edited
  tags: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  createdAt: number;
  isAudio?: boolean;
}

export interface AIResponse {
  title: string;
  cleanedContent: string;
  tags: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
}

export enum ViewState {
  LIST = 'LIST',
  FAVORITES = 'FAVORITES', // Simplified for demo, maybe just a filter
  CREATE = 'CREATE'
}

export type ProcessingStatus = 'idle' | 'recording' | 'processing' | 'success' | 'error';