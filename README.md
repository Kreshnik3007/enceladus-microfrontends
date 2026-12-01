# Enceladus Frontend Arch

Architecture proposal and proof of concept for migrating the monolith from PHP, MySQL, jQuery to Angular microfrontends.

## Structure or the repo: 
- shell/ - will have layouts, header, routing, and will load microfrontends - on port 4200
- pandora/ - bookings microfrontend, built to show the users bookings with some mocked data - on port 4201 
- shared/header/ - shared header as a web component 
- shared/design-tokens/ - shared css variables 

In a real app each of these would have been its own repo, here i've put them in one repo only to keep the proof of concept easy to run. 

## How to run the app: 

```bash 
 cd app # pandora or shell 
 npm install 
 ng serve 
```

Open app on http://localhost:4200
For pandora app runs on http://localhost:4201 - steps to run are the same. 


// next is arch proposal... 

