import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LiveBookingForm } from './live-booking-form';

describe('LiveBookingForm', () => {
  let component: LiveBookingForm;
  let fixture: ComponentFixture<LiveBookingForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LiveBookingForm],
    }).compileComponents();

    fixture = TestBed.createComponent(LiveBookingForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
