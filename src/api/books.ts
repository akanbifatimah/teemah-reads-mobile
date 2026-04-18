import client from './client';
import type { Book } from '../types/book.types';

export const booksApi = {
  getAll: () =>
    client.get<Book[]>('/books'),

  create: (data: { title: string; author: string; year?: number }) =>
    client.post<Book>('/books', data),

  toggleRead: (id: string, read: boolean) =>
    client.put<Book>(`/books/${id}`, { read }),

  delete: (id: string) =>
    client.delete(`/books/${id}`),
};