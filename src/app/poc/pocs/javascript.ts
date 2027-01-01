import { Poc } from '../../../types/poc-type';

// These exercises run inside the Angular Pokédex project.
// JavaScript language features remain native JavaScript; Angular services,
// HttpClient, Router and lifecycle hooks are used where they fit the exercise.

export const JAVASCRIPT_POCS: Poc[] = [
  {
    id: 'js-memoised-fetcher',
    category: 'javascript',
    title: 'Build a memoised Pokémon fetcher in an Angular service',
    summary: 'Closures, hoisting and request deduplication, implemented with Angular HttpClient.',
    durationMinutes: 45,
    prompt:
      'Build a reusable Pokémon fetcher for your Angular Pokédex that does not request the same Pokémon repeatedly. Keep the cache private inside a closure, expose a small API through an Angular service, and make simultaneous requests for the same Pokémon share one HTTP request. Use HttpClient and Observables rather than calling fetch() directly from a component.',
    endpoints: [{ path: '/pokemon/{name or id}', note: 'The call being cached' }],
    steps: [
      {
        title: 'Predict hoisting before you run anything',
        task: `Before changing your Angular code, create three tiny JavaScript examples in a scratch TypeScript or JavaScript file: call a function declaration before it appears, call a var function expression before its assignment, and access a let variable before its declaration. Run each separately. Record what happens: the function declaration works, the var expression is undefined when called and causes a TypeError, and the let access throws a ReferenceError because it is in the temporal dead zone. Do not describe all three as TDZ errors.`,
        learn: 'Hoisting, and how var, let and const differ',
      },
      {
        title: 'Swap var for let/const and log every assignment',
        task: `In the scratch examples, compare var, let and const. Then inspect your fetcher implementation and use const for references that are not reassigned and let only for values that are reassigned. Try reassigning a const and assigning to an undeclared variable in strict mode. Record the actual errors: reassigning a const throws a TypeError, while assigning an undeclared variable in strict mode throws a ReferenceError. Explain what strict mode changes.`,
        learn: 'What does use strict do',
      },
      {
        title: 'Let the closure hold the cache',
        task: `Create a factory function called createPokemonFetcher(http) in a separate file. Declare a Map inside the factory and return a function that fetches a Pokémon through the injected HttpClient. The returned function should close over the Map, but it must not expose the Map itself. Use the factory from PokemonService or PokemonRegistryService. Add a clearCache() function to the returned API and prove that components can clear the cache without accessing its internal Map.`,
        learn: 'What is a closure',
      },
      {
        title: 'Deduplicate in-flight requests, not just results',
        task: `First cache only completed responses and trigger two calls for the same Pokémon before either finishes. Observe that this can create duplicate requests. Change the cache to store the in-flight Observable and use shareReplay({ bufferSize: 1, refCount: false }) so both callers receive the same response. Add error handling that removes a failed request from the cache, allowing a later retry. Verify in the Network panel that three rapid calls for the same name result in one HTTP request.`,
        learn: 'Closures used for private state and request dedupe',
      },
    ],
    stretch: [
      'Add a TTL so a cached entry expires after 60s, and expose a hit/miss counter.',
      'Evict the least recently used entry once the cache is over 20 items.',
      'Expose cache hit, miss and in-flight request counts from the factory without exposing the private Map.',
    ],
    starter: `// pokemon-fetcher.factory.ts
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, catchError, throwError } from 'rxjs';

export function createPokemonFetcher(http: HttpClient) {
  // Private because this Map is captured by the returned functions.
  const cache = new Map<string, Observable<unknown>>();

  function getPokemon(name: string): Observable<unknown> {
    const key = name.trim().toLowerCase();
    const cached = cache.get(key);

    if (cached) return cached;

    const request = http
      .get('https://pokeapi.co/api/v2/pokemon/' + key)
      .pipe(
        shareReplay({ bufferSize: 1, refCount: false }),
        catchError(error => {
          cache.delete(key); // allow a later retry
          return throwError(() => error);
        })
      );

    cache.set(key, request);
    return request;
  }

  return {
    getPokemon,
    clearCache: () => cache.clear(),
    has: (name: string) => cache.has(name.trim().toLowerCase())
  };
}

// Inject HttpClient in an Angular service and create the fetcher there.
// Do not return the Map itself.`,
    covers: ['js-3', 'js-1', 'js-2', 'js-15', 'js-27', 'js-37', 'js-29', 'js-46'],
  },
  {
    id: 'js-modules-lazy',
    category: 'javascript',
    title: 'Organise an Angular Pokédex into modules and lazy-loaded routes',
    summary:
      'Separate responsibilities with Angular services and load the Pokémon detail feature on demand.',
    durationMinutes: 60,
    prompt:
      'Refactor the Pokédex so its code is organised by responsibility and the Pokémon detail feature is loaded only when the user navigates to it. Use Angular services and feature files for normal application structure, and use Angular Router lazy loading rather than manually importing and rendering DOM modules.',
    endpoints: [
      { path: '/pokemon?limit=20', note: 'Loaded eagerly, needed for the grid' },
      { path: '/pokemon/{name}', note: 'Loaded lazily, needed by the detail view only' },
    ],
    steps: [
      {
        title: 'Split by responsibility, not by size',
        task: `Separate API access, display formatting and UI rendering by responsibility. Keep HTTP calls in an injectable API service, put reusable pure formatting functions in a utility file, and keep rendering in Angular components and templates. Import only what each file needs. Confirm that the formatting utility accepts plain data and does not depend on HttpClient or a component.`,
        learn: 'ES modules and named vs default exports',
      },
      {
        title: 'Load the detail view lazily',
        task: `Move the Pokémon detail page into a separate standalone component or feature route. Configure the Angular Router with loadComponent() or loadChildren() so the detail feature is loaded only when the user navigates to that route. Open the browser Network panel and inspect the JavaScript chunks before and after navigating to a detail page. Explain the difference between lazy loading a route and manually calling import() inside a click handler.`,
        learn: 'Dynamic import() and code splitting at module level',
      },
      {
        title: 'Let the module graph tell you the truth',
        task: `Create a small experiment using top-level await in a native ES module and compare it with calling an async function later. Observe that importers wait for a module with top-level await to finish evaluating. Then explain why API requests are usually better initiated by Angular services or route resolvers rather than as top-level module side effects.`,
        learn: 'Module evaluation order and top-level await',
      },
      {
        title: 'Show why one thread is enough',
        task: `Use forkJoin() or Promise.all() to request several Pokémon details concurrently and log the order in which requests start and responses arrive. Then run a deliberately blocking loop and observe how it delays rendering and promise callbacks. Explain that JavaScript runs application code on the main thread, while browser I/O can progress asynchronously.`,
        learn: 'Why JavaScript is single-threaded yet concurrent',
      },
    ],
    stretch: [
      'Handle a dynamic import that fails (offline) with a try/catch and a retry affordance.',
      'Use an import map so the CDN base URL is not hardcoded in every file.',
      'Show the same code as a CommonJS require and explain the interop difference.',
    ],
    starter: `// app.routes.ts (standalone Angular routing)
export const routes: Routes = [
  {
    path: 'pokemon/:name',
    loadComponent: () =>
      import('./pokemon-detail/pokemon-detail.component')
        .then(m => m.PokemonDetailComponent)
  }
];

// pokemon-api.service.ts
@Injectable({ providedIn: 'root' })
export class PokemonApiService {
  private http = inject(HttpClient);

  getPokemon(name: string) {
    return this.http.get<Pokemon>(
      'https://pokeapi.co/api/v2/pokemon/' + name
    );
  }
}

// Keep pure formatting helpers in a separate utility module.
// Angular Router loads the detail component chunk when the route is visited.`,
    covers: ['js-5', 'js-16', 'js-24', 'js-36', 'js-38', 'js-39'],
  },
  {
    id: 'js-broadcast-channel',
    category: 'javascript',
    title: 'Synchronise Pokémon favourites across Angular tabs',
    summary:
      'Use BroadcastChannel, an Angular service and lifecycle cleanup to share state between tabs.',
    durationMinutes: 45,
    prompt:
      'Build a favourites feature that stays in sync across multiple open tabs of your Angular Pokédex. Use BroadcastChannel for cross-tab messages and an injectable service to manage the channel. Persist the latest favourite IDs so a newly opened tab can restore the current state.',
    endpoints: [
      { path: '/pokemon?limit=20', note: 'The list whose favourites you sync' },
      { path: '/pokemon/{name}', note: 'The detail a tab opens from a synced selection' },
    ],
    steps: [
      {
        title: 'Open two tabs and prove the message travels',
        task: `Create an injectable FavouritesSyncService that opens a BroadcastChannel named "pokemon-favourites". Open the application in two browser tabs and send a test message from one tab. Confirm that the other tab receives it and that the sending tab does not receive its own message. Explain that BroadcastChannel delivers messages to other eligible contexts on the same origin.`,
        learn: 'What is the BroadcastChannel API',
      },
      {
        title: 'Structured clone, not JSON',
        task: `Send a Set of favourite IDs and a Date through postMessage(), then inspect the received values. Try sending a function and a DOM node and observe the DataCloneError. Send a class instance and inspect whether its prototype and methods are preserved; structured cloning does not preserve custom prototype chains.`,
        learn: 'Structured clone limits',
      },
      {
        title: 'Sync a real interaction',
        task: `Connect the service to a real favourite action. When a user favourites a Pokémon, update the local state and broadcast a message containing the new full list of favourite IDs or an explicit "set" operation. When another tab receives the message, update its state without broadcasting the same change again. Test two tabs changing different favourites and decide how your service handles simultaneous updates.`,
        learn: 'Idempotent messages and one source of truth',
      },
      {
        title: 'Handle the tab that opens late',
        task: `Open a third tab after changing favourites in the first two. Confirm that it does not receive earlier BroadcastChannel messages because the channel does not replay history. Restore the initial state from localStorage when the service starts, and persist each update. Optionally add a "hello" message so existing tabs can respond with their latest state. Compare this handshake with simply reading localStorage on startup.`,
        learn: 'No replay: pairing the channel with persistent state',
      },
      {
        title: 'Clean up and compare the alternatives',
        task: `Close the BroadcastChannel when the service or owning component is destroyed, using ngOnDestroy or DestroyRef as appropriate. If you register native event listeners, remove them during cleanup. Compare BroadcastChannel with the window storage event and window.postMessage(), and describe when each is appropriate. Handle browsers where BroadcastChannel is unavailable.`,
        learn: 'Channel lifecycle and the alternatives',
      },
    ],
    stretch: [
      'Feature-detect "BroadcastChannel" in window and fall back to the storage event.',
      'Elect a single writer with the Web Locks API so only the leader persists state.',
      'Show a message arriving in an iframe and in a web worker on the same channel.',
      'Show a tab frozen in the back/forward cache missing a message, and how you recover.',
    ],
    starter: `// favourites-sync.service.ts
@Injectable({ providedIn: 'root' })
export class FavouritesSyncService implements OnDestroy {
  private readonly channel =
    typeof BroadcastChannel !== 'undefined'
      ? new BroadcastChannel('pokemon-favourites')
      : null;

  private favourites = signal<string[]>([]);

  readonly favouriteIds = this.favourites.asReadonly();

  constructor() {
    const saved = localStorage.getItem('pokemon-favourites');
    if (saved) this.favourites.set(JSON.parse(saved));

    this.channel?.addEventListener('message', event => {
      if (event.data?.type !== 'favourites') return;
      this.applyRemoteState(event.data.ids);
    });
  }

  setFavourites(ids: string[]) {
    this.favourites.set(ids);
    localStorage.setItem('pokemon-favourites', JSON.stringify(ids));
    this.channel?.postMessage({ type: 'favourites', ids });
  }

  private applyRemoteState(ids: string[]) {
    this.favourites.set(ids);
    localStorage.setItem('pokemon-favourites', JSON.stringify(ids));
    // Do not broadcast received messages again.
  }

  ngOnDestroy() {
    this.channel?.close();
  }
}

// Production code should also validate incoming message data
// and handle storage/JSON errors. This service is a learning starter.`,
    covers: ['js-25'],
  },
  {
    id: 'js-polyfill-map',
    category: 'javascript',
    title: 'Implement map, filter, reduce and bind',
    summary:
      'Rebuild common JavaScript methods with basic validation, error handling and practical test cases.',
    durationMinutes: 45,
    prompt:
      'Use your Angular Pokédex project as a testing environment. Implement simplified versions of map, filter, reduce and bind as standalone utility functions. Include input validation, meaningful error handling and basic edge cases. Do not modify native JavaScript prototypes.',
    endpoints: [{ path: '/pokemon?limit=151', note: 'Use Pokémon data for array transformations' }],
    steps: [
      {
        title: 'Implement map()',
        task: `Create myMap(array, callback). Validate that the input is an array and the callback is a function. Return a new array containing the callback results. Handle empty arrays and callback errors gracefully. Test with Pokémon names and IDs.`,
        learn: 'Array transformation, callbacks, validation and error propagation.',
      },
      {
        title: 'Implement filter()',
        task: `Create myFilter(array, callback). Validate the inputs, return a new array containing matching elements, and preserve the original array. Test filtering Pokémon by type, name and ID. Check what happens when the callback throws an error.`,
        learn: 'Conditional filtering and callback execution.',
      },
      {
        title: 'Implement reduce()',
        task: `Create myReduce(array, callback, initialValue). Validate the array and callback. Require an initial value in your simplified implementation. Accumulate a result and handle empty arrays. Use it to count Pokémon by type and calculate totals.`,
        learn: 'Accumulation, initial values and error handling.',
      },
      {
        title: 'Implement bind()',
        task: `Create myBind(fn, context). Validate that fn is a function and context is an object or function. Return a new function that invokes the original function with the supplied context. Support passing additional arguments when the returned function is called. Test using a Pokémon object and a method that accesses its properties.`,
        learn: 'The this keyword, closures, function context and arguments.',
      },
      {
        title: 'Test edge cases',
        task: `Test all implementations with empty arrays, invalid inputs, missing callbacks and callbacks that throw errors. Verify that the original arrays remain unchanged. Compare your implementations with the native JavaScript methods and understand the differences.`,
        learn: 'Defensive programming, error propagation and native JavaScript behaviour.',
      },
      {
        title: 'Quick JS gotchas and recursion practice',
        task: `Log typeof null and typeof NaN and explain the historic bug and NaN being a number (use Number.isNaN). Then implement a small recursive function (factorial, flatten a nested array, or a tree walk) with a clear base case and show what happens when the base case is missing (stack overflow).`,
        learn: 'typeof null/NaN and recursion basics',
      },
    ],
    stretch: [
      'Implement forEach() with input validation.',
      'Implement find() and some() using loops.',
      'Extend myReduce() to support an optional initial value.',
      'Investigate how native bind() behaves when used with the new keyword.',
    ],
    starter: `// myMap
function myMap(array, callback) {
  if (!Array.isArray(array)) {
    throw new TypeError('Expected an array');
  }

  if (typeof callback !== 'function') {
    throw new TypeError('Callback must be a function');
  }

  const result = [];

  for (let i = 0; i < array.length; i++) {
    result.push(callback(array[i], i, array));
  }

  return result;
}

// myFilter
function myFilter(array, callback) {
  if (!Array.isArray(array)) {
    throw new TypeError('Expected an array');
  }

  if (typeof callback !== 'function') {
    throw new TypeError('Callback must be a function');
  }

  const result = [];

  for (let i = 0; i < array.length; i++) {
    if (callback(array[i], i, array)) {
      result.push(array[i]);
    }
  }

  return result;
}

// myReduce
function myReduce(array, callback, initialValue) {
  if (!Array.isArray(array)) {
    throw new TypeError('Expected an array');
  }

  if (typeof callback !== 'function') {
    throw new TypeError('Callback must be a function');
  }

  if (arguments.length < 3) {
    throw new Error('An initial value is required');
  }

  let accumulator = initialValue;

  for (let i = 0; i < array.length; i++) {
    accumulator = callback(accumulator, array[i], i, array);
  }

  return accumulator;
}

// myBind
function myBind(fn, context, ...presetArgs) {
  if (typeof fn !== 'function') {
    throw new TypeError('Expected a function');
  }

  return function (...args) {
    return fn.apply(context, [...presetArgs, ...args]);
  };
}

// TODO:
// 1. Implement myBind tests.
// 2. Test invalid inputs.
// 3. Test callbacks that throw errors.
// 4. Compare results with native methods.`,
    covers: ['js-26', 'js-9', 'js-14', 'js-28', 'js-30', 'js-41', 'js-45', 'js-47', 'js-48'],
  },
  {
    id: 'js-counter-debounce-throttle',
    category: 'javascript',
    title: 'Plain-JS counter button, then debounce and throttle it',
    summary:
      'Build a tiny counter with no framework, then tame rapid clicks with hand-written debounce and throttle.',
    durationMinutes: 30,
    prompt:
      'In a scratch index.html + script.js (or a small Angular component that only uses native DOM APIs), build a counter with increment, decrement and reset buttons, a minimum of 0 and a maximum of 10. Then write plain-JavaScript debounce() and throttle() helpers yourself (no RxJS, no lodash) and use each on a separate control to feel the difference.',
    endpoints: [
      {
        path: '/pokemon?limit=1',
        note: 'Optional: show the fetched Pokémon name next to the count',
      },
    ],
    steps: [
      {
        title: 'One source of truth',
        task: `Keep count in a single variable and write one render() function that sets the output text and disables the minus button at 0 and the plus button at 10. Every handler goes through setCount(next), which clamps to [min, max]. Do not update the label directly inside a click handler. Check the full answer in js-44 if you get stuck.`,
        learn: 'Building a counter with plain JavaScript',
      },
      {
        title: 'Hide the state in a closure',
        task: `Wrap the counter in createCounter({ min, max }) so count is private and only { value, destroy } is returned. Register listeners with addEventListener and remove those exact references in destroy(). Confirm that nothing outside the factory can assign to count.`,
        learn: 'Closures for private state and cleanup',
      },
      {
        title: 'Debounce a rapid action',
        task: `Write debounce(fn, wait) with a timer held in a closure and cancel()/flush() methods. Attach it to a "Sync to server" button or to a text input that filters Pokémon names from the optional endpoint. Click or type quickly: expect exactly one call, wait ms after the last event. Verify the timer is cleared on teardown.`,
        learn: 'Debouncing in plain JavaScript',
      },
      {
        title: 'Throttle a continuous action',
        task: `Write throttle(fn, wait) that runs at most once per wait ms and optionally schedules a trailing call. Attach it to repeated + clicks or a mousemove readout of the pointer position. Compare the log with the debounced control during the same burst of events: throttle emits during the burst, debounce only after it stops.`,
        learn: 'Throttling in plain JavaScript, and how it differs from debounce',
      },
      {
        title: 'Validate the optional API payload',
        task: `If you fetch Pokémon data to display beside the count, guard the response with Array.isArray(data.results) before looping, and log typeof data.results to see why typeof alone cannot distinguish an array from an object. Handle null and a failed request without breaking the counter.`,
        learn: 'Array.isArray vs typeof',
      },
    ],
    stretch: [
      'Add a leading option to debounce so the first click responds immediately.',
      'Persist the count to localStorage and restore it on reload.',
      'Replace both helpers with RxJS debounceTime and throttleTime and compare the code.',
    ],
    starter: `// index.html: <button id="dec">-</button> <output id="value">0</output>
//             <button id="inc">+</button> <button id="reset">Reset</button>

function createCounter({ min = 0, max = 10 } = {}) {
  let count = 0;
  const output = document.querySelector('#value');
  const inc = document.querySelector('#inc');
  const dec = document.querySelector('#dec');

  function render() {
    output.textContent = String(count);
    dec.disabled = count <= min;
    inc.disabled = count >= max;
  }

  function setCount(next) {
    // TODO: clamp to [min, max], then render()
  }

  // TODO: addEventListener for inc / dec / reset, and return destroy()

  render();
}

// TODO: write debounce(fn, wait) and throttle(fn, wait) with cancel()`,
    covers: ['js-44', 'js-42', 'js-43', 'js-3', 'js-48'],
  },
];
