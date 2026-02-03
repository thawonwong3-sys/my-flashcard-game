// types.ts
export interface Flashcard {
  id: string;
  rowIndex: number;
  frontContent: string;
  backContent: string;
  category: string;
  difficulty: string;
  audioUrl: string; // Column F
  imageUrl?: string;
  example?: string;
  pronunciation?: string;
  createdAt: string;
}

export interface FlashcardState {
  cards: Flashcard[];
  currentIndex: number;
  direction: 'up' | 'down' | null;
  isLoading: boolean;
  error: string | null;
  likedCards: Set<string>;
  audioPlaying: boolean;
  currentAudio: HTMLAudioElement | null;
  lastFetch: number | null;
}

export interface PreloadConfig {
  current: number;
  preloadNext: number;
  keepPrevious: number;
  unloadRest: boolean;
}

export interface GestureState {
  offset: number;
  velocity: number;
}
