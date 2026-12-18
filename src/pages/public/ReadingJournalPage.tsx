import React, { useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { JournalCard } from '../../components/journal/JournalCard';
import { EmptyState } from '../../components/common/EmptyState';
import type { JournalEntryType } from '../../types';

const entryTypes: Array<'All' | JournalEntryType> = [
  'All',
  'Reading Reflection',
  'Book Review',
  'Literary Quote',
  'Recommendation',
  'Personal Note',
];

export const ReadingJournalPage: React.FC = () => {
  const { journalEntries } = useLibrary();
  const [activeType, setActiveType] = useState<'All' | JournalEntryType>('All');

  const published = journalEntries.filter((e) => e.status === 'Published');
  const filtered =
    activeType === 'All'
      ? published
      : published.filter((e) => e.type === activeType);

  return (
    <div className="bg-canvas pb-24 pt-12 lg:pt-16">
      <div className="editorial-container">
        <header className="pb-10">
          <p className="editorial-label text-burgundy">Editorial Essays &amp; Notes</p>
          <h1 className="mt-2 font-serif text-4xl text-ink-primary sm:text-5xl">
            Reading Journal
          </h1>
          <p className="mt-3 max-w-2xl font-literary text-xl text-ink-secondary">
            Reading reflections, favourite literary quotes, book reviews, recommendations, and
            quiet notes from the library desk.
          </p>
        </header>

        {/* Minimal Type Filter */}
        <div className="border-y border-line py-4">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar sm:flex-wrap">
            {entryTypes.map((type) => {
              const active = activeType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setActiveType(type)}
                  className={`shrink-0 pb-1 text-xs transition-colors ${
                    active
                      ? 'border-b border-burgundy font-medium text-burgundy'
                      : 'border-b border-transparent text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12">
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((entry) => (
                <JournalCard key={entry.id} entry={entry} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No journal entries in this section yet"
              description="New literary reflections and book notes will appear here as Daanesh publishes them."
              actionLabel="Show All Entries"
              onAction={() => setActiveType('All')}
            />
          )}
        </div>
      </div>
    </div>
  );
};
