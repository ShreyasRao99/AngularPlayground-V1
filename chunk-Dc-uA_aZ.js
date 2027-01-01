import{An as nu,C as GI,Fn as oh,Ft as YI,Ht as _u,J as Pp,Jt as b,K as PP,Kn as ru,Mt as XI,Vn as qD,W as Oc,_n as jp,an as gi,ar as vD,c as BI,dn as ih,fr as xc,gt as UE,kt as WI,ot as SD,st as SP,t as $I,v as Ev,wt as VI,x as Fp,xt as Up}from"./chunk-D7KOzRJ8.js";import{r as Sn,t as $o}from"./chunk-Bzt8ULfL.js";import{D as Mt,E as zn,O as wt,S as Rt,Z as s,v as Nt,x as Pn}from"./main-SKPSJQMN.js";import"./chunk-CD4ZPEyW.js";import"./chunk-MiRgF9i9.js";import{t as C}from"./chunk-BHX_jBSv.js";import{t as N}from"./chunk-BSj9lV0k.js";import{n as _t,t as Vt}from"./chunk-Bz-MtDHj.js";import"./chunk-B2a_9mx0.js";import{n as Y,t as J}from"./chunk-Dqs0Xemh.js";var E=/(\*\*[^*]+\*\*|\*[^*\s](?:[^*]*[^*\s])?\*|`[^`]+`)/g;function P(e){let n=[],t=0,a;for(E.lastIndex=0;(a=E.exec(e))!==null;){a.index>t&&n.push({text:e.slice(t,a.index)});let c=a[0];c.startsWith(`**`)?n.push({text:c.slice(2,-2),bold:!0}):c.startsWith("`")?n.push({text:c.slice(1,-1),code:!0}):n.push({text:c.slice(1,-1),italic:!0}),t=E.lastIndex}return t<e.length&&n.push({text:e.slice(t)}),n.filter(c=>c.text.length>0)}function te(e){let n=[],t=e.replace(/\r\n/g,`
`).split(`
`),a=[],c=[],p=()=>{a.length&&(n.push({kind:`paragraph`,runs:P(a.join(` `))}),a=[])},k=()=>{c.length&&(n.push({kind:`list`,items:c.map(T=>P(T))}),c=[])};for(let T of t){let b=T.trim();if(!b){p(),k();continue}let x=b.match(/^(#{2,4})\s+(.*)$/);if(x){p(),k(),n.push({kind:`heading`,level:x[1].length,text:x[2]});continue}if(b.startsWith(`# `)){p(),k();continue}if(b.startsWith(`- `)){p(),c.push(b.slice(2));continue}k(),a.push(b)}return p(),k(),n}function ne(e){return P(e.replace(/\s+/g,` `).trim())}var ae=[{id:`sd-1`,sourceId:`FSD-01`,title:`Collaborative Document Editor (Google Docs)`,difficulty:`advanced`,chapter:`# Collaborative Document Editor (Google Docs)

*Advanced \xB7 FSD-01*

## The problem
Design the frontend of a browser-based rich-text document editor where several users edit the same document at the same time, see each other's cursors and selections, can comment, can keep working through short network drops, and can open the document history. The users are knowledge workers on laptops (some on flaky Wi-Fi), reviewers who mostly read and comment, and viewers with read-only access. Documents range from one paragraph to hundreds of pages. The hardest part is not the editor UI, it is keeping every participant's copy of the document convergent while edits are concurrent, while the typing experience stays instant (local keystrokes must never wait for the network).

## What the frontend must deliver

### Users
- Editors (type and format text concurrently)
- Commenters (add comments and suggestions)
- Viewers (read-only, live updates)
- Document owners (sharing, permissions, version history)

### Core capabilities
- Rich text editing: paragraphs, headings, lists, tables, images, links, inline formatting
- Real-time collaboration with remote cursors and selections (presence)
- Autosave with no explicit save button; visible save state ('Saving...', 'Saved', 'Offline')
- Comments anchored to ranges that survive concurrent edits
- Undo/redo that undoes only the local user's own changes
- Version history and restore
- Sharing and role-based permissions (owner, editor, commenter, viewer)
- Offline editing with later merge
- Copy/paste from external sources with sanitisation

### Quality goals
- Local typing latency under roughly 16 ms per keystroke (the editor must not wait for the server)
- Remote edits visible to collaborators in well under a second on a healthy network
- Convergence: all clients end with the identical document
- No lost edits across reconnects
- Large documents (100+ pages) remain scrollable and typeable
- Accessible editing (screen readers, keyboard)
- Secure: server enforces permissions; user content is sanitised

### Scale and performance assumptions
- Typical session: 2-10 simultaneous editors; popular docs may have many viewers (presence and cursor traffic should be throttled for large audiences)
- Operations are small (a few bytes to a few KB); batch and coalesce rapid keystrokes
- Initial load: show the document quickly (server sends a snapshot plus the current revision, then the socket attaches)
- Editor bundle is heavy: lazy-load the editor route and defer non-critical features (comments sidebar, history) until needed

## The shape of the solution
The Angular app is a thin shell around a purpose-built editor engine. Do not build rich-text editing on raw contentEditable and execCommand: contentEditable behaves differently across browsers and execCommand is deprecated. Use a document-model-based editor framework such as ProseMirror (schema-defined document tree, immutable states, transactions made of steps, plugins). The editor owns the document model; Angular owns the surrounding UI (toolbar, sidebars, dialogs, sharing, status bar). Collaboration is layered on top: a CollabService maintains one WebSocket per open document, feeds local steps to the server, applies remote steps to the editor, and exposes presence and connection state as signals. The server (not covered in depth, but the responsibilities are listed below) is the authority on operation order and permission checks.

## Organising the Angular application
- app.routes.ts: lazy route 'docs/:id' using loadComponent for DocumentPageComponent, so the editor bundle is not in the initial chunk
- features/docs/document-page: smart container; resolves the document snapshot via a route resolver or httpResource, creates the CollabSession in its providers
- features/docs/editor: EditorComponent that hosts the ProseMirror EditorView in a div, outside Angular change detection hot paths
- features/docs/toolbar, comments-panel, history-panel, share-dialog, presence-avatars: presentational and smart components using OnPush and signals
- core/realtime: WebSocketService (transport), CollabService (document protocol), PresenceService
- core/offline: OfflineDocStore (IndexedDB) for unsent steps and snapshot
- shared/: permissions directive, save-status indicator, a11y helpers

## Components and their responsibilities

### DocumentPageComponent
Route-level container. Reads :id, loads metadata and initial snapshot, provides a DocumentSession (scoped service) so CollabService and store die with the page.

### EditorComponent
Creates and destroys the ProseMirror EditorView, registers plugins (history, collab, keymaps, input rules, placeholder), forwards state changes to the facade through a dispatchTransaction callback.

### ToolbarComponent
Reads editor state (is bold active, current heading level) from a computed signal fed by the editor state and issues commands via the facade; it never mutates the DOM.

### PresenceAvatarsComponent
Displays active collaborators from the presence signal.

### CommentsPanelComponent
Lists comment threads and anchors; anchors are mapped through document steps so they track text as it moves.

### SaveStatusComponent
Shows 'Saving', 'Saved', 'Offline, changes will sync' based on the connection signal and pending step count.

## Services and boundaries
- DocumentFacade: the only API components use; exposes document metadata, role, save status and commands (applyFormat, addComment).
- DocumentApiService: HttpClient wrapper for REST endpoints: GET snapshot, GET history, POST share, POST comment.
- CollabService: protocol logic (send steps, receive steps, acks, replay).
- WebSocketService: low-level connection with reconnect and heartbeat.
- PresenceService: throttled local cursor broadcast and remote cursor map.
- OfflineDocStore: IndexedDB persistence of the last snapshot and the unacknowledged step queue.

## Choosing where state lives
Three kinds of state with different owners. (1) Document content is owned by the editor engine (ProseMirror EditorState) and the collab protocol; do not mirror it in NgRx, because the editor already has a precise, immutable, transaction-based state and duplicating a whole document in a store is wasteful and invites divergence. (2) UI and session state (role, save status, connection status, selected comment, sidebar open) is small, local to the document page and best expressed with signals in the DocumentFacade or a small SignalStore. (3) Server-cached lists (document list, comments, version history) are request/response data: httpResource or a service with RxJS. NgRx Store is not necessary here; it would help only if the broader app (an entire Drive-like product) has many cross-feature concerns. Decision: signals for UI state, RxJS for the socket stream and debouncing, ProseMirror for document state.

## Communicating with the application
REST (HttpClient) for: loading the document snapshot (content JSON plus revision number), permissions, version history list and restore, comments CRUD, sharing. WebSocket for: step submission, step broadcast, acknowledgements, presence. Tokens: the access token is attached by an HttpClient interceptor for REST; for the WebSocket the browser API cannot set an Authorization header, so request a short-lived single-use ticket over REST and pass it in the connection URL or first message; the server validates the ticket and the document permission before joining the room.

## Real-time behaviour
One WebSocket per open document (or one multiplexed socket per tab with room subscriptions). The protocol carries: join(docId, lastKnownRevision), steps(clientId, version, steps[]), ack(newVersion), remoteSteps(version, steps[], clientIds[]), presence(clientId, selection, name, color), error(code). [[BE]]The server serialises operations per document (single writer per document shard), assigns a revision number, persists, and broadcasts.[[/BE]] This is the central-authority OT-style model that the ProseMirror collab module is designed for.

## Browser capabilities used
- WebSocket (transport)
- IndexedDB (offline snapshot and unsent steps)
- Selection and Range APIs via the editor engine
- Clipboard API and paste events (sanitise pasted HTML)
- ResizeObserver and IntersectionObserver (toolbars, lazy rendering of heavy blocks such as images)
- BroadcastChannel and Web Locks (one socket per document across tabs)
- Web Workers (spellcheck, large diffs for version history, export)
- Page Visibility and online/offline events (adapt presence and reconnection)
- Service Worker (offline shell for the app)

## The browser's responsibility\u2014and where it stops

The Angular application is responsible for:
- Render and edit the document locally, apply local steps instantly
- Buffer unacknowledged local steps and rebase them over remote steps
- Reconnect, resubscribe and resend after drops
- Throttle presence updates
- Sanitise pasted content before it enters the document model
- Hide UI that the user's role cannot use (UX only)

[[BE]]The backend remains authoritative for identity, permissions, persistence, shared ordering/consistency, and business rules.[[/BE]] The browser can provide immediate feedback and hide unavailable actions, but it must treat server responses as authoritative and recover gracefully when a request is rejected.

## A user journey, step by step

### 1. User types a character
The browser fires a beforeinput/keydown event. ProseMirror translates it into a transaction containing steps (for example ReplaceStep). The editor view immediately applies the transaction to its local state and re-renders just the affected DOM; the user sees the character with no network dependency. This is the core of local-first typing.

### 2. Collab plugin records the step as unconfirmed
The collab plugin keeps the document version the client is based on and a list of unconfirmed steps. A step is not final until the server acknowledges it.

### 3. CollabService sends steps
After a small debounce (batching rapid keystrokes), CollabService asks the plugin for sendableSteps (version, steps, clientID) and sends them over the WebSocket. Only one batch is in flight at a time; if the batch is outstanding, new local steps wait in the unconfirmed list.

### 4. Server orders and validates
The server checks the socket's permission, compares the client's base version with the document's current version. If they match, it appends steps, bumps the version, persists and acks. If the client is behind (others committed first), the server rejects or ignores the batch and the client must first receive and apply the missing remote steps, then rebase and resend.

### 5. Server broadcasts to others
Accepted steps are published to every server instance holding sockets for this document; each sends the steps with the new version to its clients, including the sender (as an ack with the same clientID).

### 6. Remote client applies steps
The remote CollabService calls receiveTransaction (ProseMirror collab) which rebases any local unconfirmed steps over the incoming steps (this is the transformation that preserves intent) and produces a transaction applied to the editor. The user sees remote text appear without losing their own in-progress edit.

### 7. Sender processes the ack
When the sender receives its own steps back (matching clientID), they are removed from the unconfirmed list and the base version advances. The save indicator changes from 'Saving' to 'Saved' when the unconfirmed list is empty.

### 8. Presence updates
Selection changes are throttled (for example every 100-200 ms) and sent as ephemeral presence messages, never persisted in the document history. Remote cursors are drawn as decorations mapped through each incoming transaction so they stay attached to the right text.

### 9. Disconnect and recovery
On socket close, status becomes 'Offline'. The editor remains editable; unconfirmed steps accumulate (and are mirrored to IndexedDB). On reconnect the client sends join(docId, lastKnownVersion); the server replies with missing steps (or a fresh snapshot if too far behind). The client applies them, rebases its pending steps, resends, and the status returns to 'Saved'.

## Angular implementation approach
The key discipline is to keep the editor engine outside Angular's reactive loop for per-keystroke work. Create the EditorView inside ngAfterViewInit (or an afterNextRender hook so SSR does not break), use NgZone.runOutsideAngular in zone-based apps so ProseMirror's DOM listeners do not trigger change detection on every event, and publish only coarse state (active marks, selection summary, save state) into signals. Use OnPush everywhere and signals for UI. Use RxJS inside CollabService for debouncing and the socket stream.

## Concepts worth understanding

### Document model and editor engine (ProseMirror)

**What it is.** ProseMirror is a toolkit for building rich-text editors around a schema-defined document tree rather than raw HTML. State is immutable; every change is a transaction made of steps; plugins add behaviour (history, collaboration, input rules).

**Why it matters.** ContentEditable is inconsistent across browsers and exposes uncontrolled HTML. Collaboration requires a precise, serialisable representation of changes (steps) and the ability to map positions through changes, which a raw DOM cannot offer.

**How it works.** The schema defines allowed nodes and marks (paragraph, heading, bold). A Transaction produces Steps (for example ReplaceStep, AddMarkStep) that can be serialised to JSON, inverted for undo, and mapped (StepMap) to transform positions such as cursors and comment anchors. EditorView renders state to the DOM and turns DOM events back into transactions. The collab module builds on steps for rebasing. Official guide: prosemirror.net/docs/guide.

**Why this design uses it.** The collaborative editor needs a position-mappable, serialisable change format and schema validation of incoming operations. ProseMirror provides these and has a documented collaboration module.

**When it may be the wrong choice.** For a simple comment box or markdown textarea, a full editor engine is overkill; a plain textarea or a lightweight editor suffices. Alternatives with similar models: Slate, Lexical, TipTap (which wraps ProseMirror), Quill.

**Angular connection.** Wrap EditorView in an Angular component, keep the editor outside the zone for performance, expose commands through a facade, and keep the schema in a shared TypeScript module so server validation can use the same schema definition if the server is Node-based.

**Trade-offs.**
- Powerful and precise but a significant learning curve
- Bundle size: lazy-load the editor

### Operational Transformation versus CRDTs for this design

**What it is.** OT transforms concurrent operations so replicas converge with a central server ordering them. CRDTs encode positions as unique identifiers so merges are order-independent.

**Why it matters.** Two users insert text at the same position, or one deletes a paragraph while another types inside it. Naive application diverges.

**How it works.** With ProseMirror collab (central authority, OT-like rebasing): the server accepts steps only if the client's version equals the current version; otherwise the client must catch up, rebase unconfirmed steps over the new steps and resend. [[BE]]With a CRDT (for example Yjs): every client applies updates in any order, and the library merges them; offline peers can merge later with no central sequencer, at the cost of per-character metadata and tombstones.[[/BE]] Presence in Yjs uses the awareness protocol.

**Why this design uses it.** Because the product has a server anyway (permissions, history, comments), a central-authority model is a good fit and keeps operations small and auditable. If offline-heavy or peer-to-peer collaboration were core, CRDTs would be a strong alternative. The decision is a trade-off, not a verdict.

**When it may be the wrong choice.** Do not hand-write transformation functions for rich-text trees; subtle bugs cause permanent divergence. Do not claim that WebSockets solve conflicts.

**Angular connection.** Pick one library-supported approach. For ProseMirror: prosemirror-collab plus an authority server. For Yjs: y-prosemirror binding, y-websocket provider, y-indexeddb for offline persistence.

**Trade-offs.**
- Central authority: simpler data, requires the server in the path of every edit
- [[BE]]CRDT: strong offline merge, higher memory and metadata, harder server-side validation[[/BE]]

### WebSockets in the document session

**What it is.** A persistent full-duplex channel between the editor and the document server (RFC 6455).

**Why it matters.** Collaborators need to see each other's edits and cursors with low latency; polling would delay and waste bandwidth, and edits flow both ways.

**How it works.** HTTP Upgrade handshake produces a 101 response; afterwards messages are JSON or binary frames. In this design the socket carries join, steps, acks, presence and errors. Browsers do not expose ping frames, so an application heartbeat detects half-open connections. Reconnect uses exponential backoff with jitter; after reconnect the client sends its last known version so the server can replay missing steps; duplicates are ignored because steps are tied to versions and client IDs.

**Why this design uses it.** Editing is bidirectional and frequent; SSE (one-way) could deliver remote steps, but client steps would need separate HTTP requests with extra overhead and ordering concerns. WebSockets keep a single ordered channel.

**When it may be the wrong choice.** If you only need read-only live viewing, SSE is simpler. If infrastructure forbids long-lived connections, use long polling as a fallback with degraded latency.

**Angular connection.** DocSocketService: signal state, ticket-based auth, heartbeat, reconnect. CollabService consumes messages$ and rejoin on opened$. Components never touch the socket directly.

**Trade-offs.**
- [[BE]]Sticky routing or a pub/sub backplane is required for multi-server scaling[[/BE]]
- [[BE]]Per-document single writer simplifies ordering but needs sharding by document id[[/BE]]

### Presence and awareness

**What it is.** Presence is ephemeral information about who is online and where their cursor or selection is.

**Why it matters.** Collaboration feels broken without knowing who else is editing and where.

**How it works.** Each client sends throttled selection messages; the server relays them without persisting. Remote cursors are rendered as editor decorations (not document content) and mapped through incoming steps so they follow the text. Presence entries expire on timeout or on a leave event; a disconnected client is detected through socket close or heartbeat timeout on the server.

**Why this design uses it.** Presence traffic is higher frequency than edits but loss-tolerant, which justifies a separate lighter message type and throttling.

**When it may be the wrong choice.** Never include presence in the persisted document or version history. For huge audiences (hundreds of viewers) send only aggregate counts or sample cursors.

**Angular connection.** PresenceService with throttleTime and a signal map. Decorations are created by a ProseMirror plugin reading the signal through a callback.

**Trade-offs.**
- Throttling reduces traffic but makes cursors slightly laggy

### Offline editing with IndexedDB and Service Worker

**What it is.** Persisting the app shell, the last snapshot and unsent operations locally so editing can continue offline and sync later.

**Why it matters.** Mobile networks drop; losing typed text is unacceptable.

**How it works.** Service worker precaches the app shell and editor chunk (Angular service worker assetGroups). IndexedDB stores the snapshot and the queue of unconfirmed steps. On reconnect, the client joins with its base version; if the server has moved on, the client receives intervening steps, rebases the stored steps over them, and resends. Conflicts that cannot be rebased semantically still converge but may read oddly; this is inherent to automatic merging.

**Why this design uses it.** Docs are long-form work where preserving input matters more than strict server-first consistency.

**When it may be the wrong choice.** Do not promise offline editing for documents whose permissions may have been revoked while offline; the server must reject and the UI must handle it.

**Angular connection.** OfflineDocStore; SwUpdate for new versions; online/offline events plus socket state for the status UI.

**Trade-offs.**
- Storage management, stale snapshots, and merge surprises

### Multi-tab handling with BroadcastChannel and Web Locks

**What it is.** Making several tabs showing the same document behave sensibly.

**Why it matters.** Two tabs with the same document and the same user would create two sockets and two collaborator identities, causing self-conflicts and double presence.

**How it works.** Use navigator.locks.request('doc:'+id, ...) so exactly one tab (leader) holds the socket; the leader relays remote steps to follower tabs over BroadcastChannel and followers send local steps to the leader. Alternatively treat each tab as a separate client with its own clientID (simplest and the common approach: the server handles them as independent collaborators).

**Why this design uses it.** The simpler independent-clients approach is acceptable; leader election is an optimisation for resource use.

**When it may be the wrong choice.** BroadcastChannel only reaches same-origin contexts in the same browser; it never syncs different users.

**Angular connection.** A TabCoordinator service using navigator.locks and BroadcastChannel.

**Trade-offs.**
- Leader election complexity versus simplicity of independent clients

## Performance
- Typing must never wait for the network: apply locally first, sync asynchronously. Measure keystroke-to-paint; keep per-transaction work small.
- Run the editor outside Angular change detection hot paths (NgZone.runOutsideAngular in zone-based apps; zoneless apps simply avoid unnecessary signal writes per keystroke). Publish coarse state to signals only when it changes (for example when active marks differ), not on every transaction.
- [[BE]]Batch and debounce outgoing steps (tens of milliseconds); coalesce adjacent character insertions server-side when compacting history.[[/BE]]
- Large documents: ProseMirror renders the whole document DOM, so very long documents benefit from splitting rendering (pagination as layout, lazy rendering of heavy node views such as images and embeds with IntersectionObserver). Avoid expensive node views for every paragraph.
- Offload heavy work to Web Workers: spellcheck, word count on huge documents, diff for version comparison, export to PDF or DOCX. Workers cannot touch the DOM, so they return results (ranges, counts) and the main thread applies decorations.
- Lazy-load the editor bundle and secondary panels; preload on hover of the document link.
- Initial load: serve snapshot JSON compressed (Brotli through the CDN), then attach the socket. Do not replay the full operation history for a normal open.
- Throttle presence; cap the number of rendered remote cursors.

## Reliability and failure handling
- Reconnect with exponential backoff and jitter; re-authenticate with a fresh ticket; rejoin with the last known version.
- Single in-flight batch rule prevents duplicate and out-of-order step batches; unconfirmed steps remain the source of resend.
- [[BE]]Idempotency: the server dedupes by (clientID, base version, step count) or by a per-client batch id; clients ignore steps with versions they already applied.[[/BE]]
- [[BE]]Gap detection: if the server cannot supply missing steps (compacted history), it sends a fresh snapshot and the client replaces its state after saving pending steps for rebase when possible; otherwise present a recovery UI (copy my changes).[[/BE]]
- Permission changes mid-session: server sends an error/close code; the UI switches to read-only and keeps the user's unsent text available for copying.
- Persist the unconfirmed queue to IndexedDB before showing 'Saved offline'.
- Visible status indicator avoids silent data loss.
- Version restore is a new revision, not a rewind, so collaborators converge.

## Security
- [[BE]]Authorisation is server-side on every operation: a viewer cannot submit steps even if the UI is modified; validate role on socket join and on each message.[[/BE]]
- WebSocket authentication: cookies on the handshake are vulnerable to Cross-Site WebSocket Hijacking unless Origin is checked; prefer short-lived single-use tickets and validate Origin on the server.
- Sanitise pasted and imported HTML: parse through the editor schema (ProseMirror DOMParser drops unknown nodes) and additionally sanitise links and image URLs; never bypass Angular sanitisation for document content; render user content through the schema, not innerHTML.
- Prevent XSS through link and image attributes (javascript: URLs); enforce allowed protocols.
- Rate limit operations and presence per connection; cap step and document size.
- Share links: unguessable ids are not authorisation; always check the ACL.
- Do not log document content on the client or in analytics.
- [[BE]]Encrypt in transit (wss), and consider end-to-end encryption only if the product requires it, accepting that server-side features (search, server-side merge validation) are reduced.[[/BE]]

## Accessibility
- The editing surface needs role textbox with multiline semantics and screen-reader-friendly structure (headings, lists).
- Announce collaborator joins and remote changes sparingly with an aria-live polite region; avoid announcing every remote keystroke.
- Keyboard shortcuts for formatting and comment navigation; ensure toolbar buttons are focusable with accessible names and pressed states.
- Remote cursors need non-colour cues (name labels), respecting contrast and reduced-motion preferences.`,reviewQuestions:[{question:`Why use WebSockets rather than polling for a collaborative editor?`,answer:`Collaboration is bidirectional and latency-sensitive. Each keystroke batch must reach the server and be fanned out to others in tens to hundreds of milliseconds. Short polling adds up to a full interval of delay and wastes requests when nothing changes; long polling reduces delay but each response requires a new HTTP request with headers, auth and connection handling, and sending client edits still needs separate POSTs whose ordering you must manage. A WebSocket gives one ordered, full-duplex channel with low per-message overhead, letting the server push remote steps the moment they are accepted and letting the client send steps and presence on the same connection. It does not, however, solve the hard parts: ordering, conflict resolution and delivery guarantees across reconnects still have to be designed (versions, acks, replay). SSE is a reasonable choice for read-only viewers (one-way, auto-reconnect with Last-Event-ID), so a mature design can use SSE or WebSockets depending on the role. [[BE]]Trade-offs: sockets are stateful, so horizontal scaling needs routing a document's clients to the same shard or a pub/sub backplane.[[/BE]]`},{question:`What exactly happens when a WebSocket disconnects while a user is typing?`,answer:`The editor keeps working because typing never depended on the network. The socket onclose handler flips the connection signal to reconnecting and the save indicator shows 'Offline, changes will sync'. Local steps continue to accumulate in the collab plugin's unconfirmed list (and are mirrored to IndexedDB so a refresh does not lose them). The transport retries with exponential backoff and jitter, fetching a new single-use ticket each time because the old one is spent. On success, the client sends join with its last confirmed version. [[BE]]The server answers with the steps committed since that version (or a snapshot if history was compacted).[[/BE]] The client applies them using receiveTransaction, which rebases its unconfirmed steps over the incoming ones, and then resends the rebased batch. Duplicates are avoided because anything that was in flight at disconnect is treated as unknown: the server either already applied it (then the replay will contain our own clientID steps and they will be recognised as confirmed) or did not (then we resend). The save indicator returns to 'Saved' when the unconfirmed list is empty. Heartbeats matter because mobile networks can leave a half-open socket that never fires onclose; a missed pong forces a reconnect.`},{question:`How do you prevent duplicate or lost operations across reconnects?`,answer:`Use three mechanisms together. First, versioning: every accepted step increments a per-document revision and the client always states the base version it built on; the server rejects batches whose base version is stale rather than guessing. Second, identity: each client has a clientID and, if needed, a batch id so the server can recognise a retried batch and ack it without applying it again; the client recognises its own steps echoing back by clientID. Third, replay: on rejoin the client states the last version it saw and the server replays everything after it, so nothing is lost even if a broadcast was missed while disconnected. The client never deletes unconfirmed steps until it sees them echoed (or acked). Together these provide effectively-once application on top of an at-least-once, unordered-across-reconnects network. [[BE]]This works because the document server is the single sequencer for each document.[[/BE]]`},{question:`How would you handle two users editing the same sentence at the same time?`,answer:`The transport does not decide; the concurrency algorithm does. With a central-authority OT-style model (ProseMirror collab), both users apply their edits locally. The first batch to reach the server is accepted and gets revision N+1. The second batch was built on revision N, so the server rejects it or the client learns about N+1 first; the client then rebases its pending steps over the accepted ones: positions are mapped through the other user's changes so both insertions survive and land in consistent places. Both users converge to the same text. [[BE]]With a CRDT such as Yjs, each inserted character has a unique ID with ordering metadata so concurrent inserts are merged deterministically on every replica without a central sequencer.[[/BE]] Neither approach guarantees the merged sentence is semantically ideal (two users rewriting a phrase can create odd text), but it guarantees convergence and does not drop either user's input. For attributes like a heading level changed by two users, last-writer-wins by server order applies to that mark.`},{question:`What is the difference between OT and CRDTs, and which would you choose?`,answer:`OT keeps the document as a sequence of operations and transforms concurrent operations against each other, typically relying on a central server to impose a total order; operations are compact and intent preservation can be very good, but transformation functions are complex and the central server is part of correctness. [[BE]]CRDTs make merges commutative by giving each element a unique identity, so replicas converge regardless of delivery order; they support peer-to-peer and offline-heavy use well but carry metadata (identifiers, tombstones) that needs garbage collection and make server-side validation harder.[[/BE]] For a Google-Docs-like product with a server for permissions, comments and history, I would justify a central-authority approach with a proven implementation (ProseMirror collab) for lower metadata and easier server validation. If offline-first or peer-to-peer mattered more, or the team wanted to avoid writing a transform-aware server, I would choose Yjs. I would not implement either from scratch, and I would say that the choice is about trade-offs rather than one being superior.`},{question:`How would you implement undo/redo in a collaborative editor?`,answer:`Global undo (reverting the last change by anyone) is confusing, so editors implement local undo: it reverts only the current user's own changes. In ProseMirror the history plugin tracks local steps and, when collaboration is enabled, it must be configured to rebase its stored inverted steps over remote changes so that undo still targets the right positions (the history plugin supports this when used with collab). In Yjs, the UndoManager tracks only changes whose origin matches the local user. Undo itself produces new operations that are sent to the server like any other edit, so remote clients see them as ordinary changes. Edge cases: if the text a user wants to undo was since deleted by someone else, undo becomes a no-op or partial. Version history is separate: restoring a prior version should create a new revision rather than rewriting history.`},{question:`How do you render and keep performant a 300-page document?`,answer:`First, measure whether DOM size or layout cost is the bottleneck. ProseMirror renders the full document to the DOM, so 300 pages of paragraphs can mean tens of thousands of nodes. Options: render heavy node views lazily (images, embedded charts, tables) with IntersectionObserver and placeholders of known dimensions to prevent layout shift; use CSS content-visibility: auto on page-like containers to let the browser skip rendering off-screen blocks (check browser support and test with find-in-page and anchors); avoid expensive plugins running full-document scans on every transaction (make decorations incremental and compute only on changed ranges); move spellcheck and statistics to a Web Worker; and paginate layout visually while keeping one logical document. True virtualisation of rich text is hard because selection, find and copy span off-screen content; products that do it implement their own layout and rendering engines. In an interview I would state that trade-off explicitly instead of recommending naive virtual scrolling for an editable document.`},{question:`How would you handle offline edits?`,answer:`Persist two things in IndexedDB: the last known snapshot with its revision and the queue of unconfirmed steps (written on every change or in small batches). When the app starts offline, load the snapshot and re-apply the pending steps so the user sees their latest text. The Angular service worker caches the shell and editor chunks so the app can load. The UI shows an offline status and keeps editing enabled. When connectivity returns, the client joins with its base version; the server returns the steps made by others; the client rebases the stored steps over them and sends them. Practical issues: the document may have been deleted or the user's permission revoked, so handle server rejections by preserving the local text in a recovery export; storage quota and eviction can remove IndexedDB data, so call navigator.storage.persist() where appropriate and treat offline as best-effort; and very long offline sessions produce large rebases, so you may offer 'keep my version as a copy'. A CRDT stack (Yjs plus y-indexeddb) handles offline merge more natively but has the costs mentioned earlier.`},{question:`How do you synchronise several browser tabs of the same document for one user?`,answer:`First decide whether tabs are separate collaborators. The simplest correct design treats each tab as its own client with its own clientID: the server sees two collaborators and the existing collab protocol keeps them consistent; presence may show the same person twice, which can be deduplicated by user id. To reduce load, elect a leader tab using the Web Locks API (navigator.locks.request) to own the WebSocket and relay messages through BroadcastChannel to follower tabs, falling back to independent sockets if locks are unavailable. BroadcastChannel only works between same-origin contexts in the same browser profile, so it is an optimisation, not a replacement for server sync. Auth events (logout, token refresh) should be broadcast so all tabs react; avoid broadcasting every keystroke because the server channel already provides ordering.`},{question:`How would you cache the document list and document content responses?`,answer:`Separate by volatility. The document list is user-specific and changes occasionally: Cache-Control: private, no-cache with an ETag so the browser revalidates cheaply, plus an in-memory resource or query cache with a short stale time and invalidation after create/delete/rename. A document snapshot is volatile while collaborators are active: do not rely on the HTTP cache for correctness; keep the authoritative state in the collab session, and use IndexedDB only as an offline fallback. Static assets (the editor bundle) get long immutable caching via hashed filenames and a CDN. Never let a CDN cache authenticated document responses unless the cache key and private/no-store policies are certain. [[BE]]Redis may cache snapshots or permissions on the backend; Angular does not talk to it, and the browser cache, CDN and Redis are separate layers with different scopes.[[/BE]]`},{question:`How do comments and cursor positions stay attached to text when others edit?`,answer:`Store comment anchors as positions in the document and map them through every step. ProseMirror steps provide StepMaps; mapping a position through a transaction returns the new position, and association options decide whether the anchor sticks to the left or right when text is inserted exactly at the boundary. Persist the anchor as a range plus a stable representation (many systems use a mark or a decoration with an id; some use relative positions, as Yjs does with RelativePosition, which are stable against concurrent edits). [[BE]]The server stores anchors and updates them when it applies steps, or the client recalculates from the current document when loading.[[/BE]] Deleted anchor text produces an orphaned comment that should be shown as resolved-with-deleted-text rather than silently lost.`}]},{id:`sd-2`,sourceId:`FSD-02`,title:`Collaborative Spreadsheet (Google Sheets)`,difficulty:`advanced`,chapter:`# Collaborative Spreadsheet (Google Sheets)

*Advanced \xB7 FSD-02*

## The problem
Design the frontend of a browser-based spreadsheet that supports large sheets (hundreds of thousands of rows), formulas with dependencies between cells, formatting, multiple tabs, and real-time collaboration where many users edit different (and sometimes the same) cells. Users are analysts and teams who paste large ranges, sort and filter, and expect Excel-like responsiveness. Two problems dominate the frontend design: rendering a huge two-dimensional grid without creating millions of DOM nodes, and recalculating formulas quickly without blocking the main thread, while keeping collaborative edits convergent.

## What the frontend must deliver

### Users
- Analysts editing and calculating
- Collaborators editing different regions concurrently
- Viewers and commenters
- Integrators importing and exporting CSV/XLSX

### Core capabilities
- Scrolling grid with frozen rows/columns, selection, keyboard navigation, resize
- Cell editing with formulas, ranges, cross-sheet references
- Copy/paste, fill-down, drag-fill, undo/redo
- Insert/delete rows and columns, sort, filter
- Number, date and text formatting
- Real-time collaboration with presence (selected cells per user)
- Charts and conditional formatting (secondary)
- Import/export
- Offline tolerance for short disconnects

### Quality goals
- Smooth scrolling (aim for 60 fps)
- Edit commit to visible recalculation within roughly 100 ms for typical sheets
- Large data sets: avoid O(rows x columns) DOM
- Correct convergence on concurrent edits
- No UI freezes during recalculation or paste of 100k cells
- Accessible grid semantics and keyboard operability

### Scale and performance assumptions
- Sheets with up to millions of cells but sparse content (store only non-empty cells)
- Visible window usually under 50 rows by 20 columns: render only that plus a buffer
- Formula graph updates must be incremental (recalculate only dependents), not whole-sheet
- Collaboration traffic is cell-level, so operations are small; bulk operations (paste 100k cells) need chunking

## The shape of the solution
The architecture splits into four layers. (1) Data layer: a sparse cell store (a Map keyed by row/column or a chunked structure) holding raw input, computed value, format and a version per cell. (2) Calculation engine: a dependency graph with incremental recalculation running in a Web Worker so large recomputations never block input. (3) Rendering layer: a virtualised grid in the main thread that draws only the visible window, using either DOM with recycled cells (via Angular CDK virtual scroll in two dimensions with custom logic) or a single canvas for maximum density. (4) Collaboration layer: operations (setCell, setRange, insertRows, deleteRows, setFormat) sent over WebSocket to a server that orders them and rebroadcasts. Angular provides the shell, toolbar, formula bar, sheet tabs and dialogs; the grid itself is a performance-critical component built carefully with signals, OnPush and minimal change detection.

## Organising the Angular application
- routes: lazy 'sheets/:id' loadComponent
- features/sheets/grid: GridComponent (viewport, scroll handling, selection overlay), CellEditorComponent (inline editor and formula bar sync)
- features/sheets/toolbar, formula-bar, sheet-tabs, share-dialog
- core/sheet-store: SheetStore (signal-based store of cell data and selection)
- core/calc: CalcClient (talks to the formula Web Worker) and calc.worker.ts
- core/collab: SheetSocketService and OperationQueue
- shared: coordinate helpers (A1 notation parser), clipboard utilities

## Components and their responsibilities

### GridComponent
Owns the scroll container and computes the visible row/column range from scrollTop/scrollLeft and fixed or cumulative sizes. Renders only visible cells. Handles pointer and keyboard selection.

### CellEditorComponent
Overlays an input at the active cell; commits on Enter/Tab; keeps the formula bar and the in-cell editor in sync.

### FormulaBarComponent
Displays and edits the raw input of the active cell.

### SheetTabsComponent
Switches sheets; each sheet can be loaded lazily.

### PresenceLayerComponent
Draws other users' selection rectangles over the grid (absolutely positioned overlay).

### CalcClient (service)
Message-based API to the worker: setCells, getValues(range), recalc status; returns results asynchronously.

## Services and boundaries
- SheetFacade: commands (setCell, paste, insertRows, undo) and read signals (visible cells, selection, status).
- SheetStore: signal-based store with cell Map and per-sheet metadata (row heights, column widths, frozen panes).
- SheetApiService: REST for load snapshot (chunked by row ranges), import, export.
- SheetSocketService: realtime transport (similar to the document editor).
- CalcClient: worker bridge.

## Choosing where state lives
Cell data is large and mutated at fine granularity, so avoid immutable whole-object copies on every edit. Keep the authoritative cell Map in a plain mutable structure inside the store/worker with a versioned change notification (a 'revision' signal per visible range or per cell chunk), and expose derived read models as computed signals for only the visible window. NgRx Store with a full immutable sheet in the store would create heavy churn and is a poor fit for the cell data itself. NgRx or SignalStore is reasonable for the small UI state (active sheet, selection, toolbar status). Use RxJS for batching operations (bufferTime) and for the socket stream. Signals do not synchronise state between users; the collaboration protocol does.

## Communicating with the application
REST: load sheet metadata, then cell data in chunks (for example row blocks of 500) near the viewport; export/import; permission and version endpoints. WebSocket: operations and acks, presence (selected range). Bulk imports are better as multipart uploads processed asynchronously by the backend, with progress through SSE or the socket.

## Real-time behaviour
A single WebSocket per open spreadsheet. Operations are cell-level and carry a server-assigned sequence number. Structural operations (insert/delete row/column) change the coordinate system, so they must be ordered relative to cell edits; the server is authoritative on order, and clients transform references of pending local operations over incoming structural operations (a small, specific form of operational transformation) or the server re-bases them.

## Browser capabilities used
- Web Workers (formula evaluation, sort, import parsing)
- Canvas 2D and optionally OffscreenCanvas (grid drawing)
- ResizeObserver (viewport size)
- requestAnimationFrame (scroll rendering)
- Clipboard API and paste events (TSV and HTML tables)
- WebSocket
- IndexedDB (cached chunks, pending ops)
- Intl APIs for number/date formatting
- File and Blob APIs for import/export

## The browser's responsibility\u2014and where it stops

The Angular application is responsible for:
- Render visible cells; local formula evaluation for responsiveness
- Optimistic application of the user's own operations
- Selection, clipboard, keyboard interaction
- Parsing user input into raw value and formula text

[[BE]]The backend remains authoritative for identity, permissions, persistence, shared ordering/consistency, and business rules.[[/BE]] The browser can provide immediate feedback and hide unavailable actions, but it must treat server responses as authoritative and recover gracefully when a request is rejected.

## A user journey, step by step

### 1. User edits a cell
The inline editor commits the raw text (for example =SUM(B2:B100)) on Enter. The facade creates an operation {type:'setCell', sheet, row, col, raw, clientOpId} and applies it locally right away.

### 2. Local apply and dependency update
The store updates the cell's raw input and sends a message to the calc worker. The worker parses the formula, updates the dependency graph (who depends on whom), and marks the cell and its transitive dependents dirty.

### 3. Incremental recalculation off the main thread
The worker recalculates dirty cells in topological order, detects cycles (reporting #REF!/circular errors), and posts a compact batch of changed values back. The main thread updates the visible cache and re-renders only changed visible cells.

### 4. Operation sent to server
The operation is queued and sent over the WebSocket with its clientOpId and the sequence number the client last saw.

### 5. Server orders and broadcasts
The server validates permission and bounds, assigns the next sequence number, persists and broadcasts to other clients; the sender receives an ack with the sequence number.

### 6. Remote clients apply
Each remote client applies the operation to its store, feeds it to its worker (which recalculates dependents), and updates the visible region if affected. If the operation targets an off-screen area, only the store and graph are updated.

### 7. Conflict handling
Two users editing the same cell: the server order decides; the later operation wins at cell level (last-writer-wins per cell), and the earlier author's client receives the winning value and may display a subtle notice. Structural operations (row insert) are applied in server order and clients shift references accordingly.

### 8. Scrolling
On scroll, the grid computes the new visible range, requests missing data chunks (HTTP, cancel stale chunk requests with switchMap) and draws from the cache. Skeleton placeholders appear for cells not loaded yet.

## Angular implementation approach
The grid is the performance-critical component. Prefer a canvas-based renderer (or highly recycled DOM) with a small Angular wrapper. Keep scroll handlers outside change detection; use requestAnimationFrame to batch drawing; update signals only for the visible range. For the cell store, use a Map<number, Cell> keyed by a numeric id (row * MAX_COLS + col) to avoid string allocation costs. The worker owns the calculation graph; the main thread holds a cache of values for the visible window plus buffer.

## Concepts worth understanding

### Two-dimensional virtualisation (windowing)

**What it is.** Rendering only the cells inside the visible window of a scrollable grid, computed from scroll offsets, plus a small buffer.

**Why it matters.** A sheet may contain millions of logical cells; creating a DOM node per cell would exhaust memory and make layout and style recalculation extremely slow.

**How it works.** Maintain row heights and column widths (uniform or via prefix sums). On scroll, compute first/last visible indices with division or binary search, render those cells, and position them with transforms or draw them to a canvas. Browsers cap maximum element height, so very tall scroll spaces use a scaled scroll mapping. Angular CDK virtual scroll handles one dimension with a fixed item size; for a 2D grid, apply it per axis with custom logic or build a custom viewport. Infinite scrolling is a different concept (loading more data as the user nears the end) and is not what makes a grid fast.

**Why this design uses it.** Dense grids with large row and column counts need windowing to keep DOM size constant.

**When it may be the wrong choice.** Do not use DOM-per-cell rendering for large sheets. Canvas rendering trades accessibility and text selection for performance and needs a parallel accessible representation (ARIA grid roles for the focused region).

**Angular connection.** GridComponent above; compute ranges in a signal-less hot path, and publish only the visible range to signals when it changes by a whole row or column.

**Trade-offs.**
- Canvas: best performance, hardest accessibility and editing overlays
- DOM recycling: easier accessibility, more overhead

### Formula engine, dependency graph and incremental recalculation

**What it is.** A formula engine parses expressions into ASTs, tracks which cells each formula reads (precedents) and which formulas read a cell (dependents), and recomputes only affected cells.

**Why it matters.** Recomputing every formula on every edit is too slow for large sheets; naive ordering produces wrong results when formulas depend on other formulas.

**How it works.** Parsing: tokenise and build an AST with references (A1, ranges, cross-sheet). Graph: edges from precedent to dependent. On change: mark the changed cell dirty, traverse dependents transitively, topologically sort dirty cells, and evaluate each after its precedents. Cycles are detected during the sort and reported as circular reference errors. Ranges are stored as range nodes to avoid O(cells) edges (range dependency indexes such as interval trees help). Volatile functions (NOW, RAND) mark cells always dirty. Evaluation is pure and deterministic, which helps correctness across clients and server. Run in a Web Worker so recalculation never blocks input; the worker returns batched results.

**Why this design uses it.** A spreadsheet is defined by formulas. The worker keeps the UI responsive for big chains and bulk pastes.

**When it may be the wrong choice.** Do not evaluate arbitrary JavaScript with eval for formulas (security and determinism). Do not recalculate the whole sheet on each keystroke.

**Angular connection.** CalcClient bridge with request ids and batching; the worker module is built by the Angular CLI from new Worker(new URL(...), { type: 'module' }).

**Trade-offs.**
- Worker adds messaging overhead and complexity, and cross-sheet or external data functions need careful async handling
- Client and server engines must agree on results; prefer one implementation, ideally the same code or a conformance test suite

### Cell-level conflict resolution versus structural operations

**What it is.** Concurrent edits to different cells are independent; edits to the same cell need a policy; structural operations (insert/delete rows or columns) shift coordinates for everything after them.

**Why it matters.** If User A inserts a row at 10 while User B edits cell C12, applying B's operation unmodified targets the wrong logical cell.

**How it works.** For setCell on the same cell, last-writer-wins by server sequence is usually acceptable and easy to explain. For structural operations, the server orders them with cell operations; clients (or the server) transform pending operations' coordinates over earlier structural changes, which is a limited form of operational transformation. Alternative: give rows and columns stable identifiers (row ids) so operations refer to ids, not positions; position is derived from an ordered list of ids, which avoids transformation of cell edits at the cost of an ordered-sequence structure for rows (this resembles a sequence CRDT or fractional-index ordering). Formulas referencing cells must also adjust when rows are inserted or deleted.

**Why this design uses it.** Collaborative sheets need predictable merging without requiring character-level merging within a cell.

**When it may be the wrong choice.** If the product needs collaborative editing inside a long text cell, treat that cell as a small rich-text or text CRDT; do not use last-writer-wins there.

**Angular connection.** Represent rows with stable ids in the store, convert A1 references to ids internally, and render by position. Keep OperationQueue behaviour (sequence numbers, dedupe, acks).

**Trade-offs.**
- Stable ids add indirection but remove most position transformation complexity

### Canvas rendering versus DOM rendering

**What it is.** Canvas draws pixels with JavaScript calls on a single element; DOM rendering uses elements for each visible cell.

**Why it matters.** DOM cells are accessible and style-friendly but costly in volume; canvas is fast for dense grids but lacks built-in text selection, accessibility and layout.

**How it works.** Canvas: draw gridlines and text in a frame, handle hit testing manually (map pointer position to row/column), overlay a real input for editing, and maintain an ARIA description (aria-activedescendant or a visually hidden live region for the focused cell). OffscreenCanvas allows rendering in a worker. DOM: recycle a pool of cell elements and update text and transform on scroll; simpler accessibility with role=grid, row, gridcell.

**Why this design uses it.** For very large sheets and heavy styling, canvas is a common choice; for moderate sheets, recycled DOM is simpler to build and test.

**When it may be the wrong choice.** Do not choose canvas to look advanced; it makes accessibility, find-in-page and testing harder.

**Angular connection.** A canvas layer plus an invisible grid semantic layer for the focused region.

**Trade-offs.**
- Performance versus accessibility and complexity

### Viewport-based data loading and cancellation

**What it is.** Loading only the cell chunks needed for the current viewport, cancelling requests that become irrelevant when the user keeps scrolling.

**Why it matters.** Downloading the entire sheet is slow; late chunk responses must not overwrite newer state or waste bandwidth.

**How it works.** Convert the visible range into chunk ids (for example row blocks). A debounced stream of required chunks goes through switchMap/mergeMap with a concurrency limit and skips chunks already cached. Cancelled requests are aborted by unsubscribing. Chunks are cached in memory and optionally IndexedDB. Real-time operations update cached chunks so they do not become stale.

**Why this design uses it.** Sparse and large sheets benefit from chunked loading; collaboration updates keep chunks fresh.

**When it may be the wrong choice.** Small sheets (a few thousand cells) can load in one request.

**Angular connection.** viewport$.pipe(debounceTime(50), map(toChunkIds), distinctUntilChanged(equal), switchMap(ids => forkJoin(ids.filter(notCached).map(load))))

**Trade-offs.**
- More requests and cache logic versus faster first paint

### Web Workers for sorting, import and parsing

**What it is.** Moving CPU-heavy operations (CSV/XLSX parsing, sorting millions of cells, filtering) off the main thread.

**Why it matters.** Long tasks freeze scrolling and typing.

**How it works.** Transfer ArrayBuffers (transferable, zero-copy) to the worker, process in chunks, post progress messages; results return as typed arrays or compact structures. The worker cannot access the DOM; the main thread applies results.

**Why this design uses it.** Pasting 100k cells or importing a large file must remain interactive.

**When it may be the wrong choice.** Not necessary for small operations.

**Angular connection.** A generic WorkerPool service creating workers on demand and limiting concurrency to navigator.hardwareConcurrency - 1.

**Trade-offs.**
- Serialisation cost and more complex error handling

## Performance
- Never create DOM per cell for the whole sheet; window the grid and keep the node count constant regardless of sheet size.
- Batch scroll handling with requestAnimationFrame and run it outside Angular change detection; update signals only when the visible range changes.
- Use sparse storage (Map) and numeric keys; avoid string keys like 'A1' in hot paths.
- Incremental recalculation in a Web Worker; batch results; ignore stale revisions.
- Chunk bulk operations (paste of 100k cells) and show progress; do not send one WebSocket message per cell for a bulk paste, send a range operation.
- Debounce and cancel viewport chunk requests; prefetch one screen ahead.
- Use CSS containment (contain: strict) on the grid container to limit layout scope.
- Measure with the Performance panel; target short tasks (under about 50 ms) to protect INP.

## Reliability and failure handling
- Sequence numbers and acks (see OperationQueue); resync on gaps by requesting operations since lastSeq or refreshing visible chunks.
- [[BE]]Resend unacknowledged operations after reconnect; the server deduplicates by clientOpId.[[/BE]]
- Formula errors (circular reference, invalid reference, division by zero) are values in the grid, not exceptions; the worker must catch and return error values.
- Worker crash handling: onerror restarts the worker and replays the sheet state from the store.
- [[BE]]Large paste failures: validate size limits and show partial progress; make operations atomic server-side or clearly report partial application.[[/BE]]
- Offline: queue operations in IndexedDB; on reconnect, rebase structural changes (row ids simplify this).
- Undo/redo: local per-user undo stack storing inverse operations; if the target cell changed meanwhile, warn or skip.

## Security
- Formulas must never be evaluated with eval or new Function; use a safe parser and a whitelist of functions. Beware spreadsheet formula injection when exporting CSV (cells beginning with =, +, -, @ can execute in other spreadsheet apps): prefix with an apostrophe or escape on export.
- [[BE]]Server validates every operation (bounds, size, permission) and recalculates for server-side outputs; the client's computed values are never trusted as truth for exports or integrations.[[/BE]]
- [[BE]]Imported files can be malicious (zip bombs, huge XML); process in a sandboxed backend job and limit sizes.[[/BE]]
- [[BE]]External data functions (IMPORTDATA-style) cause SSRF risks on the backend; the browser must not fetch arbitrary URLs from a worker without CORS awareness.[[/BE]]
- Rate limit operations; sanitise cell text when rendering as HTML (canvas avoids this; DOM must escape).
- Row/column-level and sheet-level permissions need enforcement at the data API, not just UI.

## Accessibility
- Follow the ARIA grid pattern: role grid, rows, gridcells, aria-rowindex/aria-colindex (important in virtualised grids), roving tabindex or aria-activedescendant, arrow-key navigation, Home/End/Ctrl+Arrow.
- Announce selection changes and formula errors through a polite live region without overwhelming the user.
- Provide keyboard alternatives for fill-handle drag and column resize.
- High contrast and zoom: canvas must scale text with devicePixelRatio and respect user zoom.`,reviewQuestions:[{question:`How would you render a sheet with 1 million rows?`,answer:`You never render a million rows; you render the visible window. The scroll container has a spacer with the full scrollable size (or a scaled virtual size because browsers limit element heights), and on scroll I compute the first and last visible row and column from scroll offsets, draw or render only those (plus a buffer), and request any missing data chunks. The DOM or canvas workload stays constant regardless of total size. Row heights are uniform in the simplest case, or stored with prefix sums and binary search for variable heights. Data is sparse (Map keyed by cell id), loaded in chunks and cached. This is virtual scrolling; infinite scrolling is different, because it appends data as the user scrolls and does not by itself limit DOM size. I would mention Angular CDK scrolling handles one axis with fixed item size, so a 2D grid requires either a custom viewport or a grid library, and that canvas rendering is an option when density matters, at an accessibility cost.`},{question:`Where should formula calculation run: main thread, Web Worker or server?`,answer:`It depends on size and consistency needs, and the usual answer is a worker for interactive recalculation and the server for authoritative/exported results. On the main thread, a long dependency chain or a large paste blocks input and hurts INP. A Web Worker gives responsive typing: it holds the parse trees and dependency graph, evaluates dirty cells in topological order, and returns batched results; it cannot touch the DOM, so the main thread only applies values. A server-only model gives one authoritative implementation but adds latency to every edit. [[BE]]Hybrid is common: the client worker provides instant feedback, the server recalculates for persistence, API and export; to avoid disagreement, use the same engine code or a conformance test suite.[[/BE]] Functions that need external data or the current time are handled specially (volatile or asynchronous).`},{question:`Two users edit the same cell at the same time. What happens?`,answer:`The WebSocket only transports the operations; the server defines order. Each client applies its own edit immediately (optimistic), sends the operation with a clientOpId, and the server assigns sequence numbers in arrival order. With last-writer-wins per cell, the later operation's value becomes the final one, broadcast to everyone, including the earlier author, whose client replaces its displayed value and may show a subtle indicator ('edited by Sam'). Because cell edits are small and users rarely edit the same cell simultaneously, this is acceptable. If the cell contains long collaborative text, use a text CRDT or OT within that cell. Formulas depending on the cell recompute on every client when the winning value arrives, so all clients converge.`},{question:`How do you handle inserting a row while another user edits a cell below it?`,answer:`This is the structural-operation problem: positions change. There are two approaches. Position-based with transformation: the server orders insertRows before or after the cell edit; operations that arrive after the insertion but were created against the old coordinates are transformed (row index shifted by the inserted count) either on the server or by the client when rebasing pending operations. Id-based: assign each row a stable id and have cell operations reference (rowId, colId); a row insertion creates a new id between two neighbours in an ordered list, so concurrent cell edits are unaffected, and display position is derived from the order. The id-based approach is conceptually closer to a sequence CRDT and removes most transformation work, at the cost of an ordered-structure to maintain. Formula references also need adjusting: internally resolve references to ids so inserting a row updates the displayed A1 address automatically.`},{question:`How would you implement undo/redo in a collaborative spreadsheet?`,answer:`Use per-user local undo: each user's undo stack stores inverse operations for their own changes (previous raw value for a setCell, the inverse structural op for insertRows). Undo sends the inverse as a new operation that goes through the same pipeline. If another user changed the same cell after your edit, blindly restoring the old value would overwrite their work, so either detect this (compare the cell's version to the one recorded in your stack) and skip or ask for confirmation, or accept last-writer-wins and document it. Bulk operations (paste) are grouped into one undo step. Structural operations require care because inverse positions may have shifted; id-based rows make the inverse well-defined.`},{question:`How would you cache sheet data and prevent stale values?`,answer:`There are several layers. In memory: a chunk cache keyed by (sheet, rowBlock) in the store; real-time operations update the cached cells so scrolling back shows fresh data. IndexedDB can persist chunks for fast reopen and offline, keyed with the server revision; on open, show cached data immediately and then reconcile with the server's revision (send lastSeq and receive missed operations or a fresh snapshot). The HTTP cache is a poor tool for live collaborative data; chunk responses should be Cache-Control: private with validation (ETag including the sheet revision) if used at all. A CDN should only serve static assets and public/exported snapshots. [[BE]]Redis, if used, is backend-side for snapshot caching or fan-out and is never accessed from Angular.[[/BE]] Staleness is prevented by sequence numbers: the client always knows what revision its cache represents and requests catch-up when reconnecting.`},{question:`How do you keep the UI responsive when the user pastes 200,000 cells?`,answer:`Parse the clipboard text (TSV) in a worker, because splitting and type inference over hundreds of thousands of cells is CPU-heavy. Treat the paste as one range operation instead of 200,000 setCell operations: the message contains the target range and a compact payload (or an upload reference for very large data). Apply to the local store in chunks, yielding between chunks (a worker or scheduler.yield/setTimeout between slices) so scrolling and typing still work. The calc worker updates the dependency graph in batch and recomputes once, not per cell. The UI shows a progress indicator and disables conflicting actions. The server enforces limits and may process the operation asynchronously, acknowledging with a sequence number when complete. Undo stores a compact inverse (the previous values of the range).`},{question:`Canvas or DOM for the grid? How do you handle accessibility?`,answer:`For moderate grids, recycled DOM with role=grid, aria-rowindex and aria-colindex is simplest and accessible by default. For large dense sheets, canvas is faster but screen readers cannot see canvas pixels. A common compromise keeps canvas for painting while maintaining a small DOM layer for the focused cell and its immediate neighbours, with proper ARIA roles and a live region announcing the active cell's address and content on navigation. Editing uses a real input overlay positioned over the cell, which also gives IME and spellcheck support. Selection and keyboard behaviour follow the ARIA grid pattern. I would state clearly that choosing canvas moves accessibility from 'free' to 'must be engineered', and that find-in-page will not search canvas content so an in-app search is needed.`},{question:`What is the difference between virtual scrolling and infinite scrolling in this app?`,answer:`Virtual scrolling reduces DOM/render cost by drawing only what is visible; it works even if all data is already in memory. Infinite scrolling reduces data-transfer cost by fetching additional data as the user approaches the end of what is loaded. A spreadsheet needs both ideas: virtualised rendering for the grid, and viewport-driven data loading (chunk fetching) rather than classic infinite append, because the user can jump to row 900,000 by scrollbar or Ctrl+Down. Using infinite scroll alone would keep adding rows to the DOM until the page slows down; using virtual scroll alone with a full download would delay the first render.`},{question:`How would you synchronise state across browser tabs and devices?`,answer:`Across devices and users, the server is the source of truth and the WebSocket carries operations. Across tabs of the same browser, BroadcastChannel can notify tabs of cross-cutting events (logout, token refresh, 'sheet X changed locally') and a leader tab selected with the Web Locks API can own the socket and relay operations to followers. BroadcastChannel never reaches other devices or users. Simpler and robust: let each tab be an independent client with its own socket and clientId; the server fan-out keeps them consistent. IndexedDB is shared across tabs, so cached chunks can be shared, but writes need transactions and version checks to avoid overwriting newer data.`},{question:`When would you use NgRx for this application and when not?`,answer:`For the cell data itself, I would avoid a single immutable global store with every edit producing new objects; the churn and selector recomputation cost are high and the engine/worker already owns graph and values. A mutable sparse store with revision signals is more efficient. NgRx or SignalStore is reasonable for the surrounding application: user session, list of sheets, sharing state, feature flags and UI settings, where its structure, devtools and testing patterns help a larger team. Signals are ideal for derived UI state in the grid (selection, visible range). RxJS is the right tool for stream orchestration (socket events, debouncing chunk loads, retries). The deciding principle is to use the lightest mechanism that keeps data flow explainable, and not to adopt NgRx because it is popular.`}]},{id:`sd-3`,sourceId:`FSD-03`,title:`Real-Time Chat Application (WhatsApp / Slack)`,difficulty:`advanced`,chapter:`# Real-Time Chat Application (WhatsApp / Slack)

*Advanced \xB7 FSD-03*

## The problem
Design the frontend of a web chat application with one-to-one conversations and group channels. Users send text and attachments, see messages from others instantly, see delivery and read status, typing indicators and presence, scroll back through long history, receive notifications when the tab is closed, and keep working through flaky connectivity. Users are individuals on mobile and desktop browsers and teams in busy channels (hundreds of messages per hour). The frontend must feel instant (messages appear the moment you press send), never show duplicates or gaps after reconnects, and stay smooth while rendering very long histories.

## What the frontend must deliver

### Users
- Individuals chatting one-to-one
- Team members in busy channels
- Mobile web users with unstable networks
- Users with multiple tabs and devices

### Core capabilities
- Send and receive text messages in real time
- Message states: sending, sent, delivered, read, failed
- Typing indicators and online/offline presence
- Conversation list with unread counts and last message preview
- Infinite scroll back through history; jump to unread; search (secondary)
- Attachments (images, files) with upload progress
- Push notifications via the browser when the tab is not focused or closed
- Message edit/delete and reactions (secondary)
- Multi-device and multi-tab consistency
- Offline: compose and queue messages

### Quality goals
- Perceived send latency near zero (optimistic UI)
- Delivery to other online clients typically well under a second
- Exactly-once display: no duplicates, no gaps, correct order
- Smooth scrolling with tens of thousands of messages in a conversation
- Graceful degradation when the WebSocket is unavailable
- Privacy: authorisation per conversation; optionally end-to-end encryption (WhatsApp is E2EE; many workplace tools are not)
- Accessibility for live-updating content

### Scale and performance assumptions
- Conversation list: hundreds of conversations; only recent messages cached per conversation
- Message list: windowed rendering; page size 30-50 messages per fetch
- High-fanout channels: typing indicators and presence must be throttled and sampled
- Reconnect storms after an outage must be spread out by jitter

## The shape of the solution
The Angular app has a conversation list feature and a conversation view feature, both fed by a single RealtimeService (one WebSocket per tab or per browser via a leader tab) and an HTTP API for history, attachments and search. A ChatStore (signals-based, normalised by id) holds conversations and messages; a ChatFacade exposes intent methods (sendMessage, markRead, loadOlder) and read signals. The server assigns a monotonically increasing sequence number per conversation, which gives the client a reliable way to order messages, detect gaps and de-duplicate. Messages the user sends are created optimistically with a client-generated id (clientMessageId) and reconciled when the server acknowledges them with the canonical id, timestamp and sequence.

## Organising the Angular application
- routes: '' (conversation list shell) with child route ':conversationId' (lazy loadComponent)
- features/chat/conversation-list: ConversationListComponent (virtualised), ConversationItemComponent
- features/chat/conversation: ConversationComponent (header, message list, composer), MessageListComponent (virtual scroll and scroll anchoring), MessageComponent (OnPush), ComposerComponent
- core/realtime: RealtimeService (socket), PresenceService, TypingService
- core/chat-store: ChatStore (SignalStore with entities), ChatFacade
- core/offline: OutboxService (IndexedDB), TabCoordinator (BroadcastChannel and Web Locks)
- core/notifications: PushService (SwPush), tab title/badge updates

## Components and their responsibilities

### ConversationListComponent
Shows conversations sorted by last activity with unread badges; uses virtual scrolling when long.

### MessageListComponent
Renders the windowed message list, handles scroll anchoring when older messages load, auto-scroll to bottom if the user is near the bottom, and the 'N new messages' jump button.

### MessageComponent
Presentational (OnPush); displays text, status icon, reactions, attachments.

### ComposerComponent
Text input with draft persistence, typing events (debounced), attachment picker, send on Enter.

### PresenceBadgeComponent
Shows online state from the presence signal.

## Services and boundaries
- ChatFacade: sendMessage(conversationId, body), loadOlder(conversationId), markRead(conversationId, upToSeq), plus signals (activeMessages, conversations, connectionStatus, unreadTotal).
- ChatApiService: REST (history with cursor, conversations, upload URL, search).
- RealtimeService: WebSocket transport and protocol (subscribe, message, ack, typing, presence, read receipts).
- OutboxService: queue of unsent messages in IndexedDB with clientMessageId.
- PushService: Web Push subscription and notification click routing.

## Choosing where state lives
Chat is a good case for a normalised, event-driven store because the same entities (messages, conversations, users) are updated by REST responses, optimistic actions and real-time events. A SignalStore with withEntities for messages (keyed by conversationId + id, or one entity collection per conversation) and conversations is a reasonable fit; NgRx Store with Effects would also fit if the wider app needs strict action logs and tooling. Component-local signals handle composer text and scroll state. RxJS is used inside RealtimeService and facade methods for streams, retries and debouncing. Signals alone do not synchronise anything across users: the sequence-numbered event protocol does that.

## Communicating with the application
REST: GET /conversations, GET /conversations/:id/messages?before=cursor&limit=50 (cursor pagination), POST /uploads (obtain a pre-signed upload URL), PUT to storage, POST /conversations/:id/messages as a fallback when the socket is down (idempotent via clientMessageId). WebSocket: realtime message delivery, acknowledgements, typing, presence, read receipts. [[BE]]Webhooks are not received by the frontend; if an external system (for example a bot integration or payment) posts into a channel, the backend receives the webhook, creates the message and then pushes it to clients through the same realtime channel.[[/BE]]

## Real-time behaviour
One WebSocket carrying multiplexed conversation subscriptions. Events: message.new, message.ack, message.updated, message.deleted, typing, presence, read. Every conversation event carries conversationId and seq. The client tracks lastSeq per conversation (or a global per-user event cursor) and on reconnect asks the server for everything after that point. [[BE]]For many servers, a pub/sub backplane (Redis, Kafka, NATS) fans events to the servers holding each recipient's socket; this is backend design but the frontend relies on its guarantee semantic (at-least-once, so dedupe by seq/id).[[/BE]]

## Browser capabilities used
- WebSocket
- IndexedDB (outbox, cached recent messages, drafts)
- Service Worker and Push API (SwPush)
- Notifications API (permission-gated)
- Page Visibility API (unread logic, presence)
- IntersectionObserver (read receipts when messages scroll into view; infinite scroll sentinel)
- BroadcastChannel and Web Locks (tab coordination)
- File API and XMLHttpRequest/fetch upload progress
- Web Crypto API (if E2EE)
- ResizeObserver (composer and list height changes)

## The browser's responsibility\u2014and where it stops

The Angular application is responsible for:
- Optimistic rendering of own messages; local ordering of pending items
- Detecting gaps and requesting replay
- Debounced typing events and throttled presence
- Scroll management and virtualisation
- Showing notifications and handling clicks
- Persisting unsent messages and drafts

[[BE]]The backend remains authoritative for identity, permissions, persistence, shared ordering/consistency, and business rules.[[/BE]] The browser can provide immediate feedback and hide unavailable actions, but it must treat server responses as authoritative and recover gracefully when a request is rejected.

## A user journey, step by step

### 1. User types a message
The composer updates a local signal and stores the draft in IndexedDB (debounced) so a refresh does not lose it. Keystrokes also trigger a throttled 'typing' event (for example at most once every 3 seconds, with a timeout on the receiver side) so other participants see a typing indicator. Typing events are ephemeral and may be dropped.

### 2. Angular component calls the facade
On Enter, ComposerComponent calls chatFacade.sendMessage(conversationId, body). The component knows nothing about sockets or HTTP; this keeps UI testable and lets the transport change later.

### 3. Facade creates an optimistic message
The facade generates a clientMessageId (UUID), builds a local message {clientMessageId, conversationId, body, status: 'sending', createdAtLocal} and inserts it into the store. The list shows it immediately with a clock icon. It sorts after the last confirmed message; confirmed ordering will come from the server.

### 4. Persist to the outbox
Before network I/O, the message is written to the IndexedDB outbox. If the tab crashes, the message is not lost and will be retried on restart (with the same clientMessageId so the server can deduplicate).

### 5. Send via WebSocket (or HTTP fallback)
RealtimeService sends {type:'message.send', clientMessageId, conversationId, body}. If the socket is closed, the message stays 'sending' (or 'queued') and is retried after reconnect; optionally use the REST endpoint as a fallback.

### 6. Backend validates, persists and acknowledges
The server checks that the user belongs to the conversation, deduplicates by clientMessageId (if it already stored one, it returns the same result), stores the message, assigns serverId, serverTimestamp and seq, and replies with message.ack {clientMessageId, serverId, seq, serverTimestamp}.

### 7. Store reconciles
On ack, the store replaces the optimistic entity: sets the canonical id and seq, status 'sent', removes the entry from the outbox. If the server rejects (permission, rate limit, validation), the status becomes 'failed' with a retry/delete action.

### 8. Backend fans out to other clients
[[BE]]The server publishes message.new {serverId, conversationId, seq, senderId, body, serverTimestamp} to all connected devices of other participants (and to the sender's other devices), through the pub/sub backplane.[[/BE]] Offline recipients get Web Push through the push service.

### 9. Receiving clients apply the event
Each client checks seq: equal to lastSeq+1 means apply; less or equal means duplicate (ignore); greater means a gap (buffer and request replay or refetch). The message is inserted, the conversation's last-message preview and unread count update, and if the conversation is open and the list is near the bottom, it auto-scrolls and sends a read receipt after the message becomes visible.

### 10. Delivery and read receipts
Receiving clients send 'delivered' automatically on receipt and 'read' when the message is visible in the focused tab (IntersectionObserver plus visibility). [[BE]]The server aggregates and notifies the sender, whose store updates the status icons.[[/BE]]

### 11. Reconnect reconciliation
After a drop, the client reconnects, authenticates and sends {type:'sync', cursors: {conversationId: lastSeq}}; the server replies with missed events (or says 'too old, refetch'). [[BE]]The client also resends outbox items; the server dedupes by clientMessageId.[[/BE]] UI state returns to normal with no duplicates.

## Angular implementation approach
Prefer a small, explicit protocol with typed events. Keep transport (sockets), protocol (sequence/ack logic), state (store) and UI (components) in separate layers. All network and state work happens through the facade. Use signals in the store and templates, RxJS in transport and orchestration, and takeUntilDestroyed/DestroyRef for cleanup. For a long-lived root service, there is nothing to unsubscribe, but components subscribe through the facade's signals (no manual subscriptions).

## Concepts worth understanding

### WebSockets for chat

**What it is.** A persistent, full-duplex connection (RFC 6455) between the browser and the chat gateway.

**Why it matters.** Chat needs the server to push messages immediately and the client to send frequently with small payloads; polling would add delay and waste requests.

**How it works.** The browser opens wss://, completes the HTTP Upgrade handshake (101 Switching Protocols), and then exchanges frames. In this app, the connection is authenticated (ticket or cookie plus Origin validation), then the client sends 'sync' with last sequence numbers. Heartbeats detect half-open connections. Reconnect uses exponential backoff with jitter. Missed or duplicated messages are handled by per-conversation sequence numbers, replay on sync and idempotent sends with clientMessageId. WebSockets differ from short polling (client repeatedly asks), long polling (server holds each request until data) and SSE (one-way server-to-client over HTTP with auto-reconnect and Last-Event-ID) in being bidirectional and avoiding repeated HTTP overhead. [[BE]]Disadvantages: stateful servers, need for a backplane, and application-level reliability logic.[[/BE]] Advantages: low latency, efficient high-frequency messaging, and one channel for events in both directions.

**Why this design uses it.** Chat is bidirectional and low-latency; a single connection can multiplex typing, presence, messages and receipts.

**When it may be the wrong choice.** For notification-only or read-only feeds, SSE is simpler. Under hostile proxies, fall back to long polling.

**Angular connection.** RealtimeService, exposing events$ (RxJS) and status (signal). The facade subscribes once and routes events into the store, so components never subscribe to the socket directly.

**Trade-offs.**
- Operationally heavier than HTTP
- You own reconnect, replay and dedupe

### Optimistic UI with idempotent sends

**What it is.** Show the sent message immediately with a pending state, then reconcile with the server's acknowledgement.

**Why it matters.** Waiting for a round trip before showing your own message makes the app feel broken; retries after failures must not duplicate messages.

**How it works.** The client generates clientMessageId (UUID) and inserts a 'sending' item. The same id travels with the request; the server uses it as an idempotency key so repeated sends return the same stored message. The ack supplies serverId, seq and timestamp; the store keeps clientMessageId as stable key so the UI row does not flicker. On failure the item becomes 'failed' with retry; the user's text is never lost because it also sits in the outbox.

**Why this design uses it.** Chat is low-risk and reversible, and users expect instant feedback.

**When it may be the wrong choice.** Do not use the same pattern for operations like payments.

**Angular connection.** ChatStore.sendMessage plus OutboxService.

**Trade-offs.**
- Rollback complexity, but small compared to UX benefit

### Sequence numbers, ordering and de-duplication

**What it is.** A per-conversation monotonically increasing integer assigned by the server to each message.

**Why it matters.** Client clocks differ; the network can deliver events twice or out of order; reconnects create gaps.

**How it works.** Server-assigned seq defines the canonical order. Clients process events in order, ignoring seq <= lastSeq and treating seq > lastSeq + 1 as a gap that triggers a replay request. Pending (unacknowledged) local messages sort after the last known seq until acked. Never use client timestamps for ordering. For multi-device read states, store lastReadSeq per conversation on the server.

**Why this design uses it.** It is the simplest robust technique for exactly-once display over at-least-once delivery.

**When it may be the wrong choice.** Not needed for non-ordered data like presence snapshots.

**Angular connection.** The facade applies the sequence checks when routing events into the store.

**Trade-offs.**
- [[BE]]Requires a sequencer per conversation (a partition key in the backend)[[/BE]]

### Virtualised, reverse infinite scrolling with scroll anchoring

**What it is.** Rendering only visible messages while allowing history to load upward when the user scrolls to the top, without jumping the viewport.

**Why it matters.** Long histories can contain tens of thousands of messages; loading and rendering all at once is slow, and prepending items shifts content.

**How it works.** Cursor-based pagination fetches older messages before the oldest known seq. Infinite scrolling controls data loading; virtual scrolling controls DOM size, and a chat typically needs both for very long conversations. Variable message heights make CDK fixed-size virtual scroll unsuitable; options are CDK's auto-size strategy (experimental), a custom virtualiser measuring heights, or windowing with a cap on rendered messages (for example keep the latest few hundred in the DOM and trim off-screen ones). Scroll anchoring: record scrollHeight before prepending, restore scrollTop by the difference after render. CSS overflow-anchor can help but is not universal, so explicit anchoring is safer.

**Why this design uses it.** Chats with long histories and variable-height messages.

**When it may be the wrong choice.** For short conversations, plain rendering with OnPush and track-by-id is enough.

**Angular connection.** MessageListComponent with IntersectionObserver sentinel.

**Trade-offs.**
- Dynamic heights make virtualisation harder; accept some complexity or use a cap-and-trim approach

### Web Push, Service Workers and Notifications

**What it is.** Web Push lets a server send messages to a user's browser through a push service even when the site is not open; the service worker receives the push event and shows a notification (Notifications API).

**Why it matters.** Without push, users miss messages when the tab is closed.

**How it works.** The app registers a service worker, asks for notification permission (in response to a user action), and subscribes with a VAPID public key (SwPush.requestSubscription in Angular). The subscription endpoint and keys are sent to the backend. On a new message for an offline user, the backend sends an encrypted push; the service worker's push handler shows a notification; notificationclick focuses or opens the right conversation. Do not put sensitive message content in notifications by default. Support is browser-dependent (for example, iOS web push requires an installed web app); design with a graceful fallback.

**Why this design uses it.** Notifying users with the app in the background; complements, not replaces, the in-app realtime channel.

**When it may be the wrong choice.** Do not rely on push for guaranteed delivery; it is best-effort and the real source is the message store fetched on app open.

**Angular connection.** ng add @angular/pwa; SwPush.requestSubscription({ serverPublicKey }); PushService maps notification clicks to router navigation.

**Trade-offs.**
- Permission fatigue and browser differences

### Presence and typing indicators

**What it is.** Ephemeral signals about who is online and who is typing.

**Why it matters.** Social cues are essential in chat but too chatty to persist or deliver reliably to everyone.

**How it works.** Typing: throttle sends and expire on receive. Presence: derive from socket connection plus heartbeats on the server; clients subscribe only to presence for visible contacts to limit fan-out; use coarse states (online, away) and avoid per-second updates. Presence is eventually consistent and can be wrong; do not use it for correctness. Use the Page Visibility API to mark away.

**Why this design uses it.** Chat UX.

**When it may be the wrong choice.** Do not scale presence to every member of huge channels; show counts or sample.

**Angular connection.** TypingService and PresenceService (signals).

**Trade-offs.**
- Privacy considerations (users may not want to expose online status)

### Multi-tab and multi-device consistency (BroadcastChannel, Web Locks)

**What it is.** Keeping multiple tabs of the same browser and multiple devices coherent.

**Why it matters.** Each tab with its own socket doubles traffic and could send duplicate read receipts or desktop notifications.

**How it works.** Across devices: server fan-out to all of the user's devices. Across tabs: elect a leader with navigator.locks and share events over BroadcastChannel, or accept one socket per tab. Show a single notification per message by letting only the leader (or the focused tab) trigger it. BroadcastChannel does not cross devices or users.

**Why this design uses it.** Reduces load and duplicate side effects.

**When it may be the wrong choice.** Not required for a first version.

**Angular connection.** TabCoordinator service wrapping navigator.locks and BroadcastChannel.

**Trade-offs.**
- Complexity versus savings

### End-to-end encryption considerations

**What it is.** E2EE means only the endpoints can read message content; servers relay ciphertext.

**Why it matters.** [[BE]]Protects content from the service operator and network attackers; WhatsApp is widely known to use end-to-end encryption, while many workplace chat tools encrypt in transit and at rest but keep content readable server-side for features such as search and compliance.[[/BE]]

**How it works.** In the browser the Web Crypto API provides primitives (key generation, AES-GCM, ECDH), but a secure messaging protocol (key exchange, ratcheting, device management, verification) is complex and should use an audited library or protocol. [[BE]]Costs: server-side search and previews are limited, key backup and multi-device sync are hard, and the web app's code is delivered by the server, so trust depends on the code delivery model.[[/BE]]

**Why this design uses it.** Only when the product promises privacy at that level.

**When it may be the wrong choice.** Do not invent your own cryptographic protocol.

**Angular connection.** CryptoService wrapping vetted libraries; keep private keys non-extractable where possible (CryptoKey with extractable false), stored in IndexedDB.

**Trade-offs.**
- Strong privacy versus features and complexity

## Performance
- Use OnPush and track by stable key in @for so appending a message does not re-render the list; keep MessageComponent presentational.
- Window the message list (virtual scrolling or cap-and-trim) and paginate history by cursor; load around the unread marker first.
- Throttle typing and presence; batch read receipts (send the highest seq read, not one per message).
- Lazy load emoji pickers, attachment previews and the conversation route; use @defer on viewport for heavy message content such as link previews.
- Images: use thumbnails and NgOptimizedImage with explicit dimensions (from message metadata) to avoid layout shift; lazy load below the fold; serve from a CDN with image resizing.
- Avoid per-message timers; use a single shared clock signal for relative times ('2 min ago').
- Upload progress through XHR/fetch events (HttpClient reportProgress: true with observe: 'events').
- Keep sockets off the main thread only if message volume is extreme (a worker can parse and batch events); otherwise not necessary.

## Reliability and failure handling
- Exponential backoff with jitter on reconnect; spread reconnect storms after outages.
- Heartbeat/pong timeout to detect half-open connections (browser WebSocket API does not expose ping frames).
- Sync after reconnect using lastSeq per conversation; if the server replies 'too old', refetch the latest page and reset cursors.
- Idempotent sends by clientMessageId; outbox persisted in IndexedDB; failure state with explicit retry.
- HTTP fallback for sends when the socket is down (same idempotency key).
- Attachment upload resumability: chunked or resumable uploads (provider dependent) and a failed state with retry.
- Graceful handling of permission changes (removed from channel): the server closes the subscription; the UI removes or locks the conversation.
- Telemetry: log reconnect counts, gap detections and send failures (without message content).

## Security
- Authorise every subscription and send on the server by membership; never trust conversationId from the client.
- WebSocket authentication with short-lived tickets, Origin validation to prevent cross-site WebSocket hijacking, and token expiry handling (close and reauthenticate).
- XSS: render message text as text; sanitise rich formatting (markdown to HTML) with a robust sanitiser and rely on Angular's built-in sanitisation; never bypassSecurityTrustHtml for user content; validate link URLs and protect against javascript: URLs; use rel=noopener noreferrer on external links.
- [[BE]]Attachments: validate type and size server-side, scan for malware, serve from a separate cookieless domain or with Content-Disposition and nosniff headers to limit script execution.[[/BE]]
- Rate limiting and spam controls on the server; abuse reporting.
- Push payloads should avoid sensitive content unless encrypted end-to-end; notification content may display on lock screens.
- On logout, clear IndexedDB (messages, outbox), unsubscribe from push, close the socket and broadcast logout to other tabs.

## Accessibility
- Message list uses role=log with aria-live=polite so screen readers announce new messages without stealing focus; avoid announcing every typing indicator.
- Preserve focus in the composer when messages arrive; provide skip links to the composer and the conversation list.
- Status icons (sending, sent, read) need text alternatives.
- Respect prefers-reduced-motion for auto-scroll animations; keep contrast for own and others' bubbles; make attachments keyboard accessible.`,reviewQuestions:[{question:`Why WebSockets instead of polling for chat?`,answer:`Chat needs low latency in both directions and frequent small messages. With short polling, a new message waits on average half a polling interval; to reach sub-second latency you would poll every few hundred milliseconds for every user, which is wasteful because most polls return nothing, and every request repeats headers and authentication. Long polling improves latency but still needs a new request after every message and complicates ordering and server resource use. A WebSocket keeps one connection open, so the server pushes the instant a message is accepted and the client can send immediately. SSE is a good simpler option for one-directional feeds, but chat also sends typing events and receipts upstream, so you would combine SSE with POSTs. [[BE]]The honest trade-off: WebSockets make connections stateful, so you need a pub/sub backplane to fan out between servers, and you must implement heartbeat, reconnect, replay and dedupe yourself.[[/BE]] I would still choose WebSockets for the primary channel and keep an HTTP fallback (long polling or POST) for restrictive networks.`},{question:`What happens step by step when the user sends a message?`,answer:`The user presses Enter; the composer calls the facade (not the socket directly). The facade creates clientMessageId, inserts an optimistic 'sending' message into the store so the UI updates in the same frame, and writes it to the IndexedDB outbox. RealtimeService sends it over the WebSocket. [[BE]]The server authorises, deduplicates by clientMessageId, persists, assigns serverId and per-conversation seq, replies with message.ack, and publishes message.new through its backplane to other participants' sockets and to the sender's other devices.[[/BE]] On ack, the store updates the same entity (kept stable by clientMessageId) to 'sent' with the canonical seq and the outbox entry is deleted. Receiving clients check seq against lastSeq: apply if next, ignore if duplicate, request replay if a gap. They update unread counts and, when the conversation is visible, send 'delivered'/'read' receipts, which the server forwards to update the sender's ticks. Every step exists for a reason: optimistic state for perceived speed, outbox for durability, clientMessageId for idempotency, seq for ordering, ack for reconciliation, receipts for status.`},{question:`How do you prevent duplicate messages?`,answer:`[[BE]]Duplicates come from three sources: client retries, server retries or at-least-once delivery from the backplane, and replay after reconnect.[[/BE]] The defence is layered. First, the client attaches a clientMessageId to every send so that if it retries (timeout, reconnect, outbox flush) the server recognises the same logical message and returns the original ack instead of creating another. Second, the server assigns per-conversation sequence numbers and clients ignore events with seq <= lastSeq. Third, the store write is idempotent: setEntity keyed by a stable id replaces rather than appends. Fourth, when replaying after reconnect, the replay and live events may overlap; because of the sequence check the overlap is harmless. The frontend alone cannot guarantee uniqueness; the backend must implement the idempotency key, and I would say so explicitly.`},{question:`How would you handle a WebSocket disconnect?`,answer:`Detect it quickly (onclose, and a heartbeat timeout for half-open connections). Update the connection signal so the UI shows 'Reconnecting' without blocking typing. Keep optimistic and queued messages in the store and IndexedDB outbox. Reconnect with exponential backoff plus jitter (for example 0.4 s doubling to a 30 s cap) so a server restart does not trigger a synchronised stampede; reset the attempt counter after a stable connection. On reopen, re-authenticate with a fresh ticket if needed, send sync with lastSeq per conversation to receive missed events, resubscribe to the active conversation, and flush the outbox. If the server says the cursor is too old, refetch the latest page of messages over HTTP and reset the cursor. Also use the browser's online/offline events and Page Visibility as hints to speed up or pause retries, remembering navigator.onLine only means 'a network interface exists'. Escalate gracefully: after several failures, fall back to HTTP long polling or show an offline banner.`},{question:`How would you handle ordering of messages when two people send at the same time?`,answer:`Order is defined by the server's sequence per conversation, not by client clocks. [[BE]]If A and B send simultaneously, whichever reaches the conversation's sequencer first gets the lower seq; both clients eventually show the same order.[[/BE]] Locally, each sender sees their own optimistic message at the bottom (pending). When the acks and the other person's message.new arrive, the list is sorted by seq, so a pending message may move above or below the other message; to avoid jarring jumps, keep optimistic messages visually at the end until acked, and animate or highlight reordering minimally. This also explains why client-side Date.now() should never be used for ordering.`},{question:`How do you render a conversation with 100,000 messages?`,answer:`You never fetch or render that many at once. Data: cursor-based pagination loading 30-50 messages at a time, newest first, with the cursor being the oldest seq loaded. Rendering: virtual scrolling or windowing keeps the DOM small, but chat messages have variable heights, so Angular CDK's fixed-size strategy does not fit; use a measured/variable-height virtualiser or a cap-and-trim approach that keeps a few hundred messages mounted and removes far-off ones. Infinite scrolling and virtual scrolling solve different problems: the first limits network and memory growth; the second limits DOM size. Prepending older messages needs scroll anchoring so the viewport does not jump. Add jump-to-date or search through the server for far navigation because scrolling 100,000 messages is impractical. Use OnPush, track by id and lightweight message components.`},{question:`How would you handle offline sending?`,answer:`Allow composing and sending while offline: the message is added optimistically with a 'queued' status and stored in IndexedDB with its clientMessageId. [[BE]]When connectivity returns (socket reopens), the outbox flushes in creation order; the server deduplicates by clientMessageId, so partial sends before a crash are safe.[[/BE]] Show a clear offline banner and per-message state; allow cancel or retry. Respect limits: for very old queued messages, ask for confirmation. Edge cases: if the user lost access to the conversation, the server rejects, and the item moves to 'failed'; if the app is closed offline, the service worker's Background Sync could flush later, but Background Sync is not universally supported, so also flush on next app start.`},{question:`How do CDN, browser cache and Redis relate to this chat app?`,answer:`They are distinct layers. Browser cache: stores static bundles with long-lived immutable headers; attachments and avatars can be cached privately; message history responses should be Cache-Control: private, no-cache with ETag or simply not cached because the store and IndexedDB are the client-side cache. CDN: serves static assets and attachment downloads (via signed URLs with expiry so authorisation is retained) and resizes images; it must not cache authenticated message API responses by accident. [[BE]]Redis: backend only; it might store presence, rate-limit counters, recent-message caches and act as the pub/sub backplane for WebSocket servers. Angular never connects to Redis. A frequent misconception to avoid in an interview is 'we cache messages in Redis on the frontend'.[[/BE]]`},{question:`How would you keep multiple tabs and devices in sync?`,answer:`Devices: the server is the source of truth; every device holds its own socket and receives the same ordered events, plus server-stored read state (lastReadSeq) so unread badges converge. Tabs: each tab can behave like a device, simple and robust. To avoid duplicate desktop notifications and duplicate receipts, coordinate with a leader tab using the Web Locks API, and share events or state changes through BroadcastChannel; BroadcastChannel only works between same-origin contexts in the same browser, never across devices or users. Shared IndexedDB lets tabs share the outbox, but use transactions and idempotent keys to avoid double-sending. Authentication events (logout, token refresh) should be broadcast to all tabs.`},{question:`How would you implement read receipts efficiently?`,answer:`Do not send a receipt per message. Track the highest seq the user has actually seen in the focused tab: use IntersectionObserver on messages and the Page Visibility/focus state to decide when a message counts as read, debounce changes (for example 500 ms), and send one {type:'read', conversationId, upToSeq}. [[BE]]The server stores lastReadSeq per user per conversation and broadcasts a compact update to participants (for groups, aggregate or limit fan-out because per-member receipts in large channels are expensive).[[/BE]] The client store updates message statuses with derived logic (messages with seq <= otherUser.lastReadSeq are 'read') instead of mutating every message. Privacy settings may disable read receipts.`},{question:`When would you use NgRx versus signals versus RxJS here?`,answer:`Signals: UI state and derived values (composer text, atBottom, activeMessages computed) and as the read API of the store. RxJS: the realtime stream, debouncing typing events, retry/backoff, combining socket status with outbox flush, and any cancellation scenario. NgRx: valuable if chat is one feature of a large application with many teams, where an action log, strict conventions, DevTools time travel and Effects structure pay off; NgRx SignalStore is a lighter alternative that gives entity management (withEntities) and methods in a signals-native way, and is what I would choose for a focused chat feature. I would not introduce NgRx Store simply because messages are 'global state'; I would introduce it if testing, debuggability or cross-feature coordination needs justify the boilerplate. In every case, the server's sequence-numbered event stream, not the state library, is what keeps clients consistent.`}]},{id:`sd-4`,sourceId:`FSD-04`,title:`Social Media Feed (Twitter / X)`,difficulty:`advanced`,chapter:`# Social Media Feed (Twitter / X)

*Advanced \xB7 FSD-04*

## The problem
Design the frontend of a social feed: a home timeline of posts from followed accounts, post detail with replies, composing posts with media, likes/reposts/bookmarks, notifications and search. Users range from logged-out visitors arriving from search engines or shared links to heavy daily users scrolling for long sessions on mobile. Key frontend challenges: an effectively endless list that must stay fast, a feed that updates in real time without yanking the content the user is reading, instant-feeling interactions (likes), media-heavy content that must not cause layout shift, good first-load performance and SEO for public posts, and consistency when the same post appears in several places (timeline, profile, thread, notifications).

## What the frontend must deliver

### Users
- Logged-in readers scrolling long feeds
- Posters composing text and media
- Logged-out visitors opening a shared link (SEO and first-load performance matter most)
- Users on slow mobile networks

### Core capabilities
- Home timeline with infinite scroll
- New-posts indicator when fresh content is available
- Post detail with threaded replies
- Compose with images/video, drafts, character counter
- Like, repost, bookmark, reply with instant feedback
- Profile pages, follow/unfollow
- Notifications (live badge)
- Search with typeahead
- Public posts server-rendered for SEO and link previews

### Quality goals
- Fast first contentful paint and LCP for the first posts
- Smooth scrolling through thousands of posts
- Stable layout: no jumps when images load or new posts arrive
- Resilient to flaky networks; show cached feed offline (read-only)
- Consistent counts and states across screens
- Accessibility for infinite feeds
- Abuse-resistant: sanitised user content

### Scale and performance assumptions
- Feed page size around 20-30 posts; prefetch the next page before the user hits the end
- Long sessions: a user may scroll through thousands of posts; memory and DOM must stay bounded
- Timeline reads vastly outnumber writes; read paths must be cache-friendly
- Real-time updates are one-directional and bursty

## The shape of the solution
A lazy-loaded feature area with a timeline page, a post detail page and a compose dialog. Server-side rendering (Angular SSR with hydration) serves the first view for public routes (post and profile pages) so crawlers and link-preview bots see content, and so LCP is fast; the authenticated home timeline can render a skeleton on the server and hydrate on the client, or be client-rendered after auth. Data is normalised in a store (posts, users, relations); timelines are lists of post ids with a cursor. A FeedFacade exposes the timeline signals and intent methods (loadMore, refresh, like). Real-time updates arrive via Server-Sent Events (one-way is sufficient) and feed a 'new posts available' counter rather than inserting posts under the user's cursor. Interactions are optimistic with rollback.

## Organising the Angular application
- routes: '', 'home' (lazy), ':handle' (profile, lazy), ':handle/status/:id' (post detail, lazy), 'search', 'notifications'
- features/feed/timeline: TimelinePageComponent, PostCardComponent (OnPush), PostActionsComponent, NewPostsPillComponent, InfiniteScrollDirective (IntersectionObserver)
- features/feed/compose: ComposeDialogComponent with media upload
- core/store: FeedStore (SignalStore with entities: posts, users; timelines map), FeedFacade
- core/realtime: FeedEventsService (SSE)
- core/http: HttpClient interceptors (auth, error, retry), FeedApiService
- shared: media components (NgOptimizedImage-based), a11y helpers

## Components and their responsibilities

### TimelinePageComponent
Hosts the feed list, binds the infinite-scroll sentinel, shows skeletons, error and retry states, and the new-posts pill.

### PostCardComponent
Pure presentational card; receives a post view model; emits like/repost/reply intents; OnPush so updating one post's like count re-renders only that card.

### InfiniteScrollDirective
Wraps IntersectionObserver on a sentinel element; emits when the user approaches the end.

### NewPostsPillComponent
Shows 'N new posts'; clicking merges buffered posts into the list and scrolls to top.

### ComposeDialogComponent
Compose form with validation, media previews and upload progress; optimistic insertion of the new post at the top.

## Services and boundaries
- FeedFacade: signals (timelineIds, loading, error, hasMore, pendingNewCount), methods (loadInitial, loadMore, refresh, applyPending, like, unlike, repost, post).
- FeedApiService: GET /timeline?cursor=...&limit=..., POST /posts, POST /posts/:id/like, etc.
- FeedEventsService: SSE connection exposing new-post and notification events.
- MediaUploadService: pre-signed upload flow with progress.

## Choosing where state lives
Posts appear in many lists, so normalise: entity maps for posts and users, and timeline structures that are arrays of ids plus a cursor and loading state. NgRx SignalStore with withEntities is a good fit; NgRx Store with Entity and Effects also fits when the organisation needs strict structure. Each interaction mutates a single post entity, which updates every view. Local component state (compose text, menu open) stays in component signals. RxJS handles SSE, debouncing in search, and retries. Server state caching: because staleness is acceptable for timelines (seconds), use stale-while-revalidate behaviour in the store: show cached ids immediately and refresh in the background.

## Communicating with the application
REST with cursor pagination: GET /timeline?cursor=<opaque>&limit=25 returns {items, nextCursor, prevCursor}. Cursor (keyset) pagination avoids duplicates and skips when new posts are inserted at the head, which offset pagination suffers from. POST/DELETE endpoints for interactions use idempotent semantics (PUT /posts/:id/like, DELETE /posts/:id/like) so retries are safe. Responses for public posts can use CDN caching (Cache-Control: public, s-maxage with stale-while-revalidate) while personalised timelines are private. SSE endpoint: GET /events (text/event-stream) with Last-Event-ID support for resume.

## Real-time behaviour
SSE is chosen because the server pushes only; client actions travel over normal HTTP. EventSource reconnects automatically and resends Last-Event-ID so the server can replay missed events. Authentication with cookies works with EventSource (withCredentials); if bearer tokens are required, use a fetch-based stream or a short-lived ticket in the URL. WebSockets would be an equally valid choice if the product also needs bidirectional features (DMs); the decision is about requirements, not fashion.

## Browser capabilities used
- IntersectionObserver (infinite scroll, lazy media, view tracking)
- EventSource (SSE)
- Fetch/HttpClient
- IndexedDB (cached timeline for offline read)
- Service Worker (shell caching, push notifications)
- Web Share API and Clipboard API (share links)
- History API and scroll restoration (return to the same position)
- Page Visibility API (pause polling/SSE when hidden)
- ResizeObserver (measure heights for virtualisation)

## The browser's responsibility\u2014and where it stops

The Angular application is responsible for:
- Render and virtualise the list; manage scroll position and restoration
- Optimistic interactions and rollback
- Buffer incoming new posts without disturbing the viewport
- Lazy load media and track viewport visibility

[[BE]]The backend remains authoritative for identity, permissions, persistence, shared ordering/consistency, and business rules.[[/BE]] The browser can provide immediate feedback and hide unavailable actions, but it must treat server responses as authoritative and recover gracefully when a request is rejected.

## A user journey, step by step

### 1. Initial request
A public post URL is rendered on the server (Angular SSR): the server fetches the post and renders HTML with meta tags (Open Graph) so crawlers and link previews work, and the browser paints content before JavaScript finishes loading. The server-fetched data is transferred to the client (HttpClient with TransferState/ hydration) so the client does not refetch.

### 2. Timeline load
For the home timeline, the client requests the first page with a limit. The response is normalised: posts and users are upserted into entity maps; the timeline stores the ordered ids and nextCursor.

### 3. Rendering
The list renders cards by id with track by id. Images carry width/height or aspect-ratio to reserve space; LCP image is prioritised; others lazy load.

### 4. Infinite scroll
A sentinel near the end intersects the viewport (with a rootMargin that prefetches early); the facade requests the next page with the cursor, appends the ids, and updates hasMore. Concurrent triggers are ignored while loading.

### 5. Optimistic like
On tap: capture previous state, set liked=true and count+1 locally, send PUT /posts/:id/like. On success, reconcile with the server's count if returned; on failure, roll back and show an error. Rapid taps are coalesced: the desired final state is sent, with switchMap/exhaustMap to avoid races.

### 6. Real-time new posts
The SSE stream emits 'new-posts' hints. The facade does not insert posts into the visible list; it increments pendingNewCount and optionally fetches them into a buffer. The pill appears. On click, buffered posts are prepended and the scroll position is moved to the top.

### 7. Consistency across screens
Because posts are normalised, liking from the profile page updates the same entity shown in the timeline when the user navigates back.

### 8. Scroll restoration and caching
Timeline ids and scroll offset are kept in the store (and optionally IndexedDB); navigating to a post and back restores the position instantly without refetching, and a background refresh checks for newer content (stale-while-revalidate).

## Angular implementation approach
Make the list cheap: OnPush cards, track by id, presentational components, and signals for per-entity updates. Use @defer (on viewport) for heavy secondary content such as embedded media players or quoted-post trees. For SSR, guard browser-only APIs (IntersectionObserver, EventSource) with afterNextRender or isPlatformBrowser. Use httpResource for read-only screens (post detail) where reactive refetching on route param change fits, and explicit service methods for timeline pagination because append semantics and cursors do not map to a single replaceable value.

## Concepts worth understanding

### Cursor pagination versus offset pagination

**What it is.** Offset pagination requests page N with a fixed page size (OFFSET/LIMIT). Cursor (keyset) pagination requests items after an opaque token that encodes the last item's sort key.

**Why it matters.** [[BE]]In a live feed, new posts shift offsets, so page 2 repeats or skips items; deep offsets are also slow in databases.[[/BE]]

**How it works.** The server returns items plus nextCursor (for example an encoded (timestamp, id) pair). The next request sends the cursor; the server queries 'items older than this key' using an index. Results stay stable under insertions. Cursor tokens are opaque so the backend can change their structure. The client appends ids and de-duplicates defensively.

**Why this design uses it.** Feeds, chats, notifications: any list that changes at the head while the user scrolls.

**When it may be the wrong choice.** Use offset/page numbers for stable, small, jumpable result sets such as admin tables where users need 'go to page 7'.

**Angular connection.** FeedStore.loadMore uses nextCursor from the response and never computes offsets.

**Trade-offs.**
- No random access to page N, but consistent and fast

### Infinite scrolling versus virtual scrolling in a feed

**What it is.** Infinite scrolling loads more data as the user nears the end; virtual scrolling renders only visible items.

**Why it matters.** A user who scrolls for 30 minutes can accumulate thousands of cards, each with images; the DOM and memory grow without bound.

**How it works.** Infinite scrolling alone solves data transfer but not DOM growth. For feeds with variable-height cards (text, images, quotes), CDK fixed-size virtual scroll is not appropriate; options include windowing with measured heights, or a pragmatic approach that unmounts far-off cards while preserving their measured height with a spacer (placeholders keep the scrollbar stable). CSS content-visibility: auto can reduce rendering cost for off-screen cards with contain-intrinsic-size, as a simpler alternative worth testing. Trade-offs: virtualisation breaks Ctrl+F search and complicates accessibility, so many products accept moderately large DOMs with lightweight cards and aggressive media lazy loading.

**Why this design uses it.** Use both ideas when sessions are long and cards are heavy; start with infinite scroll plus OnPush and measure.

**When it may be the wrong choice.** Do not virtualise prematurely if lists stay short; do not use infinite scroll for content users need to reach the footer or find by page position.

**Angular connection.** InfiniteScrollDirective for loading; optional windowing component for rendering; track by id.

**Trade-offs.**
- Complexity and accessibility cost of virtualisation versus memory savings

### Server-Sent Events for feed updates

**What it is.** A one-way HTTP stream from the server to the browser (EventSource).

**Why it matters.** Delivering 'new posts available' and notification counts without polling.

**How it works.** The client opens GET /events; the server keeps it open and writes events with ids. On a drop the browser reconnects and sends Last-Event-ID so the server can resume. Compared to WebSockets: one-way only, text only, built-in reconnect and event ids, plain HTTP (works with cookies, caching rules, HTTP/2 multiplexing). Compared to polling: lower latency and less waste. Limits: per-origin connection limits under HTTP/1.1; custom headers not supported by native EventSource; proxies that buffer responses can delay events.

**Why this design uses it.** The timeline is read-heavy and pushes are one-directional.

**When it may be the wrong choice.** If you add DMs and typing indicators, WebSockets become attractive; do not run both without need.

**Angular connection.** FeedEventsService wraps EventSource in an Observable, with exponential backoff when the stream errors permanently.

**Trade-offs.**
- Simplicity versus bidirectional flexibility

### Server-side rendering, hydration and incremental hydration

**What it is.** SSR renders Angular components to HTML on the server; hydration attaches the client app to that HTML without re-rendering; incremental hydration with @defer can postpone hydrating parts until a trigger (viewport, interaction).

**Why it matters.** Public posts need SEO and rich link previews; first paint and LCP improve when HTML arrives ready; logged-out visitors from social links are a major audience.

**How it works.** Angular SSR (ng add @angular/ssr) renders on the server; provideClientHydration() enables hydration; HttpClient responses are transferred so the client avoids duplicate requests; browser-only APIs must run in afterNextRender or behind isPlatformBrowser. Authenticated, personalised timelines are often client-rendered after auth, because server-rendering per-user content costs more and cannot be cached at the CDN. Public pages can be cached at the CDN with short s-maxage and stale-while-revalidate. Verify details in the Angular SSR and hydration guides.

**Why this design uses it.** Public, content-driven routes.

**When it may be the wrong choice.** Do not SSR private, highly personalised feeds without a clear need; do not cache personalised HTML in a shared cache.

**Angular connection.** ng add @angular/ssr; provideClientHydration(withEventReplay()) and @defer (hydrate on viewport) for below-the-fold sections (check availability in your version).

**Trade-offs.**
- Better first paint and SEO versus server cost and hydration complexity

### Data normalisation for posts and users

**What it is.** Store each post and user once by id; lists hold ids.

**Why it matters.** The same post appears in the timeline, profile, thread and notifications; updating a like count must update every view.

**How it works.** Upsert entities when responses arrive; derive view models with computed signals; remove or tombstone deleted posts across lists. With entities, optimistic updates and SSE events touch one record. Watch for referential integrity (author missing from the user map) and decide on fallbacks.

**Why this design uses it.** Any multi-view product with shared entities.

**When it may be the wrong choice.** Single-screen read-only data.

**Angular connection.** NgRx SignalStore withEntities / NgRx Entity.

**Trade-offs.**
- Mapping layer code versus consistency

### Caching layers for timelines (browser, CDN, service worker, Redis)

**What it is.** Different caches at different layers, each with a specific job.

**Why it matters.** Reduce latency and server load without showing wrong data to the wrong user.

**How it works.** Browser cache: private per-user copies controlled by Cache-Control, ETag; for personalised timeline responses use Cache-Control: private with short max-age or no-cache with ETag; static assets immutable. CDN: shared; cache public posts and media with s-maxage and stale-while-revalidate; never cache personalised timelines unless keyed per user and explicitly allowed. Service worker: app shell, media (Cache API with size limits) and optional timeline responses with stale-while-revalidate for offline reading. IndexedDB: structured cached timeline ids and posts. [[BE]]Redis: backend-only cache of timelines, counters and rate limits; the frontend never talks to it.[[/BE]] The key skill is naming what each layer is allowed to cache and how it gets invalidated.

**Why this design uses it.** All large-scale read-heavy products.

**When it may be the wrong choice.** Do not cache mutation responses (POST) or personalised data in shared layers.

**Angular connection.** HTTP interceptor for in-memory request deduplication; Angular service worker dataGroups with strategy: 'freshness' for the timeline API (network first, fallback to cache, with timeout) and 'performance' for media.

**Trade-offs.**
- Complexity of invalidation and risk of stale or leaked data

### Image and video optimisation to protect Core Web Vitals

**What it is.** Delivering media at the right size and format with reserved layout space.

**Why it matters.** Media dominates bytes; late-loading images shift content (CLS); the first image is often the LCP element.

**How it works.** Server provides width/height or aspect ratio in post metadata; NgOptimizedImage with ngSrc, width and height (or fill with a sized container); priority on the first visible image only; lazy loading for the rest; srcset/sizes through an image CDN; modern formats; blurhash or dominant-colour placeholders; videos use poster images, preload=none/metadata and start only when visible (IntersectionObserver), muted autoplay according to browser policy.

**Why this design uses it.** Media-heavy feeds.

**Angular connection.** <img [ngSrc]="m.url" [width]="m.width" [height]="m.height" [alt]="m.alt" /> inside a card; use priority for the first card.

**Trade-offs.**
- Requires metadata from the backend and an image pipeline

## Performance
- Keep PostCardComponent presentational with OnPush and @for track by id; avoid computing formatted dates/numbers inline with expensive pipes per change (use pure pipes).
- Prefetch the next page when the sentinel is about one to two screens away; cancel or ignore duplicate triggers.
- Bound memory: unmount far-off cards or cap the list while preserving spacer heights; free blob URLs and observers.
- Reserve space for media to avoid CLS; prioritise the LCP image; defer below-the-fold embeds with @defer (on viewport).
- Throttle scroll-related tracking (view impressions) through IntersectionObserver rather than scroll handlers.
- Do not insert new posts under the user's viewport: use a pill and let the user decide; if the user is at the very top, optionally auto-insert.
- Use SSR/prerender plus CDN caching for public pages; hydrate lazily where possible.
- Debounce typeahead search (300 ms) and use switchMap to cancel obsolete requests.

## Reliability and failure handling
- Retry GET requests with exponential backoff on network errors/5xx; show inline retry for failed pages without clearing the existing list.
- Idempotent interaction endpoints (PUT/DELETE for like) allow safe retry; mutation POSTs use idempotency keys.
- Rollback optimistic updates on failure with a visible notice; coalesce rapid toggles to the final desired state.
- SSE reconnect is automatic but token expiry can cause permanent failure; resubscribe with a refreshed credential and backoff.
- De-duplicate post ids across pages and between live buffers and loaded pages.
- Offline: show the cached timeline marked as 'offline', queue likes/posts in an outbox, disable features that require the server.
- Handle deleted/blocked posts (404/403) by removing them from the list rather than showing errors.

## Security
- User-generated content is untrusted: render as text, auto-link safely, sanitise any HTML, and never bypass Angular's sanitisation; add rel='noopener noreferrer ugc' on user links.
- CSP and, where supported, Trusted Types to limit XSS impact.
- Authentication: access token in memory with refresh via HttpOnly cookie, or session cookie plus CSRF protection (Angular XSRF support for same-origin cookies).
- CORS: configure allowed origins for the API; credentials require explicit origins.
- [[BE]]Media uploads via pre-signed URLs with content-type and size limits; server-side scanning; do not trust file extensions.[[/BE]]
- Avoid leaking private account content through shared caches: Cache-Control: private on personalised responses and Vary on auth/cookie where needed.
- Rate limiting and bot protection on write endpoints.

## Accessibility
- Use role='feed' with article elements and aria-posinset/aria-setsize where possible (WAI-ARIA feed pattern); ensure keyboard navigation between posts.
- Infinite scroll can trap keyboard users away from the footer: offer a 'Load more' alternative or a skip link.
- Announce new-posts pill updates politely; label icon buttons (Like, Repost) and expose toggle state with aria-pressed.
- Provide alt text for media and captions for video; respect prefers-reduced-motion for autoplay.`,reviewQuestions:[{question:`Why SSE instead of WebSockets for live feed updates?`,answer:`The requirement is one-way: the server tells the client 'there are new posts' or 'you have a notification'. SSE fits because it is plain HTTP streaming with an auto-reconnecting EventSource, event ids and Last-Event-ID resume, and it works with cookies and HTTP/2 multiplexing. WebSockets would also work but add a stateful, bidirectional protocol you do not need: client interactions like likes are naturally REST calls and benefit from HTTP semantics (status codes, caching, idempotent verbs). Limitations to mention: EventSource is GET-only, cannot set custom headers (use cookies or a ticket), is text-only, and HTTP/1.1 limits concurrent connections per origin, so many tabs can exhaust the limit (HTTP/2 mitigates this). If the roadmap adds DMs, typing indicators or presence, a single WebSocket may be simpler overall. I would also say that for 'new posts' a 30-60 second poll is often acceptable and cheaper to operate; SSE is an upgrade, not a necessity.`},{question:`How would you implement infinite scrolling, and how does it differ from virtual scrolling?`,answer:`Infinite scrolling: place a sentinel element after the last card and observe it with IntersectionObserver using a generous rootMargin so the next page is requested before the user reaches the end. The facade ignores triggers while a request is pending, appends the new ids using the cursor from the previous response, and stops when nextCursor is null. Virtual scrolling is about rendering: only items inside the viewport (plus a buffer) exist in the DOM, with spacers preserving scroll height. Infinite scrolling limits data loaded per request; it does not by itself limit DOM nodes, so a long session can still produce a huge DOM. Virtual scrolling limits DOM nodes but needs item heights; with variable-height cards you need a measuring virtualiser or a cap-and-trim approach, and you lose browser find-in-page and complicate accessibility. In practice: infinite scroll first, measure, and add windowing if profiling shows the DOM is the bottleneck.`},{question:`How do you prevent the feed from jumping when new posts arrive?`,answer:`Never insert content above what the user is reading. Buffer incoming posts (from SSE hints or a background refresh) in a pendingNew list and show a 'N new posts' pill. When the user clicks it, prepend the buffered posts and scroll to the top. If the user is already at the very top and has not interacted, auto-inserting can be acceptable. If you must insert while the user is mid-feed (for example a self-post), use scroll anchoring: measure the scrollHeight difference after render and adjust scrollTop, or rely on the browser's CSS overflow-anchor where supported while verifying behaviour. Also prevent layout shift from images by reserving their dimensions. These are UX and rendering decisions; the transport does not matter.`},{question:`How does an optimistic like work, and what can go wrong?`,answer:`On tap, store the previous state, flip likedByMe, adjust the count and render immediately; then call an idempotent endpoint (PUT to like, DELETE to unlike) so retries are safe. On success, optionally reconcile with the server's canonical count (other users may have liked meanwhile). On failure, roll back to the stored previous state and show an error. Problems: rapid taps create races where responses arrive out of order; solve by tracking the desired final state per post and sending only the latest (switchMap per post or a small queue), ignoring stale responses. Another issue is showing counts that diverge from the server; since likes are not critical, eventual convergence on the next refresh or SSE update is acceptable. Do not use optimistic updates for irreversible or high-stakes actions.`},{question:`How would you cache the timeline API?`,answer:`Layer by sensitivity and volatility. The personalised home timeline response is private: Cache-Control: private, no-cache with an ETag lets the browser revalidate cheaply (304), or a very short max-age such as 10-30 seconds with stale-while-revalidate if slight staleness is acceptable. In the app, the store is the primary cache: keep ids, cursor and scroll position so back navigation is instant, and refresh in the background. [[BE]]Public content (a public post, a profile header, media) can be cached at the CDN with s-maxage and stale-while-revalidate and purged on edit/delete.[[/BE]] A service worker can add offline read via stale-while-revalidate or network-first with timeout for the timeline endpoint, with eviction limits and clearing on logout. [[BE]]Redis is used by the backend to hold hot timelines and counters; it is not reachable from the browser. Invalidation: time-based for timelines, event-based (SSE hint) for new posts, and purge for deleted public posts.[[/BE]]`},{question:`How do you render a feed with 10,000 posts without freezing the page?`,answer:`Combine strategies. Data: cursor pagination so you never download 10,000 at once. Rendering: lightweight OnPush cards, @for with track by id, no heavy work in templates, lazy-loaded images with reserved dimensions, and @defer for heavy embeds. DOM bounds: window the list so off-screen cards are unmounted while spacers keep their measured heights; CSS content-visibility: auto with contain-intrinsic-size is a cheaper first step that lets the browser skip rendering off-screen cards (verify support and behaviour such as find-in-page). Memory: keep entity maps compact, drop old pages beyond a cap, revoke object URLs. Measure with Chrome DevTools (Performance, Memory) and track INP. I would mention that virtualisation has accessibility and find-in-page costs, so use it when profiling shows the DOM is the bottleneck.`},{question:`How do you ensure the same post stays consistent across the timeline, profile and thread?`,answer:`Normalise: store posts by id in a single entity map and have each list hold ids only. Any mutation (like, delete, edit, count update from SSE) updates one entity, and every view that renders that id updates through signals. Server responses are merged with upsert semantics; for conflicts between a stale response and a newer optimistic update, keep a per-entity version or 'updatedAt' and ignore older data. Deletion removes the id from lists and either deletes or tombstones the entity. Relationships (author, quoted post) are ids resolved with computed signals, with fallbacks when the related entity is not yet loaded. NgRx SignalStore withEntities or NgRx Entity provide the adapter operations; plain services can do it as well. The benefit is correctness without manually patching every nested copy.`},{question:`What is your SEO and first-load strategy for public posts?`,answer:`Use Angular SSR (with hydration) for public routes so the HTML includes the post content and meta tags (title, description, Open Graph and Twitter card tags) that crawlers and link-preview bots read without executing JavaScript. Transfer server-fetched data to the client so it does not refetch. Cache public SSR output at the CDN with a short s-maxage and stale-while-revalidate, and invalidate on edit/delete. Optimise LCP: prioritise the first image (NgOptimizedImage with priority), inline critical CSS, lazy load routes, defer non-critical widgets with @defer, and keep JavaScript small. The authenticated home timeline is personalised, so render a shell/skeleton and hydrate it, or render client-side after auth; it does not need SEO. Measure with Lighthouse in the lab and real-user monitoring of LCP, INP and CLS. State clearly that SSR adds server cost and complexity, so use it where SEO or first paint justifies it.`},{question:`How would you build search typeahead and avoid stale results?`,answer:`Convert the input to a signal or Observable; apply debounceTime (about 250-300 ms), trim and distinctUntilChanged, skip very short queries, and use switchMap to call the API so that a new keystroke cancels the previous HTTP request (unsubscribing aborts it). switchMap also guarantees a slower earlier response cannot overwrite a later one, because its subscription is gone. Handle errors inside the inner observable with catchError so one failure does not kill the stream. Cache recent queries in memory (Map with TTL) to avoid repeat requests; keep results accessible with a combobox pattern (role=combobox, aria-activedescendant, aria-live status for result counts). [[BE]]The server should rate limit and may support prefix indexes; Redis may back popular suggestion caches, invisible to Angular.[[/BE]]`},{question:`How would you handle offline reading and queued interactions?`,answer:`Offline reading: persist the latest timeline ids and posts (and key media through the service worker's Cache API) so the app can render stale content with an 'offline' banner. Use stale-while-revalidate semantics when back online. Queued interactions: likes, bookmarks and drafts can be stored in an IndexedDB outbox with idempotency keys and replayed on reconnect; for posts, show them as pending and retry. Do not allow actions that need server validation in real time (like following a protected account) without clear messaging. On reconnect, flush the outbox and refresh the timeline head. Clear stored data on logout to protect privacy on shared devices. Remember that navigator.onLine only means a network interface exists, so verify with an actual request.`}]},{id:`sd-5`,sourceId:`FSD-05`,title:`Movie Ticket Booking with Live Seat Availability (BookMyShow)`,difficulty:`advanced`,chapter:`# Movie Ticket Booking with Live Seat Availability (BookMyShow)

*Advanced \xB7 FSD-05*

## The problem
Design the frontend of a ticket booking platform: browse movies and showtimes by city and cinema, open a seat map for a show, select seats, hold them while paying, and complete payment. Thousands of users may look at the same popular show at the same time (a blockbuster opening), so seat availability changes constantly, and two people will click the same seat. The frontend must present a live, trustworthy seat map, make the temporary reservation (hold) feel clear with a countdown, handle conflicts gracefully, and survive payment redirects, page refreshes and flaky networks. Crucially, the frontend cannot guarantee anything about seat ownership, payment success or authorisation; the backend is the authority, and the UI must be designed around that fact.

## What the frontend must deliver

### Users
- Casual browsers checking showtimes
- Buyers selecting seats under time pressure
- Users on mobile with unstable connections
- Cinema admins (out of scope here)

### Core capabilities
- City/cinema/movie browsing with filters and search
- Showtime listing per cinema and date
- Interactive seat map with categories, prices and accessibility seats
- Seat selection (limit per booking), price summary
- Temporary seat hold with expiry countdown
- Payment (cards, wallets, UPI/net banking depending on region) with redirects/3-D Secure
- Booking confirmation, e-ticket, QR code
- Live seat availability updates while viewing the map
- Queue/waiting room for very high demand events
- Cancellation or timeout releasing seats

### Quality goals
- Seat state must be accurate within a second or two; never allow double booking (backend guarantee)
- Seat map renders quickly even for large auditoriums (hundreds of seats)
- Handle bursts at on-sale time
- Clear error states for conflicts, timeouts and payment failures
- Mobile-first, touch friendly, zoomable seat map
- Accessibility: keyboard and screen reader operation of the seat map
- Security and PCI scope minimisation: card data should never touch the app

### Scale and performance assumptions
- Catalogue pages (movies, cinemas, showtimes) are highly cacheable and can be served via CDN
- Seat availability is highly volatile and per-show; it should not be cached in shared caches
- Seat map payload for one show is a compact structure (a few KB to tens of KB), with layout static and availability dynamic (send separately)
- Real-time updates: many viewers per show, small deltas; coalesce updates

## The shape of the solution
Separate static from dynamic data. The catalogue (movies, cinemas, show schedule) and the seat layout geometry (rows, seats, categories, coordinates) change rarely and are cacheable at the CDN and browser. Seat availability (available, held, booked) is dynamic and fetched fresh, then kept current via a live channel. The booking flow is a small state machine: browsing, seats selected (local only), hold requested, hold active (server-confirmed with expiry time), payment pending, confirmed, expired, failed. Only the transitions confirmed by the backend are authoritative. The Angular app is organised into lazy-loaded feature areas (catalogue, show/seat-map, checkout) with a BookingFacade orchestrating the flow and a SeatMapStore holding layout plus availability as signals.

## Organising the Angular application
- routes: 'movies' (lazy), 'movies/:id' (lazy), 'shows/:showId/seats' (lazy), 'checkout/:bookingId' (lazy), 'booking/:bookingId/confirmation'
- features/catalogue: MovieListComponent, MovieDetailComponent, ShowtimeListComponent (CDN-cacheable data)
- features/seats: SeatMapComponent (SVG or canvas), SeatComponent, LegendComponent, PriceSummaryComponent, HoldTimerComponent
- features/checkout: PaymentComponent (hosted payment fields or redirect), ConfirmationComponent
- core/booking: BookingFacade, BookingApiService, BookingStateMachine
- core/realtime: SeatEventsService (SSE or WebSocket)
- core/time: ServerClockService (offset between server and client time)

## Components and their responsibilities

### SeatMapComponent
Renders seats from layout plus availability; handles selection, hover/focus, pinch-zoom and pan; emits selection intents; never decides availability.

### SeatComponent
A single seat with state (available, selected, held-by-others, booked, accessible) and accessible name (for example 'Row F seat 12, available, price 250').

### HoldTimerComponent
Shows remaining time derived from the server's holdExpiresAt and a server/client clock offset; on expiry, informs the facade.

### PriceSummaryComponent
Displays price computed by the server (client estimate is advisory).

### PaymentComponent
Embeds the payment provider's hosted fields or redirects to its page; does not handle raw card data.

## Services and boundaries
- BookingFacade: selectSeat, deselectSeat, requestHold, startPayment, release; signals: selection, holdState, remainingSeconds, error.
- BookingApiService: GET /shows/:id/layout, GET /shows/:id/availability, POST /shows/:id/holds, POST /bookings/:id/payment-intents, GET /bookings/:id.
- SeatEventsService: live seat deltas.
- ServerClockService: calibrates server time offset using the Date header or a time field in API responses.
- PaymentService: integrates with the payment provider's SDK.

## Choosing where state lives
Layout is immutable per show (cacheable). Availability is a map seatId -> status plus a version number, updated by snapshots (REST) and deltas (live channel). Selection is local UI state (a signal Set of seat ids) until the hold succeeds. Hold state is server-defined {holdId, seatIds, expiresAt}. SignalStore or a signal-based service is a good fit; NgRx Store is optional if the application already uses it for global concerns (user, city). RxJS handles the live stream (buffering deltas with bufferTime to coalesce redraws), retry/backoff and polling fallback. Signals do not provide cross-user synchronisation; the server's atomic hold operation and the live channel do.

## Communicating with the application
REST for catalogue (CDN cacheable GETs), seat layout (cacheable, versioned), availability snapshot (no-store or very short TTL), hold creation (POST with idempotency key), payment intent creation, booking status. Live channel: SSE is enough because clients only read seat deltas (holds are created through REST); WebSockets are equally valid if the product has other bidirectional needs. [[BE]]All write operations are validated on the server; the client's view of seat status is advisory. Payment confirmation arrives at the backend by webhook from the payment provider; the frontend learns the outcome by polling or subscribing to the booking status from the backend.[[/BE]]

## Real-time behaviour
Subscribe to /shows/:id/events. Each event carries version (monotonic per show) and a delta: {seatId, status}. The client applies deltas whose version is newer than its snapshot version; if it detects a version gap, it refetches the snapshot. Deltas are buffered and applied in batches (for example every 250 ms) to avoid redrawing the SVG hundreds of times per second during a rush. On reconnect, refetch the snapshot to guarantee correctness and then resume deltas.

## Browser capabilities used
- EventSource or WebSocket
- SVG (seat map) or Canvas
- Pointer Events and touch gestures (pinch zoom, pan)
- Page Visibility API (pause live updates, re-sync on return)
- sessionStorage (resume checkout within a tab; store booking id, not sensitive data)
- BroadcastChannel (prevent two tabs from holding conflicting seats)
- Payment Request API (optional) and provider SDKs
- setInterval/requestAnimationFrame for the timer (derived from timestamps, not decremented)
- Service Worker (cache static catalogue assets)

## The browser's responsibility\u2014and where it stops

The Angular application is responsible for:
- Display layout and best-known availability
- Collect the user's seat choices and show price estimates
- Request holds and show their expiry; handle conflict responses
- Display payment UI via provider components; show status from the server
- Never claim a seat is booked or paid until the server says so

[[BE]]The backend remains authoritative for identity, permissions, persistence, shared ordering/consistency, and business rules.[[/BE]] The browser can provide immediate feedback and hide unavailable actions, but it must treat server responses as authoritative and recover gracefully when a request is rejected.

## A user journey, step by step

### 1. Browse catalogue (cacheable)
The user picks a city and movie. GET /cities/:id/shows returns showtimes; these responses are CDN-cacheable (Cache-Control: public, s-maxage=60, stale-while-revalidate) because slight staleness is harmless. Static assets are immutable.

### 2. Open seat map
The app loads the immutable layout (cached, versioned by layoutVersion) and fetches a fresh availability snapshot {version, seats: {id: status}}. The map renders by combining both.

### 3. Subscribe to live updates
SeatEventsService opens SSE for the show. Deltas arrive with versions; the store applies those newer than the snapshot version and batches redraws.

### 4. User selects seats (local)
Clicking a seat only changes local selection; no server contact yet. The UI limits selection (for example 10 seats), checks adjacency rules if the product has them, and shows an estimated total. Selecting a seat that was just reported unavailable is blocked locally, but the real check happens on the server.

### 5. Request hold
On 'Proceed', the facade POSTs /shows/:id/holds {seatIds, idempotencyKey}. The backend attempts to atomically hold all requested seats. If every seat is available it responds 201 {holdId, expiresAt, price}; otherwise 409 {unavailableSeatIds}.

### 6. Handle the outcome
On 201 the state machine moves to 'held'; the timer starts from expiresAt (server time). On 409 the UI marks the conflicting seats as taken, removes them from the selection, explains what happened and lets the user choose again. No client-side retry loop: conflicts are expected, not errors.

### 7. Countdown
The timer computes remaining = expiresAt - serverNow, where serverNow = Date.now() + clockOffset, recalculated each tick; it is not decremented blindly, so tab throttling or sleep does not drift. On reaching zero the UI moves to 'expired' and tells the user, but the real release is performed by the server's TTL; the server rejects payment for an expired hold.

### 8. Payment
The frontend asks the backend to create a payment intent for the hold. The user pays via the provider's hosted fields or redirect (3-D Secure may redirect away and back). The browser return URL only means 'user came back'. [[BE]]The backend receives the provider's webhook, verifies the signature, marks the booking confirmed, and idempotently issues the tickets.[[/BE]]

### 9. Confirmation
After returning, the app polls GET /bookings/:id (or listens to a booking events stream) until status is confirmed, failed or expired. Only then does it show the ticket. [[BE]]If the webhook is delayed, the UI shows 'Confirming your payment' and does not allow paying again for the same hold.[[/BE]]

### 10. Release
If the user leaves or cancels, DELETE /holds/:id releases seats immediately; otherwise TTL does it. Live deltas inform other viewers that the seats are available again.

## Angular implementation approach
Model the booking flow as an explicit state machine (a discriminated union) so impossible states are unrepresentable. Keep the countdown derived from timestamps. Use SSE for seat deltas with buffering. Treat 409 responses as normal control flow. [[BE]]Use idempotency keys on POST hold and payment-intent creation so retries after network errors do not create duplicate holds or charges (the server must honour them).[[/BE]]

## Concepts worth understanding

### Temporary seat holds (reservations with TTL) and why the backend must own them

**What it is.** [[BE]]A hold is a short-lived server-side reservation of specific seats for one user, released automatically after a timeout unless converted into a booking.[[/BE]]

**Why it matters.** Without holds, users would pick seats, spend minutes entering payment details, then find them taken. Without server ownership, two clients could both believe they own a seat.

**How it works.** [[BE]]The client asks the backend to hold seats; the backend performs an atomic check-and-set (for example Redis SET NX EX per seat, executed in a Lua script or transaction for multiple seats; or a database row lock/transaction) and returns an expiry.[[/BE]] If any seat is unavailable, nothing is held (all-or-nothing) and the client receives 409 with the conflicting seats. [[BE]]The booking is created only after verified payment, and a database uniqueness constraint on (show, seat) is the final guard against double booking.[[/BE]] Expiry is enforced by the server; the frontend countdown is a display. The frontend cannot guarantee seat reservations because it cannot enforce atomicity or trusted time.

**Why this design uses it.** Any scarce-inventory checkout: tickets, flights, limited drops.

**When it may be the wrong choice.** Do not implement holds in the browser (localStorage, memory); users can bypass or race them.

**Angular connection.** BookingFacade.requestHold handles 201 and 409; the UI treats conflict as a normal path.

**Trade-offs.**
- Holds reduce availability for others; TTL balances fairness and abandonment

### Live seat availability: SSE versus WebSockets versus polling

**What it is.** Mechanisms for the server to inform clients of seat changes.

**Why it matters.** The seat map must reflect other users' holds and bookings quickly to reduce conflicts.

**How it works.** SSE: one-way, HTTP-based, auto-reconnect, Last-Event-ID; fits because clients only receive deltas and send holds through REST. WebSockets: bidirectional; would be reasonable if the same channel carried other interactions. Short polling every 2-5 seconds: simple and cache-friendly at the backend but higher load and latency at scale; long polling is a fallback. [[BE]]Regardless of transport, use versions so the client can detect gaps and resync by snapshot; coalesce deltas (server-side and client-side) during rushes.[[/BE]] The live view is advisory: the hold request is the real arbiter. Under extreme demand, push only aggregate availability and let the user attempt holds.

**Why this design uses it.** Popular shows with many concurrent viewers.

**When it may be the wrong choice.** For low-traffic shows, a snapshot on open and a refresh before holding may be enough.

**Angular connection.** SeatMapStore.listen: EventSource inside an Observable, bufferTime(250), version checks, retry with backoff.

**Trade-offs.**
- Fan-out cost grows with viewers per show; coalescing and sampling are essential

### Caching strategy: static catalogue versus dynamic seat state

**What it is.** Applying different cache policies to data of different volatility.

**Why it matters.** Caching seat availability can cause users to select seats that are taken; not caching the catalogue wastes capacity on traffic spikes.

**How it works.** Catalogue and layout: Cache-Control: public with s-maxage (CDN) and max-age (browser), stale-while-revalidate, and versioned URLs for layouts (layoutVersion in the URL makes caching safe and invalidation trivial). Availability: Cache-Control: no-store (or at most a second or two with explicit consideration) because it is shared, volatile data. Booking/hold/payment responses: no-store and private. [[BE]]Browser caching is per user; the CDN is a shared edge cache controlled by headers and CDN rules; Redis is the backend's fast store for holds and hot counters.[[/BE]] Service worker: cache static assets, never cache availability or booking calls. Stale data is expected in the UI, so the hold call must re-check authoritatively.

**Why this design uses it.** Every high-traffic read-heavy site with a hot dynamic core.

**When it may be the wrong choice.** Do not put availability behind a CDN cache; do not cache POST responses.

**Angular connection.** Angular service worker ngsw-config: assetGroups for the app; dataGroups with freshness only for the catalogue endpoints, nothing for holds and availability.

**Trade-offs.**
- Aggressive caching reduces load but increases staleness risk

### Payment flow, webhooks and idempotency

**What it is.** [[BE]]The payment provider processes the payment; the backend learns the result through a signed webhook and/or by querying the provider; the frontend only displays status.[[/BE]]

**Why it matters.** Browser redirects can be abandoned, replayed or forged; payments can succeed after the user closes the tab; retries can double-charge.

**How it works.** The backend creates a payment intent bound to the hold and returns a client token. The user pays through the provider's hosted fields or redirect (card data never touches your code, reducing PCI scope). [[BE]]After payment, the provider POSTs a webhook to the backend; the backend verifies the signature, deduplicates by event id, checks the hold, and finalises the booking in a transaction.[[/BE]] The frontend polls or subscribes to the booking status; the return URL is never proof of payment. Idempotency keys on hold creation and payment-intent creation prevent duplicate effects on retries. If a payment succeeds after the hold expired, the backend must refund or reassign according to policy.

**Why this design uses it.** Any checkout.

**When it may be the wrong choice.** Never confirm a booking from client-side success callbacks alone.

**Angular connection.** PaymentComponent loads the provider SDK lazily (dynamic import or script loader), shows loading/error states, then the facade polls GET /bookings/:id with backoff until a terminal state.

**Trade-offs.**
- Asynchronous confirmation needs a 'confirming' UI state

### Countdown timers and clock skew

**What it is.** A visible timer showing how long the hold remains valid.

**Why it matters.** Device clocks can be wrong; background tabs throttle timers; simply decrementing a counter drifts.

**How it works.** The server returns expiresAt (epoch). The client estimates a clock offset from server time (a timestamp in responses or the Date header) and computes remaining = expiresAt - (Date.now() + offset) on every tick. Use setInterval for display only; compute from timestamps, so throttling does not matter. When the timer reaches zero, show expiry but let the server decide: a late payment attempt will be rejected. Consider a small safety margin (disable payment in the last few seconds). Re-sync on visibilitychange.

**Why this design uses it.** Any time-limited reservation.

**Angular connection.** ServerClockService and BookingFacade.startTimer.

**Trade-offs.**
- Slight inaccuracy remains; the server is final

### Virtual waiting room and rate control for surges

**What it is.** A queue that admits a limited number of users to the booking flow at a time.

**Why it matters.** On-sale moments produce traffic spikes that can overwhelm the seat service and unfairly favour bots.

**How it works.** The backend (or edge) assigns users a queue position and token; the frontend shows position/ETA and polls or listens for admission (SSE), then receives an admission token required by booking APIs. Retry-After headers and 429 responses guide the client; exponential backoff with jitter prevents stampedes. [[BE]]This is primarily backend/edge infrastructure; the frontend implements a clear waiting UI and respects server pacing.[[/BE]]

**Why this design uses it.** Extremely high-demand events.

**When it may be the wrong choice.** Normal traffic.

**Angular connection.** QueueComponent subscribes to an admission stream; interceptors handle 429 and Retry-After.

**Trade-offs.**
- Fairness and UX versus complexity

## Performance
- Split the immutable layout from volatile availability so the heavy payload is cached and only a small map of statuses is refreshed.
- Use SVG with signals and OnPush for hundreds of seats; for very large venues (thousands of seats) consider canvas with a hit-test layer and a parallel accessible description.
- Batch live deltas (bufferTime) so the map updates a few times per second, not per event.
- Lazy load the checkout and the payment SDK only when needed; prefetch on hover of the Proceed button.
- Catalogue pages: SSR or prerendering plus CDN caching for SEO and speed; images through NgOptimizedImage with explicit sizes.
- Pinch-zoom with CSS transforms (GPU composited) rather than re-rendering seats; throttle pointer events.
- Avoid layout thrash in the seat map by animating transforms and opacity only.

## Reliability and failure handling
- 409 conflicts are normal: clear explanation, selection pruned, quick re-selection; never loop-retry automatically.
- [[BE]]Idempotency keys on hold and payment-intent creation so network retries do not duplicate effects; the backend must enforce them.[[/BE]]
- Resync availability by snapshot after reconnect or version gap; show a 'reconnecting' badge so users know the map may be stale.
- Expiry handling: if the hold expires, move to 'expired', release local selection, and refresh availability; if payment is in progress, query booking status before telling the user it failed (a payment may have succeeded).
- Payment return flow: on returning from a redirect, restore context using the booking id (URL or sessionStorage) and poll status with backoff; time out with guidance ('check your email/My bookings').
- Double-submit protection on Proceed and Pay buttons (disabled while holding, exhaustMap).
- Multiple tabs: warn or coordinate via BroadcastChannel if the same hold is open in another tab.
- Graceful degradation to polling if SSE is blocked.

## Security
- The frontend must not be trusted for price, seat availability, hold ownership or payment status; the backend validates everything, including that the holdId belongs to the authenticated user.
- Use hosted payment fields or redirects so card numbers never enter your DOM or code; set a strict CSP and use Subresource Integrity where applicable for third-party scripts; restrict payment SDK origins.
- CSRF: if using cookie sessions, enable XSRF protection (Angular HttpClient supports the double-submit pattern for same-origin) or use bearer tokens; SameSite cookies.
- [[BE]]Bot and scalper protection: rate limiting, CAPTCHA/attestation at hold time, per-account seat limits (server-side).[[/BE]]
- Do not put sensitive details (email, booking contents) in URLs; use opaque booking ids and authorise on every read.
- E-tickets and QR codes: signed, single-use tokens verified at entry by the backend; do not rely on the QR image alone.
- Clear sensitive state on logout; avoid caching booking pages in shared caches (Cache-Control: private/no-store).

## Accessibility
- Seat map must be keyboard operable with arrow-key navigation and Space/Enter selection; each seat exposes row, number, category, price and status in its accessible name.
- Do not rely on colour alone to show seat states; use patterns/icons and a legend; maintain contrast.
- Announce conflicts and hold expiry through aria-live regions (assertive for expiry warnings, polite for availability changes).
- Provide a list-based alternative for choosing seats (for example 'best available N seats in category X').`,reviewQuestions:[{question:`Two users click the same seat at the same instant. What happens, and where is it prevented?`,answer:`It is prevented on the backend, not in the browser. Both clients may show the seat as available and both users may select it locally; that is fine because selection is only local intent. When each user proceeds, their client POSTs a hold request. [[BE]]The backend executes an atomic all-or-nothing hold (for example a Redis Lua script using SET NX EX for each seat, or a database transaction with row locks).[[/BE]] Exactly one request wins and receives 201 with an expiry; the other receives 409 with the conflicting seat ids. The losing client removes those seats from the selection, marks them unavailable, and presents a friendly message. Live updates then broadcast the seat's new 'held' state to everyone viewing the show. [[BE]]The final protection against double booking is a database uniqueness constraint on (showId, seatId) when the booking is written, so even if a cache or hold store misbehaved, the database would refuse a duplicate.[[/BE]] The key interview point: the frontend cannot guarantee seat reservation because it cannot enforce atomicity across users.`},{question:`Why SSE (or WebSockets) rather than polling for seat availability? Which would you pick?`,answer:`[[BE]]Polling every few seconds works at small scale but multiplies request load with viewers (each viewer repeats headers, auth and database/cache reads) and still shows data up to one interval stale, which is a long time during a rush.[[/BE]] A push channel delivers each change once to each subscriber. I would pick SSE because the flow is one-directional: the client only receives seat deltas, while actions (hold, pay) are ordinary REST requests with proper status codes and idempotency. SSE provides auto-reconnect and event ids for resume. WebSockets would be a good choice if the same channel carried other bidirectional features, or if the infrastructure favours it. Whatever the transport, include a version in each delta so the client can detect gaps and refetch a snapshot, batch updates on both server and client, and treat the live view as advisory because the hold request decides. If push is blocked by proxies, degrade to short polling.`},{question:`How do you implement the hold countdown reliably?`,answer:`The server decides the expiry and returns expiresAt (an absolute timestamp). The client never simply decrements a counter, because setInterval is throttled in background tabs and device clocks can be wrong. Instead, it computes remaining time as expiresAt minus an estimate of the server's current time (Date.now() plus a measured offset, calibrated from a server timestamp or the Date header). The tick only drives rendering; the remaining time is recomputed from timestamps each time, so even if the tab sleeps the next tick shows the correct value. Recompute on visibilitychange. At zero, the UI moves to 'expired' and tells the user, but the real release is the server's TTL, and any payment attempt after expiry is rejected by the server. I would disable the Pay button a few seconds before expiry to avoid payments racing the TTL. The timer is therefore a UX element, not a security mechanism.`},{question:`How do you handle the payment redirect and confirmation?`,answer:`Treat the browser as untrusted for payment results. The backend creates a payment intent tied to the hold; the user completes payment via hosted fields or a redirect (possibly with 3-D Secure). The return URL brings the user back to the app with the booking id, but arriving there proves nothing. [[BE]]The payment provider calls a webhook on the backend, which verifies the signature, deduplicates events, confirms that the hold is still valid, and writes the booking transactionally.[[/BE]] The frontend, after returning, shows 'Confirming your payment' and polls GET /bookings/:id (with backoff and a timeout) or listens on a booking status stream until the status becomes confirmed, failed or expired. If the user refreshes or closes the tab, the booking id (in the URL or sessionStorage) lets the app resume. [[BE]]Idempotency keys prevent double charges on retries; if payment succeeded after the hold expired, the backend refunds or reassigns per policy. Webhooks are server-to-server; the Angular app cannot receive them.[[/BE]]`},{question:`What can and can't you cache here? How do CDN, browser cache and Redis fit in?`,answer:`Cache the catalogue (movies, cinemas, showtimes) and seat layouts: Cache-Control: public with s-maxage and stale-while-revalidate at the CDN, and versioned URLs for layouts so invalidation is just a new version. Do not cache seat availability in shared caches; use no-store, and let the live channel keep clients fresh. Holds, bookings and payments are private and no-store. [[BE]]The browser cache is per user and per device and obeys the same headers; the CDN is a shared edge cache between users and the origin; Redis is a backend in-memory store that the API uses for holds with TTL, rate limits, queue state and hot caches. Angular never talks to Redis.[[/BE]] A service worker can cache static assets; it must not cache availability or booking calls. In summary: cache by volatility and sensitivity, and make the final check authoritative on the server.`},{question:`How would you render and optimise a seat map with 5,000 seats?`,answer:`For hundreds of seats SVG with signals and OnPush is fine, with each seat a lightweight element and attribute bindings that change only when its status changes. At thousands of seats, DOM size and style recalculation become costly: switch to canvas rendering (draw all seats in one pass, with a spatial index or grid lookup to hit-test pointer events) or render in tiers (sections first, seats when zoomed in). Use CSS transforms for pan/zoom so the GPU composites; throttle pointer events; batch live updates (250 ms) and redraw only dirty regions. Keep the layout immutable and cacheable and send availability as a compact bitmap or id-status map. Maintain accessibility: canvas needs a parallel accessible interface (list of sections and 'best available' selection, keyboard navigation with an accessible description of the focused seat). Measure first; premature canvas adoption sacrifices accessibility.`},{question:`How do you prevent stale availability from misleading users?`,answer:`Accept that the client's view is always slightly stale and design around it. Fetch a fresh snapshot (no-store) when the map opens and re-sync after reconnects and visibility changes; subscribe to versioned deltas; show connection status; and, most importantly, make the hold request authoritative so a stale click results in a clear 409, not a double booking. Reduce user-visible surprise by marking recently-taken seats with a short animation and by re-validating selected seats immediately before hold. Avoid caching availability in browser, service worker or CDN. Provide a manual refresh action. Sequence numbers allow dropping duplicated or out-of-order deltas.`},{question:`How would you handle a flash-sale-like surge on opening day?`,answer:`Combine backend and frontend measures. [[BE]]Backend/edge: a waiting room admits users gradually, rate limits per IP/account, caches the catalogue on the CDN, coalesces seat events, and scales the hold service (sharding by show).[[/BE]] Frontend: serve a static, cached app shell; lazy load; show queue position with polling or SSE; honour 429 and Retry-After with exponential backoff and jitter (never tight retry loops); coalesce live updates and reduce their frequency under load (server may send aggregate availability); disable Proceed while a hold request is pending; keep requests idempotent. Provide clear messaging when the show sells out. [[BE]]Pre-scale and load test the hold path, because it is the contention point.[[/BE]] In the interview, emphasise that the frontend's job is to avoid amplifying load (no polling storms, no retry storms) and to communicate state clearly.`},{question:`How do you design for accessibility in a seat map?`,answer:`Use semantic, focusable elements and the ARIA patterns that match the behaviour: seats as checkboxes (role=checkbox with aria-checked) or as a grid (arrow-key navigation) with accessible names including row, seat number, category, price and state. Do not convey status by colour only; add icons or patterns and a legend. Provide keyboard shortcuts and visible focus styles. Announce critical changes (conflict, hold expiry) using aria-live, with assertive only for urgent ones. Offer an alternative non-visual path: choose a section and number of seats, and let the system propose the best available. For canvas-based maps maintain a hidden but accessible DOM representation for the focused seat and list. Respect prefers-reduced-motion for animations and ensure touch targets meet size guidelines.`},{question:`What would you use: signals, RxJS or NgRx for this app?`,answer:`Signals for the seat selection, derived price estimate, hold remaining time display and the seat statuses read by the map (a signal of the status record makes the template reactive without manual subscriptions). RxJS for time- and stream-based work: SSE with buffering (bufferTime), retries with backoff, polling the booking status, debouncing and cancellation. A small signal-based store (SignalStore or a service) for the show page is sufficient; NgRx Store is justified only if the larger application already uses it or needs action-level auditing across many features (user session, cart, notifications). The critical consistency in this system is enforced by the backend's atomic hold and unique constraints, not by the state library, and signals do not solve distributed state synchronisation.`}]},{id:`sd-6`,sourceId:`FSD-06`,title:`Music Streaming Frontend (Spotify)`,difficulty:`advanced`,chapter:`# Music Streaming Frontend (Spotify)

*Advanced \xB7 FSD-06*

## The problem
Design the web player of a music streaming service: search and browse catalogues, playlists and albums, a persistent player that keeps playing while the user navigates, queue management, gapless-ish transitions, playback state shared across the user's devices, lyrics, and optionally offline downloads. Users are listeners who keep the tab open for hours, often on mobile networks. Frontend challenges: audio playback pipeline and its browser policies, a player that survives route changes, buffering and prefetching, adaptive streaming and DRM (which are heavily constrained by licensing and browser support), large virtualised lists (playlists with thousands of tracks), search typeahead without stale results, and keeping several devices and tabs consistent about what is playing.

## What the frontend must deliver

### Users
- Listeners browsing and playing music
- Users switching between devices (phone, desktop, speaker)
- Premium users with offline downloads
- Users on poor networks or with data caps

### Core capabilities
- Search with typeahead (tracks, artists, albums, playlists)
- Browse home, playlists, albums, artist pages
- Play, pause, seek, next/previous, shuffle, repeat, volume
- Queue (play next, add to queue, reorder)
- Persistent mini player across navigation
- Lock-screen and hardware media key controls
- Cross-device playback control (Connect-style) and resume position
- Offline downloads (premium) with licence handling
- Lyrics synchronised to playback position
- Likes/library management with optimistic updates

### Quality goals
- Start playback fast (low time-to-first-audio) and avoid stalls
- Seamless navigation without interrupting audio
- Respect browser autoplay policies
- Low CPU/battery usage during long sessions
- Efficient network use: prefetch next track, adaptive bitrate
- Content protection per licensing (DRM) without breaking accessibility
- Accessible player controls and keyboard shortcuts

### Scale and performance assumptions
- Catalogue lists can contain thousands of items: virtualise
- Audio segments are served from a CDN; origin must not serve media directly
- Playback position updates are frequent but local; server sync should be throttled (for example every few seconds or on state change)
- Search must respond within a few hundred milliseconds perceived

## The shape of the solution
The app has two parts that must not be coupled to routing: the application shell with routed feature pages, and a long-lived PlayerService that owns the audio pipeline and playback state. The player UI (mini player and full-screen player) is rendered outside the router outlet so navigation never unmounts it. PlayerService wraps an HTMLAudioElement (progressive playback of files, or adaptive streaming through Media Source Extensions via a library such as hls.js or dash.js, or Safari's native HLS), manages the queue, prefetches the next track, integrates with the Media Session API, and reports state to the backend. Cross-device playback is coordinated by the server (the single source of truth for 'which device is active and what is playing'), delivered over a WebSocket.

## Organising the Angular application
- app.component: shell with <router-outlet> and a persistent <app-player-bar> outside it
- features/home, search, library, playlist/:id, album/:id, artist/:id (lazy standalone routes)
- features/player: PlayerBarComponent, NowPlayingComponent (lazy full-screen), QueueComponent, LyricsComponent
- core/player: PlayerService (audio engine), QueueStore, MediaSessionService, PrefetchService
- core/devices: DeviceSyncService (WebSocket), PlaybackReporter
- core/api: CatalogApiService, SearchApiService, LibraryApiService
- core/offline: DownloadService (Cache API / IndexedDB), LicenseService (EME) if offline playback is supported

## Components and their responsibilities

### PlayerBarComponent
Persistent controls bound to PlayerService signals (isPlaying, position, duration, current track); uses OnPush.

### TrackListComponent
Virtualised list (CDK virtual scroll with fixed row height) used by playlists/albums/search results; emits play intents.

### SearchBoxComponent
Debounced input driving a typeahead stream with cancellation.

### QueueComponent
Drag and drop reorder (CDK DragDrop) and removal.

### LyricsComponent
Highlights the current line based on the player position signal.

## Services and boundaries
- PlayerFacade (or PlayerService): play(trackOrContext), pause(), seek(), next(), previous(), setVolume(); signals for state.
- QueueStore: ordered list of track ids, current index, shuffle order, repeat mode.
- CatalogApiService: HttpClient wrappers; responses cached by HTTP headers and an in-memory cache.
- DeviceSyncService: receives 'playback state' events and sends commands (transfer playback).
- MediaSessionService: updates navigator.mediaSession metadata and action handlers.
- DownloadService: stores encrypted media segments and metadata for offline.

## Choosing where state lives
Playback state is a classic case for a single in-memory service with signals: isPlaying, currentTrack, positionMs, duration, volume, buffered ranges, queue, repeat/shuffle. Position updates come from the audio element's timeupdate event (a few times per second) and should be a signal read only by components that display it (progress bar), so unrelated components do not re-render. Library and catalogue data are server state: use resources/HttpClient with caching. Cross-device state is server-authoritative: the active device reports playback, others display it; commands go to the server, which relays them. NgRx can be used for the library (liked songs, playlists as normalised entities) in a large app, but the audio engine should not be modelled as reducers; side effects like play() belong in a service. RxJS handles typeahead, WebSocket events and retry logic.

## Communicating with the application
REST (HttpClient) for catalogue, search, library and playback token/manifest retrieval; media is fetched by the audio element or the streaming library over HTTP(S) from a CDN, using range requests (progressive MP3/AAC) or segment requests (HLS/DASH). WebSocket for device state, commands and now-playing updates. [[BE]]Webhooks are not directly relevant to the client; billing or subscription changes from a payment provider reach the backend, which then updates entitlements; the app re-reads entitlements.[[/BE]]

## Real-time behaviour
One WebSocket per tab (or leader tab) carrying: playback state of the active device, device list, commands (play, pause, seek, transfer), and library change notifications. The server holds the authoritative state, so any device can render 'Now playing on Kitchen speaker'. The local device in control reports position at a throttled rate; other devices extrapolate position locally using the last reported timestamp and rate, correcting on updates.

## Browser capabilities used
- HTMLAudioElement / HTMLMediaElement
- Media Source Extensions (MSE) for adaptive streaming via libraries
- Encrypted Media Extensions (EME) for DRM (Widevine, FairPlay, PlayReady depending on browser)
- Web Audio API (visualiser, crossfade, gain)
- Media Session API (metadata, lock-screen controls, action handlers)
- Cache API and IndexedDB (offline downloads, metadata)
- Service Worker (intercept media requests, offline)
- BroadcastChannel and Web Locks (single active player across tabs)
- Page Visibility API
- Wake Lock API (optional for lyrics view)
- requestAnimationFrame (visualisers, smooth progress)

## The browser's responsibility\u2014and where it stops

The Angular application is responsible for:
- Decode and play audio; manage buffering and prefetching
- Render UI and manage the local queue
- Report playback progress; obey commands for the active device
- Handle autoplay restrictions (start after a user gesture)
- Store offline content per the licence rules

[[BE]]The backend remains authoritative for identity, permissions, persistence, shared ordering/consistency, and business rules.[[/BE]] The browser can provide immediate feedback and hide unavailable actions, but it must treat server responses as authoritative and recover gracefully when a request is rejected.

## A user journey, step by step

### 1. User clicks play on a track
The click is a user gesture, which satisfies browser autoplay policy for starting audio. The component calls playerFacade.play(context, trackId).

### 2. Resolve playback info
PlayerService requests playback info from the API (GET /tracks/:id/playback): a signed media URL or manifest URL, expiry, codec/bitrate options, and a DRM licence endpoint if protected. Entitlement checks happen on the server.

### 3. Create or reuse the audio pipeline
The service sets audio.src (progressive) or attaches the manifest through an MSE-based library. DRM content goes through EME. A single audio element is reused to avoid autoplay re-gating and to keep the session alive.

### 4. Buffering and playback
The browser requests ranges or segments from the CDN, buffers ahead and plays. waiting/stalled/canplay events drive a buffering indicator; progress and timeupdate drive buffered and position signals.

### 5. Prefetch the next track
When the current track is near the end (for example 20-30 seconds left), PrefetchService resolves the next track's playback info and primes it (preload via a second element or loading initial segments) so the transition is fast; true gapless playback needs careful pipeline design (second element, Web Audio scheduling or MSE appends) and codec/encoder support.

### 6. Media Session integration
On track change, MediaSessionService updates navigator.mediaSession.metadata (title, artist, artwork) and registers action handlers (play, pause, previoustrack, nexttrack, seekto) so lock-screen and hardware keys control the player.

### 7. Report state
PlaybackReporter throttles reports: on start, pause, seek, track end and periodically. The server updates the authoritative state, which other devices see through their sockets, and records plays for accounting.

### 8. Navigation
Routing between pages never touches PlayerService or the persistent player bar, so audio continues uninterrupted.

### 9. Cross-device transfer
The user selects another device; the app sends a transfer command to the server; the server tells the target device to start at the reported position and tells the current device to stop. The server's state is final, avoiding two devices playing at once.

### 10. Network failure
If the CDN request fails, the engine retries with backoff, may switch to a lower bitrate (adaptive logic in the streaming library), and shows a buffering/error state; token expiry triggers a refresh of the playback URL and resumes from the current position.

## Angular implementation approach
Keep the audio engine in a root-provided service that is not tied to any component. Use signals for state exposed to the UI and RxJS for event streams from the audio element. Create the audio element lazily in the browser only (SSR safety). Update high-frequency signals (position) sparingly and make only the progress component read them; do not bind the position into large trees. Use takeUntilDestroyed or DestroyRef for listeners in components; the root service lives for the app lifetime.

## Concepts worth understanding

### HTMLMediaElement, range requests and adaptive streaming (MSE, HLS, DASH)

**What it is.** HTMLAudioElement plays media from a URL. For adaptive streaming, content is split into short segments at multiple bitrates described by a manifest (HLS .m3u8 or MPEG-DASH .mpd); players fetch segments and feed them to the browser via Media Source Extensions, or Safari plays HLS natively.

**Why it matters.** A single large file cannot adapt to changing bandwidth and is awkward for seeking and DRM; adaptive streaming reduces stalls and startup time.

**How it works.** Progressive playback: the element issues HTTP range requests (206 Partial Content) so seeking fetches only what is needed. Adaptive: a library (hls.js, dash.js, Shaka Player) downloads the manifest, picks a rendition based on measured throughput and buffer, appends segments to a SourceBuffer via MSE, and switches bitrate as conditions change. CDNs cache segments extremely well because they are static, immutable files with long TTLs. Support differences: MSE availability and native HLS vary by browser and platform; verify on MDN and the library docs.

**Why this design uses it.** Long-form audio with varied networks; premium multi-bitrate offerings; DRM requirements.

**When it may be the wrong choice.** For short sound effects or simple podcast files, a plain audio element with range requests is enough.

**Angular connection.** PlayerService can swap the source strategy (direct URL vs library) behind one interface; keep the library in a lazy chunk loaded only on first play.

**Trade-offs.**
- Adaptive streaming is more complex but resilient
- Libraries add bundle size, so lazy load

### Autoplay policy and user gestures

**What it is.** Browsers block audio from starting without user interaction (or based on engagement heuristics) to prevent unwanted sound.

**Why it matters.** Naive code calling audio.play() on load fails with NotAllowedError, especially on mobile.

**How it works.** play() returns a Promise that rejects when blocked. Start playback from a click or keypress handler; reuse the same audio element so later programmatic plays (next track) remain allowed after the first gesture. AudioContext starts suspended and must be resumed after a gesture. Handle rejection by showing a 'Tap to play' state. Policies differ by browser and user settings (check MDN's autoplay guide).

**Why this design uses it.** Always for media apps.

**Angular connection.** try { await audio.play() } catch (NotAllowedError) { show play button }

**Trade-offs.**
- Cannot override policy; design around it

### Persistent player architecture (state outside the router)

**What it is.** The audio engine and player UI live outside routed components so navigation never stops playback.

**Why it matters.** In a single-page app, route changes destroy components; if audio were owned by a page component it would stop on navigation.

**How it works.** A root-provided service owns the audio element and state; the player bar sits in the shell template beside <router-outlet>. Pages communicate intent to the service (play this playlist). Lazy-loaded routes do not affect it. Keep high-frequency state (position) isolated in signals read only by the progress component. For multiple tabs, only one tab should play: elect an active tab with Web Locks or pause others via BroadcastChannel when a new tab starts playing.

**Why this design uses it.** Media apps, chat with calls, long-running uploads.

**Angular connection.** PlayerService and PlayerBarComponent in AppComponent.

**Trade-offs.**
- Service state must be kept consistent with the server's view

### Cross-device playback state (server as source of truth)

**What it is.** The backend maintains which device is active, the current track and position; clients render and send commands.

**Why it matters.** Users expect to continue on another device and control playback remotely; independent local states would disagree.

**How it works.** [[BE]]Over a WebSocket, the active device sends state changes (throttled) and heartbeat; the server stores state (often in a fast store such as Redis, a backend detail), and pushes updates to the user's other devices.[[/BE]] Commands (pause, transfer) go to the server and are relayed to the active device, which acts and reports the result. Other devices extrapolate the position between updates using timestamps. Conflicts (two devices think they are active) are resolved by server-issued epochs: commands carry the epoch and stale ones are ignored. Sequence numbers handle duplicates and reordering as in chat.

**Why this design uses it.** Multi-device products.

**When it may be the wrong choice.** Single-device apps.

**Angular connection.** DeviceSyncService (WebSocket, RxJS stream into signals).

**Trade-offs.**
- Latency in remote control; need robust reconnect

### Offline playback, Cache API, IndexedDB and DRM licences

**What it is.** Storing audio and metadata locally and playing without a network, subject to licence rules.

**Why it matters.** Premium users want downloads; labels require content protection and licence expiry.

**How it works.** Download content and store in Cache API/IndexedDB; keep metadata (track info, download date, licence expiry) in IndexedDB; a service worker can serve cached responses for offline requests; EME can use persistent licence sessions where supported, but support and behaviour are browser- and DRM-system-dependent, so confirm with the DRM provider. Respect storage quotas (navigator.storage.estimate) and eviction. On logout or subscription end, delete downloads. [[BE]]The frontend cannot enforce licence policy by itself; the backend issues time-limited licences and the CDM enforces them.[[/BE]]

**Why this design uses it.** Premium offline mode.

**When it may be the wrong choice.** When licensing forbids web offline; do not promise it.

**Angular connection.** DownloadService plus ngsw dataGroups or a custom service worker.

**Trade-offs.**
- Quota, licensing and complexity

### Typeahead search, debouncing and race conditions

**What it is.** Search-as-you-type that avoids excessive requests and stale results.

**Why it matters.** Each keystroke would create a request; responses can arrive out of order.

**How it works.** debounceTime waits until typing pauses; distinctUntilChanged skips repeated values; switchMap cancels the previous in-flight request, so only the latest query's response is delivered. Errors are caught inside the inner observable so the stream survives. Add a small in-memory cache and a minimum query length. Server side, support prefix queries and rate limiting.

**Why this design uses it.** All typeahead and filter-as-you-type UIs.

**When it may be the wrong choice.** Use exhaustMap/concatMap for non-idempotent actions where cancelling would be harmful.

**Angular connection.** SearchService; toObservable(termSignal) bridges a signal input.

**Trade-offs.**
- Latency versus request volume

## Performance
- Time-to-first-audio: resolve playback info and start fetching immediately on click; prefetch likely next tracks; use a CDN with long-lived immutable cache headers for segments.
- Virtualise long lists; use fixed row heights; OnPush and trackBy id.
- Isolate high-frequency signals (position) to the progress component; use requestAnimationFrame for smooth progress or update at a modest rate; avoid binding position to many components.
- Lazy load heavy code: streaming library, visualiser, lyrics and full-screen player.
- Images: album art via NgOptimizedImage with explicit sizes and CDN-resized variants; lazy load grids.
- Throttle server reporting; avoid per-timeupdate network calls.
- Battery: avoid permanent requestAnimationFrame loops when the tab is hidden; pause visualisers via Page Visibility.
- Prefetch next track metadata and artwork, but respect data-saver (navigator.connection.saveData where available).

## Reliability and failure handling
- Handle audio element errors: distinguish expired URL (403/410) from network errors; refresh playback info and resume from the current position; limit retries with backoff.
- Stall detection: if buffering exceeds a threshold, lower the bitrate (adaptive streaming) or show an error with retry.
- Token refresh: access tokens and signed URLs expire; refresh proactively before expiry for long sessions (HTTP interceptor with a shared refresh).
- WebSocket reconnect with backoff; on reconnect, fetch authoritative playback state before issuing commands.
- Only one active player: if the server reports another device became active, pause locally.
- Gracefully degrade when Media Session, MSE or Web Audio are unavailable.
- Preserve queue and position across reloads (sessionStorage/IndexedDB plus server state) and resume without autoplay if policy blocks.

## Security
- Entitlement checks and DRM licences are enforced by the backend and the CDM; client-side checks only shape the UI. Signed, expiring media URLs limit hotlinking, and tokens should be scoped and short-lived.
- Do not expose long-lived credentials in URLs; use short-lived signed URLs from the playback endpoint.
- Content protection through EME is not impenetrable; never claim absolute protection.
- XSS: lyrics, playlist names and descriptions are user content: render as text; sanitise any HTML.
- CORS and credentials: media element requests to a CDN domain may need crossorigin attributes for Web Audio processing; configure CORS headers on the CDN accordingly.
- Clear offline downloads and caches on logout; avoid storing tokens in localStorage if possible.
- Rate limit search and playback endpoints; protect against scraping.

## Accessibility
- Player controls are native buttons with accessible names and pressed states (aria-pressed for shuffle/repeat); keyboard shortcuts must not conflict with screen reader keys and should be discoverable.
- Progress bar uses role=slider (or native input range) with aria-valuetext in minutes and seconds.
- Announce track changes with a polite live region rather than moving focus.
- Provide captions/lyrics text alternatives; avoid flashing visualisers; honour prefers-reduced-motion.`,reviewQuestions:[{question:`How do you keep music playing while the user navigates between pages?`,answer:`Make the audio engine independent of routed components. A root-provided PlayerService owns the HTMLAudioElement (or streaming library instance) and the queue state, exposing signals for the UI. The persistent player bar is declared in the application shell outside the router outlet, so it is never destroyed on route changes. Pages only send intents (play this playlist) to the service. Lazy-loaded feature modules or routes can come and go without affecting it because the service lives in the root injector. Additional details: create the audio element lazily and only in the browser (SSR safety); keep high-frequency state like position in its own signal so only the progress component re-renders; and coordinate multiple tabs so that starting playback in one pauses others (BroadcastChannel) or elect a single player using Web Locks.`},{question:`How would you implement cross-device playback ('continue on my phone')?`,answer:`The server is the source of truth for the user's playback state: active device id, track, position, queue, and an epoch that increments on transfer. [[BE]]The active device reports state changes (start, pause, seek, track change) and a throttled heartbeat over its WebSocket; the server stores it and pushes it to the user's other devices, which render 'Now playing on X' and extrapolate position from the last timestamp.[[/BE]] Commands from any device go to the server, which validates and relays them to the active device. A transfer assigns a new epoch, tells the target to load the track at the reported position and tells the old device to stop. Commands include the epoch so stale ones are ignored, giving a clear ordering without client clocks. Handle disconnects with reconnect plus fetching current state before acting. WebSockets are appropriate because both directions are low-latency; polling would feel laggy. [[BE]]The backend might keep state in Redis for speed, but Angular only sees the API and socket.[[/BE]]`},{question:`Why not just let each tab and device keep its own state?`,answer:`Because users experience the product as one account: they expect to pause on the laptop what plays on the phone, and licensing and concurrency rules often require a single active stream. Independent local states would drift, allow two simultaneous streams and make remote control impossible. A server-authoritative model with epochs and sequence numbers provides one consistent truth, and local state becomes a cache. For tabs of the same browser, BroadcastChannel can inform other tabs to pause, but it cannot coordinate different devices; the server must.`},{question:`How do you handle slow networks and buffering?`,answer:`Use adaptive streaming (HLS/DASH via MSE-based libraries or native HLS on Safari) so the player lowers bitrate when throughput drops and raises it when conditions improve, and keep a healthy buffer ahead (for example tens of seconds). Prefetch the next track near the end of the current one. Show a clear buffering state driven by waiting/stalled/canplay events, and time out with a retry option. For progressive files, rely on HTTP range requests so seeks only fetch what is needed. Serve media from a CDN with long immutable caching for segments to cut latency. Respect data-saver preferences and allow users to choose quality. On errors, differentiate expired signed URLs from network failures: refresh the playback URL and resume from the current position with exponential backoff.`},{question:`How would you build the search experience and avoid stale results?`,answer:`The input value feeds an RxJS pipeline: trim and normalise, debounceTime(250), distinctUntilChanged, then switchMap to the HTTP call. switchMap unsubscribes from the previous request, which aborts it and guarantees its late response cannot reach the UI, solving the out-of-order problem. Catch errors inside the inner observable to keep the stream alive and show an inline error. Add a minimum query length, an in-memory cache of recent queries, and skeleton/empty states. For accessibility use the combobox pattern (role=combobox, listbox, aria-activedescendant) and announce result counts politely. On the server, rate limit and support prefix search. With Angular signals, toObservable(query) converts a signal to a stream; alternatively httpResource with a debounced signal, noting that resources cancel stale loads when their inputs change.`},{question:`How would you render a playlist with 10,000 tracks?`,answer:`Do not render 10,000 rows. Use CDK virtual scrolling with a fixed row height (cdk-virtual-scroll-viewport with itemSize and *cdkVirtualFor) so only visible rows plus a buffer exist in the DOM, and use trackBy by id. Fetch data in pages with cursor pagination or load ids first and details lazily for visible ranges. Keep row components lightweight and OnPush, load images lazily with fixed sizes, and avoid per-row subscriptions. Virtualisation costs: find-in-page won't match off-screen rows, and accessibility needs aria-posinset/aria-setsize and a good keyboard model, so provide in-app search and filtering. Infinite scrolling alone would still accumulate rows in the DOM; virtual scrolling alone still requires the data to be available, so combine them when the dataset is large.`},{question:`How would you support offline downloads?`,answer:`It depends on licensing and platform support. Technically: let the user mark content for download; fetch audio (or segments) and store them in the Cache API or IndexedDB, with metadata (track, size, downloaded-at, licence expiry) in IndexedDB; a service worker serves cached responses when offline; check navigator.storage.estimate before downloading and handle QuotaExceededError; show per-track state and progress. Protected content requires DRM: EME with persistent licences where supported, with behaviour differing across browsers and DRM systems, so I would verify feasibility with the DRM provider and may choose to offer offline only in native apps. [[BE]]The backend issues time-limited licences and entitlements; the client must revalidate periodically and delete content when the subscription ends or on logout.[[/BE]] Always treat client-side storage as evictable by the browser.`},{question:`How would you cache the browse pages, search responses and media?`,answer:`Browse/catalogue responses that are not personalised (album, artist metadata) are good CDN candidates: Cache-Control: public, s-maxage with stale-while-revalidate, ETag for revalidation. Personalised home feeds use private, short max-age or no-cache with ETag. Search responses vary by query; cache briefly in memory per session and let HTTP caching handle repeat queries when safe. Media segments and artwork are immutable files: long max-age with immutable, served from a CDN, with signed URLs where access control is required (note the interplay: signed URLs with changing query parameters defeat CDN caching unless the CDN ignores the signature parameters in its cache key). A service worker can cache the app shell and optionally recent artwork; do not cache playback-info responses because they contain expiring tokens. [[BE]]Redis, if used, is behind the API for hot catalogue and playback state; the browser never talks to it.[[/BE]]`},{question:`How do you handle autoplay restrictions and the first play?`,answer:`Browsers block audio that starts without a user gesture or engagement. The first play() must happen in response to a click or key press; the returned Promise rejects with NotAllowedError otherwise, so catch it and show a 'Tap to play' state. Reuse one audio element so subsequent programmatic transitions (next track after ended) are allowed once the user has interacted. AudioContext objects start suspended and need resume() after a gesture. On page reload, do not attempt to auto-resume audio; restore the queue and position paused. If playback is initiated from a remote device command, the local tab may be blocked from playing: the server should treat the target device as 'pending user interaction' or the app should show a prompt.`},{question:`How would you manage playback state with signals, RxJS and NgRx?`,answer:`Signals: current track, playing flag, position, duration, volume and the queue exposed as readonly signals from PlayerService; computed signals for derived values (hasNext, progress percent). RxJS: audio element events, the WebSocket stream, debounced search, retries and polling; use toSignal at the boundary for template consumption. NgRx: not for the audio engine itself, because play/pause are side effects on a mutable media element and modelling every timeupdate as an action adds overhead and little value. NgRx (or SignalStore) is reasonable for the library domain (liked songs, playlists as normalised entities, optimistic likes) when the app is large. The cross-device truth lives on the server; signals do not synchronise state between devices.`}]},{id:`sd-7`,sourceId:`FSD-07`,title:`Online Compiler / Browser Coding Playground`,difficulty:`advanced`,chapter:`# Online Compiler / Browser Coding Playground

*Advanced \xB7 FSD-07*

## The problem
Design the frontend of an online code playground (similar to a hosted compiler or an interview coding platform): a multi-file code editor with syntax highlighting and autocompletion, a Run button that executes code in several languages, an output panel that streams stdout/stderr, optional stdin, execution limits, shareable snippets and optional collaboration. Users range from students running small scripts to candidates in timed interviews. The defining question is where code runs. [[BE]]Executing untrusted code is dangerous: the frontend cannot safely run arbitrary server-side languages, so most languages run in a backend sandbox, while a few (JavaScript, Python via WebAssembly) can run in the browser inside strict isolation.[[/BE]] The frontend must provide a responsive editor, a reliable run/cancel lifecycle with streaming output, and a security posture that assumes all user code is hostile.

## What the frontend must deliver

### Users
- Students and learners
- Interview candidates in timed sessions
- Developers sharing snippets
- Interviewers observing a candidate's session (optional)

### Core capabilities
- Code editor with syntax highlighting, bracket matching, autocompletion, themes, multiple files/tabs
- Language selection and templates
- Run, stop and re-run with a visible state (queued, running, finished, timed out, error)
- Streaming stdout/stderr output and stdin input
- Compile errors mapped to editor markers (squiggles)
- Execution limits (time, memory, output size) displayed to the user
- Save, fork and share snippets via permalinks
- Autosave drafts locally
- Optional real-time collaboration or read-only observation
- Web preview for HTML/CSS/JS projects

### Quality goals
- Editor must feel instant; the editor bundle is heavy, so load lazily
- [[BE]]Run latency: perceived start within a second or two for warm sandboxes[[/BE]]
- Strong isolation: user code cannot access the app, cookies, tokens or other users
- Resilient to infinite loops and output floods (limits on server and client)
- Accessible editor and output panels
- Fair usage: rate limits and quotas

### Scale and performance assumptions
- [[BE]]Executions are CPU-heavy and bursty: backend queues and autoscaled sandboxes (not a frontend concern, but the UI must handle queueing delays)[[/BE]]
- Output can be large: the UI must cap and virtualise output rendering
- Editor documents are small to medium; language services can be heavy and should run in workers

## The shape of the solution
Three execution paths, chosen per language and trust model. [[BE]](1) Remote sandbox execution (default): the browser submits source, language and stdin to the backend, which runs it in an isolated environment (for example containers hardened with gVisor, Firecracker microVMs or similar) with CPU/memory/time/network limits, and streams output back.[[/BE]] The frontend only submits jobs and renders results; it never executes the code itself. (2) In-browser execution for suitable languages: JavaScript in a sandboxed iframe or Web Worker, and some languages compiled to WebAssembly (for example Python through Pyodide) in a Web Worker, which isolates from the DOM but is still bound by browser resources; infinite loops are handled by terminating the worker. (3) Web preview: HTML/CSS/JS rendered in an iframe with the sandbox attribute and a restrictive CSP, on a separate origin if possible. The Angular app contains the editor feature (Monaco or CodeMirror, lazy loaded), a RunnerService abstraction with interchangeable strategies (remote, worker, iframe), output panel, and snippet persistence.

## Organising the Angular application
- routes: '' (landing/templates), 'playground/:snippetId?' (lazy loadComponent)
- features/playground: PlaygroundPageComponent, EditorPaneComponent (hosts the editor), OutputPaneComponent (virtualised log), ToolbarComponent (language, run, stop, share), StdinComponent, PreviewPaneComponent (sandboxed iframe)
- core/editor: EditorLoaderService (dynamic import of Monaco/CodeMirror), LanguageConfigService
- core/runner: RunnerService (facade), RemoteRunnerStrategy (HTTP + SSE/WebSocket), WorkerRunnerStrategy (Web Worker), IframeRunnerStrategy
- core/snippets: SnippetApiService, DraftStore (IndexedDB/localStorage)

## Components and their responsibilities

### EditorPaneComponent
Loads the editor lazily, creates the model per file, binds the code to a signal with debounced change events, shows diagnostics markers, and disposes models on destroy.

### OutputPaneComponent
Renders streamed output lines efficiently (capped buffer with virtual scrolling), distinguishes stdout/stderr, supports ANSI colours (or a terminal emulator component for interactive programs).

### ToolbarComponent
Run/Stop button reflecting the run state machine; language and version selection.

### PreviewPaneComponent
Hosts a sandboxed iframe for web previews and receives console messages via postMessage.

### ShareDialogComponent
Creates permalinks and manages visibility (public, unlisted, private).

## Services and boundaries
- RunnerFacade: run(request), cancel(), state signal (idle, queued, running, finished, failed, cancelled), output signal buffer.
- RunnerApiService: POST /executions, GET /executions/:id, DELETE /executions/:id.
- OutputStream: SSE or WebSocket stream for an execution id.
- SnippetApiService: CRUD for snippets.
- DraftStore: local autosave of code per snippet.

## Choosing where state lives
Local, per-page state. Editor content and run state are best held in signals within a feature-scoped service (PlaygroundStore) provided at the route level; this avoids global state. Output is an append-only buffer (ring buffer) with a signal revision counter. RxJS orchestrates the execution lifecycle (submit, stream, timeout, cancel, retry) because it is event-stream shaped, using switchMap to cancel the previous run when the user starts a new one. NgRx is unnecessary for this feature; it might be used elsewhere in a larger platform (user, subscriptions). Do not put the full output stream into a global store.

## Communicating with the application
REST to create an execution: POST /executions {language, files, stdin, limits} returns {executionId}. Output delivery: SSE (GET /executions/:id/stream) is a natural fit because output is one-way server-to-client, and the user's stdin and cancel actions can be sent as separate HTTP requests; WebSockets are the better choice for interactive programs that need continuous bidirectional stdin/stdout (a terminal session). A polling fallback (GET /executions/:id?cursor=...) works in restrictive networks. Snippet persistence uses ordinary REST with ETag-based optimistic concurrency for edits.

## Real-time behaviour
Streaming execution output: SSE events {type: 'stdout'|'stderr'|'status'|'exit', data, seq}. Sequence numbers let the client detect gaps and resume with Last-Event-ID after a reconnect. For interactive sessions (REPL, terminal), use a WebSocket attached to a pty on the backend, with xterm.js as the terminal emulator. For collaboration, a separate document-sync channel (see the collaborative editor scenario) carries edits; execution results can be broadcast to all participants.

## Browser capabilities used
- Web Workers (language services, WebAssembly runtimes, JS execution with terminate())
- iframe sandbox attribute and postMessage (isolated preview/JS execution)
- Content Security Policy (restrict what sandboxed code can load)
- EventSource or WebSocket (output streaming)
- WebAssembly (in-browser runtimes such as Pyodide)
- IndexedDB/localStorage (drafts)
- Clipboard API (copy output)
- ResizeObserver (editor layout)
- SharedArrayBuffer (only with cross-origin isolation, needed by some runtimes for stdin/interrupts)
- AbortController (cancel HTTP requests)

## The browser's responsibility\u2014and where it stops

The Angular application is responsible for:
- Edit code, provide syntax services and local diagnostics
- Submit jobs and stream/render results; cancel runs
- For client-side languages, run inside isolated worker/iframe with timeouts
- Cap and virtualise output display

[[BE]]The backend remains authoritative for identity, permissions, persistence, shared ordering/consistency, and business rules.[[/BE]] The browser can provide immediate feedback and hide unavailable actions, but it must treat server responses as authoritative and recover gracefully when a request is rejected.

## A user journey, step by step

### 1. Open the playground
The route is lazy loaded; the page shell renders instantly. EditorLoaderService dynamically imports the editor library and language workers only when needed. A skeleton shows while loading.

### 2. Edit code
The editor owns the text model. Changes are debounced into a signal; a draft is autosaved locally (IndexedDB) so refresh does not lose work. Language services (diagnostics, completion) run in a worker so typing stays smooth.

### 3. Run clicked
RunnerFacade validates (size limits), sets state to 'queued', and chooses a strategy based on the language: remote, worker or iframe.

### 4. Remote path: create execution
POST /executions with source files, language version and stdin. The backend authenticates, applies quotas, enqueues, and replies with an executionId (or 429 with Retry-After).

### 5. Stream output
The client opens SSE for the execution id. Status events move the UI from queued to running; stdout/stderr events append to a capped buffer; sequence numbers are checked. The output panel renders incrementally.

### 6. Limits and termination
The sandbox enforces CPU, wall-time, memory and output limits and sends an exit event with exit code, signal and reason (for example time limit exceeded). The UI shows the reason and resource usage.

### 7. Cancel
[[BE]]The Stop button sends DELETE /executions/:id and closes the stream; the backend kills the sandbox.[[/BE]] In the worker strategy, the worker is terminated; in the iframe strategy the iframe is removed. A new Run always cancels the previous one (switchMap).

### 8. Diagnostics mapping
Compiler errors with file/line/column are mapped to editor markers so the user sees squiggles and a problems list.

### 9. Share
Saving creates a snippet with a permalink; forks create a copy. Opening a permalink loads the snippet via REST (cacheable if public and immutable with versioned ids).

## Angular implementation approach
Abstract execution behind a RunnerStrategy interface so the UI is the same for remote, worker and iframe execution. Use RxJS for the run lifecycle (switchMap, takeUntil for cancel, retry for transient stream errors, timeout as a client-side guard) and signals for state exposed to templates. Always bound the output buffer. Load the editor dynamically to keep the initial bundle small.

## Concepts worth understanding

### Why untrusted code must run in an isolated backend sandbox

**What it is.** [[BE]]A sandbox is an execution environment with restricted privileges, resources and network access, typically implemented with containers hardened by additional kernel isolation (for example gVisor or microVMs such as Firecracker), seccomp/cgroup limits and no outbound network by default.[[/BE]] The specific technology is an implementation choice.

**Why it matters.** User code can attempt anything: infinite loops, fork bombs, memory exhaustion, reading secrets, network scanning, mining, or escaping the sandbox.

**How it works.** The frontend submits code as data. The backend assigns it to a fresh or recycled isolated environment with limits on CPU time, wall time, memory, processes, file size and output; it disables or tightly restricts networking; runs as an unprivileged user with a read-only filesystem except a scratch directory; kills the job at limits; and reports results. [[BE]]The browser is never the place to run arbitrary server-side languages, and the frontend cannot provide security guarantees, so the UI must treat everything the sandbox returns as untrusted text (escape output, no innerHTML).[[/BE]]

**Why this design uses it.** Any 'run user code' feature for compiled or system-level languages (C++, Java, Go, Rust).

**When it may be the wrong choice.** Not necessary if the product only previews front-end code (HTML/CSS/JS) in browser sandboxes.

**Angular connection.** The Angular app only calls REST/SSE endpoints. It shows queue and limit information and never interprets output as HTML.

**Trade-offs.**
- Backend cost and operational complexity versus safety and language coverage

### Streaming execution output with SSE (and when WebSockets are better)

**What it is.** Delivering stdout/stderr to the browser as the program produces it.

**Why it matters.** Users expect to see output progressively, including long-running programs; waiting for completion feels broken and hides infinite loops until the timeout.

**How it works.** SSE: the backend streams events over a long-lived HTTP response; the browser's EventSource parses them and reconnects automatically, sending Last-Event-ID so the server can resume from a sequence number. It is one-way, so stdin and cancel use separate HTTP requests. WebSockets: use for interactive terminals (REPLs, programs that read stdin interactively) where bidirectional low-latency streaming is required; combine with xterm.js. Short polling with a cursor is a fallback. Backpressure: the browser cannot stop the server from sending; the server must enforce an output limit and the UI must cap rendering. Batch DOM updates (append lines per animation frame) to avoid layout thrash.

**Why this design uses it.** Execution output is naturally server-to-client.

**When it may be the wrong choice.** Do not use SSE if you need binary frames or full duplex terminal semantics.

**Angular connection.** Observable wrapper around EventSource (see RunnerFacade) with sequence checks; fall back to polling when EventSource errors persist.

**Trade-offs.**
- Simplicity of SSE versus flexibility of WebSockets

### Web Workers and WebAssembly for in-browser execution

**What it is.** Web Workers run scripts in a background thread without DOM access; WebAssembly is a portable binary format that lets compiled languages run in the browser at near-native speed.

**Why it matters.** Running code client-side removes server cost and latency for supported languages and enables offline use; workers prevent the main thread from freezing.

**How it works.** JavaScript can run in a worker (terminate() on timeout). Languages compiled to WebAssembly (for example Python via Pyodide) load a runtime (multiple megabytes), execute in a worker and communicate by postMessage. Interrupting long-running WASM code or providing synchronous stdin often needs SharedArrayBuffer, which requires cross-origin isolation (COOP and COEP headers) and affects what third-party content you can embed. Caveats: the sandbox protects the DOM but a worker on the same origin shares the origin's network and storage permissions (for example IndexedDB), so isolate to a separate origin for untrusted code. Startup time and memory are significant.

**Why this design uses it.** Educational playgrounds for JavaScript/Python, demos, offline tools.

**When it may be the wrong choice.** For compiled systems languages with native toolchains, or when you must enforce strict resource limits and network isolation, use the backend.

**Angular connection.** WorkerRunnerStrategy loads the runtime lazily; pooling a warm worker reduces start time; terminate and recreate on timeout.

**Trade-offs.**
- No server cost but limited languages, big downloads and weaker enforcement

### Sandboxed iframes, CSP and postMessage

**What it is.** An iframe with the sandbox attribute applies restrictions to embedded content; postMessage enables controlled cross-context messaging; CSP limits resource loading and script execution.

**Why it matters.** HTML/JS previews must run without access to the host application's cookies, DOM and storage.

**How it works.** sandbox='allow-scripts' without allow-same-origin gives the content an opaque origin so it cannot read the parent's storage or cookies and cannot access parent DOM. Never combine allow-scripts with allow-same-origin for untrusted same-origin content, since the framed page could remove its own sandbox. For stronger isolation host previews on a separate registrable domain. On the parent side, validate messages by e.source (the iframe's contentWindow) because the origin is 'null'; never evaluate message data as code. Add a CSP (header or meta in srcdoc) to restrict connect-src and form-action to prevent data exfiltration or phishing from previews. Use referrerpolicy and avoid sharing credentials with the iframe.

**Why this design uses it.** Previews of user-authored HTML/CSS/JS.

**Angular connection.** PreviewPaneComponent.

**Trade-offs.**
- Opaque origin breaks some APIs (localStorage, cookies) inside the preview; document this

### Editor architecture: Monaco or CodeMirror, language services in workers, lazy loading

**What it is.** A code editor component library providing text models, syntax highlighting, completion and diagnostics.

**Why it matters.** Textareas lack highlighting, completion and performance for code; building an editor is a major project.

**How it works.** Monaco (the VS Code editor core) and CodeMirror 6 are common choices; both are large, so load them with dynamic import and put them in a lazy chunk. Monaco runs language services (for TypeScript/JSON/CSS/HTML) in Web Workers; you must configure worker URLs with your bundler. Models represent files; you create one per tab and dispose them to prevent memory leaks. The editor manages its own DOM: avoid binding its internals to Angular change detection; communicate through events and a debounced signal. Provide an accessible mode and ARIA labels. CodeMirror 6 is smaller and more modular, which suits mobile and bundle-sensitive apps.

**Why this design uses it.** Any code-editing UI.

**When it may be the wrong choice.** For a simple config textarea, a full editor is overkill.

**Angular connection.** EditorPaneComponent, afterNextRender and dynamic import.

**Trade-offs.**
- Rich features versus bundle size and worker setup complexity

### Cancellation, timeouts and race conditions in the run lifecycle

**What it is.** Making sure only the latest run's output is shown and that cancelling truly stops work.

**Why it matters.** Users click Run repeatedly; infinite loops never finish; closing an SSE stream does not stop the backend process.

**How it works.** switchMap to the latest request ensures earlier streams are unsubscribed. [[BE]]Cancel must also send an explicit DELETE so the backend kills the sandbox.[[/BE]] Use executionId on every event and ignore events from older executions. Client timeouts guard against silent streams; server limits are authoritative. Disable Run while 'queued' or show a stop action. Idempotency: the POST may be retried on network failure, so include an idempotency key to avoid duplicate sandbox launches.

**Why this design uses it.** Any job-based UI.

**Angular connection.** RunnerFacade.

**Trade-offs.**
- More states to design and test

## Performance
- Lazy load the editor, language workers, terminal emulator and WebAssembly runtimes; prefetch when the user hovers the language picker or opens the route.
- Run language services and heavy parsing in Web Workers; keep the main thread free for typing.
- Cap and virtualise output: ring buffer of lines, virtual scrolling for long logs, batch updates per animation frame.
- Debounce autosave and change events; avoid serialising the full document on every keystroke.
- [[BE]]Warm sandbox pools and runtime pre-initialisation (server and worker) reduce perceived run latency; show queue state honestly.[[/BE]]
- Use OnPush; keep editor DOM out of Angular's template bindings.
- Dispose editor models, workers and event sources to prevent memory leaks in long sessions.

## Reliability and failure handling
- Distinguish user-code failures (non-zero exit, compile errors) from platform failures (503, queue timeout); only the latter justify retry.
- SSE reconnect with Last-Event-ID and sequence checks; if the execution already finished, fetch the final result with GET /executions/:id.
- [[BE]]Client-side timeout and server-side limits; show the specific reason (time, memory, output limit).[[/BE]]
- Retry the creation POST only with an idempotency key; honour 429 Retry-After and show a countdown.
- Worker crash handling: onerror, terminate and recreate the worker.
- Local drafts in IndexedDB protect against tab crashes; warn on unsaved changes (beforeunload).
- Graceful fallback: if EventSource is blocked, poll the execution status with a cursor.

## Security
- [[BE]]Assume all submitted code is hostile: backend sandbox with strict isolation, no secrets in the environment, no network by default, resource limits, and per-user quotas and rate limits; log and monitor abuse.[[/BE]]
- Never execute user code in the main application context (no eval or new Function on the main thread); in-browser execution only in sandboxed cross-origin iframes or workers with CSP limits.
- Treat output as untrusted text: render with interpolation or textContent; if rendering ANSI colours, convert to safe spans yourself; never use innerHTML with raw output. Output can contain escape sequences; terminal emulators handle them in their own safe renderer.
- Iframe previews: sandbox without allow-same-origin, separate origin domain, CSP, validate postMessage source; do not pass tokens into the iframe.
- Snippet sharing: sanitise titles/descriptions, prevent open redirects, make permalinks unguessable for unlisted snippets and enforce visibility on the server.
- CSRF and authentication on execution APIs: executions consume resources, so require auth or CAPTCHA/proof-of-work for anonymous use.
- Prevent data exfiltration from previews through a restrictive connect-src and form-action.

## Accessibility
- Editors are complex for screen readers: enable the editor's accessibility mode, label it, and provide keyboard shortcuts documentation; ensure focus can leave the editor (Tab trapping options).
- Announce run status changes (running, finished, failed) with a polite live region, but do not announce every output line; provide a way to read the full output.
- Colour themes need sufficient contrast; do not rely on colour alone for error markers.
- Resizable panes need keyboard-operable splitters.`,reviewQuestions:[{question:`Where should the code run: in the browser or on the server?`,answer:`It depends on language, trust and limits. For compiled or system languages (C++, Java, Go, Rust) and for anything needing real resource enforcement, run on the backend in an isolated sandbox; the frontend only submits source and renders output. [[BE]]The browser cannot safely run arbitrary server-side toolchains and cannot enforce trustworthy limits.[[/BE]] For JavaScript, and some languages compiled to WebAssembly such as Python via Pyodide, in-browser execution in a Web Worker or sandboxed iframe reduces server cost and latency and works offline, but with caveats: large runtime downloads, startup time, limited libraries, weaker enforcement (a worker shares the origin's capabilities unless isolated on a separate origin), and interruption challenges (terminate the worker; synchronous stdin often needs SharedArrayBuffer and cross-origin isolation). A production playground usually supports both behind one RunnerStrategy interface. [[BE]]I would also state that the frontend cannot provide security guarantees for execution; the backend sandbox is the real boundary.[[/BE]]`},{question:`How do you stream output to the UI, and why SSE versus WebSockets?`,answer:`Create an execution via POST, then subscribe to GET /executions/:id/stream. SSE suits this because output flows one way; EventSource gives automatic reconnect with Last-Event-ID, and the user's actions (stdin lines, cancel) can be separate requests. Each event carries a sequence number so the client can detect gaps and, after reconnect, resume or fetch the final result. For interactive terminals (REPLs, programs that prompt for input) WebSockets are better because stdin and stdout are continuous and bidirectional; pair them with xterm.js. Short polling with a cursor is a fallback for restrictive networks. The browser cannot apply backpressure to a runaway program, so the server must cap output and the UI must cap and virtualise what it renders, and batch DOM updates per animation frame.`},{question:`How do you handle infinite loops and runaway output?`,answer:`Defence in depth. Backend: CPU-time and wall-time limits, memory and process limits, output size limits, and a kill switch; the exit event states the reason (time limit exceeded). Client: show a clear 'running' state with elapsed time, provide a Stop button that sends DELETE /executions/:id (closing the stream alone does not stop the server job), apply client-side timeouts that fire if the stream goes silent, and cap the output buffer (for example 200k characters) with a truncation notice, using virtual scrolling for display. For in-browser JavaScript, run in a Web Worker and call worker.terminate() on timeout; the main thread stays responsive because the worker is on another thread. For WebAssembly runtimes, termination is the same, while cooperative interrupts need SharedArrayBuffer.`},{question:`How do you safely render an HTML/JS preview?`,answer:`Use an iframe with the sandbox attribute: sandbox='allow-scripts' without allow-same-origin gives the preview an opaque origin so it cannot access your app's cookies, localStorage or DOM. Do not add allow-same-origin together with allow-scripts for untrusted content, since the framed page could remove its sandbox. Ideally serve previews from a different registrable domain with a restrictive CSP (limit connect-src, form-action, frame-ancestors as needed). Capture console output by injecting a small bridge script that uses postMessage; on the parent validate e.source against the iframe's contentWindow (the origin is 'null', so origin checks are not enough), treat data as text and never evaluate it. Add referrerpolicy=no-referrer and avoid passing tokens. Document limitations: storage APIs may not work in the opaque origin.`},{question:`How would you structure the Angular code so the heavy editor does not slow the app?`,answer:`Put the playground behind a lazy route (loadComponent). Inside, load the editor library with a dynamic import in afterNextRender so it only loads in the browser and after the shell is painted, showing a skeleton. Configure the bundler for the editor's worker files; run language services in workers. Keep the editor's DOM outside Angular templates, bridging via a debounced signal for the code and events for markers. Dispose models and editors in DestroyRef.onDestroy. Use @defer for secondary panels (terminal, snippets list). Prefetch the editor chunk when the user shows intent (hover on 'Open playground'). Measure the bundle with source-map-explorer or the CLI stats and verify LCP and INP remain healthy.`},{question:`How do you prevent stale or out-of-order results when the user clicks Run repeatedly?`,answer:`Treat Run as a stream of requests and use switchMap so a new run unsubscribes from the previous execution's stream, ensuring older output cannot append after a newer run starts. Add the executionId to events and ignore any that do not match the current id. Send an explicit DELETE for the previous execution to stop server work, because unsubscribing only closes the connection. Optionally debounce or disable the Run button while the state is queued to avoid flooding the backend; the server should also rate limit per user. Use idempotency keys on the creation POST for retries. Clear the output panel and exit info at the start of each run.`},{question:`How would you add real-time collaboration to the playground?`,answer:`Reuse the collaborative editing approach: a shared document model with either a central-authority OT-style protocol or a CRDT. For code, a CRDT library like Yjs with a Monaco or CodeMirror binding is a pragmatic choice, using a WebSocket provider for sync, an awareness channel for cursors and selections, and IndexedDB persistence for offline. The transport (WebSocket) does not resolve conflicts; the CRDT/OT does. Execution results can be broadcast over the same channel or by subscribing each collaborator to the execution's SSE stream. [[BE]]Decide who may run code (resource control) and who may edit (server-enforced permissions).[[/BE]] For interview use, a read-only observer mode simply subscribes to the document and output streams.`},{question:`What would you cache, and where? How do CDN, browser cache and Redis relate?`,answer:`Static assets and editor bundles: hashed filenames, long immutable caching in the browser and a CDN. Language runtimes (Pyodide, WASM) are large and immutable per version: cache them aggressively and consider a service worker to keep them for offline. Public snippets: a permalink to an immutable snapshot can be cached at the CDN (public, s-maxage) because content never changes; mutable drafts are not cached. Execution results and streams are no-store, private. [[BE]]Rate-limit counters, job queues and sandbox pool metadata are backend concerns that might use Redis; Angular never connects to Redis. Browser caching is per user, a CDN cache is shared at the edge, and Redis is an in-memory store behind the API; each has a different scope and invalidation story.[[/BE]]`},{question:`How would you sync a draft across tabs and handle losing work?`,answer:`Autosave drafts to IndexedDB (or localStorage for small snippets) keyed by snippet id with a debounced write, and restore on load. Use the storage event or BroadcastChannel to tell other tabs that a draft changed, with a version stamp to detect conflicts; BroadcastChannel only reaches same-origin tabs in the same browser, not other users. On beforeunload warn if there are unsaved server changes. For saved snippets use ETag/If-Match so concurrent edits from two tabs produce a 412 rather than silently overwriting; present a merge or 'save as copy' option. Clear drafts on logout for shared machines.`}]},{id:`sd-8`,sourceId:`FSD-08`,title:`Interactive Map Application (Google Maps)`,difficulty:`advanced`,chapter:`# Interactive Map Application (Google Maps)

*Advanced \xB7 FSD-08*

## The problem
Design the frontend of an interactive web map: pan and zoom a world map smoothly, search for places with autocomplete, show points of interest and thousands of markers, get directions with a drawn route, use the device's location, share links to a map state, and keep working on weak mobile networks. Users are travellers, delivery customers and people looking up businesses. The frontend must render geographic data efficiently (tiles, vector layers, clusters), fetch only data relevant to the current viewport, avoid wasteful or stale requests while the user pans and zooms, keep 60 fps interaction, and handle permissions (geolocation) and privacy. Note: this scenario describes standard, publicly documented web-mapping techniques (slippy-map tiles, vector tiles, clustering) and does not claim to describe Google's internal implementation.

## What the frontend must deliver

### Users
- Travellers searching places and routes
- Local business customers
- Delivery/ride users tracking moving objects
- Users on slow or intermittent mobile networks

### Core capabilities
- Pan, zoom, rotate/tilt (optional) with touch and mouse
- Place search with autocomplete and result list
- Markers and info windows; marker clustering for dense areas
- Layers (traffic, transit, satellite) toggles
- Directions: origin, destination, travel mode, alternative routes, route polyline and steps
- Current location and live tracking (with permission)
- Deep linking and shareable map state in the URL
- Offline or degraded mode for recently viewed areas (optional)
- Live updates for moving objects (for example vehicles) (optional)

### Quality goals
- Interactions at about 60 fps (16 ms frame budget)
- Minimal data transfer: fetch only tiles/data in view; cache aggressively
- Resilient to slow networks; progressive rendering (lower-zoom tiles first)
- Accessible alternatives to purely visual interaction
- Privacy-respecting location handling
- Works across devices and pixel densities

### Scale and performance assumptions
- Viewport shows tens to a few hundred tiles; the app should keep a bounded tile cache
- Marker datasets can be tens of thousands; do not create DOM elements per marker at that scale (use clustering and GPU/canvas rendering)
- Search autocomplete must respond within a few hundred ms and avoid request storms
- Movement events during pan/zoom are extremely frequent; network requests must be debounced and cancelled

## The shape of the solution
Use a purpose-built map rendering library rather than building a renderer. Options: MapLibre GL JS (open-source, WebGL vector tiles), Leaflet (DOM/canvas, raster-friendly, lighter), OpenLayers, or a vendor SDK such as the Google Maps JavaScript API. This design uses an adapter around a map library (MapLibre GL JS as the example) so Angular owns UI chrome and state while the library owns rendering and gestures. The map itself is imperative and runs its own render loop; Angular wraps it in a component, forwards high-level events (moveend, click) into signals/RxJS streams, and pushes declarative state (center, zoom, markers data, selected route) into the map through a service. Tiles (raster images or vector tile protobufs) are fetched by the library from a tile server/CDN according to the viewport and zoom; the app adds data layers (GeoJSON) for markers and routes, clustering (Supercluster, often in a Web Worker), search and directions through backend APIs, and geolocation through the browser Geolocation API.

## Organising the Angular application
- routes: '' (map shell) with optional child routes for place details and directions
- features/map: MapComponent (host), MapControlsComponent (zoom, layers, locate me), SearchBoxComponent, PlaceCardComponent, DirectionsPanelComponent, LayerSwitcherComponent
- core/map: MapAdapterService (wraps the library), ViewportStore (center, zoom, bounds as signals), UrlStateSyncService
- core/data: PlacesApiService, DirectionsApiService, TilesConfig
- core/geo: GeolocationService
- core/workers: cluster.worker.ts
- core/realtime: LiveObjectsService (optional WebSocket/SSE)

## Components and their responsibilities

### MapComponent
Creates the map in the browser only, runs the library outside Angular's change detection in zone-based apps, exposes viewport changes (debounced) and click events.

### SearchBoxComponent
Autocomplete input with debounce, cancellation, keyboard navigation and a combobox ARIA pattern.

### PlaceCardComponent
Shows details for the selected place; loaded on demand.

### DirectionsPanelComponent
Collects waypoints and mode, shows route alternatives and step list; the polyline is drawn on the map layer.

### MapControlsComponent
Accessible buttons for zoom in/out, locate me, layers; mirrors gestures for keyboard and assistive tech users.

## Services and boundaries
- MapFacade: signals (viewport, selectedPlace, route, layers), methods (flyTo, fitBounds, setLayerVisibility, selectPlace).
- MapAdapterService: the only code that imports the map library; translates between app models and library calls.
- PlacesApiService: autocomplete, place details, nearby search by bounding box.
- DirectionsApiService: route requests; decodes encoded polylines (in a worker if large).
- GeolocationService: wraps navigator.geolocation with permission handling and Observables.
- UrlStateSyncService: keeps '?lat=..&lng=..&z=..' (or a hash) in sync with the viewport using the Router with replaceUrl.

## Choosing where state lives
Viewport state (center, zoom, bearing, bounds) is high-frequency and owned by the map library; mirror only settled values (on moveend) into signals for the rest of the app. Do not push every frame into Angular. Feature state (selected place, route, search text, layer toggles) is small shared UI state: signals in a MapFacade or SignalStore. Server data (places in view, route results) is fetched on demand through RxJS pipelines with debounce and switchMap, and cached in memory keyed by tile/bounds and query. NgRx Store is not required; it adds ceremony without solving the hard problems (rendering and viewport-driven fetch). RxJS is the right tool for debounced, cancellable viewport queries; signals are right for derived UI state.

## Communicating with the application
Tiles: HTTP GET requests to a tile service/CDN using the z/x/y scheme (raster PNG/WebP or Mapbox Vector Tile protobuf), made by the map library; HTTP caching and CDN are central: tiles are mostly static and cacheable (long max-age with versioned URLs). Data: REST for place search (autocomplete, details), nearby queries with bbox and zoom parameters, and directions. Live moving objects (vehicles, friends): WebSocket or SSE pushing position updates, with the client throttling rendering. [[BE]]Webhooks are not received by the browser; any provider callbacks are handled by the backend which then pushes updates.[[/BE]]

## Real-time behaviour
Optional. For live vehicle tracking, subscribe by viewport or by tracked entity ids; the server sends compact position updates; the client coalesces them per animation frame and updates a GeoJSON source (or marker positions) without recreating objects. SSE is suitable for one-way updates; WebSockets if clients send subscription changes frequently (as the viewport moves). Unsubscribe/resubscribe on moveend with debouncing.

## Browser capabilities used
- WebGL (vector tile rendering via MapLibre GL), Canvas 2D (Leaflet canvas renderer)
- Pointer Events and touch gestures (pinch, drag)
- Geolocation API (permission-gated, HTTPS required)
- Permissions API (query geolocation permission state)
- Web Workers (clustering, polyline decoding, GeoJSON parsing)
- OffscreenCanvas (optional)
- Fetch and HTTP cache; Cache API/Service Worker for tile caching (subject to provider terms)
- ResizeObserver (map container resizes)
- requestAnimationFrame (batching live updates)
- History API / Router (deep linking)
- Page Visibility API (pause live updates when hidden)

## The browser's responsibility\u2014and where it stops

The Angular application is responsible for:
- Render tiles and layers at high frame rates; handle gestures
- Request only visible tiles and data; cancel obsolete requests
- Cluster and style points locally for responsiveness
- Request location permission and handle denial
- Reflect map state in the URL

[[BE]]The backend remains authoritative for identity, permissions, persistence, shared ordering/consistency, and business rules.[[/BE]] The browser can provide immediate feedback and hide unavailable actions, but it must treat server responses as authoritative and recover gracefully when a request is rejected.

## A user journey, step by step

### 1. App loads
The route lazy-loads the map feature. The map library is dynamically imported in the browser, created in afterNextRender, and given a style (tile sources, glyphs, sprites). Initial viewport comes from the URL (deep link) or a default.

### 2. Tiles load
The library computes the tiles needed for the viewport and zoom, requests them over HTTP/2 from the CDN, decodes them (vector tiles are decoded in the library's workers), and renders with WebGL. Lower zoom tiles may be shown as placeholders while higher ones load.

### 3. User pans or zooms
Gestures are handled by the library at frame rate. Angular is not involved per frame. On 'moveend' (gesture finished), the adapter emits the settled viewport, which updates signals and the URL (replaceUrl, debounced).

### 4. Viewport-driven data fetch
A stream of settled viewports, debounced (for example 300 ms), filtered for meaningful change, drives switchMap to the 'places in bounds' API; any in-flight request for an obsolete viewport is cancelled. Results are cached by a bounds/zoom key and added to a GeoJSON source.

### 5. Clustering
Points are handed to a Web Worker running a clustering index (for example Supercluster); on each viewport change the worker returns clusters/points for the given bbox and zoom, avoiding main-thread blocking and DOM explosion.

### 6. Search
Typing triggers debounced autocomplete requests with cancellation. Selecting a result fetches details and calls fitBounds/flyTo; the PlaceCard appears and the URL updates.

### 7. Directions
The user specifies waypoints; the DirectionsApiService requests routes; an encoded polyline is decoded (worker for long ones) and drawn as a line layer; alternatives are selectable; steps are listed with accessible text.

### 8. Location
The user taps 'locate me'; the app checks permission state and calls getCurrentPosition (or watchPosition for tracking) with sensible options; accuracy is shown; denial is handled gracefully with manual search.

### 9. Live objects (optional)
Position updates stream in; the client batches them per animation frame and updates the data source; markers animate between positions without creating new DOM elements.

### 10. Network trouble
Failed tile requests retry quietly (the library usually handles this); the UI shows a subtle 'offline/limited connectivity' banner; cached tiles keep working; user-initiated actions (search, directions) show retry controls.

## Angular implementation approach
Rule: let the map library own the frame loop. Create it outside Angular's zone in zone-based apps (NgZone.runOutsideAngular), otherwise every mousemove would trigger change detection. Re-enter the zone (or just write signals in zoneless apps) only for coarse events like moveend. Keep the library behind an adapter so you can swap it and so components never import it directly. Dynamic import the library to keep the initial bundle small.

## Concepts worth understanding

### Tile-based map rendering: raster tiles, vector tiles and the slippy-map scheme

**What it is.** Maps are divided into a pyramid of tiles by zoom level z and coordinates x/y (Web Mercator projection). Raster tiles are pre-rendered images; vector tiles carry geometry and attributes (for example Mapbox Vector Tile format) that the client styles and renders.

**Why it matters.** Downloading and rendering the whole world is impossible; tiles let the client fetch only what is visible, at the right level of detail, with excellent cacheability.

**How it works.** At zoom z the world is a 2^z by 2^z grid. The library computes visible tile coordinates for the viewport, requests them (usually with a small prefetch margin), caches them in memory and the HTTP cache, and renders. Raster tiles are simple and cheap on the client but large and fixed in style; vector tiles are smaller, support smooth zoom, rotation, restyling and labels at any angle, but require GPU/WebGL rendering and client CPU for decoding. Tiles are immutable per version: long Cache-Control max-age, CDN edge caching and versioned URLs are the standard pattern. Overzoom and lower-resolution fallback tiles avoid blank areas during loading.

**Why this design uses it.** Any slippy map. Vector tiles for dynamic styling and rotation; raster for simple, broad-compatibility maps or satellite imagery.

**When it may be the wrong choice.** Do not hand-roll a map renderer; use a mature library. For a handful of static points on a small area, a static map image may suffice.

**Angular connection.** MapAdapterService (MapLibre GL JS example); configure tile URL templates and rely on the HTTP cache/CDN.

**Trade-offs.**
- Vector: smoother and flexible but heavier on GPU/CPU and library size
- Raster: simpler but less flexible

### Viewport-driven data loading with debounce, cancellation and caching

**What it is.** Fetching data only for the visible area, reacting to settled viewport changes rather than every frame.

**Why it matters.** During a pan or zoom the viewport changes dozens of times per second; naive per-event requests create request storms and out-of-order responses.

**How it works.** Listen to the library's moveend (or a debounced move) event; convert the viewport to a bounding box and zoom; debounce 250-400 ms; skip if the change is negligible; use switchMap so the previous request is cancelled and its late response is ignored; cache results by a quantised bounds/zoom key (a tile-aligned key is even better); and make the API accept bbox and zoom so the server returns level-of-detail appropriate data. Pause during active gestures. At low zooms request aggregates (clusters/heatmaps) instead of individual points.

**Why this design uses it.** Any map with data beyond base tiles.

**When it may be the wrong choice.** Small datasets that fit in one request can be loaded once and clustered client-side.

**Angular connection.** PlacesLoader.

**Trade-offs.**
- More requests and cache logic versus lower payloads

### Marker clustering and rendering thousands of points

**What it is.** Clustering groups nearby points into a single symbol with a count at lower zooms and splits them as the user zooms in.

**Why it matters.** Thousands of DOM markers cripple layout and paint; unclustered dense areas are unreadable.

**How it works.** Index points in a spatial structure (for example a k-d tree in Supercluster); for a bbox and zoom, return clusters and singletons; render them as a GeoJSON source with circle/symbol layers on the GPU (not as DOM elements). Perform indexing in a Web Worker so the main thread stays responsive, and transfer typed arrays if payloads are large. For moderate counts (hundreds), DOM markers are acceptable but still costly; for large counts use layer rendering. [[BE]]Server-side clustering is an alternative for huge datasets.[[/BE]]

**Why this design uses it.** Dense point datasets.

**When it may be the wrong choice.** For fewer than a few hundred points, clustering may not be needed.

**Angular connection.** cluster.worker.ts and a GeoJSON source updated through MapAdapterService.setGeoJson.

**Trade-offs.**
- Clusters hide detail until zoom; need good interaction design

### Running the map outside Angular's change detection and the main thread budget

**What it is.** The map library has its own render loop (requestAnimationFrame) and gesture handling; Angular should not run change detection for each frame event.

**Why it matters.** In zone-based apps, every mousemove or touchmove registered inside the zone triggers change detection, burning the 16 ms frame budget; zoneless apps avoid this by design but still should not write signals every frame.

**How it works.** Create the map in NgZone.runOutsideAngular; register listeners outside the zone; use zone.run only for settled events that must update Angular state; avoid binding viewport per frame to templates; keep heavy computations (clustering, polyline decoding, GeoJSON parsing) in workers; update data sources with setData instead of recreating layers; batch live updates per animation frame. Use OnPush for UI chrome. Check with the Performance panel that long tasks are below roughly 50 ms.

**Why this design uses it.** Any high-frequency, imperative library: maps, charts, canvas editors, games.

**Angular connection.** MapAdapterService.init.

**Trade-offs.**
- Care required when mixing library events and Angular state

### Geolocation API, permissions and privacy

**What it is.** The Geolocation API provides the device's position with the user's permission, in secure contexts only.

**Why it matters.** 'Show my location' and live tracking require sensor access that is privacy-sensitive.

**How it works.** navigator.geolocation.getCurrentPosition and watchPosition prompt for permission; errors include PERMISSION_DENIED, POSITION_UNAVAILABLE and TIMEOUT. The Permissions API can query state (granted, prompt, denied) to adapt the UI. enableHighAccuracy increases battery use; accuracy is reported in metres and should be displayed. Request location only in response to a user action, explain why, handle denial by offering manual search, and clear watches when not needed. Do not send precise location to the backend or analytics without consent; coarse location may suffice. [[BE]]Position sharing for live tracking requires explicit UX and server-side controls.[[/BE]]

**Why this design uses it.** Locate-me, nearby search, navigation.

**When it may be the wrong choice.** Do not request location on page load without context.

**Angular connection.** GeolocationService.

**Trade-offs.**
- Battery and privacy versus accuracy

### Caching map data: browser HTTP cache, CDN, service worker and Redis

**What it is.** Layered caching of mostly static tiles and dynamic search/routing data.

**Why it matters.** Tiles dominate bandwidth and are requested constantly; dynamic APIs must remain fresh and respect licensing.

**How it works.** Tiles: immutable per style version, so Cache-Control: public, max-age (long), versioned URL, CDN edge caching with high hit rates; the browser cache avoids refetching on re-pan. Service worker/Cache API can store recently viewed tiles for offline; check provider terms because many tile providers restrict bulk caching and offline storage. Search and directions: vary by query; short or no caching, optionally in-memory caching for repeat queries; routes with traffic are time-sensitive. [[BE]]Redis: backend-only, caching geocoding results, hot tiles or routing graph data and rate limit counters; Angular does not access it. Browser cache is per device; CDN is shared; Redis is an in-memory store behind the API.[[/BE]]

**Why this design uses it.** Always for tiles.

**When it may be the wrong choice.** Do not cache personalised or location-history responses in shared caches.

**Angular connection.** Angular service worker dataGroups for tile URLs with strategy 'performance', maxSize and maxAge limits; verify provider terms.

**Trade-offs.**
- Storage limits, licence constraints and freshness

## Performance
- Keep Angular out of the per-frame path: create the map outside the zone, avoid signals per frame, update state on moveend only.
- Lazy load the map library and styles; preconnect to the tile domain (link rel=preconnect) to cut connection setup; serve tiles over HTTP/2 or HTTP/3 from a CDN.
- Cluster and decode in workers; update GeoJSON sources with setData; avoid thousands of DOM markers.
- Debounce and cancel viewport-driven requests; cache by quantised bounds; request aggregates at low zoom.
- Limit the tile cache size and use devicePixelRatio-aware tiles (retina) judiciously for bandwidth.
- Batch live position updates per requestAnimationFrame and animate transforms rather than re-creating objects.
- Measure frame times and long tasks with the Performance panel; target 60 fps during interactions.
- Reserve the map container's size to avoid layout shift; call map.resize() on container changes (ResizeObserver).

## Reliability and failure handling
- Tile failures: library retries and shows lower-zoom fallbacks; show a subtle degraded-connectivity indicator and avoid blocking UI.
- API failures: inline retry for search/directions; do not clear the existing route on a transient error.
- Geolocation errors: handle denied/unavailable/timeout distinctly with helpful messages and manual alternatives.
- Live updates: reconnect with exponential backoff and resubscribe for the current viewport; discard updates older than the latest timestamp per entity.
- Out-of-order responses are prevented with switchMap and request ids.
- WebGL context loss: handle webglcontextlost/restored by re-initialising layers or falling back to a raster renderer.
- Deep link validation: clamp latitude/longitude/zoom from URLs to valid ranges.

## Security
- API keys embedded in a browser app are public: restrict them by HTTP referrer/origin and quota on the provider, use separate keys per environment, and proxy sensitive provider calls through the backend where secrets are needed.
- Do not leak precise location: request only when needed, send only if required, avoid logging, and provide clear consent and a way to clear history.
- XSS: place names, reviews and info-window content are user-generated; render as text, avoid innerHTML in popups, use Angular templates or sanitise.
- Validate and clamp URL parameters; do not trust deep-link input.
- CORS: tile and API endpoints must allow the app's origin; fonts and sprites too. Use SRI or controlled hosting for third-party map scripts and a CSP that allows only required tile/API origins and worker-src blob: if the library needs it.
- Respect tile-provider terms of service (rate limits, caching, attribution).
- [[BE]]Live-tracking features require authorisation checks on the server so users cannot subscribe to others' locations.[[/BE]]

## Accessibility
- Maps are inherently visual; provide non-visual alternatives: a results list, text directions, and addresses for places.
- Keyboard support: arrow keys to pan, +/- to zoom, visible focus on markers and controls; accessible buttons for zoom and locate-me.
- Announce search results counts and selected place changes with aria-live; use the combobox pattern for autocomplete.
- Ensure marker and cluster labels have accessible names; do not rely on colour alone; provide high-contrast style and respect prefers-reduced-motion for fly animations.`,reviewQuestions:[{question:`How does the map render only what the user sees, and how do you keep it smooth?`,answer:`The map is a pyramid of tiles by zoom level. The renderer computes which tiles cover the viewport at the current zoom, requests only those (plus a small margin), caches decoded tiles, and draws them. Vector tiles are rendered with WebGL on the GPU, which makes pan and zoom smooth and lets labels rotate and restyle without refetching. Smoothness depends on keeping the main thread free: heavy work such as clustering, polyline decoding and GeoJSON parsing runs in Web Workers; the map is created outside Angular's zone so gesture events do not trigger change detection each frame; Angular receives only settled events (moveend). Network smoothness comes from a CDN, HTTP/2 or HTTP/3, long-lived immutable cache headers for tiles and low-zoom placeholders while higher-resolution tiles load. Use the Performance panel to confirm frame times are within the 16 ms budget.`},{question:`How would you fetch points of interest as the user pans, without request storms or stale data?`,answer:`Convert the library's moveend event into a stream of viewports; debounce (about 300 ms), drop negligible changes with distinctUntilChanged, and use switchMap to call the API with the bounding box and zoom. switchMap cancels the in-flight request for the previous viewport (HttpClient aborts the request on unsubscribe) and guarantees a slow earlier response cannot replace newer results. Add an in-memory cache keyed by a quantised bounds/zoom (ideally tile-aligned keys) so panning back is instant. Include zoom in the request so the server can return aggregated data at low zooms instead of thousands of points. Do not fetch below a minimum zoom. Handle errors inside the inner observable so the viewport stream does not die. Paused fetching during active gestures further reduces waste.`},{question:`How would you display 50,000 markers?`,answer:`Not as DOM elements. Load or stream the points as data, index them in a spatial index (for example Supercluster) inside a Web Worker, and for each viewport/zoom request clusters and individual points for the bounding box. Render them as a GeoJSON source with circle or symbol layers so the GPU draws them. Clicking a cluster zooms to expand it, using the index's cluster expansion zoom. For even larger or server-owned data, cluster or aggregate on the server (the API accepts bbox and zoom) or serve the data as vector tiles. Use clustering only when it helps comprehension; heatmaps are an alternative for density. Update the source with setData instead of recreating layers, and debounce updates triggered by viewport changes. Note that infinite scrolling and virtual scrolling are list concepts; for maps the equivalents are viewport queries and GPU layer rendering.`},{question:`How should Angular and the map library interact?`,answer:`Treat the library as an imperative island behind an adapter service. Angular owns UI chrome and application state; the library owns rendering and gestures. Create the map in afterNextRender (browser only, SSR-safe) from a dynamic import, outside NgZone, and dispose it on destroy. State flows: Angular to map through methods (flyTo, setGeoJson, setLayerVisibility) invoked in response to signals/effects; map to Angular through a small set of settled events (moveend, click, load) mapped to signals and Observables. Do not mirror every frame or object into Angular state. Components never import the library directly, which keeps tests simple (mock the adapter) and allows switching libraries. With zoneless Angular, writing a signal on moveend is enough to update the UI; with zone-based apps, wrap in zone.run.`},{question:`How would you implement place search autocomplete?`,answer:`Use a debounced, cancellable stream: term signal to toObservable, trim, debounceTime(250), distinctUntilChanged, minimum length, switchMap to the autocomplete API with catchError inside the inner observable. Optionally bias results to the current viewport by sending the map center or bounds. [[BE]]Cache recent queries; the backend should rate limit and may use Redis to cache popular prefixes (invisible to Angular).[[/BE]] For accessibility implement the ARIA combobox pattern: role=combobox on the input, role=listbox and role=option on results, aria-activedescendant for the highlighted option, arrow-key navigation and an aria-live region announcing the number of results. Selecting a result fetches place details, then fitBounds/flyTo and updates the URL. Some providers require session tokens to group autocomplete and detail calls for billing; follow their docs.`},{question:`How do you support deep links and shareable map state?`,answer:`Serialise the viewport (lat, lng, zoom) and selected place or route into the URL, using query parameters or a hash, updated with the Router using replaceUrl so history is not flooded, and debounced on moveend rather than per frame. On load, parse and validate (clamp lat/lng/zoom) and initialise the map from it; handle invalid values by falling back to defaults. Keep the URL human-short: ids for places, coordinates with limited precision (4-5 decimal places). Avoid putting sensitive data like exact personal location in shared URLs unless the user chose to share. The server may render Open Graph metadata for shared links via SSR for preview images, while the interactive map is client-only.`},{question:`How do you cache tiles, and what are the offline options?`,answer:`Tiles are static and addressed by z/x/y, so they cache extremely well: Cache-Control: public with a long max-age and versioned style/tile URLs, served from a CDN. The browser HTTP cache handles repeat views; MapLibre also keeps an in-memory tile cache. For offline use you can add a service worker that caches visited tiles with the Cache API under size and age limits, or ship a self-contained tileset (PMTiles) for a defined region; check the provider's terms because many restrict offline storage and bulk downloading. IndexedDB stores saved places and recent routes. [[BE]]Redis may cache geocoding and routing results on the backend; the browser never talks to it.[[/BE]] Browser cache is per device, CDN is shared at the edge, and the service worker cache is programmable by your app. Plan eviction and storage quota handling (navigator.storage.estimate).`},{question:`How would you show moving vehicles in real time?`,answer:`Use a push channel: SSE if the client only receives updates, WebSockets if the client must change subscriptions often as the viewport moves. The server sends compact messages {entityId, lng, lat, heading, ts}. The client keeps a Map of entities, ignores updates older than the stored timestamp, batches changes per animation frame, and updates a GeoJSON source or marker positions, interpolating between updates for smooth movement. Subscribe by viewport or by tracked ids to limit traffic; on moveend, debounce and resubscribe. Handle reconnects with exponential backoff and a state refresh. Pause updates in hidden tabs via the Page Visibility API. [[BE]]Because tracking is privacy-sensitive, enforce authorisation on the server for each subscription.[[/BE]]`},{question:`Which state tool would you use: signals, RxJS or NgRx?`,answer:`Signals for settled UI state: selected place, route, layer toggles, the current viewport mirrored on moveend, and derived values via computed. RxJS for event-stream work: debounced viewport changes, switchMap-cancelled requests, search autocomplete, retries, live-update streams. NgRx is not needed for the core map; the difficulty here is rendering performance and viewport-driven data loading, which a store does not solve. A SignalStore could help if saved places, lists and user preferences become a large shared domain, or NgRx if the surrounding product already standardises on it. Signals do not synchronise anything between users or devices; live tracking and shared lists need a server channel.`},{question:`How do you handle location permissions gracefully?`,answer:`Ask only when the user taps 'locate me', after explaining the benefit. Use the Permissions API (when available) to read the state: if 'denied', do not call getCurrentPosition repeatedly; show how to re-enable in browser settings and provide manual search; if 'prompt', call getCurrentPosition and handle callbacks; if 'granted', proceed. Distinguish errors (permission denied, position unavailable, timeout) with clear messages. Use enableHighAccuracy only when needed because of battery cost, show the accuracy circle, and clear watchPosition when tracking stops or the component is destroyed (Observable teardown). Geolocation requires a secure context (HTTPS). Avoid sending precise coordinates to analytics or the backend without need and consent.`}]},{id:`sd-9`,sourceId:`FSD-09`,title:`Collaborative Task Management Board (Trello / Jira)`,difficulty:`advanced`,chapter:`# Collaborative Task Management Board (Trello / Jira)

*Advanced \xB7 FSD-09*

## The problem
Design the frontend of a Kanban-style board: workspaces contain boards, boards contain columns (lists), columns contain cards, and cards have titles, descriptions, assignees, labels, due dates, comments and attachments. Teams drag cards between columns, edit cards in a detail drawer, filter and search, and see teammates' changes live. Users are project teams of 2-50 people, with some boards holding thousands of cards. The frontend problems: fast, accessible drag and drop with a persistent order; optimistic updates that roll back safely; concurrent edits (two people move or edit the same card); real-time synchronisation; normalised state because a card appears in several views; rendering large columns efficiently; and permissions.

## What the frontend must deliver

### Users
- Team members moving and editing cards
- Project managers filtering, reporting and bulk editing
- Stakeholders with read-only access
- Admins managing boards and permissions

### Core capabilities
- Board with columns and cards; create, rename, archive, reorder columns
- Drag and drop cards within and across columns with keyboard alternatives
- Card details drawer: description (rich text), assignees, labels, due dates, checklists, comments, attachments
- Filters (assignee, label, text) and quick search; saved filters
- Real-time updates from collaborators with subtle indicators
- Activity feed and notifications
- Offline tolerance with queued changes (optional)
- Role-based permissions (admin, member, viewer)
- Bulk operations (move multiple cards)

### Quality goals
- Drag and drop feels immediate (under 100 ms feedback), at 60 fps
- No lost updates; clear handling of conflicts
- Large boards (thousands of cards) remain responsive
- Consistent ordering across clients
- Accessible: keyboard-operable board, announcements for moves
- [[BE]]Secure: permission checks on the server[[/BE]]

### Scale and performance assumptions
- Typical board: 5-10 columns, 20-100 cards per column; extreme boards have thousands of cards: paginate or virtualise columns
- Move operations must be small (cardId, targetColumnId, position) and idempotent
- Real-time fan-out to a few to tens of collaborators per board

## The shape of the solution
The board is an editor for an ordered, nested structure: columns ordered within a board, cards ordered within a column. The core design decisions are (1) represent order in a way that supports concurrent inserts and moves without renumbering whole lists (fractional indexing, as with LexoRank-style ranks; Jira has publicly described a lexicographic rank, but do not claim its internals), (2) keep a normalised, signal-based store so every view of a card updates from one place, (3) apply user actions optimistically and reconcile with the server, using entity versions to detect conflicts, and (4) deliver collaborator changes in real time over a WebSocket with per-board sequence numbers. Angular features are lazy loaded per board; Angular CDK DragDrop handles pointer interaction while the store owns the data. The server remains the source of truth and authorises every operation.

## Organising the Angular application
- routes: 'boards' (list), 'boards/:boardId' (lazy board shell) with child 'card/:cardId' (drawer route so cards are deep-linkable)
- features/board: BoardPageComponent, ColumnComponent, CardComponent (OnPush), BoardToolbarComponent (filters), CardDrawerComponent
- features/board/dnd: DragDropHandlers using CDK cdkDropListGroup, cdkDropList, cdkDrag
- core/board-store: BoardStore (SignalStore with entities for columns and cards), BoardFacade
- core/realtime: BoardSocketService (WebSocket, reconnect, sequence)
- core/api: BoardApiService (REST)
- shared: rank utilities (fractional index), a11y announcer, permission directive

## Components and their responsibilities

### BoardPageComponent
Loads the board snapshot, connects to realtime on init, disconnects on destroy, hosts the horizontal list of columns.

### ColumnComponent
A drop list for its cards; renders cards sorted by rank; emits drop events to the facade; may virtualise when large.

### CardComponent
Presentational card preview (title, labels, avatars, due date); OnPush; draggable; has keyboard 'move' menu for accessibility.

### CardDrawerComponent
Edits card fields with debounced autosave and per-field version checks; shows comments and activity.

### BoardToolbarComponent
Filters state in signals and the URL query string; filtering is a pure computed on the store, not server calls, for small boards.

## Services and boundaries
- BoardFacade: moveCard(cardId, toColumnId, index), createCard, updateCard, filters signals, selectors (cardsByColumn), connection status.
- BoardApiService: GET /boards/:id (snapshot with version), POST /cards, PATCH /cards/:id (If-Match version), POST /cards/:id/move.
- BoardSocketService: connection, subscribe(boardId, lastSeq), events stream.
- OutboxService: pending mutations for offline or retry (optional).

## Choosing where state lives
A board is the textbook case for a normalised store: cards and columns are entities by id; columns hold cards by reference (card.columnId and card.rank). NgRx SignalStore (withEntities) is a good fit and keeps things signal-native; NgRx Store with Entity and Effects is equally valid if the team already uses it, or for strict action logging in a large Jira-like product. Selectors/computed: cardsByColumn = group by columnId sorted by rank; filtered views apply filter predicates. UI state (drawer open, drag in progress) is component-local. RxJS in effects/methods for socket streams, debounced autosave and retries. Do not store a nested tree (board.columns[].cards[]) as the source of truth: a move would require rewriting two nested arrays and merging real-time updates becomes error-prone.

## Communicating with the application
REST for loading the board snapshot {board, columns, cards, version/seq}, creating and updating entities, and moves. [[BE]]Mutations carry a clientMutationId (idempotency key) and the entity's version via If-Match or in the body; the server responds with the new version or 409/412 on conflict.[[/BE]] Use cursor pagination for large columns and for comments/activity. WebSocket for real-time deltas: {seq, type: 'card.moved'|'card.updated'|..., payload, actorId, clientMutationId}. Attachments upload via pre-signed URLs.

## Real-time behaviour
One WebSocket per board view (or multiplexed per tab). The server assigns a monotonically increasing sequence number per board. The client tracks lastSeq: apply when seq == lastSeq + 1, ignore duplicates, and on a gap or reconnect request replay since lastSeq or refetch the snapshot. The sender's own echo (matching clientMutationId) confirms its optimistic change instead of being applied twice. Presence (who is viewing, who is dragging a card) is ephemeral and optional.

## Browser capabilities used
- Pointer Events/Touch (drag and drop via CDK)
- WebSocket
- IntersectionObserver (lazy load long columns, activity feed)
- IndexedDB (offline outbox, cached board)
- BroadcastChannel (sync tabs)
- History/Router (deep-linkable card routes)
- Clipboard API (copy card link)
- File API and fetch/XHR with progress (attachments)
- Notifications/Push (optional)

## The browser's responsibility\u2014and where it stops

The Angular application is responsible for:
- Optimistic reordering, immediate visual feedback and rollback
- Computing a candidate rank locally for responsiveness (the server may normalise)
- Filtering and sorting loaded data
- Presenting conflicts and offering resolution
- Keyboard and screen reader operation of moves

[[BE]]The backend remains authoritative for identity, permissions, persistence, shared ordering/consistency, and business rules.[[/BE]] The browser can provide immediate feedback and hide unavailable actions, but it must treat server responses as authoritative and recover gracefully when a request is rejected.

## A user journey, step by step

### 1. Load board
GET /boards/:id returns columns and cards with versions plus the board's current seq. The store normalises into entity maps. The socket then subscribes with lastSeq so no events between snapshot and subscription are missed.

### 2. User drags a card
CDK emits cdkDropListDropped with previousContainer, container, previousIndex, currentIndex. The facade determines the target column and neighbours (the cards at index-1 and index in the destination sorted by rank).

### 3. Compute rank locally
A new rank is computed between the neighbours' ranks (fractional indexing), e.g. a string or number strictly between them, so only the moved card changes. If there are no neighbours, use a default start/end rank.

### 4. Optimistic update
The store snapshots the card's previous {columnId, rank, version}, applies the new values immediately; the UI re-sorts and the card appears in place with a subtle 'saving' indicator.

### 5. Send mutation
POST /cards/:id/move {toColumnId, rank, baseVersion, clientMutationId}. The server validates permissions and rules, checks the version, assigns the final rank (may adjust if it collides), increments the version and persists.

### 6. Ack or conflict
Success: the response (or echoed event) carries the canonical rank and new version; the store replaces optimistic values and clears 'saving'. Conflict (409/412 because someone else changed the card): the client refetches the card, rolls back or re-applies the user's intent if still valid, and shows a notice.

### 7. Broadcast
[[BE]]The server publishes {seq, type:'card.moved', cardId, columnId, rank, version, actorId, clientMutationId} to all subscribers.[[/BE]]

### 8. Other clients apply
Clients check seq ordering, ignore events whose version is not newer than the stored card version, then update the entity; the card animates to its new place. If a user is currently dragging that same card, the UI can defer the remote update until the drop completes, then reconcile.

### 9. Reconnect
On disconnect the board shows a 'reconnecting' state but stays usable. On reconnect, the client sends lastSeq; the server replays missed events or instructs a snapshot reload. Pending mutations in the outbox are resent with the same clientMutationId so duplicates are harmless.

## Angular implementation approach
Let CDK handle the drag interaction and keep all data decisions in the store. Use fractional ranks so a move changes one record. Use per-entity versions and idempotency keys. Treat remote events and optimistic changes uniformly through store methods that compare versions. Use OnPush cards and track by id. Provide keyboard-accessible alternatives to dragging.

## Concepts worth understanding

### Ordering with fractional indexing (LexoRank-style ranks)

**What it is.** Each item stores a sortable rank value; to insert between two items you generate a rank between their ranks, so only the inserted or moved item changes. Production systems use lexicographically ordered strings to avoid precision loss; periodic rebalancing rewrites ranks when gaps become too small.

**Why it matters.** Using array indexes as order means every move renumbers all following items; concurrent moves conflict across many records, and real-time messages become large.

**How it works.** The client computes a candidate rank between the previous and next neighbours of the drop position; the server validates and may adjust; the move touches a single row (card.columnId and card.rank). Two users concurrently inserting into the same gap can produce equal ranks; the server breaks ties deterministically (for example rank then id) or reassigns. Numeric midpoints eventually run out of floating point precision after many inserts at the same spot; string-based ranks extend by appending characters. Jira has publicly described using a lexicographic rank (LexoRank) for issue ordering, but this knowledge base does not assert its details.

**Why this design uses it.** Ordered lists with frequent moves and concurrent edits: boards, playlists, layers, outlines.

**When it may be the wrong choice.** For small, rarely reordered lists an integer position column with renumbering may be simpler.

**Angular connection.** [[BE]]A rankBetween() helper on the client, a server-side normalisation job, and the store sorting by rank.[[/BE]]

**Trade-offs.**
- Rank growth and rebalancing complexity versus cheap single-row moves

### Optimistic updates with rollback and idempotent mutations

**What it is.** Apply the user's action locally right away, then confirm with the server; roll back if rejected.

**Why it matters.** Waiting for the server makes drag and drop feel laggy; but the server can reject (permissions, WIP limits, conflicts).

**How it works.** Snapshot the previous values of the affected fields; patch the store; mark the entity as 'saving'; send the mutation with a clientMutationId and baseVersion. On success replace with server values; on failure restore the snapshot and explain. Keep the idempotency key stable across retries so duplicates are harmless. Because real-time events can arrive before the HTTP response, the version guard (ignore events not newer than local version) prevents flicker and double application. For multiple pending changes to the same entity, serialise them (concatMap) so rollback does not clobber later optimistic changes.

**Why this design uses it.** Low-risk, reversible interactions.

**When it may be the wrong choice.** Do not use for irreversible, high-stakes mutations.

**Angular connection.** BoardStore.moveCard.

**Trade-offs.**
- Complex rollback logic but much better UX

### Concurrency control: versions, ETag/If-Match and conflict handling

**What it is.** Detect when an update was based on stale data.

**Why it matters.** Two people edit the same card; without checks, the later write silently overwrites the earlier one (lost update).

**How it works.** Each entity has a version (or ETag). Updates include If-Match (or baseVersion). The server compares; if different it returns 412 Precondition Failed (or 409 Conflict) with the current representation. The client then merges if changes touch different fields (field-level PATCH makes this common), or presents a conflict prompt. Combine with real-time events so clients usually have the latest version before they edit. For free-form text (description), simple versioning leads to conflicts; use a collaborative text approach (CRDT/OT) if simultaneous editing is common, or lock the field while someone is editing (soft lock via presence).

**Why this design uses it.** Any shared mutable entity.

**When it may be the wrong choice.** Not needed for append-only data such as comments.

**Angular connection.** CardEditor with If-Match header.

**Trade-offs.**
- More user-visible conflict states but no silent data loss

### Angular CDK drag and drop and accessible alternatives

**What it is.** CDK DragDrop provides directives (cdkDrag, cdkDropList, cdkDropListGroup) for pointer-based dragging, sorting and moving between lists.

**Why it matters.** Writing robust cross-device drag logic (touch, auto-scroll, placeholders, animations) is laborious.

**How it works.** cdkDropList emits cdkDropListDropped with previous/current container and indexes; you decide how to update data. Auto-scroll, previews and placeholders are built in. Pointer-only drag is inaccessible, so provide keyboard alternatives (for example Alt+Arrow keys or a 'Move to...' menu) that call the same facade method, and announce results via LiveAnnouncer or aria-live ('Card X moved to In Progress, position 3'). For very long columns combine with virtual scrolling carefully (CDK drag with virtual scroll has constraints; pagination or 'show more' can be simpler).

**Why this design uses it.** Kanban boards, sortable lists.

**When it may be the wrong choice.** Complex canvas-style freeform drag (use a dedicated library) or extremely large lists without virtualisation.

**Angular connection.** ColumnComponent handles the drop event and forwards it to the facade.

**Trade-offs.**
- CDK is Angular-friendly but needs extra work for accessibility and virtualisation

### Real-time sync with sequence numbers and echo handling

**What it is.** Broadcasting changes to all clients on a board with ordering and duplicate protection.

**Why it matters.** Collaborators must see changes quickly; reconnects cause gaps; the sender receives its own change back.

**How it works.** Server assigns a board-level seq; clients apply only seq == lastSeq + 1; gaps trigger replay or snapshot; echoes are recognised by clientMutationId and entity version. A WebSocket carries events; SSE could suffice for one-way updates, but the same channel often carries presence and subscriptions. The transport does not resolve conflicts; versions and the server's authoritative ordering do. [[BE]]For many servers, a pub/sub backplane (Redis, Kafka, NATS) fans out events; Angular is unaware.[[/BE]]

**Why this design uses it.** Collaborative tools.

**When it may be the wrong choice.** Single-user apps.

**Angular connection.** BoardSocketService and BoardStore.applyRemote.

**Trade-offs.**
- Stateful connections and replay storage versus instant collaboration

### Normalised state and derived views

**What it is.** Cards and columns stored by id; views derived with computed signals.

**Why it matters.** The same card appears in a column, search results, drawer, activity and notifications.

**How it works.** Entity maps plus computed selectors (cardsByColumn, filtered views) mean one update changes every view. Filtering and sorting in computed signals recalculates only when dependencies change. For very large boards, move heavy filtering to a worker or the server and paginate columns.

**Why this design uses it.** Boards and any multi-view entity UI.

**When it may be the wrong choice.** Very small apps.

**Angular connection.** BoardStore.

**Trade-offs.**
- Mapping layer, but consistent updates

## Performance
- Use OnPush and track by id for columns and cards; keep CardComponent presentational so a single card update re-renders one card.
- Computed selectors group and sort cards per column: avoid recomputing the entire board for a single change by structuring selectors per column when boards are large.
- Large columns: paginate ('load more'), virtualise with fixed card heights where drag and drop is not needed, or collapse columns; test CDK drag with virtual scroll constraints.
- Throttle presence and drag-position broadcasts; send only the drop result, not every pointer move.
- Lazy load the card drawer, rich text editor and attachment viewers (@defer or route-level).
- Debounce autosave per field and batch multiple field changes.
- Avoid layout thrash during drag: use transforms (CDK does) and avoid heavy computed values bound to the dragged item.
- Image previews: thumbnails via NgOptimizedImage and CDN resizing.

## Reliability and failure handling
- Optimistic changes carry a clientMutationId so retries are idempotent; keep pending mutations in an outbox (IndexedDB) for offline resilience.
- On 409/412, refetch the authoritative entity, roll back or re-apply the user's intent, and tell the user what happened.
- Sequence gap detection with replay or snapshot reload; show connection status.
- Reconnect with exponential backoff and jitter; resend pending mutations after reconnect.
- Handle deleted entities (404): remove from the store and close the drawer politely.
- Rank collisions or exhaustion: server normalises ranks; client resorts on the authoritative event.
- Show per-card 'saving' and failed states with retry.

## Security
- Permissions are enforced by the server on every mutation and event subscription; hide UI for unauthorised actions but never rely on it.
- Subscribe authorisation: a user must not receive events for boards they cannot read; validate on socket subscribe and on each fan-out.
- Sanitise rich text (descriptions, comments) with a robust sanitiser; Angular's sanitisation protects bindings, but stored HTML from editors needs server and client sanitisation; avoid bypassSecurityTrustHtml.
- [[BE]]Attachments: validate type and size, scan server-side, serve from a separate origin with safe headers; use short-lived pre-signed URLs.[[/BE]]
- [[BE]]Idempotency keys must be scoped per user; the server prevents replay across users.[[/BE]]
- CSRF protection for cookie-based sessions; CORS configured for the app origin; secure WebSocket authentication (ticket and Origin check).
- Audit logs for sensitive changes.

## Accessibility
- Provide keyboard alternatives for drag: focus a card, press a key to 'pick up', arrows to move, Enter to drop; or a 'Move to column' menu; announce each step with aria-live.
- Columns as lists/regions with accessible names; cards as list items with descriptive labels; focus management when the drawer opens/closes.
- Do not rely on colour for labels; include text; sufficient contrast for status colours.
- Respect prefers-reduced-motion for drag animations.`,reviewQuestions:[{question:`How do you persist the order of cards so concurrent moves do not break?`,answer:`Store order as a sortable rank on each card rather than as array indexes. When a card is dropped between neighbours A and B, compute a rank strictly between rank(A) and rank(B), so the move changes exactly one record (card.columnId and card.rank). Two users reordering different cards never touch the same records, and users inserting into the same gap just produce two ranks the server can tie-break (rank then id) or normalise. Floating point midpoints lose precision after many inserts at the same position, so production systems use lexicographic string ranks (a fractional indexing library) and occasionally rebalance ranks on the server, broadcasting the updates. The client's rank is a prediction; the server is authoritative and returns the canonical rank in the response and the event, which the store applies using the version guard.`},{question:`Two users drag the same card to different columns at the same time. What happens?`,answer:`Both clients optimistically show the card in their chosen column. The server processes the two move mutations in arrival order. The first succeeds and increments the card's version; the second carries the old baseVersion, so the server rejects it with 409 or 412 (or, if the product chooses last-writer-wins for moves, accepts it and the later move wins). The losing client rolls back its optimistic change, receives the winning state through the real-time event (or by refetching the card) and shows a message such as 'This card was moved by Alex.' If the product prefers not to reject moves, it can adopt last-write-wins semantics explicitly for position changes while still using version checks on fields like title or description. WebSockets only deliver the events; resolving the conflict is the version check and server ordering.`},{question:`Why a normalised store instead of nested columns with cards?`,answer:`With a nested structure, a move requires removing a card from one nested array and inserting it into another, and merging a real-time update requires locating the card inside the tree; any other view (search results, drawer, activity) needs its own copy to patch. In a normalised store, a card is one entity by id with columnId and rank; a move is a single field update; real-time events upsert one entity; every view derives from computed selectors (cardsByColumn) and updates automatically. It also simplifies version checks (per entity) and optimistic rollback (restore the previous field values). The trade-off is a small mapping layer and selectors, which signals' computed handle well. NgRx SignalStore's withEntities or NgRx Entity provide the adapter operations.`},{question:`How do you implement optimistic drag and drop with rollback?`,answer:`On the drop event, forward the intent (cardId, target column, index) to the store. The store finds the neighbours in the destination, computes a rank, snapshots the card's previous columnId and rank, and patches the entity immediately with a saving flag so the UI updates in the same frame. It then sends the mutation with baseVersion and a clientMutationId. On success it replaces the optimistic values with the server's canonical rank and version. On failure it restores the snapshot and shows a message; for 409/412 it also refetches the card. To avoid conflicts between rapid successive moves of the same card, serialise them (concatMap per card) so a rollback of the first cannot overwrite the second. Echoes of our own mutation arriving over the socket are ignored by the version guard.`},{question:`How do you keep the board in sync across users in real time?`,answer:`Open one WebSocket per board; after the REST snapshot (which includes the board's current seq), subscribe with lastSeq. The server assigns a monotonically increasing seq per board and broadcasts each change with the entity's new version and the actor's clientMutationId. The client applies events only if seq is the next expected value, ignores duplicates and, on a gap, asks for a replay or reloads the snapshot. Events whose entity version is not newer than the local one are ignored, which covers echoes and late messages. On disconnect, show a reconnecting state, retry with exponential backoff and jitter, resubscribe with lastSeq and resend pending mutations (idempotent by clientMutationId). SSE could also deliver updates if mutations stay on REST, but WebSockets are convenient when presence and subscriptions share the channel. [[BE]]Scaling across servers relies on a backend pub/sub backplane, such as Redis pub/sub or Kafka, which Angular never accesses.[[/BE]]`},{question:`How would you make drag and drop accessible?`,answer:`Pointer dragging excludes keyboard and many assistive technology users, so provide an equivalent, not just a fallback. Make cards focusable; support a keyboard interaction (for example Space to pick up, arrow keys to move between positions and columns, Enter to drop, Escape to cancel) or a 'Move to...' menu offering column and position choices. Both paths call the same facade method as the drag handler. Announce each action through an aria-live region or the CDK LiveAnnouncer: 'Picked up Fix login bug, position 2 of 5 in To Do; moved to In Progress, position 1 of 3; dropped.' Keep focus on the moved card after the update. Ensure visible focus styles and that status is not conveyed by colour alone.`},{question:`How would you handle a column with 5,000 cards?`,answer:`First question the product design: 5,000 cards in one column is a poor working set, so offer filters, swimlanes, WIP limits and archiving. Technically: load the column in pages with cursor pagination and a 'load more' control (or load on scroll with IntersectionObserver), keep per-card components lightweight with OnPush and track by id, and consider CDK virtual scrolling with fixed card height for read-heavy views. CDK drag and drop has constraints with virtualised lists (items outside the rendered window cannot be targets), so for drag-heavy boards a cap plus pagination or a separate 'backlog' list often works better. [[BE]]Server-side filtering and search avoid downloading everything.[[/BE]] Remember that infinite scrolling limits data loaded while virtual scrolling limits DOM; choose per need. Measure before optimising.`},{question:`Would you use NgRx here? Compare with SignalStore, signals and RxJS.`,answer:`The board has real shared, normalised domain state with optimistic updates, real-time events and cross-view consistency, so a structured store is justified. NgRx SignalStore with withEntities gives that with little ceremony and native signals; NgRx Store with Entity, Actions and Effects is a good choice if the organisation wants strict unidirectional flow, DevTools and action logs across a large Jira-scale product. Plain signals in services work for smaller apps but you would reimplement the entity adapter. RxJS remains essential inside the store methods or effects for debounced autosave, retries, socket streams and concatMap ordering. Component-local state (drawer open, hover) stays in component signals. The correctness of collaboration comes from versions, sequence numbers and server ordering, not from the state library.`},{question:`How do you handle offline edits on a board?`,answer:`Cache the last board snapshot in IndexedDB so the board opens offline in a read-only or limited-edit mode. For edits, enqueue mutations in an outbox with clientMutationId and the base version, apply them optimistically and mark them as pending. On reconnect, replay in order; the server rejects stale ones with 409/412, in which case the client refetches the entity and either re-applies the user's intent if it does not conflict (field-level changes) or asks the user to resolve. Moves can be replayed because ranks are computed relative to neighbours, but neighbours may have changed, so recompute from the fresh state when possible. The service worker caches the app shell. Limit what is allowed offline (for example do not allow permission changes) and show clear status. Clear the outbox and cache on logout.`},{question:`How do you cache board data and prevent stale views?`,answer:`Different layers have different jobs. In the app, the store is the primary cache and the real-time channel keeps it fresh; on revisiting a board, show the cached state immediately and revalidate (fetch the snapshot, compare seq, replay or replace). HTTP: the snapshot endpoint is private, so use Cache-Control: private, no-cache with an ETag (version/seq) so revalidation is cheap (304). Static assets are hashed and immutable via CDN. A CDN must not cache private board data. Service worker: cache the shell and optionally the latest snapshot for offline. [[BE]]Redis is a backend technology: it may cache board snapshots, hold presence or serve as the pub/sub backplane; Angular never connects to it.[[/BE]] Staleness is controlled by sequence numbers and versions, not by TTL alone.`}]},{id:`sd-10`,sourceId:`FSD-10`,title:`E-Commerce Frontend (Amazon)`,difficulty:`advanced`,chapter:`# E-Commerce Frontend (Amazon)

*Advanced \xB7 FSD-10*

## The problem
Design the frontend of a large e-commerce site: home and category pages, search with filters and facets, product detail pages (PDP) with galleries, reviews and recommendations, a cart, a multi-step checkout, and an order history. Traffic is enormous and spiky (sales events), many visitors arrive from search engines and ads on mobile devices, and conversion is directly tied to speed and trust. The frontend must deliver fast first paint (Core Web Vitals) and good SEO on catalogue pages, keep filters and search state in the URL, handle prices and stock that change, manage a cart for guests and signed-in users, run a secure checkout in which the frontend never decides price, stock, payment success or authorisation, and remain accessible and internationalised.

## What the frontend must deliver

### Users
- Anonymous shoppers arriving from search/ads (SEO and first load critical)
- Returning logged-in customers
- Mobile users on variable networks
- Customer support and sellers (out of scope here)

### Core capabilities
- Home and category browsing with personalised modules
- Search with typeahead, filters/facets, sorting, pagination
- Product detail: images/video gallery, variants (size/colour), price, delivery estimate, stock state, reviews and Q&A, recommendations
- Cart: add/update/remove, save for later, guest cart merging on login
- Checkout: address, delivery options, payment, review, confirmation
- Order history and tracking
- Wishlist, ratings and reviews submission
- Localisation: language, currency, number/date formats, right-to-left support
- A/B tests and feature flags

### Quality goals
- Fast LCP, low CLS and INP on category and product pages (Core Web Vitals)
- SEO: crawlable HTML, structured data, canonical URLs
- Resilience: partial failures (recommendations down) must not break the page
- Security and PCI scope minimisation
- Accessibility (WCAG) in forms, galleries and filters
- Observability: real-user monitoring, error tracking
- Scalability: aggressive caching of public pages with correct handling of personalisation

### Scale and performance assumptions
- Catalogue pages are read-heavy and highly cacheable: CDN-level caching with short TTL plus stale-while-revalidate
- Personalised and volatile parts (price promotions, stock, cart count, recommendations) are fetched separately and must not block first paint
- Search result pages may have dozens of images; use responsive images, lazy loading and explicit dimensions
- Checkout endpoints must be idempotent and low-latency; avoid heavy JavaScript on the critical path

## The shape of the solution
Split pages into a cacheable, SEO-critical core (title, images, description, base price, structured data, server-rendered with Angular SSR or prerendering and cached at the CDN) and dynamic islands (personalised price, stock and delivery estimate, recommendations, cart count, reviews submission) loaded after first paint, using @defer blocks and client-side requests. Routes are lazy loaded per area (catalogue, product, cart, checkout, account) so that checkout JavaScript is separate from browsing JavaScript. State management is layered: URL state for search/filter/sort (shareable and crawlable), server state for catalogue data (resources/HttpClient with caching), a CartStore for cart state (signals/SignalStore) with optimistic updates but server validation, and local UI state in components. The cart and checkout are server-authoritative: the backend computes totals, taxes, shipping, promotions and stock reservation; the frontend renders what the server returns.

## Organising the Angular application
- routes: '' (home), 'c/:category' (listing), 's' (search results), 'p/:slug/:id' (product), 'cart', 'checkout' (guarded lazy children: address, delivery, payment, review), 'account/orders'
- features/catalogue: ListingPageComponent, FilterPanelComponent, ProductCardComponent, PaginationComponent
- features/product: ProductPageComponent, GalleryComponent, VariantSelectorComponent, PriceBlockComponent (deferred), ReviewsComponent (deferred), RecommendationsComponent (deferred on viewport)
- features/cart: CartPageComponent, MiniCartComponent
- features/checkout: AddressStepComponent, DeliveryStepComponent, PaymentStepComponent (hosted fields), ReviewStepComponent
- core/search: SearchStateService (URL <-> filters), SearchApiService
- core/cart: CartStore, CartApiService
- core/seo: SeoService (title, meta, canonical, JSON-LD)
- core/i18n: LocaleService, currency/number formatting via Intl
- core/http: interceptors (auth, locale header, error, retry)

## Components and their responsibilities

### ListingPageComponent
Reads URL query params as the source of truth, requests results (httpResource or RxJS), renders cards and facets, supports pagination (with canonical URLs) and filter changes without full reloads.

### FilterPanelComponent
Facet controls (checkboxes, ranges); updates the URL; accessible with fieldset/legend and live result counts.

### ProductPageComponent
SSR-rendered core; hydrates; hosts deferred islands; manages the selected variant.

### GalleryComponent
Responsive images with NgOptimizedImage; zoom and thumbnails lazy; keyboard accessible.

### CartStore/MiniCart
Cart state; optimistic quantity changes; always reconciles with server totals.

### Checkout step components
Form steps with validation; payment through the provider's hosted fields; no raw card data.

## Services and boundaries
- CatalogFacade: listing/search queries and facets.
- ProductFacade: product data, variant availability, price (server), delivery estimate.
- CartFacade: addItem, updateQty, removeItem, applyCoupon, mergeGuestCart; signals for items, totals (server-provided), pending state.
- CheckoutFacade: step state machine, address validation, payment intent, place order (idempotent).
- SeoService: sets title/description/canonical/Open Graph and JSON-LD structured data on the server and client.

## Choosing where state lives
URL state for search, filters, sort and page: a single source of truth that makes pages shareable, crawlable and back-button friendly; derive signals from the router (withComponentInputBinding for query params as inputs) and update the URL on user actions. Catalogue and product data are server state: use httpResource (resource APIs are documented as stable since Angular v22; check your version) or HttpClient with caching and cancellation (switchMap) when query params change. Cart is shared application state needed in the header, product pages and checkout: a signal-based store (NgRx SignalStore or a service) is appropriate; NgRx Store is justified if the organisation requires strict action logs or many cross-feature interactions. Checkout flow state is a state machine (discriminated union) scoped to the checkout route. Do not put server-owned values like totals into client-computed state; display server responses.

## Communicating with the application
REST/GraphQL (a BFF often aggregates microservices): catalogue and search (GET, cacheable), product detail (GET), price and availability (GET, short TTL or no-store), cart (authoritative POST/PATCH/DELETE with idempotency), checkout (POST with idempotency key), orders (GET). Public catalogue responses use Cache-Control: public with s-maxage and stale-while-revalidate at the CDN; user-specific data is private/no-store. [[BE]]Payment: the provider's hosted fields/redirect; the provider webhook calls the backend; the frontend polls the order status.[[/BE]] Real-time: usually unnecessary; if showing live stock urgency ('Only 2 left') use polling or SSE at low frequency and treat it as advisory.

## Real-time behaviour
Mostly not required. Optional uses: order tracking updates (SSE or polling), live price drops or stock changes on the PDP (SSE with throttling), chat support (WebSocket). Evaluate cost versus value: for most e-commerce pages, a short TTL with revalidation and a final authoritative check at add-to-cart/checkout is cheaper and more robust than pushing updates.

## Browser capabilities used
- IntersectionObserver (lazy images, deferred blocks)
- History/Router (URL state)
- Intl API (currency, number, date, plural, list formatting)
- Payment Request API (optional wallets)
- Web Share API
- localStorage (guest cart id, recently viewed, small preferences)
- IndexedDB/Service Worker (offline shell, optional)
- Page Visibility, Performance and PerformanceObserver (Web Vitals RUM)
- Fetch priority hints (fetchpriority) and resource hints (preconnect, preload)
- Credential Management/autocomplete attributes for checkout forms

## The browser's responsibility\u2014and where it stops

The Angular application is responsible for:
- Render catalogue and manage URL state
- Optimistic cart interactions with server reconciliation
- Client-side form validation for UX (never for security)
- Display prices as formatted by Intl from server-provided amounts and currency
- Collect payment through provider-hosted components

[[BE]]The backend remains authoritative for identity, permissions, persistence, shared ordering/consistency, and business rules.[[/BE]] The browser can provide immediate feedback and hide unavailable actions, but it must treat server responses as authoritative and recover gracefully when a request is rejected.

## A user journey, step by step

### 1. Request a category or product URL
The CDN returns a cached, server-rendered HTML page if available (public content only). On a miss, the origin renders with Angular SSR, fetching catalogue data, and returns HTML with meta tags, canonical link and JSON-LD structured data; the CDN caches it with a short s-maxage and stale-while-revalidate.

### 2. Hydration
The browser paints HTML immediately (good LCP), loads the JavaScript, and hydrates. Server-fetched data is transferred so the client does not refetch it. Below-the-fold or personalised sections are deferred (@defer on viewport/idle).

### 3. Dynamic islands
After hydration, the client fetches personalised and volatile data: user-specific price/promo, delivery estimate by location, stock state, cart count, recommendations. These requests are independent; failures degrade only their block.

### 4. Search and filters
User actions update the URL query parameters; the listing reacts to the URL, cancelling in-flight requests when parameters change (switchMap or resource cancellation) so stale results cannot appear. Facet counts and results come from one response to keep them consistent.

### 5. Add to cart
[[BE]]The CartFacade applies an optimistic update (quantity +1, pending indicator), sends POST /cart/items with an idempotency key; the server validates stock/limits and returns the full cart with authoritative totals; the store replaces local values.[[/BE]] On failure, roll back and show the reason (out of stock, limit reached).

### 6. Guest to signed-in
A guest cart is identified by a server-issued cart id (cookie or token). On login, the frontend asks the backend to merge guest and user carts (server logic), then reloads the cart.

### 7. Checkout steps
The checkout route (lazy, guarded) walks through address, delivery, payment and review as a state machine. Each step posts to the server, which re-validates stock, price and addresses and returns an updated checkout summary.

### 8. Payment
The frontend obtains a payment intent/session from the backend and renders the provider's hosted fields (or redirects). Card data goes directly to the provider. The user confirms; 3-D Secure may redirect.

### 9. Place order
POST /orders with an idempotency key (same key on retry or double click). The server creates the order, captures or confirms the payment, and returns an order id with status pending or confirmed. [[BE]]The provider's webhook may finalise the state asynchronously.[[/BE]]

### 10. Confirmation
The frontend shows the order page using server state, polling the order status when it is pending. It never declares success based on client-side events alone. The cart is cleared by the server after order creation.

## Angular implementation approach
Use SSR for public catalogue pages with careful caching rules, hydration and @defer islands. Make URL the state of search. Keep the cart store simple but server-authoritative. Use NgOptimizedImage and lazy routes to protect Core Web Vitals. Use idempotency keys on state-changing calls. Provide good error boundaries so one failing widget does not break the page.

## Concepts worth understanding

### Server-side rendering, prerendering and hydration for catalogue SEO and LCP

**What it is.** SSR renders HTML on the server so crawlers and users receive content immediately; hydration reuses that DOM on the client instead of rebuilding it; prerendering generates HTML at build time for stable pages.

**Why it matters.** Search engines and social crawlers may not execute JavaScript reliably; users on slow devices wait for large bundles before seeing content, hurting LCP and conversion.

**How it works.** Angular SSR (ng add @angular/ssr) renders routes on a Node server or at build time; provideClientHydration reuses server HTML; HttpClient responses are transferred to avoid duplicate requests; browser-only code runs after render (afterNextRender) or behind platform checks. Incremental hydration with @defer (hydrate on viewport/interaction) can delay hydrating non-critical sections (verify availability in your Angular version). Cache SSR output of public pages at the CDN (Cache-Control: public, s-maxage, stale-while-revalidate) and never include user-specific data in the cached HTML; add personalisation after hydration via client requests. SEO details: unique titles/descriptions, canonical URLs, structured data (JSON-LD), crawlable pagination links, sitemaps, correct status codes (404 and redirects).

**Why this design uses it.** Public catalogue pages, landing pages, content that needs to rank.

**When it may be the wrong choice.** Authenticated account and checkout pages need no SEO; render them client-side to save server cost and avoid caching risks.

**Angular connection.** SeoService, @defer islands, provideClientHydration.

**Trade-offs.**
- Server cost and complexity versus speed and SEO

### Caching public pages versus personalised data (browser, CDN, Redis)

**What it is.** Separate cacheable public content from per-user dynamic content, and apply different caches to each.

**Why it matters.** Caching everything risks showing wrong prices or other users' data; caching nothing cannot survive peak traffic.

**How it works.** [[BE]]CDN: cache public HTML and API responses (catalogue, category pages) with s-maxage (for example 60-300 s) plus stale-while-revalidate and purge by tag/URL on price or content changes; Vary on language/currency if the same URL differs by header (or put locale in the URL, which is simpler and more cacheable).[[/BE]] Browser cache: static assets immutable; API GET responses per Cache-Control; personalised responses private/no-store. Service worker: app shell and static assets; avoid caching prices and cart. [[BE]]Redis: backend-only for hot product data, session/cart storage, rate limiting and inventory counters; Angular never connects to Redis.[[/BE]] Personalisation: render a generic page, then fetch user-specific pieces client-side with Authorization or cookies; never allow shared caches to store responses that depend on cookies unless the cache key accounts for it. Prices and stock: use short TTLs plus a final authoritative check at add-to-cart and checkout.

**Why this design uses it.** Every high-traffic read-heavy site.

**When it may be the wrong choice.** Do not cache cart, checkout, account or any Set-Cookie responses in shared caches.

**Angular connection.** Server sets Cache-Control; Angular does not control CDN caching, but it affects the design (islands for personalised data). Angular service worker dataGroups for selected GET APIs when appropriate.

**Trade-offs.**
- Stale price risk versus load; mitigate with short TTL and authoritative checks

### Search state in the URL and stale-result prevention

**What it is.** Search query, filters, sort and page are encoded in URL parameters, which drive data loading.

**Why it matters.** Users share and bookmark searches; crawlers index category/filter pages; the back button must work; rapid filter changes cause out-of-order responses.

**How it works.** Router query params are the single source of truth; components read them as inputs/signals; user actions navigate with queryParamsHandling: 'merge'. Data loading reacts to param changes and cancels the previous request (switchMap, or resource cancellation), so older responses are discarded. Debounce free-text input before updating the URL; reset page to 1 when filters change; use replaceUrl for typeahead keystrokes to avoid flooding history. Facets and results come in one response to avoid inconsistent counts. Pagination: use page parameters with real links (crawlable) and rel canonical; infinite scrolling should still expose paginated URLs for SEO.

**Why this design uses it.** Any listing or search UI.

**When it may be the wrong choice.** Ephemeral UI state (a dropdown open) does not belong in the URL.

**Angular connection.** ListingPageComponent.

**Trade-offs.**
- URL design effort and canonicalisation rules for SEO

### Cart and checkout correctness: server authority, idempotency and payment

**What it is.** The cart and checkout are workflows whose truth lives on the backend: prices, promotions, taxes, shipping, stock reservation and payment status are computed and validated there.

**Why it matters.** A browser can be manipulated (modified prices, replayed requests, double clicks); network failures cause retries; payment may complete after the user leaves.

**How it works.** The frontend sends intents (add item, set quantity, place order) and renders server responses. [[BE]]Idempotency keys (a unique key per attempt in an Idempotency-Key header or body) make retries safe: the server returns the original result for a repeated key.[[/BE]] Double-click protection (exhaustMap, disabled buttons) is UX; idempotency is the real protection. Stock: the PDP may show 'in stock', but only checkout or an inventory hold on the server guarantees availability; handle 'out of stock at checkout' as an expected path. [[BE]]Payment: use provider-hosted fields or redirects so card data does not touch your servers or JavaScript (reducing PCI DSS scope); the provider sends a signed webhook to the backend; the frontend polls order status.[[/BE]] Never mark an order paid from a client-side callback. Guest cart merging is a server operation after authentication.

**Why this design uses it.** All transactional flows.

**Angular connection.** CartStore and CheckoutFacade.

**Trade-offs.**
- More server round trips versus correctness and safety

### Image optimisation and layout stability for product listings

**What it is.** Responsive, correctly sized, lazily loaded images with reserved space.

**Why it matters.** Product grids are image-heavy; large unoptimised images slow LCP; missing dimensions cause CLS.

**How it works.** NgOptimizedImage with ngSrc, width/height, priority for the LCP image only, default lazy loading for the rest, sizes and srcset via an image CDN/loader (AVIF/WebP with fallbacks), placeholder (dominant colour or blur), fixed aspect-ratio containers. Gallery thumbnails load on demand; zoom images load on interaction. Use fetchpriority and preconnect to the image CDN.

**Why this design uses it.** Always on catalogue pages.

**Angular connection.** ProductPageComponent and card components.

**Trade-offs.**
- Needs image pipeline and metadata

### Deferred loading, lazy routes and bundle discipline

**What it is.** Loading only the JavaScript needed for the current view, and deferring non-critical template sections.

**Why it matters.** Heavy bundles hurt INP and LCP, especially on mid-range mobile devices; checkout code should not penalise browsing.

**How it works.** Lazy routes via loadComponent/loadChildren; @defer (on viewport | on idle | on interaction) for reviews, recommendations and heavy widgets with placeholders sized to avoid CLS; preloading strategies for likely next routes (cart, checkout) after idle; third-party scripts (analytics, A/B testing) loaded asynchronously and measured; bundle budgets in angular.json to fail builds on regressions.

**Why this design uses it.** Always.

**When it may be the wrong choice.** Avoid deferring above-the-fold critical content.

**Angular connection.** ProductPageComponent.

**Trade-offs.**
- Request waterfalls if overused; measure

### Internationalisation and formatting with Intl

**What it is.** Presenting language, currency, numbers and dates appropriately per locale.

**Why it matters.** Global shoppers expect local currency, formats, and RTL layouts; wrong formatting reduces trust.

**How it works.** Angular i18n (build-time translations with @angular/localize) or runtime libraries (such as Transloco or ngx-translate) provide translations; Intl.NumberFormat and DatePipe/CurrencyPipe format values using locale and currency codes; amounts should be sent as integers in minor units with a currency code from the server to avoid floating-point errors; use logical CSS properties and dir attributes for RTL. Put locale in the URL path for SEO (hreflang alternates) and cache-friendliness.

**Why this design uses it.** Multi-market products.

**When it may be the wrong choice.** Single-locale apps (still keep formatting disciplined).

**Angular connection.** LocaleService provides the locale token; CurrencyPipe with server amounts.

**Trade-offs.**
- Build-time i18n multiplies bundles; runtime i18n adds payload and requires care

## Performance
- Optimise Core Web Vitals on category and product pages: SSR/prerender with CDN caching, priority LCP image, reserved space for images and deferred blocks, minimal JavaScript on first load, measure INP for filter interactions and add-to-cart.
- Split bundles: browsing, product, cart, checkout and account are separate lazy chunks; load heavy features (zoom, 360 viewer, reviews editor) on demand; set bundle budgets.
- Avoid request waterfalls: parallelise independent calls; use resource hints (preconnect to API/image/CDN domains, preload critical fonts/images).
- [[BE]]Third-party scripts (analytics, tag managers, A/B testing) are common performance killers: load async/defer, delay non-essential ones, avoid flicker from client-side experiments by using server-side or edge assignment.[[/BE]]
- Search: debounce typeahead, cancel stale requests, keep facet responses compact, paginate; consider virtual scrolling only if a single page renders hundreds of cards (infinite scrolling plus pagination URLs for SEO).
- Use OnPush and signals; make product cards lightweight and track by id; avoid heavy pipes in templates.
- Real-user monitoring (PerformanceObserver or the web-vitals library) with segmentation by device and network; synthetic tests in CI (Lighthouse).

## Reliability and failure handling
- Isolate failures: each deferred island has its own loading and error state; a failing recommendations service must not break the PDP.
- Retry safe GETs with exponential backoff; mutation retries only with idempotency keys.
- Cart conflicts: handle out-of-stock, limit reached, price changed ('price updated since you added this') by displaying the server's updated cart and an explanation.
- [[BE]]Checkout resilience: persist progress server-side (checkout session) so refreshes resume; handle payment redirect returns by reading order status from the server.[[/BE]]
- Timeouts and offline: show a clear offline banner; avoid placing orders offline; allow browsing cached pages if a service worker is used.
- Graceful handling of 401 mid-checkout: refresh the token or re-authenticate and resume without losing the cart.
- Feature flags with safe defaults and kill switches for risky features.
- Global error handler and logging (without PII) to an error tracking service.

## Security
- [[BE]]Never trust client-supplied prices, totals, discounts or stock; the backend recalculates everything and validates authorisation (IDOR protection on orders and addresses).[[/BE]]
- Payment: use hosted fields or redirect so card data never enters your DOM or servers; minimise PCI scope; use a CSP and restrict third-party script origins (payment SDK, analytics) because compromised scripts on checkout pages are a known attack vector; consider Subresource Integrity where possible.
- [[BE]]XSS: reviews, Q&A and product descriptions are untrusted or semi-trusted content; sanitise server-side and rely on Angular's sanitisation; avoid bypassSecurityTrustHtml; escape JSON-LD.[[/BE]]
- Authentication: access tokens in memory with refresh via HttpOnly cookies, or cookie sessions with CSRF protection (SameSite, Angular XSRF handling for same-origin); protect account pages with guards for UX and with server checks for security.
- CORS configured for the app origin only; credentials require explicit origins.
- Bot protection and rate limiting on login, search, cart and checkout endpoints; scraping and credential stuffing are common.
- Privacy and compliance: cookie consent, avoid logging PII, secure handling of addresses; set Cache-Control: no-store on pages containing personal data.
- Idempotency keys must be scoped to the authenticated user and expire.

## Accessibility
- Forms: associated labels, error messages linked with aria-describedby, correct autocomplete attributes for address/payment fields, focus the first error on submit, and avoid placeholder-only labels.
- Filters: fieldset/legend for groups, accessible names for checkboxes with counts, live region announcing result counts after changes.
- Gallery and carousels: keyboard operable, accessible names, pause controls for auto-rotation, and alt text; avoid keyboard traps in zoom overlays (use CDK FocusTrap carefully).
- Price and stock changes announced politely; do not convey status by colour alone; ensure touch targets are large enough; test with screen readers and zoom to 200 percent.`,reviewQuestions:[{question:`How would you make product and category pages fast and SEO-friendly?`,answer:`Treat the page as a cacheable core plus dynamic islands. The core (title, description, images, base price, structured data) is rendered with Angular SSR or prerendering, so crawlers and users get HTML immediately, and the CDN caches it with a short s-maxage and stale-while-revalidate. Hydration reuses the DOM and server-fetched data is transferred to avoid duplicate requests. The LCP image uses NgOptimizedImage with priority and explicit dimensions; other images are lazy loaded; placeholders reserve space to prevent layout shift. Personalised or volatile pieces (user-specific prices, delivery estimates, stock, recommendations, cart count) load after hydration through client requests, with @defer (on idle or viewport) and independent error states. Bundles are split by route and third-party scripts are controlled. SEO specifics: unique titles and meta descriptions, canonical URLs, JSON-LD Product structured data matching visible content, crawlable pagination links, sitemaps and correct status codes. Measure LCP, INP and CLS with real-user monitoring and Lighthouse in CI.`},{question:`How do you keep search and filters shareable and prevent stale results?`,answer:`Make the URL the source of truth: q, filters, sort and page live in query parameters. Components read them as inputs or signals and user actions navigate with queryParamsHandling 'merge' (resetting page to 1 on filter changes). The data request is derived from those parameters; when they change, the previous request is cancelled and its late response is ignored (switchMap, or the cancellation built into resources such as httpResource, which aborts stale loads). Debounce typed queries before updating the URL and use replaceUrl for keystrokes so history is not flooded. Results and facet counts come from one response to remain consistent. This gives shareable, bookmarkable, crawlable URLs and a working back button, and avoids the race where a slow earlier response overwrites a newer one.`},{question:`How do you handle the cart: optimistic updates, guests and merging?`,answer:`The cart lives on the server (so it persists across devices and sessions) and the frontend holds a copy. [[BE]]For interactions, apply a small optimistic change (quantity, pending state) for responsiveness, send the mutation with an idempotency key, and replace local state with the server's returned cart, which contains the authoritative totals, promotions and stock-adjusted quantities; roll back on failure and show the reason.[[/BE]] Serialise mutations on the same line so responses cannot reorder. Guests receive a server-issued cart id stored in a cookie (or token); on login the frontend calls an endpoint that merges the guest and user carts on the server, applying rules for duplicates and limits, then reloads the cart. Totals are never computed on the client for payment purposes. The header's cart count can come from the cart store and be refreshed on focus or via lightweight polling.`},{question:`What can the frontend not guarantee in checkout, and how do you design for it?`,answer:`It cannot guarantee price, promotions, stock availability, payment completion or authorisation: the browser is untrusted and state can change at any time. [[BE]]Design: the backend recalculates the cart and totals at every checkout step and at order placement, reserves stock or validates it at creation, authenticates and authorises every request (including object-level checks on orders and addresses), and creates orders idempotently using the client's idempotency key. Payments use provider-hosted fields or redirects; the provider notifies the backend by signed webhook; the frontend polls or subscribes to the order status and renders whatever the server says (pending, confirmed, failed).[[/BE]] The UI handles expected failure paths: out of stock, price changed, payment declined, 3-D Secure abandonment, session expiry. Client-side validation and disabled buttons are UX niceties, not controls.`},{question:`How do you prevent duplicate orders from double clicks or network retries?`,answer:`Use layers. UI: disable the Place Order button while the request is pending and use exhaustMap so extra clicks are ignored. Network: send an Idempotency-Key (generated once per checkout attempt, for example a UUID stored in the checkout state) with the order POST; if the request times out and the client retries, or the user refreshes and retries with the same key, the server returns the original order instead of creating another. Server: enforce uniqueness on the key per user with an expiry and make order creation transactional. Confirmation: after creation, poll the order status instead of assuming. Generate a new key only when the user changes the cart or after a terminal failure. The frontend alone cannot guarantee uniqueness; the backend contract is essential.`},{question:`What would you cache and where? Explain browser cache, CDN and Redis for this site.`,answer:`[[BE]]Public catalogue HTML and APIs: CDN with s-maxage (tens to a few hundred seconds) and stale-while-revalidate, purged on price/content updates; locale in the URL to keep cache keys simple.[[/BE]] Static assets: hashed filenames, Cache-Control public max-age one year immutable, in the browser and CDN. Personalised data (account, cart, checkout, orders): private or no-store, never in shared caches. [[BE]]Browser cache is per device and per user and follows response headers; the CDN is a shared edge cache between users and the origin; Redis is an in-memory store used by backend services to cache hot product data, store carts and sessions, hold inventory counters and rate limit counters. Angular can't talk to Redis, and mistaking it for a frontend cache is a common interview error.[[/BE]] Stale prices are mitigated with short TTLs and mandatory server revalidation at add-to-cart and checkout.`},{question:`How would you render 200 product cards on a listing page, and would you use infinite scroll or virtual scrolling?`,answer:`Prefer pagination with real URLs for SEO and shareability, with a moderate page size (24-48) and prefetching of the next page; infinite scroll can be layered on top while still exposing paginated URLs. Rendering cost is controlled by lightweight OnPush cards, track by id, responsive lazy-loaded images with reserved dimensions, and avoiding per-card heavy logic. Virtual scrolling solves a different problem (DOM size) and complicates accessibility, find-in-page and SEO, so I would use it only if profiling shows the DOM is the bottleneck, for example on endless-scroll mobile experiences. If infinite scroll is used, keep a 'Load more' fallback and preserve scroll position when navigating back (store results and scroll offset). Facets and result counts should update with the URL.`},{question:`How do you handle price and stock changes while the user browses?`,answer:`Accept staleness on listing pages (short CDN TTL), make the PDP price and stock islands fetch fresh data after hydration (no-store or very short TTL), and always validate authoritatively at add-to-cart and checkout. If a price changes between add-to-cart and checkout, the server's cart response includes the new price and a flag so the UI explains the change before the user pays. For high-demand items, optionally show low-stock hints refreshed by low-frequency polling or SSE, understanding they are advisory. Real-time push for every price is rarely worth the cost; a short TTL plus final validation is cheaper and sufficient. Never allow the client to submit prices; the server computes them.`},{question:`How do you structure state: signals, RxJS, NgRx?`,answer:`URL state for search and filters (Router); server state for catalogue data via httpResource or HttpClient with switchMap and caching; a signal-based CartStore (NgRx SignalStore or a service) for the cart because it is shared across header, PDP and checkout and needs optimistic updates and reconciliation; the checkout flow as a route-scoped state machine; component signals for local UI state. RxJS is used where streams matter: debounced typeahead, cancellation, polling order status, retries, exhaustMap for submit buttons. NgRx Store is appropriate if the organisation runs many teams on one app and needs strict conventions, DevTools and action logs, or if cart, user, notifications and experiments interact heavily; otherwise it adds boilerplate. Signals do not synchronise carts across devices; the server does.`},{question:`How would you handle A/B testing and personalisation without hurting performance or SEO?`,answer:`Assign experiment variants on the server or at the edge (cookie or header) so the first HTML is already the correct variant, avoiding client-side flicker and layout shift. Keep the cacheable core identical for crawlers (to avoid cloaking concerns, serve the same content to bots and users apart from experiments that do not change substantive content, per search engine guidelines) and apply personalised modules as deferred client-side islands. If the CDN caches HTML, include the variant in the cache key or restrict experiments to non-cached islands. Load experimentation SDKs asynchronously, evaluate flags once, and measure their impact on INP and LCP. Log exposure events without PII and handle consent requirements.`}]},{id:`sd-11`,sourceId:`FSD-11`,title:`Video Conferencing (Google Meet / Zoom-style, WebRTC)`,difficulty:`advanced`,chapter:`# Video Conferencing (Google Meet / Zoom-style, WebRTC)

*Advanced \xB7 FSD-11*

## The problem
Design the frontend of a browser-based video meeting: join a room with camera and microphone, see and hear other participants, share a screen, mute/unmute, switch devices, chat, raise hands, and adapt to poor networks. Meetings range from 1:1 calls to webinars with hundreds of participants. WebRTC is the browser technology for real-time media, but it only covers media transport and NAT traversal: signalling, room management, authorisation, recording and scaling to many participants are your responsibility. The frontend has to manage device permissions and lifecycle, negotiate peer connections robustly (including reconnects when the network changes), render a dynamic video grid without overloading the CPU, and degrade gracefully.

## What the frontend must deliver

### Users
- Participants joining from laptops and phones
- Hosts controlling the room (mute others, remove, record)
- Webinar attendees (view-only, large audience)
- Users on weak Wi-Fi or mobile networks

### Core capabilities
- Pre-join lobby with camera/mic preview and device selection
- Join/leave, participant list, active speaker highlighting
- Mute/unmute, camera on/off, screen sharing
- Video grid/spotlight layouts with pagination for large rooms
- In-meeting chat, reactions, raise hand
- [[BE]]Host controls and waiting room (server-enforced)[[/BE]]
- Network quality indicator and adaptive quality
- Reconnect after network switch
- [[BE]]Captions (optional), recording (server-side)[[/BE]]

### Quality goals
- End-to-end media latency typically a few hundred milliseconds
- Smooth UI with many tiles: bounded CPU and GPU usage
- Resilience to packet loss, bandwidth drops and network changes
- Privacy: explicit permission handling, clear indicators when camera/mic/screen are active
- Accessibility: keyboard operation, captions, screen reader announcements
- [[BE]]Security: authenticated rooms, encrypted media (DTLS-SRTP), server-side authorisation[[/BE]]

### Scale and performance assumptions
- A full mesh of peer connections (every participant to every participant) does not scale beyond a handful of people: use an SFU (selective forwarding unit) for groups
- Receive only what is visible: subscribe to a few high-quality streams plus low-quality thumbnails
- Large webinars: few publishers, many viewers; viewers may use a different delivery path (for example HLS/WebRTC fan-out) depending on the platform

## The shape of the solution
Three planes. (1) Signalling plane: a WebSocket to the room server carries join/leave, SDP offers/answers, ICE candidates, participant state and chat/control messages. WebRTC does not define signalling, so this is your protocol. (2) Media plane: RTCPeerConnection carries audio/video (SRTP over DTLS) between the browser and either a peer (1:1) or an SFU (groups). ICE gathers candidates using STUN to learn public addresses and TURN to relay when direct paths fail. (3) Control/state plane: REST for room creation, tokens, permissions, recordings. The Angular app is organised around a MeetingFacade that coordinates a SignalingService, a MediaDevicesService (getUserMedia/getDisplayMedia and device changes) and a ConnectionManager (peer connections, tracks, stats). Participants and their streams are exposed as signals to presentational tile components. With an SFU, the client typically keeps one peer connection for publishing and one for subscribing (or a single connection with multiple transceivers, depending on the platform); client SDKs (LiveKit, mediasoup-client, Janus, Twilio, etc.) wrap this, and in interviews you should explain what the SDK does for you.

## Organising the Angular application
- routes: 'join/:roomId' (lobby, lazy), 'room/:roomId' (meeting, lazy, guarded)
- features/lobby: PreviewComponent, DevicePickerComponent
- features/meeting: MeetingPageComponent, VideoGridComponent, ParticipantTileComponent (OnPush), ControlBarComponent, ChatPanelComponent, ParticipantsPanelComponent, NetworkIndicatorComponent
- core/media: MediaDevicesService, ActiveSpeakerService, StatsService
- core/rtc: ConnectionManager, SignalingService
- core/meeting: MeetingFacade, MeetingStore (participants, layout, chat)
- core/api: RoomApiService (REST: create room, get join token)

## Components and their responsibilities

### PreviewComponent
Requests getUserMedia, shows the local preview, handles permission states and device selection before joining.

### VideoGridComponent
Computes the layout (grid/spotlight), paginates tiles, and decides which participants are rendered with video; uses IntersectionObserver or visibility logic to pause off-screen video.

### ParticipantTileComponent
Attaches a MediaStream to a video element via srcObject, shows name, mute state, speaking indicator; OnPush.

### ControlBarComponent
Mute, camera, share, leave, raise hand; accessible buttons with pressed states.

### NetworkIndicatorComponent
Reads connection quality derived from getStats and shows warnings.

## Services and boundaries
- MeetingFacade: join(roomId), leave(), toggleMic(), toggleCamera(), startShare(), signals for participants, local state, connection state.
- [[BE]]SignalingService: WebSocket with reconnect, typed messages, message queue.[[/BE]]
- ConnectionManager: owns RTCPeerConnection(s), negotiation, tracks, ICE restart.
- MediaDevicesService: enumerateDevices, getUserMedia constraints, devicechange events, screen share.
- StatsService: periodic getStats sampling and quality scoring.
- RoomApiService: REST for tokens and room policy.

## Choosing where state lives
Participants and their media state are shared, frequently changing state; a signal-based MeetingStore (or SignalStore) works well: a map participantId -> {name, audioMuted, videoOn, speaking, stream, quality}. MediaStream objects are mutable browser objects and should not be deep-cloned or stored in NgRx; keep them in a plain Map owned by ConnectionManager and expose references through signals. RxJS handles the signalling stream, device change events, stats polling (interval), debounced speaking detection, and reconnection with backoff. NgRx adds little here; media objects and negotiation state machines do not fit a reducer model well. Signals do not synchronise participants' state across clients: the signalling server (and SFU) are the sources of truth.

## Communicating with the application
REST: POST /rooms, POST /rooms/:id/join returns a short-lived join token and ICE server configuration (STUN and time-limited TURN credentials). WebSocket signalling: join, offer/answer, candidate, participant-updated, mute-request, chat, raise-hand, room-closed. Media: RTCPeerConnection to the SFU. [[BE]]Webhooks: recording-finished or billing events from providers reach the backend, which updates the room and notifies the frontend via signalling; the browser never receives webhooks.[[/BE]]

## Real-time behaviour
Signalling over a WebSocket (bidirectional, low-latency control). Media over WebRTC. Data channels (RTCDataChannel) can carry chat, reactions or whiteboard data peer-to-peer or via the SFU, but routing control messages through the server is simpler to authorise and persist. [[BE]]For large webinars, chat and reactions are throttled and sampled server-side.[[/BE]]

## Browser capabilities used
- getUserMedia (camera/mic) and getDisplayMedia (screen share)
- MediaDevices.enumerateDevices and devicechange event
- RTCPeerConnection, RTCRtpSender/Receiver, RTCRtpTransceiver, RTCDataChannel
- RTCPeerConnection.getStats (quality metrics)
- Web Audio API AnalyserNode (local speaking detection)
- Permissions API (query camera/microphone state)
- WebSocket (signalling)
- Page Visibility API (reduce video when hidden)
- Picture-in-Picture API (optional), Screen Wake Lock API (keep screen on)
- Insertable Streams / WebRTC Encoded Transform (end-to-end encryption, availability varies)
- Web Workers (background effects, noise suppression via WASM, with ML models)
- Fullscreen API

## The browser's responsibility\u2014and where it stops

The Angular application is responsible for:
- Capture, encode and send local media; decode and render remote media
- Negotiate connections (SDP/ICE) and recover from network changes
- Handle permissions and device switching
- Choose which streams to subscribe to (visible tiles) and at what quality
- Show quality indicators and local controls

[[BE]]The backend remains authoritative for identity, permissions, persistence, shared ordering/consistency, and business rules.[[/BE]] The browser can provide immediate feedback and hide unavailable actions, but it must treat server responses as authoritative and recover gracefully when a request is rejected.

## A user journey, step by step

### 1. Lobby and permissions
The preview calls getUserMedia({audio:true, video:{...}}). The browser prompts; the app handles NotAllowedError (denied), NotFoundError (no device) and NotReadableError (device busy) with specific messages. Device lists from enumerateDevices expose labels only after permission is granted.

### 2. Join request
The app calls REST to obtain a join token and ICE server list (STUN plus short-lived TURN credentials). The server authorises the user (waiting room, password, lobby policies).

### 3. Open signalling
[[BE]]A WebSocket connects with the token (ticket) and Origin validation on the server.[[/BE]] The server replies with the current participant list and room state.

### 4. Create peer connection(s)
ConnectionManager creates RTCPeerConnection with the ICE servers, adds local tracks (addTrack/addTransceiver), and registers event handlers: icecandidate, track, connectionstatechange, iceconnectionstatechange, negotiationneeded.

### 5. Negotiate (SDP offer/answer)
On negotiationneeded one side creates an offer (createOffer, setLocalDescription) and sends it through signalling; the other sets it as remote description, creates an answer and returns it. Both sides exchange ICE candidates as they are gathered (trickle ICE). The 'perfect negotiation' pattern from the WebRTC specification/MDN handles glare (both sides offering at once) with polite/impolite roles.

### 6. Connectivity
ICE tries candidate pairs (host, server-reflexive via STUN, relayed via TURN) and selects a working pair. DTLS completes and SRTP media flows. connectionState moves to 'connected'.

### 7. Render remote media
The track event delivers a MediaStreamTrack; the app wraps tracks in a MediaStream per participant and sets video.srcObject. Tiles show video only if visible in the current layout page.

### 8. Active speaker and quality
Audio levels (from getStats audioLevel or an AnalyserNode for local audio) feed an active speaker algorithm with hysteresis. getStats is polled every 2-5 seconds to compute packet loss, RTT and bitrate for a quality indicator and to drive adaptation decisions.

### 9. Mute/camera/screen share
Muting sets track.enabled=false (instant, keeps the connection) and informs peers through signalling for UI. Turning the camera off for long periods should stop the track (track.stop()) to release the device light and resources. Screen share uses getDisplayMedia and replaces or adds a video sender (RTCRtpSender.replaceTrack or a new transceiver).

### 10. Network change and reconnect
On connectionstatechange 'disconnected' or 'failed', the manager restarts ICE (restartIce() or an offer with iceRestart) and renegotiates through signalling; if signalling is also down, it reconnects the WebSocket with backoff and re-joins, resuming the session by token. UI shows 'Reconnecting'.

### 11. Leave
Stop local tracks, close peer connections and data channels, close the WebSocket, release wake lock and clear state; the server removes the participant and notifies others.

## Angular implementation approach
Keep browser media objects outside reactive stores: ConnectionManager owns RTCPeerConnection and MediaStream objects; signals hold lightweight view state and references. Use afterNextRender or user-gesture handlers for media access (SSR-safe, permission prompts require secure context and often a gesture). Clean up aggressively on destroy: stop tracks, close connections, cancel intervals. Use OnPush tiles and avoid binding streams through heavy change detection.

## Concepts worth understanding

### WebRTC: peer connections, signalling, ICE, STUN and TURN

**What it is.** WebRTC lets browsers exchange audio, video and data in real time. RTCPeerConnection manages the connection; ICE (Interactive Connectivity Establishment) finds a network path; STUN servers tell a client its public address; TURN servers relay traffic when direct paths are impossible.

**Why it matters.** Most devices are behind NATs and firewalls, so peers cannot simply connect to each other; media needs encryption, congestion control and codec negotiation.

**How it works.** Signalling (your protocol) carries SDP descriptions (codecs, tracks, transport parameters) and ICE candidates between peers. Each side gathers candidates (host, server-reflexive from STUN, relay from TURN) and tests pairs; the selected pair carries SRTP media encrypted with keys negotiated by DTLS. Trickle ICE sends candidates as discovered. TURN is the fallback and consumes server bandwidth, so credentials are short-lived and relay usage is monitored. ICE restart regenerates credentials and candidates after network changes. Data channels use SCTP over DTLS and can be reliable/ordered or unreliable/unordered. WebRTC itself does not define signalling, room management or authorisation.

**Why this design uses it.** Real-time audio/video and low-latency peer data.

**When it may be the wrong choice.** [[BE]]Not for broadcasting to very large audiences from a single source via peer-to-peer; not a replacement for server-side authorisation and persistence.[[/BE]]

**Angular connection.** ConnectionManager with ICE servers from the backend; the app's WebSocket service is the signalling channel.

**Trade-offs.**
- Excellent latency but complex: NAT traversal, TURN cost, scaling

### Mesh vs SFU vs MCU topologies

**What it is.** Ways to connect many participants: mesh (every peer connects to every other), SFU (a server receives each participant's stream and forwards selected streams), MCU (a server decodes and mixes streams into one).

**Why it matters.** Upload bandwidth and CPU grow quickly with participants in a mesh: each client encodes and uploads N-1 copies of its video.

**How it works.** Mesh: simple for 2-4 participants, no media server, but uplink and CPU scale with N. SFU: each client uploads one (or a few simulcast layers of) stream and downloads only needed streams; the server chooses layers per receiver based on bandwidth and tile size; this is the common architecture for group meetings. MCU: lowest client load but high server cost and less flexible layouts. SFU adds features such as simulcast (multiple encodings of the same video at different resolutions), SVC and last-N/speaker-based forwarding. The browser's RTCRtpSender parameters allow configuring simulcast encodings; support and behaviour vary by codec and browser.

**Why this design uses it.** Choose by room size and cost: mesh for 1:1/small, SFU for most groups, MCU for legacy-device compatibility or recording composition.

**When it may be the wrong choice.** Do not use mesh for large meetings.

**Angular connection.** Client code is similar; the difference is how many peer connections you manage and how subscriptions are signalled. SDKs hide much of it.

**Trade-offs.**
- SFU shifts cost to servers but scales participants and adapts per receiver

### Device access, permissions and track lifecycle

**What it is.** getUserMedia and getDisplayMedia return MediaStreams containing tracks; the user grants permission per site and device.

**Why it matters.** Capturing devices is privacy sensitive and error-prone: permissions, busy devices, devices appearing and disappearing.

**How it works.** Require a secure context (HTTPS). Handle NotAllowedError (permission denied or dismissed), NotFoundError, NotReadableError (device in use or hardware error) and OverconstrainedError (constraints impossible). Device labels in enumerateDevices are blank until permission is granted. The devicechange event signals plug/unplug. track.enabled=false mutes immediately without releasing the device; track.stop() releases the camera (the indicator light turns off) and requires getUserMedia again to resume. Use RTCRtpSender.replaceTrack to change camera or start screen share without renegotiation. Show clear UI indicators when camera, microphone or screen sharing is active; screen sharing must be user-initiated.

**Why this design uses it.** Every WebRTC app.

**Angular connection.** MediaDevicesService.

**Trade-offs.**
- Differences across browsers/OS; test on target platforms

### Signalling over WebSockets and the perfect negotiation pattern

**What it is.** Signalling exchanges SDP and ICE candidates; perfect negotiation is a pattern for handling simultaneous offers (glare) deterministically.

**Why it matters.** Both peers may start negotiation at the same time (adding tracks, screen share), causing conflicting offers and failed connections.

**How it works.** Assign roles: the polite peer rolls back its own pending offer when a collision occurs; the impolite peer ignores colliding offers. Implement onnegotiationneeded, trickle ICE and error tolerance for candidates belonging to ignored offers. With an SFU, the server acts as an impolite, always-in-control peer. The signalling WebSocket needs authentication (ticket), heartbeats and reconnection; on reconnect, re-join the room and renegotiate if necessary. WebSockets are appropriate because signalling is bidirectional and latency-sensitive; they carry small messages, and WebRTC carries media.

**Why this design uses it.** Any WebRTC implementation not wholly delegated to an SDK.

**Angular connection.** ConnectionManager and SignalingService.

**Trade-offs.**
- More code to maintain versus control

### Adaptive quality, simulcast and getStats-based monitoring

**What it is.** The system adapts resolution/bitrate to network and CPU conditions; getStats exposes metrics such as packet loss, round-trip time, jitter and bitrate.

**Why it matters.** Networks fluctuate; sending 720p over a poor link causes freezing.

**How it works.** WebRTC's congestion control adapts the bitrate; apps can influence it via constraints, RTCRtpSender.setParameters (maxBitrate, scaleResolutionDownBy) and by sending simulcast layers so an SFU forwards lower layers to weak receivers. The frontend can subscribe to lower-quality streams for small tiles and higher quality for the spotlight tile; it can disable incoming video for off-screen participants. Sampling getStats periodically gives a quality indicator and triggers app-level fallbacks (turn off video, audio-only mode). Stats fields and availability vary by browser; follow the W3C stats spec.

**Why this design uses it.** Any multi-party call.

**Angular connection.** StatsService; per-tile subscription requests to the SFU.

**Trade-offs.**
- More signalling and complexity versus resilience

### Rendering many video tiles efficiently

**What it is.** Laying out and rendering N video elements without overloading CPU/GPU and memory.

**Why it matters.** Decoding many 720p streams is expensive; large grids can freeze the UI.

**How it works.** Paginate the grid (for example 9-25 tiles per page); show video only for visible tiles, render others as avatars and unsubscribe from their video; request lower resolution for small tiles; pause hidden video elements; use CSS grid with fixed aspect ratios to avoid layout thrash; limit expensive effects (background blur) to the local participant; consider Web Workers/WASM for local video effects with care for CPU use. Active speaker and pinned layouts reduce the number of high-quality streams. Virtual scrolling concepts apply to participant lists (hundreds of names), not to video decoding.

**Why this design uses it.** Meetings with more than a few participants.

**Angular connection.** ParticipantTileComponent with IntersectionObserver.

**Trade-offs.**
- More UI logic and SFU coordination

### Webhooks, recording and server-side responsibilities

**What it is.** [[BE]]Recording, transcription and billing are backend processes that notify your system via webhooks.[[/BE]]

**Why it matters.** The browser cannot reliably record a whole meeting for others or enforce host controls.

**How it works.** [[BE]]The SFU or recording service records server-side and calls a backend webhook when processing finishes; the backend updates the meeting record and notifies the frontend through signalling or REST.[[/BE]] Host controls (mute all, remove participant) are requests to the server, which enforces them and informs clients; a modified client must not be able to bypass them. Client-side MediaRecorder can record a local stream but is not authoritative for the meeting.

**Why this design uses it.** Recording, compliance and billing.

**When it may be the wrong choice.** Do not rely on client-side recording for compliance.

**Angular connection.** RoomApiService polls or listens for 'recording-ready' events from signalling.

**Trade-offs.**
- Server cost and storage versus reliability

## Performance
- Limit simultaneous decoded video streams; paginate and use active speaker/pin layouts; subscribe to lower-resolution layers for small tiles.
- Avoid per-frame work in Angular: do not bind audio levels to templates at high frequency; update speaking state at a few Hz with hysteresis.
- Use CSS grid with aspect-ratio and contain: content on tiles; avoid layout thrash on resize using ResizeObserver and debouncing.
- Offload heavy effects (background blur, noise suppression models) to workers/WASM and give users a 'low power' mode; check CPU use on mid-range laptops.
- Lazy load the meeting route and the SDK; prefetch during the lobby.
- Use Page Visibility to lower video quality or pause when the tab is hidden (while keeping audio).
- Poll getStats at modest intervals (2-5 s) to avoid overhead.

## Reliability and failure handling
- Handle permission and device errors with specific guidance; allow joining without camera/microphone (listen-only).
- ICE failure: restartIce and renegotiate; fall back to TURN over TCP/TLS (port 443) for restrictive firewalls; surface 'Reconnecting'.
- Signalling reconnect with backoff; re-join with the same session token; reconcile participant list on rejoin.
- Perfect negotiation to avoid glare; guard negotiation with try/catch and logging of signalingState.
- Audio-only fallback under poor quality; automatic recovery when quality improves.
- Device changes during a call (headset unplugged): react to devicechange and ended events on tracks, switch to a default device or prompt the user.
- Always clean up: stop tracks, close connections, clear intervals on leave and on route destroy; handle tab close via pagehide.
- Browser autoplay: remote audio may be blocked until a user gesture; join button click provides the gesture.

## Security
- [[BE]]WebRTC media is encrypted in transit (DTLS-SRTP), but a standard SFU can access media; true end-to-end encryption requires insertable streams/encoded transforms and key management, with limited browser support and trade-offs (no server-side recording or transcription).[[/BE]]
- Authenticate and authorise joins on the server (tokens scoped to a room and role, short expiry); validate Origin on the WebSocket; use single-use tickets.
- [[BE]]TURN credentials must be time-limited and per-user to prevent abuse of your relay bandwidth.[[/BE]]
- [[BE]]Host controls and mute-all are server-enforced; clients only request.[[/BE]]
- Privacy: show persistent indicators for camera/mic/screen; stop tracks on leave; screen share must be user-initiated (browser enforces); peer-to-peer reveals IP addresses to peers (use an SFU or relay-only mode if that is a concern).
- XSS in chat and names: render as text; sanitise any rich content; limit message size and rate.
- Use Permissions-Policy headers and iframe allow attributes when embedding meetings; require HTTPS.

## Accessibility
- All controls are buttons with accessible names and aria-pressed states; shortcuts for mute/camera with discoverable help.
- Provide live captions (server transcription or browser speech APIs where appropriate) and a transcript option; announce joins/leaves politely without spamming.
- Make speaking indicators non-colour-only and avoid rapid flashing; keep focus management in dialogs and panels.
- Support pinning and reducing motion; ensure chat is a role=log region with polite announcements.`,reviewQuestions:[{question:`Why can't WebRTC work without a signalling server, and what does signalling carry?`,answer:`WebRTC defines how media flows between peers, but not how peers find each other or agree on parameters. Before a connection exists, the two browsers have no channel to exchange the information needed to build one, so you must provide a signalling channel (typically a WebSocket to your server). It carries session descriptions (SDP offers and answers describing codecs, tracks and transport parameters) and ICE candidates (potential network addresses), plus application messages like join, leave, mute and chat. After ICE selects a path, media flows directly (or via TURN/SFU) and signalling continues only for control and renegotiation. Signalling also is where authentication and authorisation belong: the server decides who may join a room and publish, because WebRTC itself has no concept of rooms or permissions.`},{question:`What are STUN and TURN, and when is each used?`,answer:`Most clients sit behind NATs, so their private addresses are useless to peers. A STUN server lets a client discover its public (server-reflexive) address and port, which is added as an ICE candidate; many connections succeed with STUN alone because the NATs allow direct paths. When direct connectivity fails (symmetric NATs, strict corporate firewalls), a TURN server relays all media between peers; it works almost everywhere (including TURN over TCP/TLS on port 443) but costs server bandwidth and adds latency, so credentials are time-limited and usage monitored. ICE gathers host, server-reflexive and relay candidates and tests pairs, preferring direct paths and falling back to relay. The backend provides ICE server configuration with short-lived TURN credentials; the frontend passes it to RTCPeerConnection.`},{question:`Why does a mesh not scale, and what does an SFU change?`,answer:`In a mesh each participant sends its video to every other participant, so with N participants each client encodes and uploads N-1 streams and decodes N-1 streams. Uplink bandwidth and CPU grow roughly linearly per client (and quadratically across the meeting), which breaks down beyond roughly four to six people on typical home connections. An SFU receives one upstream (or a few simulcast layers) from each participant and forwards selected streams to each receiver, so uplink stays constant; the server picks the layer per receiver based on that receiver's bandwidth and tile size. Clients subscribe only to visible participants and can ask for lower resolutions for thumbnails. The trade-off is server infrastructure and cost, and the server can see (but not necessarily decode) media unless end-to-end encryption is added.`},{question:`How do you handle a network change (Wi-Fi to mobile) mid-call?`,answer:`The peer connection's connectionState moves to disconnected or failed and the ICE transport loses its path. Respond in layers: first let ICE try to recover on its own briefly (the 'disconnected' state may heal); if it becomes failed, call restartIce() (or create an offer with iceRestart), which generates new credentials and candidates and renegotiates through signalling. If the signalling WebSocket also dropped, reconnect it with exponential backoff and jitter, re-authenticate with a fresh ticket, rejoin the room with the same session identity and renegotiate. Show a 'Reconnecting' indicator, keep local preview running, and consider switching to audio-only if bandwidth is poor. Verify the TURN fallback works over TCP/443 for restrictive networks. After recovery, reconcile the participant list and subscription state with the server.`},{question:`How do you decide which videos to render and at what quality?`,answer:`Rendering many HD streams is the main CPU/GPU cost. Use layout-driven subscriptions: the page shows a limited number of tiles (paginate), the active speaker or pinned participant gets a large high-quality stream, other visible tiles get low-resolution layers (simulcast), and off-screen participants are shown as avatars with their video unsubscribed so the SFU stops forwarding it. Detect visibility with the layout model and IntersectionObserver, pause hidden video elements, and adapt to measured quality (getStats) by lowering requested layers. Smooth active-speaker switching with hysteresis and a dwell time to avoid constant re-layout. Participant lists with hundreds of names use virtual scrolling (the list, not the video).`},{question:`What's the difference between muting by track.enabled and track.stop(), and why does it matter?`,answer:`Setting track.enabled = false makes the track produce silence (audio) or black frames (video) instantly while keeping the device captured and the sender in place; unmuting is immediate and requires no renegotiation. track.stop() ends the track permanently and releases the device (the camera indicator light turns off, a privacy expectation); to resume you must call getUserMedia again and attach a new track (replaceTrack avoids renegotiation). For a quick mic mute, use enabled=false; for turning the camera off for a long time, stop the track to release hardware and protect privacy, accepting a slightly slower restart. Always inform other participants through signalling so their UI shows the correct state, but remember the actual media state (no packets or black frames) is the ground truth; host-enforced mutes must be implemented by the server.`},{question:`How would you build chat and reactions inside the meeting?`,answer:`Prefer the signalling WebSocket (or a server-mediated channel) over RTCDataChannel for chat: the server can authorise, rate limit, persist history for late joiners and apply moderation. Messages carry ids and timestamps from the server; the client uses optimistic rendering with a client id for deduplication as in a chat app. Reactions are ephemeral and throttled/aggregated (server can batch them: '12 people reacted') to avoid flooding in large rooms. Data channels are useful for low-latency peer-to-peer data (whiteboard strokes, cursor positions) where persistence is not required, though in SFU deployments they usually go through the SFU or server. Render chat as a role=log region with polite announcements and sanitise content as text.`},{question:`How do you secure a meeting, and can you offer end-to-end encryption?`,answer:`[[BE]]Baseline: HTTPS and wss, authenticated joins with short-lived room-scoped tokens, single-use WebSocket tickets, Origin validation, waiting rooms and passcodes, server-enforced host controls, and time-limited TURN credentials.[[/BE]] WebRTC media is encrypted hop-by-hop with DTLS-SRTP, but a standard SFU terminates that encryption (DTLS-SRTP is hop-by-hop), so the server holds the keys and can access the media. [[BE]]True end-to-end encryption uses insertable streams (WebRTC Encoded Transform) to encrypt frames with keys shared among participants through a key-exchange mechanism, so the SFU forwards ciphertext; this has trade-offs: server-side recording, transcription and some analytics are impossible, key management for joins/leaves is complex, and browser support varies, so verify compatibility.[[/BE]] Privacy-wise, peer-to-peer connections expose peers' IP addresses; relay-only or SFU modes avoid that.`},{question:`How do you test and monitor a WebRTC app?`,answer:`Test with real devices and networks: use browser flags for fake media devices in automated tests, network throttling (packet loss, latency) in DevTools or OS-level tools, and cross-browser and mobile test matrices because behaviour and codecs differ. Monitor in production using getStats samples (packet loss, jitter, RTT, bitrate, frame rate, freezes, selected candidate type: host/srflx/relay) reported to analytics with room and region tags but without PII; track join success rate, time-to-first-frame, ICE failure rate, TURN relay percentage, reconnect counts and call drop rates. [[BE]]Server-side SFU metrics complement client data.[[/BE]] Add a pre-call test (mic/speaker/camera check and bandwidth test) to reduce support issues.`},{question:`Which state tools would you use in Angular for a meeting app?`,answer:`Signals for UI and participant view state (participants map, local mute state, layout, quality) because they integrate with OnPush and update only affected tiles. RxJS for the signalling stream, device change events, stats polling, debouncing speaking changes and reconnection logic. A small SignalStore or signal-based service for the meeting domain is enough; NgRx Store is rarely needed, because mutable browser media objects (MediaStream, RTCPeerConnection) do not belong in a reducer-based store and the dominant complexity is negotiation and network behaviour, not state management ceremony. Keep media objects in a plain service-owned structure and expose references via signals. Signals do not synchronise participants across clients; the signalling server and SFU do.`}]},{id:`sd-12`,sourceId:`FSD-12`,title:`Real-Time Analytics / Monitoring Dashboard`,difficulty:`advanced`,chapter:`# Real-Time Analytics / Monitoring Dashboard

*Advanced \xB7 FSD-12*

## The problem
Design the frontend of a live monitoring dashboard (think application metrics, trading ticks or IoT telemetry): many widgets (time-series charts, gauges, tables, alerts) update continuously from streaming data, users pick time ranges and filters, drill down, pause and resume the stream, and share dashboards by URL. Data arrives at rates (hundreds to thousands of points per second) that exceed what the UI can usefully draw, so the main challenge is controlling data flow: batching, downsampling, bounded memory, off-main-thread processing and efficient rendering, while staying correct when connections drop or data arrives late and out of order. Users are operators and analysts who keep the dashboard open on a wall screen for days, so memory leaks and unbounded growth are failures.

## What the frontend must deliver

### Users
- Operators watching live status on a wall screen (long sessions)
- Analysts exploring historical ranges and drilling down
- On-call engineers receiving alerts
- Executives viewing shared read-only dashboards

### Core capabilities
- Live time-series charts with a sliding time window
- Historical queries with zoom/pan on time ranges
- Tables with live updates, sorting and filtering
- Alert indicators and thresholds
- Pause/resume live updates; freeze for analysis
- Dashboard layout customisation (drag, resize widgets) and saved views
- Shareable URLs capturing time range, filters and layout
- Export (CSV/PNG)
- Stale-data and connection status indicators

### Quality goals
- Smooth rendering (about 60 fps interactions) with many widgets
- Bounded memory and CPU for days-long sessions
- Correctness: no silently stale data; clear 'last updated' signals
- Resilience to reconnects, bursts and out-of-order or duplicate points
- Accessibility of data visualisation (text alternatives, keyboard)
- Security: per-user data access enforced by the server

### Scale and performance assumptions
- Ingest rates can exceed display needs by 100x: a chart 800 px wide cannot show more than about 800-1,600 distinct points per series
- Tens of widgets and hundreds of series on one screen at most; each widget should subscribe only to the series it displays
- Rolling windows (for example the last 5-60 minutes) kept in ring buffers of fixed size

## The shape of the solution
Think of the frontend as a data pipeline with back-pressure: transport (WebSocket or SSE) -> decode and validate -> route to subscribed widgets -> aggregate/downsample (in a Web Worker for heavy volumes) -> bounded buffers (ring buffers) -> render at most once per animation frame -> canvas/WebGL drawing. Rendering is decoupled from ingestion: data can arrive at any rate, but widgets repaint on a fixed cadence (requestAnimationFrame, optionally capped at 10-30 fps for non-interactive widgets). Historical queries go through REST with caching and cancellation, and the live stream is stitched to history at a cursor/timestamp boundary. [[BE]]The server aggregates (rollups at 1 s, 1 min, 1 h resolutions) so the client requests an appropriate resolution for the visible range instead of raw data.[[/BE]]

## Organising the Angular application
- routes: 'dashboards/:id' (lazy), query params for range/filters
- features/dashboard: DashboardPageComponent, WidgetHostComponent, TimeRangePickerComponent, LayoutEditorComponent (CDK drag/resize)
- features/widgets: TimeSeriesChartComponent (canvas), GaugeComponent, LiveTableComponent (virtual scroll), AlertBadgeComponent
- core/stream: StreamService (transport, reconnect), SubscriptionRouter, RingBuffer, aggregation.worker.ts
- core/query: MetricsApiService (history with rollups), QueryCache
- core/state: DashboardStore (layout, time range, filters, paused)
- shared: downsampling utilities, a11y data-table fallback

## Components and their responsibilities

### DashboardPageComponent
Reads URL state, instantiates widgets from the saved layout, owns the stream session lifecycle.

### TimeSeriesChartComponent
Subscribes to one or more series, holds a reference to ring-buffer data, draws on a canvas in requestAnimationFrame when marked dirty; supports zoom/pan interactions.

### LiveTableComponent
Virtualised table of latest values (CDK virtual scroll) with batched updates.

### TimeRangePickerComponent
Switches between live (relative window) and fixed historical ranges; updates the URL.

### ConnectionBannerComponent
Shows connected/reconnecting/stale state and data age.

## Services and boundaries
- DashboardFacade: range, filters, paused, widgets; actions (pause, resume, setRange).
- StreamService: WebSocket/SSE transport with reconnect; emits batches of points.
- SubscriptionRouter: maps series ids to widgets; sends subscribe/unsubscribe messages to the server so only visible series are streamed.
- MetricsApiService: GET /metrics/query?series=..&from=..&to=..&resolution=.. with caching.
- AggregationWorker: downsampling/merging in a worker.

## Choosing where state lives
High-frequency telemetry should not live in reactive stores or trigger change detection per point. Keep raw/aggregated points in mutable ring buffers (typed arrays) owned by services/workers, with a 'version' signal or a dirty flag per widget that tells the widget to repaint on the next frame. Reactive state (signals/SignalStore) is for low-frequency concerns: layout, time range, filters, paused flag, connection status, alert counts. RxJS fits the stream plumbing: bufferTime/auditTime to batch, filtering by series, retry with backoff, combining paused state with the stream. NgRx Store is a poor fit for the data points (an action per point would be disastrous); it could hold dashboard definitions in a larger product. Signals alone do not solve ingestion rate: you still need batching and bounded buffers.

## Communicating with the application
REST for dashboard definitions, historical queries (with from/to/resolution parameters, cursor or time-based pagination), alert rules. Live data: WebSocket or SSE. SSE is a good default for one-way telemetry (auto-reconnect, Last-Event-ID resume). WebSockets are preferable when the client frequently changes subscriptions (subscribe/unsubscribe messages per widget) or when binary framing (compact encodings such as MessagePack/Protobuf/Arrow) matters for throughput. [[BE]]Webhooks are relevant only on the backend: alerting systems call webhooks to notify external tools; the browser receives alerts through the live channel.[[/BE]]

## Real-time behaviour
Subscription model: the client declares which series and resolution it needs; the server may pre-aggregate (for example one message per series per second) to cap bandwidth. Messages carry a timestamp and a sequence/cursor so the client can detect gaps and request a backfill via REST. The client buffers incoming batches and applies them on a schedule. A heartbeat or 'last message time' per series powers staleness detection: if no data arrives for N seconds, show the series as stale rather than flat-lining at the last value.

## Browser capabilities used
- WebSocket or EventSource (streaming)
- Canvas 2D / OffscreenCanvas / WebGL (chart rendering)
- requestAnimationFrame (render scheduling)
- Web Workers (decode, aggregate, downsample), transferable ArrayBuffers
- Typed arrays (Float64Array) for compact numeric storage
- IntersectionObserver and Page Visibility (pause off-screen/hidden widgets)
- ResizeObserver (chart resize, devicePixelRatio handling)
- IndexedDB (optional cache of recent history)
- Performance API / PerformanceObserver (monitor frame cost, long tasks)
- Blob/File APIs (CSV export)

## The browser's responsibility\u2014and where it stops

The Angular application is responsible for:
- Batch, buffer and render within a frame budget
- Downsample for display (the screen has limited pixels)
- Detect stale connections and gaps; request backfill
- Manage memory with bounded buffers
- Drive interactions: zoom, pan, hover tooltips

[[BE]]The backend remains authoritative for identity, permissions, persistence, shared ordering/consistency, and business rules.[[/BE]] The browser can provide immediate feedback and hide unavailable actions, but it must treat server responses as authoritative and recover gracefully when a request is rejected.

## A user journey, step by step

### 1. Open a dashboard
The route loads the dashboard definition and the URL's time range/filters. Widgets are created lazily (chart library code split). For a live range (for example last 15 minutes), the app first fetches history at a suitable resolution to fill the buffer.

### 2. Subscribe
The SubscriptionRouter tells the server which series each widget needs (and the desired resolution). Only visible widgets subscribe; off-screen widgets unsubscribe to save bandwidth.

### 3. Stream arrives
The transport receives frames at a high rate. Frames are decoded (JSON, or a compact binary encoding in a worker) and appended to a per-series staging queue, not directly to Angular state.

### 4. Batch and aggregate
On a cadence (for example every 100-250 ms, or per animation frame) the staging queue is flushed: points are merged into ring buffers; if there are more points than pixels, aggregates (min/max/avg or LTTB downsampling) are computed, in a Web Worker for heavy loads.

### 5. Mark dirty, render once per frame
Each affected widget sets a dirty flag. A single requestAnimationFrame loop repaints dirty widgets only; hidden or off-screen widgets are skipped. Canvas drawing avoids creating DOM nodes per point.

### 6. Interactions
Zooming into a range pauses live scrolling (or detaches that chart from the live window), requests higher-resolution history for the zoomed range (debounced, cancelled on change) and renders it. 'Back to live' reattaches.

### 7. Gaps and reconnects
On disconnect, show 'reconnecting' and keep the last data with a stale marker. On reconnect, request a backfill from the last received timestamp/cursor, merge by timestamp (deduplicate), then resume the live stream.

### 8. Alerts
Alert events arrive on the same channel; the alert badge updates and a polite live region announces critical alerts. Acknowledgement is a REST call (idempotent).

### 9. Long-running session hygiene
Ring buffers cap memory; unsubscribed widgets release buffers; timers and observers are cleaned up; a periodic soft refresh (for example nightly) can reset long-lived state on wall displays.

## Angular implementation approach
Make ingestion and rendering independent. Use RxJS to batch (bufferTime) or a manual staging queue, ring buffers over typed arrays for storage, and a single requestAnimationFrame loop for painting. Keep Angular's change detection out of the hot path (widgets are OnPush; the canvas is drawn imperatively; only low-frequency state uses signals). Use a Web Worker for downsampling when volumes require it.

## Concepts worth understanding

### Back-pressure, batching and decoupling ingestion from rendering

**What it is.** Back-pressure is controlling data flow so a fast producer does not overwhelm a slower consumer. Batching groups many small updates into one unit of work; decoupling means rendering at its own cadence regardless of arrival rate.

**Why it matters.** If every incoming message triggered change detection and a repaint, the main thread would saturate at a few hundred messages per second, freezing input and dropping frames.

**How it works.** Ingest messages outside Angular's zone into staging queues/ring buffers; flush with bufferTime/auditTime (RxJS) or on requestAnimationFrame; mark widgets dirty and repaint at most once per frame (or at a lower fixed rate for non-interactive widgets). The browser's WebSocket and EventSource APIs do not provide application-level back-pressure (you cannot tell the server to slow down using the API itself), so reduce load at the source: subscribe only to needed series and resolutions, ask the server to aggregate, and drop or coalesce points client-side when behind. The newer WebSocketStream API offers back-pressure but is not universally available; check MDN compatibility before relying on it.

**Why this design uses it.** Any high-frequency data UI: dashboards, tickers, games, telemetry viewers.

**When it may be the wrong choice.** Low-rate updates (a few per minute) do not need this machinery.

**Angular connection.** StreamService with bufferTime and the single rAF loop.

**Trade-offs.**
- Slight display latency (hundreds of ms) in exchange for stability and efficiency

### Downsampling and level-of-detail (rollups, min/max, LTTB)

**What it is.** Reducing the number of points to what the screen can show while preserving visual features such as spikes.

**Why it matters.** A 1,000 px wide chart cannot display 1,000,000 points; drawing them all wastes CPU and hides nothing.

**How it works.** [[BE]]Server-side rollups store data at multiple resolutions (for example 1 s, 1 min, 1 h); the client requests the resolution matching range/pixels.[[/BE]] Client-side, per-pixel min/max drawing preserves extremes; LTTB (Largest Triangle Three Buckets) selects representative points that keep the shape; averaging alone can hide spikes, which is dangerous for monitoring. For zoom, request finer resolution for the narrowed range (debounced, cancelled) instead of scaling coarse data.

**Why this design uses it.** Time-series visualisation.

**When it may be the wrong choice.** When data is already small.

**Angular connection.** MetricsApiService.resolutionFor, canvas draw (min/max) and downsample.worker.

**Trade-offs.**
- Choosing the wrong aggregate can hide anomalies; show min/max bands for critical metrics

### Canvas, SVG and WebGL for charts

**What it is.** Three rendering technologies: SVG (DOM elements), Canvas 2D (immediate-mode pixels), WebGL (GPU).

**Why it matters.** DOM-based charts slow down with thousands of elements; canvas/WebGL scale to many points but lose built-in accessibility and interactivity.

**How it works.** SVG is great for a few hundred elements, styling and accessibility but each point is a DOM node. Canvas 2D handles tens of thousands of segments per frame efficiently; interactions need manual hit-testing and an accessible alternative. WebGL handles millions of points but requires more complexity and has context-loss handling. Handle devicePixelRatio for crispness, ResizeObserver for resize, and OffscreenCanvas to render in a worker where supported. Keep a text/table alternative for accessibility.

**Why this design uses it.** Choose by point count and interaction needs.

**When it may be the wrong choice.** Do not use SVG for dense live series.

**Angular connection.** TimeSeriesChartComponent (canvas).

**Trade-offs.**
- Performance versus accessibility and development effort

### Web Workers, typed arrays and transferable buffers

**What it is.** Workers run code on another thread; typed arrays store numbers compactly; transferable ArrayBuffers move between threads without copying.

**Why it matters.** Parsing, aggregating and downsampling large datasets on the main thread causes long tasks and janky input.

**How it works.** The worker receives a transferred buffer, computes aggregates, and transfers results back. Typed arrays (Float64Array) use far less memory and have better cache locality than arrays of objects, which also reduces garbage collection pauses. Workers cannot touch the DOM; only the main thread draws (or an OffscreenCanvas in a worker). Use a worker pool for multiple widgets if CPU-bound.

**Why this design uses it.** Heavy numeric processing.

**When it may be the wrong choice.** Small datasets where message overhead dominates.

**Angular connection.** downsample.worker.ts.

**Trade-offs.**
- Complexity of async messaging versus main-thread responsiveness

### Staleness, gaps and out-of-order data

**What it is.** A dashboard must show when data is old, missing or reordered rather than silently presenting wrong information.

**Why it matters.** Connections drop; messages arrive late or duplicated; a flat line from a dead stream looks like 'stable'.

**How it works.** Track last message time per series and show a stale indicator after a threshold; on reconnect, backfill from the last timestamp or sequence via REST and merge by timestamp with deduplication; accept slightly late points within a watermark window and insert them in order (or ignore points older than the buffer window). Show gaps as gaps (break the line) rather than interpolating across missing data. Display 'last updated' and connection status prominently. Sequence numbers or cursors from the server make gap detection reliable.

**Why this design uses it.** Any monitoring or trading UI.

**Angular connection.** StreamService stale signal; backfill after reconnect.

**Trade-offs.**
- Backfill load on the server after outages (use jitter to avoid reconnect storms)

### SSE vs WebSocket for telemetry

**What it is.** Two push transports with different strengths.

**Why it matters.** Telemetry is mostly server-to-client, but subscriptions change as widgets appear and disappear.

**How it works.** SSE: one-way HTTP stream, automatic reconnect with Last-Event-ID resume, simple infrastructure, text only; subscription changes need separate HTTP requests or a new connection (EventSource cannot change URL on reconnect). WebSockets: bidirectional, binary frames (compact encodings reduce bandwidth and parse time), easy subscribe/unsubscribe messages; you implement reconnect, heartbeat and resume. For wall-screen dashboards with a stable set of series, SSE is a strong default; for highly interactive dashboards with many dynamic subscriptions or very high rates, WebSockets with binary payloads fit better.

**Why this design uses it.** Choose by direction, subscription dynamics and payload format.

**When it may be the wrong choice.** Do not poll at high frequency when push is available; short polling (5-30 s) is fine for slow-moving metrics.

**Angular connection.** StreamService wraps SSE; a WebSocket variant sends {type:'subscribe', series:[...]}.

**Trade-offs.**
- Simplicity versus flexibility and efficiency

### Caching history: browser, CDN, query cache and Redis

**What it is.** Historical queries are repeated (many users, same ranges) and immutable once the time window is closed; live data is not.

**Why it matters.** Repeated range queries load the backend; fresh data must not be cached incorrectly.

**How it works.** Closed ranges (entirely in the past, at a given resolution) are immutable and can use Cache-Control: public, max-age (long) and CDN caching with quantised range parameters so many users share keys; ranges that include 'now' use short TTL or no-store. The client keeps a bounded in-memory query cache and may store recent results in IndexedDB. [[BE]]Redis (backend) typically holds the recent window and hot rollups for fast reads and may serve pub/sub fan-out; Angular never talks to it.[[/BE]] Browser cache is per user; CDN is shared; the in-app cache is yours to control.

**Why this design uses it.** Dashboards with many viewers and repeated queries.

**When it may be the wrong choice.** Per-user sensitive metrics must not be put in shared caches without keys that include authorisation scope.

**Angular connection.** MetricsApiService cache and quantised ranges.

**Trade-offs.**
- Staleness risk for ranges touching now; quantisation granularity

## Performance
- Decouple ingestion from rendering; batch with bufferTime and repaint at most once per animation frame; skip hidden tabs and off-screen widgets (Page Visibility, IntersectionObserver).
- Run ingestion outside Angular's zone in zone-based apps; in zoneless apps avoid writing signals per message; use dirty flags and imperative canvas drawing for hot paths.
- Bound memory: ring buffers, typed arrays, bounded query cache, release buffers for unsubscribed widgets.
- Request appropriate resolution from the server; downsample in workers; draw per-pixel aggregates.
- Reduce overdraw: partial redraw or layered canvases (static axes/grid layer vs dynamic data layer).
- Use virtual scrolling for large live tables and update rows by id in batches.
- Lazy load chart libraries and heavy widgets; avoid a bundle with every visualisation type.
- Monitor frame times and long tasks (PerformanceObserver) and expose a debug overlay in development.

## Reliability and failure handling
- Reconnect with exponential backoff and jitter; resume via Last-Event-ID or sequence cursor; backfill gaps via REST and deduplicate by timestamp.
- Show connection state and data age; never present stale data as live (stale badge, greyed series).
- Handle partial failures per widget: a failing query shows an inline error and retry without breaking the dashboard.
- Protect against malformed or extreme values: validate and clamp; handle NaN/Infinity before drawing.
- Long-session hygiene: avoid listener leaks, cancel timers, cap buffers, and optionally schedule an automatic page reload for wall displays during quiet periods.
- Timezone and clock skew: use server timestamps for ordering; display in a user-selected timezone; do not rely on client clocks for data time.
- Alert acknowledgements are idempotent REST calls with optimistic UI and rollback.

## Security
- [[BE]]Authorisation is server-side per metric, dashboard and tenant: validate on every query and subscription; do not rely on hiding widgets in the UI.[[/BE]]
- Shared dashboard links: use unguessable tokens with scopes and expiry; avoid putting sensitive filters in URLs.
- Subscription limits per user/connection to prevent abuse (too many series); rate limit queries.
- XSS: series names, labels and alert text may contain user-provided strings: render as text; sanitise any rich annotations.
- WebSocket/SSE authentication via cookies or short-lived tickets; validate Origin for WebSockets; handle token expiry mid-stream (close and reconnect with fresh credentials).
- Export features (CSV): prevent CSV/formula injection by escaping cells that begin with =, +, - or @.
- Do not cache sensitive responses in shared CDNs; use Cache-Control: private or no-store accordingly.

## Accessibility
- Charts need text alternatives: an accessible summary (aria-label/aria-describedby with current value, trend and range) and a data table view toggle; keyboard-navigable data points where feasible.
- Do not flood screen readers with live updates: announce only critical alerts via aria-live; provide a pause control (also WCAG-aligned for moving content).
- Colour: use patterns/shapes and sufficient contrast; do not rely on colour alone for thresholds or series identification; support dark and high-contrast modes.
- Respect prefers-reduced-motion for animated transitions; ensure interactive controls (zoom, range) are keyboard operable.`,reviewQuestions:[{question:`Data arrives at 5,000 points per second. How do you keep the UI smooth?`,answer:`Separate ingestion from rendering. Ingest messages outside Angular's zone into staging queues and ring buffers; flush in batches (bufferTime of 100-250 ms, or on animation frames) so downstream work happens a handful of times per second. Mark affected widgets dirty and repaint at most once per frame (or at a reduced rate for non-interactive widgets), drawing to canvas with per-pixel min/max aggregation so drawing cost depends on pixels, not points. Only subscribe to series that are visible and ask the server to pre-aggregate (for example one message per series per second) to cut transfer and parse cost; use compact encodings (binary frames over WebSocket) if parsing JSON becomes the bottleneck, and decode in a Web Worker. Skip hidden tabs and off-screen widgets. Browser WebSocket/EventSource do not provide app-level back-pressure, so control load at the source. Measure long tasks with the Performance panel.`},{question:`How do you downsample for display without hiding spikes?`,answer:`Averaging is dangerous for monitoring because it can erase short spikes. Options that preserve extremes: min/max per pixel column (draw a vertical segment from min to max for each column), or LTTB, which picks points that preserve the visual shape using triangle areas. [[BE]]Use server-side rollups that store min, max, avg and count per bucket, so zooming out shows envelopes rather than only averages, and zooming in fetches finer buckets.[[/BE]] The choice of resolution follows range divided by chart width (ms per pixel). For critical metrics, show a min/max band around the average line and use thresholds that evaluate raw data on the server. Heavy client-side downsampling runs in a Web Worker with transferred typed arrays to avoid blocking the main thread.`},{question:`Canvas, SVG or WebGL, and how do you handle accessibility?`,answer:`SVG scales to a few hundred nodes and is accessible and stylable but each point is DOM, so dense live series are slow. Canvas 2D efficiently draws tens of thousands of segments per frame and is the usual choice for live time series, at the cost of manual hit-testing and no built-in semantics. WebGL handles millions of points but adds complexity and context-loss handling. For accessibility, expose a text alternative: role=img with an aria-label summarising the metric, current value, trend and range, linked to a visually hidden or toggleable data table; provide keyboard access to zoom and range controls; announce only critical alerts through aria-live (not every update); provide a pause control; avoid colour-only encoding. Libraries like uPlot or ECharts give good canvas performance, and you should still add the accessible layer yourself.`},{question:`What do you do when the connection drops and comes back?`,answer:`Show the connection state and mark data as stale instead of letting charts flat-line. Reconnect with exponential backoff plus jitter so thousands of dashboards do not stampede the server after an outage. On reconnect, resume: with SSE the browser sends Last-Event-ID automatically (if the server supports it); otherwise send the last received sequence/timestamp, and request a backfill via REST for the gap. Merge backfilled points into the ring buffer by timestamp and deduplicate (points may overlap with the resumed stream). Show unrecoverable gaps as gaps rather than interpolating. If the server says the cursor is too old, reload the current window at an appropriate resolution. Throttle backfill requests and keep other widgets working during recovery.`},{question:`How do zoom and pan interact with the live stream?`,answer:`Treat 'live' and 'historical' as modes. In live mode the chart shows a sliding window anchored to now and consumes buffered data. When the user zooms or pans, switch that chart to historical mode: detach it from the live window (stop auto-scroll), compute the range, debounce range changes (150-300 ms), request data at the right resolution with switchMap (cancelling the previous request), cache by quantised range, and render. Show a 'Back to live' control that reattaches to the window and reloads the recent range. Update the URL with the range so it can be shared. If other widgets are linked, propagate the range through the DashboardStore (signals) while each widget fetches its own data. Avoid fetching raw points: use rollups based on range and chart width.`},{question:`How would you structure state: signals, RxJS and NgRx?`,answer:`Do not push telemetry points into signals or NgRx per point: change detection and reducer overhead would dominate. Hot data lives in ring buffers and workers, and widgets repaint on a frame loop using dirty flags. Signals (or a SignalStore) hold low-frequency reactive state: time range, filters, paused flag, layout, connection status, alert counts, which templates read. RxJS handles stream plumbing: SSE/WebSocket observables, bufferTime batching, retry with backoff, debounced range changes with switchMap. NgRx Store could hold dashboard definitions, user preferences and alerts in a larger product, but it is the wrong place for points. Signals do not synchronise anything across clients; the server channel delivers the data.`},{question:`How do you keep memory bounded when the dashboard runs for days?`,answer:`Use fixed-capacity ring buffers sized by window and resolution (for example 3,600 one-second points for an hour), typed arrays instead of arrays of objects to reduce memory and GC churn, and release buffers when widgets are removed or unsubscribed. Bound caches (query cache with a max size), remove event listeners and cancel timers on destroy (DestroyRef, takeUntilDestroyed), disconnect ResizeObserver/IntersectionObserver, and avoid closures that capture large arrays. Verify with the Memory panel (heap snapshots over time) and expose counters during development. For wall displays, a scheduled soft reload (outside business-critical moments) is a pragmatic safeguard against slow leaks in third-party libraries.`},{question:`How would you let users customise the layout and share dashboards?`,answer:`Represent layout as data: an array of widget definitions {id, type, series, x, y, w, h, options} stored on the server with a version. Use a grid layout with drag and resize (Angular CDK drag-drop for moving, or a grid library such as gridstack for resizing), keyboard alternatives for accessibility, and save changes with debounced PUT requests using If-Match/versioning to detect concurrent edits. The view state (time range, filters, variables) goes in URL query parameters so links reproduce the view; large layouts are referenced by a saved dashboard id rather than encoded in the URL. Shared links use scoped tokens with expiry and the server enforces permissions on every data query. Widgets are created lazily and each subscribes only to its own series.`},{question:`How do CDN, browser caching and Redis fit into a monitoring dashboard?`,answer:`Static assets are hashed and immutable (browser and CDN). Historical queries for closed time ranges are immutable at a given resolution, so with quantised range parameters they can be cached in the browser and at a CDN (public if not tenant-specific, otherwise keyed or private), while queries touching 'now' get short TTLs or no-store. The in-app query cache avoids refetching when users toggle ranges. [[BE]]Redis is backend-only: it often holds the most recent window and hot rollups for fast reads, rate limit counters, and may be the pub/sub backplane distributing live points to many WebSocket/SSE servers; Angular only talks to the API.[[/BE]] Authorisation must be part of cache keys (or responses private) so one tenant never sees another's metrics.`},{question:`When would you choose SSE over WebSockets here, and what are the limits?`,answer:`SSE is a strong default for dashboards that display a relatively stable set of series: it is HTTP-native, reconnects automatically with Last-Event-ID, passes through most infrastructure and is easy to scale. Limits: one-way, text-only, no custom headers in the native EventSource (use cookies or a short-lived ticket), per-origin connection limits on HTTP/1.1 (many dashboards in many tabs can exhaust them; HTTP/2 helps), and changing subscriptions needs separate requests or a reconnect. WebSockets suit dashboards with dynamic subscriptions per widget, very high rates where binary encodings help, or bidirectional features such as chat or interactive queries; you must implement reconnect, heartbeat, resume and authentication details. Whichever you choose, the correctness work (cursors, backfill, deduplication, staleness) is the same.`}]}];var ie=(e,n)=>n.question;function oe(e,n){if(e&1&&(gi(0,`h2`,21),SD(1),xc()),e&2){let t=XI(2).$implicit;Ev(),Oc(` `,t.text,` `)}}function de(e,n){if(e&1&&(gi(0,`h3`,22),SD(1),xc()),e&2){let t=XI(2).$implicit;Ev(),Oc(` `,t.text,` `)}}function ce(e,n){if(e&1&&(gi(0,`h4`,23),SD(1),xc()),e&2){let t=XI(2).$implicit;Ev(),Oc(` `,t.text,` `)}}function le(e,n){if(e&1&&VI(0,oe,2,1,`h2`,21)(1,de,2,1,`h3`,22)(2,ce,2,1,`h4`,23),e&2){let t,a=XI().$implicit;BI((t=a.level)===2?0:t===3?1:2)}}function he(e,n){if(e&1&&(gi(0,`code`,24),SD(1),xc()),e&2){let t=XI().$implicit;Ev(),oh(t.text)}}function ue(e,n){if(e&1&&(gi(0,`strong`,25),SD(1),xc()),e&2){let t=XI().$implicit;Ev(),oh(t.text)}}function pe(e,n){if(e&1&&(gi(0,`em`),SD(1),xc()),e&2){let t=XI().$implicit;Ev(),oh(t.text)}}function me(e,n){if(e&1&&SD(0),e&2){let t=XI().$implicit;Oc(` `,t.text,` `)}}function ge(e,n){if(e&1&&VI(0,he,2,1,`code`,24)(1,ue,2,1,`strong`,25)(2,pe,2,1,`em`)(3,me,1,1),e&2){let t=n.$implicit;BI(t.code?0:t.bold?1:t.italic?2:3)}}function fe(e,n){if(e&1&&(gi(0,`p`,19),WI(1,ge,4,1,null,null,$I),xc()),e&2){let t=XI().$implicit;Ev(),GI(t.runs)}}function ve(e,n){if(e&1&&(gi(0,`code`,24),SD(1),xc()),e&2){let t=XI().$implicit;Ev(),oh(t.text)}}function be(e,n){if(e&1&&(gi(0,`strong`,25),SD(1),xc()),e&2){let t=XI().$implicit;Ev(),oh(t.text)}}function ye(e,n){if(e&1&&(gi(0,`em`),SD(1),xc()),e&2){let t=XI().$implicit;Ev(),oh(t.text)}}function we(e,n){if(e&1&&SD(0),e&2){let t=XI().$implicit;Oc(` `,t.text,` `)}}function ke(e,n){if(e&1&&VI(0,ve,2,1,`code`,24)(1,be,2,1,`strong`,25)(2,ye,2,1,`em`)(3,we,1,1),e&2){let t=n.$implicit;BI(t.code?0:t.bold?1:t.italic?2:3)}}function Se(e,n){if(e&1&&(gi(0,`li`),WI(1,ke,4,1,null,null,$I),xc()),e&2){let t=n.$implicit;Ev(),GI(t)}}function Ce(e,n){if(e&1&&(gi(0,`ul`,20),WI(1,Se,3,0,`li`,null,$I),xc()),e&2){let t=XI().$implicit;Ev(),GI(t.items)}}function Te(e,n){if(e&1&&VI(0,le,3,1)(1,fe,3,0,`p`,19)(2,Ce,3,0,`ul`,20),e&2){let t=n.$implicit;BI(t.kind===`heading`?0:t.kind===`paragraph`?1:2)}}function xe(e,n){if(e&1&&(gi(0,`code`,24),SD(1),xc()),e&2){let t=XI().$implicit;Ev(),oh(t.text)}}function Ee(e,n){if(e&1&&(gi(0,`strong`,25),SD(1),xc()),e&2){let t=XI().$implicit;Ev(),oh(t.text)}}function Pe(e,n){if(e&1&&(gi(0,`em`),SD(1),xc()),e&2){let t=XI().$implicit;Ev(),oh(t.text)}}function Ae(e,n){if(e&1&&SD(0),e&2){let t=XI().$implicit;Oc(` `,t.text,` `)}}function Re(e,n){if(e&1&&VI(0,xe,2,1,`code`,24)(1,Ee,2,1,`strong`,25)(2,Pe,2,1,`em`)(3,Ae,1,1),e&2){let t=n.$implicit;BI(t.code?0:t.bold?1:t.italic?2:3)}}function De(e,n){if(e&1&&(gi(0,`details`,17)(1,`summary`,26),SD(2),xc(),gi(3,`p`,27),WI(4,Re,4,1,null,null,$I),xc()()),e&2){let t=n.$implicit,a=XI(2);Ev(2),oh(t.question),Ev(2),GI(a.reviewRuns(t.answer))}}function Ie(e,n){if(e&1){let t=YI();gi(0,`section`,0)(1,`header`,2)(2,`a`,3)(3,`mat-icon`,4),SD(4,`arrow_back`),xc(),SD(5,` All System Design chapters `),xc(),gi(6,`div`,5)(7,`span`,6),SD(8),xc(),jp(9,`app-question-badges`,7),gi(10,`div`,8),jp(11,`app-question-notes`,9),gi(12,`button`,10),Up(`click`,function(){nu(t);let c=XI();return ru(c.toggleMarked())}),gi(13,`mat-icon`),SD(14),xc()()()(),gi(15,`h1`,11),SD(16),xc(),gi(17,`p`,12),SD(18),xc(),jp(19,`app-question-nav`,13),xc(),gi(20,`div`,14),WI(21,Te,3,1,null,null,$I),xc(),gi(23,`section`,15)(24,`div`)(25,`h2`,16),SD(26,`Review questions`),xc(),gi(27,`p`,12),SD(28,` Open each answer to check the chapter in interview form. `),xc()(),WI(29,De,6,1,`details`,17,ie),xc(),jp(31,`app-question-nav`,18),xc()}if(e&2){let t=n,a=XI();Ev(8),ih(`Chapter `,a.position()+1,` of `,a.total()),Ev(),Fp(`difficulty`,a.difficulty())(`scenarioBased`,!0)(`tags`,a.tags()),Ev(2),Fp(`questionId`,t.id)(`question`,t.title),Ev(),Fp(`matTooltip`,a.isMarked()?`Remove from review`:`Mark for review`),Pp(`aria-pressed`,a.isMarked())(`aria-label`,(a.isMarked()?`Remove from review: `:`Mark for review: `)+t.title),Ev(),vD(a.isMarked()?`text-(--mat-sys-primary)`:`text-(--mat-sys-on-surface-variant)`),Ev(),oh(a.isMarked()?`bookmark`:`bookmark_border`),Ev(2),oh(t.title),Ev(2),Oc(` Reading chapter · `,t.sourceId,` `),Ev(),Fp(`previous`,a.previousLink())(`next`,a.nextLink()),Ev(2),GI(a.blocks()),Ev(8),GI(t.reviewQuestions),Ev(2),Fp(`previous`,a.previousLink())(`next`,a.nextLink())}}function qe(e,n){if(e&1&&(gi(0,`section`,1)(1,`h1`,28),SD(2,`Chapter not found`),xc(),gi(3,`p`,29),SD(4),xc(),gi(5,`a`,30)(6,`mat-icon`),SD(7,`arrow_back`),xc(),SD(8,` All System Design chapters `),xc()()),e&2){let t=XI();Ev(4),Oc(` Nothing in System Design matches “`,t.chapterId(),`”. `)}}var A=ae;var se=class e{store=b(C);title=b($o);scroller=b(Sn);chapterId=SP.required();chapter=qD(()=>A.find(n=>n.id===this.chapterId())??void 0);question=qD(()=>this.store.questionData().find(n=>n.id===this.chapterId()&&n.category===`system-design`));blocks=qD(()=>te(this.chapter()?.chapter??``));difficulty=qD(()=>this.question()?.difficulty??this.chapter()?.difficulty??`advanced`);tags=qD(()=>this.question()?.tags??[]);isMarked=qD(()=>this.question()?.isMarked??!1);position=qD(()=>A.findIndex(n=>n.id===this.chapterId()));total=qD(()=>A.length);sequence=qD(()=>{let n=this.store.questionData();return s.flatMap(t=>n.filter(a=>a.category===t))});previousLink=qD(()=>this.toTarget(this.neighbour(-1)));nextLink=qD(()=>this.toTarget(this.neighbour(1)));constructor(){_u(()=>{let n=this.chapter();this.title.setTitle(n?`${n.title} \xB7 System Design`:`System Design chapter not found`)}),PP(()=>{this.chapterId(),this.scroller.scrollToPosition([0,0])})}toggleMarked(){this.store.toggleMarked(this.chapterId())}reviewRuns(n){return ne(n)}neighbour(n){let t=this.sequence(),a=t.findIndex(p=>p.id===this.chapterId()),c=a+n;return a>=0&&c>=0&&c<t.length?t[c]:void 0}toTarget(n){return n?{link:[`/`,n.category,n.id],label:n.question}:void 0}static ɵfac=function(t){return new(t||e)};static ɵcmp=UE({type:e,selectors:[[`app-system-design-chapter`]],inputs:{chapterId:[1,`chapterId`]},decls:2,vars:1,consts:[[1,`mx-auto`,`flex`,`max-w-4xl`,`flex-col`,`gap-4`,`p-4`,`sm:p-6`],[1,`mx-auto`,`flex`,`max-w-4xl`,`flex-col`,`items-start`,`gap-4`,`p-4`,`sm:p-6`],[1,`sticky`,`top-0`,`z-10`,`-mx-4`,`flex`,`flex-col`,`gap-2`,`border-b`,`border-(--mat-sys-outline-variant)`,`bg-(--mat-sys-surface)/90`,`px-4`,`pt-4`,`pb-3`,`backdrop-blur`,`sm:-mx-6`,`sm:px-6`],[`routerLink`,`/system-design`,`aria-label`,`Back to all System Design chapters`,1,`inline-flex`,`items-center`,`gap-1`,`self-start`,`text-sm`,`font-medium`,`text-(--mat-sys-primary)`,`no-underline`,`hover:underline`],[1,`size-4.5!`,`text-lg!`,`leading-none!`],[1,`flex`,`items-center`,`gap-2`],[1,`shrink-0`,`text-sm`,`tabular-nums`,`whitespace-nowrap`,`text-(--mat-sys-on-surface-variant)`],[1,`min-w-0`,`overflow-hidden`,3,`difficulty`,`scenarioBased`,`tags`],[1,`ml-auto`,`flex`,`shrink-0`,`items-center`,`gap-1`,`[--mat-icon-button-state-layer-size:32px]`,`sm:gap-3`,`sm:[--mat-icon-button-state-layer-size:40px]`],[3,`questionId`,`question`],[`mat-icon-button`,``,`type`,`button`,3,`click`,`matTooltip`],[1,`m-0`,`text-xl`,`leading-snug`,`font-semibold`,`sm:text-2xl`],[1,`m-0`,`text-sm`,`text-(--mat-sys-on-surface-variant)`],[`label`,`Previous and next chapter`,3,`previous`,`next`],[`data-testid`,`chapter-content`,1,`flex`,`flex-col`,`gap-3`,`text-[0.95rem]`,`leading-relaxed`,`text-(--mat-sys-on-surface-variant)`],[1,`flex`,`flex-col`,`gap-3`,`border-t`,`border-(--mat-sys-outline-variant)`,`pt-4`],[1,`m-0`,`text-lg`,`font-semibold`],[1,`rounded-lg`,`border`,`border-(--mat-sys-outline-variant)`,`p-3`],[`label`,`Previous and next chapter, at the end of the chapter`,1,`mt-2`,`border-t`,`border-(--mat-sys-outline-variant)`,`pt-4`,3,`previous`,`next`],[1,`m-0`],[1,`m-0`,`flex`,`list-disc`,`flex-col`,`gap-1`,`pl-5`],[1,`m-0`,`mt-3`,`text-lg`,`font-semibold`,`text-(--mat-sys-on-surface)`],[1,`m-0`,`mt-2`,`text-base`,`font-semibold`,`text-(--mat-sys-on-surface)`],[1,`m-0`,`mt-2`,`text-sm`,`font-semibold`,`text-(--mat-sys-on-surface)`],[1,`rounded`,`bg-(--mat-sys-surface-container-high)`,`px-1`,`py-0.5`,`font-mono`,`text-[0.85em]`],[1,`font-semibold`,`text-(--mat-sys-on-surface)`],[1,`cursor-pointer`,`font-medium`],[`data-testid`,`review-answer`,1,`mt-2`,`text-sm`,`leading-relaxed`,`text-(--mat-sys-on-surface-variant)`],[1,`m-0`,`text-xl`,`font-semibold`],[1,`m-0`,`text-(--mat-sys-on-surface-variant)`],[`mat-stroked-button`,``,`routerLink`,`/system-design`]],template:function(t,a){if(t&1&&VI(0,Ie,32,19,`section`,0)(1,qe,9,1,`section`,1),t&2){let c;BI((c=a.chapter())?0:1,c)}},dependencies:[Pn,zn,Rt,Mt,wt,Vt,_t,Nt,J,N,Y],encapsulation:2})};export{se as SystemDesignChapterDetail};