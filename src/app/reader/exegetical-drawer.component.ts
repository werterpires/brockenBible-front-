import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  Output,
  PLATFORM_ID,
  SimpleChanges,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Book } from '../books/types';
import { Chapter } from '../chapters/types';
import { MorphologicalAnalysisOnOriginalsService } from '../morphological-analysis-on-originals/morphological-analysis-on-originals.service';
import { OriginalOnVerse } from '../originals-on-verses/types';
import { PropositionsOnVersesService } from '../propositions-on-verses/propositions-on-verses.service';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import {
  ExegeticalDrawerTab,
  ExegeticalMorphologyAnalysis,
  ExegeticalPropositionItem,
  ReaderVerse,
  ReaderWordToken,
} from './reader.types';

@Component({
  selector: 'app-exegetical-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './exegetical-drawer.component.html',
  styleUrl: './exegetical-drawer.component.css',
})
export class ExegeticalDrawerComponent implements OnChanges {
  private readonly morphService = inject(MorphologicalAnalysisOnOriginalsService);
  private readonly propositionsService = inject(PropositionsOnVersesService);
  private readonly alertsService = inject(AlertsService);
  private readonly platformId = inject(PLATFORM_ID);

  @Input() isOpen = false;
  @Input() selectedWord: ReaderWordToken | null = null;
  @Input() selectedVerse: ReaderVerse | null = null;
  @Input() selectedBook: Book | null = null;
  @Input() selectedChapter: Chapter | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() wordSelected = new EventEmitter<ReaderWordToken>();

  // State Signals
  readonly activeTab = signal<ExegeticalDrawerTab>('morphology');
  readonly activeOriginal = signal<OriginalOnVerse | null>(null);

  readonly morphologyAnalyses = signal<ExegeticalMorphologyAnalysis[]>([]);
  readonly isLoadingMorphology = signal<boolean>(false);
  readonly morphologyError = signal<string | null>(null);

  readonly propositions = signal<ExegeticalPropositionItem[]>([]);
  readonly isLoadingPropositions = signal<boolean>(false);
  readonly propositionsError = signal<string | null>(null);

  @HostListener('window:keydown.escape')
  handleEscape(): void {
    if (this.isOpen) {
      this.onClose();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && this.isOpen) {
      this.initData();
    } else if (
      this.isOpen &&
      (changes['selectedWord'] || changes['selectedVerse'])
    ) {
      this.initData();
    }
  }

  onClose(): void {
    this.close.emit();
  }

  setTab(tab: ExegeticalDrawerTab): void {
    this.activeTab.set(tab);
    if (tab === 'morphology' && !this.activeOriginal()) {
      this.resolveActiveOriginal();
    } else if (tab === 'propositions' && this.selectedVerse) {
      this.loadPropositions(this.selectedVerse.verseId);
    }
  }

  initData(): void {
    this.resolveActiveOriginal();
    if (this.selectedVerse) {
      this.loadPropositions(this.selectedVerse.verseId);
    }
  }

  private resolveActiveOriginal(): void {
    // 1. Check if selectedWord has original attached
    if (this.selectedWord?.original) {
      this.selectOriginal(this.selectedWord.original);
      return;
    }

    // 2. Fallback to first original of verse if present
    const verseOriginals = this.selectedVerse?.originalsOnVerse;
    if (verseOriginals && verseOriginals.length > 0) {
      this.selectOriginal(verseOriginals[0]);
      return;
    }

    // 3. No original available
    this.activeOriginal.set(null);
    this.morphologyAnalyses.set([]);
    this.morphologyError.set(null);
  }

  selectOriginal(original: OriginalOnVerse): void {
    this.activeOriginal.set(original);
    this.loadMorphology(original.originalId);
  }

  loadMorphology(originalId: number): void {
    this.isLoadingMorphology.set(true);
    this.morphologyError.set(null);
    this.morphologyAnalyses.set([]);

    this.morphService
      .getMorphologicalAnalysisByOriginalId(originalId)
      .pipe(
        catchError((err) => {
          console.warn('Erro ao carregar análises morfológicas:', err);
          this.morphologyError.set(
            'Não foi possível carregar a análise morfológica do servidor.'
          );
          return of([]);
        })
      )
      .subscribe((analysesOnOriginals) => {
        if (!analysesOnOriginals || analysesOnOriginals.length === 0) {
          this.isLoadingMorphology.set(false);
          this.morphologyAnalyses.set([]);
          return;
        }

        // For each analysis found, fetch its associated property values
        const valueRequests = analysesOnOriginals.map((item) =>
          this.morphService
            .getValuesOnMorphAnalysisByMorphAnalysisId(item.morphAnalysisId)
            .pipe(catchError(() => of([])))
        );

        forkJoin(valueRequests).subscribe({
          next: (valuesArrays) => {
            const enriched: ExegeticalMorphologyAnalysis[] =
              analysesOnOriginals.map((item, idx) => ({
                morphAnalysisId: item.morphAnalysisId,
                analysisName:
                  item.morphologicalAnalysis?.analysisName ||
                  `Análise Morfológica #${item.morphAnalysisId}`,
                values: valuesArrays[idx] || [],
              }));

            this.morphologyAnalyses.set(enriched);
            this.isLoadingMorphology.set(false);
          },
          error: (err) => {
            console.warn('Erro ao carregar valores das tags morfológicas:', err);
            this.isLoadingMorphology.set(false);
          },
        });
      });
  }

  loadPropositions(verseId: number): void {
    this.isLoadingPropositions.set(true);
    this.propositionsError.set(null);
    this.propositions.set([]);

    this.propositionsService
      .getPropositionsOnVersesByVerseId(verseId)
      .pipe(
        catchError((err) => {
          console.warn('Erro ao carregar proposições:', err);
          this.propositionsError.set(
            'Não foi possível carregar as proposições deste versículo.'
          );
          return of([]);
        })
      )
      .subscribe((propositionsOnVerses) => {
        if (!propositionsOnVerses || propositionsOnVerses.length === 0) {
          this.isLoadingPropositions.set(false);
          this.propositions.set([]);
          return;
        }

        const items: ExegeticalPropositionItem[] = propositionsOnVerses.map(
          (pov) => ({
            propositionId: pov.propositionId,
            propositionText:
              pov.proposition?.propositionText || `Proposição #${pov.propositionId}`,
            themes: [],
            isLoadingThemes: true,
          })
        );

        this.propositions.set(items);
        this.isLoadingPropositions.set(false);

        // Fetch themes for each proposition
        items.forEach((item) => {
          this.propositionsService
            .getAllThemesOnPropositionsByPropositionId(item.propositionId)
            .pipe(catchError(() => of([])))
            .subscribe((themes) => {
              item.themes = themes;
              item.isLoadingThemes = false;
              this.propositions.update((list) => [...list]);
            });
        });
      });
  }

  isHebrewText(text?: string): boolean {
    if (!text) return false;
    // Hebrew Unicode Block Range \u0590-\u05FF
    return /[\u0590-\u05FF]/.test(text);
  }

  copyLemmaCitation(): void {
    const orig = this.activeOriginal();
    const verse = this.selectedVerse;
    const book = this.selectedBook;
    const chapter = this.selectedChapter;

    if (!orig) return;

    const lemmaName = orig.original?.originalName || '';
    const meaning = orig.original?.originalMeaning || '';
    const root = orig.original?.root?.rootWord || '';
    const ref = `${book?.bookReducedName || ''} ${chapter?.chapterNumber || ''}:${
      verse?.verseNumber || ''
    }`;

    const text = `${lemmaName} (${meaning})${root ? ` [Raiz: ${root}]` : ''} - ${ref}`;

    if (isPlatformBrowser(this.platformId) && navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        this.alertsService.success('Lema copiado!', text);
      });
    }
  }

  copyProposition(item: ExegeticalPropositionItem): void {
    const verse = this.selectedVerse;
    const book = this.selectedBook;
    const chapter = this.selectedChapter;
    const ref = `${book?.bookReducedName || ''} ${chapter?.chapterNumber || ''}:${
      verse?.verseNumber || ''
    }`;

    const text = `"${item.propositionText}" (${ref})`;

    if (isPlatformBrowser(this.platformId) && navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        this.alertsService.success('Proposição copiada!', text);
      });
    }
  }

  copyFullStudy(): void {
    const orig = this.activeOriginal();
    const verse = this.selectedVerse;
    const book = this.selectedBook;
    const chapter = this.selectedChapter;
    const ref = `${book?.bookReducedName || ''} ${chapter?.chapterNumber || ''}:${
      verse?.verseNumber || ''
    }`;

    const lines: string[] = [`=== Workspace Exegético - ${ref} ===`];

    if (verse) {
      lines.push(`Texto: "${verse.verseTranslation}"`);
    }

    if (orig?.original) {
      lines.push(
        `Lema Original: ${orig.original.originalName} (${orig.original.originalMeaning})`
      );
      if (orig.original.root) {
        lines.push(
          `Raiz: ${orig.original.root.rootWord} - ${orig.original.root.rootMeaning}`
        );
      }
      if (orig.apparatus) {
        lines.push(`Aparato Crítico: "${orig.apparatus}"`);
      }
    }

    const analyses = this.morphologyAnalyses();
    if (analyses.length > 0) {
      lines.push('Tags Morfológicas:');
      analyses.forEach((a) => {
        const tagSummary = a.values
          .map(
            (v) =>
              `${v.possiblePropertyValue?.wordsProperty?.wordsPropertyName}: ${v.possiblePropertyValue?.value}`
          )
          .join(', ');
        lines.push(`  [${a.analysisName}] ${tagSummary}`);
      });
    }

    const props = this.propositions();
    if (props.length > 0) {
      lines.push('Proposições & Temas:');
      props.forEach((p, idx) => {
        const themesStr = p.themes
          .map((t) => t.theme?.themeText)
          .filter(Boolean)
          .join(', ');
        lines.push(
          `  ${idx + 1}. "${p.propositionText}"${
            themesStr ? ` (Temas: ${themesStr})` : ''
          }`
        );
      });
    }

    const fullContent = lines.join('\n');
    if (isPlatformBrowser(this.platformId) && navigator.clipboard) {
      navigator.clipboard.writeText(fullContent).then(() => {
        this.alertsService.success('Estudo exegético copiado!', ref);
      });
    }
  }
}
