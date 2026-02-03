// db.ts
import Dexie, { Table } from 'dexie';
import { Flashcard } from './types';

export class FlashcardDatabase extends Dexie {
  cards!: Table<Flashcard>;
  audioCache!: Table<{ id: string; blob: Blob; url: string }>;

  constructor() {
    super('FlashcardDB');
    this.version(1).stores({
      cards: 'id, rowIndex, category, difficulty',
      audioCache: 'id, blob, url',
    });
  }

  async cacheAudio(id: string, url: string): Promise<string> {
    try {
      // Check if already cached
      const cached = await this.audioCache.get(id);
      if (cached) {
        return URL.createObjectURL(cached.blob);
      }

      // Fetch and cache
      const response = await fetch(url);
      const blob = await response.blob();
      await this.audioCache.add({ id, blob, url });

      return URL.createObjectURL(blob);
    } catch (error) {
      console.error('Failed to cache audio:', error);
      return url; // Fallback to original URL
    }
  }

  async getCachedAudio(id: string): Promise<string | null> {
    const cached = await this.audioCache.get(id);
    if (cached) {
      return URL.createObjectURL(cached.blob);
    }
    return null;
  }

  async clearOldCache(keepIds: string[]) {
    const allCached = await this.audioCache.toArray();
    const toDelete = allCached.filter((item) => !keepIds.includes(item.id));
    await this.audioCache.bulkDelete(toDelete.map((item) => item.id));
  }
}

export const db = new FlashcardDatabase();
