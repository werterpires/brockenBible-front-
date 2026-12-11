import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { VersionsComponent } from './versions.component';
import { Version } from './types';

describe('VersionsComponent', () => {
  let component: VersionsComponent;
  let fixture: ComponentFixture<VersionsComponent>;

  const mockVersions: Version[] = [
    {
      versionId: 1,
      versionName: 'Almeida Revista e Atualizada',
      versionAbbr: 'ARA',
    },
    {
      versionId: 2,
      versionName: 'Nova Versão Internacional',
      versionAbbr: 'NVI',
    },
    {
      versionId: 3,
      versionName: 'King James Version',
      versionAbbr: 'KJV',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VersionsComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(VersionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate total and filtered counters', () => {
    component.versions = [...mockVersions];
    expect(component.totalVersionsCount).toBe(3);
    expect(component.filteredCount).toBe(3);
  });

  it('should filter versions by query (name or abbr)', () => {
    component.versions = [...mockVersions];
    component.searchQuery = 'NVI';
    expect(component.filteredVersions.length).toBe(1);
    expect(component.filteredVersions[0].versionName).toBe('Nova Versão Internacional');

    component.searchQuery = 'almeida';
    expect(component.filteredVersions.length).toBe(1);
    expect(component.filteredVersions[0].versionAbbr).toBe('ARA');

    component.clearSearch();
    expect(component.filteredVersions.length).toBe(3);
  });

  it('should handle open and close create modal', () => {
    component.openCreateModal();
    expect(component.creating).toBeTrue();

    component.closeCreateModal();
    expect(component.creating).toBeFalse();
  });

  it('should select and deselect version', () => {
    component.versions = [...mockVersions];
    component.selectVersion(mockVersions[0]);
    expect(component.selectedVersion?.versionId).toBe(1);

    component.selectVersion(mockVersions[0]);
    expect(component.selectedVersion).toBeUndefined();
  });
});
