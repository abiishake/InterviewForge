import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';

interface Visit { id: number; title: string; }

@Injectable({ providedIn: 'root' })
export class RecentQuestionsService {
  private readonly auth = inject(AuthService);
  /** Keyed by id: saving the profile replaces the account object but must not drop the history. */
  private readonly account = computed(() => this.auth.user()?.id ?? null);
  private readonly history = signal<{ account: string | null; visits: Visit[] } | null>(null);
  readonly visits = computed(() => {
    const h = this.history();
    return h && h.account === this.account() ? h.visits : [];
  });

  record(visit: Visit): void {
    this.history.set({ account: this.account(), visits: [visit, ...this.visits().filter(v => v.id !== visit.id)].slice(0, 5) });
  }

  remove(id: number): void {
    this.history.set({ account: this.account(), visits: this.visits().filter(v => v.id !== id) });
  }

  clear(): void { this.history.set(null); }
}
