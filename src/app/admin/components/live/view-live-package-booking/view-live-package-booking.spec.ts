import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewLivePackageBooking } from './view-live-package-booking';

describe('ViewLivePackageBooking', () => {
  let component: ViewLivePackageBooking;
  let fixture: ComponentFixture<ViewLivePackageBooking>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewLivePackageBooking],
    }).compileComponents();

    fixture = TestBed.createComponent(ViewLivePackageBooking);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
