import { TestBed } from '@angular/core/testing';
import { Location } from '@angular/common';
import { provideRouter, Router } from '@angular/router';
import { routes } from './app.routes';
import { ReaderComponent } from './reader/reader.component';
import { booksComponent } from './books/books.component';
import { VersionsComponent } from './versions/versions.component';
import { ThemesComponent } from './themes/themes.component';
import { StudyComponent } from './study/study.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('App Routes', () => {
  let router: Router;
  let location: Location;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    location = TestBed.inject(Location);
    router.initialNavigation();
  });

  it('should contain full routes configuration', () => {
    expect(routes).toBeDefined();
    expect(routes.length).toBe(8);

    const rootRoute = routes.find((r) => r.path === '');
    expect(rootRoute?.component).toBe(ReaderComponent);

    const readerRoute = routes.find((r) => r.path === 'reader');
    expect(readerRoute?.component).toBe(ReaderComponent);

    const estudoRoute = routes.find((r) => r.path === 'estudo');
    expect(estudoRoute?.component).toBe(StudyComponent);

    const leituraRoute = routes.find((r) => r.path === 'leitura');
    expect(leituraRoute?.redirectTo).toBe('reader');

    const livrosRoute = routes.find((r) => r.path === 'livros');
    expect(livrosRoute?.component).toBe(booksComponent);

    const versoesRoute = routes.find((r) => r.path === 'versoes');
    expect(versoesRoute?.component).toBe(VersionsComponent);

    const themesRoute = routes.find((r) => r.path === 'themes');
    expect(themesRoute?.component).toBe(ThemesComponent);

    const wildcardRoute = routes.find((r) => r.path === '**');
    expect(wildcardRoute?.redirectTo).toBe('');
  });

  it('should navigate to root and resolve to ReaderComponent', async () => {
    await router.navigate(['/']);
    expect(location.path()).toBe('');
  });

  it('should navigate to /reader', async () => {
    await router.navigate(['/reader']);
    expect(location.path()).toBe('/reader');
  });

  it('should navigate to /estudo', async () => {
    await router.navigate(['/estudo']);
    expect(location.path()).toBe('/estudo');
  });

  it('should redirect /leitura to /reader', async () => {
    await router.navigate(['/leitura']);
    expect(location.path()).toBe('/reader');
  });

  it('should navigate to /livros', async () => {
    await router.navigate(['/livros']);
    expect(location.path()).toBe('/livros');
  });

  it('should navigate to /versoes', async () => {
    await router.navigate(['/versoes']);
    expect(location.path()).toBe('/versoes');
  });

  it('should navigate to /themes', async () => {
    await router.navigate(['/themes']);
    expect(location.path()).toBe('/themes');
  });

  it('should redirect unknown wildcard routes to root', async () => {
    await router.navigate(['/rota-inexistente-qualquer']);
    expect(location.path()).toBe('');
  });
});
