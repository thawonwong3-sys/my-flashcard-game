// api.ts
import { Flashcard } from './types';

const CONFIG = {
  apiKey: 'AIzaSyBbgr34NZd3ZAsOyA9p6pTSl0PNErDOaXc',
  sheetId: '1dWNW9aP-IAbe2JT8AlHa1f1qyfyy1DH1lN4GKZglInQ',
  range: 'Sheet1!A2:K',
};

export async function fetchFlashcards(): Promise<Flashcard[]> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${CONFIG.sheetId}/values/${CONFIG.range}?key=${CONFIG.apiKey}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch data');

    const data = await response.json();
    const rows = data.values || [];

    return rows
      .map((row: string[], index: number) => ({
        id: `card-${index}-${row[0]?.replace(/\s+/g, '-')}`,
        rowIndex: index,
        frontContent: row[0] || '', // Column A
        backContent: row[1] || '', // Column B
        category: row[2] || '', // Column C
        difficulty: row[3] || '', // Column D
        pronunciation: row[4] || '', // Column E
        audioUrl: row[5] || '', // Column F - MP3 URL
        example: row[6] || '', // Column G
        imageUrl: row[7] || '', // Column H
        createdAt: row[8] || new Date().toISOString(), // Column I
      }))
      .filter((card: Flashcard) => card.frontContent && card.backContent);
  } catch (error) {
    console.error('Error fetching flashcards:', error);
    throw error;
  }
}
