import { ApiError, type User } from './types';

const TOKEN_KEY = 'seatwise.token';
const USER_KEY = 'seatwise.user';

/** Where the signed-in session lives between page loads. */
export const session = {
  token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
  user(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  },
  save(token: string, user: User): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  const token = session.token();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const error = data?.error ?? { code: 'UNKNOWN', message: 'Something went wrong. Try again.' };
    // An expired or invalid session: start over at the login screen.
    if (res.status === 401 && !path.startsWith('/auth/')) {
      session.clear();
      window.location.assign('/login');
    }
    throw new ApiError(res.status, error.code, error.message, error.details);
  }
  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  del: (path: string) => request<void>('DELETE', path),
};
