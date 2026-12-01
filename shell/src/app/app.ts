import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import 'enceladus-header';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class App {
  private router = inject(Router)
  userName = signal('Kreshnik');

  onLogOut(){
    this.userName.set('');
  }

  onNavigate(event: Event){
    const {path} = (event as CustomEvent<{path : string}>).detail;
    event.preventDefault();
    this.router.navigateByUrl(path)
  }
}
