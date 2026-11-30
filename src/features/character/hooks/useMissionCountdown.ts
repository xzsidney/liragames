import { useEffect, useRef, useState } from 'react';
import { formatCountdownSeconds } from '@/features/character/model/refugeVisuals';

function computeSecondsLeft(expiresAt?: string | null): number {
  if (!expiresAt) return 0;
  const targetMs = new Date(expiresAt).getTime();
  if (Number.isNaN(targetMs)) return 0;
  return Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
}

export interface MissionCountdownResult {
  remainingSeconds: number;
  formatted: string;
  isExpired: boolean;
}

export function useMissionCountdown(
  expiresAt?: string | null,
  isPaused = false,
  onReachedZero?: () => void,
): MissionCountdownResult {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    computeSecondsLeft(expiresAt),
  );
  const notifiedZeroRef = useRef(false);
  const onReachedZeroRef = useRef(onReachedZero);

  useEffect(() => {
    onReachedZeroRef.current = onReachedZero;
  }, [onReachedZero]);

  useEffect(() => {
    notifiedZeroRef.current = false;
    setRemainingSeconds(computeSecondsLeft(expiresAt));
  }, [expiresAt]);

  useEffect(() => {
    if (!expiresAt || isPaused) return;

    const tick = () => {
      const next = computeSecondsLeft(expiresAt);
      setRemainingSeconds(next);
      if (next <= 0 && !notifiedZeroRef.current) {
        notifiedZeroRef.current = true;
        onReachedZeroRef.current?.();
      }
    };

    tick();
    const timerId = window.setInterval(tick, 1000);
    return () => window.clearInterval(timerId);
  }, [expiresAt, isPaused]);

  return {
    remainingSeconds,
    formatted: formatCountdownSeconds(remainingSeconds),
    isExpired: Boolean(expiresAt) && remainingSeconds <= 0,
  };
}
