# Circuit Class: current architecture

Last audited: 2026-12-02

This document describes the working tree as it exists today. The long-term
product plan is in [PLAN.md](./PLAN.md); it is not a description of completed
features.

## Application

- React 19, TypeScript, Vite 8, TanStack Start/Router, Tailwind CSS 4, and
  shadcn-style UI components.
- The Lovable Vite wrapper configures TanStack Start, React, Tailwind, path
  aliases, SSR, and Cloudflare/Nitro output. Keep its plugin setup intact.
- Routes: `/`, `/learn`, `/learn/$lessonId`, `/challenge/$id`, `/build`,
  `/boards/uno`, and `/help/simulator`.
- The app shell provides Home/Learn navigation, a saved light/dark theme, and
  bottom navigation on narrow screens.

## Learning content

- `src/content/types.ts` defines lessons, content blocks, quizzes, modules, and
  challenges.
- `src/content/index.ts` defines the course catalog and lazy-loads lesson bodies
  from `src/content/lessons/m1.ts` and `src/content/lessons/extended.ts`.
- Lesson and challenge content is authored in TypeScript. There is no admin
  authoring tool, Markdown pipeline, versioned publishing workflow, or
  translation system.
- Lessons use internal `needs_review` metadata. The learner route currently
  filters by module availability, not publication status; it does not display a
  teacher-review prompt.
- The course currently exposes 11 modules and 58 lesson entries. Lessons
  generally contain explanatory blocks and a multiple-choice check. Only some
  topics have dedicated interactive visuals.

## Simulator

```text
Workbench and CodeMirror
        |
      useBench
        |
     SimEngine interface
        |
  module Web Worker
   - lexer and parser
   - bounded Arduino-style interpreter
   - board profiles
   - circuit net solver and component models
   - warnings and challenge tests
```

- The interpreter runs in a Web Worker and does not use `eval` or
  `new Function`. It is not a full C++ compiler or MCU emulator.
- `src/sim/boards.ts` defines Uno, Nano, Mega 2560, and ESP32 profiles. The
  current Free Build and challenge screens are locked to the Uno; the only
  board reference page is `/boards/uno`.
- `src/sim/circuit.ts` defines nine component types: LED, RGB LED, resistor,
  push button, potentiometer, buzzer, LDR, LM35, and DC motor. Component
  terminals and labels are data-driven, but rendering and electrical behavior
  are implemented in switch statements in the simulator.
- The solver uses breadboard nets and approximate electrical models. It is an
  instructional model, not hardware certification. It does not simulate robot
  physics, motor movement, sound, WiFi, Bluetooth, displays, or most external
  sensors.
- Free Build saves projects to browser storage, shares a copy in a URL, and
  exports an SVG drawing. These are not account-backed projects.

## Persistence and services

- Guest progress and challenge work use `localStorage`; Free Build has its own
  local project store.
- Supabase client/auth scaffolding is present, but there are no learner account,
  class, or teacher product routes. There is no application data schema to
  update in this repository. Lovable manages database schema changes.
- An installable PWA precaches the built app assets and local public files,
  caches recently visited pages with a network-first strategy, and caches
  lesson images. Previously opened pages and the local simulator can work
  offline after the first visit. There is not yet a lesson download manager,
  background sync, or cloud-data sync.

## Verification

- Unit and component tests use Vitest, Testing Library, and jsdom.
- `npm test` runs the Vitest suite; `npm run typecheck` runs `tsc --noEmit`.
- `.github/workflows/ci.yml` runs typecheck, tests, lint, and production build
  on pushes and pull requests. There is no Playwright end-to-end suite.
- Responsive layouts and touch interactions exist, but real low-cost phone,
  360px acceptance, and slow-network checks remain outstanding. Installed and
  offline behavior should still be checked on target phones.

## Planned boundaries

- Keep the current React/TanStack stack and the `SimEngine` boundary unless
  measured requirements demonstrate a need to change them.
- Do not describe a board, component, or feature as simulated unless its
  behavior is implemented and tested.
- Do not edit Lovable-managed database migrations or generated files directly.
- Treat explicit offline downloads, account sync, classroom privacy, robot physics, and
  hardware upload as separate capabilities with their own acceptance tests.
