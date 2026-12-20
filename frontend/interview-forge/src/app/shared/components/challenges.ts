import type { QuestionDetail } from '../../core/models';

export const modes = ['Predict the output', 'Find the bug', 'Put in order', 'What happens next?'] as const;
export type Mode = typeof modes[number];

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function scramble(steps: string[]): string[] {
  const shuffled = [...steps];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  if (shuffled.every((v, i) => v === steps[i])) shuffled.push(shuffled.shift()!);
  return shuffled;
}

// Keep source order, even when the example is prose or contains repeated lines.
function excerpt(answer: string) {
  const blocks = [...answer.matchAll(/^\s*\x60{3}([^\n]*)\n([\s\S]*?)^\s*\x60{3}\s*$/gm)];
  const rows = (s: string) => s.split('\n').map(x => x.trimEnd()).filter(Boolean);
  for (const [, language, body] of blocks) {
    const lines = rows(body);
    if (new Set(lines).size >= 3) return { lines, label: language.trim() || 'example' };
  }
  const prose = answer.replace(/^\s*\x60{3}.*$/gm, '').replace(/[*#\x60]/g, '').trim();
  const sentences = prose.split(/(?:\n\s*\n|(?<=[.!?])\s+)/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
  if (new Set(sentences).size >= 3) return { lines: sentences, label: 'answer' };
  const words = prose.split(/\s+/);
  const size = Math.max(1, Math.ceil(words.length / 5));
  const lines = [];
  for (let i = 0; i < words.length; i += size) lines.push(words.slice(i, i + size).join(' '));
  return { lines, label: 'answer fragments' };
}

const swaps: Record<string, string> = {
  '==': '!=', '!=': '==', '===': '!==', '!==': '===', '<=': '>=', '>=': '<=',
  '&&': '||', '||': '&&', true: 'false', false: 'true', ASC: 'DESC', DESC: 'ASC'
};

function alter(lines: string[]) {
  const candidates = lines.map((line, index) => ({ line, index }))
    .filter(x => /[a-z0-9]/i.test(x.line));
  const pattern = /===|!==|==|!=|<=|>=|&&|\|\||\b(?:true|false|ASC|DESC)\b/;
  const preferred = candidates.filter(x => pattern.test(x.line));
  const { line, index } = pick(preferred.length ? preferred : candidates) ?? { line: lines[0], index: 0 };
  const changed = preferred.length ? line.replace(pattern, token => swaps[token])
    : /[a-z0-9_]+/i.test(line) ? line.replace(/[a-z0-9_]+/i, '$& $&') : line + ' ?';
  return { index, original: line, lines: lines.map((v, i) => i === index ? changed : v) };
}

export function challengeFor(q: QuestionDetail) {
  const answer = q.answerMarkdown.replace(/\r/g, '').trim();
  const { lines, label } = excerpt(answer);
  const start = Math.floor(Math.random() * Math.max(1, lines.length - 7));
  let sample = lines.slice(start, start + 8);
  if (new Set(sample).size < 2) sample = [...new Set(lines)].slice(0, 8);
  const followUps = (q.followUpItems ?? []).map(f => f.text.trim()).filter(Boolean);
  if (!followUps.length && q.followUpsMarkdown) {
    followUps.push(...q.followUpsMarkdown.split('\n').map(v => v.replace(/^\s*(?:[-*+]|\d+[.)])\s*/, '').trim()).filter(Boolean));
  }
  if (followUps.length < 2) followUps.push(
    'Which assumption about ' + q.topicName + ' would you test first, and why?',
    'How would you demonstrate this with a counterexample in ' + q.topicName + '?'
  );
  // Grade only an explicitly stated literal. Never execute code from the bank.
  const exception = answer.match(/^Expect \x60([\w.]+Exception)\x60 from /)?.[1];
  const literal = exception ?? answer.match(/^The first result is \x60([^\x60\n]+)\x60\./i)?.[1];
  const instruction = exception ? 'Predict the exception type. Enter its exact name.' :
    literal ? 'Predict the first result. Use the exact output format.' :
    'Predict the outcome or explain your reasoning. Compare it with the model answer.';
  return { label, sample, bug: alter(sample), followUps: [...new Set(followUps)], literal, instruction };
}
