import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { OriginalsOnVersesComponent } from '../originals-on-verses/originals-on-verses.component';
import { PropositionsOnVersesComponent } from '../propositions-on-verses/propositions-on-verses.component';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import { CustomFormComponent } from '../shared/components/custom-form/custom-form.component';
import { CustomInputComponent } from '../shared/components/custom-input/custom-input.component';
import * as validators from '../shared/components/custom-input/validators';
import { VersesOnVersionsComponent } from '../verses-on-versions/verses-on-versions.component';
import { CreateVerse, Verse, VerseDissectionTab } from './types';
import { VersesService } from './verses.service';
import * as utils from './verses.utils';

@Component({
  selector: 'app-verses',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    VersesOnVersionsComponent,
    PropositionsOnVersesComponent,
    OriginalsOnVersesComponent,
    CustomFormComponent,
    CustomInputComponent,
  ],
  templateUrl: './verses.component.html',
  styleUrl: './verses.component.css',
})
export class VersesComponent {
  @Input() verses: Verse[] = [];
  @Input() chapterId!: number;

  selectedVerse: Verse | undefined;
  createVerseData: CreateVerse = { ...utils.createVerseData };
  creating = false;
  isSubmitting = false;
  isLoadingDetails = false;
  loadingVerseId: number | null = null;
  activeTab: VerseDissectionTab = 'versions';
  validators = validators;

  constructor(
    private readonly versesService: VersesService,
    private readonly alertsService: AlertsService
  ) {}

  selectVerse(verse: Verse): void {
    // Bidirectional toggle: collapse if already selected
    if (this.selectedVerse?.verseId === verse.verseId) {
      this.selectedVerse = undefined;
      this.isLoadingDetails = false;
      this.loadingVerseId = null;
      return;
    }

    this.selectedVerse = verse;
    this.isLoadingDetails = true;
    this.loadingVerseId = verse.verseId;

    forkJoin({
      versesOnVersions: this.versesService.getVersesOnVersionsByVerseId(
        verse.verseId
      ),
      propositionsOnVerse: this.versesService.getPropositionsOnVersesByVerseId(
        verse.verseId
      ),
      originalsOnVerse: this.versesService.getOriginalsOnVerseByVerseId(
        verse.verseId
      ),
    }).subscribe({
      next: ({ versesOnVersions, propositionsOnVerse, originalsOnVerse }) => {
        verse.verseOnVersions = versesOnVersions;
        verse.propositionsOnVerse = propositionsOnVerse;
        verse.originalsOnVerse = originalsOnVerse;
        this.selectedVerse = verse;
        this.isLoadingDetails = false;
        this.loadingVerseId = null;
      },
      error: (error) => {
        this.isLoadingDetails = false;
        this.loadingVerseId = null;
        this.alertsService.error(
          'Erro ao carregar aparato do versículo',
          error?.message ||
            'Não foi possível carregar as informações do versículo selecionado.'
        );
      },
    });
  }

  setTab(tab: VerseDissectionTab): void {
    this.activeTab = tab;
  }

  openCreateModal(): void {
    this.createVerseData = { ...utils.createVerseData };
    this.creating = true;
  }

  closeCreateModal(): void {
    this.creating = false;
    this.isSubmitting = false;
    this.createVerseData = { ...utils.createVerseData };
  }

  createVerse(): void {
    if (this.isSubmitting) return;

    this.isSubmitting = true;
    this.createVerseData.chapterId = this.chapterId;
    this.createVerseData.verseNumber = Number(this.createVerseData.verseNumber);

    this.versesService.createVerse(this.createVerseData).subscribe({
      next: (verse) => {
        if (!this.verses) {
          this.verses = [];
        }

        const index = this.verses.findIndex(
          (v) => v.verseNumber > verse.verseNumber
        );

        if (index === -1) {
          this.verses.push(verse);
        } else {
          this.verses.splice(index, 0, verse);
        }

        this.creating = false;
        this.isSubmitting = false;
        this.createVerseData = { ...utils.createVerseData };
        this.alertsService.success(
          'Versículo cadastrado',
          `Versículo ${verse.verseNumber} cadastrado com sucesso.`
        );
      },
      error: (error) => {
        this.isSubmitting = false;
        this.alertsService.error(
          'Erro ao cadastrar versículo',
          error?.message || 'Não foi possível cadastrar o versículo.'
        );
      },
    });
  }
}
