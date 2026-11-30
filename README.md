# Enceladus Frontend Arch

Architecture proposal and proof of concept for migrating the monolith from PHP, MySQL, jQuery to Angular microfrontends.

## Structure or the repo: 
- shell/ - will have layouts, header, routing, and will load microfrontends - on port 4200
- shared/header/ - shared header as a web component 
- shared/design-tokens/ - shared css variables 

In a real app each of these would have been its own repo, here i've put them in one repo only to keep the proof of concept easy to run. 

## How to run the app: 

```bash 
 cd shell 
 npm install 
 ng serve 
```

Open app on http://localhost:4200

// next is arch proposal... 

