import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
} from '@angular/core';
import { Subscription } from 'rxjs';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { NewsApiService } from '../../../core/services/news-api.service';
import { NewsDto, NewsType } from '../../../models/news.model';
import { HeroIconName } from '../hero-icon/hero-icon.component';

@Component({
  selector: 'app-news-announcements',
  templateUrl: './news-announcements.component.html',
  styleUrls: ['./news-announcements.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsAnnouncementsComponent implements AfterViewInit, OnDestroy {
  constructor(
    private readonly host: ElementRef<HTMLElement>,
    private readonly api: NewsApiService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  loading = true;
  items: NewsDto[] = [];
  activeTab: 'ALL' | NewsType = 'ALL';

  private fetchSub?: Subscription;
  private scrollTrigger?: ScrollTrigger;
  private introTween?: gsap.core.Tween | gsap.core.Timeline;
  private motionReady = false;

  ngAfterViewInit(): void {
    gsap.registerPlugin(ScrollTrigger);
    this.fetchForTab('ALL');
  }

  ngOnDestroy(): void {
    this.fetchSub?.unsubscribe();
    this.scrollTrigger?.kill();
    const st = this.introTween?.scrollTrigger;
    st?.kill();
    this.introTween?.kill();
  }

  setTab(t: 'ALL' | NewsType): void {
    if (this.activeTab === t && !this.loading) {
      return;
    }
    this.fetchForTab(t);
  }

  filtered(): NewsDto[] {
    return this.items ?? [];
  }

  featuredItem(): NewsDto | null {
    const rows = this.filtered();
    return rows.length ? rows[0] : null;
  }

  sideItems(featured: NewsDto | null): NewsDto[] {
    const rows = this.filtered();
    const fid = featured?.id;
    return rows.filter((x) => x.id !== fid);
  }

  private fetchForTab(tab: 'ALL' | NewsType): void {
    this.activeTab = tab;
    this.loading = true;
    this.cdr.markForCheck();

    this.fetchSub?.unsubscribe();
    const type = tab === 'ALL' ? null : tab;
    this.fetchSub = this.api.listActive(type).subscribe({
      next: (rows) => {
        this.items = (rows ?? []).filter((x) => x && x.active !== false);
        this.loading = false;
        this.cdr.markForCheck();
        if (!this.motionReady) {
          this.motionReady = true;
          queueMicrotask(() => this.initMotion());
        }
      },
      error: () => {
        this.items = [];
        this.loading = false;
        this.cdr.markForCheck();
        if (!this.motionReady) {
          this.motionReady = true;
          queueMicrotask(() => this.initMotion());
        }
      },
    });
  }

  badgeMeta(t: NewsType): { cls: string; label: string; icon: HeroIconName } {
    if (t === 'EVENT')
      return { cls: 'badge-purple', label: 'EVENT', icon: 'calendar-days' };
    if (t === 'TIP')
      return { cls: 'badge-cyan', label: 'TIP', icon: 'light-bulb' };
    return { cls: 'badge-amber', label: 'ANNOUNCEMENT', icon: 'megaphone' };
  }

  formatDate(raw: string | null): string {
    if (!raw) return '';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return raw;
    return d.toLocaleDateString();
  }

  bgStyle(n: NewsDto): Record<string, string> {
    const url = (n.imageUrl ?? '').trim();
    if (!url) return {};
    return { backgroundImage: `url(${url})` };
  }

  private initMotion(): void {
    const root = this.host.nativeElement;
    const heading = root.querySelector('.news-title-main');
    const featured = root.querySelector('.news-featured');
    const items = root.querySelectorAll('.news-item');

    if (heading) {
      this.scrollTrigger = ScrollTrigger.create({
        trigger: heading,
        start: 'top 85%',
        once: true,
        onEnter: () => heading.classList.add('underline-visible'),
      });
    }

    this.introTween = gsap.timeline({
      scrollTrigger: {
        trigger: root,
        start: 'top 80%',
        once: true,
      },
    });
    if (featured) {
      this.introTween.fromTo(
        featured,
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' },
      );
    }
    if (items.length) {
      this.introTween.fromTo(
        items,
        { opacity: 0, x: 18 },
        { opacity: 1, x: 0, duration: 0.4, stagger: 0.08, ease: 'power2.out' },
        featured ? '-=0.25' : 0,
      );
    }
  }
}
