import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Injectable,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';

export type ThemeMode = 'dark' | 'light';
export const THEME_STORAGE_KEY = 'broken_bible_theme';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef, { optional: true });

  private readonly _theme = signal<ThemeMode>('dark');
  readonly theme = this._theme.asReadonly();
  readonly isDarkMode = computed(() => this._theme() === 'dark');

  private storageListener?: (event: StorageEvent) => void;
  private keydownListener?: (event: KeyboardEvent) => void;

  constructor() {
    this.initTheme();
    if (isPlatformBrowser(this.platformId)) {
      this.setupListeners();
    }
  }

  toggleTheme(): void {
    const nextTheme: ThemeMode = this._theme() === 'dark' ? 'light' : 'dark';
    this.setTheme(nextTheme);
  }

  setTheme(theme: ThemeMode): void {
    this._theme.set(theme);
    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch (err) {
        console.warn('Could not persist theme to localStorage', err);
      }
      this.applyClassToDocument(theme);
    }
  }

  /**
   * Sincronização entre abas/janelas via StorageEvent.
   */
  handleStorageEvent(event: StorageEvent): void {
    if (event.key !== THEME_STORAGE_KEY) {
      return;
    }

    if (event.newValue === 'dark' || event.newValue === 'light') {
      this._theme.set(event.newValue);
      this.applyClassToDocument(event.newValue);
    } else if (event.newValue === null) {
      // Valor removido ou limpo: recorrer à preferência do sistema ou fallback 'dark'
      const fallback = this.getSystemPreferenceTheme();
      this._theme.set(fallback);
      this.applyClassToDocument(fallback);
    }
  }

  /**
   * Atalhos de teclado globais para alternância de tema:
   * - Alt + T
   * - Ctrl + Shift + L ou Cmd + Shift + L
   * Ignora quando o foco estiver em elementos editáveis.
   */
  handleKeydownEvent(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (target) {
      const tagName = target.tagName?.toLowerCase();
      if (
        target.isContentEditable ||
        tagName === 'input' ||
        tagName === 'textarea' ||
        tagName === 'select'
      ) {
        return;
      }
    }

    const key = event.key?.toLowerCase();
    const isAltT =
      event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      key === 't';
    const isCtrlShiftL =
      (event.ctrlKey || event.metaKey) &&
      event.shiftKey &&
      key === 'l';

    if (isAltT || isCtrlShiftL) {
      event.preventDefault();
      this.toggleTheme();
    }
  }

  private initTheme(): void {
    if (isPlatformBrowser(this.platformId)) {
      let initialTheme: ThemeMode = 'dark';
      try {
        const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        if (storedTheme === 'dark' || storedTheme === 'light') {
          initialTheme = storedTheme;
        } else {
          initialTheme = this.getSystemPreferenceTheme();
        }
      } catch {
        initialTheme = 'dark';
      }

      this._theme.set(initialTheme);
      this.applyClassToDocument(initialTheme);
    }
  }

  private getSystemPreferenceTheme(): ThemeMode {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark';
    }
    return 'dark';
  }

  private setupListeners(): void {
    if (typeof window === 'undefined') {
      return;
    }

    this.storageListener = (event: StorageEvent) => this.handleStorageEvent(event);
    this.keydownListener = (event: KeyboardEvent) => this.handleKeydownEvent(event);

    window.addEventListener('storage', this.storageListener);
    window.addEventListener('keydown', this.keydownListener);

    if (this.destroyRef) {
      this.destroyRef.onDestroy(() => this.cleanupListeners());
    }
  }

  cleanupListeners(): void {
    if (typeof window === 'undefined') {
      return;
    }
    if (this.storageListener) {
      window.removeEventListener('storage', this.storageListener);
      this.storageListener = undefined;
    }
    if (this.keydownListener) {
      window.removeEventListener('keydown', this.keydownListener);
      this.keydownListener = undefined;
    }
  }

  private applyClassToDocument(theme: ThemeMode): void {
    if (this.document?.documentElement) {
      if (theme === 'dark') {
        this.document.documentElement.classList.add('dark');
      } else {
        this.document.documentElement.classList.remove('dark');
      }
    }
  }
}
