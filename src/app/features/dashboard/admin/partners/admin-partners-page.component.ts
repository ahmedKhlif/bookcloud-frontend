import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  OnDestroy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  Subject,
  Subscription,
  debounceTime,
  distinctUntilChanged,
} from 'rxjs';

import { AuthToastService } from '../../../../core/services/auth-toast.service';
import { PartnerAdminApiService } from '../../../../core/services/partner-admin-api.service';
import { mediaUrl } from '../../../../core/utils/media-url.util';
import { Partner, PartnerTier } from '../../../../models/home-sections.models';

type EditTier = PartnerTier;
type ViewMode = 'grid' | 'table';

@Component({
  selector: 'app-admin-partners-page',
  templateUrl: './admin-partners-page.component.html',
  styleUrls: ['./admin-partners-page.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPartnersPageComponent implements OnDestroy {
  loading = true;
  error = false;

  view: ViewMode = 'grid';
  q = '';
  showArchived = false;

  page = 0;
  pageSize = 12;
  readonly pageSizeOptions = [6, 12, 24, 48] as const;

  partners: Partner[] = [];
  totalElements = 0;
  totalPages = 0;

  modalOpen = false;
  modalEdit = false;
  editingId: string | null = null;
  name = '';
  tier: EditTier = 'SILVER';
  website = '';
  archived = false;
  logoFile: File | null = null;
  previewObjectUrl: string | null = null;

  readonly mediaUrl = mediaUrl;

  private readonly search$ = new Subject<string>();
  private loadSub?: Subscription;

  constructor(
    private readonly partnersApi: PartnerAdminApiService,
    private readonly cdr: ChangeDetectorRef,
    private readonly destroyRef: DestroyRef,
    private readonly toast: AuthToastService,
  ) {
    this.search$
      .pipe(
        debounceTime(250),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.page = 0;
        this.load();
      });
    this.load();
  }

  load(): void {
    this.loadSub?.unsubscribe();
    this.loading = true;
    this.error = false;
    this.cdr.markForCheck();

    this.loadSub = this.partnersApi
      .listPaged({
        page: Math.max(0, Math.floor(this.page)),
        size: Math.min(100, Math.max(1, Math.floor(this.pageSize))),
        search: this.q,
        includeArchived: this.showArchived,
      })
      .subscribe({
        next: (res) => {
          this.partners = res.content ?? [];
          this.totalElements = res.totalElements ?? 0;
          this.totalPages = res.totalPages ?? 0;
          this.page = res.number ?? this.page;
          this.loading = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.error = true;
          this.loading = false;
          this.partners = [];
          this.totalElements = 0;
          this.totalPages = 0;
          this.cdr.markForCheck();
        },
      });
  }

  onQueryChange(v: string): void {
    this.q = v;
    this.search$.next(v);
  }

  toggleShowArchived(): void {
    this.showArchived = !this.showArchived;
    this.page = 0;
    this.load();
  }

  setView(v: ViewMode): void {
    this.view = v;
  }

  setPageSize(raw: number): void {
    const n = Number(raw);
    if (!Number.isFinite(n)) return;
    this.pageSize = Math.floor(n);
    this.page = 0;
    this.load();
  }

  prevPage(): void {
    if (this.page <= 0) return;
    this.page -= 1;
    this.load();
  }

  nextPage(): void {
    if (this.page >= this.totalPages - 1) return;
    this.page += 1;
    this.load();
  }

  openModal(): void {
    this.modalEdit = false;
    this.editingId = null;
    this.modalOpen = true;
    this.logoFile = null;
    this.archived = false;
    this.revokePreview();
  }

  closeModal(): void {
    this.modalOpen = false;
    this.modalEdit = false;
    this.editingId = null;
    this.logoFile = null;
    this.revokePreview();
  }

  openEditModal(p: Partner): void {
    this.modalEdit = true;
    this.editingId = p.id;
    this.modalOpen = true;
    this.name = p.name ?? '';
    this.tier = (p.tier as EditTier) ?? 'SILVER';
    this.website = (p.website ?? '').trim();
    this.archived = !!p.archived;
    this.logoFile = null;
    this.revokePreview();
    this.cdr.markForCheck();
  }

  onFileSelected(files: FileList | null): void {
    this.logoFile = files && files.length ? files.item(0) : null;
    this.revokePreview();
    if (this.logoFile) {
      this.previewObjectUrl = URL.createObjectURL(this.logoFile);
    }
    this.cdr.markForCheck();
  }

  saveModal(): void {
    const name = (this.name ?? '').trim();
    if (!name) {
      return;
    }

    const payload = {
      name,
      tier: this.tier,
      website: (this.website ?? '').trim(),
      archived: this.modalEdit ? this.archived : false,
      logo: this.logoFile,
    };

    if (this.modalEdit && this.editingId) {
      this.partnersApi.update(this.editingId, payload).subscribe({
        next: () => this.finishSave('ADMIN.PARTNERS.TOAST_UPDATED'),
        error: () => this.failSave(),
      });
      return;
    }

    this.partnersApi.create(payload).subscribe({
      next: () => this.finishSave('ADMIN.PARTNERS.TOAST_CREATED'),
      error: () => this.failSave(),
    });
  }

  private finishSave(toastKey: string): void {
    this.toast.showKey(toastKey, 'success');
    this.afterSaveClose();
  }

  private failSave(): void {
    this.toast.showKey('ADMIN.PARTNERS.ERR_SAVE', 'error');
    this.cdr.markForCheck();
  }

  private afterSaveClose(): void {
    this.logoFile = null;
    this.revokePreview();
    this.modalOpen = false;
    this.modalEdit = false;
    this.editingId = null;
    this.load();
  }

  ngOnDestroy(): void {
    this.revokePreview();
  }

  private revokePreview(): void {
    if (this.previewObjectUrl) {
      URL.revokeObjectURL(this.previewObjectUrl);
      this.previewObjectUrl = null;
    }
  }

  modalPreviewSrc(): string | null {
    if (this.previewObjectUrl) return this.previewObjectUrl;
    if (!this.modalEdit || !this.editingId) return null;
    const p = this.partners.find((x) => x.id === this.editingId);
    return p ? this.logoSrc(p) : null;
  }

  setArchived(p: Partner, archived: boolean): void {
    this.partnersApi.setArchived(p.id, archived).subscribe({
      next: () => {
        this.toast.showKey(
          archived
            ? 'ADMIN.PARTNERS.TOAST_ARCHIVED'
            : 'ADMIN.PARTNERS.TOAST_UNARCHIVED',
          'success',
        );
        this.load();
      },
      error: () => {
        this.toast.showKey('ADMIN.PARTNERS.ERR_SAVE', 'error');
        this.cdr.markForCheck();
      },
    });
  }

  logoSrc(p: Partner): string | null {
    return mediaUrl(p?.logoUrl);
  }
}
