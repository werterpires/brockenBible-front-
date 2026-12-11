import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { BaseComponent } from './base.component';
import { ThemeService } from '../../../core/services/theme.service';

describe('BaseComponent', () => {
  let component: BaseComponent;
  let fixture: ComponentFixture<BaseComponent>;
  let mockThemeService: {
    theme: jasmine.Spy;
    isDarkMode: jasmine.Spy;
    toggleTheme: jasmine.Spy;
    setTheme: jasmine.Spy;
  };
  let isDarkModeSignal: ReturnType<typeof signal<boolean>>;

  beforeEach(async () => {
    isDarkModeSignal = signal(true);
    mockThemeService = {
      theme: jasmine.createSpy('theme').and.returnValue('dark'),
      isDarkMode: jasmine.createSpy('isDarkMode').and.callFake(() => isDarkModeSignal()),
      toggleTheme: jasmine.createSpy('toggleTheme').and.callFake(() => {
        isDarkModeSignal.update((val) => !val);
      }),
      setTheme: jasmine.createSpy('setTheme'),
    };

    await TestBed.configureTestingModule({
      imports: [BaseComponent],
      providers: [
        provideRouter([]),
        { provide: ThemeService, useValue: mockThemeService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the logo and branding title BrokenBible', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('BrokenBible');
    expect(compiled.textContent).toContain('v0.1-alpha');
    expect(compiled.textContent).toContain('Workspace Exegético & Linguístico');
  });

  it('should render navigation links for Leitura, Estudo, Livros, Versões and Temas', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(component.menuButtons.length).toBe(5);
    expect(compiled.textContent).toContain('Leitura');
    expect(compiled.textContent).toContain('Estudo');
    expect(compiled.textContent).toContain('Livros');
    expect(compiled.textContent).toContain('Versões');
    expect(compiled.textContent).toContain('Temas');
  });

  it('should toggle mobile menu open and closed', () => {
    expect(component.isMobileMenuOpen()).toBeFalse();

    component.toggleMobileMenu();
    expect(component.isMobileMenuOpen()).toBeTrue();

    component.toggleMobileMenu();
    expect(component.isMobileMenuOpen()).toBeFalse();
  });

  it('should close mobile menu on closeMobileMenu call', () => {
    component.toggleMobileMenu();
    expect(component.isMobileMenuOpen()).toBeTrue();

    component.closeMobileMenu();
    expect(component.isMobileMenuOpen()).toBeFalse();
  });

  it('should delegate toggleTheme to ThemeService', () => {
    component.toggleTheme();
    expect(mockThemeService.toggleTheme).toHaveBeenCalledTimes(1);
  });

  it('should reflect dark mode from ThemeService', () => {
    expect(component.isDarkMode()).toBeTrue();
    component.toggleTheme();
    expect(component.isDarkMode()).toBeFalse();
  });

  it('should display the current year in footer', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain(new Date().getFullYear().toString());
  });

  it('should correctly identify active menu item based on current route', () => {
    const router = TestBed.inject(Router);
    const leituraItem = component.menuButtons[0];
    const estudoItem = component.menuButtons[1];
    const livrosItem = component.menuButtons[2];
    const versoesItem = component.menuButtons[3];
    const themesItem = component.menuButtons[4];

    // Simulating root URL '/'
    spyOnProperty(router, 'url', 'get').and.returnValue('/');
    expect(component.isItemActive(leituraItem)).toBeTrue();
    expect(component.isItemActive(livrosItem)).toBeFalse();

    // Simulating '/reader'
    (Object.getOwnPropertyDescriptor(router, 'url')?.get as jasmine.Spy).and.returnValue('/reader');
    expect(component.isItemActive(leituraItem)).toBeTrue();
    expect(component.isItemActive(livrosItem)).toBeFalse();

    // Simulating '/estudo'
    (Object.getOwnPropertyDescriptor(router, 'url')?.get as jasmine.Spy).and.returnValue('/estudo');
    expect(component.isItemActive(leituraItem)).toBeFalse();
    expect(component.isItemActive(estudoItem)).toBeTrue();

    // Simulating '/leitura'
    (Object.getOwnPropertyDescriptor(router, 'url')?.get as jasmine.Spy).and.returnValue('/leitura');
    expect(component.isItemActive(leituraItem)).toBeTrue();

    // Simulating '/livros'
    (Object.getOwnPropertyDescriptor(router, 'url')?.get as jasmine.Spy).and.returnValue('/livros');
    expect(component.isItemActive(leituraItem)).toBeFalse();
    expect(component.isItemActive(livrosItem)).toBeTrue();
    expect(component.isItemActive(versoesItem)).toBeFalse();

    // Simulating '/versoes'
    (Object.getOwnPropertyDescriptor(router, 'url')?.get as jasmine.Spy).and.returnValue('/versoes');
    expect(component.isItemActive(versoesItem)).toBeTrue();

    // Simulating '/themes'
    (Object.getOwnPropertyDescriptor(router, 'url')?.get as jasmine.Spy).and.returnValue('/themes');
    expect(component.isItemActive(themesItem)).toBeTrue();
  });
});
