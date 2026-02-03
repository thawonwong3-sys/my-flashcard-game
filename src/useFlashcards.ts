import { useEffect, useCallback, useRef } from 'react';
import { useFlashcardStore } from './store';
import { db } from './db';
import { fetchFlashcards } from './api';
import type { Flashcard, PreloadConfig } from './types';  // ใช้ import type

const PRELOAD_CONFIG: PreloadConfig = {
  current: 0,
  preloadNext: 3,
  keepPrevious: 1,
  unloadRest: true,
};

export function useFlashcards() {
  const {
    cards,
    currentIndex,
    setCards,
    setLoading,
    setError,
    markFetchComplete,
  } = useFlashcardStore();

  const preloadedIndices = useRef<Set<number>>(new Set());
  const audioElements = useRef<Map<string, HTMLAudioElement>>(new Map());

  // Initial load
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Try IndexedDB first
        const cachedCards = await db.cards.toArray();
        
        if (cachedCards.length > 0) {
          setCards(cachedCards);
          // Background sync
          syncWithServer();
        } else {
          // Fetch from API
          const data = await fetchFlashcards();
          await db.cards.clear();
          await db.cards.bulkAdd(data);
          setCards(data);
        }
        
        markFetchComplete();
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Unknown error');
      }
    };

    loadData();
  }, []);

  // Preload strategy
  useEffect(() => {
    if (cards.length === 0) return;

    const indicesToLoad: number[] = [];
    
    // Current
    indicesToLoad.push(currentIndex);
    
    // Next 3
    for (let i = 1; i <= PRELOAD_CONFIG.preloadNext; i++) {
      if (currentIndex + i < cards.length) {
        indicesToLoad.push(currentIndex + i);
      }
    }
    
    // Previous 1
    if (currentIndex > 0 && PRELOAD_CONFIG.keepPrevious) {
      indicesToLoad.push(currentIndex - 1);
    }

    // Preload audio and images
    indicesToLoad.forEach(index => {
      if (!preloadedIndices.current.has(index)) {
        preloadCard(cards[index]);
        preloadedIndices.current.add(index);
      }
    });

    // Cleanup old preloads
    if (PRELOAD_CONFIG.unloadRest) {
      const validIndices = new Set(indicesToLoad);
      preloadedIndices.current.forEach(index => {
        if (!validIndices.has(index)) {
          unloadCard(cards[index]);
          preloadedIndices.current.delete(index);
        }
      });
    }
  }, [currentIndex, cards]);

  const preloadCard = async (card: Flashcard) => {
    if (!card) return;

    // Preload audio
    if (card.audioUrl) {
      try {
        const cachedUrl = await db.cacheAudio(card.id, card.audioUrl);
        const audio = new Audio(cachedUrl);
        audio.preload = 'auto';
        audioElements.current.set(card.id, audio);
      } catch (e) {
        console.error('Failed to preload audio:', e);
      }
    }

    // Preload image if exists
    if (card.imageUrl) {
      const img = new Image();
      img.src = card.imageUrl;
    }
  };

  const unloadCard = (card: Flashcard) => {
    if (!card) return;
    
    const audio = audioElements.current.get(card.id);
    if (audio) {
      audio.pause();
      audio.src = '';
      audioElements.current.delete(card.id);
    }
  };

  const syncWithServer = async () => {
    try {
      const data = await fetchFlashcards();
      await db.cards.clear();
      await db.cards.bulkAdd(data);
      setCards(data);
    } catch (e) {
      console.error('Background sync failed:', e);
    }
  };

  const getAudioElement = useCallback((cardId: string): HTMLAudioElement | null => {
    return audioElements.current.get(cardId) || null;
  }, []);

  return {
    cards,
    currentIndex,
    getAudioElement,
  };
}