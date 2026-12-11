import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { OriginalOnVerse } from '../originals-on-verses/types';
import { PropositionOnVerse } from '../propositions-on-verses/types';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import { VerseOnVersion } from '../verses-on-versions/types';
import { Verse } from './types';
import { VersesComponent } from './verses.component';
import { VersesService } from './verses.service';

describe('VersesComponent', () => {
  let component: VersesComponent;
  let fixture: ComponentFixture<VersesComponent>;
  let mockVersesService: jasmine.SpyObj<VersesService>;
  let mockAlertsService: jasmine.SpyObj<AlertsService>;

  const mockVerseOnVersions: VerseOnVersion[] = [
    {
      verseOnVersionId: 1,
      verseId: 1,
      versionId: 1,
      verseText: 'No princípio criou Deus os céus e a terra.',
    },
  ];

  const mockPropositionsOnVerse: PropositionOnVerse[] = [
    {
      verseId: 1,
      propositionId: 101,
      proposition: {
        propositionId: 101,
        propositionText: 'Deus criou os céus e a terra no princípio.',
        verseId: 1,
      },
    },
  ];

  const mockOriginalsOnVerse: OriginalOnVerse[] = [
    {
      originalId: 201,
      verseId: 1,
      wordPosition: 1,
      apparatus: 'BHS ms. var.',
      original: {
        originalId: 201,
        originalName: 'בְּרֵאשִׁית',
        originalMeaning: 'no princípio',
        rootId: 1,
      },
    },
  ];

  const createMockVerses = (): Verse[] => [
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

  beforeEach(async () => {
    mockVersesService = jasmine.createSpyObj('VersesService', [
      'getVersesOnVersionsByVerseId',
      'getPropositionsOnVersesByVerseId',
      'getOriginalsOnVerseByVerseId',
      'createVerse',
    ]);
    mockAlertsService = jasmine.createSpyObj('AlertsService', [
      'success',
      'error',
      'warning',
      'info',
    ]);

    mockVersesService.getVersesOnVersionsByVerseId.and.returnValue(
      of(mockVerseOnVersions)
    );
    mockVersesService.getPropositionsOnVersesByVerseId.and.returnValue(
      of(mockPropositionsOnVerse)
    );
    mockVersesService.getOriginalsOnVerseByVerseId.and.returnValue(
      of(mockOriginalsOnVerse)
    );

    await TestBed.configureTestingModule({
      imports: [VersesComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: VersesService, useValue: mockVersesService },
        { provide: AlertsService, useValue: mockAlertsService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(VersesComponent);
    component = fixture.componentInstance;
    component.chapterId = 10;
    component.verses = createMockVerses();
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default states', () => {
    expect(component.selectedVerse).toBeUndefined();
    expect(component.creating).toBeFalse();
    expect(component.isSubmitting).toBeFalse();
    expect(component.isLoadingDetails).toBeFalse();
    expect(component.loadingVerseId).toBeNull();
    expect(component.activeTab).toBe('versions');
  });

  describe('selectVerse & Accordion bidirectional toggle', () => {
    it('should select an unselected verse, fetch all exegetical details via forkJoin, and update states', () => {
      const verse = component.verses[0];
      component.selectVerse(verse);

      expect(
        mockVersesService.getVersesOnVersionsByVerseId
      ).toHaveBeenCalledWith(verse.verseId);
      expect(
        mockVersesService.getPropositionsOnVersesByVerseId
      ).toHaveBeenCalledWith(verse.verseId);
      expect(
        mockVersesService.getOriginalsOnVerseByVerseId
      ).toHaveBeenCalledWith(verse.verseId);

      expect(verse.verseOnVersions).toEqual(mockVerseOnVersions);
      expect(verse.propositionsOnVerse).toEqual(mockPropositionsOnVerse);
      expect(verse.originalsOnVerse).toEqual(mockOriginalsOnVerse);

      expect(component.selectedVerse).toBe(verse);
      expect(component.isLoadingDetails).toBeFalse();
      expect(component.loadingVerseId).toBeNull();
    });

    it('should collapse the verse if already selected (bidirectional toggle)', () => {
      const verse = component.verses[0];
      component.selectedVerse = verse;

      mockVersesService.getVersesOnVersionsByVerseId.calls.reset();
      mockVersesService.getPropositionsOnVersesByVerseId.calls.reset();
      mockVersesService.getOriginalsOnVerseByVerseId.calls.reset();

      component.selectVerse(verse);

      expect(component.selectedVerse).toBeUndefined();
      expect(component.isLoadingDetails).toBeFalse();
      expect(component.loadingVerseId).toBeNull();
      expect(
        mockVersesService.getVersesOnVersionsByVerseId
      ).not.toHaveBeenCalled();
    });

    it('should handle error when fetching exegetical details and display an error toast', () => {
      const verse = component.verses[1];
      mockVersesService.getVersesOnVersionsByVerseId.and.returnValue(
        throwError(() => new Error('Falha no banco'))
      );

      component.selectVerse(verse);

      expect(component.isLoadingDetails).toBeFalse();
      expect(component.loadingVerseId).toBeNull();
      expect(mockAlertsService.error).toHaveBeenCalledWith(
        'Erro ao carregar aparato do versículo',
        'Falha no banco'
      );
    });
  });

  describe('setTab & Tab navigation', () => {
    it('should switch active tab correctly', () => {
      expect(component.activeTab).toBe('versions');

      component.setTab('propositions');
      expect(component.activeTab).toBe('propositions');

      component.setTab('originals');
      expect(component.activeTab).toBe('originals');

      component.setTab('versions');
      expect(component.activeTab).toBe('versions');
    });
  });

  describe('Modal management', () => {
    it('openCreateModal should set creating to true and reset form data', () => {
      component.createVerseData.verseNumber = 42;
      component.openCreateModal();

      expect(component.creating).toBeTrue();
      expect(component.createVerseData.verseNumber).toBe(0);
      expect(component.createVerseData.verseTranslation).toBe('');
    });

    it('closeCreateModal should set creating to false, isSubmitting to false, and reset form data', () => {
      component.creating = true;
      component.isSubmitting = true;
      component.createVerseData.verseNumber = 99;

      component.closeCreateModal();

      expect(component.creating).toBeFalse();
      expect(component.isSubmitting).toBeFalse();
      expect(component.createVerseData.verseNumber).toBe(0);
    });
  });

  describe('createVerse', () => {
    it('should successfully create verse, insert it in canonical order, reset form, and display success toast', () => {
      const newVerse: Verse = {
        verseId: 3,
        verseNumber: 3,
        verseTranslation: 'E disse Deus: Haja luz; e houve luz.',
        chapterId: 10,
      };

      mockVersesService.createVerse.and.returnValue(of(newVerse));

      component.createVerseData = {
        chapterId: 0,
        verseNumber: 3,
        verseTranslation: 'E disse Deus: Haja luz; e houve luz.',
      };
      component.creating = true;

      component.createVerse();

      expect(mockVersesService.createVerse).toHaveBeenCalledWith({
        chapterId: 10,
        verseNumber: 3,
        verseTranslation: 'E disse Deus: Haja luz; e houve luz.',
      });

      expect(component.verses.some((v) => v.verseId === 3)).toBeTrue();
      expect(component.creating).toBeFalse();
      expect(component.isSubmitting).toBeFalse();
      expect(mockAlertsService.success).toHaveBeenCalledWith(
        'Versículo cadastrado',
        'Versículo 3 cadastrado com sucesso.'
      );
    });

    it('should insert earlier verse numbers at the correct position in the array', () => {
      component.verses = [
        {
          verseId: 10,
          verseNumber: 5,
          verseTranslation: 'Verso 5',
          chapterId: 10,
        },
      ];

      const earlierVerse: Verse = {
        verseId: 9,
        verseNumber: 2,
        verseTranslation: 'Verso 2',
        chapterId: 10,
      };

      mockVersesService.createVerse.and.returnValue(of(earlierVerse));

      component.createVerseData = {
        chapterId: 10,
        verseNumber: 2,
        verseTranslation: 'Verso 2',
      };

      component.createVerse();

      expect(component.verses[0].verseNumber).toBe(2);
      expect(component.verses[1].verseNumber).toBe(5);
    });

    it('should handle creation error, reset isSubmitting, and show error toast', () => {
      mockVersesService.createVerse.and.returnValue(
        throwError(() => new Error('Número de versículo duplicado'))
      );

      component.createVerseData = {
        chapterId: 10,
        verseNumber: 1,
        verseTranslation: 'Tentativa duplicada',
      };

      component.createVerse();

      expect(component.isSubmitting).toBeFalse();
      expect(mockAlertsService.error).toHaveBeenCalledWith(
        'Erro ao cadastrar versículo',
        'Número de versículo duplicado'
      );
    });

    it('should not submit if isSubmitting is already true', () => {
      component.isSubmitting = true;
      component.createVerse();

      expect(mockVersesService.createVerse).not.toHaveBeenCalled();
    });
  });

  describe('Template & UI rendering', () => {
    it('should render verse badges and translation preview with Academic Dark typography', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;

      const badges = compiled.querySelectorAll('.font-mono.font-bold');
      expect(badges.length).toBeGreaterThanOrEqual(2);
      expect(badges[0].textContent).toContain('v. 1');

      const scriptures = compiled.querySelectorAll('.font-serif');
      expect(scriptures[0].textContent).toContain(
        'No princípio, criou Deus os céus e a terra.'
      );
    });

    it('should toggle selection when clicking verse row', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      const verseRows = compiled.querySelectorAll('[role="button"]');

      expect(verseRows.length).toBeGreaterThan(0);
      const firstRow = verseRows[0] as HTMLElement;

      firstRow.click();
      fixture.detectChanges();

      expect(component.selectedVerse?.verseId).toBe(1);

      // Click again to collapse
      firstRow.click();
      fixture.detectChanges();

      expect(component.selectedVerse).toBeUndefined();
    });

    it('should toggle selection when pressing Enter or Space on verse row', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      const firstRow = compiled.querySelector('[role="button"]') as HTMLElement;

      // Press Enter to expand
      firstRow.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
      );
      fixture.detectChanges();
      expect(component.selectedVerse?.verseId).toBe(1);

      // Press Space to collapse
      firstRow.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: ' ',
          code: 'Space',
          bubbles: true,
        })
      );
      fixture.detectChanges();
      expect(component.selectedVerse).toBeUndefined();
    });

    it('should have correct ARIA accessibility attributes on verse headers and tabs', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      const firstRow = compiled.querySelector('[role="button"]') as HTMLElement;

      expect(firstRow.getAttribute('role')).toBe('button');
      expect(firstRow.getAttribute('tabindex')).toBe('0');
      expect(firstRow.getAttribute('aria-expanded')).toBe('false');
      expect(firstRow.getAttribute('aria-controls')).toBe('verse-content-1');
      expect(firstRow.getAttribute('aria-label')).toContain(
        'Alternar visualização do versículo 1'
      );

      firstRow.click();
      fixture.detectChanges();
      expect(firstRow.getAttribute('aria-expanded')).toBe('true');

      const tabs = compiled.querySelectorAll('[role="tab"]');
      expect(tabs.length).toBe(3);
      expect(tabs[0].getAttribute('aria-selected')).toBe('true');
      expect(tabs[0].getAttribute('aria-controls')).toBe('tabpanel-versions-1');
      expect(tabs[1].getAttribute('aria-selected')).toBe('false');
    });

    it('should support arrow key navigation on segmented tabs', () => {
      component.selectedVerse = component.verses[0];
      component.isLoadingDetails = false;
      component.loadingVerseId = null;
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const tabs = compiled.querySelectorAll(
        '[role="tab"]'
      ) as NodeListOf<HTMLButtonElement>;

      // ArrowRight from versions to propositions
      tabs[0].dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
      );
      fixture.detectChanges();
      expect(component.activeTab).toBe('propositions');

      // ArrowRight from propositions to originals
      tabs[1].dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })
      );
      fixture.detectChanges();
      expect(component.activeTab).toBe('originals');

      // ArrowLeft from originals to propositions
      tabs[2].dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })
      );
      fixture.detectChanges();
      expect(component.activeTab).toBe('propositions');
    });

    it('should show loading spinner when verse details are being fetched', () => {
      component.selectedVerse = component.verses[0];
      component.isLoadingDetails = true;
      component.loadingVerseId = 1;
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const spinner = compiled.querySelector('.animate-spin');
      expect(spinner).toBeTruthy();
      expect(compiled.textContent).toContain(
        'Carregando versões, proposições e aparato original...'
      );
    });

    it('should render segmented tabs when a verse is selected and not loading', () => {
      component.selectedVerse = component.verses[0];
      component.isLoadingDetails = false;
      component.loadingVerseId = null;
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const tabs = compiled.querySelectorAll('[role="tab"]');
      expect(tabs.length).toBe(3);
      expect(tabs[0].textContent).toContain('Versões Textuais');
      expect(tabs[1].textContent).toContain('Proposições & Temas');
      expect(tabs[2].textContent).toContain('Originais & Morfologia');
    });

    it('should switch active tab when clicking tab buttons in DOM', () => {
      component.selectedVerse = component.verses[0];
      component.isLoadingDetails = false;
      component.loadingVerseId = null;
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const tabs = compiled.querySelectorAll(
        '[role="tab"]'
      ) as NodeListOf<HTMLButtonElement>;

      tabs[1].click();
      fixture.detectChanges();
      expect(component.activeTab).toBe('propositions');

      tabs[2].click();
      fixture.detectChanges();
      expect(component.activeTab).toBe('originals');
    });

    it('should show empty state message and button when no verses exist', () => {
      component.verses = [];
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain(
        'Nenhum versículo cadastrado para este capítulo ainda.'
      );
      expect(compiled.textContent).toContain('Cadastrar Primeiro Versículo');
    });
  });
});
