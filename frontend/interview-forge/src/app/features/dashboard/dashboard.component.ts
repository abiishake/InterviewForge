import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Dashboard, OverallProgress } from '../../core/models';
import { ApiService } from '../../core/services/api.service';
import { EmptyStateComponent } from '../../shared/ui/empty-state.component';
import { HeatmapComponent } from '../../shared/ui/heatmap.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { MeterComponent } from '../../shared/ui/meter.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { RingComponent } from '../../shared/ui/ring.component';
import { SkeletonComponent } from '../../shared/ui/skeleton.component';
import { StatTileComponent } from '../../shared/ui/stat-tile.component';
import { QuestionTitlePipe } from '../../shared/ui/question-title.pipe';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, QuestionTitlePipe, DecimalPipe, RingComponent, IconComponent, SkeletonComponent, EmptyStateComponent, PageHeaderComponent, StatTileComponent, MeterComponent, HeatmapComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      @if (data(); as d) {
        <app-page-header [eyebrow]="dateLabel()" [title]="greeting()">
          @if (d.currentPlan; as p) {
            <p class="plan-line">
              @if (p.status === 'Completed') { {{ p.name }}: all {{ p.progress.total }} questions completed. }
              @else { {{ p.name }} · Day {{ p.currentDay }} of {{ p.durationDays }} @if (p.status === 'Paused') { <span class="badge warn">paused</span> } }
            </p>
          } @else { <p class="plan-line">No active plan. Create one to get a daily target.</p> }
          <div actions>
            <a class="btn" routerLink="/builder"><app-icon name="code" [size]="16" /> Enterprise Builder</a>
            <a class="btn" routerLink="/interview"><app-icon name="play" [size]="16" /> Interview mode</a>
            @if (d.currentPlan; as p) {
              @if (p.status === 'Completed') { <a class="btn" [class.primary]="!d.continue" routerLink="/plan/new">Create next plan</a> }
              @else { <a class="btn" [class.primary]="!d.continue" [routerLink]="['/plan', p.id, 'day', p.currentDay]">Open day {{ p.currentDay }}</a> }
            } @else { <a class="btn" [class.primary]="!d.continue" routerLink="/plan/new">Create plan</a> }
          </div>
        </app-page-header>

        @if (d.continue; as c) {
          <a class="next" [routerLink]="['/questions', c.questionId]">
            <span class="next-txt"><span class="next-lbl">{{ c.reason }} · {{ c.topicName }}</span><span class="next-q">{{ c.questionText | questionTitle }}</span></span>
            <span class="btn primary">Continue learning <app-icon name="arrow-right" [size]="17" /></span>
          </a>
        } @else {
          <a class="next" routerLink="/topics">
            <span class="next-txt"><span class="next-lbl">Question library</span><span class="next-q">Choose a topic to practise</span></span>
            <span class="btn">Browse topics <app-icon name="arrow-right" [size]="17" /></span>
          </a>
        }

        <div class="tiles">
          <app-stat-tile label="Today" icon="calendar" [value]="d.today?.day?.completed ?? d.completedToday" [total]="d.today?.day?.total ?? null" [sub]="d.today ? 'planned questions' : 'completed'" />
          <app-stat-tile label="Overall" icon="target" tone="ready" [value]="(d.overall.percent | number:'1.0-1') + '%'" [sub]="d.overall.completed + ' of ' + d.overall.total + ' answered'" link="/progress" />
          <app-stat-tile label="Topics" icon="hash" [value]="d.topicsCompleted" [total]="d.topicsTotal" [sub]="d.questionsRemaining + ' questions left'" link="/topics" />
          <app-stat-tile label="Streak" icon="bolt" [value]="d.streak" unit="d" [sub]="d.completedToday + ' done today'" />
        </div>

        <div class="split mt">
          <div class="stack">
            <a class="lightning" routerLink="/interview" [queryParams]="{ mode: 'lightning' }">
              <svg viewBox="0 0 112 100" aria-hidden="true">
                <circle cx="56" cy="50" r="42" fill="#ffac3218" stroke="#ffbf4655" stroke-dasharray="2 5"/>
                <circle cx="56" cy="50" r="33" fill="#ffac321a" stroke="#ffbf4677"/>
                <path fill="#ff9136" d="M61 9 26 58h25L40 95l47-54H62L79 9Z"/>
                <path fill="#ffe58a" d="M57 5 23 53h31L39 91l42-55H56L74 5Z"/>
                <path fill="#fff7d1" d="m15 19 2 6 6 2-6 2-2 6-2-6-6-2 6-2zm78 41 3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>
              </svg>
              <span><strong>Lightning round</strong>3 random questions · 3 minutes</span>
              <b>Start round <app-icon name="arrow-right" [size]="16" /></b>
            </a>
            <section class="panel" aria-labelledby="today-h">
              <div class="panel-head"><h2 id="today-h">Today's plan</h2><span class="spacer"></span>
                @if (d.today; as t) { <span class="dim mono small">{{ t.day.completed }}/{{ t.day.total }}</span> }</div>
              @if (d.today; as t) {
                @if (t.day.total > 0) {
                  <progress aria-label="Today's plan" [value]="t.day.completed" [max]="t.day.total"></progress>
                }
                <div class="today">
                  <app-ring [value]="t.day.completed" [total]="t.day.total" [size]="72" label="Today's completion" />
                  <ul class="checklist">
                    @for (g of t.topics; track g.topicId) {
                      <li [class.done]="g.completed === g.total">
                        <span class="tick" aria-hidden="true">@if (g.completed === g.total) { <app-icon name="check" [size]="13" /> }</span>
                        <a [routerLink]="['/topics', g.topicId]">{{ g.topicName }}</a>
                        <span class="dim small sec">{{ g.sectionName }}</span>
                        <span class="spacer"></span><span class="dim mono small">{{ g.completed }}/{{ g.total }}</span>
                      </li>
                    } @empty { <li class="muted">Nothing scheduled today. A buffer day: catch up on review.</li> }
                  </ul>
                </div>
              } @else {
                <div class="panel-body"><app-empty-state icon="calendar" title="No plan yet" hint="Create a plan to get a daily target and a checklist here."><a class="btn" [class.primary]="!d.continue" routerLink="/plan/new">Create plan</a></app-empty-state></div>
              }
            </section>

            <section class="panel" aria-labelledby="ready-h">
              <div class="panel-head"><h2 id="ready-h">Readiness by section</h2><span class="spacer"></span><a class="btn sm ghost" routerLink="/sections">All sections</a></div>
              <div class="panel-body meters">
                @for (s of sections(); track s.id) {
                  <a class="meter-link" [routerLink]="['/sections', s.id]"><app-meter [label]="s.name" [value]="s.progress.completed" [total]="s.progress.total" [review]="s.progress.needsReview" /></a>
                } @empty { <p class="muted">No sections with questions yet.</p> }
              </div>
            </section>
          </div>

          <aside class="rail-col" aria-label="Activity and attention">
            <section class="panel" aria-labelledby="attn-h">
              <div class="panel-head"><h2 id="attn-h">Needs attention</h2><span class="spacer"></span><a class="btn sm ghost" routerLink="/review">Review queue</a></div>
              <ul class="attn">
                <li><a routerLink="/plan"><app-icon name="clock" [size]="16" /><span>Overdue plan items</span><b [class.warnc]="d.overdueItems > 0">{{ d.overdueItems }}</b></a></li>
                <li><a routerLink="/review" [queryParams]="{ bucket: 'Due' }"><app-icon name="refresh" [size]="16" /><span>Due for review</span><b [class.infoc]="d.dueForReview > 0">{{ d.dueForReview }}</b></a></li>
                <li><a routerLink="/review" [queryParams]="{ bucket: 'NeedsReview' }"><app-icon name="flag" [size]="16" /><span>Marked needs review</span><b [class.warnc]="d.needsReview > 0">{{ d.needsReview }}</b></a></li>
              </ul>
            </section>
            <section class="panel" aria-labelledby="act-h">
              <div class="panel-head"><h2 id="act-h">Activity</h2><span class="spacer"></span><span class="dim small">Last 5 weeks</span></div>
              <div class="panel-body">
                @if (activity(); as a) { <p class="week"><strong>{{ activeDays() }} / 7</strong> days active in the past week</p>
                  <app-heatmap [activity]="visibleActivity()" [today]="a.localDate" [weeks]="5" [cell]="22" /> }
                @else if (activityUnavailable()) { <p class="muted">Activity unavailable</p> }
                @else { <div class="heat-ph" aria-hidden="true"></div> }
              </div>
            </section>
          </aside>
        </div>
      } @else if (error()) { <div class="error-box" role="alert">{{ error() }}</div> }
      @else { <app-skeleton kind="stats" [count]="3" /> }
    </div>`,
  styles: [`
    .lightning { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 16px 20px 16px 12px;
      border-radius: var(--radius); background: radial-gradient(circle at 10% 60%, #a541254d, transparent 40%), linear-gradient(115deg,#331e32,#211c37 65%,#34254e);
      color: #e9dff9; font-size: 13px; }
    .lightning:hover { text-decoration: none; }
    .lightning svg { width: clamp(66px, 8vw, 104px); filter: drop-shadow(0 0 10px #ff983b66); }
    .lightning span { flex: 1 1 190px; }
    .lightning strong { display: block; color: white; font-size: 21px; letter-spacing: -.03em; }
    .lightning b { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 16px; background: #ffca59; color: #301c12; border-radius: 24px; }
    .lightning:hover b { background: #ffe096; }
    @media (prefers-reduced-motion: no-preference) {
      .lightning svg { transition: transform .22s ease-out; }
      .lightning:hover svg, .lightning:focus-visible svg { transform: rotate(8deg) scale(1.08); }
    }
    @media (max-width: 580px) { .lightning b { width: 100%; } .lightning span { flex-basis: 150px; } }
    .plan-line { margin: 4px 0 0; color: var(--text-muted); font-size: 13.5px; }
    .next { display: flex; align-items: center; gap: 18px; padding: clamp(18px, 3vw, 32px); margin-bottom: 16px;
      background: linear-gradient(115deg, var(--accent-soft), transparent), var(--bg-card);
      border: 1px solid color-mix(in srgb, var(--accent) 32%, var(--border)); border-radius: var(--radius); color: var(--text); }
    .next:hover { border-color: var(--accent); text-decoration: none; }
    .next-txt { display: grid; gap: 8px; flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .next-lbl { font: 600 11px/1.5 var(--mono); letter-spacing: .07em; text-transform: uppercase; color: var(--accent-text); }
    .next-q { font-size: clamp(18px, 2vw, 24px); font-weight: 600; letter-spacing: -.02em; line-height: 1.35; }
    .next .btn { min-height: 44px; }
    progress { display: block; width: 100%; height: 6px; border: none; appearance: none; background: var(--bg-sunken); }
    progress::-webkit-progress-bar { background: var(--bg-sunken); }
    progress::-webkit-progress-value { background: var(--ready); }
    progress::-moz-progress-bar { background: var(--ready); }
    .week { margin: 0 0 14px; color: var(--text-muted); }
    .week strong { color: var(--text); font: 600 16px var(--mono); }
    @media (min-width: 1050px) { .split { grid-template-columns: minmax(0, 1fr) 320px; } }
    @media (max-width: 1049px) { .stack { display: contents; } .rail-col { grid-row: 2; } }
    @media (max-width: 650px) {
      .next { flex-direction: column; align-items: stretch; }
      .next .btn { justify-content: center; }
      .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .attn a { min-height: 44px; }
    }
    .today { display: flex; gap: 18px; align-items: flex-start; padding: 14px; }
    .checklist { list-style: none; margin: 0; padding: 0; flex: 1; min-width: 0; }
    .checklist li { display: flex; align-items: center; gap: 10px; padding: 7px 0; border-bottom: 1px solid var(--border); font-size: 13.5px; min-width: 0; }
    .checklist li:last-child { border-bottom: 0; }
    .checklist a { color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .checklist .sec { white-space: nowrap; }
    .checklist li.done a { color: var(--text-dim); text-decoration: line-through; text-decoration-color: var(--border-strong); }
    .tick { display: grid; place-items: center; width: 16px; height: 16px; border-radius: 4px; border: 1.5px solid var(--border-strong); flex: none; }
    li.done .tick { background: var(--ready); border-color: var(--ready); color: var(--bg-card); }
    .meters { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: 14px 24px; }
    .meter-link { display: block; color: inherit; padding: 4px; margin: -4px; border-radius: var(--radius-sm); }
    .meter-link:hover { background: var(--bg-hover); text-decoration: none; }
    .attn { list-style: none; margin: 0; padding: 4px; }
    .attn a { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: var(--radius-sm); color: var(--text-muted); font-size: 13.5px; }
    .attn a:hover { background: var(--bg-hover); color: var(--text); text-decoration: none; }
    .attn span { flex: 1; }
    .attn b { font: 600 13px var(--mono); color: var(--text-dim); }
    .warnc { color: var(--warn) !important; } .infoc { color: var(--info) !important; }
    .heat-ph { height: 180px; border-radius: var(--radius-sm); background: var(--heat-0); opacity: .5; }
    @media (max-width: 600px) { .today { flex-direction: column; align-items: stretch; } .today app-ring { align-self: center; } .checklist .sec { display: none; } }
  `]
})
export class DashboardComponent {
  private api = inject(ApiService);
  readonly data = signal<Dashboard | null>(null);
  readonly activity = signal<OverallProgress | null>(null);
  readonly activityUnavailable = signal(false);
  // Use the account calendar date even when the browser is in another time zone.
  private activityWindow(days: number, alignMonday = false) {
    const a = this.activity();
    if (!a) return [];
    const start = new Date(a.localDate + 'T00:00:00Z');
    const offset = alignMonday ? (start.getUTCDay() + 6) % 7 : 0;
    start.setUTCDate(start.getUTCDate() - days + 1 - offset);
    const first = start.toISOString().slice(0, 10);
    return a.activity.filter(x => x.date.slice(0, 10) >= first && x.date.slice(0, 10) <= a.localDate);
  }
  readonly visibleActivity = computed(() => this.activityWindow(29, true));
  readonly activeDays = computed(() => this.activityWindow(7).filter(x => x.count > 0).length);
  readonly error = signal<string | null>(null);
  /** Sections that have questions, in curriculum order. */
  readonly sections = computed(() => (this.data()?.sections ?? []).filter(s => s.progress.total > 0));
  /** "Today" comes from the server so it matches the account's time zone. */
  readonly dateLabel = computed(() => {
    const d = this.data()?.localDate;
    const date = d ? new Date(d + 'T00:00:00') : new Date();
    return date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  });
  readonly greeting = computed(() => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  });

  constructor() {
    this.api.dashboard().subscribe({ next: d => this.data.set(d), error: e => this.error.set(e.message) });
    // the heatmap is secondary: load it in parallel and never toast if it fails
    this.api.overallProgressQuiet().subscribe({ next: p => this.activity.set(p), error: () => this.activityUnavailable.set(true) });
  }
}
