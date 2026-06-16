import { SideNavbarComponent } from '../../ui/side-navbar/side-navbar.component';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TopBarComponent } from '../../ui/top-bar/top-bar.component';

@Component({
  selector: 'app-admin-shell-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, SideNavbarComponent, TopBarComponent],
  template: `
    <div class="flex h-screen bg-[var(--ps-bg)]">
      <app-side-navbar />
      <div class="flex flex-1 flex-col overflow-hidden">
        <app-top-bar />
        <main class="flex-1 overflow-auto p-6">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class AdminShellPage {}
