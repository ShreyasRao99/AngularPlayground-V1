import { ViewportScroller } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Question } from '../../types/questions-type';
import { SystemDesignChapter } from '../../types/system-design-chapter-type';
import { CATEGORIES } from '../shared/categories';
import { ChapterRun, parseChapter, parseReviewAnswer } from '../shared/chapter-markdown';
import { NavTarget, QuestionNav } from '../shared/question-nav/question-nav';
import { QuestionBadges } from '../shared/question-badges/question-badges';
import { QuestionNotes } from '../shared/question-notes/question-notes';
import { QuestionStore } from '../shared/question-store';
import chaptersData from '../shared/system-design-chapters.json';

const chapters = chaptersData as unknown as readonly SystemDesignChapter[];

@Component({
  imports: [
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    RouterLink,
    QuestionBadges,
    QuestionNav,
    QuestionNotes,
  ],
  selector: 'app-system-design-chapter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './system-design-chapter.html',
})
export class SystemDesignChapterDetail {
  private readonly store = inject(QuestionStore);
  private readonly title = inject(Title);
  private readonly scroller = inject(ViewportScroller);

  readonly chapterId = input.required<string>();

  protected readonly chapter = computed(
    () => chapters.find((chapter) => chapter.id === this.chapterId()) ?? undefined,
  );

  protected readonly question = computed(() =>
    this.store
      .questionData()
      .find((question) => question.id === this.chapterId() && question.category === 'system-design'),
  );

  protected readonly blocks = computed(() => parseChapter(this.chapter()?.chapter ?? ''));

  protected readonly difficulty = computed(
    () => this.question()?.difficulty ?? this.chapter()?.difficulty ?? 'advanced',
  );

  protected readonly tags = computed(() => this.question()?.tags ?? []);

  protected readonly isMarked = computed(() => this.question()?.isMarked ?? false);

  protected readonly position = computed(() =>
    chapters.findIndex((chapter) => chapter.id === this.chapterId()),
  );

  protected readonly total = computed(() => chapters.length);

  private readonly sequence = computed(() => {
    const questions = this.store.questionData();
    return CATEGORIES.flatMap((category) =>
      questions.filter((question) => question.category === category),
    );
  });

  protected readonly previousLink = computed(() => this.toTarget(this.neighbour(-1)));
  protected readonly nextLink = computed(() => this.toTarget(this.neighbour(1)));

  constructor() {
    effect(() => {
      const chapter = this.chapter();
      this.title.setTitle(
        chapter ? `${chapter.title} · System Design` : 'System Design chapter not found',
      );
    });

    afterRenderEffect(() => {
      this.chapterId();
      this.scroller.scrollToPosition([0, 0]);
    });
  }

  protected toggleMarked(): void {
    this.store.toggleMarked(this.chapterId());
  }

  protected reviewRuns(answer: string): ChapterRun[] {
    return parseReviewAnswer(answer);
  }

  private neighbour(offset: number) {
    const sequence = this.sequence();
    const index = sequence.findIndex((question) => question.id === this.chapterId());
    const target = index + offset;

    return index >= 0 && target >= 0 && target < sequence.length ? sequence[target] : undefined;
  }

  private toTarget(question: Question | undefined): NavTarget | undefined {
    return question
      ? { link: ['/', question.category, question.id], label: question.question }
      : undefined;
  }
}
