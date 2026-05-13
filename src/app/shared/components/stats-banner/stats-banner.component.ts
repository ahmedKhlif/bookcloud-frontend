import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { take } from 'rxjs/operators';

import { PublicHomeStatsService } from '../../../core/services/public-home-stats.service';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-stats-banner',
  templateUrl: './stats-banner.component.html',
  styleUrls: ['./stats-banner.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatsBannerComponent implements AfterViewInit, OnDestroy {
  constructor(
    private readonly host: ElementRef<HTMLElement>,
    private readonly api: PublicHomeStatsService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  private triggers: ScrollTrigger[] = [];

  stats = { books: 0, members: 0 };

  ngAfterViewInit(): void {
    this.api
      .getHomeStats()
      .pipe(take(1))
      .subscribe({
        next: (s) => {
          this.stats = {
            books: Number(s?.books ?? 0),
            members: Number(s?.members ?? 0),
          };
          this.cdr.markForCheck();
          queueMicrotask(() => this.setupCounters());
        },
        error: () => {
          this.cdr.markForCheck();
          queueMicrotask(() => this.setupCounters());
        },
      });
  }

  ngOnDestroy(): void {
    this.triggers.forEach((t) => t.kill());
  }

  private setupCounters(): void {
    const root = this.host.nativeElement;
    const items = root.querySelectorAll(
      '.stat-value',
    ) as NodeListOf<HTMLElement>;

    items.forEach((el) => {
      const live = el.dataset['liveStat'];
      const obj = { val: 0 };
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: () => {
          const target = this.resolveTarget(el, live);
          gsap.to(obj, {
            val: target,
            duration: 2.2,
            ease: 'power2.out',
            onUpdate: () => {
              const prefix = el.dataset['prefix'] ?? '';
              const suffix = el.dataset['suffix'] ?? '';
              const value = Math.round(obj.val).toLocaleString();
              el.textContent = `${prefix}${value}${suffix}`;
            },
          });
        },
      });
      this.triggers.push(st);
    });
  }

  private resolveTarget(el: HTMLElement, live?: string): number {
    if (live === 'books') {
      return this.stats.books;
    }
    if (live === 'members') {
      return this.stats.members;
    }
    return Number(el.dataset['countEnd'] ?? 0);
  }
}
