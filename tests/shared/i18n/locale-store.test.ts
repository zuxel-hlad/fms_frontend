import { useLocaleStore } from '@/shared/i18n';

test.each([
  ['en-US', 'en-US'],
  ['fr-FR', 'uk-UA'],
])('stored locale %s becomes %s', async (stored, expected) => {
  useLocaleStore.setState(useLocaleStore.getInitialState());
  localStorage.setItem('app-locale', JSON.stringify({ state: { locale: stored }, version: 0 }));

  await useLocaleStore.persist.rehydrate();

  expect(useLocaleStore.getState().locale).toBe(expected);
});
