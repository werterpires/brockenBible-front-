import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { booksComponent } from './books.component';
import { Book } from './types';

describe('booksComponent', () => {
  let component: booksComponent;
  let fixture: ComponentFixture<booksComponent>;

  const mockBooks: Book[] = [
    {
      bookId: 1,
      bookCompleteName: 'Gênesis',
      bookReducedName: 'Gênesis',
      bookAbbr: 'Gn',
      bookPosition: 1,
      testament: 'Antigo',
    },
    {
      bookId: 40,
      bookCompleteName: 'Evangelho de Mateus',
      bookReducedName: 'Mateus',
      bookAbbr: 'Mt',
      bookPosition: 40,
      testament: 'Novo',
    },
    {
      bookId: 45,
      bookCompleteName: 'Epístola aos Romanos',
      bookReducedName: 'Romanos',
      bookAbbr: 'Rm',
      bookPosition: 45,
      testament: 'Novo',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [booksComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(booksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should compute counters correctly', () => {
    component.books = [...mockBooks];
    expect(component.totalBooksCount).toBe(3);
    expect(component.oldTestamentCount).toBe(1);
    expect(component.newTestamentCount).toBe(2);
    expect(component.filteredCount).toBe(3);
  });

  it('should filter books by testament', () => {
    component.books = [...mockBooks];
    component.setFilter('Antigo');
    expect(component.filteredBooks.length).toBe(1);
    expect(component.filteredBooks[0].bookAbbr).toBe('Gn');

    component.setFilter('Novo');
    expect(component.filteredBooks.length).toBe(2);

    component.setFilter('Todos');
    expect(component.filteredBooks.length).toBe(3);
  });

  it('should filter books by search query', () => {
    component.books = [...mockBooks];
    component.searchQuery = 'romanos';
    expect(component.filteredBooks.length).toBe(1);
    expect(component.filteredBooks[0].bookAbbr).toBe('Rm');

    component.searchQuery = 'Mt';
    expect(component.filteredBooks.length).toBe(1);
    expect(component.filteredBooks[0].bookReducedName).toBe('Mateus');

    component.clearSearch();
    expect(component.filteredBooks.length).toBe(3);
  });

  it('should sort books properly', () => {
    component.books = [...mockBooks];
    component.setSort('name');
    expect(component.filteredBooks[0].bookCompleteName).toBe('Epístola aos Romanos');

    component.setSort('position');
    expect(component.filteredBooks[0].bookPosition).toBe(1);
  });

  it('should toggle chapter selection', () => {
    component.books = [...mockBooks];
    const targetBook = mockBooks[0];
    component.toggleBookChapters(targetBook);
    expect(component.selectedBook?.bookId).toBe(targetBook.bookId);

    // Toggle again collapses
    component.toggleBookChapters(targetBook);
    expect(component.selectedBook).toBeUndefined();
  });

  it('should open and close create/edit modals', () => {
    component.books = [...mockBooks];
    component.openCreateModal();
    expect(component.creating).toBeTrue();
    expect(component.editingBook).toBeNull();
    expect(component.createBookData.bookPosition).toBe(4);

    component.closeModal();
    expect(component.creating).toBeFalse();

    component.openEditModal(mockBooks[1]);
    expect(component.creating).toBeTrue();
    expect(component.editingBook).toBe(mockBooks[1]);
    expect(component.createBookData.bookCompleteName).toBe('Evangelho de Mateus');
  });
});
