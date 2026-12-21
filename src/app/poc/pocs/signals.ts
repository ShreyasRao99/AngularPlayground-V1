import { Poc } from '../../../types/poc-type';

export const SIGNALS_POCS: Poc[] = [
  {
    id: 'signals-dex-store',
    category: 'signals',
    title: 'A signalStore for the filtered dex',
    summary: 'Build the same store twice, see which one reads cleaner.',
    durationMinutes: 60,
    prompt:
      'Re-implement the dex filter store with NgRx signalStore and contrast it with the RxJS service you wrote before.',
    endpoints: [
      { path: '/pokemon?limit=', note: 'Queried whenever the filter changes' },
      { path: '/type/{type}', note: 'Filter chips' },
    ],
    steps: [
      {
        title: 'The shape',
        task: 'Define state for the filter, results, and request status (or loading/error fields). Write the initial state and show one patchState() call that updates two related fields atomically.',
        learn: 'signalStore state and patchState',
      },
      {
        title: 'Derived state',
        task: 'Expose visible count and page numbers as computed signals. Do not claim this replaces shareReplay: computed memoizes derived synchronous values, while shareReplay shares an Observable execution. Separate the expensive sort into a computed that depends only on the inputs it needs, then verify which changes cause it to recalculate.',
        learn: 'withComputed',
      },
      {
        title: 'Methods, not events',
        task: 'Write methods setType, setPage and resetFilters instead of Subjects. The caller does not need to know about streams, only the action. The API is synchronous in its surface and readable.',
        learn: 'withMethods',
      },
      {
        title: 'Side effects with hooks',
        task: 'Use withHooks to set up store initialization and an effect for persistence where appropriate. For HTTP loading, use a clear RxJS-based method (for example rxMethod with switchMap) or a resource integration; do not leave an empty effect as the request implementation. Guard browser-only localStorage access if the app uses SSR.',
        learn: 'withHooks and effect',
      },
    ],
    stretch: [
      'Compare with the RxJS BehaviorSubject store for the same operations.',
      'Add an entity adapter so the list can be updated by id without re-creating the array.',
      'Turn the HTTP call into a resource() so you do not need a loading flag by hand.',
    ],
    starter: `import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, catchError, pipe, switchMap, tap } from 'rxjs';

interface DexState {
  type: string;
  limit: number;
  offset: number;
  results: PokemonList | null;
  loading: boolean;
  error: string | null;
}

export const DexStore = signalStore(
  { providedIn: 'root' },
  withState<DexState>({
    type: 'all', limit: 20, offset: 0,
    results: null, loading: false, error: null,
  }),
  withComputed((state) => ({
    total: computed(() => state.results()?.count ?? 0),
    pokemon: computed(() => state.results()?.results ?? []),
  })),
  withMethods((state, api = inject(PokemonApi)) => {
    const load = rxMethod<{ type: string; limit: number; offset: number }>(
      pipe(
        tap(() => patchState(state, { loading: true, error: null })),
        switchMap((filter) =>
          api.getPokemonList(filter).pipe(
            tap((results) => patchState(state, { results, loading: false })),
            catchError((error: unknown) => {
              patchState(state, {
                loading: false,
                error: error instanceof Error ? error.message : 'Request failed',
              });
              return EMPTY;
            }),
          ),
        ),
      ),
    );

    return {
      load,
      setType(type: string) {
        patchState(state, { type, offset: 0 });
        load({ type, limit: state.limit(), offset: 0 });
      },
      setPage(offset: number) {
        patchState(state, { offset });
        load({ type: state.type(), limit: state.limit(), offset });
      },
    };
  }),
);`,
    covers: ['signals-1', 'signals-3', 'signals-2'],
  },
  {
    id: 'signals-effects',
    category: 'signals',
    title: 'Effects: when to use them, and when to walk away',
    summary: 'Practise effect, untracked, cleanup and computed in real situations.',
    durationMinutes: 30,
    prompt: `Create one component called EffectsComponent and solve each situation below in it.
Use buttons to change signals and check the console after each click.
Import effect, computed, signal and untracked from '@angular/core'. No API calls needed.`,
    endpoints: [
      {
        path: '/pokemon?limit=20',
        note: 'Optional real source if you want an effect to react to loaded data',
      },
    ],
    steps: [
      {
        title: 'Save the filter',
        task: 'Create filter = signal("all"). Write an effect that saves it to localStorage and logs it. Expected: it logs "all" once at start, then on each change. Call set("fire"), set("water") and set("grass") in one click: only "grass" is logged.',
        learn: 'What effects are and when they run',
      },
      {
        title: 'Read without tracking',
        task: 'Add user = signal("Ash"). Log both filter and user in the effect, and confirm that changing either one re-runs it. Now read user inside untracked(). Expected: only a filter change logs, showing the latest user.',
        learn: 'When you need untracked()',
      },
      {
        title: 'The lost dependency',
        task: 'Inside an effect, read filter() inside a setTimeout callback. Change the filter. Expected: the effect does not run again. Fix it by reading filter() before the setTimeout.',
        learn: 'Only synchronous reads are tracked',
      },
      {
        title: 'Clean up',
        task: 'Bind an input to query = signal(""). In an effect, start a 500ms setTimeout that logs the query, and clear it with onCleanup. Type quickly. Expected: one log after you stop.',
        learn: 'Effect cleanup',
      },
      {
        title: 'The circular update',
        task: 'Create count = signal(0). In an effect, if count() < 5, set count to count() + 1, then log count. Before running, predict how many times it runs. Explain why a missing condition would be dangerous.',
        learn: 'Why setting signals inside an effect is risky',
      },
      {
        title: 'Replace an effect with computed',
        task: 'Create price = signal(100), qty = signal(2) and total = signal(0). Keep total updated with an effect. Then replace both total and the effect with computed(). Read total() right after qty.set(3) in each version. Expected: the effect version still shows 200, computed shows 300.',
        learn: 'Effects are for side effects, not derived values',
      },
    ],
    stretch: [
      'Keep the EffectRef returned by effect(), call destroy() from a button and confirm it stops running.',
      'Create an effect inside a click handler, read the error, then fix it by passing { injector }.',
      'Use linkedSignal() for a selected item that resets when the list changes.',
    ],
    starter: `readonly filter = signal('all');
readonly user = signal('Ash');
readonly query = signal('');
readonly count = signal(0);

constructor() {
  // 1. save the filter
  effect(() => {
  });
}`,
    covers: ['signals-3', 'signals-5', 'signals-8'],
  },
  {
    id: 'signals-resource',
    category: 'signals',
    title: 'Load Pokémon detail with the resource API',
    summary: 'Status, error and reload without re-inventing a loading flag.',
    durationMinutes: 30,
    prompt:
      "Replace the hand-written request/loading/error state for one Pokémon detail page with Angular's resource API, then compare the responsibilities that resource takes over and the ones it does not (such as cross-instance caching).",
    endpoints: [{ path: '/pokemon/{name}', note: 'The resource request' }],
    steps: [
      {
        title: 'The minimal resource',
        task: 'Define a resource that takes name() as its request and calls the API. Render its status (idle, loading, error, resolved), the value, and the error. Count how many flags you did not have to write.',
        learn: 'resource() basics',
      },
      {
        title: 'Reload and retry',
        task: 'Call resource.reload() when the user clicks "Retry", and show that the request key changes when name() changes. Note that a resource tracks its request and will refetch automatically when it changes.',
        learn: 'Reloading a resource',
      },
      {
        title: 'Compare to the manual version',
        task: 'Compare the manual and resource versions. A resource provides request status, value, error, reload, and cancellation of an outdated request. It does not automatically provide a shared cache across resource instances, and it does not make every RxJS operator unnecessary.',
        learn: 'When to reach for resource()',
      },
    ],
    stretch: [
      'Add a default value so the UI does not flash empty while loading.',
      'Compare with rxResource when the data source is already an Observable.',
      'Show how to transform the loaded value with a computed.',
    ],
    starter: `readonly name = signal('pikachu');

readonly detail = resource({
  request: () => ({ name: this.name() }),
  loader: ({ request, abortSignal }) =>
    fetch(\`https://pokeapi.co/api/v2/pokemon/\${request.name}\`, {
      signal: abortSignal,
    }).then((response) => {
      if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
      return response.json() as Promise<Pokemon>;
    }),
});

// template
@if (detail.isLoading()) {
  <p>Loading...</p>
} @else if (detail.error()) {
  <p>{{ detail.error() }}</p>
  <button (click)="detail.reload()">Retry</button>
} @else if (detail.hasValue()) {
  <pre>{{ detail.value() | json }}</pre>
}`,
    covers: ['signals-3', 'signals-2', 'signals-9', 'signals-15'],
  },
  {
    id: 'signals-rxjs-interop',
    category: 'signals',
    title: 'Bridge Signals and Observables without losing either',
    summary: 'toSignal, toObservable, initial values and injection context, in one component.',
    durationMinutes: 30,
    prompt: `Create one component called InteropComponent and solve each situation below in it.
Import toSignal and toObservable from '@angular/core/rxjs-interop'.
Show values in the template or log them, and check the result before moving on.`,
    endpoints: [{ path: '/pokemon/{name}', note: 'Used by the search situation' }],
    steps: [
      {
        title: 'Show a timer in the template',
        task: 'You have interval(1000). Display it without the async pipe by using toSignal() with initialValue: 0. Then remove initialValue and check what the signal returns before the first emission (undefined).',
        learn: 'toSignal and initial values',
      },
      {
        title: 'Read a BehaviorSubject as a signal',
        task: 'Create new BehaviorSubject("fire"). Convert it with toSignal(subject, { requireSync: true }). Add a button that calls next("water") and confirm the template updates. Then try requireSync on a plain Subject and read the error.',
        learn: 'requireSync for sources that emit immediately',
      },
      {
        title: 'React to a signal with RxJS operators',
        task: 'Bind an input to query = signal(""). Use toObservable(query) with debounceTime(300), distinctUntilChanged() and switchMap() to fetch the Pokémon, then toSignal() to show the result. Type "pikachu" quickly: expect one request in the Network tab.',
        learn: 'Signal to Observable and back',
      },
      {
        title: 'Handle errors',
        task: 'Search for "abc", which returns 404. See what breaks, then add catchError(() => of(null)) INSIDE switchMap. Confirm that a later valid search still works.',
        learn: 'toSignal rethrows errors when the signal is read',
      },
      {
        title: 'See that toObservable is asynchronous',
        task: 'Subscribe to toObservable(count). In a button click, call count.set(1), count.set(2) and count.set(3) together. Expected log on click: only 3.',
        learn: 'toObservable emits the settled value, not every change',
      },
      {
        title: 'Fix the injection context error',
        task: 'Call toSignal() inside a button click method and read the error. Fix it by moving the call to a class field. Then explain how passing { injector } would also work.',
        learn: 'Where conversion functions can be called',
      },
    ],
    stretch: [
      'Rewrite the search with rxResource() and compare the loading and error handling.',
      'Use outputFromObservable() to expose an Observable as a component output.',
      'Use outputToObservable() to subscribe to a child component output.',
    ],
    starter: `readonly query = signal('');
readonly count = signal(0);

// 1. timer -> signal
// 2. BehaviorSubject -> signal
// 3. query signal -> Observable -> result signal
// 5. count signal -> Observable`,
    covers: ['signals-14'],
  },
];
