import { TestBed } from '@angular/core/testing';

import { LiveBooking } from './live-booking';

describe('LiveBooking', () => {
  let service: LiveBooking;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LiveBooking);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
