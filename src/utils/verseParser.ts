import { BIBLE_BOOKS } from '../data/bibleData';

export interface VerseLocation {
  bookId: string;
  bookName: string;
  chapterNumber: number;
  verseNumber: number;
}

export function parseReferenceToLocations(reference: string): VerseLocation[] {
  if (!reference) return [];

  // Normalize string (e.g., "Romanos 12:2", "Filipenses 4:6-7", "1 Coríntios 16:13-14", "Josué 1:9")
  const cleaned = reference.trim();
  const regex = /^([123]?\s?[A-Za-zÀ-ÿ\s]+)\s+(\d+):(\d+)(?:-(\d+))?$/;
  const match = cleaned.match(regex);
  if (!match) return [];

  const rawBookName = match[1].trim().toLowerCase();
  const chapterNumber = parseInt(match[2], 10);
  const startVerse = parseInt(match[3], 10);
  const endVerse = match[4] ? parseInt(match[4], 10) : startVerse;

  // Match book by exact/partial name or abbreviation
  const book = BIBLE_BOOKS.find(b => {
    const bName = b.name.toLowerCase();
    const bAbbrev = b.abbrev.toLowerCase();
    return (
      bName === rawBookName ||
      bAbbrev === rawBookName ||
      bName.includes(rawBookName) ||
      rawBookName.includes(bName)
    );
  });

  if (!book) return [];

  const locations: VerseLocation[] = [];
  for (let v = startVerse; v <= endVerse; v++) {
    locations.push({
      bookId: book.id,
      bookName: book.name,
      chapterNumber,
      verseNumber: v
    });
  }

  return locations;
}
