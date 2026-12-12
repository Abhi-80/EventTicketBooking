import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { api, session } from '../lib/api';
import type { AuthResult, User } from '../lib/types';

interface AuthValue {
  user: User | null;
  isAdmin: boolean;
  login(email: string, password: string): Promise<void>;
  register(name: string, email: string, password: string): Promise<void>;
  logout(): void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => session.user());

  const accept = useCallback((result: AuthResult) => {
    session.save(result.token, result.user);
    setUser(result.user);
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      isAdmin: user?.role === 'ADMIN',
      async login(email, password) {
        accept(await api.post<AuthResult>('/auth/login', { email, password }));
      },
      async register(name, email, password) {
        accept(await api.post<AuthResult>('/auth/register', { name, email, password }));
      },
      logout() {
        session.clear();
        setUser(null);
      },
    }),
    [user, accept],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}
