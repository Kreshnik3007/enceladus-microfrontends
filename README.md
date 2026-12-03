# Enceladus Frontend

Architecture proposal and proof of concept for migrating the monolith to Angular microfrontends.

## Documentation

- [Research](docs/research.md) - how I got to the solution, the options I compared and what I learned from the PoC
- [Architecture](docs/architecture.md) - the proposal, decisions, migration plan, risks and the PoC scope

## Structure of the repo: 
- shell/ - layouts, header, routing, and loads the microfrontends - on port 4200
- pandora/ - bookings microfrontend, built to show the users bookings with some mocked data - on port 4201 
- hyperion/ - payments microfrontend, pays a booking by its id - on port 4202
- titan/ - invoices microfrontend, lists invoices for paid trips - on port 4203
- prometheus/ - hotels microfrontend, lists hotels and destinations - on port 4204
- mock-api/ - fake BE with json-server, for now holds mock data for bookings, invoices and hotels - on port 3000
- shared/header/ - shared header as a web component 
- shared/design-tokens/ - shared css variables 

In a real app each of these would have been its own repo, here i've put them in one repo only to keep the proof of concept easy to run. 

## How to run the app: 

Needs Node 20.19+ or 22.12+ (Angular 21).

Each app runs in its own terminal. Cd to every folder e.g cd shell, cd pandora...

```bash 
 npm install 
 npm start
```

Start the shell last, after mock-api, pandora, hyperion, titan and prometheus are running. The first install and start of each app takes a while.

Open app on http://localhost:4200 

If a section shows "this section is unavailable", that remote wasn't running yet when the page loaded. Start it and reload the page.

## What to try or test 

- From the main page click on My bookings
- My bookings loads the bookings from the mock api.
- Click pay now on any booking that is on pending status, fill the form and pay. The form expects 16 digits for the card number, MM/YY for expiry and 3 digits for CVC.
- Once confirmed user is navigated back to my bookings and status switches from pending to confirmed.
- Go on invoices on header and you can see the past bookings confirmed invoices (seed data: paying doesn't create an invoice in the PoC). 
- Go on hotels on header and you can see the list of hotels and destinations.
- Stop any app, for example pandora, and reload. Its section shows "this section is unavailable" while the rest keeps working.

To reset the data: git checkout -- mock-api/db.json