import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { BooksService } from '../books/books.service';
import { Book } from '../books/types';
import { ChaptersService } from '../chapters/chapters.service';
import { Chapter } from '../chapters/types';
import { MorphologicalAnalysisOnOriginalsService } from '../morphological-analysis-on-originals/morphological-analysis-on-originals.service';
import { PropositionsOnVersesService } from '../propositions-on-verses/propositions-on-verses.service';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import { VersesService } from '../verses/verses.service';
import { Verse, Version } from '../verses/types';
import { VersionsService } from '../versions/versions.service';
import { ReaderComponent } from './reader.component';
import { ReaderVerse, ReaderWordToken } from './reader.types';

describe('ReaderComponent', () => {
  let component: ReaderComponent;
  let fixture: ComponentFixture<ReaderComponent>;

  const mockBooks: Book[] = [
    {
      bookId: 1,
      bookAbbr: 'Gn',
      bookCompleteName: 'Gênesis',
      bookReducedName: 'Gênesis',
      testament: 'Antigo',
      bookPosition: 1,
    },
    {
      bookId: 2,
      bookAbbr: 'Ap',
      bookCompleteName: 'Apocalipse',
      bookReducedName: 'Apocalipse',
      testament: 'Novo',
      bookPosition: 66,
    },
  ];

  const mockChapters: Chapter[] = [
    {
      chapterId: 10,
      chapterNumber: 1,
      chapterSummary: 'A criação do mundo',
      bookId: 1,
      verses: [],
    },
    {
      chapterId: 11,
      chapterNumber: 2,
      chapterSummary: 'A criação do homem',
      bookId: 1,
      verses: [],
    },
  ];

  const mockVerses: Verse[] = [
    {
      verseId: 101,
      chapterId: 10,
      verseNumber: 1,
      verseTranslation: 'No princípio, criou Deus os céus e a terra.',
    },
    {
      verseId: 102,
      chapterId: 10,
      verseNumber: 2,
      verseTranslation: 'A terra, porém, estava sem forma e vazia.',
    },
  ];

  const mockVersions: Version[] = [
    {
      versionId: 1,
      versionAbbr: 'AAE',
      versionName: 'Almeida Revista e Atualizada',
    },
    {
      versionId: 2,
      versionAbbr: 'NVI',
      versionName: 'Nova Versão Internacional',
    },
  ];

  let mockBooksService: jasmine.SpyObj<BooksService>;
  let mockChaptersService: jasmine.SpyObj<ChaptersService>;
  let mockVersesService: jasmine.SpyObj<VersesService>;
  let mockVersionsService: jasmine.SpyObj<VersionsService>;
  let mockAlertsService: jasmine.SpyObj<AlertsService>;
  let mockMorphService: jasmine.SpyObj<MorphologicalAnalysisOnOriginalsService>;
  let mockPropositionsService: jasmine.SpyObj<PropositionsOnVersesService>;

  beforeEach(async () => {
    mockBooksService = jasmine.createSpyObj('BooksService', ['getBooks']);
    mockChaptersService = jasmine.createSpyObj('ChaptersService', [
      'getChaptersByBookId',
      'getVersesByChapterId',
    ]);
    mockVersesService = jasmine.createSpyObj('VersesService', [
      'getVersesOnVersionsByVerseId',
      'getOriginalsOnVerseByVerseId',
    ]);
    mockVersionsService = jasmine.createSpyObj('VersionsService', ['getVersions']);
    mockAlertsService = jasmine.createSpyObj('AlertsService', ['success', 'error', 'info']);
    mockMorphService = jasmine.createSpyObj('MorphologicalAnalysisOnOriginalsService', [
      'getMorphologicalAnalysisByOriginalId',
      'getValuesOnMorphAnalysisByMorphAnalysisId',
    ]);
    mockPropositionsService = jasmine.createSpyObj('PropositionsOnVersesService', [
      'getPropositionsOnVersesByVerseId',
      'getAllThemesOnPropositionsByPropositionId',
    ]);

    mockBooksService.getBooks.and.returnValue(of(mockBooks));
    mockVersionsService.getVersions.and.returnValue(of(mockVersions));
    mockChaptersService.getChaptersByBookId.and.returnValue(of(mockChapters));
    mockChaptersService.getVersesByChapterId.and.returnValue(of(mockVerses));
    mockVersesService.getVersesOnVersionsByVerseId.and.returnValue(of([]));
    mockVersesService.getOriginalsOnVerseByVerseId.and.returnValue(of([]));
    mockMorphService.getMorphologicalAnalysisByOriginalId.and.returnValue(of([]));
    mockMorphService.getValuesOnMorphAnalysisByMorphAnalysisId.and.returnValue(of([]));
    mockPropositionsService.getPropositionsOnVersesByVerseId.and.returnValue(of([]));
    mockPropositionsService.getAllThemesOnPropositionsByPropositionId.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [ReaderComponent],
      providers: [
        provideRouter([]),
        { provide: BooksService, useValue: mockBooksService },
        { provide: ChaptersService, useValue: mockChaptersService },
        { provide: VersesService, useValue: mockVersesService },
        { provide: VersionsService, useValue: mockVersionsService },
        { provide: AlertsService, useValue: mockAlertsService },
        { provide: MorphologicalAnalysisOnOriginalsService, useValue: mockMorphService },
        { provide: PropositionsOnVersesService, useValue: mockPropositionsService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ReaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should load books, versions, chapters, and verses on initialization', () => {
    expect(mockBooksService.getBooks).toHaveBeenCalled();
    expect(mockVersionsService.getVersions).toHaveBeenCalled();
    expect(component.books().length).toBe(2);
    expect(component.versions().length).toBe(2);

    // Initial automatic selection
    expect(component.selectedBookId()).toBe(1);
    expect(component.selectedBook()?.bookCompleteName).toBe('Gênesis');
    expect(component.selectedChapterId()).toBe(10);
    expect(component.verses().length).toBe(2);
  });

  it('should tokenize verses into clickable word tokens with punctuation handling', () => {
    const tokens = component.tokenizeText(
      1,
      1,
      '«No princípio,» criou Deus os céus!'
    );

    expect(tokens.length).toBe(6);

    // First token with leading and trailing punctuation: «No
    expect(tokens[0].cleanWord).toBe('No');
    expect(tokens[0].leadingPunctuation).toBe('«');
    expect(tokens[0].wordPosition).toBe(1);

    // Second token: princípio,»
    expect(tokens[1].cleanWord).toBe('princípio');
    expect(tokens[1].trailingPunctuation).toBe(',»');
    expect(tokens[1].wordPosition).toBe(2);

    // Last token: céus!
    expect(tokens[5].cleanWord).toBe('céus');
    expect(tokens[5].trailingPunctuation).toBe('!');
    expect(tokens[5].wordPosition).toBe(6);
  });

  it('should select and clear word tokens', () => {
    const testVerse: ReaderVerse = {
      verseId: 101,
      chapterId: 10,
      verseNumber: 1,
      verseTranslation: 'No princípio criou Deus',
      tokens: component.tokenizeText(101, 1, 'No princípio criou Deus'),
    };

    const token = testVerse.tokens[1]; // 'princípio'
    expect(component.isSelectedWord(token)).toBeFalse();

    component.selectWord(token, testVerse);
    expect(component.selectedWordToken()).toEqual(token);
    expect(component.selectedVerse()).toEqual(testVerse);
    expect(component.isSelectedWord(token)).toBeTrue();

    component.clearSelection();
    expect(component.selectedWordToken()).toBeNull();
    expect(component.selectedVerse()).toBeNull();
    expect(component.isSelectedWord(token)).toBeFalse();
  });

  it('should toggle view mode between single and parallel', () => {
    expect(component.viewMode()).toBe('single');

    component.toggleViewMode();
    expect(component.viewMode()).toBe('parallel');

    component.toggleViewMode();
    expect(component.viewMode()).toBe('single');
  });

  it('should change layout style between paragraph and verse-by-verse', () => {
    expect(component.layoutStyle()).toBe('paragraph');

    component.setLayoutStyle('verse-by-verse');
    expect(component.layoutStyle()).toBe('verse-by-verse');

    component.setLayoutStyle('paragraph');
    expect(component.layoutStyle()).toBe('paragraph');
  });

  it('should adjust font size up and down', () => {
    expect(component.fontSize()).toBe('lg');

    component.increaseFontSize();
    expect(component.fontSize()).toBe('xl');

    component.increaseFontSize();
    expect(component.fontSize()).toBe('2xl');

    // Max limit
    component.increaseFontSize();
    expect(component.fontSize()).toBe('2xl');

    component.decreaseFontSize();
    expect(component.fontSize()).toBe('xl');
  });

  it('should toggle verse numbering and apparatus indicators', () => {
    expect(component.showVerseNumbers()).toBeTrue();
    component.toggleVerseNumbers();
    expect(component.showVerseNumbers()).toBeFalse();

    expect(component.showApparatusIndicators()).toBeTrue();
    component.toggleApparatusIndicators();
    expect(component.showApparatusIndicators()).toBeFalse();
  });

  it('should navigate to next and previous chapter correctly', () => {
    expect(component.hasPreviousChapter()).toBeFalse();
    expect(component.hasNextChapter()).toBeTrue();

    // Navigate to chapter 2 (id 11)
    component.goToNextChapter();
    expect(component.selectedChapterId()).toBe(11);
    expect(component.hasPreviousChapter()).toBeTrue();
    expect(component.hasNextChapter()).toBeFalse();

    // Navigate back to chapter 1 (id 10)
    component.goToPreviousChapter();
    expect(component.selectedChapterId()).toBe(10);
  });

  it('should group books by testament and support search filtering', () => {
    const groups = component.groupedBooks();
    expect(groups.length).toBe(2);
    expect(groups[0].name).toBe('Antigo Testamento');
    expect(groups[0].books.length).toBe(1);
    expect(groups[1].name).toBe('Novo Testamento');
    expect(groups[1].books.length).toBe(1);

    // Search filter
    component.bookSearch.set('apo');
    const filteredGroups = component.groupedBooks();
    expect(filteredGroups.length).toBe(1);
    expect(filteredGroups[0].books[0].bookCompleteName).toBe('Apocalipse');
  });

  it('should handle book loading errors gracefully', () => {
    mockBooksService.getBooks.and.returnValue(throwError(() => new Error('Network error')));
    component.loadBooks();

    expect(component.isLoadingBooks()).toBeFalse();
    expect(component.errorMessage()).toContain('Não foi possível conectar ao servidor');
  });

  it('should open and close the exegetical drawer with selection', () => {
    expect(component.isExegeticalDrawerOpen()).toBeFalse();

    const sampleVerse = component.verses()[0];
    const sampleToken = sampleVerse.tokens[0];

    component.openExegeticalDrawer(sampleToken, sampleVerse);
    expect(component.isExegeticalDrawerOpen()).toBeTrue();
    expect(component.selectedVerse()).toBe(sampleVerse);
    expect(component.selectedWordToken()).toBe(sampleToken);

    component.closeExegeticalDrawer();
    expect(component.isExegeticalDrawerOpen()).toBeFalse();
  });

  it('should toggle exegetical drawer state', () => {
    expect(component.isExegeticalDrawerOpen()).toBeFalse();

    component.toggleExegeticalDrawer();
    expect(component.isExegeticalDrawerOpen()).toBeTrue();

    component.toggleExegeticalDrawer();
    expect(component.isExegeticalDrawerOpen()).toBeFalse();
  });

  it('should render contextual navigation links to manage books, versions, and themes', () => {
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const bookLinks = compiled.querySelectorAll('a[routerLink="/livros"]');
    const versionLinks = compiled.querySelectorAll('a[routerLink="/versoes"]');
    const themeLinks = compiled.querySelectorAll('a[routerLink="/themes"]');

    expect(bookLinks.length).toBeGreaterThan(0);
    expect(versionLinks.length).toBeGreaterThan(0);
    expect(themeLinks.length).toBeGreaterThan(0);
  });
});

