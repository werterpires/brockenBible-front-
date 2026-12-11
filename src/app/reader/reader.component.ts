import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BooksService } from '../books/books.service';
import { Book } from '../books/types';
import { ChaptersService } from '../chapters/chapters.service';
import { Chapter } from '../chapters/types';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import { Paginator } from '../shared/types';
import { VersesService } from '../verses/verses.service';
import { Verse, Version } from '../verses/types';
import { VersionsService } from '../versions/versions.service';
import { ExegeticalDrawerComponent } from './exegetical-drawer.component';
import {
  BookGroup,
  ReaderFontSize,
  ReaderLayoutStyle,
  ReaderVerse,
  ReaderViewMode,
  ReaderWordToken,
} from './reader.types';

@Component({
  selector: 'app-reader',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ExegeticalDrawerComponent],
  templateUrl: './reader.component.html',
  styleUrl: './reader.component.css',
})
export class ReaderComponent implements OnInit {
  private readonly booksService = inject(BooksService);
  private readonly chaptersService = inject(ChaptersService);
  private readonly versesService = inject(VersesService);
  private readonly versionsService = inject(VersionsService);
  private readonly alertsService = inject(AlertsService);
  private readonly platformId = inject(PLATFORM_ID);

  // Core Data Signals
  readonly books = signal<Book[]>([]);
  readonly chapters = signal<Chapter[]>([]);
  readonly verses = signal<ReaderVerse[]>([]);
  readonly versions = signal<Version[]>([]);

  // Selection Signals
  readonly selectedBookId = signal<number | null>(null);
  readonly selectedChapterId = signal<number | null>(null);
  readonly selectedPrimaryVersionId = signal<number | null>(null);
  readonly selectedSecondaryVersionId = signal<number | null>(null);
  readonly selectedWordToken = signal<ReaderWordToken | null>(null);
  readonly selectedVerse = signal<ReaderVerse | null>(null);

  // UI Engine State Signals
  readonly viewMode = signal<ReaderViewMode>('single');
  readonly layoutStyle = signal<ReaderLayoutStyle>('paragraph');
  readonly fontSize = signal<ReaderFontSize>('lg');
  readonly showVerseNumbers = signal<boolean>(true);
  readonly showApparatusIndicators = signal<boolean>(true);

  // Popover / Drawer States
  readonly isBookPickerOpen = signal<boolean>(false);
  readonly isChapterPickerOpen = signal<boolean>(false);
  readonly isExegeticalDrawerOpen = signal<boolean>(false);
  readonly bookSearch = signal<string>('');

  // Status Signals
  readonly isLoadingBooks = signal<boolean>(false);
  readonly isLoadingChapters = signal<boolean>(false);
  readonly isLoadingVerses = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  // Computed Values
  readonly selectedBook = computed(() => {
    const id = this.selectedBookId();
    if (!id) return null;
    return this.books().find((b) => b.bookId === id) || null;
  });

  readonly selectedChapter = computed(() => {
    const id = this.selectedChapterId();
    if (!id) return null;
    return this.chapters().find((c) => c.chapterId === id) || null;
  });

  readonly selectedPrimaryVersion = computed(() => {
    const id = this.selectedPrimaryVersionId();
    if (!id) return null;
    return this.versions().find((v) => v.versionId === id) || null;
  });

  readonly selectedSecondaryVersion = computed(() => {
    const id = this.selectedSecondaryVersionId();
    if (!id) return null;
    return this.versions().find((v) => v.versionId === id) || null;
  });

  readonly filteredBooks = computed(() => {
    const query = this.bookSearch().trim().toLowerCase();
    const list = this.books();
    if (!query) return list;
    return list.filter(
      (b) =>
        b.bookCompleteName.toLowerCase().includes(query) ||
        b.bookReducedName.toLowerCase().includes(query) ||
        b.bookAbbr.toLowerCase().includes(query)
    );
  });

  readonly groupedBooks = computed<BookGroup[]>(() => {
    const list = this.filteredBooks();
    const ot = list.filter((b) => b.testament === 'Antigo');
    const nt = list.filter((b) => b.testament === 'Novo');
    const groups: BookGroup[] = [];
    if (ot.length > 0) {
      groups.push({ name: 'Antigo Testamento', testament: 'Antigo', books: ot });
    }
    if (nt.length > 0) {
      groups.push({ name: 'Novo Testamento', testament: 'Novo', books: nt });
    }
    return groups;
  });

  readonly currentChapterIndex = computed(() => {
    const currentId = this.selectedChapterId();
    if (!currentId) return -1;
    return this.chapters().findIndex((c) => c.chapterId === currentId);
  });

  readonly hasPreviousChapter = computed(() => this.currentChapterIndex() > 0);

  readonly hasNextChapter = computed(() => {
    const idx = this.currentChapterIndex();
    return idx >= 0 && idx < this.chapters().length - 1;
  });

  readonly fontSizeClass = computed(() => {
    switch (this.fontSize()) {
      case 'sm':
        return 'text-base leading-relaxed';
      case 'base':
        return 'text-lg leading-relaxed';
      case 'lg':
        return 'text-xl leading-loose';
      case 'xl':
        return 'text-2xl leading-loose';
      case '2xl':
        return 'text-3xl leading-loose';
      default:
        return 'text-xl leading-loose';
    }
  });

  ngOnInit(): void {
    this.loadVersions();
    this.loadBooks();
  }

  // --- Data Loading Operations ---

  loadBooks(): void {
    this.isLoadingBooks.set(true);
    this.errorMessage.set(null);

    const paginator: Paginator = {
      limit: 100,
      offset: 0,
      orderBy: 'book_position',
      direction: 'asc',
    };

    this.booksService.getBooks(paginator).subscribe({
      next: (books) => {
        this.books.set(books);
        this.isLoadingBooks.set(false);

        // Select the first book by default if none is selected
        if (books.length > 0 && !this.selectedBookId()) {
          this.selectBook(books[0].bookId);
        }
      },
      error: (err) => {
        console.warn('Erro ao carregar livros do backend:', err);
        this.isLoadingBooks.set(false);
        this.errorMessage.set('Não foi possível conectar ao servidor para carregar o cânon.');
      },
    });
  }

  loadVersions(): void {
    const paginator: Paginator = {
      limit: 50,
      offset: 0,
      orderBy: 'version_id',
      direction: 'asc',
    };

    this.versionsService.getVersions(paginator).subscribe({
      next: (versions) => {
        this.versions.set(versions);
        // Default secondary version to NVI (id 3) or first available
        if (versions.length > 0 && !this.selectedSecondaryVersionId()) {
          const defaultSec = versions.find((v) => v.versionAbbr === 'NVI') || versions[0];
          this.selectedSecondaryVersionId.set(defaultSec.versionId);
        }
      },
      error: (err) => {
        console.warn('Erro ao carregar versões:', err);
      },
    });
  }

  selectBook(bookId: number): void {
    this.selectedBookId.set(bookId);
    this.isBookPickerOpen.set(false);
    this.clearSelection();
    this.closeExegeticalDrawer();
    this.loadChapters(bookId);
  }

  loadChapters(bookId: number): void {
    this.isLoadingChapters.set(true);
    this.chapters.set([]);
    this.selectedChapterId.set(null);
    this.verses.set([]);

    this.chaptersService.getChaptersByBookId(bookId).subscribe({
      next: (chapters) => {
        this.chapters.set(chapters);
        this.isLoadingChapters.set(false);

        if (chapters.length > 0) {
          this.selectChapter(chapters[0].chapterId);
        }
      },
      error: (err) => {
        console.warn('Erro ao carregar capítulos do livro:', err);
        this.isLoadingChapters.set(false);
      },
    });
  }

  selectChapter(chapterId: number): void {
    this.selectedChapterId.set(chapterId);
    this.isChapterPickerOpen.set(false);
    this.clearSelection();
    this.closeExegeticalDrawer();
    this.loadVerses(chapterId);

    // Scroll to top safely in browser
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  loadVerses(chapterId: number): void {
    this.isLoadingVerses.set(true);
    this.errorMessage.set(null);

    this.chaptersService.getVersesByChapterId(chapterId).subscribe({
      next: (rawVerses) => {
        const readerVerses: ReaderVerse[] = rawVerses.map((v) => ({
          ...v,
          tokens: this.tokenizeText(v.verseId, v.verseNumber, v.verseTranslation),
          versionTokensMap: {},
          versionTextMap: {},
          isEnriched: false,
        }));

        this.verses.set(readerVerses);
        this.isLoadingVerses.set(false);

        // Enrich verses with versions and original words concurrently
        this.enrichVerses(readerVerses);
      },
      error: (err) => {
        console.warn('Erro ao carregar versículos:', err);
        this.isLoadingVerses.set(false);
        this.errorMessage.set('Não foi possível carregar o texto bíblico deste capítulo.');
      },
    });
  }

  /**
   * Enriches loaded verses with their versions and original words apparatus
   */
  private enrichVerses(versesList: ReaderVerse[]): void {
    if (versesList.length === 0) return;

    versesList.forEach((verse) => {
      forkJoin({
        versions: this.versesService
          .getVersesOnVersionsByVerseId(verse.verseId)
          .pipe(catchError(() => of([]))),
        originals: this.versesService
          .getOriginalsOnVerseByVerseId(verse.verseId)
          .pipe(catchError(() => of([]))),
      }).subscribe(({ versions, originals }) => {
        verse.verseOnVersions = versions;
        verse.originalsOnVerse = originals;
        verse.versionTextMap = {};
        verse.versionTokensMap = {};

        // Map version texts & tokenize each version
        versions.forEach((ver) => {
          if (verse.versionTextMap && verse.versionTokensMap) {
            verse.versionTextMap[ver.versionId] = ver.verseText;
            verse.versionTokensMap[ver.versionId] = this.tokenizeText(
              verse.verseId,
              verse.verseNumber,
              ver.verseText,
              originals
            );
          }
        });

        // Re-tokenize base translation with matched originals
        verse.tokens = this.tokenizeText(
          verse.verseId,
          verse.verseNumber,
          verse.verseTranslation,
          originals
        );

        verse.isEnriched = true;

        // Trigger signal update with mutated list clone
        this.verses.update((list) => [...list]);
      });
    });
  }

  // --- Tokenizer Engine ---

  tokenizeText(
    verseId: number,
    verseNumber: number,
    text: string,
    originals?: import('../originals-on-verses/types').OriginalOnVerse[]
  ): ReaderWordToken[] {
    if (!text) return [];

    const rawTokens = text.trim().split(/\s+/);
    return rawTokens.map((rawWord, index) => {
      // Split leading and trailing punctuation
      const leadingMatch = rawWord.match(/^([«"'({\[]+)/);
      const trailingMatch = rawWord.match(/([,.;:!?»"')}\]]+)$/);

      const leadingPunctuation = leadingMatch ? leadingMatch[1] : '';
      const trailingPunctuation = trailingMatch ? trailingMatch[1] : '';

      const cleanWord = rawWord
        .replace(/^([«"'({\[]+)/, '')
        .replace(/([,.;:!?»"')}\]]+)$/, '');

      const wordPosition = index + 1;

      // Find matching original word if present by position or keyword
      const matchedOriginal = originals?.find(
        (o) => o.wordPosition === wordPosition
      );

      return {
        rawWord,
        cleanWord,
        leadingPunctuation,
        trailingPunctuation,
        wordPosition,
        tokenIndex: index,
        verseId,
        verseNumber,
        original: matchedOriginal,
      };
    });
  }

  // --- Interactive Word & Verse Selection ---

  selectWord(token: ReaderWordToken, verse: ReaderVerse, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.selectedWordToken.set(token);
    this.selectedVerse.set(verse);
  }

  clearSelection(): void {
    this.selectedWordToken.set(null);
    this.selectedVerse.set(null);
  }

  isSelectedWord(token: ReaderWordToken): boolean {
    const selected = this.selectedWordToken();
    if (!selected) return false;
    return (
      selected.verseId === token.verseId &&
      selected.tokenIndex === token.tokenIndex &&
      selected.wordPosition === token.wordPosition
    );
  }

  // --- Reading Controls & Layout Toggles ---

  toggleViewMode(): void {
    this.viewMode.update((mode) => (mode === 'single' ? 'parallel' : 'single'));
  }

  setLayoutStyle(style: ReaderLayoutStyle): void {
    this.layoutStyle.set(style);
  }

  toggleVerseNumbers(): void {
    this.showVerseNumbers.update((v) => !v);
  }

  toggleApparatusIndicators(): void {
    this.showApparatusIndicators.update((v) => !v);
  }

  increaseFontSize(): void {
    const sizes: ReaderFontSize[] = ['sm', 'base', 'lg', 'xl', '2xl'];
    const currentIdx = sizes.indexOf(this.fontSize());
    if (currentIdx < sizes.length - 1) {
      this.fontSize.set(sizes[currentIdx + 1]);
    }
  }

  decreaseFontSize(): void {
    const sizes: ReaderFontSize[] = ['sm', 'base', 'lg', 'xl', '2xl'];
    const currentIdx = sizes.indexOf(this.fontSize());
    if (currentIdx > 0) {
      this.fontSize.set(sizes[currentIdx - 1]);
    }
  }

  goToPreviousChapter(): void {
    const idx = this.currentChapterIndex();
    if (idx > 0) {
      const prev = this.chapters()[idx - 1];
      this.selectChapter(prev.chapterId);
    }
  }

  goToNextChapter(): void {
    const idx = this.currentChapterIndex();
    if (idx >= 0 && idx < this.chapters().length - 1) {
      const next = this.chapters()[idx + 1];
      this.selectChapter(next.chapterId);
    }
  }

  // --- Version Pickers ---

  selectPrimaryVersion(versionId: number | null): void {
    this.selectedPrimaryVersionId.set(versionId);
  }

  selectSecondaryVersion(versionId: number | null): void {
    this.selectedSecondaryVersionId.set(versionId);
  }

  getVerseTokensForVersion(
    verse: ReaderVerse,
    versionId: number | null
  ): ReaderWordToken[] {
    if (!versionId) {
      return verse.tokens;
    }
    if (verse.versionTokensMap && verse.versionTokensMap[versionId]) {
      return verse.versionTokensMap[versionId];
    }
    return verse.tokens;
  }

  getVerseTextForVersion(verse: ReaderVerse, versionId: number | null): string {
    if (!versionId) {
      return verse.verseTranslation;
    }
    if (verse.versionTextMap && verse.versionTextMap[versionId]) {
      return verse.versionTextMap[versionId];
    }
    return verse.verseTranslation;
  }

  // --- Clipboard / Copy Support ---

  copySelectedWord(): void {
    const token = this.selectedWordToken();
    const verse = this.selectedVerse();
    const book = this.selectedBook();
    const chapter = this.selectedChapter();

    if (!token || !verse) return;

    const citation = `${token.cleanWord} (${book?.bookReducedName || ''} ${
      chapter?.chapterNumber || ''
    }:${verse.verseNumber})`;

    if (isPlatformBrowser(this.platformId) && navigator.clipboard) {
      navigator.clipboard.writeText(citation).then(() => {
        this.alertsService.success('Palavra copiada!', citation);
      });
    }
  }

  copyVerseText(verse: ReaderVerse): void {
    const book = this.selectedBook();
    const chapter = this.selectedChapter();
    const text = verse.verseTranslation;
    const citation = `"${text}" (${book?.bookReducedName || ''} ${
      chapter?.chapterNumber || ''
    }:${verse.verseNumber})`;

    if (isPlatformBrowser(this.platformId) && navigator.clipboard) {
      navigator.clipboard.writeText(citation).then(() => {
        this.alertsService.success('Versículo copiado!', citation);
      });
    }
  }

  toggleBookPicker(): void {
    this.isBookPickerOpen.update((open) => !open);
    this.isChapterPickerOpen.set(false);
  }

  toggleChapterPicker(): void {
    this.isChapterPickerOpen.update((open) => !open);
    this.isBookPickerOpen.set(false);
  }

  // --- Exegetical Drawer Operations ---

  openExegeticalDrawer(
    token?: ReaderWordToken | null,
    verse?: ReaderVerse | null
  ): void {
    if (token) {
      this.selectedWordToken.set(token);
    }
    if (verse) {
      this.selectedVerse.set(verse);
    } else if (token && !this.selectedVerse()) {
      const parentVerse = this.verses().find(
        (v) => v.verseId === token.verseId
      );
      if (parentVerse) {
        this.selectedVerse.set(parentVerse);
      }
    } else if (!this.selectedVerse() && this.verses().length > 0) {
      this.selectedVerse.set(this.verses()[0]);
    }
    this.isExegeticalDrawerOpen.set(true);
  }

  closeExegeticalDrawer(): void {
    this.isExegeticalDrawerOpen.set(false);
  }

  toggleExegeticalDrawer(): void {
    if (this.isExegeticalDrawerOpen()) {
      this.closeExegeticalDrawer();
    } else {
      this.openExegeticalDrawer(
        this.selectedWordToken(),
        this.selectedVerse()
      );
    }
  }
}

