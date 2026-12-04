import { useEffect, useRef, useState } from 'react';
import { authErrorMessage } from '../utils/authForm';

/** The ref also blocks double taps before React commits the loading render. */
export function useAuthSubmission(mode: 'login' | 'register') {
  const busy = useRef(false);
  const mounted = useRef(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const submit = async (operation: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError('');
    try {
      await operation();
    } catch (cause: unknown) {
      if (mounted.current) setError(authErrorMessage(cause, mode));
    } finally {
      busy.current = false;
      if (mounted.current) setLoading(false);
    }
  };
  return { loading, error, setError, submit };
}
