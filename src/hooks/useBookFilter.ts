import { useMemo } from 'react';
import type { Book } from '../types';

export type SortOption = 'recent' | 'alphabetical' | 'author' | 'availability';

export function useBookFilter(
  books: Book[],
  selectedCategory: string,
  searchQuery: string,
  sortBy: SortOption
) {
  return useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let result = books.filter((book) => {
      const matchesCat =
        selectedCategory === 'All Books' ||
        book.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesQuery =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q) ||
        book.publisher.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    result = [...result].sort((a, b) => {
      if (sortBy === 'alphabetical') return a.title.localeCompare(b.title);
      if (sortBy === 'author') return a.author.localeCompare(b.author);
      if (sortBy === 'availability') {
        if (a.availability === b.availability) return a.title.localeCompare(b.title);
        return a.availability === 'Available' ? -1 : 1;
      }
      return b.addedAt.localeCompare(a.addedAt);
    });

    return result;
  }, [books, selectedCategory, searchQuery, sortBy]);
}
