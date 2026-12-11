import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Proposition } from '../propositions/types';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import { ThemeOnProposition } from '../themes-on-propositions/types';
import { PropositionsOnVersesComponent } from './propositions-on-verses.component';
import { PropositionsOnVersesService } from './propositions-on-verses.service';
import { PropositionOnVerse } from './types';

describe('PropositionsOnVersesComponent', () => {
  let component: PropositionsOnVersesComponent;
  let fixture: ComponentFixture<PropositionsOnVersesComponent>;
  let propositionsService: PropositionsOnVersesService;
  let alertsService: AlertsService;

  const mockThemes: ThemeOnProposition[] = [
    {
      themeId: 1,
      PropositionId: 101,
      theme: { themeId: 1, themeText: 'Criação ex nihilo', themeDescription: 'Doutrina da criação a partir do nada' },
    },
  ];

  const mockPropositionsOnVerses: PropositionOnVerse[] = [
    {
      verseId: 10,
      propositionId: 101,
      proposition: {
        propositionId: 101,
        verseId: 10,
        propositionText: 'No princípio, Deus criou os céus e a terra.',
      },
    },
    {
      verseId: 10,
      propositionId: 102,
      proposition: {
        propositionId: 102,
        verseId: 10,
        propositionText: 'A terra era sem forma e vazia.',
      },
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropositionsOnVersesComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        AlertsService,
      ],
    }).compileComponents();

    propositionsService = TestBed.inject(PropositionsOnVersesService);
    alertsService = TestBed.inject(AlertsService);

    fixture = TestBed.createComponent(PropositionsOnVersesComponent);
    component = fixture.componentInstance;
    component.verseId = 10;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should render empty state when no propositions exist', () => {
    component.propositionsOnVerses = [];
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Nenhuma proposição sintático-teológica vinculada');
    expect(compiled.textContent).toContain('Cadastrar Primeira Proposição');
  });

  it('should render proposition cards when items are provided', () => {
    component.propositionsOnVerses = [...mockPropositionsOnVerses];
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Proposição 1');
    expect(compiled.textContent).toContain('No princípio, Deus criou os céus e a terra.');
    expect(compiled.textContent).toContain('Proposição 2');
    expect(compiled.textContent).toContain('A terra era sem forma e vazia.');
  });

  it('should toggle proposition selection and fetch associated themes', () => {
    component.propositionsOnVerses = [...mockPropositionsOnVerses];
    fixture.detectChanges();

    spyOn(propositionsService, 'getAllThemesOnPropositionsByPropositionId').and.returnValue(
      of(mockThemes)
    );

    const prop = component.propositionsOnVerses[0];
    component.selectPropositionOnVerse(prop);

    expect(component.selectedPropositionOnVerse?.propositionId).toBe(101);
    expect(propositionsService.getAllThemesOnPropositionsByPropositionId).toHaveBeenCalledWith(101);
    expect(prop.proposition?.themesOnPropositions).toEqual(mockThemes);

    // Clicking again should collapse selection (toggle)
    component.selectPropositionOnVerse(prop);
    expect(component.selectedPropositionOnVerse).toBeUndefined();
  });

  it('should handle error when fetching themes fails', () => {
    component.propositionsOnVerses = [...mockPropositionsOnVerses];
    fixture.detectChanges();

    spyOn(propositionsService, 'getAllThemesOnPropositionsByPropositionId').and.returnValue(
      throwError(() => new Error('Theme error'))
    );
    spyOn(alertsService, 'error');

    component.selectPropositionOnVerse(component.propositionsOnVerses[0]);

    expect(alertsService.error).toHaveBeenCalledWith(
      'Erro ao carregar temas',
      'Theme error'
    );
  });

  it('should open and close create modal', () => {
    fixture.detectChanges();
    expect(component.creating).toBeFalse();

    component.openCreateModal();
    expect(component.creating).toBeTrue();

    component.closeCreateModal();
    expect(component.creating).toBeFalse();
  });

  it('should create proposition successfully and alert success', () => {
    component.propositionsOnVerses = [];
    fixture.detectChanges();

    const createdProp: Proposition = {
      propositionId: 205,
      verseId: 10,
      propositionText: 'Houve luz por decreto divino.',
    };

    spyOn(propositionsService, 'createProposition').and.returnValue(of(createdProp));
    spyOn(alertsService, 'success');

    component.openCreateModal();
    component.createPropositionData.propositionText = 'Houve luz por decreto divino.';
    component.createProposition();

    expect(propositionsService.createProposition).toHaveBeenCalledWith({
      versesId: [10],
      propositionText: 'Houve luz por decreto divino.',
    });
    expect(component.propositionsOnVerses.length).toBe(1);
    expect(component.propositionsOnVerses[0].proposition?.propositionText).toBe(
      'Houve luz por decreto divino.'
    );
    expect(component.creating).toBeFalse();
    expect(component.isSubmitting).toBeFalse();
    expect(alertsService.success).toHaveBeenCalledWith(
      'Proposição cadastrada',
      'Nova proposição teológica associada com sucesso.'
    );
  });

  it('should handle error when creating proposition fails', () => {
    fixture.detectChanges();

    spyOn(propositionsService, 'createProposition').and.returnValue(
      throwError(() => new Error('Save error'))
    );
    spyOn(alertsService, 'error');

    component.openCreateModal();
    component.createProposition();

    expect(component.isSubmitting).toBeFalse();
    expect(alertsService.error).toHaveBeenCalledWith(
      'Erro ao cadastrar proposição',
      'Save error'
    );
  });
});
