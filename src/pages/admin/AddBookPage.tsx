import React from 'react';
import { BookForm } from './BookForm';

export const AddBookPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="border-b border-line pb-6">
        <p className="editorial-label text-burgundy">Catalogue Entry</p>
        <h1 className="mt-1.5 font-serif text-3xl text-ink-primary">Add New Book</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Register a new physical edition into Daanesh Durriya&apos;s Library.
        </p>
      </div>
      <BookForm />
    </div>
  );
};
