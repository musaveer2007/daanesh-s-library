import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { Button } from '../../components/common/Button';
import type { Book, BookCondition } from '../../types';

interface BookFormProps {
  existingBook?: Book;
}

export const BookForm: React.FC<BookFormProps> = ({ existingBook }) => {
  const { categories, addBook, updateBook, deleteBook, uploadBookCover, showToast } = useLibrary();
  const navigate = useNavigate();

  const [title, setTitle] = useState(existingBook?.title || '');
  const [author, setAuthor] = useState(existingBook?.author || '');
  const [description, setDescription] = useState(existingBook?.description || '');
  const [category, setCategory] = useState(existingBook?.category || categories[0]?.name || 'Fiction');
  const [publisher, setPublisher] = useState(existingBook?.publisher || '');
  const [language, setLanguage] = useState(existingBook?.language || 'English');
  const [pages, setPages] = useState(existingBook?.pages || 300);
  const [condition, setCondition] = useState<BookCondition>(existingBook?.condition || 'Like New');
  const [rentalPriceBase, setRentalPriceBase] = useState(existingBook?.rentalPriceBase || 55);
  const [securityDeposit, setSecurityDeposit] = useState(existingBook?.securityDeposit || 250);
  const [totalCopies, setTotalCopies] = useState(existingBook?.totalCopies || 1);
  const [coverPreview, setCoverPreview] = useState<string | undefined>(existingBook?.coverImage);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await uploadBookCover(file, title || 'book-cover');
      setCoverPreview(url);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to upload book cover.');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      if (existingBook) {
        await updateBook(existingBook.id, {
          title,
          author,
          description,
          category,
          publisher,
          language,
          pages: Number(pages),
          condition,
          rentalPriceBase: Number(rentalPriceBase),
          securityDeposit: Number(securityDeposit),
          totalCopies: Number(totalCopies),
          coverImage: coverPreview,
        });
      } else {
        await addBook({
          title,
          author,
          description,
          category,
          publisher,
          language,
          pages: Number(pages),
          condition,
          rentalPriceBase: Number(rentalPriceBase),
          securityDeposit: Number(securityDeposit),
          totalCopies: Number(totalCopies),
          coverImage: coverPreview,
          coverStyle: {
            bg: '#F2EEE8',
            text: '#242424',
            accent: '#812D42',
            variant: 'literary',
          },
        });
      }
      navigate('/admin/books');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save book record.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-5 border border-line bg-surface p-6 sm:p-8 lg:col-span-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="book-title" className="editorial-label block">
              Book Title
            </label>
            <input
              id="book-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. The Kite Runner"
              className="editorial-input mt-2"
            />
          </div>
          <div>
            <label htmlFor="book-author" className="editorial-label block">
              Author
            </label>
            <input
              id="book-author"
              type="text"
              required
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. Khaled Hosseini"
              className="editorial-input mt-2"
            />
          </div>
        </div>

        <div>
          <label htmlFor="book-desc" className="editorial-label block">
            Book Description
          </label>
          <textarea
            id="book-desc"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A concise literary synopsis..."
            className="editorial-input mt-2"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="book-category" className="editorial-label block">
              Category
            </label>
            <select
              id="book-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="editorial-select mt-2"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="book-publisher" className="editorial-label block">
              Publisher
            </label>
            <input
              id="book-publisher"
              type="text"
              required
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
              placeholder="e.g. Penguin Books"
              className="editorial-input mt-2"
            />
          </div>
          <div>
            <label htmlFor="book-language" className="editorial-label block">
              Language
            </label>
            <input
              id="book-language"
              type="text"
              required
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="editorial-input mt-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          <div>
            <label htmlFor="book-pages" className="editorial-label block">
              Pages
            </label>
            <input
              id="book-pages"
              type="number"
              min={1}
              required
              value={pages}
              onChange={(e) => setPages(Number(e.target.value))}
              className="editorial-input mt-2"
            />
          </div>
          <div>
            <label htmlFor="book-condition" className="editorial-label block">
              Physical Condition
            </label>
            <select
              id="book-condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value as BookCondition)}
              className="editorial-select mt-2"
            >
              <option value="Like New">Like New</option>
              <option value="Very Good">Very Good</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </select>
          </div>
          <div>
            <label htmlFor="book-rental" className="editorial-label block">
              Rental Price (₹)
            </label>
            <input
              id="book-rental"
              type="number"
              min={0}
              required
              value={rentalPriceBase}
              onChange={(e) => setRentalPriceBase(Number(e.target.value))}
              className="editorial-input mt-2"
            />
          </div>
          <div>
            <label htmlFor="book-deposit" className="editorial-label block">
              Security Deposit (₹)
            </label>
            <input
              id="book-deposit"
              type="number"
              min={0}
              required
              value={securityDeposit}
              onChange={(e) => setSecurityDeposit(Number(e.target.value))}
              className="editorial-input mt-2"
            />
          </div>
        </div>

        <div className="max-w-[180px]">
          <label htmlFor="book-copies" className="editorial-label block">
            Total Copies
          </label>
          <input
            id="book-copies"
            type="number"
            min={1}
            required
            value={totalCopies}
            onChange={(e) => setTotalCopies(Number(e.target.value))}
            className="editorial-input mt-2"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          <div className="flex gap-3">
            <Button type="submit" variant="primary" disabled={saving || uploadingCover}>
              {saving
                ? 'Saving...'
                : existingBook
                  ? 'Save Changes'
                  : 'Add Book to Catalogue'}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate('/admin/books')}>
              Cancel
            </Button>
          </div>
          {existingBook && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={async () => {
                await deleteBook(existingBook.id);
                navigate('/admin/books');
              }}
            >
              Delete Book
            </Button>
          )}
        </div>
      </div>

      {/* Right Column: Book Cover Upload */}
      <div className="lg:col-span-4">
        <div className="border border-line bg-surface p-6">
          <p className="editorial-label">Book Cover Upload</p>
          <p className="mt-1 text-xs text-ink-secondary">
            Recommended rectangular 2:3 ratio (JPG or PNG).
          </p>

          <div className="mt-4 aspect-[2/3] w-full overflow-hidden border border-dashed border-ink-primary/25 bg-canvas flex flex-col items-center justify-center p-4 text-center">
            {coverPreview ? (
              <img
                src={coverPreview}
                alt="Uploaded book cover preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <>
                <Upload className="h-6 w-6 text-ink-muted stroke-[1.5]" />
                <p className="mt-3 text-xs text-ink-secondary">
                  Upload a cover photograph or leave blank for the typographic jacket.
                </p>
              </>
            )}
          </div>

          <label className="mt-4 block cursor-pointer border border-ink-primary/80 bg-canvas px-4 py-2.5 text-center text-[11px] font-medium uppercase tracking-editorial text-ink-primary transition-colors hover:border-burgundy hover:text-burgundy">
            {uploadingCover
              ? 'Uploading...'
              : coverPreview
                ? 'Replace Cover Image'
                : 'Choose Cover Image'}
            <input
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </form>
  );
};
