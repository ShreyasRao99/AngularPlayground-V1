export interface ChapterRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
}

export type ChapterBlock =
  | { kind: 'heading'; level: 2 | 3 | 4; text: string }
  | { kind: 'paragraph'; runs: ChapterRun[] }
  | { kind: 'list'; items: ChapterRun[][] };

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s](?:[^*]*[^*\s])?\*|`[^`]+`)/g;

function parseInline(text: string): ChapterRun[] {
  const runs: ChapterRun[] = [];
  let last = 0;
  let match: RegExpExecArray | null;

  INLINE.lastIndex = 0;
  while ((match = INLINE.exec(text)) !== null) {
    if (match.index > last) runs.push({ text: text.slice(last, match.index) });

    const token = match[0];
    if (token.startsWith('**')) runs.push({ text: token.slice(2, -2), bold: true });
    else if (token.startsWith('`')) runs.push({ text: token.slice(1, -1), code: true });
    else runs.push({ text: token.slice(1, -1), italic: true });

    last = INLINE.lastIndex;
  }

  if (last < text.length) runs.push({ text: text.slice(last) });
  return runs.filter((run) => run.text.length > 0);
}

export function parseChapter(chapter: string): ChapterBlock[] {
  const blocks: ChapterBlock[] = [];
  const lines = chapter.replace(/\r\n/g, '\n').split('\n');
  let paragraph: string[] = [];
  let list: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ kind: 'paragraph', runs: parseInline(paragraph.join(' ')) });
      paragraph = [];
    }
  };

  const flushList = () => {
    if (list.length) {
      blocks.push({ kind: 'list', items: list.map((item) => parseInline(item)) });
      list = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = line.match(/^(#{2,4})\s+(.*)$/);
    if (heading) {
      flushParagraph();
      flushList();
      blocks.push({
        kind: 'heading',
        level: heading[1].length as 2 | 3 | 4,
        text: heading[2],
      });
      continue;
    }

    if (line.startsWith('# ')) {
      flushParagraph();
      flushList();
      continue;
    }

    if (line.startsWith('- ')) {
      flushParagraph();
      list.push(line.slice(2));
      continue;
    }

    flushList();
    paragraph.push(line);
  }

  flushParagraph();
  flushList();
  return blocks;
}

export function parseReviewAnswer(answer: string): ChapterRun[] {
  return parseInline(answer.replace(/\s+/g, ' ').trim());
}
