import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import { Version } from '../verses/types';
import { VersionsService } from '../versions/versions.service';
import { VerseOnVersion } from './types';
import { VersesOnVersionsComponent } from './verses-on-versions.component';
import { versesOnVersionsService } from './verses-on-versions.service';

describe('VersesOnVersionsComponent', () => {
  let component: VersesOnVersionsComponent;
  let fixture: ComponentFixture<VersesOnVersionsComponent>;
  let versionsService: VersionsService;
  let versesService: versesOnVersionsService;
  let alertsService: AlertsService;

  const mockVersions: Version[] = [
    { versionId: 1, versionName: 'Almeida Revista e Atualizada', versionAbbr: 'ARA' },
    { versionId: 2, versionName: 'Nova Versão Internacional', versionAbbr: 'NVI' },
  ];

  const mockVersesOnVersions: VerseOnVersion[] = [
    {
      verseOnVersionId: 1,
      verseId: 10,
      versionId: 1,
      verseText: 'No princípio, criou Deus os céus e a terra.',
      version: mockVersions[0],
      textNumber: 4200,
    },
    {
      verseOnVersionId: 2,
      verseId: 10,
      versionId: 2,
      verseText: 'No princípio Deus criou os céus e a terra.',
      version: mockVersions[1],
      textNumber: 4150,
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VersesOnVersionsComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        AlertsService,
      ],
    }).compileComponents();

    versionsService = TestBed.inject(VersionsService);
    versesService = TestBed.inject(versesOnVersionsService);
    alertsService = TestBed.inject(AlertsService);

    spyOn(versionsService, 'getVersions').and.returnValue(of(mockVersions));

    fixture = TestBed.createComponent(VersesOnVersionsComponent);
    component = fixture.componentInstance;
    component.verseId = 10;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should load all versions on init and populate select options', () => {
    fixture.detectChanges();
    expect(versionsService.getVersions).toHaveBeenCalled();
    expect(component.versions.length).toBe(2);
    expect(component.selectOption.length).toBe(2);
    expect(component.selectOption[0]).toEqual({ value: '1', label: 'Almeida Revista e Atualizada' });
  });

  it('should render empty state when no verses on versions exist', () => {
    component.versesOnVersions = [];
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Nenhuma versão textual adicional cadastrada');
    expect(compiled.textContent).toContain('Cadastrar Primeira Versão');
  });

  it('should render version cards when verses on versions exist', () => {
    component.versesOnVersions = [...mockVersesOnVersions];
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('ARA');
    expect(compiled.textContent).toContain('NVI');
    expect(compiled.textContent).toContain('No princípio, criou Deus os céus e a terra.');
  });

  it('should open and close create modal', () => {
    fixture.detectChanges();
    expect(component.creating).toBeFalse();

    component.openCreateModal();
    expect(component.creating).toBeTrue();

    component.closeCreateModal();
    expect(component.creating).toBeFalse();
  });

  it('should successfully create a new verse on version and alert success', () => {
    component.versesOnVersions = [];
    fixture.detectChanges();

    const createdRecord: VerseOnVersion = {
      verseOnVersionId: 3,
      verseId: 10,
      versionId: 1,
      verseText: 'No princípio, criou Deus os céus e a terra.',
    };

    spyOn(versesService, 'createVerseOnVersion').and.returnValue(of(createdRecord));
    spyOn(alertsService, 'success');

    component.openCreateModal();
    component.createVerseOnVersionData.versionId = 1;
    component.createVerseOnVersionData.verseText = 'No princípio, criou Deus os céus e a terra.';

    component.createVerseOnVersion();

    expect(versesService.createVerseOnVersion).toHaveBeenCalled();
    expect(component.versesOnVersions.length).toBe(1);
    expect(component.versesOnVersions[0].version?.versionAbbr).toBe('ARA');
    expect(component.creating).toBeFalse();
    expect(component.isSubmitting).toBeFalse();
    expect(alertsService.success).toHaveBeenCalledWith(
      'Versão vinculada',
      'Nova versão textual adicionada com sucesso.'
    );
  });

  it('should handle error when creating a verse on version fails', () => {
    fixture.detectChanges();

    spyOn(versesService, 'createVerseOnVersion').and.returnValue(
      throwError(() => new Error('Server error'))
    );
    spyOn(alertsService, 'error');

    component.openCreateModal();
    component.createVerseOnVersion();

    expect(component.isSubmitting).toBeFalse();
    expect(alertsService.error).toHaveBeenCalledWith(
      'Erro ao adicionar versão',
      'Server error'
    );
  });

  it('should assign colors to phrases using hsl logic without error', () => {
    component.versesOnVersions = [...mockVersesOnVersions];
    fixture.detectChanges();

    const color = component.assignColorsToPhrases(mockVersesOnVersions[0]);
    expect(color).toMatch(/^rgb\(\d+,\s*\d+,\s*\d+\)$/);
  });
});
