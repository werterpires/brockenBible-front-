import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { BooksService } from '../books/books.service';
import { Book } from '../books/types';
import { StudyComponent } from './study.component';
import { StudyService } from './study.service';
import { BookCorrelations } from './types';

describe('StudyComponent', () => {
  let fixture: ComponentFixture<StudyComponent>;
  let component: StudyComponent;
  let booksServiceSpy: jasmine.SpyObj<BooksService>;
  let studyServiceSpy: jasmine.SpyObj<StudyService>;

  const mockBooks: Book[] = [
    { bookId: 1, bookAbbr: 'Gn', bookCompleteName: 'Gênesis', bookReducedName: 'Gênesis', testament: 'Antigo', bookPosition: 1 },
    { bookId: 2, bookAbbr: 'Êx', bookCompleteName: 'Êxodo', bookReducedName: 'Êxodo', testament: 'Antigo', bookPosition: 2 },
    { bookId: 3, bookAbbr: 'Mt', bookCompleteName: 'Mateus', bookReducedName: 'Mateus', testament: 'Novo', bookPosition: 40 },
    { bookId: 4, bookAbbr: 'Ap', bookCompleteName: 'Apocalipse de João', bookReducedName: 'Apocalipse', testament: 'Novo', bookPosition: 66 },
  ];

  const mockCorrelations: BookCorrelations = {
    bookId: 1,
    themes: [],
    originals: [],
    roots: [],
    etymologicalGroups: [],
  };

  const el = () => fixture.nativeElement as HTMLElement;
  const dialog = () => el().querySelector('[role="dialog"]') as HTMLElement | null;
  const trigger = () => el().querySelector('button[aria-haspopup="dialog"]') as HTMLButtonElement;
  const searchInput = () => el().querySelector('input[type="text"]') as HTMLInputElement;

  beforeEach(async () => {
    booksServiceSpy = jasmine.createSpyObj('BooksService', ['getBooks']);
    studyServiceSpy = jasmine.createSpyObj('StudyService', ['getBookCorrelations']);
    booksServiceSpy.getBooks.and.returnValue(of(mockBooks));
    studyServiceSpy.getBookCorrelations.and.returnValue(of(mockCorrelations));

    await TestBed.configureTestingModule({
      imports: [StudyComponent],
      providers: [
        { provide: BooksService, useValue: booksServiceSpy },
        { provide: StudyService, useValue: studyServiceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(StudyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load books', () => {
    expect(component).toBeTruthy();
    expect(booksServiceSpy.getBooks).toHaveBeenCalled();
    expect(component.books().length).toBe(4);
  });

  it('should render title, toolbar trigger and empty state when no book is selected', () => {
    const text = el().textContent;
    expect(text).toContain('Estudo & Correlações');
    expect(trigger().textContent).toContain('Selecionar livro');
    expect(text).toContain('Selecione um livro para ver as correlações');
    expect(dialog()).toBeNull();
  });

  it('should show an error message when books fail to load', () => {
    booksServiceSpy.getBooks.and.returnValue(throwError(() => new Error('fail')));
    spyOn(console, 'warn');
    component.loadBooks();
    fixture.detectChanges();
    expect(component.booksError()).toBeTruthy();
    expect(el().textContent).toContain('Não foi possível carregar a lista de livros.');
  });

  describe('modal', () => {
    it('should open an accessible dialog with the search input focused', fakeAsync(() => {
      trigger().click();
      fixture.detectChanges();
      tick();

      const d = dialog()!;
      expect(d).not.toBeNull();
      expect(d.getAttribute('aria-modal')).toBe('true');
      const labelId = d.getAttribute('aria-labelledby')!;
      expect(el().querySelector('#' + labelId)?.textContent).toContain('Selecionar livro');
      expect(document.activeElement).toBe(searchInput());
    }));

    it('should close on Escape and return focus to the trigger', fakeAsync(() => {
      trigger().click();
      fixture.detectChanges();
      tick();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      fixture.detectChanges();
      tick();

      expect(component.isBookModalOpen()).toBeFalse();
      expect(dialog()).toBeNull();
      expect(document.activeElement).toBe(trigger());
    }));

    it('should close on backdrop click but not on dialog click', fakeAsync(() => {
      trigger().click();
      fixture.detectChanges();
      tick();

      dialog()!.click();
      fixture.detectChanges();
      expect(component.isBookModalOpen()).toBeTrue();

      (el().querySelector('[data-testid="book-modal-backdrop"]') as HTMLElement).click();
      fixture.detectChanges();
      tick();
      expect(component.isBookModalOpen()).toBeFalse();
    }));

    it('should group books by testament', fakeAsync(() => {
      trigger().click();
      fixture.detectChanges();
      tick();

      const groups = el().querySelectorAll('[data-testid="book-group"]');
      expect(groups.length).toBe(2);
      expect(groups[0].textContent).toContain('Antigo Testamento');
      expect(groups[0].textContent).toContain('Gênesis');
      expect(groups[1].textContent).toContain('Novo Testamento');
      expect(groups[1].textContent).toContain('Mateus');
    }));

    it('should filter by complete name, reduced name and abbreviation', () => {
      component.onSearchChange('apocalipse de');
      expect(component.filteredBooks().map((b) => b.bookId)).toEqual([4]);

      component.onSearchChange('GÊNESIS');
      expect(component.filteredBooks().map((b) => b.bookId)).toEqual([1]);

      component.onSearchChange('mt');
      expect(component.filteredBooks().map((b) => b.bookId)).toEqual([3]);

      component.onSearchChange('inexistente');
      expect(component.groupedBooks()).toEqual([]);
    });

    it('should omit empty testament groups when filtering', () => {
      component.onSearchChange('Mt');
      const groups = component.groupedBooks();
      expect(groups.length).toBe(1);
      expect(groups[0].testament).toBe('Novo');
    });

    it('should navigate with arrows and select with Enter', fakeAsync(() => {
      trigger().click();
      fixture.detectChanges();
      tick();

      const press = (key: string) => {
        searchInput().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
        fixture.detectChanges();
      };

      expect(component.activeIndex()).toBe(0);
      press('ArrowDown');
      expect(component.activeIndex()).toBe(1);
      press('ArrowDown');
      press('ArrowDown');
      expect(component.activeIndex()).toBe(3);
      press('ArrowDown'); // wraps
      expect(component.activeIndex()).toBe(0);
      press('ArrowUp'); // wraps back
      expect(component.activeIndex()).toBe(3);

      press('Enter');
      tick();
      expect(component.selectedBookId()).toBe(4);
      expect(component.isBookModalOpen()).toBeFalse();
    }));
  });

  describe('correlation dashboard', () => {
    const fullCorrelations: BookCorrelations = {
      bookId: 1,
      themes: [
        { themeId: 1, themeText: 'Criação', themeDescription: 'Ato criador', occurrences: 8 },
        { themeId: 2, themeText: 'Terra', themeDescription: 'O mundo', occurrences: 2 },
      ],
      originals: [
        { originalId: 10, originalName: 'בָּרָא', originalMeaning: 'criar', occurrences: 5 },
        { originalId: 11, originalName: 'λόγος', originalMeaning: 'palavra', occurrences: 3 },
      ],
      roots: [{ rootId: 20, rootWord: 'ברא', rootMeaning: 'criar', occurrences: 4 }],
      etymologicalGroups: [
        { etymGroupId: 30, etymGroupName: 'Criação divina', etymGroupDescription: 'Grupo', groupRoot: 'ברא', occurrences: 6 },
      ],
    };

    const cards = () => Array.from(el().querySelectorAll('app-correlation-card')) as HTMLElement[];

    it('should render a 2x2 responsive grid with the four cards and their data', () => {
      studyServiceSpy.getBookCorrelations.and.returnValue(of(fullCorrelations));
      component.selectBook(1);
      fixture.detectChanges();

      const grid = el().querySelector('[data-testid="correlations-grid"]')!;
      expect(grid.className).toContain('grid-cols-1');
      expect(grid.className).toContain('md:grid-cols-2');
      expect(cards().length).toBe(4);
      expect(cards().map((c) => c.querySelector('h3')?.textContent?.trim())).toEqual([
        'Temas',
        'Termos Originais',
        'Raízes',
        'Grupos Etimológicos',
      ]);
      expect(cards()[0].textContent).toContain('Criação');
      expect(cards()[1].textContent).toContain('criar');
      expect(cards()[2].textContent).toContain('ברא');
      expect(cards()[3].textContent).toContain('Criação divina');
    });

    it('should size bars relative to each card max (max item at 100%)', () => {
      studyServiceSpy.getBookCorrelations.and.returnValue(of(fullCorrelations));
      component.selectBook(1);
      fixture.detectChanges();

      const widths = (card: HTMLElement) =>
        Array.from(card.querySelectorAll('[data-testid="correlation-bar"]')).map((b) => (b as HTMLElement).style.width);
      expect(widths(cards()[0])).toEqual(['100%', '25%']);
      expect(widths(cards()[1])).toEqual(['100%', '60%']);
      expect(widths(cards()[2])).toEqual(['100%']);
    });

    it('should apply RTL to Hebrew originals, roots and group roots but not to Greek', () => {
      studyServiceSpy.getBookCorrelations.and.returnValue(of(fullCorrelations));
      component.selectBook(1);
      fixture.detectChanges();

      const labelsOf = (card: HTMLElement) =>
        Array.from(card.querySelectorAll('[data-testid="correlation-label"]')) as HTMLElement[];
      expect(labelsOf(cards()[1])[0].getAttribute('dir')).toBe('rtl');
      expect(labelsOf(cards()[1])[1].getAttribute('dir')).toBeNull();
      expect(labelsOf(cards()[2])[0].getAttribute('dir')).toBe('rtl');
      expect(labelsOf(cards()[0])[0].getAttribute('dir')).toBeNull();
      expect(cards()[3].querySelector('[data-testid="correlation-tag"]')?.getAttribute('dir')).toBe('rtl');
    });

    it('should show skeletons in the four cards while loading', () => {
      component.selectedBookId.set(1);
      component.isLoadingCorrelations.set(true);
      fixture.detectChanges();

      expect(cards().length).toBe(4);
      expect(el().querySelectorAll('[data-testid="correlation-skeleton"]').length).toBe(4);
      expect(el().querySelector('[data-testid="correlations-grid"]')?.getAttribute('aria-busy')).toBe('true');
    });

    it('should show a per-card empty state when lists are empty', () => {
      component.selectBook(1); // default mock has empty lists
      fixture.detectChanges();

      const empties = Array.from(el().querySelectorAll('[data-testid="correlation-empty"]')).map((e) =>
        e.textContent?.trim()
      );
      expect(empties).toEqual([
        'Nenhum tema correlacionado neste livro',
        'Nenhum termo original correlacionado neste livro',
        'Nenhuma raiz correlacionada neste livro',
        'Nenhum grupo etimológico correlacionado neste livro',
      ]);
    });

    it('should only empty the cards whose list is empty', () => {
      studyServiceSpy.getBookCorrelations.and.returnValue(of({ ...fullCorrelations, roots: [] }));
      component.selectBook(1);
      fixture.detectChanges();

      const empties = el().querySelectorAll('[data-testid="correlation-empty"]');
      expect(empties.length).toBe(1);
      expect(cards()[2].textContent).toContain('Nenhuma raiz correlacionada neste livro');
    });

    it('should show the error state instead of the grid when correlations fail', () => {
      studyServiceSpy.getBookCorrelations.and.returnValue(throwError(() => new Error('fail')));
      spyOn(console, 'warn');
      component.selectBook(1);
      fixture.detectChanges();

      expect(el().querySelector('[data-testid="correlations-error"]')?.textContent).toContain(
        'Não foi possível carregar as correlações'
      );
      expect(el().querySelector('[data-testid="correlations-grid"]')).toBeNull();
    });

    it('should not render the dashboard when no book is selected', () => {
      expect(el().querySelector('[data-testid="correlations-grid"]')).toBeNull();
      expect(el().textContent).toContain('Selecione um livro para ver as correlações');
    });
  });

  describe('selection', () => {
    it('should select a book from the list, close the modal and show the context', fakeAsync(() => {
      trigger().click();
      fixture.detectChanges();
      tick();

      const buttons = Array.from(dialog()!.querySelectorAll('button[data-active-book]')) as HTMLButtonElement[];
      buttons.find((b) => b.textContent?.includes('Mateus'))!.click();
      fixture.detectChanges();
      tick();

      expect(component.selectedBookId()).toBe(3);
      expect(component.selectedBook()?.bookCompleteName).toBe('Mateus');
      expect(dialog()).toBeNull();
      expect(trigger().textContent).toContain('Mateus');
      expect(el().textContent).toContain('Novo Testamento');
      expect(el().textContent).not.toContain('Selecione um livro para ver as correlações');
      expect(studyServiceSpy.getBookCorrelations).toHaveBeenCalledWith(3);
    }));

    it('should store loaded correlations in a signal', () => {
      component.selectBook(1);
      expect(component.correlations()).toEqual(mockCorrelations);
      expect(component.isLoadingCorrelations()).toBeFalse();
    });

    it('should expose an error when correlations fail to load', () => {
      studyServiceSpy.getBookCorrelations.and.returnValue(throwError(() => new Error('fail')));
      spyOn(console, 'warn');
      component.selectBook(1);
      fixture.detectChanges();
      expect(component.correlations()).toBeNull();
      expect(component.correlationsError()).toBeTruthy();
      expect(el().textContent).toContain('Não foi possível carregar as correlações');
    });

    it('should start the next modal with the selected book as active item', () => {
      component.selectBook(3);
      component.openBookModal();
      expect(component.activeIndex()).toBe(2);
    });
  });
});
