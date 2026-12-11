import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Version, CreateVersion } from './types';
import { CustomFormComponent } from '../shared/components/custom-form/custom-form.component';
import { CustomInputComponent } from '../shared/components/custom-input/custom-input.component';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import * as utils from './versions.utils';
import * as validators from '../shared/components/custom-input/validators';
import { VersionsService } from './versions.service';
import { Paginator } from '../shared/types';

@Component({
  selector: 'app-versions',
  standalone: true,
  imports: [
    CommonModule,
    CustomFormComponent,
    CustomInputComponent,
    FormsModule,
  ],
  templateUrl: './versions.component.html',
  styleUrl: './versions.component.css',
})
export class VersionsComponent implements OnInit {
  versions: Version[] = [];
  searchQuery = '';
  createVersionData: CreateVersion = { ...utils.createVersionData };
  creating = false;
  isLoading = false;
  isSubmitting = false;
  selectedVersion: Version | undefined;

  validators = validators;
  paginator: Paginator = {
    limit: 100,
    offset: 0,
    orderBy: 'version_name',
    direction: 'asc',
  };

  constructor(
    private readonly versionsService: VersionsService,
    private readonly alertsService: AlertsService
  ) {}

  ngOnInit(): void {
    this.getVersions();
  }

  get filteredVersions(): Version[] {
    const query = this.searchQuery.trim().toLowerCase();
    if (!query) {
      return this.versions;
    }
    return this.versions.filter((v) => {
      const name = (v.versionName || '').toLowerCase();
      const abbr = (v.versionAbbr || '').toLowerCase();
      const id = (v.versionId ?? '').toString();
      return name.includes(query) || abbr.includes(query) || id === query;
    });
  }

  get totalVersionsCount(): number {
    return this.versions.length;
  }

  get filteredCount(): number {
    return this.filteredVersions.length;
  }

  getVersions(): void {
    this.isLoading = true;
    this.versionsService.getVersions(this.paginator).subscribe({
      next: (versions) => {
        this.versions = versions || [];
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.alertsService.error(
          'Erro ao carregar versões',
          error?.message || 'Falha ao buscar as versões textuais.'
        );
      },
    });
  }

  openCreateModal(): void {
    this.createVersionData = { ...utils.createVersionData };
    this.creating = true;
  }

  closeCreateModal(): void {
    this.creating = false;
    this.createVersionData = { ...utils.createVersionData };
    this.isSubmitting = false;
  }

  createVersion(): void {
    this.isSubmitting = true;
    this.versionsService.createVersion(this.createVersionData).subscribe({
      next: (version) => {
        this.versions.push(version);
        this.alertsService.success(
          'Versão cadastrada',
          `A versão "${version.versionName}" (${version.versionAbbr}) foi incluída com sucesso.`
        );
        this.closeCreateModal();
      },
      error: (error) => {
        this.isSubmitting = false;
        this.alertsService.error(
          'Erro ao criar versão',
          error?.message || 'Não foi possível cadastrar a versão bíblica.'
        );
      },
    });
  }

  deleteVersion(versionId: number): void {
    // Mantido para compatibilidade
  }

  selectVersion(version: Version): void {
    this.selectedVersion =
      this.selectedVersion?.versionId === version.versionId ? undefined : version;
  }

  clearSearch(): void {
    this.searchQuery = '';
  }
}
