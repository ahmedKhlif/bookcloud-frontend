import {
  HTTP_INTERCEPTORS,
  HttpClient,
  HttpClientModule,
} from '@angular/common/http';
import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import {
  TranslateLoader,
  TranslateModule,
  TranslateService,
} from '@ngx-translate/core';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { ApiErrorInterceptor } from './core/interceptors/api-error.interceptor';
import { AuthInterceptor } from './core/interceptors/auth.interceptor';
import { AuthService } from './core/services/auth.service';
import { AuthModule } from './features/auth/auth.module';
import { AboutPageComponent } from './features/dashboard/about/about-page.component';
import { AdminDashboardPageComponent } from './features/dashboard/admin/admin-dashboard-page.component';
import { AdminAuthorsPageComponent } from './features/dashboard/admin/authors/admin-authors-page.component';
import { AdminBooksPageComponent } from './features/dashboard/admin/books/admin-books-page.component';
import { AdminBranchesPageComponent } from './features/dashboard/admin/branches/admin-branches-page.component';
import { AdminCategoriesPageComponent } from './features/dashboard/admin/categories/admin-categories-page.component';
import { AdminPageHeadComponent } from './features/dashboard/admin/components/admin-page-head/admin-page-head.component';
import { AdminSidebarComponent } from './features/dashboard/admin/components/admin-sidebar/admin-sidebar.component';
import { AdminTopbarComponent } from './features/dashboard/admin/components/admin-topbar/admin-topbar.component';
import { AdminLoansPageComponent } from './features/dashboard/admin/loans/admin-loans-page.component';
import { AdminModerationPageComponent } from './features/dashboard/admin/moderation/admin-moderation-page.component';
import { AdminNewsPageComponent } from './features/dashboard/admin/news/admin-news-page.component';
import { AdminOffersPageComponent } from './features/dashboard/admin/offers/admin-offers-page.component';
import { AdminPartnersPageComponent } from './features/dashboard/admin/partners/admin-partners-page.component';
import { AdminReservationsPageComponent } from './features/dashboard/admin/reservations/admin-reservations-page.component';
import { AdminRolesPageComponent } from './features/dashboard/admin/roles/admin-roles-page.component';
import { AdminLibrarySettingsPageComponent } from './features/dashboard/admin/settings/admin-library-settings-page.component';
import { AdminUsersPageComponent } from './features/dashboard/admin/users/admin-users-page.component';
import { HomeComponent } from './features/dashboard/home/home.component';
import { ErrorPageComponent } from './features/errors/error-page.component';
import { OffersPageComponent } from './features/offers/offers-page/offers-page.component';
import { OfferDetailPageComponent } from './features/offers/offer-detail/offer-detail-page.component';
import { AuthorsPageComponent } from './features/books/authors/authors-page.component';
import { BookDetailPageComponent } from './features/books/book-detail/book-detail-page.component';
import { CatalogueBookCardComponent } from './features/books/catalogue/catalogue-book-card/catalogue-book-card.component';
import { CatalogueFiltersSidebarComponent } from './features/books/catalogue/catalogue-filters/catalogue-filters-sidebar.component';
import { CatalogueHeroComponent } from './features/books/catalogue/catalogue-hero/catalogue-hero.component';
import { CataloguePageComponent } from './features/books/catalogue/catalogue-page.component';
import { CatalogueQuickViewComponent } from './features/books/catalogue/catalogue-quick-view/catalogue-quick-view.component';
import { CatalogueToolbarComponent } from './features/books/catalogue/catalogue-toolbar/catalogue-toolbar.component';
import { CategoriesPageComponent } from './features/books/categories/categories-page.component';
import { SharedModule } from './shared/shared.module';
import { httpTranslateLoaderFactory } from './shared/http-translate-loader';
import { translateAppInitializerFactory } from './shared/translate-app-initializer.factory';
import { UserModule } from './features/users/user.module';

function authAppInitializerFactory(auth: AuthService): () => Promise<void> {
  return () => auth.initialize();
}

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    AboutPageComponent,
    AuthorsPageComponent,
    BookDetailPageComponent,
    CatalogueBookCardComponent,
    CatalogueFiltersSidebarComponent,
    CatalogueHeroComponent,
    CataloguePageComponent,
    CatalogueQuickViewComponent,
    CatalogueToolbarComponent,
    CategoriesPageComponent,
    OffersPageComponent,
    OfferDetailPageComponent,
    ErrorPageComponent,
    AdminDashboardPageComponent,
    AdminAuthorsPageComponent,
    AdminBooksPageComponent,
    AdminBranchesPageComponent,
    AdminCategoriesPageComponent,
    AdminPageHeadComponent,
    AdminSidebarComponent,
    AdminTopbarComponent,
    AdminLoansPageComponent,
    AdminModerationPageComponent,
    AdminNewsPageComponent,
    AdminOffersPageComponent,
    AdminPartnersPageComponent,
    AdminReservationsPageComponent,
    AdminRolesPageComponent,
    AdminLibrarySettingsPageComponent,
    AdminUsersPageComponent,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    AppRoutingModule,
    SharedModule,
    AuthModule,
    UserModule,
    TranslateModule.forRoot({
      defaultLanguage: 'en',
      loader: {
        provide: TranslateLoader,
        useFactory: httpTranslateLoaderFactory,
        deps: [HttpClient],
      },
    }),
  ],
  providers: [
    {
      provide: APP_INITIALIZER,
      useFactory: translateAppInitializerFactory,
      deps: [TranslateService],
      multi: true,
    },
    {
      provide: APP_INITIALIZER,
      useFactory: authAppInitializerFactory,
      deps: [AuthService],
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
    { provide: HTTP_INTERCEPTORS, useClass: ApiErrorInterceptor, multi: true },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
