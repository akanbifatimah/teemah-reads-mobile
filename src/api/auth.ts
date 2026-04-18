import client from './client';
import type { AuthResponse } from '../types/book.types';

export const authApi = {
  login: (email: string, password: string) =>
    client.post<AuthResponse>('/auth/login', { email, password }),

  register: (email: string, password: string) =>
    client.post<AuthResponse>('/auth/register', { email, password }),
};