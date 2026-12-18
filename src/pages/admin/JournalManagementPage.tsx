import React, { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import type { JournalEntry, JournalEntryType } from '../../types';
import { formatDate } from '../../utils/formatters';

export const JournalManagementPage: React.FC = () => {
  const { journalEntries, books, saveJournalEntry, deleteJournalEntry } = useLibrary();

  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<JournalEntryType>('Reading Reflection');
  const [excerpt, setExcerpt] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [quote, setQuote] = useState('');
  const [relatedBookId, setRelatedBookId] = useState('');
  const [status, setStatus] = useState<'Published' | 'Draft'>('Published');

  const resetForm = () => {
    setEditingId(undefined);
    setTitle('');
    setType('Reading Reflection');
    setExcerpt('');
    setBodyText('');
    setQuote('');
    setRelatedBookId('');
    setStatus('Published');
  };

  const handleEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setType(entry.type);
    setExcerpt(entry.excerpt);
    setBodyText(entry.content.join('\n\n'));
    setQuote(entry.quote || '');
    setRelatedBookId(entry.relatedBookId || '');
    setStatus(entry.status);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const paragraphs = bodyText
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    saveJournalEntry({
      id: editingId,
      title: title.trim(),
      type,
      excerpt: excerpt.trim(),
      content: paragraphs.length > 0 ? paragraphs : [excerpt.trim()],
      quote: quote.trim() || undefined,
      relatedBookId: relatedBookId || undefined,
      publishedAt: new Date().toISOString().split('T')[0],
      readTime: `${Math.max(1, Math.ceil(bodyText.split(/\s+/).length / 180))} min read`,
      status,
    });
    resetForm();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-6">
        <p className="editorial-label text-burgundy">Editorial Desk</p>
        <h1 className="mt-1.5 font-serif text-3xl text-ink-primary">
          Reading Journal Management
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Publish and edit reading reflections, literary quotes, reviews, and recommendations.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Editor Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-line bg-surface p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-ink-primary">
              {editingId ? 'Edit Journal Entry' : 'New Journal Entry'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-ink-secondary hover:text-burgundy"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div>
            <label htmlFor="j-title" className="editorial-label block">
              Article Title
            </label>
            <input
              id="j-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Autumn Reading Notes"
              className="editorial-input mt-1.5"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="j-type" className="editorial-label block">
                Entry Type
              </label>
              <select
                id="j-type"
                value={type}
                onChange={(e) => setType(e.target.value as JournalEntryType)}
                className="editorial-select mt-1.5"
              >
                <option value="Reading Reflection">Reading Reflection</option>
                <option value="Book Review">Book Review</option>
                <option value="Literary Quote">Literary Quote</option>
                <option value="Recommendation">Recommendation</option>
                <option value="Personal Note">Personal Note</option>
              </select>
            </div>
            <div>
              <label htmlFor="j-status" className="editorial-label block">
                Status
              </label>
              <select
                id="j-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'Published' | 'Draft')}
                className="editorial-select mt-1.5"
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="j-excerpt" className="editorial-label block">
              Short Excerpt
            </label>
            <textarea
              id="j-excerpt"
              rows={2}
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="editorial-input mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="j-body" className="editorial-label block">
              Article Content
            </label>
            <textarea
              id="j-body"
              rows={5}
              required
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder="Separate paragraphs with a blank line..."
              className="editorial-input mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="j-quote" className="editorial-label block">
              Featured Quote (Optional)
            </label>
            <input
              id="j-quote"
              type="text"
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="editorial-input mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="j-book" className="editorial-label block">
              Linked Book (Optional)
            </label>
            <select
              id="j-book"
              value={relatedBookId}
              onChange={(e) => setRelatedBookId(e.target.value)}
              className="editorial-select mt-1.5"
            >
              <option value="">None</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} — {b.author}
                </option>
              ))}
            </select>
          </div>

          <Button type="submit" variant="primary" size="sm" fullWidth>
            {editingId ? 'Update Entry' : 'Publish Entry'}
          </Button>
        </form>

        {/* Entries List */}
        <div className="lg:col-span-7">
          <div className="divide-y divide-line border border-line">
            {journalEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start justify-between gap-4 p-5 hover:bg-surface/40"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[10px] uppercase tracking-editorial text-burgundy">
                      {entry.type}
                    </span>
                    <StatusBadge status={entry.status} />
                    <span className="text-xs text-ink-muted">{formatDate(entry.publishedAt)}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-lg text-ink-primary">{entry.title}</h3>
                  <p className="mt-1 text-xs text-ink-secondary line-clamp-2">{entry.excerpt}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(entry)}
                    aria-label={`Edit ${entry.title}`}
                    className="border border-line p-2 text-ink-secondary hover:border-burgundy hover:text-burgundy"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteJournalEntry(entry.id)}
                    aria-label={`Delete ${entry.title}`}
                    className="border border-line p-2 text-ink-secondary hover:border-red-300 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
