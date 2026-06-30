import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RentalAllItems } from './rental-all-items';

describe('RentalAllItems', () => {
  let component: RentalAllItems;
  let fixture: ComponentFixture<RentalAllItems>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RentalAllItems],
    }).compileComponents();

    fixture = TestBed.createComponent(RentalAllItems);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
