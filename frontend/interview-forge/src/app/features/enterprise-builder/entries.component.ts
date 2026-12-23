import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DialogService } from '../../core/services/dialog.service';
import { Draft, Entry, Journal } from './journal';

/** Shows and edits the learner's own notes and steps for one ticket. */
@Component({
  selector: 'app-builder-entries',
  imports: [FormsModule, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host { display:grid; gap:12px; width:100%; min-width:0 }
    .own { display:grid; gap:8px; padding:14px; border-left:3px solid var(--accent); border-radius:8px; background:var(--bg-sunken); min-width:0 }
    .top { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px }
    .check { display:flex; gap:9px; align-items:baseline; font-weight:600 }
    small { font:600 12px var(--mono); color:var(--accent-text); text-transform:uppercase; letter-spacing:.06em }
    h3,p,pre { margin:0 }
    p { line-height:1.6; white-space:pre-wrap; overflow-wrap:anywhere }
    pre { padding:10px 12px; border-radius:8px; background:#111a27; color:#e7efff; white-space:pre-wrap; overflow-wrap:anywhere; font:13px/1.6 var(--mono) }
    pre code { background:transparent; padding:0; color:inherit; font:inherit }
    form label { display:grid; gap:5px }
    textarea { width:100%; min-height:76px }
    .text { font-family:inherit; font-size:14px }
  `,
  template: `
    @if (adding()) {
      <div class="top"><h3>Your notes and steps</h3>
        <div class="row">
          <button type="button" class="btn sm" [disabled]="!!journal.draft() || !journal.loaded()" (click)="journal.add(ticket(), 'note')">Add note</button>
          <button type="button" class="btn sm" [disabled]="!!journal.draft() || !journal.loaded()" (click)="journal.add(ticket(), 'step')">Add step</button>
        </div>
      </div>
    }
    @if (journal.error()) {
      <p role="alert">{{ journal.error() }} @if (!journal.loaded()) { <button type="button" class="btn sm" (click)="journal.load()">Try again</button> }</p>
    }
    @for (e of journal.for(ticket()); track e.id) {
      @if (journal.draft(); as d) {
        @if (d.id === e.id) { <ng-container [ngTemplateOutlet]="editor" [ngTemplateOutletContext]="{ $implicit: d }" /> }
        @else { <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: e }" /> }
      } @else { <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: e }" /> }
    }
    @if (journal.draft(); as d) {
      @if (d.ticket !== ticket()) {
        @if (adding()) {
          <div class="own top"><span>You have an unsaved {{ d.kind }} on OF-{{ 100 + d.ticket }}.</span>
            <button type="button" class="btn sm" (click)="visit.emit(d.ticket)">Go back to it</button></div>
        }
      } @else if (d.id === null) { <ng-container [ngTemplateOutlet]="editor" [ngTemplateOutletContext]="{ $implicit: d }" /> }
    }

    <ng-template #card let-e>
      <div class="own">
        <div class="top"><small>Your {{ e.kind }}</small>
          <div class="row">
            <button type="button" class="btn sm" [disabled]="!!journal.draft() || journal.busy()" (click)="journal.edit(e)" [attr.aria-label]="'Edit ' + name(e)">Edit</button>
            <button type="button" class="btn sm danger" [disabled]="journal.busy()" (click)="remove(e)" [attr.aria-label]="'Delete ' + name(e)">Delete</button>
          </div>
        </div>
        @if (e.kind === 'step') {
          <label class="check"><input type="checkbox" [checked]="e.done" [disabled]="journal.busy() || journal.draft()?.id === e.id" (click)="$event.preventDefault(); journal.toggle(e)" /> {{ e.title }}</label>
        }
        @if (e.code) { <pre><code>{{ e.code }}</code></pre> }
        @if (e.body) { <p>{{ e.body }}</p> }
      </div>
    </ng-template>

    <ng-template #editor let-d>
      <form class="own" (ngSubmit)="journal.save(d)">
        <small>{{ d.id ? 'Edit your' : 'New' }} {{ d.kind }} · OF-{{ 100 + d.ticket }}</small>
        @if (d.kind === 'step') {
          <label>What did you do? <input type="text" name="title" maxlength="120" required [(ngModel)]="d.title" placeholder="Move Edge to port 5095" /></label>
          <label>Code or command (optional) <textarea name="code" maxlength="8000" [(ngModel)]="d.code" spellcheck="false"></textarea></label>
          <label>Why? (optional) <textarea class="text" name="body" maxlength="8000" [(ngModel)]="d.body"></textarea></label>
        } @else {
          <label>Note <textarea class="text" name="body" maxlength="8000" required [(ngModel)]="d.body" placeholder="What changed, what went wrong, or what you decided"></textarea></label>
        }
        <p class="muted">Private to you. Leave out passwords and secrets.</p>
        <div class="row">
          <button class="btn primary" [disabled]="journal.busy() || !ready(d)">{{ journal.busy() ? 'Saving…' : 'Save ' + d.kind }}</button>
          <button type="button" class="btn" [disabled]="journal.busy()" (click)="cancel(d)">Cancel</button>
        </div>
      </form>
    </ng-template>
  `
})
export class BuilderEntriesComponent {
  journal = inject(Journal);
  private dialog = inject(DialogService);
  ticket = input.required<number>();
  adding = input(true);
  visit = output<number>();

  name(e: Entry) { return e.kind === 'step' ? 'step ' + e.title : 'note'; }
  ready(d: Draft) { return !!(d.kind === 'step' ? d.title : d.body).trim(); }

  async remove(e: Entry) {
    if (await this.dialog.confirm({ title: `Delete this ${e.kind}?`, message: 'This cannot be undone.', confirmLabel: 'Delete', danger: true })) {
      if (this.journal.draft()?.id === e.id) this.journal.draft.set(null);
      this.journal.remove(e);
    }
  }

  async cancel(d: Draft) {
    const saved = this.journal.entries().find(e => e.id === d.id);
    const changed = d.title !== (saved?.title ?? '') || d.body !== (saved?.body ?? '') || d.code !== (saved?.code ?? '');
    if (!changed || await this.dialog.confirm({ title: 'Discard your text?', confirmLabel: 'Discard', danger: true })) this.journal.draft.set(null);
  }
}
