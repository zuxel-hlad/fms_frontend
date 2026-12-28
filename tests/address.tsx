import type { JSX } from 'react';
import { useLocation } from 'react-router';

export function Address(): JSX.Element {
  const { search } = useLocation();

  return <output>{search}</output>;
}
