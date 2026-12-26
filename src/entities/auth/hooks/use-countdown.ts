import { type Dispatch, type SetStateAction, useEffect, useState } from 'react';

interface CountdownState {
  secondsLeft: number;
  restart: () => void;
}

const getEndTime = (seconds: number): number => Date.now() + seconds * 1000;

const getSecondsLeft = (endsAt: number): number => Math.max(0, Math.round((endsAt - Date.now()) / 1000));

const startTicking = (endsAt: number, setSecondsLeft: Dispatch<SetStateAction<number>>): (() => void) => {
  const timer = setInterval(() => setSecondsLeft(getSecondsLeft(endsAt)), 1000);

  return () => clearInterval(timer);
};

export function useCountdown(duration: number, initialSeconds: number): CountdownState {
  const [endsAt, setEndsAt] = useState<number>(() => getEndTime(initialSeconds));
  const [secondsLeft, setSecondsLeft] = useState<number>(initialSeconds);

  useEffect(() => startTicking(endsAt, setSecondsLeft), [endsAt]);

  const restart = (): void => {
    setEndsAt(getEndTime(duration));
    setSecondsLeft(duration);
  };

  return { secondsLeft, restart };
}
