import { Pipe, PipeTransform } from '@angular/core';

/** One-line title for lists: the first paragraph of a question, without the code or data that may follow it. */
@Pipe({ name: 'questionTitle' })
export class QuestionTitlePipe implements PipeTransform {
  transform(text: string | null | undefined): string {
    return (text ?? '').trim().split(/\r?\n\s*\r?\n|\r?\n(?=\s*(?:```|~~~))/, 1)[0];
  }
}
