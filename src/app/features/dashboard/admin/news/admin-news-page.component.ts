import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  ViewChild,
} from '@angular/core';

import { AuthToastService } from '../../../../core/services/auth-toast.service';
import { CreateNewsRequestDto } from '../../../../dto/create-news-request.dto';
import { UpdateNewsRequestDto } from '../../../../dto/update-news-request.dto';
import { NewsDto, NewsType } from '../../../../models/news.model';
import { AdminNewsApiService } from '../../../../core/services/admin-news-api.service';
import { mediaUrl } from '../../../../core/utils/media-url.util';

type NewsModalKind = 'create' | 'edit' | 'view';

@Component({
  selector: 'app-admin-news-page',
  templateUrl: './admin-news-page.component.html',
  styleUrls: ['./admin-news-page.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminNewsPageComponent {
  rows: NewsDto[] = [];
  loading = true;

  modalOpen = false;
  modalKind: NewsModalKind = 'create';
  editing: NewsDto | null = null;
  pendingSave = false;

  deleteOpen = false;
  deleteTarget: NewsDto | null = null;
  pendingDelete = false;

  formTitle = '';
  formContent = '';
  formType: NewsType = 'ANNOUNCEMENT';
  formActive = true;

  imageFile: File | null = null;
  previewObjectUrl: string | null = null;
  currentImageUrl: string | null = null;

  readonly typeOptions: { id: NewsType; label: string }[] = [
    { id: 'ANNOUNCEMENT', label: 'ANNOUNCEMENT ðŸ“¢' },
    { id: 'EVENT', label: 'EVENT ðŸ“…' },
    { id: 'TIP', label: 'TIP ðŸ’¡' },
  ];

  @ViewChild('newsImgInput') newsImgInput?: ElementRef<HTMLInputElement>;

  constructor(
    private readonly api: AdminNewsApiService,

    private readonly toast: AuthToastService,

    private readonly cdr: ChangeDetectorRef,
  ) {
    this.load();
  }

  readonly mediaUrl = mediaUrl;

  load(): void {
    this.loading = true;
    this.cdr.markForCheck();
    this.api.listAdmin({}).subscribe({
      next: (rows) => {
        this.rows = rows ?? [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.rows = [];
        this.loading = false;
        this.toast.showPlain('Impossible de charger les news.', 'error');
        this.cdr.markForCheck();
      },
    });
  }

  openCreate(): void {
    this.modalKind = 'create';
    this.editing = null;
    this.resetForm();
    this.modalOpen = true;
    this.cdr.markForCheck();
  }

  openEdit(row: NewsDto): void {
    this.modalKind = 'edit';
    this.openModalWithRow(row);
  }

  openView(row: NewsDto): void {
    this.modalKind = 'view';
    this.openModalWithRow(row);
  }

  closeModal(): void {
    this.modalOpen = false;
    this.editing = null;
    this.resetForm();
    this.cdr.markForCheck();
  }

  openDelete(row: NewsDto): void {
    this.deleteTarget = row;
    this.deleteOpen = true;
  }

  closeDelete(): void {
    this.deleteOpen = false;
    this.deleteTarget = null;
  }

  onPickImage(file: File | null): void {
    this.clearPreviewOnly();
    this.imageFile = file;
    if (file) {
      this.previewObjectUrl = URL.createObjectURL(file);
    }
  }

  clearPendingImageOnly(): void {
    this.clearPreviewOnly();
    this.imageFile = null;
    if (this.newsImgInput?.nativeElement) {
      this.newsImgInput.nativeElement.value = '';
    }
    this.cdr.markForCheck();
  }

  save(): void {
    if (this.modalKind === 'view') {
      return;
    }

    const title = this.formTitle.trim();
    const content = this.formContent.trim();
    if (!title || !content) {
      this.toast.showPlain('Titre et contenu sont obligatoires.', 'error');
      return;
    }

    const imageUrl = this.currentImageUrl ?? null;
    this.pendingSave = true;
    this.cdr.markForCheck();

    if (this.modalKind === 'create') {
      const body: CreateNewsRequestDto = {
        title,
        content,
        type: this.formType,
        imageUrl,
        active: this.formActive,
      };
      this.api.create(body).subscribe({
        next: ({ id }) => {
          const file = this.imageFile;
          if (!file) {
            this.pendingSave = false;
            this.modalOpen = false;
            this.toast.showPlain('News ajoutÃ©e.', 'success');
            this.load();
            return;
          }
          this.api.setImage(id, file).subscribe({
            next: () => {
              this.pendingSave = false;
              this.modalOpen = false;
              this.toast.showPlain('News ajoutÃ©e.', 'success');
              this.load();
            },
            error: (err: HttpErrorResponse) => {
              this.pendingSave = false;
              this.toast.showPlain(
                this.errMsg(err, 'Upload image impossible.'),
                'error',
              );
              this.cdr.markForCheck();
            },
          });
        },
        error: (err: HttpErrorResponse) => {
          this.pendingSave = false;
          this.toast.showPlain(
            this.errMsg(err, 'CrÃ©ation impossible.'),
            'error',
          );
          this.cdr.markForCheck();
        },
      });
      return;
    }

    const id = this.editing?.id;
    if (!id) {
      this.pendingSave = false;
      this.toast.showPlain('News introuvable.', 'error');
      this.cdr.markForCheck();
      return;
    }

    const patch: UpdateNewsRequestDto = {
      title,
      content,
      type: this.formType,
      imageUrl,
      active: this.formActive,
    };
    this.api.update(id, patch).subscribe({
      next: () => {
        const file = this.imageFile;
        if (!file) {
          this.pendingSave = false;
          this.modalOpen = false;
          this.toast.showPlain('News mise Ã  jour.', 'success');
          this.load();
          return;
        }
        this.api.setImage(id, file).subscribe({
          next: () => {
            this.pendingSave = false;
            this.modalOpen = false;
            this.toast.showPlain('News mise Ã  jour.', 'success');
            this.load();
          },
          error: (err: HttpErrorResponse) => {
            this.pendingSave = false;
            this.toast.showPlain(
              this.errMsg(err, 'Upload image impossible.'),
              'error',
            );
            this.cdr.markForCheck();
          },
        });
      },
      error: (err: HttpErrorResponse) => {
        this.pendingSave = false;
        this.toast.showPlain(
          this.errMsg(err, 'Modification impossible.'),
          'error',
        );
        this.cdr.markForCheck();
      },
    });
  }

  toggleActive(row: NewsDto): void {
    this.api.update(row.id, { active: !row.active }).subscribe({
      next: (updated) => {
        this.rows = this.rows.map((item) =>
          item.id === row.id ? updated : item,
        );
        this.toast.showPlain(
          updated.active ? 'ActivÃ©.' : 'DÃ©sactivÃ©.',
          'success',
        );
        this.cdr.markForCheck();
      },
      error: (err: HttpErrorResponse) => {
        this.toast.showPlain(this.errMsg(err, 'Action impossible.'), 'error');
      },
    });
  }

  confirmDelete(): void {
    const target = this.deleteTarget;
    if (!target) return;
    this.pendingDelete = true;
    this.cdr.markForCheck();
    this.api.delete(target.id).subscribe({
      next: () => {
        this.pendingDelete = false;
        this.deleteOpen = false;
        this.deleteTarget = null;
        this.toast.showPlain('News supprimÃ©e.', 'success');
        this.load();
      },
      error: (err: HttpErrorResponse) => {
        this.pendingDelete = false;
        this.toast.showPlain(
          this.errMsg(err, 'Suppression impossible.'),
          'error',
        );
        this.cdr.markForCheck();
      },
    });
  }

  dateLabel(raw: string | null): string {
    if (!raw) return 'â€”';
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return raw;
    return date.toLocaleDateString();
  }

  typeChip(t: NewsType): { label: string; cls: string } {
    if (t === 'EVENT') return { label: 'EVENT', cls: 'chip chip--cyan' };
    if (t === 'TIP') return { label: 'TIP', cls: 'chip chip--purple' };
    return { label: 'ANNOUNCEMENT', cls: 'chip chip--gray' };
  }

  trackById(_: number, row: NewsDto): string {
    return row.id;
  }

  private clearPreviewOnly(): void {
    if (this.previewObjectUrl) {
      URL.revokeObjectURL(this.previewObjectUrl);
    }
    this.previewObjectUrl = null;
  }

  private resetForm(): void {
    this.formTitle = '';
    this.formContent = '';
    this.formType = 'ANNOUNCEMENT';
    this.formActive = true;
    this.clearPendingImageOnly();
    this.currentImageUrl = null;
  }

  private openModalWithRow(row: NewsDto): void {
    this.editing = row;
    this.resetForm();
    this.formTitle = row.title ?? '';
    this.formContent = row.content ?? '';
    this.formType = row.type ?? 'ANNOUNCEMENT';
    this.formActive = !!row.active;
    this.currentImageUrl = row.imageUrl ?? null;
    this.modalOpen = true;
    this.cdr.markForCheck();
  }

  private errMsg(err: HttpErrorResponse, fallback: string): string {
    const raw = (err.error as { error?: string } | undefined)?.error;
    const message = (raw ?? '').trim();
    return message || fallback;
  }
}
