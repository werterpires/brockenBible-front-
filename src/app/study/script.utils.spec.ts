import { isHebrewText, relativeWidth } from './script.utils';

describe('script.utils', () => {
  it('should detect Hebrew and not Greek/Latin/empty', () => {
    expect(isHebrewText('בְּרֵאשִׁית')).toBeTrue();
    expect(isHebrewText('Ἐν ἀρχῇ')).toBeFalse();
    expect(isHebrewText('princípio')).toBeFalse();
    expect(isHebrewText('')).toBeFalse();
    expect(isHebrewText(null)).toBeFalse();
    expect(isHebrewText(undefined)).toBeFalse();
  });

  it('should compute relative widths and guard max = 0', () => {
    expect(relativeWidth(10, 10)).toBe(100);
    expect(relativeWidth(5, 10)).toBe(50);
    expect(relativeWidth(0, 10)).toBe(0);
    expect(relativeWidth(5, 0)).toBe(0);
    expect(relativeWidth(0, 0)).toBe(0);
  });
});
