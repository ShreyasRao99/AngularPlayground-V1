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
    title: 'Four Subjects in a service, early vs late subscribers',
    summary:
      'Build a service with Subject, BehaviorSubject, ReplaySubject and AsyncSubject, and compare what early and late subscribers receive.',
    durationMinutes: 30,
    prompt: `Goal: see what an early subscriber and a late subscriber receive from each type of Subject.

The starter gives you a component with six buttons. You write the service and one method called listen().

What the buttons send:
- Notify sends "n1", then "n2", "n3"... (the component keeps a counter)
- Login sends "Ash"
- Log activity sends "a1", then "a2", "a3"...
- Load config sends nothing from the component; you write what it sends inside the service
- Subscribe late calls listen('LATE')

When the component is created, it calls listen('EARLY'). listen() subscribes to the four streams in the service and logs "<label> <stream> <value>", for example "EARLY notifications n1".

Reload the page before every test, so old values do not carry over.`,
    endpoints: [
      {
        path: '/pokemon/{name}',
        note: 'Optional real async source to compare with the four Subjects',
      },
    ],
    steps: [
      {
        title: 'Subject: notifications',
        task: `Build:
In EventsService, add a private notifications = new Subject<string>().
In notify(message), call notifications.next(message).
In listen(), subscribe to notifications and log the label, "notifications" and the value.

Test:
1. Reload. Click Notify twice. The console shows "EARLY notifications n1" and "EARLY notifications n2".
2. Click Subscribe late. Nothing is logged, because a Subject does not remember old values.
3. Click Notify again. You see "EARLY notifications n3" and "LATE notifications n3".`,
        learn: 'A Subject only sends values to current subscribers',
      },
      {
        title: 'BehaviorSubject: current user',
        task: `Build:
Add a private user = new BehaviorSubject<string>('Guest').
In login(name), call user.next(name).
In listen(), subscribe to user and log it in the same way.

Test:
1. Reload. "EARLY user Guest" appears straight away, without a click.
2. Click Login. You see "EARLY user Ash".
3. Click Subscribe late. You see "LATE user Ash" immediately. It never saw "Guest", only the current value.`,
        learn: 'A BehaviorSubject gives new subscribers the current value',
      },
      {
        title: 'ReplaySubject: recent activity',
        task: `Build:
Add a private activity = new ReplaySubject<string>(3).
In logActivity(text), call activity.next(text).
In listen(), subscribe to activity and log it.

Test:
1. Reload. Click Log activity 5 times. EARLY logs a1 to a5.
2. Click Subscribe late. LATE logs a3, a4 and a5 at once, the last 3 values.
3. Change 3 to 1, reload and repeat. LATE now logs only a5.`,
        learn: 'A ReplaySubject replays the last N values',
      },
      {
        title: 'AsyncSubject: config',
        task: `Build:
Add a private config = new AsyncSubject<{ theme: string }>().
In loadConfig(), call config.next({ theme: 'light' }), then config.next({ theme: 'dark' }), then config.complete().
In listen(), subscribe to config and log it.

Test:
1. Reload. Click Subscribe late, then Load config. EARLY and LATE both log { theme: 'dark' }. "light" is never logged, because only the last value is sent, and only on complete().
2. Reload. Click Load config, then Subscribe late. LATE still logs { theme: 'dark' }.`,
        learn: 'An AsyncSubject sends only the last value, after complete()',
      },
      {
        title: 'Forget complete()',
        task: `Build:
Delete the config.complete() line from loadConfig().

Test:
Repeat test 1 from step 4. Nothing is logged at all. Put complete() back.`,
        learn: 'Why AsyncSubject needs complete()',
      },
      {
        title: 'Hide the Subjects',
        task: `Build:
Keep the four Subjects private. Add four public fields that expose them with asObservable(), for example notifications$ = this.notifications.asObservable().
Change listen() to subscribe to the $ fields.

Test:
1. Repeat one test from each of steps 1 to 4. The logs are the same.
2. In listen(), try events.notifications$.next('x'). TypeScript reports an error.`,
        learn: 'Keep next() inside the service',
      },
    ],
    stretch: [
      'Click Subscribe late twice, then Notify. LATE logs twice. Store each subscription and unsubscribe the old ones first.',
      'Show the user in the template with the async pipe instead of a manual subscription.',
      'Replace the BehaviorSubject with a signal and compare how a late reader gets the value.',
    ],
    starter: `@Injectable({ providedIn: 'root' })
export class EventsService {
  // TODO: four private Subjects (notifications, user, activity, config)

  notify(message: string) {}
  login(name: string) {}
  logActivity(text: string) {}
  loadConfig() {}
}

@Component({
  selector: 'app-subjects',
  template: \`
    <button (click)="notify()">Notify</button>
    <button (click)="login()">Login</button>
    <button (click)="logActivity()">Log activity</button>
    <button (click)="loadConfig()">Load config</button>
    <button (click)="listen('LATE')">Subscribe late</button>
  \`,
})
export class SubjectsComponent {
  private readonly events = inject(EventsService);
  private n = 0; // counter for notifications: n1, n2, n3...
  private a = 0; // counter for activity: a1, a2, a3...

  constructor() {
    this.listen('EARLY');
  }

  // TODO: subscribe to the four streams and log: console.log(label, 'notifications', value)
  listen(label: string) {}

  notify() { this.events.notify('n' + ++this.n); }
  login() { this.events.login('Ash'); }
  logActivity() { this.events.logActivity('a' + ++this.a); }
  loadConfig() { this.events.loadConfig(); }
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
  {
    id: 'rxjs-autocomplete',
    category: 'rxjs',
    title: 'Autocomplete that never shows stale results',
    summary:
      'debounceTime, distinctUntilChanged, switchMap, catchError and keyboard access in one search box.',
    durationMinutes: 45,
    prompt:
      'Build a Pokémon autocomplete: as the user types, show up to 8 matching names from /pokemon?limit=1000 (filter by prefix on the loaded list, or hit /pokemon/{name} per query to make cancellation visible), let the user pick one with mouse or keyboard, and never show results from an older query. The full implementation is in rxjs-23.',
    endpoints: [
      { path: '/pokemon?limit=1000', note: 'Names to search as the user types' },
      { path: '/pokemon/{name}', note: 'Load the selected suggestion' },
    ],
    steps: [
      {
        title: 'Start from a stream of input',
        task: `Bind a FormControl (or fromEvent(input, 'input')) and subscribe with no operators. Type "pikachu" quickly and count the emissions and requests in the Network tab. Then add debounceTime(250) so only a pause triggers work.`,
        learn: 'Debouncing a search input with RxJS',
      },
      {
        title: 'Skip duplicate and tiny queries',
        task: `Add map(q => q.trim()), distinctUntilChanged() and filter(q => q.length >= 2). Type "pika", delete "a" and retype "a" quickly; confirm the trimmed duplicate does not trigger a request and that clearing the input clears the suggestion list instead of calling the API.`,
        learn: 'debounceTime and distinctUntilChanged together',
      },
      {
        title: 'Cancel stale requests with switchMap',
        task: `Move the search into switchMap(query => this.api.search(query).pipe(...)). Slow the response down (a deliberate delay(600) in the service) and type two different prefixes quickly. Expected: the first request is cancelled and only the newest query's results appear. Explain why concatMap and exhaustMap are worse for search.`,
        learn: 'switchMap for cancellation',
      },
      {
        title: 'Keep the stream alive through errors',
        task: `Put catchError(() => of([])) INSIDE switchMap, add a loading flag with tap / finalize (or startWith), and show loading, error and empty states in the template. Search for a query that fails, then type a valid one: autocomplete must still work. Show that a catchError on the outer pipe would kill the stream permanently.`,
        learn: 'Error handling inside switchMap',
      },
      {
        title: 'Make it usable with a keyboard',
        task: `Convert the stream with toSignal() (or use the async pipe) and clean up manual subscriptions with takeUntilDestroyed(). Add role="combobox", aria-expanded, aria-activedescendant and ArrowDown / ArrowUp / Enter / Escape handlers, and use (mousedown) on an option so clicking it fires before blur hides the list.`,
        learn: 'Complete autocomplete implementation',
      },
    ],
    stretch: [
      'Replace the manual loading flag with rxResource() and compare the error handling.',
      'Add a minimum keystroke count and a "No matches" state.',
      'Add a result cache with shareReplay({ bufferSize: 1, refCount: true }) for repeated queries.',
    ],
    starter: `readonly query = new FormControl('', { nonNullable: true });

private readonly results$ = this.query.valueChanges.pipe(
  debounceTime(250),
  map((q) => q.trim()),
  distinctUntilChanged(),
  // TODO: filter short queries, switchMap to the API, catchError inside it
);

readonly results = toSignal(this.results$, { initialValue: [] as string[] });

// TODO: loading / error state and keyboard selection in the template`,
    covers: ['rxjs-23', 'rxjs-9', 'rxjs-11', 'rxjs-5', 'rxjs-10'],
  },
];
