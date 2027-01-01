import { Poc } from '../../../types/poc-type';

export const SIGNALS_POCS: Poc[] = [
  {
    id: 'signals-dex-store',
    category: 'signals',
    title: 'A signalStore using every store method and feature',
    summary:
      'Build the filtered dex store with the full NgRx signalStore toolkit, then compare it with the RxJS version.',
    durationMinutes: 90,
    prompt:
      'Re-implement the dex filter store with NgRx signalStore and make it exercise every feature and method the store API offers: signalStore with { providedIn }, withState, patchState, getState, watchState, withComputed, deepComputed, withMethods, signalMethod, rxMethod, withProps, withLinkedState, withHooks (onInit/onDestroy), signalStoreFeature / withFeature, withEntities and its entity updaters, and unprotected in a test. Use the full answer in signals-17 as your reference.',
    endpoints: [
      { path: '/pokemon?limit=', note: 'Queried whenever the filter changes' },
      { path: '/type/{type}', note: 'Filter chips' },
    ],
    steps: [
      {
        title: 'State and the write primitives',
        task: `Define the initial state with withState (filter, limit, offset, loading, error). Show patchState with both a partial object and a PartialStateUpdater that changes two related fields atomically (for example offset and loading). Read a plain snapshot with getState() inside a non-reactive helper, and register watchState() in onInit to log each state change with its returned destroy() handle. Mark any private field with a leading underscore and confirm it is not exposed as a state signal.`,
        learn: 'signalStore, withState, patchState, getState and watchState',
      },
      {
        title: 'Derived state, shallow and deep',
        task: `Expose visibleCount, total and pageNumbers with withComputed. Add a deepComputed for a nested derived object such as { summary, hasNext }. Do not claim computed replaces shareReplay: computed memoizes synchronous derived values, while shareReplay shares an Observable execution. Change only the offset and verify which computeds recalculate.`,
        learn: 'withComputed and deepComputed',
      },
      {
        title: 'Every way to add a method',
        task: `In withMethods, write setType, setPage and resetFilters as plain methods instead of Subjects, add a signalMethod for a one-way callback such as logging an analytics event, and implement load as an rxMethod<{ type; limit; offset }> with switchMap and catchError inside. Type rapidly: only the latest HTTP request should survive, and a 404 must not kill future loads.`,
        learn: 'withMethods, signalMethod and rxMethod',
      },
      {
        title: 'Props, linked state and lifecycle hooks',
        task: `Use withProps to hold injected collaborators or constants that are not state. Use withLinkedState with linkedSignal() for a selectedPokemon that resets to the first result whenever the result list changes. In withHooks, call load() from onInit, register a watchState cleanup, and note that rxMethod subscriptions are cleaned up automatically on destroy. Guard browser-only localStorage if the app uses SSR.`,
        learn: 'withProps, withLinkedState and withHooks',
      },
      {
        title: 'Normalised entities',
        task: `Compose withEntities<Pokemon>() instead of storing a raw results array. Replace the manual list update with setAllEntities(items) inside patchState, and add addEntity, updateEntity, upsertEntity and removeEntity methods (with entityConfig if you use multiple collections). Explain why updating one Pokémon by id does not require rebuilding the whole filter state.`,
        learn: 'withEntities and entity updaters',
      },
      {
        title: 'Reusable features and test access',
        task: `Extract a small feature (for example reset tracking or request status) with signalStoreFeature and compose it into DexStore with withFeature. Then write a unit test that uses unprotected(DexStore) to set() a state signal directly before asserting a computed value, and explain why production code should still go through patchState.`,
        learn: 'signalStoreFeature, withFeature and unprotected',
      },
    ],
    stretch: [
      'Compare with the RxJS BehaviorSubject store for the same operations.',
      'Turn the HTTP call into a resource() / rxResource() so you do not need a loading flag by hand.',
      'Add a withCallStatus-style custom feature and reuse it across two different stores.',
    ],
    starter: `import { computed, inject, linkedSignal } from '@angular/core';
import {
  deepComputed, getState, patchState, signalMethod, signalStore, signalStoreFeature,
  watchState, withComputed, withFeature, withHooks, withLinkedState,
  withMethods, withProps, withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import {
  addEntity, removeEntity, setAllEntities, updateEntity, upsertEntity, withEntities,
} from '@ngrx/signals/entities';
import { EMPTY, catchError, pipe, switchMap, tap } from 'rxjs';

interface DexState {
  type: string;
  limit: number;
  offset: number;
  loading: boolean;
  error: string | null;
}

// A reusable custom feature for withFeature()
const withResetCounter = () =>
  signalStoreFeature(
    withState({ resets: 0 }),
    withMethods((store) => ({
      recordReset() {
        patchState(store, ({ resets }) => ({ resets: resets + 1 }));
      },
    })),
  );

export const DexStore = signalStore(
  { providedIn: 'root' },
  withState<DexState>({
    type: 'all', limit: 20, offset: 0, loading: false, error: null,
  }),
  withEntities<Pokemon>(),
  withFeature(withResetCounter()),
  withProps(() => ({ api: inject(PokemonApi) })),
  withLinkedState((store) => ({
    selectedId: linkedSignal(() => store.entityIds()[0] ?? null),
  })),
  withComputed((store) => ({
    total: computed(() => store.entityIds().length),
    summary: deepComputed(() => ({ loading: store.loading(), count: store.entityIds().length })),
  })),
  withMethods((store) => {
    const load = rxMethod<{ type: string; limit: number; offset: number }>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap((filter) =>
          store.api.getPokemonList(filter).pipe(
            tap((list) => patchState(store, setAllEntities(list.results), { loading: false })),
            catchError((error: unknown) => {
              patchState(store, {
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
        patchState(store, ({ offset }) => ({ type, offset: 0, loading: true }));
        load({ type, limit: store.limit(), offset: 0 });
      },
      setPage(offset: number) {
        patchState(store, { offset });
        load({ type: store.type(), limit: store.limit(), offset });
      },
      logSnapshot: signalMethod<void>(() => console.log(getState(store))),
      add(pokemon: Pokemon) { patchState(store, addEntity(pokemon)); },
      rename(id: number, name: string) {
        patchState(store, updateEntity({ id, changes: { name } }));
      },
      upsert(pokemon: Pokemon) { patchState(store, upsertEntity(pokemon)); },
      remove(id: number) { patchState(store, removeEntity(id)); },
    };
  }),
  withHooks({
    onInit(store) {
      const watcher = watchState(store, (state) => console.log('type', state.type));
      store.load({ type: 'all', limit: store.limit(), offset: 0 });
      // call watcher.destroy() when appropriate
    },
  }),
);`,
    covers: ['signals-17', 'signals-1', 'signals-3', 'signals-2', 'signals-8', 'signals-14'],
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
