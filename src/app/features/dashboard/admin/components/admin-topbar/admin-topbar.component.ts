import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { AdminSidebarUiService } from '../../../../../core/services/admin-sidebar-ui.service';

@Component({
  selector: 'app-admin-topbar',
  templateUrl: './admin-topbar.component.html',
  styleUrls: ['./admin-topbar.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminTopbarComponent {
  constructor(readonly sidebarUi: AdminSidebarUiService) {}

  @Input() section = 'Admin';
  @Input() page = '';
  @Input() showSearch = false;
}
