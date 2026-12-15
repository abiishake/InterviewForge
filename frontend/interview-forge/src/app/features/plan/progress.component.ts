import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OverallProgress, ReviewOverview, Topic } from '../../core/models';
import { ApiService } from '../../core/services/api.service';
import { HeatmapComponent } from '../../shared/ui/heatmap.component';
import { MeterComponent } from '../../shared/ui/meter.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { SkeletonComponent } from '../../shared/ui/skeleton.component';
import { StatTileComponent } from '../../shared/ui/stat-tile.component';

@Component({
  selector: 'app-progress',
  imports: [RouterLink, DecimalPipe, SkeletonComponent, PageHeaderComponent, StatTileComponent, MeterComponent, HeatmapComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <app-page-header eyebrow="Insights" title="Progress" description="Track your practice and choose what to revisit." />
      @if (data(); as d) {
        <div class="tiles">
          <app-stat-tile label="Overall" tone="ready" [value]="(d.overall.percent | number:'1.0-1') + '%'" [sub]="d.overall.completed + ' of ' + d.overall.total + ' questions'" />
          <app-stat-tile label="Topics done" [value]="d.topicsCompleted" [total]="d.topicsTotal" sub="every question completed" />
          <app-stat-tile label="In progress" [value]="d.overall.inProgress" sub="started, not finished" />
          <app-stat-tile label="Needs review" [tone]="d.overall.needsReview ? 'warn' : ''" [value]="d.overall.needsReview" sub="marked for another pass" link="/review" />
        </div>

        @if (d.overall.total > 0) {
          <div class="milestone mt">
            <span class="badge accent">Milestone</span>
            @if (remaining() > 0) {
              <span><strong>{{ remaining() }}</strong> more {{ remaining() === 1 ? 'question' : 'questions' }} to reach {{ milestone() }}% completion</span>
            } @else { <strong>All questions completed</strong> }
            <a class="btn sm" routerLink="/topics">Explore topics</a>
          </div>
        }
        <div class="top mt">
          <section class="panel" aria-labelledby="ov-h">
            <div class="panel-head"><h2 id="ov-h">Overall readiness</h2></div>
            <div class="panel-body">
              <app-meter class="lg" label="All questions" [value]="d.overall.completed" [total]="d.overall.total" [review]="d.overall.needsReview" />
              <div class="legend small dim"><span><i class="sw ready"></i>Completed</span><span><i class="sw warn"></i>Needs review</span><span><i class="sw rest"></i>Not done</span></div>
            </div>
            @if (review(); as r) {
              <div class="queues">
                <a routerLink="/review" [queryParams]="{ bucket: 'Due' }"><b>{{ r.dueNow }}</b> Due now</a>
                <a routerLink="/review" [queryParams]="{ bucket: 'Hard' }"><b>{{ r.hard }}</b> Rated hard</a>
                <a routerLink="/review" [queryParams]="{ bucket: 'RecentlyIncorrect' }"><b>{{ r.recentlyIncorrect }}</b> Recently incorrect</a>
              </div>
            }
          </section>
          <section class="panel" aria-labelledby="act-h">
            <div class="panel-head"><h2 id="act-h">Activity</h2><span class="spacer"></span><span class="dim small">Last 5 weeks</span></div>
            <div class="panel-body"><app-heatmap [activity]="d.activity" [today]="d.localDate" [weeks]="5" [cell]="22" /></div>
          </section>
        </div>

        @if (strongest().length || revisit().length) {
          <div class="insights mt">
            @for (group of topicGroups(); track group.label) {
              <section class="panel">
                <div class="panel-head"><h2>{{ group.label }}</h2></div>
                @for (topic of group.items; track topic.id) {
                  <a class="topic" [routerLink]="['/topics', topic.id]">
                    <span>{{ topic.name }}<small>{{ topic.sectionName }}</small></span>
                    @if (group.review) { <b>{{ topic.progress.needsReview }} to review</b> }
                    @else { <b>{{ topic.progress.completed }}/{{ topic.progress.total }} done</b> }
                  </a>
                } @empty { <p class="panel-body muted">{{ group.empty }}</p> }
              </section>
            }
          </div>
        }
        <section class="panel mt" aria-labelledby="sec-h">
          <div class="panel-head"><h2 id="sec-h">Sections</h2><span class="spacer"></span><span class="dim small">{{ sections().length }} with questions</span></div>
          <div class="table-wrap">
            <table class="data stack-sm">
              <thead><tr><th>Section</th><th class="meter-col">Readiness</th><th class="num">Done</th><th class="num">Review</th><th class="num">Topics</th></tr></thead>
              <tbody>
                @for (s of sections(); track s.id) {
                  <tr>
                    <td data-label="Section"><a [routerLink]="['/sections', s.id]">{{ s.name }}</a></td>
                    <td data-label="Readiness" class="meter-col"><app-meter [value]="s.progress.completed" [total]="s.progress.total" [review]="s.progress.needsReview" /></td>
                    <td data-label="Done" class="num">{{ s.progress.completed }}/{{ s.progress.total }}</td>
                    <td data-label="Review" class="num" [class.warnc]="s.progress.needsReview > 0">{{ s.progress.needsReview }}</td>
                    <td data-label="Topics" class="num">{{ s.topicCount }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      } @else { <app-skeleton kind="stats" [count]="2" /> }
    </div>`,
  styles: [`
    @media (max-width: 650px) { .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    .milestone, .topic, .queues { display: flex; align-items: center; gap: 12px; padding: 14px 16px; }
    .milestone { flex-wrap: wrap; background: var(--accent-soft); border-radius: var(--radius); }
    .milestone a { margin-left: auto; }
    .insights { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: 12px; }
    .topic { justify-content: space-between; color: var(--text); overflow-wrap: anywhere; }
    .topic small { display: block; color: var(--text-muted); margin-top: 4px; }
    .topic b { flex: none; font: 600 12px var(--mono); color: var(--ready); }
    .insights section:last-child b { color: var(--warn); }
    .queues { flex-wrap: wrap; }
    .queues a { flex: 1 1 95px; color: var(--text-muted); font-size: 13px; border-radius: var(--radius-sm); padding: 12px; background: var(--bg-sunken); }
    .queues b { display: block; color: var(--text); font: 600 20px var(--mono); margin-bottom: 5px; }
    .queues a:hover, .topic:hover { background: var(--bg-hover); text-decoration: none; }
    .top { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; }
    @media (max-width: 900px) { .top { grid-template-columns: minmax(0, 1fr); } }
    .legend { display: flex; gap: 16px; margin-top: 12px; flex-wrap: wrap; }
    .sw { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
    .sw.ready { background: var(--ready); } .sw.warn { background: var(--warn); } .sw.rest { background: var(--heat-0); }
    .meter-col { width: 40%; }
    .warnc { color: var(--warn); }
    @media (max-width: 760px) { .meter-col { width: auto; } }
  `]
})
export class ProgressComponent {
  private api = inject(ApiService);
  readonly data = signal<OverallProgress | null>(null);
  readonly sections = computed(() => (this.data()?.sections ?? []).filter(s => s.progress.total > 0));
  readonly topics = signal<Topic[]>([]);
  readonly review = signal<ReviewOverview | null>(null);
  readonly milestone = computed(() => {
    const p = this.data()?.overall;
    return p ? [25, 50, 75, 100].find(n => p.completed * 100 < p.total * n) ?? 100 : 100;
  });
  readonly remaining = computed(() => {
    const p = this.data()?.overall;
    return p ? Math.ceil(p.total * this.milestone() / 100) - p.completed : 0;
  });
  readonly strongest = computed(() => this.topics().filter(t => t.progress.completed > 0 && t.progress.total > 0)
    .sort((a, b) => b.progress.completed / b.progress.total - a.progress.completed / a.progress.total
      || b.progress.completed - a.progress.completed).slice(0, 3));
  readonly revisit = computed(() => this.topics().filter(t => t.progress.needsReview > 0)
    .sort((a, b) => b.progress.needsReview - a.progress.needsReview).slice(0, 3));
  readonly topicGroups = computed(() => [
    { label: 'Highest completion', items: this.strongest(), review: false, empty: 'Complete a question to see your progress here.' },
    { label: 'Most marked for review', items: this.revisit(), review: true, empty: 'No topics marked for review.' }
  ]);
  constructor() {
    this.api.overallProgress().subscribe(d => this.data.set(d));
    this.api.topics().subscribe({ next: topics => this.topics.set(topics), error: () => {} });
    this.api.reviewOverview(true).subscribe({ next: r => this.review.set(r), error: () => {} });
  }
}
