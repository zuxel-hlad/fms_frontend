import { act, renderHook } from '@testing-library/react';

import { useDelayedValue } from '@/shared/lib/use-delayed-value';

test('follows the value only after a pause', () => {
  vi.useFakeTimers();
  const { result, rerender } = renderHook(({ value }) => useDelayedValue(value), { initialProps: { value: 'a' } });

  rerender({ value: 'ab' });
  act(() => vi.advanceTimersByTime(299));
  expect(result.current.delayedValue).toBe('a');

  act(() => vi.advanceTimersByTime(1));
  expect(result.current.delayedValue).toBe('ab');
  vi.useRealTimers();
});
