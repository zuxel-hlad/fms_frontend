import html from '/index.html?raw';

const script = new DOMParser().parseFromString(html, 'text/html').querySelector('script:not([src])')?.textContent ?? '';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove('dark');
});

test.each([
  ['{"state":{"theme":"dark"}}', false, true],
  ['{"state":{"theme":"light"}}', true, false],
  ['{"state":{"theme":"purple"}}', true, true],
  ['not json', true, true],
  [null, true, true],
  [null, false, false],
])('stored %s with a dark system theme %s gives dark: %s', (stored, systemIsDark, expected) => {
  if (stored) {
    localStorage.setItem('app-theme', stored);
  }

  vi.mocked(window.matchMedia).mockReturnValueOnce({ matches: systemIsDark } as MediaQueryList);

  new Function(script)();

  expect(document.documentElement.classList.contains('dark')).toBe(expected);
  vi.mocked(window.matchMedia).mockReset();
});
