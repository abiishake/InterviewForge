import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription, map, of, switchMap } from 'rxjs';
import { QuestionDetail } from '../../core/models';
import { ApiService } from '../../core/services/api.service';
import { ReferenceDataService } from '../../core/services/reference-data.service';
import { MarkdownComponent } from './markdown.component';
import { challengeFor, Mode, modes, scramble } from './challenges';

@Component({
  selector: 'app-challenge-panel',
  imports: [MarkdownComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="panel" aria-label="Interactive challenges">
      <div class="panel-head"><h2>Interactive challenges</h2></div>
      <div class="panel-body">
        <label>Question bank
          <select [value]="topic() ?? ''" (change)="changeTopic($any($event.target).value)">
            <option value="">All topics</option>
            @for (t of ref.topics(); track t.id) {
              <option [value]="t.id">{{ t.sectionName }} / {{ t.name }}</option>
            }
          </select>
        </label>
        @if (topicsFailed()) { <button class="btn sm" (click)="loadTopics()">Retry loading topics</button> }
        <div class="choices">
          @for (name of modes; track name) {
            <button class="btn" [attr.aria-pressed]="mode() === name" (click)="open(name)">{{ name }}</button>
          }
        </div>
        @if (mode(); as active) {
          <div class="stage">
            <div class="choices">
              <b class="mono">{{ active }} @if (total()) { · {{ position() + 1 }} / {{ total() }} }</b>
              <button class="btn sm ghost" (click)="close()">Close</button>
            </div>
            @if (loading()) { <p role="status">Loading question…</p> }
            @else if (error()) {
              <p role="alert">{{ error() }}</p>
              <button class="btn" (click)="start()">Reload bank</button>
              @if (total() > 1) { <button class="btn" (click)="next()">Skip question</button> }
            } @else if (question(); as q) {
              @if (exercise(); as ex) {
                <p class="muted small">{{ q.sectionName }} / {{ q.topicName }} · {{ q.difficulty }}</p>
                <app-markdown [source]="q.text" />
                @switch (active) {
                  @case ('Predict the output') {
                    <p>{{ ex.instruction }}</p>
                    @if (!finished()) {
                      <textarea rows="3" aria-label="Your prediction" [value]="guess()" (input)="guess.set($any($event.target).value)"></textarea>
                      <button class="btn primary" [disabled]="!guess().trim()" (click)="checkOutput()">Check prediction</button>
                    }
                  }
                  @case ('Find the bug') {
                    <p>One line in this {{ ex.label }} excerpt has been changed. Find the altered operator or duplicated word.</p>
                    <div class="lines">
                      @for (line of ex.bug.lines; track $index; let i = $index) {
                        <button [disabled]="finished()" [class.hit]="finished() && i === ex.bug.index"
                                [class.miss]="selected() === i && !finished()" (click)="pick(i)">
                          <span>{{ i + 1 }}</span><code>{{ line }}</code>
                        </button>
                      }
                    </div>
                    @if (!finished()) { <button class="btn sm" (click)="pick(ex.bug.index)">Show correction</button> }
                  }
                  @case ('Put in order') {
                    @if (steps().length > 1) {
                      <p>Rebuild this {{ ex.label }} excerpt in the order used by the model answer. Drag a row or use the arrows.</p>
                      @for (step of steps(); track step.id; let i = $index) {
                        <div class="step" [draggable]="!finished()" (dragstart)="drag = i" (dragend)="drag = null"
                             (dragover)="$event.preventDefault()" (drop)="$event.preventDefault(); move(drag, i)">
                          <span class="dim mono">{{ i + 1 }}</span><code>{{ step.text }}</code>
                          <button class="btn" [disabled]="!i || finished()" [attr.aria-label]="'Move step ' + (i+1) + ' up'" (click)="move(i,i-1)">↑</button>
                          <button class="btn" [disabled]="$last || finished()" [attr.aria-label]="'Move step ' + (i+1) + ' down'" (click)="move(i,i+1)">↓</button>
                        </div>
                      }
                      <div class="choices">
                        <button class="btn primary" [disabled]="finished()" (click)="checkOrder()">Check order</button>
                        @if (!finished()) { <button class="btn" (click)="solve()">Show order</button> }
                      </div>
                    } @else { <p>This answer is too short to reorder. Try the next question.</p> }
                  }
                  @case ('What happens next?') {
                    @if (!branch()) {
                      <p>Explain your decision, then choose which follow-up to tackle.</p>
                      <textarea rows="3" aria-label="Initial response" placeholder="What would you do first?" [value]="guess()" (input)="guess.set($any($event.target).value)"></textarea>
                      @for (prompt of ex.followUps; track prompt) {
                        <button class="btn path" [disabled]="!guess().trim()" (click)="branch.set(prompt)">{{ prompt }}</button>
                      }
                    } @else if (!finished()) {
                      <p class="outcome draft">{{ guess() }}</p>
                      <app-markdown [source]="branch()" />
                      <textarea rows="4" aria-label="Follow-up response" [value]="response()" (input)="response.set($any($event.target).value)"></textarea>
                      <div class="choices">
                        <button class="btn primary" [disabled]="!response().trim()" (click)="finished.set(true)">Review responses</button>
                        <button class="btn" (click)="branch.set(''); response.set('')">Change path</button>
                      </div>
                    }
                  }
                }
                <div aria-live="polite">
                  @if (feedback()) { <p class="outcome">{{ feedback() }}</p> }
                </div>
                @if (finished()) {
                  <div [class.compare]="guess() || branch()">
                    @if (guess() || branch()) {
                      <section><h3>Your response</h3><p class="draft">{{ guess() }}</p>
                        @if (branch()) { <app-markdown [source]="branch()" /><p class="draft">{{ response() }}</p> }
                      </section>
                    }
                    <section><h3>Model answer to the original question</h3><app-markdown [source]="q.answerMarkdown" /></section>
                  </div>
                }
                <div class="choices footer">
                  <button class="btn" (click)="retry()">Try again</button>
                  <a class="btn" [routerLink]="['/questions',q.id]">Full question</a>
                  <button class="btn primary" (click)="next()">{{ position()+1 >= total() ? 'Shuffle again' : 'Next question →' }}</button>
                </div>
              }
            }
          </div>
        }
      </div>
    </section>`,
  styles: [`
    :host { display:block; margin-bottom:18px; }
    .choices,.step { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
    .choices b { margin-right:auto; color:var(--accent-text); }
    .choices .btn { white-space:normal; min-height:40px; }
    .choices [aria-pressed=true],.lines button:hover { background:var(--accent-soft); border-color:var(--accent); color:var(--accent-text); }
    .stage,.footer { border-top:1px solid var(--border); margin-top:16px; padding-top:14px; }
    .lines,.step { background:var(--bg-sunken); padding:12px; border-radius:8px; overflow:auto; }
    code { font:14px/1.65 var(--mono); }

    .lines { padding:6px; }
    .lines button { display:flex; gap:16px; padding:9px; text-align:left;  border:0; background:none; color:var(--text); cursor:pointer; }
    .lines span { color:var(--text-muted); }
    .lines .hit { color:var(--ready); }
    .lines .miss { color:var(--warn); }
    .step { flex-wrap:nowrap; margin-bottom:8px; padding:8px 12px; cursor:grab; }
    .step code { flex:1; overflow-wrap:anywhere; }
    .outcome { border-left:3px solid var(--accent); background:var(--accent-soft); padding:12px; }
    select,textarea { display:block; width:100%; margin:6px 0 14px; }
    .path { white-space:normal; text-align:left; margin:6px 0; width:100%; justify-content:flex-start; }
    .compare { display:grid; gap:16px; grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr)); }
    section { min-width:0; }
    .draft,.step code { white-space:pre-wrap; overflow-wrap:anywhere; }
    .lines button { white-space:pre-wrap; overflow-wrap:anywhere; width:100%; }
  `]

})
export class ChallengePanelComponent {
  private readonly api = inject(ApiService);
  readonly ref = inject(ReferenceDataService);
  readonly modes = modes;
  readonly mode = signal<Mode | null>(null);
  readonly topic = signal<number | undefined>(undefined);
  readonly question = signal<QuestionDetail | null>(null);
  readonly exercise = signal<ReturnType<typeof challengeFor> | null>(null);
  readonly topicsFailed = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly position = signal(0);
  readonly total = signal(0);
  readonly guess = signal('');
  readonly selected = signal(-1);
  readonly feedback = signal('');
  readonly finished = signal(false);
  readonly steps = signal<{ id: number; text: string }[]>([]);
  readonly branch = signal('');
  readonly response = signal('');
  drag: number | null = null;
  private request?: Subscription;
  private topicsRequest?: Subscription;
  private remaining: number[] = [];

  constructor() {
    this.loadTopics();
    inject(DestroyRef).onDestroy(() => {
      this.request?.unsubscribe();
      this.topicsRequest?.unsubscribe();
    });
  }

  loadTopics(): void {
    this.topicsFailed.set(false);
    this.topicsRequest = this.ref.refreshTopics().subscribe({ error: () => this.topicsFailed.set(true) });
  }

  changeTopic(value: string): void {
    this.topic.set(value ? Number(value) : undefined);
    if (this.mode()) this.start();
  }

  open(mode: Mode): void {
    this.mode.set(mode);
    if (this.question() && !this.error()) this.retry();
    else if (!this.loading()) this.start();
  }

  close(): void {
    this.request?.unsubscribe();
    this.mode.set(null);
    this.loading.set(false);
    this.question.set(null);
    this.exercise.set(null);
    this.clearAttempt();
  }

  start(): void {
    this.total.set(0);
    this.remaining = [];
    this.next();
  }

  next(): void {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.question.set(null);
    this.exercise.set(null);
    this.clearAttempt();
    this.error.set('');
    const topicId = this.topic();
    const pageAt = (page: number) => this.api.questions({ topicId, page, pageSize: 1 });
    // Draw distinct positions from the stable paged query. Only fetch the current detail.
    const count = this.remaining.length ? of(this.total()) : pageAt(1).pipe(map(p => p.totalCount));
    this.request = count.pipe(
      switchMap(size => {
        if (!size) return of(null);
        if (!this.remaining.length) {
          this.total.set(size);
          this.remaining = Array.from({ length: size }, (_, i) => i + 1);
        }
        this.position.set(size - this.remaining.length);
        const i = Math.floor(Math.random() * this.remaining.length);
        const [page] = this.remaining.splice(i, 1);
        return pageAt(page);
      }),
      switchMap(page => page?.items.length ? this.api.question(page.items[0].id, topicId) : of(null))
    ).subscribe({
      next: q => {
        this.loading.set(false);
        if (!q) { this.error.set('No questions available in this selection.'); return; }
        this.question.set(q);
        this.retry();
      },
      error: () => { this.loading.set(false); this.error.set('Could not load this question.'); }
    });
  }

  private clearAttempt(): void {
    this.guess.set('');
    this.selected.set(-1);
    this.feedback.set('');
    this.finished.set(false);
    this.branch.set('');
    this.response.set('');
    this.drag = null;
    this.steps.set([]);
  }

  retry(): void {
    this.clearAttempt();
    const q = this.question()!;
    if (!q.answerMarkdown.trim()) { this.error.set('This question has no model answer.'); return; }
    const exercise = challengeFor(q);
    this.exercise.set(exercise);
    this.steps.set(scramble(exercise.sample).map((text, id) => ({ id, text })));
  }

  checkOutput(): void {
    const expected = this.exercise()?.literal;
    if (!this.guess().trim() || this.finished()) return;
    if (expected !== undefined) this.feedback.set(this.guess().trim() === expected
      ? 'Correct. Expected: ' + expected : 'Expected: ' + expected);
    this.finished.set(true);
  }

  pick(index: number): void {
    const bug = this.exercise()!.bug;
    this.selected.set(index);
    this.finished.set(index === bug.index);
    this.feedback.set(this.finished() ? 'Original line ' + (index + 1) + ': ' + bug.original : 'This line is unchanged. Try another.');
  }

  move(from: number | null, to: number): void {
    const rows = [...this.steps()];
    if (this.finished() || from === null || from === to || to < 0 || to >= rows.length) return;
    rows.splice(to, 0, rows.splice(from, 1)[0]);
    this.steps.set(rows);
    this.feedback.set('');
    this.drag = null;
  }

  checkOrder(): void {
    const source = this.exercise()!.sample;
    const mismatch = this.steps().findIndex((step, i) => step.text !== source[i]);
    this.finished.set(mismatch < 0);
    this.feedback.set(mismatch < 0 ? 'Correct! This matches the model answer.' : 'Check position ' + (mismatch + 1) + ' first.');
  }

  solve(): void {
    this.steps.set(this.exercise()!.sample.map((text, id) => ({ id, text })));
    this.finished.set(true);
    this.feedback.set('Original order shown.');
  }
}
