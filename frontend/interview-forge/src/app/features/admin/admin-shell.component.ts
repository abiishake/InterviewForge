import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject } from '@angular/core';
import { Router, NavigationEnd, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <div class="eyebrow">Administration</div>
      <nav class="tabs admin-tabs" aria-label="Administration">
        <a routerLink="users" routerLinkActive="active" ariaCurrentWhenActive="page">Users</a>
        <a routerLink="feedback" routerLinkActive="active" ariaCurrentWhenActive="page">Feedback</a>
        <a routerLink="missing-topics" routerLinkActive="active" ariaCurrentWhenActive="page">Missing topics</a>
        <a routerLink="import" routerLinkActive="active" ariaCurrentWhenActive="page">Import</a>
        <a routerLink="settings" routerLinkActive="active" ariaCurrentWhenActive="page">Settings</a>
        <a routerLink="audit" routerLinkActive="active" ariaCurrentWhenActive="page">Audit log</a>
      </nav>
      <div class="mt"><router-outlet /></div>
    </div>`
})
export class AdminShellComponent {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  constructor() {
    // On phones the tab strip scrolls sideways; keep the active tab visible (e.g. Settings / Audit log).
    const reveal = () => setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('.admin-tabs a.active')?.scrollIntoView({ inline: 'center', block: 'nearest' }));
    afterNextRender(reveal);
    inject(Router).events.pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed()).subscribe(reveal);
  }
}
