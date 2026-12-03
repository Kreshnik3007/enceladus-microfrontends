# Enceladus: Frontend Architecture
 
## Summary
 
Enceladus is a booking platform built as one PHP, MySQL and jQuery monolith. Every squad works in the same repository and releases together, so one team can block all the others.
 
I propose splitting the frontend into **microfrontends**: a thin **Enceladus shell** and one independently deployed app per sub-product (Pandora, Prometheus, Hyperion, Titan and future ones). Each squad owns, builds, tests and releases its own app.
 
The migration is **step by step (strangler fig)**. Old and new run side by side behind one domain, and sections move to the new apps one at a time. The backend stays the source of truth.
 
Why I chose this, and the alternatives I compared, are in [research.md](research.md). This document describes what I propose and how it works.
 
---
 
## Context and goals
 
**Today**
- One monolith and one repository for every squad
- Squads in different countries working on the same codebase
- One release for everyone, so a bug in one area blocks every other area
- About 1 million bookings per week, so the platform must stay stable during the change

**Goals**
1. Squads work and release **independently**
2. A **pragmatic, future-proof** architecture for the whole product
3. Focus on the **frontend**
4. Migrate within **12 months** without disrupting production

**Assumptions**
- Existing backend APIs can be reused or wrapped during the migration
- The full scope of each sub-product isn't known yet, so the timeline is validated after a short discovery phase
- Traffic alone is not the reason for microfrontends. Team autonomy and independent releases are.

---

## Proposed architecture 

![Proposed Architecture](images/Proposed_architecture.png)

### The shell 

The shell stays thin. It owns only: 

- Layout, navigation and the shared header
- Login state, logout and session handling 
- Routing and loading the right microfrontend 
- Global Styles and design tokens 
- Error fallbacks when a microfrontend fails to load 

The shell never contains business features. If it does, it becomes a new monolith. 

Ownership: the shell is Enceladus, the platform part of the product. It belongs to a small platform squad that also owns the gateway, the shared header, the design tokens and the CI/CD templates. The product squads own their microfrontends. 
Changes to shared pieces go through platform squad and are recorded as short ADRs, which is how squads in different countries agree on shared things without meetings for everything. 

### Microfrontends
 
- One per sub-product, owned by one squad
- Each one is built, tested and deployed on its own, and loaded by the shell lazily when its route is opened
- Each remote exposes its routes (`./routes`), the shell only knows its name, URL and the routes it exports. Routes are the contract between them.
- Each remote brings its own providers (HTTP client, services) on its own routes, so it doesn't depend on how the shell is set up
- Hyperion is a checkout step, not a page users browse. It's opened with `/payments/:bookingId` and doesn't care which product the booking came from, so hotel bookings would use the same route.

### Angular and Native Federation 

- Angular is default framework for each sub-product. A squad with a strong reason can use another framework behind a Web Component, but that's the exception. 
- Native Federation loads the remotes at runtime. The shell reads a manifest per environment that lists where each of the remotes live. 
- Angular, RxJS and the shared packages load once as a shared singletons. 
- **The price**: every app must stay on the same Angular major version as the shell. 
Major upgrades are coordinated by the platform squad. Minor and patch updates stay independent. 

### Repositories 

One repo per microfrontend, plus one for the shell and one per shared package. Each squad owns its repo, pipeline, reviews and release schedule. 

Shared pieces such as design tokens and header are versioned packages in a private registry, so squads upgrade on their own schedule. 

Some duplication is accepted on purpose. Each remote has its own small data service with the same pattern. Across separate teams, a little duplication is cheaper
than a shared library that couples everyone's releases. Something becomes shared only when it's stable and really the same everywhere. 


--- 


## Key decisions 

### Performance

- 1 million bookings a week is about 1.7 per second on average. Peaks and the read/write split need real data, so measure first and optimise based on what we find.
- Small shell, remotes lazy-loaded per route, shared Angular loaded once.
- Static files on a CDN, bundle budgets per remote, Core Web Vitals per route, and load tests (k6) before peak events.

### Data and communication 

- No global store shared between microfrontends. Each app keeps its own local state. 
- The backend is the source of truth in the meaning of each app fetches its own data from their own API. 
- First choice for talking between apps: navigation with ID. Pandora sends the user to /payments/2, and Hyperion loads the booking from the backend. 
- Browser events only for small something has happened such as signals between apps visible at the same time, never with personal or payment data. 
- Nothing from the frontend is trusted as proof of authorization or payment. The backend should check every request. 

### Authentication 

- One central identity provider (OIDC), used by both the legacy app and the new apps
- The session lives in a secure HttpOnly cookie on the shared domain, so users log in once for old and new parts. 
- The APIs sit behind the same gateway and domain, so the remotes never handle tokens themselves. 

### Payments 

- Hyperion receives only the bookingId. The amount always comes from the backend. 
- Card data is handled by the payment provider hosted fields so it never touches our code. 
- The backend decides the payment status, based on the providers confirmation such as webhooks. The frontend only shows it. 
- After paying, the other apps reload the status from the backend instead of trusting what Hyperion said. 
- Duplicate payments are prevented with idempotency keys, and payments stuck in processing are checked with the provider by a backend job. 

### Design System 

- Owned by the UX/UI team together with the platform squad. 
- Design tokens as CSS vars, so every migrated app and also the legacy share the same colours and spacing. 
- Shared pieces that must work in both old and new, like the header, are built as Web Components. 
- Versioned packages: so squads upgrade at their own pace. 

### Reliability 

- A failing microfrontend must not take down the shell. A missing remote is skipped at startup, and  its section shows as " this section is unavailable" while the rest keeps working. 
- A remote that answers slowly delays the shell's startup, so remote entries need fast hosting such as CDN and short timeouts. 
- Error tracking per microfrontend, tagged with the remote's name, so the right squad gets alerted. Can use e.g Application Insights and also catch errors timing and why it happened. 
- Each squad can roll back its own app in case of major issues. 

### SEO 

The logged in booking app is client-side rendered. Public pages that need SEO such as landing pages and destinations are served separately, static or server-rendered. 

--- 

## Migration: old and new side by side 

### Strangler fig

A gateway in front of the platform decides, per URL path, whether a request goes to the new apps or the legacy app. 

![Requests on Gateway](images/gateway_diagram.png)

- When a section is migrated, one routing rule changes. Rolling back means changing it back as long as the API and the saved data stay compatible with the legacy app. That's why the backend stays shared during the migration. 
- The legacy app still gets bug fixes and security updates, but no new features. 

### Keeping it seamless 

- One Login the same identity provider and session cookie. 
- One Header: built once as a Web Component and used in both legacy pages and the new shell. 
- The same look: design tokens applied to the legacy CSS as well 

### The booking and payment hand-off 

1. Pandora sends the user to Hyperion with only the bookingId.
2. Hyperion loads the amount from the backend and the user pays through the payment provider.
3. The provider confirms the payment to the backend (webhook).
4. The user goes back to Pandora, which loads the real status from the backend.

While Hyperion is still legacy, Pay now is a normal link with a full page load, so the gateway sends it to the old payment page. Once Hyperion is migrated, it becomes a router navigation inside the shell.


### Migration order 

1. Titan first: read-only and low risk, a safe place to prove the setup in production. 
2. Prometheus and Pandora: the main browsing and booking flows, one section at a time, behind feature flags. 
3. Hyperion last: the most critical flow, with full end to end testing. 


### Roadmap for 12 months. 

- Month 1-2: Foundation such as Gateway, shell, identity provider, design tokens, shared header, CI/CD templates, monitoring.
- Month 3-4: Titan in production with feature flags and gradual rollout. 
- Month 5-9: Prometheus and Pandora, one section at a time. 
- Month 9-11: Hyperion with full end to end testing. 
- Month 12: Stabilising, performance tuning and retiring the legacy parts where safe. 

---

## Delivery and quality 

### Release and rollback 

- One pipeline per microfrontend: lint, tests, build and deploy. 
- Each remote deploys at its own place on the CDN. Releasing or rolling back means pointing to another version of that remote. The shell and other remotes do not change. 
- Smoke test after each deploy checks that the shell loads every remote answers. 

### Adding a new sub-product 

Prometheus in the PoC is the example: 

1. New repo from the remote template
2. The remote exposes './routes' 
3. The platform squad adds one line to the manifest, one route in the shell and a link in the navigation (header or home page). 

That's rare. Everyday releases of existing remotes do not touch the shell at all. 

### Testing 

- Unit and component tests in each microfrontend. 
- Contract checks in CI: load each remote's remoteEntry.json and check the exposed names the shell expects. In the PoC a renamed export BOOKING_ROUTES vs BOOKINGS_ROUTES compiled just fine and only broke in the browser. 
- A small end-to-end suite for the critical flow: booking, payment, invoice. 

### Observability 

- The gateway adds a correlation ID to every request, so one booking can be traced from the browser to the backend. 
- Error tracking and performance monitoring per microfrontend. 
 
--- 

## Risks and mitigations 

- Too much shared code couples squads again: share only the framework runtime, tokens and the header. Everything else stays in each squad's repo.
- Contract drift between repos: contract checks in each pipeline, versioned packages and deprecation periods.
- Angular version mismatch between shell and remotes: coordinated major upgrades owned by the platform squad.
- Inconsistent UI across squads: design tokens everywhere, UX/UI ownership and design reviews.
- Payment flow breaks during the migration: payments migrated last, end-to-end tests, feature flags and rollback through routing.
- 12 months is too short for full legacy retirement: discovery first, low-risk areas first and honest re-planning.

## Bonus Backend Arch: 

The backend has the same goal: squads working on their own. But rewriting frontend and backend at the same time would be double the risk especially in a very tight deadline. 

- Keep PHP and MySQL for now. They work and the team knows them. Reuse the existing API's or add small adapter endpoints for the new frontend. 
- Organise it as modular monolith: one module per domain such as bookings, payments, invoices etc. Each with an owning squad, and no module reading another modules tables directly. 
- Split out separate services with only a proven need, such as scaling, ownership, reliability. Payments are likely first candidate because of their stricter rules, but that depends on the real backend and the product roadmap for the next 2-3 years. 
- Scaling: measure first. Can be Read Replicas, caching and vertical scaling come before any bigger change. 

--- 

## Proof of concept 

The repository contains a small working proof of concept. It is not an MVP. It just exists to prove the risky parts of this proposal in code. 

- shell (4200): thin Enceladus shell with the header, home, not found and fallback pages, and routing.
- pandora (4201): my bookings from the API, with Pay now for pending bookings.
- hyperion (4202): payment step for one booking, opened with `/payments/:bookingId`.
- titan (4203): invoices for paid trips.
- prometheus (4204): hotels and destinations.
- mock-api (3000): json-server as a fake backend.
- shared/header: the shared header as a Web Component.
- shared/design-tokens: CSS variables used by every app.

**What it proves**
- The shell loads four independently built and served Angular apps at runtime
- Apps talk through routes and IDs, never shared state: Pandora → `/payments/2` → Hyperion loads the booking, pays → back to Pandora, which reloads and shows it confirmed
- A remote that is down only affects its own section
- One header for old and new: it sends a `navigate` event the shell handles with its router, and a legacy page just follows the link
- Shared design tokens give every app the same look
- Each app is tested on its own (Vitest)

**Shortcuts taken on purpose**
- Login is mocked
- The payment form has its own card fields instead of the provider's hosted fields
- Hyperion sets the booking status itself, because the API is mocked. In production the provider's webhook makes the backend do it.
- Invoices are fixed seed data
- URLs are hard-coded for localhost, and the manifest is a static file
- Shared packages are installed from local folders instead of a registry
- All apps are in one repository so the PoC is easy to run
- Booking a hotel isn't built. It would reuse `/payments/:bookingId`.
- The fallback page appears per page load. Retrying a remote without a reload would be a next step.

**What I would do next**
- Contract checks in CI
- Environment configuration for URLs
- A real identity provider
- An end-to-end test for booking, payment and invoice
- A shared base stylesheet (buttons, links) on top of the tokens

*Just a Note: this proposal is based on research, my production experience with Angular, and this proof of concept. I haven't run Native Federation in production yet, so the setup would be validated further before rollout.*