import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MorphologicalAnalysisOnOriginalsComponent } from '../morphological-analysis-on-originals/morphological-analysis-on-originals.component';
import { RootsComponent } from '../roots/roots.component';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import { OriginalsOnVersesService } from './originals-on-verses.service';
import { OriginalOnVerse } from './types';

@Component({
  selector: 'app-originals-on-verses',
  standalone: true,
  imports: [
    CommonModule,
    MorphologicalAnalysisOnOriginalsComponent,
    RootsComponent,
  ],
  templateUrl: './originals-on-verses.component.html',
  styleUrl: './originals-on-verses.component.css',
})
export class OriginalsOnVersesComponent {
  @Input() originalsOnVerse: OriginalOnVerse[] = [];
  selectedOriginalOnVerse: OriginalOnVerse | undefined;

  constructor(
    private readonly originalsOnVersesService: OriginalsOnVersesService,
    private readonly alertsService: AlertsService
  ) {}

  isHebrewText(text?: string): boolean {
    if (!text) return false;
    return /[\u0590-\u05FF]/.test(text);
  }

  addOriginalTerm(): void {
    this.alertsService.info(
      'Aparato Original',
      'O cadastro e alinhamento de termos no aparato original com lemas e morfologia é gerenciado pelo workspace de estudo exegético.'
    );
  }

  selectOriginalOnVerse(originalOnVerse: OriginalOnVerse): void {
    if (
      this.selectedOriginalOnVerse?.originalId === originalOnVerse.originalId
    ) {
      this.selectedOriginalOnVerse = undefined;
      return;
    }

    this.selectedOriginalOnVerse = originalOnVerse;
    this.originalsOnVersesService
      .getAllMorphologicalAnalysisOnOriginalsByOriginalId(
        originalOnVerse.originalId
      )
      .subscribe({
        next: (morphAnalysisOnVerse) => {
          if (!originalOnVerse.original) {
            originalOnVerse.original = {
              originalId: originalOnVerse.originalId,
              originalName: '',
              originalMeaning: '',
              rootId: 0,
              root: { rootId: 0, rootWord: '', rootMeaning: '' },
            };
          }

          originalOnVerse.original.morphologicalAnalysisOnOriginals =
            morphAnalysisOnVerse;
          this.selectedOriginalOnVerse = originalOnVerse;
        },
        error: (error) => {
          this.alertsService.error(
            'Erro ao carregar morfologia',
            error?.message ||
              'Não foi possível carregar a análise morfológica do termo original.'
          );
        },
      });
  }
}
