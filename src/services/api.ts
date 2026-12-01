import { auth } from '@/store/auth';

const BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

export class ApiError extends Error {
  constructor(readonly status: number, readonly code?: string) {
    super(`API ${status}${code ? ` ${code}` : ''}`);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const token = auth.token();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${BASE_URL}${path}`, { ...init, headers });
  if (res.status === 401 && token) auth.logout();
  if (!res.ok) throw new ApiError(res.status, (await res.json().catch(() => null))?.code);
  return res.status === 204 ? (undefined as T) : res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  upload: <T>(path: string, file: File) => request<T>(path, { method: 'POST', body: file, headers: { 'Content-Type': file.type } }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
