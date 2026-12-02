# Research 

This document helps explain how i got to the solution: which questions I asked, which options I looked at, 
why I picked what I picked, and what did i actually learn while building this proof of concept.

## 1. What is the real problem we encounter here?

The task mentions an old stack consisting of PHP, MySQL, jQuery but the stack as per the task is not the main problem here. And looks like the main problem is **coupling**:

- One repo and one release for every squad 
- Squads in different countries waiting on each other
- One bug in one area can block every other area 

So the question is not only "which framework", but how do we let the squads work and release independently, 
and how do we get there without stopping a platform with 1 million bookings a week.

## 2. Do we need microfrontends at all?

Microfrontends itself add complexity as in more repos, more pipelines, runtime integration, so they need a real 
reason.

**Real reasosn and all of them apply here:**

- Several squads in different countries, each owning a clear business domain like booking, hotels, payments, invoicing. 
- The goal from the CEO is to have independent work and releases
- More sub-products will be added over time, so growth is expected as well. 
- The migration has to happen in steps, so old and new must run side by side anyway 

**Alternative consideration: modular monolith** One Angular app with strict modules per squad, 
In its core it is simpler and would be already an improvement for the setup, but there is still one build and one 
release for everyone, so it doesn't meet the request and the goal. 

**Conclusion:** microfrontends, one per sub-product, with a thin shell. 

## 3. How do we put the apps together? 
|Approach| How it works | What i found | Fit |
|---|---|---|---|
| Build-time packages | each app is an npm package installed into the shell | Simple and type-safe, but every release of an app needs a shell build and deploy | No, releases stay coupled | 
|Server-side / edge composition | The server or CDN stitches the HTML fragments together | Good for content pages and SEO, harder for a highly interactive booking app with shared navigation | Only for public pages| 
| iframes | Each app in its own frame | Strongest isolation, but bad UX: routing, modals, scrolling, slower loading | Only where isolation matters more than UX |
| Web Components only | Each app is a custom element | Framework-neutral, but styling, bundle size and sharing dependencies are harder | Good for small shared pieces like the header, not as the backbone |
| single spa | A root config mounts apps by route | Mature and framework-agnostic, but adds its own lifecycle layer and conventions on top of Angular | Possible, more than we need |
| Webpack Module Federation | The shell loads remote bundles at runtime, shared libraries load once | Proven and widely used, but needs the Webpack builder. Angular's default builder is now esbuild, so this means staying on the older build path | Works, but goes against Angular's direction |
| **Native Federation** | Same idea as Module Federation, built on browser standards (ES modules and import maps), works with the esbuild builder | Fits modern Angular, bundler-agnostic core, versioned together with Angular | **Chosen** |


**Why runtime composition** allows squads to deploy their applications independently without rebuilding the shell, while maintaining an integrated user experience. This makes it a suitable approach for Enceladus.

## 4. Why Native Federation over Webpack Module Federation? 

Both actually follow the same model: a shell loads remotes at runtime and shared libraries like Angular once.

- **It works with Angular's current build system(esbuild).** Webpack module federation would keep every app on the older Webpack builder, which is slower and not where Angular is going. 
- **It is build on web standards** Remotes are plain ES modules, and the shell builds an import map at startup.
- **The core is the bundler - and framework agnostic**, so it does not lock the platform to one tool. 
- **It is versioned together with Angular majors** which makes the upgrades predictable. 



What I am careful about:
- Its comunity is smaller than Module Federation's community.
- I have not used it in production before, which is the reason i built the proof of concept.
- Module Federation stays as a fallback if a blocking issue would show up.

## 5. Why Angular? 

- Assuming the squads have Angular experience or are willing to adopt it, Angular provides a consistent foundation across the platform. My own Angular experience also allowed me to validate the proposed architecture through the PoC.
- Angular is opinionated, so code looks the same accross squads in different countries. That helps reviews, onboarding and moving people between squads. 
- Long-term support and a predictable release schedule suit a large product. 
- One main framework means one design system implementation and one shared runtime. 


## 6. One repository or many ? 

**Monorepo for example Nx:** one place for everything, easy refactoring across apps, shared tooling. It can support independent deployments too. 

**Polyrepo:** one repo per app, plus the shell and shared packages. 

I chose Polyrepo, because the squads are in different countries and require clear ownership of their apps. 
Separate repos give each squad its own pipeline, reviews and releases. The cost is keeping shared pieces in sync which should be handled with versioned packages, semantic versioning and contract checks. 
A properly configured monorepo also could satisfy these requirements.

The proof of concept is on one repo only for the sole reason that it is easier to run. 

## 7. How do the apps talk to each other? 

Options that i had and looked into: a global store, shared services, browser events, and navigation through them by passing ID's. 

- A global store: would couple every app to the same state shape, reason why i didnt go with it. 
- Navigation with ID's: is the first choice. One app sends the user to another with only an ID, and the other loads the data from a single SoT the backend. 
- Browser events: only for small signals that say okay something happened between apps that are visible at the same time, but not with personal user data or payment info. 
- The backend is always the source of truth and nothing from the frontend is trusted as proof of authorization or payment. 

## 8. How do we migrate without breaking prod? 

Never Big Bang rewrites that is rejected. Too risky for a platform with that much traffic, and also nothing would reach the users until everything is done. 

Strangler fig: a gateway in front of the platform sends each URL path either to the new apps or to the legacy PHP app, and one section moves at a time and if rollback is needed it is one routing change. 

To make old and new feel like one product during the migration: 

- The login should stay the same(one identity provider, and a shared session cookie on the same domain)
- The same header for every page, built once as a Web Component so it works with both Angular and legacy PHP, same as what we have under our shared header on the PoC. 
- The same design tokens (CSS vars) in old and new styles.

## 9. What i learned from this proof of concept 

Building the PoC confirmed the main ideas and showed some things i would not have seen in paper: 

- Runtime loading works as expected. The shell loads all apps served separately, and a payment flow works across two of them with only an ID passed between them. 
- All Apps must be on the same Angular major version. By mistake i created one app in Angular 22 with CLI, and the federation config was not compatible. This tells us major upgrades need to be coordinated properly. 
- Remotes should bring their own providers: a Remote's root injector is the shell's, so a remote that relies on root silently depends on the shell's setup. Registering provideHttpClient and services on the remote's own routes keeps it indepenendent. 
- A remote that is down doesn't stop the shell. The shell skips it at startup, and when a user opens its section the route shows "this section is unavailable" while the rest of the app keeps working. The section comes back after a page reload, because the shell reads the manifest once on load. One thing that still matters: a remote that answers slowly delays the shell's startup, because the shell waits for every remoteEntry.json.
- A shared header needs a navigation contract: Plain links reload the whole app on every click. The header now sends a navigate event that the shell handles with its router, and legacy php pages simply can follow the link. 
- Some Native Federation options have side effects. With ignoreUnusedDeps turned on, the remote calculated its shared dependencies at startup, and in development rxjs and @angular/common failed to load ("Unsupported Content-Type text/html"). Turning the option off in the remotes fixed it.

## Sources 

- Native Federation for Angular (README): https://www.npmjs.com/package/@angular-architects/native-federation
- Native Federation core: https://www.npmjs.com/package/@softarc/native-federation
- Angular Architects, Micro Frontends with Modern Angular, Part 1: Standalone and esbuild: https://www.angulararchitects.io/blog/micro-frontends-with-modern-angular-part-1-standalone-and-esbuild/
- Florian Rappl, Micro Frontends with Native Federation: https://dev.to/florianrappl/micro-frontends-with-native-federation-56j4
- Martin Fowler, Strangler Fig Application: https://martinfowler.com/bliki/StranglerFigApplication.html
 