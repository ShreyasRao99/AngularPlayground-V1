import { Poc } from '../../../types/poc-type';

export const PERFORMANCE_POCS: Poc[] = [
  {
    id: 'perf-large-dex-table',
    category: 'performance',
    title: 'Why does typing a note lag my Pokédex?',
    summary:
      'Investigate a laggy 1000-row table, then fix it with OnPush, pure pipes, tracking and pagination.',
    durationMinutes: 90,
    prompt:
      'Your page has a filterable Pokédex table and a note box. Typing a note is painfully slow, even though the note has nothing to do with the table. Both the parent and table components already exist. Find out why and fix it.',
    endpoints: [
      {
        path: '/pokemon?limit=1000',
        note: 'Optional real source for the rows instead of generated names',
      },
    ],
    steps: [
      {
        title: 'Feel the problem',
        task: 'Create the two components from the starter and run the app. Type in the note box. Notice how an unrelated input makes the entire table slow.',
        learn: 'What triggers change detection, and what gets checked',
      },
      {
        title: 'Measure it',
        task: 'Record one keystroke in the note box with the Angular DevTools profiler and write down the time. This is your before number.',
        learn: 'How do you profile an Angular app and find out what is actually slow',
      },
      {
        title: 'Try OnPush on the parent',
        task: 'Change PokedexPage from Eager to OnPush and type again. It still lags. Explain why: the note input event happens inside the parent, so Angular checks the parent and its Eager child.',
        learn: 'What OnPush can and cannot skip',
      },
      {
        title: 'Fix the table component',
        task: 'Change PokemonTableComponent from Eager to OnPush. Type in the note box and profile again. Explain why Angular now skips the table when its rows input has not changed.',
        learn: 'How does change detection affect Angular performance',
      },
      {
        title: 'Find what OnPush does not fix',
        task: 'Type in the filter box. The table is now checked because its rows input changes. Observe how filtering and clearing the filter still take time.',
        learn: 'The limits of OnPush',
      },
      {
        title: 'Make the row work cheaper',
        task: 'Move slow() into a pure pipe and filter again. Compare the execution cost with pure: false. Understand when Angular re-executes pure and impure pipes.',
        learn: 'Pure vs impure work in a template',
      },
      {
        title: 'Compare track keys',
        task: 'Change track name to track $index and profile the same filter both ways. Explain how Angular reuses DOM elements and how pipe results are recalculated.',
        learn: 'The ways to reduce the cost of change detection',
      },
      {
        title: 'Render less',
        task: 'Show 50 rows per page. Measure first load and filtering again, then decide which fix gave the biggest gain.',
        learn: 'Usual causes of a slow app, and how to prioritise which to fix',
      },
      {
        title: 'Fix the table component',
        task: 'Change PokemonTableComponent from Eager to OnPush. Type in the note box and profile again. Compare the results with the Eager version. With Eager, typing in the parent triggers change detection in the table too, so slow() executes again for all 1000 rows even though the Pokémon names have not changed. With OnPush, Angular still checks the parent because the input event occurred there, but skips the table because its rows input reference has not changed. As a result, the table template is not evaluated and slow() is not executed for those 1000 rows. Explain why the table is skipped and how OnPush reduces unnecessary work. Also test the filter input: changing the query recalculates filtered(), produces a new array reference, and causes the OnPush table to be checked because its rows input has changed.',
        learn:
          'How OnPush change detection skips unchanged component subtrees and reduces unnecessary template evaluations.',
      },
    ],
    stretch: [
      'Replace paging with a virtual scroll viewport.',
      'Load the names from the PokéAPI instead of generating them.',
      'Add sorting and check which of your fixes still help.',
    ],
    starter: `import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-pokemon-table',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: \`
    <table>
      @for (name of rows(); track name) {
        <tr>
          <td>{{ slow(name) }}</td>
        </tr>
      }
    </table>
  \`,
})
export class PokemonTableComponent {
  rows = input.required<string[]>();

  slow(name: string) {
    const end = performance.now() + 0.2;

    while (performance.now() < end) {}

    return name;
  }
}

@Component({
  selector: 'app-pokedex-page',
  imports: [PokemonTableComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: \`
    <textarea
      placeholder="Type a note"
      (input)="onType()"
    ></textarea>

    <input
      placeholder="Filter"
      (input)="query.set($any($event.target).value)"
    />

    <app-pokemon-table [rows]="filtered()" />
  \`,
})
export class PokedexPage {
  readonly names = Array.from(
    { length: 1000 },
    (_, i) => 'Pokemon ' + (i + 1)
  );

  readonly query = signal('');

  readonly filtered = computed(() =>
    this.names.filter(n =>
      n.toLowerCase().includes(this.query().toLowerCase())
    )
  );

  onType() {}
}`,
    covers: [
      'performance-23',
      'performance-9',
      'performance-21',
      'performance-8',
      'performance-22',
      'angular-35',
      'performance-32',
      'performance-33',
    ],
  },
  {
    id: 'perf-profile-first',
    category: 'performance',
    title: 'Prove where the time goes before you optimise',
    summary: 'Measure a slow page, find the cause, fix it and compare the numbers.',
    durationMinutes: 45,
    prompt: `Scenario: "The Pokémon list is slow." Find out why using numbers, not guesses.

What you get:
- A ready-made ListComponent (see the starter) with a text input, a "Load" button and a list of names.
- "Load" fetches 200 Pokémon, then runs every name through slowWork() inside load().
- slowWork() stands in for expensive per-item work (parsing, formatting). It blocks the page for 2ms per item on purpose, so 200 items = about 400ms.

Your job: prove that slowWork() is the problem, then fix it without removing it.

Setup:
- Use Chrome (the long task API and DevTools panels used here are Chromium features).
- Add provideHttpClient() to your app config.
- Add the route { path: 'list', component: ListComponent } and open /list.`,
    endpoints: [{ path: '/pokemon?limit=200', note: 'The request you will time' }],
    steps: [
      {
        title: 'Reproduce the problem',
        task: `1. Paste the starter as list.component.ts and open /list.
2. Click Load and, straight away, type "pikachu" in the input.
Expected: the page freezes for about half a second, and your letters only appear after it finishes.
Write down what you felt: this is what the numbers must now explain.`,
        learn: 'Reproduce the problem before measuring it',
      },
      {
        title: 'Measure each phase with marks',
        task: `The starter already wraps three phases with performance.mark() and performance.measure(): fetch (the HTTP call), process (the slowWork() loop) and render (setting the signal until the DOM is updated).
1. Open the Console and click Load.
2. Read the console.table that is printed.
Expected: process is about 400ms. Fetch depends on your network. Render is small.
Question to answer in writing: which phase is the biggest, and is it the one you would have guessed?`,
        learn: 'performance.mark and performance.measure',
      },
      {
        title: 'Confirm it in the DevTools Performance panel',
        task: `1. Open DevTools > Performance and press Record.
2. Click Load, type a few letters in the input while it freezes, then wait for the list and press Stop.
3. In the Timings track, find your fetch, process and render measures.
4. In the Main track, find the long bar with a red corner (a long task).
5. Click it, open the Bottom-Up tab and sort by Self Time.
Expected: slowWork is at the top. If you cannot find it, zoom in on the long task.`,
        learn: 'How do you profile an Angular app',
      },
      {
        title: 'Detect long tasks in code',
        task: `1. Paste the PerformanceObserver from the starter into the constructor.
2. Reload, click Load and watch the console.
Expected: one warning, "long task" with a duration of about 400ms.
A long task is any task over 50ms. While it runs, the browser cannot respond to typing or clicks.`,
        learn: 'What is a long task',
      },
      {
        title: 'Fix it by splitting the work',
        task: `Keep slowWork(), but stop running all 200 items in one go.
1. Write processInChunks() (skeleton in the starter): handle 10 items, then await a setTimeout of 0 so the browser can handle input and paint, then do the next 10.
2. In load(), make the subscribe callback async and replace the .map(...) over slowWork with: await this.processInChunks(...).
3. Click Load and type at the same time again.
Expected: typing stays smooth, and the long task warning is gone (each chunk is about 20ms, under 50ms).
Check the console.table: total process time is about the same, or slightly higher. The page is more responsive, but not faster. Say both out loud.`,
        learn: 'Responsiveness vs total time',
      },
      {
        title: 'Compare initial load, reload and route transition',
        task: `These three have different numbers, so measure each separately.
1. Add ngOnInit() { this.load(); } so the list loads without a click.
2. The starter logs "ms since page start" when the list is shown, and measures "route-to-list" from when the component is created.
3. Initial load: DevTools > Network > tick "Disable cache", reload /list. Note "ms since page start".
4. Reload: untick "Disable cache", reload again. Note it.
5. Route transition: add a /home page with a link to /list, open /home, click the link. Note "route-to-list" (the app is already running).
Run each 5 times and write down the median. Expected: reload is faster than initial load, and the route transition is the fastest.`,
        learn: 'Initial load vs reload vs route transition',
      },
    ],
    stretch: [
      'Change the chunk size from 10 to 30. Each chunk is now about 60ms, so the long task warnings return. Find the largest chunk size that stays under 50ms.',
      'Move slowWork() into a Web Worker and compare it with chunking.',
      'Send the measures with navigator.sendBeacon, including a build id.',
      'Profile change detection with Angular DevTools.',
    ],
    starter: `import { afterNextRender, Component, inject, Injector, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-list',
  template: \`
    <input placeholder="Type here while loading" />
    <button (click)="load()">Load</button>
    @for (name of rows(); track name) {
      <div>{{ name }}</div>
    }
  \`,
})
export class ListComponent {
  private readonly http = inject(HttpClient);
  private readonly injector = inject(Injector);
  readonly rows = signal<string[]>([]);

  constructor() {
    performance.mark('list-created');

    // STEP 4: paste the PerformanceObserver here
    // new PerformanceObserver((list) => {
    //   list.getEntries().forEach((e) => console.warn('long task', e.duration));
    // }).observe({ type: 'longtask' });
  }

  load() {
    ['fetch-start', 'process-start', 'render-start'].forEach((m) => performance.clearMarks(m));
    ['fetch', 'process', 'render'].forEach((m) => performance.clearMeasures(m));
    performance.mark('fetch-start');

    this.http
      .get<{ results: { name: string }[] }>('https://pokeapi.co/api/v2/pokemon?limit=200')
      .subscribe((list) => {
        performance.measure('fetch', 'fetch-start');

        performance.mark('process-start');
        // slowWork() runs once per Pokémon, all in one go. This is the problem.
        const names = list.results.map((p) => this.slowWork(p.name));
        performance.measure('process', 'process-start');

        performance.mark('render-start');
        this.rows.set(names);
        afterNextRender(
          () => {
            performance.measure('render', 'render-start');
            performance.measure('route-to-list', 'list-created');
            console.log('ms since page start:', Math.round(performance.now()));
            console.table(
              performance.getEntriesByType('measure').map((m) => ({
                name: m.name,
                ms: Math.round(m.duration),
              })),
            );
          },
          { injector: this.injector },
        );
      });
  }

  // Simulates expensive per-item work: blocks the page for 2ms.
  private slowWork(name: string): string {
    const end = performance.now() + 2;
    while (performance.now() < end) {}
    return name.toUpperCase();
  }

  // STEP 5: write this. Process "size" names, then yield, then the next "size".
  // private async processInChunks(names: string[], size = 10): Promise<string[]> {
  //   const result: string[] = [];
  //   for (let i = 0; i < names.length; i += size) {
  //     // TODO: call slowWork() for names.slice(i, i + size) and push into result
  //     // TODO: await new Promise<void>((resolve) => setTimeout(resolve, 0));
  //   }
  //   return result;
  // }
}`,
    covers: [
      'performance-8',
      'performance-13',
      'performance-7',
      'performance-20',
      'performance-11',
    ],
  },
  {
    id: 'perf-devtools-lighthouse',
    category: 'performance',
    title: 'Diagnose a slow page with Lighthouse and the Angular DevTools',
    summary: 'A guided run through both tools: audit, profile, fix, then re-measure to prove it.',
    durationMinutes: 75,
    prompt:
      'A Pokédex team-builder page feels laggy while you type and scores badly on a mobile Lighthouse run. Use Lighthouse and the Angular DevTools to find what is wrong, fix it, and show the improvement with the same two tools before and after. The live demo reproduces the scenario with seeded local data - open it, watch the counters while you type, then flip the switches.',
    endpoints: [
      { path: '/pokemon?limit=151', note: 'The list rendered on the page' },
      { path: '/pokemon/{name}', note: 'Detail opened from a row' },
    ],
    steps: [
      {
        title: 'Take a baseline Lighthouse audit',
        task: 'Open Chrome DevTools, switch to the Lighthouse panel, tick Performance, choose Mobile with simulated throttling, and run it in an incognito window with an empty cache. Write down LCP, TBT (or INP), CLS and total bytes before you change a line - every later claim is measured against these numbers.',
        learn: 'What are Core Web Vitals and how do you measure and diagnose each one',
      },
      {
        title: 'Read the report as a diagnosis, not a score',
        task: 'Expand Reduce unused JavaScript and Avoid enormous network payloads. Note the transfer size and which bundle owns each one - here a charting library loads eagerly but is only used below the fold. Rank the opportunities by estimated savings instead of working top to bottom.',
        learn: 'How would you set up bundle budgets, and what happens when one is exceeded',
      },
      {
        title: 'Record the Angular DevTools profiler',
        task: 'Install the Angular DevTools extension and open its Profiler tab. Angular DevTools only attaches to a development build, so do this against `ng serve` or your own project, not a production site. Record, type a single character in the search box, and stop. Count the change detection cycles for that one keystroke, read the per-component time in the flame graph, then pick the hottest component in the Component explorer and inspect the expression that keeps changing.',
        learn: 'How does change detection affect Angular performance',
      },
      {
        title: 'Attribute the long task in the Performance panel',
        task: 'Record the same keystroke in the Chrome Performance panel. Find the long task over 200ms and use the Bottom-Up and Call Tree views to see whether it is scripting, style recalculation or layout, drilling until you reach the template expression. The panel works on any build, but the Angular-specific track (enableProfiling) is development-only, like Angular DevTools. A long task is what turns a slow render into an input that lags behind the keystroke.',
        learn: 'What is a long task, and how does blocking the main thread show up to a user',
      },
      {
        title: 'Fix it and re-measure with both tools',
        task: 'Replace the template method with a computed, move the list to OnPush with a stable track key, and defer the chart with @defer (on viewport) plus a dynamic import. Re-run Lighthouse with the exact same settings and re-record the DevTools profile for the same keystroke, then write the before/after table: LCP, TBT, bytes and cycles per keystroke.',
        learn: 'What do you actually change to make an Angular application faster',
      },
    ],
    stretch: [
      'Run Lighthouse from the CLI (npx lighthouse) and diff two JSON reports in CI.',
      'Repeat the Performance recording at 4x and 6x CPU throttling and compare.',
      'Profile a zoneless build and a zone.js build side by side for the same keystroke.',
      'Add a bundle budget so a regression fails the build instead of the audit.',
    ],
    starter: `// the page before the diagnosis: a method in the template runs
// on every change detection cycle and can never be memoised
<p>{{ visibleCount() }} shown</p>
<app-chart [data]="chartData()"></app-chart>   // heavy library, eager

// what you will end up with
readonly filter = signal('');
readonly visible = computed(() =>
  this.all().filter((p) => p.name.includes(this.filter().toLowerCase())),
);

<p>{{ visible().length }} shown</p>

@defer (on viewport) {
  <app-chart [data]="visible()" />
} @placeholder {
  <div class="chart-skeleton"></div>
}`,
    covers: [
      'performance-27',
      'performance-8',
      'performance-26',
      'performance-2',
      'performance-4',
      'performance-10',
      'performance-17',
      'performance-18',
      'performance-19',
      'performance-28',
      'performance-29',
      'performance-30',
      'performance-31',
      'performance-35',
    ],
    demoRoute: '/performance/devtools-demo',
  },
];
