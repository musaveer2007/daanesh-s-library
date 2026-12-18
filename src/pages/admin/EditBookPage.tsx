import React from 'react';
import { useParams } from 'react-router-dom';
import { useLibrary } from '../../context/LibraryContext';
import { EmptyState } from '../../components/common/EmptyState';
import { BookForm } from './BookForm';

export const EditBookPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { books } = useLibrary();
  const book = books.find((b) => b.id === id);

  if (!book) {
    return (
      <EmptyState
        title="Book Not Found"
        description="The requested book record could not be located."
        actionLabel="Back to Books"
        actionTo="/admin/books"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-line pb-6">
        <p className="editorial-label text-burgundy">Edit Record</p>
        <h1 className="mt-1.5 font-serif text-3xl text-ink-primary">{book.title}</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Update metadata, cover photograph, copies, or rental pricing.
        </p>
      </div>
      <BookForm existingBook={book} />
    </div>
  );
};
