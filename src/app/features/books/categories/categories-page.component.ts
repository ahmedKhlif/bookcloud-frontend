import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
} from '@angular/core';

import { CategoryApiService } from '../../../core/services/category-api.service';
import { CategoryOption } from '../../../models/catalogue.model';
import { mediaUrl } from '../../../core/utils/media-url.util';

@Component({
  selector: 'app-categories-page',
  templateUrl: './categories-page.component.html',
  styleUrls: ['./categories-page.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriesPageComponent implements OnInit {
  constructor(
    private readonly api: CategoryApiService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  categories: CategoryOption[] = [];
  loading = true;
  error = false;
  readonly mediaUrl = mediaUrl;

  ngOnInit(): void {
    this.api.getAllCategories().subscribe({
      next: (list) => {
        this.categories = list;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = true;
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
