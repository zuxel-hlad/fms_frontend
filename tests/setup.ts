window.matchMedia = vi.fn<typeof window.matchMedia>().mockReturnValue({ matches: false } as MediaQueryList);
