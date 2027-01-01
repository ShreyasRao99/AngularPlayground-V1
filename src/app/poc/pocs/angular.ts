import { Poc } from '../../../types/poc-type';

export const ANGULAR_POCS: Poc[] = [
  {
    id: 'css-theme-tokens-angular',
    category: 'angular',
    title: 'Build a Light and Dark Theme System in Angular',
    summary:
      'Learn CSS custom properties, Angular signals, component styling, specificity and cascade layers by building a complete theme system.',
    durationMinutes: 60,
    prompt:
      'Build a light and dark theme system for the Angular Pokédex application. The user should be able to switch themes using a button. All colours, shadows, borders and border radii must be controlled through CSS custom properties. Angular signals should manage the selected theme, and CSS should handle the actual appearance changes. The theme must apply consistently across all components without duplicating styles or using !important.',
    endpoints: [
      {
        path: '/type/{type}',
        note: 'Use the selected type as a theme key; colours are local CSS tokens.',
      },
    ],
    steps: [
      {
        title: 'Create a central place for theme variables',
        task: 'Open src/styles.scss, which contains the global styles for your Angular application. Inside :root, define CSS custom properties for the following: --surface, --text-color, --accent-color, --border-color, --card-radius and --card-shadow. Give each variable a light-theme value. Next, open the SCSS file of an existing component, such as your Pokémon card, and replace its hardcoded background and text colours with var(--surface) and var(--text-color). Do the same for its border, radius and shadow. Finally, change the value of --surface in styles.scss and verify that the card updates without modifying its component stylesheet.',
        learn:
          'What are CSS custom properties? What does var() do? Why should shared design tokens be declared globally rather than separately in every component?',
      },
      {
        title: 'Add a dark theme using CSS attributes',
        task: 'In src/styles.scss, create a [data-theme="dark"] selector. Inside it, redefine the same custom properties you created in :root, but give them dark-theme values. Do not create new component selectors or duplicate your existing card styles. For example, change --surface from white to a dark colour and --text-color from dark to white. Manually add data-theme="dark" to your applications root container in app.component.html and verify that the existing components automatically adopt the dark theme. Remove the attribute and verify that the light theme returns.',
        learn:
          'How do CSS custom properties inherit? How does an attribute selector work? Why can the same component stylesheet support multiple themes without duplicating CSS rules?',
      },
      {
        title: 'Connect the theme to Angular signals',
        task: 'Open app.component.ts and create a signal named theme with an initial value of light. Create a toggleTheme() method that switches the signal between light and dark. In app.component.html, bind the root container attribute using [attr.data-theme]="theme()". Add a button with (click)="toggleTheme()". Click the button and verify that the data-theme attribute changes in the browser Elements panel and that the entire application switches themes. Make sure the button remains visible and usable in both themes.',
        learn:
          'How do Angular signals work? What is the difference between [attr.data-theme] and [data-theme]? How does Angular event binding work?',
      },
      {
        title: 'Make theme variables available to every component',
        task: 'Open the SCSS files of at least two different components, such as the Pokémon card and Pokémon details components. Use the global variables you created earlier for their backgrounds, text, borders and shadows. Do not redeclare these variables inside either component. Inspect the rendered elements in browser DevTools and understand how Angulars default ViewEncapsulation.Emulated scopes component styles while still allowing inherited CSS custom properties to reach child elements. As a test, change a global token and verify that both components update.',
        learn:
          'What is ViewEncapsulation.Emulated? How does Angular scope component styles? Why can global CSS custom properties be consumed inside component stylesheets?',
      },
      {
        title: 'Understand CSS specificity and fix conflicting styles',
        task: 'In your global styles.scss, create a .type-chip rule that sets the chip background to red. Then create another rule using #pokemon-details .type-chip that sets the background to blue. Add a chip inside an element with the ID pokemon-details and observe which colour wins. Open browser DevTools, inspect the chip and identify the winning declaration in the Styles panel. Now replace #pokemon-details with a class selector and experiment with the order of the rules. Your goal is to understand why the ID selector wins and why avoiding unnecessary IDs makes styles easier to override. Do not solve the conflict using !important.',
        learn:
          'How is CSS specificity calculated? What happens when two selectors have different specificity? What happens when they have equal specificity? Why are classes generally better than IDs for styling?',
      },
      {
        title: 'Organise styles using CSS cascade layers',
        task: 'In src/styles.scss, declare the following layers in this exact order: @layer base, components, utilities. Move your basic application styles into base, reusable component styles into components, and helper classes into utilities. Now create the same .type-chip selector in both base and utilities, but give each a different background colour. Verify that the utilities declaration wins. Next, increase the specificity of the selector in base and verify that the normal declaration in utilities still wins. This demonstrates that normal declarations in later layers take precedence over earlier layers, even when the earlier selector has higher specificity.',
        learn:
          'What are CSS cascade layers? How do layers affect specificity? How does the order of layers differ from the order of selectors?',
      },
    ],
    stretch: [
      'Use prefers-color-scheme to detect whether the users operating system prefers light or dark mode. Apply that preference when the application first loads.',
      'Persist the selected theme in localStorage so refreshing the browser does not reset the users choice.',
      'Create a ThemeService using Angular signals. Move the theme signal and toggleTheme() method into the service, then inject it into AppComponent.',
      'Add a --type-color CSS custom property and dynamically assign Pokémon type colours using Angular [style.--type-color] binding.',
      'Use color-mix() to generate hover and border colours from existing theme tokens instead of defining additional hex values.',
      'Use a CSS container query to change the card radius when a Pokémon card is displayed inside a narrow container.',
    ],
    starter: `/* src/styles.scss */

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
}`,
    covers: ['css-7', 'css-6', 'css-12', 'signals-1', 'angular-2', 'angular-39'],
  },
  {
    id: 'angular-content-projection',
    category: 'angular',
    title: 'Card shell with named projection slots',
    summary: 'One card layout, four call sites, no duplicated markup.',
    durationMinutes: 60,
    prompt:
      'Four places in the dex need a card: the grid, the search results, the "my favourites" list and the detail header. Build the shell once with content projection and let each caller decide what goes in.',
    endpoints: [
      { path: '/pokemon?limit=20', note: 'Fills the grid call site' },
      { path: '/pokemon/{name}', note: 'Fills the detail call site' },
    ],
    steps: [
      {
        title: 'The naive version',
        task: 'Copy your existing card markup into the four call sites, then add one field (a "favourite" toggle) to all four and count the edits. That duplication is the argument for projection.',
        learn: 'Why projection exists',
      },
      {
        title: 'One slot, then a named slot',
        task: 'Build <app-pokemon-card> with a single <ng-content> and pass the sprite, name and types in. Then convert it to named slots: <ng-content select="[card-media]">, <ng-content select="[card-body]"> and <ng-content select="[card-actions]">. Note that any markup that matches no selector is dropped, which is the single most common projection bug.',
        learn: 'What is content projection (ng-content)',
      },
      {
        title: 'Project the same card four ways',
        task: 'Use the shell in the grid with the sprite projected, in the search results with a highlighted name, in favourites with a delete action in the footer slot, and in the detail header with no media at all. One component, four templates, zero conditionals inside the shell.',
        learn: 'Content projection',
      },
      {
        title: 'Control where content lands',
        task: 'Add fallback markup directly inside the matching <ng-content> element (for example, a loading message inside <ng-content select="[card-loading]">). This fallback appears only when no matching content is projected. Separately, create an <ng-template> in the caller and render it with NgTemplateOutlet when you need a caller-controlled template; ng-template is not itself a projection slot. Use ngProjectAs on a projected element when it should match a slot selector without adding that selector attribute.',
        learn: 'ng-template slots, fallback content and ngProjectAs',
      },
      {
        title: 'Be honest about the trade-off',
        task: 'Explain the real boundary: the caller owns the projected markup and can style it, but the shell cannot rearrange the caller’s internal markup. Use contentChild/contentChildren to query projected content and viewChild/viewChildren for elements declared in the shell’s own template. Decide whether the detail header has outgrown a shell with slots and should be its own component.',
        learn: 'When projection is the wrong abstraction',
      },
    ],
    stretch: [
      'Project an <input> into a form-aware slot and wrap it with a label you do not own.',
      'Compare ng-content projection with NgTemplateOutlet and template fragments; Angular content projection itself is still declared with ng-content.',
      'Query projected content with contentChild() and read its value.',
      'Make the shell a standalone component and import it four times.',
    ],
    starter: `@Component({
  selector: 'app-pokemon-card',
  imports: [MatCard],
  template: \`
    <mat-card>
      <ng-content select="[card-media]" />

      <mat-card-content>
        <ng-content select="[card-body]" />

        <ng-content select="[card-loading]">
          <p>Loading…</p> <!-- fallback: rendered when nothing is projected here -->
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
</app-pokemon-card>`,
    covers: ['angular-21', 'angular-2', 'angular-1', 'angular-57', 'angular-58'],
  },
  {
    id: 'angular-signal-paginator',
    category: 'angular',
    title: 'Reusable pagination component',
    summary: 'Extract pagination into a reusable component that any list can use.',
    durationMinutes: 90,

    prompt:
      'Paginate the PokéAPI list, then extract the pagination controls into an <app-paginator> component. The paginator manages its own current page, while the parent manages API requests and data. No page index state or pagination controls should live inside the list component.',

    endpoints: [
      {
        path: '/pokemon?limit=&offset=',
        note: 'The parent calculates limit from pageSize and offset from the current page. Both are passed as query parameters to the API.',
      },
      {
        path: '/pokemon/{name}',
        note: 'Optional detail fetch when a Pokémon is selected.',
      },
    ],

    steps: [
      {
        title: 'Define the reusable paginator component',
        task: 'Create an <app-paginator> component with a clear parent-child communication contract.\n\nINPUTS (Parent → Paginator):\n- totalItems: input.required<number>() — total number of records available. The parent must provide this value using the API response count property.\n- pageSize: input(20) — number of records displayed per page. This input is optional and defaults to 20 when the parent does not provide it.\n\nOUTPUTS (Paginator → Parent):\n- pageChange: output<number>() — emits the newly selected page number whenever the user navigates.\n\nINTERNAL STATE (Paginator only):\n- page: linkedSignal — tracks the current page and resets to 1 whenever pageSize changes.\n- totalPages: computed — calculates the total number of pages using totalItems and pageSize.\n- pageNumbers: computed — generates the page-number buttons.\n\nImplement Previous, numbered page buttons, and Next controls. The parent must not maintain a separate current-page signal. The paginator must not make API requests.',

        learn:
          'Angular component communication, required inputs, default inputs, outputs, and signal APIs.',
      },

      {
        title: 'Manage page state using linkedSignal',
        task: 'Implement the current page using linkedSignal, with pageSize as its source and 1 as its initial/reset value.\n\nWhenever the parent changes pageSize, the paginator must automatically reset its current page to 1.\n\nImplement a setPage() method that:\n1. Accepts the requested page number.\n2. Clamps it between 1 and totalPages.\n3. Updates the internal page signal.\n4. Emits the selected page through pageChange.\n\nDo not emit pageChange if the selected page has not changed.\n\nIMPORTANT: linkedSignal is writable, but it does not automatically emit an output. You must explicitly emit pageChange when the user navigates. Do not create a second page signal in the parent just to track the same state.\n\nExplain why linkedSignal is more appropriate than an effect for resetting derived state.',

        learn:
          'linkedSignal, writable derived state, state ownership, and avoiding unnecessary effects.',
      },

      {
        title: 'Connect limit and offset to the PokéAPI',
        task: 'Implement API pagination in the parent list component. The parent is responsible for constructing the API request using the page information received from the paginator.\n\nFIRST: Understand the API response.\n\nThe initial request to /pokemon returns an object containing:\n- count: total number of Pokémon available.\n- results: Pokémon returned for the current page.\n- next: URL for the next page, if available.\n- previous: URL for the previous page, if available.\n\nUse count as the totalItems input for the paginator. Do not use results.length because it only represents the records on the current page.\n\nSECOND: Connect the parent to the paginator.\n\n- Pass the API count property into [totalItems].\n- Pass a page size of 20 into [pageSize], or omit it to use the default.\n- Listen to (pageChange) to receive the selected page number.\n\nTHIRD: Calculate the API query parameters.\n\nUse these formulas in the parent:\n\nlimit = pageSize\noffset = (currentPage - 1) * pageSize\n\nThe limit determines how many Pokémon the API returns per request. The offset determines how many records to skip before returning results.\n\nFor pageSize = 20, the requests should be:\n\nPage 1 → limit=20, offset=0\nPage 2 → limit=20, offset=20\nPage 3 → limit=20, offset=40\nPage 4 → limit=20, offset=60\n\nFor example, selecting page 3 should produce:\nGET /pokemon?limit=20&offset=40\n\nFOURTH: Implement reactive API fetching.\n\n1. Maintain the current API request parameters in the parent using signals. The parent does not need to maintain the paginator current-page state; it only needs the latest request parameters.\n2. Use toObservable() to convert the changing request state into an Observable.\n3. Use switchMap() to call HttpClient whenever the request parameters change.\n4. Convert the resulting Observable back into a signal using toSignal(), or bind it with the async pipe.\n5. When pageChange emits a new page, update the request parameters with the new limit and calculated offset.\n6. When pageSize changes, reset the request to page 1 with offset 0 and the new limit.\n\nIMPORTANT:\n- The paginator never calls the API.\n- The parent never duplicates the paginator current-page signal.\n- limit comes from pageSize.\n- offset comes from (currentPage - 1) * pageSize.\n- Use switchMap so outdated requests are cancelled when the user changes pages quickly.\n- Do not call .pipe() directly on a signal or use an effect just to fetch data.\n\nFINALLY: Log the limit and offset for three different page changes and verify that the API returns the expected records.',

        learn:
          'PokéAPI pagination, limit and offset, reactive request state, toObservable, switchMap, toSignal, and async pipe.',
      },

      {
        title: 'Verify component reusability',
        task: 'Test the paginator independently from the Pokédex list.\n\n1. Use the same <app-paginator> with a different list of data.\n2. Pass a different totalItems value.\n3. Pass a different pageSize value, such as 10.\n4. Verify that the page count updates automatically.\n5. Verify that changing pageSize resets the current page to 1.\n6. Verify that the parent receives pageChange whenever the user navigates.\n\nThe paginator must work without knowing anything about Pokémon or PokéAPI.',

        learn:
          'Reusable component design, separation of concerns, and testing component contracts.',
      },
    ],

    stretch: [
      'Add a jump-to-page input that clamps values between 1 and totalPages.',
      'Implement ellipsis logic so 200 pages render as 1 ... 24 25 26 ... 200.',
      'Disable or hide navigation edges instead of rendering dead buttons.',
      'Add keyboard support: Home, End, PageUp, PageDown.',
      'Allow the parent to configure pageSize options such as 10, 20, 50, and 100.',
    ],

    starter: `@Component({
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
  // INPUTS: Parent → Paginator
  readonly totalItems = input.required<number>();
  readonly pageSize = input(20);

  // OUTPUT: Paginator → Parent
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
// Parent → Paginator:
//   [totalItems]="totalItems()"
//   [pageSize]="20"
//
// Paginator → Parent:
//   (pageChange)="onPageChange($event)"
//
// API REQUEST (Parent):
//   limit = pageSize
//   offset = (currentPage - 1) * pageSize
//
// Example:
//   Page 1 → /pokemon?limit=20&offset=0
//   Page 2 → /pokemon?limit=20&offset=20
//   Page 3 → /pokemon?limit=20&offset=40
//
// The paginator owns its page state.
// The parent owns the API request state.
// The paginator never calls the API.`,

    covers: [
      'angular-5',
      'angular-16',
      'angular-17',
      'angular-1',
      'signals-1',
      'signals-8',
      'angular-36',
      'angular-40',
      'angular-54',
    ],
  },
  {
    id: 'angular-custom-input',
    category: 'angular',
    title: 'Custom input that works inside a parent form',
    summary: 'Connect a child input component to a parent form with ControlValueAccessor.',
    durationMinutes: 30,
    prompt: `Create NameInputComponent containing a single text input. In a parent component,
create form = new FormGroup({ name: new FormControl('') }), use
<app-name-input formControlName="name" /> inside <form [formGroup]="form">,
and show {{ form.value.name }} below it.`,
    endpoints: [
      {
        path: '/pokemon/{name}',
        note: 'Optional data source if you want to bind a real Pokémon name',
      },
    ],
    steps: [
      {
        title: 'Build the child and register it',
        task: 'Add a plain value property and bind it to the input with [value]. Implement ControlValueAccessor (the methods can be empty for now) and provide NG_VALUE_ACCESSOR with forwardRef. Import ReactiveFormsModule in the parent. Expected: the form renders with no "No value accessor" error.',
        learn: 'NG_VALUE_ACCESSOR tells Angular that this component can act as a form control',
      },
      {
        title: 'Parent to child: writeValue',
        task: 'In writeValue, assign the incoming value to this.value, using an empty string for null. Add a parent button that calls form.controls.name.setValue("Asha"). Expected: the child input shows Asha.',
        learn:
          'Angular calls writeValue for the initial value and for setValue, patchValue and reset',
      },
      {
        title: 'Child to parent: registerOnChange',
        task: 'Angular passes you a function in registerOnChange. Save it as this.onChange. On every input event, update this.value and call this.onChange(newValue). Expected: form.value.name updates as you type.',
        learn: 'Calling the saved function is how the child value reaches the parent form',
      },
      {
        title: 'Touched state: registerOnTouched',
        task: 'Save the function as this.onTouched and call it when the input loses focus. Show form.controls.name.touched in the parent. Expected: false at first, true after you focus and leave the input.',
        learn: 'Forms use touched to decide when to show validation errors',
      },
      {
        title: 'Disabled state: setDisabledState',
        task: 'Add a parent button that toggles form.controls.name.disable() and enable(). Store isDisabled in the child and bind it with [disabled].',
        learn: 'The parent form controls whether the child can be edited',
      },
    ],
    stretch: [
      'Add Validators.required in the parent and show an error once the control is touched.',
    ],
    starter: `@Component({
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
}`,
    covers: ['angular-5', 'angular-2', 'angular-12', 'angular-22'],
  },
  {
    id: 'angular-todo-app',
    category: 'angular',
    title: 'Pokémon to-do list with filters and persistence',
    summary: 'Full CRUD on a signal array, derived filters, and a child component with clean IO.',
    durationMinutes: 120,
    prompt:
      'Add, toggle, delete and edit a "catch list", filter it by All/Active/Completed, show a count of remaining items, and persist to localStorage. Everything in one feature folder.',
    endpoints: [
      { path: '/pokemon?limit=151', note: 'The picker you add items from' },
      { path: '/pokemon/{name}', note: 'Details for the item being added' },
    ],
    steps: [
      {
        title: 'State and immutable updates',
        task: 'Keep todos in a single signal<Todo[]>() and update it with update() instead of mutating the array. Add, toggle, delete and edit all go through it. Confirm the array reference changes on every update - that is what makes OnPush and computed see the change.',
        learn: 'What is a component in Angular, and data binding',
      },
      {
        title: 'Derived state, never stored state',
        task: 'Use computed for the filtered list (All/Active/Completed) and for the remaining count. Do not keep filteredTodos as a signal you update in three places: the filter signal is the only input, and the two computeds are derived from it.',
        learn: 'Change detection and computed state',
      },
      {
        title: 'Persistence as a side effect',
        task: 'Read the stored list before the first save effect can run, validate the parsed data, and then persist changes with effect(). Guard browser-only APIs with isPlatformBrowser (or inject DOCUMENT and check the platform) so the feature also works during server-side rendering. Test a missing key and malformed JSON.',
        learn: 'Signals, computed and effect',
      },
      {
        title: 'Child component with honest IO',
        task: 'Build a TodoItem child with input.required<Todo>() and output() for toggle / delete. Keep it presentational: it receives a Todo through input.required<Todo>() and emits typed outputs for toggle/delete. The parent or store owns the state update; do not rely on DOM event bubbling to communicate between Angular components.',
        learn: 'Component boundaries and unidirectional data flow',
      },
      {
        title: 'Focus management',
        task: 'Inline edit with viewChild() to focus the input when editing starts and to return focus to the row when it saves. Handle the case where the item is deleted while the input is focused.',
        learn: 'Template references, view queries and lifecycle',
      },
    ],
    stretch: [
      'Clear completed with a single update and a confirmation.',
      'Drag to reorder: hold the index in the update callback, do not track it in state.',
      'Undo the last delete by keeping the removed todo and its index for 5 seconds.',
      'Route to /todos so the list survives a refresh through the URL.',
    ],
    starter: `interface Todo {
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
}`,
    covers: [
      'angular-1',
      'angular-2',
      'angular-16',
      'signals-3',
      'signals-1',
      'angular-70',
      'angular-24',
    ],
  },
  {
    id: 'angular-filter-store',
    category: 'angular',
    title: 'Sharing state between unrelated components',
    summary: 'Use an Angular service to keep a filter sidebar and results table in sync.',
    durationMinutes: 60,
    prompt:
      'Build a Pokémon listing page with two independent components: a filter sidebar and a results table. The sidebar allows users to select a Pokémon type, while the table displays Pokémon matching that type. Both components must stay in sync without communicating directly through @Input or @Output. Use an Angular service as the single source of truth.',

    endpoints: [
      { path: '/pokemon?limit=&offset=', note: 'Fetch all Pokémon with pagination.' },
      { path: '/type/{type}', note: 'Fetch Pokémon belonging to a selected type.' },
    ],

    steps: [
      {
        title: 'Create the shared service',
        task: 'Create a DexFilterStore service. It should contain a writable signal representing the selected Pokémon type. Start with type: all. Both components must inject this service instead of maintaining their own copies of the selected type.',
        learn: 'Angular dependency injection and providedIn: root',
      },
      {
        title: 'Connect the filter sidebar',
        task: 'Build a sidebar displaying Pokémon types. When a user selects a type, update the selected type signal in the service. The sidebar must not communicate directly with the results table.',
        learn: 'Writing to shared signals from components',
      },
      {
        title: 'Connect the results table',
        task: 'The results table should read the selected type from the service and display the corresponding Pokémon. When the selected type changes, fetch the appropriate data. For type: all, use the /pokemon endpoint. For other types, use /type/{type}.',
        learn: 'Reading shared signals and reacting to state changes',
      },
      {
        title: 'Handle loading and errors',
        task: 'Expose loading, results and error state through the service. Display a loading indicator while fetching data and an error message if the request fails. Selecting another type after an error should trigger a new request successfully.',
        learn: 'RxJS switchMap, catchError and request state management',
      },
    ],

    stretch: [
      'Add pagination. Changing the selected type should reset the current page to the first page.',
      'Use the URL query parameters to preserve the selected type after refreshing the page.',
      'Add a footer component displaying the total number of Pokémon matching the selected type.',
      'Prevent unnecessary API requests when switching back to a previously selected type.',
    ],

    starter: `@Injectable({ providedIn: 'root' })
export class DexFilterStore {
  // Store the currently selected type.
  // Initially, no type filter is applied.

  // Store the Pokémon results.

  // Store loading and error state.

  // Provide a method to update the selected type.

  // Handle API requests here.
}

// FilterSidebarComponent
// - Displays available Pokémon types.
// - Updates the selected type through the service.

// ResultsTableComponent
// - Reads the selected type through the service.
// - Displays matching Pokémon.
// - Displays loading and error states.`,
    covers: ['angular-8', 'angular-4', 'angular-2', 'angular-71', 'angular-72', 'angular-73'],
  },
  {
    id: 'angular-runtime-forms',
    category: 'angular',
    title: 'Generate the filter form from a JSON schema',
    summary: 'Forms built at runtime, shared across a stepper, plus an async validator.',
    durationMinutes: 90,
    prompt:
      'A mock backend endpoint returns a JSON schema and the app builds the filter form from it. PokéAPI does not provide form schemas, so use a local fixture or mock endpoint for this part. Then add a "name already taken" check that runs while the user types.',
    endpoints: [
      {
        path: '/pokemon/{name}',
        note: 'Returns 404 for an unknown name - use it for the async validator',
      },
      {
        path: '/api/filter-schema',
        note: 'Mock/local backend endpoint; PokéAPI does not provide a form schema',
      },
    ],
    steps: [
      {
        title: 'Schema to FormGroup',
        task: 'Define a schema type (string, number, boolean, enum, plus required/min/max/options), fetch it, and build the FormGroup in a loop with addControl. Show the control count matching the schema length, and add a control at runtime with addControl and remove one with removeControl.',
        learn: 'Forms generated at runtime from a JSON schema',
      },
      {
        title: 'One form across several components',
        task: 'Pass a FormGroup down a stepper so each step owns a FormGroup of its own, and combine them into one parent with addControl per step. Submit once at the end and read the nested value. Explain what breaks if each step builds its own unrelated group.',
        learn: 'A stepper form spread across components that behaves as one form',
      },
      {
        title: 'Validate while the user types',
        task: 'Add an async validator for "is that name taken" that calls the PokéAPI and returns { taken: true }. Wire it with updateOn: \'change\' so it fires as they type, return null when the value is too short to be meaningful. Use timer(250) to debounce the request; Angular unsubscribes the previous async-validator Observable when the control value changes, so the old result cannot win. Do not add switchMap inside a one-value validator unless you have an actual source stream to switch from.',
        learn: 'Async validation against a backend while typing',
      },
      {
        title: 'Show the error, not just the state',
        task: 'Render the message from errors, keep the pending state visible, and disable submit while status === PENDING. Prove the race is gone by typing fast and confirming the message matches the last value.',
        learn: 'Presentation of async validation state',
      },
    ],
    stretch: [
      'Reusable input that works with both ngModel and reactive forms (NG_VALUE_ACCESSOR).',
      'valueChanges piped through debounceTime before hitting the API, to show why both halves matter.',
      'Persist the partially completed form to sessionStorage across a reload.',
      'Unit test the schema-to-group builder with a fixture schema.',
    ],
    starter: `type FieldSchema = {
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

form = new FormGroup({ name: new FormControl('', { asyncValidators: [nameTaken], updateOn: 'change' }) });`,
    covers: [
      'angular-25',
      'angular-13',
      'angular-22',
      'angular-12',
      'angular-33',
      'angular-65',
      'angular-64',
      'angular-63',
    ],
  },
  {
    id: 'angular-interceptors',
    category: 'angular',
    title: 'Auth, spinner and error reporting as interceptors',
    summary: 'One cross-cutting concern per interceptor, and an order that matters.',
    durationMinutes: 75,
    prompt:
      'Every request to your protected backend needs consistent cross-cutting handling: an auth header, a global spinner counter, a normalised error shape, and a trace ID in the logs. Implement them as interceptors rather than copy-paste. Do not attach an auth header to the public PokéAPI.',
    endpoints: [
      { path: '/pokemon/{name}', note: 'Returns 404 - use it to exercise the error interceptor' },
      { path: '/pokemon?limit=', note: 'The normal path through the chain' },
    ],
    steps: [
      {
        title: 'The first functional interceptor',
        task: 'Write an authFn that clones the request, adds the header, and forwards it with next(req). Then add a spinner interceptor that increments on request and decrements on finalise (not on subscribe) so parallel requests cannot desync the counter. Fire two requests at once and confirm the spinner hides only when both finish.',
        learn: 'What is an HTTP interceptor and what are typical use cases',
      },
      {
        title: 'Order is the whole point',
        task: 'Register auth, then tracing, then spinner, then error mapping. For outgoing requests the chain runs in registration order; responses and errors travel back through the chain in reverse order. Log each interceptor to verify this. An error interceptor only sees an error if it is downstream of the point where that error is raised or rethrown.',
        learn: 'Functional interceptors and their execution order',
      },
      {
        title: 'Let a call opt out',
        task: 'Add an HttpContextToken named HIDE_SPINNER so a request can opt out of the spinner only. Use HttpContext on the request. Do not use this mechanism to bypass authentication or other security controls.',
        learn: 'Selective interceptor execution',
      },
      {
        title: 'Turn a 404 into something usable',
        task: 'Normalise HttpErrorResponse into { status, message, url } and rethrow so the caller still has to handle it. Show the difference between catching in the interceptor (every caller is saved from nothing) and catching at the call site where the UI actually knows what to render.',
        learn: 'Error handling and why interceptors are not the place to swallow errors',
      },
    ],
    stretch: [
      'Add a trace/correlation ID in a dedicated tracing interceptor and include it in every error log. Keep tracing separate from authentication and spinner state.',
      'Retry idempotent GETs once on 503 inside the interceptor with a delay.',
      'Refresh an expired token on 401 without looping on the refresh call itself.',
      'Record timings with a mark/measure so slow calls show up in the console.',
    ],
    starter: `export const HIDE_SPINNER = new HttpContextToken<boolean>(() => false);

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
// })`,
    covers: [
      'angular-19',
      'angular-31',
      'angular-30',
      'angular-34',
      'angular-49',
      'angular-69',
      'angular-74',
    ],
  },
  {
    id: 'angular-route-guards',
    category: 'angular',
    title: 'A lazy admin route only admins can reach',
    summary: 'Lazy loading plus access control, and hiding the UI that guards the route.',
    durationMinutes: 45,
    prompt:
      'Two lazy routes: a public dex and an admin reports route. Simulate the admin role in AuthStore and protect the route and navigation link. Remember that a client-side guard is not backend security: a real reports API must independently authorize every request.',
    endpoints: [
      { path: '/pokemon?limit=', note: 'The public lazy route payload' },
      { path: '/pokemon-species/{name}?limit=', note: 'The admin reports data' },
    ],
    steps: [
      {
        title: 'Lazy route first',
        task: "Add { path: 'reports', loadComponent: () => import('./reports/reports').then((m) => m.Reports) } and confirm the chunk only appears in the network panel after you navigate. Put the component in its own folder with its own service, not next to the dex.",
        learn: 'Lazy-loaded routes',
      },
      {
        title: 'A functional CanActivate guard',
        task: "Write canActivate: [() => { const auth = inject(AuthStore); const router = inject(Router); return auth.isAdmin() || router.createUrlTree(['/login'], { queryParams: { returnUrl: router.url } }); }]. Return a boolean or a UrlTree - the UrlTree version redirects for you. Note that guards return Observables too, so a role fetched from the API works without await.",
        learn: 'Route guards and which ones exist',
      },
      {
        title: 'Do not even download it',
        task: 'Add CanMatch to prevent a non-admin from matching/downloading the lazy route. Important: returning false does not automatically run CanActivate or redirect; Angular tries another matching route. Provide a fallback route or return a UrlTree from CanMatch when you want a redirect. Use CanActivate when you want an explicit navigation decision after route matching.',
        learn: 'CanMatch vs CanActivate',
      },
      {
        title: 'Hide what the user cannot use',
        task: 'Guard the template with @if (auth.isAdmin()) or a small structural directive, so the Reports link is not rendered for a normal user. Then type the URL by hand as a normal user and confirm you are bounced, which is the case the guard actually exists for.',
        learn: 'Role-based access control, both halves',
      },
    ],
    stretch: [
      'CanDeactivate with a dirty-form check so a half-written form is not lost.',
      'canActivateChild so the whole reports section is protected, not just its shell.',
      'Return the returnUrl query param and redirect back after login.',
      'Resolve route data before the component renders and show the loading state.',
    ],
    starter: `export const routes: Routes = [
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
// }`,
    covers: [
      'angular-15',
      'angular-41',
      'angular-14',
      'angular-66',
      'angular-67',
      'angular-68',
      'angular-75',
    ],
  },
  {
    id: 'angular-directive-pipe',
    category: 'angular',
    title: 'Highlight directive and a weight pipe',
    summary: 'Add behaviour to an element and transform values for display.',
    durationMinutes: 30,
    prompt:
      'Highlight a Pokémon card when the user hovers over it using a custom attribute directive. Also, create a pipe that converts Pokémon weight from hectograms to kilograms.',
    endpoints: [{ path: '/pokemon/{name}', note: 'Provides the Pokémon weight' }],
    steps: [
      {
        title: 'Create an attribute directive',
        task: 'Create a directive called appHighlight. When the user hovers over an element, change its background colour to light yellow. When the mouse leaves, restore its original background colour. Apply it to a Pokémon card.',
        learn: 'What is an attribute directive and how does it modify an existing element?',
      },
      {
        title: 'Create a custom pipe',
        task: 'Create a pokemonWeight pipe that accepts weight in hectograms and converts it into kilograms. For example, 69 should display as 6.9 kg. Use the pipe in the Pokémon details template.',
        learn: 'What is a pipe and how do you create a custom pipe?',
      },
      {
        title: 'Understand pure pipes',
        task: 'Understand why pipes are pure by default and when Angular executes them again. Briefly explain what an impure pipe does and why it should generally be avoided.',
        learn: 'Difference between pure and impure pipes.',
      },
      {
        title: 'Choose the right tool',
        task: 'Explain the difference between a component, attribute directive and pipe. Identify why the hover behaviour belongs in a directive and weight conversion belongs in a pipe.',
        learn: 'When to use a component, directive or pipe.',
      },
    ],
    stretch: [
      'Allow the highlight colour to be passed as an input to the directive.',
      'Add a border to the card when hovered instead of changing its background.',
      'Allow the weight pipe to accept a different output unit.',
      'Write a unit test for the directive and pipe.',
    ],
    starter: `// Attribute directive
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
}`,
    covers: [
      'angular-3',
      'angular-35',
      'angular-2',
      'angular-38',
      'angular-59',
      'angular-60',
      'angular-61',
      'angular-62',
    ],
  },
  {
    id: 'angular-browse-page',
    category: 'angular',
    title: 'Build a browse homepage from a real interview brief',
    summary:
      'Hero, horizontal rows, keyboard navigation and a detail route - the streaming-homepage take-home, in Angular.',
    durationMinutes: 180,
    prompt:
      'A common front-end take-home is "build a streaming service browse page"; interview reports also ask for image carousels, searchable data tables and product pages with loading, empty and error states. Build that page in Angular from PokéAPI data: a hero, several horizontal discovery rows, focus and hover previews, a lazy detail route, search, and keyboard navigation. Keep a short README of your component boundaries and trade-offs, because the code walkthrough is half the exercise.',
    endpoints: [
      { path: '/pokemon?limit=151&offset=0', note: 'The discovery rows' },
      { path: '/pokemon/{name}', note: 'Detail data for a selected card' },
      { path: '/pokemon/{name}/encounters', note: 'A slow section to defer' },
    ],
    steps: [
      {
        title: 'Clarify the brief and list the edges',
        task: `Timebox ten minutes before coding. Write down what happens with no search results, a failed sprite, a very long name, a keyboard-only user, a slow network, an empty row and a deep link to a detail page. Interviewers grade the edges and the questions you ask as much as the happy path.`,
        learn: 'What interviewers grade in a take-home',
      },
      {
        title: 'Break the page into components',
        task: `Draw the tree: shell, hero, discovery row, card, detail page. Keep the page as the container that fetches and holds one query signal, and make the row and card presentational with signal inputs and an output for selection. Add a second row using the same component to prove it is reusable, and check that no child reaches into a service directly.`,
        learn: 'Component boundaries, inputs and outputs',
      },
      {
        title: 'Build the hero and the horizontal rows',
        task: `Use Grid for the page sections and Flexbox inside a card. Give every sprite an aspect-ratio box and explicit dimensions so nothing jumps, use overflow-x: auto with scroll-snap for a row, and add previous/next buttons that scroll by roughly one card width. Truncate long names with a title attribute, and check the layout at 360px and at desktop width.`,
        learn: 'Grid versus Flexbox and responsive layout',
      },
      {
        title: 'Search with one source of truth',
        task: `Hold the query in a single signal and derive the visible rows with computed(). If a keystroke triggers a request instead, debounce the query, distinctUntilChanged it and switchMap so stale responses cannot land. Never store both the query and a separate filtered copy that can drift; add a test that types, deletes a character and gets the same rows back.`,
        learn: 'Derived state instead of duplicated state',
      },
      {
        title: 'Make it usable without a mouse',
        task: `Make every card a real button or link so Enter opens the detail route, add visible focus rings, arrow keys to move focus across a row, and aria-labels that say which Pokémon a card opens. Add a skip link to the rows. Tab through the whole page with the mouse unplugged and fix anything you cannot reach.`,
        learn: 'Accessibility in a component-based UI',
      },
      {
        title: 'Make it feel finished',
        task: `Add a skeleton while the first page loads, an empty state for a search with no matches, and a Retry button when the request fails. Lazy-load sprites, defer the slow encounters section with @defer (on viewport), and route to /browse/:name with loadComponent so a deep link opens the detail directly and an unknown name shows a not-found state.`,
        learn: 'Loading, empty and error states, lazy routes',
      },
      {
        title: 'Write the walkthrough notes',
        task: `Write a README with what you built, the component boundaries, two trade-offs you accepted and what you would do with another hour. Rehearse explaining why the state lives where it does and how you would change the page for 10,000 cards or a slower API. That explanation is the interview.`,
        learn: 'Defending architectural decisions',
      },
    ],
    stretch: [
      'Add infinite scroll on the last row with an IntersectionObserver sentinel and a stable track key.',
      'Add a watchlist persisted to localStorage and synced across tabs with BroadcastChannel.',
      'Measure LCP and CLS before and after the image changes, and report the numbers in the README.',
    ],
    starter: `// browse/browse-page.ts - a small container, presentational children
@Component({
  selector: 'app-browse-page',
  standalone: true,
  imports: [RouterLink, PokemonCard],
  template: \`
    <label>
      Search
      <input type="search" [value]="query()" (input)="query.set(valueOf(\$event))" />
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
      <p>No Pokémon match that search.</p>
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
}`,
    covers: [
      'angular-1',
      'angular-5',
      'angular-48',
      'angular-46',
      'css-11',
      'html-4',
      'performance-16',
      'angular-42',
      'angular-43',
      'angular-47',
    ],
  },
  {
    id: 'angular-collapsible-json-viewer',
    category: 'angular',
    title: 'Collapsible JSON viewer with a recursive component',
    summary:
      'Render arbitrary nested PokéAPI JSON as an expandable tree using a component that renders itself.',
    durationMinutes: 45,
    prompt:
      'Fetch one Pokémon from /pokemon/{name} and render the entire response as a collapsible JSON tree. Build one JsonNodeComponent that renders a single key/value pair and recurses for nested objects and arrays - no third-party JSON viewer library, and no flat pre-formatted <pre> dump. The complete solution is in angular-78.',
    endpoints: [{ path: '/pokemon/{name}', note: 'Deeply nested JSON to render as a tree' }],
    steps: [
      {
        title: 'Separate leaves from branches',
        task: `Give JsonNodeComponent key = input.required<string>() and value = input.required<unknown>(). Write a type guard isBranch(value): value is object | unknown[] that returns false for null (remember typeof null === 'object'), and render primitives and null as a leaf with a formatted label.`,
        learn: 'Components, inputs and recursive base cases',
      },
      {
        title: 'Recurse with the component’s own selector',
        task: `In the branch template, use @for over Object.entries(value()) for objects and value.entries() for arrays, and render <app-json-node [key]="entry.key" [value]="entry.value" /> for each child. A standalone component already has itself in scope, so no self-import or forwardRef is needed. Verify recursion terminates on a real Pokémon response.`,
        learn: 'Recursion in an Angular component',
      },
      {
        title: 'Collapse state per node',
        task: `Add expanded = signal(false) on the node and a <button type="button" [attr.aria-expanded]="expanded()"> that calls expanded.update(v => !v). Show the item count next to each collapsed branch (e.g. "stats [6]") and render children only when expanded() is true.`,
        learn: 'Signals for local component state',
      },
      {
        title: 'Keep it stable and safe',
        task: `Use ChangeDetectionStrategy.OnPush, track entry.key (not $index) in @for so collapsing one branch does not reset sibling nodes, and pass depth down with a maxDepth guard. Explain how a WeakSet of seen ancestors would protect against cyclic input.`,
        learn: 'OnPush, stable track keys and recursion guards',
      },
      {
        title: 'Connect it to the API',
        task: `In the parent, fetch /pokemon/{name} with HttpClient, show loading and error states, and pass the resolved object into <app-json-node key="pokemon" [value]="data()" />. Expand a nested branch such as stats and confirm only that branch's signal changed.`,
        learn: 'Wiring a recursive component to async data',
      },
    ],
    stretch: [
      'Start with the first two levels expanded using an initialExpanded input.',
      'Add a "Copy path" action that builds a dotted key path from root to the node.',
      'Add a filter box that highlights matching keys while keeping their ancestor branches open.',
    ],
    starter: `@Component({
  selector: 'app-json-node',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    @if (isBranch(value())) {
      <button type="button" [attr.aria-expanded]="expanded()" (click)="expanded.update(v => !v)">
        {{ expanded() ? '▾' : '▸' }} {{ key() }}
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
}`,
    covers: ['angular-78', 'js-28', 'angular-1', 'angular-2'],
  },
];
