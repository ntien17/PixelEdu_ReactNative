import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { getStoredSession, signOut } from '../services/authService';

type Session = {
  access_token: string;
  user?: {
    id?: string;
    email?: string;
    created_at?: string;
    user_metadata?: {
      full_name?: string;
      nickname?: string;
      grade?: string;
      avatar?: string;
    };
  };
};
type AuthState = {
  session: Session | null;
  loading: boolean;
  refreshSession: () => Promise<Session | null>;
  logout: () => Promise<void>;
};
const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const sessionRequest = useRef(0);
  const refreshSession = useCallback(async () => {
    const request = ++sessionRequest.current;
    try {
      const stored = await getStoredSession();
      const nextSession: Session | null = typeof stored?.access_token === 'string' && stored.access_token.trim()
        ? stored : null;
      if (request !== sessionRequest.current) return null;
      setSession(nextSession);
      return nextSession;
    } catch {
      if (request === sessionRequest.current) setSession(null);
      return null;
    } finally {
      if (request === sessionRequest.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    void refreshSession();
    return () => { sessionRequest.current += 1; };
  }, [refreshSession]);
  const logout = useCallback(async () => {
    await signOut();
    // Ignore reads started before logout; they must not restore the old session.
    sessionRequest.current += 1;
    setSession(null);
    setLoading(false);
  }, []);
  return <AuthContext.Provider value={{ session, loading, refreshSession, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth requires AuthProvider');
  return context;
}
