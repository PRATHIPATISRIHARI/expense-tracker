import { useState, useEffect, useCallback, useRef } from 'react';
import { checkBackendHealth } from '../services/api';

const MAX_RETRIES = 8;
const INITIAL_DELAY_MS = 2000;
const MAX_DELAY_MS = 10000;

/**
 * Custom hook that gates the app behind a backend health check.
 *
 * States:
 *  - 'checking' : actively polling the backend
 *  - 'ready'    : backend responded successfully
 *  - 'failed'   : exhausted all retries without success
 *
 * Returns { status, attempt, retry }
 *  - attempt : current attempt number (1-based)
 *  - retry() : resets the state machine and starts fresh
 */
export default function useBackendHealth() {
  const [status, setStatus] = useState('checking'); // 'checking' | 'ready' | 'failed'
  const [attempt, setAttempt] = useState(0);
  const cancelledRef = useRef(false);
  const timeoutRef = useRef(null);

  const run = useCallback(async () => {
    cancelledRef.current = false;
    setStatus('checking');

    for (let i = 1; i <= MAX_RETRIES; i++) {
      if (cancelledRef.current) return;

      setAttempt(i);

      const ok = await checkBackendHealth();
      if (cancelledRef.current) return;

      if (ok) {
        setStatus('ready');
        return;
      }

      // Wait before next attempt (capped exponential back-off)
      if (i < MAX_RETRIES) {
        const delay = Math.min(INITIAL_DELAY_MS * Math.pow(1.5, i - 1), MAX_DELAY_MS);
        await new Promise((resolve) => {
          timeoutRef.current = setTimeout(resolve, delay);
        });
      }
    }

    if (!cancelledRef.current) {
      setStatus('failed');
    }
  }, []);

  // Start on mount
  useEffect(() => {
    run();
    return () => {
      cancelledRef.current = true;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [run]);

  const retry = useCallback(() => {
    cancelledRef.current = true;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    // Small tick to let the cancellation propagate
    setTimeout(() => run(), 0);
  }, [run]);

  return { status, attempt, retry };
}
