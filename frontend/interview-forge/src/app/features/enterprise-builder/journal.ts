import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize, Observable } from 'rxjs';

export interface Entry {
  id: number; ticket: number; kind: 'note' | 'step';
  title: string; body: string; code: string; done: boolean; createdAt: string;
}
/** The one open form. It remembers its ticket, so moving to another step never loses or misplaces text. */
export interface Draft { id: number | null; ticket: number; kind: Entry['kind']; title: string; body: string; code: string; done: boolean }

/** Holds the learner's own notes and steps for the open project. */
@Injectable()
export class Journal {
  private http = inject(HttpClient);
  private project = 0;
  entries = signal<Entry[]>([]);
  loaded = signal(false);
  draft = signal<Draft | null>(null);
  busy = signal(false);
  error = signal('');
  private byTicket = computed(() => {
    const groups = new Map<number, Entry[]>();
    for (const e of this.entries()) groups.set(e.ticket, [...(groups.get(e.ticket) ?? []), e]);
    return groups;
  });

  for(ticket: number) { return this.byTicket().get(ticket) ?? []; }

  open(project: number) {
    if (project === this.project) return;
    this.project = project;
    this.entries.set([]);
    this.draft.set(null);
    this.load();
  }

  load() {
    const project = this.project;
    this.loaded.set(false);
    this.error.set('');
    this.http.get<Entry[]>(`/api/builder/${project}/entries`).subscribe({
      next: list => { if (project === this.project) { this.entries.set(list); this.loaded.set(true); } },
      error: () => { if (project === this.project) this.error.set('Could not load your notes and steps.'); }
    });
  }

  add(ticket: number, kind: Entry['kind']) { this.draft.set({ id: null, ticket, kind, title: '', body: '', code: '', done: false }); }
  edit(e: Entry) { this.draft.set({ id: e.id, ticket: e.ticket, kind: e.kind, title: e.title, body: e.body, code: e.code, done: e.done }); }

  save(d: Draft) {
    const url = `/api/builder/${this.project}/entries`;
    this.request(d.id ? this.http.put<Entry>(`${url}/${d.id}`, d) : this.http.post<Entry>(url, d), saved => {
      this.replace(saved);
      this.draft.set(null);
    });
  }

  toggle(e: Entry) {
    this.request(this.http.put<Entry>(`/api/builder/${this.project}/entries/${e.id}`, { ...e, done: !e.done }), saved => this.replace(saved));
  }

  remove(e: Entry) {
    this.request(this.http.delete<void>(`/api/builder/${this.project}/entries/${e.id}`), () => this.entries.update(list => list.filter(x => x.id !== e.id)));
  }

  private replace(saved: Entry) {
    this.entries.update(list => [...list.filter(x => x.id !== saved.id), saved].sort((a, b) => a.ticket - b.ticket || a.id - b.id));
  }

  private request<T>(call: Observable<T>, next: (value: T) => void) {
    if (this.busy()) return;
    const project = this.project;
    this.busy.set(true);
    this.error.set('');
    call.pipe(finalize(() => this.busy.set(false))).subscribe({
      next: value => { if (project === this.project) next(value); },
      error: () => this.error.set('Could not save your change. Your text is still here, so try again.')
    });
  }
}

/** Markdown for one ticket's entries. */
export function entriesMarkdown(entries: Entry[]): string[] {
  return entries.flatMap(e => {
    const lines = e.kind === 'step' ? [`#### ${e.done ? '✓' : '○'} My step: ${e.title}`, ''] : [`#### My note (${e.createdAt.slice(0, 10)})`, ''];
    if (e.code) {
      // Use a fence longer than any run of backticks inside the code
      const fence = '`'.repeat(Math.max(3, ...(e.code.match(/`+/g) ?? []).map(run => run.length + 1)));
      lines.push(fence, e.code, fence, '');
    }
    if (e.body) lines.push(e.body, '');
    return lines;
  });
}

export function download(name: string, lines: string[]) {
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
