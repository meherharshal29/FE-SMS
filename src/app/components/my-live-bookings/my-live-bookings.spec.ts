import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyLiveBookings } from './my-live-bookings';

describe('MyLiveBookings', () => {
  let component: MyLiveBookings;
  let fixture: ComponentFixture<MyLiveBookings>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyLiveBookings],
    }).compileComponents();

    fixture = TestBed.createComponent(MyLiveBookings);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
