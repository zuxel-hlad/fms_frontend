import { act, renderHook, type RenderHookResult } from '@testing-library/react';

import { useDelayedText } from '@/shared/kit/filter-field/use-delayed-text';

const onApply = vi.fn<(text: string) => void>();

const renderText = (): RenderHookResult<ReturnType<typeof useDelayedText>, { value: string }> =>
  renderHook(({ value }) => useDelayedText(value, onApply), { initialProps: { value: '' } });

const wait = (ms: number): void => act(() => void vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
  onApply.mockClear();
});

afterEach(() => {
  vi.useRealTimers();
});

test('applies the text once, after a pause in typing', () => {
  const { result } = renderText();

  act(() => result.current.setText('a'));
  wait(200);
  act(() => result.current.setText('an'));
  wait(299);
  expect(onApply).not.toHaveBeenCalled();
  wait(1);

  expect(onApply).toHaveBeenCalledExactlyOnceWith('an');
});

test('keeps what is typed while the applied text arrives', () => {
  const { result, rerender } = renderText();
  act(() => result.current.setText('an'));
  wait(300);

  act(() => result.current.setText('ann'));
  rerender({ value: 'an' });

  expect(result.current.text).toBe('ann');
});

test('follows a value changed from outside', () => {
  const { result, rerender } = renderText();
  act(() => result.current.setText('an'));
  wait(300);
  rerender({ value: 'an' });

  rerender({ value: '' });

  expect(result.current.text).toBe('');
  wait(300);
  expect(onApply).toHaveBeenCalledOnce();
});

test('applies nothing after the field is gone', () => {
  const { result, unmount } = renderText();
  act(() => result.current.setText('an'));

  unmount();
  wait(300);

  expect(onApply).not.toHaveBeenCalled();
});
