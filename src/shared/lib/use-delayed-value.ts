import { useEffect, useState } from 'react';

const VALUE_DELAY_MS = 300;

interface DelayedValueState {
  delayedValue: string;
}

const startTimer = (update: () => void): (() => void) => {
  const timer = setTimeout(update, VALUE_DELAY_MS);

  return () => clearTimeout(timer);
};

export function useDelayedValue(value: string): DelayedValueState {
  const [delayedValue, setDelayedValue] = useState<string>(value);

  useEffect(() => startTimer(() => setDelayedValue(value)), [value]);

  return { delayedValue };
}
