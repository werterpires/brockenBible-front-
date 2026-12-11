import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CorrelationCardComponent } from './correlation-card.component';
import { CorrelationCardItem } from './correlation-card.types';

describe('CorrelationCardComponent', () => {
  let fixture: ComponentFixture<CorrelationCardComponent>;
  let component: CorrelationCardComponent;

  const items: CorrelationCardItem[] = [
    { id: 1, label: 'בָּרָא', secondary: 'criar', occurrences: 40 },
    { id: 2, label: 'λόγος', secondary: 'palavra', occurrences: 10 },
    { id: 3, label: 'Criação', secondary: 'ato de criar', tag: 'אֱלֹהִים', occurrences: 20 },
  ];

  const el = () => fixture.nativeElement as HTMLElement;
  const rows = () => Array.from(el().querySelectorAll('[data-testid="correlation-item"]')) as HTMLElement[];
  const labels = () => Array.from(el().querySelectorAll('[data-testid="correlation-label"]')) as HTMLElement[];
  const bars = () => Array.from(el().querySelectorAll('[data-testid="correlation-bar"]')) as HTMLElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CorrelationCardComponent] }).compileComponents();
    fixture = TestBed.createComponent(CorrelationCardComponent);
    component = fixture.componentInstance;
    component.title = 'Termos Originais';
    component.items = items;
  });

  it('should render title, count and one row per item with label, secondary and occurrences', () => {
    fixture.detectChanges();
    expect(el().querySelector('h3')?.textContent).toContain('Termos Originais');
    expect(el().querySelector('[data-testid="correlation-count"]')?.textContent?.trim()).toBe('3');
    expect(rows().length).toBe(3);
    expect(rows()[0].textContent).toContain('criar');
    expect(rows()[0].querySelector('[data-testid="correlation-occurrences"]')?.textContent?.trim()).toBe('40');
  });

  it('should size bars relative to the max occurrences in the card', () => {
    fixture.detectChanges();
    expect(bars().map((b) => b.style.width)).toEqual(['100%', '25%', '50%']);
  });

  it('should keep bars at 0% when every occurrence is 0', () => {
    component.items = items.map((i) => ({ ...i, occurrences: 0 }));
    fixture.detectChanges();
    expect(bars().map((b) => b.style.width)).toEqual(['0%', '0%', '0%']);
  });

  it('should expose accessible progressbars with the count', () => {
    fixture.detectChanges();
    const bar = rows()[0].querySelector('[role="progressbar"]')!;
    expect(bar.getAttribute('aria-valuenow')).toBe('40');
    expect(bar.getAttribute('aria-valuemax')).toBe('40');
    expect(bar.getAttribute('aria-label')).toContain('40 ocorrências');
  });

  it('should apply dir="rtl" to Hebrew labels and tags only when detectScript is on', () => {
    component.detectScript = true;
    fixture.detectChanges();
    expect(labels()[0].getAttribute('dir')).toBe('rtl');
    expect(labels()[0].classList).toContain('text-right');
    expect(labels()[1].getAttribute('dir')).toBeNull(); // Greek stays LTR
    expect(labels()[2].getAttribute('dir')).toBeNull(); // Portuguese
    expect(el().querySelector('[data-testid="correlation-tag"]')?.getAttribute('dir')).toBe('rtl');
  });

  it('should not apply RTL when detectScript is off', () => {
    component.detectScript = false;
    fixture.detectChanges();
    expect(labels()[0].getAttribute('dir')).toBeNull();
  });

  it('should render skeletons instead of rows while loading', () => {
    component.loading = true;
    fixture.detectChanges();
    expect(el().querySelector('[data-testid="correlation-skeleton"]')).not.toBeNull();
    expect(el().querySelector('.animate-pulse')).not.toBeNull();
    expect(rows().length).toBe(0);
    expect(el().querySelector('[data-testid="correlation-empty"]')).toBeNull();
  });

  it('should render the empty message when there are no items', () => {
    component.items = [];
    component.emptyMessage = 'Nenhuma raiz correlacionada neste livro';
    fixture.detectChanges();
    expect(el().querySelector('[data-testid="correlation-empty"]')?.textContent).toContain(
      'Nenhuma raiz correlacionada neste livro'
    );
    expect(el().querySelector('[data-testid="correlation-skeleton"]')).toBeNull();
  });
});
