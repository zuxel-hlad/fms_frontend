import { useEffect, useEffectEvent, useState } from 'react';

const APPLY_DELAY_MS = 300;

interface DelayedTextState {
  text: string;
  setText: (text: string) => void;
  applyText: () => void;
  clearText: () => void;
}

const startApplyTimer = (apply: () => void): (() => void) => {
  const timer = setTimeout(apply, APPLY_DELAY_MS);

  return () => clearTimeout(timer);
};

export function useDelayedText(value: string, onApply: (text: string) => void): DelayedTextState {
  const [text, setText] = useState<string>(value);
  const [appliedText, setAppliedText] = useState<string>(value);
  const [lastValue, setLastValue] = useState<string>(value);

  const isValueChanged = value !== lastValue;
  const isChangedFromOutside = isValueChanged && value !== appliedText;

  if (isValueChanged) {
    setLastValue(value);
  }

  if (isChangedFromOutside) {
    setText(value);
    setAppliedText(value);
  }

  const applyNewText = (newText: string): void => {
    if (newText !== appliedText) {
      setAppliedText(newText);
      onApply(newText);
    }
  };

  const applyText = (): void => applyNewText(text);

  const clearText = (): void => {
    setText('');
    applyNewText('');
  };

  const applyLatestText = useEffectEvent(applyText);

  useEffect(() => startApplyTimer(() => applyLatestText()), [text]);

  return { text, setText, applyText, clearText };
}
