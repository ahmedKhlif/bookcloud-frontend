import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';

import {
  BookFilters,
  CatalogueSort,
  CategoryOption,
  MediaFormat,
  defaultBookFilters,
} from '../../../../models/catalogue.model';

@Component({
  selector: 'app-catalogue-filters-sidebar',
  templateUrl: './catalogue-filters-sidebar.component.html',
  styleUrls: ['./catalogue-filters-sidebar.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogueFiltersSidebarComponent implements OnChanges {
  @Input() categories: CategoryOption[] | null = [];
  @Input() languages: string[] | null = [];
  @Input() yearMin: number | null = null;
  @Input() yearMax: number | null = null;
  @Input() mobileOpen = false;
  @Input() applied: BookFilters = defaultBookFilters();

  @Output() apply = new EventEmitter<BookFilters>();
  @Output() reset = new EventEmitter<void>();
  @Output() closeMobile = new EventEmitter<void>();

  draft: BookFilters = defaultBookFilters();

  constructor(private readonly cdr: ChangeDetectorRef) {}

  get categoryOptions(): CategoryOption[] {
    return this.categories ?? [];
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['applied']?.currentValue) {
      this.draft = { ...changes['applied'].currentValue };
    }
    if (changes['categories'] || changes['languages']) {
      this.cdr.markForCheck();
    }
  }

  toId(value: string | number | null | undefined): string {
    return value == null ? '' : String(value).trim();
  }

  patch(partial: Partial<BookFilters>): void {
    const next: BookFilters = { ...this.draft, ...partial };
    if ('categoryId' in partial) {
      next.categoryId = partial.categoryId ? this.toId(partial.categoryId) : null;
    }
    if ('language' in partial) {
      next.language = partial.language ? String(partial.language).trim() : null;
    }
    if ('yearFrom' in partial) {
      next.yearFrom = this.toYear(partial.yearFrom);
    }
    if ('yearTo' in partial) {
      next.yearTo = this.toYear(partial.yearTo);
    }
    if ('minRating' in partial) {
      next.minRating = this.toRating(partial.minRating);
    }
    this.draft = next;
  }

  private toYear(value: unknown): number | null {
    if (value == null || value === '') {
      return null;
    }
    const n = Number(value);
    return Number.isFinite(n) ? Math.floor(n) : null;
  }

  private toRating(value: unknown): number | null {
    if (value == null || value === '') {
      return null;
    }
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }

  setRating(stars: number): void {
    this.patch({ minRating: stars });
  }

  setFormat(f: MediaFormat | null): void {
    this.patch({ format: f });
  }

  onApply(): void {
    this.apply.emit({ ...this.draft });
  }

  onReset(): void {
    this.reset.emit();
  }

  sortPresets(): { id: CatalogueSort; key: string }[] {
    return [
      { id: 'newest', key: 'CATALOGUE.SORT_NEWEST' },
      { id: 'title', key: 'CATALOGUE.SORT_TITLE' },
      { id: 'year', key: 'CATALOGUE.SORT_YEAR' },
      { id: 'rating', key: 'CATALOGUE.SORT_RATING' },
    ];
  }
}
