import { Poc } from '../../../types/poc-type';

export const RXJS_POCS: Poc[] = [
  {
    id: 'rxjs-debounced-search',
    category: 'rxjs',
    title: 'Live search that does not jank the page',
    summary: 'The canonical RxJS pipeline: debounce, dedupe, cancel, recover.',
    durationMinutes: 45,
    prompt:
      'Type into a search box and query the PokéAPI as you type. The pipeline has to stop hammering the API, cancel requests that are no longer wanted, and survive a 404 without killing the stream.',
    endpoints: [
      { path: '/pokemon/{name}', note: '404 for unknown names - that is your error case' },
      { path: '/pokemon?limit=', note: 'The fallback list while a search is in flight' },
    ],
    steps: [
      {
        title: 'The raw version, so you can see the problem',
        task: 'Subscribe to the input and hit the API on every keystroke. Type "pikachu" and count seven requests for seven characters. This is the version you are fixing - keep it in a git commit so you can compare.',
        learn: 'The problem debouncing solves',
      },
      {
        title: 'Debounce and dedupe',
        task: 'Add debounceTime(300) so the request happens after the user stops typing, then distinctUntilChanged() so typing "aa" then "a" does not fire twice. Try a longer term like "charmander" and show it fires once, and then again when you delete back to it.',
        learn: 'Give a small example of debouncing a search input with RxJS',
      },
      {
        title: 'Cancel the requests you do not want',
        task: 'Add switchMap. Type quickly through four terms and watch the network panel: only the last request completes, the previous ones are unsubscribed. Then swap switchMap for mergeMap and show all four finish - that is the difference you would be asked about in an interview.',
        learn: 'switchMap vs mergeMap',
      },
      {
        title: 'Keep the stream alive through a 404',
        task: 'Wrap the inner request in catchError(() => of(null)) so a failed search returns "no results" instead of killing the stream forever. Prove it by typing a valid name, an invalid one, then a valid one again - the last one still works.',
        learn: 'Where catchError belongs',
      },
      {
        title: 'Model loading without a boolean soup',
        task: 'Replace the manual loading boolean with startWith and finalize so the flag cannot get stuck on true after an error, or expose a { status, results } object via map. Show the state machine for idle / searching / found / not-found / failed.',
        learn: 'map vs tap vs switchMap in terms of what they return',
      },
      {
        title: 'Do not leak the subscription',
        task: 'Finish with takeUntilDestroyed() in a component, or an async pipe in the template, and confirm no request is still in flight after navigating away. Then remove it deliberately and watch the console log after destroy.',
        learn: 'How do you prevent memory leaks when subscribing',
      },
    ],
    stretch: [
      'Show a minimum query length of 3, and do not request below it.',
      'Switch to concatMap for a queue and explain when ordering matters more than cancelling.',
      'Add a per-request timeout with timeout({ each: 3000 }) and treat a timeout as "no results".',
      'Cancel the in-flight request with AbortController when the user closes the search.',
    ],
    starter: `readonly term = new FormControl('', { nonNullable: true });

readonly results$ = this.term.valueChanges.pipe(
  debounceTime(300), // wait for a pause in typing
  distinctUntilChanged(), // "aa" -> "a" is not a new search
  filter((term) => term.trim().length >= 3),
  switchMap((term) => // cancel the previous search, keep the newest
    this.api.get<Pokemon>(\`\${BASE}/pokemon/\${term.trim().toLowerCase()}\`).pipe(
      map((pokemon) => ({ status: 'found' as const, pokemon })),
      startWith({ status: 'searching' as const, pokemon: null }),
      catchError(() => of({ status: 'not-found' as const, pokemon: null })),
    ),
  ),
  shareReplay({ bufferSize: 1, refCount: true }),
  takeUntilDestroyed(this.destroyRef),
);`,
    covers: [
      'rxjs-9',
      'rxjs-5',
      'rxjs-10',
      'rxjs-7',
      'rxjs-8',
      'performance-25',
      'rxjs-11',
      'rxjs-13',
      'rxjs-17',
    ],
  },
  {
    id: 'rxjs-subjects',
    category: 'rxjs',
    title: 'Four Subjects, one script',
    summary:
      'Subject vs BehaviorSubject vs ReplaySubject vs AsyncSubject, compared in the console.',
    durationMinutes: 30,
    prompt: `Learn what a subscriber receives from each Subject type, depending on WHEN it subscribes.
Copy the starter function test() into any component or TypeScript playground. It creates three subscribers:
- Subscriber A subscribes first, before any value is sent.
- Subscriber B subscribes late, after 1, 2 and 3 have been sent.
- Subscriber C subscribes after the Subject has completed.
The function sends the numbers 1, 2, 3, 4 using next(). In each step, pass a different Subject to test(), guess what A, B and C will print, then check the console.`,
    endpoints: [
      {
        path: '/pokemon/{name}',
        note: 'Optional real Observable source; the Subject experiment needs no API calls',
      },
    ],
    steps: [
      {
        title: 'Subject',
        task: 'Call test(new Subject<number>()). Expected: subscriber A prints 1,2,3,4. Subscriber B prints only 4. Subscriber C prints only "done".',
        learn: 'A Subject keeps no past values',
      },
      {
        title: 'BehaviorSubject',
        task: 'Call test(new BehaviorSubject<number>(0)), where 0 is the initial value. Expected: A prints 0,1,2,3,4. B prints 3,4. C prints only "done".',
        learn: 'A BehaviorSubject gives new subscribers the current value',
      },
      {
        title: 'ReplaySubject',
        task: 'Call test(new ReplaySubject<number>(2)), where 2 is how many past values to keep. Expected: A prints 1,2,3,4. B prints 2,3,4. C prints 3,4, then "done".',
        learn: 'A ReplaySubject replays the last N values, even after completion',
      },
      {
        title: 'AsyncSubject',
        task: 'Call test(new AsyncSubject<number>()). Expected: A, B and C each print only 4, then "done". Now remove the subject.complete() line and run again: nothing is printed.',
        learn: 'An AsyncSubject sends only the last value, and only on completion',
      },
      {
        title: 'Pick the right one',
        task: 'Which Subject would you use for: (1) a save button click, (2) the logged-in user, (3) the last 5 chat messages, (4) a config that is loaded once? Write one line of reasoning for each.',
        learn: 'Common use case for each Subject',
      },
    ],
    stretch: [
      'Make a private BehaviorSubject, expose it with asObservable(), and confirm that next() cannot be called on the exposed one.',
      'Replace complete() with error() and compare what subscriber C receives for each Subject type.',
    ],
    starter: `function test(subject: Subject<number>) {
  const subscriber = (name: string) => ({
    next: (value: number) => console.log(name, value),
    complete: () => console.log(name, 'done'),
  });

  subject.subscribe(subscriber('A'));   // A: subscribes first

  subject.next(1);
  subject.next(2);
  subject.next(3);

  subject.subscribe(subscriber('B'));   // B: subscribes late

  subject.next(4);
  subject.complete();

  subject.subscribe(subscriber('C'));   // C: subscribes after completion
}`,
    covers: ['rxjs-3'],
  },
  {
    id: 'rxjs-flattening-operators',
    category: 'rxjs',
    title: 'switchMap, mergeMap, concatMap and exhaustMap side by side',
    summary: 'The same source, four operators, four behaviours you can time.',
    durationMinutes: 60,
    prompt:
      'Take one stream of user intent and run it through all four flattening operators. Log the emission order with timestamps so the difference is measured, not remembered.',
    endpoints: [
      { path: '/pokemon/{name}', note: 'Deliberately variable latency: try a rare name' },
      { path: '/pokemon/{name}/encounters', note: 'The slow endpoint for the ordering demos' },
    ],
    steps: [
      {
        title: 'map, tap and the flattening family',
        task: 'Contrast the three on one click stream: map returns a new value 1:1, tap runs for side effects and returns the same value, switchMap turns each value into an inner Observable and flattens it. Log the return of each with tap so you can see which one can produce zero or many values per input.',
        learn: 'Difference between map, tap, switchMap and exhaustMap in terms of what they return',
      },
      {
        title: 'switchMap - newest wins',
        task: 'Map every keystroke to a detail request and confirm only the last one is displayed; earlier responses are unsubscribed and discarded. Use it wherever stale data must never be shown. Then flip a flag that makes responses arrive out of order and show why unsubscribing is the only protection.',
        learn: 'switchMap',
      },
      {
        title: 'mergeMap - everything wins',
        task: 'Switch to mergeMap and show all five requests completing, results interleaving out of order. Use it for independent work (favourite five Pokémon at once). Then add concurrency and show the limit you actually want.',
        learn: 'mergeMap',
      },
      {
        title: 'concatMap - order wins',
        task: 'Switch to concatMap and show requests queued: the second does not start until the first completes. Use it for writes that must be applied in order (rename, move in a list). Note the failure mode: a slow request blocks the queue indefinitely.',
        learn: 'concatMap',
      },
      {
        title: 'exhaustMap - first wins',
        task: 'Put exhaustMap on a Save button stream. While the POST is in flight, further clicks are ignored entirely - no queue, no duplicate. Then swap in mergeMap and press Save four times to produce four POSTs, which is exactly the bug the exhaustMap version prevents.',
        learn: 'exhaustMap and preventing duplicate requests',
      },
      {
        title: 'Summarise with a table you wrote yourself',
        task: 'Write the four-operator table from memory: what happens to in-flight work, what order results arrive in, and the one use case for each. Then answer what you would use for an autocomplete box and defend it.',
        learn: 'Choosing a flattening operator',
      },
    ],
    stretch: [
      'Show a mergeMap with concurrency: 2 and explain the buffer of pending requests.',
      'Combine exhaustMap for the button and switchMap for the search on the same page.',
      'Add cancellation of a queued concatMap item when the user navigates away.',
      'Compare all four on the same click stream with timestamps printed.',
    ],
    starter: `readonly clicks$ = fromEvent(button, 'click');

clicks$.pipe(switchMap((pokemon) => detail$(pokemon))).subscribe(show); // newest wins
clicks$.pipe(mergeMap((pokemon) => detail$(pokemon))).subscribe(show); // all win
clicks$.pipe(concatMap((pokemon) => detail$(pokemon))).subscribe(show); // queue in order
clicks$.pipe(exhaustMap((pokemon) => detail$(pokemon))).subscribe(show); // ignore while busy

// duplicate-request guard for a submit button
readonly save$ = new Subject<Form>();
readonly saving = signal(false);

save$.pipe(exhaustMap((value) => this.save$(value).pipe(finalize(() => this.saving.set(false))))).subscribe();
// with mergeMap, four fast clicks produce four POSTs.`,
    covers: ['rxjs-5', 'rxjs-8', 'angular-9', 'rxjs-15'],
  },
  {
    id: 'rxjs-share-replay',
    category: 'rxjs',
    title: 'Stop asking for the same Pokémon six times',
    summary: 'share vs shareReplay vs refCount, verified in the Network tab.',
    durationMinutes: 15,
    prompt: `Create one component with no UI. Define a single pokemon$ field using
HttpClient.get('https://pokeapi.co/api/v2/pokemon/pikachu') and subscribe to it in ngOnInit.
Open DevTools > Network, filter by Fetch/XHR, tick "Disable cache" and count the requests.`,
    endpoints: [{ path: '/pokemon/{name}', note: 'The request being shared' }],
    steps: [
      {
        title: 'No sharing',
        task: 'Subscribe three times at once, and a fourth time after 3s with setTimeout. Expected: 4 requests.',
        learn: 'Cold observables',
      },
      {
        title: 'share',
        task: 'Add share() to pokemon$. Expected: 2 requests (one shared by the first three, one for the late subscriber).',
        learn: 'What is the purpose of share()',
      },
      {
        title: 'shareReplay',
        task: 'Replace it with shareReplay({ bufferSize: 1, refCount: false }). Expected: 1 request.',
        learn: 'What is the purpose of shareReplay()',
      },
      {
        title: 'refCount',
        task: 'Now subscribe, unsubscribe immediately, and subscribe again after 1s. Run with refCount: false (expected: 1 request), then refCount: true (expected: 2, the first canceled).',
        learn: 'What is refCount',
      },
    ],
    stretch: [
      'Wrap it in getPokemon(name) with a Map cache, call it twice each for two names, and expect 2 requests.',
    ],
    starter: `private readonly pokemon$ = this.http
  .get('https://pokeapi.co/api/v2/pokemon/pikachu')
  .pipe(); // add the operator here

ngOnInit() {
  this.pokemon$.subscribe();
}`,
    covers: ['rxjs-6', 'performance-14', 'performance-12', 'rxjs-2'],
  },
  {
    id: 'rxjs-leak-hunt',
    category: 'rxjs',
    title: 'Find the memory leak, then fix it properly',
    summary: 'A subscription that is never torn down, and every correct way to prevent it.',
    durationMinutes: 75,
    prompt:
      'Memory grows steadily as users move around the dex. Find what is holding on to the subscriptions, fix it, and show the number going back down.',
    endpoints: [
      { path: '/pokemon?limit=', note: 'Requests that keep firing after you leave a page' },
      { path: '/pokemon/{name}', note: 'One per card, so the count is easy to watch' },
    ],
    steps: [
      {
        title: 'Make the leak obvious',
        task: 'Subscribe in ngOnInit to a stream that emits every 200ms, navigate to another route and back five times, and log the active subscription count and performance.memory.usedJSHeapSize. Show the count growing by one per visit and the interval never being cleared.',
        learn: 'There is a memory leak in production - how do you track it down',
      },
      {
        title: 'The three fixes',
        task: 'Fix it three separate ways and say what each costs: (1) store the Subscription and unsubscribe in ngOnDestroy, (2) takeUntilDestroyed() with an injected DestroyRef, (3) drop the manual subscription entirely and use the async pipe, which unsubscribes when the view is destroyed. Pick the one you would write by default in this app.',
        learn: 'How do you prevent memory leaks when subscribing to Observables',
      },
      {
        title: 'Close the others too',
        task: 'Audit everything else that opens a long-lived connection: fromEvent on window, a setInterval, a websocket, mergeMap with a concurrency limit that queues forever, a concatMap blocked behind a hung request. Unsubscribe, or clear the interval - not just the http ones.',
        learn: 'What else leaks besides HTTP',
      },
      {
        title: 'Deal with the leak inside RxJS itself',
        task: 'Show takeUntil(destroy$), take(1) for a one-shot, first() when you only need the first value, and the auditTime/throttleTime pattern that reduces the number of in-flight values in the first place. Note that unsubscribe stops delivery but does not cancel the underlying work - pair it with takeUntil for the source too.',
        learn: 'Operator-level leak prevention',
      },
      {
        title: 'Prove it is fixed',
        task: 'Re-run the same navigation loop and show the subscription count flat and the heap plateauing. Write down the number of subscriptions per component before and after - that count is a metric worth keeping.',
        learn: 'Memory grows steadily as users navigate between routes',
      },
    ],
    stretch: [
      'Use Count from @angular/core/rxjs-interop to assert the live subscription count in a test.',
      'Write a test that navigates five times and asserts no pending HTTP requests.',
      'Show that switching to signals and resource() removes most of these subscriptions.',
      'Add a fromEvent(window, "resize") pipeline and clean it up properly.',
    ],
    starter: `export class DexList implements OnInit, OnDestroy {
  private readonly destroyRef = inject(DestroyRef);
  private readonly http = inject(HttpClient);

  private readonly tick$ = interval(200).pipe(map((n) => n));

  ngOnInit(): void {
    // leak: never torn down
    this.tick$.subscribe((n) => console.log('tick', n));
  }

  ngOnDestroy(): void {
    // nothing here - the interval keeps running
  }

  // fix 1: the signal-idiomatic way
  readonly count$ = toSignal(this.tick$, { initialValue: 0 });

  // fix 2: explicit, for streams outside the template
  readonly type$ = new Subject<string>();
  readonly type$Clean = this.type$.pipe(takeUntilDestroyed(this.destroyRef));

  // fix 3: let the template do it
  // readonly pokemon$ = this.http.get<Pokemon>(...);  <div>{{ pokemon$ | async }}</div>`,
    covers: ['rxjs-7', 'performance-12', 'angular-17', 'rxjs-18', 'rxjs-12', 'rxjs-20'],
  },
];
