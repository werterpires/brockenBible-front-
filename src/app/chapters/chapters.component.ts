import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import { CustomFormComponent } from '../shared/components/custom-form/custom-form.component';
import { CustomInputComponent } from '../shared/components/custom-input/custom-input.component';
import * as validators from '../shared/components/custom-input/validators';
import { VersesComponent } from '../verses/verses.component';
import { ChaptersService } from './chapters.service';
import * as utils from './chapters.utils';
import { Chapter, CreateChapter } from './types';

@Component({
  selector: 'app-chapters',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    VersesComponent,
    CustomFormComponent,
    CustomInputComponent,
  ],
  templateUrl: './chapters.component.html',
  styleUrl: './chapters.component.css',
})
export class ChaptersComponent {
  @Input() chapters: Chapter[] = [];
  @Input() bookId!: number;

  selectedChapter: Chapter | undefined;
  createChapterData: CreateChapter = { ...utils.createChapterData };
  validators = validators;
  creating = false;
  isSubmitting = false;
  isLoadingVerses = false;
  loadingChapterId: number | null = null;

  constructor(
    private readonly chaptersService: ChaptersService,
    private readonly alertsService: AlertsService,
    private readonly router: Router
  ) {}

  selectChapter(chapter: Chapter): void {
    // Bidirectional toggle: collapse if already selected
    if (this.selectedChapter?.chapterId === chapter.chapterId) {
      this.selectedChapter = undefined;
      return;
    }

    this.selectedChapter = chapter;
    this.isLoadingVerses = true;
    this.loadingChapterId = chapter.chapterId;

    this.chaptersService.getVersesByChapterId(chapter.chapterId).subscribe({
      next: (verses) => {
        chapter.verses = verses;
        this.selectedChapter = chapter;
        this.isLoadingVerses = false;
        this.loadingChapterId = null;
      },
      error: (error) => {
        this.isLoadingVerses = false;
        this.loadingChapterId = null;
        this.alertsService.error(
          'Erro ao carregar versículos',
          error?.message ||
            'Não foi possível carregar os versículos do capítulo selecionado.'
        );
      },
    });
  }

  openInReader(chapter: Chapter, event?: Event): void {
    if (event?.stopPropagation) {
      event.stopPropagation();
    }
    this.router.navigate(['/reader'], {
      queryParams: {
        bookId: this.bookId,
        chapterId: chapter.chapterId,
      },
    });
  }

  openCreateModal(): void {
    this.createChapterData = { ...utils.createChapterData };
    this.creating = true;
  }

  closeCreateModal(): void {
    this.creating = false;
    this.isSubmitting = false;
    this.createChapterData = { ...utils.createChapterData };
  }

  createChapter(): void {
    if (this.isSubmitting) return;

    this.isSubmitting = true;
    this.createChapterData.chapterNumber = Number(
      this.createChapterData.chapterNumber
    );
    this.createChapterData.bookId = this.bookId;

    this.chaptersService.createChapter(this.createChapterData).subscribe({
      next: (chapter) => {
        if (!this.chapters) {
          this.chapters = [];
        }
        utils.insertChapter(this.chapters, chapter);

        this.creating = false;
        this.isSubmitting = false;
        this.createChapterData = { ...utils.createChapterData };
        this.alertsService.success(
          'Capítulo criado',
          `Capítulo ${chapter.chapterNumber} cadastrado com sucesso.`
        );
      },
      error: (error) => {
        this.isSubmitting = false;
        this.alertsService.error(
          'Erro ao cadastrar capítulo',
          error?.message || 'Não foi possível cadastrar o capítulo.'
        );
      },
    });
  }
}
