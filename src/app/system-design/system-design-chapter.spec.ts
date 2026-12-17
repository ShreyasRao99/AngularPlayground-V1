import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Question } from '../../types/questions-type';
import { CATEGORIES } from '../shared/categories';
import chaptersData from '../shared/system-design-chapters.json';
import questionsData from '../shared/questions.json';
import { SystemDesignChapterDetail } from './system-design-chapter';

const CHAPTERS = chaptersData as unknown as {
  id: string;
  sourceId: string;
  title: string;
  chapter: string;
  reviewQuestions: { question: string; answer: string }[];
}[];

const BANK = Object.values(questionsData).flat() as Question[];
const SEQUENCE = CATEGORIES.flatMap((category) =>
  BANK.filter((question) => question.category === category),
);

async function createChapter(chapterId: string) {
  await TestBed.configureTestingModule({
    imports: [SystemDesignChapterDetail],
    providers: [provideRouter([])],
  }).compileComponents();

  const fixture = TestBed.createComponent(SystemDesignChapterDetail);
  fixture.componentRef.setInput('chapterId', chapterId);
  await fixture.whenStable();

  return fixture;
}

function root(fixture: ComponentFixture<SystemDesignChapterDetail>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function navHrefs(fixture: ComponentFixture<SystemDesignChapterDetail>, index: number) {
  const nav = root(fixture).querySelectorAll('app-question-nav')[index];
  return Array.from(nav.querySelectorAll('a')).map((link) => link.getAttribute('href'));
}

describe('SystemDesignChapterDetail', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should render the selected chapter as rich text, not raw Markdown', async () => {
    const chapter = CHAPTERS[0];
    const fixture = await createChapter(chapter.id);

    expect(root(fixture).querySelector('h1')?.textContent?.trim()).toBe(chapter.title);
    expect(root(fixture).textContent).toContain(chapter.sourceId ?? 'FSD-01');

    const content = root(fixture).querySelector('[data-testid="chapter-content"]');
    expect(content?.querySelector('h2')?.textContent?.trim()).toBe('The problem');
    expect(content?.querySelector('h3')?.textContent?.trim()).toBe('Users');
    expect(content?.querySelectorAll('li').length).toBeGreaterThan(0);
    expect(content?.querySelectorAll('strong').length).toBeGreaterThan(0);
    expect(content?.textContent).not.toContain('**');
  });

  it('should render every review question with its answer', async () => {
    const chapter = CHAPTERS[0];
    const fixture = await createChapter(chapter.id);
    const details = Array.from(root(fixture).querySelectorAll('details'));

    expect(details.length).toBe(chapter.reviewQuestions.length);
    expect(details[0].querySelector('summary')?.textContent?.trim()).toBe(
      chapter.reviewQuestions[0].question,
    );
    expect(details[0].querySelector('[data-testid="review-answer"]')?.textContent).toContain(
      'polling',
    );
  });

  it('should walk between chapters and back into the neighbouring category', async () => {
    const fixture = await createChapter('sd-1');
    const index = SEQUENCE.findIndex((question) => question.id === 'sd-1');
    const previous = SEQUENCE[index - 1];

    expect(navHrefs(fixture, 0)).toEqual([
      `/${previous.category}/${previous.id}`,
      '/system-design/sd-2',
    ]);
    expect(navHrefs(fixture, 1)).toEqual(navHrefs(fixture, 0));
  });

  it('should keep review marks and notes against the existing system design id', async () => {
    const fixture = await createChapter('sd-1');

    const notes = root(fixture).querySelector<HTMLButtonElement>('app-question-notes button');
    expect(notes?.getAttribute('aria-label')).toContain('Collaborative Document Editor');

    root(fixture)
      .querySelector<HTMLButtonElement>('header button[aria-pressed]')
      ?.click();
    fixture.detectChanges();

    expect(JSON.parse(localStorage.getItem('q-marked-flags') ?? '[]')).toEqual([
      { id: 'sd-1', isMarked: true },
    ]);
  });

  it('should show a not found state for an unknown chapter', async () => {
    const fixture = await createChapter('sd-999');

    expect(root(fixture).textContent).toContain('Chapter not found');
    expect(root(fixture).querySelector('[data-testid="chapter-content"]')).toBeNull();
  });

  it('should set the document title for a shared chapter link', async () => {
    await createChapter('sd-2');

    expect(document.title).toContain('Collaborative Spreadsheet');
    expect(document.title).toContain('· System Design');
  });
});
