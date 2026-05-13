import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { SharedModule } from '../../shared/shared.module';
import { ProfilePageComponent } from './components/profile/profile-page.component';
import { FavoritesPageComponent } from './favorites/favorites-page/favorites-page.component';
import { MyLoansPageComponent } from './loans/my-loans-page/my-loans-page.component';

@NgModule({
  declarations: [
    ProfilePageComponent,
    FavoritesPageComponent,
    MyLoansPageComponent,
  ],
  imports: [SharedModule, ReactiveFormsModule],
  exports: [ProfilePageComponent, FavoritesPageComponent, MyLoansPageComponent],
})
export class UserModule {}
