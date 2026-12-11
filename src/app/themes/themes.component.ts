import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CreateThemeDto, Theme } from './types';
import { CustomFormComponent } from '../shared/components/custom-form/custom-form.component';
import { CustomInputComponent } from '../shared/components/custom-input/custom-input.component';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import * as utils from './themes.utils';
import * as validators from '../shared/components/custom-input/validators';
import { ThemesService } from './themes.service';

@Component({
  selector: 'app-themes',
  standalone: true,
  imports: [
    CommonModule,
    CustomFormComponent,
    CustomInputComponent,
    FormsModule,
  ],
  templateUrl: './themes.component.html',
  styleUrl: './themes.component.css',
})
export class ThemesComponent implements OnInit {
  themes: Theme[] = [];
  searchQuery = '';
  creating = false;
  isLoading = false;
  isSubmitting = false;
  themeToDelete: Theme | null = null;
  createThemeData: CreateThemeDto = { ...utils.createThemeData };
  validators = validators;

  constructor(
    private readonly themesService: ThemesService,
    private readonly alertsService: AlertsService
  ) {}

  ngOnInit(): void {
    this.getThemes();
  }

  get filteredThemes(): Theme[] {
    const query = this.searchQuery.trim().toLowerCase();
    if (!query) {
      return this.themes;
    }
    return this.themes.filter((t) => {
      const text = (t.themeText || '').toLowerCase();
      const desc = (t.themeDescription || '').toLowerCase();
      const id = (t.themeId ?? '').toString();
      return text.includes(query) || desc.includes(query) || id === query;
    });
  }

  get totalThemesCount(): number {
    return this.themes.length;
  }

  get filteredCount(): number {
    return this.filteredThemes.length;
  }

  getThemes(): void {
    this.isLoading = true;
    this.themesService.getThemes().subscribe({
      next: (themes) => {
        this.themes = themes || [];
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.alertsService.error(
          'Erro ao carregar temas',
          error?.message || 'Falha ao buscar os temas teológicos.'
        );
      },
    });
  }

  openCreateModal(): void {
    this.createThemeData = { ...utils.createThemeData };
    this.creating = true;
  }

  closeCreateModal(): void {
    this.creating = false;
    this.createThemeData = { ...utils.createThemeData };
    this.isSubmitting = false;
  }

  createTheme(): void {
    this.isSubmitting = true;
    this.themesService.createTheme(this.createThemeData).subscribe({
      next: (theme) => {
        this.themes.push(theme);
        this.alertsService.success(
          'Tema cadastrado',
          `O tema "${theme.themeText}" foi registrado com sucesso.`
        );
        this.closeCreateModal();
      },
      error: (error) => {
        this.isSubmitting = false;
        this.alertsService.error(
          'Erro ao salvar tema',
          error?.message || 'Não foi possível cadastrar o tema teológico.'
        );
      },
    });
  }

  confirmDeleteTheme(theme: Theme, event?: MouseEvent): void {
    event?.stopPropagation();
    this.themeToDelete = theme;
  }

  cancelDeleteTheme(): void {
    this.themeToDelete = null;
  }

  executeDeleteTheme(): void {
    if (!this.themeToDelete) return;
    this.deleteTheme(this.themeToDelete.themeId);
  }

  deleteTheme(themeId: number): void {
    this.themesService.deleteTheme(themeId).subscribe({
      next: () => {
        this.themes = this.themes.filter((theme) => theme.themeId !== themeId);
        this.themeToDelete = null;
        this.alertsService.info(
          'Tema removido',
          'O tema teológico foi excluído com sucesso.'
        );
      },
      error: (error) => {
        this.alertsService.error(
          'Erro ao excluir tema',
          error?.message || 'Falha ao excluir o tema teológico.'
        );
      },
    });
  }

  clearSearch(): void {
    this.searchQuery = '';
  }
}
