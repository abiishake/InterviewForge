import { HttpClient } from '@angular/common/http';
import { afterRenderEffect, ChangeDetectionStrategy, Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable, finalize } from 'rxjs';
import { curriculum } from './curriculum';
import { Stack } from './roadmap';
import { databases, Provider } from './backend';
import { DialogService } from '../../core/services/dialog.service';
import { ToastService } from '../../core/services/toast.service';
import { BuilderEntriesComponent } from './entries.component';
import { download, entriesMarkdown, Journal } from './journal';
import { highlightLines } from '../../shared/util/highlight';

const LANGUAGES: Record<string, string> = {
  cs: 'csharp', ts: 'typescript', tsx: 'typescript', cjs: 'javascript', json: 'json', yaml: 'yaml', yml: 'yaml'
};

/** Tickets without a source file are terminal commands, and .ps1 files are PowerShell too. */
const languageOf = (target: string) => target.endsWith('/Dockerfile') ? 'bash' : LANGUAGES[target.split('.').at(-1)!] ?? 'powershell';

interface Project extends Stack {
  id: number;
  name: string;
  curriculumVersion: number;
  completedLines: number;
  databaseProvider: Provider | null;
}

@Component({
  selector: 'app-builder',
  imports: [FormsModule, BuilderEntriesComponent],
  providers: [Journal],
  templateUrl: './builder.component.html',
  styleUrl: './builder.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BuilderComponent {
  private http = inject(HttpClient);
  private dialog = inject(DialogService);
  private toast = inject(ToastService);
  journal = inject(Journal);
  projects = signal<Project[]>([]);
  active = signal<Project | null>(null);
  busy = signal(false);
  error = signal('');
  screen = signal<'list' | 'architecture' | 'stack' | 'work' | 'journal'>('list');
  name = 'OrderFlow';
  architecture: Stack['architecture'] = 'modular';
  apiStyle: Stack['apiStyle'] = 'minimal';
  cursor = signal(0);
  databases = databases;
  providers = Object.keys(databases) as Provider[];
  choice: Provider = 'sqlite';
  private plans = new Map<string, ReturnType<typeof curriculum>>();
  plan(p:Stack & {databaseProvider?:Provider|null}) {
    const databaseProvider = p.databaseProvider ?? 'sqlite';
    const key = [p.architecture,p.apiStyle,databaseProvider].join('/');
    if (!this.plans.has(key)) this.plans.set(key, curriculum({...p,databaseProvider}));
    return this.plans.get(key)!;
  }
  preview = this.plan({architecture:'modular', apiStyle:'minimal'});
  total(p:Project) { return this.plan(p)[p.curriculumVersion-1]?.end ?? p.completedLines; }
  viewing = signal(1);
  hidden = signal(false);
  independent = signal(false);
  stages = computed(() => {
    const project = this.active();
    return project ? this.plan(project) : this.preview;
  });
  tickets = computed(() => this.stages().flatMap(s=>s.tickets));
  ticket = computed(() => this.tickets().find(t => t.sprint <= (this.active()?.curriculumVersion ?? 0) && t.start + t.lines.length > this.cursor()));
  code = computed(() => {
    const t = this.ticket();
    return t ? highlightLines(t.lines.map(([code]) => code).join('\n'), languageOf(t.target)) : [];
  });
  index = computed(() => this.cursor() - (this.ticket()?.start ?? 0));
  current = computed(() => this.stages()[(this.ticket()?.sprint ?? this.active()?.curriculumVersion ?? 1)-1]);
  next = computed(() => this.stages()[this.active()?.curriculumVersion ?? 0]);

  go(line:number) {
    const previous = this.ticket()?.number;
    this.cursor.set(line);
    this.viewing.set(this.current().version);
    if (previous !== this.ticket()?.number) this.hidden.set(this.independent());
  }

  startSprint(p:Project) {
    this.request(this.http.put<Project>('/api/builder/'+p.id+'/sprints/'+(p.curriculumVersion+1),{}), result=>this.open(result));
  }

  downloadReview(p: Project) {
    const lines = [
      '# OrderFlow engineering review', '',
      'Progress is self-reported. Fill in evidence from your local repository. Leave out secrets and customer data.', '',
      '- Architecture — ' + (p.architecture === 'modular' ? 'Modular monolith' : 'Microservices with separate databases'),
      '- API — ' + (p.apiStyle === 'minimal' ? 'Minimal APIs' : 'Controllers'),
      '- Database — ' + (p.databaseProvider ? databases[p.databaseProvider].name : 'SQLite'),
      '- Completed steps — ' + p.completedLines, '',
      '## Evidence to collect', '',
      '- [ ] Repository commit and setup instructions',
      '- [ ] Permission checks with two accounts',
      '- [ ] Purchase, outage, retry and recovery demonstration',
      '- [ ] Separate simulated payments, local emulators and actual deployments',
      '- [ ] Record untested functionality and remaining production risks', ''
    ];
    for (const stage of this.plan(p).slice(0,p.curriculumVersion)) {
      lines.push('## Sprint ' + stage.version + ' · ' + stage.title, '', stage.goal, '');
      for (const t of stage.tickets) {
        lines.push('- [' + (t.start + t.lines.length <= p.completedLines ? 'x' : ' ') + '] OF-' + (100+t.number) + ' ' + t.title);
      }
      for (const t of stage.tickets) {
        const own = this.journal.for(t.number);
        if (own.length) lines.push('', '### My notes and steps · OF-' + (100+t.number), '', ...entriesMarkdown(own));
      }
      lines.push('', 'Decision and trade-off — ', '', 'Evidence and test results — ', '');
    }
    download('orderflow-review-' + p.id + '.md', lines);
  }

  /** Tickets that have notes or steps, in roadmap order. */
  journalTickets = computed(() => this.tickets().filter(t => this.journal.for(t.number).length));

  downloadJournal(p: Project) {
    const lines = ['# ' + p.name + ' · project journal', '', 'My own notes and steps from Enterprise Builder.', ''];
    let sprint = 0;
    for (const t of this.journalTickets()) {
      if (t.sprint !== sprint) {
        sprint = t.sprint;
        lines.push('## Sprint ' + sprint + ' · ' + this.stages()[sprint-1].title, '');
      }
      lines.push('### OF-' + (100+t.number) + ' ' + t.title, '', ...entriesMarkdown(this.journal.for(t.number)));
    }
    download('orderflow-journal-' + p.id + '.md', lines);
  }

  /** Opens a ticket from the journal. */
  visit(number: number) {
    const t = this.tickets().find(x => x.number === number);
    if (!t) return;
    this.screen.set('work');
    this.go(t.start);
  }

  startBackend(p: Project) {
    this.request(this.http.put<Project>(`/api/builder/${p.id}/backend/${this.choice}`, {}), result => this.open(result));
  }

  private source = viewChild<ElementRef<HTMLElement>>('source');

  constructor() {
    this.load();
    afterRenderEffect(() => {
      this.cursor();
      const pane = this.source()?.nativeElement;
      if (pane) pane.scrollTop = pane.scrollHeight;
    });
  }

  private request<T>(call: Observable<T>, next: (value:T) => void) {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    call.pipe(finalize(() => this.busy.set(false))).subscribe({
      next,
      error: () => this.error.set('Could not sync your project. Reload saved progress before continuing.')
    });
  }

  load() {
    this.request(this.http.get<Project[]>('/api/builder'), projects => {
      this.projects.set(projects);
      this.screen.set('list');
      this.active.set(null);
    });
  }

  start() {
    if (!this.name.trim()) return;
    this.request(this.http.post<Project>('/api/builder', {
      name: this.name.trim(), architecture: this.architecture, apiStyle: this.apiStyle
    }), p => this.open(p));
  }

  async rename(p: Project) {
    const name = (await this.dialog.prompt({ title: 'Rename project', value: p.name, inputLabel: 'Project name' }))?.trim();
    if (!name || name === p.name) return;
    if (name.length > 80) { this.toast.show('Use a project name of up to 80 characters.', 'error'); return; }
    this.request(this.http.put<Project>('/api/builder/' + p.id, { name }),
      saved => this.projects.update(list => list.map(x => x.id === p.id ? saved : x)));
  }

  async remove(p: Project) {
    const ok = await this.dialog.confirm({
      title: 'Delete project?', confirmLabel: 'Delete', danger: true,
      message: `“${p.name}” and its ${p.completedLines} saved steps will be removed from InterviewForge, together with your notes and own steps. This cannot be undone. The code on your computer is not affected.`
    });
    if (!ok) return;
    this.request(this.http.delete<void>('/api/builder/' + p.id), () => {
      this.projects.update(list => list.filter(x => x.id !== p.id));
      this.toast.show('Project deleted.', 'ok');
    });
  }

  open(p:Project) {
    const changed = this.active()?.id !== p.id || this.active()?.curriculumVersion !== p.curriculumVersion;
    this.projects.update(list => [p, ...list.filter(x => x.id !== p.id)]);
    this.active.set(p);
    this.journal.open(p.id);
    this.go(p.completedLines);
    if (changed) this.hidden.set(this.independent());
    this.screen.set('work');
  }

  advance(p:Project) {
    if (this.cursor() < p.completedLines) {
      this.go(this.cursor()+1);
      return;
    }
    this.request(this.http.put<Project>(`/api/builder/${p.id}/lines/${p.completedLines}`, {}), saved => this.open(saved));
  }
}
