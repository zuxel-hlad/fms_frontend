import { type JSX, type ReactNode, useDeferredValue, ViewTransition } from 'react';
import { useOutlet } from 'react-router';

export function TransitionLayout(): JSX.Element {
  const page = useDeferredValue<ReactNode>(useOutlet());

  return <ViewTransition>{page}</ViewTransition>;
}
