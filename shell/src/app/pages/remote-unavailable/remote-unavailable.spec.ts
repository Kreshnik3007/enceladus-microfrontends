import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RemoteUnavailable } from './remote-unavailable';
import { provideRouter } from '@angular/router';

describe('RemoteUnavailable', () => {
  let component: RemoteUnavailable;
  let fixture: ComponentFixture<RemoteUnavailable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RemoteUnavailable],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(RemoteUnavailable);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
