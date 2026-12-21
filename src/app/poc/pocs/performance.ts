import { Poc } from '../../../types/poc-type';

export const PERFORMANCE_POCS: Poc[] = [
  {
    id: 'perf-large-dex-table',
    category: 'performance',
    title: 'A 500+ row Pokédex table that stays smooth',
    summary: 'Change detection, track keys and paging, applied to one real table.',
    durationMinutes: 90,
    prompt:
      'Render a sortable, filterable table of every Pokémon the PokéAPI knows about. Measure it before and after, and be able to name the cost of every change you made.',
    endpoints: [
      { path: '/pokemon?limit=1000&offset=0', note: 'The full list to render' },
      { path: '/pokemon/{id}', note: 'Per-row detail, if you join it in' },
    ],
    steps: [
      {
        title: 'Measure before you touch anything',
        task: 'Record the time from request start to painted rows with performance.mark/measure around the fetch and the render, and count DOM nodes. Write the number down. Any optimisation you cannot measure is a guess.',
        learn: 'How do you profile an Angular app and find out what is actually slow',
      },
      {
        title: 'Find out how often change detection runs',
        task: 'Enable the Angular DevTools profiler and watch a single keystroke in the filter box. Count the ticks and how many of them re-render the whole table. Explain why the default strategy checks every component in the tree on every event.',
        learn: 'How does change detection affect Angular performance',
      },
      {
        title: 'OnPush plus a stable track key',
        task: 'Switch the table to OnPush and make the row data immutable (a new array reference on every change), then give the @for a track expression of the pokemon id rather than $index. Show that re-sorting no longer recreates every row. Note the trap: tracking by $index with mutable data means rows are reused with the wrong identity.',
        learn: 'The ways to reduce the cost of change detection',
      },
      {
        title: 'Keep the template cheap',
        task: 'Remove the arrow functions from the template ({{ totalWeight() }}) that Angular cannot memoise, replace a method call in the template with a computed, and confirm the pure pipe cache is doing its job by logging inside the pipe. Then do the opposite with impure: true and watch the counter explode.',
        learn: 'Pure vs impure work in a template',
      },
      {
        title: 'Render less instead of rendering faster',
        task: 'Paginate or window the rows, and defer the off-screen chart or detail panel. Measure again and report the new numbers next to the old ones. Explain why pagination usually beats micro-optimising the row template.',
        learn: 'Usual causes of a slow app, and how to prioritise which to fix',
      },
      {
        title: 'Prove the fix in the numbers',
        task: 'Re-measure with the same tooling and the same data. Write the summary a stakeholder would read: before, after, what you changed, what you decided not to change.',
        learn: 'Prioritising performance work',
      },
    ],
    stretch: [
      'Add a virtual scroll viewport so only the visible rows exist in the DOM.',
      'Use @defer (on viewport) for a row detail panel and on interaction for the export button.',
      'Throttle the sort handler so dragging a column does not thrash the store.',
      'Compare zoneless change detection against zone.js for the same interaction.',
    ],
    starter: `<table mat-table [dataSource]="rows()" class="mat-elevation-z1">
  <ng-container matColumnDef="id">
    <th mat-header-cell *matHeaderCellDef>#idHeader (click)="sort('id')">#</th>
    <td mat-cell *matCellDef="let row">{{ row.id }}</td>
  </ng-container>

  <tr mat-header-row *matHeaderRowDef="columns"></tr>
  <tr mat-row *matRowDef="let row; columns: columns; trackBy: trackById"></tr>
</table>

// cheaper: precompute outside the template, and keep the row identity stable
readonly sorted = computed(() => {
  const direction = this.sortDirection();
  return [...this.rows()].sort((a, b) =>
    direction === 'asc' ? a.id - b.id : b.id - a.id,
  );
});

// do NOT do this in a template: a new function identity every CD cycle
// {{ totalWeight(rows()) }}`,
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
    prompt: `"The Pokémon list is slow." Find out why, using numbers.
Create a ListComponent at the route /list with a text input, a "Load" button and a list of names.
"Load" calls GET https://pokeapi.co/api/v2/pokemon?limit=200. Each item then goes through slowWork(),
which blocks for 2ms on purpose. This is the problem you will find and fix. Use Chrome.`,
    endpoints: [{ path: '/pokemon?limit=200', note: 'The request you will time' }],
    steps: [
      {
        title: 'Set up',
        task: 'Build ListComponent from the starter code. Click "Load" and try typing in the input at once. Notice that it freezes briefly.',
        learn: 'Reproduce the problem before measuring it',
      },
      {
        title: 'Measure each phase',
        task: 'Click "Load" and read the console. Write down the fetch, process and render times. Expected: process is about 400ms. Fetch depends on your network.',
        learn: 'performance.mark and performance.measure',
      },
      {
        title: 'Confirm it in DevTools',
        task: 'Open DevTools > Performance, record, click "Load", type in the input, then stop. Find the measures in the Timings track and the long task in the Main track. Expand it until you see slowWork.',
        learn: 'How do you profile an Angular app',
      },
      {
        title: 'Detect long tasks in code',
        task: 'Add the PerformanceObserver from the starter to the constructor. Click "Load". Expected: a long task of about 400ms. Any task over 50ms counts as long.',
        learn: 'What is a long task',
      },
      {
        title: 'Fix it and compare',
        task: 'Process the items in chunks of 10 and await a setTimeout of 0 between chunks. Record again. Expected: the 400ms task is gone and typing stays smooth, but total process time is the same or slightly higher.',
        learn: 'Responsiveness vs total time',
      },
      {
        title: 'Compare three kinds of load',
        task: 'Time until the list appears, for: (1) initial load: tick "Disable cache", reload /list, click "Load"; (2) reload: untick it and repeat; (3) route transition: add a /home page and navigate to /list without reloading. For 1 and 2, note how long the page took from the "navigation" performance entry. Run each 5 times and keep the median.',
        learn: 'Initial load vs reload vs route transition',
      },
    ],
    stretch: [
      'Send the measures with navigator.sendBeacon, including a build id.',
      'Move slowWork to a Web Worker and compare with chunking.',
      'Profile change detection with Angular DevTools.',
    ],
    starter: `// template:
// <input /> <button (click)="load()">Load</button>
// @for (name of rows(); track name) { <div>{{ name }}</div> }

private readonly http = inject(HttpClient);
private readonly injector = inject(Injector);
readonly rows = signal<string[]>([]);

load() {
  performance.clearMarks();
  performance.clearMeasures();
  performance.mark('fetch-start');

  this.http
    .get<{ results: { name: string }[] }>('https://pokeapi.co/api/v2/pokemon?limit=200')
    .subscribe((list) => {
      performance.measure('fetch', 'fetch-start');

      performance.mark('process-start');
      const names = list.results.map((p) => this.slowWork(p.name));
      performance.measure('process', 'process-start');

      performance.mark('render-start');
      this.rows.set(names);
      afterNextRender(() => {
        performance.measure('render', 'render-start');
        console.table(
          performance.getEntriesByType('measure').map((m) => ({ name: m.name, ms: m.duration })),
        );
      }, { injector: this.injector });
    });
}

private slowWork(name: string): string {
  const end = performance.now() + 2;
  while (performance.now() < end) {}
  return name.toUpperCase();
}

// for step 4, in the constructor:
new PerformanceObserver((list) => {
  list.getEntries().forEach((e) => console.warn('long task', e.duration));
}).observe({ type: 'longtask' });`,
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
