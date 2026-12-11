import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import { CustomFormComponent } from '../shared/components/custom-form/custom-form.component';
import { CustomInputComponent } from '../shared/components/custom-input/custom-input.component';
import * as validators from '../shared/components/custom-input/validators';
import { ThemesOnPropositionsComponent } from '../themes-on-propositions/themes-on-propositions.component';
import { PropositionsOnVersesService } from './propositions-on-verses.service';
import * as utils from './propositions-on-verses.utils';
import { CreateProposition, PropositionOnVerse } from './types';

@Component({
  selector: 'app-propositions-on-verses',
  standalone: true,
  imports: [
    CommonModule,
    ThemesOnPropositionsComponent,
    CustomFormComponent,
    CustomInputComponent,
    FormsModule,
  ],
  templateUrl: './propositions-on-verses.component.html',
  styleUrl: './propositions-on-verses.component.css',
})
export class PropositionsOnVersesComponent {
  @Input() verseId = 0;
  @Input() propositionsOnVerses: PropositionOnVerse[] = [];

  createPropositionData: CreateProposition = { ...utils.propositionData };
  selectedPropositionOnVerse: PropositionOnVerse | undefined;
  creating = false;
  isSubmitting = false;

  validators = validators;

  constructor(
    private readonly propositionsOnVersesService: PropositionsOnVersesService,
    private readonly alertsService: AlertsService
  ) {}

  openCreateModal(): void {
    this.createPropositionData = { ...utils.propositionData };
    this.createPropositionData.versesId = [];
    this.creating = true;
  }

  closeCreateModal(): void {
    this.creating = false;
    this.isSubmitting = false;
    this.createPropositionData = { ...utils.propositionData };
  }

  createProposition(): void {
    if (this.isSubmitting) return;

    this.isSubmitting = true;
    this.createPropositionData.versesId = [this.verseId];

    this.propositionsOnVersesService
      .createProposition(this.createPropositionData)
      .subscribe({
        next: (proposition) => {
          if (!this.propositionsOnVerses) {
            this.propositionsOnVerses = [];
          }

          const newProp: PropositionOnVerse = {
            verseId: this.verseId,
            propositionId: proposition.propositionId,
            proposition: {
              propositionId: proposition.propositionId,
              propositionText: this.createPropositionData.propositionText,
              verseId: this.verseId,
              themesOnPropositions: [],
            },
          };

          this.propositionsOnVerses.push(newProp);
          this.creating = false;
          this.isSubmitting = false;
          this.createPropositionData = { ...utils.propositionData };
          this.alertsService.success(
            'Proposição cadastrada',
            'Nova proposição teológica associada com sucesso.'
          );
        },
        error: (error) => {
          this.isSubmitting = false;
          this.alertsService.error(
            'Erro ao cadastrar proposição',
            error?.message || 'Falha ao salvar a proposição teológica.'
          );
        },
      });
  }

  selectPropositionOnVerse(propositionOnVerse: PropositionOnVerse): void {
    if (
      this.selectedPropositionOnVerse?.propositionId ===
      propositionOnVerse.propositionId
    ) {
      this.selectedPropositionOnVerse = undefined;
      return;
    }

    this.selectedPropositionOnVerse = propositionOnVerse;

    this.propositionsOnVersesService
      .getAllThemesOnPropositionsByPropositionId(
        propositionOnVerse.propositionId
      )
      .subscribe({
        next: (themesOnPropositions) => {
          if (!propositionOnVerse.proposition) {
            propositionOnVerse.proposition = {
              propositionId: propositionOnVerse.propositionId,
              propositionText: '',
              verseId: propositionOnVerse.verseId,
            };
          }
          propositionOnVerse.proposition.themesOnPropositions =
            themesOnPropositions;
          this.selectedPropositionOnVerse = propositionOnVerse;
        },
        error: (error) => {
          this.alertsService.error(
            'Erro ao carregar temas',
            error?.message || 'Não foi possível carregar os temas da proposição.'
          );
        },
      });
  }
}
