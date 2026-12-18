import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { JournalEntry } from '../../types';
import { formatDate } from '../../utils/formatters';

interface JournalCardProps {
  entry: JournalEntry;
}

export const JournalCard: React.FC<JournalCardProps> = ({ entry }) => {
  return (
    <article className="group flex flex-col border-t border-line pt-6">
      <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-editorial text-ink-secondary">
        <span className="text-burgundy">{entry.type}</span>
        <span>{formatDate(entry.publishedAt)}</span>
      </div>

      <Link
        to={`/journal/${entry.slug}`}
        className="mt-3 font-serif text-xl leading-snug text-ink-primary transition-colors duration-200 group-hover:text-burgundy"
      >
        {entry.title}
      </Link>

      <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary line-clamp-3">
        {entry.excerpt}
      </p>

      <div className="mt-5 flex items-center justify-between pt-1">
        <Link
          to={`/journal/${entry.slug}`}
          className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-editorial text-ink-primary transition-colors group-hover:text-burgundy"
        >
          Read Entry
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
        <span className="text-[11px] text-ink-muted">{entry.readTime}</span>
      </div>
    </article>
  );
};
