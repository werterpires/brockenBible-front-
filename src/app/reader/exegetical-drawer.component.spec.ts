import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange } from '@angular/core';
import { of, throwError } from 'rxjs';
import { Book } from '../books/types';
import { Chapter } from '../chapters/types';
import { MorphologicalAnalysisOnOriginalsService } from '../morphological-analysis-on-originals/morphological-analysis-on-originals.service';
import { MorphologicalAnalysisOnOriginal } from '../morphological-analysis-on-originals/types';
import { OriginalOnVerse } from '../originals-on-verses/types';
import { PropositionOnVerse } from '../propositions-on-verses/types';
import { PropositionsOnVersesService } from '../propositions-on-verses/propositions-on-verses.service';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import { ThemeOnProposition } from '../themes-on-propositions/types';
import { ValueOnMorphologicalAnalysis } from '../values-on-morphological-analysis/types';
import { ExegeticalDrawerComponent } from './exegetical-drawer.component';
import { ReaderVerse, ReaderWordToken } from './reader.types';

describe('ExegeticalDrawerComponent', () => {
  let component: ExegeticalDrawerComponent;
  let fixture: ComponentFixture<ExegeticalDrawerComponent>;

  let mockMorphService: jasmine.SpyObj<MorphologicalAnalysisOnOriginalsService>;
  let mockPropositionsService: jasmine.SpyObj<PropositionsOnVersesService>;
  let mockAlertsService: jasmine.SpyObj<AlertsService>;

  const mockBook: Book = {
    bookId: 1,
    bookAbbr: 'Gn',
    bookCompleteName: 'Gênesis',
    bookReducedName: 'Gênesis',
    testament: 'Antigo',
    bookPosition: 1,
  };

  const mockChapter: Chapter = {
    chapterId: 10,
    chapterNumber: 1,
    chapterSummary: 'A criação',
    bookId: 1,
    verses: [],
  };

  const mockOriginalOnVerse: OriginalOnVerse = {
    originalId: 100,
    verseId: 101,
    wordPosition: 1,
    apparatus: 'BHS test apparatus note',
    original: {
      originalId: 100,
      originalName: 'בְּרֵאשִׁית',
      originalMeaning: 'no princípio',
      rootId: 5,
      root: {
        rootId: 5,
        rootWord: 'ראשׁ',
        rootMeaning: 'cabeça, princípio',
      },
    },
  };

  const mockVerse: ReaderVerse = {
    verseId: 101,
    chapterId: 10,
    verseNumber: 1,
    verseTranslation: 'No princípio, criou Deus os céus e a terra.',
    tokens: [],
    originalsOnVerse: [mockOriginalOnVerse],
  };

  const mockToken: ReaderWordToken = {
    rawWord: 'princípio,',
    cleanWord: 'princípio',
    leadingPunctuation: '',
    trailingPunctuation: ',',
    wordPosition: 1,
    tokenIndex: 0,
    verseId: 101,
    verseNumber: 1,
    original: mockOriginalOnVerse,
  };

  const mockMorphAnalysisOnOriginals: MorphologicalAnalysisOnOriginal[] = [
    {
      morphAnalysisId: 50,
      originalId: 100,
      morphologicalAnalysis: {
        morphAnalysisId: 50,
        analysisName: 'Análise Padrão BHS',
      },
    },
  ];

  const mockValues: ValueOnMorphologicalAnalysis[] = [
    {
      morphAnalysisId: 50,
      possibleValueId: '1',
      possiblePropertyValue: {
        possibleValueId: 1,
        wordsPropertyId: 1,
        value: 'Substantivo',
        implication: 'Classe gramatical substantiva',
        wordsProperty: {
          wordsPropertyId: 1,
          wordsPropertyName: 'Classe Gramatical',
        },
      },
    },
    {
      morphAnalysisId: 50,
      possibleValueId: '2',
      possiblePropertyValue: {
        possibleValueId: 2,
        wordsPropertyId: 2,
        value: 'Feminino Singular',
        implication: 'Gênero e número concordante',
        wordsProperty: {
          wordsPropertyId: 2,
          wordsPropertyName: 'Flexão',
        },
      },
    },
  ];

  const mockPropositionsOnVerse: PropositionOnVerse[] = [
    {
      propositionId: 201,
      verseId: 101,
      proposition: {
        propositionId: 201,
        verseId: 101,
        propositionText: 'No princípio, criou Deus os céus e a terra',
      },
    },
  ];

  const mockThemesOnProposition: ThemeOnProposition[] = [
    {
      themeId: 301,
      PropositionId: 201,
      theme: {
        themeId: 301,
        themeText: 'Criação e Origens',
        themeDescription: 'Doutrina da criação ex nihilo por Deus.',
      },
    },
    {
      themeId: 302,
      PropositionId: 201,
      theme: {
        themeId: 302,
        themeText: 'Soberania Divina',
        themeDescription: 'Deus como Senhor supremo sobre o universo.',
      },
    },
  ];

  beforeEach(async () => {
    mockMorphService = jasmine.createSpyObj('MorphologicalAnalysisOnOriginalsService', [
      'getMorphologicalAnalysisByOriginalId',
      'getValuesOnMorphAnalysisByMorphAnalysisId',
    ]);
    mockPropositionsService = jasmine.createSpyObj('PropositionsOnVersesService', [
      'getPropositionsOnVersesByVerseId',
      'getAllThemesOnPropositionsByPropositionId',
    ]);
    mockAlertsService = jasmine.createSpyObj('AlertsService', ['success', 'error', 'info']);

    mockMorphService.getMorphologicalAnalysisByOriginalId.and.returnValue(
      of(mockMorphAnalysisOnOriginals)
    );
    mockMorphService.getValuesOnMorphAnalysisByMorphAnalysisId.and.returnValue(
      of(mockValues)
    );
    mockPropositionsService.getPropositionsOnVersesByVerseId.and.returnValue(
      of(mockPropositionsOnVerse)
    );
    mockPropositionsService.getAllThemesOnPropositionsByPropositionId.and.returnValue(
      of(mockThemesOnProposition)
    );

    await TestBed.configureTestingModule({
      imports: [ExegeticalDrawerComponent],
      providers: [
        { provide: MorphologicalAnalysisOnOriginalsService, useValue: mockMorphService },
        { provide: PropositionsOnVersesService, useValue: mockPropositionsService },
        { provide: AlertsService, useValue: mockAlertsService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ExegeticalDrawerComponent);
    component = fixture.componentInstance;
    component.selectedBook = mockBook;
    component.selectedChapter = mockChapter;
    component.selectedVerse = mockVerse;
    component.selectedWord = mockToken;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should emit close event when onClose() is called', () => {
    spyOn(component.close, 'emit');
    component.onClose();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should handle Escape keyboard press and close when isOpen is true', () => {
    spyOn(component.close, 'emit');
    component.isOpen = true;
    component.handleEscape();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should switch tabs between morphology and propositions', () => {
    component.setTab('propositions');
    expect(component.activeTab()).toBe('propositions');
    expect(mockPropositionsService.getPropositionsOnVersesByVerseId).toHaveBeenCalledWith(101);

    component.setTab('morphology');
    expect(component.activeTab()).toBe('morphology');
  });

  it('should initialize data and load morphology when opened', () => {
    component.isOpen = true;
    component.ngOnChanges({
      isOpen: new SimpleChange(false, true, true),
    });

    expect(component.activeOriginal()).toEqual(mockOriginalOnVerse);
    expect(mockMorphService.getMorphologicalAnalysisByOriginalId).toHaveBeenCalledWith(100);
    expect(mockMorphService.getValuesOnMorphAnalysisByMorphAnalysisId).toHaveBeenCalledWith(50);
    expect(component.morphologyAnalyses().length).toBe(1);
    expect(component.morphologyAnalyses()[0].values.length).toBe(2);
  });

  it('should handle empty morphological analysis from backend gracefully', () => {
    mockMorphService.getMorphologicalAnalysisByOriginalId.and.returnValue(of([]));

    component.loadMorphology(999);
    expect(component.isLoadingMorphology()).toBeFalse();
    expect(component.morphologyAnalyses().length).toBe(0);
    expect(component.morphologyError()).toBeNull();
  });

  it('should handle error when loading morphological analysis', () => {
    mockMorphService.getMorphologicalAnalysisByOriginalId.and.returnValue(
      throwError(() => new Error('Server error'))
    );

    component.loadMorphology(100);
    expect(component.isLoadingMorphology()).toBeFalse();
    expect(component.morphologyError()).toBe(
      'Não foi possível carregar a análise morfológica do servidor.'
    );
  });

  it('should load propositions and their associated themes', () => {
    component.loadPropositions(101);

    expect(mockPropositionsService.getPropositionsOnVersesByVerseId).toHaveBeenCalledWith(101);
    expect(component.propositions().length).toBe(1);
    expect(component.propositions()[0].propositionText).toBe(
      'No princípio, criou Deus os céus e a terra'
    );
    expect(mockPropositionsService.getAllThemesOnPropositionsByPropositionId).toHaveBeenCalledWith(
      201
    );
    expect(component.propositions()[0].themes.length).toBe(2);
  });

  it('should handle empty propositions gracefully', () => {
    mockPropositionsService.getPropositionsOnVersesByVerseId.and.returnValue(of([]));

    component.loadPropositions(101);
    expect(component.isLoadingPropositions()).toBeFalse();
    expect(component.propositions().length).toBe(0);
  });

  it('should handle error when loading propositions', () => {
    mockPropositionsService.getPropositionsOnVersesByVerseId.and.returnValue(
      throwError(() => new Error('DB error'))
    );

    component.loadPropositions(101);
    expect(component.isLoadingPropositions()).toBeFalse();
    expect(component.propositionsError()).toBe(
      'Não foi possível carregar as proposições deste versículo.'
    );
  });

  it('should detect Hebrew Unicode text correctly', () => {
    expect(component.isHebrewText('בְּרֵאשִׁית')).toBeTrue();
    expect(component.isHebrewText('Ἐν ἀρχῇ')).toBeFalse();
    expect(component.isHebrewText('princípio')).toBeFalse();
    expect(component.isHebrewText('')).toBeFalse();
  });

  it('should select a different original word from the verse apparatus', () => {
    const secondOriginal: OriginalOnVerse = {
      originalId: 102,
      verseId: 101,
      wordPosition: 2,
      apparatus: '',
      original: {
        originalId: 102,
        originalName: 'בָּרָא',
        originalMeaning: 'criou',
        rootId: 6,
      },
    };

    component.selectOriginal(secondOriginal);
    expect(component.activeOriginal()).toBe(secondOriginal);
    expect(mockMorphService.getMorphologicalAnalysisByOriginalId).toHaveBeenCalledWith(102);
  });
});
