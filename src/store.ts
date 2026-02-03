// store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { FlashcardState, Flashcard } from './types';

interface FlashcardStore extends FlashcardState {
  // Actions
  setCards: (cards: Flashcard[]) => void;
  nextCard: () => void;
  prevCard: () => void;
  jumpToCard: (index: number) => void;
  toggleLike: (id: string) => void;
  setAudioState: (playing: boolean, audio?: HTMLAudioElement | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  markFetchComplete: () => void;
  reset: () => void;
}

const initialState: FlashcardState = {
  cards: [],
  currentIndex: 0,
  direction: null,
  isLoading: true,
  error: null,
  likedCards: new Set(),
  audioPlaying: false,
  currentAudio: null,
  lastFetch: null,
};

export const useFlashcardStore = create<FlashcardStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setCards: (cards) => set({ cards, isLoading: false }),

      nextCard: () => {
        const { currentIndex, cards } = get();
        if (currentIndex < cards.length - 1) {
          set({
            currentIndex: currentIndex + 1,
            direction: 'down',
            audioPlaying: false,
            currentAudio: null,
          });
        }
      },

      prevCard: () => {
        const { currentIndex } = get();
        if (currentIndex > 0) {
          set({
            currentIndex: currentIndex - 1,
            direction: 'up',
            audioPlaying: false,
            currentAudio: null,
          });
        }
      },

      jumpToCard: (index) => {
        const { currentIndex } = get();
        set({
          currentIndex: index,
          direction: index > currentIndex ? 'down' : 'up',
          audioPlaying: false,
          currentAudio: null,
        });
      },

      toggleLike: (id) => {
        const { likedCards } = get();
        const newLiked = new Set(likedCards);
        if (newLiked.has(id)) {
          newLiked.delete(id);
        } else {
          newLiked.add(id);
        }
        set({ likedCards: newLiked });
      },

      setAudioState: (playing, audio = null) =>
        set({ audioPlaying: playing, currentAudio: audio }),

      setLoading: (loading) => set({ isLoading: loading }),

      setError: (error) => set({ error, isLoading: false }),

      markFetchComplete: () => set({ lastFetch: Date.now() }),

      reset: () => set(initialState),
    }),
    {
      name: 'flashcard-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentIndex: state.currentIndex,
        likedCards: Array.from(state.likedCards),
        lastFetch: state.lastFetch,
      }),
    }
  )
);
