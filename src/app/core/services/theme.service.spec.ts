import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { ThemeService, THEME_STORAGE_KEY } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;
  let mockDocument: Document;

  beforeEach(() => {
    localStorage.clear();
    mockDocument = document;
    mockDocument.documentElement.classList.remove('dark');

    // Default matchMedia to not match light so default is dark
    spyOn(window, 'matchMedia').and.returnValue({
      matches: false,
      media: '(prefers-color-scheme: light)',
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    } as unknown as MediaQueryList);

    TestBed.configureTestingModule({
      providers: [
        ThemeService,
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: DOCUMENT, useValue: mockDocument },
      ],
    });

    service = TestBed.inject(ThemeService);
  });

  afterEach(() => {
    service.cleanupListeners();
    localStorage.clear();
    mockDocument.documentElement.classList.remove('dark');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with default dark theme when no stored preference', () => {
    expect(service.theme()).toBe('dark');
    expect(service.isDarkMode()).toBeTrue();
    expect(mockDocument.documentElement.classList.contains('dark')).toBeTrue();
  });

  it('should initialize with light theme if prefers-color-scheme is light and no stored preference', () => {
    service.cleanupListeners();
    TestBed.resetTestingModule();

    (window.matchMedia as jasmine.Spy).and.returnValue({
      matches: true,
      media: '(prefers-color-scheme: light)',
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    } as unknown as MediaQueryList);

    TestBed.configureTestingModule({
      providers: [
        ThemeService,
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: DOCUMENT, useValue: mockDocument },
      ],
    });

    const lightService = TestBed.inject(ThemeService);
    expect(lightService.theme()).toBe('light');
    expect(lightService.isDarkMode()).toBeFalse();
    expect(mockDocument.documentElement.classList.contains('dark')).toBeFalse();
    lightService.cleanupListeners();
  });

  it('should load saved theme from localStorage on initialization', () => {
    service.cleanupListeners();
    localStorage.setItem(THEME_STORAGE_KEY, 'light');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        ThemeService,
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: DOCUMENT, useValue: mockDocument },
      ],
    });

    const newService = TestBed.inject(ThemeService);
    expect(newService.theme()).toBe('light');
    expect(newService.isDarkMode()).toBeFalse();
    expect(mockDocument.documentElement.classList.contains('dark')).toBeFalse();
    newService.cleanupListeners();
  });

  it('should toggle theme from dark to light and back to dark', () => {
    service.toggleTheme();
    expect(service.theme()).toBe('light');
    expect(service.isDarkMode()).toBeFalse();
    expect(mockDocument.documentElement.classList.contains('dark')).toBeFalse();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');

    service.toggleTheme();
    expect(service.theme()).toBe('dark');
    expect(service.isDarkMode()).toBeTrue();
    expect(mockDocument.documentElement.classList.contains('dark')).toBeTrue();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('should set explicit theme', () => {
    service.setTheme('light');
    expect(service.theme()).toBe('light');
    expect(mockDocument.documentElement.classList.contains('dark')).toBeFalse();

    service.setTheme('dark');
    expect(service.theme()).toBe('dark');
    expect(mockDocument.documentElement.classList.contains('dark')).toBeTrue();
  });

  describe('Cross-Browser / Cross-Tab Storage Synchronization', () => {
    it('should synchronize theme to light when receiving storage event for THEME_STORAGE_KEY', () => {
      expect(service.theme()).toBe('dark');

      const storageEvent = new StorageEvent('storage', {
        key: THEME_STORAGE_KEY,
        newValue: 'light',
      });
      window.dispatchEvent(storageEvent);

      expect(service.theme()).toBe('light');
      expect(service.isDarkMode()).toBeFalse();
      expect(mockDocument.documentElement.classList.contains('dark')).toBeFalse();
    });

    it('should synchronize theme to dark when receiving storage event for THEME_STORAGE_KEY', () => {
      service.setTheme('light');
      expect(service.theme()).toBe('light');

      const storageEvent = new StorageEvent('storage', {
        key: THEME_STORAGE_KEY,
        newValue: 'dark',
      });
      window.dispatchEvent(storageEvent);

      expect(service.theme()).toBe('dark');
      expect(service.isDarkMode()).toBeTrue();
      expect(mockDocument.documentElement.classList.contains('dark')).toBeTrue();
    });

    it('should ignore storage events for unrelated keys', () => {
      expect(service.theme()).toBe('dark');

      const storageEvent = new StorageEvent('storage', {
        key: 'other_unrelated_key',
        newValue: 'light',
      });
      window.dispatchEvent(storageEvent);

      expect(service.theme()).toBe('dark');
      expect(service.isDarkMode()).toBeTrue();
    });

    it('should fallback to system preference when storage event newValue is null (cleared)', () => {
      service.setTheme('light');
      expect(service.theme()).toBe('light');

      const storageEvent = new StorageEvent('storage', {
        key: THEME_STORAGE_KEY,
        newValue: null,
      });
      window.dispatchEvent(storageEvent);

      // Default mocked matchMedia returns false for light => falls back to dark
      expect(service.theme()).toBe('dark');
      expect(mockDocument.documentElement.classList.contains('dark')).toBeTrue();
    });
  });

  describe('Global Keyboard Shortcuts', () => {
    it('should toggle theme on Alt+T', () => {
      expect(service.theme()).toBe('dark');

      const event = new KeyboardEvent('keydown', {
        key: 't',
        altKey: true,
        cancelable: true,
        bubbles: true,
      });
      spyOn(event, 'preventDefault').and.callThrough();

      window.dispatchEvent(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(service.theme()).toBe('light');
    });

    it('should toggle theme on Ctrl+Shift+L', () => {
      expect(service.theme()).toBe('dark');

      const event = new KeyboardEvent('keydown', {
        key: 'L',
        ctrlKey: true,
        shiftKey: true,
        cancelable: true,
        bubbles: true,
      });
      spyOn(event, 'preventDefault').and.callThrough();

      window.dispatchEvent(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(service.theme()).toBe('light');
    });

    it('should toggle theme on Meta+Shift+L (Cmd+Shift+L on macOS)', () => {
      expect(service.theme()).toBe('dark');

      const event = new KeyboardEvent('keydown', {
        key: 'l',
        metaKey: true,
        shiftKey: true,
        cancelable: true,
        bubbles: true,
      });
      spyOn(event, 'preventDefault').and.callThrough();

      window.dispatchEvent(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(service.theme()).toBe('light');
    });

    it('should NOT toggle theme when key is pressed inside an input field', () => {
      expect(service.theme()).toBe('dark');

      const input = document.createElement('input');
      document.body.appendChild(input);

      const event = new KeyboardEvent('keydown', {
        key: 't',
        altKey: true,
        bubbles: true,
        cancelable: true,
      });
      spyOn(event, 'preventDefault').and.callThrough();

      input.dispatchEvent(event);

      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(service.theme()).toBe('dark');

      document.body.removeChild(input);
    });

    it('should NOT toggle theme when key is pressed inside a textarea', () => {
      expect(service.theme()).toBe('dark');

      const textarea = document.createElement('textarea');
      document.body.appendChild(textarea);

      const event = new KeyboardEvent('keydown', {
        key: 't',
        altKey: true,
        bubbles: true,
        cancelable: true,
      });
      spyOn(event, 'preventDefault').and.callThrough();

      textarea.dispatchEvent(event);

      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(service.theme()).toBe('dark');

      document.body.removeChild(textarea);
    });

    it('should NOT toggle theme when key is pressed inside a select', () => {
      expect(service.theme()).toBe('dark');

      const select = document.createElement('select');
      document.body.appendChild(select);

      const event = new KeyboardEvent('keydown', {
        key: 't',
        altKey: true,
        bubbles: true,
        cancelable: true,
      });
      spyOn(event, 'preventDefault').and.callThrough();

      select.dispatchEvent(event);

      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(service.theme()).toBe('dark');

      document.body.removeChild(select);
    });

    it('should NOT toggle theme when key is pressed inside a contentEditable element', () => {
      expect(service.theme()).toBe('dark');

      const div = document.createElement('div');
      div.contentEditable = 'true';
      document.body.appendChild(div);

      const event = new KeyboardEvent('keydown', {
        key: 't',
        altKey: true,
        bubbles: true,
        cancelable: true,
      });
      spyOn(event, 'preventDefault').and.callThrough();

      div.dispatchEvent(event);

      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(service.theme()).toBe('dark');

      document.body.removeChild(div);
    });

    it('should NOT toggle theme on unrelated keys', () => {
      expect(service.theme()).toBe('dark');

      const event = new KeyboardEvent('keydown', {
        key: 'a',
        altKey: true,
        bubbles: true,
        cancelable: true,
      });
      window.dispatchEvent(event);

      expect(service.theme()).toBe('dark');
    });

    it('should remove listeners on cleanupListeners', () => {
      service.cleanupListeners();

      const event = new KeyboardEvent('keydown', {
        key: 't',
        altKey: true,
        bubbles: true,
        cancelable: true,
      });
      window.dispatchEvent(event);

      expect(service.theme()).toBe('dark');
    });
  });

  describe('SSR Safety', () => {
    it('should be SSR-safe when running on server platform', () => {
      service.cleanupListeners();
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ThemeService,
          { provide: PLATFORM_ID, useValue: 'server' },
          {
            provide: DOCUMENT,
            useValue: {
              documentElement: null,
              querySelectorAll: () => [],
            },
          },
        ],
      });

      expect(() => {
        const serverService = TestBed.inject(ThemeService);
        serverService.toggleTheme();
        serverService.setTheme('light');
        serverService.cleanupListeners();
      }).not.toThrow();
    });
  });
});
