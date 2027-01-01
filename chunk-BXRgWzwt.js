import{Fn as oh,Vn as qD,gt as UE,nt as Rc,o as Ac,ot as SD,st as SP,v as Ev}from"./chunk-D7KOzRJ8.js";var p=[{id:`html-semantic-entry`,category:`html`,title:`Build a semantic Pokédex entry page`,summary:`Build a Pokémon detail page using semantic HTML and real PokéAPI data.`,durationMinutes:45,prompt:`
Build a Pok\xE9dex entry page for Pikachu inside the existing Angular application.

Fetch Pok\xE9mon data from the Pok\xE9API and display its sprite, Pok\xE9dex number, name, types, description, height, weight, abilities and base stats.

Use semantic HTML elements to structure the page. Avoid using div elements as generic replacements for semantic elements.

The page must be populated using API responses. Do not hardcode Pok\xE9mon information.
  `,endpoints:[{path:`/pokemon/pikachu`,note:`Main Pokémon data: name, ID, sprite, types, height, weight, abilities and base stats.`},{path:`/pokemon-species/pikachu`,note:`Species data: Pokédex description and generation.`}],steps:[{title:`Build the page structure`,task:`
Create the following page structure:

1. A header containing the application title "Pok\xE9dex".
2. A main element containing the Pok\xE9mon entry.
3. An article representing the complete Pikachu entry.
4. Inside the article, display:
   - Pok\xE9mon name and Pok\xE9dex number.
   - Pok\xE9mon sprite with a caption.
   - Pok\xE9dex description.
   - Pok\xE9mon types.
   - Physical attributes (height and weight).
   - Abilities.
   - Base stats.
5. A footer containing the text "Pok\xE9mon data provided by Pok\xE9API".

Use the appropriate semantic elements:
header, main, article, section, figure, figcaption and footer.

Use one h1 for the Pok\xE9mon name and h2 elements for the individual sections.
      `,learn:`Semantic HTML`},{title:`Display Pokémon information`,task:`
Fetch data from both API endpoints and display the following properties.

From /pokemon/pikachu:

- id: Display as the Pok\xE9dex number (#025).
- name: Display the Pok\xE9mon name.
- sprites.front_default: Display the front sprite.
- types[].type.name: Display all Pok\xE9mon types.
- height: Convert decimetres to metres (height / 10).
- weight: Convert hectograms to kilograms (weight / 10).
- abilities[].ability.name: Display ability names.
- abilities[].is_hidden: Identify hidden abilities.
- stats[].stat.name: Display stat names.
- stats[].base_stat: Display stat values.

From /pokemon-species/pikachu:

- flavor_text_entries: Find an English entry using language.name === 'en' and display its flavor_text.
- generation.name: Display the Pok\xE9mon's generation.

Use Angular template binding to render the data. Do not hardcode the values.
      `,learn:`Working with API responses and Angular data binding`}],stretch:[`Add Previous and Next buttons to navigate between Pokémon using their IDs. Fetch the new Pokémon data and update the existing page without reloading.`,`Display a loading message while the API requests are in progress. If either request fails, display an error message instead of a blank page.`],starter:`
<header>
  <h1>Pok\xE9dex</h1>
</header>

<main>
  <article>
    <header>
      <h2>Pikachu</h2>
      <span>#025</span>
    </header>

    <figure>
      <img src="..." alt="Pikachu front sprite" />
      <figcaption>Electric Mouse Pok\xE9mon</figcaption>
    </figure>

    <section>
      <h2>Pok\xE9dex Description</h2>
      <p><!-- Description --></p>
    </section>

    <section>
      <h2>Types</h2>
      <!-- Type labels -->
    </section>

    <section>
      <h2>Physical Attributes</h2>
      <!-- Height and weight -->
    </section>

    <section>
      <h2>Abilities</h2>
      <!-- Ability list -->
    </section>

    <section>
      <h2>Base Stats</h2>
      <!-- Stat values -->
    </section>

  </article>
</main>

<footer>
  <p>Pok\xE9mon data provided by Pok\xE9API.</p>
</footer>
  `,covers:[`html-1`]}];var u=[{id:`css-dex-layout`,category:`css`,title:`Grid for the dex, Flexbox for the toolbar`,summary:`Build a responsive Pokémon card grid and a filter toolbar using CSS Grid and Flexbox.`,durationMinutes:60,prompt:`Build two layouts on the Pokédex screen: a responsive grid displaying Pokémon cards and a toolbar containing Pokémon type filter chips and a search input. Use CSS Grid for the cards and Flexbox for the toolbar. The toolbar should have chips like All (20), Fire (12), Water (35), Grass (14) and Flying (8), with one chip visually selected at a time. Each type chip displays the total number of Pokémon belonging to that type, not the number of Pokémon currently displayed. Clicking a chip changes the selected state. Understand how Grid and Flexbox handle spacing, alignment and responsiveness.`,endpoints:[{path:`/pokemon?limit=20`,note:`Use the results array from the API response to render Pokémon names as individual cards inside the CSS Grid. The search input should filter these 20 Pokémon by name on the client side.`},{path:`/type/{type}`,note:`Use the pokemon array length from each type API response to display the total Pokémon count on the corresponding filter chip. For example, /type/fire gives the count for Fire, /type/water gives the count for Water and /type/grass gives the count for Grass. The count remains the same when a chip is selected. Only the selected chip styling changes.`}],steps:[{title:`Build a responsive Pokémon card grid`,task:`Fetch Pokémon using /pokemon?limit=20. Use the results array to render Pokémon names as individual cards inside a container. Set display: grid and use grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)) with gap: 12px. Resize the browser and verify that the number of columns changes automatically without writing media queries. Then try repeat(3, 1fr) and observe what happens on smaller screens.`,learn:`CSS Grid, repeat(), auto-fill, minmax() and responsive layouts`},{title:`Build the filter toolbar with Flexbox`,task:`Create a horizontal toolbar containing type filter chips and a search input. Include chips such as All (20), Fire (12), Water (35), Grass (14) and Flying (8). Fetch the type data using /type/{type} and use the length of its pokemon array to display the count on each corresponding chip. For All, display the total number of Pokémon returned by the list API (results.length). Maintain a selectedType signal so that only one chip appears selected at a time. Clicking another chip should update the selected styling without changing the counts. Set display: flex, flex-wrap: wrap, align-items: center and gap: 8px. Give the search input margin-left: auto so it moves to the right when space is available. Resize the browser and verify that the chips wrap onto another line instead of overflowing.`,learn:`Flexbox, flex-wrap, margin-left: auto, gap and selected states`},{title:`Understand the two alignment axes`,task:`On the toolbar, keep flex-direction: row. Change align-items between center, flex-start and stretch. Observe how the children move vertically. Then change justify-content between flex-start, center and space-between. Observe how the children move horizontally. Identify the main axis and cross axis for row and column directions.`,learn:`Main axis, cross axis, align-items and justify-content`},{title:`Use gap for consistent spacing`,task:`Use gap: 12px on the card grid and gap: 8px on the toolbar. Remove any margins previously added between individual cards or filter buttons. Then replace gap with row-gap and column-gap separately and observe how horizontal and vertical spacing can be controlled independently.`,learn:`CSS gap, row-gap and column-gap`}],stretch:[`Make the first Pokémon card span two columns using grid-column: span 2. Then make it span two rows using grid-row: span 2. Verify that the remaining cards reposition automatically.`,`Use grid-template-areas to create a layout with a header, filter toolbar and Pokémon grid. Change the layout at a mobile breakpoint using a media query without changing the HTML.`,`Use CSS Grid auto-fit instead of auto-fill. Compare the two behaviours when there are only two Pokémon cards in a wide container. Explain the difference.`],starter:`.dex {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.toolbar__search {
  margin-left: auto;
}`,covers:[`css-11`,`css-4`]}];var m=[{id:`js-memoised-fetcher`,category:`javascript`,title:`Build a memoised Pokémon fetcher in an Angular service`,summary:`Closures, hoisting and request deduplication, implemented with Angular HttpClient.`,durationMinutes:45,prompt:`Build a reusable Pokémon fetcher for your Angular Pokédex that does not request the same Pokémon repeatedly. Keep the cache private inside a closure, expose a small API through an Angular service, and make simultaneous requests for the same Pokémon share one HTTP request. Use HttpClient and Observables rather than calling fetch() directly from a component.`,endpoints:[{path:`/pokemon/{name or id}`,note:`The call being cached`}],steps:[{title:`Predict hoisting before you run anything`,task:`Before changing your Angular code, create three tiny JavaScript examples in a scratch TypeScript or JavaScript file: call a function declaration before it appears, call a var function expression before its assignment, and access a let variable before its declaration. Run each separately. Record what happens: the function declaration works, the var expression is undefined when called and causes a TypeError, and the let access throws a ReferenceError because it is in the temporal dead zone. Do not describe all three as TDZ errors.`,learn:`Hoisting, and how var, let and const differ`},{title:`Swap var for let/const and log every assignment`,task:`In the scratch examples, compare var, let and const. Then inspect your fetcher implementation and use const for references that are not reassigned and let only for values that are reassigned. Try reassigning a const and assigning to an undeclared variable in strict mode. Record the actual errors: reassigning a const throws a TypeError, while assigning an undeclared variable in strict mode throws a ReferenceError. Explain what strict mode changes.`,learn:`What does use strict do`},{title:`Let the closure hold the cache`,task:`Create a factory function called createPokemonFetcher(http) in a separate file. Declare a Map inside the factory and return a function that fetches a Pokémon through the injected HttpClient. The returned function should close over the Map, but it must not expose the Map itself. Use the factory from PokemonService or PokemonRegistryService. Add a clearCache() function to the returned API and prove that components can clear the cache without accessing its internal Map.`,learn:`What is a closure`},{title:`Deduplicate in-flight requests, not just results`,task:`First cache only completed responses and trigger two calls for the same Pokémon before either finishes. Observe that this can create duplicate requests. Change the cache to store the in-flight Observable and use shareReplay({ bufferSize: 1, refCount: false }) so both callers receive the same response. Add error handling that removes a failed request from the cache, allowing a later retry. Verify in the Network panel that three rapid calls for the same name result in one HTTP request.`,learn:`Closures used for private state and request dedupe`}],stretch:[`Add a TTL so a cached entry expires after 60s, and expose a hit/miss counter.`,`Evict the least recently used entry once the cache is over 20 items.`,`Expose cache hit, miss and in-flight request counts from the factory without exposing the private Map.`],starter:`// pokemon-fetcher.factory.ts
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
// Do not return the Map itself.`,covers:[`js-3`,`js-1`,`js-2`,`js-15`,`js-27`,`js-37`,`js-29`,`js-46`]},{id:`js-modules-lazy`,category:`javascript`,title:`Organise an Angular Pokédex into modules and lazy-loaded routes`,summary:`Separate responsibilities with Angular services and load the Pokémon detail feature on demand.`,durationMinutes:60,prompt:`Refactor the Pokédex so its code is organised by responsibility and the Pokémon detail feature is loaded only when the user navigates to it. Use Angular services and feature files for normal application structure, and use Angular Router lazy loading rather than manually importing and rendering DOM modules.`,endpoints:[{path:`/pokemon?limit=20`,note:`Loaded eagerly, needed for the grid`},{path:`/pokemon/{name}`,note:`Loaded lazily, needed by the detail view only`}],steps:[{title:`Split by responsibility, not by size`,task:`Separate API access, display formatting and UI rendering by responsibility. Keep HTTP calls in an injectable API service, put reusable pure formatting functions in a utility file, and keep rendering in Angular components and templates. Import only what each file needs. Confirm that the formatting utility accepts plain data and does not depend on HttpClient or a component.`,learn:`ES modules and named vs default exports`},{title:`Load the detail view lazily`,task:`Move the Pokémon detail page into a separate standalone component or feature route. Configure the Angular Router with loadComponent() or loadChildren() so the detail feature is loaded only when the user navigates to that route. Open the browser Network panel and inspect the JavaScript chunks before and after navigating to a detail page. Explain the difference between lazy loading a route and manually calling import() inside a click handler.`,learn:`Dynamic import() and code splitting at module level`},{title:`Let the module graph tell you the truth`,task:`Create a small experiment using top-level await in a native ES module and compare it with calling an async function later. Observe that importers wait for a module with top-level await to finish evaluating. Then explain why API requests are usually better initiated by Angular services or route resolvers rather than as top-level module side effects.`,learn:`Module evaluation order and top-level await`},{title:`Show why one thread is enough`,task:`Use forkJoin() or Promise.all() to request several Pokémon details concurrently and log the order in which requests start and responses arrive. Then run a deliberately blocking loop and observe how it delays rendering and promise callbacks. Explain that JavaScript runs application code on the main thread, while browser I/O can progress asynchronously.`,learn:`Why JavaScript is single-threaded yet concurrent`}],stretch:[`Handle a dynamic import that fails (offline) with a try/catch and a retry affordance.`,`Use an import map so the CDN base URL is not hardcoded in every file.`,`Show the same code as a CommonJS require and explain the interop difference.`],starter:`// app.routes.ts (standalone Angular routing)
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
// Angular Router loads the detail component chunk when the route is visited.`,covers:[`js-5`,`js-16`,`js-24`,`js-36`,`js-38`,`js-39`]},{id:`js-broadcast-channel`,category:`javascript`,title:`Synchronise Pokémon favourites across Angular tabs`,summary:`Use BroadcastChannel, an Angular service and lifecycle cleanup to share state between tabs.`,durationMinutes:45,prompt:`Build a favourites feature that stays in sync across multiple open tabs of your Angular Pokédex. Use BroadcastChannel for cross-tab messages and an injectable service to manage the channel. Persist the latest favourite IDs so a newly opened tab can restore the current state.`,endpoints:[{path:`/pokemon?limit=20`,note:`The list whose favourites you sync`},{path:`/pokemon/{name}`,note:`The detail a tab opens from a synced selection`}],steps:[{title:`Open two tabs and prove the message travels`,task:`Create an injectable FavouritesSyncService that opens a BroadcastChannel named "pokemon-favourites". Open the application in two browser tabs and send a test message from one tab. Confirm that the other tab receives it and that the sending tab does not receive its own message. Explain that BroadcastChannel delivers messages to other eligible contexts on the same origin.`,learn:`What is the BroadcastChannel API`},{title:`Structured clone, not JSON`,task:`Send a Set of favourite IDs and a Date through postMessage(), then inspect the received values. Try sending a function and a DOM node and observe the DataCloneError. Send a class instance and inspect whether its prototype and methods are preserved; structured cloning does not preserve custom prototype chains.`,learn:`Structured clone limits`},{title:`Sync a real interaction`,task:`Connect the service to a real favourite action. When a user favourites a Pokémon, update the local state and broadcast a message containing the new full list of favourite IDs or an explicit "set" operation. When another tab receives the message, update its state without broadcasting the same change again. Test two tabs changing different favourites and decide how your service handles simultaneous updates.`,learn:`Idempotent messages and one source of truth`},{title:`Handle the tab that opens late`,task:`Open a third tab after changing favourites in the first two. Confirm that it does not receive earlier BroadcastChannel messages because the channel does not replay history. Restore the initial state from localStorage when the service starts, and persist each update. Optionally add a "hello" message so existing tabs can respond with their latest state. Compare this handshake with simply reading localStorage on startup.`,learn:`No replay: pairing the channel with persistent state`},{title:`Clean up and compare the alternatives`,task:`Close the BroadcastChannel when the service or owning component is destroyed, using ngOnDestroy or DestroyRef as appropriate. If you register native event listeners, remove them during cleanup. Compare BroadcastChannel with the window storage event and window.postMessage(), and describe when each is appropriate. Handle browsers where BroadcastChannel is unavailable.`,learn:`Channel lifecycle and the alternatives`}],stretch:[`Feature-detect "BroadcastChannel" in window and fall back to the storage event.`,`Elect a single writer with the Web Locks API so only the leader persists state.`,`Show a message arriving in an iframe and in a web worker on the same channel.`,`Show a tab frozen in the back/forward cache missing a message, and how you recover.`],starter:`// favourites-sync.service.ts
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
// and handle storage/JSON errors. This service is a learning starter.`,covers:[`js-25`]},{id:`js-polyfill-map`,category:`javascript`,title:`Implement map, filter, reduce and bind`,summary:`Rebuild common JavaScript methods with basic validation, error handling and practical test cases.`,durationMinutes:45,prompt:`Use your Angular Pokédex project as a testing environment. Implement simplified versions of map, filter, reduce and bind as standalone utility functions. Include input validation, meaningful error handling and basic edge cases. Do not modify native JavaScript prototypes.`,endpoints:[{path:`/pokemon?limit=151`,note:`Use Pokémon data for array transformations`}],steps:[{title:`Implement map()`,task:`Create myMap(array, callback). Validate that the input is an array and the callback is a function. Return a new array containing the callback results. Handle empty arrays and callback errors gracefully. Test with Pokémon names and IDs.`,learn:`Array transformation, callbacks, validation and error propagation.`},{title:`Implement filter()`,task:`Create myFilter(array, callback). Validate the inputs, return a new array containing matching elements, and preserve the original array. Test filtering Pokémon by type, name and ID. Check what happens when the callback throws an error.`,learn:`Conditional filtering and callback execution.`},{title:`Implement reduce()`,task:`Create myReduce(array, callback, initialValue). Validate the array and callback. Require an initial value in your simplified implementation. Accumulate a result and handle empty arrays. Use it to count Pokémon by type and calculate totals.`,learn:`Accumulation, initial values and error handling.`},{title:`Implement bind()`,task:`Create myBind(fn, context). Validate that fn is a function and context is an object or function. Return a new function that invokes the original function with the supplied context. Support passing additional arguments when the returned function is called. Test using a Pokémon object and a method that accesses its properties.`,learn:`The this keyword, closures, function context and arguments.`},{title:`Test edge cases`,task:`Test all implementations with empty arrays, invalid inputs, missing callbacks and callbacks that throw errors. Verify that the original arrays remain unchanged. Compare your implementations with the native JavaScript methods and understand the differences.`,learn:`Defensive programming, error propagation and native JavaScript behaviour.`},{title:`Quick JS gotchas and recursion practice`,task:`Log typeof null and typeof NaN and explain the historic bug and NaN being a number (use Number.isNaN). Then implement a small recursive function (factorial, flatten a nested array, or a tree walk) with a clear base case and show what happens when the base case is missing (stack overflow).`,learn:`typeof null/NaN and recursion basics`}],stretch:[`Implement forEach() with input validation.`,`Implement find() and some() using loops.`,`Extend myReduce() to support an optional initial value.`,`Investigate how native bind() behaves when used with the new keyword.`],starter:`// myMap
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
// 4. Compare results with native methods.`,covers:[`js-26`,`js-9`,`js-14`,`js-28`,`js-30`,`js-41`,`js-45`,`js-47`,`js-48`]},{id:`js-counter-debounce-throttle`,category:`javascript`,title:`Plain-JS counter button, then debounce and throttle it`,summary:`Build a tiny counter with no framework, then tame rapid clicks with hand-written debounce and throttle.`,durationMinutes:30,prompt:`In a scratch index.html + script.js (or a small Angular component that only uses native DOM APIs), build a counter with increment, decrement and reset buttons, a minimum of 0 and a maximum of 10. Then write plain-JavaScript debounce() and throttle() helpers yourself (no RxJS, no lodash) and use each on a separate control to feel the difference.`,endpoints:[{path:`/pokemon?limit=1`,note:`Optional: show the fetched Pokémon name next to the count`}],steps:[{title:`One source of truth`,task:`Keep count in a single variable and write one render() function that sets the output text and disables the minus button at 0 and the plus button at 10. Every handler goes through setCount(next), which clamps to [min, max]. Do not update the label directly inside a click handler. Check the full answer in js-44 if you get stuck.`,learn:`Building a counter with plain JavaScript`},{title:`Hide the state in a closure`,task:`Wrap the counter in createCounter({ min, max }) so count is private and only { value, destroy } is returned. Register listeners with addEventListener and remove those exact references in destroy(). Confirm that nothing outside the factory can assign to count.`,learn:`Closures for private state and cleanup`},{title:`Debounce a rapid action`,task:`Write debounce(fn, wait) with a timer held in a closure and cancel()/flush() methods. Attach it to a "Sync to server" button or to a text input that filters Pokémon names from the optional endpoint. Click or type quickly: expect exactly one call, wait ms after the last event. Verify the timer is cleared on teardown.`,learn:`Debouncing in plain JavaScript`},{title:`Throttle a continuous action`,task:`Write throttle(fn, wait) that runs at most once per wait ms and optionally schedules a trailing call. Attach it to repeated + clicks or a mousemove readout of the pointer position. Compare the log with the debounced control during the same burst of events: throttle emits during the burst, debounce only after it stops.`,learn:`Throttling in plain JavaScript, and how it differs from debounce`},{title:`Validate the optional API payload`,task:`If you fetch Pokémon data to display beside the count, guard the response with Array.isArray(data.results) before looping, and log typeof data.results to see why typeof alone cannot distinguish an array from an object. Handle null and a failed request without breaking the counter.`,learn:`Array.isArray vs typeof`}],stretch:[`Add a leading option to debounce so the first click responds immediately.`,`Persist the count to localStorage and restore it on reload.`,`Replace both helpers with RxJS debounceTime and throttleTime and compare the code.`],starter:`// index.html: <button id="dec">-</button> <output id="value">0</output>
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

// TODO: write debounce(fn, wait) and throttle(fn, wait) with cancel()`,covers:[`js-44`,`js-42`,`js-43`,`js-3`,`js-48`]}];var g=[{id:`css-theme-tokens-angular`,category:`angular`,title:`Build a Light and Dark Theme System in Angular`,summary:`Learn CSS custom properties, Angular signals, component styling, specificity and cascade layers by building a complete theme system.`,durationMinutes:60,prompt:`Build a light and dark theme system for the Angular Pokédex application. The user should be able to switch themes using a button. All colours, shadows, borders and border radii must be controlled through CSS custom properties. Angular signals should manage the selected theme, and CSS should handle the actual appearance changes. The theme must apply consistently across all components without duplicating styles or using !important.`,endpoints:[{path:`/type/{type}`,note:`Use the selected type as a theme key; colours are local CSS tokens.`}],steps:[{title:`Create a central place for theme variables`,task:`Open src/styles.scss, which contains the global styles for your Angular application. Inside :root, define CSS custom properties for the following: --surface, --text-color, --accent-color, --border-color, --card-radius and --card-shadow. Give each variable a light-theme value. Next, open the SCSS file of an existing component, such as your Pokémon card, and replace its hardcoded background and text colours with var(--surface) and var(--text-color). Do the same for its border, radius and shadow. Finally, change the value of --surface in styles.scss and verify that the card updates without modifying its component stylesheet.`,learn:`What are CSS custom properties? What does var() do? Why should shared design tokens be declared globally rather than separately in every component?`},{title:`Add a dark theme using CSS attributes`,task:`In src/styles.scss, create a [data-theme="dark"] selector. Inside it, redefine the same custom properties you created in :root, but give them dark-theme values. Do not create new component selectors or duplicate your existing card styles. For example, change --surface from white to a dark colour and --text-color from dark to white. Manually add data-theme="dark" to your applications root container in app.component.html and verify that the existing components automatically adopt the dark theme. Remove the attribute and verify that the light theme returns.`,learn:`How do CSS custom properties inherit? How does an attribute selector work? Why can the same component stylesheet support multiple themes without duplicating CSS rules?`},{title:`Connect the theme to Angular signals`,task:`Open app.component.ts and create a signal named theme with an initial value of light. Create a toggleTheme() method that switches the signal between light and dark. In app.component.html, bind the root container attribute using [attr.data-theme]="theme()". Add a button with (click)="toggleTheme()". Click the button and verify that the data-theme attribute changes in the browser Elements panel and that the entire application switches themes. Make sure the button remains visible and usable in both themes.`,learn:`How do Angular signals work? What is the difference between [attr.data-theme] and [data-theme]? How does Angular event binding work?`},{title:`Make theme variables available to every component`,task:`Open the SCSS files of at least two different components, such as the Pokémon card and Pokémon details components. Use the global variables you created earlier for their backgrounds, text, borders and shadows. Do not redeclare these variables inside either component. Inspect the rendered elements in browser DevTools and understand how Angulars default ViewEncapsulation.Emulated scopes component styles while still allowing inherited CSS custom properties to reach child elements. As a test, change a global token and verify that both components update.`,learn:`What is ViewEncapsulation.Emulated? How does Angular scope component styles? Why can global CSS custom properties be consumed inside component stylesheets?`},{title:`Understand CSS specificity and fix conflicting styles`,task:`In your global styles.scss, create a .type-chip rule that sets the chip background to red. Then create another rule using #pokemon-details .type-chip that sets the background to blue. Add a chip inside an element with the ID pokemon-details and observe which colour wins. Open browser DevTools, inspect the chip and identify the winning declaration in the Styles panel. Now replace #pokemon-details with a class selector and experiment with the order of the rules. Your goal is to understand why the ID selector wins and why avoiding unnecessary IDs makes styles easier to override. Do not solve the conflict using !important.`,learn:`How is CSS specificity calculated? What happens when two selectors have different specificity? What happens when they have equal specificity? Why are classes generally better than IDs for styling?`},{title:`Organise styles using CSS cascade layers`,task:`In src/styles.scss, declare the following layers in this exact order: @layer base, components, utilities. Move your basic application styles into base, reusable component styles into components, and helper classes into utilities. Now create the same .type-chip selector in both base and utilities, but give each a different background colour. Verify that the utilities declaration wins. Next, increase the specificity of the selector in base and verify that the normal declaration in utilities still wins. This demonstrates that normal declarations in later layers take precedence over earlier layers, even when the earlier selector has higher specificity.`,learn:`What are CSS cascade layers? How do layers affect specificity? How does the order of layers differ from the order of selectors?`}],stretch:[`Use prefers-color-scheme to detect whether the users operating system prefers light or dark mode. Apply that preference when the application first loads.`,`Persist the selected theme in localStorage so refreshing the browser does not reset the users choice.`,`Create a ThemeService using Angular signals. Move the theme signal and toggleTheme() method into the service, then inject it into AppComponent.`,`Add a --type-color CSS custom property and dynamically assign Pokémon type colours using Angular [style.--type-color] binding.`,`Use color-mix() to generate hover and border colours from existing theme tokens instead of defining additional hex values.`,`Use a CSS container query to change the card radius when a Pokémon card is displayed inside a narrow container.`],starter:`/* src/styles.scss */

:root {
  color-scheme: light;

  --surface: #ffffff;
  --text-color: #202020;
  --accent-color: #e53043;
  --border-color: #dddddd;

  --card-radius: 12px;
  --card-shadow: 0 2px 8px rgb(0 0 0 / 10%);
}

/* Add your dark theme here */

/* app.component.ts */

theme = signal<'light' | 'dark'>('light');

toggleTheme() {
  // Switch between light and dark
}

/* app.component.html */

<div [attr.data-theme]="theme()">
  <button (click)="toggleTheme()">
    Toggle theme
  </button>

  <router-outlet />
</div>

/* Example: pokemon-card.component.scss */

.card {
  background: var(--surface);
  color: var(--text-color);
  border: 1px solid var(--border-color);
  border-radius: var(--card-radius);
  box-shadow: var(--card-shadow);
}`,covers:[`css-7`,`css-6`,`css-12`,`signals-1`,`angular-2`,`angular-39`]},{id:`angular-content-projection`,category:`angular`,title:`Card shell with named projection slots`,summary:`One card layout, four call sites, no duplicated markup.`,durationMinutes:60,prompt:`Four places in the dex need a card: the grid, the search results, the "my favourites" list and the detail header. Build the shell once with content projection and let each caller decide what goes in.`,endpoints:[{path:`/pokemon?limit=20`,note:`Fills the grid call site`},{path:`/pokemon/{name}`,note:`Fills the detail call site`}],steps:[{title:`The naive version`,task:`Copy your existing card markup into the four call sites, then add one field (a "favourite" toggle) to all four and count the edits. That duplication is the argument for projection.`,learn:`Why projection exists`},{title:`One slot, then a named slot`,task:`Build <app-pokemon-card> with a single <ng-content> and pass the sprite, name and types in. Then convert it to named slots: <ng-content select="[card-media]">, <ng-content select="[card-body]"> and <ng-content select="[card-actions]">. Note that any markup that matches no selector is dropped, which is the single most common projection bug.`,learn:`What is content projection (ng-content)`},{title:`Project the same card four ways`,task:`Use the shell in the grid with the sprite projected, in the search results with a highlighted name, in favourites with a delete action in the footer slot, and in the detail header with no media at all. One component, four templates, zero conditionals inside the shell.`,learn:`Content projection`},{title:`Control where content lands`,task:`Add fallback markup directly inside the matching <ng-content> element (for example, a loading message inside <ng-content select="[card-loading]">). This fallback appears only when no matching content is projected. Separately, create an <ng-template> in the caller and render it with NgTemplateOutlet when you need a caller-controlled template; ng-template is not itself a projection slot. Use ngProjectAs on a projected element when it should match a slot selector without adding that selector attribute.`,learn:`ng-template slots, fallback content and ngProjectAs`},{title:`Be honest about the trade-off`,task:`Explain the real boundary: the caller owns the projected markup and can style it, but the shell cannot rearrange the caller’s internal markup. Use contentChild/contentChildren to query projected content and viewChild/viewChildren for elements declared in the shell’s own template. Decide whether the detail header has outgrown a shell with slots and should be its own component.`,learn:`When projection is the wrong abstraction`}],stretch:[`Project an <input> into a form-aware slot and wrap it with a label you do not own.`,`Compare ng-content projection with NgTemplateOutlet and template fragments; Angular content projection itself is still declared with ng-content.`,`Query projected content with contentChild() and read its value.`,`Make the shell a standalone component and import it four times.`],starter:`@Component({
  selector: 'app-pokemon-card',
  imports: [MatCard],
  template: \`
    <mat-card>
      <ng-content select="[card-media]" />

      <mat-card-content>
        <ng-content select="[card-body]" />

        <ng-content select="[card-loading]">
          <p>Loading\u2026</p> <!-- fallback: rendered when nothing is projected here -->
        </ng-content>
      </mat-card-content>

      <mat-card-actions>
        <ng-content select="[card-actions]" />
      </mat-card-actions>
    </mat-card>
  \`,
})
export class PokemonCard {}

// caller
<app-pokemon-card>
  <img card-media [src]="pokemon.sprites.front_default" [alt]="pokemon.name" />
  <h3 card-body>{{ pokemon.name }}</h3>
  <button card-actions (click)="remove(pokemon)">Remove</button>
</app-pokemon-card>`,covers:[`angular-21`,`angular-2`,`angular-1`,`angular-57`,`angular-58`]},{id:`angular-signal-paginator`,category:`angular`,title:`Reusable pagination component`,summary:`Extract pagination into a reusable component that any list can use.`,durationMinutes:90,prompt:`Paginate the PokéAPI list, then extract the pagination controls into an <app-paginator> component. The paginator manages its own current page, while the parent manages API requests and data. No page index state or pagination controls should live inside the list component.`,endpoints:[{path:`/pokemon?limit=&offset=`,note:`The parent calculates limit from pageSize and offset from the current page. Both are passed as query parameters to the API.`},{path:`/pokemon/{name}`,note:`Optional detail fetch when a Pokémon is selected.`}],steps:[{title:`Define the reusable paginator component`,task:`Create an <app-paginator> component with a clear parent-child communication contract.

INPUTS (Parent \u2192 Paginator):
- totalItems: input.required<number>() \u2014 total number of records available. The parent must provide this value using the API response count property.
- pageSize: input(20) \u2014 number of records displayed per page. This input is optional and defaults to 20 when the parent does not provide it.

OUTPUTS (Paginator \u2192 Parent):
- pageChange: output<number>() \u2014 emits the newly selected page number whenever the user navigates.

INTERNAL STATE (Paginator only):
- page: linkedSignal \u2014 tracks the current page and resets to 1 whenever pageSize changes.
- totalPages: computed \u2014 calculates the total number of pages using totalItems and pageSize.
- pageNumbers: computed \u2014 generates the page-number buttons.

Implement Previous, numbered page buttons, and Next controls. The parent must not maintain a separate current-page signal. The paginator must not make API requests.`,learn:`Angular component communication, required inputs, default inputs, outputs, and signal APIs.`},{title:`Manage page state using linkedSignal`,task:`Implement the current page using linkedSignal, with pageSize as its source and 1 as its initial/reset value.

Whenever the parent changes pageSize, the paginator must automatically reset its current page to 1.

Implement a setPage() method that:
1. Accepts the requested page number.
2. Clamps it between 1 and totalPages.
3. Updates the internal page signal.
4. Emits the selected page through pageChange.

Do not emit pageChange if the selected page has not changed.

IMPORTANT: linkedSignal is writable, but it does not automatically emit an output. You must explicitly emit pageChange when the user navigates. Do not create a second page signal in the parent just to track the same state.

Explain why linkedSignal is more appropriate than an effect for resetting derived state.`,learn:`linkedSignal, writable derived state, state ownership, and avoiding unnecessary effects.`},{title:`Connect limit and offset to the PokéAPI`,task:`Implement API pagination in the parent list component. The parent is responsible for constructing the API request using the page information received from the paginator.

FIRST: Understand the API response.

The initial request to /pokemon returns an object containing:
- count: total number of Pok\xE9mon available.
- results: Pok\xE9mon returned for the current page.
- next: URL for the next page, if available.
- previous: URL for the previous page, if available.

Use count as the totalItems input for the paginator. Do not use results.length because it only represents the records on the current page.

SECOND: Connect the parent to the paginator.

- Pass the API count property into [totalItems].
- Pass a page size of 20 into [pageSize], or omit it to use the default.
- Listen to (pageChange) to receive the selected page number.

THIRD: Calculate the API query parameters.

Use these formulas in the parent:

limit = pageSize
offset = (currentPage - 1) * pageSize

The limit determines how many Pok\xE9mon the API returns per request. The offset determines how many records to skip before returning results.

For pageSize = 20, the requests should be:

Page 1 \u2192 limit=20, offset=0
Page 2 \u2192 limit=20, offset=20
Page 3 \u2192 limit=20, offset=40
Page 4 \u2192 limit=20, offset=60

For example, selecting page 3 should produce:
GET /pokemon?limit=20&offset=40

FOURTH: Implement reactive API fetching.

1. Maintain the current API request parameters in the parent using signals. The parent does not need to maintain the paginator current-page state; it only needs the latest request parameters.
2. Use toObservable() to convert the changing request state into an Observable.
3. Use switchMap() to call HttpClient whenever the request parameters change.
4. Convert the resulting Observable back into a signal using toSignal(), or bind it with the async pipe.
5. When pageChange emits a new page, update the request parameters with the new limit and calculated offset.
6. When pageSize changes, reset the request to page 1 with offset 0 and the new limit.

IMPORTANT:
- The paginator never calls the API.
- The parent never duplicates the paginator current-page signal.
- limit comes from pageSize.
- offset comes from (currentPage - 1) * pageSize.
- Use switchMap so outdated requests are cancelled when the user changes pages quickly.
- Do not call .pipe() directly on a signal or use an effect just to fetch data.

FINALLY: Log the limit and offset for three different page changes and verify that the API returns the expected records.`,learn:`PokéAPI pagination, limit and offset, reactive request state, toObservable, switchMap, toSignal, and async pipe.`},{title:`Verify component reusability`,task:`Test the paginator independently from the Pok\xE9dex list.

1. Use the same <app-paginator> with a different list of data.
2. Pass a different totalItems value.
3. Pass a different pageSize value, such as 10.
4. Verify that the page count updates automatically.
5. Verify that changing pageSize resets the current page to 1.
6. Verify that the parent receives pageChange whenever the user navigates.

The paginator must work without knowing anything about Pok\xE9mon or Pok\xE9API.`,learn:`Reusable component design, separation of concerns, and testing component contracts.`}],stretch:[`Add a jump-to-page input that clamps values between 1 and totalPages.`,`Implement ellipsis logic so 200 pages render as 1 ... 24 25 26 ... 200.`,`Disable or hide navigation edges instead of rendering dead buttons.`,`Add keyboard support: Home, End, PageUp, PageDown.`,`Allow the parent to configure pageSize options such as 10, 20, 50, and 100.`],starter:`@Component({
  selector: 'app-paginator',
  template: \`
    <button
      [disabled]="page() === 1"
      (click)="setPage(page() - 1)">
      Previous
    </button>

    @for (p of pageNumbers(); track p) {
      <button
        [attr.aria-current]="p === page() ? 'page' : null"
        (click)="setPage(p)">
        {{ p }}
      </button>
    } @empty {
      <span>No results</span>
    }

    <button
      [disabled]="page() === totalPages()"
      (click)="setPage(page() + 1)">
      Next
    </button>
  \`,
})
export class Paginator {
  // INPUTS: Parent \u2192 Paginator
  readonly totalItems = input.required<number>();
  readonly pageSize = input(20);

  // OUTPUT: Paginator \u2192 Parent
  readonly pageChange = output<number>();

  // INTERNAL STATE
  readonly page = linkedSignal({
    source: this.pageSize,
    computation: () => 1,
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalItems() / this.pageSize())),
  );

  readonly pageNumbers = computed(() =>
    Array.from(
      { length: this.totalPages() },
      (_, index) => index + 1,
    ),
  );

  setPage(nextPage: number): void {
    const clamped = Math.min(
      this.totalPages(),
      Math.max(1, nextPage),
    );

    if (clamped === this.page()) return;

    this.page.set(clamped);
    this.pageChange.emit(clamped);
  }
}

// COMPONENT CONTRACT:
//
// Parent \u2192 Paginator:
//   [totalItems]="totalItems()"
//   [pageSize]="20"
//
// Paginator \u2192 Parent:
//   (pageChange)="onPageChange($event)"
//
// API REQUEST (Parent):
//   limit = pageSize
//   offset = (currentPage - 1) * pageSize
//
// Example:
//   Page 1 \u2192 /pokemon?limit=20&offset=0
//   Page 2 \u2192 /pokemon?limit=20&offset=20
//   Page 3 \u2192 /pokemon?limit=20&offset=40
//
// The paginator owns its page state.
// The parent owns the API request state.
// The paginator never calls the API.`,covers:[`angular-5`,`angular-16`,`angular-17`,`angular-1`,`signals-1`,`signals-8`,`angular-36`,`angular-40`,`angular-54`]},{id:`angular-custom-input`,category:`angular`,title:`Custom input that works inside a parent form`,summary:`Connect a child input component to a parent form with ControlValueAccessor.`,durationMinutes:30,prompt:`Create NameInputComponent containing a single text input. In a parent component,
create form = new FormGroup({ name: new FormControl('') }), use
<app-name-input formControlName="name" /> inside <form [formGroup]="form">,
and show {{ form.value.name }} below it.`,endpoints:[{path:`/pokemon/{name}`,note:`Optional data source if you want to bind a real Pokémon name`}],steps:[{title:`Build the child and register it`,task:`Add a plain value property and bind it to the input with [value]. Implement ControlValueAccessor (the methods can be empty for now) and provide NG_VALUE_ACCESSOR with forwardRef. Import ReactiveFormsModule in the parent. Expected: the form renders with no "No value accessor" error.`,learn:`NG_VALUE_ACCESSOR tells Angular that this component can act as a form control`},{title:`Parent to child: writeValue`,task:`In writeValue, assign the incoming value to this.value, using an empty string for null. Add a parent button that calls form.controls.name.setValue("Asha"). Expected: the child input shows Asha.`,learn:`Angular calls writeValue for the initial value and for setValue, patchValue and reset`},{title:`Child to parent: registerOnChange`,task:`Angular passes you a function in registerOnChange. Save it as this.onChange. On every input event, update this.value and call this.onChange(newValue). Expected: form.value.name updates as you type.`,learn:`Calling the saved function is how the child value reaches the parent form`},{title:`Touched state: registerOnTouched`,task:`Save the function as this.onTouched and call it when the input loses focus. Show form.controls.name.touched in the parent. Expected: false at first, true after you focus and leave the input.`,learn:`Forms use touched to decide when to show validation errors`},{title:`Disabled state: setDisabledState`,task:`Add a parent button that toggles form.controls.name.disable() and enable(). Store isDisabled in the child and bind it with [disabled].`,learn:`The parent form controls whether the child can be edited`}],stretch:[`Add Validators.required in the parent and show an error once the control is touched.`],starter:`@Component({
  selector: 'app-name-input',
  template: \`
    <input
      #box
      type="text"
      [value]="value"
      [disabled]="disabled"
      (input)="handleInput(box.value)"
      (blur)="handleBlur()"
    />
  \`,
  // TODO: provide NG_VALUE_ACCESSOR
})
export class NameInputComponent implements ControlValueAccessor {
  value = '';
  disabled = false;

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  handleInput(value: string): void {
    // TODO: store the value and tell the form
  }

  handleBlur(): void {
    // TODO: mark as touched
  }

  writeValue(value: string | null): void {}
  registerOnChange(fn: (value: string) => void): void {}
  registerOnTouched(fn: () => void): void {}
  setDisabledState(isDisabled: boolean): void {}
}`,covers:[`angular-5`,`angular-2`,`angular-12`,`angular-22`]},{id:`angular-todo-app`,category:`angular`,title:`Pokémon to-do list with filters and persistence`,summary:`Full CRUD on a signal array, derived filters, and a child component with clean IO.`,durationMinutes:120,prompt:`Add, toggle, delete and edit a "catch list", filter it by All/Active/Completed, show a count of remaining items, and persist to localStorage. Everything in one feature folder.`,endpoints:[{path:`/pokemon?limit=151`,note:`The picker you add items from`},{path:`/pokemon/{name}`,note:`Details for the item being added`}],steps:[{title:`State and immutable updates`,task:`Keep todos in a single signal<Todo[]>() and update it with update() instead of mutating the array. Add, toggle, delete and edit all go through it. Confirm the array reference changes on every update - that is what makes OnPush and computed see the change.`,learn:`What is a component in Angular, and data binding`},{title:`Derived state, never stored state`,task:`Use computed for the filtered list (All/Active/Completed) and for the remaining count. Do not keep filteredTodos as a signal you update in three places: the filter signal is the only input, and the two computeds are derived from it.`,learn:`Change detection and computed state`},{title:`Persistence as a side effect`,task:`Read the stored list before the first save effect can run, validate the parsed data, and then persist changes with effect(). Guard browser-only APIs with isPlatformBrowser (or inject DOCUMENT and check the platform) so the feature also works during server-side rendering. Test a missing key and malformed JSON.`,learn:`Signals, computed and effect`},{title:`Child component with honest IO`,task:`Build a TodoItem child with input.required<Todo>() and output() for toggle / delete. Keep it presentational: it receives a Todo through input.required<Todo>() and emits typed outputs for toggle/delete. The parent or store owns the state update; do not rely on DOM event bubbling to communicate between Angular components.`,learn:`Component boundaries and unidirectional data flow`},{title:`Focus management`,task:`Inline edit with viewChild() to focus the input when editing starts and to return focus to the row when it saves. Handle the case where the item is deleted while the input is focused.`,learn:`Template references, view queries and lifecycle`}],stretch:[`Clear completed with a single update and a confirmation.`,`Drag to reorder: hold the index in the update callback, do not track it in state.`,`Undo the last delete by keeping the removed todo and its index for 5 seconds.`,`Route to /todos so the list survives a refresh through the URL.`],starter:`interface Todo {
  id: string;
  name: string;
  done: boolean;
}

@Injectable({ providedIn: 'root' })
export class TodoStore {
  private readonly storageKey = 'catch-list';

  readonly todos = signal<Todo[]>([]);
  readonly filter = signal<'all' | 'active' | 'completed'>('all');

  readonly visible = computed(() => {
    const filter = this.filter();
    const todos = this.todos();
    if (filter === 'active') return todos.filter((todo) => !todo.done);
    if (filter === 'completed') return todos.filter((todo) => todo.done);
    return todos;
  });

  readonly remaining = computed(() => this.todos().filter((todo) => !todo.done).length);

  constructor() {
    // Browser-only example. In an SSR app, inject PLATFORM_ID and guard
    // localStorage access with isPlatformBrowser(platformId).
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) this.todos.set(parsed as Todo[]);
      }
    } catch {
      this.todos.set([]);
    }

    effect(() => {
      localStorage.setItem(this.storageKey, JSON.stringify(this.todos()));
    });
  }

  toggle(id: string): void {
    this.todos.update((todos) =>
      todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)),
    );
  }
}`,covers:[`angular-1`,`angular-2`,`angular-16`,`signals-3`,`signals-1`,`angular-70`,`angular-24`]},{id:`angular-filter-store`,category:`angular`,title:`Sharing state between unrelated components`,summary:`Use an Angular service to keep a filter sidebar and results table in sync.`,durationMinutes:60,prompt:`Build a Pokémon listing page with two independent components: a filter sidebar and a results table. The sidebar allows users to select a Pokémon type, while the table displays Pokémon matching that type. Both components must stay in sync without communicating directly through @Input or @Output. Use an Angular service as the single source of truth.`,endpoints:[{path:`/pokemon?limit=&offset=`,note:`Fetch all Pokémon with pagination.`},{path:`/type/{type}`,note:`Fetch Pokémon belonging to a selected type.`}],steps:[{title:`Create the shared service`,task:`Create a DexFilterStore service. It should contain a writable signal representing the selected Pokémon type. Start with type: all. Both components must inject this service instead of maintaining their own copies of the selected type.`,learn:`Angular dependency injection and providedIn: root`},{title:`Connect the filter sidebar`,task:`Build a sidebar displaying Pokémon types. When a user selects a type, update the selected type signal in the service. The sidebar must not communicate directly with the results table.`,learn:`Writing to shared signals from components`},{title:`Connect the results table`,task:`The results table should read the selected type from the service and display the corresponding Pokémon. When the selected type changes, fetch the appropriate data. For type: all, use the /pokemon endpoint. For other types, use /type/{type}.`,learn:`Reading shared signals and reacting to state changes`},{title:`Handle loading and errors`,task:`Expose loading, results and error state through the service. Display a loading indicator while fetching data and an error message if the request fails. Selecting another type after an error should trigger a new request successfully.`,learn:`RxJS switchMap, catchError and request state management`}],stretch:[`Add pagination. Changing the selected type should reset the current page to the first page.`,`Use the URL query parameters to preserve the selected type after refreshing the page.`,`Add a footer component displaying the total number of Pokémon matching the selected type.`,`Prevent unnecessary API requests when switching back to a previously selected type.`],starter:`@Injectable({ providedIn: 'root' })
export class DexFilterStore {
  // Store the currently selected type.
  // Initially, no type filter is applied.

  // Store the Pok\xE9mon results.

  // Store loading and error state.

  // Provide a method to update the selected type.

  // Handle API requests here.
}

// FilterSidebarComponent
// - Displays available Pok\xE9mon types.
// - Updates the selected type through the service.

// ResultsTableComponent
// - Reads the selected type through the service.
// - Displays matching Pok\xE9mon.
// - Displays loading and error states.`,covers:[`angular-8`,`angular-4`,`angular-2`,`angular-71`,`angular-72`,`angular-73`]},{id:`angular-runtime-forms`,category:`angular`,title:`Generate the filter form from a JSON schema`,summary:`Forms built at runtime, shared across a stepper, plus an async validator.`,durationMinutes:90,prompt:`A mock backend endpoint returns a JSON schema and the app builds the filter form from it. PokéAPI does not provide form schemas, so use a local fixture or mock endpoint for this part. Then add a "name already taken" check that runs while the user types.`,endpoints:[{path:`/pokemon/{name}`,note:`Returns 404 for an unknown name - use it for the async validator`},{path:`/api/filter-schema`,note:`Mock/local backend endpoint; PokéAPI does not provide a form schema`}],steps:[{title:`Schema to FormGroup`,task:`Define a schema type (string, number, boolean, enum, plus required/min/max/options), fetch it, and build the FormGroup in a loop with addControl. Show the control count matching the schema length, and add a control at runtime with addControl and remove one with removeControl.`,learn:`Forms generated at runtime from a JSON schema`},{title:`One form across several components`,task:`Pass a FormGroup down a stepper so each step owns a FormGroup of its own, and combine them into one parent with addControl per step. Submit once at the end and read the nested value. Explain what breaks if each step builds its own unrelated group.`,learn:`A stepper form spread across components that behaves as one form`},{title:`Validate while the user types`,task:`Add an async validator for "is that name taken" that calls the Pok\xE9API and returns { taken: true }. Wire it with updateOn: 'change' so it fires as they type, return null when the value is too short to be meaningful. Use timer(250) to debounce the request; Angular unsubscribes the previous async-validator Observable when the control value changes, so the old result cannot win. Do not add switchMap inside a one-value validator unless you have an actual source stream to switch from.`,learn:`Async validation against a backend while typing`},{title:`Show the error, not just the state`,task:`Render the message from errors, keep the pending state visible, and disable submit while status === PENDING. Prove the race is gone by typing fast and confirming the message matches the last value.`,learn:`Presentation of async validation state`}],stretch:[`Reusable input that works with both ngModel and reactive forms (NG_VALUE_ACCESSOR).`,`valueChanges piped through debounceTime before hitting the API, to show why both halves matter.`,`Persist the partially completed form to sessionStorage across a reload.`,`Unit test the schema-to-group builder with a fixture schema.`],starter:`type FieldSchema = {
  key: string;
  label: string;
  kind: 'text' | 'number' | 'boolean' | 'select';
  required?: boolean;
  min?: number;
  max?: number;
  options?: string[];
};

function buildForm(schema: FieldSchema[]): FormGroup {
  const form = new FormGroup({});
  for (const field of schema) {
    form.addControl(field.key, new FormControl(initialValueFor(field), validatorsFor(field)));
  }
  return form;
}

// async uniqueness check, cancel the previous one
const nameTaken: AsyncValidatorFn = (control) => {
  const name = String(control.value ?? '').trim();
  if (name.length < 3) return of(null);

  return timer(250).pipe(
    switchMap(() =>
      http.get(\`/pokemon/\${encodeURIComponent(name)}\`, { observe: 'response' }).pipe(
        map(() => ({ taken: true })),
        catchError((error: HttpErrorResponse) =>
          error.status === 404 ? of(null) : of({ validationUnavailable: true }),
        ),
      ),
    ),
  );
};

form = new FormGroup({ name: new FormControl('', { asyncValidators: [nameTaken], updateOn: 'change' }) });`,covers:[`angular-25`,`angular-13`,`angular-22`,`angular-12`,`angular-33`,`angular-65`,`angular-64`,`angular-63`]},{id:`angular-interceptors`,category:`angular`,title:`Auth, spinner and error reporting as interceptors`,summary:`One cross-cutting concern per interceptor, and an order that matters.`,durationMinutes:75,prompt:`Every request to your protected backend needs consistent cross-cutting handling: an auth header, a global spinner counter, a normalised error shape, and a trace ID in the logs. Implement them as interceptors rather than copy-paste. Do not attach an auth header to the public PokéAPI.`,endpoints:[{path:`/pokemon/{name}`,note:`Returns 404 - use it to exercise the error interceptor`},{path:`/pokemon?limit=`,note:`The normal path through the chain`}],steps:[{title:`The first functional interceptor`,task:`Write an authFn that clones the request, adds the header, and forwards it with next(req). Then add a spinner interceptor that increments on request and decrements on finalise (not on subscribe) so parallel requests cannot desync the counter. Fire two requests at once and confirm the spinner hides only when both finish.`,learn:`What is an HTTP interceptor and what are typical use cases`},{title:`Order is the whole point`,task:`Register auth, then tracing, then spinner, then error mapping. For outgoing requests the chain runs in registration order; responses and errors travel back through the chain in reverse order. Log each interceptor to verify this. An error interceptor only sees an error if it is downstream of the point where that error is raised or rethrown.`,learn:`Functional interceptors and their execution order`},{title:`Let a call opt out`,task:`Add an HttpContextToken named HIDE_SPINNER so a request can opt out of the spinner only. Use HttpContext on the request. Do not use this mechanism to bypass authentication or other security controls.`,learn:`Selective interceptor execution`},{title:`Turn a 404 into something usable`,task:`Normalise HttpErrorResponse into { status, message, url } and rethrow so the caller still has to handle it. Show the difference between catching in the interceptor (every caller is saved from nothing) and catching at the call site where the UI actually knows what to render.`,learn:`Error handling and why interceptors are not the place to swallow errors`}],stretch:[`Add a trace/correlation ID in a dedicated tracing interceptor and include it in every error log. Keep tracing separate from authentication and spinner state.`,`Retry idempotent GETs once on 503 inside the interceptor with a delay.`,`Refresh an expired token on 401 without looping on the refresh call itself.`,`Record timings with a mark/measure so slow calls show up in the console.`],starter:`export const HIDE_SPINNER = new HttpContextToken<boolean>(() => false);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Attach credentials only to the API origin that requires them.
  if (!req.url.startsWith(environment.apiBaseUrl)) return next(req);
  const accessToken = inject(AuthStore).accessToken();
  if (!accessToken) return next(req);
  return next(req.clone({
    setHeaders: { Authorization: \`Bearer \${accessToken}\` },
  }));
};

export const spinnerInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(HIDE_SPINNER)) return next(req);

  pending.update((count) => count + 1);
  return next(req).pipe(finalize(() => pending.update((count) => count - 1)));
};

export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      reportToMonitoring({ status: error.status, url: error.url, traceId: req.headers.get('x-trace-id') });
      return throwError(() => new ApiError(error.status, friendlyMessage(error), error.url)); // still throws
    }),
  );

// http.get('/pokemon/missingno', {
//   context: new HttpContext().set(HIDE_SPINNER, true),
// })`,covers:[`angular-19`,`angular-31`,`angular-30`,`angular-34`,`angular-49`,`angular-69`,`angular-74`]},{id:`angular-route-guards`,category:`angular`,title:`A lazy admin route only admins can reach`,summary:`Lazy loading plus access control, and hiding the UI that guards the route.`,durationMinutes:45,prompt:`Two lazy routes: a public dex and an admin reports route. Simulate the admin role in AuthStore and protect the route and navigation link. Remember that a client-side guard is not backend security: a real reports API must independently authorize every request.`,endpoints:[{path:`/pokemon?limit=`,note:`The public lazy route payload`},{path:`/pokemon-species/{name}?limit=`,note:`The admin reports data`}],steps:[{title:`Lazy route first`,task:`Add { path: 'reports', loadComponent: () => import('./reports/reports').then((m) => m.Reports) } and confirm the chunk only appears in the network panel after you navigate. Put the component in its own folder with its own service, not next to the dex.`,learn:`Lazy-loaded routes`},{title:`A functional CanActivate guard`,task:`Write canActivate: [() => { const auth = inject(AuthStore); const router = inject(Router); return auth.isAdmin() || router.createUrlTree(['/login'], { queryParams: { returnUrl: router.url } }); }]. Return a boolean or a UrlTree - the UrlTree version redirects for you. Note that guards return Observables too, so a role fetched from the API works without await.`,learn:`Route guards and which ones exist`},{title:`Do not even download it`,task:`Add CanMatch to prevent a non-admin from matching/downloading the lazy route. Important: returning false does not automatically run CanActivate or redirect; Angular tries another matching route. Provide a fallback route or return a UrlTree from CanMatch when you want a redirect. Use CanActivate when you want an explicit navigation decision after route matching.`,learn:`CanMatch vs CanActivate`},{title:`Hide what the user cannot use`,task:`Guard the template with @if (auth.isAdmin()) or a small structural directive, so the Reports link is not rendered for a normal user. Then type the URL by hand as a normal user and confirm you are bounced, which is the case the guard actually exists for.`,learn:`Role-based access control, both halves`}],stretch:[`CanDeactivate with a dirty-form check so a half-written form is not lost.`,`canActivateChild so the whole reports section is protected, not just its shell.`,`Return the returnUrl query param and redirect back after login.`,`Resolve route data before the component renders and show the loading state.`],starter:`export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./dex/dex').then((m) => m.Dex),
    providers: [providePokemonApi()], // route-scoped providers
  },
  {
    path: 'reports',
    canMatch: [() => {
      const auth = inject(AuthStore);
      const router = inject(Router);
      return auth.isAdmin() || router.createUrlTree(['/login']);
    }],
    loadComponent: () => import('./reports/reports').then((m) => m.Reports),
    canActivate: [
      () => {
        const auth = inject(AuthStore);
        const router = inject(Router);
        return auth.isAdmin() || router.createUrlTree(['/login'], {
          queryParams: { returnUrl: router.url }, // send them back afterwards
        });
      },
    ],
  },
];

// template
// @if (auth.isAdmin()) {
//   <a routerLink="/reports">Reports</a>
// }`,covers:[`angular-15`,`angular-41`,`angular-14`,`angular-66`,`angular-67`,`angular-68`,`angular-75`]},{id:`angular-directive-pipe`,category:`angular`,title:`Highlight directive and a weight pipe`,summary:`Add behaviour to an element and transform values for display.`,durationMinutes:30,prompt:`Highlight a Pokémon card when the user hovers over it using a custom attribute directive. Also, create a pipe that converts Pokémon weight from hectograms to kilograms.`,endpoints:[{path:`/pokemon/{name}`,note:`Provides the Pokémon weight`}],steps:[{title:`Create an attribute directive`,task:`Create a directive called appHighlight. When the user hovers over an element, change its background colour to light yellow. When the mouse leaves, restore its original background colour. Apply it to a Pokémon card.`,learn:`What is an attribute directive and how does it modify an existing element?`},{title:`Create a custom pipe`,task:`Create a pokemonWeight pipe that accepts weight in hectograms and converts it into kilograms. For example, 69 should display as 6.9 kg. Use the pipe in the Pokémon details template.`,learn:`What is a pipe and how do you create a custom pipe?`},{title:`Understand pure pipes`,task:`Understand why pipes are pure by default and when Angular executes them again. Briefly explain what an impure pipe does and why it should generally be avoided.`,learn:`Difference between pure and impure pipes.`},{title:`Choose the right tool`,task:`Explain the difference between a component, attribute directive and pipe. Identify why the hover behaviour belongs in a directive and weight conversion belongs in a pipe.`,learn:`When to use a component, directive or pipe.`}],stretch:[`Allow the highlight colour to be passed as an input to the directive.`,`Add a border to the card when hovered instead of changing its background.`,`Allow the weight pipe to accept a different output unit.`,`Write a unit test for the directive and pipe.`],starter:`// Attribute directive
@Directive({
  selector: '[appHighlight]',
})
export class Highlight {
  // Implement hover behaviour here
}

// Custom pipe
@Pipe({
  name: 'pokemonWeight',
})
export class PokemonWeight implements PipeTransform {
  transform(weight: number): string {
    // Convert hectograms to kilograms
    return '';
  }
}`,covers:[`angular-3`,`angular-35`,`angular-2`,`angular-38`,`angular-59`,`angular-60`,`angular-61`,`angular-62`]},{id:`angular-browse-page`,category:`angular`,title:`Build a browse homepage from a real interview brief`,summary:`Hero, horizontal rows, keyboard navigation and a detail route - the streaming-homepage take-home, in Angular.`,durationMinutes:180,prompt:`A common front-end take-home is "build a streaming service browse page"; interview reports also ask for image carousels, searchable data tables and product pages with loading, empty and error states. Build that page in Angular from PokéAPI data: a hero, several horizontal discovery rows, focus and hover previews, a lazy detail route, search, and keyboard navigation. Keep a short README of your component boundaries and trade-offs, because the code walkthrough is half the exercise.`,endpoints:[{path:`/pokemon?limit=151&offset=0`,note:`The discovery rows`},{path:`/pokemon/{name}`,note:`Detail data for a selected card`},{path:`/pokemon/{name}/encounters`,note:`A slow section to defer`}],steps:[{title:`Clarify the brief and list the edges`,task:`Timebox ten minutes before coding. Write down what happens with no search results, a failed sprite, a very long name, a keyboard-only user, a slow network, an empty row and a deep link to a detail page. Interviewers grade the edges and the questions you ask as much as the happy path.`,learn:`What interviewers grade in a take-home`},{title:`Break the page into components`,task:`Draw the tree: shell, hero, discovery row, card, detail page. Keep the page as the container that fetches and holds one query signal, and make the row and card presentational with signal inputs and an output for selection. Add a second row using the same component to prove it is reusable, and check that no child reaches into a service directly.`,learn:`Component boundaries, inputs and outputs`},{title:`Build the hero and the horizontal rows`,task:`Use Grid for the page sections and Flexbox inside a card. Give every sprite an aspect-ratio box and explicit dimensions so nothing jumps, use overflow-x: auto with scroll-snap for a row, and add previous/next buttons that scroll by roughly one card width. Truncate long names with a title attribute, and check the layout at 360px and at desktop width.`,learn:`Grid versus Flexbox and responsive layout`},{title:`Search with one source of truth`,task:`Hold the query in a single signal and derive the visible rows with computed(). If a keystroke triggers a request instead, debounce the query, distinctUntilChanged it and switchMap so stale responses cannot land. Never store both the query and a separate filtered copy that can drift; add a test that types, deletes a character and gets the same rows back.`,learn:`Derived state instead of duplicated state`},{title:`Make it usable without a mouse`,task:`Make every card a real button or link so Enter opens the detail route, add visible focus rings, arrow keys to move focus across a row, and aria-labels that say which Pokémon a card opens. Add a skip link to the rows. Tab through the whole page with the mouse unplugged and fix anything you cannot reach.`,learn:`Accessibility in a component-based UI`},{title:`Make it feel finished`,task:`Add a skeleton while the first page loads, an empty state for a search with no matches, and a Retry button when the request fails. Lazy-load sprites, defer the slow encounters section with @defer (on viewport), and route to /browse/:name with loadComponent so a deep link opens the detail directly and an unknown name shows a not-found state.`,learn:`Loading, empty and error states, lazy routes`},{title:`Write the walkthrough notes`,task:`Write a README with what you built, the component boundaries, two trade-offs you accepted and what you would do with another hour. Rehearse explaining why the state lives where it does and how you would change the page for 10,000 cards or a slower API. That explanation is the interview.`,learn:`Defending architectural decisions`}],stretch:[`Add infinite scroll on the last row with an IntersectionObserver sentinel and a stable track key.`,`Add a watchlist persisted to localStorage and synced across tabs with BroadcastChannel.`,`Measure LCP and CLS before and after the image changes, and report the numbers in the README.`],starter:`// browse/browse-page.ts - a small container, presentational children
@Component({
  selector: 'app-browse-page',
  standalone: true,
  imports: [RouterLink, PokemonCard],
  template: \`
    <label>
      Search
      <input type="search" [value]="query()" (input)="query.set(valueOf($event))" />
    </label>

    @for (row of visibleRows(); track row.title) {
      <section [attr.aria-label]="row.title">
        <h2>{{ row.title }}</h2>
        <div class="row" role="list">
          @for (card of row.cards; track card.id) {
            <app-pokemon-card [card]="card" (open)="open(card)" />
          }
        </div>
      </section>
    } @empty {
      <p>No Pok\xE9mon match that search.</p>
    }

    @if (loading()) { <p role="status">Loading discoveries...</p> }
    @if (error()) { <button type="button" (click)="reload()">Retry</button> }
  \`,
})
export class BrowsePage {
  readonly query = signal('');
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly visibleRows = computed(() => this.rows().map((row) => ({
    ...row,
    cards: row.cards.filter((card) => card.name.includes(this.query())),
  })));

  private readonly rows = signal<BrowseRow[]>([]);

  protected valueOf(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
  // fetch the list once with HttpClient, map it into rows, then clear loading
}`,covers:[`angular-1`,`angular-5`,`angular-48`,`angular-46`,`css-11`,`html-4`,`performance-16`,`angular-42`,`angular-43`,`angular-47`]},{id:`angular-collapsible-json-viewer`,category:`angular`,title:`Collapsible JSON viewer with a recursive component`,summary:`Render arbitrary nested PokéAPI JSON as an expandable tree using a component that renders itself.`,durationMinutes:45,prompt:`Fetch one Pokémon from /pokemon/{name} and render the entire response as a collapsible JSON tree. Build one JsonNodeComponent that renders a single key/value pair and recurses for nested objects and arrays - no third-party JSON viewer library, and no flat pre-formatted <pre> dump. The complete solution is in angular-78.`,endpoints:[{path:`/pokemon/{name}`,note:`Deeply nested JSON to render as a tree`}],steps:[{title:`Separate leaves from branches`,task:`Give JsonNodeComponent key = input.required<string>() and value = input.required<unknown>(). Write a type guard isBranch(value): value is object | unknown[] that returns false for null (remember typeof null === 'object'), and render primitives and null as a leaf with a formatted label.`,learn:`Components, inputs and recursive base cases`},{title:`Recurse with the component’s own selector`,task:`In the branch template, use @for over Object.entries(value()) for objects and value.entries() for arrays, and render <app-json-node [key]="entry.key" [value]="entry.value" /> for each child. A standalone component already has itself in scope, so no self-import or forwardRef is needed. Verify recursion terminates on a real Pokémon response.`,learn:`Recursion in an Angular component`},{title:`Collapse state per node`,task:`Add expanded = signal(false) on the node and a <button type="button" [attr.aria-expanded]="expanded()"> that calls expanded.update(v => !v). Show the item count next to each collapsed branch (e.g. "stats [6]") and render children only when expanded() is true.`,learn:`Signals for local component state`},{title:`Keep it stable and safe`,task:`Use ChangeDetectionStrategy.OnPush, track entry.key (not $index) in @for so collapsing one branch does not reset sibling nodes, and pass depth down with a maxDepth guard. Explain how a WeakSet of seen ancestors would protect against cyclic input.`,learn:`OnPush, stable track keys and recursion guards`},{title:`Connect it to the API`,task:`In the parent, fetch /pokemon/{name} with HttpClient, show loading and error states, and pass the resolved object into <app-json-node key="pokemon" [value]="data()" />. Expand a nested branch such as stats and confirm only that branch's signal changed.`,learn:`Wiring a recursive component to async data`}],stretch:[`Start with the first two levels expanded using an initialExpanded input.`,`Add a "Copy path" action that builds a dotted key path from root to the node.`,`Add a filter box that highlights matching keys while keeping their ancestor branches open.`],starter:`@Component({
  selector: 'app-json-node',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    @if (isBranch(value())) {
      <button type="button" [attr.aria-expanded]="expanded()" (click)="expanded.update(v => !v)">
        {{ expanded() ? '\u25BE' : '\u25B8' }} {{ key() }}
      </button>
      @if (expanded()) {
        @for (entry of entries(); track entry.key) {
          <!-- TODO: render <app-json-node> recursively with depth() + 1 -->
        }
      }
    } @else {
      <span>{{ key() }}: {{ value() }}</span>
    }
  \`,
})
export class JsonNodeComponent {
  readonly key = input.required<string>();
  readonly value = input.required<unknown>();
  readonly depth = input(0);
  readonly expanded = signal(false);

  readonly isBranch = (value: unknown): value is Record<string, unknown> | unknown[] =>
    value !== null && typeof value === 'object';

  readonly entries = computed(() => {
    const value = this.value();
    if (Array.isArray(value)) return value.map((item, i) => ({ key: String(i), value: item }));
    if (this.isBranch(value)) return Object.entries(value).map(([key, item]) => ({ key, value: item }));
    return [];
  });
}`,covers:[`angular-78`,`js-28`,`angular-1`,`angular-2`]}];var f=[{id:`perf-large-dex-table`,category:`performance`,title:`Why does typing a note lag my Pokédex?`,summary:`Investigate a laggy 1000-row table, then fix it with OnPush, pure pipes, tracking and pagination.`,durationMinutes:90,prompt:`Your page has a filterable Pokédex table and a note box. Typing a note is painfully slow, even though the note has nothing to do with the table. Both the parent and table components already exist. Find out why and fix it.`,endpoints:[{path:`/pokemon?limit=1000`,note:`Optional real source for the rows instead of generated names`}],steps:[{title:`Feel the problem`,task:`Create the two components from the starter and run the app. Type in the note box. Notice how an unrelated input makes the entire table slow.`,learn:`What triggers change detection, and what gets checked`},{title:`Measure it`,task:`Record one keystroke in the note box with the Angular DevTools profiler and write down the time. This is your before number.`,learn:`How do you profile an Angular app and find out what is actually slow`},{title:`Try OnPush on the parent`,task:`Change PokedexPage from Eager to OnPush and type again. It still lags. Explain why: the note input event happens inside the parent, so Angular checks the parent and its Eager child.`,learn:`What OnPush can and cannot skip`},{title:`Fix the table component`,task:`Change PokemonTableComponent from Eager to OnPush. Type in the note box and profile again. Explain why Angular now skips the table when its rows input has not changed.`,learn:`How does change detection affect Angular performance`},{title:`Find what OnPush does not fix`,task:`Type in the filter box. The table is now checked because its rows input changes. Observe how filtering and clearing the filter still take time.`,learn:`The limits of OnPush`},{title:`Make the row work cheaper`,task:`Move slow() into a pure pipe and filter again. Compare the execution cost with pure: false. Understand when Angular re-executes pure and impure pipes.`,learn:`Pure vs impure work in a template`},{title:`Compare track keys`,task:`Change track name to track $index and profile the same filter both ways. Explain how Angular reuses DOM elements and how pipe results are recalculated.`,learn:`The ways to reduce the cost of change detection`},{title:`Render less`,task:`Show 50 rows per page. Measure first load and filtering again, then decide which fix gave the biggest gain.`,learn:`Usual causes of a slow app, and how to prioritise which to fix`},{title:`Fix the table component`,task:`Change PokemonTableComponent from Eager to OnPush. Type in the note box and profile again. Compare the results with the Eager version. With Eager, typing in the parent triggers change detection in the table too, so slow() executes again for all 1000 rows even though the Pokémon names have not changed. With OnPush, Angular still checks the parent because the input event occurred there, but skips the table because its rows input reference has not changed. As a result, the table template is not evaluated and slow() is not executed for those 1000 rows. Explain why the table is skipped and how OnPush reduces unnecessary work. Also test the filter input: changing the query recalculates filtered(), produces a new array reference, and causes the OnPush table to be checked because its rows input has changed.`,learn:`How OnPush change detection skips unchanged component subtrees and reduces unnecessary template evaluations.`}],stretch:[`Replace paging with a virtual scroll viewport.`,`Load the names from the PokéAPI instead of generating them.`,`Add sorting and check which of your fixes still help.`],starter:`import {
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
}`,covers:[`performance-23`,`performance-9`,`performance-21`,`performance-8`,`performance-22`,`angular-35`,`performance-32`,`performance-33`]},{id:`perf-profile-first`,category:`performance`,title:`Prove where the time goes before you optimise`,summary:`Measure a slow page, find the cause, fix it and compare the numbers.`,durationMinutes:45,prompt:`Scenario: "The Pok\xE9mon list is slow." Find out why using numbers, not guesses.

What you get:
- A ready-made ListComponent (see the starter) with a text input, a "Load" button and a list of names.
- "Load" fetches 200 Pok\xE9mon, then runs every name through slowWork() inside load().
- slowWork() stands in for expensive per-item work (parsing, formatting). It blocks the page for 2ms per item on purpose, so 200 items = about 400ms.

Your job: prove that slowWork() is the problem, then fix it without removing it.

Setup:
- Use Chrome (the long task API and DevTools panels used here are Chromium features).
- Add provideHttpClient() to your app config.
- Add the route { path: 'list', component: ListComponent } and open /list.`,endpoints:[{path:`/pokemon?limit=200`,note:`The request you will time`}],steps:[{title:`Reproduce the problem`,task:`1. Paste the starter as list.component.ts and open /list.
2. Click Load and, straight away, type "pikachu" in the input.
Expected: the page freezes for about half a second, and your letters only appear after it finishes.
Write down what you felt: this is what the numbers must now explain.`,learn:`Reproduce the problem before measuring it`},{title:`Measure each phase with marks`,task:`The starter already wraps three phases with performance.mark() and performance.measure(): fetch (the HTTP call), process (the slowWork() loop) and render (setting the signal until the DOM is updated).
1. Open the Console and click Load.
2. Read the console.table that is printed.
Expected: process is about 400ms. Fetch depends on your network. Render is small.
Question to answer in writing: which phase is the biggest, and is it the one you would have guessed?`,learn:`performance.mark and performance.measure`},{title:`Confirm it in the DevTools Performance panel`,task:`1. Open DevTools > Performance and press Record.
2. Click Load, type a few letters in the input while it freezes, then wait for the list and press Stop.
3. In the Timings track, find your fetch, process and render measures.
4. In the Main track, find the long bar with a red corner (a long task).
5. Click it, open the Bottom-Up tab and sort by Self Time.
Expected: slowWork is at the top. If you cannot find it, zoom in on the long task.`,learn:`How do you profile an Angular app`},{title:`Detect long tasks in code`,task:`1. Paste the PerformanceObserver from the starter into the constructor.
2. Reload, click Load and watch the console.
Expected: one warning, "long task" with a duration of about 400ms.
A long task is any task over 50ms. While it runs, the browser cannot respond to typing or clicks.`,learn:`What is a long task`},{title:`Fix it by splitting the work`,task:`Keep slowWork(), but stop running all 200 items in one go.
1. Write processInChunks() (skeleton in the starter): handle 10 items, then await a setTimeout of 0 so the browser can handle input and paint, then do the next 10.
2. In load(), make the subscribe callback async and replace the .map(...) over slowWork with: await this.processInChunks(...).
3. Click Load and type at the same time again.
Expected: typing stays smooth, and the long task warning is gone (each chunk is about 20ms, under 50ms).
Check the console.table: total process time is about the same, or slightly higher. The page is more responsive, but not faster. Say both out loud.`,learn:`Responsiveness vs total time`},{title:`Compare initial load, reload and route transition`,task:`These three have different numbers, so measure each separately.
1. Add ngOnInit() { this.load(); } so the list loads without a click.
2. The starter logs "ms since page start" when the list is shown, and measures "route-to-list" from when the component is created.
3. Initial load: DevTools > Network > tick "Disable cache", reload /list. Note "ms since page start".
4. Reload: untick "Disable cache", reload again. Note it.
5. Route transition: add a /home page with a link to /list, open /home, click the link. Note "route-to-list" (the app is already running).
Run each 5 times and write down the median. Expected: reload is faster than initial load, and the route transition is the fastest.`,learn:`Initial load vs reload vs route transition`}],stretch:[`Change the chunk size from 10 to 30. Each chunk is now about 60ms, so the long task warnings return. Find the largest chunk size that stays under 50ms.`,`Move slowWork() into a Web Worker and compare it with chunking.`,`Send the measures with navigator.sendBeacon, including a build id.`,`Profile change detection with Angular DevTools.`],starter:`import { afterNextRender, Component, inject, Injector, signal } from '@angular/core';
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
        // slowWork() runs once per Pok\xE9mon, all in one go. This is the problem.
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
}`,covers:[`performance-8`,`performance-13`,`performance-7`,`performance-20`,`performance-11`]},{id:`perf-devtools-lighthouse`,category:`performance`,title:`Diagnose a slow page with Lighthouse and the Angular DevTools`,summary:`A guided run through both tools: audit, profile, fix, then re-measure to prove it.`,durationMinutes:75,prompt:`A Pokédex team-builder page feels laggy while you type and scores badly on a mobile Lighthouse run. Use Lighthouse and the Angular DevTools to find what is wrong, fix it, and show the improvement with the same two tools before and after. The live demo reproduces the scenario with seeded local data - open it, watch the counters while you type, then flip the switches.`,endpoints:[{path:`/pokemon?limit=151`,note:`The list rendered on the page`},{path:`/pokemon/{name}`,note:`Detail opened from a row`}],steps:[{title:`Take a baseline Lighthouse audit`,task:`Open Chrome DevTools, switch to the Lighthouse panel, tick Performance, choose Mobile with simulated throttling, and run it in an incognito window with an empty cache. Write down LCP, TBT (or INP), CLS and total bytes before you change a line - every later claim is measured against these numbers.`,learn:`What are Core Web Vitals and how do you measure and diagnose each one`},{title:`Read the report as a diagnosis, not a score`,task:`Expand Reduce unused JavaScript and Avoid enormous network payloads. Note the transfer size and which bundle owns each one - here a charting library loads eagerly but is only used below the fold. Rank the opportunities by estimated savings instead of working top to bottom.`,learn:`How would you set up bundle budgets, and what happens when one is exceeded`},{title:`Record the Angular DevTools profiler`,task:"Install the Angular DevTools extension and open its Profiler tab. Angular DevTools only attaches to a development build, so do this against `ng serve` or your own project, not a production site. Record, type a single character in the search box, and stop. Count the change detection cycles for that one keystroke, read the per-component time in the flame graph, then pick the hottest component in the Component explorer and inspect the expression that keeps changing.",learn:`How does change detection affect Angular performance`},{title:`Attribute the long task in the Performance panel`,task:`Record the same keystroke in the Chrome Performance panel. Find the long task over 200ms and use the Bottom-Up and Call Tree views to see whether it is scripting, style recalculation or layout, drilling until you reach the template expression. The panel works on any build, but the Angular-specific track (enableProfiling) is development-only, like Angular DevTools. A long task is what turns a slow render into an input that lags behind the keystroke.`,learn:`What is a long task, and how does blocking the main thread show up to a user`},{title:`Fix it and re-measure with both tools`,task:`Replace the template method with a computed, move the list to OnPush with a stable track key, and defer the chart with @defer (on viewport) plus a dynamic import. Re-run Lighthouse with the exact same settings and re-record the DevTools profile for the same keystroke, then write the before/after table: LCP, TBT, bytes and cycles per keystroke.`,learn:`What do you actually change to make an Angular application faster`}],stretch:[`Run Lighthouse from the CLI (npx lighthouse) and diff two JSON reports in CI.`,`Repeat the Performance recording at 4x and 6x CPU throttling and compare.`,`Profile a zoneless build and a zone.js build side by side for the same keystroke.`,`Add a bundle budget so a regression fails the build instead of the audit.`],starter:`// the page before the diagnosis: a method in the template runs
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
}`,covers:[`performance-27`,`performance-8`,`performance-26`,`performance-2`,`performance-4`,`performance-10`,`performance-17`,`performance-18`,`performance-19`,`performance-28`,`performance-29`,`performance-30`,`performance-31`,`performance-35`],demoRoute:`/performance/devtools-demo`}];var y=[{id:`rxjs-debounced-search`,category:`rxjs`,title:`Live search that does not jank the page`,summary:`The canonical RxJS pipeline: debounce, dedupe, cancel, recover.`,durationMinutes:45,prompt:`Type into a search box and query the PokéAPI as you type. The pipeline has to stop hammering the API, cancel requests that are no longer wanted, and survive a 404 without killing the stream.`,endpoints:[{path:`/pokemon/{name}`,note:`404 for unknown names - that is your error case`},{path:`/pokemon?limit=`,note:`The fallback list while a search is in flight`}],steps:[{title:`The raw version, so you can see the problem`,task:`Subscribe to the input and hit the API on every keystroke. Type "pikachu" and count seven requests for seven characters. This is the version you are fixing - keep it in a git commit so you can compare.`,learn:`The problem debouncing solves`},{title:`Debounce and dedupe`,task:`Add debounceTime(300) so the request happens after the user stops typing, then distinctUntilChanged() so typing "aa" then "a" does not fire twice. Try a longer term like "charmander" and show it fires once, and then again when you delete back to it.`,learn:`Give a small example of debouncing a search input with RxJS`},{title:`Cancel the requests you do not want`,task:`Add switchMap. Type quickly through four terms and watch the network panel: only the last request completes, the previous ones are unsubscribed. Then swap switchMap for mergeMap and show all four finish - that is the difference you would be asked about in an interview.`,learn:`switchMap vs mergeMap`},{title:`Keep the stream alive through a 404`,task:`Wrap the inner request in catchError(() => of(null)) so a failed search returns "no results" instead of killing the stream forever. Prove it by typing a valid name, an invalid one, then a valid one again - the last one still works.`,learn:`Where catchError belongs`},{title:`Model loading without a boolean soup`,task:`Replace the manual loading boolean with startWith and finalize so the flag cannot get stuck on true after an error, or expose a { status, results } object via map. Show the state machine for idle / searching / found / not-found / failed.`,learn:`map vs tap vs switchMap in terms of what they return`},{title:`Do not leak the subscription`,task:`Finish with takeUntilDestroyed() in a component, or an async pipe in the template, and confirm no request is still in flight after navigating away. Then remove it deliberately and watch the console log after destroy.`,learn:`How do you prevent memory leaks when subscribing`}],stretch:[`Show a minimum query length of 3, and do not request below it.`,`Switch to concatMap for a queue and explain when ordering matters more than cancelling.`,`Add a per-request timeout with timeout({ each: 3000 }) and treat a timeout as "no results".`,`Cancel the in-flight request with AbortController when the user closes the search.`],starter:`readonly term = new FormControl('', { nonNullable: true });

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
);`,covers:[`rxjs-9`,`rxjs-5`,`rxjs-10`,`rxjs-7`,`rxjs-8`,`performance-25`,`rxjs-11`,`rxjs-13`,`rxjs-17`]},{id:`rxjs-subjects`,category:`rxjs`,title:`Four Subjects in a service, early vs late subscribers`,summary:`Build a service with Subject, BehaviorSubject, ReplaySubject and AsyncSubject, and compare what early and late subscribers receive.`,durationMinutes:30,prompt:`Goal: see what an early subscriber and a late subscriber receive from each type of Subject.

The starter gives you a component with six buttons. You write the service and one method called listen().

What the buttons send:
- Notify sends "n1", then "n2", "n3"... (the component keeps a counter)
- Login sends "Ash"
- Log activity sends "a1", then "a2", "a3"...
- Load config sends nothing from the component; you write what it sends inside the service
- Subscribe late calls listen('LATE')

When the component is created, it calls listen('EARLY'). listen() subscribes to the four streams in the service and logs "<label> <stream> <value>", for example "EARLY notifications n1".

Reload the page before every test, so old values do not carry over.`,endpoints:[{path:`/pokemon/{name}`,note:`Optional real async source to compare with the four Subjects`}],steps:[{title:`Subject: notifications`,task:`Build:
In EventsService, add a private notifications = new Subject<string>().
In notify(message), call notifications.next(message).
In listen(), subscribe to notifications and log the label, "notifications" and the value.

Test:
1. Reload. Click Notify twice. The console shows "EARLY notifications n1" and "EARLY notifications n2".
2. Click Subscribe late. Nothing is logged, because a Subject does not remember old values.
3. Click Notify again. You see "EARLY notifications n3" and "LATE notifications n3".`,learn:`A Subject only sends values to current subscribers`},{title:`BehaviorSubject: current user`,task:`Build:
Add a private user = new BehaviorSubject<string>('Guest').
In login(name), call user.next(name).
In listen(), subscribe to user and log it in the same way.

Test:
1. Reload. "EARLY user Guest" appears straight away, without a click.
2. Click Login. You see "EARLY user Ash".
3. Click Subscribe late. You see "LATE user Ash" immediately. It never saw "Guest", only the current value.`,learn:`A BehaviorSubject gives new subscribers the current value`},{title:`ReplaySubject: recent activity`,task:`Build:
Add a private activity = new ReplaySubject<string>(3).
In logActivity(text), call activity.next(text).
In listen(), subscribe to activity and log it.

Test:
1. Reload. Click Log activity 5 times. EARLY logs a1 to a5.
2. Click Subscribe late. LATE logs a3, a4 and a5 at once, the last 3 values.
3. Change 3 to 1, reload and repeat. LATE now logs only a5.`,learn:`A ReplaySubject replays the last N values`},{title:`AsyncSubject: config`,task:`Build:
Add a private config = new AsyncSubject<{ theme: string }>().
In loadConfig(), call config.next({ theme: 'light' }), then config.next({ theme: 'dark' }), then config.complete().
In listen(), subscribe to config and log it.

Test:
1. Reload. Click Subscribe late, then Load config. EARLY and LATE both log { theme: 'dark' }. "light" is never logged, because only the last value is sent, and only on complete().
2. Reload. Click Load config, then Subscribe late. LATE still logs { theme: 'dark' }.`,learn:`An AsyncSubject sends only the last value, after complete()`},{title:`Forget complete()`,task:`Build:
Delete the config.complete() line from loadConfig().

Test:
Repeat test 1 from step 4. Nothing is logged at all. Put complete() back.`,learn:`Why AsyncSubject needs complete()`},{title:`Hide the Subjects`,task:`Build:
Keep the four Subjects private. Add four public fields that expose them with asObservable(), for example notifications$ = this.notifications.asObservable().
Change listen() to subscribe to the $ fields.

Test:
1. Repeat one test from each of steps 1 to 4. The logs are the same.
2. In listen(), try events.notifications$.next('x'). TypeScript reports an error.`,learn:`Keep next() inside the service`}],stretch:[`Click Subscribe late twice, then Notify. LATE logs twice. Store each subscription and unsubscribe the old ones first.`,`Show the user in the template with the async pipe instead of a manual subscription.`,`Replace the BehaviorSubject with a signal and compare how a late reader gets the value.`],starter:`@Injectable({ providedIn: 'root' })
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
}`,covers:[`rxjs-3`]},{id:`rxjs-flattening-operators`,category:`rxjs`,title:`switchMap, mergeMap, concatMap and exhaustMap side by side`,summary:`The same source, four operators, four behaviours you can time.`,durationMinutes:60,prompt:`Take one stream of user intent and run it through all four flattening operators. Log the emission order with timestamps so the difference is measured, not remembered.`,endpoints:[{path:`/pokemon/{name}`,note:`Deliberately variable latency: try a rare name`},{path:`/pokemon/{name}/encounters`,note:`The slow endpoint for the ordering demos`}],steps:[{title:`map, tap and the flattening family`,task:`Contrast the three on one click stream: map returns a new value 1:1, tap runs for side effects and returns the same value, switchMap turns each value into an inner Observable and flattens it. Log the return of each with tap so you can see which one can produce zero or many values per input.`,learn:`Difference between map, tap, switchMap and exhaustMap in terms of what they return`},{title:`switchMap - newest wins`,task:`Map every keystroke to a detail request and confirm only the last one is displayed; earlier responses are unsubscribed and discarded. Use it wherever stale data must never be shown. Then flip a flag that makes responses arrive out of order and show why unsubscribing is the only protection.`,learn:`switchMap`},{title:`mergeMap - everything wins`,task:`Switch to mergeMap and show all five requests completing, results interleaving out of order. Use it for independent work (favourite five Pokémon at once). Then add concurrency and show the limit you actually want.`,learn:`mergeMap`},{title:`concatMap - order wins`,task:`Switch to concatMap and show requests queued: the second does not start until the first completes. Use it for writes that must be applied in order (rename, move in a list). Note the failure mode: a slow request blocks the queue indefinitely.`,learn:`concatMap`},{title:`exhaustMap - first wins`,task:`Put exhaustMap on a Save button stream. While the POST is in flight, further clicks are ignored entirely - no queue, no duplicate. Then swap in mergeMap and press Save four times to produce four POSTs, which is exactly the bug the exhaustMap version prevents.`,learn:`exhaustMap and preventing duplicate requests`},{title:`Summarise with a table you wrote yourself`,task:`Write the four-operator table from memory: what happens to in-flight work, what order results arrive in, and the one use case for each. Then answer what you would use for an autocomplete box and defend it.`,learn:`Choosing a flattening operator`}],stretch:[`Show a mergeMap with concurrency: 2 and explain the buffer of pending requests.`,`Combine exhaustMap for the button and switchMap for the search on the same page.`,`Add cancellation of a queued concatMap item when the user navigates away.`,`Compare all four on the same click stream with timestamps printed.`],starter:`readonly clicks$ = fromEvent(button, 'click');

clicks$.pipe(switchMap((pokemon) => detail$(pokemon))).subscribe(show); // newest wins
clicks$.pipe(mergeMap((pokemon) => detail$(pokemon))).subscribe(show); // all win
clicks$.pipe(concatMap((pokemon) => detail$(pokemon))).subscribe(show); // queue in order
clicks$.pipe(exhaustMap((pokemon) => detail$(pokemon))).subscribe(show); // ignore while busy

// duplicate-request guard for a submit button
readonly save$ = new Subject<Form>();
readonly saving = signal(false);

save$.pipe(exhaustMap((value) => this.save$(value).pipe(finalize(() => this.saving.set(false))))).subscribe();
// with mergeMap, four fast clicks produce four POSTs.`,covers:[`rxjs-5`,`rxjs-8`,`angular-9`,`rxjs-15`]},{id:`rxjs-share-replay`,category:`rxjs`,title:`Stop asking for the same Pokémon six times`,summary:`share vs shareReplay vs refCount, verified in the Network tab.`,durationMinutes:15,prompt:`Create one component with no UI. Define a single pokemon$ field using
HttpClient.get('https://pokeapi.co/api/v2/pokemon/pikachu') and subscribe to it in ngOnInit.
Open DevTools > Network, filter by Fetch/XHR, tick "Disable cache" and count the requests.`,endpoints:[{path:`/pokemon/{name}`,note:`The request being shared`}],steps:[{title:`No sharing`,task:`Subscribe three times at once, and a fourth time after 3s with setTimeout. Expected: 4 requests.`,learn:`Cold observables`},{title:`share`,task:`Add share() to pokemon$. Expected: 2 requests (one shared by the first three, one for the late subscriber).`,learn:`What is the purpose of share()`},{title:`shareReplay`,task:`Replace it with shareReplay({ bufferSize: 1, refCount: false }). Expected: 1 request.`,learn:`What is the purpose of shareReplay()`},{title:`refCount`,task:`Now subscribe, unsubscribe immediately, and subscribe again after 1s. Run with refCount: false (expected: 1 request), then refCount: true (expected: 2, the first canceled).`,learn:`What is refCount`}],stretch:[`Wrap it in getPokemon(name) with a Map cache, call it twice each for two names, and expect 2 requests.`],starter:`private readonly pokemon$ = this.http
  .get('https://pokeapi.co/api/v2/pokemon/pikachu')
  .pipe(); // add the operator here

ngOnInit() {
  this.pokemon$.subscribe();
}`,covers:[`rxjs-6`,`performance-14`,`performance-12`,`rxjs-2`]},{id:`rxjs-leak-hunt`,category:`rxjs`,title:`Find the memory leak, then fix it properly`,summary:`A subscription that is never torn down, and every correct way to prevent it.`,durationMinutes:75,prompt:`Memory grows steadily as users move around the dex. Find what is holding on to the subscriptions, fix it, and show the number going back down.`,endpoints:[{path:`/pokemon?limit=`,note:`Requests that keep firing after you leave a page`},{path:`/pokemon/{name}`,note:`One per card, so the count is easy to watch`}],steps:[{title:`Make the leak obvious`,task:`Subscribe in ngOnInit to a stream that emits every 200ms, navigate to another route and back five times, and log the active subscription count and performance.memory.usedJSHeapSize. Show the count growing by one per visit and the interval never being cleared.`,learn:`There is a memory leak in production - how do you track it down`},{title:`The three fixes`,task:`Fix it three separate ways and say what each costs: (1) store the Subscription and unsubscribe in ngOnDestroy, (2) takeUntilDestroyed() with an injected DestroyRef, (3) drop the manual subscription entirely and use the async pipe, which unsubscribes when the view is destroyed. Pick the one you would write by default in this app.`,learn:`How do you prevent memory leaks when subscribing to Observables`},{title:`Close the others too`,task:`Audit everything else that opens a long-lived connection: fromEvent on window, a setInterval, a websocket, mergeMap with a concurrency limit that queues forever, a concatMap blocked behind a hung request. Unsubscribe, or clear the interval - not just the http ones.`,learn:`What else leaks besides HTTP`},{title:`Deal with the leak inside RxJS itself`,task:`Show takeUntil(destroy$), take(1) for a one-shot, first() when you only need the first value, and the auditTime/throttleTime pattern that reduces the number of in-flight values in the first place. Note that unsubscribe stops delivery but does not cancel the underlying work - pair it with takeUntil for the source too.`,learn:`Operator-level leak prevention`},{title:`Prove it is fixed`,task:`Re-run the same navigation loop and show the subscription count flat and the heap plateauing. Write down the number of subscriptions per component before and after - that count is a metric worth keeping.`,learn:`Memory grows steadily as users navigate between routes`}],stretch:[`Use Count from @angular/core/rxjs-interop to assert the live subscription count in a test.`,`Write a test that navigates five times and asserts no pending HTTP requests.`,`Show that switching to signals and resource() removes most of these subscriptions.`,`Add a fromEvent(window, "resize") pipeline and clean it up properly.`],starter:`export class DexList implements OnInit, OnDestroy {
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
  // readonly pokemon$ = this.http.get<Pokemon>(...);  <div>{{ pokemon$ | async }}</div>`,covers:[`rxjs-7`,`performance-12`,`angular-17`,`rxjs-18`,`rxjs-12`,`rxjs-20`]},{id:`rxjs-autocomplete`,category:`rxjs`,title:`Autocomplete that never shows stale results`,summary:`debounceTime, distinctUntilChanged, switchMap, catchError and keyboard access in one search box.`,durationMinutes:45,prompt:`Build a Pokémon autocomplete: as the user types, show up to 8 matching names from /pokemon?limit=1000 (filter by prefix on the loaded list, or hit /pokemon/{name} per query to make cancellation visible), let the user pick one with mouse or keyboard, and never show results from an older query. The full implementation is in rxjs-23.`,endpoints:[{path:`/pokemon?limit=1000`,note:`Names to search as the user types`},{path:`/pokemon/{name}`,note:`Load the selected suggestion`}],steps:[{title:`Start from a stream of input`,task:`Bind a FormControl (or fromEvent(input, 'input')) and subscribe with no operators. Type "pikachu" quickly and count the emissions and requests in the Network tab. Then add debounceTime(250) so only a pause triggers work.`,learn:`Debouncing a search input with RxJS`},{title:`Skip duplicate and tiny queries`,task:`Add map(q => q.trim()), distinctUntilChanged() and filter(q => q.length >= 2). Type "pika", delete "a" and retype "a" quickly; confirm the trimmed duplicate does not trigger a request and that clearing the input clears the suggestion list instead of calling the API.`,learn:`debounceTime and distinctUntilChanged together`},{title:`Cancel stale requests with switchMap`,task:`Move the search into switchMap(query => this.api.search(query).pipe(...)). Slow the response down (a deliberate delay(600) in the service) and type two different prefixes quickly. Expected: the first request is cancelled and only the newest query's results appear. Explain why concatMap and exhaustMap are worse for search.`,learn:`switchMap for cancellation`},{title:`Keep the stream alive through errors`,task:`Put catchError(() => of([])) INSIDE switchMap, add a loading flag with tap / finalize (or startWith), and show loading, error and empty states in the template. Search for a query that fails, then type a valid one: autocomplete must still work. Show that a catchError on the outer pipe would kill the stream permanently.`,learn:`Error handling inside switchMap`},{title:`Make it usable with a keyboard`,task:`Convert the stream with toSignal() (or use the async pipe) and clean up manual subscriptions with takeUntilDestroyed(). Add role="combobox", aria-expanded, aria-activedescendant and ArrowDown / ArrowUp / Enter / Escape handlers, and use (mousedown) on an option so clicking it fires before blur hides the list.`,learn:`Complete autocomplete implementation`}],stretch:[`Replace the manual loading flag with rxResource() and compare the error handling.`,`Add a minimum keystroke count and a "No matches" state.`,`Add a result cache with shareReplay({ bufferSize: 1, refCount: true }) for repeated queries.`],starter:`readonly query = new FormControl('', { nonNullable: true });

private readonly results$ = this.query.valueChanges.pipe(
  debounceTime(250),
  map((q) => q.trim()),
  distinctUntilChanged(),
  // TODO: filter short queries, switchMap to the API, catchError inside it
);

readonly results = toSignal(this.results$, { initialValue: [] as string[] });

// TODO: loading / error state and keyboard selection in the template`,covers:[`rxjs-23`,`rxjs-9`,`rxjs-11`,`rxjs-5`,`rxjs-10`]}];var w=[{id:`signals-dex-store`,category:`signals`,title:`A signalStore using every store method and feature`,summary:`Build the filtered dex store with the full NgRx signalStore toolkit, then compare it with the RxJS version.`,durationMinutes:90,prompt:`Re-implement the dex filter store with NgRx signalStore and make it exercise every feature and method the store API offers: signalStore with { providedIn }, withState, patchState, getState, watchState, withComputed, deepComputed, withMethods, signalMethod, rxMethod, withProps, withLinkedState, withHooks (onInit/onDestroy), signalStoreFeature / withFeature, withEntities and its entity updaters, and unprotected in a test. Use the full answer in signals-17 as your reference.`,endpoints:[{path:`/pokemon?limit=`,note:`Queried whenever the filter changes`},{path:`/type/{type}`,note:`Filter chips`}],steps:[{title:`State and the write primitives`,task:`Define the initial state with withState (filter, limit, offset, loading, error). Show patchState with both a partial object and a PartialStateUpdater that changes two related fields atomically (for example offset and loading). Read a plain snapshot with getState() inside a non-reactive helper, and register watchState() in onInit to log each state change with its returned destroy() handle. Mark any private field with a leading underscore and confirm it is not exposed as a state signal.`,learn:`signalStore, withState, patchState, getState and watchState`},{title:`Derived state, shallow and deep`,task:`Expose visibleCount, total and pageNumbers with withComputed. Add a deepComputed for a nested derived object such as { summary, hasNext }. Do not claim computed replaces shareReplay: computed memoizes synchronous derived values, while shareReplay shares an Observable execution. Change only the offset and verify which computeds recalculate.`,learn:`withComputed and deepComputed`},{title:`Every way to add a method`,task:`In withMethods, write setType, setPage and resetFilters as plain methods instead of Subjects, add a signalMethod for a one-way callback such as logging an analytics event, and implement load as an rxMethod<{ type; limit; offset }> with switchMap and catchError inside. Type rapidly: only the latest HTTP request should survive, and a 404 must not kill future loads.`,learn:`withMethods, signalMethod and rxMethod`},{title:`Props, linked state and lifecycle hooks`,task:`Use withProps to hold injected collaborators or constants that are not state. Use withLinkedState with linkedSignal() for a selectedPokemon that resets to the first result whenever the result list changes. In withHooks, call load() from onInit, register a watchState cleanup, and note that rxMethod subscriptions are cleaned up automatically on destroy. Guard browser-only localStorage if the app uses SSR.`,learn:`withProps, withLinkedState and withHooks`},{title:`Normalised entities`,task:`Compose withEntities<Pokemon>() instead of storing a raw results array. Replace the manual list update with setAllEntities(items) inside patchState, and add addEntity, updateEntity, upsertEntity and removeEntity methods (with entityConfig if you use multiple collections). Explain why updating one Pokémon by id does not require rebuilding the whole filter state.`,learn:`withEntities and entity updaters`},{title:`Reusable features and test access`,task:`Extract a small feature (for example reset tracking or request status) with signalStoreFeature and compose it into DexStore with withFeature. Then write a unit test that uses unprotected(DexStore) to set() a state signal directly before asserting a computed value, and explain why production code should still go through patchState.`,learn:`signalStoreFeature, withFeature and unprotected`}],stretch:[`Compare with the RxJS BehaviorSubject store for the same operations.`,`Turn the HTTP call into a resource() / rxResource() so you do not need a loading flag by hand.`,`Add a withCallStatus-style custom feature and reuse it across two different stores.`],starter:`import { computed, inject, linkedSignal } from '@angular/core';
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
);`,covers:[`signals-17`,`signals-1`,`signals-3`,`signals-2`,`signals-8`,`signals-14`]},{id:`signals-effects`,category:`signals`,title:`Effects: when to use them, and when to walk away`,summary:`Practise effect, untracked, cleanup and computed in real situations.`,durationMinutes:30,prompt:`Create one component called EffectsComponent and solve each situation below in it.
Use buttons to change signals and check the console after each click.
Import effect, computed, signal and untracked from '@angular/core'. No API calls needed.`,endpoints:[{path:`/pokemon?limit=20`,note:`Optional real source if you want an effect to react to loaded data`}],steps:[{title:`Save the filter`,task:`Create filter = signal("all"). Write an effect that saves it to localStorage and logs it. Expected: it logs "all" once at start, then on each change. Call set("fire"), set("water") and set("grass") in one click: only "grass" is logged.`,learn:`What effects are and when they run`},{title:`Read without tracking`,task:`Add user = signal("Ash"). Log both filter and user in the effect, and confirm that changing either one re-runs it. Now read user inside untracked(). Expected: only a filter change logs, showing the latest user.`,learn:`When you need untracked()`},{title:`The lost dependency`,task:`Inside an effect, read filter() inside a setTimeout callback. Change the filter. Expected: the effect does not run again. Fix it by reading filter() before the setTimeout.`,learn:`Only synchronous reads are tracked`},{title:`Clean up`,task:`Bind an input to query = signal(""). In an effect, start a 500ms setTimeout that logs the query, and clear it with onCleanup. Type quickly. Expected: one log after you stop.`,learn:`Effect cleanup`},{title:`The circular update`,task:`Create count = signal(0). In an effect, if count() < 5, set count to count() + 1, then log count. Before running, predict how many times it runs. Explain why a missing condition would be dangerous.`,learn:`Why setting signals inside an effect is risky`},{title:`Replace an effect with computed`,task:`Create price = signal(100), qty = signal(2) and total = signal(0). Keep total updated with an effect. Then replace both total and the effect with computed(). Read total() right after qty.set(3) in each version. Expected: the effect version still shows 200, computed shows 300.`,learn:`Effects are for side effects, not derived values`}],stretch:[`Keep the EffectRef returned by effect(), call destroy() from a button and confirm it stops running.`,`Create an effect inside a click handler, read the error, then fix it by passing { injector }.`,`Use linkedSignal() for a selected item that resets when the list changes.`],starter:`readonly filter = signal('all');
readonly user = signal('Ash');
readonly query = signal('');
readonly count = signal(0);

constructor() {
  // 1. save the filter
  effect(() => {
  });
}`,covers:[`signals-3`,`signals-5`,`signals-8`]},{id:`signals-resource`,category:`signals`,title:`Load Pokémon detail with the resource API`,summary:`Status, error and reload without re-inventing a loading flag.`,durationMinutes:30,prompt:`Replace the hand-written request/loading/error state for one Pokémon detail page with Angular's resource API, then compare the responsibilities that resource takes over and the ones it does not (such as cross-instance caching).`,endpoints:[{path:`/pokemon/{name}`,note:`The resource request`}],steps:[{title:`The minimal resource`,task:`Define a resource that takes name() as its request and calls the API. Render its status (idle, loading, error, resolved), the value, and the error. Count how many flags you did not have to write.`,learn:`resource() basics`},{title:`Reload and retry`,task:`Call resource.reload() when the user clicks "Retry", and show that the request key changes when name() changes. Note that a resource tracks its request and will refetch automatically when it changes.`,learn:`Reloading a resource`},{title:`Compare to the manual version`,task:`Compare the manual and resource versions. A resource provides request status, value, error, reload, and cancellation of an outdated request. It does not automatically provide a shared cache across resource instances, and it does not make every RxJS operator unnecessary.`,learn:`When to reach for resource()`}],stretch:[`Add a default value so the UI does not flash empty while loading.`,`Compare with rxResource when the data source is already an Observable.`,`Show how to transform the loaded value with a computed.`],starter:`readonly name = signal('pikachu');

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
}`,covers:[`signals-3`,`signals-2`,`signals-9`,`signals-15`]},{id:`signals-rxjs-interop`,category:`signals`,title:`Bridge Signals and Observables without losing either`,summary:`toSignal, toObservable, initial values and injection context, in one component.`,durationMinutes:30,prompt:`Create one component called InteropComponent and solve each situation below in it.
Import toSignal and toObservable from '@angular/core/rxjs-interop'.
Show values in the template or log them, and check the result before moving on.`,endpoints:[{path:`/pokemon/{name}`,note:`Used by the search situation`}],steps:[{title:`Show a timer in the template`,task:`You have interval(1000). Display it without the async pipe by using toSignal() with initialValue: 0. Then remove initialValue and check what the signal returns before the first emission (undefined).`,learn:`toSignal and initial values`},{title:`Read a BehaviorSubject as a signal`,task:`Create new BehaviorSubject("fire"). Convert it with toSignal(subject, { requireSync: true }). Add a button that calls next("water") and confirm the template updates. Then try requireSync on a plain Subject and read the error.`,learn:`requireSync for sources that emit immediately`},{title:`React to a signal with RxJS operators`,task:`Bind an input to query = signal(""). Use toObservable(query) with debounceTime(300), distinctUntilChanged() and switchMap() to fetch the Pokémon, then toSignal() to show the result. Type "pikachu" quickly: expect one request in the Network tab.`,learn:`Signal to Observable and back`},{title:`Handle errors`,task:`Search for "abc", which returns 404. See what breaks, then add catchError(() => of(null)) INSIDE switchMap. Confirm that a later valid search still works.`,learn:`toSignal rethrows errors when the signal is read`},{title:`See that toObservable is asynchronous`,task:`Subscribe to toObservable(count). In a button click, call count.set(1), count.set(2) and count.set(3) together. Expected log on click: only 3.`,learn:`toObservable emits the settled value, not every change`},{title:`Fix the injection context error`,task:`Call toSignal() inside a button click method and read the error. Fix it by moving the call to a class field. Then explain how passing { injector } would also work.`,learn:`Where conversion functions can be called`}],stretch:[`Rewrite the search with rxResource() and compare the loading and error handling.`,`Use outputFromObservable() to expose an Observable as a component output.`,`Use outputToObservable() to subscribe to a child component output.`],starter:`readonly query = signal('');
readonly count = signal(0);

// 1. timer -> signal
// 2. BehaviorSubject -> signal
// 3. query signal -> Observable -> result signal
// 5. count signal -> Observable`,covers:[`signals-14`]}];var b=[{id:`misc-sse-stream`,category:`misc`,title:`Stream a ChatGPT-style answer with SSE`,summary:`A small SSE server, a fetch stream reader in Angular, stop, retry and reconnect.`,durationMinutes:90,prompt:`Show Pok\xE9mon names one at a time, the way a chat answer appears.
Run "npm i express", save the starter as server.js and run it with Node 18+.
Add proxy.conf.json containing { "/api": { "target": "http://localhost:3000" } }
and start Angular with "ng serve --proxy-config proxy.conf.json".
Create ChatComponent with a prompt input, Send, Stop and Retry buttons, and an answer area.`,endpoints:[{path:`/api/pokedex-stream`,note:`Local SSE endpoint from the starter`}],steps:[{title:`Read the raw stream`,task:`Run "curl -N http://localhost:3000/api/pokedex-stream". Watch events arrive one by one. Identify id:, event:, data:, the blank line between events and the ": ping" heartbeat.`,learn:`What are Server-Sent Events`},{title:`Read it with fetch`,task:`In ChatService, POST the prompt with fetch. Use response.body.getReader() and TextDecoder, buffer the text, split on blank lines, and append each token to a signal. Expected: names appear one at a time.`,learn:`Streaming with fetch`},{title:`Stop`,task:`Pass an AbortController signal to fetch and call abort() from Stop. Abort the previous request before every Send. Expected: text stops at once, and clicking Send twice never mixes two answers.`,learn:`Cancellation`},{title:`Error, empty and retry`,task:`Send the prompt "fail" (500) and "empty" (no tokens). Check response.ok, show an error with Retry for the first and "No results" for the second. Ignore AbortError, since Stop is not a failure.`,learn:`Streaming UI states`},{title:`EventSource and reconnect`,task:`Add a button that opens new EventSource("/api/pokedex-stream?drop=1"). The server ends the stream after 5 tokens. Expected: the browser reconnects by itself, sends Last-Event-ID (check the Network tab) and resumes at token 6. Close it on the done event.`,learn:`EventSource vs fetch, automatic reconnect`}],stretch:[`Batch token updates with requestAnimationFrame.`,`Explain what you would have to add yourself to get reconnect with fetch.`,`Compare SSE with WebSocket for this feature.`],starter:`// server.js
const express = require('express');
const app = express();
app.use(express.json());

app.all('/api/pokedex-stream', async (req, res) => {
  const prompt = req.body?.prompt;
  if (prompt === 'fail') return res.sendStatus(500);

  const data = await fetch('https://pokeapi.co/api/v2/pokemon?limit=20').then((r) => r.json());
  const names = prompt === 'empty' ? [] : data.results.map((p) => p.name);
  let id = Number(req.headers['last-event-id'] ?? 0);
  const drop = req.query.drop && id === 0;

  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
  const heartbeat = setInterval(() => res.write(': ping\\n\\n'), 3000);
  res.on('close', () => clearInterval(heartbeat));

  while (id < names.length && !res.destroyed) {
    if (drop && id === 5) return res.end();
    await new Promise((resolve) => setTimeout(resolve, 500));
    const text = names[id] + ' ';
    res.write('id: ' + ++id + '\\nevent: token\\ndata: ' + JSON.stringify({ text }) + '\\n\\n');
  }
  res.end('event: done\\ndata: {}\\n\\n');
});

app.listen(3000);`,covers:[`misc-20`,`misc-7`,`angular-55`,`angular-49`]},{id:`misc-workers`,category:`misc`,title:`Two workers, two jobs: web worker and service worker`,summary:`Move slow filtering off the main thread, then make the app load offline.`,durationMinutes:90,prompt:`Create BrowseComponent with a text input and a list. On load, fetch
https://pokeapi.co/api/v2/pokemon?limit=1000. Filter the names on every keystroke using slowMatch(),
which wastes 0.5ms per item on purpose. Part A fixes the typing lag with a web worker.
Part B makes the app load offline with a service worker.`,endpoints:[{path:`/pokemon?limit=1000`,note:`The list to filter`}],steps:[{title:`A1: Reproduce the lag`,task:`Filter in the component with slowMatch(). Type "char" quickly. Expected: typing stutters, and a longtask PerformanceObserver logs tasks of about 500ms.`,learn:`Long synchronous work blocks the main thread`},{title:`A2: Move it to a web worker`,task:`Run "ng generate web-worker filter". Move slowMatch() and the filtering into the worker, and exchange data with postMessage. Expected: typing is smooth and the long tasks from filtering are gone.`,learn:`What a web worker is and how it communicates`},{title:`A3: Ignore old replies and clean up`,task:`Send an id with each message and show only the reply with the latest id. Terminate the worker in ngOnDestroy. Try reading document inside the worker and note the error.`,learn:`Worker limits and lifecycle`},{title:`B1: Add the service worker`,task:`Run "ng add @angular/pwa", then "ng build". Serve the output with "npx http-server -c-1 dist/<app-name>/browser" (ng serve will not do). Check DevTools > Application > Service workers.`,learn:`How Angular registers a service worker`},{title:`B2: Go offline`,task:`Load the page, wait for the service worker to activate, tick Offline in the Network tab and reload. Expected: the app loads but the list fails. Add a dataGroups entry for https://pokeapi.co/** with strategy "performance", rebuild, load twice online, then retry offline.`,learn:`assetGroups vs dataGroups`},{title:`B3: Ship a new version`,task:`Change the page heading and rebuild. Reload: the old heading still shows. Use SwUpdate.versionUpdates to show a "Reload" button on VERSION_READY.`,learn:`How cached versions are updated`}],stretch:[`Explain why a service worker would not fix the typing lag, and a web worker would not make the app work offline.`,`Compare the "freshness" and "performance" strategies with the network offline.`],starter:`slowMatch(name: string, query: string): boolean {
  const end = performance.now() + 0.5;
  while (performance.now() < end) {}
  return name.includes(query.toLowerCase());
}`,covers:[`misc-21`,`js-21`,`performance-15`,`performance-7`]},{id:`misc-pwa-security`,category:`misc`,title:`Security boundaries: CORS, auth and XSS`,summary:`Break and fix CORS, auth and XSS, and see what HTTPS does not solve.`,durationMinutes:30,prompt:`Run the starter as server.js with "node server.js" (port 3000). Run your Angular app on
port 4200 and create SecurityComponent with a button for each request and an area showing the
status and response. Keep the Network and Console tabs open.`,endpoints:[{path:`http://localhost:3000/profile`,note:`Needs any logged-in token`},{path:`http://localhost:3000/admin`,note:`Needs the admin token`}],steps:[{title:`Trigger a CORS error`,task:`Call /profile with no headers. Expected: a CORS error in the console and status 0 in Angular. Then run "curl -i http://localhost:3000/profile": you get a 401, because CORS is enforced only by browsers.`,learn:`What CORS is`},{title:`Fix it on the server`,task:`Set Access-Control-Allow-Origin to http://localhost:4200. Expected: Angular now sees 401. Then send "Authorization: Bearer user-token". It fails again on the OPTIONS preflight. Fix it by allowing the Authorization header and answering OPTIONS with 204.`,learn:`Preflight requests`},{title:`401 vs 403`,task:`Call /admin with no token (401), user-token (403) and admin-token (200). Handle 401 and 403 with different messages in an HTTP interceptor.`,learn:`Authentication vs authorisation`},{title:`Hiding a button is not security`,task:`Hide the admin button for normal users. Then call /admin with curl and admin-token. It still works, so the server check is the only real protection.`,learn:`What belongs on the server`},{title:`XSS`,task:`Bind the string <img src=x onerror="alert(1)"> with [innerHTML]. Expected: no alert, because Angular sanitises it. Then save a token in localStorage and read it from the console, as any injected script could.`,learn:`What XSS is and how Angular protects you`},{title:`What HTTPS covers`,task:`For each, answer whether HTTPS prevents it and why: someone on public Wi-Fi reading your token, XSS, a missing role check, a stolen token being reused.`,learn:`HTTPS vs application security`}],stretch:[`Add a Content-Security-Policy to the Angular page and block an inline script.`,`Move the token to an HttpOnly cookie and list what changes for CORS and CSRF.`],starter:`// server.js (the hard-coded tokens are for practice only)
const http = require('http');

http.createServer((req, res) => {
  // add CORS headers here in step 2

  const token = req.headers.authorization?.replace('Bearer ', '');
  let status = 200;
  if (token !== 'user-token' && token !== 'admin-token') status = 401;
  else if (req.url === '/admin' && token !== 'admin-token') status = 403;

  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ status }));
}).listen(3000);`,covers:[`misc-22`,`misc-15`,`misc-7`,`misc-20`]}];var U=[...p,...u,...m,...g,...f,...y,...w,...b];var k=class s{minutes=SP.required();formatted=qD(()=>{let a=this.minutes(),e=Math.floor(a/60),t=a%60;return e?t?`${e} hr ${t} min`:`${e} hr`:`${t} min`});static ɵfac=function(e){return new(e||s)};static ɵcmp=UE({type:s,selectors:[[`app-poc-duration`]],inputs:{minutes:[1,`minutes`]},decls:7,vars:1,consts:[[1,`poc-duration`,`inline-flex`,`items-center`,`gap-1`,`whitespace-nowrap`,`text-(--mat-sys-primary)`],[1,`sr-only`],[`aria-hidden`,`true`,1,`material-symbols-outlined`],[`data-testid`,`duration`]],template:function(e,t){e&1&&(Ac(0,`span`,0)(1,`span`,1),SD(2,`Takes about`),Rc(),Ac(3,`span`,2),SD(4,`timer`),Rc(),Ac(5,`span`,3),SD(6),Rc()()),e&2&&(Ev(6),oh(t.formatted()))},encapsulation:2})};export{k as n,U as t};