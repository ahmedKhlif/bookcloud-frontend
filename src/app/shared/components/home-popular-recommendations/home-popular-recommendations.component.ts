import { HttpErrorResponse } from '@angular/common/http';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import gsap from 'gsap';
import { distinctUntilChanged, map } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { GuestFavoritesService } from '../../../core/services/guest-favorites.service';
import { BookCatalogItem } from '../../../models/catalogue.model';
import { HomeDiscoveryApiService } from '../../../core/services/home-discovery-api.service';
import { CatalogueStateService } from '../../../core/services/catalogue-state.service';
import { SectionScrollRevealAnimations } from '../../animations/gsap/section-scroll-reveal.animations';
import { GridBackdropScene } from '../../animations/three/grid-backdrop.scene';

const PAGE_LIMIT = 8;

@Component({
  selector: 'app-home-popular-recommendations',
  templateUrl: './home-popular-recommendations.component.html',
  styleUrls: ['./home-popular-recommendations.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePopularRecommendationsComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  readonly skelSlots = [1, 2, 3, 4, 5, 6, 7, 8] as const;

  @ViewChild('bgCanvas')
  private readonly bgCanvas?: ElementRef<HTMLCanvasElement>;

  /** Section populaire */
  readonly popularBooks = signal<BookCatalogItem[]>([]);
  readonly popularDone = signal(false);
  readonly popularError = signal(false);

  /** Recommandations (compte requis) */
  readonly recBooks = signal<BookCatalogItem[]>([]);
  readonly recDone = signal(false);
  readonly recError = signal(false);

  readonly hasUser = signal(false);
  readonly pendingToggleIds = signal<ReadonlySet<string>>(new Set());
  coverFailed = signal<Record<string, true>>({});

  readonly recEmptyKind = computed<'none' | 'guest' | 'no-favorites' | 'error'>(
    () => {
      if (!this.recDone()) {
        return 'none';
      }
      if (this.recError()) {
        return 'error';
      }
      if (!this.hasUser()) {
        return 'guest';
      }
      if (this.recBooks().length === 0) {
        return 'no-favorites';
      }
      return 'none';
    },
  );

  private readonly revealAnimations = new SectionScrollRevealAnimations();
  private backdropScene?: GridBackdropScene;

  constructor(
    private readonly host: ElementRef<HTMLElement>,

    private readonly api: HomeDiscoveryApiService,

    private readonly auth: AuthService,

    private readonly router: Router,

    private readonly catalogueState: CatalogueStateService,

    private readonly guestFavs: GuestFavoritesService,
  ) {
    this.auth.user$
      .pipe(
        map((u) => u?.uid ?? ''),
        distinctUntilChanged(),
        takeUntilDestroyed(),
      )
      .subscribe((uid) => {
        this.hasUser.set(!!uid);
        if (uid) {
          this.loadRecommendations();
        } else {
          this.recBooks.set([]);
          this.recDone.set(true);
          this.recError.set(false);
        }
      });
  }

  ngOnInit(): void {
    this.loadPopular();
  }

  ngAfterViewInit(): void {
    const prefersReduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduce) {
      const canvas = this.bgCanvas?.nativeElement;
      if (canvas) {
        this.backdropScene = new GridBackdropScene(
          this.host.nativeElement,
          canvas,
          {
            minWidth: 320,
            minHeight: 120,
            fallbackHeight: 180,
            cameraFov: 42,
            cameraPosition: [0, 1.4, 4.2],
            lookAt: [0, 0, 0],
            gridSize: 9,
            gridDivisions: 14,
            gridMajorColor: 0x5b7a9e,
            gridMinorColor: 0x2a3344,
            gridY: -0.45,
            gridRotationX: 0.12,
            ambientColor: 0xcfd6e6,
            ambientIntensity: 0.55,
            rotationStep: 0.00045,
          },
        );
        this.backdropScene.init();
      }
      queueMicrotask(() =>
        this.revealAnimations.init(this.host.nativeElement, {
          titleSelector: '[data-discovery-title]',
          cardSelector: '[data-discovery-card]',
        }),
      );
    }
  }

  private loadPopular(): void {
    this.api.getPopular(PAGE_LIMIT).subscribe({
      next: (list) => {
        this.popularBooks.set(list ?? []);
        this.popularError.set(false);
        this.popularDone.set(true);
      },
      error: () => {
        this.popularError.set(true);
        this.popularDone.set(true);
      },
    });
  }

  private loadRecommendations(): void {
    this.recDone.set(false);
    this.recError.set(false);
    this.api.getRecommendations(PAGE_LIMIT).subscribe({
      next: (list) => {
        this.recBooks.set(list ?? []);
        this.recError.set(false);
        this.recDone.set(true);
      },
      error: (err: unknown) => {
        this.recBooks.set([]);
        this.recError.set(true);
        this.recDone.set(true);
        if (err instanceof HttpErrorResponse && err.status === 401) {
          this.recError.set(false);
        }
      },
    });
  }

  trackBook(_i: number, b: BookCatalogItem): string {
    return b.id;
  }

  isPending(id: string): boolean {
    return this.pendingToggleIds().has(id);
  }

  toggleFavorite(book: BookCatalogItem, ev: Event): void {
    ev.preventDefault();
    ev.stopPropagation();
    if (!this.auth.currentUser) {
      const next = this.guestFavs.toggle(book.id);
      this.patchFavorite(book.id, next);
      this.catalogueState.patchBookFavorite(book.id, next);
      return;
    }
    if (this.isPending(book.id)) {
      return;
    }
    const prev = book.isFavorited;
    const optimistic = !prev;
    this.patchFavorite(book.id, optimistic);
    this.catalogueState.patchBookFavorite(book.id, optimistic);
    this.pendingToggleIds.update((s) => new Set(s).add(book.id));

    this.api.toggleFavorite(book.id).subscribe({
      next: (r) => {
        this.patchFavorite(r.bookId, r.favorited);
        this.catalogueState.patchBookFavorite(r.bookId, r.favorited);
        this.pendingToggleIds.update((s) => {
          const n = new Set(s);
          n.delete(book.id);
          return n;
        });
      },
      error: (err: unknown) => {
        this.patchFavorite(book.id, prev);
        this.catalogueState.patchBookFavorite(book.id, prev);
        this.pendingToggleIds.update((s) => {
          const n = new Set(s);
          n.delete(book.id);
          return n;
        });
        if (err instanceof HttpErrorResponse && err.status === 401) {
          void this.router.navigate(['/auth', 'login']);
        }
      },
    });
  }

  private patchFavorite(bookId: string, favorited: boolean): void {
    const mapRow = (b: BookCatalogItem): BookCatalogItem =>
      b.id === bookId ? { ...b, isFavorited: favorited } : b;
    this.popularBooks.update((rows) => rows.map(mapRow));
    this.recBooks.update((rows) => rows.map(mapRow));
  }

  onCoverError(id: string): void {
    this.coverFailed.update((m) => ({ ...m, [id]: true }));
  }

  coverGradient(id: string | number): string {
    const h = Math.abs(
      String(id)
        .split('')
        .reduce((a, c) => a + c.charCodeAt(0), 0),
    );
    const hue = h % 360;
    return `linear-gradient(145deg, hsl(${hue}, 32%, 20%), hsl(${(hue + 48) % 360}, 36%, 16%))`;
  }

  ngOnDestroy(): void {
    this.backdropScene?.destroy();
    this.revealAnimations.destroy(this.host.nativeElement);
  }
}
