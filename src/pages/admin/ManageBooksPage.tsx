import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Search, Trash2 } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { BookCover } from '../../components/books/BookCover';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { formatINR } from '../../utils/formatters';

export const ManageBooksPage: React.FC = () => {
  const { books, categories, deleteBook } = useLibrary();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  const filtered = books.filter((b) => {
    const matchCat = catFilter === 'All' || b.category === catFilter;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="editorial-label">Catalogue Inventory</p>
          <h1 className="mt-1.5 font-serif text-3xl text-ink-primary">Manage Books</h1>
        </div>
        <Button to="/admin/books/new" variant="primary" size="sm">
          Add New Book
        </Button>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title or author..."
            className="editorial-input pl-9"
          />
        </div>

        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="editorial-select sm:w-52"
        >
          <option value="All">All Categories ({books.length})</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Books Table */}
      <div className="overflow-x-auto border border-line">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface text-[11px] uppercase tracking-editorial text-ink-secondary">
              <th className="px-4 py-3 font-medium">Edition</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Copies</th>
              <th className="px-4 py-3 font-medium">7-Day Fee / Deposit</th>
              <th className="px-4 py-3 font-medium">Availability</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((book) => (
              <tr key={book.id} className="hover:bg-surface/40">
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 shrink-0">
                      <BookCover book={book} size="xs" />
                    </div>
                    <div>
                      <p className="font-serif text-base text-ink-primary">{book.title}</p>
                      <p className="text-xs text-ink-secondary">{book.author}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-xs text-ink-secondary">{book.category}</td>
                <td className="px-4 py-3.5 text-xs text-ink-primary">
                  {book.availableCopies} / {book.totalCopies}
                </td>
                <td className="px-4 py-3.5 text-xs text-ink-secondary">
                  <span className="text-ink-primary">{formatINR(book.rentalPriceBase)}</span> /{' '}
                  {formatINR(book.securityDeposit)}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={book.availability} />
                </td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      to={`/admin/books/${book.id}/edit`}
                      aria-label={`Edit ${book.title}`}
                      className="border border-line p-2 text-ink-secondary transition-colors hover:border-burgundy hover:text-burgundy"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => deleteBook(book.id)}
                      aria-label={`Delete ${book.title}`}
                      className="border border-line p-2 text-ink-secondary transition-colors hover:border-red-300 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
