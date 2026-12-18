import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { Button } from '../../components/common/Button';

export const ManageCategoriesPage: React.FC = () => {
  const { categories, books, addCategory, deleteCategory } = useLibrary();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCategory(name.trim(), description.trim());
    setName('');
    setDescription('');
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-6">
        <p className="editorial-label">Taxonomy</p>
        <h1 className="mt-1.5 font-serif text-3xl text-ink-primary">Manage Categories</h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <form onSubmit={handleAdd} className="space-y-4 border border-line bg-surface p-6">
            <h2 className="font-serif text-xl text-ink-primary">Add Category</h2>
            <div>
              <label htmlFor="cat-name" className="editorial-label block">
                Category Name
              </label>
              <input
                id="cat-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Literary Essays"
                className="editorial-input mt-2"
              />
            </div>
            <div>
              <label htmlFor="cat-desc" className="editorial-label block">
                Short Description
              </label>
              <textarea
                id="cat-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="One-line editorial note for readers..."
                className="editorial-input mt-2"
              />
            </div>
            <Button type="submit" variant="primary" size="sm" fullWidth>
              Create Category
            </Button>
          </form>
        </div>

        <div className="lg:col-span-8">
          <div className="divide-y divide-line border border-line">
            {categories.map((cat) => {
              const count = books.filter(
                (b) => b.category.toLowerCase() === cat.name.toLowerCase()
              ).length;
              return (
                <div
                  key={cat.id}
                  className="flex items-start justify-between gap-4 p-4 hover:bg-surface/40"
                >
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <h3 className="font-serif text-lg text-ink-primary">{cat.name}</h3>
                      <span className="text-xs text-ink-muted">({count} books)</span>
                    </div>
                    <p className="mt-1 text-xs text-ink-secondary">{cat.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id)}
                    aria-label={`Delete ${cat.name}`}
                    className="p-2 text-ink-secondary transition-colors hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
