import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Book, CreateBook, Testament, UpdateBook } from './types';
import { Paginator } from '../shared/types';
import { BooksService } from './books.service';
import { ChaptersComponent } from '../chapters/chapters.component';
import { CustomFormComponent } from '../shared/components/custom-form/custom-form.component';
import { CustomInputComponent } from '../shared/components/custom-input/custom-input.component';
import { SelectOption } from '../shared/components/custom-input/types';
import { AlertsService } from '../shared/components/alerts/alerts.service';
import * as utils from './books.utils';
import * as validators from '../shared/components/custom-input/validators';

export type BookSortOption = 'position' | 'name' | 'abbr';

@Component({
  selector: 'app-books',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ChaptersComponent,
    CustomFormComponent,
    CustomInputComponent,
  ],
  templateUrl: './books.component.html',
  styleUrl: './books.component.css',
  providers: [BooksService],
})
export class booksComponent implements OnInit {
  books: Book[] = [];
  selectedBook: Book | undefined;
  createBookData: CreateBook = { ...utils.createBookData };
  editingBook: Book | null = null;
  bookToDelete: Book | null = null;

  searchQuery = '';
  selectedTestamentFilter: 'Todos' | 'Antigo' | 'Novo' = 'Todos';
  sortBy: BookSortOption = 'position';

  creating = false;
  isLoading = false;
  isLoadingChapters = false;
  isSubmitting = false;

  paginator: Paginator = {
    limit: 100,
    offset: 0,
    orderBy: 'book_position',
    direction: 'asc',
  };

  validators = validators;

  testamentOptions: SelectOption[] = [
    { value: 'Antigo', label: 'Antigo Testamento' },
    { value: 'Novo', label: 'Novo Testamento' },
  ];

  constructor(
    private readonly booksService: BooksService,
    private readonly alertsService: AlertsService
  ) {}

  ngOnInit(): void {
    this.getBooks();
  }

  get filteredBooks(): Book[] {
    let result = [...this.books];

    if (this.selectedTestamentFilter !== 'Todos') {
      result = result.filter(
        (b) => b.testament === this.selectedTestamentFilter
      );
    }

    const query = this.searchQuery.trim().toLowerCase();
    if (query) {
      result = result.filter((b) => {
        const complete = (b.bookCompleteName || '').toLowerCase();
        const reduced = (b.bookReducedName || '').toLowerCase();
        const abbr = (b.bookAbbr || '').toLowerCase();
        const pos = (b.bookPosition ?? '').toString();
        return (
          complete.includes(query) ||
          reduced.includes(query) ||
          abbr.includes(query) ||
          pos === query
        );
      });
    }

    result.sort((a, b) => {
      if (this.sortBy === 'position') {
        return (a.bookPosition || 0) - (b.bookPosition || 0);
      }
      if (this.sortBy === 'name') {
        return (a.bookCompleteName || '').localeCompare(b.bookCompleteName || '');
      }
      if (this.sortBy === 'abbr') {
        return (a.bookAbbr || '').localeCompare(b.bookAbbr || '');
      }
      return 0;
    });

    return result;
  }

  get totalBooksCount(): number {
    return this.books.length;
  }

  get oldTestamentCount(): number {
    return this.books.filter((b) => b.testament === 'Antigo').length;
  }

  get newTestamentCount(): number {
    return this.books.filter((b) => b.testament === 'Novo').length;
  }

  get filteredCount(): number {
    return this.filteredBooks.length;
  }

  getBooks(): void {
    this.isLoading = true;
    this.booksService.getBooks(this.paginator).subscribe({
      next: (books) => {
        this.books = books || [];
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.alertsService.error(
          'Erro ao carregar livros',
          error?.message || 'Falha na comunicação com o servidor.'
        );
      },
    });
  }

  selectBook(book: Book): void {
    this.toggleBookChapters(book);
  }

  toggleBookChapters(book: Book, event?: MouseEvent): void {
    event?.stopPropagation();

    if (this.selectedBook?.bookId === book.bookId) {
      this.selectedBook = undefined;
      return;
    }

    this.selectedBook = book;
    if (book.chapters && book.chapters.length > 0) {
      return;
    }

    this.isLoadingChapters = true;
    this.booksService.getChaptersByBookId(book.bookId).subscribe({
      next: (chapters) => {
        book.chapters = chapters;
        this.selectedBook = book;
        this.isLoadingChapters = false;
      },
      error: (error) => {
        this.isLoadingChapters = false;
        this.alertsService.error(
          'Erro ao carregar capítulos',
          error?.message || 'Não foi possível carregar os capítulos deste livro.'
        );
      },
    });
  }

  openCreateModal(): void {
    this.editingBook = null;
    this.createBookData = {
      ...utils.createBookData,
      bookPosition: (this.books.length + 1) || 1,
      testament: this.selectedTestamentFilter === 'Antigo' ? 'Antigo' : 'Novo',
    };
    this.creating = true;
  }

  openEditModal(book: Book, event?: MouseEvent): void {
    event?.stopPropagation();
    this.editingBook = book;
    this.createBookData = {
      bookAbbr: book.bookAbbr,
      bookCompleteName: book.bookCompleteName,
      bookReducedName: book.bookReducedName,
      testament: book.testament,
      bookPosition: book.bookPosition,
    };
    this.creating = true;
  }

  closeModal(): void {
    this.creating = false;
    this.editingBook = null;
    this.createBookData = { ...utils.createBookData };
    this.isSubmitting = false;
  }

  saveBook(): void {
    if (this.editingBook) {
      this.atualizarLivro();
    } else {
      this.createBook();
    }
  }

  createBook(): void {
    this.isSubmitting = true;
    this.createBookData.bookPosition = Number(this.createBookData.bookPosition);

    this.booksService.createBook(this.createBookData).subscribe({
      next: (livro) => {
        this.books.push(livro);
        this.alertsService.success(
          'Livro adicionado',
          `"${livro.bookCompleteName}" foi cadastrado no cânon com sucesso.`
        );
        this.closeModal();
      },
      error: (error) => {
        this.isSubmitting = false;
        this.alertsService.error(
          'Erro ao salvar livro',
          error?.message || 'Não foi possível cadastrar o livro.'
        );
      },
    });
  }

  atualizarLivro(): void {
    if (!this.editingBook && !this.selectedBook) return;
    const target = this.editingBook || this.selectedBook!;

    const dadosAtualizarLivro: UpdateBook = {
      bookId: target.bookId,
      bookAbbr: this.createBookData.bookAbbr,
      bookCompleteName: this.createBookData.bookCompleteName,
      bookReducedName: this.createBookData.bookReducedName,
      testament: this.createBookData.testament,
      bookPosition: Number(this.createBookData.bookPosition),
    };

    this.isSubmitting = true;
    this.booksService.updateBook(dadosAtualizarLivro).subscribe({
      next: (livro) => {
        const index = this.books.findIndex((b) => b.bookId === target.bookId);
        if (index !== -1) {
          this.books[index] = { ...livro, chapters: target.chapters };
        }
        if (this.selectedBook?.bookId === target.bookId) {
          this.selectedBook = { ...livro, chapters: target.chapters };
        }
        this.alertsService.success(
          'Livro atualizado',
          `"${livro.bookCompleteName}" foi atualizado com sucesso.`
        );
        this.closeModal();
      },
      error: (error) => {
        this.isSubmitting = false;
        this.alertsService.error(
          'Erro ao atualizar livro',
          error?.message || 'Falha ao atualizar o livro.'
        );
      },
    });
  }

  confirmDeleteBook(book: Book, event?: MouseEvent): void {
    event?.stopPropagation();
    this.bookToDelete = book;
  }

  cancelDeleteBook(): void {
    this.bookToDelete = null;
  }

  executeDeleteBook(): void {
    if (!this.bookToDelete) return;
    this.deleteBook(this.bookToDelete.bookId);
  }

  deleteBook(bookId: number): void {
    this.booksService.deleteBook(bookId).subscribe({
      next: () => {
        this.books = this.books.filter((b) => b.bookId !== bookId);
        if (this.selectedBook?.bookId === bookId) {
          this.selectedBook = undefined;
        }
        this.bookToDelete = null;
        this.alertsService.info(
          'Livro removido',
          'O livro e seus vínculos foram removidos com sucesso.'
        );
      },
      error: (error) => {
        this.alertsService.error(
          'Erro ao excluir livro',
          error?.message || 'Não foi possível remover o livro.'
        );
      },
    });
  }

  getBook(bookId: number): void {
    this.booksService.obterLivro(bookId).subscribe({
      next: () => {},
      error: () => {},
    });
  }

  setFilter(testament: 'Todos' | 'Antigo' | 'Novo'): void {
    this.selectedTestamentFilter = testament;
  }

  setSort(sort: BookSortOption): void {
    this.sortBy = sort;
  }

  clearSearch(): void {
    this.searchQuery = '';
  }
}
