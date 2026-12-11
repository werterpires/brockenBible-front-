import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ThemesComponent } from './themes.component';
import { Theme } from './types';

describe('ThemesComponent', () => {
  let component: ThemesComponent;
  let fixture: ComponentFixture<ThemesComponent>;

  const mockThemes: Theme[] = [
    {
      themeId: 1,
      themeText: 'Cristologia & Encarnação',
      themeDescription: 'Estudo sobre a natureza divina e humana de Cristo.',
    },
    {
      themeId: 2,
      themeText: 'Soteriologia',
      themeDescription: 'Doutrina da salvação pela graça mediante a fé.',
    },
    {
      themeId: 3,
      themeText: 'Pneumatologia',
      themeDescription: 'Doutrina e ministério do Espírito Santo.',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThemesComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ThemesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate total and filtered counters', () => {
    component.themes = [...mockThemes];
    expect(component.totalThemesCount).toBe(3);
    expect(component.filteredCount).toBe(3);
  });

  it('should filter themes by text or description', () => {
    component.themes = [...mockThemes];
    component.searchQuery = 'Cristo';
    expect(component.filteredThemes.length).toBe(1);
    expect(component.filteredThemes[0].themeText).toBe('Cristologia & Encarnação');

    component.searchQuery = 'graça';
    expect(component.filteredThemes.length).toBe(1);
    expect(component.filteredThemes[0].themeText).toBe('Soteriologia');

    component.clearSearch();
    expect(component.filteredThemes.length).toBe(3);
  });

  it('should handle open and close create modal', () => {
    component.openCreateModal();
    expect(component.creating).toBeTrue();

    component.closeCreateModal();
    expect(component.creating).toBeFalse();
  });

  it('should handle confirmation for deleting a theme', () => {
    component.themes = [...mockThemes];
    component.confirmDeleteTheme(mockThemes[0]);
    expect(component.themeToDelete).toBe(mockThemes[0]);

    component.cancelDeleteTheme();
    expect(component.themeToDelete).toBeNull();
  });
});
