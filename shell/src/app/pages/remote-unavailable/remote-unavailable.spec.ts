import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RemoteUnavailable } from './remote-unavailable';

describe('RemoteUnavailable', () => {
  let component: RemoteUnavailable;
  let fixture: ComponentFixture<RemoteUnavailable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RemoteUnavailable],
    }).compileComponents();

    fixture = TestBed.createComponent(RemoteUnavailable);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
