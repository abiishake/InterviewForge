import { RecallComponent } from '../../shared/components/recall.component';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, HostListener, viewChild, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subject, catchError, concatMap, debounceTime, EMPTY, firstValueFrom, map, of, switchMap } from 'rxjs';
import { DIFFICULTIES, Difficulty, QuestionDetail, RecallRating, UpdateProgress, UserState } from '../../core/models';
import { ApiService } from '../../core/services/api.service';
import { RecentQuestionsService } from '../../core/services/recent-questions.service';
import { QuestionTitlePipe } from '../../shared/ui/question-title.pipe';
import { AuthService } from '../../core/services/auth.service';
import { DialogService } from '../../core/services/dialog.service';
import { ShortcutService } from '../../core/services/shortcut.service';
import { ToastService } from '../../core/services/toast.service';
import { FeedbackFormComponent } from '../../shared/components/feedback-form.component';
import { MarkdownComponent } from '../../shared/components/markdown.component';
import { DifficultyBadgeComponent, StatusBadgeComponent } from '../../shared/components/ui.components';
import { EmptyStateComponent } from '../../shared/ui/empty-state.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { SkeletonComponent } from '../../shared/ui/skeleton.component';

type NoteState = 'idle' | 'dirty' | 'saving' | 'saved';

@Component({
  selector: 'app-question-detail',
  imports: [RecallComponent, FeedbackFormComponent, RouterLink, MarkdownComponent, DifficultyBadgeComponent, StatusBadgeComponent, FormsModule, DatePipe,
    EmptyStateComponent, IconComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page" [class.study-focus]="focused()">
      @if (q(); as q) {
        <div class="row study-tools">
          <div class="breadcrumb">
          <a [routerLink]="['/sections', q.sectionId]">{{ q.sectionName }}</a> / <a [routerLink]="['/topics', q.topicId]">{{ q.topicName }}</a>
          @if (plan()) { · <a [routerLink]="['/plan', plan(), 'day', day()]">back to day {{ day() }}</a> }
          </div>
          <span class="spacer"></span>
          @if (!focused()) {
            <button class="btn jump-notes" aria-label="Jump to my notes" (click)="showNotes()"><app-icon name="note" [size]="17" /></button>
          }
          <button class="btn" [attr.aria-pressed]="focused()" (click)="focused.set(!focused())">
            <app-icon name="sidebar" [size]="16" /> {{ focused() ? 'Exit focus' : 'Focus mode' }}
          </button>
          @if (fullscreenEnabled) {
            <button class="btn" (click)="toggleFullscreen()">{{ fullscreen() ? 'Exit full screen' : 'Full screen' }}</button>
          }
        </div>

        <div class="split">
          <div class="main">
            <article class="panel qcard" (touchstart)="startSwipe($event)" (touchend)="endSwipe($event)" (touchcancel)="swipe = null">
              <div class="panel-head meta">
                <app-difficulty [value]="q.difficulty" /><app-status [value]="q.userState.status" />
                @if (q.isUserCreated) { <span class="badge accent">Added by {{ q.addedBy }}</span> }
                <span class="spacer"></span>
                @if (q.externalId) { <span class="dim mono">{{ q.externalId }}</span> }
                <div class="seg" role="group" aria-label="Previous and next question">
                  <a class="btn sm icon" [class.disabled]="!q.previousId" [routerLink]="q.previousId ? ['/questions', q.previousId] : null" [queryParams]="navParams()" aria-label="Previous question" title="Previous (k)"><app-icon name="chevron-left" [size]="16" /></a>
                  <a class="btn sm icon" [class.disabled]="!q.nextId" [routerLink]="q.nextId ? ['/questions', q.nextId] : null" [queryParams]="navParams()" aria-label="Next question" title="Next (j)"><app-icon name="chevron-right" [size]="16" /></a>
                </div>
              </div>
              <div class="qbody">
                <h1 class="label">Question</h1>
                @for (card of [q]; track card.id) {
                  <app-recall [question]="card" [(flash)]="flash" [(revealed)]="revealed" (rated)="rate($event)">
                    @if (revealed()) {
                      @if (longAnswer()) { <div class="reading" aria-hidden="true"></div> }
                      <div #answer class="answer"><app-markdown [source]="card.answerMarkdown" /></div>
                    }
                  </app-recall>
                }
                @if (revealed()) {
                  @if (q.followUpItems?.length) {
                    <details open>
                    <summary>Likely follow-ups ({{ q.followUpItems?.length }})</summary>
                    <ol class="fu">
                      @for (f of q.followUpItems; track f.key) {
                        <li>
                          <div class="fu-q"><app-markdown [source]="f.text" /></div>
                          <label class="fu-l" [for]="'fu-' + f.key">My answer <span class="dim small">(private)</span></label>
                          <textarea [id]="'fu-' + f.key" rows="3" [ngModel]="f.answer ?? ''" (ngModelChange)="followUpEdited(f.key, $event)" (blur)="flushFollowUp(f.key)"
                            placeholder="Write how you would answer this follow-up… (Markdown, saved automatically)"></textarea>
                          <span class="dim small" aria-live="polite">{{ followUpStates()[f.key] === 'saving' ? 'Saving…' : followUpStates()[f.key] === 'saved' ? 'Saved ✓' : followUpStates()[f.key] === 'dirty' ? 'Unsaved…' : '' }}</span>
                        </li>
                      }
                    </ol>
                    </details>
                  } @else if (q.followUpsMarkdown) { <details open><summary>Likely follow-ups</summary><app-markdown [source]="q.followUpsMarkdown" /></details> }
                  @if (q.references.length) {
                    <details open><summary>References</summary>
                    <ul class="refs">@for (r of q.references; track r.url) { <li><a [href]="r.url" target="_blank" rel="noopener noreferrer">{{ r.title }} ↗</a></li> }</ul>
                    </details>
                  }
                } @else if (!flash()) {
                  <button class="reveal" (click)="revealed.set(true)"><app-icon name="lock" [size]="20" /><strong>Reveal answer</strong><span>Try answering aloud first.</span><kbd class="hint">space</kbd></button>
                }
              </div>
            </article>

            <div class="row nav">
              @if (q.previousId) { <a class="btn big" [routerLink]="['/questions', q.previousId]" [queryParams]="navParams()"><app-icon name="chevron-left" /> Previous</a> }
              <span class="spacer"></span>
              @if (q.nextId) { <a class="btn big primary" [routerLink]="['/questions', q.nextId]" [queryParams]="navParams()">Next <app-icon name="chevron-right" /></a> }
            </div>
          </div>

          <aside class="rail-col" aria-label="Question details and notes">
            <details #notesPanel class="panel notes" open>
              <summary><span id="notes-h">My notes</span> <span class="dim small">Private</span> <span class="dim small" aria-live="polite">{{ noteLabel() }}</span></summary>
              <div class="panel-body">
                <textarea rows="6" [ngModel]="note" (ngModelChange)="noteEdited($event)" name="note" placeholder="Your own phrasing, project examples, links… (Markdown, saved automatically, private)" aria-labelledby="notes-h"></textarea>
                @if (note) { <button type="button" class="btn sm ghost mt-s" (click)="previewNote.set(!previewNote())">{{ previewNote() ? 'Hide preview' : 'Preview' }}</button> }
                @if (previewNote() && note) { <div class="mt-s"><app-markdown [source]="note" /></div> }
              </div>
            </details>

            <section class="panel">
              <div class="panel-head"><h2>Details</h2></div>
              <dl class="facts">
                <div><dt>Section</dt><dd><a [routerLink]="['/sections', q.sectionId]">{{ q.sectionName }}</a></dd></div>
                <div><dt>Topic</dt><dd><a [routerLink]="['/topics', q.topicId]">{{ q.topicName }}</a></dd></div>
                <div><dt><label for="diff">My difficulty</label></dt><dd>
                  <select id="diff" class="diff" [ngModel]="q.difficulty" (ngModelChange)="setDifficulty($event)">
                    @for (d of difficulties; track d) { <option [value]="d">{{ d }}</option> }
                  </select></dd></div>
                <div><dt>Last rating</dt><dd>{{ ratingLabel(q.userState.lastRating) }}</dd></div>
                <div><dt>Next review</dt><dd>@if (q.userState.nextReviewAt) { {{ q.userState.nextReviewAt | date:'MMM d, HH:mm' }} } @else { <span class="dim">not scheduled</span> }</dd></div>
                <div><dt>Reviewed</dt><dd class="mono">{{ q.userState.reviewCount }}×</dd></div>
              </dl>
              @if (q.tags.length) { <div class="tags">@for (t of q.tags; track t) { <a class="tag" [routerLink]="['/search']" [queryParams]="{ q: t }">#{{ t }}</a> }</div> }
              <div class="panel-foot">
                <app-feedback-form kind="Question" [contentId]="q.id" />
                @if (q.canEdit) {
                  <span class="spacer"></span>
                  <a class="btn sm" [routerLink]="['/questions', q.id, 'edit']"><app-icon name="edit" [size]="14" /> Edit</a>
                  <button class="btn sm danger icon" (click)="remove()" aria-label="Delete question" title="Delete question"><app-icon name="trash" [size]="14" /></button>
                }
              </div>
            </section>
          </aside>
        </div>

        <div class="actionbar" role="toolbar" aria-label="Question actions">
          @if (revealed()) {
            <div class="rates" role="group" aria-label="How well did you know this?">
              <span class="rl dim small">Recall</span>
              @for (r of ratings; track r.value) {
                <button class="btn" [attr.aria-pressed]="q.userState.lastRating === r.value" [class.on]="q.userState.lastRating === r.value" [class.ok]="r.value === 'Easy' || r.value === 'Okay'"
                        [class.warn]="r.value === 'Hard' || r.value === 'DidNotKnow'" (click)="rate(r.value)">{{ r.label }}</button>
              }
            </div>
          } @else {
            <button class="btn primary grow" (click)="revealed.set(true)">Reveal answer <kbd class="hint">space</kbd></button>
          }
          <div class="states">
            <button class="btn ok" [class.on]="q.userState.status === 'Completed'" [attr.aria-pressed]="q.userState.status === 'Completed'"
              (click)="setStatus(q.userState.status === 'Completed' ? 'InProgress' : 'Completed')"><app-icon name="check" [size]="16" /> {{ q.userState.status === 'Completed' ? 'Completed' : 'Complete' }}</button>
            <button class="btn warn" [class.on]="q.userState.status === 'NeedsReview'" [attr.aria-pressed]="q.userState.status === 'NeedsReview'"
              (click)="setStatus(q.userState.status === 'NeedsReview' ? 'InProgress' : 'NeedsReview')"><app-icon name="refresh" [size]="16" /> Review</button>
            <button class="btn fav icon" [class.on]="q.userState.isFavorite" [attr.aria-pressed]="q.userState.isFavorite" [attr.aria-label]="q.userState.isFavorite ? 'Remove favourite' : 'Add favourite'"
              (click)="update({ isFavorite: !q.userState.isFavorite })"><app-icon name="star" [size]="16" /></button>
            @if (revealed()) { <button class="btn ghost" (click)="revealed.set(false)">Hide <kbd class="hint">h</kbd></button> }
          </div>
        </div>
      } @else if (notFound()) {
        <app-empty-state icon="alert" title="Question not found" hint="It may have been deleted."><a class="btn" routerLink="/sections">Browse the library</a></app-empty-state>
      } @else { <app-skeleton kind="detail" /> }
    </div>`,
  styles: [`
    /* Anchor the action bar to the viewport bottom even at the end of short pages, so notifications can sit above it. */
    .page:has(> .actionbar) { display: flex; flex-direction: column; min-height: calc(100dvh - var(--top-h) - var(--safe-top)); padding-bottom: 0; }
    .page.study-focus:has(> .actionbar) { min-height: 100dvh; }
    .page:has(> .actionbar) > * { min-width: 0; flex: none; }
    .page:has(> .actionbar) > .split { flex: 1 0 auto; align-content: start; }
    @media (max-width: 767px) { .page:not(.study-focus):has(> .actionbar) { min-height: calc(100dvh - 52px - var(--safe-top)); } }
    .study-tools { margin-bottom: 16px; }
    .study-tools .jump-notes { display: none; }
    @media (max-width: 1099px) {
      .study-tools .jump-notes { display: inline-flex; min-width: 44px; }
      .study-tools .btn { min-height: 44px; }
    }
    .study-tools .breadcrumb { margin: 0; overflow-wrap: anywhere; }
    .study-focus { max-width: 940px; }
    .study-focus .split { grid-template-columns: minmax(0, 1fr); }
    .study-focus .rail-col { display: none; }
    @media (min-width: 1100px) {
      .split { grid-template-columns: minmax(0, 1fr) 310px; gap: 20px; }
      .split > .rail-col { position: sticky; top: 72px; max-height: calc(100dvh - 185px); overflow: auto; scrollbar-width: thin; }
    }
    @media (max-width: 1099px) { .study-tools .breadcrumb { flex-basis: 100%; } }
    details { margin-top: 22px; border-top: 1px solid var(--border); }
    summary { padding: 14px 0; cursor: pointer; font-weight: 600; }
    summary::marker { color: var(--accent-text); }
    .notes { margin: 0; }
    .notes summary { padding: 14px; }
    .notes[open] summary { border-bottom: 1px solid var(--border); }
    .notes summary span { margin-right: 6px; }
    .reveal strong { color: var(--accent-text); font-size: 16px; }
    .main { min-width: 0; }
    .meta { flex-wrap: wrap; row-gap: 6px; }
    .mono { font-family: var(--mono); font-size: 12px; }
    .seg { display: inline-flex; margin-left: 4px; }
    .seg .btn:first-child { border-radius: var(--radius-sm) 0 0 var(--radius-sm); } .seg .btn:last-child { border-radius: 0 var(--radius-sm) var(--radius-sm) 0; margin-left: -1px; }
    .btn.disabled { opacity: .4; pointer-events: none; }
    .qbody { padding: 8px clamp(20px, 3vw, 40px) 30px; }
    .label { font: 600 10.5px/1 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--text-dim); margin: 20px 0 10px; display: flex; align-items: center; gap: 10px; }
    .label::after { content: ""; flex: 1; height: 1px; background: var(--border); }
    app-recall { margin-bottom: 18px; }
    .reveal { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 100%; padding: 36px 16px; border: 1px dashed var(--border-strong); border-radius: var(--radius); background: linear-gradient(var(--accent-soft), transparent); color: var(--text-muted); cursor: pointer; font: 14px var(--font); transition: border-color var(--dur-1), color var(--dur-1); }
    .reveal:hover { border-color: var(--accent); color: var(--text); }
    .refs { margin: 0; padding-left: 1.2em; }
    .fu { margin: 0; padding-left: 1.3em; display: grid; gap: 16px; }
    .fu-q { font-weight: 500; } .fu-q app-markdown { display: block; }
    .fu-l { display: block; margin: 8px 0 4px; font-size: 12px; color: var(--text-dim); font-weight: 400; }
    .fu textarea { min-height: 80px; }
    .nav { margin: 14px 0; } .big { min-height: 44px; padding: 0 20px; }
    .facts { margin: 0; padding: 6px 14px; }
    .facts > div { display: flex; align-items: center; gap: 10px; padding: 7px 0; border-bottom: 1px solid var(--border); font-size: 13px; }
    .facts > div:last-child { border-bottom: 0; }
    .facts dt { color: var(--text-dim); width: 96px; flex: none; } .facts dt label { margin: 0; font-size: 13px; color: inherit; font-weight: 400; }
    .facts dd { margin: 0; flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .facts dd a { color: var(--text); }
    .diff { width: auto; min-height: 30px; padding: 4px 8px; font-size: 13px; }
    .tags { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 14px 12px; }
    .panel-foot { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; padding: 10px 14px; border-top: 1px solid var(--border); }
    .mt-s { margin-top: 8px; }
    textarea { min-height: 140px; }
    .actionbar { position: sticky; bottom: 0; z-index: 20; margin: 18px calc(-1 * var(--gutter)) 0; padding: 10px var(--gutter) calc(10px + var(--safe-bottom));
      background: color-mix(in srgb, var(--bg-elev) 90%, transparent); backdrop-filter: blur(12px); border-top: 1px solid var(--border); display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; }
    .rates, .states { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .rl { margin-right: 4px; font-family: var(--mono); text-transform: uppercase; letter-spacing: .08em; font-size: 10.5px; }
    .rates .btn.on { color: #fff; } .rates .btn.ok.on { background: var(--ok); } .rates .btn.warn.on { background: var(--warn); }
    .grow { flex: 1; justify-content: center; min-height: 40px; max-width: 420px; }
    .hint { font-size: 10.5px; opacity: .8; background: transparent; color: inherit; border-color: currentColor; }
    @media (max-width: 380px) {
      .states .hint, .states .btn:not(.fav) app-icon { display: none; }
      .study-tools .btn { padding-inline: 7px; font-size: 13px; }
    }
    @media (pointer: coarse) { .hint { display: none; } }
    @media (max-width: 767px) {
      .qbody { padding: 4px 14px 16px; }
      .actionbar .btn { flex: 1 1 auto; justify-content: center; min-height: 44px; }
      .states, .rates { width: 100%; }
      .actionbar .btn { padding-inline: 7px; font-size: 13px; gap: 4px; }
      .states .fav { flex: 0 0 44px; }
      .rates .btn { flex: 1 1 auto; } .rl { display: none; } .grow { max-width: none; }
      .nav .spacer { display: none; }
      .big { flex: 1; justify-content: center; padding-inline: 8px; }
      .nav { padding-bottom: 12px; }
      .qbody .reveal { padding-block: 22px; }
      .hint { display: none; }
      .seg { display: none; }
    }
    @media (max-width: 767px) and (max-height: 700px) {
      .qbody .reveal { padding-block: 12px; }
      .label { margin-top: 14px; }
    }
  `]
})
export class QuestionDetailComponent {
  private readonly recent = inject(RecentQuestionsService);
  private readonly title = new QuestionTitlePipe();
  swipe: Touch | null = null;

  startSwipe(event: TouchEvent): void {
    const point = event.touches[0];
    this.swipe = event.touches.length === 1 && point && point.clientX > 28 && point.clientX < window.innerWidth - 28
      && !(event.target as Element).closest('a, button, textarea, select, input, summary, pre, table, code')
      ? point : null;
  }

  endSwipe(event: TouchEvent): void {
    const start = this.swipe;
    this.swipe = null;
    const end = event.changedTouches[0];
    if (!start || !end || start.identifier !== end.identifier || window.getSelection()?.toString()) return;
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) < 90 || Math.abs(end.clientY - start.clientY) > 36) return;
    const id = dx < 0 ? this.q()?.nextId : this.q()?.previousId;
    if (id) void this.router.navigate(['/questions', id], { queryParams: this.navParams() });
  }

  private api = inject(ApiService);
  private toast = inject(ToastService);
  private dialogs = inject(DialogService);
  private router = inject(Router);
  private shortcuts = inject(ShortcutService);
  private isAdmin = inject(AuthService).user;

  readonly id = input.required<string>();
  readonly topic = input<string>();
  readonly plan = input<string>();
  readonly day = input<string>();

  readonly q = signal<QuestionDetail | null>(null);
  readonly notFound = signal(false);
  private readonly notesPanel = viewChild<ElementRef<HTMLDetailsElement>>('notesPanel');

  showNotes(): void {
    const panel = this.notesPanel()?.nativeElement;
    if (!panel) return;
    panel.open = true;
    panel.querySelector('textarea')?.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'center' });
  }

  private readonly answer = viewChild<ElementRef<HTMLElement>>('answer');
  readonly longAnswer = signal(false);
  readonly focused = signal(false);
  readonly fullscreenEnabled = document.fullscreenEnabled;
  readonly fullscreen = signal(false);

  @HostListener('document:fullscreenchange')
  syncFullscreen(): void {
    this.fullscreen.set(document.fullscreenElement === document.documentElement);
  }

  async toggleFullscreen(): Promise<void> {
    try {
      if (this.fullscreen()) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      this.syncFullscreen();
    } catch {
      this.toast.show('Full screen is unavailable in this browser.', 'error');
    }
  }

  ngOnDestroy(): void {
    // Destroying the component cancels the debounced autosave and any save in flight; after sign-out there is no session to save to.
    if (this.isAdmin()) this.flushNote();
    if (this.fullscreen() && document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  }

  readonly flash = signal(false);
  readonly revealed = signal(false);
  readonly previewNote = signal(false);
  readonly noteState = signal<NoteState>('idle');
  note = '';
  readonly difficulties = DIFFICULTIES;
  readonly ratings: { label: string; value: RecallRating }[] = [
    { label: 'Easy', value: 'Easy' }, { label: 'Okay', value: 'Okay' }, { label: 'Hard', value: 'Hard' }, { label: "Didn't know", value: 'DidNotKnow' }];
  ratingLabel(r?: RecallRating | null): string { return this.ratings.find(x => x.value === r)?.label ?? '—'; }
  readonly navParams = computed(() => ({ topic: this.topic() ?? null, plan: this.plan() ?? null, day: this.day() ?? null }));
  readonly noteLabel = computed(() => ({ idle: '', dirty: 'Unsaved…', saving: 'Saving…', saved: 'Saved ✓' })[this.noteState()]);

  private updates = new Subject<{ id: number; body: UpdateProgress }>();
  /** Last state the server confirmed. Optimistic changes are shown at once and rolled back to this if a save fails. */
  private confirmed: { id: number; state: UserState; difficulty: Difficulty } | null = null;
  private loads = new Subject<{ id: number; topic?: number }>();
  private notes = new Subject<{ id: number; body: string }>();

  constructor() {
    effect(onCleanup => {
      const answer = this.answer()?.nativeElement;
      if (!answer) { this.longAnswer.set(false); return; }
      const measure = () => this.longAnswer.set(answer.offsetHeight > window.innerHeight);
      const observer = new ResizeObserver(measure);
      observer.observe(answer);
      window.addEventListener('resize', measure);
      onCleanup(() => {
        observer.disconnect();
        window.removeEventListener('resize', measure);
      });
    });

    // F1: every response carries the id it belongs to and is dropped if the user already moved to another question.
    this.updates.pipe(
      concatMap(x => this.api.progress(x.id, x.body).pipe(
        map(state => ({ id: x.id, state, body: x.body })),
        catchError(() => { this.rollback(x.id); return EMPTY; }) // the error interceptor has already toasted
      )),
      takeUntilDestroyed()
    ).subscribe(({ id, state, body }) => { this.applyState(id, state); this.announce(id, body); });

    // switchMap cancels the previous request when the route changes.
    this.loads.pipe(
      switchMap(x => this.api.question(x.id, x.topic).pipe(catchError(() => { this.notFound.set(true); return of(null); }))),
      takeUntilDestroyed()
    ).subscribe(q => {
      if (!q) return;
      this.recent.record({ id: q.id, title: this.title.transform(q.text).slice(0, 150) || q.topicName });
      this.q.set(q); this.confirmed = { id: q.id, state: q.userState, difficulty: q.difficulty }; this.note = q.userState.note ?? ''; this.noteState.set('idle');
      if (q.userState.status === 'NotStarted') this.update({ status: 'InProgress' });
    });

    // F10: debounced autosave, tagged with the question id so a late save never lands on another question.
    this.notes.pipe(
      debounceTime(800),
      switchMap(n => { this.noteState.set('saving'); return this.api.saveNote(n.id, n.body).pipe(map(() => n), catchError(() => { this.noteState.set('dirty'); return EMPTY; })); }),
      takeUntilDestroyed()
    ).subscribe(n => {
      const cur = this.q();
      if (cur && cur.id === n.id) { this.q.set({ ...cur, userState: { ...cur.userState, note: n.body } }); this.noteState.set(this.note === n.body ? 'saved' : 'dirty'); }
    });

    effect(() => {
      const id = Number(this.id());
      const topic = this.topic() ? Number(this.topic()) : undefined;
      untracked(() => {
        this.flushNote();
        this.followUpStates.set({});
        this.q.set(null); this.notFound.set(false); this.revealed.set(false); this.previewNote.set(false);
        this.loads.next({ id, topic });
      });
    });
  }

  noteEdited(v: string): void {
    const q = this.q(); if (!q) return;
    this.note = v; this.noteState.set('dirty');
    this.notes.next({ id: q.id, body: v });
  }

  /** Saves immediately when navigating away from a question whose note is not confirmed as saved. */
  private flushNote(): void {
    const q = this.q();
    if (q && (this.noteState() === 'dirty' || this.noteState() === 'saving')) this.api.saveNote(q.id, this.note).subscribe();
    this.flushAllFollowUps();
  }

  // Private answers to follow-up questions: edited locally at once, saved after a short pause, tagged with the question id.
  readonly followUpStates = signal<Record<string, 'dirty' | 'saving' | 'saved'>>({});
  private followUpPending = new Map<string, { qid: number; body: string; timer: ReturnType<typeof setTimeout> }>();

  followUpEdited(key: string, body: string): void {
    const q = this.q(); if (!q?.followUpItems) return;
    if ((q.followUpItems.find(f => f.key === key)?.answer ?? '') === body && !this.followUpPending.has(key)) return;
    this.q.set({ ...q, followUpItems: q.followUpItems.map(f => f.key === key ? { ...f, answer: body } : f) });
    this.setFollowUpState(key, 'dirty');
    clearTimeout(this.followUpPending.get(key)?.timer);
    this.followUpPending.set(key, { qid: q.id, body, timer: setTimeout(() => this.flushFollowUp(key), 800) });
  }

  flushFollowUp(key: string): void {
    const p = this.followUpPending.get(key); if (!p) return;
    clearTimeout(p.timer); this.followUpPending.delete(key);
    this.setFollowUpState(key, 'saving');
    this.api.saveFollowUpAnswer(p.qid, key, p.body).subscribe({
      next: () => { if (this.q()?.id === p.qid && !this.followUpPending.has(key)) this.setFollowUpState(key, 'saved'); },
      error: () => { if (this.q()?.id === p.qid) this.setFollowUpState(key, 'dirty'); }
    });
  }

  private flushAllFollowUps(): void { for (const key of [...this.followUpPending.keys()]) this.flushFollowUp(key); }
  private setFollowUpState(key: string, s: 'dirty' | 'saving' | 'saved'): void { this.followUpStates.update(m => ({ ...m, [key]: s })); }

  @HostListener('window:beforeunload', ['$event'])
  warnUnsaved(e: BeforeUnloadEvent): void { if (this.noteState() === 'dirty' || this.followUpPending.size) { this.flushNote(); e.preventDefault(); } }

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (this.shortcuts.ignore(e)) return;
    const q = this.q(); if (!q) return;
    if (e.key === ' ') { e.preventDefault(); this.revealed.set(true); }
    else if (e.key === 'h') this.revealed.set(false);
    else if (e.key === 'j' && q.nextId) this.router.navigate(['/questions', q.nextId], { queryParams: this.navParams() });
    else if (e.key === 'k' && q.previousId) this.router.navigate(['/questions', q.previousId], { queryParams: this.navParams() });
  }

  private applyState(id: number, state: UserState): void {
    const current = this.q();
    const difficulty = state.personalDifficulty ?? this.confirmed?.difficulty ?? current?.difficulty;
    if (difficulty) this.confirmed = { id, state, difficulty };
    if (!current || current.id !== id) return;
    this.q.set({ ...current, userState: state, difficulty: state.personalDifficulty ?? current.difficulty });
  }

  /** Shows the change immediately; the server's response then replaces it with the authoritative state. */
  private patch(q: QuestionDetail, body: UpdateProgress): QuestionDetail {
    const u: UserState = { ...q.userState };
    if (body.status) u.status = body.status;
    if (body.isFavorite !== undefined) u.isFavorite = body.isFavorite;
    if (body.personalDifficulty) u.personalDifficulty = body.personalDifficulty;
    if (body.rating) u.lastRating = body.rating;
    return { ...q, userState: u, difficulty: body.personalDifficulty ?? q.difficulty };
  }

  private rollback(id: number): void {
    const cur = this.q(), c = this.confirmed;
    if (cur && c && cur.id === id && c.id === id) this.q.set({ ...cur, userState: c.state, difficulty: c.difficulty });
  }

  /** Success feedback only once the server has confirmed the change. */
  private announce(id: number, body: UpdateProgress): void {
    if (body.rating) this.toast.show('Saved for spaced review', 'ok');
    if (body.isFavorite !== undefined) {
      this.toast.show(body.isFavorite ? 'Added to favorites' : 'Removed from favorites', 'ok', undefined,
        { label: 'Undo', run: () => { if (this.q()?.id === id) this.update({ isFavorite: !body.isFavorite }); } });
    }
  }

  update(body: UpdateProgress): void {
    const q = this.q(); if (!q) return;
    this.q.set(this.patch(q, body));
    this.updates.next({ id: q.id, body });
  }

  setStatus(status: 'Completed' | 'NeedsReview' | 'InProgress'): void { this.update({ status }); }
  setDifficulty(d: Difficulty): void { this.update({ personalDifficulty: d }); }
  rate(rating: RecallRating): void { this.update({ rating }); }

  async remove(): Promise<void> {
    const q = this.q(); if (!q) return;
    const impact = await firstValueFrom(this.api.impact('questions', q.id));
    const others = impact.usersWithProgress + impact.usersWithNotes;
    if (others > 0 && !this.isAdmin()?.isAdmin) {
      this.toast.show('Other members have studied this question. Ask an administrator to remove it (use “Suggest a change”).', 'error', 7000);
      return;
    }
    const impactText = others > 0 || impact.planItems > 0
      ? ` Affected: ${impact.usersWithProgress} member(s) with progress, ${impact.usersWithNotes} with notes, ${impact.planItems} plan item(s).`
      : '';
    const ok = await this.dialogs.confirm({
      title: 'Delete this shared question?',
      message: 'It disappears for every member, including their notes and progress on it.' + impactText + (q.externalId ? ' Imported questions are not re-imported unless an administrator restores them.' : ''),
      confirmLabel: 'Delete question', danger: true
    });
    if (!ok) return;
    this.api.deleteQuestion(q.id).subscribe(() => { this.recent.remove(q.id); this.toast.show('Question deleted', 'ok'); this.router.navigate(['/topics', q.topicId]); });
  }
}
