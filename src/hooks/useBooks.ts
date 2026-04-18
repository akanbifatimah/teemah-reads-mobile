import { useState, useEffect, useCallback } from 'react';
import { booksApi } from '../api/books';
import type { Book } from '../types/book.types';

export function useBooks(isAuthenticated: boolean) {
  const [books, setBooks]     = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const fetchBooks = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setLoading(true);
      setError('');
      const res = await booksApi.getAll();
      setBooks(res.data);
    } catch {
      setError('Could not load books. Is the API running?');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const addBook = async (title: string, author: string, year?: number): Promise<boolean> => {
    try {
      await booksApi.create({ title, author, year });
      await fetchBooks();
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : (msg ?? 'Failed to add book'));
      return false;
    }
  };

  const toggleRead = async (book: Book) => {
    // Optimistic update — flip instantly, revert if server fails
    setBooks(prev => prev.map(b =>
      b._id === book._id ? { ...b, read: !b.read } : b
    ));
    try {
      await booksApi.toggleRead(book._id, !book.read);
    } catch {
      setBooks(prev => prev.map(b =>
        b._id === book._id ? { ...b, read: book.read } : b
      ));
    }
  };

  const deleteBook = async (id: string): Promise<boolean> => {
    setBooks(prev => prev.filter(b => b._id !== id));
    try {
      await booksApi.delete(id);
      return true;
    } catch {
      await fetchBooks();
      return false;
    }
  };

  return { books, loading, error, addBook, toggleRead, deleteBook, refetch: fetchBooks };
}