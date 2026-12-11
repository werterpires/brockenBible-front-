import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { MorphologicalAnalysisOnOriginal } from '../morphological-analysis-on-originals/types';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import { OriginalsOnVersesComponent } from './originals-on-verses.component';
import { OriginalsOnVersesService } from './originals-on-verses.service';
import { OriginalOnVerse } from './types';

describe('OriginalsOnVersesComponent', () => {
  let component: OriginalsOnVersesComponent;
  let fixture: ComponentFixture<OriginalsOnVersesComponent>;
  let originalsService: OriginalsOnVersesService;
  let alertsService: AlertsService;

  const mockMorphology: MorphologicalAnalysisOnOriginal[] = [
    {
      morphAnalysisId: 1,
      originalId: 101,
      morphologicalAnalysis: {
        morphAnalysisId: 1,
        analysisName: 'Substantivo próprio masculino',
      },
    },
  ];

  const mockOriginals: OriginalOnVerse[] = [
    {
      originalId: 101,
      verseId: 10,
      wordPosition: 1,
      apparatus: 'Variante codex Vaticanus omite partícula',
      original: {
        originalId: 101,
        originalName: 'בְּרֵאשִׁית',
        originalMeaning: 'No princípio / início',
        rootId: 50,
        root: {
          rootId: 50,
          rootWord: 'ראשׁ',
          rootMeaning: 'cabeça / líder / princípio',
        },
      },
    },
    {
      originalId: 102,
      verseId: 10,
      wordPosition: 2,
      apparatus: '',
      original: {
        originalId: 102,
        originalName: 'ἐν ἀρχῇ',
        originalMeaning: 'no princípio',
        rootId: 60,
        root: {
          rootId: 60,
          rootWord: 'ἀρχή',
          rootMeaning: 'origem / soberania',
        },
      },
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OriginalsOnVersesComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        AlertsService,
      ],
    }).compileComponents();

    originalsService = TestBed.inject(OriginalsOnVersesService);
    alertsService = TestBed.inject(AlertsService);

    fixture = TestBed.createComponent(OriginalsOnVersesComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should render empty state when no originals exist', () => {
    component.originalsOnVerse = [];
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Nenhum termo ou testemunho textual original cadastrado');
    expect(compiled.textContent).toContain('Cadastrar Termo Original');
  });

  it('should render original cards when items are provided', () => {
    component.originalsOnVerse = [...mockOriginals];
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('בְּרֵאשִׁית');
    expect(compiled.textContent).toContain('No princípio / início');
    expect(compiled.textContent).toContain('ἐν ἀρχῇ');
    expect(compiled.textContent).toContain('Variante codex Vaticanus omite partícula');
  });

  it('should correctly detect Hebrew Unicode characters as RTL', () => {
    expect(component.isHebrewText('בְּרֵאשִׁית')).toBeTrue();
    expect(component.isHebrewText('אֱלֹהִים')).toBeTrue();
    expect(component.isHebrewText('ἐν ἀρχῇ')).toBeFalse();
    expect(component.isHebrewText('Deus')).toBeFalse();
    expect(component.isHebrewText('')).toBeFalse();
    expect(component.isHebrewText(undefined)).toBeFalse();
  });

  it('should toggle original selection and fetch morphological analysis', () => {
    component.originalsOnVerse = [...mockOriginals];
    fixture.detectChanges();

    spyOn(
      originalsService,
      'getAllMorphologicalAnalysisOnOriginalsByOriginalId'
    ).and.returnValue(of(mockMorphology));

    const item = component.originalsOnVerse[0];
    component.selectOriginalOnVerse(item);

    expect(component.selectedOriginalOnVerse?.originalId).toBe(101);
    expect(
      originalsService.getAllMorphologicalAnalysisOnOriginalsByOriginalId
    ).toHaveBeenCalledWith(101);
    expect(item.original?.morphologicalAnalysisOnOriginals).toEqual(mockMorphology);

    // Clicking again toggles off
    component.selectOriginalOnVerse(item);
    expect(component.selectedOriginalOnVerse).toBeUndefined();
  });

  it('should handle error when fetching morphological analysis fails', () => {
    component.originalsOnVerse = [...mockOriginals];
    fixture.detectChanges();

    spyOn(
      originalsService,
      'getAllMorphologicalAnalysisOnOriginalsByOriginalId'
    ).and.returnValue(throwError(() => new Error('Morphology fetch failed')));
    spyOn(alertsService, 'error');

    component.selectOriginalOnVerse(component.originalsOnVerse[0]);

    expect(alertsService.error).toHaveBeenCalledWith(
      'Erro ao carregar morfologia',
      'Morphology fetch failed'
    );
  });

  it('should show informative alert when addOriginalTerm is invoked', () => {
    spyOn(alertsService, 'info');

    component.addOriginalTerm();

    expect(alertsService.info).toHaveBeenCalledWith(
      'Aparato Original',
      jasmine.stringMatching(/workspace de estudo exegético/)
    );
  });
});
