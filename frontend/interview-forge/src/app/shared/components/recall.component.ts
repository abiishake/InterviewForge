import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { QuestionDetail, RecallRating } from '../../core/models';
import { MarkdownComponent } from './markdown.component';

@Component({
  selector: 'app-recall',
  imports: [MarkdownComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tools">
      <button class="btn sm" [attr.aria-pressed]="flash()" (click)="flash.set(!flash())">Flashcard</button>
      <button class="btn sm" [attr.aria-pressed]="writing()" (click)="writing.set(!writing())">Explain it back</button>
      @if (!revealed()) {
        <button class="btn sm" (click)="level.set(level() + 1)" [disabled]="level() >= hints().length">
          {{ level() === hints().length ? 'Hints shown' : 'Next hint' }} · {{ level() }}/{{ hints().length }}
        </button>
      }
    </div>
    <div [class.cardface]="flash()">
      @if (!flash() || !revealed()) {
        <app-markdown class="question" [source]="question().text" />
      }
      @if (!revealed()) {
        <div aria-live="polite">
          @for (hint of hints().slice(0, level()); track $index) {
            <p class="clue"><b>Hint {{ $index + 1 }}</b> {{ hint }}</p>
          }
        </div>
        @if (writing()) {
          <label>Your explanation
            <textarea rows="5" [value]="draft()" (input)="draft.set($any($event.target).value)"
              placeholder="Explain the idea in your own words. Give an example."></textarea>
          </label>
          <small class="muted">For this question only. Your draft isn’t saved.</small>
        }
        @if (flash()) { <button class="btn primary flip" (click)="revealed.set(true)">Flip to answer</button> }
      } @else {
        @if (flash()) {
          <div class="tools">
            <button class="btn sm" (click)="revealed.set(false)">Flip to question</button>
            <span class="muted small">Swipe the card to rate</span>
          </div>
        }
        <div class="back" [class.compare]="writing()"
             (pointerdown)="begin($event)" (pointerup)="finish($event)" (pointercancel)="origin = null">
          @if (writing()) {
            <section><h3>Your explanation</h3><p class="draft">{{ draft().trim() || 'No answer written.' }}</p>
              <button class="btn sm" (click)="revealed.set(false)">Edit answer</button>
            </section>
          }
          <section><h3>Model answer</h3><ng-content /></section>
        </div>
        @if (flash()) {
          <div class="strip" (pointerdown)="begin($event)" (pointerup)="finish($event)" (pointercancel)="origin = null">
            <span>← Hard</span><span>Swipe to rate</span><span>Easy →</span>
          </div>
        }
      }
    </div>`,
  styles: [`
    :host { display:block; min-width:0; }
    .question { display:block; font-size:var(--prompt-size,inherit); line-height:1.55; }
    .tools,.strip { display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:16px; }
    .tools [aria-pressed=true],.strip { color:var(--accent-text); background:var(--accent-soft); border-color:var(--accent); }
    .cardface { border:1px solid var(--border-strong); border-radius:var(--radius); padding:clamp(12px,3vw,24px); background:linear-gradient(155deg,var(--accent-soft),transparent 60%); }
    .flip { display:flex; margin:20px auto 0; }
    .clue { padding:10px 14px; border-left:3px solid var(--accent); background:var(--bg-sunken); overflow-wrap:anywhere; }
    .clue b { color:var(--accent-text); margin-right:8px; }
    label,textarea { display:block; margin-top:12px; }
    textarea { width:100%; resize:vertical; }
    .draft { white-space:pre-wrap; overflow-wrap:anywhere; }
    section { min-width:0; }
    h3 { font-size:14px; color:var(--accent-text); }

    .compare { display:grid; gap:18px; grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr)); }
    .strip { touch-action:pan-y pinch-zoom; justify-content:space-between; padding:14px; margin:16px 0 0; border-radius:8px; cursor:grab; user-select:none; font-size:13px; }
    @media (prefers-reduced-motion:no-preference) {
      .cardface .back,.cardface .question { display:block; animation:turn .28s ease-out; }
      .cardface .compare { display:grid; }
      @keyframes turn { from { transform:perspective(950px) rotateY(-85deg); opacity:.3; } }
    }
  `]
})
export class RecallComponent {
  readonly question = input.required<QuestionDetail>();
  readonly revealed = model.required<boolean>();
  readonly rated = output<RecallRating>();
  readonly flash = model(false);
  readonly writing = model(false);
  readonly level = signal(0);
  readonly draft = signal('');
  readonly hints = computed(() => {
    const q = this.question();
    const answer = q.answerMarkdown.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[`#*_>~]/g, '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    const keyword = answer.map(w => w.replace(/^[^a-z0-9]+|[^a-z0-9+#]+$/gi, ''))
      .filter(w => w.length >= 4 && w.length <= 36 && !q.text.toLowerCase().includes(w.toLowerCase()))
      .sort((a, b) => b.length - a.length)[0];
    const clues = [`Think about ${q.topicName}. What problem does it solve?`,
      keyword ? `Look for this term: ${keyword}` : 'Trace a small example and consider one edge case.'];
    if (answer.length > 3) clues.push('The answer starts with “' + answer.slice(0, Math.min(12, Math.floor(answer.length / 2))).join(' ') + '…”');
    return clues;
  });

  origin: PointerEvent | null = null;
  begin(e: PointerEvent): void {
    this.origin = null;
    if (!this.flash() || !e.isPrimary || e.button !== 0 || (e.target as Element).closest('button,a,pre,table')) return;
    this.origin = e;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  }
  finish(e: PointerEvent): void {
    const start = this.origin;
    this.origin = null;
    if (!start || start.pointerId !== e.pointerId || !this.flash() || !this.revealed() || window.getSelection()?.toString()) return;
    const dx = e.clientX - start.clientX;
    if (Math.abs(dx) >= 65 && Math.abs(dx) > 1.6 * Math.abs(e.clientY - start.clientY))
      this.rated.emit(dx > 0 ? 'Easy' : 'Hard');
  }
}
