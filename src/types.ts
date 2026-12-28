export interface HistoryItem {
  id: number;
  type: 'story' | 'trailer' | 'feedback' | 'design';
  input: string;
  output: string;
  emotion?: string;
  genre?: string;
  rating?: number;
  comment?: string;
  created_at: string;
}

export interface LibraryItem {
  id: number;
  title: string;
  category: string;
  url: string;
  description: string;
}

export interface Freelancer {
  id: number;
  name: string;
  role: string;
  specialty: string;
  rating: number;
}

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}
