import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { AuthToastComponent } from './components/auth-toast/auth-toast.component';
import { CategoriesGridComponent } from './components/categories-grid/categories-grid.component';
import { FaqComponent } from './components/faq/faq.component';
import { FeaturedBooksComponent } from './components/featured-books/featured-books.component';
import { HeroIconComponent } from './components/hero-icon/hero-icon.component';
import { HeroThreeComponent } from './components/hero-three/hero-three.component';
import { HomePopularRecommendationsComponent } from './components/home-popular-recommendations/home-popular-recommendations.component';
import { HowItWorksComponent } from './components/how-it-works/how-it-works.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { NewsAnnouncementsComponent } from './components/news-announcements/news-announcements.component';
import { OpeningHoursComponent } from './components/opening-hours/opening-hours.component';
import { PartnersStripComponent } from './components/partners-strip/partners-strip.component';
import { QuickSearchStripComponent } from './components/quick-search-strip/quick-search-strip.component';
import { SiteFooterComponent } from './components/site-footer/site-footer.component';
import { StatsBannerComponent } from './components/stats-banner/stats-banner.component';
import { TestimonialsComponent } from './components/testimonials/testimonials.component';
import { UserAvatarComponent } from './components/user-avatar/user-avatar.component';

@NgModule({
  declarations: [
    AuthToastComponent,
    CategoriesGridComponent,
    FaqComponent,
    FeaturedBooksComponent,
    HeroIconComponent,
    HeroThreeComponent,
    HomePopularRecommendationsComponent,
    HowItWorksComponent,
    NavbarComponent,
    NewsAnnouncementsComponent,
    OpeningHoursComponent,
    PartnersStripComponent,
    QuickSearchStripComponent,
    SiteFooterComponent,
    StatsBannerComponent,
    TestimonialsComponent,
    UserAvatarComponent,
  ],
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  exports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TranslateModule,
    AuthToastComponent,
    CategoriesGridComponent,
    FaqComponent,
    FeaturedBooksComponent,
    HeroIconComponent,
    HeroThreeComponent,
    HomePopularRecommendationsComponent,
    HowItWorksComponent,
    NavbarComponent,
    NewsAnnouncementsComponent,
    OpeningHoursComponent,
    PartnersStripComponent,
    QuickSearchStripComponent,
    SiteFooterComponent,
    StatsBannerComponent,
    TestimonialsComponent,
    UserAvatarComponent,
  ],
})
export class SharedModule {}
