import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { clearSession, getStoredSession, refreshAuthSession, signOut } from '../services/authService';
import {
  DEFAULT_SESSION_EXPIRED_MESSAGE,
  subscribeSessionExpired,
} from '../utils/sessionEvents';

type Session = {
  access_token: string;
  expires_at?: number;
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
  sessionExpiredMessage: string | null;
  clearSessionExpiredMessage: () => void;
  refreshSession: () => Promise<Session | null>;
  logout: () => Promise<void>;
};
const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null);
  const sessionRequest = useRef(0);

  const clearSessionExpiredMessage = useCallback(() => {
    setSessionExpiredMessage(null);
  }, []);

  const refreshSession = useCallback(async () => {
    const request = ++sessionRequest.current;
    try {
      const stored = await getStoredSession();
      const hasToken =
        typeof stored?.access_token === 'string' && stored.access_token.trim().length > 0;
      const isExpired =
        hasToken &&
        typeof stored?.expires_at === 'number' &&
        stored.expires_at * 1000 <= Date.now();

      if (isExpired) {
        const refreshed = stored?.refresh_token ? await refreshAuthSession() : null;
        if (refreshed?.access_token) {
          if (request !== sessionRequest.current) return null;
          setSession(refreshed);
          setSessionExpiredMessage(null);
          return refreshed;
        }
        await clearSession();
        if (request === sessionRequest.current) {
          setSession(null);
          setSessionExpiredMessage(DEFAULT_SESSION_EXPIRED_MESSAGE);
        }
        return null;
      }

      const nextSession: Session | null = hasToken ? stored : null;
      if (request !== sessionRequest.current) return null;
      setSession(nextSession);
      if (nextSession) {
        setSessionExpiredMessage(null);
      }
      return nextSession;
    } catch {
      if (request === sessionRequest.current) setSession(null);
      return null;
    } finally {
      if (request === sessionRequest.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initTimer = setTimeout(() => {
      void refreshSession();
    }, 0);
    const unsubscribe = subscribeSessionExpired((message) => {
      void clearSession();
      sessionRequest.current += 1;
      setSession(null);
      setLoading(false);
      setSessionExpiredMessage(message);
    });
    return () => {
      clearTimeout(initTimer);
      sessionRequest.current += 1;
      unsubscribe();
    };
  }, [refreshSession]);

  const logout = useCallback(async () => {
    await signOut();
    // Ignore reads started before logout; they must not restore the old session.
    sessionRequest.current += 1;
    setSession(null);
    setSessionExpiredMessage(null);
    setLoading(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
        sessionExpiredMessage,
        clearSessionExpiredMessage,
        refreshSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth requires AuthProvider');
  return context;
}
