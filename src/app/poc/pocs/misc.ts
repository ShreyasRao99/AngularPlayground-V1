import { Poc } from '../../../types/poc-type';

export const MISC_POCS: Poc[] = [
  {
    id: 'misc-sse-stream',
    category: 'misc',
    title: 'Stream a ChatGPT-style answer with SSE',
    summary: 'A small SSE server, a fetch stream reader in Angular, stop, retry and reconnect.',
    durationMinutes: 90,
    prompt: `Show Pokémon names one at a time, the way a chat answer appears.
Run "npm i express", save the starter as server.js and run it with Node 18+.
Add proxy.conf.json containing { "/api": { "target": "http://localhost:3000" } }
and start Angular with "ng serve --proxy-config proxy.conf.json".
Create ChatComponent with a prompt input, Send, Stop and Retry buttons, and an answer area.`,
    endpoints: [{ path: '/api/pokedex-stream', note: 'Local SSE endpoint from the starter' }],
    steps: [
      {
        title: 'Read the raw stream',
        task: 'Run "curl -N http://localhost:3000/api/pokedex-stream". Watch events arrive one by one. Identify id:, event:, data:, the blank line between events and the ": ping" heartbeat.',
        learn: 'What are Server-Sent Events',
      },
      {
        title: 'Read it with fetch',
        task: 'In ChatService, POST the prompt with fetch. Use response.body.getReader() and TextDecoder, buffer the text, split on blank lines, and append each token to a signal. Expected: names appear one at a time.',
        learn: 'Streaming with fetch',
      },
      {
        title: 'Stop',
        task: 'Pass an AbortController signal to fetch and call abort() from Stop. Abort the previous request before every Send. Expected: text stops at once, and clicking Send twice never mixes two answers.',
        learn: 'Cancellation',
      },
      {
        title: 'Error, empty and retry',
        task: 'Send the prompt "fail" (500) and "empty" (no tokens). Check response.ok, show an error with Retry for the first and "No results" for the second. Ignore AbortError, since Stop is not a failure.',
        learn: 'Streaming UI states',
      },
      {
        title: 'EventSource and reconnect',
        task: 'Add a button that opens new EventSource("/api/pokedex-stream?drop=1"). The server ends the stream after 5 tokens. Expected: the browser reconnects by itself, sends Last-Event-ID (check the Network tab) and resumes at token 6. Close it on the done event.',
        learn: 'EventSource vs fetch, automatic reconnect',
      },
    ],
    stretch: [
      'Batch token updates with requestAnimationFrame.',
      'Explain what you would have to add yourself to get reconnect with fetch.',
      'Compare SSE with WebSocket for this feature.',
    ],
    starter: `// server.js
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

app.listen(3000);`,
    covers: ['misc-20', 'misc-7', 'angular-55', 'angular-49'],
  },
  {
    id: 'misc-workers',
    category: 'misc',
    title: 'Two workers, two jobs: web worker and service worker',
    summary: 'Move slow filtering off the main thread, then make the app load offline.',
    durationMinutes: 90,
    prompt: `Create BrowseComponent with a text input and a list. On load, fetch
https://pokeapi.co/api/v2/pokemon?limit=1000. Filter the names on every keystroke using slowMatch(),
which wastes 0.5ms per item on purpose. Part A fixes the typing lag with a web worker.
Part B makes the app load offline with a service worker.`,
    endpoints: [{ path: '/pokemon?limit=1000', note: 'The list to filter' }],
    steps: [
      {
        title: 'A1: Reproduce the lag',
        task: 'Filter in the component with slowMatch(). Type "char" quickly. Expected: typing stutters, and a longtask PerformanceObserver logs tasks of about 500ms.',
        learn: 'Long synchronous work blocks the main thread',
      },
      {
        title: 'A2: Move it to a web worker',
        task: 'Run "ng generate web-worker filter". Move slowMatch() and the filtering into the worker, and exchange data with postMessage. Expected: typing is smooth and the long tasks from filtering are gone.',
        learn: 'What a web worker is and how it communicates',
      },
      {
        title: 'A3: Ignore old replies and clean up',
        task: 'Send an id with each message and show only the reply with the latest id. Terminate the worker in ngOnDestroy. Try reading document inside the worker and note the error.',
        learn: 'Worker limits and lifecycle',
      },
      {
        title: 'B1: Add the service worker',
        task: 'Run "ng add @angular/pwa", then "ng build". Serve the output with "npx http-server -c-1 dist/<app-name>/browser" (ng serve will not do). Check DevTools > Application > Service workers.',
        learn: 'How Angular registers a service worker',
      },
      {
        title: 'B2: Go offline',
        task: 'Load the page, wait for the service worker to activate, tick Offline in the Network tab and reload. Expected: the app loads but the list fails. Add a dataGroups entry for https://pokeapi.co/** with strategy "performance", rebuild, load twice online, then retry offline.',
        learn: 'assetGroups vs dataGroups',
      },
      {
        title: 'B3: Ship a new version',
        task: 'Change the page heading and rebuild. Reload: the old heading still shows. Use SwUpdate.versionUpdates to show a "Reload" button on VERSION_READY.',
        learn: 'How cached versions are updated',
      },
    ],
    stretch: [
      'Explain why a service worker would not fix the typing lag, and a web worker would not make the app work offline.',
      'Compare the "freshness" and "performance" strategies with the network offline.',
    ],
    starter: `slowMatch(name: string, query: string): boolean {
  const end = performance.now() + 0.5;
  while (performance.now() < end) {}
  return name.includes(query.toLowerCase());
}`,
    covers: ['misc-21', 'js-21', 'performance-15', 'performance-7'],
  },
  {
    id: 'misc-pwa-security',
    category: 'misc',
    title: 'Security boundaries: CORS, auth and XSS',
    summary: 'Break and fix CORS, auth and XSS, and see what HTTPS does not solve.',
    durationMinutes: 30,
    prompt: `Run the starter as server.js with "node server.js" (port 3000). Run your Angular app on
port 4200 and create SecurityComponent with a button for each request and an area showing the
status and response. Keep the Network and Console tabs open.`,
    endpoints: [
      { path: 'http://localhost:3000/profile', note: 'Needs any logged-in token' },
      { path: 'http://localhost:3000/admin', note: 'Needs the admin token' },
    ],
    steps: [
      {
        title: 'Trigger a CORS error',
        task: 'Call /profile with no headers. Expected: a CORS error in the console and status 0 in Angular. Then run "curl -i http://localhost:3000/profile": you get a 401, because CORS is enforced only by browsers.',
        learn: 'What CORS is',
      },
      {
        title: 'Fix it on the server',
        task: 'Set Access-Control-Allow-Origin to http://localhost:4200. Expected: Angular now sees 401. Then send "Authorization: Bearer user-token". It fails again on the OPTIONS preflight. Fix it by allowing the Authorization header and answering OPTIONS with 204.',
        learn: 'Preflight requests',
      },
      {
        title: '401 vs 403',
        task: 'Call /admin with no token (401), user-token (403) and admin-token (200). Handle 401 and 403 with different messages in an HTTP interceptor.',
        learn: 'Authentication vs authorisation',
      },
      {
        title: 'Hiding a button is not security',
        task: 'Hide the admin button for normal users. Then call /admin with curl and admin-token. It still works, so the server check is the only real protection.',
        learn: 'What belongs on the server',
      },
      {
        title: 'XSS',
        task: 'Bind the string <img src=x onerror="alert(1)"> with [innerHTML]. Expected: no alert, because Angular sanitises it. Then save a token in localStorage and read it from the console, as any injected script could.',
        learn: 'What XSS is and how Angular protects you',
      },
      {
        title: 'What HTTPS covers',
        task: 'For each, answer whether HTTPS prevents it and why: someone on public Wi-Fi reading your token, XSS, a missing role check, a stolen token being reused.',
        learn: 'HTTPS vs application security',
      },
    ],
    stretch: [
      'Add a Content-Security-Policy to the Angular page and block an inline script.',
      'Move the token to an HttpOnly cookie and list what changes for CORS and CSRF.',
    ],
    starter: `// server.js (the hard-coded tokens are for practice only)
const http = require('http');

http.createServer((req, res) => {
  // add CORS headers here in step 2

  const token = req.headers.authorization?.replace('Bearer ', '');
  let status = 200;
  if (token !== 'user-token' && token !== 'admin-token') status = 401;
  else if (req.url === '/admin' && token !== 'admin-token') status = 403;

  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ status }));
}).listen(3000);`,
    covers: ['misc-22', 'misc-15', 'misc-7', 'misc-20'],
  },
];
