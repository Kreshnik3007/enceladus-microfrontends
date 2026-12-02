# Enceladus Frontend Arch

Architecture proposal and proof of concept for migrating the monolith from PHP, MySQL, jQuery to Angular microfrontends.

## Structure or the repo: 
- shell/ - will have layouts, header, routing, and will load microfrontends - on port 4200
- pandora/ - bookings microfrontend, built to show the users bookings with some mocked data - on port 4201 
- hyperion/ - payments microfrontend, pays a booking by its id - on port 4202
- titan/ - invoices microfrontend, lists invoices for paid trips - on port 4203
- prometheus/ - hotels microfrontend, lists hotels per destination - on port 4204
- mock-api/ - fake BE with json-server, for now holds mock data for bookings, invoices and hotels - on port 3000
- shared/header/ - shared header as a web component 
- shared/design-tokens/ - shared css variables 

In a real app each of these would have been its own repo, here i've put them in one repo only to keep the proof of concept easy to run. 

## How to run the app: 

Each app runs in its own terminal. Cd to every folder e.g cd shell, cd pandora...

```bash 
 npm install 
 npm start
```
Start the shell last, after mock-api, pandora, hyperion, titan and prometheus are running.

Open app on http://localhost:4200 

## What to try or test 

- From the main page click on My bookings
- My bookings loads the bookings from the mock api.
- Click pay now on any booking that is on pending status, fill the form and pay.
- Once confirmed user is navigated back to my bookings and status switches from pending to confirmed.
- To reset the data just go to db.json under mock-api directory and change any status back to what it was or play with it as you want.
- Go on invoices on header and you can see the past bookings confirmed invoices. 
- Go on hotels on header and you can see the list of hotels per destination.

// next is arch proposal... 

