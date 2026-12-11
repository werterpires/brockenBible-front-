import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import { ChaptersComponent } from './chapters.component';
import { ChaptersService } from './chapters.service';
import { Chapter } from './types';
import { Verse } from '../verses/types';

describe('ChaptersComponent', () => {
  let component: ChaptersComponent;
  let fixture: ComponentFixture<ChaptersComponent>;
  let mockChaptersService: jasmine.SpyObj<ChaptersService>;
  let mockAlertsService: jasmine.SpyObj<AlertsService>;
  let mockRouter: jasmine.SpyObj<Router>;

  const mockVerses: Verse[] = [
    {
      verseId: 1,
      verseNumber: 1,
      verseTranslation: 'No princípio, criou Deus os céus e a terra.',
      chapterId: 10,
    },
    {
      verseId: 2,
      verseNumber: 2,
      verseTranslation: 'A terra, porém, estava sem forma e vazia.',
      chapterId: 10,
    },
  ];

  const createMockChapters = (): Chapter[] => [
    {
      chapterId: 10,
      chapterNumber: 1,
      chapterSummary: 'A criação do mundo',
      bookId: 1,
      verses: [],
    },
    {
      chapterId: 20,
      chapterNumber: 2,
      chapterSummary: 'O jardim do Éden',
      bookId: 1,
      verses: [],
    },
    {
      chapterId: 30,
      chapterNumber: 3,
      chapterSummary: 'A queda do homem',
      bookId: 1,
      verses: [],
    },
  ];

  beforeEach(async () => {
    mockChaptersService = jasmine.createSpyObj('ChaptersService', [
      'getVersesByChapterId',
      'createChapter',
    ]);
    mockAlertsService = jasmine.createSpyObj('AlertsService', [
      'success',
      'error',
      'warning',
      'info',
    ]);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    mockChaptersService.getVersesByChapterId.and.returnValue(of(mockVerses));

    await TestBed.configureTestingModule({
      imports: [ChaptersComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ChaptersService, useValue: mockChaptersService },
        { provide: AlertsService, useValue: mockAlertsService },
        { provide: Router, useValue: mockRouter },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ChaptersComponent);
    component = fixture.componentInstance;
    component.bookId = 1;
    component.chapters = createMockChapters();
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('selectChapter & Accordion toggle', () => {
    it('should select an unselected chapter, load its verses, and update states', () => {
      const chapter = component.chapters[0];
      component.selectChapter(chapter);

      expect(mockChaptersService.getVersesByChapterId).toHaveBeenCalledWith(chapter.chapterId);
      expect(chapter.verses).toEqual(mockVerses);
      expect(component.selectedChapter).toBe(chapter);
      expect(component.isLoadingVerses).toBeFalse();
      expect(component.loadingChapterId).toBeNull();
    });

    it('should collapse the chapter if it is already selected (bidirectional toggle)', () => {
      const chapter = component.chapters[0];
      component.selectedChapter = chapter;

      mockChaptersService.getVersesByChapterId.calls.reset();

      component.selectChapter(chapter);

      expect(component.selectedChapter).toBeUndefined();
      expect(mockChaptersService.getVersesByChapterId).not.toHaveBeenCalled();
    });

    it('should handle error when loading verses and show an error toast', () => {
      const chapter = component.chapters[1];
      const errorResponse = new Error('Falha de conexão');
      mockChaptersService.getVersesByChapterId.and.returnValue(
        throwError(() => errorResponse)
      );

      component.selectChapter(chapter);

      expect(component.isLoadingVerses).toBeFalse();
      expect(component.loadingChapterId).toBeNull();
      expect(mockAlertsService.error).toHaveBeenCalledWith(
        'Erro ao carregar versículos',
        'Falha de conexão'
      );
    });
  });

  describe('openInReader', () => {
    it('should navigate to /reader with bookId and chapterId query params and stop event propagation', () => {
      const chapter = component.chapters[0];
      const fakeEvent = jasmine.createSpyObj('Event', ['stopPropagation']);

      component.openInReader(chapter, fakeEvent);

      expect(fakeEvent.stopPropagation).toHaveBeenCalled();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/reader'], {
        queryParams: {
          bookId: 1,
          chapterId: chapter.chapterId,
        },
      });
    });

    it('should navigate safely even when event is not provided', () => {
      const chapter = component.chapters[1];

      component.openInReader(chapter);

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/reader'], {
        queryParams: {
          bookId: 1,
          chapterId: chapter.chapterId,
        },
      });
    });
  });

  describe('Modal management', () => {
    it('openCreateModal should set creating to true and reset form data', () => {
      component.createChapterData.chapterNumber = 99;
      component.openCreateModal();

      expect(component.creating).toBeTrue();
      expect(component.createChapterData.chapterNumber).toBe(0);
      expect(component.createChapterData.chapterSummary).toBe('');
    });

    it('closeCreateModal should set creating to false, isSubmitting to false, and reset form data', () => {
      component.creating = true;
      component.isSubmitting = true;
      component.createChapterData.chapterNumber = 5;

      component.closeCreateModal();

      expect(component.creating).toBeFalse();
      expect(component.isSubmitting).toBeFalse();
      expect(component.createChapterData.chapterNumber).toBe(0);
    });
  });

  describe('createChapter', () => {
    it('should successfully create chapter, insert it in order, reset form, and show success toast', () => {
      const newChapter: Chapter = {
        chapterId: 25,
        chapterNumber: 4,
        chapterSummary: 'A descendência de Adão',
        bookId: 1,
        verses: [],
      };

      mockChaptersService.createChapter.and.returnValue(of(newChapter));

      component.createChapterData = {
        chapterNumber: 4,
        chapterSummary: 'A descendência de Adão',
        bookId: 0,
      };
      component.creating = true;

      component.createChapter();

      expect(mockChaptersService.createChapter).toHaveBeenCalledWith({
        chapterNumber: 4,
        chapterSummary: 'A descendência de Adão',
        bookId: 1,
      });

      expect(component.chapters.some((c) => c.chapterId === 25)).toBeTrue();
      expect(component.creating).toBeFalse();
      expect(component.isSubmitting).toBeFalse();
      expect(mockAlertsService.success).toHaveBeenCalledWith(
        'Capítulo criado',
        'Capítulo 4 cadastrado com sucesso.'
      );
    });

    it('should handle creation error, reset isSubmitting, and show error toast', () => {
      mockChaptersService.createChapter.and.returnValue(
        throwError(() => new Error('Número de capítulo já existe'))
      );

      component.createChapterData = {
        chapterNumber: 1,
        chapterSummary: 'Resumo duplicado',
        bookId: 1,
      };

      component.createChapter();

      expect(component.isSubmitting).toBeFalse();
      expect(mockAlertsService.error).toHaveBeenCalledWith(
        'Erro ao cadastrar capítulo',
        'Número de capítulo já existe'
      );
    });

    it('should not submit if isSubmitting is already true', () => {
      component.isSubmitting = true;
      component.createChapter();

      expect(mockChaptersService.createChapter).not.toHaveBeenCalled();
    });
  });

  describe('Template & UI rendering', () => {
    it('should render chapter cards with position badges and summaries', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;

      const badges = compiled.querySelectorAll('.font-mono.font-bold');
      expect(badges.length).toBeGreaterThanOrEqual(3);
      expect(badges[0].textContent).toContain('# Cap. 1');

      const summaries = compiled.querySelectorAll('.font-serif');
      expect(summaries[0].textContent).toContain('A criação do mundo');
    });

    it('should toggle selection when clicking chapter row', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      const chapterRows = compiled.querySelectorAll('[role="button"]');

      expect(chapterRows.length).toBeGreaterThan(0);
      const firstRow = chapterRows[0] as HTMLElement;
      firstRow.click();
      fixture.detectChanges();

      expect(component.selectedChapter?.chapterId).toBe(10);

      // Click again to collapse
      firstRow.click();
      fixture.detectChanges();

      expect(component.selectedChapter).toBeUndefined();
    });

    it('should toggle selection when pressing Enter or Space on chapter row', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      const firstRow = compiled.querySelector('[role="button"]') as HTMLElement;

      // Press Enter to expand
      firstRow.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
      );
      fixture.detectChanges();
      expect(component.selectedChapter?.chapterId).toBe(10);

      // Press Space to collapse
      firstRow.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: ' ',
          code: 'Space',
          bubbles: true,
        })
      );
      fixture.detectChanges();
      expect(component.selectedChapter).toBeUndefined();
    });

    it('should have correct ARIA accessibility attributes on chapter headers', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      const firstRow = compiled.querySelector('[role="button"]') as HTMLElement;

      expect(firstRow.getAttribute('role')).toBe('button');
      expect(firstRow.getAttribute('tabindex')).toBe('0');
      expect(firstRow.getAttribute('aria-expanded')).toBe('false');
      expect(firstRow.getAttribute('aria-controls')).toBe('chapter-content-10');
      expect(firstRow.getAttribute('aria-label')).toContain(
        'Alternar visualização do capítulo 1'
      );

      firstRow.click();
      fixture.detectChanges();
      expect(firstRow.getAttribute('aria-expanded')).toBe('true');
    });

    it('should show loading spinner when verses are being loaded', () => {
      component.selectedChapter = component.chapters[0];
      component.isLoadingVerses = true;
      component.loadingChapterId = 10;
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const spinner = compiled.querySelector('.animate-spin');
      expect(spinner).toBeTruthy();
      expect(compiled.textContent).toContain('Carregando versículos e aparato exegético...');
    });

    it('should show empty state message and button when no chapters exist', () => {
      component.chapters = [];
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Nenhum capítulo cadastrado para este livro ainda.');
      expect(compiled.textContent).toContain('Cadastrar Primeiro Capítulo');
    });
  });
});
