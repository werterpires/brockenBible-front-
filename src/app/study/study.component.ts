import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  ElementRef,
  HostListener,
  OnInit,
  PLATFORM_ID,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BooksService } from '../books/books.service';
import { Book } from '../books/types';
import { BookGroup } from '../reader/reader.types';
import { Paginator } from '../shared/types';
import { CorrelationCardComponent } from './correlation-card.component';
import { CorrelationCardItem } from './correlation-card.types';
import { StudyService } from './study.service';
import { BookCorrelations } from './types';

@Component({
  selector: 'app-study',
  standalone: true,
  imports: [CommonModule, FormsModule, CorrelationCardComponent],
  templateUrl: './study.component.html',
})
export class StudyComponent implements OnInit {
  private readonly booksService = inject(BooksService);
  private readonly studyService = inject(StudyService);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('searchInput') private searchInput?: ElementRef<HTMLInputElement>;
  @ViewChild('triggerButton') private triggerButton?: ElementRef<HTMLButtonElement>;

  // Data
  readonly books = signal<Book[]>([]);
  readonly correlations = signal<BookCorrelations | null>(null);

  // Selection & modal state
  readonly selectedBookId = signal<number | null>(null);
  readonly isBookModalOpen = signal<boolean>(false);
  readonly bookSearch = signal<string>('');
  readonly activeIndex = signal<number>(0);

  // Status
  readonly isLoadingBooks = signal<boolean>(false);
  readonly isLoadingCorrelations = signal<boolean>(false);
  readonly booksError = signal<string | null>(null);
  readonly correlationsError = signal<string | null>(null);

  readonly selectedBook = computed(() => {
    const id = this.selectedBookId();
    if (id === null) return null;
    return this.books().find((b) => b.bookId === id) ?? null;
  });

  readonly selectedTestamentLabel = computed(() => {
    const book = this.selectedBook();
    if (!book) return '';
    return book.testament === 'Antigo' ? 'Antigo Testamento' : 'Novo Testamento';
  });

  // Backend shapes normalized into the rows rendered by the correlation cards
  readonly themeItems = computed<CorrelationCardItem[]>(() =>
    (this.correlations()?.themes ?? []).map((t) => ({
      id: t.themeId,
      label: t.themeText,
      secondary: t.themeDescription,
      occurrences: t.occurrences,
    }))
  );

  readonly originalItems = computed<CorrelationCardItem[]>(() =>
    (this.correlations()?.originals ?? []).map((o) => ({
      id: o.originalId,
      label: o.originalName,
      secondary: o.originalMeaning,
      occurrences: o.occurrences,
    }))
  );

  readonly rootItems = computed<CorrelationCardItem[]>(() =>
    (this.correlations()?.roots ?? []).map((r) => ({
      id: r.rootId,
      label: r.rootWord,
      secondary: r.rootMeaning,
      occurrences: r.occurrences,
    }))
  );

  readonly etymologicalGroupItems = computed<CorrelationCardItem[]>(() =>
    (this.correlations()?.etymologicalGroups ?? []).map((g) => ({
      id: g.etymGroupId,
      label: g.etymGroupName,
      secondary: g.etymGroupDescription,
      tag: g.groupRoot,
      occurrences: g.occurrences,
    }))
  );

  // Same filter criteria as ReaderComponent: complete name, reduced name, abbreviation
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

  // Same grouping as ReaderComponent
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

  // Visual order of the list (OT then NT), used for keyboard navigation
  readonly navigableBooks = computed(() =>
    this.groupedBooks().flatMap((g) => g.books)
  );

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.isLoadingBooks.set(true);
    this.booksError.set(null);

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
      },
      error: (err) => {
        console.warn('Erro ao carregar livros do backend:', err);
        this.isLoadingBooks.set(false);
        this.booksError.set('Não foi possível carregar a lista de livros.');
      },
    });
  }

  // --- Modal ---

  openBookModal(): void {
    this.bookSearch.set('');
    this.activeIndex.set(this.initialActiveIndex());
    this.isBookModalOpen.set(true);

    // Focus only in the browser (SSR-safe); wait for the dialog to render.
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => this.searchInput?.nativeElement.focus());
    }
  }

  @HostListener('document:keydown.escape')
  closeBookModal(): void {
    if (!this.isBookModalOpen()) return;
    this.isBookModalOpen.set(false);

    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => this.triggerButton?.nativeElement.focus());
    }
  }

  onSearchChange(value: string): void {
    this.bookSearch.set(value);
    this.activeIndex.set(0);
  }

  onDialogKeydown(event: KeyboardEvent): void {
    const total = this.navigableBooks().length;
    if (event.key === 'ArrowDown' && total > 0) {
      event.preventDefault();
      this.activeIndex.update((i) => (i + 1) % total);
      this.scrollActiveIntoView();
    } else if (event.key === 'ArrowUp' && total > 0) {
      event.preventDefault();
      this.activeIndex.update((i) => (i - 1 + total) % total);
      this.scrollActiveIntoView();
    } else if (
      event.key === 'Enter' &&
      event.target === this.searchInput?.nativeElement
    ) {
      const book = this.navigableBooks()[this.activeIndex()];
      if (book) {
        event.preventDefault();
        this.selectBook(book.bookId);
      }
    }
  }

  isActiveBook(book: Book): boolean {
    return this.navigableBooks()[this.activeIndex()]?.bookId === book.bookId;
  }

  // --- Selection ---

  selectBook(bookId: number): void {
    this.selectedBookId.set(bookId);
    this.closeBookModal();
    this.loadCorrelations(bookId);
  }

  private loadCorrelations(bookId: number): void {
    this.correlations.set(null);
    this.correlationsError.set(null);
    this.isLoadingCorrelations.set(true);

    this.studyService.getBookCorrelations(bookId).subscribe({
      next: (data) => {
        // Ignore late responses for a book that is no longer selected
        if (this.selectedBookId() !== bookId) return;
        this.correlations.set(data);
        this.isLoadingCorrelations.set(false);
      },
      error: (err) => {
        if (this.selectedBookId() !== bookId) return;
        console.warn('Erro ao carregar correlações do livro:', err);
        this.isLoadingCorrelations.set(false);
        this.correlationsError.set('Não foi possível carregar as correlações deste livro.');
      },
    });
  }

  private initialActiveIndex(): number {
    const id = this.selectedBookId();
    if (id === null) return 0;
    const idx = this.navigableBooks().findIndex((b) => b.bookId === id);
    return idx >= 0 ? idx : 0;
  }

  private scrollActiveIntoView(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    setTimeout(() =>
      document
        .querySelector('[data-active-book="true"]')
        ?.scrollIntoView({ block: 'nearest' })
    );
  }
}
